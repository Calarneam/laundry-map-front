export interface Laundry {
  id: string | number;
  name: string;
  address?: string;
  imageSrc?: string;
  /** Distance from user in km */
  distance?: number;
  /** Number of washing machines available */
  machineCount?: number;
  /** Number of dryers available */
  dryerCount?: number;
  /** Real-time availability indicator */
  isLive?: boolean;
  /** Wheelchair accessible */
  accessible?: boolean;
  /** Currently open */
  isOpen?: boolean;
  /** Opening hours summary, e.g. "06h30-22h" */
  hoursSummary?: string;
  /** Closing time displayed when open, e.g. "23:00" */
  closingTime?: string;
  /** Opening time displayed when closed, e.g. "07:00" */
  openingTime?: string;
  /** Average rating 0-5 */
  rating?: number;
  /** Number of reviews behind the rating */
  ratingCount?: number;
  /** Provider/network badge, e.g. "WI-LINE" */
  provider?: string;
  /** Geo coordinates */
  longitude?: number;
  latitude?: number;
  /** Services disponibles (Wi-Fi, Parking, Lessive…) */
  services?: string[];
  /** Moyens de paiement acceptés */
  paymentMethods?: string[];
}

export type LaundrySort = "distance" | "rating" | "open";
export type LaundryFilter = "all" | "laundromat" | "dry-clean";

export interface LaundryActiveFilters {
  openNow?: boolean;
  services?: string[];
  paymentMethods?: string[];
}

export interface LaundryDetail extends Laundry {
  phone?: string;
  weekSchedule?: import("@/components/ui/opening-hours").WeekSchedule;
}
