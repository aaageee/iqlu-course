/**
 * Sanitasi nomor WhatsApp ke format 62xxxxxxxxxx.
 * Menerima input: 08xx, 8xx, +62xx, 62xx, 0062xx, dengan spasi/tanda hubung.
 * Mengembalikan null jika nomor tidak valid.
 *
 * Dipakai di Fase 1 saat registrasi; akan dipakai ulang oleh
 * whatsapp.service.js di Fase 3 sebelum setiap pengiriman.
 */
export function sanitizeWhatsapp(input) {
  if (!input) return null;

  let digits = String(input).replace(/\D/g, "");
  if (!digits) return null;

  if (digits.startsWith("0062")) digits = digits.slice(2);

  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith("8")) {
    digits = `62${digits}`;
  }

  // Wajib diawali 62 dan panjang wajar nomor Indonesia (62 + 8..13 digit)
  if (!/^62\d{8,13}$/.test(digits)) return null;

  return digits;
}
