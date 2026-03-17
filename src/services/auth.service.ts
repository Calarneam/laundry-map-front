import { apiFetch } from "./api";
import type { RegisterFormData } from "@/pages/auth/RegisterUser";

export const authService = {
  registerUser: async (userData: RegisterFormData) => {
    return apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
}