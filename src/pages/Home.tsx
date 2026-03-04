import { Button } from "@/components/ui/button";

function Home() {
  return (
    <>
      <a href="#main-content" className="skip-to-main">Aller au contenu principal</a>
      <main id="main-content" className="content">
        <h1>Laundry Map</h1>
        <p>Home Page</p>
        <Button variant="outline">Click me</Button>
      </main>
    </>
  );
}

export default Home;
