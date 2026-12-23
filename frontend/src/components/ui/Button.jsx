const variants = {
  primary:
    "border border-[#B8110A] bg-[#B8110A] text-white hover:border-[#960E08] hover:bg-[#960E08] active:border-[#7F0C07] active:bg-[#7F0C07]",
  dark:
    "border border-[#18181B] bg-[#18181B] text-white hover:bg-[#27272A] active:bg-[#09090B]",
  outline:
    "border border-[#DDD4C5] bg-white text-[#18181B] hover:border-[#18181B] hover:bg-[#EAE2D4] active:bg-[#DFD5C3]",
  ghost:
    "border border-transparent bg-transparent text-[#52525B] hover:bg-[#EAE2D4] hover:text-[#18181B] active:bg-[#DFD5C3]",
  light:
    "border border-[#DDD4C5] bg-white text-[#18181B] hover:border-[#18181B] hover:bg-[#F4EFE6]",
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
      className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[6px] px-4 text-[16px] leading-6 font-medium transition-[background-color,border-color,color,transform] duration-[180ms] ease-out active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
