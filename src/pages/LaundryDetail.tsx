import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ReviewCard } from "@/components/ui/review-card";
import { ModalReportReview } from "@/components/ui/modal-report-review";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/contexts/AuthContext";
import { reviewService } from "@/services/review.service";
import type { Review } from "@/types/review";
import type { ReportReviewPayload } from "@/types/review";

// Mock data – will be replaced by an API call once the endpoint is available
const MOCK_REVIEWS: Review[] = [
  {
    id: 1,
    authorId: 42,
    authorName: "Alice Martin",
    rating: 5,
    text: "Très propre, machines rapides et bien entretenues. Je recommande !",
    timeAgo: "il y a 2 jours",
  },
  {
    id: 2,
    authorId: 43,
    authorName: "Bob Dupont",
    rating: 3,
    text: "Correct mais les sèche-linges sont un peu lents. Prix raisonnables.",
    timeAgo: "il y a 1 semaine",
  },
  {
    id: 3,
    authorId: 44,
    authorName: "Carla Lefèvre",
    rating: 4,
    text: "Bonne laverie, personnel sympa. Quelques machines hors service lors de ma visite.",
    timeAgo: "il y a 2 semaines",
  },
];

function LaundryDetail() {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();

  const [reportTargetId, setReportTargetId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReport = (reviewId: number) => {
    setReportTargetId(reviewId);
  };

  const handleReportSubmit = async (payload: ReportReviewPayload) => {
    if (reportTargetId === null) return;
    setIsSubmitting(true);
    try {
      await reviewService.report(reportTargetId, payload);
      toast.success(t("report.successTitle"), {
        description: t("report.successDescription"),
      });
    } catch {
      toast.error(t("report.errorTitle"), {
        description: t("report.errorDescription"),
      });
    } finally {
      setIsSubmitting(false);
      setReportTargetId(null);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-foreground mb-6">Laverie du Centre</h1>

      <section aria-label="Avis">
        <h2 className="text-lg font-semibold text-foreground mb-4">Avis</h2>
        <div className="flex flex-col gap-4">
          {MOCK_REVIEWS.map((review) => {
            // Show report button only for authenticated users who are not the author
            const canReport =
              isAuthenticated && user?.email !== undefined && review.authorId !== undefined
                ? review.authorId !== getUserId(user)
                : false;

            return (
              <ReviewCard
                key={review.id}
                name={review.authorName}
                initials={review.authorInitials}
                avatarSrc={review.authorAvatarSrc}
                rating={review.rating}
                timeAgo={review.timeAgo}
                text={review.text}
                onReport={canReport ? () => handleReport(review.id) : undefined}
              />
            );
          })}
        </div>
      </section>

      <ModalReportReview
        open={reportTargetId !== null && !isSubmitting}
        onOpenChange={(open) => {
          if (!open) setReportTargetId(null);
        }}
        onSubmit={handleReportSubmit}
      />
    </div>
  );
}

/**
 * Placeholder: maps the AuthUser to a numeric author id.
 * Replace with a real id field once the /me endpoint returns one.
 */
function getUserId(_user: { email: string }): number {
  return -1;
}

export default LaundryDetail;
