import type { Media } from "./media";
import type { WeekSchedule } from "@/components/ui/opening-hours";

export interface Laundry {
  id: number;
  name: string;
  address?: string;
  imageSrc?: string;
  machineCount: number;
  dryerCount?: number;
  longitude: number;
  latitude: number;
  distance?: number;
  isOpen?: boolean;
  closingTime?: string;
  openingTime?: string;
  services?: string[];
  paymentMethods?: string[];
  provider?: string;
  phone?: string;
  rating?: number;
  ratingCount?: number;
  isLive?: boolean;
}

export interface LaundryDetail extends Laundry {
  weekSchedule?: WeekSchedule;
}

export type LaundrySort = "distance" | "name" | "rating" | "open";

export interface LaundryActiveFilters {
  openNow?: boolean;
  services?: string[];
  paymentMethods?: string[];
}

export interface FavoriteLaundry {
    id: number;
    name: string;
    medias: Media[];
    services: string[];
    isWiLineReference: boolean;
    distanceMeters?: number;
    equipments: {
        washer: number;
        dryer: number;
    };
}