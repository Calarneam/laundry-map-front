import * as React from "react";
import { cn } from "@/lib/utils";

type IconButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: React.ReactNode;
  size?: "sm" | "md" | "lg";
  rotate?: number; // degrees
};

function IconButton({
  icon,
  className,
  size = "md",
  rotate = 0,
  ...props
}: IconButtonProps) {
  const sizeClass =
    size === "sm" ? "h-8 w-8" : size === "lg" ? "h-12 w-12" : "h-10 w-10";

  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center rounded-[var(--radius)] border border-transparent shadow-sm",
        "transition-colors outline-none focus-visible:ring-3 focus-visible:ring-[var(--color-ring)]/50",
        sizeClass,
        className,
      )}
      style={{
        background: "var(--primary)",
        color: "var(--primary-foreground)",
      }}
    >
      <span
        style={{ display: "inline-flex", transform: `rotate(${rotate}deg)` }}
      >
        {icon}
      </span>
    </button>
  );
}

export { IconButton };
