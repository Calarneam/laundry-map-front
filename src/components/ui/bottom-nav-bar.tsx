import * as React from "react";
import { useTranslation } from "react-i18next";
import {
  Map,
  Heart,
  User,
  List,
  MessageSquareMore,
  LayoutDashboard,
  LogIn,
} from "lucide-react";
import { cn, getUserRolesFromCookie } from "@/lib/utils";
import { ROUTES } from "@/routes";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type NavTab =
  | "explore"
  | "favorites"
  | "profile"
  | "dashboard"
  | "login"
  | "lists"
  | "requests"
  | (string & {});

export interface NavItem {
  id: NavTab;
  labelKey: string;
  icon: React.ReactNode;
  href: string;
}

/* ------------------------------------------------------------------ */
/* Navigation items per role                                           */
/* ------------------------------------------------------------------ */

const NAV_ITEMS_USER: NavItem[] = [
  {
    id: "explore",
    labelKey: "nav.explore",
    icon: <Map strokeWidth={1.75} />,
    href: ROUTES.HOME,
  },
  {
    id: "favorites",
    labelKey: "nav.favorites",
    icon: <Heart strokeWidth={1.75} />,
    href: ROUTES.FAVORITES,
  },
  {
    id: "profile",
    labelKey: "nav.profile",
    icon: <User strokeWidth={1.75} />,
    href: ROUTES.PROFILE,
  },
];

const NAV_ITEMS_PROFESSIONAL: NavItem[] = [
  {
    id: "dashboard",
    labelKey: "nav.dashboard",
    icon: <LayoutDashboard strokeWidth={1.75} />,
    href: ROUTES.PROFESSIONAL.DASHBOARD,
  },
  ...NAV_ITEMS_USER,
];

const NAV_ITEMS_ADMIN: NavItem[] = [
  {
    id: "dashboard",
    labelKey: "nav.dashboard",
    icon: <LayoutDashboard strokeWidth={1.75} />,
    href: ROUTES.ADMIN.DASHBOARD,
  },
  {
    id: "lists",
    labelKey: "nav.lists",
    icon: <List strokeWidth={1.75} />,
    href: ROUTES.ADMIN.LISTS,
  },
  {
    id: "requests",
    labelKey: "nav.requests",
    icon: <MessageSquareMore strokeWidth={1.75} />,
    href: ROUTES.ADMIN.REQUESTS,
  },
  {
    id: "profile",
    labelKey: "nav.profile",
    icon: <User strokeWidth={1.75} />,
    href: ROUTES.PROFILE,
  },
];
const NAV_ITEMS_GUEST: NavItem[] = [
  {
    id: "explore",
    labelKey: "nav.explore",
    icon: <Map strokeWidth={1.75} />,
    href: ROUTES.HOME,
  },
  {
    id: "login",
    labelKey: "nav.login",
    icon: <LogIn strokeWidth={1.75} />,
    href: ROUTES.LOGIN,
  },
];

function resolveNavItems(): NavItem[] {
  const roles = getUserRolesFromCookie();
  if (roles.includes("ROLE_ADMIN")) return NAV_ITEMS_ADMIN;
  if (roles.includes("ROLE_PROFESSIONAL")) return NAV_ITEMS_PROFESSIONAL;
  if (roles.includes("ROLE_USER")) return NAV_ITEMS_USER;
  return NAV_ITEMS_GUEST;
}

/* ------------------------------------------------------------------ */
/* Props                                                               */
/* ------------------------------------------------------------------ */

export interface BottomNavBarProps {
  active?: NavTab;
  onTabChange?: (tab: NavTab, href: string) => void;
  /** Override resolved items */
  items?: NavItem[];
  className?: string;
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
  const { t } = useTranslation();
  const navItems = items ?? resolveNavItems();

  return (
    <nav
      aria-label={t("nav.mainAriaLabel")}
      className={cn(
        "flex items-center justify-around border-t border-border bg-background px-2 py-3",
        className,
      )}
    >
      {navItems.map((item) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onTabChange?.(item.id, item.href)}
            className={cn(
              "flex flex-1 cursor-pointer flex-col items-center gap-1 rounded text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary",
              isActive
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "[&>svg]:size-6",
                isActive ? "text-primary" : "text-muted-foreground",
              )}
            >
              {item.icon}
            </span>
            <span>{t(item.labelKey)}</span>
          </button>
        );
      })}
    </nav>
  );
}
