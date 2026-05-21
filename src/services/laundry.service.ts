import { apiFetch, STORAGE_BASE_URL } from "./api";
import type { Laundry, LaundryDetail } from "@/types/laundry";
import type { WeekSchedule } from "@/components/ui/opening-hours";

export interface NearbyParams {
  swLat?: number;
  swLng?: number;
  neLat?: number;
  neLng?: number;
  /** Max results (default: 50) */
  limit?: number;
  /** Text search sent to backend */
  query?: string;
  /** Filter by service names sent to API */
  services?: string[];
  /** Filter by payment method names sent to API */
  paymentMethods?: string[];
  /** Backend filter: only return laundries currently open */
  openNow?: boolean;
  signal?: AbortSignal;
}

// ── Backend shape ────────────────────────────────────────────────────────────

const DAY_NAME_TO_JS: Record<string, number> = {
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
  thursday: 4, friday: 5, saturday: 6,
};

interface BackendOpeningHour {
  day: string;
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
}

interface BackendLaundry {
  id: number;
  name: string;
  machineCount: number;
  openingHours: BackendOpeningHour[];
  position: GeoJSON.Point;
  address: string;
  image?: string;
  distanceMeters?: number;
  services?: string[];
  paymentMethods?: string[];
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function computeOpenStatus(hours: BackendOpeningHour[]): {
  isOpen: boolean;
  closingTime?: string;
  openingTime?: string;
} {
  const now = new Date();
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();

  const todaySlots = hours.filter(
    (h) => (DAY_NAME_TO_JS[h.day.toLowerCase()] ?? -1) === day,
  );

  for (const slot of todaySlots) {
    const [sh, sm] = slot.startTime.split(":").map(Number);
    const [eh, em] = slot.endTime.split(":").map(Number);
    if (mins >= sh * 60 + sm && mins < eh * 60 + em) {
      return { isOpen: true, closingTime: slot.endTime };
    }
  }

  const nextSlot = todaySlots.find((h) => {
    const [sh, sm] = h.startTime.split(":").map(Number);
    return sh * 60 + sm > mins;
  });

  return { isOpen: false, openingTime: nextSlot?.startTime };
}

function toWeekSchedule(hours: BackendOpeningHour[]): WeekSchedule {
  const schedule: WeekSchedule = {};
  for (const h of hours) {
    const day = DAY_NAME_TO_JS[h.day.toLowerCase()];
    if (day != null) {
      (schedule as Record<number, { open: string; close: string }>)[day] = {
        open: h.startTime,
        close: h.endTime,
      };
    }
  }
  return schedule;
}

function mapBackendLaundry(b: BackendLaundry): Laundry {
  const [longitude, latitude] = b.position.coordinates;
  const { isOpen, closingTime, openingTime } = computeOpenStatus(
    b.openingHours ?? [],
  );
  return {
    id: b.id,
    name: b.name,
    address: b.address,
    imageSrc: b.image ? `${STORAGE_BASE_URL}${b.image}` : undefined,
    machineCount: b.machineCount,
    longitude,
    latitude,
    distance:
      b.distanceMeters != null
        ? Math.round((b.distanceMeters / 1000) * 10) / 10
        : undefined,
    isOpen,
    closingTime,
    openingTime,
    services: b.services,
    paymentMethods: b.paymentMethods,
  };
}

// ── Service ───────────────────────────────────────────────────────────────────

export const laundryService = {
  getNearby: async (params: NearbyParams = {}): Promise<Laundry[]> => {
    const {
      swLat, swLng, neLat, neLng, limit = 50,
      query, services, paymentMethods, openNow, signal,
    } = params;

    if (swLat == null || swLng == null || neLat == null || neLng == null) {
      return [];
    }

    const search = new URLSearchParams({
      southWestLatitude: String(swLat),
      southWestLongitude: String(swLng),
      northEastLatitude: String(neLat),
      northEastLongitude: String(neLng),
      limit: String(limit),
    });
    if (query?.trim()) search.set("query", query.trim());
    if (openNow) search.set("openNow", "1");
    services?.forEach((s) => search.append("services[]", s));
    paymentMethods?.forEach((pm) => search.append("paymentMethods[]", pm));

    const data: BackendLaundry[] = await apiFetch(`/laundromat/search?${search}`, { signal });
    return Array.isArray(data) ? data.map(mapBackendLaundry) : [];
  },

  getById: async (id: number): Promise<LaundryDetail> => {
    const data: BackendLaundry = await apiFetch(`/laundromat/${id}`);
    const base = mapBackendLaundry(data);
    return { ...base, weekSchedule: toWeekSchedule(data.openingHours ?? []) };
  },
};
