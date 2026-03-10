import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  actions,
  className,
  description,
  eyebrow,
  title,
}: {
  actions?: ReactNode;
  className?: string;
  description: string;
  eyebrow?: string;
  title: string;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border border-dashed border-ashfall-border/80 bg-ashfall-surface-alt/55 p-6 text-center shadow-card",
        className,
      )}
    >
      {eyebrow ? (
        <p className="text-xs uppercase tracking-[0.24em] text-ashfall-secondary">
          {eyebrow}
        </p>
      ) : null}
      <h3 className="mt-3 text-2xl text-ashfall-text">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-ashfall-text-muted">
        {description}
      </p>
      {actions ? <div className="mt-5 flex justify-center">{actions}</div> : null}
    </section>
  );
}
