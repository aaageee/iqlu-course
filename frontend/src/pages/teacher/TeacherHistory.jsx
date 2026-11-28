import { useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import { formatRupiah } from "../../lib/format";
import { getMyHistory } from "../../lib/api";

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function formatDateTime(value) {
  return dateFormatter.format(new Date(value));
}

export default function TeacherHistory() {
  const [month, setMonth] = useState(currentMonth());
  const [data, setData] = useState({
    rows: [],
    totalSessions: 0,
    totalHonor: 0,
    paidHonor: 0,
    unpaidHonor: 0,
    month: currentMonth(),
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(selected = month) {
    setLoading(true);
    try {
      setData(await getMyHistory(selected));
      setError("");
    } catch (err) {
      setError(err.message ?? "Gagal memuat riwayat sesi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    load(month);
  }, [month]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gold-ink">Riwayat</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-brand-dark md:text-3xl">
            Riwayat sesi
          </h1>
          <p className="mt-1 text-sm text-ink-muted">Catatan mengajar dan honor Anda.</p>
        </div>
        <div className="flex items-end gap-2">
          <div>
            <label htmlFor="history-month" className="mb-1.5 block text-xs font-medium text-ink-muted">
              Bulan
            </label>
            <input
              id="history-month"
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

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-line/70 bg-white p-4 shadow-card">
          <p className="text-xs uppercase tracking-[0.14em] text-gold-ink">Total sesi</p>
          <p className="mt-1 font-display text-2xl font-semibold text-brand-dark">
            {data.totalSessions}
          </p>
        </div>
        <div className="rounded-2xl border border-line/70 bg-white p-4 shadow-card">
          <p className="text-xs uppercase tracking-[0.14em] text-gold-ink">Total honor</p>
          <p className="mt-1 font-display text-2xl font-semibold text-brand">
            {formatRupiah(data.totalHonor)}
          </p>
        </div>
        <div className="rounded-2xl border border-line/70 bg-white p-4 shadow-card">
          <p className="text-xs uppercase tracking-[0.14em] text-gold-ink">Belum dibayar</p>
          <p className="mt-1 font-display text-2xl font-semibold text-amber-700">
            {formatRupiah(data.unpaidHonor)}
          </p>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-line/70 bg-white shadow-card">
        <table className="min-w-[640px] w-full text-left text-sm">
          <thead className="bg-ivory-deep/60 text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Murid</th>
              <th className="px-4 py-3 font-medium">Tanggal</th>
              <th className="px-4 py-3 font-medium">Catatan</th>
              <th className="px-4 py-3 font-medium">Honor</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                  Memuat riwayat…
                </td>
              </tr>
            ) : data.rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                  Belum ada sesi pada bulan ini.
                </td>
              </tr>
            ) : (
              data.rows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-medium text-ink">{row.studentName}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-muted">
                    {formatDateTime(row.completedAt)}
                  </td>
                  <td className="max-w-xs px-4 py-3 text-ink-muted">{row.catatanProgres}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-brand">
                    {formatRupiah(row.earnedHonor)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={row.isPaid ? "success" : "warning"}>
                      {row.isPaid ? "Sudah dibayar" : "Belum dibayar"}
                    </Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs text-ink-muted">
        Riwayat bersifat hanya-lihat. Perubahan status pembayaran dilakukan admin lewat payroll.
      </p>
    </div>
  );
}
