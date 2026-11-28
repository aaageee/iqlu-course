import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../lib/auth.js";
import { notifySessionCompleted } from "../../services/whatsapp.service.js";

const router = Router();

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

router.use(requireAuth, requireRole("teacher"));

// Pastikan user yang login punya profil pengajar aktif
router.use(async (req, res, next) => {
  const teacher = await prisma.teacher.findFirst({
    where: { userId: req.user.sub, deletedAt: null, isActive: true },
  });

  if (!teacher) {
    return res.status(403).json({ error: "Akun pengajar tidak aktif" });
  }

  req.teacher = teacher;
  next();
});

/** GET /api/teacher/students */
router.get("/students", async (req, res) => {
  const students = await prisma.student.findMany({
    where: { teacherId: req.teacher.id, deletedAt: null, status: "active" },
    include: {
      package: { select: { sessionsQuota: true, teacherFeePerSession: true } },
    },
    orderBy: { name: "asc" },
  });

  res.json({ data: students });
});

/** POST /api/teacher/students/:id/complete — catat satu sesi selesai */
router.post("/students/:id/complete", async (req, res) => {
  const note = typeof req.body?.catatanProgres === "string" ? req.body.catatanProgres.trim() : "";

  if (note.length < 5) {
    return res.status(422).json({
      error: "Catatan progres wajib diisi minimal 5 karakter",
      fields: { catatanProgres: "Tulis singkat apa yang dipelajari hari ini" },
    });
  }

  const student = await prisma.student.findFirst({
    where: {
      id: req.params.id,
      teacherId: req.teacher.id,
      deletedAt: null,
      status: "active",
    },
    include: { package: true },
  });

  if (!student) return res.status(404).json({ error: "Murid tidak ditemukan" });
  if (!student.package) return res.status(409).json({ error: "Paket murid belum diatur" });
  if (student.remainingSessions <= 0) {
    return res.status(409).json({ error: "Kuota sesi murid ini sudah habis" });
  }

  const { updated, log } = await prisma.$transaction(async (tx) => {
    const next = await tx.student.update({
      where: { id: student.id },
      data: { remainingSessions: { decrement: 1 } },
      include: { package: true },
    });

    const sessionLog = await tx.sessionLog.create({
      data: {
        studentId: student.id,
        teacherId: req.teacher.id,
        earnedHonor: student.package.teacherFeePerSession,
        catatanProgres: note.slice(0, 500),
      },
    });

    return { updated: next, log: sessionLog };
  });

  // WA #4 (jika sisa 3) atau WA #5
  notifySessionCompleted(updated, log.catatanProgres, updated.remainingSessions);

  res.status(201).json({
    data: {
      remainingSessions: updated.remainingSessions,
      sessionsQuota: updated.package.sessionsQuota,
      earnedHonor: log.earnedHonor,
      sessionLogId: log.id,
    },
  });
});

/** GET /api/teacher/history?month=YYYY-MM */
router.get("/history", async (req, res) => {
  const month = parseMonth(req.query.month ?? currentPeriod());
  if (!month) return res.status(400).json({ error: "Format bulan harus YYYY-MM" });

  const logs = await prisma.sessionLog.findMany({
    where: {
      teacherId: req.teacher.id,
      completedAt: { gte: month.start, lt: month.end },
    },
    include: { student: { select: { name: true } } },
    orderBy: { completedAt: "desc" },
  });

  const rows = logs.map((log) => ({
    id: log.id,
    studentName: log.student.name,
    completedAt: log.completedAt,
    catatanProgres: log.catatanProgres,
    earnedHonor: log.earnedHonor,
    isPaid: log.isPaid,
  }));

  const totalHonor = rows.reduce((sum, row) => sum + row.earnedHonor, 0);
  const paidHonor = rows
    .filter((row) => row.isPaid)
    .reduce((sum, row) => sum + row.earnedHonor, 0);

  res.json({
    data: {
      month: month.period,
      rows,
      totalSessions: rows.length,
      totalHonor,
      paidHonor,
      unpaidHonor: totalHonor - paidHonor,
    },
  });
});

/** PUT /api/teacher/students/:id/link — atur link Zoom/Meet */router.put("/students/:id/link", async (req, res) => {
  const raw = typeof req.body?.meetingLink === "string" ? req.body.meetingLink.trim() : "";

  if (raw && !/^https?:\/\/\S+$/i.test(raw)) {
    return res.status(422).json({ error: "Link harus diawali http:// atau https://" });
  }
  if (raw.length > 500) {
    return res.status(422).json({ error: "Link terlalu panjang" });
  }

  const student = await prisma.student.findFirst({
    where: { id: req.params.id, teacherId: req.teacher.id, deletedAt: null },
  });
  if (!student) return res.status(404).json({ error: "Murid tidak ditemukan" });

  const updated = await prisma.student.update({
    where: { id: student.id },
    data: { meetingLink: raw || null },
    select: { id: true, meetingLink: true },
  });

  res.json({ data: updated });
});

export default router;
