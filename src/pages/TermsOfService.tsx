import { useTranslation } from "react-i18next";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/routes";

export default function TermsOfService() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(ROUTES.HOME);
    }
  };

  return (
    <>
      <TopAppBar showBack onBack={handleBack} title={t("app.title")} />
      <main className="container mx-auto max-w-2xl py-8 px-4 flex flex-col gap-6">
        <h1 className="text-2xl font-bold">{t("terms.title")}</h1>
        <p className="text-sm text-muted-foreground">{t("terms.lastUpdated")}</p>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{t("terms.acceptance.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("terms.acceptance.content")}</p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{t("terms.service.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("terms.service.content")}</p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{t("terms.accounts.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("terms.accounts.content")}</p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{t("terms.data.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("terms.data.content")}</p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{t("terms.liability.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("terms.liability.content")}</p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{t("terms.contact.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("terms.contact.content")}</p>
        </section>
      </main>
    </>
  );
}
