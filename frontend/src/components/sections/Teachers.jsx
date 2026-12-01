import { BookOpen, GraduationCap } from "lucide-react";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";
import Badge from "../ui/Badge";

const TEACHERS = [
  {
    name: "Laila Mardhiyah, S.Pd.",
    title: "Pengajar Bahasa Arab & Al-Qur'an",
    expertise: "Bahasa Arab & Al-Qur'an",
    bio: "Lulusan Institut Muslim Cendekia Sukabumi (STIBA Ar-Raayah), terbiasa mengajar anak-anak, remaja, dan dewasa.",
    initials: "LM",
    icon: BookOpen,
    focus: ["Anak-anak", "Remaja", "Dewasa"],
  },
  {
    name: "Hana Muthmainnah, S.Ag.",
    title: "Pengajar Al-Qur'an",
    expertise: "Al-Qur'an",
    bio: "Terbiasa mengajar Al-Qur'an untuk anak-anak dan remaja.",
    initials: "HM",
    icon: GraduationCap,
    focus: ["Anak-anak", "Remaja"],
  },
];

export default function Teachers() {
  return (
    <Section id="pengajar" muted>
      <SectionHeading
        eyebrow="Pengajar"
        title="Guru yang akan mengajar Anda"
        description="Pengajar Bahasa Arab dan Al-Qur'an yang membimbing sesuai tingkat kemampuan murid."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {TEACHERS.map((teacher) => {
          const Icon = teacher.icon;

          return (
            <article
              key={teacher.name}
              className="flex flex-col gap-5 rounded-2xl border border-line/70 bg-white p-6 shadow-card sm:flex-row sm:items-start md:p-7"
            >
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-gold bg-gold-soft font-display text-2xl font-black text-brand-dark">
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
