# IQLU (Iqro Utlu) — Platform Kursus Privat Bahasa Arab & Al-Qur'an

Aplikasi web manajemen kursus privat 1-on-1 Bahasa Arab & Al-Qur'an dengan sistem kuota bulanan, pemisahan akses peran (Admin & Pengajar), serta integrasi notifikasi WhatsApp otomatis.

## Tech Stack

| Bagian | Teknologi |
|---|---|
| Frontend | React 19 + Vite 8 + Tailwind CSS 4 |
| Backend | Node.js 22 + Express 5 |
| ORM & Database | Prisma 6 + PostgreSQL 16 |
| Autentikasi | JWT + bcrypt |
| WhatsApp Gateway | Fonnte (otomatis mock di environment `development`) |

## Struktur Direktori

```text
.
├── frontend/            Aplikasi React (Landing Page, Dashboard Admin, Dashboard Pengajar)
├── backend/             REST API Express + Prisma ORM
│   ├── prisma/          Schema database, migrasi, dan seeder
│   ├── services/        Service integrasi WhatsApp
│   └── src/             Routes & middleware
└── Dockerfile           Konfigurasi container produksi
```

## Menjalankan Secara Lokal

### 1. Backend

```bash
cd backend
cp .env.example .env          # sesuaikan DATABASE_URL dan JWT_SECRET
npm install
npx prisma migrate dev
npm run db:seed
npm run dev                   # berjalan di http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                   # berjalan di http://localhost:5173
```

## Preview Statis (GitHub Pages)

Repository ini dilengkapi workflow GitHub Actions (`.github/workflows/deploy-pages.yml`) untuk mem-build `frontend` ke **GitHub Pages**. Ketika dibuka dari domain `*.github.io`, aplikasi otomatis menjalankan mode demo interaktif di browser tanpa memerlukan server backend aktif.
