import { MessageCircle, Plus } from "lucide-react";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";
import Button from "../ui/Button";
import { WA_CS } from "../../lib/constants";

const FAQ = [
  {
    q: "Apakah bisa mengajar fleksibel?",
    a: "Untuk waktu bisa disesuaikan antara murid dan guru. Adapun jika ada halangan baik murid atau guru bisa dikomunikasikan sesuai dengan SOP yang berlaku.",
  },
  {
    q: "Apakah bisa mengajar untuk pemula?",
    a: "Ya bisa, kursus ini terbuka bagi siapa saja yang mau belajar bahasa Arab atau Al-Qur'an dari awal. Akan dilakukan placement test terlebih dahulu untuk menentukan materi yang sesuai untuk murid.",
  },
  {
    q: "Bagaimana jadwal ditentukan?",
    a: "Isi hari dan jam yang biasanya kosong di form. Setelah pembayaran dikonfirmasi, admin mencocokkan dengan jadwal guru. Guru lalu menghubungi Anda lewat WhatsApp untuk menyepakati jam tetap.",
  },
  {
    q: "Bagaimana cara membayar?",
    a: "Transfer ke rekening BSI yang tertera setelah pendaftaran. Setelah transfer, balas pesan WhatsApp dari nomor resmi kami dengan foto bukti. Admin mengaktifkan kuota setelah verifikasi.",
  },
  {
    q: "Apakah ada kelas grup?",
    a: "Tidak. Semua kelas privat satu guru satu murid, online maupun offline.",
  },
];

const csLink = `https://wa.me/${WA_CS}?text=${encodeURIComponent(
  "Assalamualaikum, saya ingin tanya-tanya soal kelas privat."
)}`;

export default function Faq() {
  return (
    <Section id="faq">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <SectionHeading
            align="left"
            eyebrow="FAQ"
            title="Pertanyaan yang sering masuk"
            description="Kalau belum terjawab di sini, chat CS lewat WhatsApp."
          />
          <Button
            as="a"
            href={csLink}
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            className="mt-6"
          >
            <MessageCircle size={18} strokeWidth={1.75} aria-hidden="true" />
            Chat CS via WhatsApp
          </Button>
        </div>

        <div className="divide-y divide-line/70 border-y border-line/70">
          {FAQ.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-medium text-ink [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus
                  size={18}
                  strokeWidth={1.75}
                  className="shrink-0 text-gold-ink transition-transform duration-200 group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 pr-8 text-sm leading-relaxed text-ink-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
