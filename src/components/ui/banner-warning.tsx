import { TriangleAlert, X, Info, CheckCircle2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

export type BannerVariant = "warning" | "error" | "success" | "info"

export interface BannerWarningProps {
  variant?: BannerVariant
  title: string
  description?: string
  onClose?: () => void
  className?: string
}

const variantStyles: Record<
  BannerVariant,
  { wrapper: string; icon: string; title: string; Icon: React.ElementType }
> = {
  warning: {
    wrapper: "bg-destructive/10 border-destructive/20",
    icon:    "text-destructive",
    title:   "text-destructive",
    Icon:    TriangleAlert,
  },
  error: {
    wrapper: "bg-destructive/10 border-destructive/20",
    icon:    "text-destructive",
    title:   "text-destructive-title",
    Icon:    TriangleAlert,
  },
  success: {
    wrapper: "bg-emerald-50 border-emerald-200",
    icon:    "text-emerald-600",
    title:   "text-emerald-700",
    Icon:    CheckCircle2,
  },
  info: {
    wrapper: "bg-primary/10 border-primary/20",
    icon:    "text-primary",
    title:   "text-primary",
    Icon:    Info,
  },
}

export function BannerWarning({
  variant = "warning",
  title,
  description,
  onClose,
  className,
}: BannerWarningProps) {
  const { t } = useTranslation()
  const s = variantStyles[variant]
  const { Icon } = s

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-2xl border p-4",
        s.wrapper,
        className
      )}
    >
      <Icon className={cn("size-5 mt-0.5 shrink-0", s.icon)} aria-hidden />

      <div className="flex-1 min-w-0">
        <p className={cn("text-sm font-semibold leading-snug", s.title)}>{title}</p>
        {description && (
          <p className="mt-0.5 text-sm text-muted-foreground leading-snug">{description}</p>
        )}
      </div>

      {onClose && (
        <button
          type="button"
          aria-label={t("bannerWarning.closeAriaLabel")}
          onClick={onClose}
          className={cn(
            "shrink-0 p-0.5 rounded-md transition-opacity hover:opacity-70 outline-none cursor-pointer",
            s.icon
          )}
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
