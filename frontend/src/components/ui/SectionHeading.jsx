export default function SectionHeading({ eyebrow, title, description, align = "center" }) {
  const alignment = align === "left" ? "text-left" : "mx-auto text-center";

  return (
    <div className={`max-w-2xl ${alignment}`}>
      {eyebrow ? (
        <p className="inline-flex items-center gap-1.5 rounded-full border border-gold/70 bg-gold-soft px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-brand-dark">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-brand-dark md:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-3.5 text-base leading-relaxed text-ink-muted">{description}</p>
      ) : null}
    </div>
  );
}
