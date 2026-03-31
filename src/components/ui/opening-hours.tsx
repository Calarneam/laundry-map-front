import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

/** Format "HH:MM" */
export type TimeString = `${number}:${number}`;

export interface DaySchedule {
  open: TimeString;
  close: TimeString;
}

/**
 * Clés = 0 (dimanche) … 6 (samedi), comme `Date.getDay()`.
 * Si un jour est absent, il est considéré fermé.
 */
export type WeekSchedule = Partial<
  Record<0 | 1 | 2 | 3 | 4 | 5 | 6, DaySchedule>
>;

export interface OpeningHoursProps {
  schedule: WeekSchedule;
  /** Date de référence pour mettre en évidence le jour courant (défaut : maintenant) */
  now?: Date;
  className?: string;
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const DAY_LABELS: Record<0 | 1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: "Lundi",
  2: "Mardi",
  3: "Mercredi",
  4: "Jeudi",
  5: "Vendredi",
  6: "Samedi",
  0: "Dimanche",
};

/** Ordre d'affichage : lundi en premier */
const ORDERED_DAYS: Array<0 | 1 | 2 | 3 | 4 | 5 | 6> = [1, 2, 3, 4, 5, 6, 0];

// ─── Component ───────────────────────────────────────────────────────────────-

export function OpeningHours({
  schedule,
  now = new Date(),
  className,
}: OpeningHoursProps) {
  const today = now.getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;

  return (
    <section
      className={cn("w-full max-w-md", className)}
      aria-label="Horaires d'ouverture"
    >
      <h2 className="mb-4 text-xl font-bold text-foreground">
        Horaires d'ouverture
      </h2>

      <div className="rounded-2xl bg-card px-6 py-4">
        {ORDERED_DAYS.map((day, idx) => {
          const slot = schedule[day];
          const isToday = day === today;
          const isLast = idx === ORDERED_DAYS.length - 1;

          return (
            <div
              key={day}
              className={cn(
                "flex items-center justify-between px-2 py-3",
                !isLast,
                isToday && "rounded-xl bg-primary/10 px-4",
              )}
              aria-current={isToday ? "true" : undefined}
            >
              {/* Nom du jour */}
              <span
                className={cn(
                  "text-base",
                  isToday
                    ? "font-bold text-primary"
                    : "font-normal text-muted-foreground",
                )}
              >
                {DAY_LABELS[day]}
              </span>

              {/* Horaires ou fermé */}
              <span
                className={cn(
                  "text-base tabular-nums",
                  isToday
                    ? "font-bold text-primary"
                    : "font-semibold text-foreground",
                )}
              >
                {slot ? `${slot.open} - ${slot.close}` : "Fermé"}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
