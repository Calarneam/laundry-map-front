import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel, FieldError, FieldSet, FieldLegend } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { MachineBadge } from "@/components/ui/machine-badge";
import { Store } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/routes";
import { authService } from "@/services/auth.service";
import { toast } from "@/components/ui/sonner";
import { TopAppBar } from "@/components/ui/top-app-bar";

interface IProfessionalOnboardingFormData {
  companyName: string;
  siren: string;
  codeApe: string;
  street: string;
  zipCode: string;
  city: string;
  country: string;
}

function ProfessionalOnboarding() {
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
    setValue,
    formState: { errors, isValid },
  } = useForm<IProfessionalOnboardingFormData>({ mode: "onChange" });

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

  const onSubmit: SubmitHandler<IProfessionalOnboardingFormData> = async (data) => {
    setIsLoading(true);
    try {
      const result = await authService.completeProfessionalProfile({
        ...data,
        siren: data.siren.replace(/\s/g, ""),
        codeApe: data.codeApe.trim().toUpperCase(),
      });
      toast.banner.success(t('auth.onboarding.success'), {
        description: result.message ? t(result.message) : undefined,
        duration: 10000,
      });
      navigate(ROUTES.HOME);
    } catch (error) {
      if (error instanceof Error) {
        toast.banner.error(t('auth.onboarding.error'), {
          description: t(error.message),
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <TopAppBar showBack onBack={() => navigate(ROUTES.HOME)} title={t('app.title')} />
      <MachineBadge Icon={Store} status="available" showStatusLabel={false} />
      <div className="relative w-full h-screen flex flex-col items-center justify-start">
        {isLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <Spinner className="size-10 text-primary" />
          </div>
        )}
        <main className="container flex flex-col items-center justify-start gap-4">
          <div className="flex flex-col items-center justify-center gap-2">
            <h1 className="text-3xl font-bold">{t("auth.onboarding.title")}</h1>
            <p className="text-muted-foreground text-center">
              {t("auth.onboarding.description")}
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5 w-full mt-2"
            noValidate
          >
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

            <FieldSet className="border-0 p-0 m-0 min-w-0 gap-5">
              <FieldLegend variant="label" className="font-semibold text-foreground">
                {t("auth.register.address.sectionTitle")}
              </FieldLegend>

              <Field>
                <FieldLabel>{t("auth.register.address.streetLabel")} <span className="text-red-500">*</span></FieldLabel>
                <Input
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
                  <FieldLabel>{t("auth.register.zipCodeLabel")} <span className="text-red-500">*</span></FieldLabel>
                  <Input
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
                  <FieldLabel>{t("auth.register.cityLabel")} <span className="text-red-500">*</span></FieldLabel>
                  <Input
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
                <FieldLabel>{t("auth.register.address.countryLabel")} <span className="text-red-500">*</span></FieldLabel>
                <Input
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

            <Button type="submit" size="lg" className="w-full mt-2" disabled={!isValid}>
              {t("auth.onboarding.submit")}
            </Button>
          </form>
        </main>
      </div>
    </>
  );
}

export default ProfessionalOnboarding;
