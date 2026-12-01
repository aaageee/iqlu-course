import { useState } from "react";
import { Menu, X } from "lucide-react";
import Button from "../ui/Button";
import BrandLogo from "../ui/BrandLogo";

const LINKS = [
  { href: "#tentang", label: "Tentang IQLU" },
  { href: "#pengajar", label: "Pengajar" },
  { href: "#paket", label: "Paket & Harga" },
  { href: "#faq", label: "FAQ" },
  { href: "#daftar", label: "Pendaftaran" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3 md:px-8">
        <a href="#beranda" className="flex items-center" onClick={() => setOpen(false)}>
          <BrandLogo />
        </a>

        <nav className="hidden items-center gap-6 md:flex lg:gap-7" aria-label="Navigasi utama">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-sm font-medium text-ink-muted transition-colors hover:text-brand"
            >
              {link.label}
            </a>
          ))}
          <Button as="a" href="#daftar" size="sm">
            Daftar Sekarang
          </Button>
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-brand-dark md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
        </button>
      </div>

      {open ? (
        <nav
          id="menu-mobile"
          className="border-t border-line/60 bg-white px-5 pb-4 md:hidden"
          aria-label="Navigasi mobile"
        >
          <ul className="flex flex-col">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="block border-b border-line/40 py-3 text-sm font-medium text-ink-muted"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <Button as="a" href="#daftar" className="mt-4 w-full" onClick={() => setOpen(false)}>
            Daftar Sekarang
          </Button>
        </nav>
      ) : null}
    </header>
  );
}
