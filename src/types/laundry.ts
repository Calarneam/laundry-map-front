import type { Media } from "./media";
import type { WeekSchedule } from "@/components/ui/opening-hours";
import type { MachineStatus } from "@/components/ui/machine-badge";

export interface MachineInfo {
  type: 'washer' | 'dryer';
  status?: MachineStatus;
  capacity?: number;
  price?: string;
  duration?: number;
}

export interface Laundry {
  id: number;
  name: string;
  address?: string;
  city?: string;
  description?: string;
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
  socialLinks?: SocialLink[];
}

export interface ExceptionalClosure {
  id: number;
  type: 'full_closure' | 'modified_hours';
  startDate: string;
  endDate: string;
  reason: string | null;
  openingHours: Array<{
    id?: number;
    day: string;
    startTime: string;
    endTime: string;
  }>;
}

export interface LaundryDetail extends Laundry {
  weekSchedule?: WeekSchedule;
  machines?: MachineInfo[];
  exceptionalClosures?: ExceptionalClosure[];
}

export interface SocialLink {
  id?: number;
  type: string;
  label?: string;
  url: string;
}

export interface SocialLinkType {
  id: number;
  code: string;
  label: string;
  validationRegex: string;
}

export type LaundrySort = "distance" | "name" | "rating";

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
