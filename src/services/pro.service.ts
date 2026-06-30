import { apiFetch, API_BASE_URL } from "./api";
import type { SocialLink } from "@/types/laundry";

export interface ProLaundry {
  id: number;
  establishmentName: string;
  description: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  wiLineReference: string | null;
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
  paymentMethods: string[];
  machines: {
    id: number;
    name: string;
    nameTranslationParams?: {
      capacity?: number;
    };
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
  socialLinks: SocialLink[];
}

export interface CreateLaundryPayload {
  establishmentName: string;
  description: string;
  street: string;
  zipCode: string;
  city: string;
  latitude?: number;
  longitude?: number;
  country?: string;
  contactEmail?: string;
  contactPhone?: string;
  wiLineClientCode?: string;
  services: string[];
  paymentMethods: string[];
  machines: { type: string; capacity: number; price: number; duration: number }[];
  openingHours: { day: string; startTime: string; endTime: string }[];
  isOpenTwentyFourSeven: boolean;
  socialLinks?: Array<{ type: string; url: string }>;
  keepPhotoIds?: number[];
}

export interface WiLineDetailsResponse {
  serial: string;
  details: {
    establishmentName: string;
    street: string;
    zipCode: string;
    city: string;
    country: string;
  };
  machines: { type: "washer" | "dryer"; capacity: number; price: number; duration: number; equipmentReference: number | null }[];
  warnings: string[];
}

export interface ExceptionalClosure {
  id: number;
  type: "full_closure" | "modified_hours";
  startDate: string;
  endDate: string;
  reason: string | null;
  openingHours: Array<{
    id?: number;
    day: string;
    startTime: string;
    endTime: string;
  }>;
}

export interface ExceptionalClosurePayload {
  type: "full_closure" | "modified_hours";
  startDate: string;
  endDate: string;
  reason?: string;
  openingHours?: Array<{
    day: string;
    startTime: string;
    endTime: string;
  }>;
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

  createExceptionalClosure: (id: number, payload: ExceptionalClosurePayload): Promise<ExceptionalClosure> =>
    apiFetch(`/pro/laundries/${id}/exceptional-closures`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteExceptionalClosure: (laundryId: number, closureId: number): Promise<{ message: string }> =>
    apiFetch(`/pro/laundries/${laundryId}/exceptional-closures/${closureId}`, { method: "DELETE" }),

  fetchWiLineDetails: (serial: string): Promise<WiLineDetailsResponse> =>
    apiFetch(`/pro/laundries/wiline/${encodeURIComponent(serial)}`, { method: "GET" }),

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

  updateLaundry: async (id: number, payload: CreateLaundryPayload, newPhotos: File[], keepPhotoIds?: number[]): Promise<{ message: string; laundry: ProLaundry }> => {
    const hasPhotoChanges = newPhotos.length > 0 || keepPhotoIds !== undefined;

    if (!hasPhotoChanges) {
      return apiFetch(`/pro/laundries/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    }

    const payloadWithKeep = keepPhotoIds !== undefined ? { ...payload, keepPhotoIds } : payload;
    const formData = new FormData();
    formData.append("data", JSON.stringify(payloadWithKeep));
    newPhotos.forEach((photo) => formData.append("photos[]", photo));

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
