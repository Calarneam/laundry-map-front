import { useEffect, useState } from "react";

export type GeoStatus = "pending" | "granted" | "denied" | "unavailable";

export interface UserCoords {
  longitude: number;
  latitude: number;
}

export function useGeolocation(): { status: GeoStatus; coords: UserCoords | null } {
  const [status, setStatus] = useState<GeoStatus>("pending");
  const [coords, setCoords] = useState<UserCoords | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setStatus("unavailable");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ longitude: pos.coords.longitude, latitude: pos.coords.latitude });
        setStatus("granted");
      },
      () => setStatus("denied"),
      { timeout: 8000 },
    );
  }, []);

  return { status, coords };
}
