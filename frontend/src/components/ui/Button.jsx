const variants = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 shadow-xs",
  dark:
    "bg-espresso-900 text-white hover:bg-espresso-800 shadow-xs",
  outline:
    "border border-brand-600 text-brand-700 hover:bg-brand-50",
  ghost:
    "text-stone-700 hover:bg-stone-100",
  light:
    "bg-white text-brand-700 hover:bg-brand-50 shadow-xs",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
