import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
};

const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-ashfall-primary text-ashfall-text shadow-card hover:bg-ashfall-primary-hover",
  secondary:
    "bg-ashfall-secondary/15 text-ashfall-secondary border border-ashfall-secondary/35 hover:bg-ashfall-secondary/25",
  ghost:
    "bg-transparent text-ashfall-text-muted hover:bg-white/5 hover:text-ashfall-text",
};

const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-sm",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, size = "md", type = "button", variant = "primary", ...props },
    ref,
  ) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-lg font-medium uppercase tracking-[0.2em] transition duration-base disabled:cursor-not-allowed disabled:opacity-50",
          variantStyles[variant],
          sizeStyles[size],
          className,
        )}
        ref={ref}
        type={type}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
