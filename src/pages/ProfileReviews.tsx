import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Star, Trash2, Pencil, Store } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/ui/back-button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { reviewService } from "@/services/review.service";
import { ROUTES } from "@/routes";
import type { UserReview, UpdateReviewPayload } from "@/types/review";

// Star display helper
function StarRow({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  return (
    <div className="flex gap-0.5" aria-label={`Note : ${rating} sur 5`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn(
            size === "sm" ? "size-3.5" : "size-5",
            s <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"
          )}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

export default function ProfileReviewsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [editTarget, setEditTarget] = useState<UserReview | null>(null);
  const [editRating, setEditRating] = useState(0);
  const [editComment, setEditComment] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    reviewService.getMyReviews()
      .then(setReviews)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await reviewService.remove(id);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setConfirmDeleteId(null);
      toast.success(t("profileReviews.deleteSuccess"));
    } catch {
      toast.error(t("profileReviews.deleteError"));
    } finally {
      setDeletingId(null);
    }
  };

  const openEdit = (review: UserReview) => {
    setEditTarget(review);
    setEditRating(review.rating ?? 0);
    setEditComment(review.comment ?? "");
  };

  const handleUpdate = async () => {
    if (!editTarget) return;
    setEditLoading(true);
    try {
      const payload: UpdateReviewPayload = {};
      if (editRating !== editTarget.rating) payload.rating = editRating;
      if (editComment !== (editTarget.comment ?? "")) payload.comment = editComment;
      const updated = await reviewService.update(editTarget.id, payload);
      setReviews((prev) => prev.map((r) =>
        r.id === editTarget.id
          ? { ...r, rating: updated.rating, comment: updated.comment, ratedAt: updated.ratedAt, commentedAt: updated.commentedAt }
          : r
      ));
      setEditTarget(null);
      toast.success(t("profileReviews.updateSuccess"));
    } catch {
      toast.error(t("profileReviews.updateError"));
    } finally {
      setEditLoading(false);
    }
  };

  const MAX_CHARS = 512;

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 py-2">
        <BackButton onClick={() => navigate(-1)} />
        <h1 className="text-2xl font-extrabold text-foreground">{t("profileReviews.title")}</h1>
      </div>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}
        </div>
      ) : reviews.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <Star className="size-12 text-muted-foreground/30" strokeWidth={1} />
          <p className="text-lg font-semibold text-foreground">{t("profileReviews.empty")}</p>
          <p className="text-sm text-muted-foreground">{t("profileReviews.emptyHint")}</p>
          <Button variant="outline" onClick={() => navigate(ROUTES.HOME)}>
            {t("profileReviews.discover")}
          </Button>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-2xl border border-border bg-background p-4 shadow-sm"
            >
              {/* Laundry name */}
              <button
                type="button"
                onClick={() => navigate(ROUTES.LAUNDRY_DETAIL.replace(":id", String(review.laundromat.id)))}
                className="flex items-center gap-2 text-sm font-semibold text-primary hover:underline mb-2"
              >
                <Store className="size-4" />
                {review.laundromat.name}
              </button>

              {/* Rating */}
              {review.rating != null && <StarRow rating={review.rating} />}

              {/* Comment */}
              {review.comment && (
                <p className="mt-2 text-sm text-foreground leading-relaxed">{review.comment}</p>
              )}

              {/* Date */}
              <p className="mt-1 text-xs text-muted-foreground">
                {review.commentedAt ?? review.ratedAt ?? ""}
              </p>

              {/* Actions */}
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 text-xs"
                  onClick={() => openEdit(review)}
                >
                  <Pencil className="size-3.5" />
                  {t("profileReviews.edit")}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 text-xs text-destructive hover:bg-destructive/10"
                  onClick={() => setConfirmDeleteId(review.id)}
                >
                  <Trash2 className="size-3.5" />
                  {t("profileReviews.delete")}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Confirm delete modal ── */}
      <Dialog open={confirmDeleteId !== null} onOpenChange={(open) => { if (!open) setConfirmDeleteId(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("profileReviews.deleteConfirmTitle")}</DialogTitle>
            <DialogDescription>
              {t("profileReviews.deleteConfirmDescription")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-3 sm:flex-row">
            <Button variant="outline" className="flex-1" onClick={() => setConfirmDeleteId(null)}>
              {t("profileReviews.cancel")}
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              disabled={deletingId !== null}
              onClick={() => confirmDeleteId !== null && handleDelete(confirmDeleteId)}
            >
              {deletingId !== null ? t("profileReviews.deleting") : t("profileReviews.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit modal ── */}
      <Dialog open={editTarget !== null} onOpenChange={(open) => { if (!open) setEditTarget(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("profileReviews.editTitle")}</DialogTitle>
          </DialogHeader>

          {/* Star picker */}
          <div className="flex gap-1" role="group" aria-label={t("profileReviews.ratingLabel")}>
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                aria-label={`${s} étoile${s > 1 ? "s" : ""}`}
                onClick={() => setEditRating(s)}
                className="p-0.5"
              >
                <Star
                  className={cn(
                    "size-8 transition-colors",
                    s <= editRating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"
                  )}
                  strokeWidth={1.5}
                />
              </button>
            ))}
          </div>

          {/* Textarea */}
          <div className="relative">
            <Textarea
              value={editComment}
              onChange={(e) => setEditComment(e.target.value)}
              maxLength={MAX_CHARS}
              rows={4}
              placeholder={t("profileReviews.commentPlaceholder")}
              className="resize-none pb-6"
            />
            <span className={cn(
              "absolute bottom-2 right-3 text-xs pointer-events-none",
              editComment.length > MAX_CHARS ? "text-destructive" : "text-muted-foreground"
            )}>
              {editComment.length}/{MAX_CHARS}
            </span>
          </div>

          <DialogFooter className="flex gap-3 sm:flex-row">
            <Button variant="outline" className="flex-1" onClick={() => setEditTarget(null)}>
              {t("profileReviews.cancel")}
            </Button>
            <Button
              className="flex-1"
              disabled={editLoading || editRating === 0 || editComment.length > MAX_CHARS}
              onClick={handleUpdate}
            >
              {editLoading ? t("profileReviews.saving") : t("profileReviews.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
