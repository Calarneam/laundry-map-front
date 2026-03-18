import { Link } from "react-router-dom";

export interface HeaderProps {
  children: React.ReactNode;
  backLink?: string;
}

export function Header({ children, backLink }: HeaderProps) {
  return (
    <header className="relative w-full h-16 flex items-center justify-center bg-white mb-4">
      {backLink && (
        <Link
          to={backLink}
          className="absolute left-4 flex items-center justify-center text-gray-800 hover:text-gray-600 shrink-0"
          aria-label="Retour"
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
      <h1 className="text-2xl font-bold truncate text-center">{children}</h1>
    </header>
  );
}