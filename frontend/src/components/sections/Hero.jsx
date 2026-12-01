import { ArrowRight, Check, Sparkles } from "lucide-react";
import Button from "../ui/Button";

const BASE = import.meta.env.BASE_URL ?? "/";

const POINTS = [
  "Guru ke rumah atau via Zoom",
  "4–8 sesi per bulan",
  "Catatan progres tiap sesi",
];

export default function Hero() {
  return (
    <section id="beranda" className="relative overflow-hidden scroll-mt-20">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{ backgroundImage: `url(${BASE}pattern.svg)`, backgroundSize: "160px 160px" }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-gold/35 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-5 pb-20 pt-12 md:grid-cols-[1.12fr_0.88fr] md:items-center md:px-8 md:pb-24 md:pt-18">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-gold bg-gold-soft px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand-dark">
            <Sparkles size={14} strokeWidth={2} className="text-brand" aria-hidden="true" />
            Kelas privat · Online &amp; offline
          </p>

          <h1 className="mt-6 max-w-xl font-display text-4xl font-black leading-[1.14] tracking-tight text-brand-dark sm:text-5xl md:text-[3.4rem]">
            Ngaji dan bahasa Arab privat,{" "}
            <span className="inline-block rounded-2xl bg-gold/65 px-2.5 py-0.5 text-brand-dark">
              satu guru satu murid.
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-muted md:text-lg">
            Guru datang ke rumah atau mengajar lewat Zoom. Materi dimulai dari level Anda,
            termasuk kalau baru belajar dari nol.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button as="a" href="#daftar" size="lg">
              Daftar Sekarang
              <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
            </Button>
            <Button as="a" href="#paket" variant="outline" size="lg">
              Lihat Paket &amp; Harga
            </Button>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ink-muted">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold text-brand-dark">
                  <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div
            className="absolute -left-3 -top-3 h-full w-full rounded-3xl border-2 border-gold bg-gold-soft/60"
            aria-hidden="true"
          />
          <div className="relative overflow-hidden rounded-3xl border-t-4 border-gold bg-brand-dark p-7 text-ivory shadow-lift md:p-9">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{ backgroundImage: `url(${BASE}pattern.svg)`, backgroundSize: "120px 120px" }}
              aria-hidden="true"
            />
            <div className="flex items-center justify-between">
              <p className="font-display text-xs font-extrabold uppercase tracking-[0.2em] text-gold">
                Cara kerjanya
              </p>
              <span className="rounded-full bg-gold/20 px-3 py-1 font-display text-xs font-bold text-gold">
                اقرأ اتل
              </span>
            </div>

            <p className="mt-4 font-display text-2xl font-extrabold leading-snug text-white md:text-[1.7rem]">
              Tidak ada kelas grup. Setiap sesi hanya Anda dan guru. Jadwal disepakati
              setelah pembayaran dikonfirmasi.
            </p>

            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-center">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-ivory/60">
                  Format
                </dt>
                <dd className="mt-1 font-display text-2xl font-black text-gold">1-on-1</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-ivory/60">
                  Kuota
                </dt>
                <dd className="mt-1 font-display text-2xl font-black text-gold">4–8</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-ivory/60">
                  Sesi
                </dt>
                <dd className="mt-1 font-display text-2xl font-black text-gold">/bulan</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
