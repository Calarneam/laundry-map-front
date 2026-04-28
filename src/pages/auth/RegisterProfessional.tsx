import { useState } from "react";
import { useForm, useWatch, Controller, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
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
import { TopAppBar } from "@/components/ui/top-app-bar";
import { Checkbox } from "@/components/ui/checkbox";
import { ButtonGoogle } from "@/components/ui/button-google";
import { SeparatorWithText } from "@/components/ui/separator-with-text";
import { API_BASE_URL } from "@/services/api";

export interface IRegisterProfessionalFormData {
    firstName: string;
    lastName: string;
    companyName: string;
    email: string;
    password: string;
    confirmPassword: string;
    street: string;
    zipCode: string;
    city: string;
    country: string;
    siren: string;
    codeApe: string;
    acceptTerms: boolean;
}

function RegisterProfessional() {
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const SIREN_DIGITS_REGEX = /^\d{9}$/;
    const FR_POSTAL_CODE_REGEX = /^\d{5}$/;
    const CODE_APE_REGEX = /^\d{4}[A-Za-z]$/;
    const PERSON_OR_PLACE_NAME_REGEX = /^[\p{L}\s'.-]{2,}$/u;
    const COMPANY_NAME_REGEX = /^[\p{L}0-9\s'.&,()+\-/]{2,}$/u;
    const STREET_REGEX = /^[\p{L}0-9\s,.'#°\-/]{3,}$/u;

    const {
        register,
        handleSubmit,
        control,
        setValue,
        formState: { errors, isValid },
    } = useForm<IRegisterProfessionalFormData>({ mode: "onChange", defaultValues: { acceptTerms: false } });
    const passwordValue = useWatch({ control, name: "password", defaultValue: "" });

    const handleSirenLookup = async (rawSiren: string) => {
        const siren = rawSiren.replace(/\s/g, "");
        if (!SIREN_DIGITS_REGEX.test(siren)) return;
        try {
            const res = await fetch(`https://recherche-entreprises.api.gouv.fr/search?q=${siren}&page=1&per_page=1`);
            if (!res.ok) return;
            const data = await res.json();
            const result = data?.results?.[0];
            if (!result || result.siren !== siren) return;
            if (result.activite_principale) {
                setValue("codeApe", result.activite_principale.replace(".", ""), { shouldValidate: true });
            }
            if (result.nom_complet) {
                setValue("companyName", result.nom_complet, { shouldValidate: true });
            }
            const siege = result.siege;
            if (siege) {
                if (siege.libelle_voie) {
                    const street = [siege.numero_voie, siege.type_voie, siege.libelle_voie].filter(Boolean).join(" ");
                    setValue("street", street, { shouldValidate: true });
                }
                if (siege.code_postal) setValue("zipCode", siege.code_postal, { shouldValidate: true });
                if (siege.libelle_commune) setValue("city", siege.libelle_commune, { shouldValidate: true });
                setValue("country", "France", { shouldValidate: true });
            }
        } catch {
            // silently ignore lookup failures
        }
    };

    const onSubmit: SubmitHandler<IRegisterProfessionalFormData> = async (data) => {
        setIsLoading(true);
        try {
          const result = await authService.registerProfessional({
              ...data,
              siren: data.siren.replace(/\s/g, ""),
              codeApe: data.codeApe.trim().toUpperCase(),
          });
          toast.banner.success(t('auth.register.success'), {
            description: t(result.message),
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
            <TopAppBar showBack onBack={() => navigate(ROUTES.LOGIN)} title={t('app.title')} />
            <MachineBadge Icon={Store} status="available" showStatusLabel={false} />
            <div className="relative w-full h-screen flex flex-col items-center justify-start">
                {isLoading && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                        <Spinner className="size-10 text-primary" />
                    </div>
                )}
                <main className="container flex flex-col items-center justify-start gap-4">
                    <div className="flex flex-col items-center justify-center gap-2">
                        <h1 className="text-3xl font-bold">{t("auth.register.tilteProfessional")}</h1>
                        <p className="text-muted-foreground text-center">
                            {t("auth.register.description")}
                        </p>
                    </div>

                    <div className="flex flex-col items-center justify-center gap-4 w-full mt-4">
                        <ButtonGoogle
                            label={t('auth.register.googleButton')}
                            onClick={() => {
                                window.location.href = `${API_BASE_URL}/auth/google?intent=pro`;
                            }}
                        />
                        <SeparatorWithText label={t('auth.register.orRegisterWith')} />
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
                                    maxLength={50}
                                    {...register("firstName", {
                                        required: t("auth.errors.firstNameRequired"),
                                        maxLength: { value: 50, message: t("auth.errors.nameTooLong") },
                                        pattern: {
                                            value: PERSON_OR_PLACE_NAME_REGEX,
                                            message: t("auth.errors.firstNameInvalid"),
                                        },
                                    })}
                                />
                                <FieldError>{errors.firstName?.message}</FieldError>
                            </Field>
                            <Field className="flex-1">
                                <FieldLabel>{t("auth.form.lastNameLabel")} <span className="text-red-500">*</span></FieldLabel>
                                <Input
                                    placeholder={t("auth.form.lastNamePlaceholder")}
                                    aria-invalid={!!errors.lastName}
                                    maxLength={50}
                                    {...register("lastName", {
                                        required: t("auth.errors.lastNameRequired"),
                                        maxLength: { value: 50, message: t("auth.errors.nameTooLong") },
                                        pattern: {
                                            value: PERSON_OR_PLACE_NAME_REGEX,
                                            message: t("auth.errors.lastNameInvalid"),
                                        },
                                    })}
                                />
                                <FieldError>{errors.lastName?.message}</FieldError>
                            </Field>
                        </div>

                        <Field>
                            <FieldLabel>{t("auth.register.sirenLabel")} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t("auth.register.sirenPlaceholder")}
                                aria-invalid={!!errors.siren}
                                {...register("siren", {
                                    required: t("auth.errors.sirenRequired"),
                                    validate: (v) =>
                                        SIREN_DIGITS_REGEX.test(v.replace(/\s/g, "")) ||
                                        t("auth.errors.sirenInvalid"),
                                    onBlur: (e) => handleSirenLookup(e.target.value),
                                })}
                            />
                            <FieldError>{errors.siren?.message}</FieldError>
                        </Field>

                        <Field>
                            <FieldLabel>{t("auth.register.codeApeLabel")} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t("auth.register.codeApePlaceholder")}
                                aria-invalid={!!errors.codeApe}
                                {...register("codeApe", {
                                    required: t("auth.errors.codeApeRequired"),
                                    validate: (v) =>
                                        CODE_APE_REGEX.test(v.trim()) ||
                                        t("auth.errors.codeApeInvalid"),
                                })}
                            />
                            <FieldError>{errors.codeApe?.message}</FieldError>
                        </Field>

                        <Field>
                            <FieldLabel>{t("auth.register.companyNameLabel")} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t("auth.register.companyNamePlaceholder")}
                                aria-invalid={!!errors.companyName}
                                {...register("companyName", {
                                    required: t("auth.errors.companyNameRequired"),
                                    pattern: {
                                        value: COMPANY_NAME_REGEX,
                                        message: t("auth.errors.companyNameInvalid"),
                                    },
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
                                        pattern: {
                                            value: STREET_REGEX,
                                            message: t("auth.errors.streetInvalid"),
                                        },
                                    })}
                                />
                                <FieldError>{errors.street?.message}</FieldError>
                            </Field>

                            <div className="flex gap-4">
                                <Field className="flex-1">
                                    <FieldLabel htmlFor="register-pro-postal">
                                        {t("auth.register.zipCodeLabel")} <span className="text-red-500">*</span>
                                    </FieldLabel>
                                    <Input
                                        id="register-pro-postal"
                                        autoComplete="postal-code"
                                        placeholder={t("auth.register.zipCodePlaceholder")}
                                        aria-invalid={!!errors.zipCode}
                                        {...register("zipCode", {
                                            required: t("auth.errors.zipCodeRequired"),
                                            pattern: {
                                                value: FR_POSTAL_CODE_REGEX,
                                                message: t("auth.errors.zipCodeInvalid"),
                                            },
                                        })}
                                    />
                                    <FieldError>{errors.zipCode?.message}</FieldError>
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
                                            pattern: {
                                                value: PERSON_OR_PLACE_NAME_REGEX,
                                                message: t("auth.errors.cityInvalid"),
                                            },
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
                                        pattern: {
                                            value: PERSON_OR_PLACE_NAME_REGEX,
                                            message: t("auth.errors.countryInvalid"),
                                        },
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