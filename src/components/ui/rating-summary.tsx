import { Star } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

// ─── Types ────────────────────────────────────────────────────────────────────

export interface RatingSummaryProps {
  /** Note globale (ex : 4.8) */
  rating: number
  /** Nombre total d'avis */
  totalReviews: number
  /** Distribution des avis par étoile (clé 1-5, valeur = nombre d'avis) */
  distribution: Partial<Record<1 | 2 | 3 | 4 | 5, number>>
  className?: string
}

// ─── Star renderer ────────────────────────────────────────────────────────────

function StarIcon({ fill }: { fill: "full" | "half" | "empty" }) {
  if (fill === "full") {
    return (
      <Star
        className="size-6 text-primary"
        fill="currentColor"
        strokeWidth={0}
        aria-hidden="true"
      />
    )
  }

  if (fill === "half") {
    return (
      <span className="relative inline-block size-6" aria-hidden="true">
        {/* étoile vide (fond) */}
        <Star
          className="size-6 text-muted-foreground/30"
          fill="currentColor"
          strokeWidth={0}
        />
        {/* moitié gauche colorée */}
        <span
          className="absolute inset-0 overflow-hidden"
          style={{ width: "50%" }}
        >
          <Star
            className="size-6 text-primary"
            fill="currentColor"
            strokeWidth={0}
          />
        </span>
      </span>
    )
  }

  return (
    <Star
      className="size-6 text-muted-foreground/30"
      fill="currentColor"
      strokeWidth={0}
      aria-hidden="true"
    />
  )
}

function StarRating({ rating, max = 5 }: { rating: number; max?: number }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${rating} étoiles sur ${max}`}>
      {Array.from({ length: max }, (_, i) => {
        const starIndex = i + 1
        if (rating >= starIndex) return <StarIcon key={i} fill="full" />
        if (rating >= starIndex - 0.5) return <StarIcon key={i} fill="half" />
        return <StarIcon key={i} fill="empty" />
      })}
    </span>
  )
}

// ─── Rating bar ───────────────────────────────────────────────────────────────

function RatingBar({
  label,
  value,
  max,
}: {
  label: number
  value: number
  max: number
}) {
  const percent = max > 0 ? Math.round((value / max) * 100) : 0

  return (
    <div className="flex items-center gap-3">
      <span className="w-3 shrink-0 text-sm font-medium text-foreground">
        {label}
      </span>
      <div
        className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${value} avis ${label} étoile${label > 1 ? "s" : ""}`}
      >
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export function RatingSummary({
  rating,
  totalReviews,
  distribution,
  className,
}: RatingSummaryProps) {
  const { t } = useTranslation()
  const maxCount = Math.max(...(Object.values(distribution) as number[]), 1)

  return (
    <section
      className={cn("flex flex-wrap items-center gap-8", className)}
      aria-label={t("ratingSummary.ariaLabel")}
    >
      {/* Colonne gauche : note globale + étoiles */}
      <div className="flex flex-col items-start gap-1">
        <h2 className="text-xl font-bold text-foreground">{t("ratingSummary.title")}</h2>
        <span
          className="text-6xl font-extrabold leading-none text-foreground"
          aria-label={t("ratingSummary.ratingAriaLabel", { rating })}
        >
          {rating.toFixed(1)}
        </span>
        <StarRating rating={rating} />
        <span className="text-sm text-muted-foreground">
          {totalReviews} avis
        </span>
      </div>

      {/* Colonne droite : barres de distribution */}
      <div className="flex flex-1 flex-col gap-2 min-w-40">
        {([5, 4, 3, 2, 1] as const).map((star) => (
          <RatingBar
            key={star}
            label={star}
            value={distribution[star] ?? 0}
            max={maxCount}
          />
        ))}
      </div>
    </section>
  )
}
