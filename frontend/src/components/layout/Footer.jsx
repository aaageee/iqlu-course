import { MessageCircle } from "lucide-react";
import BrandLogo from "../ui/BrandLogo";
import { BANK, BRAND_FULL, BRAND_TAGLINE } from "../../lib/constants";

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-brand-dark text-ivory">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
        <div>
          <BrandLogo dark size="lg" />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ivory/75">{BRAND_TAGLINE}</p>
        </div>

        <div className="text-sm">
          <p className="font-display text-xs font-extrabold uppercase tracking-[0.18em] text-brand">
            Navigasi
          </p>
          <ul className="mt-4 space-y-2 text-ivory/80">
            <li><a className="hover:text-brand" href="#pengajar">Profil Pengajar</a></li>
            <li><a className="hover:text-brand" href="#testimoni">Testimoni</a></li>
            <li><a className="hover:text-brand" href="#paket">Paket &amp; Harga</a></li>
            <li><a className="hover:text-brand" href="#faq">FAQ</a></li>
            <li><a className="hover:text-brand" href="#daftar">Pendaftaran</a></li>
          </ul>
        </div>

        <div className="text-sm">
          <p className="font-display text-xs font-extrabold uppercase tracking-[0.18em] text-brand">
            Kontak
          </p>
          <p className="mt-4 flex items-center gap-2 text-ivory/80">
            <MessageCircle size={16} strokeWidth={1.75} className="text-brand" aria-hidden="true" />
            WhatsApp admin (jam 08.00–20.00)
          </p>
          <p className="mt-2 text-ivory/70">
            Rekening: {BANK.name} {BANK.number} a.n {BANK.holder}
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-ivory/50">
        © {YEAR} {BRAND_FULL}. Seluruh hak cipta dilindungi.
      </div>
    </footer>
  );
}
