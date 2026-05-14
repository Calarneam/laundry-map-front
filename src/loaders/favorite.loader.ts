import { userService } from "@/services/user.service";
import type { FavoriteLaundry } from "@/types/laundry";

export interface FavoriteLoaderData {
  laundries: FavoriteLaundry[];
  coords: { latitude: number; longitude: number } | null;
}

function getCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      timeout: 5000,
    });
  });
}

export async function favoriteLoader(): Promise<FavoriteLoaderData> {
  try {
    const position = await getCurrentPosition();
    const { latitude, longitude } = position.coords;
    const laundries = (await userService.getFavorites(latitude, longitude)) ?? [];
    return { laundries, coords: { latitude, longitude } };
  } catch {
    const laundries = (await userService.getFavorites(null, null)) ?? [];
    return { laundries, coords: null };
  }
}
