import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { ROUTES } from "@/routes";
import { Button } from "@/components/ui/button";
import {
  LogIn,
  UserPlus,
  Briefcase,
  ShieldCheck,
  Palette,
  LogOut,
} from "lucide-react";

function Home() {
  const { t } = useTranslation();
  const { user, isAuthenticated, logout } = useAuth();

  const links = [
    { to: ROUTES.LOGIN, label: t("auth.form.submitLogin"), icon: LogIn, public: true },
    { to: ROUTES.REGISTER.USER, label: t("auth.form.submitRegister"), icon: UserPlus, public: true },
    { to: ROUTES.REGISTER.PRO, label: t("auth.register.professionalRegisterLink") + " (Pro)", icon: Briefcase, public: true },
    { to: ROUTES.ADMIN.PROFESSIONALS, label: "Admin - " + t("admin.layout.tabs.professionals"), icon: ShieldCheck, public: false },
    { to: ROUTES.COMPONENTS_LIBRARY, label: "Components Library", icon: Palette, public: true },
  ];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground">{t("app.title")}</h1>
          <p className="text-muted-foreground">{t("app.comingSoon")}</p>
          {isAuthenticated && user && (
            <p className="text-sm text-primary font-medium">
              {user.email}
            </p>
          )}
        </div>

        <nav className="space-y-3">
          {links.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="block">
              <Button variant="outline" size="lg" className="w-full justify-start gap-3 rounded-xl">
                <Icon className="size-5 shrink-0" strokeWidth={1.75} />
                {label}
              </Button>
            </Link>
          ))}

          {isAuthenticated && (
            <Button
              variant="outline"
              size="lg"
              className="w-full justify-start gap-3 rounded-xl text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600"
              onClick={() => logout()}
            >
              <LogOut className="size-5 shrink-0" strokeWidth={1.75} />
              {t("auth.form.submitLogin") === "Log in" ? "Logout" : "Deconnexion"}
            </Button>
          )}
        </nav>
      </div>
    </div>
  );
}

export default Home;
