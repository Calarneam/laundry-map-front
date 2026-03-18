import * as React from "react"

export interface SeparatorWithTextProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
}

export function SeparatorWithText({ label, className = "", ...props }: SeparatorWithTextProps) {
  return (
    <div className={`flex items-center w-full my-4 ${className}`} {...props}>
      <div className="grow border-t border-muted"></div>
      <span className="px-4 text-sm text-muted whitespace-nowrap">
        {label}
      </span>
      <div className="grow border-t border-muted"></div>
    </div>
  )
}
