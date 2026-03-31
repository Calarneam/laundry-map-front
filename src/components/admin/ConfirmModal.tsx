import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle } from "lucide-react";

interface ConfirmModalProps {
  isOpen: boolean;
  isLoading: boolean;
  onConfirm: (reason: string) => Promise<void>;
  onCancel: () => void;
}

export function ConfirmModal({
  isOpen,
  isLoading,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const { t } = useTranslation();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!reason.trim()) {
      setError(t("admin.confirmModal.reasonRequired"));
      return;
    }
    try {
      setError(null);
      await onConfirm(reason);
      setReason("");
    } catch {
      setError(t("admin.confirmModal.error"));
    }
  };

  const handleCancel = () => {
    setReason("");
    setError(null);
    onCancel();
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={handleCancel}>
      <AlertDialogContent className="max-w-sm p-6 sm:max-w-md">
        <AlertDialogHeader />
        <div className="flex flex-col items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50">
            <CheckCircle className="size-8 text-primary" strokeWidth={1.5} />
          </div>

          <h2 className="text-xl font-bold text-foreground">
            {t("admin.confirmModal.title")}
          </h2>

          <p className="text-center text-sm leading-relaxed text-muted-foreground">
            {t("admin.confirmModal.description")}
          </p>

          <div className="w-full">
            <Textarea
              placeholder={t("admin.confirmModal.placeholder")}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError(null);
              }}
              disabled={isLoading}
              className="min-h-30 resize-none rounded-2xl border-transparent bg-muted/50"
              rows={4}
              maxLength={500}
            />
            {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
            <p className="mt-1.5 text-right text-xs text-muted-foreground">
              {reason.length}/500
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5">
            <Button
              size="lg"
              className="w-full rounded-full"
              onClick={handleConfirm}
              disabled={isLoading || !reason.trim()}
            >
              {isLoading
                ? t("admin.confirmModal.confirming")
                : t("admin.confirmModal.confirm")}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="w-full rounded-full"
              onClick={handleCancel}
              disabled={isLoading}
            >
              {t("admin.confirmModal.cancel")}
            </Button>
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
