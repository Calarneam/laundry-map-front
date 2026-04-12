import * as React from "react"
import { cn } from "@/lib/utils"
import { BackButton } from "@/components/ui/back-button"
import { Breadcrumb, type BreadcrumbItemDef } from "@/components/ui/breadcrumb"

export interface TopAppBarProps {
  title: string
  /** Show back arrow on the left */
  showBack?: boolean
  onBack?: () => void
  /** Optional slot on the right (e.g. action button) */
  trailing?: React.ReactNode
  /** Optional breadcrumb items rendered under the title (desktop only) */
  breadcrumb?: BreadcrumbItemDef[]
  className?: string
}

export function TopAppBar({
  title,
  showBack = false,
  onBack,
  trailing,
  breadcrumb,
  className,
}: TopAppBarProps) {
  const hasCrumb = breadcrumb && breadcrumb.length > 0

  return (
    <header
      className={cn(
        "mb-6 flex flex-col gap-1 border-b border-border bg-background lg:mb-8 lg:border-0 lg:bg-transparent",
        className
      )}
      role="banner"
    >
      <div className="flex items-center gap-2 px-2 min-h-14 lg:px-0 lg:min-h-fit lg:pb-0">
        {/* Left slot — back button or spacer */}
        <div className="w-9 shrink-0 lg:w-auto">
          {showBack && <BackButton onClick={onBack} />}
        </div>

        {/* Title */}
        <h1 className="flex-1 text-center text-base font-bold text-foreground truncate lg:text-left lg:text-2xl">
          {title}
        </h1>

        {/* Right slot */}
        <div className="w-9 shrink-0 flex justify-end lg:w-auto">
          {trailing ?? null}
        </div>
      </div>

      {hasCrumb && (
        <Breadcrumb items={breadcrumb} className="hidden lg:block lg:pb-1" />
      )}
    </header>
  )
}
