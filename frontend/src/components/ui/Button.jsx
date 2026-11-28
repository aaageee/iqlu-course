const VARIANTS = {
  primary: "bg-brand text-white shadow-sm hover:bg-brand-hover",
  accent: "bg-brand-dark text-white hover:bg-black",
  outline: "border border-line bg-white text-ink hover:border-brand/50 hover:bg-ivory-deep/60",
  ghost: "text-brand-dark hover:bg-ivory-deep",
};

const SIZES = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-7 text-base",
};

export default function Button({
  as: Tag = "button",
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <Tag
      type={Tag === "button" ? type : undefined}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    />
  );
}
