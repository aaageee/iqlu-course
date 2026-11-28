import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Data paket standar (Online & referensi Offline)
const PAKET = [
  // ── Al-Qur'an ──────────────────────────────────────────────
  { program: "quran", method: "online", packageType: "santai", sessionsQuota: 4, price: 280000, teacherFeePerSession: 56000, marginPerSession: 14000 },
  { program: "quran", method: "online", packageType: "reguler", sessionsQuota: 6, price: 450000, teacherFeePerSession: 65000, marginPerSession: 10000 },
  { program: "quran", method: "online", packageType: "intensif", sessionsQuota: 8, price: 560000, teacherFeePerSession: 55000, marginPerSession: 15000 },
  { program: "quran", method: "offline_zone1", packageType: "santai", sessionsQuota: 4, price: 400000, teacherFeePerSession: 80000, marginPerSession: 20000 },
  { program: "quran", method: "offline_zone1", packageType: "reguler", sessionsQuota: 6, price: 700000, teacherFeePerSession: 93000, marginPerSession: 23700 },
  { program: "quran", method: "offline_zone1", packageType: "intensif", sessionsQuota: 8, price: 800000, teacherFeePerSession: 75000, marginPerSession: 25000 },
  { program: "quran", method: "offline_zone2", packageType: "santai", sessionsQuota: 4, price: 480000, teacherFeePerSession: 95000, marginPerSession: 25000 },
  { program: "quran", method: "offline_zone2", packageType: "reguler", sessionsQuota: 6, price: 840000, teacherFeePerSession: 112000, marginPerSession: 28000 },
  { program: "quran", method: "offline_zone2", packageType: "intensif", sessionsQuota: 8, price: 960000, teacherFeePerSession: 90000, marginPerSession: 30000 },

  // ── Bahasa Arab (+25% dari Al-Qur'an) ──────────────────────
  { program: "arabic", method: "online", packageType: "santai", sessionsQuota: 4, price: 350000, teacherFeePerSession: 70000, marginPerSession: 17500 },
  { program: "arabic", method: "online", packageType: "reguler", sessionsQuota: 6, price: 615000, teacherFeePerSession: 82000, marginPerSession: 20500 },
  { program: "arabic", method: "online", packageType: "intensif", sessionsQuota: 8, price: 700000, teacherFeePerSession: 68500, marginPerSession: 19000 },
  { program: "arabic", method: "offline_zone1", packageType: "santai", sessionsQuota: 4, price: 500000, teacherFeePerSession: 100000, marginPerSession: 25000 },
  { program: "arabic", method: "offline_zone1", packageType: "reguler", sessionsQuota: 6, price: 875000, teacherFeePerSession: 116000, marginPerSession: 29800 },
  { program: "arabic", method: "offline_zone1", packageType: "intensif", sessionsQuota: 8, price: 1000000, teacherFeePerSession: 93500, marginPerSession: 31500 },
  { program: "arabic", method: "offline_zone2", packageType: "santai", sessionsQuota: 4, price: 600000, teacherFeePerSession: 119000, marginPerSession: 31000 },
  { program: "arabic", method: "offline_zone2", packageType: "reguler", sessionsQuota: 6, price: 1050000, teacherFeePerSession: 140000, marginPerSession: 35000 },
  { program: "arabic", method: "offline_zone2", packageType: "intensif", sessionsQuota: 8, price: 1200000, teacherFeePerSession: 112500, marginPerSession: 37500 },
];

const LABEL = {
  quran: "Al-Qur'an",
  arabic: "Bahasa Arab",
  online: "Online",
  offline_zone1: "Offline Zona 1",
  offline_zone2: "Offline Zona 2",
  santai: "Santai",
  reguler: "Reguler",
  intensif: "Intensif",
};

async function main() {
  for (const p of PAKET) {
    const name = `${LABEL[p.program]} ${LABEL[p.method]} — ${LABEL[p.packageType]}`;
    const existing = await prisma.package.findFirst({
      where: {
        program: p.program,
        method: p.method,
        packageType: p.packageType,
        isCustom: false,
      },
    });

    if (existing) {
      await prisma.package.update({ where: { id: existing.id }, data: { ...p, name } });
    } else {
      await prisma.package.create({ data: { ...p, name, isCustom: false } });
    }
  }
  const total = await prisma.package.count();
  console.log(`Seed paket selesai. Total paket di database: ${total}`);

  if (process.env.NODE_ENV !== "production" || process.env.SEED_DEMO === "true") {
    await seedDemo();
  }
}

async function ensureUser(email, password, role) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return existing;
  return prisma.user.create({
    data: { email, passwordHash: await bcrypt.hash(password, 10), role },
  });
}

async function ensureTeacher({ email, password, name, whatsapp, expertise }) {
  const user = await ensureUser(email, password, "teacher");
  const existing = await prisma.teacher.findFirst({ where: { userId: user.id } });
  if (existing) return existing;
  return prisma.teacher.create({
    data: { userId: user.id, name, whatsapp, expertise },
  });
}

function findPackage(program, method, packageType) {
  return prisma.package.findFirst({
    where: { program, method, packageType, isCustom: false },
  });
}

async function ensureStudent(data) {
  const existing = await prisma.student.findFirst({
    where: { name: data.name, whatsapp: data.whatsapp },
  });
  if (existing) return existing;
  return prisma.student.create({ data });
}

async function seedDemo() {
  const admin = await ensureUser("admin@kursus.com", "admin123", "admin");
  const ahmad = await ensureTeacher({
    email: "ahmad@kursus.com",
    password: "teacher123",
    name: "Ustadz Ahmad Fauzi",
    whatsapp: "6281234000001",
    expertise: "arabic",
  });
  const fatimah = await ensureTeacher({
    email: "fatimah@kursus.com",
    password: "teacher123",
    name: "Ustadzah Fatimah Az-Zahra",
    whatsapp: "6281234000002",
    expertise: "quran",
  });

  const quranReguler = await findPackage("quran", "online", "reguler");
  const quranIntensif = await findPackage("quran", "online", "intensif");
  const arabicReguler = await findPackage("arabic", "online", "reguler");

  await ensureStudent({
    name: "Budi Santoso",
    whatsapp: "6281200000001",
    program: "quran",
    method: "online",
    status: "pending_payment",
    remainingSessions: 0,
    packageId: quranReguler?.id ?? null,
    preferredSchedule: { days: ["Senin", "Rabu"], timeRange: "Malam (19.00–21.00)" },
  });

  const rina = await ensureStudent({
    name: "Rina",
    whatsapp: "6281200000002",
    program: "quran",
    method: "online",
    status: "active",
    remainingSessions: 6,
    packageId: quranIntensif?.id ?? null,
    teacherId: fatimah.id,
    preferredSchedule: { days: ["Selasa", "Kamis"], timeRange: "Sore (15.00–17.00)" },
  });

  const hendra = await ensureStudent({
    name: "Hendra",
    whatsapp: "6281200000003",
    program: "arabic",
    method: "online",
    status: "active",
    remainingSessions: 2,
    packageId: arabicReguler?.id ?? null,
    teacherId: ahmad.id,
    preferredSchedule: { days: ["Sabtu"], timeRange: "Pagi (08.00–10.00)" },
  });

  await ensureStudent({
    name: "Siti Aminah",
    whatsapp: "6281200000004",
    program: "arabic",
    method: "offline_custom",
    status: "pending_price",
    remainingSessions: 0,
    packageId: null,
    kelurahan: "Sukamaju",
    kecamatan: "Cilodong",
    city: "Depok",
    preferredSchedule: { days: ["Rabu"], timeRange: "Malam (19.00–21.00)" },
  });

  const period = new Date().toISOString().slice(0, 7);
  const demoLogs = [
    {
      studentId: rina.id,
      teacherId: fatimah.id,
      earnedHonor: 55000,
      catatanProgres: "Tajwid makin rapi, lanjut latihan mad.",
    },
    {
      studentId: rina.id,
      teacherId: fatimah.id,
      earnedHonor: 55000,
      catatanProgres: "Makhraj huruf ra dan lam sudah benar.",
    },
    {
      studentId: hendra.id,
      teacherId: ahmad.id,
      earnedHonor: 82000,
      catatanProgres: "Percakapan harian lancar, lanjut fi'il madhi.",
    },
  ];

  for (const log of demoLogs) {
    const exists = await prisma.sessionLog.findFirst({
      where: { studentId: log.studentId, catatanProgres: log.catatanProgres },
    });
    if (!exists) await prisma.sessionLog.create({ data: log });
  }

  for (const student of [rina, hendra]) {
    if (!student.packageId) continue;
    const pkg = await prisma.package.findUnique({ where: { id: student.packageId } });
    if (!pkg) continue;
    const exists = await prisma.payment.findFirst({
      where: { studentId: student.id, monthPeriod: period },
    });
    if (!exists) {
      await prisma.payment.create({
        data: {
          studentId: student.id,
          amount: pkg.price,
          monthPeriod: period,
          status: "confirmed",
          confirmedAt: new Date(),
          confirmedBy: admin.id,
        },
      });
    }
  }

  console.log("Seed akun & data demo selesai.");
  console.log("  Admin    : admin@kursus.com / admin123");
  console.log("  Pengajar : ahmad@kursus.com / teacher123");
  console.log("  Pengajar : fatimah@kursus.com / teacher123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
