import { Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

export type AppearanceMode = "light" | "dark" | "auto";

export interface AppearanceToggleProps {
  value?: AppearanceMode;
  onChange?: (mode: AppearanceMode) => void;
  className?: string;
}

const options: {
  value: AppearanceMode;
  icon?: React.ReactNode;
  label: string;
}[] = [
  { value: "light", icon: <Sun className="size-4" />, label: "Clair" },
  { value: "dark", icon: <Moon className="size-4" />, label: "Sombre" },
  { value: "auto", label: "Auto" },
];

export function AppearanceToggle({
  value = "auto",
  onChange,
  className,
}: AppearanceToggleProps) {
  return (
    <div
      role="group"
      aria-label="Apparence"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-xl bg-muted p-1",
        className,
      )}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            aria-label={opt.label}
            onClick={() => onChange?.(opt.value)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-medium transition-colors",
              active
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.icon && <span aria-hidden>{opt.icon}</span>}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
