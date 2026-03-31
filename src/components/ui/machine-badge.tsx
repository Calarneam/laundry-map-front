import React from "react";
import { cn } from "@/lib/utils";

export type MachineStatus = "available" | "in-use" | "offline" | "broken";

export interface MachineBadgeProps {
  Icon?: React.ElementType;
  label?: string;
  /** optional: when omitted, no status label is shown and circle uses neutral style */
  status?: MachineStatus;
  /** when false, circle keeps status color but status text (Disponible, En cours…) is hidden */
  showStatusLabel?: boolean;
  /** minutes remaining when in-use */
  remainingMinutes?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function MachineBadge({
  Icon,
  label,
  status,
  showStatusLabel = true,
  remainingMinutes,
  size = "md",
  className,
}: MachineBadgeProps) {
  const sizeMap = {
    sm: { container: "size-16", icon: "size-6", text: "text-xs" },
    md: { container: "size-24", icon: "size-12", text: "text-sm" },
    lg: { container: "size-28", icon: "size-11", text: "text-base" },
  }[size];

  const isAvailable = status === "available";
  const isInUse = status === "in-use";
  const hasStatus = status != null;

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      {/* Cercle */}
      <div
        className={cn(
          "flex items-center justify-center rounded-full border-[3px]",
          sizeMap.container,
          !hasStatus && "border-border bg-muted/30",
          isAvailable && "border-primary bg-primary/10",
          isInUse && "border-muted-foreground/20 bg-muted/40",
          status === "offline" && "border-border/40 bg-muted/20",
          status === "broken" && "border-destructive/80 bg-destructive/10",
        )}
        aria-hidden
      >
        {Icon ? (
          <Icon
            className={cn(
              sizeMap.icon,
              isAvailable ? "text-primary" : "text-muted-foreground/60",
            )}
          />
        ) : null}
      </div>

      {/* Texte */}
      <div className="text-center leading-tight">
        <div className={cn("font-bold text-foreground", sizeMap.text)}>
          {label}
        </div>
        {hasStatus && showStatusLabel && (
          <div
            className={cn(
              "tabular-nums",
              sizeMap.text,
              isAvailable ? "text-primary" : "text-muted-foreground",
            )}
          >
            {isAvailable
              ? "Disponible"
              : status === "broken"
                ? "En panne"
                : isInUse
                  ? remainingMinutes != null
                    ? `${remainingMinutes}m restant`
                    : "En cours"
                  : "Hors ligne"}
          </div>
        )}
      </div>
    </div>
  );
}
