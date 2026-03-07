import React from "react"
import { cn } from "@/lib/utils"

// ─── Types ────────────────────────────────────────────────────────────────────

export type ServiceColor = "primary" | "green" | "red" | "amber" | "muted"

export interface ServiceItem {
  Icon: React.ElementType
  label: string
  color?: ServiceColor
}

export interface ServiceListProps {
  title?: string
  items: ServiceItem[]
  columns?: 1 | 2 | 3
  className?: string
}

// ─── Color map (variables CSS via Tailwind) ───────────────────────────────────

const colorMap: Record<ServiceColor, { bg: string; text: string }> = {
  primary: { bg: "bg-primary/10",     text: "text-primary"          },
  green:   { bg: "bg-emerald-100",    text: "text-emerald-600"       },
  red:     { bg: "bg-destructive/10", text: "text-destructive"       },
  amber:   { bg: "bg-amber-100",      text: "text-amber-600"         },
  muted:   { bg: "bg-muted",          text: "text-muted-foreground"  },
}

// ─── ServiceItem ────────────────────────────────────────────────────────────

function ServiceRow({ Icon, label, color = "primary" }: ServiceItem) {
  const { bg, text } = colorMap[color]
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-card px-4 py-4">
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full",
          "size-14",
            bg,
        )}
        aria-hidden
      >
        <Icon className={cn("size-6", text)} />
      </div>
      <span className="text-base font-semibold leading-tight text-foreground">{label}</span>
    </div>
  )
}

// ─── ServiceList ─────────────────────────────────────────────────────────────

export function ServiceList({ title, items, columns = 2, className }: ServiceListProps) {
  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
  }[columns]

  return (
    <section className={cn("w-full", className)} aria-label={title ?? "Services"}>
      {title && (
        <h2 className="mb-6 text-xl font-extrabold text-foreground">{title}</h2>
      )}
      <ul className={cn("grid gap-x-2 gap-y-1", gridCols)} role="list">
        {items.map((item, idx) => (
          <li key={idx}>
            <ServiceRow {...item} />
          </li>
        ))}
      </ul>
    </section>
  )
}
