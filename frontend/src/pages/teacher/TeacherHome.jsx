import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  Clock,
  ExternalLink,
  Link2,
  Loader2,
  MapPin,
  Pencil,
  Video,
} from "lucide-react";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import { completeSession, getMyStudents, updateMeetingLink } from "../../lib/api";

const PROGRAM = { quran: "Al-Qur'an", arabic: "Bahasa Arab" };

function methodLabel(method) {
  return method.startsWith("offline") ? "Offline" : "Online";
}

function quotaVariant(remaining) {
  if (remaining === 0) return "danger";
  if (remaining <= 3) return "warning";
  return "success";
}

function scheduleText(student) {
  const schedule = student.preferredSchedule;
  if (!schedule || typeof schedule !== "object") return "Jadwal belum diisi";
  const days = Array.isArray(schedule.days) && schedule.days.length > 0 ? schedule.days.join(", ") : "Hari belum dipilih";
  return schedule.timeRange ? `${days} · ${schedule.timeRange}` : days;
}

function locationText(student) {
  const parts = [student.kelurahan, student.kecamatan, student.city].filter(Boolean);
  if (parts.length === 0) return "Lokasi belum diisi";
  return parts.join(", ");
}

export default function TeacherHome() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [target, setTarget] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [linkDraft, setLinkDraft] = useState("");
  const [savingLink, setSavingLink] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setStudents(await getMyStudents());
      setError("");
    } catch (err) {
      setError(err.message ?? "Gagal memuat daftar murid");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    load();
  }, []);

  async function submitSession(event) {
    event.preventDefault();
    if (note.trim().length < 5) {
      setError("Catatan progres minimal 5 karakter");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const result = await completeSession(target.id, note.trim());
      setNotice(
        `Sesi ${target.name} tercatat. Sisa kuota ${result.remainingSessions} dari ${result.sessionsQuota} sesi.`
      );
      setTarget(null);
      setNote("");
      await load();
    } catch (err) {
      setError(err.message ?? "Gagal menyimpan sesi");
    } finally {
      setBusy(false);
    }
  }

  function startEditLink(student) {
    setEditingLink(student.id);
    setLinkDraft(student.meetingLink ?? "");
    setError("");
  }

  async function saveLink(student) {
    setSavingLink(true);
    setError("");
    try {
      await updateMeetingLink(student.id, linkDraft.trim());
      setEditingLink(null);
      setNotice(`Link kelas ${student.name} disimpan.`);
      await load();
    } catch (err) {
      setError(err.message ?? "Gagal menyimpan link");
    } finally {
      setSavingLink(false);
    }
  }

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gold-ink">Murid saya</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-brand-dark md:text-3xl">
            {loading ? "Memuat…" : `${students.length} murid aktif`}
          </h1>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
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

      {loading ? (
        <div className="mt-6 space-y-4" aria-hidden="true">
          {[0, 1].map((item) => (
            <div key={item} className="h-48 animate-pulse rounded-2xl bg-white/70" />
          ))}
        </div>
      ) : students.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-line/70 bg-white p-8 text-center shadow-card">
          <p className="text-sm text-ink-muted">
            Belum ada murid yang ditugaskan. Admin akan mengabari lewat WhatsApp.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {students.map((student) => {
            const isOnline = !student.method.startsWith("offline");
            const quota = student.package?.sessionsQuota;

            return (
              <article
                key={student.id}
                className="flex flex-col rounded-2xl border border-line/70 bg-white p-5 shadow-card"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-brand-dark">
                      {student.name}
                    </h2>
                    <p className="mt-1 text-xs text-ink-muted">
                      {PROGRAM[student.program]} · {methodLabel(student.method)}
                    </p>
                  </div>
                  <Badge variant={quotaVariant(student.remainingSessions)}>
                    {student.remainingSessions} / {quota ?? "-"} sesi
                  </Badge>
                </div>

                <div className="mt-4 flex-1 space-y-2.5 text-sm text-ink-muted">
                  <p className="flex items-start gap-2">
                    <Clock size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-gold-ink" aria-hidden="true" />
                    {scheduleText(student)}
                  </p>

                  {isOnline ? (
                    <div className="flex items-start gap-2">
                      <Video size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-gold-ink" aria-hidden="true" />
                      <div className="min-w-0">
                        {student.meetingLink ? (
                          <a
                            href={student.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 break-all text-brand underline-offset-2 hover:underline"
                          >
                            {student.meetingLink}
                            <ExternalLink size={12} strokeWidth={2} aria-hidden="true" />
                          </a>
                        ) : (
                          <span>Link Zoom/Meet belum diatur</span>
                        )}
                      </div>
                      {editingLink !== student.id ? (
                        <button
                          type="button"
                          onClick={() => startEditLink(student)}
                          className="ml-auto shrink-0 rounded-lg p-1 text-ink-muted hover:bg-ivory-deep hover:text-ink"
                          aria-label={`Atur link kelas ${student.name}`}
                        >
                          <Pencil size={14} strokeWidth={1.75} />
                        </button>
                      ) : null}
                    </div>
                  ) : (
                    <p className="flex items-start gap-2">
                      <MapPin size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-gold-ink" aria-hidden="true" />
                      {locationText(student)}
                    </p>
                  )}
                </div>

                {editingLink === student.id ? (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      saveLink(student);
                    }}
                    className="mt-3 flex gap-2"
                  >
                    <input
                      type="url"
                      value={linkDraft}
                      onChange={(event) => setLinkDraft(event.target.value)}
                      placeholder="https://meet.google.com/..."
                      className="h-10 min-w-0 flex-1 rounded-xl border border-line px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                    />
                    <Button type="submit" size="sm" disabled={savingLink}>
                      {savingLink ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} strokeWidth={1.75} />}
                      Simpan
                    </Button>
                  </form>
                ) : null}

                <Button
                  className="mt-5 w-full"
                  disabled={student.remainingSessions === 0}
                  onClick={() => {
                    setTarget(student);
                    setNote("");
                    setError("");
                    setNotice("");
                  }}
                >
                  {student.remainingSessions === 0 ? "Kuota habis" : "Selesai Sesi"}
                </Button>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(target)}
        title="Selesai sesi"
        description={
          target
            ? `${target.name} · sisa ${target.remainingSessions} dari ${target.package?.sessionsQuota ?? "-"} sesi`
            : ""
        }
        onClose={() => setTarget(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setTarget(null)} disabled={busy}>
              Batal
            </Button>
            <Button type="submit" form="session-form" disabled={busy}>
              {busy ? "Menyimpan…" : "Simpan & kurangi kuota"}
            </Button>
          </>
        }
      >
        <form id="session-form" onSubmit={submitSession}>
          <label htmlFor="note" className="mb-1.5 block text-sm font-medium text-ink">
            Catatan progres <span className="text-rose-700">*</span>
          </label>
          <textarea
            id="note"
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            placeholder="Contoh: Tajwid sudah membaik, lanjut ke makhorijul huruf"
          />
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Catatan ini dikirim ke murid lewat WhatsApp bersama sisa kuota.
          </p>
        </form>
      </Modal>
    </div>
  );
}
