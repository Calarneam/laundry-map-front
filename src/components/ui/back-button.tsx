import * as React from "react"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"

export interface BackButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string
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
        "flex items-center justify-center rounded-full p-2 text-foreground transition-colors hover:bg-muted/20 outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer",
        className
      )}
      {...props}
    >
      <ArrowLeft className="size-5" strokeWidth={2} />
      <span className="sr-only">{label}</span>
    </button>
  )
}
