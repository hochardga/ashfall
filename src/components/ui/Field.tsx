import { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type FieldBaseProps = {
  error?: string;
  hint?: string;
  label: string;
};

export function TextField({
  label,
  hint,
  error,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & FieldBaseProps) {
  return (
    <label className="flex flex-col gap-2 text-sm text-mist">
      <span className="font-medium text-ink">{label}</span>
      <input
        className={cn(
          "min-h-12 rounded-2xl border border-border bg-panelStrong px-4 py-3 text-ink outline-none transition placeholder:text-mist/45 focus:border-brass focus:ring-2 focus:ring-brass/30",
          error && "border-warning focus:border-warning focus:ring-warning/30",
          className,
        )}
        {...props}
      />
      {error ? <span className="text-xs text-warning">{error}</span> : null}
      {!error && hint ? <span className="text-xs text-mist/70">{hint}</span> : null}
    </label>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & FieldBaseProps) {
  return (
    <label className="flex flex-col gap-2 text-sm text-mist">
      <span className="font-medium text-ink">{label}</span>
      <textarea
        className={cn(
          "min-h-32 rounded-3xl border border-border bg-panelStrong px-4 py-3 text-ink outline-none transition placeholder:text-mist/45 focus:border-brass focus:ring-2 focus:ring-brass/30",
          error && "border-warning focus:border-warning focus:ring-warning/30",
          className,
        )}
        {...props}
      />
      {error ? <span className="text-xs text-warning">{error}</span> : null}
      {!error && hint ? <span className="text-xs text-mist/70">{hint}</span> : null}
    </label>
  );
}

export function FieldHint({ children }: { children: ReactNode }) {
  return <p className="text-xs text-mist/70">{children}</p>;
}
