import { cn } from "@/lib/utils"

export interface LiveBadgeProps {
  /** Si true affiche le point animé */
  isLive?: boolean
  /** Texte à côté du point (ex: "Live") */
  label?: string
  className?: string
}

/** Badge indiquant un statut temps-réel (point + label) */
export function LiveBadge({ isLive = true, label = "Live", className }: LiveBadgeProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn("inline-flex items-center gap-2 text-sm font-medium", className)}
    >
      <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
        <span
          className={cn(
            "absolute inset-0 rounded-full",
            isLive ? "bg-green-500" : "bg-muted-foreground"
          )}
          aria-hidden
        />
        {isLive ? (
          <span className="absolute inset-0 rounded-full bg-green-400/40 animate-ping" aria-hidden />
        ) : null}
      </span>

      <span className={cn(isLive ? "text-green-700 dark:text-green-500" : "text-muted-foreground")}>{label}</span>
    </span>
  )
}
