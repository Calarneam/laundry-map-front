import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { SearchInput } from "@/components/ui/search-input";
import type { SearchSuggestion } from "@/components/ui/search-input";
import {
  Map as MapView,
  MapClusterLayer,
  MapControls,
  MapPopup,
  MapMarker,
  MarkerContent,
  useMap,
} from "@/components/ui/map";
import type { MapRef } from "@/components/ui/map";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/use-mobile";
import { useNavigate } from "react-router-dom";
import { useSidebar } from "@/components/ui/sidebar";
import { LaundryList } from "@/components/ui/laundry-list";
import { LaundryCard } from "@/components/ui/laundry-card";
import { LaundryListPanel } from "@/components/ui/laundry-list-panel";
import { useNearbyLaundries } from "@/hooks/useNearbyLaundries";
import { useGeolocation } from "@/hooks/useGeolocation";
import { LocationFallbackDialog } from "@/components/ui/location-fallback-dialog";
import type { LaundryActiveFilters } from "@/types/laundry";
import { cn } from "@/lib/utils";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { List, X, ChevronRight } from "lucide-react";
import type { Laundry } from "@/types/laundry";

// ── Constants ──────────────────────────────────────────────────────────────

const SNAP_POINTS = [0.18, 0.5, 0.95] as const;

// Custom map pin icon for laundries (washing machine inside a pin shape)
const LAUNDRY_PIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 42" width="64" height="84">
  <path d="M16 1C8.268 1 2 7.268 2 15c0 3.8 1.422 7.266 3.75 9.9L16 41l10.25-16.1C28.578 22.266 30 18.8 30 15 30 7.268 23.732 1 16 1z" fill="#13B6EC" stroke="white" stroke-width="1.5"/>
  <rect x="8.5" y="6.5" width="15" height="15" rx="2.5" fill="none" stroke="white" stroke-width="1.5"/>
  <circle cx="16" cy="14" r="4" fill="none" stroke="white" stroke-width="1.5"/>
  <circle cx="11" cy="10" r="1" fill="white"/>
  <circle cx="13.5" cy="10" r="1" fill="white"/>
</svg>`;
type SnapValue = number | string | null;

const PARIS: [number, number] = [2.3522, 48.8566];
const VIEWPORT_STORAGE_KEY = "lm:viewport";

// Lit le dernier viewport sauvegardé (sessionStorage — perdu à la fermeture de l'onglet)
function getSavedViewport(): { center: [number, number]; zoom: number } | null {
  try {
    const raw = sessionStorage.getItem(VIEWPORT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as { center: [number, number]; zoom: number }) : null;
  } catch {
    return null;
  }
}

// ── ViewportTracker — fires bbox when map stops moving ───────────────────

interface ViewportCoords {
  swLat: number;
  swLng: number;
  neLat: number;
  neLng: number;
}

function ViewportTracker({
  onViewport,
}: {
  onViewport: (c: ViewportCoords) => void;
}) {
  const { map, isLoaded } = useMap();
  const cb = useRef(onViewport);

  useEffect(() => {
    cb.current = onViewport;
  }, [onViewport]);

  useEffect(() => {
    if (!map || !isLoaded) return;

    function fire() {
      if (!map) return;
      const bounds = map.getBounds();
      const sw = bounds.getSouthWest();
      const ne = bounds.getNorthEast();
      cb.current({ swLat: sw.lat, swLng: sw.lng, neLat: ne.lat, neLng: ne.lng });

      // Persiste la position pour la restaurer au prochain montage
      try {
        const c = map.getCenter();
        sessionStorage.setItem(
          VIEWPORT_STORAGE_KEY,
          JSON.stringify({ center: [c.lng, c.lat], zoom: map.getZoom() }),
        );
      } catch { /* best-effort */ }
    }

    fire();
    map.on("moveend", fire);
    return () => { map.off("moveend", fire); };
  }, [map, isLoaded]);

  return null;
}

// ── User location pulsing dot ─────────────────────────────────────────────

function UserLocationMarker({
  longitude,
  latitude,
}: {
  longitude: number;
  latitude: number;
}) {
  return (
    <MapMarker longitude={longitude} latitude={latitude} anchor="center">
      <MarkerContent>
        <div className="relative flex h-5 w-5 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-40" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-primary ring-2 ring-white shadow-md" />
        </div>
      </MarkerContent>
    </MapMarker>
  );
}

// ── MapPopup card for desktop click ──────────────────────────────────────

function SelectedPopup({
  laundry,
  onClose,
  onNavigate,
}: {
  laundry: Laundry;
  onClose: () => void;
  onNavigate: (l: Laundry) => void;
}) {
  const { t } = useTranslation();
  if (laundry.longitude == null || laundry.latitude == null) return null;
  return (
    // Container transparent — le CSS global neutralise .maplibregl-popup-content
    // On prend le contrôle complet du rendu avec notre propre card
    <MapPopup
      longitude={laundry.longitude}
      latitude={laundry.latitude}
      onClose={onClose}
      className="!p-0 !bg-transparent !border-0 !shadow-none !rounded-none !max-w-none"
    >
      {/* Card élevée avec animation propre */}
      <div className="w-[300px] animate-in fade-in-0 zoom-in-95 duration-150 ease-out overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-[0_8px_40px_-4px_rgba(0,0,0,0.18),0_2px_8px_-2px_rgba(0,0,0,0.08)] ring-1 ring-border/50">

        {/* Top accent + close */}
        <div className="flex items-center justify-between px-3 pt-2.5 pb-0.5">
          <div className="h-[3px] w-8 rounded-full bg-primary/70" />
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none"
          >
            <X className="size-3.5" />
          </button>
        </div>

        {/* LaundryCard sans double frame */}
        <LaundryCard
          name={laundry.name}
          imageSrc={laundry.imageSrc}
          provider={laundry.provider}
          machineCount={laundry.machineCount}
          dryerCount={laundry.dryerCount}
          isLive={laundry.isLive}
          distance={laundry.distance}
          rating={laundry.rating}
          ratingCount={laundry.ratingCount}
          isOpen={laundry.isOpen}
          closingTime={laundry.closingTime}
          openingTime={laundry.openingTime}
          className="rounded-none border-0 bg-transparent shadow-none pt-0"
        />

        {/* CTA footer */}
        <button
          type="button"
          onClick={() => onNavigate(laundry)}
          className="flex w-full items-center justify-center gap-1.5 border-t border-border/50 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/5"
        >
          Voir les détails
          <ChevronRight className="size-3.5" />
        </button>
      </div>
    </MapPopup>
  );
}

// ── Home ───────────────────────────────────────────────────────────────────

function Home() {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { state: sidebarState } = useSidebar();
  const sidebarExpanded = sidebarState === "expanded";

  const mapRef = useRef<MapRef>(null);

  const [laundryPanelOpen, setLaundryPanelOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<LaundryActiveFilters>({});
  const [snap, setSnap] = useState<SnapValue>(SNAP_POINTS[0]);
  const [selectedLaundry, setSelectedLaundry] = useState<Laundry | null>(null);

  // Viewport-driven search bbox (updated by ViewportTracker on moveend)
  const [viewportCoords, setViewportCoords] = useState<{
    swLat?: number;
    swLng?: number;
    neLat?: number;
    neLng?: number;
  }>({});

  // ── Geolocation ───────────────────────────────────────────────────────────

  const { status: geoStatus, coords: geoCoords } = useGeolocation();

  // User's confirmed location (browser geo OR manual dialog input)
  const [userCoords, setUserCoords] = useState<{
    longitude: number;
    latitude: number;
  } | null>(null);

  const { laundries, loading, error, refetch } = useNearbyLaundries({
    ...viewportCoords,
    query: searchQuery,
    ...activeFilters,
    userLat: userCoords?.latitude,
    userLng: userCoords?.longitude,
  });

  // Map center : dernier viewport sauvegardé > Paris
  const savedViewport = useMemo(() => getSavedViewport(), []);
  const [mapCenter, setMapCenter] = useState<[number, number]>(
    savedViewport?.center ?? PARIS,
  );
  const [mapZoom] = useState(savedViewport?.zoom ?? 13);

  // When browser geolocation grants, fly map to user
  // — skip si la carte est déjà proche (position restaurée depuis sessionStorage)
  useEffect(() => {
    if (!geoCoords) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUserCoords(geoCoords);
    setMapCenter([geoCoords.longitude, geoCoords.latitude]);

    const current = mapRef.current?.getCenter();
    const isNear =
      current &&
      Math.abs(current.lng - geoCoords.longitude) < 0.02 &&
      Math.abs(current.lat - geoCoords.latitude) < 0.02;

    if (!isNear) {
      mapRef.current?.flyTo({
        center: [geoCoords.longitude, geoCoords.latitude],
        zoom: 14,
        duration: 800,
      });
    }
  }, [geoCoords]);

  // Handle manual location from fallback dialog
  function handleManualLocation(lng: number, lat: number) {
    setUserCoords({ longitude: lng, latitude: lat });
    setMapCenter([lng, lat]);
    mapRef.current?.flyTo({ center: [lng, lat], zoom: 14, duration: 800 });
  }

  // ── UI helpers ────────────────────────────────────────────────────────────

  useEffect(() => {
    document.body.classList.add("no-body-padding", "no-body-scroll");
    return () => {
      document.body.classList.remove("no-body-padding", "no-body-scroll");
    };
  }, []);

  // Radix Dialog (used internally by vaul) sets body.style.pointerEvents="none"
  // in modal mode. Since our Drawer is always open with open={true}, vaul's
  // own restore callback never fires (it only fires on false→true transitions).
  // A MutationObserver immediately reverts any "none" set on body.style.
  useEffect(() => {
    if (!isMobile) return;
    const restore = () => {
      if (document.body.style.pointerEvents === 'none') {
        document.body.style.pointerEvents = 'auto';
      }
    };
    restore();
    const observer = new MutationObserver(restore);
    observer.observe(document.body, { attributes: true, attributeFilter: ['style'] });
    return () => observer.disconnect();
  }, [isMobile]);

  // Auto-expand panel/drawer when user starts typing
  useEffect(() => {
    if (!searchQuery.trim()) return;
    if (isMobile) {
      if (snap === SNAP_POINTS[0] || snap === null) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSnap(SNAP_POINTS[1]);
      }
    } else {
      setLaundryPanelOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, isMobile]);

  const snapFraction = typeof snap === "number" ? snap : SNAP_POINTS[0];
  const isPeek = snap === SNAP_POINTS[0];
  const isFull = snap === SNAP_POINTS[2];
  const NAV_OFFSET = "calc(4.75rem + env(safe-area-inset-bottom, 0px))";

  // GeoJSON for MapClusterLayer
  const geoJSON = useMemo(
    (): GeoJSON.FeatureCollection<GeoJSON.Point, { id: string }> => ({
      type: "FeatureCollection",
      features: laundries
        .filter((l) => l.longitude != null && l.latitude != null)
        .map((l) => ({
          type: "Feature",
          geometry: { type: "Point", coordinates: [l.longitude!, l.latitude!] },
          properties: { id: String(l.id) },
        })),
    }),
    [laundries],
  );

  const laundriesById = useMemo(
    () => new Map(laundries.map((l) => [String(l.id), l])),
    [laundries],
  );

  // Fly to laundry + set selected
  const selectLaundry = useCallback(
    (laundry: Laundry) => {
      setSelectedLaundry(laundry);
      if (laundry.longitude != null && laundry.latitude != null) {
        mapRef.current?.flyTo({
          center: [laundry.longitude, laundry.latitude],
          zoom: 15,
          duration: 700,
        });
      }
      if (isMobile) setSnap(SNAP_POINTS[1]);
    },
    [isMobile],
  );

  const handlePointClick = useCallback(
    (feature: GeoJSON.Feature<GeoJSON.Point, { id: string }>) => {
      const laundry = laundriesById.get(feature.properties.id);
      if (laundry) selectLaundry(laundry);
    },
    [laundriesById, selectLaundry],
  );

  // Autocomplete suggestions from current laundry results
  const suggestions = useMemo((): SearchSuggestion[] => {
    if (!searchQuery.trim() || searchQuery.length < 2) return [];
    return laundries.slice(0, 6).map((l) => ({
      id: String(l.id),
      label: l.name,
      sublabel: l.address ?? undefined,
    }));
  }, [laundries, searchQuery]);

  const handleSuggestionSelect = useCallback(
    (s: SearchSuggestion) => {
      const laundry = laundriesById.get(s.id);
      if (laundry) {
        setSearchQuery(laundry.name);
        selectLaundry(laundry);
      }
    },
    [laundriesById, selectLaundry],
  );

  // True while geolocation is still pending (no coords yet and not denied)
  const geoPending = geoStatus === "pending";

  return (
    <main className="fixed inset-0 overflow-hidden">
      {/* Fallback dialog when geolocation is denied or unavailable */}
      <LocationFallbackDialog
        open={!userCoords && (geoStatus === "denied" || geoStatus === "unavailable")}
        onLocationSet={handleManualLocation}
      />

      <div className="absolute inset-0 z-0">
        <MapView
          ref={mapRef}
          center={mapCenter}
          zoom={mapZoom}
          className="h-full w-full"
        >
          <ViewportTracker onViewport={setViewportCoords} />

          <MapClusterLayer<{ id: string }>
            data={geoJSON}
            clusterColors={["#13B6EC", "#0ea5d6", "#0284c7"]}
            clusterThresholds={[10, 30]}
            pointColor="#13B6EC"
            pointSymbolSvg={LAUNDRY_PIN_SVG}
            onPointClick={handlePointClick}
          />

          {/* User location pulsing dot */}
          {userCoords && (
            <UserLocationMarker
              longitude={userCoords.longitude}
              latitude={userCoords.latitude}
            />
          )}

          {/* Desktop popup on selected marker */}
          {!isMobile && selectedLaundry && (
            <SelectedPopup
              laundry={selectedLaundry}
              onClose={() => setSelectedLaundry(null)}
              onNavigate={(l) => navigate(`/laundry/${l.id}`, { state: { laundry: l } })}
            />
          )}

          <MapControls
            position="bottom-right"
            showLocate
            onLocate={(coords) => {
              setUserCoords(coords);
              setMapCenter([coords.longitude, coords.latitude]);
            }}
            style={
              isMobile
                ? {
                    bottom: `calc(${snapFraction * 90}vh + ${NAV_OFFSET} + 12px)`,
                    right: "0.75rem",
                  }
                : undefined
            }
          />
        </MapView>
      </div>

      {/* Search Input — mobile uses a portal to sit above the vaul Drawer (fixed z-50) */}
      {isMobile ? createPortal(
        <div
          className={cn(
            "top-safe-4 fixed inset-x-3 z-[60] transition-opacity duration-200",
            isFull && "pointer-events-none opacity-0",
          )}
          style={{ pointerEvents: isFull ? 'none' : 'auto', touchAction: 'manipulation' }}
        >
          {geoPending && !searchQuery ? (
            <div className="flex h-11 items-center gap-3 rounded-lg border border-border/80 bg-background/60 px-4 backdrop-blur-sm">
              <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
              <Skeleton className="h-3 w-40 rounded-full" />
            </div>
          ) : (
            <SearchInput
              placeholder={t("home.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery((e.target as HTMLInputElement).value)
              }
              suggestions={suggestions}
              onSuggestionSelect={handleSuggestionSelect}
              className="h-12 rounded-2xl border-border/50"
            />
          )}
        </div>,
        document.body,
      ) : (
        <div
          className={`absolute top-5 z-50 w-full max-w-sm transition-all duration-200 ${
            sidebarExpanded
              ? "left-[calc(2%+var(--sidebar-width)/2)] translate-x-1/2"
              : "left-30"
          }`}
        >
          {geoPending && !searchQuery ? (
            <div className="flex h-11 items-center gap-3 rounded-lg border border-border/80 bg-background/60 px-4 backdrop-blur-sm">
              <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
              <Skeleton className="h-3 w-40 rounded-full" />
            </div>
          ) : (
            <SearchInput
              placeholder={t("home.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery((e.target as HTMLInputElement).value)
              }
              suggestions={suggestions}
              onSuggestionSelect={handleSuggestionSelect}
            />
          )}
        </div>
      )}

      {/* Mobile bottom drawer */}
      {isMobile && (
        <Drawer
          open
          modal={false}
          dismissible={false}
          snapPoints={[...SNAP_POINTS]}
          activeSnapPoint={snap}
          setActiveSnapPoint={(s) => {
            setSnap(s);
            if (s === SNAP_POINTS[0]) setSelectedLaundry(null);
          }}
        >
          <DrawerContent
            hideOverlay={isPeek}
            className="!mt-0 !z-30 h-[90vh] !max-h-[90vh] rounded-t-2xl bg-background"
            overlayClassName="!z-30"
            style={{ bottom: NAV_OFFSET }}
          >
            <DrawerHeader className="!gap-1 !p-4 !pt-2 !text-left">
              <DrawerTitle className="!text-left text-base font-semibold">
                {selectedLaundry
                  ? selectedLaundry.name
                  : t("home.nearbyLaundries")}
              </DrawerTitle>
              {!selectedLaundry && (
                geoPending ? (
                  <Skeleton className="h-3 w-28 rounded-full" />
                ) : (
                  <p className="text-left text-xs text-muted-foreground">
                    {t("home.results", { count: laundries.length })}
                  </p>
                )
              )}
            </DrawerHeader>

            {selectedLaundry ? (
              <div className="flex flex-col overflow-y-auto px-3 pb-safe">
                {/* Retour discret */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="mb-2 -ml-1 self-start gap-1 text-xs text-muted-foreground"
                  onClick={() => setSelectedLaundry(null)}
                >
                  ← {t("home.backToList")}
                </Button>

                {/* Card sélectionnée — elevated avec accent primaire */}
                <div className="overflow-hidden rounded-2xl ring-1 ring-border/60 shadow-md">
                  {/* Barre accent */}
                  <div className="h-0.5 w-full bg-primary" />
                  <LaundryCard
                    name={selectedLaundry.name}
                    imageSrc={selectedLaundry.imageSrc}
                    provider={selectedLaundry.provider}
                    machineCount={selectedLaundry.machineCount}
                    dryerCount={selectedLaundry.dryerCount}
                    isLive={selectedLaundry.isLive}
                    distance={selectedLaundry.distance}
                    rating={selectedLaundry.rating}
                    ratingCount={selectedLaundry.ratingCount}
                    isOpen={selectedLaundry.isOpen}
                    closingTime={selectedLaundry.closingTime}
                    openingTime={selectedLaundry.openingTime}
                    className="rounded-none border-0 shadow-none bg-card pt-2"
                  />
                  {/* CTA pleine largeur */}
                  <button
                    type="button"
                    onClick={() => navigate(`/laundry/${selectedLaundry.id}`, { state: { laundry: selectedLaundry } })}
                    className="flex w-full items-center justify-center gap-1.5 border-t border-border/40 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 active:bg-primary/10"
                  >
                    Voir les détails
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>
            ) : (
              <LaundryList
                onDetails={(l) => navigate(`/laundry/${l.id}`, { state: { laundry: l } })}
                laundries={laundries}
                loading={geoPending || loading}
                error={error}
                onRetry={refetch}
                hideFilters={isPeek}
                onSelect={selectLaundry}
                onFiltersChange={setActiveFilters}
                headerExtra={
                  isFull ? (
                    <div className="px-4 pb-3">
                      <SearchInput
                        placeholder={t("home.searchPlaceholder")}
                        value={searchQuery}
                        onChange={(e) =>
                          setSearchQuery(
                            (e.target as HTMLInputElement).value,
                          )
                        }
                        suggestions={suggestions}
                        onSuggestionSelect={handleSuggestionSelect}
                        className="h-11 rounded-xl"
                      />
                    </div>
                  ) : null
                }
              />
            )}
          </DrawerContent>
        </Drawer>
      )}

      {/* Desktop List Panel */}
      {!isMobile && (
        <>
          <Button
            onClick={() => setLaundryPanelOpen(true)}
            className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 gap-2 shadow-lg"
            size="lg"
          >
            <List className="h-5 w-5" />
            {t("home.laundryList")}
          </Button>
          <LaundryListPanel
            isOpen={laundryPanelOpen}
            onClose={() => setLaundryPanelOpen(false)}
            laundries={laundries}
            loading={geoPending || loading}
            error={error}
            onRetry={refetch}
            onSelect={selectLaundry}
            onDetails={(l) => navigate(`/laundry/${l.id}`, { state: { laundry: l } })}
            onFiltersChange={setActiveFilters}
          />
        </>
      )}
    </main>
  );
}

export default Home;
