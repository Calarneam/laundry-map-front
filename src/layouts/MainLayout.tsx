import { Outlet } from "react-router-dom"
import { Footer } from "@/components/ui/footer"

export default function MainLayout() {
  return (
    <>
      <Outlet />
      <Footer />
    </>
  )
}
