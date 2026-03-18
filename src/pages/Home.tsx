import { Button } from "@/components/ui/button";
import { ButtonGoogle } from "@/components/ui/button-google";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/components/LanguageSwitcher";

function Home() {
  const handleGoogleClick = () => {
    console.log("Google button clicked");
  };

  const { t } = useTranslation();
  return (
    <>
    <div className="w-full h-screen flex flex-col items-center justify-start p-8">
      <main className="container flex flex-col items-center justify-start gap-4">
        <h1>Laundry Map</h1>
        <p>Home Page</p>
        <Button variant="outline">Click me</Button>
        <ButtonGoogle onClick={handleGoogleClick} />
        <LanguageSwitcher />
      </main>
    </div>
    </>
  );
}

export default Home;
