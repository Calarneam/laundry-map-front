import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export interface HeaderProps {
  children: React.ReactNode;
  backLink?: string;
}

export function Header({ children, backLink }: HeaderProps) {
  const { t } = useTranslation();
  return (
    <header className="relative w-full flex items-center justify-center mb-4">
      {backLink && (
        <Link
          to={backLink}
          className="absolute left-4 flex items-center justify-center text-foreground hover:text-muted-foreground transition-colors shrink-0"
          aria-label={t("header.backAriaLabel")}
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </Link>
      )}
      <h1 className="text-lg font-bold truncate text-center">{children}</h1>
    </header>
  );
}