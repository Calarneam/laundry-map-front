import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/components/ui/sonner";
import { Spinner } from "@/components/ui/spinner";
import { ROUTES } from "@/routes";

function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { refreshUser } = useAuth();

  useEffect(() => {
    const error = searchParams.get("error");

    if (error) {
      toast.banner.error(t('auth.login.error'), {
        description: t('auth.login.errorDescription'),
      });
      navigate(ROUTES.LOGIN, { replace: true });
    } else {
      refreshUser().then(() => {
        navigate(ROUTES.HOME, { replace: true });
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, navigate]);

  return (
    <div className="flex items-center justify-center h-screen">
      <Spinner className="size-10 text-primary" />
    </div>
  );
}

export default AuthCallback;
