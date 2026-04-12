// ToDo : 
// - Faire en sorte que les boutons se desactive en fonction du statut de la laverie
// - Changer la couleur du hover de 'Gerer Fermeture'


import { MapPin, Star, Trash2, CheckCircle, Clock } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export type LaundryValidationStatus = "validated" | "pending"

export type ClosureState = "none" | "active" | "disabled"

export interface LaundryCardProProps {
  name: string
  address: string
  rating?: number
  reviewCount?: number
  validationStatus: LaundryValidationStatus
  createdAt: string
  updatedAt: string
  closureBanner?: string
  closureState?: ClosureState
  onEdit?: () => void
  onClosure?: () => void
  onDelete?: () => void
  className?: string
}

export function LaundryCardPro({
  name,
  address,
  rating,
  reviewCount,
  validationStatus,
  createdAt,
  updatedAt,
  closureBanner,
  closureState = "none",
  onEdit,
  onClosure,
  onDelete,
  className,
}: LaundryCardProProps) {
  const { t } = useTranslation()

  const badgeVariant = validationStatus === "validated" ? "default" : "secondary"
  const BadgeIcon = validationStatus === "validated" ? CheckCircle : Clock
  const badgeLabel = validationStatus === "validated"
    ? t("professional.dashboard.laundryCard.validated")
    : t("professional.dashboard.laundryCard.pending")

  const hasRating = rating != null && reviewCount != null

  return (
    <article
      className={cn(
        "@container relative overflow-hidden rounded-xl bg-card p-4",
        className
      )}
    >
      {closureBanner && (
        <div
          className={cn(
            "absolute top-0 left-1/2 max-w-[min(100%,calc(100%-0.5rem))] -translate-x-1/2 bg-destructive",
            "rounded-b-md px-1.5 py-0.5 @min-[220px]:rounded-b-lg @min-[220px]:px-2 @min-[220px]:py-0.5",
            "@min-[280px]:rounded-b-xl @min-[280px]:px-2 @min-[280px]:py-1"
          )}
        >
          <span
            className={cn(
              "block text-center font-bold uppercase text-white",
              "text-[7px] leading-tight tracking-tight @min-[220px]:text-[8px] @min-[220px]:tracking-wide",
              "@min-[280px]:text-[10px] @min-[280px]:leading-none @min-[280px]:tracking-wide",
              "truncate whitespace-nowrap"
            )}
          >
            {closureBanner}
          </span>
        </div>
      )}

      <div className="flex flex-col justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-start justify-between">
            <Badge variant={badgeVariant} className="rounded-full py-1">
              {badgeLabel}
              <BadgeIcon className="size-3.5" />
            </Badge>

            <button
              type="button"
              onClick={onDelete}
              className="shrink-0 cursor-pointer p-0.5 text-muted-foreground/60 transition-colors hover:text-destructive"
              aria-label={t("common.delete")}
            >
              <Trash2 className="size-5" />
            </button>
          </div>

          <div className="flex flex-col gap-1 mt-1">
            <h3 className="text-lg font-bold leading-tight text-slate-900 dark:text-card-foreground truncate">
              {name}
            </h3>

            <div className="flex items-center gap-0.5 text-xs font-medium text-slate-500">
              <MapPin className="size-3.5 shrink-0" />
              <span className="truncate">{address}</span>
            </div>

            <div className="flex items-center gap-1 text-sm">
              {hasRating ? (
                <>
                  <Star className="size-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold text-slate-700 dark:text-card-foreground">
                    {rating}
                  </span>
                  <span className="text-slate-400">({reviewCount})</span>
                </>
              ) : (
                <span className="text-sm text-slate-400">
                  {t("professional.dashboard.laundryCard.noRatings")}
                </span>
              )}
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-0.5">
            {t("professional.dashboard.laundryCard.createdAt", { date: createdAt })}
            {" • "}
            {t("professional.dashboard.laundryCard.updatedAt", { date: updatedAt })}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="default"
            size="sm"
            className="h-9 flex-1 text-xs font-bold text-white"
            onClick={onEdit}
          >
            {t("professional.dashboard.laundryCard.edit")}
          </Button>

          <Button
            variant={closureState === "active" ? "outline" : "ghost"}
            size="sm"
            className={cn(
              "h-9 flex-1 text-xs font-medium",
              closureState === "active" &&
                "border-orange-500 bg-orange-50 text-orange-600 hover:bg-orange-100 hover:text-orange-600 dark:bg-orange-950 dark:text-orange-400",
              closureState === "disabled" &&
                "bg-slate-50 text-slate-400 dark:bg-slate-800 dark:text-slate-500",
              closureState === "none" &&
                "bg-destructive-foreground text-destructive hover:bg-destructive-foreground/90 hover:text-destructive dark:bg-destructive-950 dark:text-destructive-title"
            )}
            onClick={onClosure}
            disabled={closureState === "disabled"}
          >
            {closureState === "none"
              ? t("professional.dashboard.laundryCard.manageClosure")
              : t("professional.dashboard.laundryCard.exceptionalClosure")}
          </Button>
        </div>
      </div>
    </article>
  )
}
