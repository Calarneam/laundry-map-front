import { useTranslation } from "react-i18next";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/routes";

export default function TermsOfSale() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(ROUTES.HOME);
    }
  };

  const articles = [
    "object",
    "editor",
    "services",
    "pricing",
    "registration",
    "withdrawal",
    "laundryMapObligations",
    "professionalObligations",
    "liability",
    "forceMajeure",
    "termination",
    "law",
    "contact",
  ] as const;

  return (
    <>
      <TopAppBar showBack onBack={handleBack} title={t("app.title")} />
      <main className="container mx-auto max-w-2xl py-8 px-4 flex flex-col gap-6">
        <h1 className="text-2xl font-bold">{t("sale.title")}</h1>
        <p className="text-sm text-muted-foreground">{t("sale.lastUpdated")}</p>

        {articles.map((key) => (
          <section key={key} className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">{t(`sale.${key}.title`)}</h2>
            <p className="text-sm text-muted-foreground">{t(`sale.${key}.content`)}</p>
          </section>
        ))}
      </main>
    </>
  );
}
