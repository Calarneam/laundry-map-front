import { Button, buttonVariants } from "@/components/ui/button";
import { ButtonGoogle } from "@/components/ui/button-google";

function Home() {
  const handleGoogleClick = () => {
    console.log("Google button clicked");
  };

  return (
    <>
    <div className="w-full h-screen flex flex-col items-center justify-start p-8">
      <main className="container flex flex-col items-center justify-start gap-4">
        <Button variant="outline">Click me</Button>
        <ButtonGoogle onClick={handleGoogleClick} />
      </main>
    </div>
    </>
  );
}

export default Home;
