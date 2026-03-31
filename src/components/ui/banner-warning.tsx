import { TriangleAlert, X, Info, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type BannerVariant = "warning" | "error" | "success" | "info";

export interface BannerWarningProps {
  variant?: BannerVariant;
  title: string;
  description?: string;
  onClose?: () => void;
  className?: string;
}

const variantStyles: Record<
  BannerVariant,
  { wrapper: string; icon: string; title: string; Icon: React.ElementType }
> = {
  warning: {
    wrapper: "bg-destructive/10 border-destructive/20",
    icon: "text-destructive",
    title: "text-destructive",
    Icon: TriangleAlert,
  },
  error: {
    wrapper: "bg-destructive/10 border-destructive/20",
    icon: "text-destructive",
    title: "text-destructive-title",
    Icon: TriangleAlert,
  },
  success: {
    wrapper: "bg-emerald-50 border-emerald-200",
    icon: "text-emerald-600",
    title: "text-emerald-700",
    Icon: CheckCircle2,
  },
  info: {
    wrapper: "bg-primary/10 border-primary/20",
    icon: "text-primary",
    title: "text-primary",
    Icon: Info,
  },
};

export function BannerWarning({
  variant = "warning",
  title,
  description,
  onClose,
  className,
}: BannerWarningProps) {
  const s = variantStyles[variant];
  const { Icon } = s;

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-2xl border p-4",
        s.wrapper,
        className,
      )}
    >
      <Icon className={cn("mt-0.5 size-5 shrink-0", s.icon)} aria-hidden />

      <div className="min-w-0 flex-1">
        <p className={cn("text-sm leading-snug font-semibold", s.title)}>
          {title}
        </p>
        {description && (
          <p className="mt-0.5 text-sm leading-snug text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      {onClose && (
        <button
          type="button"
          aria-label="Fermer"
          onClick={onClose}
          className={cn(
            "shrink-0 cursor-pointer rounded-md p-0.5 transition-opacity outline-none hover:opacity-70",
            s.icon,
          )}
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
