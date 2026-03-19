import { useState } from "react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/ui/header";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldLabel, FieldError, FieldSet, FieldLegend } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { PasswordStrengthIndicator } from "@/components/ui/password-strength-indicator";
import { Spinner } from "@/components/ui/spinner";
import { MachineBadge } from "@/components/ui/machine-badge";
import { Store } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { ROUTES } from "@/routes";
import { authService } from "@/services/auth.service";
import { toast } from "@/components/ui/sonner";

export interface IRegisterProfessionalFormData {
    firstName: string;
    lastName: string;
    companyName: string;
    email: string;
    password: string;
    confirmPassword: string;
    street: string;
    postalCode: string;
    city: string;
    country: string;
    siren: string;
    apeCode: string;
}

function RegisterProfessional() {
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isValid },
    } = useForm<IRegisterProfessionalFormData>({ mode: "onChange" });
    const passwordValue = useWatch({ control, name: "password", defaultValue: "" });

    const onSubmit: SubmitHandler<IRegisterProfessionalFormData> = async (data) => {
        setIsLoading(true);
        try {
          const result = await authService.registerProfessional(data);
          console.log(result);
          toast.banner.success(t('auth.register.success'), {
            description: t('auth.register.successDescription'),
            duration: 10000,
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
            <Header backLink={ROUTES.HOME}>{t("app.title")}</Header>
            <MachineBadge Icon={Store} status="available" showStatusLabel={false} />
            <div className="relative w-full h-screen flex flex-col items-center justify-start">
                {isLoading && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                        <Spinner className="size-10 text-primary" />
                    </div>
                )}
                <main className="container flex flex-col items-center justify-start gap-4">
                    <div className="flex flex-col items-center justify-center gap-2">
                        <h1 className="text-3xl font-bold">{t("auth.register.title")}</h1>
                        <p className="text-muted-foreground text-center">
                            {t("auth.register.description")}
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-5 w-full mt-2"
                        noValidate
                    >
                        <div className="flex gap-4">
                            <Field className="flex-1">
                                <FieldLabel>{t("auth.form.firstNameLabel")} <span className="text-red-500">*</span></FieldLabel>
                                <Input
                                    placeholder={t("auth.form.firstNamePlaceholder")}
                                    aria-invalid={!!errors.firstName}
                                    {...register("firstName", {
                                        required: t("auth.errors.firstNameRequired"),
                                    })}
                                />
                                <FieldError>{errors.firstName?.message}</FieldError>
                            </Field>
                            <Field className="flex-1">
                                <FieldLabel>{t("auth.form.lastNameLabel")} <span className="text-red-500">*</span></FieldLabel>
                                <Input
                                    placeholder={t("auth.form.lastNamePlaceholder")}
                                    aria-invalid={!!errors.lastName}
                                    {...register("lastName", {
                                        required: t("auth.errors.lastNameRequired"),
                                    })}
                                />
                                <FieldError>{errors.lastName?.message}</FieldError>
                            </Field>
                        </div>

                        <Field>
                            <FieldLabel>{t("auth.register.companyNameLabel")} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t("auth.register.companyNamePlaceholder")}
                                aria-invalid={!!errors.companyName}
                                {...register("companyName", {
                                    required: t("auth.errors.companyNameRequired"),
                                })}
                            />
                            <FieldError>{errors.companyName?.message}</FieldError>
                        </Field>

                        <Field>
                            <FieldLabel>{t("auth.form.emailLabel")} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                type="email"
                                placeholder={t("auth.form.emailPlaceholder")}
                                aria-invalid={!!errors.email}
                                {...register("email", {
                                    required: t("auth.errors.emailRequired"),
                                    pattern: {
                                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                        message: t("auth.errors.emailInvalid"),
                                    },
                                })}
                            />
                            <FieldError>{errors.email?.message}</FieldError>
                        </Field>

                        <FieldSet className="border-0 p-0 m-0 min-w-0 gap-5">
                            <FieldLegend variant="label" className="font-semibold text-foreground">
                                {t("auth.register.address.sectionTitle")}
                            </FieldLegend>

                            <Field>
                                <FieldLabel htmlFor="register-pro-street">
                                    {t("auth.register.address.streetLabel")} <span className="text-red-500">*</span>
                                </FieldLabel>
                                <Input
                                    id="register-pro-street"
                                    autoComplete="street-address"
                                    placeholder={t("auth.register.address.streetPlaceholder")}
                                    aria-invalid={!!errors.street}
                                    {...register("street", {
                                        required: t("auth.errors.streetRequired"),
                                    })}
                                />
                                <FieldError>{errors.street?.message}</FieldError>
                            </Field>

                            <div className="flex gap-4">
                                <Field className="flex-1">
                                    <FieldLabel htmlFor="register-pro-postal">
                                        {t("auth.register.postalCodeLabel")} <span className="text-red-500">*</span>
                                    </FieldLabel>
                                    <Input
                                        id="register-pro-postal"
                                        autoComplete="postal-code"
                                        placeholder={t("auth.register.postalCodePlaceholder")}
                                        aria-invalid={!!errors.postalCode}
                                        {...register("postalCode", {
                                            required: t("auth.errors.postalCodeRequired"),
                                        })}
                                    />
                                    <FieldError>{errors.postalCode?.message}</FieldError>
                                </Field>
                                <Field className="flex-1">
                                    <FieldLabel htmlFor="register-pro-city">
                                        {t("auth.register.cityLabel")} <span className="text-red-500">*</span>
                                    </FieldLabel>
                                    <Input
                                        id="register-pro-city"
                                        autoComplete="address-level2"
                                        placeholder={t("auth.register.cityPlaceholder")}
                                        aria-invalid={!!errors.city}
                                        {...register("city", {
                                            required: t("auth.errors.cityRequired"),
                                        })}
                                    />
                                    <FieldError>{errors.city?.message}</FieldError>
                                </Field>
                            </div>

                            <Field>
                                <FieldLabel htmlFor="register-pro-country">
                                    {t("auth.register.address.countryLabel")} <span className="text-red-500">*</span>
                                </FieldLabel>
                                <Input
                                    id="register-pro-country"
                                    autoComplete="country-name"
                                    placeholder={t("auth.register.address.countryPlaceholder")}
                                    aria-invalid={!!errors.country}
                                    {...register("country", {
                                        required: t("auth.errors.countryRequired"),
                                    })}
                                />
                                <FieldError>{errors.country?.message}</FieldError>
                            </Field>
                        </FieldSet>

                        <Field>
                            <FieldLabel>{t("auth.form.passwordLabel")} <span className="text-red-500">*</span></FieldLabel>
                            <PasswordInput
                                placeholder={t("auth.form.passwordPlaceholder")}
                                aria-invalid={!!errors.password}
                                {...register("password", {
                                    required: t("auth.errors.passwordRequired"),
                                    minLength: {
                                        value: 8,
                                        message: t("auth.errors.passwordMinLength"),
                                    },
                                    validate: {
                                        hasDigit: (v) =>
                                            /\d/.test(v) || t("auth.errors.passwordDigit"),
                                        hasSpecial: (v) =>
                                            /[^A-Za-z0-9]/.test(v) ||
                                            t("auth.errors.passwordSpecialChar"),
                                    },
                                })}
                            />
                            <FieldError>{errors.password?.message}</FieldError>
                        </Field>

                        <Field>
                            <FieldLabel>{t("auth.form.confirmPasswordLabel")} <span className="text-red-500">*</span></FieldLabel>
                            <PasswordInput
                                placeholder={t("auth.form.confirmPasswordPlaceholder")}
                                aria-invalid={!!errors.confirmPassword}
                                {...register("confirmPassword", {
                                    required: t("auth.errors.confirmPasswordRequired"),
                                    validate: (v) =>
                                        v === passwordValue ||
                                        t("auth.errors.passwordsDontMatch"),
                                })}
                            />
                            <FieldError>{errors.confirmPassword?.message}</FieldError>
                        </Field>

                        <PasswordStrengthIndicator value={passwordValue} />

                        <Field>
                            <FieldLabel>{t("auth.register.sirenLabel")} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t("auth.register.sirenPlaceholder")}
                                aria-invalid={!!errors.siren}
                                {...register("siren", {
                                    required: t("auth.errors.sirenRequired"),
                                })}
                            />
                            <FieldError>{errors.siren?.message}</FieldError>
                        </Field>

                        <Field>
                            <FieldLabel>{t("auth.register.apeCodeLabel")} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t("auth.register.apeCodePlaceholder")}
                                aria-invalid={!!errors.apeCode}
                                {...register("apeCode", {
                                    required: t("auth.errors.apeCodeRequired"),
                                })}
                            />
                            <FieldError>{errors.apeCode?.message}</FieldError>
                        </Field>

                        <Button type="submit" size="lg" className="w-full mt-2" disabled={!isValid}>
                            {t("auth.form.submitRegister")}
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
                    </div>
                </main>
            </div>
        </>
    );
}

export default RegisterProfessional;