import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Trash2 } from "lucide-react";

interface RejectModalProps {
  isOpen: boolean;
  isLoading: boolean;
  onConfirm: (reason: string) => Promise<void>;
  onCancel: () => void;
}

export function RejectModal({
  isOpen,
  isLoading,
  onConfirm,
  onCancel,
}: RejectModalProps) {
  const { t } = useTranslation();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!reason.trim()) {
      setError(t("admin.rejectModal.reasonRequired"));
      return;
    }
    try {
      setError(null);
      await onConfirm(reason);
      setReason("");
    } catch {
      setError(t("admin.rejectModal.error"));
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
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
            <Trash2 className="size-8 text-red-500" strokeWidth={1.5} />
          </div>

          <h2 className="text-xl font-bold text-foreground">
            {t("admin.rejectModal.title")}
          </h2>

          <p className="text-center text-sm leading-relaxed text-muted-foreground">
            {t("admin.rejectModal.description")}
          </p>

          <div className="w-full">
            <Textarea
              placeholder={t("admin.rejectModal.placeholder")}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError(null);
              }}
              disabled={isLoading}
              className="min-h-[120px] resize-none rounded-2xl border-transparent bg-muted/50"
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
              className="w-full rounded-full bg-red-600 text-white hover:bg-red-700"
              onClick={handleConfirm}
              disabled={isLoading || !reason.trim()}
            >
              {isLoading
                ? t("admin.rejectModal.confirming")
                : t("admin.rejectModal.confirm")}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="w-full rounded-full"
              onClick={handleCancel}
              disabled={isLoading}
            >
              {t("admin.rejectModal.cancel")}
            </Button>
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
