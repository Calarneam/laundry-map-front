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
    addedDate: string | null;
    updatedAt: string | null;
    address: { street: string | null; zipCode: number | null; city: string | null } | null;
    professional: {
        id: number;
        companyName: string;
        siren: string;
        firstName: string;
        lastName: string;
        email: string;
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
        return apiFetch('/admin/laundries/pending', { method: 'GET' });
    },

    async updateLaundryStatus(laundryId: number, status: 'validated' | 'refused', reason?: string) {
        return apiFetch(`/admin/laundries/${laundryId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status, reason }),
        });
    },
};
