import { BookOpen, Compass } from "lucide-react";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";
import BrandLogo from "../ui/BrandLogo";

const PILLARS = [
  {
    word: "Iqro",
    arabic: "اقرأ",
    meaning: "Bacalah",
    description:
      "Menjadi fondasi dasar agar setiap peserta didik dapat membaca Al-Qur'an dengan fasih dan benar sesuai dengan kaidah tajwid.",
    icon: BookOpen,
  },
  {
    word: "Utlu",
    arabic: "اتل",
    meaning: "Dalamilah & Ikutilah",
    description:
      "Membawa makna yang lebih dalam, yaitu mengajak murid untuk mendalami dan memahami isi kandungan Al-Qur'an melalui penguasaan Bahasa Arab.",
    icon: Compass,
  },
];

export default function About() {
  return (
    <Section id="tentang">
      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Tentang IQLU"
            title="Membaca dengan benar, memahami lebih dalam"
          />

          <p className="mt-5 text-base leading-relaxed text-ink-muted">
            <strong className="font-semibold text-brand-dark">IQLU</strong> adalah lembaga
            pendidikan Al-Qur'an dan Bahasa Arab yang hadir untuk mendampingi perjalanan belajar
            individu muslimah.
          </p>

          <p className="mt-3.5 text-base leading-relaxed text-ink-muted">
            Nama <strong className="font-semibold text-brand-dark">IQLU</strong> hadir dari
            gabungan dua kosakata Bahasa Arab yang saling melengkapi dalam memahami agama Islam:
            dimulai dari kemampuan membaca Al-Qur'an sesuai kaidah tajwid, hingga menyelami makna
            ayat-ayatnya melalui Bahasa Arab.
          </p>

          <div className="mt-7 inline-flex items-center gap-4 rounded-2xl border border-line bg-white px-5 py-3.5 shadow-card">
            <BrandLogo size="sm" />
            <span className="border-l border-line pl-4 text-xs leading-relaxed text-ink-muted">
              Pendampingan belajar Al-Qur'an &amp; Bahasa Arab untuk muslimah
            </span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.word}
                className="rounded-2xl border-2 border-gold/80 bg-white p-6 shadow-card"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-brand-dark">
                      <Icon size={20} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-2xl font-black text-brand-dark">
                        {item.word}
                      </h3>
                      <p className="text-xs font-bold uppercase tracking-wider text-gold-ink">
                        “{item.meaning}”
                      </p>
                    </div>
                  </div>
                  <span
                    className="rounded-xl bg-brand px-3 py-1 font-display text-lg font-bold text-gold"
                    dir="rtl"
                  >
                    {item.arabic}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-ink-muted">{item.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
