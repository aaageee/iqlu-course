import { useMemo, useState } from "react";
import { Check, Crown, MessageCircle } from "lucide-react";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { formatRupiah } from "../../lib/format";
import { PROGRAMS, WA_CS } from "../../lib/constants";

const METHOD_TABS = [
  { key: "online", label: "Online" },
  { key: "offline", label: "Offline" },
];

const PACKAGE_ORDER = ["santai", "reguler", "intensif"];

function PackageCard({ pkg, program, onSelect }) {
  const isFeatured = pkg.packageType === "intensif";

  return (
    <article
      className={`relative flex h-full flex-col rounded-2xl p-6 md:p-7 ${
        isFeatured
          ? "border-2 border-brand bg-white shadow-lift md:-mt-4 md:mb-4"
          : "border border-line bg-white shadow-card"
      }`}
    >
      {isFeatured ? (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <Badge variant="gold" className="gap-1.5 shadow-sm">
            <Crown size={13} strokeWidth={2} aria-hidden="true" />
            Paling Populer
          </Badge>
        </div>
      ) : null}

      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-extrabold text-brand-dark">
          {pkg.name.split("—").pop().trim()}
        </h3>
        <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-xs font-bold text-brand-dark">
          {pkg.sessionsQuota} sesi
        </span>
      </div>

      <p className="mt-5 flex flex-wrap items-baseline gap-x-1.5 font-display text-3xl font-black leading-none text-brand md:text-4xl">
        {formatRupiah(pkg.price)}
        <span className="font-body text-xs font-medium text-ink-muted">/ bulan</span>
      </p>

      <ul className="mt-6 flex-1 space-y-3 text-sm text-ink-muted">
        <li className="flex gap-2">
          <Check size={16} strokeWidth={2} className="mt-0.5 shrink-0 text-brand-hover" aria-hidden="true" />
          Privat satu guru satu murid, {pkg.sessionsQuota} sesi per bulan
        </li>
        <li className="flex gap-2">
          <Check size={16} strokeWidth={2} className="mt-0.5 shrink-0 text-brand-hover" aria-hidden="true" />
          Belajar lewat Zoom atau Google Meet
        </li>
        <li className="flex gap-2">
          <Check size={16} strokeWidth={2} className="mt-0.5 shrink-0 text-brand-hover" aria-hidden="true" />
          Catatan progres tiap sesi
        </li>
        <li className="flex gap-2">
          <Check size={16} strokeWidth={2} className="mt-0.5 shrink-0 text-brand-hover" aria-hidden="true" />
          Jam belajar disepakati dengan guru
        </li>
      </ul>

      <Button
        variant={isFeatured ? "primary" : "outline"}
        className="mt-7 w-full"
        onClick={() => onSelect({ program, method: "online", packageType: pkg.packageType })}
      >
        Pilih Paket
      </Button>
    </article>
  );
}

export default function Pricing({ packages = [], loading = false, onSelect }) {
  const [program, setProgram] = useState("quran");
  const [methodKey, setMethodKey] = useState("online");

  const selectedProgram = PROGRAMS.find((item) => item.value === program);

  const cards = useMemo(
    () =>
      packages
        .filter((pkg) => pkg.program === program && pkg.method === "online")
        .sort(
          (a, b) => PACKAGE_ORDER.indexOf(a.packageType) - PACKAGE_ORDER.indexOf(b.packageType)
        ),
    [packages, program]
  );

  const offlineMinPrice = useMemo(() => {
    const list = packages.filter(
      (pkg) => pkg.program === program && pkg.method.startsWith("offline_")
    );
    if (list.length === 0) return null;
    return Math.min(...list.map((pkg) => pkg.price));
  }, [packages, program]);

  const csLink = `https://wa.me/${WA_CS}?text=${encodeURIComponent(
    `Assalamualaikum, saya ingin tanya biaya kelas offline program ${selectedProgram?.label}.`
  )}`;

  return (
    <Section id="paket">
      <SectionHeading
        eyebrow="Paket & Harga"
        title="Empat, enam, atau delapan sesi setiap bulan"
        description="Setiap paket berlaku satu bulan dan privat satu guru satu murid. Sisa sesi tidak berpindah ke bulan berikutnya."
      />

      <div className="mt-10 flex flex-col items-center gap-4">
        <div
          className="inline-flex rounded-full border border-line bg-white p-1"
          role="tablist"
          aria-label="Pilih program"
        >
          {PROGRAMS.map((item) => {
            const active = item.value === program;
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setProgram(item.value)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                  active ? "bg-brand text-white shadow-sm" : "text-ink-muted hover:text-brand"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex max-w-full flex-wrap justify-center gap-2" role="group" aria-label="Pilih metode belajar">
          {METHOD_TABS.map((tab) => {
            const active = tab.key === methodKey;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={active}
                onClick={() => setMethodKey(tab.key)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-brand bg-brand/5 text-brand"
                    : "border-line bg-transparent text-ink-muted hover:border-brand/40 hover:text-brand"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="mt-12 grid gap-6 md:grid-cols-3" aria-hidden="true">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-96 animate-pulse rounded-2xl bg-ivory-deep" />
          ))}
        </div>
      ) : methodKey === "offline" ? (
        <div className="mx-auto mt-12 max-w-2xl rounded-2xl border-2 border-gold bg-white p-7 shadow-card md:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-soft text-brand-dark">
              <MessageCircle size={20} strokeWidth={2} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-extrabold text-brand-dark">
                Biaya kelas offline menyesuaikan jarak
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Setiap guru kami tinggal di wilayah yang berbeda. Supaya biayanya pas, admin
                menghitung perkiraan jarak dari kecamatan dan kota Anda. Isi kelurahan, kecamatan,
                dan kota di form, nanti admin kabari lewat WhatsApp.
              </p>
            </div>
          </div>

          {offlineMinPrice ? (
            <div className="mt-6 rounded-xl border border-line/70 bg-ivory p-5">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
                Kelas offline {selectedProgram?.label}
              </p>
              <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 font-display text-3xl leading-none text-brand">
                Mulai dari {formatRupiah(offlineMinPrice)}
                <span className="font-body text-xs font-normal text-ink-muted">/ bulan</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                Tergantung jarak dan jumlah sesi yang dipilih.
              </p>
            </div>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button
              as="a"
              href={csLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1"
            >
              Chat CS via WhatsApp
            </Button>
            <Button as="a" href="#daftar" variant="outline" className="flex-1">
              Isi form pendaftaran
            </Button>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ink-muted">
            Admin mengonfirmasi biaya sebelum kelas pertama dimulai.
          </p>
        </div>
      ) : (
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {cards.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              program={program}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}

      <p className="mt-8 text-center text-xs text-ink-muted">
        Harga sudah termasuk honor guru dan ditagihkan di awal bulan.
      </p>
    </Section>
  );
}
