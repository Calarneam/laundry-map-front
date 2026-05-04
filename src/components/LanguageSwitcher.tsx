import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { code: "fr", label: "FR" },
  { code: "en", label: "EN" },
] as const;

type LanguageSwitcherProps = {
  /** Visual style. "inline" embeds in the layout; "floating" pins it top-right. */
  variant?: "inline" | "floating";
  /** Color scheme. "auto" uses theme tokens; "dark" is for dark surfaces (e.g. sidebar). */
  tone?: "auto" | "dark";
  className?: string;
  size?: "sm" | "md";
};

function LanguageSwitcher({
  variant = "inline",
  tone = "auto",
  className,
  size = "md",
}: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation();
  const current = i18n.language.slice(0, 2);

  const wrapperBase = "inline-flex items-center gap-0.5 rounded-full border";
  const wrapperPadding = size === "sm" ? "p-0.5" : "p-1";
  const wrapperClasses = cn(
    wrapperBase,
    wrapperPadding,
    tone === "dark"
      ? "border-white/10 bg-white/[0.04]"
      : "border-border bg-card shadow-sm",
    variant === "floating" ? "fixed top-4 right-4 z-50" : "",
  );

  const inactiveTone =
    tone === "dark"
      ? "text-slate-400 hover:text-white"
      : "text-muted-foreground hover:text-foreground";

  return (
    <div
      className={cn(wrapperClasses, className)}
      role="group"
      aria-label={t("profile.language", { defaultValue: "Language" })}
    >
      {LANGUAGES.map(({ code, label }) => {
        const isActive = current === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => i18n.changeLanguage(code)}
            aria-pressed={isActive}
            className={cn(
              "cursor-pointer rounded-full text-xs font-semibold tracking-wide transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              size === "sm" ? "px-2 py-0.5" : "px-3 py-1",
              isActive ? "bg-primary text-primary-foreground" : inactiveTone,
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export default LanguageSwitcher;
