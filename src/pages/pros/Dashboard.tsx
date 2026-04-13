import { useTranslation } from "react-i18next";
import { useLoaderData } from "react-router-dom";
import { MessageSquareMore , Star, Plus, ArrowRight } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { LaundryCardPro } from "@/components/ui/laundry-card-pro";
import type { ProLaundry } from "@/services/pro.service";
import type { IProfessionalProfile } from "@/types/user";

export default function Dashboard() {
  const { t } = useTranslation();
  const { laundries, user } = useLoaderData() as { laundries: ProLaundry[], user: IProfessionalProfile };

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
            {laundries.length > 3 && (
              <Button variant="link">{t("professional.dashboard.viewMore")} <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" /></Button>
            )}
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {laundries.map((laundry) => (
              <li key={laundry.id}>
                <LaundryCardPro laundry={laundry} />
              </li>
            ))}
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