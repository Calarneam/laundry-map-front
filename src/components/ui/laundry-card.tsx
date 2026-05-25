import { Heart, Navigation, Accessibility, Star, ArrowRight, WashingMachine } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTranslation } from "react-i18next"

export interface LaundryCardProps {
  name: string
  imageSrc?: string
  provider?: string
  machineCount?: number
  dryerCount?: number
  isLive?: boolean
  distance?: number
  rating?: number
  ratingCount?: number
  isOpen?: boolean
  closingTime?: string
  openingTime?: string
  accessible?: boolean
  isFavorite?: boolean
  onFavoriteToggle?: () => void
  onClick?: () => void
  onDetailsClick?: () => void
  className?: string
}

export function LaundryCard({
  name,
  imageSrc,
  provider,
  machineCount,
  dryerCount,
  isLive = false,
  distance,
  rating,
  ratingCount,
  isOpen,
  closingTime,
  openingTime,
  accessible = false,
  isFavorite = false,
  onFavoriteToggle,
  onClick,
  onDetailsClick,
  className,
}: LaundryCardProps) {
  const { t } = useTranslation()

  const machineLabel = [
    machineCount != null ? `${machineCount} ${t("common.machine")}${machineCount > 1 ? "s" : ""}` : null,
    dryerCount   != null ? `${dryerCount} ${t("common.dryer")}${dryerCount > 1 ? "s" : ""}` : null,
  ]
    .filter(Boolean)
    .join(" / ")

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-2xl bg-card p-3 shadow-sm",
        onClick && "cursor-pointer transition-colors hover:bg-accent/40",
        className,
      )}
      role={onClick ? "button" : "article"}
      aria-label={name}
      onClick={onClick}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter" || e.key === " ") onClick() } : undefined}
    >
      {/* Thumbnail */}
      <div className="shrink-0 h-20 w-20 rounded-2xl overflow-hidden bg-muted">
        {imageSrc ? (
          <img src={imageSrc} alt={name} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-muted">
            <WashingMachine className="size-8 text-muted-foreground/30" strokeWidth={1} />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">

        {/* Name row + favorite toggle */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-foreground leading-snug truncate">{name}</h3>
            {provider && (
              <p className="text-xs text-muted-foreground truncate">{provider}</p>
            )}
          </div>
          {onFavoriteToggle && (
            <button
              type="button"
              aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
              onClick={(e) => { e.stopPropagation(); onFavoriteToggle() }}
              className="group shrink-0 -mt-0.5 p-1 rounded-full transition-colors"
            >
              <Heart
                className={cn(
                  "size-5 transition-colors",
                  isFavorite
                    ? "fill-primary stroke-primary group-hover:fill-none group-hover:stroke-primary"
                    : "fill-muted-foreground/30 stroke-transparent group-hover:fill-none group-hover:stroke-primary",
                )}
                strokeWidth={1.75}
              />
            </button>
          )}
        </div>

        {/* Machine badge + live dot */}
        {machineLabel && (
          <div className="mt-1.5 inline-flex items-center gap-2 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
            {machineLabel}
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden>
              <span
                className={cn(
                  "absolute inset-0 rounded-full",
                  isLive ? "bg-green-500" : "bg-muted-foreground/40",
                )}
              />
              {isLive && (
                <span className="absolute inset-0 rounded-full bg-green-400/40 animate-ping" />
              )}
            </span>
          </div>
        )}

        {/* Open / closed status */}
        {isOpen != null && (
          <div className="mt-1.5">
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                isOpen
                  ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                  : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400",
              )}
            >
              {isOpen
                ? closingTime ? `Ouvert · ferme à ${closingTime}` : "Ouvert"
                : openingTime ? `Fermé · ouvre à ${openingTime}` : "Fermé"}
            </span>
          </div>
        )}

        {/* Bottom row: distance · rating · accessibility · details */}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {distance != null && (
            <span className="flex items-center gap-1">
              <Navigation className="size-3 shrink-0" />
              {distance.toLocaleString("fr-FR")} km
            </span>
          )}
          {rating != null && (
            <span className="flex items-center gap-1 text-amber-500">
              <Star className="size-3 shrink-0 fill-amber-500" />
              {rating.toFixed(1)}
              {ratingCount != null && (
                <span className="text-muted-foreground">({ratingCount})</span>
              )}
            </span>
          )}
          {accessible && (
            <span className="flex items-center gap-1">
              <Accessibility className="size-3 shrink-0" />
              Accessible
            </span>
          )}
          {onDetailsClick && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onDetailsClick() }}
              className="ml-auto flex items-center gap-0.5 font-medium text-primary hover:underline"
            >
              Détails <ArrowRight className="size-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
