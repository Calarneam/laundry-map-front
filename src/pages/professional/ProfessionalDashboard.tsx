import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Star, MessageSquare, MapPin, Trash2, Plus, X, CalendarOff } from "lucide-react";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/sonner";
import { proService, type ProLaundry, type ExceptionalClosure } from "@/services/pro.service";
import { authService } from "@/services/auth.service";
import { ROUTES } from "@/routes";
import { cn } from "@/lib/utils";

function StatusBadge({ status }: { status: ProLaundry["status"] }) {
  if (status === "validated") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
        Validé
        <span className="flex size-3.5 items-center justify-center rounded-full bg-green-500 text-white text-[9px]">✓</span>
      </span>
    );
  }
  if (status === "pending") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">
        Validation en attente
        <span>🕐</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
      Refusé
    </span>
  );
}

function formatDate(iso: string | null) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

interface ExceptionalClosureModalProps {
  laundryId: number;
  onClose: () => void;
}

function ExceptionalClosureModal({ laundryId, onClose }: ExceptionalClosureModalProps) {
  const [closures, setClosures] = useState<ExceptionalClosure[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    proService.listExceptionalClosures(laundryId)
      .then(setClosures)
      .catch(() => toast.banner.error("Impossible de charger les fermetures."))
      .finally(() => setIsLoading(false));
  }, [laundryId]);

  const handleAdd = async () => {
    if (!startDate || !endDate) {
      toast.banner.error("Renseignez les deux dates.");
      return;
    }
    if (startDate > endDate) {
      toast.banner.error("La date de début doit être avant la date de fin.");
      return;
    }
    setSubmitting(true);
    try {
      const created = await proService.createExceptionalClosure(laundryId, {
        startDate,
        endDate,
        ...(reason.trim() && { reason: reason.trim() }),
      });
      setClosures((prev) => [...prev, created]);
      setStartDate("");
      setEndDate("");
      setReason("");
      toast.banner.success("Fermeture ajoutée.");
    } catch {
      toast.banner.error("Une erreur est survenue.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (closureId: number) => {
    setDeletingId(closureId);
    try {
      await proService.deleteExceptionalClosure(laundryId, closureId);
      setClosures((prev) => prev.filter((c) => c.id !== closureId));
    } catch {
      toast.banner.error("Une erreur est survenue.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 px-0 pb-0">
      <div className="w-full max-w-lg rounded-t-3xl bg-background shadow-xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 className="text-lg font-bold">Fermetures exceptionnelles</h2>
          <button type="button" onClick={onClose} className="p-1 rounded-full hover:bg-muted cursor-pointer">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto px-5 pb-5 flex flex-col gap-4">
          <div className="rounded-2xl border border-border p-4 flex flex-col gap-3">
            <p className="text-sm font-medium">Ajouter une fermeture</p>
            <div className="flex gap-3">
              <div className="flex-1">
                <label htmlFor="closure-start" className="text-xs text-muted-foreground mb-1 block">Du</label>
                <Input id="closure-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="flex-1">
                <label htmlFor="closure-end" className="text-xs text-muted-foreground mb-1 block">Au</label>
                <Input id="closure-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
            <div>
              <label htmlFor="closure-reason" className="text-xs text-muted-foreground mb-1 block">Motif (optionnel)</label>
              <Input id="closure-reason" placeholder="Ex: Travaux, Congés..." value={reason} onChange={(e) => setReason(e.target.value)} />
            </div>
            <Button size="sm" onClick={handleAdd} disabled={submitting} className="w-full">
              {submitting ? <Spinner className="size-4" /> : "Ajouter"}
            </Button>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-4">
              <Spinner className="size-6 text-primary" />
            </div>
          ) : closures.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-4">Aucune fermeture exceptionnelle.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {closures.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <CalendarOff className="size-4 shrink-0 text-orange-500" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {formatDate(c.startDate)} → {formatDate(c.endDate)}
                      </p>
                      {c.reason && <p className="text-xs text-muted-foreground truncate">{c.reason}</p>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    disabled={deletingId === c.id}
                    className="p-1 text-muted-foreground hover:text-destructive transition-colors cursor-pointer shrink-0"
                  >
                    {deletingId === c.id ? <Spinner className="size-4" /> : <Trash2 className="size-4" />}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ProLaundryCardProps {
  laundry: ProLaundry;
  onDeleted: (id: number) => void;
}

function ProLaundryCard({ laundry, onDeleted }: ProLaundryCardProps) {
  const navigate = useNavigate();
  const isValidated = laundry.status === "validated";
  const addressStr = laundry.address
    ? `${laundry.address.zipCode} ${laundry.address.city}`
    : null;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showClosureModal, setShowClosureModal] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await proService.deleteLaundry(laundry.id);
      toast.banner.success("Laverie supprimée.");
      onDeleted(laundry.id);
    } catch {
      toast.banner.error("Une erreur est survenue.");
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <>
      <article className="rounded-2xl bg-card shadow-sm overflow-hidden">
        <div className="p-4 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-2">
            <StatusBadge status={laundry.status} />
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Confirmer ?</span>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="text-xs font-medium text-destructive hover:underline cursor-pointer"
                >
                  {deleting ? <Spinner className="size-3" /> : "Oui"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="text-xs font-medium text-muted-foreground hover:underline cursor-pointer"
                >
                  Non
                </button>
              </div>
            ) : (
              <button
                type="button"
                aria-label="Supprimer"
                onClick={() => setConfirmDelete(true)}
                className="p-1 text-muted-foreground hover:text-destructive transition-colors rounded cursor-pointer"
              >
                <Trash2 className="size-5" />
              </button>
            )}
          </div>

          <div>
            <h3 className="text-lg font-bold text-foreground">{laundry.establishmentName}</h3>
            {addressStr && (
              <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="size-3.5 shrink-0" />
                {addressStr}
              </p>
            )}
            <p className="mt-1 text-sm text-muted-foreground">Aucune note pour l'instant</p>
          </div>

          <p className="text-xs text-muted-foreground">
            Créée le {formatDate(laundry.addedDate)}
            {laundry.updatedAt && laundry.updatedAt !== laundry.addedDate && (
              <> • Modifiée le {formatDate(laundry.updatedAt)}</>
            )}
          </p>

          <div className="flex gap-3">
            <Button
              size="sm"
              className="flex-1"
              onClick={() => navigate(`/professional/laundries/${laundry.id}/edit`)}
            >
              Modifier
            </Button>
            <Button
              size="sm"
              variant="outline"
              className={cn(
                "flex-1",
                isValidated
                  ? "border-orange-400 text-orange-500 hover:bg-orange-50"
                  : "opacity-40 cursor-not-allowed pointer-events-none"
              )}
              disabled={!isValidated}
              onClick={() => setShowClosureModal(true)}
            >
              Fermeture except.
            </Button>
          </div>
        </div>
      </article>

      {showClosureModal && (
        <ExceptionalClosureModal
          laundryId={laundry.id}
          onClose={() => setShowClosureModal(false)}
        />
      )}
    </>
  );
}

export default function ProfessionalDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState<string>("");
  const [laundries, setLaundries] = useState<ProLaundry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([authService.me(), proService.listLaundries()])
      .then(([me, list]) => {
        setFirstName(me.firstName ?? "");
        setLaundries(list);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner className="size-10 text-primary" />
      </div>
    );
  }

  return (
    <>
      <TopAppBar title={t("app.title")} />

      <main className="container flex flex-col gap-6 pb-6 px-4">
        <div>
          <h1 className="text-3xl font-bold">Bonjour, {firstName}</h1>
          <p className="mt-1 text-muted-foreground text-sm">
            Voici l'activité de vos établissements aujourd'hui.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-card shadow-sm p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary">
              <Star className="size-5 fill-primary" />
              <span className="text-sm font-medium text-foreground">Note moyenne</span>
            </div>
            <p className="text-4xl font-bold">—</p>
          </div>
          <div className="rounded-2xl bg-card shadow-sm p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary">
              <MessageSquare className="size-5" />
              <span className="text-sm font-medium text-foreground">Avis totaux</span>
            </div>
            <p className="text-4xl font-bold">0</p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Mes Laveries</h2>
          {laundries.length > 3 && (
            <button
              type="button"
              onClick={() => navigate("/professional/laundries")}
              className="text-sm text-primary font-medium flex items-center gap-1 cursor-pointer hover:underline"
            >
              Voir plus →
            </button>
          )}
        </div>

        {laundries.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-8">
            Aucune laverie pour l'instant. Ajoutez-en une !
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {laundries.slice(0, 3).map((l) => (
              <ProLaundryCard
                key={l.id}
                laundry={l}
                onDeleted={(id) => setLaundries((prev) => prev.filter((x) => x.id !== id))}
              />
            ))}
          </div>
        )}
      </main>

      <button
        type="button"
        aria-label="Ajouter une laverie"
        onClick={() => navigate(ROUTES.PROFESSIONAL.LAUNDRIES_NEW)}
        className="fixed bottom-24 right-4 size-14 rounded-2xl bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 transition-colors cursor-pointer z-30"
      >
        <Plus className="size-7" />
      </button>
    </>
  );
}
