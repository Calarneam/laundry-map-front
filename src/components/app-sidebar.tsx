import { useTranslation } from "react-i18next";
import { WashingMachine, LogOut } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { resolveNavItems } from "@/components/ui/bottom-nav-bar";
import { useSidebar } from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { ROUTES } from "@/routes";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { state } = useSidebar();
  const { logout } = useAuth();
  const navItems = resolveNavItems();
  const isExpanded = state === "expanded";

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <Sidebar collapsible="icon">
      {/* Header */}
      <SidebarHeader className="py-4 transition-all duration-200">
        <div className={cn("flex w-full items-center", isExpanded ? "gap-3 px-2" : "justify-center px-0")}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80 shadow-sm">
            <WashingMachine
              className="size-5 text-primary-foreground"
              strokeWidth={1.5}
            />
          </div>
          {isExpanded && (
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className="font-display text-sm leading-tight font-bold whitespace-nowrap">
                {t("app.title", { defaultValue: "LaundryMap" })}
              </div>
            </div>
          )}
        </div>
      </SidebarHeader>

      {/* Content */}
      <SidebarContent className="flex-1">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {isExpanded ? t("nav.main", { defaultValue: "Navigation" }) : ""}
          </SidebarGroupLabel>
          <SidebarMenu className="gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => navigate(item.href)}
                    isActive={isActive}
                    tooltip={t(item.labelKey)}
                    className={`transition-all duration-200 group-data-[collapsible=icon]:justify-center ${
                      isActive
                        ? "relative bg-gradient-to-r from-primary/10 to-primary/5 text-primary shadow-sm"
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute top-1/2 left-0 h-6 w-1 -translate-y-1/2 bg-gradient-to-b from-primary to-primary/70 transition-all duration-200" />
                    )}
                    <span className="flex h-5 w-5 items-center justify-center transition-transform duration-200 group-data-[state=collapsed]:scale-110">
                      {item.icon}
                    </span>
                    <span className="truncate text-sm font-medium group-data-[collapsible=icon]:hidden">
                      {t(item.labelKey)}
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer — logout */}
      <SidebarFooter className="py-3 transition-all duration-200">
        <div className="px-2 pb-2 group-data-[collapsible=icon]:hidden">
          <Link
            to={ROUTES.LEGAL_NOTICES}
            className="block text-xs text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
          >
            {t("legalNotices.linkLabel")}
          </Link>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              tooltip={t("nav.logout", { defaultValue: "Déconnexion" })}
              className="text-muted-foreground transition-colors duration-200 hover:bg-destructive/10 hover:text-destructive group-data-[collapsible=icon]:justify-center"
            >
              <span className="flex h-5 w-5 items-center justify-center">
                <LogOut className="size-4" />
              </span>
              <span className="truncate text-sm font-medium group-data-[collapsible=icon]:hidden">
                {t("nav.logout", { defaultValue: "Déconnexion" })}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

export default AppSidebar;
