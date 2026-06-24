import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { WashingMachine } from "lucide-react";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { Field, FieldLabel, FieldError, FormError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Button, buttonVariants } from "@/components/ui/button";
import { SeparatorWithText } from "@/components/ui/separator-with-text";
import { ButtonGoogle } from "@/components/ui/button-google";
import { ROUTES } from "@/routes";
import { authService } from "@/services/auth.service";
import { Spinner } from "@/components/ui/spinner";
import { API_BASE_URL } from "@/services/api";
import { getUserRolesFromCookie } from "@/lib/utils";
import { translateApiError } from "@/lib/translateApiError";

export interface ILoginFormData {
  email: string;
  password: string;
}

function Login() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isValid },
  } = useForm<ILoginFormData>({ mode: "onChange" });

  useEffect(() => {
    const googleError = searchParams.get("error");
    if (googleError) {
      setError("root", { message: t('auth.login.googleError') });
    }
  }, [searchParams, t, setError]);

  const onSubmit = async (data: ILoginFormData) => {
    setIsLoading(true);
    try {
      await authService.login(data);
      const roles = getUserRolesFromCookie();
      if (from) {
        navigate(from, { replace: true });
      } else if (roles.includes("ROLE_ADMIN")) {
        navigate(ROUTES.ADMIN.PROFESSIONALS);
      } else if (roles.includes("ROLE_PROFESSIONAL")) {
        const me = await authService.me();
        navigate(me.companyName ? ROUTES.HOME : ROUTES.PROFESSIONAL_ONBOARDING);
      } else {
        navigate(ROUTES.HOME);
      }
    } catch (error) {
      setError("root", {
        message: translateApiError(t, error, "auth.login.errorDescription"),
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE_URL}/auth/google`;
  };

  return (
    <>
      <TopAppBar title={t('auth.login.title')} />
      <main className="flex flex-col items-center justify-start gap-4">

        {/* ── Brand mark ── */}
        <div className="flex flex-col items-center gap-2 pb-2">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary shadow-lg shadow-primary/20">
            <WashingMachine className="size-8 text-white" strokeWidth={1.5} aria-hidden />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary/60">
            Laundry Map
          </span>
        </div>

        <div className="flex flex-col items-center justify-center gap-2">
          <p className="text-muted-foreground text-center">
            {t('auth.login.description')}
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5 w-full mt-4"
          noValidate
        >
          <Field className="flex-1">
            <FieldLabel>{t('auth.form.emailLabel')}</FieldLabel>
            <Input placeholder={t('auth.form.emailPlaceholder')} aria-invalid={!!errors.email} {...register("email", { required: t('auth.errors.emailRequired') })} />
            <FieldError>{errors.email?.message}</FieldError>
          </Field>
          <Field className="flex-1">
            <FieldLabel>{t('auth.form.passwordLabel')}</FieldLabel>
            <PasswordInput placeholder={t('auth.form.passwordPlaceholderLogin')} aria-invalid={!!errors.password} {...register("password", { required: t('auth.errors.passwordRequired') })} />
            <FieldError>{errors.password?.message}</FieldError>
          </Field>
          <div className="flex justify-end">
            <Link
              to={ROUTES.FORGOT_PASSWORD}
              className={buttonVariants({ variant: "link", size: "sm" })}
            >
              {t('auth.login.forgotPassword')}
            </Link>
          </div>
          {errors.root && <FormError>{errors.root.message}</FormError>}
          <Button type="submit" size="lg" className="w-full mt-2" disabled={!isValid || isLoading}>
            {isLoading ? <Spinner className="size-4" /> : t('auth.form.submitLogin')}
          </Button>
        </form>

        <div className="flex flex-col items-center justify-center w-full">
          <SeparatorWithText label={t('auth.login.orLoginWith')} />
          <ButtonGoogle
            label={t('auth.login.googleButton')}
            onClick={handleGoogleLogin}
          />
        </div>

        <div className="flex items-center justify-center">
          <p className="text-muted-foreground text-center">
            {t('auth.login.noAccountLink')}
          </p>
          <Link
            to={ROUTES.REGISTER.USER}
            className={buttonVariants({ variant: "link" })}
          >
            {t('auth.login.registerLink')}
          </Link>
        </div>

        <Link
          to={ROUTES.LEGAL_NOTICES}
          className="pb-2 text-center text-sm text-muted-foreground underline underline-offset-2"
        >
          {t("legalNotices.linkLabel")}
        </Link>
      </main>
    </>
  );
}

export default Login;
