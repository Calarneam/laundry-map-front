import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"; // Adaptez selon votre UI
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { profileService } from "@/services/profile.service";
import { toast } from "@/components/ui/sonner";
import { useForm } from "react-hook-form";
import { Spinner } from "../ui/spinner";
import type { User, UpdateUserProfilePayload } from "@/types/user";
import { Field, FieldError, FieldLabel, FormError } from "@/components/ui/field";
import { translateApiError } from "@/lib/translateApiError";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSuccess: () => void;
}

export function EditProfileModal({
  isOpen,
  onClose,
  user,
  onSuccess,
}: EditProfileModalProps) {
  const { t } = useTranslation();

  const isEditableUser = user?.type === "user" || user?.type === "pro";

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<UpdateUserProfilePayload>({
    defaultValues: {
      firstName: isEditableUser ? user.firstName : "",
      lastName: isEditableUser ? user.lastName : "",
    },
  });

  useEffect(() => {
    if (isOpen && isEditableUser) {
      reset({
        firstName: user.firstName,
        lastName: user.lastName,
      });
      clearErrors("root");
    }
  }, [isOpen, isEditableUser, user, reset, clearErrors]);

  const onSubmit = async (data: UpdateUserProfilePayload) => {
    clearErrors("root");
    try {
      const result = await profileService.updateProfile(data);
      toast.banner.success(t(result.message));
      onSuccess();
      onClose();
    } catch (error) {
      setError("root", {
        message: translateApiError(t, error, "profile.updateError"),
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("profile.editName")}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-4 flex flex-col gap-4"
          noValidate
        >
          <Field>
            <FieldLabel>{t("profile.firstName")}</FieldLabel>
            <Input
              {...register("firstName", {
                required: t("profile.firstNameRequired"),
                maxLength: {
                  value: 255,
                  message: t("auth.errors.firstNameInvalid"),
                },
              })}
              aria-invalid={!!errors.firstName}
            />
            <FieldError>{errors.firstName?.message}</FieldError>
          </Field>
          <Field>
            <FieldLabel>{t("profile.lastName")}</FieldLabel>
            <Input
              {...register("lastName", {
                required: t("profile.lastNameRequired"),
                maxLength: {
                  value: 255,
                  message: t("auth.errors.lastNameInvalid"),
                },
              })}
              aria-invalid={!!errors.lastName}
            />
            <FieldError>{errors.lastName?.message}</FieldError>
          </Field>
          {errors.root && <FormError>{errors.root.message}</FormError>}
          <div className="mt-6 flex w-full flex-col gap-3">
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Spinner className="h-4 w-4 animate-spin" />
              ) : (
                t("common.save")
              )}
            </Button>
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
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
