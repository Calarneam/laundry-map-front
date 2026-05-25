import { apiFetch } from "./api";

export const referenceDataService = {
  listServices: async (): Promise<string[]> => {
    const result = await apiFetch("/services", { method: "GET" });
    return (result?.services ?? []) as string[];
  },

  listPaymentMethods: async (): Promise<string[]> => {
    const result = await apiFetch("/payment-methods", { method: "GET" });
    return (result?.paymentMethods ?? []) as string[];
  },
};
