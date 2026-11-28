import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Check, RefreshCw, Search, UserPlus } from "lucide-react";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import { formatRupiah } from "../../lib/format";
import {
  assignTeacher,
  confirmStudentPayment,
  deactivateStudent,
  getStudents,
  getTeachers,
  renewStudent,
  setStudentPrice,
} from "../../lib/api";

const STATUS = {
  pending_price: { label: "Konfirmasi Harga", variant: "info" },
  pending_payment: { label: "Menunggu Bayar", variant: "warning" },
  active: { label: "Aktif", variant: "success" },
  inactive: { label: "Non-Aktif", variant: "neutral" },
};

const FILTERS = [
  { value: "", label: "Semua" },
  { value: "pending_price", label: "Menunggu Konfirmasi Harga" },
  { value: "pending_payment", label: "Menunggu Pembayaran" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Non-Aktif" },
];

const PROGRAM = { quran: "Al-Qur'an", arabic: "Bahasa Arab" };

function methodLabel(method) {
  return method.startsWith("offline") ? "Offline" : "Online";
}

function packageLabel(pkg) {
  if (!pkg) return "—";
  return `${pkg.sessionsQuota} sesi · ${formatRupiah(pkg.price)}`;
}

function rowClass(student) {
  if (student.status !== "active") return "";
  if (student.remainingSessions === 0) return "bg-rose-50/80";
  if (student.remainingSessions <= 3) return "bg-amber-50/80";
  return "";
}

export default function Students() {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [action, setAction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [priceForm, setPriceForm] = useState({ price: "500000", quota: "4", fee: "100000" });
  const [teacherId, setTeacherId] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [studentData, teacherData] = await Promise.all([getStudents(), getTeachers()]);
      setStudents(studentData);
      setTeachers(teacherData);
      setError("");
    } catch (err) {
      setError(err.message ?? "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    load();
  }, []);

  const visible = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return students.filter((student) => {
      if (filter && student.status !== filter) return false;
      if (!keyword) return true;
      return (
        student.name.toLowerCase().includes(keyword) ||
        student.whatsapp.includes(keyword)
      );
    });
  }, [students, filter, search]);

  function openAction(type, student) {
    setAction({ type, student });
    setError("");
    setNotice("");
    if (type === "price") {
      setPriceForm({
        price: String(student.package?.price ?? 500000),
        quota: String(student.package?.sessionsQuota ?? 4),
        fee: String(student.package?.teacherFeePerSession ?? 100000),
      });
    }
    if (type === "teacher") setTeacherId(student.teacher?.id ?? "");
  }

  async function submitAction() {
    if (!action) return;
    setBusy(true);
    setError("");

    try {
      if (action.type === "price") {
        await setStudentPrice(action.student.id, {
          price: Number(priceForm.price),
          sessionsQuota: Number(priceForm.quota),
          teacherFeePerSession: Number(priceForm.fee),
        });
        setNotice("Harga paket disimpan. Status berubah menjadi menunggu pembayaran.");
      } else if (action.type === "confirm") {
        await confirmStudentPayment(action.student.id);
        setNotice("Pembayaran dikonfirmasi. Kuota peserta sudah diaktifkan.");
      } else if (action.type === "renew") {
        await renewStudent(action.student.id);
        setNotice("Renewal selesai. Kuota bulan baru sudah diisi ulang.");
      } else if (action.type === "teacher") {
        await assignTeacher(action.student.id, teacherId);
        setNotice("Pengajar berhasil ditugaskan.");
      } else if (action.type === "deactivate") {
        await deactivateStudent(action.student.id);
        setNotice("Peserta dinonaktifkan. Data tetap tersimpan.");
      }
      setAction(null);
      await load();
    } catch (err) {
      setError(err.message ?? "Aksi gagal diproses");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gold-ink">Pendaftar</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-brand-dark">
            Manajemen peserta
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Konfirmasi pembayaran, atur harga offline, dan tugaskan pengajar.
          </p>
        </div>
        <Button variant="outline" onClick={load} disabled={loading}>
          <RefreshCw size={16} strokeWidth={1.75} aria-hidden="true" />
          Muat ulang
        </Button>
      </div>

      {error ? (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
          <AlertCircle size={18} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}

      {notice ? (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          <Check size={18} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                filter === item.value
                  ? "border-brand bg-brand text-ivory"
                  : "border-line bg-white text-ink-muted hover:border-brand/40 hover:text-brand"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative md:w-64">
          <Search
            size={16}
            strokeWidth={1.75}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama atau nomor WA"
            className="h-10 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-line/70 bg-white shadow-card">
        <table className="min-w-[900px] w-full text-left text-sm">
          <thead className="bg-ivory-deep/60 text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Nama</th>
              <th className="px-4 py-3 font-medium">Program</th>
              <th className="px-4 py-3 font-medium">Metode</th>
              <th className="px-4 py-3 font-medium">Paket</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Sisa Sesi</th>
              <th className="px-4 py-3 font-medium">Pengajar</th>
              <th className="px-4 py-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-ink-muted">
                  Memuat data…
                </td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-ink-muted">
                  Belum ada peserta pada filter ini.
                </td>
              </tr>
            ) : (
              visible.map((student) => {
                const status = STATUS[student.status];
                return (
                  <tr key={student.id} className={rowClass(student)}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{student.name}</p>
                      <p className="text-xs text-ink-muted">{student.whatsapp}</p>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{PROGRAM[student.program]}</td>
                    <td className="px-4 py-3 text-ink-muted">{methodLabel(student.method)}</td>
                    <td className="px-4 py-3 text-ink-muted">{packageLabel(student.package)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-medium ${
                          student.status === "active" && student.remainingSessions === 0
                            ? "text-rose-700"
                            : student.status === "active" && student.remainingSessions <= 3
                              ? "text-amber-700"
                              : "text-ink"
                        }`}
                      >
                        {student.remainingSessions}
                        {student.package ? ` / ${student.package.sessionsQuota}` : ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{student.teacher?.name ?? "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {student.status === "pending_price" ? (
                          <Button size="sm" onClick={() => openAction("price", student)}>
                            Set Harga
                          </Button>
                        ) : null}

                        {student.status === "pending_payment" ? (
                          <Button size="sm" onClick={() => openAction("confirm", student)}>
                            Konfirmasi Bayar
                          </Button>
                        ) : null}

                        {student.status === "active" ? (
                          <>
                            <Button size="sm" variant="outline" onClick={() => openAction("teacher", student)}>
                              <UserPlus size={14} strokeWidth={1.75} aria-hidden="true" />
                              Pengajar
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => openAction("renew", student)}>
                              Renewal
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => openAction("deactivate", student)}>
                              Nonaktifkan
                            </Button>
                          </>
                        ) : null}

                        {student.status === "inactive" ? (
                          <span className="text-xs text-ink-muted">Sudah non-aktif</span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs text-ink-muted">
        Baris kuning: sisa sesi 3 atau kurang. Baris merah: kuota habis.
      </p>

      {/* Modal set harga */}
      <Modal
        open={action?.type === "price"}
        title="Set harga & jumlah sesi"
        description={`Peserta: ${action?.student?.name ?? ""}. Harga ini khusus untuk peserta offline.`}
        onClose={() => setAction(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setAction(null)} disabled={busy}>
              Batal
            </Button>
            <Button onClick={submitAction} disabled={busy}>
              {busy ? "Menyimpan…" : "Simpan & minta pembayaran"}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label htmlFor="price" className="mb-1.5 block text-sm font-medium text-ink">
              Harga per bulan
            </label>
            <input
              id="price"
              type="number"
              min="1"
              value={priceForm.price}
              onChange={(event) => setPriceForm((prev) => ({ ...prev, price: event.target.value }))}
              className="h-11 w-full rounded-xl border border-line px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="quota" className="mb-1.5 block text-sm font-medium text-ink">
                Jumlah sesi
              </label>
              <input
                id="quota"
                type="number"
                min="1"
                max="30"
                value={priceForm.quota}
                onChange={(event) => setPriceForm((prev) => ({ ...prev, quota: event.target.value }))}
                className="h-11 w-full rounded-xl border border-line px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>
            <div>
              <label htmlFor="fee" className="mb-1.5 block text-sm font-medium text-ink">
                Honor guru / sesi
              </label>
              <input
                id="fee"
                type="number"
                min="0"
                value={priceForm.fee}
                onChange={(event) => setPriceForm((prev) => ({ ...prev, fee: event.target.value }))}
                className="h-11 w-full rounded-xl border border-line px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Modal assign pengajar */}
      <Modal
        open={action?.type === "teacher"}
        title="Tugaskan pengajar"
        description={`Peserta: ${action?.student?.name ?? ""}. Pilih guru yang sesuai program dan jadwal.`}
        onClose={() => setAction(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setAction(null)} disabled={busy}>
              Batal
            </Button>
            <Button onClick={submitAction} disabled={busy || !teacherId}>
              {busy ? "Menyimpan…" : "Tugaskan"}
            </Button>
          </>
        }
      >
        <label htmlFor="teacher" className="mb-1.5 block text-sm font-medium text-ink">
          Pengajar
        </label>
        <select
          id="teacher"
          value={teacherId}
          onChange={(event) => setTeacherId(event.target.value)}
          className="h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        >
          <option value="">Pilih pengajar</option>
          {teachers.map((teacher) => (
            <option key={teacher.id} value={teacher.id}>
              {teacher.name} — {teacher.expertise}
            </option>
          ))}
        </select>
      </Modal>

      {/* Modal konfirmasi umum */}
      <Modal
        open={["confirm", "renew", "deactivate"].includes(action?.type)}
        title={
          action?.type === "confirm"
            ? "Konfirmasi pembayaran"
            : action?.type === "renew"
              ? "Renewal bulan baru"
              : "Nonaktifkan peserta"
        }
        description={
          action?.type === "confirm"
            ? `Aktifkan kuota ${action?.student?.package?.sessionsQuota ?? 0} sesi untuk ${action?.student?.name ?? ""}?`
            : action?.type === "renew"
              ? `Isi ulang kuota ${action?.student?.name ?? ""} ke ${action?.student?.package?.sessionsQuota ?? 0} sesi?`
              : `${action?.student?.name ?? ""} tidak akan muncul di daftar aktif. Data tetap tersimpan.`
        }
        onClose={() => setAction(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setAction(null)} disabled={busy}>
              Batal
            </Button>
            <Button onClick={submitAction} disabled={busy}>
              {busy ? "Memproses…" : "Ya, lanjutkan"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          Pastikan pembayaran sudah diterima sebelum melanjutkan. Aksi ini langsung mengubah data
          peserta.
        </p>
      </Modal>
    </div>
  );
}
