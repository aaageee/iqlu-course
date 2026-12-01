import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { GraduationCap, LogOut, Menu, Users, Wallet, X } from "lucide-react";
import BrandLogo from "../../components/ui/BrandLogo";
import { useAuth } from "../../features/auth/useAuth";

const LINKS = [
  { to: "/admin/siswa", label: "Pendaftar", icon: Users },
  { to: "/admin/pengajar", label: "Pengajar", icon: GraduationCap },
  { to: "/admin/payroll", label: "Payroll", icon: Wallet },
];

function SidebarContent({ onNavigate }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-5 py-5">
        <BrandLogo dark />
        <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ivory/50">
          Dashboard admin
        </p>
      </div>

      <nav className="mt-3 flex-1 space-y-1 px-3" aria-label="Menu admin">
        {LINKS.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-gold text-brand-dark shadow-sm"
                    : "text-ivory/75 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
              {link.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="px-3.5 py-2 text-xs text-ivory/50">
          Masuk sebagai
          <p className="mt-0.5 text-sm font-semibold text-ivory">{user?.name}</p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-ivory/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
          Keluar
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ivory">
      <aside className="fixed inset-y-0 left-0 hidden w-60 bg-brand-dark md:block">
        <SidebarContent />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line/70 bg-white/90 px-5 py-3 backdrop-blur md:hidden">
        <BrandLogo size="sm" showArabic={false} />
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          className="rounded-lg p-2 text-brand-dark"
        >
          {open ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
        </button>
      </header>

      {open ? (
        <div className="fixed inset-0 z-40 bg-brand-dark md:hidden">
          <SidebarContent onNavigate={() => setOpen(false)} />
        </div>
      ) : null}

      <main className="md:ml-60">
        <div className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8 md:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
