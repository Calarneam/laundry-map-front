import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Heart, Star, Wifi, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface LaundryCardProps {
  /** Nom de la laverie */
  name: string
  /** URL de la photo */
  imageSrc?: string
  /** Provider/réseau, ex: "WI-LINE" */
  provider?: string
  /** Nombre de machines disponibles */
  machineCount?: number
  /** Nombre de séchoirs disponibles */
  dryerCount?: number
  /** Statut temps-réel (point vert) */
  isLive?: boolean
  /** Distance en km */
  distance?: number
  /** Note moyenne /5 */
  rating?: number
  /** Nombre d'avis */
  ratingCount?: number
  /** Ouvert maintenant */
  isOpen?: boolean
  /** Heure de fermeture (affichée si ouvert) */
  closingTime?: string
  /** Heure d'ouverture (affichée si fermé) */
  openingTime?: string
  /** Favori */
  isFavorite?: boolean
  onFavoriteToggle?: () => void
  onClick?: () => void
  onDetailsClick?: () => void
  className?: string
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-border/60 bg-background px-3 py-2">
      <span className="text-base font-bold text-foreground leading-none">
        {value}
      </span>
      <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">
        {label}
      </span>
    </div>
  )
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
  isFavorite = false,
  onFavoriteToggle,
  onClick,
  onDetailsClick,
  className,
}: LaundryCardProps) {
  const { t, i18n } = useTranslation()
  const [imgError, setImgError] = useState(false)

  return (
    <article
      className={cn(
        "rounded-2xl border border-border/60 bg-card p-4 shadow-sm",
        onClick && "cursor-pointer transition-colors hover:bg-muted/40",
        className,
      )}
      onClick={onClick}
    >
      {/* Top row: provider + favorite */}
      <div className="flex items-center justify-between">
        {provider ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <Wifi className="size-3" />
            {provider}
          </span>
        ) : (
          <span />
        )}
        {onFavoriteToggle && (
          <button
            type="button"
            aria-label={isFavorite ? t("laundryCard.removeFavorite") : t("laundryCard.addFavorite")}
            onClick={(e) => {
              e.stopPropagation()
              onFavoriteToggle()
            }}
            className="-m-1 rounded-full p-1 transition-colors hover:bg-muted"
          >
            <Heart
              className={cn(
                "size-5 transition-colors",
                isFavorite ? "fill-primary text-primary" : "text-primary",
              )}
              strokeWidth={isFavorite ? 0 : 2}
            />
          </button>
        )}
      </div>

      {/* Title + photo */}
      <div className="mt-2 flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold leading-tight text-foreground">
            {name}
          </h3>

          {/* Rating + distance */}
          <div className="mt-1.5 flex items-center gap-2 text-sm text-muted-foreground">
            {rating != null && (
              <span className="inline-flex items-center gap-1 text-foreground">
                <Star className="size-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{rating.toFixed(1)}</span>
                {ratingCount != null && (
                  <span className="text-muted-foreground">({ratingCount})</span>
                )}
              </span>
            )}
            {rating != null && distance != null && (
              <span aria-hidden className="text-muted-foreground/50">
                •
              </span>
            )}
            {distance != null && (
              <span>{distance.toLocaleString(i18n.language)} km</span>
            )}
          </div>

          {/* Open status */}
          {isOpen != null && (
            <div className="mt-1 flex items-center gap-1.5 text-sm">
              <span
                className={cn(
                  "font-semibold",
                  isOpen ? "text-emerald-600" : "text-destructive",
                )}
              >
                {isOpen ? t("laundryCard.open") : t("laundryCard.closed")}
              </span>
              {isOpen && closingTime && (
                <>
                  <span aria-hidden className="text-muted-foreground/50">
                    •
                  </span>
                  <span className="text-muted-foreground">
                    {t("laundryCard.closesAt", { time: closingTime })}
                  </span>
                </>
              )}
              {!isOpen && openingTime && (
                <>
                  <span aria-hidden className="text-muted-foreground/50">
                    •
                  </span>
                  <span className="text-muted-foreground">
                    {t("laundryCard.opensAt", { time: openingTime })}
                  </span>
                </>
              )}
              {isLive && (
                <span className="relative ml-1 flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/60" />
                  <span className="absolute inset-0 rounded-full bg-emerald-500" />
                </span>
              )}
            </div>
          )}
        </div>

        {/* Photo */}
        <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
          {imageSrc && !imgError ? (
            <img
              src={imageSrc}
              alt={name}
              className="size-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
              ?
            </div>
          )}
        </div>
      </div>

      {/* Stats + CTA */}
      {(machineCount != null || dryerCount != null || onDetailsClick) && (
        <div className="mt-3 flex items-stretch gap-2">
          {machineCount != null && (
            <Stat value={machineCount} label={t("laundryCard.machines")} />
          )}
          {dryerCount != null && (
            <Stat value={dryerCount} label={t("laundryCard.dryers")} />
          )}
          <Button
            type="button"
            className="ml-auto h-auto flex-[1.2] gap-2 rounded-xl"
            onClick={(e) => {
              e.stopPropagation()
              ;(onDetailsClick ?? onClick)?.()
            }}
          >
            {t("laundryCard.details")}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      )}
    </article>
  )
}
