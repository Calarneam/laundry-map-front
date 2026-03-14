import * as React from "react"
import { Map, Heart, User } from "lucide-react"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type NavTab = "explore" | "favorites" | "profile" | (string & {})

export interface NavItem {
  id: NavTab
  label: string
  icon: React.ReactNode
}

const DEFAULT_ITEMS: NavItem[] = [
  {
    id: "explore",
    label: "Explorez",
    icon: <Map strokeWidth={1.75} />,
  },
  {
    id: "favorites",
    label: "Favoris",
    icon: <Heart strokeWidth={1.75} />,
  },
  {
    id: "profile",
    label: "Profil",
    icon: <User strokeWidth={1.75} />,
  },
]

export interface BottomNavBarProps {
  active?: NavTab
  onTabChange?: (tab: NavTab) => void
  /** Override tabs */
  items?: NavItem[]
  className?: string
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function BottomNavBar({
  active = "explore",
  onTabChange,
  items = DEFAULT_ITEMS,
  className,
}: BottomNavBarProps) {
  return (
    <nav
      aria-label="Navigation principale"
      className={cn(
        "flex items-center justify-around border-t border-border bg-background px-2 py-3",
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === active
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onTabChange?.(item.id)}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary rounded",
              isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span
              className={cn(
                "[&>svg]:size-6",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
