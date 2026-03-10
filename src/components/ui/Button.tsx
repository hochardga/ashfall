import { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
};

const buttonVariants = {
  primary:
    "border-brass/30 bg-brass text-veil hover:border-brass hover:bg-[#e2bc72]",
  secondary:
    "border-border bg-white/5 text-ink hover:border-brass/40 hover:bg-white/10",
  ghost:
    "border-transparent bg-transparent text-mist hover:border-border hover:bg-white/5 hover:text-ink"
};

export function Button({
  children,
  className,
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-full border px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
        buttonVariants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
