import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

export interface PreferenceRowProps {
  /** Icône à gauche */
  icon: React.ReactNode
  /** Couleur de fond de l'icône (classe Tailwind bg-*) */
  iconBg?: string
  /** Couleur du texte de l'icône (classe Tailwind text-*) */
  iconColor?: string
  /** Label de la préférence */
  label: string
  /** Valeur courante affichée à droite */
  value?: string
  /** Si true, remplace la valeur+chevron par le slot `action` */
  children?: React.ReactNode
  onClick?: () => void
  className?: string
}

export function PreferenceRow({
  icon,
  iconBg = "bg-muted",
  iconColor = "text-muted-foreground",
  label,
  value,
  children,
  onClick,
  className,
}: PreferenceRowProps) {
  const Tag = onClick ? "button" : "div"

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors outline-none",
        onClick && "hover:bg-muted/50 cursor-pointer",
        className
      )}
    >
      {/* Icône */}
      <span
        className={cn(
          "shrink-0 flex h-9 w-9 items-center justify-center rounded-xl",
          iconBg,
          iconColor
        )}
        aria-hidden
      >
        {icon}
      </span>

      {/* Label */}
      <span className="flex-1 text-sm font-medium text-foreground">{label}</span>

      {/* Valeur ou slot action */}
      {children ? (
        <div className="shrink-0">{children}</div>
      ) : (
        value && (
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-sm text-muted-foreground">{value}</span>
            {onClick && <ChevronRight className="size-4 text-muted-foreground/60" />}
          </div>
        )
      )}
    </Tag>
  )
}
