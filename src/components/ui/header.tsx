import { Link } from "react-router-dom";

export interface HeaderProps {
  children: React.ReactNode;
  backLink?: string;
}

export function Header({ children, backLink }: HeaderProps) {
  return (
    <header className="relative mb-4 flex w-full items-center justify-center">
      {backLink && (
        <Link
          to={backLink}
          className="absolute left-4 flex shrink-0 items-center justify-center text-gray-800 hover:text-gray-600"
          aria-label="Retour"
        >
          <svg
            className="h-6 w-6"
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
      <h1 className="truncate text-center text-lg font-bold">{children}</h1>
    </header>
  );
}
