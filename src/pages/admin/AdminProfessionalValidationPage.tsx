import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminProService } from '@/services/admin-pro.service';
import type { ProfessionalPending } from '@/services/admin-pro.service';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { RejectModal } from '@/components/admin/RejectModal';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { Building, Calendar, Mail, Filter, UserRound } from 'lucide-react';
import type { DateTime } from '@/types/DateTime';

export function AdminProfessionalValidationPage() {
    const { t } = useTranslation();
    const [professionals, setProfessionals] = useState<ProfessionalPending[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedProId, setSelectedProId] = useState<number | null>(null);
    const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await adminProService.getPendingProfessionals();
                setProfessionals(data);
            } catch {
                toast.banner.error(t('admin.professionals.fetchError'));
            } finally {
                setIsLoading(false);
            }
        };
        load();
    }, [t]);

    const handleApprove = (proId: number) => {
        setSelectedProId(proId);
        setActionType('approve');
    };

    const handleReject = (proId: number) => {
        setSelectedProId(proId);
        setActionType('reject');
    };

    const handleConfirmAction = async (reason: string) => {
        if (!selectedProId || !actionType) return;

        try {
            setIsSubmitting(true);
            await adminProService.updateProfessionalStatus(selectedProId, {
                status: actionType === 'approve' ? 'validated' : 'refused',
                reason,
            });

            setProfessionals(professionals.filter((p) => p.id !== selectedProId));

            if (actionType === 'approve') {
                toast.banner.success(t('admin.professionals.success.validated'));
            } else {
                toast.banner.success(t('admin.professionals.success.refused'));
            }

            setActionType(null);
            setSelectedProId(null);
        } catch {
            toast.banner.error(t('admin.professionals.updateError'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        setActionType(null);
        setSelectedProId(null);
    };

    const formatDate = (DateTime: DateTime) => {
        const date = new Date(DateTime.date);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    const getTimeAgo = (DateTime: DateTime) => {
        const date = new Date(DateTime.date);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffHours / 24);

        if (diffHours < 1) return t('admin.professionals.timeAgo.lessThanHour');
        if (diffHours < 24) return t('admin.professionals.timeAgo.hours', { count: diffHours });
        if (diffDays === 1) return t('admin.professionals.timeAgo.oneDay');
        return t('admin.professionals.timeAgo.days', { count: diffDays });
    };

    const getStatusBadge = (Professional: ProfessionalPending) => {
        if (Professional.isNew) {
            return {
                label: t('admin.professionals.badgeNew'),
                className: 'bg-sky-100 text-sky-600 border-transparent',
            };
        }
        
        return {
            label: t('admin.professionals.badgeUpdated'),
            className: 'bg-emerald-100 text-emerald-600 border-transparent',
        };
    };

    if (isLoading) {
        return (
            <AdminLayout activeTab="professionals">
                <div className="flex items-center justify-center py-12">
                    <Spinner className="size-8 text-primary" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout activeTab="professionals">
            <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-4 sm:px-5">
                <h2 className="text-xl font-bold text-foreground">
                    {t('admin.professionals.title')}
                </h2>
                <Button variant="ghost" size="icon" className="text-primary">
                    <Filter className="size-5" />
                </Button>
            </div>

            <div className="space-y-4 px-4 py-4 sm:px-5">
                {professionals.length === 0 ? (
                    <div className="rounded-2xl border bg-card p-8 text-center">
                        <p className="text-muted-foreground">
                            {t('admin.professionals.empty')}
                        </p>
                    </div>
                ) : (
                    professionals.map((professional) => {
                        const statusBadge = getStatusBadge(professional);
                        return (
                            <div
                                key={professional.id}
                                className="space-y-3 rounded-2xl border bg-card p-5"
                            >
                                <div className="flex items-center gap-2">
                                    <Badge className={`rounded-full text-[11px] font-semibold ${statusBadge.className}`}>
                                        {statusBadge.label}
                                    </Badge>
                                    <span className="text-xs text-muted-foreground">
                                        {getTimeAgo(professional.createdAt)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                     <div>
                                         <h3 className="text-[15px] font-bold text-foreground leading-tight">
                                             {professional.firstName || 'N/A'} {professional.lastName || 'N/A'}
                                         </h3>
                                         <p className="mt-0.5 text-[13px] text-muted-foreground">
                                             {t('admin.professionals.siret')}: {professional.siren}
                                         </p>
                                     </div>
                                     <Avatar size="lg" className="size-12 ml-3">
                                         <AvatarFallback className="bg-muted">
                                             <UserRound className="size-6 text-muted-foreground" strokeWidth={1.5} />
                                         </AvatarFallback>
                                     </Avatar>
                                 </div>

                                 <div className="space-y-2">
                                     <div className="flex items-center gap-2.5">
                                         <Building className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                                         <span className="text-[13px] text-muted-foreground">{professional.companyName}</span>
                                     </div>
                                     <div className="flex items-center gap-2.5">
                                         <Calendar className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                                         <span className="text-[13px] text-muted-foreground">
                                             {t('admin.professionals.registeredOn')} {formatDate(professional.createdAt)}
                                         </span>
                                     </div>
                                     <div className="flex items-center gap-2.5">
                                         <Mail className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                                         <span className="text-[13px] text-muted-foreground">{professional.email}</span>
                                     </div>
                                 </div>

                                <div className="flex gap-3 pt-2">
                                    <Button
                                        variant="outline"
                                        size="lg"
                                        className="flex-1 rounded-full bg-red-50 text-red-500 border-red-100 hover:bg-red-100 hover:text-red-600"
                                        onClick={() => handleReject(professional.id)}
                                        disabled={isSubmitting}
                                    >
                                        {t('admin.professionals.refuse')}
                                    </Button>
                                    <Button
                                        size="lg"
                                        className="flex-[1.5] rounded-full"
                                        onClick={() => handleApprove(professional.id)}
                                        disabled={isSubmitting}
                                    >
                                        {t('admin.professionals.validate')}
                                    </Button>
                                </div>
                            </div>
                        );
                    })
                )}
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
