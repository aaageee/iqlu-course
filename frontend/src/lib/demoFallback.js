// Fallback data statis saat frontend dijalankan sebagai preview statis (mis. GitHub Pages)
// tanpa koneksi ke server backend.

const DEMO_PACKAGES = [
  { id: "pkg-q-on-s", name: "Al-Qur'an Online — Santai", program: "quran", method: "online", packageType: "santai", sessionsQuota: 4, price: 280000, teacherFeePerSession: 56000 },
  { id: "pkg-q-on-r", name: "Al-Qur'an Online — Reguler", program: "quran", method: "online", packageType: "reguler", sessionsQuota: 6, price: 450000, teacherFeePerSession: 65000 },
  { id: "pkg-q-on-i", name: "Al-Qur'an Online — Intensif", program: "quran", method: "online", packageType: "intensif", sessionsQuota: 8, price: 560000, teacherFeePerSession: 55000 },
  { id: "pkg-q-z1-s", name: "Al-Qur'an Offline Zona 1 — Santai", program: "quran", method: "offline_zone1", packageType: "santai", sessionsQuota: 4, price: 400000, teacherFeePerSession: 80000 },
  { id: "pkg-q-z2-i", name: "Al-Qur'an Offline Zona 2 — Intensif", program: "quran", method: "offline_zone2", packageType: "intensif", sessionsQuota: 8, price: 960000, teacherFeePerSession: 90000 },
  { id: "pkg-a-on-s", name: "Bahasa Arab Online — Santai", program: "arabic", method: "online", packageType: "santai", sessionsQuota: 4, price: 350000, teacherFeePerSession: 70000 },
  { id: "pkg-a-on-r", name: "Bahasa Arab Online — Reguler", program: "arabic", method: "online", packageType: "reguler", sessionsQuota: 6, price: 615000, teacherFeePerSession: 82000 },
  { id: "pkg-a-on-i", name: "Bahasa Arab Online — Intensif", program: "arabic", method: "online", packageType: "intensif", sessionsQuota: 8, price: 700000, teacherFeePerSession: 68500 },
  { id: "pkg-a-z1-s", name: "Bahasa Arab Offline Zona 1 — Santai", program: "arabic", method: "offline_zone1", packageType: "santai", sessionsQuota: 4, price: 500000, teacherFeePerSession: 100000 },
  { id: "pkg-a-z2-i", name: "Bahasa Arab Offline Zona 2 — Intensif", program: "arabic", method: "offline_zone2", packageType: "intensif", sessionsQuota: 8, price: 1200000, teacherFeePerSession: 112500 },
];

let demoTeachers = [
  {
    id: "t-fatimah",
    name: "Ustadzah Fatimah Az-Zahra",
    whatsapp: "6281234000002",
    expertise: "quran",
    isActive: true,
    user: { email: "fatimah@kursus.com" },
  },
  {
    id: "t-ahmad",
    name: "Ustadz Ahmad Fauzi",
    whatsapp: "6281234000001",
    expertise: "arabic",
    isActive: true,
    user: { email: "ahmad@kursus.com" },
  },
];

let demoStudents = [
  {
    id: "s-siti",
    name: "Siti Aminah",
    whatsapp: "6281200000004",
    program: "arabic",
    method: "offline_custom",
    status: "pending_price",
    remainingSessions: 0,
    kelurahan: "Sukamaju",
    kecamatan: "Cilodong",
    city: "Depok",
    preferredSchedule: { days: ["Rabu"], timeRange: "Malam (19.00–21.00)" },
    package: null,
    teacher: null,
  },
  {
    id: "s-hendra",
    name: "Hendra",
    whatsapp: "6281200000003",
    program: "arabic",
    method: "online",
    status: "active",
    remainingSessions: 2,
    meetingLink: "https://meet.google.com/hendra-arabic",
    preferredSchedule: { days: ["Sabtu"], timeRange: "Pagi (08.00–10.00)" },
    package: DEMO_PACKAGES.find((p) => p.id === "pkg-a-on-r"),
    teacher: { id: "t-ahmad", name: "Ustadz Ahmad Fauzi" },
  },
  {
    id: "s-rina",
    name: "Rina",
    whatsapp: "6281200000002",
    program: "quran",
    method: "online",
    status: "active",
    remainingSessions: 6,
    meetingLink: "https://meet.google.com/abc-defg-hij",
    preferredSchedule: { days: ["Selasa", "Kamis"], timeRange: "Sore (15.00–17.00)" },
    package: DEMO_PACKAGES.find((p) => p.id === "pkg-q-on-i"),
    teacher: { id: "t-fatimah", name: "Ustadzah Fatimah Az-Zahra" },
  },
  {
    id: "s-budi",
    name: "Budi Santoso",
    whatsapp: "6281200000001",
    program: "quran",
    method: "online",
    status: "pending_payment",
    remainingSessions: 0,
    preferredSchedule: { days: ["Senin", "Rabu"], timeRange: "Malam (19.00–21.00)" },
    package: DEMO_PACKAGES.find((p) => p.id === "pkg-q-on-r"),
    teacher: null,
  },
];

let demoLogs = [
  {
    id: "log-1",
    studentId: "s-rina",
    studentName: "Rina",
    teacherId: "t-fatimah",
    completedAt: new Date().toISOString(),
    catatanProgres: "Tajwid makin rapi, lanjut latihan mad.",
    earnedHonor: 55000,
    isPaid: false,
  },
  {
    id: "log-2",
    studentId: "s-rina",
    studentName: "Rina",
    teacherId: "t-fatimah",
    completedAt: new Date().toISOString(),
    catatanProgres: "Makhraj huruf ra dan lam sudah benar.",
    earnedHonor: 55000,
    isPaid: false,
  },
  {
    id: "log-3",
    studentId: "s-hendra",
    studentName: "Hendra",
    teacherId: "t-ahmad",
    completedAt: new Date().toISOString(),
    catatanProgres: "Percakapan harian lancar, lanjut fi'il madhi.",
    earnedHonor: 82000,
    isPaid: false,
  },
];

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function handleDemoFallback(path, { method = "GET", body } = {}) {
  const url = new URL(path, "http://demo.local");
  const pathname = url.pathname;

  if (pathname === "/api/packages" && method === "GET") {
    return { data: DEMO_PACKAGES };
  }

  if (pathname === "/api/registrations" && method === "POST") {
    const isOffline = body?.method === "offline";
    const pkg = !isOffline
      ? DEMO_PACKAGES.find(
          (p) =>
            p.program === body?.program &&
            p.method === "online" &&
            p.packageType === body?.packageType
        )
      : null;

    const created = {
      id: `s-${Date.now()}`,
      name: body?.name ?? "Peserta Baru",
      whatsapp: String(body?.whatsapp ?? "").replace(/\D/g, ""),
      program: body?.program ?? "quran",
      method: isOffline ? "offline_custom" : "online",
      status: isOffline ? "pending_price" : "pending_payment",
      remainingSessions: 0,
      kelurahan: body?.kelurahan ?? null,
      kecamatan: body?.kecamatan ?? null,
      city: body?.city ?? null,
      preferredSchedule: body?.preferredSchedule ?? null,
      package: pkg ?? null,
      teacher: null,
    };
    demoStudents = [created, ...demoStudents];

    return {
      data: {
        id: created.id,
        status: created.status,
        package: pkg
          ? { name: pkg.name, price: pkg.price, sessionsQuota: pkg.sessionsQuota }
          : null,
      },
    };
  }

  if (pathname === "/api/auth/login" && method === "POST") {
    const email = String(body?.email ?? "").toLowerCase().trim();
    if (email === "admin@kursus.com" && body?.password === "admin123") {
      return {
        data: {
          token: "demo-token-admin",
          user: { id: "u-admin", email, role: "admin", name: "Admin" },
        },
      };
    }
    const teacher = demoTeachers.find((t) => t.user.email === email);
    if (teacher && body?.password === "teacher123") {
      return {
        data: {
          token: `demo-token-${teacher.id}`,
          user: { id: teacher.id, email, role: "teacher", name: teacher.name },
        },
      };
    }
    const err = new Error("Email atau kata sandi salah");
    err.status = 401;
    throw err;
  }

  if (pathname === "/api/admin/students" && method === "GET") {
    return { data: demoStudents };
  }

  const priceMatch = pathname.match(/^\/api\/admin\/students\/([^/]+)\/price$/);
  if (priceMatch && method === "POST") {
    const id = priceMatch[1];
    demoStudents = demoStudents.map((s) =>
      s.id === id
        ? {
            ...s,
            status: "pending_payment",
            package: {
              id: `pkg-custom-${Date.now()}`,
              name: "Offline Custom",
              price: Number(body?.price) || 500000,
              sessionsQuota: Number(body?.sessionsQuota) || 4,
              teacherFeePerSession: Number(body?.teacherFeePerSession) || 100000,
            },
          }
        : s
    );
    return { data: demoStudents.find((s) => s.id === id) };
  }

  const confirmMatch = pathname.match(/^\/api\/admin\/students\/([^/]+)\/(confirm|renew)$/);
  if (confirmMatch && method === "POST") {
    const id = confirmMatch[1];
    demoStudents = demoStudents.map((s) =>
      s.id === id
        ? {
            ...s,
            status: "active",
            remainingSessions: s.package?.sessionsQuota ?? 4,
          }
        : s
    );
    return { data: demoStudents.find((s) => s.id === id) };
  }

  const assignMatch = pathname.match(/^\/api\/admin\/students\/([^/]+)\/teacher$/);
  if (assignMatch && method === "POST") {
    const id = assignMatch[1];
    const teacher = demoTeachers.find((t) => t.id === body?.teacherId);
    demoStudents = demoStudents.map((s) =>
      s.id === id && teacher ? { ...s, teacher: { id: teacher.id, name: teacher.name } } : s
    );
    return { data: demoStudents.find((s) => s.id === id) };
  }

  const delStudentMatch = pathname.match(/^\/api\/admin\/students\/([^/]+)$/);
  if (delStudentMatch && method === "DELETE") {
    const id = delStudentMatch[1];
    demoStudents = demoStudents.filter((s) => s.id !== id);
    return { data: { id } };
  }

  if (pathname === "/api/admin/teachers" && method === "GET") {
    return { data: demoTeachers };
  }

  if (pathname === "/api/admin/teachers" && method === "POST") {
    const created = {
      id: `t-${Date.now()}`,
      name: body?.name ?? "Pengajar Baru",
      whatsapp: String(body?.whatsapp ?? ""),
      expertise: body?.expertise ?? "quran",
      isActive: true,
      user: { email: body?.email ?? "guru@kursus.com" },
    };
    demoTeachers = [...demoTeachers, created];
    return { data: created };
  }

  if (pathname === "/api/admin/payroll" && method === "GET") {
    const month = url.searchParams.get("month") ?? currentMonth();
    const unpaid = demoLogs.filter((l) => !l.isPaid);
    const byTeacher = new Map();
    for (const log of unpaid) {
      const prev = byTeacher.get(log.teacherId) ?? { totalSessions: 0, totalHonor: 0 };
      byTeacher.set(log.teacherId, {
        totalSessions: prev.totalSessions + 1,
        totalHonor: prev.totalHonor + log.earnedHonor,
      });
    }
    const rows = [...byTeacher.entries()].map(([teacherId, val]) => ({
      teacherId,
      teacherName: demoTeachers.find((t) => t.id === teacherId)?.name ?? "Pengajar",
      ...val,
    }));
    return {
      data: {
        month,
        rows,
        totalHonor: rows.reduce((sum, r) => sum + r.totalHonor, 0),
      },
    };
  }

  const payMatch = pathname.match(/^\/api\/admin\/payroll\/([^/]+)\/pay$/);
  if (payMatch && method === "POST") {
    const teacherId = payMatch[1];
    demoLogs = demoLogs.map((l) => (l.teacherId === teacherId ? { ...l, isPaid: true } : l));
    return { data: { updated: 1, month: currentMonth() } };
  }

  if (pathname === "/api/teacher/students" && method === "GET") {
    return { data: demoStudents.filter((s) => s.status === "active") };
  }

  const completeMatch = pathname.match(/^\/api\/teacher\/students\/([^/]+)\/complete$/);
  if (completeMatch && method === "POST") {
    const id = completeMatch[1];
    const student = demoStudents.find((s) => s.id === id);
    const nextRemaining = Math.max(0, (student?.remainingSessions ?? 1) - 1);
    demoStudents = demoStudents.map((s) =>
      s.id === id ? { ...s, remainingSessions: nextRemaining } : s
    );
    demoLogs = [
      {
        id: `log-${Date.now()}`,
        studentId: id,
        studentName: student?.name ?? "Murid",
        teacherId: student?.teacher?.id ?? "t-ahmad",
        completedAt: new Date().toISOString(),
        catatanProgres: body?.catatanProgres ?? "",
        earnedHonor: student?.package?.teacherFeePerSession ?? 65000,
        isPaid: false,
      },
      ...demoLogs,
    ];
    return {
      data: {
        remainingSessions: nextRemaining,
        sessionsQuota: student?.package?.sessionsQuota ?? 6,
      },
    };
  }

  const linkMatch = pathname.match(/^\/api\/teacher\/students\/([^/]+)\/link$/);
  if (linkMatch && method === "PUT") {
    const id = linkMatch[1];
    demoStudents = demoStudents.map((s) =>
      s.id === id ? { ...s, meetingLink: body?.meetingLink || null } : s
    );
    return { data: { id, meetingLink: body?.meetingLink || null } };
  }

  if (pathname === "/api/teacher/history" && method === "GET") {
    const month = url.searchParams.get("month") ?? currentMonth();
    const totalHonor = demoLogs.reduce((sum, r) => sum + r.earnedHonor, 0);
    const paidHonor = demoLogs.filter((r) => r.isPaid).reduce((sum, r) => sum + r.earnedHonor, 0);
    return {
      data: {
        month,
        rows: demoLogs,
        totalSessions: demoLogs.length,
        totalHonor,
        paidHonor,
        unpaidHonor: totalHonor - paidHonor,
      },
    };
  }

  return { data: null };
}
