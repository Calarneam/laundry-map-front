import { useEffect, useState } from "react";
import { laundryService, type NearbyParams } from "@/services/laundry.service";
import type { Laundry } from "@/types/laundry";

export interface UseNearbyLaundriesResult {
  laundries: Laundry[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useNearbyLaundries(
  params: NearbyParams = {},
): UseNearbyLaundriesResult {
  const [laundries, setLaundries] = useState<Laundry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const { latitude, longitude, radius, limit, query, services, paymentMethods, openNow } = params;

  // Sort arrays for stable dependency comparison — different order same values must not re-fetch
  const servicesDep = [...(services ?? [])].sort().join(",");
  const paymentMethodsDep = [...(paymentMethods ?? [])].sort().join(",");

  useEffect(() => {
    const controller = new AbortController();

    laundryService
      .getNearby({
        latitude, longitude, radius, limit, query,
        services, paymentMethods, openNow,
        signal: controller.signal,
      })
      .then((data) => {
        setLaundries(data);
        setError(null);
        setLoading(false);
      })
      .catch((err: Error) => {
        if (err.name !== "AbortError") {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => { controller.abort(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latitude, longitude, radius, limit, query, servicesDep, paymentMethodsDep, openNow, tick]);

  return { laundries, loading, error, refetch: () => setTick((t) => t + 1) };
}
