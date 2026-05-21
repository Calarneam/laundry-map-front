import { Outlet, useLocation } from "react-router-dom";
import { Footer } from "@/components/ui/footer";
import { SidebarProvider } from "@/components/ui/sidebar";
import AppSidebar from "@/components/app-sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useEffect } from "react";

export default function MainLayout() {
  const isMobile = useIsMobile();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    // Global mobile layout uses body px-4; admin screens must be edge-to-edge.
    document.body.classList.toggle("no-body-padding-x", isAdminRoute);
    return () => {
      document.body.classList.remove("no-body-padding-x");
    };
  }, [isAdminRoute]);

  return (
    <SidebarProvider>
      {/* Desktop sidebar only — never mount on mobile to avoid the Sheet portal */}
      {!isMobile && (
        <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:flex-col">
          <AppSidebar />
        </aside>
      )}

      {/* Page content */}
      <div className="flex-1 min-w-0 lg:ml-64">
        <div className="pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] lg:pb-0">
          <div
            className={
              isAdminRoute
                ? "w-full"
                : "mx-auto w-full md:max-w-2xl md:px-6 md:py-8 lg:max-w-3xl lg:px-10 lg:py-10"
            }
          >
            <main>
              <Outlet />
            </main>
          </div>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <Footer className="lg:hidden" />
    </SidebarProvider>
  );
}
