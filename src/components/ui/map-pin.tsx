import * as React from "react";
import { MapPin as LucideMapPin } from "lucide-react";
import { cn } from "@/lib/utils";

type MapPinProps = React.HTMLAttributes<HTMLDivElement> & {
  size?: "sm" | "md" | "lg";
  color?: string; // accepts CSS color or CSS var, defaults to var(--primary)
  iconColor?: string; // color for the icon, defaults to var(--primary-foreground)
  label?: string;
  borderColor?: string; // optional border color for the pin
  backgroundColor?: string; // optional background color for the pin
};

function MapPin({
  size = "md",
  color = "var(--primary)",
  iconColor = "var(--primary)",
  borderColor = "var(--primary)",
  backgroundColor = "var(--background)",
  label,
  className,
  ...props
}: MapPinProps) {
  const sizeClass =
    size === "sm" ? "h-8 w-8" : size === "lg" ? "h-12 w-12" : "h-10 w-10";

  return (
    <div
      {...props}
      className={cn("inline-flex flex-col items-center", className)}
    >
      <div
        className={cn(
          "inline-flex items-center justify-center rounded-full shadow-md",
          sizeClass,
        )}
        style={{
          background: color,
          color: iconColor,
          border: borderColor ? `2px solid ${borderColor}` : undefined,
          backgroundColor: backgroundColor || color,
        }}
        aria-hidden
      >
        <LucideMapPin className="h-5 w-5" />
      </div>
      {label ? (
        <span className="mt-1 text-xs text-foreground">{label}</span>
      ) : null}
    </div>
  );
}

export { MapPin };
