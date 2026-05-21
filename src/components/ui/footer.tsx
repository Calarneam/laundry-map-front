import { useLocation, useNavigate } from "react-router-dom"
import { BottomNavBar } from "./bottom-nav-bar"
import { cn } from "@/lib/utils"

function resolveActiveTab(pathname: string): string | undefined {
  if (pathname === "/") return "explore"
  if (pathname.startsWith("/favorites")) return "favorites"
  if (pathname.startsWith("/profile")) return "profile"
  if (pathname.startsWith("/login")) return "login"
  if (pathname.startsWith("/professional/dashboard")) return "dashboard"
  if (pathname.startsWith("/admin/dashboard")) return "dashboard"
  if (pathname.startsWith("/admin/lists")) return "lists"
  if (pathname.startsWith("/admin/requests")) return "requests"
  return undefined
}

export function Footer({ className }: { className?: string }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const activeTab = resolveActiveTab(pathname)

  return (
    <footer
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 bg-background pb-[env(safe-area-inset-bottom,0px)]",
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
