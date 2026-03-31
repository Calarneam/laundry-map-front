import { apiFetch } from "./api";
import type {
  User,
  UpdateUserProfilePayload,
  ChangePasswordPayload,
} from "@/types/user";

export const profileService = {
  getProfile: async (): Promise<User> => {
    return apiFetch("/user/profile", { method: "GET" });
  },

  updateProfile: async (data: UpdateUserProfilePayload) => {
    return apiFetch("/user/profile/fullname", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  changePassword: async (data: ChangePasswordPayload) => {
    return apiFetch("/user/profile/password", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  deleteAccount: async () => {
    return apiFetch("/user/profile/", {
      method: "DELETE",
    });
  },
};
