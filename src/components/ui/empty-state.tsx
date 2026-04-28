import * as React from "react"
import { cn } from "@/lib/utils"

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional icon (lucide-react node) shown above the title */
  icon?: React.ReactNode
  title: string
  description?: string
  /** Optional CTA button(s) */
  action?: React.ReactNode
  /** Visual density */
  size?: "sm" | "md" | "lg"
}

/**
 * Empty state placeholder for lists / panels with no data.
 *
 * Usage:
 * ```tsx
 * <EmptyState
 *   icon={<Heart className="size-6" />}
 *   title="Aucun favori"
 *   description="Vos laveries préférées apparaîtront ici."
 *   action={<Button>Explorer la carte</Button>}
 * />
 * ```
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  size = "md",
  className,
  ...props
}: EmptyStateProps) {
  const padding = size === "sm" ? "py-8" : size === "lg" ? "py-16" : "py-12"

  return (
    <div
      role="status"
      className={cn(
        "flex w-full flex-col items-center justify-center text-center",
        padding,
        className
      )}
      {...props}
    >
      {icon && (
        <div
          aria-hidden
          className="mb-4 inline-flex size-14 items-center justify-center rounded-full bg-muted-hover text-muted-foreground"
        >
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex items-center gap-2">{action}</div>}
    </div>
  )
}
