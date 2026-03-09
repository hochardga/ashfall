import { cn } from "@/lib/utils";

const badgeStyles = {
  neutral: "bg-white/5 text-ashfall-text-muted border border-ashfall-border/70",
  success: "bg-ashfall-success/15 text-ashfall-success border border-ashfall-success/30",
  warning: "bg-ashfall-warning/15 text-ashfall-warning border border-ashfall-warning/30",
  error: "bg-ashfall-error/15 text-ashfall-error border border-ashfall-error/30",
  info: "bg-ashfall-info/15 text-ashfall-info border border-ashfall-info/30",
} as const;

export function StatusBadge({
  children,
  className,
  tone = "neutral",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: keyof typeof badgeStyles;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.2em]",
        badgeStyles[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
