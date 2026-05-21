import * as React from "react"

import { cn } from "@/lib/utils"
import { Search } from "lucide-react"

export interface SearchSuggestion {
  id: string
  label: string
  sublabel?: string
}

type SearchInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: React.ReactNode
  ref?: React.Ref<HTMLInputElement>
  suggestions?: SearchSuggestion[]
  onSuggestionSelect?: (s: SearchSuggestion) => void
}

function SearchInput({ className, icon, placeholder = "Ville ou Code Postal", ref, suggestions, onSuggestionSelect, ...props }: SearchInputProps) {
  return (
    <div className={cn("relative w-full", className)} style={{ touchAction: "manipulation", pointerEvents: "auto" }}>
      <div
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
        style={{ color: "var(--primary)" }}
      >
        {icon ?? <Search className="h-5 w-5" />}
      </div>
      <input
        ref={ref}
        type="text"
        placeholder={placeholder}
        className={cn(
          "h-10 w-full rounded-xl border border-input bg-accent px-4 pl-10 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50"
        )}
        style={{ touchAction: "manipulation", pointerEvents: "auto" }}
        {...props}
      />
      {suggestions && suggestions.length > 0 && onSuggestionSelect && (
        <ul className="absolute top-full z-50 mt-1 w-full overflow-hidden rounded-xl border border-border bg-background shadow-md">
          {suggestions.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="flex w-full flex-col px-4 py-2 text-left text-sm hover:bg-accent"
                onMouseDown={(e) => { e.preventDefault(); onSuggestionSelect(s); }}
              >
                <span className="font-medium">{s.label}</span>
                {s.sublabel && <span className="text-xs text-muted-foreground">{s.sublabel}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export { SearchInput }
