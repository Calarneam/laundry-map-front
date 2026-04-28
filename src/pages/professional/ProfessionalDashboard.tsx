import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Star, MessageSquare, MapPin, Trash2, Plus, X, CalendarOff, WashingMachine } from "lucide-react";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { ModalConfirmDelete } from "@/components/ui/modal-confirm-delete";
import { toast } from "@/components/ui/sonner";
import { proService, type ProLaundry, type ExceptionalClosure } from "@/services/pro.service";
import { authService } from "@/services/auth.service";
import { ROUTES } from "@/routes";
import { cn } from "@/lib/utils";

function StatusBadge({ status }: { status: ProLaundry["status"] }) {
  if (status === "validated") {
    return (
      <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400">
        Validé
      </Badge>
    );
  }
  if (status === "pending") {
    return (
      <Badge className="bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400">
        En attente
      </Badge>
    );
  }
  return (
    <Badge variant="destructive">
      Refusé
    </Badge>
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
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-border">
          <h2 className="text-lg font-bold">Fermetures exceptionnelles</h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Fermer">
            <X className="size-5" />
          </Button>
        </div>

        <div className="flex-1 overflow-auto px-5 pb-5 flex flex-col gap-4 pt-4">
          <div className="rounded-2xl border border-border bg-card p-4 flex flex-col gap-3">
            <p className="text-sm font-semibold">Ajouter une fermeture</p>
            <div className="flex gap-3">
              <div className="flex-1 flex flex-col gap-1">
                <label htmlFor="closure-start" className="text-xs text-muted-foreground">Du</label>
                <Input id="closure-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <label htmlFor="closure-end" className="text-xs text-muted-foreground">Au</label>
                <Input id="closure-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="closure-reason" className="text-xs text-muted-foreground">Motif (optionnel)</label>
              <Input id="closure-reason" placeholder="Ex: Travaux, Congés..." value={reason} onChange={(e) => setReason(e.target.value)} />
            </div>
            <Button size="sm" onClick={handleAdd} disabled={submitting} className="w-full">
              {submitting ? <Spinner className="size-4" /> : "Ajouter"}
            </Button>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-6">
              <Spinner className="size-6 text-primary" />
            </div>
          ) : closures.length === 0 ? (
            <EmptyState
              icon={<CalendarOff className="size-6" />}
              title="Aucune fermeture"
              description="Vos fermetures exceptionnelles apparaîtront ici."
              size="sm"
            />
          ) : (
            <div className="flex flex-col gap-2">
              {closures.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <CalendarOff className="size-4 shrink-0 text-orange-500" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {formatDate(c.startDate)} → {formatDate(c.endDate)}
                      </p>
                      {c.reason && <p className="text-xs text-muted-foreground truncate">{c.reason}</p>}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleDelete(c.id)}
                    disabled={deletingId === c.id}
                    aria-label="Supprimer"
                    className="text-muted-foreground hover:text-destructive shrink-0"
                  >
                    {deletingId === c.id ? <Spinner className="size-4" /> : <Trash2 className="size-4" />}
                  </Button>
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
  const [showDeleteModal, setShowDeleteModal] = useState(false);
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
    } finally {
      setShowDeleteModal(false);
    }
  };

  return (
    <>
      <article className="rounded-2xl bg-card border border-border shadow-sm overflow-hidden">
        <div className="p-4 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-2">
            <StatusBadge status={laundry.status} />
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Supprimer"
              onClick={() => setShowDeleteModal(true)}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>

          <div>
            <h3 className="text-base font-bold text-foreground">{laundry.establishmentName}</h3>
            {addressStr && (
              <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="size-3.5 shrink-0" />
                {addressStr}
              </p>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            Créée le {formatDate(laundry.addedDate)}
            {laundry.updatedAt && laundry.updatedAt !== laundry.addedDate && (
              <> • Modifiée le {formatDate(laundry.updatedAt)}</>
            )}
          </p>

          <div className="flex gap-2">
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
                  ? "border-orange-300 text-orange-600 hover:bg-orange-50 dark:border-orange-800 dark:text-orange-400 dark:hover:bg-orange-900/20"
                  : "opacity-40 pointer-events-none"
              )}
              disabled={!isValidated}
              onClick={() => setShowClosureModal(true)}
            >
              Fermeture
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

      <ModalConfirmDelete
        open={showDeleteModal}
        onOpenChange={setShowDeleteModal}
        title="Supprimer la laverie ?"
        description={
          <>
            Cette action est <strong className="font-semibold text-destructive">irréversible</strong>.
            La laverie <strong>{laundry.establishmentName}</strong> sera définitivement supprimée.
          </>
        }
        confirmLabel={deleting ? "Suppression..." : "Supprimer"}
        onConfirm={handleDelete}
      />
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
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner className="size-10 text-primary" />
      </div>
    );
  }

  return (
    <>
      <TopAppBar title={t("app.title")} />

      <main className="container flex flex-col gap-6 pb-24 px-4">
        <div>
          <h1 className="text-2xl font-bold">Bonjour, {firstName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Voici l'activité de vos établissements.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-card border border-border shadow-sm p-4 flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-primary">
              <Star className="size-4 fill-primary" />
              <span className="text-xs font-medium text-muted-foreground">Note moyenne</span>
            </div>
            <p className="text-3xl font-bold">—</p>
          </div>
          <div className="rounded-2xl bg-card border border-border shadow-sm p-4 flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-primary">
              <MessageSquare className="size-4" />
              <span className="text-xs font-medium text-muted-foreground">Avis totaux</span>
            </div>
            <p className="text-3xl font-bold">0</p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Mes laveries</h2>
          {laundries.length > 3 && (
            <button
              type="button"
              onClick={() => navigate("/professional/laundries")}
              className="text-sm text-primary font-medium cursor-pointer hover:underline"
            >
              Voir plus →
            </button>
          )}
        </div>

        {laundries.length === 0 ? (
          <EmptyState
            icon={<WashingMachine className="size-6" />}
            title="Aucune laverie"
            description="Ajoutez votre première laverie pour qu'elle apparaisse sur la carte."
            action={
              <Button onClick={() => navigate(ROUTES.PROFESSIONAL.LAUNDRIES_NEW)}>
                <Plus className="size-4" />
                Ajouter une laverie
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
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

      <Button
        aria-label="Ajouter une laverie"
        onClick={() => navigate(ROUTES.PROFESSIONAL.LAUNDRIES_NEW)}
        size="icon-lg"
        className="fixed bottom-24 right-4 rounded-2xl shadow-lg z-30"
      >
        <Plus className="size-6" />
      </Button>
    </>
  );
}
