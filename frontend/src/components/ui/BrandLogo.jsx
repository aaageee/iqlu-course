const BASE = import.meta.env.BASE_URL ?? "/";

export default function BrandLogo({ dark = false, size = "md", className = "" }) {
  const heightClass =
    size === "lg" ? "h-14" : size === "sm" ? "h-9" : "h-11";

  return (
    <img
      src={`${BASE}${dark ? "logo-iqlu-dark.png" : "logo-iqlu.png"}`}
      alt="IQLU — Iqro Utlu (اقرأ اتل)"
      className={`${heightClass} w-auto object-contain select-none ${className}`}
    />
  );
}
