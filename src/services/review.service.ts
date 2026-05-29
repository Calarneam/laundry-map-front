import { apiFetch } from "./api";
import type { Review, ReviewsPage, UserReview, CreateReviewPayload, UpdateReviewPayload, ReportReviewPayload } from "@/types/review";

export const reviewService = {
  /** GET /api/laundromat/:id/ratings?limit=10&offset=0 */
  getByLaundromat: async (
    laundromatId: number,
    limit = 10,
    offset = 0,
    signal?: AbortSignal,
  ): Promise<ReviewsPage> => {
    return apiFetch(
      `/laundromat/${laundromatId}/ratings?limit=${limit}&offset=${offset}`,
      { signal },
    );
  },

  /** POST /api/laundromat/:id/ratings */
  create: async (laundromatId: number, payload: CreateReviewPayload): Promise<Review> => {
    return apiFetch(`/laundromat/${laundromatId}/ratings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },

  /** PATCH /api/ratings/:id */
  update: async (reviewId: number, payload: UpdateReviewPayload): Promise<Review> => {
    return apiFetch(`/ratings/${reviewId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },

  /** DELETE /api/ratings/:id */
  remove: async (reviewId: number): Promise<void> => {
    await apiFetch(`/ratings/${reviewId}`, { method: "DELETE" });
  },

  /** POST /api/ratings/:id/report */
  report: async (reviewId: number, payload: ReportReviewPayload): Promise<void> => {
    await apiFetch(`/ratings/${reviewId}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },

  /** GET /api/user/reviews */
  getMyReviews: async (): Promise<UserReview[]> => {
    return apiFetch("/user/reviews", { method: "GET" });
  },

  /** POST /api/pro/laundries/:laundromatId/ratings/:ratingId/response */
  replyToReview: async (laundromatId: number, reviewId: number, response: string): Promise<Review> => {
    return apiFetch(`/pro/laundries/${laundromatId}/ratings/${reviewId}/response`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ response }),
    });
  },

  /** PATCH /api/pro/laundries/:laundromatId/ratings/:ratingId/response */
  updateReplyToReview: async (laundromatId: number, reviewId: number, response: string): Promise<Review> => {
    return apiFetch(`/pro/laundries/${laundromatId}/ratings/${reviewId}/response`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ response }),
    });
  },

  /** DELETE /api/pro/laundries/:laundromatId/ratings/:ratingId/response */
  deleteReplyToReview: async (laundromatId: number, reviewId: number): Promise<void> => {
    await apiFetch(`/pro/laundries/${laundromatId}/ratings/${reviewId}/response`, {
      method: "DELETE",
    });
  },
};
