import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../lib/auth.js";
import { sanitizeWhatsapp } from "../lib/whatsapp.js";
import {
  notifyPaymentConfirmed,
  notifyRegistrationBill,
  notifyTeacherAssigned,
} from "../../services/whatsapp.service.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

const PROGRAM_LABEL = { arabic: "Bahasa Arab", quran: "Al-Qur'an" };
const EXPERTISE = ["arabic", "quran", "both"];

const STUDENT_INCLUDE = {
  package: true,
  teacher: { select: { id: true, name: true } },
};

function currentPeriod() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function parseMonth(month) {
  if (!/^\d{4}-\d{2}$/.test(month ?? "")) return null;
  const [year, m] = month.split("-").map(Number);
  if (m < 1 || m > 12) return null;
  return {
    period: month,
    start: new Date(Date.UTC(year, m - 1, 1)),
    end: new Date(Date.UTC(year, m, 1)),
  };
}

function toInt(value) {
  const n = Number(value);
  return Number.isInteger(n) ? n : null;
}

/* ────────────────────────── Pendaftar ────────────────────────── */

router.get("/students", async (req, res) => {
  const { status, q } = req.query;
  const where = { deletedAt: null };

  if (status) {
    if (!["pending_price", "pending_payment", "active", "inactive"].includes(status)) {
      return res.status(400).json({ error: "Status tidak dikenal" });
    }
    where.status = status;
  }

  if (typeof q === "string" && q.trim()) {
    where.OR = [
      { name: { contains: q.trim(), mode: "insensitive" } },
      { whatsapp: { contains: q.trim() } },
    ];
  }

  const students = await prisma.student.findMany({
    where,
    include: STUDENT_INCLUDE,
    orderBy: { createdAt: "desc" },
  });

  res.json({ data: students });
});

router.post("/students/:id/price", async (req, res) => {
  const { price, sessionsQuota, teacherFeePerSession } = req.body ?? {};
  const priceInt = toInt(price);
  const quotaInt = toInt(sessionsQuota);
  const feeInt = toInt(teacherFeePerSession);

  if (!priceInt || priceInt <= 0) {
    return res.status(422).json({ error: "Harga paket harus lebih dari 0" });
  }
  if (!quotaInt || quotaInt < 1 || quotaInt > 30) {
    return res.status(422).json({ error: "Jumlah sesi harus antara 1 dan 30" });
  }
  if (feeInt === null || feeInt < 0) {
    return res.status(422).json({ error: "Honor pengajar tidak valid" });
  }

  const student = await prisma.student.findFirst({
    where: { id: req.params.id, deletedAt: null },
  });

  if (!student) return res.status(404).json({ error: "Peserta tidak ditemukan" });
  if (student.status !== "pending_price") {
    return res.status(409).json({ error: "Harga hanya bisa diatur untuk status menunggu konfirmasi harga" });
  }

  const packageType = quotaInt >= 8 ? "intensif" : quotaInt >= 6 ? "reguler" : "santai";
  const marginPerSession = Math.max(
    0,
    Math.round((priceInt - feeInt * quotaInt) / quotaInt)
  );

  const pkg = await prisma.package.create({
    data: {
      name: `${PROGRAM_LABEL[student.program]} Offline — ${quotaInt} sesi`,
      program: student.program,
      method: student.method,
      packageType,
      sessionsQuota: quotaInt,
      price: priceInt,
      teacherFeePerSession: feeInt,
      marginPerSession,
      isCustom: true,
    },
  });

  const updated = await prisma.student.update({
    where: { id: student.id },
    data: { packageId: pkg.id, status: "pending_payment" },
    include: STUDENT_INCLUDE,
  });

  notifyRegistrationBill(updated, pkg);

  res.json({ data: updated });
});

router.post("/students/:id/confirm", async (req, res) => {
  const student = await prisma.student.findFirst({
    where: { id: req.params.id, deletedAt: null },
    include: STUDENT_INCLUDE,
  });

  if (!student) return res.status(404).json({ error: "Peserta tidak ditemukan" });
  if (!student.package) {
    return res.status(409).json({ error: "Paket belum ditentukan untuk peserta ini" });
  }
  if (student.status !== "pending_payment") {
    return res.status(409).json({ error: "Peserta ini tidak sedang menunggu pembayaran" });
  }

  const period = currentPeriod();

  const [updated] = await prisma.$transaction([
    prisma.student.update({
      where: { id: student.id },
      data: { status: "active", remainingSessions: student.package.sessionsQuota },
      include: STUDENT_INCLUDE,
    }),
    prisma.payment.create({
      data: {
        studentId: student.id,
        amount: student.package.price,
        monthPeriod: period,
        status: "confirmed",
        confirmedAt: new Date(),
        confirmedBy: req.user.sub,
      },
    }),
  ]);

  notifyPaymentConfirmed(updated);

  res.json({ data: updated });
});

router.post("/students/:id/renew", async (req, res) => {  const student = await prisma.student.findFirst({
    where: { id: req.params.id, deletedAt: null },
    include: STUDENT_INCLUDE,
  });

  if (!student) return res.status(404).json({ error: "Peserta tidak ditemukan" });
  if (!student.package) {
    return res.status(409).json({ error: "Paket belum ditentukan untuk peserta ini" });
  }
  if (student.status !== "active") {
    return res.status(409).json({ error: "Renewal hanya untuk peserta aktif" });
  }

  const period = currentPeriod();

  const [updated] = await prisma.$transaction([
    prisma.student.update({
      where: { id: student.id },
      data: { remainingSessions: student.package.sessionsQuota },
      include: STUDENT_INCLUDE,
    }),
    prisma.payment.create({
      data: {
        studentId: student.id,
        amount: student.package.price,
        monthPeriod: period,
        status: "confirmed",
        confirmedAt: new Date(),
        confirmedBy: req.user.sub,
      },
    }),
  ]);

  notifyPaymentConfirmed(updated, true);

  res.json({ data: updated });
});

router.post("/students/:id/teacher", async (req, res) => {
  const { teacherId } = req.body ?? {};
  if (typeof teacherId !== "string" || !teacherId) {
    return res.status(422).json({ error: "Pilih pengajar terlebih dahulu" });
  }

  const student = await prisma.student.findFirst({
    where: { id: req.params.id, deletedAt: null },
  });
  if (!student) return res.status(404).json({ error: "Peserta tidak ditemukan" });
  if (student.status !== "active") {
    return res.status(409).json({ error: "Pengajar hanya bisa ditugaskan ke peserta aktif" });
  }

  const teacher = await prisma.teacher.findFirst({
    where: { id: teacherId, deletedAt: null, isActive: true },
  });
  if (!teacher) return res.status(404).json({ error: "Pengajar tidak ditemukan atau nonaktif" });

  const updated = await prisma.student.update({
    where: { id: student.id },
    data: { teacherId: teacher.id },
    include: STUDENT_INCLUDE,
  });

  notifyTeacherAssigned(updated, teacher);

  res.json({ data: updated });
});

router.delete("/students/:id", async (req, res) => {
  const student = await prisma.student.findFirst({
    where: { id: req.params.id, deletedAt: null },
  });
  if (!student) return res.status(404).json({ error: "Peserta tidak ditemukan" });

  await prisma.student.update({
    where: { id: student.id },
    data: { status: "inactive", deletedAt: new Date() },
  });

  res.json({ data: { id: student.id } });
});

/* ────────────────────────── Pengajar ────────────────────────── */

router.get("/teachers", async (_req, res) => {
  const teachers = await prisma.teacher.findMany({
    where: { deletedAt: null },
    include: { user: { select: { email: true } } },
    orderBy: { name: "asc" },
  });

  res.json({ data: teachers });
});

router.post("/teachers", async (req, res) => {
  const { name, whatsapp, expertise, email, password } = req.body ?? {};
  const fields = {};

  if (typeof name !== "string" || name.trim().length < 3) fields.name = "Nama minimal 3 karakter";
  const wa = sanitizeWhatsapp(whatsapp);
  if (!wa) fields.whatsapp = "Nomor WhatsApp tidak valid";
  if (!EXPERTISE.includes(expertise)) fields.expertise = "Pilih keahlian pengajar";
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) fields.email = "Email tidak valid";
  if (typeof password !== "string" || password.length < 6) {
    fields.password = "Kata sandi minimal 6 karakter";
  }

  if (Object.keys(fields).length > 0) {
    return res.status(422).json({ error: "Data pengajar belum valid", fields });
  }

  const exists = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (exists) return res.status(409).json({ error: "Email sudah dipakai akun lain" });

  const passwordHash = await bcrypt.hash(password, 10);

  const teacher = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email: email.trim().toLowerCase(), passwordHash, role: "teacher" },
    });
    return tx.teacher.create({
      data: {
        userId: user.id,
        name: name.trim(),
        whatsapp: wa,
        expertise,
      },
      include: { user: { select: { email: true } } },
    });
  });

  res.status(201).json({ data: teacher });
});

router.put("/teachers/:id", async (req, res) => {
  const teacher = await prisma.teacher.findFirst({
    where: { id: req.params.id, deletedAt: null },
    include: { user: true },
  });
  if (!teacher) return res.status(404).json({ error: "Pengajar tidak ditemukan" });

  const { name, whatsapp, expertise, email, password, isActive } = req.body ?? {};
  const data = {};

  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length < 3) {
      return res.status(422).json({ error: "Nama minimal 3 karakter" });
    }
    data.name = name.trim();
  }

  if (whatsapp !== undefined) {
    const wa = sanitizeWhatsapp(whatsapp);
    if (!wa) return res.status(422).json({ error: "Nomor WhatsApp tidak valid" });
    data.whatsapp = wa;
  }

  if (expertise !== undefined) {
    if (!EXPERTISE.includes(expertise)) {
      return res.status(422).json({ error: "Keahlian pengajar tidak valid" });
    }
    data.expertise = expertise;
  }

  if (isActive !== undefined) data.isActive = Boolean(isActive);

  if (email !== undefined && email.trim().toLowerCase() !== teacher.user.email) {
    const exists = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (exists) return res.status(409).json({ error: "Email sudah dipakai akun lain" });
    await prisma.user.update({
      where: { id: teacher.userId },
      data: { email: email.trim().toLowerCase() },
    });
  }

  if (password !== undefined) {
    if (typeof password !== "string" || password.length < 6) {
      return res.status(422).json({ error: "Kata sandi minimal 6 karakter" });
    }
    await prisma.user.update({
      where: { id: teacher.userId },
      data: { passwordHash: await bcrypt.hash(password, 10) },
    });
  }

  const updated = await prisma.teacher.update({
    where: { id: teacher.id },
    data,
    include: { user: { select: { email: true } } },
  });

  res.json({ data: updated });
});

router.delete("/teachers/:id", async (req, res) => {
  const teacher = await prisma.teacher.findFirst({
    where: { id: req.params.id, deletedAt: null },
  });
  if (!teacher) return res.status(404).json({ error: "Pengajar tidak ditemukan" });

  await prisma.teacher.update({
    where: { id: teacher.id },
    data: { deletedAt: new Date(), isActive: false },
  });

  res.json({ data: { id: teacher.id } });
});

/* ────────────────────────── Payroll ────────────────────────── */

router.get("/payroll", async (req, res) => {
  const month = parseMonth(req.query.month ?? currentPeriod());
  if (!month) return res.status(400).json({ error: "Format bulan harus YYYY-MM" });

  const grouped = await prisma.sessionLog.groupBy({
    by: ["teacherId"],
    where: {
      isPaid: false,
      completedAt: { gte: month.start, lt: month.end },
    },
    _count: { _all: true },
    _sum: { earnedHonor: true },
  });

  const teacherIds = grouped.map((row) => row.teacherId);
  const teachers = await prisma.teacher.findMany({
    where: { id: { in: teacherIds } },
    select: { id: true, name: true },
  });
  const nameById = new Map(teachers.map((t) => [t.id, t.name]));

  const rows = grouped
    .map((row) => ({
      teacherId: row.teacherId,
      teacherName: nameById.get(row.teacherId) ?? "Pengajar",
      totalSessions: row._count._all,
      totalHonor: row._sum.earnedHonor ?? 0,
    }))
    .sort((a, b) => b.totalHonor - a.totalHonor);

  res.json({
    data: {
      month: month.period,
      rows,
      totalHonor: rows.reduce((sum, row) => sum + row.totalHonor, 0),
    },
  });
});

router.post("/payroll/:teacherId/pay", async (req, res) => {
  const month = parseMonth(req.body?.month ?? currentPeriod());
  if (!month) return res.status(400).json({ error: "Format bulan harus YYYY-MM" });

  const result = await prisma.sessionLog.updateMany({
    where: {
      teacherId: req.params.teacherId,
      isPaid: false,
      completedAt: { gte: month.start, lt: month.end },
    },
    data: { isPaid: true },
  });

  res.json({ data: { updated: result.count, month: month.period } });
});

export default router;
