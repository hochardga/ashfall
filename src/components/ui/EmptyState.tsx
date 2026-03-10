import { ReactNode } from "react";
import { Card } from "./Card";

export function EmptyState({
  eyebrow,
  title,
  body,
  action
}: {
  action?: ReactNode;
  body: string;
  eyebrow?: string;
  title: string;
}) {
  return (
    <Card className="flex flex-col items-start gap-4 text-left">
      {eyebrow ? (
        <div className="text-xs uppercase tracking-[0.24em] text-brass">{eyebrow}</div>
      ) : null}
      <div className="space-y-2">
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        <p className="max-w-2xl text-sm leading-7 text-mist/80">{body}</p>
      </div>
      {action}
    </Card>
  );
}
