import { apiFetch, STORAGE_BASE_URL } from "./api";
import type { Laundry, LaundryDetail } from "@/types/laundry";
import type { WeekSchedule } from "@/components/ui/opening-hours";

export interface NearbyParams {
  longitude?: number;
  latitude?: number;
  /** Search radius in meters (default: 5000) */
  radius?: number;
  /** Max results (default: 50) */
  limit?: number;
  /** Client-side fuzzy text filter */
  query?: string;
  /** Filter by service names sent to API (e.g. "Wi-Fi", "Parking", "Lessive") */
  services?: string[];
  /** Filter by payment method names sent to API */
  paymentMethods?: string[];
  /** Client-side filter: only return laundries currently open */
  openNow?: boolean;
}

// ── Backend shape ────────────────────────────────────────────────────────────

// Backend sends day as lowercase English name ("monday", "tuesday", etc.)
const DAY_NAME_TO_JS: Record<string, number> = {
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
  thursday: 4, friday: 5, saturday: 6,
};

interface BackendOpeningHour {
  day: string;       // "monday" | "tuesday" | …
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
}

interface BackendLaundry {
  id: number;
  name: string;
  machineCount: number;
  openingHours: BackendOpeningHour[];
  position: GeoJSON.Point; // coordinates: [lng, lat]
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

// ── Mock fallback ─────────────────────────────────────────────────────────────

// Fixtures are located in Senlis, France (49.2083, 2.5875)
const MOCK_LAUNDRIES: Laundry[] = [
  {
    id: "1",
    name: "Laverie Express Paris 13",
    address: "12 rue de la Soie, 75013 Paris",
    machineCount: 4,
    dryerCount: 3,
    isLive: true,
    distance: 0.5,
    isOpen: true,
    closingTime: "20:00",
    provider: "WI-LINE",
    longitude: 2.3772,
    latitude: 48.8323,
  },
  {
    id: "2",
    name: "Laverie du Centre",
    address: "Place de la République, Senlis",
    machineCount: 8,
    dryerCount: 4,
    isLive: true,
    distance: 0.3,
    isOpen: true,
    closingTime: "20:00",
    provider: "WI-LINE",
    longitude: 2.5875,
    latitude: 49.2083,
  },
  {
    id: "3",
    name: "Laverie de la Gare",
    address: "Rue de la Gare, Senlis",
    machineCount: 6,
    dryerCount: 2,
    isLive: false,
    distance: 0.8,
    isOpen: false,
    openingTime: "08:00",
    longitude: 2.5910,
    latitude: 49.2065,
  },
];

// ── Service ───────────────────────────────────────────────────────────────────

function normalizeStr(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

function fuzzyScore(haystack: string, needle: string): number {
  const h = normalizeStr(haystack);
  const n = normalizeStr(needle);
  if (h.includes(n)) return 1;
  // Subsequence scoring: tolerant to missing/transposed chars
  let matches = 0;
  let hi = 0;
  for (const c of n) {
    const idx = h.indexOf(c, hi);
    if (idx !== -1) { matches++; hi = idx + 1; }
  }
  return matches / n.length;
}

function clientFilter(laundries: Laundry[], query: string): Laundry[] {
  const q = query.trim();
  if (!q) return laundries;
  return laundries
    .map((l) => ({
      l,
      score: Math.max(fuzzyScore(l.name, q), fuzzyScore(l.address ?? "", q)),
    }))
    .filter(({ score }) => score >= 0.6)
    .sort((a, b) => b.score - a.score)
    .map(({ l }) => l);
}

export const laundryService = {
  getNearby: async (params: NearbyParams = {}): Promise<Laundry[]> => {
    const {
      latitude, longitude, radius = 5000, limit = 50,
      query = "", services, paymentMethods, openNow,
    } = params;

    let results: Laundry[];

    if (latitude == null || longitude == null) {
      results = clientFilter(MOCK_LAUNDRIES, query);
    } else {
      const search = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        radius: String(radius),
        limit: String(limit),
      });
      services?.forEach((s) => search.append("services[]", s));
      paymentMethods?.forEach((pm) => search.append("paymentMethods[]", pm));

      try {
        const data: BackendLaundry[] = await apiFetch(
          `/laundromat/search?${search}`,
        );
        const mapped = Array.isArray(data) ? data.map(mapBackendLaundry) : [];
        results = clientFilter(mapped, query);
      } catch {
        results = clientFilter(MOCK_LAUNDRIES, query);
      }
    }

    if (openNow) results = results.filter((l) => l.isOpen === true);
    return results;
  },

  getById: async (id: string | number): Promise<LaundryDetail> => {
    try {
      const data: BackendLaundry = await apiFetch(`/laundromat/${id}`);
      const base = mapBackendLaundry(data);
      return { ...base, weekSchedule: toWeekSchedule(data.openingHours ?? []) };
    } catch {
      const mock = MOCK_LAUNDRIES.find((l) => String(l.id) === String(id));
      return mock ?? MOCK_LAUNDRIES[0];
    }
  },
};
