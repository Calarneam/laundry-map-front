import * as React from "react"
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

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type NavTab = "explore" | "favorites" | "profile" | "dashboard" | "login" | "lists" | "requests" | (string & {})

export interface NavItem {
  id: NavTab
  label: string
  icon: React.ReactNode
  href: string
}

/* ------------------------------------------------------------------ */
/* Navigation items per role                                           */
/* ------------------------------------------------------------------ */

const NAV_ITEMS_USER: NavItem[] = [
  { id: "explore",   label: "Explorer",  icon: <Map strokeWidth={1.75} />,   href: "/" },
  { id: "favorites", label: "Favoris",   icon: <Heart strokeWidth={1.75} />, href: "/favorites" },
  { id: "profile",   label: "Profil",    icon: <User strokeWidth={1.75} />,  href: "/profile" },
]

const NAV_ITEMS_PROFESSIONAL: NavItem[] = [
  { id: "dashboard", label: "Dashboard",  icon: <LayoutDashboard strokeWidth={1.75} />, href: "/professional/dashboard" },
  ...NAV_ITEMS_USER,
]

const NAV_ITEMS_ADMIN: NavItem[] = [
  { id: "dashboard", label: "Dashboard",  icon: <LayoutDashboard strokeWidth={1.75} />, href: "/admin/dashboard" },
  { id: "lists", label: "Listes", icon: <List strokeWidth={1.75} />, href: "/admin/lists" },
  { id: "requests", label: "Demandes", icon: <MessageSquareMore strokeWidth={1.75} />, href: "/admin/requests" },
  { id: "profile",   label: "Profil",    icon: <User strokeWidth={1.75} />,  href: "/profile" },
]

const NAV_ITEMS_GUEST: NavItem[] = [
  { id: "explore", label: "Explorer",  icon: <Map strokeWidth={1.75} />,   href: "/" },
  { id: "login",   label: "Connexion", icon: <LogIn strokeWidth={1.75} />, href: "/login" },
]

function resolveNavItems(): NavItem[] {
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
  const navItems = items ?? resolveNavItems()

  return (
    <nav
      aria-label="Navigation principale"
      className={cn(
        "flex items-center justify-around border-t border-border bg-background px-2 py-3",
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
              "flex flex-1 flex-col items-center gap-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary rounded cursor-pointer",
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
