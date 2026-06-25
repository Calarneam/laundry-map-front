import * as React from "react"
import { useTranslation } from "react-i18next"
import { MapPin, Copy, Map, Car, Compass, ChevronRight } from "lucide-react"
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface DirectionsApp {
  id: string
  label: string
  /** Lucide icon or any ReactNode */
  icon: React.ReactNode
  /** URL to open — receives the encoded address */
  buildUrl: (address: string) => string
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
    buildUrl: (addr) =>
      `https://waze.com/ul?q=${encodeURIComponent(addr)}`,
  },
  {
    id: "apple-maps",
    label: "Apple Plans",
    icon: <Compass className="size-6 text-primary" strokeWidth={1.5} />,
    buildUrl: (addr) =>
      `https://maps.apple.com/?q=${encodeURIComponent(addr)}`,
  },
]

/* ------------------------------------------------------------------ */
/* Props                                                               */
/* ------------------------------------------------------------------ */

export interface ModalDirectionsProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Ex. "97 Rue des Bleuets" */
  address: string
  /** Ex. "Créteil 94000" */
  city?: string
  /** Override the list of navigation apps */
  apps?: DirectionsApp[]
  onBack?: () => void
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
  const { t } = useTranslation()
  const fullAddress = [address, city].filter(Boolean).join(", ")

  const [copied, setCopied] = React.useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(fullAddress).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        showDragHandle={false}
        className="rounded-t-3xl bg-muted/60 px-5 pb-8 pt-3 flex flex-col gap-5 border-0"
      >
        {/* Drag handle */}
        <div className="mx-auto h-1.5 w-10 rounded-full bg-border/70 shrink-0" />

        {/* Title */}
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-foreground">{t("modalDirections.title")}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t("modalDirections.subtitle")}
          </p>
        </div>

        {/* Address card */}
        <div className="flex items-center gap-3 rounded-2xl bg-background px-4 py-3.5 shadow-sm">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <MapPin className="size-5 text-primary" strokeWidth={1.75} aria-hidden />
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-foreground truncate">{address}</p>
            {city && (
              <p className="text-xs text-muted-foreground">{city}</p>
            )}
          </div>
          <button
            type="button"
            aria-label={t("modalDirections.copyAddressAriaLabel")}
            onClick={handleCopy}
            className={cn(
              "text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary rounded",
              copied && "text-primary"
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
              className="flex items-center gap-3 rounded-2xl bg-background px-4 py-3.5 shadow-sm hover:shadow-md transition-shadow"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10" aria-hidden>
                {app.icon}
              </span>
              <span className="flex-1 font-bold text-sm text-foreground">
                {app.label}
              </span>
              <ChevronRight className="size-5 text-muted-foreground" strokeWidth={1.75} aria-hidden />
            </a>
          ))}
        </div>

        {/* Back link */}
        <button
          type="button"
          onClick={() => {
            onBack?.()
            onOpenChange?.(false)
          }}
          className="mx-auto text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          Retour
        </button>
      </DialogContent>
    </Dialog>
  )
}
