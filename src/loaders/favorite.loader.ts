import { userService } from "@/services/user.service";

function getCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
}

export async function favoriteLoader() {
  try {
    const position = await getCurrentPosition();
    return (
      (await userService.getFavorites(
        position.coords.latitude,
        position.coords.longitude,
      )) ?? []
    );
  } catch {
    return (await userService.getFavorites(null, null)) ?? [];
  }
}