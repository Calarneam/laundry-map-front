import * as React from "react";

export interface SeparatorWithTextProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
}

export function SeparatorWithText({
  label,
  className = "",
  ...props
}: SeparatorWithTextProps) {
  return (
    <div className={`my-4 flex w-full items-center ${className}`} {...props}>
      <div className="grow border-t border-muted"></div>
      <span className="px-4 text-sm whitespace-nowrap text-muted">{label}</span>
      <div className="grow border-t border-muted"></div>
    </div>
  );
}
