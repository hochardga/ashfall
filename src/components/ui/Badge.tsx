import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const toneClassNames = {
  neutral: "border-border bg-white/5 text-mist",
  progress: "border-brass/40 bg-brass/10 text-brass",
  success: "border-success/40 bg-success/10 text-success"
};

export function Badge({
  className,
  children,
  tone = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: keyof typeof toneClassNames;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.18em]",
        toneClassNames[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
