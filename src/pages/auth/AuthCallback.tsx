import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "@/components/ui/sonner";
import { Spinner } from "@/components/ui/spinner";
import { ROUTES } from "@/routes";
import { getUserRolesFromCookie } from "@/lib/utils";
import { authService } from "@/services/auth.service";

function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    const error = searchParams.get("error");

    if (error) {
      toast.banner.error(t('auth.login.error'), {
        description: t('auth.login.errorDescription'),
      });
      navigate(ROUTES.LOGIN, { replace: true });
    } else {
      const roles = getUserRolesFromCookie();
      if (roles.includes("ROLE_ADMIN")) {
        navigate(ROUTES.ADMIN.REQUESTS_PROFESSIONALS, { replace: true });
      } else if (roles.includes("ROLE_PROFESSIONAL")) {
        authService.me().then((me) => {
          navigate(me.companyName ? ROUTES.HOME : ROUTES.PROFESSIONAL_ONBOARDING, { replace: true });
        }).catch(() => {
          navigate(ROUTES.PROFESSIONAL_ONBOARDING, { replace: true });
        });
      } else {
        navigate(ROUTES.HOME, { replace: true });
      }
    }
  }, [searchParams, navigate, t]);

  return (
    <div className="flex items-center justify-center h-screen">
      <Spinner className="size-10 text-primary" />
    </div>
  );
}

export default AuthCallback;
