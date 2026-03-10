import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[28px] border border-border bg-panel px-6 py-5 shadow-dossier backdrop-blur",
        className,
      )}
      {...props}
    />
  );
}
