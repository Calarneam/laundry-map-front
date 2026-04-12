import { useTranslation } from "react-i18next";
import { MapPin, WashingMachine } from "lucide-react";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { SearchInput } from "@/components/ui/search-input";
import { EmptyState } from "@/components/ui/empty-state";

function Home() {
  const { t } = useTranslation();

  return (
    <>
      <TopAppBar title={t("home.title")} />

      <main className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <p className="text-muted-foreground">{t("home.subtitle")}</p>
        </div>

        <SearchInput placeholder={t("home.searchPlaceholder")} disabled />

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-foreground">
            {t("home.nearbyTitle")}
          </h2>

          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-6">
            <EmptyState
              icon={<MapPin className="size-6" />}
              title={t("home.mapComingSoon")}
              description={t("home.cta")}
              size="sm"
            />
          </div>
        </section>
      </main>
    </>
  );
}

export default Home;
