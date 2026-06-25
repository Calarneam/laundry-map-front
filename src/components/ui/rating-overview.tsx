import { Star } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

// ─── Types ────────────────────────────────────────────────────────────────────

export interface RatingOverviewProps {
  rating: number
  totalReviews: number
  distribution: Partial<Record<1 | 2 | 3 | 4 | 5, number>>
  /** Callback du bouton "Écrire un avis" */
  onWriteReview?: () => void
  className?: string
}

// ─── Stars ───────────────────────────────────────────────────────────────────

function StarIcon({ fill }: { fill: "full" | "half" | "empty" }) {
  if (fill === "full")
    return (
      <Star className="size-7 text-amber-400" fill="currentColor" strokeWidth={0} aria-hidden />
    )

  if (fill === "half")
    return (
      <span className="relative inline-block size-7" aria-hidden>
        <Star className="size-7 text-muted-foreground/20" fill="currentColor" strokeWidth={0} />
        <span className="absolute inset-0 overflow-hidden" style={{ width: "50%" }}>
          <Star className="size-7 text-amber-400" fill="currentColor" strokeWidth={0} />
        </span>
      </span>
    )

  return (
    <Star className="size-7 text-muted-foreground/20" fill="currentColor" strokeWidth={0} aria-hidden />
  )
}

function StarRating({ rating }: { rating: number }) {
  const { t } = useTranslation()
  return (
    <span
      className="flex items-center justify-center gap-1"
      role="img"
      aria-label={t("ratingOverview.starsAriaLabel", { rating })}
    >
      {Array.from({ length: 5 }, (_, i) => {
        const n = i + 1
        if (rating >= n) return <StarIcon key={i} fill="full" />
        if (rating >= n - 0.5) return <StarIcon key={i} fill="half" />
        return <StarIcon key={i} fill="empty" />
      })}
    </span>
  )
}

// ─── Bar ─────────────────────────────────────────────────────────────────────

function RatingBar({ label, value, max }: { label: number; value: number; max: number }) {
  const { t } = useTranslation()
  const percent = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div className="flex items-center gap-3">
      <span className="w-3 shrink-0 text-sm font-medium text-foreground">{label}</span>
      <div
        className="relative h-3 flex-1 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t("ratingOverview.starReviewsAriaLabel", { count: value, star: label })}
      >
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

// ─── RatingOverview ───────────────────────────────────────────────────────────

export function RatingOverview({
  rating,
  totalReviews,
  distribution,
  onWriteReview,
  className,
}: RatingOverviewProps) {
  const { t } = useTranslation()
  const maxCount = Math.max(...(Object.values(distribution) as number[]), 1)

  return (
    <section
      className={cn("flex w-full flex-col items-center gap-6", className)}
      aria-label={t("ratingOverview.ariaLabel")}
    >
      {/* Note globale */}
      <div className="flex flex-col items-center gap-1">
        <span
          className="text-7xl font-extrabold leading-none text-foreground"
          aria-label={t("ratingOverview.ratingAriaLabel", { rating })}
        >
          {rating.toFixed(1)}
        </span>
        <StarRating rating={rating} />
        <span className="text-sm text-muted-foreground">
          {t("ratingOverview.basedOnReviews", { count: totalReviews })}
        </span>
      </div>

      {/* Barres de répartition */}
      <div className="flex w-full flex-col gap-2.5">
        {([5, 4, 3, 2, 1] as const).map((star) => (
          <RatingBar
            key={star}
            label={star}
            value={distribution[star] ?? 0}
            max={maxCount}
          />
        ))}
      </div>

      {/* CTA */}
      {onWriteReview && (
        <Button
          className="w-full text-base font-bold"
          size="lg"
          onClick={onWriteReview}
          aria-label={t("ratingOverview.writeReview")}
        >
          {t("ratingOverview.writeReview")}
        </Button>
      )}
    </section>
  )
}
