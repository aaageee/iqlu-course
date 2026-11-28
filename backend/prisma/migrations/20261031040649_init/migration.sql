-- CreateEnum
CREATE TYPE "Role" AS ENUM ('admin', 'teacher');

-- CreateEnum
CREATE TYPE "Expertise" AS ENUM ('arabic', 'quran', 'both');

-- CreateEnum
CREATE TYPE "Program" AS ENUM ('arabic', 'quran');

-- CreateEnum
CREATE TYPE "Method" AS ENUM ('online', 'offline_zone1', 'offline_zone2', 'offline_zone3_custom');

-- CreateEnum
CREATE TYPE "PackageType" AS ENUM ('santai', 'reguler', 'intensif');

-- CreateEnum
CREATE TYPE "DistanceZone" AS ENUM ('zone1', 'zone2', 'zone3');

-- CreateEnum
CREATE TYPE "StudentStatus" AS ENUM ('pending_price', 'pending_payment', 'active', 'inactive');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('pending', 'confirmed');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "teachers" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "expertise" "Expertise" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "teachers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "packages" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "program" "Program" NOT NULL,
    "method" "Method" NOT NULL,
    "package_type" "PackageType" NOT NULL,
    "sessions_quota" INTEGER NOT NULL,
    "price" INTEGER NOT NULL,
    "teacher_fee_per_session" INTEGER NOT NULL,
    "margin_per_session" INTEGER NOT NULL,
    "is_custom" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "students" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "program" "Program" NOT NULL,
    "method" "Method" NOT NULL,
    "distance_zone" "DistanceZone" NOT NULL,
    "package_id" TEXT,
    "status" "StudentStatus" NOT NULL,
    "remaining_sessions" INTEGER NOT NULL DEFAULT 0,
    "teacher_id" TEXT,
    "preferred_schedule" JSONB,
    "address" TEXT,
    "meeting_link" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "students_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions_log" (
    "id" TEXT NOT NULL,
    "student_id" TEXT NOT NULL,
    "teacher_id" TEXT NOT NULL,
    "completed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "earned_honor" INTEGER NOT NULL,
    "catatan_progres" TEXT NOT NULL,
    "is_paid" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "sessions_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" TEXT NOT NULL,
    "student_id" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "month_period" TEXT NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'pending',
    "confirmed_at" TIMESTAMP(3),
    "confirmed_by" TEXT,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "teachers_user_id_key" ON "teachers"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "packages_program_method_package_type_is_custom_key" ON "packages"("program", "method", "package_type", "is_custom");

-- CreateIndex
CREATE INDEX "students_status_deleted_at_idx" ON "students"("status", "deleted_at");

-- CreateIndex
CREATE INDEX "students_teacher_id_idx" ON "students"("teacher_id");

-- CreateIndex
CREATE INDEX "sessions_log_teacher_id_completed_at_idx" ON "sessions_log"("teacher_id", "completed_at");

-- CreateIndex
CREATE INDEX "sessions_log_is_paid_idx" ON "sessions_log"("is_paid");

-- CreateIndex
CREATE INDEX "payments_student_id_month_period_idx" ON "payments"("student_id", "month_period");

-- AddForeignKey
ALTER TABLE "teachers" ADD CONSTRAINT "teachers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_package_id_fkey" FOREIGN KEY ("package_id") REFERENCES "packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_teacher_id_fkey" FOREIGN KEY ("teacher_id") REFERENCES "teachers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions_log" ADD CONSTRAINT "sessions_log_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions_log" ADD CONSTRAINT "sessions_log_teacher_id_fkey" FOREIGN KEY ("teacher_id") REFERENCES "teachers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
