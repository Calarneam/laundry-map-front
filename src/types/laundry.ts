import type { Media } from "./media";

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