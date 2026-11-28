import { Router } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

const PROGRAM = ["arabic", "quran"];

/**
 * GET /api/packages?program=arabic|quran
 * Mengembalikan paket standar (is_custom = false) untuk landing page.
 */
router.get("/", async (req, res) => {
  const { program } = req.query;
  const where = { isCustom: false };

  if (program) {
    if (!PROGRAM.includes(program)) {
      return res.status(400).json({ error: "Parameter program harus arabic atau quran" });
    }
    where.program = program;
  }

  const packages = await prisma.package.findMany({
    where,
    orderBy: [{ program: "asc" }, { method: "asc" }, { sessionsQuota: "asc" }],
    select: {
      id: true,
      name: true,
      program: true,
      method: true,
      packageType: true,
      sessionsQuota: true,
      price: true,
    },
  });

  res.json({ data: packages });
});

export default router;
