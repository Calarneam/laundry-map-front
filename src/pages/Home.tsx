import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/components/LanguageSwitcher";

function Home() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 pb-20">
      <main className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-foreground">{t("app.title")}</h1>
        <p className="text-muted-foreground">{t("app.comingSoon")}</p>
        <LanguageSwitcher />
      </main>
    </div>
  );
}

export default Home;
