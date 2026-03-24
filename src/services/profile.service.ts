import { apiFetch } from "./api";
import type { IUser, UpdateUserProfileDTO } from "@/types/user";

export interface ChangePasswordDTO {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export const profileService = {
  getProfile: async (): Promise<IUser> => {
    return apiFetch('/user/profile', { method: 'GET' });
  },

  updateProfile: async (data: UpdateUserProfileDTO) => {
    return apiFetch('/user/profile/fullname', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  changePassword: async (data: ChangePasswordDTO) => {
    return apiFetch('/user/profile/password', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  deleteAccount: async () => {
    return apiFetch('/api/user/profile', {
      method: 'DELETE',
    });
  },
};
