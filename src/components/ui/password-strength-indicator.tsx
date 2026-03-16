import { cn } from "@/lib/utils"
import { useTranslation } from "react-i18next"

type Rule = {
  labelKey: string
  test: (value: string) => boolean
}

const DEFAULT_RULES: Rule[] = [
  { labelKey: "auth.register.ruleMinLength", test: (v) => v.length >= 8 },
  { labelKey: "auth.register.ruleDigit", test: (v) => /\d/.test(v) },
  { labelKey: "auth.register.ruleSpecialChar", test: (v) => /[^A-Za-z0-9]/.test(v) },
]

type PasswordStrengthIndicatorProps = {
  value: string
  rules?: Rule[]
  className?: string
}

function PasswordStrengthIndicator({
  value,
  rules = DEFAULT_RULES,
  className,
}: PasswordStrengthIndicatorProps) {
  const { t } = useTranslation()

  return (
    <div className={cn("flex flex-col gap-2 p-4 bg-white rounded-lg", className)}>
      <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1">
        {t("auth.register.passwordStrength")}
      </p>
      {rules.map((rule) => {
        const passed = value.length > 0 && rule.test(value)
        return (
          <div key={rule.labelKey} className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                passed
                  ? "border-primary bg-primary"
                  : "border-muted-foreground/40 bg-transparent"
              )}
            >
              {passed && (
                <svg viewBox="0 0 12 12" className="size-3 text-white" fill="none">
                  <path
                    d="M2 6l3 3 5-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
            <span
              className={cn(
                "text-sm transition-colors",
                passed ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {t(rule.labelKey)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export { PasswordStrengthIndicator }
