import { BookOpen, GraduationCap } from "lucide-react";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";
import Badge from "../ui/Badge";

const TEACHERS = [
  {
    name: "Ustadz Ahmad Fauzi",
    title: "Lc. — Bahasa Arab",
    expertise: "Bahasa Arab",
    bio: "Mengajar bahasa Arab untuk karyawan, mahasiswa, dan pemilik usaha. Fokus percakapan sehari-hari dan membaca teks.",
    initials: "AF",
    icon: BookOpen,
    focus: ["Percakapan", "Nahwu & Sharaf", "Teks klasik"],
  },
  {
    name: "Ustadzah Fatimah Az-Zahra",
    title: "S.Pd. — Al-Qur'an",
    expertise: "Al-Qur'an",
    bio: "Mengajar tahsin untuk pemula dan orang dewasa yang ingin memperbaiki bacaan. Terbiasa dengan murid yang malu karena bacaannya belum lancar.",
    initials: "FA",
    icon: GraduationCap,
    focus: ["Tahsin", "Tajwid", "Hafalan"],
  },
];

export default function Teachers() {
  return (
    <Section id="pengajar" muted>
      <SectionHeading
        eyebrow="Pengajar"
        title="Guru yang akan mengajar Anda"
        description="Dua pengajar tetap untuk Bahasa Arab dan Al-Qur'an. Guru tambahan ditunjuk sesuai program dan jam yang Anda pilih."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {TEACHERS.map((teacher) => {
          const Icon = teacher.icon;

          return (
            <article
              key={teacher.name}
              className="flex flex-col gap-5 rounded-2xl border border-line/70 bg-white p-6 shadow-card sm:flex-row sm:items-start md:p-7"
            >
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-brand/30 bg-ivory-deep font-display text-2xl font-black text-brand">
                {teacher.initials}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-2xl font-extrabold text-brand-dark">
                    {teacher.name}
                  </h3>
                  <Badge variant="outline" className="gap-1.5">
                    <Icon size={13} strokeWidth={1.75} aria-hidden="true" />
                    {teacher.expertise}
                  </Badge>
                </div>
                <p className="mt-1 text-sm font-medium text-gold-ink">{teacher.title}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{teacher.bio}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {teacher.focus.map((item) => (
                    <li
                      key={item}
                      className="rounded-full bg-ivory-deep px-3 py-1 text-xs text-ink-muted"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-8 text-center text-sm text-ink-muted">
        Guru ditentukan setelah admin tahu program dan jam yang Anda pilih.
      </p>
    </Section>
  );
}
