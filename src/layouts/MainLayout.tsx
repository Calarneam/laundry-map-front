import { Outlet } from "react-router-dom"
import { AuthProvider } from "@/hooks/useAuth"
import { Footer } from "@/components/ui/footer"

export default function MainLayout() {
  return (
    <AuthProvider>
      <Outlet />
      <Footer />
    </AuthProvider>
  )
}
