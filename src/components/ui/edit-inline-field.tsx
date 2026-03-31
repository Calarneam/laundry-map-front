import { useState, useRef } from "react";
import { Pencil, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EditInlineFieldProps {
  /** Label au-dessus du champ */
  label: string;
  value: string;
  /** Appelé avec la nouvelle valeur validée */
  onSave?: (value: string) => void;
  type?: "text" | "email" | "tel";
  placeholder?: string;
  className?: string;
}

export function EditInlineField({
  label,
  value,
  onSave,
  type = "text",
  placeholder,
  className,
}: EditInlineFieldProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleEdit = () => {
    setDraft(value);
    setEditing(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSave = () => {
    setEditing(false);
    onSave?.(draft);
  };

  const handleCancel = () => {
    setDraft(value);
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") handleCancel();
  };

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label className="text-xs font-medium text-muted-foreground">
        {label}
      </label>

      <div className="flex items-center gap-2">
        {editing ? (
          <>
            <input
              ref={inputRef}
              type={type}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="flex-1 rounded-xl border border-ring bg-background px-3 py-2 text-sm text-foreground transition outline-none focus:ring-2 focus:ring-ring/50"
            />
            <button
              type="button"
              aria-label="Valider"
              onClick={handleSave}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition hover:bg-primary/80"
            >
              <Check className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Annuler"
              onClick={handleCancel}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground transition hover:bg-muted/80"
            >
              <X className="size-4" />
            </button>
          </>
        ) : (
          <>
            <span className="flex-1 text-sm font-medium text-foreground">
              {value}
            </span>
            <button
              type="button"
              aria-label={`Modifier ${label}`}
              onClick={handleEdit}
              className="shrink-0 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Pencil className="size-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
