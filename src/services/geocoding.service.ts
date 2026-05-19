export interface GeocodingSuggestion {
  street: string;
  zipCode: string;
  city: string;
  displayName: string;
  latitude: number;
  longitude: number;
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    road?: string;
    house_number?: string;
    postcode?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
  };
}

const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org/search";

function mapResult(result: NominatimResult): GeocodingSuggestion | null {
  const latitude = Number.parseFloat(result.lat);
  const longitude = Number.parseFloat(result.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }

  const streetParts = [result.address?.house_number, result.address?.road]
    .filter((value): value is string => Boolean(value && value.trim()))
    .map((value) => value.trim());

  const street = streetParts.join(" ").trim();
  const zipCode = (result.address?.postcode ?? "").trim();
  const city = (
    result.address?.city
    ?? result.address?.town
    ?? result.address?.village
    ?? result.address?.municipality
    ?? ""
  ).trim();

  return {
    street,
    zipCode,
    city,
    displayName: result.display_name,
    latitude,
    longitude,
  };
}

async function fetchSuggestions(query: string, signal?: AbortSignal): Promise<GeocodingSuggestion[]> {
  const search = new URLSearchParams({
    q: query,
    format: "json",
    limit: "5",
    addressdetails: "1",
    countrycodes: "fr",
  });

  const response = await fetch(`${NOMINATIM_BASE_URL}?${search.toString()}`, {
    headers: { "Accept-Language": "fr" },
    signal,
  });

  if (!response.ok) {
    throw new Error("GEOCODING_FAILED");
  }

  const data: NominatimResult[] = await response.json();
  return data
    .map(mapResult)
    .filter((value): value is GeocodingSuggestion => value !== null);
}

export const geocodingService = {
  autocompleteAddress: async (query: string, signal?: AbortSignal): Promise<GeocodingSuggestion[]> => {
    const cleanedQuery = query.trim();
    if (!cleanedQuery) return [];
    return fetchSuggestions(cleanedQuery, signal);
  },

  geocodeAddress: async (fullAddress: string, signal?: AbortSignal): Promise<GeocodingSuggestion | null> => {
    const results = await fetchSuggestions(fullAddress.trim(), signal);
    return results[0] ?? null;
  },
};
