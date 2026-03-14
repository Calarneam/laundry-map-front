import React from "react"
import { cn } from "@/lib/utils"

export type MachineStatus = "available" | "in-use" | "offline" | "broken"

export interface MachineBadgeProps {
  Icon?: React.ElementType
  label: string
  status?: MachineStatus
  /** minutes remaining when in-use */
  remainingMinutes?: number
  size?: "sm" | "md" | "lg"
  className?: string
}

export function MachineBadge({
  Icon,
  label,
  status = "available",
  remainingMinutes,
  size = "md",
  className,
}: MachineBadgeProps) {
  const sizeMap = {
    sm: { container: "size-16",  icon: "size-6",  text: "text-xs"   },
    md: { container: "size-24",  icon: "size-9",  text: "text-sm"   },
    lg: { container: "size-28",  icon: "size-11", text: "text-base" },
  }[size]

  const isAvailable = status === "available"
  const isInUse     = status === "in-use"

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      {/* Cercle */}
      <div
        className={cn(
          "flex items-center justify-center rounded-full border-[3px]",
          sizeMap.container,
          isAvailable && "border-primary bg-primary/10",
          isInUse      && "border-muted-foreground/20 bg-muted/40",
          status === "offline" && "border-border/40 bg-muted/20",
          status === "broken" && "border-destructive/80 bg-destructive/10"
        )}
        aria-hidden
      >
        {Icon ? (
          <Icon
            className={cn(
              sizeMap.icon,
              isAvailable ? "text-primary" : "text-muted-foreground/60"
            )}
          />
        ) : null}
      </div>

      {/* Texte */}
      <div className="text-center leading-tight">
        <div className={cn("font-bold text-foreground", sizeMap.text)}>{label}</div>
        <div className={cn("tabular-nums", sizeMap.text, isAvailable ? "text-primary" : "text-muted-foreground")}>
          {isAvailable
            ? "Disponible"
            : status === "broken"
              ? "En panne"
              : isInUse
                ? remainingMinutes != null ? `${remainingMinutes}m restant` : "En cours"
                : "Hors ligne"}
        </div>
      </div>
    </div>
  )
}
