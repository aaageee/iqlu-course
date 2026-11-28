# Build produksi: frontend di-build, backend menyajikan hasil build-nya.
# Cocok untuk Railway / Render / VPS (Fase 6).

FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ── Frontend ────────────────────────────────────────────────
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm ci --include=dev

COPY frontend/ ./frontend/
RUN cd frontend && npm run build

# ── Backend ─────────────────────────────────────────────────
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --include=dev

COPY backend/ ./backend/
RUN cd backend && npx prisma generate

ENV NODE_ENV=production
WORKDIR /app/backend

EXPOSE 8080

# Migrasi + seed idempotent setiap start, lalu jalankan server.
CMD ["sh", "-c", "npx prisma migrate deploy && node prisma/seed.js && node src/index.js"]
