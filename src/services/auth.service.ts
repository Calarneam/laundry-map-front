import { apiFetch } from "./api";
import type { IRegisterFormData } from "@/pages/auth/RegisterUser";
import type { ILoginFormData } from "@/pages/auth/Login";
import type { IRegisterProfessionalFormData } from "@/pages/auth/RegisterProfessional";

export const authService = {
  registerUser: async (userData: IRegisterFormData) => {
    return apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },
  registerProfessional: async (
    professionalData: IRegisterProfessionalFormData,
  ) => {
    return apiFetch("/auth/register/professional", {
      method: "POST",
      body: JSON.stringify(professionalData),
    });
  },
  login: async (userData: ILoginFormData) => {
    return apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },
  me: async () => {
    return apiFetch("/auth/me", {
      method: "GET",
    });
  },
  logout: async () => {
    return apiFetch("/auth/logout", {
      method: "POST",
    });
  },
};
