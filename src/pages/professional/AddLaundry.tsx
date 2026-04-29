import { useNavigate } from "react-router-dom";
import { toast } from "@/components/ui/sonner";
import { LaundryForm, type LaundryFormSubmitData } from "@/components/professional/LaundryForm";
import { proService } from "@/services/pro.service";
import { ROUTES } from "@/routes";

export default function AddLaundry() {
  const navigate = useNavigate();

  const handleSubmit = async ({ payload, newPhotos }: LaundryFormSubmitData) => {
    await proService.createLaundry(payload, newPhotos);
    toast.banner.success("Laverie créée", {
      description: "Votre laverie est en attente de validation.",
      duration: 6000,
    });
    navigate(ROUTES.PROFESSIONAL.DASHBOARD);
  };

  return (
    <LaundryForm
      title="Ajouter une laverie"
      submitLabel="Soumettre"
      onBack={() => navigate(ROUTES.PROFESSIONAL.DASHBOARD)}
      onSubmit={handleSubmit}
      showWiLineHelper
    />
  );
}
