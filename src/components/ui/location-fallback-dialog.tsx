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
import { geocodingService, type GeocodingSuggestion } from "@/services/geocoding.service";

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
  const [results, setResults] = useState<GeocodingSuggestion[]>([]);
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
      const data = await geocodingService.searchAddress(q, {
        signal: controller.signal,
        limit: 5,
        language: i18n.language,
      });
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
              <li key={`${r.latitude}-${r.longitude}`}>
                <button
                  type="button"
                  onClick={() =>
                    onLocationSet(r.longitude, r.latitude)
                  }
                  className={cn(
                    "w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                    "hover:bg-muted",
                  )}
                >
                  {r.displayName}
                </button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
