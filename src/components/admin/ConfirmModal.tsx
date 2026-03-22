import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle } from 'lucide-react';

interface ConfirmModalProps {
    isOpen: boolean;
    isLoading: boolean;
    onConfirm: (reason: string) => Promise<void>;
    onCancel: () => void;
}

export function ConfirmModal({ isOpen, isLoading, onConfirm, onCancel }: ConfirmModalProps) {
    const { t } = useTranslation();
    const [reason, setReason] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleConfirm = async () => {
        if (!reason.trim()) {
            setError(t('admin.confirmModal.reasonRequired'));
            return;
        }
        try {
            setError(null);
            await onConfirm(reason);
            setReason('');
        } catch {
            setError(t('admin.confirmModal.error'));
        }
    };

    const handleCancel = () => {
        setReason('');
        setError(null);
        onCancel();
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={handleCancel}>
            <AlertDialogContent className="max-w-sm sm:max-w-md p-6">
                <AlertDialogHeader />
                <div className="flex flex-col items-center gap-5">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50">
                        <CheckCircle className="size-8 text-primary" strokeWidth={1.5} />
                    </div>

                    <h2 className="text-xl font-bold text-foreground">
                        {t('admin.confirmModal.title')}
                    </h2>

                    <p className="text-center text-sm text-muted-foreground leading-relaxed">
                        {t('admin.confirmModal.description')}
                    </p>

                    <div className="w-full">
                        <Textarea
                            placeholder={t('admin.confirmModal.placeholder')}
                            value={reason}
                            onChange={(e) => {
                                setReason(e.target.value);
                                setError(null);
                            }}
                            disabled={isLoading}
                            className="resize-none rounded-2xl bg-muted/50 border-transparent min-h-[120px]"
                            rows={4}
                            maxLength={500}
                        />
                        {error && <p className="text-destructive text-sm mt-1">{error}</p>}
                        <p className="text-xs text-muted-foreground text-right mt-1.5">
                            {reason.length}/500
                        </p>
                    </div>

                    <div className="w-full flex flex-col gap-2.5">
                        <Button
                            size="lg"
                            className="w-full rounded-full"
                            onClick={handleConfirm}
                            disabled={isLoading || !reason.trim()}
                        >
                            {isLoading ? t('admin.confirmModal.confirming') : t('admin.confirmModal.confirm')}
                        </Button>
                        <Button
                            variant="secondary"
                            size="lg"
                            className="w-full rounded-full"
                            onClick={handleCancel}
                            disabled={isLoading}
                        >
                            {t('admin.confirmModal.cancel')}
                        </Button>
                    </div>
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
}
