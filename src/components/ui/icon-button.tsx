import * as React from "react"
import { cn } from "@/lib/utils"

type IconButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: React.ReactNode
  size?: "sm" | "md" | "lg"
  variant?: "primary" | "outline" | "ghost"
  rotate?: number // degrees
}

function IconButton({
  icon,
  className,
  size = "md",
  variant = "primary",
  rotate = 0,
  ...props
}: IconButtonProps) {
  // sm = 36px, md = 44px (touch target), lg = 48px
  const sizeClass =
    size === "sm" ? "h-9 w-9" : size === "lg" ? "h-12 w-12" : "h-11 w-11"

  const variantClass = {
    primary:
      "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover/90 shadow-sm",
    outline:
      "border border-border bg-background text-foreground hover:bg-muted-hover",
    ghost:
      "bg-transparent text-foreground hover:bg-muted-hover",
  }[variant]

  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex items-center justify-center rounded-[var(--radius)] cursor-pointer",
        "transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        "disabled:pointer-events-none disabled:opacity-50",
        sizeClass,
        variantClass,
        className
      )}
    >
      <span
        aria-hidden
        className="inline-flex"
        style={{ transform: `rotate(${rotate}deg)` }}
      >
        {icon}
      </span>
    </button>
  )
}

export { IconButton }
