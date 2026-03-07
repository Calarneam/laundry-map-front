import { cn } from "@/lib/utils"

export interface ReportTag {
  value: string
  label: string
}

export const DEFAULT_REPORT_TAGS: ReportTag[] = [
  { value: "hateful",     label: "Propos injurieux"      },
  { value: "spam",        label: "Spam / Publicité"       },
  { value: "inappropriate", label: "Contenu inapproprié" },
  { value: "other",       label: "Autre"                  },
]

export interface ReportTagSelectorProps {
  tags?: ReportTag[]
  selected?: string[]
  /** single | multi */
  mode?: "single" | "multi"
  onChange?: (selected: string[]) => void
  className?: string
}

export function ReportTagSelector({
  tags = DEFAULT_REPORT_TAGS,
  selected = [],
  mode = "single",
  onChange,
  className,
}: ReportTagSelectorProps) {
  const toggle = (value: string) => {
    if (mode === "single") {
      onChange?.(selected.includes(value) ? [] : [value])
    } else {
      onChange?.(
        selected.includes(value)
          ? selected.filter((v) => v !== value)
          : [...selected, value]
      )
    }
  }

  return (
    <div
      role="group"
      aria-label="Raison du signalement"
      className={cn("flex flex-wrap gap-2", className)}
    >
      {tags.map((tag) => {
        const active = selected.includes(tag.value)
        return (
          <button
            key={tag.value}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(tag.value)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors outline-none",
              active
                ? "border-destructive bg-destructive/10 text-destructive"
                : "border-border bg-background text-foreground hover:bg-muted"
            )}
          >
            {tag.label}
          </button>
        )
      })}
    </div>
  )
}
