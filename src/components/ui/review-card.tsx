import { Star, MoreVertical, Flag, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export interface ReviewCardProps {
  name: string;
  /** Initiales si pas d'avatar */
  initials?: string;
  avatarSrc?: string;
  rating?: number;
  timeAgo?: string;
  text: string;
  /** Réponses du propriétaire/modérateur (affichées sous l'avis) */
  responses?: Array<{ author?: string; text: string; timeAgo?: string }>;
  /** Callbacks kebab menu commentaire principal */
  onReport?: () => void;
  onDelete?: () => void;
  /** Callbacks kebab menu des réponses (index de la réponse) */
  onReportResponse?: (index: number) => void;
  onDeleteResponse?: (index: number) => void;
  className?: string;
}

function StarRow({ rating = 5 }: { rating?: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden={true}>
      {Array.from({ length: 5 }, (_, i) => {
        const filled = i < Math.round(rating);
        return (
          <Star
            key={i}
            className={cn(
              "size-4 [&>*]:fill-current",
              filled ? "text-primary" : "text-gray-300",
            )}
            strokeWidth={0}
          />
        );
      })}
    </span>
  );
}

function KebabMenu({
  onReport,
  onDelete,
}: {
  onReport?: () => void;
  onDelete?: () => void;
}) {
  if (!onReport && !onDelete) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground"
        aria-label="Options"
      >
        <MoreVertical className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="bottom">
        {onReport && (
          <DropdownMenuItem
            className="gap-2 text-muted-foreground"
            onClick={onReport}
          >
            <Flag className="size-4" />
            Signaler
          </DropdownMenuItem>
        )}
        {onReport && onDelete && <DropdownMenuSeparator />}
        {onDelete && (
          <DropdownMenuItem
            className="gap-2 text-destructive focus:text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="size-4" />
            Supprimer
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ReviewCard({
  name,
  initials,
  avatarSrc,
  rating = 5,
  timeAgo,
  text,
  responses,
  onReport,
  onDelete,
  onReportResponse,
  onDeleteResponse,
  className,
}: ReviewCardProps) {
  return (
    <article className={cn("rounded-2xl bg-card p-4 shadow-sm", className)}>
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="shrink-0">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={`Avatar de ${name}`}
              className="h-10 w-10 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-sm font-semibold text-foreground">
              {initials ??
                name
                  .split(" ")
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("")}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-base font-semibold text-foreground">
              {name}
            </h3>
            <StarRow rating={rating} />
            <span className="shrink-0 text-muted-foreground">
              &middot; {timeAgo}
            </span>
            <div className="ml-auto shrink-0">
              <KebabMenu onReport={onReport} onDelete={onDelete} />
            </div>
          </div>

          <p className="mt-3 leading-relaxed text-foreground">{text}</p>

          {responses && responses.length > 0 ? (
            <div className="mt-4 flex flex-col gap-2">
              {responses.map((r, i) => (
                <div
                  key={`${r.author ?? "response"}-${r.timeAgo ?? ""}-${r.text}`}
                  className="flex items-start gap-3"
                >
                  <div
                    className="w-1 shrink-0 self-stretch rounded-full bg-primary"
                    aria-hidden
                  />
                  <div className="flex-1 rounded-lg bg-muted/40 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {r.author ?? "Réponse"}
                        </span>
                        {r.timeAgo ? (
                          <span className="text-xs text-muted-foreground">
                            {r.timeAgo}
                          </span>
                        ) : null}
                      </div>
                      <KebabMenu
                        onReport={
                          onReportResponse
                            ? () => onReportResponse(i)
                            : undefined
                        }
                        onDelete={
                          onDeleteResponse
                            ? () => onDeleteResponse(i)
                            : undefined
                        }
                      />
                    </div>
                    <div className="text-sm leading-relaxed text-foreground">
                      {r.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
