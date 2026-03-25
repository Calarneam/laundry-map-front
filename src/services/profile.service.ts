import { apiFetch } from "./api";
import type { User, UpdateUserProfileDTO, ChangePasswordDTO } from "@/types/user";


export const profileService = {
  getProfile: async (): Promise<User> => {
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
    return apiFetch('/user/profile/', {
      method: 'DELETE',
    });
  },
};
