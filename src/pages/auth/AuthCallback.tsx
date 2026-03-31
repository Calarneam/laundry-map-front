import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "@/components/ui/sonner";
import { Spinner } from "@/components/ui/spinner";
import { ROUTES } from "@/routes";

function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    const error = searchParams.get("error");

    if (error) {
      toast.banner.error(t("auth.login.error"), {
        description: t("auth.login.errorDescription"),
      });
      navigate(ROUTES.LOGIN, { replace: true });
    } else {
      navigate(ROUTES.HOME, { replace: true });
    }
  }, [searchParams, navigate, t]);

  return (
    <div className="flex h-screen items-center justify-center">
      <Spinner className="size-10 text-primary" />
    </div>
  );
}

export default AuthCallback;
