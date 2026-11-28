import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import packagesRouter from "./routes/packages.js";
import registrationsRouter from "./routes/registrations.js";
import authRouter from "./routes/auth.js";
import adminRouter from "./routes/admin.js";
import teacherRouter from "./routes/teacher.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === "production";
// Saat deploy, backend ikut menyajikan hasil build frontend (satu URL).
const frontendDist = path.resolve(__dirname, "../../frontend/dist");

const app = express();

app.use(
  cors({
    origin: (process.env.FRONTEND_URL ?? "http://localhost:5173").split(","),
  })
);
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", env: process.env.NODE_ENV ?? "development" });
});

app.use("/api/packages", packagesRouter);
app.use("/api/registrations", registrationsRouter);
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/teacher", teacherRouter);

if (isProduction) {
  app.use(
    express.static(frontendDist, {
      index: false,
      setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      },
    })
  );

  // SPA fallback: semua GET non-API dilayani index.html
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) return next();
    res.sendFile(path.join(frontendDist, "index.html"), (error) => {
      if (error) next(error);
    });
  });
}

app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint tidak ditemukan" });
});

// Express 5 meneruskan async error ke middleware ini
app.use((err, _req, res, _next) => {
  console.error("[server error]", err);
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Body JSON tidak valid" });
  }
  res.status(500).json({ error: "Terjadi kesalahan pada server" });
});

const port = Number(process.env.PORT ?? 5000);

app.listen(port, () => {
  console.log(`Server kursus berjalan di http://localhost:${port} (${process.env.NODE_ENV})`);
});
