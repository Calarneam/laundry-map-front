import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { WashingMachine } from "lucide-react";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { MachineBadge } from "@/components/ui/machine-badge";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/routes";
import { authService } from "@/services/auth.service";
import { toast } from "@/components/ui/sonner";
import { Spinner } from "@/components/ui/spinner";

interface IForgotPasswordFormData {
  email: string;
}

function ForgotPassword() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<IForgotPasswordFormData>({ mode: "onChange" });

  const onSubmit = async (data: IForgotPasswordFormData) => {
    setIsLoading(true);
    try {
      await authService.forgotPassword(data.email);
      setEmailSent(true);
      toast.banner.success(t('auth.forgotPassword.success'), {
        description: t('auth.forgotPassword.successDescription'),
      });
    } catch {
      toast.banner.error(t('auth.forgotPassword.error'), {
        description: t('auth.forgotPassword.errorDescription'),
      });
    } finally {
      setIsLoading(false);
    }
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
          <h1 className="text-3xl font-bold">{t('auth.forgotPassword.title')}</h1>
          <p className="text-muted-foreground text-center">
            {t('auth.forgotPassword.description')}
          </p>
        </div>

        {emailSent ? (
          <div className="flex flex-col items-center gap-4 mt-4">
            <p className="text-center text-muted-foreground">
              {t('auth.forgotPassword.checkEmail')}
            </p>
            <Link
              to={ROUTES.LOGIN}
              className={buttonVariants({ variant: "default", size: "lg" })}
            >
              {t('auth.forgotPassword.backToLogin')}
            </Link>
          </div>
        ) : (
          <>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-5 w-full mt-4"
              noValidate
            >
              <Field className="flex-1">
                <FieldLabel>{t('auth.form.emailLabel')}</FieldLabel>
                <Input
                  type="email"
                  placeholder={t('auth.form.emailPlaceholder')}
                  aria-invalid={!!errors.email}
                  {...register("email", {
                    required: t('auth.errors.emailRequired'),
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: t('auth.errors.emailInvalid'),
                    },
                  })}
                />
                <FieldError>{errors.email?.message}</FieldError>
              </Field>
              <Button type="submit" size="lg" className="w-full mt-2" disabled={!isValid}>
                {t('auth.forgotPassword.submit')}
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
          </>
        )}
      </main>
    </>
  );
}

export default ForgotPassword;
