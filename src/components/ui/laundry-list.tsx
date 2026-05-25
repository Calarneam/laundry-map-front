import * as React from "react";
import { useTranslation } from "react-i18next";
import { Filter, WifiOff, Wifi, ParkingSquare, ShoppingBag, CreditCard, Coins, Banknote, Clock, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LaundryCard } from "@/components/ui/laundry-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { Laundry, LaundryActiveFilters, LaundrySort } from "@/types/laundry";

// API values must match backend fixture names exactly â€” labels are translated in the component
const SERVICE_VALUES = [
  { value: "Wi-Fi",   icon: <Wifi className="size-3.5" />,         tKey: "laundryList.serviceWifi" },
  { value: "Parking", icon: <ParkingSquare className="size-3.5" />, tKey: "laundryList.serviceParking" },
  { value: "Lessive", icon: <ShoppingBag className="size-3.5" />,   tKey: "laundryList.serviceLessive" },
] as const;

const PAYMENT_VALUES = [
  { value: "Carte bancaire", icon: <CreditCard className="size-3.5" />, tKey: "laundryList.paymentCard" },
  { value: "EspÃ¨ces",        icon: <Banknote className="size-3.5" />,   tKey: "laundryList.paymentCash" },
  { value: "PiÃ¨ces",         icon: <Coins className="size-3.5" />,      tKey: "laundryList.paymentCoins" },
] as const;

// â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export interface LaundryListProps {
  laundries: Laundry[];
  loading?: boolean;
  /** Sticky title + count area (rendered above the filters) */
  title?: React.ReactNode;
  /** Optional content slotted above the filters (e.g. a search input on full-snap mobile drawer) */
  headerExtra?: React.ReactNode;
  /** Hide the sort/filter row */
  hideFilters?: boolean;
  className?: string;
  listClassName?: string;
  emptyLabel?: string;
  error?: string | null;
  onRetry?: () => void;
  onSelect?: (laundry: Laundry) => void;
  onDetails?: (laundry: Laundry) => void;
  onFavoriteToggle?: (laundry: Laundry) => void;
  favorites?: Set<string | number>;
  /** Called when service/payment/openNow filters change â€” use to update the API query */
  onFiltersChange?: (filters: LaundryActiveFilters) => void;
}

// â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function sortLaundries(items: Laundry[], by: LaundrySort): Laundry[] {
  const copy = [...items];
  switch (by) {
    case "distance":
      return copy.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    case "rating":
      return copy.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    case "open":
      return copy.sort((a, b) => Number(b.isOpen ?? false) - Number(a.isOpen ?? false));
    default:
      return copy;
  }
}

// â”€â”€ FilterChip â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function FilterChip({
  id,
  label,
  icon,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  icon?: React.ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer select-none items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
        checked
          ? "border-primary bg-primary/10 text-primary"
          : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground",
      )}
    >
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onChange(Boolean(v))}
        className="sr-only"
        aria-label={label}
      />
      {icon}
      {label}
    </label>
  );
}

// â”€â”€ LaundryList â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function LaundryList({
  laundries,
  loading = false,
  title,
  headerExtra,
  hideFilters = false,
  className,
  listClassName,
  emptyLabel,
  error,
  onRetry,
  onSelect,
  onDetails,
  onFavoriteToggle,
  favorites,
  onFiltersChange,
}: LaundryListProps) {
  const { t } = useTranslation();
  const [sortBy, setSortBy] = React.useState<LaundrySort>("distance");
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  // Active filter state (lifted to API via onFiltersChange)
  const [openNow, setOpenNow] = React.useState(false);
  const [selectedServices, setSelectedServices] = React.useState<Set<string>>(() => new Set());
  const [selectedPayments, setSelectedPayments] = React.useState<Set<string>>(() => new Set());

  const activeCount =
    (openNow ? 1 : 0) + selectedServices.size + selectedPayments.size;

  // Notify parent whenever filter state changes
  const prevFiltersRef = React.useRef<LaundryActiveFilters>({});
  React.useEffect(() => {
    const next: LaundryActiveFilters = {
      openNow: openNow || undefined,
      services: selectedServices.size > 0 ? [...selectedServices] : undefined,
      paymentMethods: selectedPayments.size > 0 ? [...selectedPayments] : undefined,
    };
    const prev = prevFiltersRef.current;
    if (
      prev.openNow === next.openNow &&
      prev.services?.join(",") === next.services?.join(",") &&
      prev.paymentMethods?.join(",") === next.paymentMethods?.join(",")
    ) return;
    prevFiltersRef.current = next;
    onFiltersChange?.(next);
  }, [openNow, selectedServices, selectedPayments, onFiltersChange]);

  function toggleSet(
    _set: Set<string>,
    setFn: React.Dispatch<React.SetStateAction<Set<string>>>,
    value: string,
    on: boolean,
  ) {
    setFn((prev) => {
      const next = new Set(prev);
      if (on) next.add(value);
      else next.delete(value);
      return next;
    });
  }

  const visible = React.useMemo(
    () => sortLaundries(laundries, sortBy),
    [laundries, sortBy],
  );

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
        {title}
        {headerExtra}
        {!hideFilters && (
          <div className="space-y-2 bg-muted/30 px-4 py-3">
            {/* Row 1 : sort + filter toggle */}
            <div className="flex items-center gap-2">
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as LaundrySort)}>
                <SelectTrigger className="h-9 flex-1 rounded-lg text-xs font-medium">
                  <SelectValue placeholder={t("laundryList.sortDistance")}>
                    {sortBy === "distance" ? t("laundryList.sortDistance")
                     : sortBy === "rating" ? t("laundryList.sortRating")
                     : t("laundryList.sortOpen")}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="distance">{t("laundryList.sortDistance")}</SelectItem>
                  <SelectItem value="rating">{t("laundryList.sortRating")}</SelectItem>
                  <SelectItem value="open">{t("laundryList.sortOpen")}</SelectItem>
                </SelectContent>
              </Select>

              <button
                type="button"
                aria-expanded={filtersOpen}
                aria-label={t("laundryList.filtersAriaLabel")}
                onClick={() => setFiltersOpen((v) => !v)}
                className={cn(
                  "flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                  filtersOpen || activeCount > 0
                    ? "border-primary bg-primary/10 text-primary hover:bg-primary/15"
                    : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground",
                )}
              >
                <Filter className="size-3.5" />
                {t("laundryList.filtersButton")}
                {activeCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {activeCount}
                  </span>
                )}
              </button>
            </div>

            {/* Row 2 : collapsible filter chips */}
            {filtersOpen && (
              <div className="space-y-3 pt-1">
                {/* DisponibilitÃ© (RG0034) */}
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    {t("laundryList.availabilitySection")}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <FilterChip
                      id="filter-open-now"
                      label={t("laundryList.openNow")}
                      icon={<Clock className="size-3.5" />}
                      checked={openNow}
                      onChange={setOpenNow}
                    />
                  </div>
                </div>

                {/* Services (RG0032) */}
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    {t("laundryList.servicesSection")}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SERVICE_VALUES.map((opt) => (
                      <FilterChip
                        key={opt.value}
                        id={`filter-svc-${opt.value}`}
                        label={t(opt.tKey)}
                        icon={opt.icon}
                        checked={selectedServices.has(opt.value)}
                        onChange={(on) =>
                          toggleSet(selectedServices, setSelectedServices, opt.value, on)
                        }
                      />
                    ))}
                  </div>
                </div>

                {/* Paiements (RG0033) */}
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    {t("laundryList.paymentsSection")}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {PAYMENT_VALUES.map((opt) => (
                      <FilterChip
                        key={opt.value}
                        id={`filter-pay-${opt.value}`}
                        label={t(opt.tKey)}
                        icon={opt.icon}
                        checked={selectedPayments.has(opt.value)}
                        onChange={(on) =>
                          toggleSet(selectedPayments, setSelectedPayments, opt.value, on)
                        }
                      />
                    ))}
                  </div>
                </div>

                {/* Reset */}
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenNow(false);
                      setSelectedServices(new Set());
                      setSelectedPayments(new Set());
                    }}
                    className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <X className="size-3" />
                    {t("laundryList.resetFilters")}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* List */}
      <div
        data-vaul-no-drag
        className={cn(
          "flex-1 space-y-2 overflow-y-auto overscroll-contain p-3",
          listClassName,
        )}
      >
        {error ? (
          <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
            <WifiOff className="size-8 text-muted-foreground/60" />
            <p className="text-sm text-muted-foreground">
              {t("laundryList.loadError")}
            </p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="text-sm font-medium text-primary underline-offset-2 hover:underline"
              >
                {t("laundryList.retry")}
              </button>
            )}
          </div>
        ) : loading && laundries.length === 0 ? (
          <>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={`skeleton-${i}`} className="h-24 w-full rounded-2xl" />
            ))}
          </>
        ) : visible.length === 0 ? (
          <p className="px-2 py-8 text-center text-sm text-muted-foreground">
            {emptyLabel ?? t("laundryList.empty")}
          </p>
        ) : (
          visible.map((l) => (
            <LaundryCard
              key={l.id}
              name={l.name}
              imageSrc={l.imageSrc}
              provider={l.provider}
              machineCount={l.machineCount}
              dryerCount={l.dryerCount}
              isLive={l.isLive}
              distance={l.distance}
              rating={l.rating}
              ratingCount={l.ratingCount}
              isOpen={l.isOpen}
              closingTime={l.closingTime}
              openingTime={l.openingTime}
              isFavorite={favorites?.has(l.id) ?? false}
              onClick={onSelect ? () => onSelect(l) : undefined}
              onDetailsClick={
                onDetails ? () => onDetails(l) : onSelect ? () => onSelect(l) : undefined
              }
              onFavoriteToggle={
                onFavoriteToggle ? () => onFavoriteToggle(l) : undefined
              }
            />
          ))
        )}
      </div>
    </div>
  );
}
