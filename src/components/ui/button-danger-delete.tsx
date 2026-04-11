import { Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ButtonDangerDeleteProps {
  onClick?: () => void
  label?: string
  /** Affiche le texte en plus petit au-dessous */
  description?: string
  className?: string
}

export function ButtonDangerDelete({
  onClick,
  label = "Supprimer le compte",
  description,
  className,
}: ButtonDangerDeleteProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full flex-col items-center justify-center gap-0.5 px-4 py-1 text-sm font-medium text-destructive underline underline-offset-4 transition-colors hover:text-destructive/70 cursor-pointer",
        className
      )}
    >
      <span className="inline-flex items-center gap-1.5">
        <Trash2 className="size-4 shrink-0" aria-hidden />
        {label}
      </span>
      {description && (
        <span className="text-xs text-muted-foreground no-underline font-normal">
          {description}
        </span>
      )}
    </button>
  )
}
