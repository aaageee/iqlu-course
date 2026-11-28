import { sanitizeWhatsapp } from "../src/lib/whatsapp.js";

const FONNTE_URL = "https://api.fonnte.com/send";

const PROGRAM_LABEL = { arabic: "Bahasa Arab", quran: "Al-Qur'an" };
const METHOD_LABEL = { online: "Online", offline_custom: "Offline" };
const PACKAGE_LABEL = { santai: "Santai", reguler: "Reguler", intensif: "Intensif" };

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function formatRupiah(value) {
  return rupiah.format(Number(value) || 0).replace(/\s/g, "");
}

function programLabel(program) {
  return PROGRAM_LABEL[program] ?? program;
}

function methodLabel(method) {
  return METHOD_LABEL[method] ?? (String(method).startsWith("offline") ? "Offline" : "Online");
}

function scheduleLabel(student) {
  const schedule = student.preferredSchedule;
  if (!schedule || typeof schedule !== "object") return "-";
  const days = Array.isArray(schedule.days) && schedule.days.length > 0 ? schedule.days.join(", ") : "-";
  const time = schedule.timeRange ? ` (${schedule.timeRange})` : "";
  return `${days}${time}`;
}

/**
 * Kirim pesan WhatsApp.
 * - development: hanya console.log, tidak menembak API.
 * - production: POST ke Fonnte.
 * Tidak pernah melempar error ke pemanggil.
 */
export async function sendWhatsApp(to, message) {
  const target = sanitizeWhatsapp(to);

  if (!target) {
    console.error("[WA] Nomor tujuan tidak valid:", to);
    return { ok: false, reason: "invalid_number" };
  }

  if (process.env.NODE_ENV !== "production") {
    console.log(`[WA MOCK] To: ${target} | Message: ${message}`);
    return { ok: true, mocked: true };
  }

  const token = process.env.WA_API_KEY;
  if (!token) {
    console.error("[WA] WA_API_KEY belum diatur, pesan tidak terkirim");
    return { ok: false, reason: "missing_api_key" };
  }

  try {
    const body = new URLSearchParams({
      target,
      message,
      countryCode: "62",
    });

    const response = await fetch(FONNTE_URL, {
      method: "POST",
      headers: { Authorization: token },
      body,
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok || payload?.status === false) {
      console.error("[WA] Gagal mengirim:", response.status, payload);
      return { ok: false, reason: "gateway_error" };
    }

    return { ok: true, response: payload };
  } catch (error) {
    console.error("[WA] Error saat mengirim:", error.message);
    return { ok: false, reason: "network_error" };
  }
}

/* ───────────────────────── Template pesan ───────────────────────── */

export function notifyRegistrationBill(student, pkg) {
  const message =
    `Assalamualaikum ${student.name}, terima kasih telah mendaftar kelas privat ` +
    `${programLabel(student.program)} ${methodLabel(student.method)}. ` +
    `Total tagihan bulan pertama Anda: ${formatRupiah(pkg.price)}. ` +
    `Silakan transfer ke rekening BSI: 123456789 a.n Lembaga Kursus, ` +
    `lalu balas chat ini dengan bukti transfer.`;

  return sendWhatsApp(student.whatsapp, message);
}

export function notifyOfflineRequest(student, packageType) {
  const studentMessage =
    `Assalamualaikum ${student.name}, terima kasih telah mendaftar! ` +
    `Kelas offline perlu penyesuaian jarak dan lokasi guru, jadi admin akan menghubungi Anda ` +
    `segera untuk informasi harga khusus. Mohon ditunggu ya!`;

  const adminNumber = process.env.ADMIN_WA_NUMBER;
  const adminMessage =
    `[PENDAFTAR BARU - OFFLINE] Nama: ${student.name} | ` +
    `Program: ${programLabel(student.program)} | WA: ${student.whatsapp} | ` +
    `Paket: ${PACKAGE_LABEL[packageType] ?? "-"} | Jadwal: ${scheduleLabel(student)}. ` +
    `Lokasi: ${[student.kelurahan, student.kecamatan, student.city].filter(Boolean).join(", ") || "-"}. ` +
    `Silakan set harga di Dashboard Admin.`;

  const tasks = [sendWhatsApp(student.whatsapp, studentMessage)];
  if (adminNumber) tasks.push(sendWhatsApp(adminNumber, adminMessage));

  return Promise.all(tasks);
}

export function notifyPaymentConfirmed(student, isRenewal = false) {
  const quota = student.package?.sessionsQuota ?? 0;
  const message = isRenewal
    ? `Alhamdulillah ${student.name}! Pembayaran renewal Anda sudah kami terima. ` +
      `Kuota belajar bulan ini sudah diisi ulang: ${quota} sesi. Selamat belajar kembali!`
    : `Alhamdulillah ${student.name}! Pembayaran Anda telah diverifikasi. ` +
      `Akun Anda aktif dengan kuota ${quota} sesi belajar bulan ini. ` +
      `Pengajar Anda sedang dikoordinasikan, kami akan segera kabarkan.`;

  return sendWhatsApp(student.whatsapp, message);
}

export function notifyTeacherAssigned(student, teacher) {
  const teacherMessage =
    `Assalamualaikum Ustadz/Ustadzah ${teacher.name}, Anda ditugaskan mengajar ` +
    `${student.name} untuk program ${programLabel(student.program)} secara ` +
    `${methodLabel(student.method)}. Silakan hubungi peserta via WA di nomor ` +
    `${student.whatsapp} untuk koordinasi jadwal perdana.`;

  const studentMessage =
    `Halo ${student.name}, pengajar Anda adalah Ustadz/Ustadzah ${teacher.name}. ` +
    `Beliau akan segera menghubungi Anda via WhatsApp untuk koordinasi kelas perdana. ` +
    `Selamat belajar!`;

  return Promise.all([
    sendWhatsApp(teacher.whatsapp, teacherMessage),
    sendWhatsApp(student.whatsapp, studentMessage),
  ]);
}

export function notifySessionCompleted(student, note, remainingSessions) {
  const price = student.package?.price;

  if (remainingSessions === 3 && price) {
    const reminder =
      `Halo ${student.name}, sisa kuota belajar Anda tinggal 3 sesi lagi. ` +
      `Catatan pengajar Anda: '${note}'. Pertahankan progres ini! ` +
      `Silakan lakukan pembayaran renewal sebesar ${formatRupiah(price)} ke rekening ` +
      `BSI: 123456789 agar belajar tidak terputus. Balas chat ini dengan bukti transfer.`;

    return sendWhatsApp(student.whatsapp, reminder);
  }

  const message =
    `Alhamdulillah, sesi belajar privat Anda hari ini telah selesai. ` +
    `Catatan pengajar: '${note}'. Sisa kuota Anda bulan ini: ${remainingSessions} sesi. ` +
    `Sampai jumpa di sesi berikutnya!`;

  return sendWhatsApp(student.whatsapp, message);
}
