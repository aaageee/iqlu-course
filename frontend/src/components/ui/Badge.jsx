const VARIANTS = {
  gold: "border border-brand-dark/15 bg-gold text-brand-dark",
  brand: "bg-brand text-white",
  outline: "border border-line bg-white text-ink-muted",
  success: "bg-emerald-100 text-emerald-800",
  warning: "bg-amber-100 text-amber-800",
  danger: "bg-rose-100 text-rose-800",
  neutral: "bg-stone-100 text-stone-600",
  info: "bg-sky-100 text-sky-800",
};

export default function Badge({ variant = "gold", className = "", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold tracking-wide ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
