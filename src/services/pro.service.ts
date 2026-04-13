import { apiFetch, API_BASE_URL } from "./api";

/** État des actions de fermeture exceptionnelle sur la carte pro (UI / API optionnelle). */
export type ClosureState = "none" | "active" | "disabled";

export interface ProLaundry {
  id: number;
  establishmentName: string;
  description: string | null;
  contactEmail: string | null;
  wiLineReference: number | null;
  status: "pending" | "validated" | "refused";
  address: {
    street: string | null;
    zipCode: number | null;
    city: string | null;
    country: string | null;
    fullAddress: string | null;
  } | null;
  addedDate: string | null;
  updatedAt: string | null;
  services: string[];
  machines: {
    id: number;
    name: string;
    type: "washer" | "dryer";
    capacity: number;
    price: string;
    duration: number;
    equipmentReference: number | null;
  }[];
  openingHours: {
    id: number;
    day: string;
    startTime: string;
    endTime: string;
  }[];
  isOpenTwentyFourSeven: boolean;
  photos: { id: number; url: string; name: string; description: string }[];
  /** Agrégats d’avis si renvoyés par l’API */
  rating?: number;
  reviewCount?: number;
  /** Bannière de fermeture exceptionnelle (affichage carte) */
  closureBanner?: string;
  closureState?: ClosureState;
}

export interface CreateLaundryPayload {
  establishmentName: string;
  description: string;
  street: string;
  zipCode: string;
  city: string;
  country?: string;
  contactEmail?: string;
  wiLineClientCode?: string;
  services: string[];
  machines: { type: string; capacity: number; price: number; duration: number }[];
  openingHours: { day: string; startTime: string; endTime: string }[];
  isOpenTwentyFourSeven: boolean;
}

export interface ExceptionalClosure {
  id: number;
  startDate: string;
  endDate: string;
  reason: string | null;
}

export const proService = {
  listLaundries: (): Promise<ProLaundry[]> =>
    apiFetch("/pro/laundries", { method: "GET" }),

  getLaundry: (id: number): Promise<ProLaundry> =>
    apiFetch(`/pro/laundries/${id}`, { method: "GET" }),

  deleteLaundry: (id: number): Promise<{ message: string }> =>
    apiFetch(`/pro/laundries/${id}`, { method: "DELETE" }),

  listExceptionalClosures: (id: number): Promise<ExceptionalClosure[]> =>
    apiFetch(`/pro/laundries/${id}/exceptional-closures`, { method: "GET" }),

  createExceptionalClosure: (id: number, payload: { startDate: string; endDate: string; reason?: string }): Promise<ExceptionalClosure> =>
    apiFetch(`/pro/laundries/${id}/exceptional-closures`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteExceptionalClosure: (laundryId: number, closureId: number): Promise<{ message: string }> =>
    apiFetch(`/pro/laundries/${laundryId}/exceptional-closures/${closureId}`, { method: "DELETE" }),

  createLaundry: async (payload: CreateLaundryPayload, photos: File[]): Promise<{ message: string; laundry: ProLaundry }> => {
    if (photos.length === 0) {
      return apiFetch("/pro/laundries", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }

    const formData = new FormData();
    formData.append("data", JSON.stringify(payload));
    photos.forEach((photo) => formData.append("photos[]", photo));

    const response = await fetch(`${API_BASE_URL}/pro/laundries`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
      body: formData,
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  updateLaundry: async (id: number, payload: CreateLaundryPayload, photos: File[]): Promise<{ message: string; laundry: ProLaundry }> => {
    if (photos.length === 0) {
      return apiFetch(`/pro/laundries/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    }

    const formData = new FormData();
    formData.append("data", JSON.stringify(payload));
    photos.forEach((photo) => formData.append("photos[]", photo));

    const response = await fetch(`${API_BASE_URL}/pro/laundries/${id}`, {
      method: "PUT",
      credentials: "include",
      headers: { Accept: "application/json" },
      body: formData,
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  },
};