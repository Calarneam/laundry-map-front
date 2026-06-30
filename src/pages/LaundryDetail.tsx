import { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Phone, Navigation, WashingMachine, Wind, Eye, Star, Clock, MessageSquareReply, Globe, Facebook, Instagram, Linkedin } from "lucide-react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { cn, hasRole } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/ui/back-button";
import { BannerWarning } from "@/components/ui/banner-warning";
import { LiveBadge } from "@/components/ui/live-badge";
import { MachineBadge } from "@/components/ui/machine-badge";
import { OpeningHours } from "@/components/ui/opening-hours";
import { RatingOverview } from "@/components/ui/rating-overview";
import { ReviewCard } from "@/components/ui/review-card";
import { ReviewModal } from "@/components/ui/review-modal";
import { ModalReportReview } from "@/components/ui/modal-report-review";
import { ModalDirections } from "@/components/ui/modal-directions";
import { ImageViewer } from "@/components/ui/image-viewer";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import xLogo from "@/assets/X_logo_2023.svg?raw";
import { laundryService } from "@/services/laundry.service";
import { userService } from "@/services/user.service";
import { reviewService } from "@/services/review.service";
import { proService } from "@/services/pro.service";
import { useAuth } from "@/contexts/AuthContext";
import { ROUTES } from "@/routes";
import type { Laundry, LaundryDetail, MachineInfo, ExceptionalClosure } from "@/types/laundry";
import type { Review, ReportReviewPayload } from "@/types/review";
const EXTERNAL_LINKS = [
  { key: "website", icon: Globe, iconSrc: null, ariaLabelKey: "laundryDetail.webLinks.openWebsite" },
  { key: "facebook", icon: Facebook, iconSrc: null, ariaLabelKey: "laundryDetail.webLinks.openFacebook" },
  { key: "instagram", icon: Instagram, iconSrc: null, ariaLabelKey: "laundryDetail.webLinks.openInstagram" },
  { key: "x", icon: null, iconSrc: xLogo, ariaLabelKey: "laundryDetail.webLinks.openX" },
  { key: "linkedin", icon: Linkedin, iconSrc: null, ariaLabelKey: "laundryDetail.webLinks.openLinkedin" },
] as const;

// ── Exceptional closure helpers ───────────────────────────────────────────────

function getActiveClosure(closures?: ExceptionalClosure[]): ExceptionalClosure | null {
  if (!closures || closures.length === 0) return null;
  const now = new Date();
  return closures.find((c) => new Date(c.startDate) <= now && now <= new Date(c.endDate)) ?? null;
}

function formatClosureDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatModifiedHoursSummary(t: ReturnType<typeof useTranslation>["t"], closure: ExceptionalClosure): string | null {
  if (closure.type !== "modified_hours" || closure.openingHours.length === 0) {
    return null;
  }

  return closure.openingHours
    .map((slot) => `${t(`exceptionalClosure.days.${slot.day}`)} ${slot.startTime}-${slot.endTime}`)
    .join(", ");
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function NoInfo({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-5 text-sm text-muted-foreground">
      {label} — informations non disponibles
    </div>
  );
}

function buildMachines(
  machineLabel: string,
  dryerLabel: string,
  machines?: MachineInfo[],
  machineCount = 0,
  dryerCount = 0,
) {
  // Prefer individual machine data (from WI-LINE) — shows real status
  if (machines && machines.length > 0) {
    return machines
      .filter((m) => m.type === "washer" || m.type === "dryer")
      .slice(0, 16)
      .map((m, i) => ({
        Icon: m.type === "washer" ? WashingMachine : Wind,
        label: m.type === "washer" ? machineLabel : dryerLabel,
        status: m.status,
        key: `${m.type}-${i}`,
      }));
  }
  // Fallback: count-only (no status info)
  return [
    ...Array.from({ length: Math.min(machineCount, 10) }, (_, i) => ({
      Icon: WashingMachine,
      label: machineLabel,
      status: undefined as undefined,
      key: `m${i}`,
    })),
    ...Array.from({ length: Math.min(dryerCount, 6) }, (_, i) => ({
      Icon: Wind,
      label: dryerLabel,
      status: undefined as undefined,
      key: `d${i}`,
    })),
  ];
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function LaundryDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  // Laundry passed from the map/list click — may be a partial Laundry (no weekSchedule)
  const existingLaundry = (location.state as { laundry?: Laundry } | null)?.laundry ?? null;
  const existingRef = useRef<Laundry | null>(existingLaundry);

  const [laundry, setLaundry] = useState<LaundryDetail | null>(existingLaundry as LaundryDetail | null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // RG0036 — téléphone masqué par défaut, révélé au clic
  const [showPhone, setShowPhone] = useState(false);

  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);

  // ── Reviews state ─────────────────────────────────────────────────────────────
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsTotal, setReviewsTotal] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false); // RG0040
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [userHasReviewed, setUserHasReviewed] = useState(false);
  const [reportTargetId, setReportTargetId] = useState<number | null>(null);

  // ── Pro reply state ───────────────────────────────────────────────────────────
  const isPro = hasRole("ROLE_PROFESSIONAL");
  const [isOwner, setIsOwner] = useState(false);
  // reviewId → draft text
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  // reviewId → is the reply form open
  const [replyFormOpen, setReplyFormOpen] = useState<Record<number, boolean>>({});
  // reviewId → is editing existing reply
  const [replyEditing, setReplyEditing] = useState<Record<number, boolean>>({});
  const [replySubmitting, setReplySubmitting] = useState<Record<number, boolean>>({});

  // ── Fetch full detail (always, to get weekSchedule + live data) ──────────────
  useEffect(() => {
    if (!id) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(false);
    setShowPhone(false);

    laundryService
      .getById(Number(id), existingRef.current)
      .then((data) => {
        setLaundry(data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [id]);

  // ── Check favorite status ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    userService.checkFavorite(Number(id)).then(setIsFavorite).catch(console.error);
  }, [id]);

  // ── Check if pro is owner of this laundry ────────────────────────────────────
  useEffect(() => {
    if (!isPro || !id) return;
    proService
      .listLaundries()
      .then((laundries) => {
        setIsOwner(laundries.some((l) => l.id === Number(id)));
      })
      .catch(() => {});
  }, [isPro, id]);

  // ── Toggle favorite ───────────────────────────────────────────────────────────
  const toggleFavorite = useCallback(async () => {
    if (!id || favoriteLoading) return;

    if (!isAuthenticated) {
      navigate(ROUTES.LOGIN, { state: { from: location.pathname } });
      return;
    }

    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        await userService.removeFavorite(Number(id));
        setIsFavorite(false);
      } else {
        await userService.addFavorite(Number(id));
        setIsFavorite(true);
      }
    } catch {
      toast.error("Impossible de mettre à jour les favoris. Réessayez.");
    } finally {
      setFavoriteLoading(false);
    }
  }, [id, isFavorite, favoriteLoading, isAuthenticated, navigate, location.pathname]);

  // ── Fetch reviews ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReviewsLoading(true);
    reviewService.getByLaundromat(Number(id), 50)
      .then(({ ratings, total }) => {
        setReviews(ratings);
        setReviewsTotal(total);
        // Check if current user already has a review
        // (we don't have user ID easily, so we'll rely on 409 from server)
      })
      .catch(console.error)
      .finally(() => setReviewsLoading(false));
  }, [id]);

  // ── Submit review ─────────────────────────────────────────────────────────────
  const handleSubmitReview = useCallback(async (payload: { rating: number; text: string }) => {
    if (!id) return;
    try {
      const created = await reviewService.create(Number(id), { rating: payload.rating, comment: payload.text });
      setReviews((prev) => [created, ...prev]);
      setReviewsTotal((t) => t + 1);
      setUserHasReviewed(true);
      setReviewModalOpen(false);
      toast.success("Votre avis a été publié !");
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status === 409) {
        toast.error("Vous avez déjà publié un avis pour cette laverie.");
      } else {
        toast.error("Impossible de publier l'avis. Réessayez.");
      }
    }
  }, [id]);

  // ── Delete review ─────────────────────────────────────────────────────────────
  const handleDeleteReview = useCallback(async (reviewId: number) => {
    try {
      await reviewService.remove(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      setReviewsTotal((t) => Math.max(0, t - 1));
    } catch { /* best-effort delete, ignore error */ }
  }, []);

  const handleReportSubmit = useCallback(async (payload: ReportReviewPayload) => {
    if (reportTargetId === null) return;
    try {
      await reviewService.report(reportTargetId, payload);
      toast.success("Signalement envoyé");
    } catch {
      toast.error("Erreur lors du signalement");
    } finally {
      setReportTargetId(null);
    }
  }, [reportTargetId]);

  // ── Pro reply handlers ────────────────────────────────────────────────────────
  const handleOpenReplyForm = useCallback((reviewId: number, existingResponse?: string | null) => {
    setReplyDrafts((prev) => ({ ...prev, [reviewId]: existingResponse ?? "" }));
    setReplyEditing((prev) => ({ ...prev, [reviewId]: !!existingResponse }));
    setReplyFormOpen((prev) => ({ ...prev, [reviewId]: true }));
  }, []);

  const handleCloseReplyForm = useCallback((reviewId: number) => {
    setReplyFormOpen((prev) => ({ ...prev, [reviewId]: false }));
    setReplyDrafts((prev) => ({ ...prev, [reviewId]: "" }));
  }, []);

  const handleSubmitReply = useCallback(async (reviewId: number) => {
    if (!id) return;
    const text = (replyDrafts[reviewId] ?? "").trim();
    if (!text || text.length > 512) return;
    setReplySubmitting((prev) => ({ ...prev, [reviewId]: true }));
    try {
      const isEditing = replyEditing[reviewId];
      const updated = isEditing
        ? await reviewService.updateReplyToReview(Number(id), reviewId, text)
        : await reviewService.replyToReview(Number(id), reviewId, text);
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
      handleCloseReplyForm(reviewId);
      toast.success(isEditing ? t("review.replyUpdated") : t("review.replySuccess"));
    } catch {
      toast.error(t("review.replyError"));
    } finally {
      setReplySubmitting((prev) => ({ ...prev, [reviewId]: false }));
    }
  }, [id, replyDrafts, replyEditing, handleCloseReplyForm, t]);

  const handleDeleteReply = useCallback(async (reviewId: number) => {
    if (!id) return;
    try {
      await reviewService.deleteReplyToReview(Number(id), reviewId);
      setReviews((prev) =>
        prev.map((r) => r.id === reviewId ? { ...r, response: null, respondedAt: null } : r)
      );
      toast.success(t("review.replyDeleted"));
    } catch {
      toast.error(t("review.replyDeleteError"));
    }
  }, [id, t]);

  // ── Derived ───────────────────────────────────────────────────────────────────
  const isWiLine = laundry?.isLive ?? false;
  const machines = buildMachines(t("common.machine"), t("common.dryer"), laundry?.machines, laundry?.machineCount, laundry?.dryerCount);
  const activeClosure = getActiveClosure(laundry?.exceptionalClosures);
  const externalLinks = EXTERNAL_LINKS.filter(({ key }) => Boolean(laundry?.webLinks?.[key]));

  // Tarifs : machines avec prix (depuis WI-LINE ou équipements DB)
  const machinesWithPrice = (laundry?.machines ?? []).filter((m) => m.price != null);

  // ── Error state ───────────────────────────────────────────────────────────────
  if (error && !laundry) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 px-4 text-center">
        <p className="text-lg font-semibold text-foreground">Laverie introuvable</p>
        <p className="text-sm text-muted-foreground">
          Impossible de charger les informations de cette laverie.
        </p>
        <Button variant="outline" onClick={() => navigate(-1)}>
          Retour
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-background pb-10">

      {/* ── Header ── */}
      <div className="flex items-center justify-between py-2 md:mb-2">
        <BackButton onClick={() => navigate(-1)} />
        <button
          type="button"
          aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
          onClick={toggleFavorite}
          disabled={favoriteLoading}
          className="rounded-full p-2 transition-colors hover:bg-muted disabled:opacity-50"
        >
          <Heart
            className={cn(
              "size-6 transition-colors",
              isFavorite ? "fill-primary text-primary" : "text-primary",
            )}
            strokeWidth={isFavorite ? 0 : 2}
          />
        </button>
      </div>

      {/* ── Exceptional closure banner (Issue #22) ── */}
      {activeClosure && (
        <div className="px-4 pb-2 md:px-0">
          <BannerWarning
            variant="warning"
            title={t(activeClosure.type === "modified_hours" ? "exceptionalClosure.banner.modifiedHours" : "exceptionalClosure.banner.fullClosure")}
            description={[
              `${t("exceptionalClosure.banner.from")} ${formatClosureDate(activeClosure.startDate)} ${t("exceptionalClosure.banner.to")} ${formatClosureDate(activeClosure.endDate)}`,
              formatModifiedHoursSummary(t, activeClosure),
              activeClosure.reason ?? "",
            ].filter(Boolean).join(" — ")}
          />
        </div>
      )}

      {/* ── Photo gallery ── */}
      {loading && !laundry ? (
        <div className="flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0">
          <Skeleton className="h-44 w-56 shrink-0 rounded-2xl md:h-64 md:w-full" />
          <Skeleton className="h-44 w-56 shrink-0 rounded-2xl md:h-64 md:w-full" />
        </div>
      ) : (
        <div className="flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0">
          {laundry?.imageSrc ? (
            <>
              <button
                type="button"
                onClick={() => setViewerOpen(true)}
                className="shrink-0 rounded-2xl overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full"
                aria-label="Voir l'image en grand"
              >
                <img
                  src={laundry.imageSrc}
                  alt={laundry.name}
                  className="h-44 w-56 rounded-2xl object-cover transition-transform duration-200 hover:scale-[1.02] md:h-64 md:w-full"
                />
              </button>
              <button
                type="button"
                onClick={() => setViewerOpen(true)}
                className="shrink-0 rounded-2xl overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full"
                aria-label="Voir l'image en grand"
              >
                <img
                  src={laundry.imageSrc}
                  alt={laundry.name}
                  className="h-44 w-56 rounded-2xl object-cover opacity-80 transition-transform duration-200 hover:scale-[1.02] md:h-64 md:w-full"
                />
              </button>
            </>
          ) : (
            <div className="h-44 w-full rounded-2xl bg-muted md:col-span-2 md:h-64 flex items-center justify-center">
              <WashingMachine className="size-12 text-muted-foreground/30" strokeWidth={1} />
            </div>
          )}
        </div>
      )}

      {/* ── Info + actions ── */}
      <div className="mt-4 px-4 md:flex md:items-start md:gap-6 md:px-0">

        {/* Info */}
        <div className="flex-1">
          {loading && !laundry ? (
            <div className="space-y-2.5">
              <Skeleton className="h-7 w-3/4 rounded-lg" />   {/* h1 nom */}
              <Skeleton className="h-4 w-1/2 rounded-lg" />   {/* note + distance */}
              <Skeleton className="h-4 w-1/3 rounded-lg" />   {/* ouvert/fermé */}
              <Skeleton className="h-4 w-2/3 rounded-lg" />   {/* adresse */}
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-extrabold leading-tight text-foreground md:text-3xl">
                {laundry?.name}
              </h1>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                {laundry?.rating != null && (
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" strokeWidth={0} aria-hidden />
                    {laundry.rating.toFixed(1)}
                  </span>
                )}
                {laundry?.ratingCount != null && (
                  <span>({laundry.ratingCount} Avis)</span>
                )}
                {laundry?.distance != null && (
                  <>
                    <span aria-hidden className="text-muted-foreground/40">·</span>
                    <span>{laundry.distance} km</span>
                  </>
                )}
              </div>

              {laundry?.isOpen != null && (
                <div className="mt-1.5 flex items-center gap-1.5 text-sm">
                  <Clock className="size-4 text-muted-foreground" aria-hidden />
                  <span className={cn("font-semibold", laundry.isOpen ? "text-green-600" : "text-destructive")}>
                    {laundry.isOpen ? "Ouvert" : "Fermé"}
                  </span>
                  {laundry.isOpen && laundry.closingTime && (
                    <span className="text-muted-foreground">• Ferme à {laundry.closingTime}</span>
                  )}
                  {!laundry.isOpen && laundry.openingTime && (
                    <span className="text-muted-foreground">• Ouvre à {laundry.openingTime}</span>
                  )}
                </div>
              )}

              {laundry?.address && (
                <p className="mt-1 text-sm text-muted-foreground">{laundry.address}</p>
              )}

              {/* Description — masquée si vide (RG0005) */}
              {laundry?.description && (
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  {laundry.description}
                </p>
              )}

              {externalLinks.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {externalLinks.map(({ key, icon: Icon, iconSrc, ariaLabelKey }) => {
                    const url = laundry?.webLinks?.[key];
                    if (!url) return null;

                    return (
                      <a
                        key={key}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t(ariaLabelKey)}
                        className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {Icon ? (
                          <Icon className="size-4" />
                        ) : iconSrc ? (
                          <span
                            aria-hidden="true"
                            className="inline-flex size-4 text-foreground [&_svg]:h-full [&_svg]:w-full"
                            dangerouslySetInnerHTML={{ __html: iconSrc }}
                          />
                        ) : null}
                      </a>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-2 gap-3 md:mt-0 md:flex md:shrink-0 md:flex-col md:gap-2">
          {loading && !laundry ? (
            <>
              <Skeleton className="h-10 rounded-xl md:w-44" />
              <Skeleton className="h-10 rounded-xl md:w-44" />
            </>
          ) : (
            <>
              {/* RG0036 — téléphone masqué par défaut, affiché au clic */}
              {laundry?.phone ? (
                showPhone ? (
                  <a
                    href={`tel:${laundry.phone}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-muted-hover transition-colors md:w-44 justify-center"
                  >
                    <Phone className="size-4" />
                    {laundry.phone}
                  </a>
                ) : (
                  <Button
                    variant="outline"
                    className="gap-2 rounded-xl md:w-44"
                    onClick={() => setShowPhone(true)}
                  >
                    <Eye className="size-4" />
                    Afficher le numéro
                  </Button>
                )
              ) : (
                <Button
                  variant="outline"
                  className="gap-2 rounded-xl md:w-44"
                  disabled
                >
                  <Phone className="size-4" />
                  Appeler
                </Button>
              )}

              <Button
                variant="outline"
                className="gap-2 rounded-xl md:w-44"
                onClick={() => setDirectionsOpen(true)}
              >
                <Navigation className="size-4" />
                Itinéraire
              </Button>
            </>
          )}
        </div>
      </div>

      {/* ── En Direct — WI-LINE uniquement ── */}
      {isWiLine && machines.length > 0 && (
        <section className="mt-8 px-4 md:px-0">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">En Direct</h2>
            <LiveBadge isLive={true} />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
            {machines.map((m) => (
              <MachineBadge
                key={m.key}
                Icon={m.Icon}
                label={m.label}
                status={m.status}
                size="md"
                className="shrink-0"
              />
            ))}
          </div>
        </section>
      )}

      {/* ── Horaires ── */}
      <div className="mt-8 px-4 md:px-0">
        {loading && !laundry ? (
          <>
            <h2 className="mb-4 text-xl font-bold text-foreground">Horaires d'ouverture</h2>
            <div className="space-y-3">
              {["mon","tue","wed","thu","fri","sat","sun"].map((day) => (
                <Skeleton key={day} className="h-10 w-full rounded-xl" />
              ))}
            </div>
          </>
        ) : laundry?.weekSchedule ? (
          <OpeningHours schedule={laundry.weekSchedule} />
        ) : (
          <>
            <h2 className="mb-4 text-xl font-bold text-foreground">Horaires d'ouverture</h2>
            <NoInfo label="Horaires" />
          </>
        )}
      </div>

      {/* ── Tarifs + Avis (2 cols desktop) ── */}
      <div className="mt-8 px-4 md:grid md:grid-cols-2 md:items-start md:gap-8 md:px-0">

        {/* Tarifs — affichés uniquement si données disponibles (RG0005) */}
        {machinesWithPrice.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-bold text-foreground">Tarifs</h2>
            <div className="space-y-2">
              {machinesWithPrice.map((m) => (
                <div
                  key={`${m.type}-${m.capacity ?? "x"}-${m.price}`}
                  className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm"
                >
                  <span className="flex items-center gap-2 font-medium text-foreground">
                    {m.type === "washer" ? (
                      <WashingMachine className="size-4 text-muted-foreground" />
                    ) : (
                      <Wind className="size-4 text-muted-foreground" />
                    )}
                    {m.type === "washer" ? t("common.machine") : t("common.dryer")}
                    {m.capacity != null && (
                      <span className="text-muted-foreground">({m.capacity} kg)</span>
                    )}
                  </span>
                  <span className="font-bold text-primary">{m.price} €</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Avis */}
        <section className={cn("mt-8 md:mt-0", machinesWithPrice.length > 0 ? "" : "md:col-span-2")}>
          <h2 className="mb-4 text-xl font-bold text-foreground">Avis</h2>

          {(() => {
            const distribution = reviews.reduce<Record<number, number>>((acc, r) => {
              if (r.rating != null) acc[r.rating] = (acc[r.rating] ?? 0) + 1;
              return acc;
            }, {});

            const avgRating = laundry?.rating ?? (reviews.length > 0
              ? reviews.reduce((sum, r) => sum + (r.rating ?? 0), 0) / reviews.length
              : 0);

            const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 3);

            return (
              <>
                <RatingOverview
                  rating={avgRating}
                  totalReviews={reviewsTotal || (laundry?.ratingCount ?? 0)}
                  distribution={distribution as Partial<Record<1 | 2 | 3 | 4 | 5, number>>}
                  onWriteReview={userHasReviewed ? undefined : () =>
                    isAuthenticated
                      ? setReviewModalOpen(true)
                      : navigate(ROUTES.LOGIN, { state: { from: location.pathname } })
                  }
                />

                {reviewsLoading ? (
                  <div className="mt-4 space-y-3">
                    {[1, 2].map((i) => (
                      <Skeleton key={i} className="h-24 w-full rounded-2xl" />
                    ))}
                  </div>
                ) : visibleReviews.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {visibleReviews.map((review) => {
                      const firstName = review.user?.firstName ?? "";
                      const lastName = review.user?.lastName ?? "";
                      const fullName = [firstName, lastName].filter(Boolean).join(" ") || "Anonyme";
                      const initials = [firstName[0], lastName[0]].filter(Boolean).join("").toUpperCase() || "?";

                      const responses = review.response
                        ? [{ author: t("review.proResponseLabel"), text: review.response, timeAgo: review.respondedAt ?? undefined }]
                        : undefined;

                      const isReplyFormOpen = replyFormOpen[review.id] ?? false;
                      const draftText = replyDrafts[review.id] ?? "";
                      const isEditing = replyEditing[review.id] ?? false;
                      const isSubmitting = replySubmitting[review.id] ?? false;

                      return (
                        <div key={review.id}>
                          <ReviewCard
                            name={fullName}
                            initials={initials}
                            rating={review.rating ?? 0}
                            timeAgo={review.commentedAt ?? review.ratedAt ?? undefined}
                            text={review.comment ?? ""}
                            responses={responses}
                            onDelete={() => handleDeleteReview(review.id)}
                            onReport={isAuthenticated ? () => setReportTargetId(review.id) : undefined}
                            onDeleteResponse={isOwner && review.response ? () => handleDeleteReply(review.id) : undefined}
                          />

                          {/* Pro reply actions */}
                          {isOwner && !isReplyFormOpen && (
                            <div className="flex gap-2 mt-1 ml-4">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="gap-1.5 text-xs text-muted-foreground"
                                onClick={() => handleOpenReplyForm(review.id, review.response)}
                              >
                                <MessageSquareReply className="size-3.5" />
                                {review.response ? t("review.editReply") : t("review.reply")}
                              </Button>
                            </div>
                          )}

                          {/* Reply form */}
                          {isOwner && isReplyFormOpen && (
                            <div className="mt-2 ml-4 rounded-xl border border-border bg-muted/30 p-3 space-y-2">
                              <p className="text-xs font-medium text-muted-foreground">
                                {isEditing ? t("review.editReplyTitle") : t("review.replyTitle")}
                              </p>
                              <Textarea
                                value={draftText}
                                onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [review.id]: e.target.value }))}
                                placeholder={t("review.replyPlaceholder")}
                                className="text-sm resize-none"
                                rows={3}
                                maxLength={512}
                              />
                              <div className="flex items-center justify-between gap-2">
                                <span className={cn("text-xs", draftText.length > 512 ? "text-destructive" : "text-muted-foreground")}>
                                  {draftText.length}/512
                                </span>
                                <div className="flex gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleCloseReplyForm(review.id)}
                                    disabled={isSubmitting}
                                  >
                                    {t("common.cancel")}
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => handleSubmitReply(review.id)}
                                    disabled={!draftText.trim() || draftText.length > 512 || isSubmitting}
                                  >
                                    {isSubmitting ? t("review.replySending") : t("common.save")}
                                  </Button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {reviewsTotal > 3 && !showAllReviews && (
                      <Button
                        variant="outline"
                        className="w-full mt-2"
                        onClick={() => setShowAllReviews(true)}
                      >
                        Voir tous les avis ({reviewsTotal})
                      </Button>
                    )}
                  </div>
                ) : null}

                <ReviewModal
                  open={reviewModalOpen}
                  onOpenChange={setReviewModalOpen}
                  onSubmit={handleSubmitReview}
                />
              </>
            );
          })()}
        </section>
      </div>

      <ModalDirections
        open={directionsOpen}
        onOpenChange={setDirectionsOpen}
        address={laundry?.address ?? ""}
        city={laundry?.city}
      />

      {laundry?.imageSrc && (
        <ImageViewer
          src={laundry.imageSrc}
          alt={laundry.name}
          open={viewerOpen}
          onClose={() => setViewerOpen(false)}
        />
      )}
      <ModalReportReview
        open={reportTargetId !== null}
        onOpenChange={(open) => { if (!open) setReportTargetId(null); }}
        onSubmit={handleReportSubmit}
      />
    </div>
  );
}
