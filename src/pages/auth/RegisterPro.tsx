import { useForm, type SubmitHandler } from "react-hook-form"
import { Header } from "@/components/ui/header";
import { MachineBadge } from "@/components/ui/machine-badge";
import { Input } from "@/components/ui/input";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FieldLabel } from "@/components/ui/field";
import { FieldError } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { PasswordStrengthIndicator } from "@/components/ui/password-strength-indicator";
import { useTranslation } from "react-i18next";

interface IFormInput {
    firstName: string;
    lastName: string;
    companyName: string;
    email: string;
    password: string;
    confirmPassword: string;
    address: string;
    postalCode: string;
    city: string;
    siret: string;
    apeCode: string;
}

function RegisterPro() {
    const { t } = useTranslation();
    
    const { register, handleSubmit, watch, formState: { errors, isValid } } = useForm<IFormInput>({ mode: "onChange" });
    const passwordValue = watch("password");
    
    const onSubmit: SubmitHandler<IFormInput> = (data) => {
        console.log(data);
    }
    
    return (
        <>
            <Header backLink="/">{t('app.title')}</Header>
            <MachineBadge Icon={Store} status="available" showStatusLabel={false} />
            <div className="w-full h-screen flex flex-col items-center justify-start">
                <main className="container flex flex-col items-center justify-start gap-4">
                    <div className="flex flex-col items-center justify-center gap-2">
                        <h1 className="text-3xl font-bold">{t('auth.register.title')}</h1>
                        <p className="text-muted-foreground text-center">
                            {t('auth.register.description')}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 w-full mt-2" noValidate>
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
                        <Field>
                            <FieldLabel>{t('auth.register.companyNameLabel')} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t('auth.register.companyNamePlaceholder')}
                                aria-invalid={!!errors.companyName}
                                {...register("companyName", {
                                    required: t('auth.errors.companyNameRequired'),
                                })}
                            />
                            <FieldError>{errors.companyName?.message}</FieldError>
                        </Field>
                        <Field>
                            <FieldLabel>{t('auth.register.emailLabel')} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t('auth.register.emailPlaceholder')}
                                aria-invalid={!!errors.email}
                                {...register("email", {
                                    required: t('auth.errors.emailRequired'),
                                })}
                            />
                            <FieldError>{errors.email?.message}</FieldError>
                        </Field>
                        <Field>
                            <FieldLabel>{t('auth.register.addressLabel')} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t('auth.register.addressPlaceholder')}
                                aria-invalid={!!errors.address}
                                {...register("address", {
                                    required: t('auth.errors.addressRequired'),
                                })}
                            />
                            <FieldError>{errors.address?.message}</FieldError>
                        </Field>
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
                        <PasswordStrengthIndicator value={passwordValue} />
                        <div className="flex gap-4">
                            <Field className="flex-1">
                                <FieldLabel>{t('auth.register.postalCodeLabel')} <span className="text-red-500">*</span></FieldLabel>
                                <Input
                                    placeholder={t('auth.register.postalCodePlaceholder')}
                                    aria-invalid={!!errors.postalCode}
                                    {...register("postalCode", {
                                        required: t('auth.errors.postalCodeRequired'),
                                    })}
                                />
                                <FieldError>{errors.postalCode?.message}</FieldError>
                            </Field>
                            <Field className="flex-1">
                                <FieldLabel>{t('auth.register.cityLabel')} <span className="text-red-500">*</span></FieldLabel>
                                <Input
                                    placeholder={t('auth.register.cityPlaceholder')}
                                    aria-invalid={!!errors.city}
                                    {...register("city", {
                                        required: t('auth.errors.cityRequired'),
                                    })}
                                />
                                <FieldError>{errors.city?.message}</FieldError>
                            </Field>
                        </div>
                        <Field>
                            <FieldLabel>{t('auth.register.siretLabel')} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t('auth.register.siretPlaceholder')}
                                aria-invalid={!!errors.siret}
                                {...register("siret", {
                                    required: t('auth.errors.siretRequired'),
                                })}
                            />
                            <FieldError>{errors.siret?.message}</FieldError>
                        </Field>
                        <Field>
                            <FieldLabel>{t('auth.register.apeCodeLabel')} <span className="text-red-500">*</span></FieldLabel>
                            <Input
                                placeholder={t('auth.register.apeCodePlaceholder')}
                                aria-invalid={!!errors.apeCode}
                                {...register("apeCode", {
                                    required: t('auth.errors.apeCodeRequired'),
                                })}
                            />
                            <FieldError>{errors.apeCode?.message}</FieldError>
                        </Field>
                        <Button type="submit">Créer mon compte</Button>
                    </form>
                </main>
            </div>
        </>
    );
}

export default RegisterPro;