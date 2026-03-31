import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonLogoutProps {
  onClick?: () => void;
  label?: string;
  className?: string;
}

export function ButtonLogout({
  onClick,
  label = "Se déconnecter",
  className,
}: ButtonLogoutProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-primary bg-card px-4 text-sm font-medium text-primary shadow-sm transition-colors hover:bg-primary/10",
        className,
      )}
    >
      <LogOut className="size-4 shrink-0" aria-hidden />
      {label}
    </button>
  );
}
