import { Button } from "@/components/ui/button";
import { ButtonGoogle } from "@/components/ui/button-google";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { authService } from "@/services/auth.service";

function Home() {
  const handleGoogleClick = () => {
    console.log("Google button clicked");
  };

  const handleMeClick = async () => {
    const response = await authService.me();
    console.log(response);
  };

  return (
    <>
      <main className="container flex flex-col items-center justify-start gap-4">
        <h1>Laundry Map</h1>
        <p>Home Page</p>
        <Button variant="outline" onClick={handleMeClick}>Click me</Button>
        <ButtonGoogle onClick={handleGoogleClick} />
        <LanguageSwitcher />
      </main>
    </>
  );
}

export default Home;
