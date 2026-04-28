import { useState } from "react";
import { useForm, useWatch, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { ButtonGoogle } from "@/components/ui/button-google";
import { SeparatorWithText } from "@/components/ui/separator-with-text";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { PasswordStrengthIndicator } from "@/components/ui/password-strength-indicator";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Button, buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Link, useNavigate } from "react-router-dom";
import { ROUTES } from "@/routes";
import { authService } from "@/services/auth.service";
import { toast } from "@/components/ui/sonner";
import { API_BASE_URL } from "@/services/api";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { Checkbox } from "@/components/ui/checkbox";

export interface IRegisterFormData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    acceptTerms: boolean;
};

function RegisterUser() {
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isValid },
    } = useForm<IRegisterFormData>({ mode: "onChange", defaultValues: { acceptTerms: false } });

    const passwordValue = useWatch({ control, name: "password", defaultValue: "" });

    const handleGoogleRegister = () => {
        window.location.href = `${API_BASE_URL}/auth/google`;
    };

    const onSubmit = async (data: IRegisterFormData) => {
        setIsLoading(true);
        try {
          const result = await authService.registerUser(data);
          toast.banner.success(t('auth.register.success'), {
            description: t(result.message),
          });
          navigate(ROUTES.LOGIN);
        } catch (error) {
            if (error instanceof Error) {
                toast.banner.error(t('auth.register.error'), {
                    description: error.message,
                });
            }
        } finally {
          setIsLoading(false);
        }
    };

    return (
        <>
            <TopAppBar showBack onBack={() => navigate(ROUTES.LOGIN)} title={t('app.title')} />
            <div className="relative w-full h-screen flex flex-col items-center justify-start">
            {isLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <Spinner className="size-10 text-primary" />
                </div>
            )}
                <main className="container flex flex-col items-center justify-start gap-4">
                    <div className="flex flex-col items-center justify-center gap-2">
                        <h1 className="text-3xl font-bold">{t('auth.register.title')}</h1>
                        <p className="text-muted-foreground text-center">
                            {t('auth.register.description')}
                        </p>
                    </div>

                <div className="flex flex-col items-center justify-center gap-4 w-full mt-4">
                    <ButtonGoogle label={t('auth.register.googleButton')} onClick={handleGoogleRegister} />
                    <SeparatorWithText label={t('auth.register.orRegisterWith')} />
                </div>

                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-5 w-full mt-2"
                        noValidate
                    >
                        {/* Prénom / Nom */}
                        <div className="flex gap-4">
                            <Field className="flex-1">
                                <FieldLabel>{t('auth.form.firstNameLabel')} <span className="text-red-500">*</span></FieldLabel>
                                <Input
                                    placeholder={t('auth.form.firstNamePlaceholder')}
                                    aria-invalid={!!errors.firstName}
                                    maxLength={50}
                                    {...register("firstName", {
                                        required: t('auth.errors.firstNameRequired'),
                                        maxLength: { value: 50, message: t("auth.errors.nameTooLong") },
                                    })}
                                />
                                <FieldError>{errors.firstName?.message}</FieldError>
                            </Field>

                            <Field className="flex-1">
                                <FieldLabel>{t('auth.form.lastNameLabel')} <span className="text-red-500">*</span></FieldLabel>
                                <Input
                                    placeholder={t('auth.form.lastNamePlaceholder')}
                                    aria-invalid={!!errors.lastName}
                                    maxLength={50}
                                    {...register("lastName", {
                                        required: t('auth.errors.lastNameRequired'),
                                        maxLength: { value: 50, message: t("auth.errors.nameTooLong") },
                                    })}
                                />
                                <FieldError>{errors.lastName?.message}</FieldError>
                            </Field>
                        </div>

                        {/* Email */}
                        <Field>
                            <FieldLabel>{t('auth.form.emailLabel')} <span className="text-red-500">*</span></FieldLabel>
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

                        {/* Mot de passe */}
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
                                        hasDigit: (v) =>
                                            /\d/.test(v) || t('auth.errors.passwordDigit'),
                                        hasSpecial: (v) =>
                                            /[^A-Za-z0-9]/.test(v) ||
                                            t('auth.errors.passwordSpecialChar'),
                                    },
                                })}
                            />
                            <FieldError>{errors.password?.message}</FieldError>
                        </Field>

                        {/* Confirmez le mot de passe */}
                        <Field>
                            <FieldLabel>{t('auth.form.confirmPasswordLabel')} <span className="text-red-500">*</span></FieldLabel>
                            <PasswordInput
                                placeholder={t('auth.form.confirmPasswordPlaceholder')}
                                aria-invalid={!!errors.confirmPassword}
                                {...register("confirmPassword", {
                                    required: t('auth.errors.confirmPasswordRequired'),
                                    validate: (v) =>
                                        v === passwordValue ||
                                        t('auth.errors.passwordsDontMatch'),
                                })}
                            />
                            <FieldError>{errors.confirmPassword?.message}</FieldError>
                        </Field>

                        {/* Indicateur de force */}
                        <PasswordStrengthIndicator value={passwordValue} />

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

                        <Button type="submit" size="lg" className="w-full mt-2" disabled={!isValid}>
                            {t('auth.form.submitRegister')}
                        </Button>
                    </form>

                    <div className="flex flex-col items-center justify-center">
                        <div className="flex items-center justify-center">
                            <p className="text-muted text-center">
                                {t('auth.register.alreadyHaveAccount')}
                            </p>
                            <Link 
                            to={ROUTES.LOGIN} 
                            className={buttonVariants({ variant: "link" })}
                            >
                                {t('auth.register.loginLink')}
                            </Link>
                        </div>

                        <div className="flex items-center justify-center">
                            <p className="text-muted text-center">
                                {t('auth.register.areYouProfessional')}
                            </p>
                            <Link 
                            to={ROUTES.REGISTER.PRO}
                            className={buttonVariants({ variant: "link" })} 
                            >
                                {t('auth.register.professionalRegisterLink')}
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}

export default RegisterUser;