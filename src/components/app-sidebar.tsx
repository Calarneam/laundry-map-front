import { useTranslation } from "react-i18next";
import { WashingMachine } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  AppearanceToggle,
  type AppearanceMode,
} from "@/components/ui/appearance-toggle";
import { useTheme } from "next-themes";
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
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { state } = useSidebar();
  const { theme, setTheme } = useTheme();
  const navItems = resolveNavItems();
  const isExpanded = state === "expanded";

  return (
    <Sidebar collapsible="icon">
      {/* Header */}
      <SidebarHeader className="border-b py-4 transition-all duration-200">
        <div className={cn("flex w-full items-center", isExpanded ? "gap-3 px-2" : "justify-center")}>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80 shadow-sm transition-transform duration-200 group-data-[state=collapsed]:scale-90">
            <WashingMachine
              className="size-5 text-primary-foreground"
              strokeWidth={1.5}
            />
          </div>
          {isExpanded && (
            <div className="min-w-0 flex-1 animate-in fade-in slide-in-from-left-2">
              <div className="font-display text-sm leading-tight font-bold">
                {t("app.title", { defaultValue: "LaundryMap" })}
              </div>
              <div className="text-xs leading-tight text-muted-foreground">
                {t("app.subtitle", { defaultValue: "Find local laundromats" })}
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
                    {/* removed decorative sparkle for active links */}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="border-t py-3 transition-all duration-200">
        <div className="flex items-center justify-between px-2">
          {isExpanded && (
            <div className="flex animate-in gap-6 fade-in slide-in-from-bottom-2">
              <LanguageSwitcher variant="inline" tone="dark" size="sm" />
              <AppearanceToggle
                value={(theme as AppearanceMode | undefined) ?? "system"}
                onChange={setTheme}
                className="ml-2"
              />
            </div>
          )}
          {!isExpanded && (
            <div className="flex w-full justify-center">
              <LanguageSwitcher variant="inline" tone="dark" size="sm" />
            </div>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export default AppSidebar;
