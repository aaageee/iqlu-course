import { Quote } from "lucide-react";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

const TESTIMONIALS = [
  {
    quote:
      "Sudah 40 tahun saya tidak pernah belajar ngaji. Dulu malu kalau ditanya. Sekarang bisa baca satu halaman tanpa berhenti, walau masih lambat.",
    name: "Rina",
    detail: "Al-Qur'an · Online · Intensif",
  },
  {
    quote:
      "Kerja saya shift, jadi jadwal paling penting. Guru mau pindah hari kalau saya masuk malam. Tiga bulan, tidak pernah bolong.",
    name: "Hendra",
    detail: "Bahasa Arab · Offline Zona 1 · Reguler",
  },
  {
    quote:
      "Anak saya awalnya menolak ngaji. Gurunya sabar dan tidak memaksa. Sekarang dia yang mengingatkan jadwal.",
    name: "Ibu Wulan",
    detail: "Al-Qur'an · Offline Zona 2 · Santai",
  },
];

export default function Testimonials() {
  return (
    <Section id="testimoni">
      <SectionHeading
        eyebrow="Testimoni"
        title="Cerita dari murid yang sudah ikut"
        description="Tiga cerita dari murid dan orang tua. Nama ditulis singkat sesuai permintaan mereka."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((item) => (
          <figure
            key={item.name}
            className="flex h-full flex-col rounded-2xl border border-line/70 bg-white p-6 shadow-card"
          >
            <Quote size={22} strokeWidth={1.5} className="text-gold" aria-hidden="true" />
            <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-muted">
              “{item.quote}”
            </blockquote>
            <figcaption className="mt-6 border-t border-line/60 pt-4">
              <p className="font-medium text-brand-dark">{item.name}</p>
              <p className="mt-0.5 text-xs text-ink-muted">{item.detail}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
