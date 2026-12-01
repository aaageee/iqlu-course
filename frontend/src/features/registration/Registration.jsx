import { useMemo, useState } from "react";
import { AlertCircle, ArrowRight, Check, CircleHelp, Loader2, MessageCircle } from "lucide-react";
import Section from "../../components/ui/Section";
import SectionHeading from "../../components/ui/SectionHeading";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import { createRegistration } from "../../lib/api";
import { formatRupiah } from "../../lib/format";
import {
  BANK,
  DAYS,
  METHODS,
  PACKAGE_TYPES,
  PROGRAMS,
  TIME_RANGES,
} from "../../lib/constants";

const INITIAL_FORM = {
  name: "",
  whatsapp: "",
  program: "quran",
  method: "online",
  packageType: "intensif",
  days: [],
  timeRange: TIME_RANGES[2],
  kelurahan: "",
  kecamatan: "",
  city: "",
};

function OptionCard({ active, title, description, onClick, name }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      name={name}
      onClick={onClick}
      className={`flex flex-1 flex-col rounded-xl border p-4 text-left transition-colors ${
        active
          ? "border-brand bg-brand/5 shadow-[inset_0_0_0_1px_var(--color-brand)]"
          : "border-line bg-white hover:border-brand/40"
      }`}
    >
      <span className={`text-sm font-medium ${active ? "text-brand" : "text-ink"}`}>{title}</span>
      {description ? <span className="mt-1 text-xs leading-relaxed text-ink-muted">{description}</span> : null}
    </button>
  );
}

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-700">
      <AlertCircle size={14} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-brand focus:ring-2 focus:ring-brand/20";

function initialFormFrom(prefill) {
  return {
    ...INITIAL_FORM,
    program: prefill?.program ?? INITIAL_FORM.program,
    method: prefill?.method ?? INITIAL_FORM.method,
    packageType: prefill?.packageType ?? INITIAL_FORM.packageType,
  };
}

export default function Registration({ packages = [], prefill }) {
  const [form, setForm] = useState(() => initialFormFrom(prefill));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);

  const isOffline = form.method === "offline";

  const onlinePackage = useMemo(() => {
    if (isOffline) return null;
    return packages.find(
      (pkg) =>
        pkg.program === form.program &&
        pkg.method === "online" &&
        pkg.packageType === form.packageType
    );
  }, [packages, form.program, form.packageType, isOffline]);

  const offlineRange = useMemo(() => {
    const list = packages.filter(
      (pkg) => pkg.program === form.program && pkg.method.startsWith("offline_")
    );
    if (list.length === 0) return null;
    const prices = list.map((pkg) => pkg.price);
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }, [packages, form.program]);

  const selectedProgram = PROGRAMS.find((item) => item.value === form.program);
  const selectedPackageType = PACKAGE_TYPES.find((item) => item.value === form.packageType);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setSubmitError("");
  }

  function toggleDay(day) {
    setForm((prev) => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter((item) => item !== day)
        : [...prev.days, day],
    }));
    setErrors((prev) => ({ ...prev, preferredSchedule: undefined }));
  }

  function validate() {
    const nextErrors = {};

    if (form.name.trim().length < 3) nextErrors.name = "Nama minimal 3 karakter";

    const waDigits = form.whatsapp.replace(/\D/g, "");
    if (waDigits.length < 9) {
      nextErrors.whatsapp = "Nomor WhatsApp tidak valid. Contoh: 08123456789";
    }

    if (form.days.length === 0) nextErrors.preferredSchedule = "Pilih minimal satu hari belajar";

    if (isOffline) {
      if (form.kelurahan.trim().length < 3) nextErrors.kelurahan = "Isi kelurahan atau desa";
      if (form.kecamatan.trim().length < 3) nextErrors.kecamatan = "Isi kecamatan";
      if (form.city.trim().length < 3) nextErrors.city = "Isi kota atau kabupaten";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    if (!validate()) return;

    setStatus("submitting");

    try {
      const data = await createRegistration({
        name: form.name.trim(),
        whatsapp: form.whatsapp,
        program: form.program,
        method: form.method,
        packageType: form.packageType,
        preferredSchedule: { days: form.days, timeRange: form.timeRange },
        kelurahan: isOffline ? form.kelurahan.trim() || undefined : undefined,
        kecamatan: isOffline ? form.kecamatan.trim() || undefined : undefined,
        city: isOffline ? form.city.trim() || undefined : undefined,
      });

      setResult(data);
      setStatus("success");
    } catch (error) {
      setErrors(error.fields ?? {});
      setSubmitError(error.message ?? "Pendaftaran gagal dikirim. Silakan coba lagi.");
      setStatus("error");
    }
  }

  function resetForm() {
    setForm(INITIAL_FORM);
    setResult(null);
    setStatus("idle");
    setErrors({});
    setSubmitError("");
  }

  if (status === "success" && result) {
    const needsPrice = result.status === "pending_price";

    return (
      <Section id="daftar" muted>
        <div className="mx-auto max-w-2xl">
          <div className="rounded-2xl border border-line/70 bg-white p-8 shadow-card md:p-10" role="status">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Check size={24} strokeWidth={2} aria-hidden="true" />
            </div>

            <h2 className="mt-5 font-display text-3xl font-semibold text-brand-dark">
              {needsPrice ? "Permintaan Anda sudah masuk" : "Data Anda sudah masuk"}
            </h2>

            {needsPrice ? (
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Biaya kelas offline dikonfirmasi admin, karena tergantung jarak dan lokasi guru.
                Anda dihubungi lewat WhatsApp dengan harga dan pilihan jadwal.
              </p>
            ) : (
              <>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  Terima kasih. Rincian tagihan dikirim ke WhatsApp Anda.
                </p>

                <div className="mt-6 rounded-xl border border-line bg-ivory p-5 text-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
                    Transfer
                  </p>
                  <p className="mt-2 text-lg font-semibold text-brand-dark">
                    {formatRupiah(result.package?.price ?? 0)}
                  </p>
                  <p className="mt-1 text-ink-muted">
                    Ke {BANK.name} <strong className="text-ink">{BANK.number}</strong> a.n{" "}
                    {BANK.holder}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                    Setelah transfer, balas pesan WhatsApp dari nomor resmi kami dengan foto
                    bukti. Admin mengaktifkan kuota Anda.
                  </p>
                </div>
              </>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button variant="outline" onClick={resetForm} className="sm:w-auto">
                Daftarkan peserta lain
              </Button>
              <Button as="a" href="#paket" variant="ghost">
                Lihat paket lain
              </Button>
            </div>
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section id="daftar" muted>
      <SectionHeading
        align="left"
        eyebrow="Form Pendaftaran"
        title="Isi data, admin hubungi lewat WhatsApp"
        description="Setelah formulir dikirim, admin menghubungi lewat WhatsApp. Kelas online langsung mendapat rincian tagihan; kelas offline mendapat konfirmasi biaya lebih dulu."
      />

      <form onSubmit={handleSubmit} noValidate className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8 rounded-2xl border border-line/70 bg-white p-6 shadow-card md:p-8">
          {/* Data diri */}
          <fieldset className="space-y-4">
            <legend className="font-display text-xl font-semibold text-brand-dark">Data diri</legend>

            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ink">
                Nama lengkap
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                className={inputClass}
                placeholder="Contoh: Budi Santoso"
              />
              <FieldError id="name-error">{errors.name}</FieldError>
            </div>

            <div>
              <label htmlFor="whatsapp" className="mb-1.5 block text-sm font-medium text-ink">
                Nomor WhatsApp
              </label>
              <input
                id="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={form.whatsapp}
                onChange={(event) => update("whatsapp", event.target.value)}
                aria-invalid={Boolean(errors.whatsapp)}
                aria-describedby={errors.whatsapp ? "whatsapp-error" : "whatsapp-help"}
                className={inputClass}
                placeholder="08123456789"
              />
              {errors.whatsapp ? (
                <FieldError id="whatsapp-error">{errors.whatsapp}</FieldError>
              ) : (
                <p id="whatsapp-help" className="mt-1.5 text-xs text-ink-muted">
                  Format bebas: 0812xxxx, +62812xxxx, atau 62812xxxx.
                </p>
              )}
            </div>
          </fieldset>

          {/* Program */}
          <fieldset>
            <legend className="mb-3 font-display text-xl font-semibold text-brand-dark">
              Jenis program
            </legend>
            <div className="flex flex-col gap-3 sm:flex-row" role="radiogroup" aria-label="Jenis program">
              {PROGRAMS.map((item) => (
                <OptionCard
                  key={item.value}
                  name="program"
                  active={form.program === item.value}
                  title={item.label}
                  description={item.description}
                  onClick={() => update("program", item.value)}
                />
              ))}
            </div>
          </fieldset>

          {/* Metode */}
          <fieldset>
            <legend className="mb-3 font-display text-xl font-semibold text-brand-dark">
              Metode belajar
            </legend>
            <div className="flex flex-col gap-3 sm:flex-row" role="radiogroup" aria-label="Metode belajar">
              {METHODS.map((item) => (
                <OptionCard
                  key={item.value}
                  name="method"
                  active={form.method === item.value}
                  title={item.label}
                  description={item.description}
                  onClick={() => update("method", item.value)}
                />
              ))}
            </div>
          </fieldset>

          {/* Paket / jumlah sesi */}
          {isOffline ? (
            <div>
              <label htmlFor="packageType" className="mb-1.5 block text-sm font-medium text-ink">
                Perkiraan jumlah sesi per bulan
              </label>
              <select
                id="packageType"
                value={form.packageType}
                onChange={(event) => update("packageType", event.target.value)}
                className={inputClass}
              >
                {PACKAGE_TYPES.map((pkg) => (
                  <option key={pkg.value} value={pkg.value}>
                    {pkg.sessions} sesi
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-ink-muted">
                Harga ditentukan admin setelah melihat jarak dan jumlah sesi.
              </p>
            </div>
          ) : (
            <fieldset>
              <legend className="mb-3 font-display text-xl font-semibold text-brand-dark">
                Pilihan paket
              </legend>
              <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Pilihan paket">
                {PACKAGE_TYPES.map((pkg) => {
                  const active = form.packageType === pkg.value;
                  const isFeatured = pkg.value === "intensif";
                  return (
                    <button
                      key={pkg.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => update("packageType", pkg.value)}
                      className={`relative rounded-xl border p-4 text-left transition-colors ${
                        active
                          ? "border-brand bg-brand/5 shadow-[inset_0_0_0_1px_var(--color-brand)]"
                          : "border-line bg-white hover:border-brand/40"
                      }`}
                    >
                      {isFeatured ? (
                        <span className="absolute -top-2 right-3 rounded-full border border-brand-dark/15 bg-gold px-2 py-0.5 text-[10px] font-bold text-brand-dark">
                          Populer
                        </span>
                      ) : null}
                      <span className={`block text-sm font-medium ${active ? "text-brand" : "text-ink"}`}>
                        {pkg.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-ink-muted">
                        {pkg.sessions} sesi / bulan
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.packageType ? <FieldError>{errors.packageType}</FieldError> : null}
            </fieldset>
          )}

          {/* Jadwal */}
          <fieldset>
            <legend className="mb-1 font-display text-xl font-semibold text-brand-dark">
              Preferensi jadwal
            </legend>
            <p className="mb-3 text-xs text-ink-muted">Pilih hari yang biasanya kosong.</p>

            <div className="flex flex-wrap gap-2">
              {DAYS.map((day) => {
                const active = form.days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleDay(day)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-brand bg-brand text-ivory"
                        : "border-line bg-white text-ink-muted hover:border-brand/40"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <FieldError>{errors.preferredSchedule}</FieldError>

            <div className="mt-4">
              <label htmlFor="timeRange" className="mb-1.5 block text-sm font-medium text-ink">
                Perkiraan jam belajar
              </label>
              <select
                id="timeRange"
                value={form.timeRange}
                onChange={(event) => update("timeRange", event.target.value)}
                className={inputClass}
              >
                {TIME_RANGES.map((range) => (
                  <option key={range} value={range}>
                    {range}
                  </option>
                ))}
              </select>
            </div>
          </fieldset>

          {/* Lokasi (khusus offline) */}
          {isOffline ? (
            <fieldset>
              <legend className="mb-1 font-display text-xl font-semibold text-brand-dark">
                Lokasi Anda
              </legend>
              <p className="mb-3 text-xs text-ink-muted">
                Cukup kelurahan, kecamatan, dan kota. Alamat lengkap tidak diperlukan.
              </p>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="kelurahan" className="mb-1.5 block text-sm font-medium text-ink">
                    Kelurahan / Desa
                  </label>
                  <input
                    id="kelurahan"
                    type="text"
                    value={form.kelurahan}
                    onChange={(event) => update("kelurahan", event.target.value)}
                    aria-invalid={Boolean(errors.kelurahan)}
                    className={inputClass}
                    placeholder="Sukamaju"
                  />
                  <FieldError>{errors.kelurahan}</FieldError>
                </div>

                <div>
                  <label htmlFor="kecamatan" className="mb-1.5 block text-sm font-medium text-ink">
                    Kecamatan
                  </label>
                  <input
                    id="kecamatan"
                    type="text"
                    value={form.kecamatan}
                    onChange={(event) => update("kecamatan", event.target.value)}
                    aria-invalid={Boolean(errors.kecamatan)}
                    className={inputClass}
                    placeholder="Cilodong"
                  />
                  <FieldError>{errors.kecamatan}</FieldError>
                </div>

                <div>
                  <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-ink">
                    Kota / Kabupaten
                  </label>
                  <input
                    id="city"
                    type="text"
                    value={form.city}
                    onChange={(event) => update("city", event.target.value)}
                    aria-invalid={Boolean(errors.city)}
                    className={inputClass}
                    placeholder="Depok"
                  />
                  <FieldError>{errors.city}</FieldError>
                </div>
              </div>
            </fieldset>
          ) : null}

          <div aria-live="polite">
            {submitError ? (
              <p className="flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
                <AlertCircle size={18} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
                {submitError}
              </p>
            ) : null}
          </div>
        </div>

        {/* Ringkasan */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line/70 bg-white p-6 shadow-card">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
              Ringkasan pilihan
            </p>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">Program</dt>
                <dd className="text-right font-medium text-ink">{selectedProgram?.label}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">Metode</dt>
                <dd className="text-right font-medium text-ink">
                  {isOffline ? "Offline" : "Online"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">Jumlah sesi</dt>
                <dd className="text-right font-medium text-ink">
                  {selectedPackageType?.sessions ?? 0} sesi
                </dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-line/70 pt-5">
              {isOffline ? (
                <div>
                  <p className="font-display text-2xl font-semibold text-brand-dark">
                    {offlineRange ? `Mulai dari ${formatRupiah(offlineRange.min)}` : "Menyesuaikan jarak"}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">per bulan · tergantung jarak</p>
                  <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
                    <CircleHelp size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-gold-ink" aria-hidden="true" />
                    Admin mengonfirmasi biaya lewat WhatsApp sebelum kelas pertama.
                  </p>
                </div>
              ) : onlinePackage ? (
                <div>
                  <p className="font-display text-3xl font-semibold text-brand">
                    {formatRupiah(onlinePackage.price)}
                    <span className="ml-1 font-body text-sm font-normal text-ink-muted">/bulan</span>
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                    Biaya di awal bulan. Kuota hangus kalau tidak dipakai.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-ink-muted">Pilih paket untuk melihat harga.</p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              className="mt-6 w-full"
              disabled={status === "submitting"}
            >
              {status === "submitting" ? (
                <>
                  <Loader2 size={18} strokeWidth={2} className="animate-spin" aria-hidden="true" />
                  Mengirim…
                </>
              ) : isOffline ? (
                <>
                  Kirim Pendaftaran
                  <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
                </>
              ) : (
                <>
                  Daftar Sekarang
                  <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
                </>
              )}
            </Button>

            <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-muted">
              <MessageCircle size={13} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
              Nomor WhatsApp dipakai untuk koordinasi kelas.
            </p>
          </div>

          <Badge variant="outline" className="mt-4 w-full justify-center py-2">
            Tanpa biaya pendaftaran
          </Badge>
        </aside>
      </form>
    </Section>
  );
}
