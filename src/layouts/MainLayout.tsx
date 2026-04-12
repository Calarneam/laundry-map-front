import { Outlet } from "react-router-dom"
import { Footer } from "@/components/ui/footer"
import { SidebarNav } from "@/components/ui/sidebar-nav"

export default function MainLayout() {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col">
        <SidebarNav />
      </aside>

      {/* Page content */}
      <div className="lg:ml-64">
        <div className="pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] lg:pb-0">
          <div className="mx-auto w-full md:max-w-2xl md:px-6 md:py-8 lg:max-w-3xl lg:px-10 lg:py-10">
            <Outlet />
          </div>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <Footer className="lg:hidden" />
    </>
  )
}
