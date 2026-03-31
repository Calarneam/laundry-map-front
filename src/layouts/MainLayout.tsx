import { Outlet } from "react-router-dom";
import { Footer } from "@/components/ui/footer";

export default function MainLayout() {
  return (
    <>
      <div className="w-full pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))]">
        <Outlet />
      </div>
      <Footer />
    </>
  );
}
