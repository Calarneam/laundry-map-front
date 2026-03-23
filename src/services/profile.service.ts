import { apiFetch } from "./api";
import type { IUser, UpdateUserProfileDTO } from "@/types/user";

export interface ChangePasswordDTO {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export const profileService = {
  getProfile: async (): Promise<IUser> => {
    return apiFetch('/api/user/profile', { method: 'GET' });
  },

  updateProfile: async (data: UpdateUserProfileDTO): Promise<IUser> => {
    return apiFetch('/api/user/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  changePassword: async (data: ChangePasswordDTO) => {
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
