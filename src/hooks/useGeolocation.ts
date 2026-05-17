import { useEffect, useState } from "react";

export type GeoStatus = "pending" | "granted" | "denied" | "unavailable";

export interface UserCoords {
  longitude: number;
  latitude: number;
}

export function useGeolocation(): { status: GeoStatus; coords: UserCoords | null } {
  const [status, setStatus] = useState<GeoStatus>(
    () => ("geolocation" in navigator ? "pending" : "unavailable"),
  );
  const [coords, setCoords] = useState<UserCoords | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    let mounted = true;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (mounted) {
          setCoords({ longitude: pos.coords.longitude, latitude: pos.coords.latitude });
          setStatus("granted");
        }
      },
      () => {
        if (mounted) setStatus("denied");
      },
      { timeout: 8000 },
    );
    return () => {
      mounted = false;
    };
  }, []);

  return { status, coords };
}
