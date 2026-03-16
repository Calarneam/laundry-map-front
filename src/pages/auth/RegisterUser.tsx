import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { ButtonGoogle } from "@/components/ui/button-google";
import { SeparatorWithText } from "@/components/ui/separator-with-text";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { PasswordStrengthIndicator } from "@/components/ui/password-strength-indicator";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

type RegisterFormData = {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
};

function RegisterUser() {
    const { t } = useTranslation();
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isValid },
    } = useForm<RegisterFormData>({ mode: "onChange" });

    const passwordValue = watch("password", "");

    const onSubmit = (data: RegisterFormData) => {
        console.log(data);
    };

    return (
        <div className="w-full h-screen flex flex-col items-center justify-start">
            <main className="container flex flex-col items-center justify-start gap-4">
                <div className="flex flex-col items-center justify-center gap-2">
                    <h1 className="text-3xl font-bold">{t('auth.register.title')}</h1>
                    <p className="text-muted-foreground text-center">
                        {t('auth.register.description')}
                    </p>
                </div>

                <div className="flex flex-col items-center justify-center gap-8 w-full mt-4">
                    <ButtonGoogle label={t('auth.register.googleButton')} />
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
                            <FieldLabel>{t('auth.register.firstNameLabel')} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t('auth.register.firstNamePlaceholder')}
                                aria-invalid={!!errors.firstName}
                                {...register("firstName", {
                                    required: t('auth.errors.firstNameRequired'),
                                })}
                            />
                            <FieldError>{errors.firstName?.message}</FieldError>
                        </Field>

                        <Field className="flex-1">
                            <FieldLabel>{t('auth.register.lastNameLabel')} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t('auth.register.lastNamePlaceholder')}
                                aria-invalid={!!errors.lastName}
                                {...register("lastName", {
                                    required: t('auth.errors.lastNameRequired'),
                                })}
                            />
                            <FieldError>{errors.lastName?.message}</FieldError>
                        </Field>
                    </div>

                    {/* Email */}
                    <Field>
                        <FieldLabel>{t('auth.register.emailLabel')} <span className="text-red-500">*</span></FieldLabel>
                        <Input
                            type="email"
                            placeholder={t('auth.register.emailPlaceholder')}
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
                        <FieldLabel>{t('auth.register.passwordLabel')} <span className="text-red-500">*</span></FieldLabel>
                        <PasswordInput
                            placeholder={t('auth.register.passwordPlaceholder')}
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
                        <FieldLabel>{t('auth.register.confirmPasswordLabel')} <span className="text-red-500">*</span></FieldLabel>
                        <PasswordInput
                            placeholder={t('auth.register.confirmPasswordPlaceholder')}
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

                    {/* Bouton Inscription */}
                    <Button type="submit" size="lg" className="w-full mt-2" disabled={!isValid}>
                        Inscription
                    </Button>
                </form>

                <div className="flex flex-col items-center justify-center">
                    <div className="flex items-center justify-center">
                        <p className="text-muted-foreground text-center">
                            {t('auth.register.alreadyHaveAccount')}
                        </p>
                        <Button variant="link">
                            {t('auth.register.loginLink')}
                        </Button>
                    </div>

                <div className="flex items-center justify-center">
                        <p className="text-muted-foreground text-center">
                            {t('auth.register.areYouProfessional')}
                        </p>
                        <Button variant="link">
                            {t('auth.register.professionalRegisterLink')}
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default RegisterUser;