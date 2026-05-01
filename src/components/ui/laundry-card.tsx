import { Heart, Navigation, Accessibility } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTranslation } from "react-i18next"

export interface LaundryCardProps {
  /** Nom de la laverie */
  name: string
  /** URL de la photo */
  imageSrc?: string
  /** Nombre de machines disponibles */
  machineCount?: number
  /** Nombre de séchoirs disponibles */
  dryerCount?: number
  /** Statut temps-réel (affiche le point vert animé) */
  isLive?: boolean
  /** Distance en km */
  distance?: number
  /** Accessibilité PMR */
  accessible?: boolean
  /** Favori */
  isFavorite?: boolean
  onFavoriteToggle?: () => void
  onClick?: () => void
  className?: string
}

export function LaundryCard({
  name,
  imageSrc,
  machineCount,
  dryerCount,
  isLive = false,
  distance,
  accessible = false,
  isFavorite = false,
  onFavoriteToggle,
  onClick,
  className,
}: LaundryCardProps) {
  const { t } = useTranslation();
  const machineLabel = [
    machineCount != null ? `${machineCount} ${t("common.machine")}${machineCount > 1 ? "s" : ""}` : null,
    dryerCount   != null ? `${dryerCount} ${t("common.dryer")}${dryerCount > 1 ? "s" : ""}` : null,
  ]
    .filter(Boolean)
    .join(" / ")

  return (
    <article
      className={cn(
        "flex items-center gap-4 rounded-2xl bg-card p-3 shadow-sm",
        onClick && "cursor-pointer transition-colors",
        className
      )}
    >
      {/* Thumbnail */}
      <button
        type="button"
        onClick={onClick}
        className="flex min-w-0 flex-1 items-center gap-4 text-left cursor-pointer"
        aria-label={`Ouvrir ${name}`}
      >
      <div className="shrink-0 h-20 w-20 rounded-xl overflow-hidden  bg-muted">
        {imageSrc ? (
          <img src={imageSrc} alt={name} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-muted-foreground text-xs">
            ?
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="flex-1 min-w-0">
        {/* Titre + favori */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-foreground truncate">{name}</h3>
        </div>

        {/* Badge machines + point live */}
        {machineLabel ? (
          <div className="mt-1.5 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-0.5 text-sm font-medium text-primary">
            {machineLabel}
            {/* Point live */}
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span
                className={cn(
                  "absolute inset-0 rounded-full",
                  isLive ? "bg-emerald-500" : "bg-muted-foreground"
                )}
                aria-hidden
              />
              {isLive && (
                <span
                  className="absolute inset-0 rounded-full bg-emerald-400/40 animate-ping"
                  aria-hidden
                />
              )}
            </span>
          </div>
        ) : null}

        {/* Distance + accessibilité */}
        <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          {distance != null && (
            <span className="flex items-center gap-1">
              <Navigation className="size-3.5 shrink-0" />
              {distance.toLocaleString("fr-FR")} km
            </span>
          )}
          {distance != null && accessible && (
            <span aria-hidden className="text-muted-foreground/40">•</span>
          )}
          {accessible && (
            <span className="flex items-center gap-1">
              <Accessibility className="size-3.5 shrink-0" />
              Accessible
            </span>
          )}
        </div>
      </div>
      </button>

      <button
        type="button"
        aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        onClick={onFavoriteToggle}
        className="group shrink-0 self-start p-1 -mt-0.5 rounded-full transition-colors"
      >
        <Heart
          className={cn(
            "size-5 transition-colors",
            isFavorite
              ? "fill-primary stroke-primary group-hover:fill-none group-hover:stroke-primary cursor-pointer"
              : "fill-muted-foreground/30 stroke-transparent group-hover:fill-none group-hover:stroke-primary cursor-pointer"
          )}
          strokeWidth={1.75}
        />
      </button>
    </article>
  )
}
