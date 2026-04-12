import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Star, MessageSquare, MapPin, Trash2, Plus } from "lucide-react";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { proService, type ProLaundry } from "@/services/pro.service";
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

function ProLaundryCard({ laundry }: { laundry: ProLaundry }) {
  const navigate = useNavigate();
  const isValidated = laundry.status === "validated";
  const addressStr = laundry.address
    ? `${laundry.address.zipCode} ${laundry.address.city}`
    : null;

  return (
    <article className="rounded-2xl bg-card shadow-sm overflow-hidden">
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <StatusBadge status={laundry.status} />
          <button
            type="button"
            aria-label="Supprimer"
            className="p-1 text-muted-foreground hover:text-destructive transition-colors rounded cursor-pointer"
          >
            <Trash2 className="size-5" />
          </button>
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
          >
            Fermeture except.
          </Button>
        </div>
      </div>
    </article>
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
              <ProLaundryCard key={l.id} laundry={l} />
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
