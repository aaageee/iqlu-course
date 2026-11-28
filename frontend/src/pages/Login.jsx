import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, LogIn } from "lucide-react";
import Button from "../components/ui/Button";
import BrandLogo from "../components/ui/BrandLogo";
import { useAuth } from "../features/auth/useAuth";
import { BRAND_FULL } from "../lib/constants";

export default function Login() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) navigate(user.role === "admin" ? "/admin/siswa" : "/guru", { replace: true });
  }, [user, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const signedIn = await signIn(form.email.trim(), form.password);
      navigate(signedIn.role === "admin" ? "/admin/siswa" : "/guru", { replace: true });
    } catch (err) {
      setError(err.message ?? "Gagal masuk. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-ivory px-5 py-12">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL ?? "/"}pattern.svg)`,
          backgroundSize: "160px 160px",
        }}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-line/70 bg-white p-7 shadow-card md:p-9">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition-colors hover:text-brand"
          >
            <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
            Kembali ke halaman utama
          </Link>

          <div className="mt-5">
            <BrandLogo />
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold text-brand-dark">
            Masuk ke dashboard
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Khusus admin dan pengajar {BRAND_FULL}.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                className="h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
                placeholder="admin@kursus.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">
                Kata sandi
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                className="h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
                placeholder="••••••••"
              />
            </div>

            {error ? (
              <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
                {error}
              </p>
            ) : null}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={18} strokeWidth={2} className="animate-spin" aria-hidden="true" />
                  Memeriksa…
                </>
              ) : (
                <>
                  <LogIn size={18} strokeWidth={1.75} aria-hidden="true" />
                  Masuk
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 rounded-xl border border-line/70 bg-ivory p-4 text-xs leading-relaxed text-ink-muted">
            <p className="font-medium text-ink">Akun demo</p>
            <p className="mt-1">Admin: admin@kursus.com / admin123</p>
            <p>Pengajar: ahmad@kursus.com / teacher123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
