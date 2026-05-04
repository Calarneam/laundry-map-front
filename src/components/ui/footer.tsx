import { useLocation, useNavigate } from "react-router-dom"
import { BottomNavBar } from "./bottom-nav-bar"
import { cn } from "@/lib/utils"

const HREF_TO_TAB: Record<string, string> = {
  "/":                       "explore",
  "/favorites":              "favorites",
  "/profile":                "profile",
  "/login":                  "login",
  "/professional/dashboard": "dashboard",
  "/admin/dashboard":        "dashboard",
  "/admin/lists":            "lists",
  "/admin/requests":         "requests",
}

export function Footer({ className }: { className?: string }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const activeTab = HREF_TO_TAB[pathname]

  return (
    <footer
      className={cn(
        "fixed inset-x-0 bottom-0 z-[60] bg-background pb-[env(safe-area-inset-bottom,0px)]",
        className
      )}
      role="contentinfo"
    >
      <BottomNavBar
        active={activeTab}
        onTabChange={(_tab, href) => navigate(href)}
      />
    </footer>
  )
}
