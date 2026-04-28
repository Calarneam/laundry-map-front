import { profileService } from "@/services/profile.service"
import { useForm, useWatch } from "react-hook-form"
import { useTranslation } from "react-i18next"
import { useEffect } from "react"
import { toast } from "@/components/ui/sonner"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { PasswordStrengthIndicator } from "@/components/ui/password-strength-indicator"
import { PasswordInput } from "@/components/ui/password-input"
import { Field, FieldError, FieldLabel, FormError } from "@/components/ui/field"
import type { ChangePasswordPayload } from "@/types/user"
import { translateApiError } from "@/lib/translateApiError"

interface EditPasswordModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    hasPassword?: boolean
}

export function EditPasswordModal({ isOpen, onClose, onSuccess, hasPassword = true }: EditPasswordModalProps) {
    const { t } = useTranslation()

    const {
        register,
        handleSubmit,
        reset,
        control,
        setError,
        clearErrors,
        formState: { errors, isSubmitting },
    } = useForm<ChangePasswordPayload>({
        defaultValues: {
            oldPassword: "",
            newPassword: "",
            confirmNewPassword: "",
        },
    })

    const newPassword = useWatch({ control, name: "newPassword" })

    useEffect(() => {
        if (isOpen) {
            reset({
                oldPassword: "",
                newPassword: "",
                confirmNewPassword: "",
            })
            clearErrors("root")
        }
    }, [isOpen, reset, clearErrors])

    const onSubmit = async (data: ChangePasswordPayload) => {
        clearErrors("root")
        try {
            const result = hasPassword
                ? await profileService.changePassword(data)
                : await profileService.setPassword(data.newPassword);
            toast.banner.success(t(result.message))
            onSuccess()
        } catch (error) {
            setError("root", {
                message: translateApiError(t, error, "profile.passwordChangeError"),
            })
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {hasPassword ? t("profile.passwordChangeTitle") : t("profile.setPasswordTitle")}
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 mt-4" noValidate>
                    {hasPassword && (
                        <Field>
                            <FieldLabel>{t("profile.oldPassword")}</FieldLabel>
                            <PasswordInput
                                {...register("oldPassword", { required: hasPassword ? t("profile.oldPasswordRequired") : false })}
                                aria-invalid={!!errors.oldPassword}
                            />
                            <FieldError>{errors.oldPassword?.message}</FieldError>
                        </Field>
                    )}
                    <Field>
                        <FieldLabel>{t("profile.newPassword")}</FieldLabel>
                        <PasswordInput
                            {...register("newPassword", {
                                required: t("profile.newPasswordRequired"),
                                minLength: {
                                    value: 8,
                                    message: t("profile.newPasswordMinLength"),
                                },
                                validate: {
                                    hasDigit: (v) => /\d/.test(v) || t("profile.newPasswordDigit"),
                                    hasSpecial: (v) => /[^A-Za-z0-9]/.test(v) || t("profile.newPasswordSpecialChar"),
                                },
                            })}
                            aria-invalid={!!errors.newPassword}
                        />
                        <FieldError>{errors.newPassword?.message}</FieldError>
                    </Field>
                    <Field>
                        <FieldLabel>{t("profile.confirmNewPassword")}</FieldLabel>
                        <PasswordInput
                            {...register("confirmNewPassword", { 
                                required: t("profile.confirmNewPasswordRequired"),
                                validate: (v) => v === newPassword || t("profile.confirmNewPasswordMatch"),
                            })}
                            aria-invalid={!!errors.confirmNewPassword}
                        />
                        <FieldError>{errors.confirmNewPassword?.message}</FieldError>
                    </Field>

                    <PasswordStrengthIndicator value={newPassword} />

                    {errors.root && <FormError>{errors.root.message}</FormError>}

                    <div className="mt-6 flex w-full flex-col gap-3">
                        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                            {isSubmitting ? <Spinner className="w-4 h-4 animate-spin" /> : t("common.save")}
                        </Button>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        size="lg"
                        onClick={onClose}
                        disabled={isSubmitting}
                    >
                        {t("common.cancel")}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}