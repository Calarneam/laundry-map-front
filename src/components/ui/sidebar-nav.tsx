import { useTranslation } from "react-i18next"
import { WashingMachine } from "lucide-react"
import { useLocation, useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"
import { resolveNavItems } from "@/components/ui/bottom-nav-bar"

export function SidebarNav() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const navItems = resolveNavItems()

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-border shrink-0">
        <div className="flex items-center justify-center size-8 rounded-lg bg-primary shrink-0">
          <WashingMachine className="size-4 text-primary-foreground" strokeWidth={1.75} />
        </div>
        <span className="text-[15px] font-bold tracking-tight text-foreground">LaundryMap</span>
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-0.5 p-3 flex-1 overflow-y-auto" aria-label={t("nav.mainAriaLabel")}>
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.href)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full text-left cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary",
                isActive
                  ? "bg-secondary text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <span className={cn("[&>svg]:size-[18px] shrink-0", isActive ? "text-primary" : "")}>
                {item.icon}
              </span>
              {t(item.labelKey)}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
