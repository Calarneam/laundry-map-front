import { cn } from "@/lib/utils"

/**
 * Skeleton placeholder.
 * The shimmer animation is provided globally via [data-slot="skeleton"] in index.css,
 * which automatically respects prefers-reduced-motion.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      role="status"
      aria-label="Chargement"
      aria-busy="true"
      className={cn("rounded-md bg-muted/40", className)}
      {...props}
    />
  )
}

export { Skeleton }
