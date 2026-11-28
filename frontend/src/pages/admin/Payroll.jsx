import { useEffect, useState } from "react";
import { AlertCircle, Check, RefreshCw, Wallet } from "lucide-react";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import { formatRupiah } from "../../lib/format";
import { getPayroll, payPayroll } from "../../lib/api";

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export default function Payroll() {
  const [month, setMonth] = useState(currentMonth());
  const [data, setData] = useState({ rows: [], totalHonor: 0, month: currentMonth() });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [payTarget, setPayTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load(selected = month) {
    setLoading(true);
    try {
      setData(await getPayroll(selected));
      setError("");
    } catch (err) {
      setError(err.message ?? "Gagal memuat rekap payroll");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    load(month);
  }, [month]);

  async function markPaid() {
    if (!payTarget) return;
    setBusy(true);
    setError("");
    try {
      await payPayroll(payTarget.teacherId, month);
      setNotice(`Honor ${payTarget.teacherName} ditandai sudah dibayar.`);
      setPayTarget(null);
      await load(month);
    } catch (err) {
      setError(err.message ?? "Gagal menandai pembayaran");
    } finally {
      setBusy(false);
    }
  }

  const isCurrentMonth = month === currentMonth();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gold-ink">Payroll</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-brand-dark">
            Rekap honor pengajar
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Dihitung dari sesi selesai yang belum dibayar pada bulan terpilih.
          </p>
        </div>
        <div className="flex items-end gap-2">
          <div>
            <label htmlFor="month" className="mb-1.5 block text-xs font-medium text-ink-muted">
              Bulan
            </label>
            <input
              id="month"
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <Button variant="outline" onClick={() => load(month)} disabled={loading}>
            <RefreshCw size={16} strokeWidth={1.75} aria-hidden="true" />
            Muat ulang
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

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-line/70 bg-white p-5 shadow-card">
          <p className="text-xs uppercase tracking-[0.16em] text-gold-ink">Total honor terutang</p>
          <p className="mt-2 font-display text-3xl font-semibold text-brand">
            {formatRupiah(data.totalHonor)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Bulan {data.month}</p>
        </div>
        <div className="rounded-2xl border border-line/70 bg-white p-5 shadow-card">
          <p className="text-xs uppercase tracking-[0.16em] text-gold-ink">Pengajar dengan sesi</p>
          <p className="mt-2 font-display text-3xl font-semibold text-brand-dark">
            {data.rows.length}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {isCurrentMonth ? "Bulan berjalan" : "Arsip bulan lalu (hanya lihat)"}
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-line/70 bg-white shadow-card">
        <table className="min-w-[720px] w-full text-left text-sm">
          <thead className="bg-ivory-deep/60 text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Pengajar</th>
              <th className="px-4 py-3 font-medium">Total Sesi</th>
              <th className="px-4 py-3 font-medium">Honor Terutang</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                  Memuat rekap…
                </td>
              </tr>
            ) : data.rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                  Belum ada sesi selesai yang belum dibayar pada bulan ini.
                </td>
              </tr>
            ) : (
              data.rows.map((row) => (
                <tr key={row.teacherId}>
                  <td className="px-4 py-3 font-medium text-ink">{row.teacherName}</td>
                  <td className="px-4 py-3 text-ink-muted">{row.totalSessions} sesi</td>
                  <td className="px-4 py-3 font-medium text-brand">{formatRupiah(row.totalHonor)}</td>
                  <td className="px-4 py-3">
                    <Badge variant="warning">Belum dibayar</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      onClick={() => setPayTarget(row)}
                      disabled={!isCurrentMonth}
                    >
                      <Wallet size={14} strokeWidth={1.75} aria-hidden="true" />
                      Tandai dibayar
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs text-ink-muted">
        Tombol pembayaran hanya aktif untuk bulan berjalan. Bulan sebelumnya bersifat arsip.
      </p>

      <Modal
        open={Boolean(payTarget)}
        title="Tandai honor sudah dibayar"
        description={`${payTarget?.teacherName ?? ""} — ${formatRupiah(payTarget?.totalHonor ?? 0)} untuk ${payTarget?.totalSessions ?? 0} sesi.`}
        onClose={() => setPayTarget(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setPayTarget(null)} disabled={busy}>
              Batal
            </Button>
            <Button onClick={markPaid} disabled={busy}>
              {busy ? "Memproses…" : "Ya, sudah dibayar"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          Setelah ditandai, sesi ini tidak muncul lagi di rekap bulan berjalan.
        </p>
      </Modal>
    </div>
  );
}
