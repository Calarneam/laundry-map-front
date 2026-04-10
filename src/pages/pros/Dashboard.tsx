import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLoaderData } from "react-router-dom";
import { MessageSquareMore , Star, Plus, ArrowRight } from "lucide-react";
import type { IProfessionalProfile } from "@/types/user";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { LaundryCardPro } from "@/components/ui/laundry-card-pro";
import type { LaundryValidationStatus, ClosureState } from "@/components/ui/laundry-card-pro";

export default function Dashboard() {
  const { t } = useTranslation();
  const user = useLoaderData() as IProfessionalProfile;

  const [laundriesNumber, setLaundriesNumber] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const laundries = [
    {
      name: "Laverie du Centre",
      address: "10 Avenue de la Paix",
      rating: 4.7,
      reviewCount: 27,
      validationStatus: "validated" as LaundryValidationStatus,
      createdAt: "2022-04-14",
      updatedAt: "2024-03-12"
    },
    {
      name: "Laverie Sud",
      address: "36 Boulevard du Sud",
      validationStatus: "pending" as LaundryValidationStatus,
      createdAt: "2023-02-10",
      updatedAt: "2024-02-28",
      closureState: "disabled" as ClosureState
    },
    {
      name: "Laverie Express",
      address: "5 Rue du Marché",
      rating: 4.1,
      reviewCount: 12,
      validationStatus: "validated" as LaundryValidationStatus,
      createdAt: "2020-11-20",
      updatedAt: "2024-04-02",
      closureBanner: "Fermeture jusqu'au 12 Avril",
      closureState: "active" as ClosureState
    }
  ]

  useEffect(() => {
    setLaundriesNumber(laundries.length);
  }, [laundries]);

    return (
    <>
      <TopAppBar title={t("professional.dashboard.title")} />
      <main>
        <header className="py-4">
          <h1 className="text-3xl font-bold">{t("professional.dashboard.introMessage", { name: user.firstName })}</h1>
          <p className="text-sm text-muted-foreground">
            {t("professional.dashboard.description")}
          </p>
        </header>
        <dl 
          className="grid grid-cols-2 gap-4"
          aria-label={t("professional.dashboard.stats")}
        >
          <StatCard icon={<Star aria-hidden="true" />} label={t("professional.dashboard.averageRating")} value={4.8} />
          <StatCard icon={<MessageSquareMore aria-hidden="true" />} label={t("professional.dashboard.totalReviews")} value={10000} />
        </dl>

        <section className="my-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold mb-2">{t("professional.dashboard.laundries")}</h2>
            {laundriesNumber > 3 && (
              <Button variant="link">{t("professional.dashboard.viewMore")} <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" /></Button>
            )}
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <li>
              <LaundryCardPro name={laundries[0].name} address={laundries[0].address} rating={laundries[0].rating} reviewCount={laundries[0].reviewCount} validationStatus={laundries[0].validationStatus} createdAt={laundries[0].createdAt} updatedAt={laundries[0].updatedAt} />
            </li>
            <li>
              <LaundryCardPro name={laundries[1].name} address={laundries[1].address} validationStatus={laundries[1].validationStatus} createdAt={laundries[1].createdAt} updatedAt={laundries[1].updatedAt} closureState={laundries[1].closureState} />
            </li>
            <li>
              <LaundryCardPro name={laundries[2].name} address={laundries[2].address} rating={laundries[2].rating} reviewCount={laundries[2].reviewCount} validationStatus={laundries[2].validationStatus} createdAt={laundries[2].createdAt} updatedAt={laundries[2].updatedAt} closureBanner={laundries[2].closureBanner} closureState={laundries[2].closureState} />
            </li>
          </ul>
        </section>
      </main>

      <div className="fixed bottom-20 right-6 flex justify-end z-50">
        <IconButton
          icon={<Plus aria-hidden="true" />}
          aria-label={t("professional.dashboard.addAction")}
        />
      </div>
    </>
  )
}