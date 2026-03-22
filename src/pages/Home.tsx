import { Button } from "@/components/ui/button";
import { ButtonGoogle } from "@/components/ui/button-google";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { authService } from "@/services/auth.service";
import { Footer } from "@/components/ui/footer";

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
    <div className="w-full h-screen flex flex-col items-center justify-start p-8">
      <main className="container flex flex-col items-center justify-start gap-4">
        <h1>Laundry Map</h1>
        <p>Home Page</p>
        <Button variant="outline" onClick={handleMeClick}>Click me</Button>
        <ButtonGoogle onClick={handleGoogleClick} />
        <LanguageSwitcher />
      </main>
      <Footer />
    </div>
    </>
  );
}

export default Home;
