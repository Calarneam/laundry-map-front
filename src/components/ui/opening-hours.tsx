import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

// ─── Types ───────────────────────────────────────────────────────────────────

/** Format "HH:MM" */
export type TimeString = `${number}:${number}`

export interface DaySchedule {
  open: TimeString
  close: TimeString
}

/**
 * Clés = 0 (dimanche) … 6 (samedi), comme `Date.getDay()`.
 * Si un jour est absent, il est considéré fermé.
 */
export type WeekSchedule = Partial<Record<0 | 1 | 2 | 3 | 4 | 5 | 6, DaySchedule>>

export interface OpeningHoursProps {
  schedule: WeekSchedule
  /** Date de référence pour mettre en évidence le jour courant (défaut : maintenant) */
  now?: Date
  className?: string
}

// ─── Constantes ───────────────────────────────────────────────────────────────

/** Ordre d'affichage : lundi en premier */
const ORDERED_DAYS: Array<0 | 1 | 2 | 3 | 4 | 5 | 6> = [1, 2, 3, 4, 5, 6, 0]

// ─── Component ───────────────────────────────────────────────────────────────-

export function OpeningHours({ schedule, now = new Date(), className }: OpeningHoursProps) {
  const { t } = useTranslation()
  const today = now.getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6

  return (
    <section className={cn("w-full max-w-md", className)} aria-label={t("openingHoursWidget.ariaLabel")}>
      <h2 className="mb-4 text-xl font-bold text-foreground">{t("openingHoursWidget.title")}</h2>

      <div className="rounded-2xl bg-card px-6 py-4">
        {ORDERED_DAYS.map((day) => {
          const slot = schedule[day]
          const isToday = day === today


          return (
            <div
              key={day}
              className={cn(
                "flex items-center justify-between px-4 py-3",
                isToday && "rounded-xl bg-primary/10"
              )}
              aria-current={isToday ? "true" : undefined}
            >
              {/* Nom du jour */}
              <span
                className={cn(
                  "text-base",
                  isToday ? "font-bold text-primary" : "font-normal text-muted-foreground"
                )}
              >
                {t(`openingHoursWidget.days.${day}`)}
              </span>

              {/* Horaires ou fermé */}
              <span
                className={cn(
                  "text-base tabular-nums",
                  isToday ? "font-bold text-primary" : "font-semibold text-foreground"
                )}
              >
                {slot ? `${slot.open} - ${slot.close}` : t("openingHoursWidget.closed")}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}