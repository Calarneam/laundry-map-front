import { useTranslation } from "react-i18next"
import { WashingMachine } from "lucide-react"
import { useLocation, useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"
import { resolveNavItems } from "@/components/ui/bottom-nav-bar"
import LanguageSwitcher from "@/components/LanguageSwitcher"
import { AppearanceToggle, type AppearanceMode } from "@/components/ui/appearance-toggle"
import { useTheme } from "next-themes"

export function SidebarNav() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const navItems = resolveNavItems()
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex flex-col h-full bg-[#0D1117] border-r border-white/[0.06]">

      {/* Brand */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-white/[0.06] shrink-0">
        <div className="flex items-center justify-center size-8 rounded-lg bg-primary/20 shrink-0">
          <WashingMachine className="size-4 text-primary" strokeWidth={1.75} />
        </div>
        <span className="font-display text-[15px] font-bold tracking-tight text-white">
          LaundryMap
        </span>
      </div>

      {/* Nav */}
      <nav
        className="flex flex-col gap-0.5 p-3 flex-1 overflow-y-auto"
        aria-label={t("nav.mainAriaLabel")}
      >
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.href)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 w-full text-left cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-primary/50 select-none",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
              )}
            >
              {/* Left accent bar on active */}
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-r-full bg-primary" />
              )}
              <span className="[&>svg]:size-[18px] shrink-0">
                {item.icon}
              </span>
              {t(item.labelKey)}
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="flex flex-col gap-3 px-5 py-4 border-t border-white/[0.06]">
        <div className="flex items-center justify-between gap-2">
          <LanguageSwitcher tone="dark" />
          <AppearanceToggle
            tone="dark"
            value={(theme as AppearanceMode | undefined) ?? "system"}
            onChange={setTheme}
          />
        </div>
        <p className="text-[11px] text-slate-600 tracking-wide uppercase font-medium">
          v1.0.0
        </p>
      </div>
    </div>
  )
}
