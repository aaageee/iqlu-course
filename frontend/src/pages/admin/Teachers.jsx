import { useEffect, useState } from "react";
import { AlertCircle, Check, Pencil, Plus, RefreshCw } from "lucide-react";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import {
  createTeacher,
  deleteTeacher,
  getTeachers,
  updateTeacher,
} from "../../lib/api";

const EXPERTISE = {
  arabic: "Bahasa Arab",
  quran: "Al-Qur'an",
  both: "Keduanya",
};

const EMPTY_FORM = { name: "", email: "", password: "", whatsapp: "", expertise: "quran" };

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(null); // { mode: "add" | "edit", teacher? }
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setTeachers(await getTeachers());
      setError("");
    } catch (err) {
      setError(err.message ?? "Gagal memuat data pengajar");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    load();
  }, []);

  function openAdd() {
    setForm(EMPTY_FORM);
    setModal({ mode: "add" });
    setError("");
    setNotice("");
  }

  function openEdit(teacher) {
    setForm({
      name: teacher.name,
      email: teacher.user?.email ?? "",
      password: "",
      whatsapp: teacher.whatsapp,
      expertise: teacher.expertise,
    });
    setModal({ mode: "edit", teacher });
    setError("");
    setNotice("");
  }

  async function submitForm(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      if (modal.mode === "add") {
        await createTeacher({
          name: form.name,
          email: form.email,
          password: form.password,
          whatsapp: form.whatsapp,
          expertise: form.expertise,
        });
        setNotice("Pengajar baru ditambahkan.");
      } else {
        const payload = {
          name: form.name,
          email: form.email,
          whatsapp: form.whatsapp,
          expertise: form.expertise,
        };
        if (form.password) payload.password = form.password;
        await updateTeacher(modal.teacher.id, payload);
        setNotice("Data pengajar diperbarui.");
      }
      setModal(null);
      await load();
    } catch (err) {
      setError(err.message ?? "Gagal menyimpan pengajar");
    } finally {
      setBusy(false);
    }
  }

  async function removeTeacher(teacher) {
    setBusy(true);
    setError("");
    try {
      await deleteTeacher(teacher.id);
      setNotice(`${teacher.name} dinonaktifkan.`);
      setModal(null);
      await load();
    } catch (err) {
      setError(err.message ?? "Gagal menonaktifkan pengajar");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gold-ink">Pengajar</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-brand-dark">
            Manajemen pengajar
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Tambah pengajar, atur keahlian, dan nonaktifkan yang sudah tidak mengajar.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw size={16} strokeWidth={1.75} aria-hidden="true" />
            Muat ulang
          </Button>
          <Button onClick={openAdd}>
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Tambah pengajar
          </Button>
        </div>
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

      <div className="mt-6 overflow-x-auto rounded-2xl border border-line/70 bg-white shadow-card">
        <table className="min-w-[820px] w-full text-left text-sm">
          <thead className="bg-ivory-deep/60 text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Nama</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">WhatsApp</th>
              <th className="px-4 py-3 font-medium">Keahlian</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                  Memuat data…
                </td>
              </tr>
            ) : teachers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                  Belum ada pengajar.
                </td>
              </tr>
            ) : (
              teachers.map((teacher) => (
                <tr key={teacher.id}>
                  <td className="px-4 py-3 font-medium text-ink">{teacher.name}</td>
                  <td className="px-4 py-3 text-ink-muted">{teacher.user?.email}</td>
                  <td className="px-4 py-3 text-ink-muted">{teacher.whatsapp}</td>
                  <td className="px-4 py-3 text-ink-muted">{EXPERTISE[teacher.expertise]}</td>
                  <td className="px-4 py-3">
                    <Badge variant={teacher.isActive ? "success" : "neutral"}>
                      {teacher.isActive ? "Aktif" : "Non-Aktif"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openEdit(teacher)}>
                        <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setModal({ mode: "delete", teacher })}
                      >
                        Nonaktifkan
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={modal?.mode === "add" || modal?.mode === "edit"}
        title={modal?.mode === "add" ? "Tambah pengajar" : "Edit pengajar"}
        description={
          modal?.mode === "add"
            ? "Pengajar akan mendapat akun untuk masuk ke dashboard pengajar."
            : "Kosongkan kata sandi jika tidak ingin menggantinya."
        }
        onClose={() => setModal(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setModal(null)} disabled={busy}>
              Batal
            </Button>
            <Button type="submit" form="teacher-form" disabled={busy}>
              {busy ? "Menyimpan…" : "Simpan"}
            </Button>
          </>
        }
      >
        <form id="teacher-form" onSubmit={submitForm} className="space-y-3">
          <div>
            <label htmlFor="t-name" className="mb-1.5 block text-sm font-medium text-ink">
              Nama lengkap
            </label>
            <input
              id="t-name"
              type="text"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              className="h-11 w-full rounded-xl border border-line px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              placeholder="Ustadz Ahmad Fauzi"
            />
          </div>
          <div>
            <label htmlFor="t-email" className="mb-1.5 block text-sm font-medium text-ink">
              Email
            </label>
            <input
              id="t-email"
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              className="h-11 w-full rounded-xl border border-line px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              placeholder="nama@kursus.com"
            />
          </div>
          <div>
            <label htmlFor="t-password" className="mb-1.5 block text-sm font-medium text-ink">
              Kata sandi {modal?.mode === "edit" ? "(opsional)" : ""}
            </label>
            <input
              id="t-password"
              type="password"
              value={form.password}
              onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
              className="h-11 w-full rounded-xl border border-line px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              placeholder="Minimal 6 karakter"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="t-wa" className="mb-1.5 block text-sm font-medium text-ink">
                WhatsApp
              </label>
              <input
                id="t-wa"
                type="tel"
                value={form.whatsapp}
                onChange={(event) => setForm((prev) => ({ ...prev, whatsapp: event.target.value }))}
                className="h-11 w-full rounded-xl border border-line px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                placeholder="0812xxxx"
              />
            </div>
            <div>
              <label htmlFor="t-expertise" className="mb-1.5 block text-sm font-medium text-ink">
                Keahlian
              </label>
              <select
                id="t-expertise"
                value={form.expertise}
                onChange={(event) => setForm((prev) => ({ ...prev, expertise: event.target.value }))}
                className="h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              >
                <option value="quran">Al-Qur'an</option>
                <option value="arabic">Bahasa Arab</option>
                <option value="both">Keduanya</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={modal?.mode === "delete"}
        title="Nonaktifkan pengajar"
        description={`${modal?.teacher?.name ?? ""} tidak akan bisa masuk lagi. Riwayat sesi tetap tersimpan.`}
        onClose={() => setModal(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setModal(null)} disabled={busy}>
              Batal
            </Button>
            <Button onClick={() => removeTeacher(modal.teacher)} disabled={busy}>
              {busy ? "Memproses…" : "Ya, nonaktifkan"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          Pastikan semua sesi pengajar ini sudah dicatat sebelum dinonaktifkan.
        </p>
      </Modal>
    </div>
  );
}
