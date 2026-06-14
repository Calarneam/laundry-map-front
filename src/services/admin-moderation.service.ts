import { apiFetch } from './api';

export interface Report {
    id: number;
    rating: {
        id: number;
        comment: string;
        score: number;
        author: {
            id: number;
            firstName: string;
            lastName: string;
            email: string;
        };
        laundry: {
            id: number;
            name: string;
        };
    };
    reason: string;
    reportCount: number;
    createdAt: string;
}

export interface BlacklistWord {
    id: number;
    word: string;
    createdAt: string;
}

export type BanType = 'temporary' | 'permanent';

export const adminModerationService = {
    async getReports(): Promise<Report[]> {
        try {
            const response = await apiFetch('/admin/reports', { method: 'GET' });
            return Array.isArray(response) ? response : (response?.data ?? []);
        } catch {
            return [];
        }
    },

    async deleteRating(ratingId: number, reason: string): Promise<void> {
        await apiFetch(`/admin/ratings/${ratingId}`, {
            method: 'DELETE',
            body: JSON.stringify({ reason }),
        });
    },

    async keepRating(reportId: number): Promise<void> {
        await apiFetch(`/admin/reports/${reportId}/dismiss`, {
            method: 'POST',
        });
    },

    async banUser(userId: number, type: BanType, reason: string): Promise<void> {
        await apiFetch(`/admin/users/${userId}/ban`, {
            method: 'POST',
            body: JSON.stringify({ type, reason }),
        });
    },

    async getBlacklist(): Promise<BlacklistWord[]> {
        try {
            const response = await apiFetch('/admin/blacklist', { method: 'GET' });
            return Array.isArray(response) ? response : (response?.data ?? []);
        } catch {
            return [];
        }
    },

    async addBlacklistWord(word: string): Promise<BlacklistWord> {
        return apiFetch('/admin/blacklist', {
            method: 'POST',
            body: JSON.stringify({ word }),
        });
    },

    async deleteBlacklistWord(id: number): Promise<void> {
        await apiFetch(`/admin/blacklist/${id}`, { method: 'DELETE' });
    },
};
