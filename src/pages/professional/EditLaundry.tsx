import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/sonner";
import { LaundryForm, type LaundryFormInitialData, type LaundryFormSubmitData } from "@/components/professional/LaundryForm";
import { proService, type ProLaundry } from "@/services/pro.service";
import { resolveMediaUrl } from "@/services/api";
import { ROUTES } from "@/routes";

const DAYS = [
  { value: "monday" },
  { value: "tuesday" },
  { value: "wednesday" },
  { value: "thursday" },
  { value: "friday" },
  { value: "saturday" },
  { value: "sunday" },
];

const DEFAULT_HOURS = { startTime: "07:00", endTime: "22:00" };

const buildInitialData = (laundry: ProLaundry): LaundryFormInitialData => {
  const openingHours = laundry.isOpenTwentyFourSeven
    ? DAYS.map((d) => ({ day: d.value, ...DEFAULT_HOURS }))
    : laundry.openingHours.length > 0
      ? [...laundry.openingHours]
        .sort((a, b) => {
          const dayOrderDiff = DAYS.findIndex((day) => day.value === a.day) - DAYS.findIndex((day) => day.value === b.day);
          if (dayOrderDiff !== 0) return dayOrderDiff;
          return a.startTime.localeCompare(b.startTime);
        })
        .map((hours) => ({ day: hours.day, startTime: hours.startTime, endTime: hours.endTime }))
      : [];

  return {
    establishmentName: laundry.establishmentName,
    description: laundry.description ?? "",
    street: laundry.address?.street ?? "",
    zipCode: String(laundry.address?.zipCode ?? ""),
    city: laundry.address?.city ?? "",
    wiLineClientCode: laundry.wiLineReference ? String(laundry.wiLineReference) : "",
    contactPhone: laundry.contactPhone ?? "",
    socialLinks: {
      website: laundry.socialLinks?.website ?? "",
      facebook: laundry.socialLinks?.facebook ?? "",
      instagram: laundry.socialLinks?.instagram ?? "",
      x: laundry.socialLinks?.x ?? "",
      linkedin: laundry.socialLinks?.linkedin ?? "",
    },
    selectedServices: laundry.services,
    selectedPaymentMethods: laundry.paymentMethods ?? [],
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
  const { t } = useTranslation();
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
      url: resolveMediaUrl(photo.url),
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
      title={t("professionalLaundryForm.page.editTitle")}
      submitLabel={t("professionalLaundryForm.page.editSubmit")}
      onBack={() => navigate(ROUTES.PROFESSIONAL.DASHBOARD)}
      onSubmit={handleSubmit}
      initialData={initialData}
      initialExistingPhotos={initialExistingPhotos}
      showWiLineHelper={false}
    />
  );
}
