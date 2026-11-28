export default function Section({ id, muted = false, className = "", children }) {
  return (
    <section
      id={id}
      className={`scroll-mt-20 py-16 md:py-24 ${muted ? "bg-ivory-deep/50" : ""} ${className}`}
    >
      <div className="mx-auto w-full max-w-6xl px-5 md:px-8">{children}</div>
    </section>
  );
}
