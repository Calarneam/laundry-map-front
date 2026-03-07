import * as React from "react"

import { cn } from "@/lib/utils"
import { Search } from "lucide-react"

type SearchInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: React.ReactNode
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, icon, placeholder = "Ville ou Code Postal", ...props }, ref) => {
    return (
      <div className={cn("relative w-full", className)}>
        <div
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
          style={{ color: "var(--primary)" }}
        >
          {icon ?? <Search className="h-5 w-5" />}
        </div>
        <input
          ref={ref}
          type="search"
          placeholder={placeholder}
          className={cn(
            "h-10 w-full rounded-[12px] border border-input bg-background px-4 pl-10 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
            "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50"
          )}
          {...props}
        />
      </div>
    )
  }
)

SearchInput.displayName = "SearchInput"

export { SearchInput }
