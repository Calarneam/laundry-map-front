import { apiFetch } from './api';
import type { DateTime } from '@/types/DateTime';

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
};
