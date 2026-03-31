import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonDangerDeleteProps {
  onClick?: () => void;
  label?: string;
  /** Affiche le texte en plus petit au-dessous */
  description?: string;
  className?: string;
}

export function ButtonDangerDelete({
  onClick,
  label = "Supprimer le compte",
  description,
  className,
}: ButtonDangerDeleteProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full cursor-pointer flex-col items-center justify-center gap-0.5 px-4 py-1 text-sm font-medium text-destructive underline underline-offset-4 transition-opacity hover:opacity-70",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5">
        <Trash2 className="size-4 shrink-0" aria-hidden />
        {label}
      </span>
      {description && (
        <span className="text-xs font-normal text-muted-foreground no-underline">
          {description}
        </span>
      )}
    </button>
  );
}
