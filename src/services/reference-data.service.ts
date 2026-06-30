import { apiFetch } from "./api";
import type { SocialLinkType } from "@/types/laundry";

export const referenceDataService = {
  listServices: async (): Promise<string[]> => {
    const result = await apiFetch("/services", { method: "GET" });
    return (result?.services ?? []) as string[];
  },

  listPaymentMethods: async (): Promise<string[]> => {
    const result = await apiFetch("/payment-methods", { method: "GET" });
    return (result?.paymentMethods ?? []) as string[];
  },

  listSocialLinkTypes: async (): Promise<SocialLinkType[]> => {
    const result = await apiFetch("/laundromat/socialmedial", { method: "GET" });
    return Array.isArray(result) ? (result as SocialLinkType[]) : [];
  },
};
