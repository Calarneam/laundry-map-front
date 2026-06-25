import * as React from "react"
import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

export interface BreadcrumbItemDef {
  label: string
  href?: string
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItemDef[]
  /** Optional separator (defaults to chevron-right) */
  separator?: React.ReactNode
}

/**
 * Accessible breadcrumb. Last item is rendered as the current page (aria-current="page")
 * and is not a link, even if `href` is provided.
 */
export function Breadcrumb({
  items,
  separator,
  className,
  ...props
}: BreadcrumbProps) {
  const { t } = useTranslation()
  if (items.length === 0) return null

  const sep = separator ?? (
    <ChevronRight aria-hidden className="size-3.5 text-muted-foreground" />
  )

  return (
    <nav
      aria-label={t("breadcrumb.ariaLabel")}
      className={cn("text-xs", className)}
      {...props}
    >
      <ol className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1
          return (
            <li key={`${item.label}-${item.href ?? "current"}`} className="flex items-center gap-1.5">
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={cn(
                    "truncate",
                    isLast && "font-medium text-foreground"
                  )}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.href}
                  className="truncate rounded-sm outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {item.label}
                </Link>
              )}
              {!isLast && sep}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
