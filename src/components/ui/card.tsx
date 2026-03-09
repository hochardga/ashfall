import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({
  children,
  className,
  eyebrow,
  footer,
  title,
}: {
  children?: ReactNode;
  className?: string;
  eyebrow?: string;
  footer?: ReactNode;
  title?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border border-ashfall-border/80 bg-ashfall-surface/85 p-6 shadow-card backdrop-blur",
        className,
      )}
    >
      {eyebrow || title ? (
        <header className="mb-4 space-y-2 border-b border-ashfall-border/70 pb-4">
          {eyebrow ? (
            <p className="text-xs uppercase tracking-[0.28em] text-ashfall-secondary">
              {eyebrow}
            </p>
          ) : null}
          {title ? <h2 className="text-2xl text-ashfall-text">{title}</h2> : null}
        </header>
      ) : null}
      {children}
      {footer ? (
        <footer className="mt-4 border-t border-ashfall-border/70 pt-4">{footer}</footer>
      ) : null}
    </section>
  );
}
