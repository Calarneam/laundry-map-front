import { apiFetch } from './api';
import type { DateTime } from '@/types/DateTime';

export interface AdminStats {
    pendingPros: number;
    pendingLaundries: number;
    reports: number;
}

export interface PendingLaundry {
    id: number;
    establishmentName: string;
    description: string | null;
    addedDate: DateTime | null;
    updatedAt: DateTime | null;
    wiLineReference: string | null;
    isOpenTwentyFourSeven: boolean;
    address: {
        street: string | null;
        zipCode: number | null;
        city: string | null;
        country: string | null;
    } | null;
    professional: {
        id: number | null;
        companyName: string;
        siren: number | null;
        firstName: string;
        lastName: string;
        email: string;
    } | null;
    services: string[];
    machines: {
        id: number;
        type: 'washer' | 'dryer';
        capacity: number;
        price: string;
        duration: number;
    }[];
    openingHours: {
        id: number;
        day: string;
        startTime: string;
        endTime: string;
    }[];
    photos: { id: number; url: string; name: string }[];
}

/** Shape actually returned by `GET /admin/laundries/pending` — professional and
 *  address fields are flattened onto the laundry object instead of nested. */
interface RawPendingLaundry {
    id: number;
    establishmentName: string;
    description?: string | null;
    addedDate: DateTime | null;
    updatedAt: DateTime | null;
    wiLineReference?: string | null;
    isOpenTwentyFourSeven?: boolean;
    contactEmail?: string | null;
    status: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    companyName: string | null;
    siren: number | null;
    professionalId?: number | null;
    street: string | null;
    zipCode: number | null;
    city: string | null;
    country?: string | null;
    services?: string[];
    machines?: PendingLaundry['machines'];
    openingHours?: PendingLaundry['openingHours'];
    photos?: PendingLaundry['photos'];
}

function normalizePendingLaundry(raw: RawPendingLaundry): PendingLaundry {
    const hasProfessional = !!(raw.companyName || raw.firstName || raw.lastName || raw.email);

    return {
        id: raw.id,
        establishmentName: raw.establishmentName,
        description: raw.description ?? null,
        addedDate: raw.addedDate ?? null,
        updatedAt: raw.updatedAt ?? null,
        wiLineReference: raw.wiLineReference ?? null,
        isOpenTwentyFourSeven: raw.isOpenTwentyFourSeven ?? false,
        address: raw.street || raw.zipCode || raw.city
            ? {
                street: raw.street ?? null,
                zipCode: raw.zipCode ?? null,
                city: raw.city ?? null,
                country: raw.country ?? null,
            }
            : null,
        professional: hasProfessional
            ? {
                id: raw.professionalId ?? null,
                companyName: raw.companyName ?? '',
                siren: raw.siren ?? null,
                firstName: raw.firstName ?? '',
                lastName: raw.lastName ?? '',
                email: raw.email ?? '',
            }
            : null,
        services: raw.services ?? [],
        machines: raw.machines ?? [],
        openingHours: raw.openingHours ?? [],
        photos: raw.photos ?? [],
    };
}

export interface ProfessionalPending {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    companyName: string;
    siren: string;
    codeApe: string;
    status: 'pending' | 'validated' | 'refused';
    createdAt: DateTime;
    isNew: boolean;
}

export interface ProfessionalValidationRequest {
    status: 'validated' | 'refused';
    reason: string;
}

export const adminProService = {
    async getPendingProfessionals(): Promise<ProfessionalPending[]> {
        const response = await apiFetch('/admin/pros/pending', {
            method: 'GET',
        });
        return Array.isArray(response) ? response : (response?.data || []);
    },

    async updateProfessionalStatus(
        professionalId: number,
        payload: ProfessionalValidationRequest
    ) {
        return apiFetch(`/admin/pros/${professionalId}/status`, {
            method: 'PATCH',
            body: JSON.stringify(payload),
        });
    },

    async getStats(): Promise<AdminStats> {
        return apiFetch('/admin/stats', { method: 'GET' });
    },

    async getPendingLaundries(): Promise<PendingLaundry[]> {
        const response: RawPendingLaundry[] = await apiFetch('/admin/laundries/pending', { method: 'GET' });
        return (Array.isArray(response) ? response : []).map(normalizePendingLaundry);
    },

    async updateLaundryStatus(laundryId: number, status: 'validated' | 'refused', reason?: string) {
        return apiFetch(`/admin/laundries/${laundryId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status, reason }),
        });
    },
};
