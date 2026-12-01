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

      <div className="relative mx-auto w-full max-w-4xl px-5 pb-20 pt-14 text-center md:px-8 md:pb-24 md:pt-20">
        <p className="inline-flex items-center gap-2 rounded-full border border-gold bg-gold-soft px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand-dark">
          <Sparkles size={14} strokeWidth={2} className="text-brand" aria-hidden="true" />
          Kelas privat · Online &amp; offline
        </p>

        <h1 className="mx-auto mt-6 max-w-3xl font-display text-4xl font-black leading-[1.14] tracking-tight text-brand-dark sm:text-5xl md:text-6xl">
          Ngaji dan bahasa Arab privat,{" "}
          <span className="inline-block rounded-2xl bg-gold/65 px-3 py-0.5 text-brand-dark">
            satu guru satu murid.
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-muted md:text-lg">
          Guru datang ke rumah atau mengajar lewat Zoom. Materi dimulai dari level Anda,
          termasuk kalau baru belajar dari nol.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button as="a" href="#daftar" size="lg">
            Daftar Sekarang
            <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
          </Button>
          <Button as="a" href="#paket" variant="outline" size="lg">
            Lihat Paket &amp; Harga
          </Button>
        </div>

        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-ink-muted">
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
    </section>
  );
}
