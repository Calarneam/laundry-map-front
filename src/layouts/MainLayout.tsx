import { Outlet } from "react-router-dom"
import { Footer } from "@/components/ui/footer"

export default function MainLayout() {
  return (
    <>
    <div className="w-full pb-13">
      <Outlet />
    </div>
    <Footer />
    </>
  )
}
