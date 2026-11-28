import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import BrandLogo from "../../components/ui/BrandLogo";
import { useAuth } from "../../features/auth/useAuth";

const LINKS = [
  { to: "/guru", label: "Murid saya", end: true },
  { to: "/guru/riwayat", label: "Riwayat sesi" },
];

export default function TeacherLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-ivory">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-white/90 backdrop-blur">
        <div className="mx-auto w-full max-w-3xl px-4 pt-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BrandLogo size="sm" showArabic={false} />
              <span className="border-l border-line pl-3 text-xs text-ink-muted">
                {user?.name}
              </span>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-muted transition-colors hover:bg-ivory-deep hover:text-ink"
            >
              <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
              Keluar
            </button>
          </div>

          <nav className="mt-3 flex gap-1" aria-label="Menu pengajar">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? "border-brand text-brand"
                      : "border-transparent text-ink-muted hover:text-brand"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
