import { apiFetch } from "./api";
import type { IRegisterFormData } from "@/pages/auth/RegisterUser";
import type { ILoginFormData } from "@/pages/auth/Login";

export const authService = {
  registerUser: async (userData: IRegisterFormData) => {
    return apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
  login: async (userData: ILoginFormData) => {
    return apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
  me: async () => {
    return apiFetch('/me', {
      method: 'GET',
    });
  },
  logout: async () => {
    return apiFetch('/auth/logout', {
      method: 'POST',
    });
  },
}