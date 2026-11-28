import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { sanitizeWhatsapp } from "../lib/whatsapp.js";
import {
  notifyOfflineRequest,
  notifyRegistrationBill,
} from "../../services/whatsapp.service.js";

const router = Router();

const PROGRAM = ["arabic", "quran"];
const METHOD = ["online", "offline"];
const PACKAGE_TYPE = ["santai", "reguler", "intensif"];

/**
 * POST /api/registrations
 * Body: { name, whatsapp, program, method, packageType, preferredSchedule?, address? }
 *
 * Online  -> status pending_payment + package_id terisi (harga otomatis)
 * Offline -> status pending_price   + package_id null (admin menentukan harga
 *            setelah melihat jarak dan lokasi guru)
 */
router.post("/", async (req, res) => {
  const body = req.body ?? {};
  const {
    name,
    whatsapp,
    program,
    method,
    packageType,
    preferredSchedule,
    address,
    kelurahan,
    kecamatan,
    city,
  } = body;

  const isOffline = method === "offline";
  const fields = {};

  const cleanName = typeof name === "string" ? name.trim() : "";
  if (cleanName.length < 3) fields.name = "Nama minimal 3 karakter";
  else if (cleanName.length > 100) fields.name = "Nama maksimal 100 karakter";

  const sanitizedWa = sanitizeWhatsapp(whatsapp);
  if (!sanitizedWa) {
    fields.whatsapp = "Nomor WhatsApp tidak valid. Contoh: 08123456789 atau +628123456789";
  }

  if (!PROGRAM.includes(program)) fields.program = "Pilih program Bahasa Arab atau Al-Qur'an";
  if (!METHOD.includes(method)) fields.method = "Pilih metode Online atau Offline";
  if (!PACKAGE_TYPE.includes(packageType)) fields.packageType = "Pilih perkiraan jumlah sesi";

  if (isOffline) {
    if (typeof kelurahan !== "string" || kelurahan.trim().length < 3) {
      fields.kelurahan = "Isi kelurahan atau desa";
    }
    if (typeof kecamatan !== "string" || kecamatan.trim().length < 3) {
      fields.kecamatan = "Isi kecamatan";
    }
    if (typeof city !== "string" || city.trim().length < 3) {
      fields.city = "Isi kota atau kabupaten";
    }
  }

  let schedule = null;
  if (preferredSchedule) {
    if (typeof preferredSchedule !== "object" || Array.isArray(preferredSchedule)) {
      fields.preferredSchedule = "Format jadwal tidak valid";
    } else {
      const days = Array.isArray(preferredSchedule.days)
        ? preferredSchedule.days.filter((d) => typeof d === "string").slice(0, 7)
        : [];
      const timeRange =
        typeof preferredSchedule.timeRange === "string"
          ? preferredSchedule.timeRange.trim().slice(0, 50)
          : "";
      if (days.length === 0) fields.preferredSchedule = "Pilih minimal satu hari belajar";
      schedule = { days, timeRange };
    }
  } else {
    fields.preferredSchedule = "Preferensi jadwal wajib dipilih";
  }

  if (Object.keys(fields).length > 0) {
    return res.status(422).json({ error: "Data pendaftaran belum valid", fields });
  }

  const isOfflineMethod = method === "offline";
  const dbMethod = isOfflineMethod ? "offline_custom" : "online";

  let pkg = null;
  if (!isOfflineMethod) {
    pkg = await prisma.package.findFirst({
      where: {
        program,
        method: "online",
        packageType,
        isCustom: false,
      },
    });

    if (!pkg) {
      return res.status(409).json({
        error: "Paket tidak tersedia untuk kombinasi program dan paket ini",
      });
    }
  }

  const student = await prisma.student.create({
    data: {
      name: cleanName,
      whatsapp: sanitizedWa,
      program,
      method: dbMethod,
      distanceZone: null,
      packageId: pkg?.id ?? null,
      status: isOfflineMethod ? "pending_price" : "pending_payment",
      remainingSessions: 0,
      preferredSchedule: schedule,
      address: typeof address === "string" && address.trim() ? address.trim().slice(0, 255) : null,
      kelurahan:
        typeof kelurahan === "string" && kelurahan.trim() ? kelurahan.trim().slice(0, 100) : null,
      kecamatan:
        typeof kecamatan === "string" && kecamatan.trim() ? kecamatan.trim().slice(0, 100) : null,
      city: typeof city === "string" && city.trim() ? city.trim().slice(0, 100) : null,
    },
  });

  res.status(201).json({
    data: {
      id: student.id,
      status: student.status,
      package: pkg
        ? {
            name: pkg.name,
            price: pkg.price,
            sessionsQuota: pkg.sessionsQuota,
          }
        : null,
    },
  });

  // Notifikasi WhatsApp (tidak memblokir respons jika gagal)
  if (isOfflineMethod) {
    notifyOfflineRequest(student, packageType);
  } else if (pkg) {
    notifyRegistrationBill(student, pkg);
  }
});

export default router;
