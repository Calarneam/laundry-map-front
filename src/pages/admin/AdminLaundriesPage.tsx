import { useEffect, useState, type ElementType } from 'react';
import { useTranslation } from 'react-i18next';
import { adminProService, type PendingLaundry } from '@/services/admin-pro.service';
import { STORAGE_BASE_URL } from '@/services/api';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { RejectModal } from '@/components/admin/RejectModal';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { Building2, MapPin, Calendar, User, ChevronLeft, Eye, WashingMachine, Wind, Clock, Wifi, ParkingCircle, ShoppingBag, CreditCard, Accessibility, Shield, Image } from 'lucide-react';
import type { DateTime } from '@/types/DateTime';

function formatAddedDate(value: DateTime | null): string | null {
    if (!value?.date) return null;
    const parts = value.date.split(' ')[0].split('-');
    return parts.length === 3 ? parts.reverse().join('/') : null;
}

const DAYS_FR: Record<string, string> = {
    monday: 'Lundi', tuesday: 'Mardi', wednesday: 'Mercredi',
    thursday: 'Jeudi', friday: 'Vendredi', saturday: 'Samedi', sunday: 'Dimanche',
};
const SERVICE_ICONS: Record<string, ElementType> = {
    'Wi-Fi': Wifi, 'Parking': ParkingCircle, 'Lessive': ShoppingBag,
    'CB': CreditCard, 'Accès PMR': Accessibility, 'Sécurité': Shield,
};

export function AdminLaundriesPage() {
    const { t } = useTranslation();
    const [laundries, setLaundries] = useState<PendingLaundry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedLaundry, setSelectedLaundry] = useState<PendingLaundry | null>(null);
    const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await adminProService.getPendingLaundries();
                setLaundries(data);
            } catch {
                toast.banner.error(t('admin.laundries.fetchError'));
            } finally {
                setIsLoading(false);
            }
        };
        load();
    }, [t]);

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
    if (selectedLaundry) {
        return (
            <AdminLayout activeTab="laundries">
                <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
                    <button
                        onClick={() => setSelectedLaundry(null)}
                        className="flex items-center gap-1 text-sm text-primary mb-4"
                    >
                        <ChevronLeft className="size-4" />
                        {t('admin.laundries.backToList')}
                    </button>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
                        {/* Colonne principale */}
                        <div className="space-y-4 lg:col-span-2">

                            {/* Infos générales */}
                            <div className="rounded-2xl bg-white p-5 space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                    <h3 className="text-lg font-bold text-foreground">
                                        {selectedLaundry.establishmentName}
                                    </h3>
                                </div>

                                {selectedLaundry.description && (
                                    <p className="text-sm text-gray-600 leading-relaxed">{selectedLaundry.description}</p>
                                )}

                                <div className="space-y-2 pt-1">
                                    {selectedLaundry.address && (
                                        <div className="flex items-start gap-2.5">
                                            <MapPin className="size-4 shrink-0 text-gray-400 mt-0.5" strokeWidth={1.75} />
                                            <span className="text-[13px] text-gray-500">
                                                {selectedLaundry.address.street}, {selectedLaundry.address.zipCode} {selectedLaundry.address.city}
                                                {selectedLaundry.address.country ? `, ${selectedLaundry.address.country}` : ''}
                                            </span>
                                        </div>
                                    )}
                                    {formatAddedDate(selectedLaundry.addedDate) && (
                                        <div className="flex items-center gap-2.5">
                                            <Calendar className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                            <span className="text-[13px] text-gray-500">
                                                {t('admin.laundries.submittedOn')} {formatAddedDate(selectedLaundry.addedDate)}
                                            </span>
                                        </div>
                                    )}
                                    {selectedLaundry.isOpenTwentyFourSeven && (
                                        <div className="flex items-center gap-2.5">
                                            <Clock className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                            <span className="text-[13px] text-gray-500">Ouvert 24h/24 – 7j/7</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Professionnel */}
                            <div className="rounded-2xl bg-white p-5 space-y-2">
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Professionnel</p>
                                {selectedLaundry.professional ? (
                                    <div className="grid gap-2 sm:grid-cols-2">
                                        <div className="flex items-center gap-2.5">
                                            <Building2 className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                            <span className="text-[13px] text-gray-700 font-medium">{selectedLaundry.professional.companyName}</span>
                                            <span className="text-[12px] text-gray-400">SIREN {selectedLaundry.professional.siren}</span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <User className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                            <span className="text-[13px] text-gray-500">
                                                {selectedLaundry.professional.firstName} {selectedLaundry.professional.lastName}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <span className="size-4 shrink-0 flex items-center justify-center text-gray-400 text-[11px]">@</span>
                                            <span className="text-[13px] text-gray-500">{selectedLaundry.professional.email}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <span className="text-[13px] text-gray-400">Professionnel introuvable</span>
                                )}
                            </div>

                            {/* Machines + Services côte à côte sur desktop */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                {/* Machines */}
                                {(selectedLaundry.machines ?? []).length > 0 && (
                                    <div className="rounded-2xl bg-white p-5 space-y-3">
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Machines ({(selectedLaundry.machines ?? []).length})</p>
                                        <div className="space-y-2">
                                            {(selectedLaundry.machines ?? []).map((m) => (
                                                <div key={m.id} className="flex items-center gap-3">
                                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                        {m.type === 'washer' ? <WashingMachine className="size-4" /> : <Wind className="size-4" />}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-[13px] font-medium text-gray-700">
                                                            {m.type === 'washer' ? 'Lave-linge' : 'Sèche-linge'} — {m.capacity} kg
                                                        </p>
                                                        <p className="text-[12px] text-gray-400">{m.price} € · {m.duration} min</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Horaires */}
                                {!selectedLaundry.isOpenTwentyFourSeven && (selectedLaundry.openingHours ?? []).length > 0 && (
                                    <div className="rounded-2xl bg-white p-5 space-y-3">
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Horaires</p>
                                        <div className="space-y-1.5">
                                            {(selectedLaundry.openingHours ?? []).map((h) => (
                                                <div key={h.id} className="flex items-center justify-between text-[13px]">
                                                    <span className="text-gray-600 font-medium w-24 shrink-0">{DAYS_FR[h.day] ?? h.day}</span>
                                                    <span className="text-gray-500">{h.startTime.slice(0, 5)} – {h.endTime.slice(0, 5)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Services */}
                            {(selectedLaundry.services ?? []).length > 0 && (
                                <div className="rounded-2xl bg-white p-5 space-y-3">
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Services</p>
                                    <div className="flex flex-wrap gap-2">
                                        {(selectedLaundry.services ?? []).map((s) => {
                                            const Icon = SERVICE_ICONS[s];
                                            return (
                                                <span key={s} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-[12px] font-medium text-foreground">
                                                    {Icon && <Icon className="size-3.5" />}
                                                    {s}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Colonne latérale : photos + actions (sticky sur desktop) */}
                        <div className="space-y-4 lg:sticky lg:top-4">
                            {/* Photos */}
                            {(selectedLaundry.photos ?? []).length > 0 && (
                                <div className="rounded-2xl bg-white p-5 space-y-3">
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
                                        <Image className="size-3.5" /> Photos ({(selectedLaundry.photos ?? []).length})
                                    </p>
                                    <div className="grid grid-cols-3 gap-2 lg:grid-cols-2">
                                        {(selectedLaundry.photos ?? []).map((photo) => (
                                            <div key={photo.id} className="aspect-square rounded-xl overflow-hidden bg-muted">
                                                <img src={`${STORAGE_BASE_URL}${photo.url}`} alt={photo.name ?? ''} className="h-full w-full object-cover" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-3 pb-6 lg:flex-col lg:pb-0">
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
                                    className="flex-[1.5] rounded-full lg:flex-1"
                                    onClick={() => setActionType('approve')}
                                >
                                    {t('admin.laundries.validate')}
                                </Button>
                            </div>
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

            <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
                {laundries.length === 0 ? (
                    <div className="rounded-2xl bg-white p-8 text-center">
                        <p className="text-muted-foreground">{t('admin.laundries.empty')}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {laundries.map((laundry) => (
                        <div key={laundry.id} className="rounded-2xl bg-white p-5 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                                <h3 className="text-[15px] font-bold text-foreground leading-tight">
                                    {laundry.establishmentName}
                                </h3>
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
                                {laundry.professional && (
                                    <div className="flex items-center gap-2.5">
                                        <Building2 className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                        <span className="text-[13px] text-gray-500">{laundry.professional.companyName}</span>
                                    </div>
                                )}
                                {formatAddedDate(laundry.addedDate) && (
                                    <div className="flex items-center gap-2.5">
                                        <Calendar className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                        <span className="text-[13px] text-gray-500">
                                            {t('admin.laundries.submittedOn')} {formatAddedDate(laundry.addedDate)}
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
                    ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
