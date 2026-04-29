import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/sonner";
import { LaundryForm, type LaundryFormInitialData, type LaundryFormSubmitData } from "@/components/professional/LaundryForm";
import { proService, type ProLaundry } from "@/services/pro.service";
import { STORAGE_BASE_URL } from "@/services/api";
import { ROUTES } from "@/routes";

const DAYS = [
  { value: "monday", label: "Lundi" },
  { value: "tuesday", label: "Mardi" },
  { value: "wednesday", label: "Mercredi" },
  { value: "thursday", label: "Jeudi" },
  { value: "friday", label: "Vendredi" },
  { value: "saturday", label: "Samedi" },
  { value: "sunday", label: "Dimanche" },
];

const DEFAULT_HOURS = { startTime: "07:00", endTime: "22:00" };

const buildInitialData = (laundry: ProLaundry): LaundryFormInitialData => {
  const openingHours = laundry.isOpenTwentyFourSeven
    ? DAYS.map((d) => ({ day: d.value, ...DEFAULT_HOURS }))
    : DAYS.map((d) => {
      const found = laundry.openingHours.find((h) => h.day === d.value);
      return found ? { day: d.value, startTime: found.startTime, endTime: found.endTime } : { day: d.value, ...DEFAULT_HOURS };
    });

  return {
    establishmentName: laundry.establishmentName,
    description: laundry.description ?? "",
    street: laundry.address?.street ?? "",
    zipCode: String(laundry.address?.zipCode ?? ""),
    city: laundry.address?.city ?? "",
    wiLineClientCode: laundry.wiLineReference ? String(laundry.wiLineReference) : "",
    selectedServices: laundry.services,
    machines: laundry.machines.map((m) => ({
      type: m.type,
      capacity: String(m.capacity),
      price: m.price,
      duration: String(m.duration),
    })),
    isOpenTwentyFourSeven: laundry.isOpenTwentyFourSeven,
    openingHours,
  };
};

export default function EditLaundry() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [pageLoading, setPageLoading] = useState(true);
  const [laundry, setLaundry] = useState<ProLaundry | null>(null);
  const initialPhotoIds = useRef<number[]>([]);

  useEffect(() => {
    if (!id) {
      navigate(ROUTES.PROFESSIONAL.DASHBOARD);
      return;
    }

    proService.getLaundry(parseInt(id))
      .then((loadedLaundry) => {
        setLaundry(loadedLaundry);
        initialPhotoIds.current = (loadedLaundry.photos ?? []).map((p) => p.id);
      })
      .catch(() => {
        toast.banner.error("Impossible de charger la laverie.");
        navigate(ROUTES.PROFESSIONAL.DASHBOARD);
      })
      .finally(() => setPageLoading(false));
  }, [id, navigate]);

  const initialData = useMemo(() => {
    if (!laundry) return undefined;
    return buildInitialData(laundry);
  }, [laundry]);

  const initialExistingPhotos = useMemo(() => {
    if (!laundry) return [];
    return (laundry.photos ?? []).map((photo) => ({
      id: photo.id,
      url: `${STORAGE_BASE_URL}${photo.url}`,
      name: photo.name,
    }));
  }, [laundry]);

  const handleSubmit = async ({ payload, newPhotos, keptExistingPhotoIds }: LaundryFormSubmitData) => {
    if (!id) return;

    const photosChanged =
      newPhotos.length > 0 ||
      keptExistingPhotoIds.length !== initialPhotoIds.current.length;

    await proService.updateLaundry(
      parseInt(id),
      payload,
      newPhotos,
      photosChanged ? keptExistingPhotoIds : undefined,
    );

    toast.banner.success("Laverie mise à jour", {
      description: "Votre laverie est en attente de validation.",
      duration: 6000,
    });
    navigate(ROUTES.PROFESSIONAL.DASHBOARD);
  };

  return pageLoading || !initialData ? (
    <div className="flex items-center justify-center h-screen">
      <Spinner className="size-10 text-primary" />
    </div>
  ) : (
    <LaundryForm
      title="Modifier la laverie"
      submitLabel="Enregistrer les modifications"
      onBack={() => navigate(ROUTES.PROFESSIONAL.DASHBOARD)}
      onSubmit={handleSubmit}
      initialData={initialData}
      initialExistingPhotos={initialExistingPhotos}
      showWiLineHelper={false}
    />
  );
}
