import * as React from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BackButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
}

export function BackButton({
  label = "Retour",
  onClick,
  className,
  ...props
}: BackButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "flex cursor-pointer items-center justify-center rounded-full p-2 text-foreground transition-colors outline-none hover:bg-muted/20 focus-visible:ring-2 focus-visible:ring-primary",
        className,
      )}
      {...props}
    >
      <ArrowLeft className="size-5" strokeWidth={2} />
      <span className="sr-only">{label}</span>
    </button>
  );
}
