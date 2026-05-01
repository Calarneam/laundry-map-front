import { apiFetch } from "./api";

export const userService = {
  getFavorites: async (
    latitude: number,
    longitude: number,
  ): Promise<unknown> => {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
    });
    return apiFetch(`/user/favorites?${params.toString()}`, { method: "GET" });
  },
};