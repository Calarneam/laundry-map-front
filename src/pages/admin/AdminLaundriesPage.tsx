import { useEffect, useState, useCallback } from 'react';
import { adminProService, type PendingLaundry } from '@/services/admin-pro.service';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { Building2, MapPin, Calendar, User } from 'lucide-react';

export function AdminLaundriesPage() {
    const [laundries, setLaundries] = useState<PendingLaundry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [submitting, setSubmitting] = useState<number | null>(null);

    const fetchLaundries = useCallback(async () => {
        try {
            setIsLoading(true);
            const data = await adminProService.getPendingLaundries();
            setLaundries(data);
        } catch {
            toast.banner.error('Erreur lors du chargement des laveries.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => { fetchLaundries(); }, [fetchLaundries]);

    const handleAction = async (id: number, status: 'validated' | 'refused') => {
        setSubmitting(id);
        try {
            await adminProService.updateLaundryStatus(id, status);
            setLaundries((prev) => prev.filter((l) => l.id !== id));
            toast.banner.success(status === 'validated' ? 'Laverie validée.' : 'Laverie refusée.');
        } catch {
            toast.banner.error('Une erreur est survenue.');
        } finally {
            setSubmitting(null);
        }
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

    return (
        <AdminLayout activeTab="laundries">
            <div className="flex items-center justify-between px-5 py-4 bg-[#eef2f6]">
                <h2 className="text-xl font-bold text-foreground">Laveries en attente</h2>
            </div>

            <div className="px-4 py-4 space-y-4">
                {laundries.length === 0 ? (
                    <div className="rounded-2xl bg-white p-8 text-center">
                        <p className="text-muted-foreground">Aucune laverie en attente de validation.</p>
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
                                <div className="flex items-center gap-2.5">
                                    <User className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                    <span className="text-[13px] text-gray-500">
                                        {laundry.professional.firstName} {laundry.professional.lastName} — {laundry.professional.email}
                                    </span>
                                </div>
                                {laundry.addedDate && (
                                    <div className="flex items-center gap-2.5">
                                        <Calendar className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                        <span className="text-[13px] text-gray-500">
                                            Soumise le {laundry.addedDate.split('-').reverse().join('/')}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-3 pt-2">
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="flex-1 rounded-full bg-red-50 text-red-500 border-red-100 hover:bg-red-100 hover:text-red-600"
                                    onClick={() => handleAction(laundry.id, 'refused')}
                                    disabled={submitting === laundry.id}
                                >
                                    Refuser
                                </Button>
                                <Button
                                    size="lg"
                                    className="flex-[1.5] rounded-full"
                                    onClick={() => handleAction(laundry.id, 'validated')}
                                    disabled={submitting === laundry.id}
                                >
                                    {submitting === laundry.id ? <Spinner className="size-4" /> : 'Valider'}
                                </Button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </AdminLayout>
    );
}
