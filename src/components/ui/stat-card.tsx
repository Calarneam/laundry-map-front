import * as React from "react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

export interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: number | string
  className?: string
}

function formatStatValue(value: number | string, locale: string): string {
  if (typeof value === "string") return value
  return new Intl.NumberFormat(locale).format(value)
}

export function StatCard({ icon, label, value, className }: StatCardProps) {
  const { i18n } = useTranslation()
  const locale = i18n.resolvedLanguage ?? i18n.language ?? "en"
  const displayValue = formatStatValue(value, locale)

  return (
    <div
      role="group"
      aria-label={`${label} : ${displayValue}`}
      className={cn(
        "flex flex-col gap-2 rounded-xl border border-slate-100 bg-card p-5 dark:border-border",
        className
      )}
    >
      <div className="flex h-7 w-full items-center gap-2">
        <span
          className="flex size-5 shrink-0 items-center justify-center text-primary [&_svg]:size-5 [&_svg]:shrink-0"
          aria-hidden
        >
          {icon}
        </span>
        <span className="text-[14px] font-medium leading-normal text-muted dark:text-muted-foreground">
          {label}
        </span>
      </div>
      <p className="text-[30px] font-bold leading-normal text-slate-900 tabular-nums dark:text-card-foreground">
        {displayValue}
      </p>
    </div>
  )
}
