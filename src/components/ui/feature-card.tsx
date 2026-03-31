import * as React from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

type FeatureCardProps = {
  icon: React.ReactNode;
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
};

function FeatureCard({
  icon,
  label,
  checked,
  defaultChecked,
  onCheckedChange,
  className,
}: FeatureCardProps) {
  const id = React.useId();

  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-[12px] border border-input bg-background px-4 py-3 transition-colors hover:bg-muted/50",
        className,
      )}
    >
      <span
        className="flex shrink-0 items-center justify-center"
        style={{ color: "var(--primary)" }}
        aria-hidden
      >
        {icon}
      </span>
      <span className="flex-1 text-sm font-medium text-foreground">
        {label}
      </span>
      <Checkbox
        id={id}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
      />
    </label>
  );
}

export { FeatureCard };
