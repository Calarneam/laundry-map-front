import { WashingMachine } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Header } from "@/components/ui/header";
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

export interface ILoginFormData {
  email: string;
  password: string;
}

function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ILoginFormData>({ mode: "onChange" });

  const onSubmit = async (data: ILoginFormData) => {
    try {
      await authService.login(data);
      toast.banner.success(t('auth.login.success'), {
        description: t('auth.login.successDescription'),
      });
      navigate(ROUTES.HOME);
    } catch (error) {
      toast.banner.error(t('auth.login.error'), {
        description: error instanceof Error ? error.message : t('auth.login.errorDescription'),
      });
    }
  }

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-start">
      <Header>LaundryMap</Header>
      <MachineBadge Icon={WashingMachine} status="available" showStatusLabel={false} />
      <main className="container flex flex-col items-center justify-start gap-4">
                <div className="flex flex-col items-center justify-center gap-2">
                    <h1 className="text-3xl font-bold">Heureux de vous revoir</h1>
                    <p className="text-muted-foreground text-center">
                        Connectez-vous pour suivre vos machines et trouver des laveries à proximité.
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
                  <Button type="submit" size="lg" className="w-full mt-2" disabled={!isValid}>
                    {t('auth.form.submitLogin')}
                  </Button>
                </form>

                <div className="flex flex-col items-center justify-center w-full">
                    <SeparatorWithText label={t('auth.login.orLoginWith')} />
                    <ButtonGoogle label={t('auth.login.googleButton')} />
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
    </div>
  );
}

export default Login;