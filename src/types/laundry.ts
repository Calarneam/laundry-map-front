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

export type SocialLinkType = 'website' | 'facebook' | 'instagram' | 'x' | 'linkedin';

export interface SocialLink {
  type: SocialLinkType;
  url: string;
}

export interface LaundryDetail extends Laundry {
  weekSchedule?: WeekSchedule;
  machines?: MachineInfo[];
  exceptionalClosures?: ExceptionalClosure[];
  socialLinks?: SocialLink[];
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
