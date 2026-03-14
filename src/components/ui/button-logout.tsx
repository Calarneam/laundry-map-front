import { LogOut } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ButtonLogoutProps {
  onClick?: () => void
  label?: string
  className?: string
}

export function ButtonLogout({
  onClick,
  label = "Se déconnecter",
  className,
}: ButtonLogoutProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3.5 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted",
        className
      )}
    >
      <LogOut className="size-4 shrink-0" aria-hidden />
      {label}
    </button>
  )
}
