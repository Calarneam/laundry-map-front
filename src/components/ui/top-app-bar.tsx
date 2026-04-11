import * as React from "react"
import { cn } from "@/lib/utils"
import { BackButton } from "@/components/ui/back-button"

export interface TopAppBarProps {
  title: string
  /** Show back arrow on the left */
  showBack?: boolean
  onBack?: () => void
  /** Optional slot on the right (e.g. action button) */
  trailing?: React.ReactNode
  className?: string
}

export function TopAppBar({
  title,
  showBack = false,
  onBack,
  trailing,
  className,
}: TopAppBarProps) {
  return (
    <header
      className={cn(
        "flex items-center gap-2 border-b border-border bg-background px-2 min-h-14 mb-6 lg:hidden",
        className
      )}
      role="banner"
    >
      {/* Left slot — back button or spacer */}
      <div className="w-9 shrink-0">
        {showBack && <BackButton onClick={onBack} />}
      </div>

      {/* Title — absolutely centered */}
      <h1 className="flex-1 text-center text-base font-bold text-foreground truncate">
        {title}
      </h1>

      {/* Right slot — optional action or spacer */}
      <div className="w-9 shrink-0 flex justify-end">
        {trailing ?? null}
      </div>
    </header>
  )
}
