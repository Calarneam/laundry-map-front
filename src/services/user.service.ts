import type { FavoriteLaundry } from "@/types/laundry";
import { apiFetch } from "./api";

export const userService = {
  getFavorites: async (
    latitude: number | null,
    longitude: number | null,
    search?: string,
  ): Promise<FavoriteLaundry[]> => {
    const params = new URLSearchParams();
    if (latitude != null && longitude != null) {
      params.set('latitude', String(latitude));
      params.set('longitude', String(longitude));
    }
    const trimmed = search?.trim();
    if (trimmed) params.set('search', trimmed);
    const query = params.toString();
    const path = query ? `/user/favorites?${query}` : `/user/favorites`;
    return apiFetch(path, { method: "GET" });
  },

  checkFavorite: async (laundromatId: number): Promise<boolean> => {
    try {
      const res: { isFavorite: boolean } = await apiFetch(
        `/user/favorites/${laundromatId}/check`,
        { method: "GET" },
      );
      return res.isFavorite;
    } catch {
      return false;
    }
  },

  addFavorite: async (laundromatId: number): Promise<void> => {
    await apiFetch(`/user/favorites/${laundromatId}`, { method: "POST" });
  },

  removeFavorite: async (laundromatId: number): Promise<void> => {
    await apiFetch(`/user/favorites/${laundromatId}`, { method: "DELETE" });
  },
};
