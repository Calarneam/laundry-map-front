import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/sonner';
import {
    adminModerationService,
    type Report,
    type BanType,
} from '@/services/admin-moderation.service';

interface DeleteReportModalProps {
    isOpen: boolean;
    report: Report;
    onDone: (reportId: number) => void;
    onCancel: () => void;
}

export function DeleteReportModal({ isOpen, report, onDone, onCancel }: DeleteReportModalProps) {
    const { t } = useTranslation();
    const [reason, setReason] = useState('');
    const [banType, setBanType] = useState<BanType | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleConfirm = async () => {
        if (!reason.trim()) {
            setError(t('admin.moderation.deleteModal.reasonRequired'));
            return;
        }
        try {
            setIsLoading(true);
            setError(null);
            await adminModerationService.deleteRating(report.rating.id, reason);
            if (banType) {
                await adminModerationService.banUser(report.rating.author.id, banType, reason);
            }
            toast.banner.success(t('admin.moderation.deleteSuccess'));
            onDone(report.id);
            setReason('');
            setBanType(null);
        } catch {
            setError(t('admin.moderation.deleteModal.error'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        setReason('');
        setBanType(null);
        setError(null);
        onCancel();
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={handleCancel}>
            <AlertDialogContent className="max-w-sm sm:max-w-md p-6">
                <AlertDialogHeader />
                <div className="flex flex-col items-center gap-5">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
                        <Trash2 className="size-8 text-red-500" strokeWidth={1.5} />
                    </div>

                    <h2 className="text-xl font-bold text-foreground">
                        {t('admin.moderation.deleteModal.title')}
                    </h2>

                    <p className="text-center text-sm text-muted-foreground leading-relaxed">
                        {t('admin.moderation.deleteModal.description')}
                    </p>

                    <div className="w-full">
                        <Textarea
                            placeholder={t('admin.moderation.deleteModal.reasonPlaceholder')}
                            value={reason}
                            onChange={(e) => {
                                setReason(e.target.value);
                                setError(null);
                            }}
                            disabled={isLoading}
                            className="resize-none rounded-2xl bg-muted/50 border-transparent min-h-[100px]"
                            rows={3}
                            maxLength={500}
                        />
                        {error && <p className="text-destructive text-sm mt-1">{error}</p>}
                        <p className="text-xs text-muted-foreground text-right mt-1.5">
                            {reason.length}/500
                        </p>
                    </div>

                    {/* Ban option */}
                    <div className="w-full space-y-2">
                        <p className="text-sm font-semibold text-foreground">
                            {t('admin.moderation.deleteModal.banOption')}
                        </p>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setBanType(banType === 'temporary' ? null : 'temporary')}
                                className={`flex-1 rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${
                                    banType === 'temporary'
                                        ? 'border-amber-500 bg-amber-50 text-amber-700'
                                        : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                                }`}
                            >
                                {t('admin.moderation.deleteModal.banTemporary')}
                            </button>
                            <button
                                type="button"
                                onClick={() => setBanType(banType === 'permanent' ? null : 'permanent')}
                                className={`flex-1 rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${
                                    banType === 'permanent'
                                        ? 'border-red-500 bg-red-50 text-red-700'
                                        : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                                }`}
                            >
                                {t('admin.moderation.deleteModal.banPermanent')}
                            </button>
                        </div>
                        {banType && (
                            <p className="text-xs text-muted-foreground">
                                {banType === 'temporary'
                                    ? t('admin.moderation.deleteModal.banTemporaryNote')
                                    : t('admin.moderation.deleteModal.banPermanentNote')}
                            </p>
                        )}
                    </div>

                    <div className="w-full flex flex-col gap-2.5">
                        <Button
                            size="lg"
                            className="w-full rounded-full bg-red-600 text-white hover:bg-red-700"
                            onClick={handleConfirm}
                            disabled={isLoading || !reason.trim()}
                        >
                            {isLoading
                                ? t('admin.moderation.deleteModal.confirming')
                                : t('admin.moderation.deleteModal.confirm')}
                        </Button>
                        <Button
                            variant="secondary"
                            size="lg"
                            className="w-full rounded-full"
                            onClick={handleCancel}
                            disabled={isLoading}
                        >
                            {t('common.cancel')}
                        </Button>
                    </div>
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
}
