export type ReportReason =
  | "spam"
  | "hate_speech"
  | "abusive_language"
  | "illegal_content"
  | "other";

export interface ReportReviewPayload {
  reason: ReportReason;
  description?: string;
}

export interface Review {
  id: number;
  authorId: number;
  authorName: string;
  authorInitials?: string;
  authorAvatarSrc?: string;
  rating: number;
  text: string;
  timeAgo: string;
}
