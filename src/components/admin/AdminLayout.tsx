import { type ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { TopAppBar } from '@/components/ui/top-app-bar';
import { adminProService, type AdminStats } from '@/services/admin-pro.service';
import { ROUTES } from '@/routes';

interface AdminLayoutProps {
    children: ReactNode;
    activeTab?: string;
}

const TAB_ROUTES: Record<string, string> = {
    professionals: ROUTES.ADMIN.REQUESTS_PROFESSIONALS,
    laundries: ROUTES.ADMIN.REQUESTS_LAUNDRIES,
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
        { value: 'notifications', labelKey: 'admin.layout.tabs.reports', count: stats.reports },
    ];

    return (
        <div className="flex min-h-dvh flex-col bg-background">
            <TopAppBar title={t('admin.layout.title')} className="lg:hidden" />

            <div className="flex h-[73px] items-center justify-around border-b bg-card px-2">
                {tabItems.map((item) => {
                    const isActive = item.value === activeTab;
                    const route = TAB_ROUTES[item.value];
                    return (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() => route && navigate(route)}
                            className="flex flex-col items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold transition-colors cursor-pointer"
                        >
                            <span className={isActive ? 'text-primary' : 'text-muted-foreground'}>
                                {t(item.labelKey)}
                            </span>
                            <span className={`text-[11px] font-bold leading-none ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                                {item.count}
                            </span>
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
