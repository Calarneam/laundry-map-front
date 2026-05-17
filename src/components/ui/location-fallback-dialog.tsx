import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MapPin, Loader2, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { cn } from "@/lib/utils";

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
}

interface LocationFallbackDialogProps {
  open: boolean;
  onLocationSet: (longitude: number, latitude: number) => void;
}

export function LocationFallbackDialog({
  open,
  onLocationSet,
}: LocationFallbackDialogProps) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function search() {
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setResults([]);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5&countrycodes=fr`,
        { headers: { "Accept-Language": i18n.language }, signal: controller.signal },
      );
      if (!resp.ok) throw new Error();
      const data: NominatimResult[] = await resp.json();
      if (data.length === 0) setError(t("location.noResults"));
      setResults(data);
    } catch {
      setError(t("location.networkError"));
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <div className="mx-auto mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <MapPin className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle>{t("location.deniedTitle")}</DialogTitle>
          <DialogDescription>{t("location.deniedDescription")}</DialogDescription>
        </DialogHeader>

        <div className="flex gap-2">
          <SearchInput
            value={query}
            onChange={(e) => setQuery((e.target as HTMLInputElement).value)}
            onKeyDown={(e: React.KeyboardEvent) =>
              e.key === "Enter" && search()
            }
            placeholder={t("location.inputPlaceholder")}
            className="flex-1"
          />
          <Button
            onClick={search}
            disabled={loading || !query.trim()}
            size="icon-lg"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {results.length > 0 && (
          <ul className="-mx-1 flex flex-col gap-0.5">
            {results.map((r) => (
              <li key={`${r.lat}-${r.lon}`}>
                <button
                  type="button"
                  onClick={() =>
                    onLocationSet(parseFloat(r.lon), parseFloat(r.lat))
                  }
                  className={cn(
                    "w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                    "hover:bg-muted",
                  )}
                >
                  {r.display_name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
