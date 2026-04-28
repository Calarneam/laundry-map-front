import { Sun, Moon, Monitor } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

export type AppearanceMode = "light" | "dark" | "system"

export interface AppearanceToggleProps {
  value?: AppearanceMode
  onChange?: (mode: AppearanceMode) => void
  /** "auto" follows theme tokens, "dark" is for dark surfaces (sidebar) */
  tone?: "auto" | "dark"
  className?: string
}

export function AppearanceToggle({
  value = "system",
  onChange,
  tone = "auto",
  className,
}: AppearanceToggleProps) {
  const { t } = useTranslation()

  const options: {
    value: AppearanceMode
    icon: React.ReactNode
    labelKey: string
  }[] = [
    { value: "light", icon: <Sun className="size-4" />,    labelKey: "appearance.light" },
    { value: "dark",  icon: <Moon className="size-4" />,   labelKey: "appearance.dark" },
    { value: "system",icon: <Monitor className="size-4" />,labelKey: "appearance.system" },
  ]

  const wrapperTone =
    tone === "dark"
      ? "border-white/10 bg-white/[0.04]"
      : "border-border bg-card"
  const inactiveTone =
    tone === "dark"
      ? "text-slate-400 hover:text-white"
      : "text-muted-foreground hover:text-foreground"
  const activeTone =
    tone === "dark"
      ? "bg-white/10 text-white"
      : "bg-background text-foreground shadow-sm"

  return (
    <div
      role="group"
      aria-label={t("appearance.label", { defaultValue: "Appearance" })}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-xl border p-1",
        wrapperTone,
        className
      )}
    >
      {options.map((opt) => {
        const active = value === opt.value
        const label = t(opt.labelKey, {
          defaultValue:
            opt.value === "light" ? "Light" : opt.value === "dark" ? "Dark" : "Auto",
        })
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            aria-label={label}
            title={label}
            onClick={() => onChange?.(opt.value)}
            className={cn(
              "inline-flex items-center justify-center rounded-lg p-1.5 transition-colors cursor-pointer outline-none",
              "focus-visible:ring-2 focus-visible:ring-ring/50",
              active ? activeTone : inactiveTone
            )}
          >
            {opt.icon}
          </button>
        )
      })}
    </div>
  )
}
