import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { WashingMachine } from "lucide-react";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { MachineBadge } from "@/components/ui/machine-badge";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { PasswordStrengthIndicator } from "@/components/ui/password-strength-indicator";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/routes";
import { authService } from "@/services/auth.service";
import { toast } from "@/components/ui/sonner";
import { Spinner } from "@/components/ui/spinner";

interface IResetPasswordFormData {
  password: string;
  confirmPassword: string;
}

function ResetPassword() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
  } = useForm<IResetPasswordFormData>({ mode: "onChange" });

  const passwordValue = useWatch({ control, name: "password", defaultValue: "" });

  const onSubmit = async (data: IResetPasswordFormData) => {
    if (!token) return;
    setIsLoading(true);
    try {
      await authService.resetPassword(token, data.password);
      toast.banner.success(t('auth.resetPassword.success'), {
        description: t('auth.resetPassword.successDescription'),
      });
      navigate(ROUTES.LOGIN);
    } catch {
      toast.banner.error(t('auth.resetPassword.error'), {
        description: t('auth.resetPassword.errorDescription'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <>
        <TopAppBar title="LaundryMap" />
        <main className="flex flex-col items-center justify-start gap-4 mt-10">
          <p className="text-muted-foreground text-center">
            {t('auth.resetPassword.invalidToken')}
          </p>
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className={buttonVariants({ variant: "default", size: "lg" })}
          >
            {t('auth.resetPassword.requestNewLink')}
          </Link>
        </main>
      </>
    );
  }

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
          <h1 className="text-3xl font-bold">{t('auth.resetPassword.title')}</h1>
          <p className="text-muted-foreground text-center">
            {t('auth.resetPassword.description')}
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5 w-full mt-4"
          noValidate
        >
          <Field>
            <FieldLabel>{t('auth.form.passwordLabel')} <span className="text-red-500">*</span></FieldLabel>
            <PasswordInput
              placeholder={t('auth.form.passwordPlaceholder')}
              aria-invalid={!!errors.password}
              {...register("password", {
                required: t('auth.errors.passwordRequired'),
                minLength: {
                  value: 8,
                  message: t('auth.errors.passwordMinLength'),
                },
                validate: {
                  hasDigit: (v) => /\d/.test(v) || t('auth.errors.passwordDigit'),
                  hasSpecial: (v) => /[^A-Za-z0-9]/.test(v) || t('auth.errors.passwordSpecialChar'),
                },
              })}
            />
            <FieldError>{errors.password?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel>{t('auth.form.confirmPasswordLabel')} <span className="text-red-500">*</span></FieldLabel>
            <PasswordInput
              placeholder={t('auth.form.confirmPasswordPlaceholder')}
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword", {
                required: t('auth.errors.confirmPasswordRequired'),
                validate: (v) => v === passwordValue || t('auth.errors.passwordsDontMatch'),
              })}
            />
            <FieldError>{errors.confirmPassword?.message}</FieldError>
          </Field>

          <PasswordStrengthIndicator value={passwordValue} />

          <Button type="submit" size="lg" className="w-full mt-2" disabled={!isValid}>
            {t('auth.resetPassword.submit')}
          </Button>
        </form>

        <div className="flex items-center justify-center">
          <Link
            to={ROUTES.LOGIN}
            className={buttonVariants({ variant: "link" })}
          >
            {t('auth.forgotPassword.backToLogin')}
          </Link>
        </div>
      </main>
    </>
  );
}

export default ResetPassword;
