import { apiFetch } from "./api";

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
}

export interface UpdateProfileData {
  firstName: string;
  lastName: string;
}

export interface ChangePasswordData {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export const profileService = {
  getProfile: async (): Promise<UserProfile> => {
    return apiFetch('/api/user/profile', { method: 'GET' });
  },

  updateProfile: async (data: UpdateProfileData): Promise<UserProfile> => {
    return apiFetch('/api/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  changePassword: async (data: ChangePasswordData) => {
    return apiFetch('/api/user/password', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteAccount: async () => {
    return apiFetch('/api/user/profile', {
      method: 'DELETE',
    });
  },
};
