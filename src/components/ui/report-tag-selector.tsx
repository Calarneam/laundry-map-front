import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

export interface ReportTag {
  value: string
  label: string
}

export const DEFAULT_REPORT_TAG_VALUES = ["hateful", "spam", "inappropriate", "other"] as const

export interface ReportTagSelectorProps {
  tags?: ReportTag[]
  selected?: string[]
  /** single | multi */
  mode?: "single" | "multi"
  onChange?: (selected: string[]) => void
  className?: string
}

export function ReportTagSelector({
  tags,
  selected = [],
  mode = "single",
  onChange,
  className,
}: ReportTagSelectorProps) {
  const { t } = useTranslation()
  const resolvedTags: ReportTag[] =
    tags ??
    DEFAULT_REPORT_TAG_VALUES.map((value) => ({
      value,
      label: t(`reportTagSelector.tags.${value}`),
    }))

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
      aria-label={t("reportTagSelector.ariaLabel")}
      className={cn("flex flex-wrap gap-2", className)}
    >
      {resolvedTags.map((tag) => {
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
