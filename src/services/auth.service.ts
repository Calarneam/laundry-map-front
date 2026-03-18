import { apiFetch } from "./api";
import type { IRegisterFormData } from "@/pages/auth/RegisterUser";

export const authService = {
  registerUser: async (userData: IRegisterFormData) => {
    return apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
}