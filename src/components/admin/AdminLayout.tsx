import { type ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { TopAppBar } from '@/components/ui/top-app-bar';
import { Badge } from '@/components/ui/badge';
import { adminProService, type AdminStats } from '@/services/admin-pro.service';
import { ROUTES } from '@/routes';

interface AdminLayoutProps {
    children: ReactNode;
    activeTab?: string;
}

const TAB_ROUTES: Record<string, string> = {
    professionals: ROUTES.ADMIN.PROFESSIONALS,
    laundries: ROUTES.ADMIN.LAUNDRIES,
};

export function AdminLayout({ children, activeTab = 'professionals' }: AdminLayoutProps) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [stats, setStats] = useState<AdminStats>({ pendingPros: 0, pendingLaundries: 0, reports: 0 });

    useEffect(() => {
        adminProService.getStats().then(setStats).catch(() => {});
    }, []);

    const tabItems = [
        { value: 'professionals', labelKey: 'admin.layout.tabs.professionals', count: stats.pendingPros },
        { value: 'laundries', labelKey: 'admin.layout.tabs.laundries', count: stats.pendingLaundries },
        { value: 'notifications', labelKey: 'admin.layout.tabs.reports', count: stats.reports, hasPill: true },
    ];

    return (
        <div className="flex flex-col h-screen bg-[#f5f7fa]">
            <TopAppBar title={t('admin.layout.title')} />

            <div className="flex items-end justify-around bg-white px-2 pb-3 pt-1">
                {tabItems.map((item) => {
                    const isActive = item.value === activeTab;
                    const route = TAB_ROUTES[item.value];
                    return (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() => route && navigate(route)}
                            className="flex flex-col items-center gap-1.5 px-3 py-1 text-sm font-semibold transition-colors cursor-pointer"
                        >
                            <span className={isActive ? 'text-primary' : 'text-gray-400'}>
                                {t(item.labelKey)}
                            </span>
                            {item.hasPill ? (
                                <Badge className="text-[11px] font-bold rounded-full px-2 min-w-5">
                                    {item.count}
                                </Badge>
                            ) : (
                                <span className={`text-[11px] font-bold leading-none ${isActive ? 'text-primary' : 'text-gray-400'}`}>
                                    {item.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="flex-1 overflow-auto">
                {children}
            </div>
        </div>
    );
}
