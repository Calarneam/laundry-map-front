import { Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProfileInfoItem {
  /** Icône à gauche */
  icon: React.ReactNode;
  /** Label (ex: "Nom et Prénom") */
  label: string;
  /** Valeur affichée (ex: "Alex Johnson") */
  value: string;
  /** Rend la valeur masquée (mot de passe) */
  secret?: boolean;
  /** Si true, affiche le bouton crayon */
  editable?: boolean;
  onEdit?: () => void;
}

export interface ProfileInfoBlockProps {
  /** Titre de la section (ex: "Infos Personnelles") */
  title?: string;
  items: ProfileInfoItem[];
  className?: string;
}

export function ProfileInfoBlock({
  title,
  items,
  className,
}: ProfileInfoBlockProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {title && (
        <h2 className="mb-2 text-sm font-semibold text-foreground">{title}</h2>
      )}
      <div className="divide-y divide-gray-200 rounded-2xl bg-card shadow-sm">
        {items.map((item) => (
          <div
            key={`${item.label}-${item.value}`}
            className="flex items-center gap-3 px-4 py-3.5"
          >
            {/* Icône */}
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"
              aria-hidden
            >
              {item.icon}
            </span>

            {/* Texte */}
            <div className="min-w-0 flex-1">
              <div className="mb-0.5 text-xs leading-none text-muted-foreground">
                {item.label}
              </div>
              <div className="truncate text-sm font-medium text-foreground">
                {item.secret ? "•••••••••••••" : item.value}
              </div>
            </div>

            {/* Bouton edit */}
            {item.editable && (
              <button
                type="button"
                aria-label={`Modifier ${item.label}`}
                onClick={item.onEdit}
                className="shrink-0 cursor-pointer rounded-lg p-1.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <Pencil className="size-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
