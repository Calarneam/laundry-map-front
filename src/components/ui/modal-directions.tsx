import * as React from "react";
import { MapPin, Copy, Map, Car, Compass, ChevronRight } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface DirectionsApp {
  id: string;
  label: string;
  /** Lucide icon or any ReactNode */
  icon: React.ReactNode;
  /** URL to open — receives the encoded address */
  buildUrl: (address: string) => string;
}

const DEFAULT_APPS: DirectionsApp[] = [
  {
    id: "google-maps",
    label: "Google Maps",
    icon: <Map className="size-6 text-primary" strokeWidth={1.5} />,
    buildUrl: (addr) =>
      `https://maps.google.com/?q=${encodeURIComponent(addr)}`,
  },
  {
    id: "waze",
    label: "Waze",
    icon: <Car className="size-6 text-primary" strokeWidth={1.5} />,
    buildUrl: (addr) => `https://waze.com/ul?q=${encodeURIComponent(addr)}`,
  },
  {
    id: "apple-maps",
    label: "Apple Plans",
    icon: <Compass className="size-6 text-primary" strokeWidth={1.5} />,
    buildUrl: (addr) => `https://maps.apple.com/?q=${encodeURIComponent(addr)}`,
  },
];

/* ------------------------------------------------------------------ */
/* Props                                                               */
/* ------------------------------------------------------------------ */

export interface ModalDirectionsProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Ex. "97 Rue des Bleuets" */
  address: string;
  /** Ex. "Créteil 94000" */
  city?: string;
  /** Override the list of navigation apps */
  apps?: DirectionsApp[];
  onBack?: () => void;
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function ModalDirections({
  open,
  onOpenChange,
  address,
  city,
  apps = DEFAULT_APPS,
  onBack,
}: ModalDirectionsProps) {
  const fullAddress = [address, city].filter(Boolean).join(", ");

  const [copied, setCopied] = React.useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(fullAddress).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="flex flex-col gap-5 rounded-t-3xl border-0 bg-muted/60 px-5 pt-3 pb-8"
      >
        {/* Drag handle */}
        <div className="mx-auto h-1.5 w-10 shrink-0 rounded-full bg-border/70" />

        {/* Title */}
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-foreground">
            Itinéraires
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Choisissez votre appli préférée
          </p>
        </div>

        {/* Address card */}
        <div className="flex items-center gap-3 rounded-2xl bg-background px-4 py-3.5 shadow-sm">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <MapPin className="size-5 text-primary" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {address}
            </p>
            {city && <p className="text-xs text-muted-foreground">{city}</p>}
          </div>
          <button
            type="button"
            aria-label="Copier l'adresse"
            onClick={handleCopy}
            className={cn(
              "rounded text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary",
              copied && "text-primary",
            )}
          >
            <Copy className="size-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Apps list */}
        <div className="flex flex-col gap-3">
          {apps.map((app) => (
            <a
              key={app.id}
              href={app.buildUrl(fullAddress)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl bg-background px-4 py-3.5 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
                {app.icon}
              </span>
              <span className="flex-1 text-sm font-bold text-foreground">
                {app.label}
              </span>
              <ChevronRight
                className="size-5 text-muted-foreground"
                strokeWidth={1.75}
              />
            </a>
          ))}
        </div>

        {/* Back link */}
        <button
          type="button"
          onClick={() => {
            onBack?.();
            onOpenChange?.(false);
          }}
          className="mx-auto rounded text-sm text-muted-foreground underline underline-offset-4 transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
        >
          Retour
        </button>
      </SheetContent>
    </Sheet>
  );
}
