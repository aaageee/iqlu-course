export const BRAND = "IQLU";
export const BRAND_FULL = "IQLU (Iqro Utlu)";
export const BRAND_TAGLINE = "Iqro Utlu — Kursus Privat Bahasa Arab & Al-Qur'an";

export const BANK = {
  name: "BSI",
  number: "123456789",
  holder: "IQLU (Iqro Utlu)",
};

// Nomor CS untuk pertanyaan kelas offline (ganti dengan nomor asli)
export const WA_CS = "62895403273689";

export const PROGRAMS = [
  { value: "quran", label: "Al-Qur'an", description: "Tahsin, tajwid, dan hafalan dengan pendampingan personal." },
  { value: "arabic", label: "Bahasa Arab", description: "Percakapan, tata bahasa, dan pemahaman teks klasik." },
];

export const METHODS = [
  { value: "online", label: "Online", description: "Belajar dari mana saja via Zoom / Google Meet." },
  { value: "offline", label: "Offline", description: "Guru datang ke rumah. Biaya menyesuaikan jarak." },
];

export const PACKAGE_TYPES = [
  { value: "santai", label: "Santai", sessions: 4 },
  { value: "reguler", label: "Reguler", sessions: 6 },
  { value: "intensif", label: "Intensif", sessions: 8 },
];

export const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Ahad"];

export const TIME_RANGES = [
  "Pagi (08.00–10.00)",
  "Siang (10.00–12.00)",
  "Sore (15.00–17.00)",
  "Malam (19.00–21.00)",
];

export const STATUS_LABEL = {
  pending_price: "Menunggu Konfirmasi Harga",
  pending_payment: "Menunggu Pembayaran",
  active: "Aktif",
  inactive: "Non-Aktif",
};
