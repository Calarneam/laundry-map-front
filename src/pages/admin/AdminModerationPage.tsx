import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, User, Building2, Flag } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { DeleteReportModal } from '@/components/admin/DeleteReportModal';
import {
    adminModerationService,
    type Report,
} from '@/services/admin-moderation.service';

export function AdminModerationPage() {
    const { t } = useTranslation();
    const [reports, setReports] = useState<Report[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await adminModerationService.getReports();
                const sorted = [...data].sort((a, b) => b.reportCount - a.reportCount);
                setReports(sorted);
            } catch {
                toast.banner.error(t('admin.moderation.fetchError'));
            } finally {
                setIsLoading(false);
            }
        };
        load();
    }, [t]);

    const handleKeep = async (report: Report) => {
        try {
            await adminModerationService.keepRating(report.id);
            setReports((prev) => prev.filter((r) => r.id !== report.id));
            toast.banner.success(t('admin.moderation.keepSuccess'));
        } catch {
            toast.banner.error(t('admin.moderation.actionError'));
        }
    };

    const handleDeleteDone = (reportId: number) => {
        setReports((prev) => prev.filter((r) => r.id !== reportId));
        setSelectedReport(null);
    };

    if (isLoading) {
        return (
            <AdminLayout activeTab="moderation">
                <div className="flex items-center justify-center py-12">
                    <Spinner className="size-8 text-primary" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout activeTab="moderation">
            <div className="flex items-center justify-between px-5 py-4 bg-[#eef2f6]">
                <h2 className="text-xl font-bold text-foreground">{t('admin.moderation.title')}</h2>
            </div>

            <div className="px-4 py-4 space-y-4">
                {reports.length === 0 ? (
                    <div className="rounded-2xl bg-white p-8 text-center">
                        <p className="text-muted-foreground">{t('admin.moderation.empty')}</p>
                    </div>
                ) : (
                    reports.map((report) => (
                        <div key={report.id} className="rounded-2xl bg-white p-5 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
                                        <Flag className="size-3" />
                                        {report.reportCount} {t('admin.moderation.reports')}
                                    </span>
                                </div>
                                <span className="shrink-0 text-xs text-gray-400">#{report.rating.id}</span>
                            </div>

                            <blockquote className="border-l-4 border-gray-200 pl-3 text-sm text-gray-700 italic">
                                "{report.rating.comment}"
                            </blockquote>

                            <div className="space-y-1.5 text-[13px] text-gray-500">
                                <div className="flex items-center gap-2">
                                    <User className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                    <span>
                                        {report.rating.author.firstName} {report.rating.author.lastName}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Building2 className="size-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                                    <span>{report.rating.laundry.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="size-4 shrink-0 text-amber-400" strokeWidth={1.75} />
                                    <span>{report.reason}</span>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-1">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-1 rounded-full text-sm"
                                    onClick={() => handleKeep(report)}
                                >
                                    {t('admin.moderation.keep')}
                                </Button>
                                <Button
                                    size="sm"
                                    className="flex-1 rounded-full bg-red-600 text-white hover:bg-red-700 text-sm"
                                    onClick={() => setSelectedReport(report)}
                                >
                                    {t('admin.moderation.delete')}
                                </Button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {selectedReport && (
                <DeleteReportModal
                    isOpen={true}
                    report={selectedReport}
                    onDone={handleDeleteDone}
                    onCancel={() => setSelectedReport(null)}
                />
            )}
        </AdminLayout>
    );
}
