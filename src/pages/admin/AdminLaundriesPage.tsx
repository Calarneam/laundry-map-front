import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { adminProService, type PendingLaundry } from '@/services/admin-pro.service';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { RejectModal } from '@/components/admin/RejectModal';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { Building2, MapPin, Calendar, User, ChevronLeft, Eye } from 'lucide-react';

export function AdminLaundriesPage() {
    const { t } = useTranslation();
    const [laundries, setLaundries] = useState<PendingLaundry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedLaundry, setSelectedLaundry] = useState<PendingLaundry | null>(null);
    const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);

    const fetchLaundries = useCallback(async () => {
        try {
            setIsLoading(true);
            const data = await adminProService.getPendingLaundries();
            setLaundries(data);
        } catch {
            toast.banner.error(t('admin.laundries.fetchError'));
        } finally {
            setIsLoading(false);
        }
    }, [t]);

    useEffect(() => { fetchLaundries(); }, [fetchLaundries]);

    const handleConfirmAction = async (reason: string) => {
        if (!selectedLaundry || !actionType) return;

        try {
            setIsSubmitting(true);
            await adminProService.updateLaundryStatus(
                selectedLaundry.id,
                actionType === 'approve' ? 'validated' : 'refused',
                reason
            );
            setLaundries((prev) => prev.filter((l) => l.id !== selectedLaundry.id));
            toast.banner.success(
                actionType === 'approve'
                    ? t('admin.laundries.success.validated')
                    : t('admin.laundries.success.refused')
            );
            setActionType(null);
            setSelectedLaundry(null);
        } catch {
            toast.banner.error(t('admin.laundries.updateError'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        setActionType(null);
    };

    if (isLoading) {
        return (
            <AdminLayout activeTab="laundries">
                <div className="flex items-center justify-center py-12">
                    <Spinner className="size-8 text-primary" />
                </div>
            </AdminLayout>
        );
    }

    // Detail view for a selected laundry
    if (selectedLaundry && !actionType) {
        return (
            <AdminLayout activeTab="laundries">
                <div className="px-4 py-4">
                    <button
                        onClick={() => setSelectedLaundry(null)}
                        className="flex items-center gap-1 text-sm text-primary mb-4"
                    >
                        <ChevronLeft className="size-4" />
                        {t('admin.laundries.backToList')}
                    </button>

                    <div className="rounded-2xl bg-white p-5 space-y-4">
                        <div className="flex items-start justify-between gap-2">
                            <h3 className="text-lg font-bold text-foreground">
                                {selectedLaundry.establishmentName}
                            </h3>
                            <span className="shrink-0 text-xs text-gray-400">#{selectedLaundry.id}</span>
                        </div>

                        <div className="space-y-3">
                            {selectedLaundry.address && (
                                <div className="flex items-center gap-2.5">
                                    <MapPin className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                    <span className="text-[13px] text-gray-500">
                                        {selectedLaundry.address.street}, {selectedLaundry.address.zipCode} {selectedLaundry.address.city}
                                    </span>
                                </div>
                            )}
                            <div className="flex items-center gap-2.5">
                                <Building2 className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                <span className="text-[13px] text-gray-500">{selectedLaundry.professional.companyName}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <User className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                <span className="text-[13px] text-gray-500">
                                    {selectedLaundry.professional.firstName} {selectedLaundry.professional.lastName} — {selectedLaundry.professional.email}
                                </span>
                            </div>
                            {selectedLaundry.addedDate && (
                                <div className="flex items-center gap-2.5">
                                    <Calendar className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                    <span className="text-[13px] text-gray-500">
                                        {t('admin.laundries.submittedOn')} {selectedLaundry.addedDate.split('-').reverse().join('/')}
                                    </span>
                                </div>
                            )}
                            {selectedLaundry.description && (
                                <div className="pt-2 border-t border-gray-100">
                                    <p className="text-sm text-gray-600">{selectedLaundry.description}</p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 pt-2">
                            <Button
                                variant="outline"
                                size="lg"
                                className="flex-1 rounded-full bg-red-50 text-red-500 border-red-100 hover:bg-red-100 hover:text-red-600"
                                onClick={() => setActionType('reject')}
                            >
                                {t('admin.laundries.refuse')}
                            </Button>
                            <Button
                                size="lg"
                                className="flex-[1.5] rounded-full"
                                onClick={() => setActionType('approve')}
                            >
                                {t('admin.laundries.validate')}
                            </Button>
                        </div>
                    </div>
                </div>

                {actionType === 'approve' && (
                    <ConfirmModal
                        isOpen={true}
                        isLoading={isSubmitting}
                        onConfirm={handleConfirmAction}
                        onCancel={handleCancel}
                    />
                )}

                {actionType === 'reject' && (
                    <RejectModal
                        isOpen={true}
                        isLoading={isSubmitting}
                        onConfirm={handleConfirmAction}
                        onCancel={handleCancel}
                    />
                )}
            </AdminLayout>
        );
    }

    // List view
    return (
        <AdminLayout activeTab="laundries">
            <div className="flex items-center justify-between px-5 py-4 bg-[#eef2f6]">
                <h2 className="text-xl font-bold text-foreground">{t('admin.laundries.title')}</h2>
            </div>

            <div className="px-4 py-4 space-y-4">
                {laundries.length === 0 ? (
                    <div className="rounded-2xl bg-white p-8 text-center">
                        <p className="text-muted-foreground">{t('admin.laundries.empty')}</p>
                    </div>
                ) : (
                    laundries.map((laundry) => (
                        <div key={laundry.id} className="rounded-2xl bg-white p-5 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                                <h3 className="text-[15px] font-bold text-foreground leading-tight">
                                    {laundry.establishmentName}
                                </h3>
                                <span className="shrink-0 text-xs text-gray-400">#{laundry.id}</span>
                            </div>

                            <div className="space-y-2">
                                {laundry.address && (
                                    <div className="flex items-center gap-2.5">
                                        <MapPin className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                        <span className="text-[13px] text-gray-500">
                                            {laundry.address.street}, {laundry.address.zipCode} {laundry.address.city}
                                        </span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2.5">
                                    <Building2 className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                    <span className="text-[13px] text-gray-500">{laundry.professional.companyName}</span>
                                </div>
                                {laundry.addedDate && (
                                    <div className="flex items-center gap-2.5">
                                        <Calendar className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                        <span className="text-[13px] text-gray-500">
                                            {t('admin.laundries.submittedOn')} {laundry.addedDate.split('-').reverse().join('/')}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="pt-2">
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="w-full rounded-full gap-2"
                                    onClick={() => setSelectedLaundry(laundry)}
                                >
                                    <Eye className="size-4" />
                                    {t('admin.laundries.viewDetails')}
                                </Button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </AdminLayout>
    );
}
