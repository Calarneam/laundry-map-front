import * as React from "react";
import { cn } from "@/lib/utils";
import { BackButton } from "@/components/ui/back-button";

export interface TopAppBarProps {
  title: string;
  /** Show back arrow on the left */
  showBack?: boolean;
  onBack?: () => void;
  /** Optional slot on the right (e.g. action button) */
  trailing?: React.ReactNode;
  className?: string;
}

export function TopAppBar({
  title,
  showBack = false,
  onBack,
  trailing,
  className,
}: TopAppBarProps) {
  return (
    <header
      className={cn(
        "mb-6 flex min-h-14 items-center gap-2 border-b border-border bg-background px-2",
        className,
      )}
      role="banner"
    >
      {/* Left slot — back button or spacer */}
      <div className="w-9 shrink-0">
        {showBack && <BackButton onClick={onBack} />}
      </div>

      {/* Title — absolutely centered */}
      <h1 className="flex-1 truncate text-center text-base font-bold text-foreground">
        {title}
      </h1>

      {/* Right slot — optional action or spacer */}
      <div className="flex w-9 shrink-0 justify-end">{trailing ?? null}</div>
    </header>
  );
}
