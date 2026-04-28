import { Check, WashingMachine } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { MachineBadge } from "@/components/ui/machine-badge";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Button, buttonVariants } from "@/components/ui/button";
import { SeparatorWithText } from "@/components/ui/separator-with-text";
import { ButtonGoogle } from "@/components/ui/button-google";
import { ROUTES } from "@/routes";
import { authService } from "@/services/auth.service";
import { toast } from "@/components/ui/sonner";
import { Spinner } from "@/components/ui/spinner";
import { API_BASE_URL } from "@/services/api";
import { getUserRolesFromCookie } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

export interface ILoginFormData {
  email: string;
  password: string;
  acceptTerms: boolean;
}

function Login() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
  } = useForm<ILoginFormData>({ mode: "onChange" });

  // Afficher l'erreur Google si redirigé avec ?error=
  useEffect(() => {
    const googleError = searchParams.get("error");
    if (googleError) {
      toast.banner.error(t('auth.login.googleError'));
    }
  }, [searchParams, t]);

  const onSubmit = async (data: ILoginFormData) => {
    setIsLoading(true);
    try {
      await authService.login(data);
      toast.banner.success(t('auth.login.success'), {
        description: t('auth.login.successDescription'),
      });
      const roles = getUserRolesFromCookie();
      if (roles.includes("ROLE_ADMIN")) {
        navigate(ROUTES.ADMIN.PROFESSIONALS);
      } else if (roles.includes("ROLE_PROFESSIONAL")) {
        const me = await authService.me();
        navigate(me.companyName ? ROUTES.HOME : ROUTES.PROFESSIONAL_ONBOARDING);
      } else {
        navigate(ROUTES.HOME);
      }
    } catch (error) {
      toast.banner.error(t('auth.login.error'), {
        description: error instanceof Error ? t(error.message) : t('auth.login.errorDescription'),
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
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <Spinner className="size-10 text-primary" />
        </div>
      )}
      <TopAppBar title="LaundryMap" />
      <MachineBadge Icon={WashingMachine} status="available" showStatusLabel={false} />
      <main className="flex flex-col items-center justify-start gap-4">
                <div className="flex flex-col items-center justify-center gap-2">
                    <h1 className="text-3xl font-bold">{t('auth.login.title')}</h1>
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
                  <div className="flex flex-col gap-2">
                    <Controller
                      name="acceptTerms"
                      control={control}
                      rules={{ required: t('auth.login.acceptTermsError') }}
                      render={({ field }) => (
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <Checkbox
                              id="acceptTerms"
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              aria-invalid={!!errors.acceptTerms}
                            />
                            <label htmlFor="acceptTerms" className="text-sm text-muted-foreground leading-snug cursor-pointer select-none">
                              {t('auth.login.acceptTermsPrefix')}{" "}
                              <Link to={ROUTES.TERMS_OF_SERVICE} className="text-primary underline underline-offset-2 hover:text-primary/80">
                                {t('auth.login.acceptTermsCgu')}
                              </Link>
                              {" "}{t('auth.login.acceptTermsAnd')}{" "}
                              <Link to={ROUTES.TERMS_OF_SALE} className="text-primary underline underline-offset-2 hover:text-primary/80">
                                {t('auth.login.acceptTermsCgv')}
                              </Link>
                            </label>
                          </div>
                          {errors.acceptTerms && (
                            <p className="text-xs text-destructive">{errors.acceptTerms.message}</p>
                          )}
                        </div>
                      )}
                    />
                    <div className="flex justify-end">
                      <Link
                        to={ROUTES.FORGOT_PASSWORD}
                        className={buttonVariants({ variant: "link", size: "sm" })}
                      >
                        {t('auth.login.forgotPassword')}
                      </Link>
                    </div>
                  </div>
                  <Button type="submit" size="lg" className="w-full mt-2" disabled={!isValid}>
                    {t('auth.form.submitLogin')}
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
                  <p className="text-muted text-center">
                      {t('auth.login.noAccountLink')}
                  </p>
                  <Link 
                    to={ROUTES.REGISTER.USER}
                    className={buttonVariants({ variant: "link" })} 
                  >
                      {t('auth.login.registerLink')}
                  </Link>
                </div>
      </main>
    </>
  );
}

export default Login;