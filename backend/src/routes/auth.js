import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { signToken, requireAuth } from "../lib/auth.js";

const router = Router();

/** POST /api/auth/login */
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(422).json({ error: "Email dan kata sandi wajib diisi" });
  }

  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    include: { teacher: true },
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Email atau kata sandi salah" });
  }

  if (user.teacher?.deletedAt) {
    return res.status(403).json({ error: "Akun pengajar ini sudah dinonaktifkan" });
  }

  res.json({
    data: {
      token: signToken(user),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.teacher?.name ?? "Admin",
      },
    },
  });
});

/** GET /api/auth/me */
router.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.sub },
    include: { teacher: true },
  });

  if (!user) return res.status(401).json({ error: "Akun tidak ditemukan" });

  res.json({
    data: {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.teacher?.name ?? "Admin",
    },
  });
});

export default router;
