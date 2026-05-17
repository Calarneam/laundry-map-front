import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Phone, Navigation, WashingMachine, Wind } from "lucide-react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/ui/back-button";
import { LiveBadge } from "@/components/ui/live-badge";
import { MachineBadge } from "@/components/ui/machine-badge";
import { OpeningHours } from "@/components/ui/opening-hours";
import { RatingOverview } from "@/components/ui/rating-overview";
import { ModalDirections } from "@/components/ui/modal-directions";
import { Skeleton } from "@/components/ui/skeleton";
import { laundryService } from "@/services/laundry.service";
import type { LaundryDetail } from "@/types/laundry";

// ── Helpers ───────────────────────────────────────────────────────────────────

function NoInfo({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-5 text-sm text-muted-foreground">
      {label} — informations non disponibles
    </div>
  );
}

function buildMachines(machineCount = 0, dryerCount = 0) {
  return [
    ...Array.from({ length: Math.min(machineCount, 10) }, (_, i) => ({
      Icon: WashingMachine,
      label: "Machine",
      key: `m${i}`,
    })),
    ...Array.from({ length: Math.min(dryerCount, 6) }, (_, i) => ({
      Icon: Wind,
      label: "Séchoir",
      key: `d${i}`,
    })),
  ];
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function LaundryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [laundry, setLaundry] = useState<LaundryDetail | null>(
    (location.state as { laundry?: LaundryDetail } | null)?.laundry ?? null,
  );
  const [loading, setLoading] = useState(!laundry);
  const [isFavorite, setIsFavorite] = useState(false);
  const [directionsOpen, setDirectionsOpen] = useState(false);

  useEffect(() => {
    if (laundry?.weekSchedule || !id) return;
    laundryService
      .getById(Number(id))
      .then((data) => {
        setLaundry(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [id, laundry?.weekSchedule]);

  const isWiLine = laundry?.provider === "WI-LINE";
  const machines = buildMachines(laundry?.machineCount, laundry?.dryerCount);

  return (
    <div className="bg-background pb-10">

      {/* ── Header ── */}
      <div className="flex items-center justify-between py-2 md:mb-2">
        <BackButton onClick={() => navigate(-1)} />
        <button
          type="button"
          aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
          onClick={() => setIsFavorite((v) => !v)}
          className="rounded-full p-2 transition-colors hover:bg-muted"
        >
          <Heart
            className={cn(
              "size-6 transition-colors",
              isFavorite ? "fill-primary text-primary" : "text-primary",
            )}
            strokeWidth={isFavorite ? 0 : 2}
          />
        </button>
      </div>

      {/* ── Photo gallery ── */}
      {loading ? (
        <div className="grid grid-cols-2 gap-2 px-4 md:px-0">
          <Skeleton className="h-44 rounded-2xl md:h-64" />
          <Skeleton className="h-44 rounded-2xl md:h-64" />
        </div>
      ) : (
        <div className="flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0">
          {laundry?.imageSrc ? (
            <>
              <img
                src={laundry.imageSrc}
                alt={laundry.name}
                className="h-44 w-56 shrink-0 rounded-2xl object-cover md:h-64 md:w-full"
              />
              <img
                src={laundry.imageSrc}
                alt={laundry.name}
                className="h-44 w-56 shrink-0 rounded-2xl object-cover opacity-80 md:h-64 md:w-full"
              />
            </>
          ) : (
            <div className="h-44 w-full rounded-2xl bg-muted md:col-span-2 md:h-64" />
          )}
        </div>
      )}

      {/* ── Info + actions ── */}
      <div className="mt-4 px-4 md:flex md:items-start md:gap-6 md:px-0">

        {/* Info */}
        <div className="flex-1">
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-1/2 rounded-lg" />
              <Skeleton className="h-4 w-1/3 rounded-lg" />
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-extrabold leading-tight text-foreground md:text-3xl">
                {laundry?.name}
              </h1>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                {laundry?.rating != null && (
                  <span className="font-semibold text-foreground">
                    ⭐ {laundry.rating.toFixed(1)}
                  </span>
                )}
                {laundry?.ratingCount != null && (
                  <span>({laundry.ratingCount} Avis)</span>
                )}
                {laundry?.distance != null && (
                  <>
                    <span aria-hidden className="text-muted-foreground/40">·</span>
                    <span>{laundry.distance} km</span>
                  </>
                )}
              </div>

              {laundry?.isOpen != null && (
                <div className="mt-1.5 flex items-center gap-1.5 text-sm">
                  <span className="text-muted-foreground">🕐</span>
                  <span className={cn("font-semibold", laundry.isOpen ? "text-emerald-600" : "text-destructive")}>
                    {laundry.isOpen ? "Ouvert" : "Fermé"}
                  </span>
                  {laundry.isOpen && laundry.closingTime && (
                    <span className="text-muted-foreground">• Ferme à {laundry.closingTime}</span>
                  )}
                  {!laundry.isOpen && laundry.openingTime && (
                    <span className="text-muted-foreground">• Ouvre à {laundry.openingTime}</span>
                  )}
                </div>
              )}

              {laundry?.address && (
                <p className="mt-1 text-sm text-muted-foreground">{laundry.address}</p>
              )}
            </>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-2 gap-3 md:mt-0 md:flex md:shrink-0 md:flex-col md:gap-2">
          <a
            href={laundry?.phone ? `tel:${laundry.phone}` : undefined}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium transition-colors hover:bg-muted md:w-44"
          >
            <Phone className="size-4" />
            Appeler
          </a>
          <Button
            variant="outline"
            className="gap-2 rounded-xl md:w-44"
            onClick={() => setDirectionsOpen(true)}
          >
            <Navigation className="size-4" />
            Itinéraire
          </Button>
        </div>
      </div>

      {/* ── En Direct — WI-LINE uniquement ── */}
      {isWiLine && machines.length > 0 && (
        <section className="mt-8 px-4 md:px-0">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">En Direct</h2>
            <LiveBadge isLive={laundry?.isLive ?? true} />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
            {machines.map((m) => (
              <MachineBadge
                key={m.key}
                Icon={m.Icon}
                label={m.label}
                size="md"
                className="shrink-0"
              />
            ))}
          </div>
        </section>
      )}

      {/* ── Horaires ── */}
      <div className="mt-8 px-4 md:px-0">
        <h2 className="mb-4 text-xl font-bold text-foreground">Horaires d'ouverture</h2>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={`schedule-${i}`} className="h-10 w-full rounded-xl" />
            ))}
          </div>
        ) : laundry?.weekSchedule ? (
          <OpeningHours schedule={laundry.weekSchedule} />
        ) : (
          <NoInfo label="Horaires" />
        )}
      </div>

      {/* ── Tarifs + Avis (2 cols desktop) ── */}
      <div className="mt-8 px-4 md:grid md:grid-cols-2 md:items-start md:gap-8 md:px-0">

        {/* Tarifs */}
        <section>
          <h2 className="mb-4 text-xl font-bold text-foreground">Tarifs</h2>
          <NoInfo label="Tarifs" />
        </section>

        {/* Avis */}
        <section className="mt-8 md:mt-0">
          <h2 className="mb-4 text-xl font-bold text-foreground">Avis</h2>
          {laundry?.rating != null ? (
            <>
              <RatingOverview
                rating={laundry.rating}
                totalReviews={laundry.ratingCount ?? 0}
                distribution={{}}
              />
              <div className="mt-4">
                <NoInfo label="Commentaires" />
              </div>
            </>
          ) : (
            <NoInfo label="Avis" />
          )}
        </section>
      </div>

      <ModalDirections
        open={directionsOpen}
        onOpenChange={setDirectionsOpen}
        address={laundry?.address ?? ""}
      />
    </div>
  );
}
