import { apiFetch } from "./api";
import type { ReportReviewPayload } from "@/types/review";

export const reviewService = {
  report: (reviewId: number, payload: ReportReviewPayload): Promise<{ message: string }> =>
    apiFetch(`/reviews/${reviewId}/report`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
