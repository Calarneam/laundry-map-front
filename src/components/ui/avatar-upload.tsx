import { useRef } from "react";
import { Camera } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AvatarUploadProps {
  /** URL de la photo actuelle */
  src?: string;
  /** Nom affiché sous la photo */
  name?: string;
  /** Initiales de secours si pas de photo */
  initials?: string;
  /** Callback appelé avec le File sélectionné */
  onFileChange?: (file: File) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: {
    avatar: "h-16 w-16",
    icon: "size-3.5",
    badge: "h-6 w-6 -bottom-0.5 -right-0.5",
  },
  md: {
    avatar: "h-24 w-24",
    icon: "size-4",
    badge: "h-8 w-8 -bottom-1 -right-1",
  },
  lg: {
    avatar: "h-32 w-32",
    icon: "size-5",
    badge: "h-10 w-10 -bottom-1 -right-1",
  },
};

export function AvatarUpload({
  src,
  name,
  initials,
  onFileChange,
  size = "md",
  className,
}: AvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const s = sizeMap[size];

  const derivedInitials =
    initials ??
    (name
      ? name
          .split(" ")
          .map((w) => w[0])
          .slice(0, 2)
          .join("")
          .toUpperCase()
      : "?");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileChange?.(file);
  };

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <button
        type="button"
        aria-label="Modifier la photo de profil"
        onClick={() => inputRef.current?.click()}
        className="relative rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {/* Avatar */}
        <div
          className={cn(
            "flex items-center justify-center overflow-hidden rounded-full border-2 border-white bg-muted",
            s.avatar,
          )}
        >
          {src ? (
            <img
              src={src}
              alt={name ?? "Avatar"}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-xl font-semibold text-muted-foreground select-none">
              {derivedInitials}
            </span>
          )}
        </div>

        {/* Badge caméra */}
        <span
          className={cn(
            "absolute flex cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow",
            s.badge,
          )}
          aria-hidden
        >
          <Camera className={s.icon} />
        </span>
      </button>

      {name && (
        <span className="text-lg font-bold text-foreground">{name}</span>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleChange}
        tabIndex={-1}
      />
    </div>
  );
}
