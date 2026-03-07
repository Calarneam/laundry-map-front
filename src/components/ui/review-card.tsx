import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ReviewCardProps {
  name: string
  /** Initiales si pas d'avatar */
  initials?: string
  avatarSrc?: string
  rating?: number
  timeAgo?: string
  text: string
  /** Réponses du propriétaire/modérateur (affichées sous l'avis) */
  responses?: Array<{ author?: string; text: string; timeAgo?: string }>
  className?: string
}

function StarRow({ rating = 5 }: { rating?: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={cn("size-4", i < Math.round(rating) ? "text-primary" : "text-muted-foreground/40")}
          fill={i < Math.round(rating) ? "currentColor" : "none"}
          strokeWidth={0}
        />
      ))}
    </span>
  )
}

export function ReviewCard({
  name,
  initials,
  avatarSrc,
  rating = 5,
  timeAgo,
  text,
  responses,
  className,
}: ReviewCardProps) {
  return (
    <article className={cn("rounded-2xl bg-card p-4 shadow-sm", className)}>
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="shrink-0">
          {avatarSrc ? (
            <img src={avatarSrc} alt={`Avatar de ${name}`} className="h-10 w-10 rounded-full border border-border object-cover" />
          ) : (
            <div className="h-10 w-10 rounded-full border border-border bg-background flex items-center justify-center text-sm font-semibold text-foreground">
              {initials ?? name.split(" ").map(s => s[0]).slice(0,2).join("")}
            </div>
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-semibold text-foreground">{name}</h3>
            <StarRow rating={rating} />
            <span className="text-muted-foreground">&middot; {timeAgo}</span>
          </div>

          <p className="mt-3 text-foreground leading-relaxed">{text}</p>

          {responses && responses.length > 0 ? (
            <div className="mt-4">
              {responses.map((r, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-1 shrink-0 rounded-l-md bg-primary" aria-hidden />
                  <div className="flex-1 rounded-lg bg-muted/40 p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-foreground">{r.author ?? "Réponse"}</span>
                      {r.timeAgo ? <span className="text-xs text-muted-foreground">{r.timeAgo}</span> : null}
                    </div>
                    <div className="text-sm text-foreground leading-relaxed">{r.text}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  )
}
