import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/components/LanguageSwitcher";

function Home() {
  const { t } = useTranslation();
  return (
    <>
      <a href="#main-content" className="skip-to-main">{t('accessibility.skipToMainContent')}</a>
      <main id="main-content" className="content">
        <h1>Laundry Map</h1>
        <p>Home Page</p>
        <Button variant="outline">Click me</Button>
        <LanguageSwitcher />
      </main>
    </>
  );
}

export default Home;
