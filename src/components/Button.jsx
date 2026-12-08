const VARIANTS = {
  primary: "bg-ink text-paper hover:bg-ink-soft disabled:bg-ink/40",
  secondary: "bg-transparent text-ink border border-ink/25 hover:border-ink disabled:opacity-40",
  danger: "bg-signal text-paper hover:bg-signal-dark disabled:bg-signal/40",
  quiet: "bg-transparent text-slate hover:text-ink disabled:opacity-40",
};

export default function Button({
  children,
  variant = "primary",
  className = "",
  as: Component = "button",
  ...props
}) {
  return (
    <Component
      className={`focus-ring inline-flex items-center justify-center gap-2 rounded px-4 py-2.5 text-sm font-medium transition-colors duration-150 disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
