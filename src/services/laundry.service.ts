import { apiFetch, resolveMediaUrl } from "./api";
import type { Laundry, LaundryDetail, ExceptionalClosure, SocialLink } from "@/types/laundry";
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
  /** User's actual position — used to compute real distance (not bbox center) */
  userLat?: number;
  userLng?: number;
  signal?: AbortSignal;
}

// ── Backend shapes ───────────────────────────────────────────────────────────

const DAY_NAME_TO_JS: Record<string, number> = {
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
  thursday: 4, friday: 5, saturday: 6,
};

interface BackendOpeningHour {
  day: string;
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
}

/** Shape returned by GET /laundromat/search */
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
  averageRating?: number;
}

/** Shape returned by GET /laundromat/{id} */
interface BackendLaundryDetail {
  id: number;
  establishmentName: string;
  description?: string;
  wiLineReference?: string | null;
  address?: {
    fullAddress?: string;
    city?: string;
  } | null;
  equipments: Array<{
    type: 'washer' | 'dryer' | string;
    capacity?: number | null;
    price?: number | string | null;
    duration?: number | null;
    outOfOrder?: boolean;
  }>;
  services?: string[];
  openingHours: BackendOpeningHour[];
  paymentMethods?: string[];
  photos?: Array<{ id: number; url: string }>;
  ratings?: Array<{ id: number; rating: number; comment?: string; createdAt: string }>;
  averageRating?: number;
  ratingsCount?: number;
  isWiLineSynced?: boolean;
  exceptionalClosures?: Array<{
    id: number;
    type: 'full_closure' | 'modified_hours';
    startDate: string;
    endDate: string;
    reason: string | null;
    openingHours: BackendOpeningHour[];
  }>;
  // WiLine optional
  phone?: string;
  contactPhone?: string;
  logoUrl?: string;
  socialLinks?: Array<{ type: string; url: string }>;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Haversine distance in km between two GPS points (rounded to 1 decimal).
 */
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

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

/**
 * Maps the detail endpoint response (different shape than search) to LaundryDetail.
 * Preserves coordinates from the existing Laundry (not returned by the detail endpoint).
 */
function mapBackendLaundryDetail(b: BackendLaundryDetail, existing?: Laundry | null): LaundryDetail {
  const { isOpen, closingTime, openingTime } = computeOpenStatus(b.openingHours ?? []);

  const washerCount = (b.equipments ?? []).filter((e) => e.type === 'washer').length;
  const dryerCount  = (b.equipments ?? []).filter((e) => e.type === 'dryer').length;

  const ratings = b.ratings ?? [];
  const calculatedAverage = ratings.length > 0
    ? Math.round((ratings.reduce((s, r) => s + r.rating, 0) / ratings.length) * 10) / 10
    : undefined;
  const averageRating = b.averageRating ?? calculatedAverage;

  const firstPhoto = b.photos?.[0]?.url;
  const imageSrc = b.logoUrl
    ? resolveMediaUrl(b.logoUrl)
    : firstPhoto
      ? resolveMediaUrl(firstPhoto)
      : existing?.imageSrc;

  return {
    id: b.id,
    name: b.establishmentName,
    address: b.address?.fullAddress ?? existing?.address,
    city: b.address?.city ?? existing?.city,
    description: b.description ?? existing?.description,
    imageSrc,
    machineCount: washerCount || existing?.machineCount || 0,
    dryerCount: dryerCount || existing?.dryerCount,
    // Coordinates not returned by detail endpoint — preserve from search result
    longitude: existing?.longitude ?? 0,
    latitude:  existing?.latitude  ?? 0,
    distance:  existing?.distance,
    isOpen,
    closingTime,
    openingTime,
    isLive: b.isWiLineSynced ?? false,
    services:       b.services       ?? existing?.services,
    paymentMethods: b.paymentMethods ?? existing?.paymentMethods,
    phone:          b.phone ?? b.contactPhone,
    rating:         averageRating ?? existing?.rating,
    ratingCount:    b.ratingsCount ?? (ratings.length > 0 ? ratings.length : existing?.ratingCount),
    weekSchedule:   toWeekSchedule(b.openingHours ?? []),
    machines: (b.equipments ?? [])
      .filter((e): e is typeof e & { type: 'washer' | 'dryer' } =>
        e.type === 'washer' || e.type === 'dryer'
      )
      .map((e) => ({
        type: e.type as 'washer' | 'dryer',
        status: e.outOfOrder ? ('broken' as const) : ('available' as const),
        capacity: e.capacity ?? undefined,
        price: e.price != null ? String(e.price) : undefined,
        duration: e.duration ?? undefined,
      })),
    exceptionalClosures: b.exceptionalClosures?.map((c): ExceptionalClosure => ({
      id: c.id,
      type: c.type,
      startDate: c.startDate,
      endDate: c.endDate,
      reason: c.reason,
      openingHours: c.openingHours ?? [],
    })),
    socialLinks: (b.socialLinks ?? []) as SocialLink[],
  };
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

function mapBackendLaundry(
  b: BackendLaundry,
  userLat?: number,
  userLng?: number,
): Laundry {
  const [longitude, latitude] = b.position.coordinates;
  const { isOpen, closingTime, openingTime } = computeOpenStatus(
    b.openingHours ?? [],
  );

  // Prefer real distance from user position; fall back to bbox-center distance from backend
  const distance =
    userLat != null && userLng != null
      ? haversineKm(userLat, userLng, latitude, longitude)
      : b.distanceMeters != null
        ? Math.round((b.distanceMeters / 1000) * 10) / 10
        : undefined;

  return {
    id: b.id,
    name: b.name,
    address: b.address,
    imageSrc: b.image ? resolveMediaUrl(b.image) : undefined,
    machineCount: b.machineCount,
    longitude,
    latitude,
    distance,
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
      query, services, paymentMethods, openNow,
      userLat, userLng,
      signal,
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
    services?.forEach((s) => search.append("services[]", s));
    paymentMethods?.forEach((pm) => search.append("paymentMethods[]", pm));

    const data: BackendLaundry[] = await apiFetch(`/laundromat/search?${search}`, { signal });
    if (!Array.isArray(data)) {
      return [];
    }

    const laundries = data.map((b) => mapBackendLaundry(b, userLat, userLng));
    return openNow ? laundries.filter((laundry) => laundry.isOpen) : laundries;
  },

  getById: async (id: number, existing?: Laundry | null): Promise<LaundryDetail> => {
    const data: BackendLaundryDetail = await apiFetch(`/laundromat/${id}`);
    return mapBackendLaundryDetail(data, existing);
  },
};
