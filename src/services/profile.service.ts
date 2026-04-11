import { apiFetch, API_BASE_URL } from "./api";
import type { User, UpdateUserProfilePayload, ChangePasswordPayload } from "@/types/user";


export const profileService = {
  uploadAvatar: async (file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);
    const response = await fetch(`${API_BASE_URL}/user/profile/avatar`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Upload failed');
    }
    return response.json();
  },

  getProfile: async (): Promise<User> => {
    return apiFetch('/user/profile', { method: 'GET' });
  },

  updateProfile: async (data: UpdateUserProfilePayload) => {
    return apiFetch('/user/profile/fullname', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  changePassword: async (data: ChangePasswordPayload) => {
    return apiFetch('/user/profile/password', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  setPassword: async (newPassword: string) => {
    return apiFetch('/user/profile/set-password', {
      method: 'PATCH',
      body: JSON.stringify({ newPassword }),
    });
  },

  deleteAccount: async () => {
    return apiFetch('/user/profile/', {
      method: 'DELETE',
    });
  },
};
