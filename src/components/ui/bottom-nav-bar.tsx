import * as React from "react"
import { useTranslation } from "react-i18next"
import {
  Map,
  Heart,
  User,
  List,
  MessageSquareMore,
  LayoutDashboard,
  LogIn,
} from "lucide-react"
import { cn, getUserRolesFromCookie } from "@/lib/utils"
import { ROUTES } from "@/routes"

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type NavTab = "explore" | "favorites" | "profile" | "dashboard" | "login" | "lists" | "requests" | (string & {})

export interface NavItem {
  id: NavTab
  labelKey: string
  icon: React.ReactNode
  href: string
}

/* ------------------------------------------------------------------ */
/* Navigation items per role                                           */
/* ------------------------------------------------------------------ */

const NAV_ITEMS_USER: NavItem[] = [
  { id: "explore",   labelKey: "nav.explore",                 icon: <Map strokeWidth={1.75} />,   href: ROUTES.HOME },
  { id: "favorites", labelKey: "nav.favorites",              icon: <Heart strokeWidth={1.75} />, href: ROUTES.FAVORITES },
  { id: "profile",   labelKey: "nav.profile",   icon: <User strokeWidth={1.75} />,  href: ROUTES.PROFILE },
]

const NAV_ITEMS_PROFESSIONAL: NavItem[] = [
  { id: "dashboard", labelKey: "nav.dashboard", icon: <LayoutDashboard strokeWidth={1.75} />, href: ROUTES.PROFESSIONAL.DASHBOARD },
  ...NAV_ITEMS_USER,
]

const NAV_ITEMS_ADMIN: NavItem[] = [
  { id: "dashboard", labelKey: "nav.dashboard", icon: <LayoutDashboard strokeWidth={1.75} />, href: ROUTES.ADMIN.DASHBOARD },
  { id: "lists", labelKey: "nav.lists", icon: <List strokeWidth={1.75} />, href: ROUTES.ADMIN.LISTS },
  { id: "requests", labelKey: "nav.requests", icon: <MessageSquareMore strokeWidth={1.75} />, href: ROUTES.ADMIN.REQUESTS_PROFESSIONALS },
  { id: "profile",   labelKey: "nav.profile",   icon: <User strokeWidth={1.75} />,  href: ROUTES.PROFILE },
]
const NAV_ITEMS_GUEST: NavItem[] = [
  { id: "explore", labelKey: "nav.explore", icon: <Map strokeWidth={1.75} />,   href: ROUTES.HOME },
  { id: "login",   labelKey: "nav.login",   icon: <LogIn strokeWidth={1.75} />, href: ROUTES.LOGIN },
]

export function resolveNavItems(): NavItem[] {
  const roles = getUserRolesFromCookie()
  if (roles.includes("ROLE_ADMIN"))        return NAV_ITEMS_ADMIN
  if (roles.includes("ROLE_PROFESSIONAL")) return NAV_ITEMS_PROFESSIONAL
  if (roles.includes("ROLE_USER"))         return NAV_ITEMS_USER
  return NAV_ITEMS_GUEST
}

/* ------------------------------------------------------------------ */
/* Props                                                               */
/* ------------------------------------------------------------------ */

export interface BottomNavBarProps {
  active?: NavTab
  onTabChange?: (tab: NavTab, href: string) => void
  /** Override resolved items */
  items?: NavItem[]
  className?: string
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function BottomNavBar({
  active = "explore",
  onTabChange,
  items,
  className,
}: BottomNavBarProps) {
  const { t } = useTranslation()
  const navItems = items ?? resolveNavItems()

  return (
    <nav
      aria-label={t("nav.mainAriaLabel")}
      className={cn(
        "flex items-stretch justify-around border-t border-border bg-background px-1",
        className
      )}
    >
      {navItems.map((item) => {
        const isActive = item.id === active
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onTabChange?.(item.id, item.href)}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-1 min-h-14 px-2 py-2 text-[11px] font-medium",
              "transition-colors outline-none rounded-lg cursor-pointer",
              "focus-visible:ring-2 focus-visible:ring-ring/50",
              "active:bg-muted-hover/60",
              isActive
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-muted-hover/40"
            )}
          >
            <span
              aria-hidden
              className={cn(
                "[&>svg]:size-6 transition-transform",
                isActive && "[&>svg]:scale-110"
              )}
            >
              {item.icon}
            </span>
            <span className="leading-tight">{t(item.labelKey)}</span>
          </button>
        )
      })}
    </nav>
  )
}
