export type ReportReason = "spam" | "hate_speech" | "abusive_language" | "illegal_content" | "other";

export interface Review {
  id: number;
  rating: number | null;
  comment: string | null;
  ratedAt: string | null;
  commentedAt: string | null;
  response: string | null;
  respondedAt: string | null;
  user: { id: number; firstName: string | null; lastName: string | null; } | null;
}

export interface ReviewsPage {
  total: number;
  limit: number;
  offset: number;
  ratings: Review[];
}

export interface UserReview {
  id: number;
  rating: number | null;
  comment: string | null;
  ratedAt: string | null;
  commentedAt: string | null;
  laundromat: { id: number; name: string; };
}

export interface CreateReviewPayload {
  rating: number;
  comment?: string;
}

export interface UpdateReviewPayload {
  rating?: number;
  comment?: string;
}

export interface ReportReviewPayload {
  reason?: ReportReason;
  description?: string;
}
