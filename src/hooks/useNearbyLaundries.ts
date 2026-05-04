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

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    laundryService
      .getNearby({ latitude, longitude, radius, limit, query, services, paymentMethods, openNow })
      .then((data) => { if (!cancelled) setLaundries(data); })
      .catch((err: Error) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latitude, longitude, radius, limit, query, services?.join(","), paymentMethods?.join(","), openNow, tick]);

  return { laundries, loading, error, refetch: () => setTick((t) => t + 1) };
}
