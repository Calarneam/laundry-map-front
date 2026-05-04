import * as React from "react";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

export interface SearchSuggestion {
  id: string;
  label: string;
  sublabel?: string;
}

type SearchInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: React.ReactNode;
  ref?: React.Ref<HTMLInputElement>;
  suggestions?: SearchSuggestion[];
  onSuggestionSelect?: (suggestion: SearchSuggestion) => void;
};

function SearchInput({
  className,
  icon,
  placeholder = "Ville ou Code Postal",
  ref,
  suggestions,
  onSuggestionSelect,
  onFocus,
  onInput,
  ...props
}: SearchInputProps) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const hasSuggestions = suggestions && suggestions.length > 0;

  return (
    <div ref={containerRef} className={cn("group relative w-full", className)}>
      <div
        className="pointer-events-none absolute top-1/2 left-4 z-10 -translate-y-1/2 text-muted-foreground/80 transition-all duration-200 group-focus-within:text-primary"
        aria-hidden
      >
        {icon ?? <Search className="h-5 w-5" />}
      </div>
      <input
        ref={ref}
        type="search"
        placeholder={placeholder}
        className={cn(
          "h-11 w-full rounded-lg border border-border/80 bg-background/60 px-4 pl-11 text-sm font-medium backdrop-blur-sm transition-all duration-200 outline-none placeholder:text-muted-foreground/50",
          "focus:border-primary focus:bg-background focus:shadow-lg focus:ring-2 focus:ring-primary/40",
          "hover:border-border hover:bg-background/80 hover:shadow-md active:shadow-lg",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50",
          "[&::-webkit-search-cancel-button]:hidden",
        )}
        onFocus={(e) => {
          if (hasSuggestions) setOpen(true);
          onFocus?.(e);
        }}
        onInput={(e) => {
          if (hasSuggestions) setOpen(true);
          onInput?.(e);
        }}
        {...props}
      />
      {open && hasSuggestions && (
        <ul
          role="listbox"
          className="absolute top-full left-0 right-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-border/80 bg-background/95 py-1 shadow-lg backdrop-blur-sm"
        >
          {suggestions!.map((s) => (
            <li key={s.id} role="option">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSuggestionSelect?.(s);
                  setOpen(false);
                }}
                className="flex w-full flex-col gap-0.5 px-4 py-2.5 text-left transition-colors hover:bg-muted"
              >
                <span className="text-sm font-medium">{s.label}</span>
                {s.sublabel && (
                  <span className="truncate text-xs text-muted-foreground">
                    {s.sublabel}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export { SearchInput };
