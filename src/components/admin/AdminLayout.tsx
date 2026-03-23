import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { TopAppBar } from '@/components/ui/top-app-bar';
import { Badge } from '@/components/ui/badge';

interface AdminLayoutProps {
    children: ReactNode;
    activeTab?: string;
}

interface TabItem {
    value: string;
    labelKey: string;
    count: number;
    hasPill?: boolean;
}

const tabItems: TabItem[] = [
    { value: 'professionals', labelKey: 'admin.layout.tabs.professionals', count: 2 },
    { value: 'laundries', labelKey: 'admin.layout.tabs.laundries', count: 3 },
    { value: 'notifications', labelKey: 'admin.layout.tabs.reports', count: 5, hasPill: true },
];

export function AdminLayout({ children, activeTab = 'professionals' }: AdminLayoutProps) {
    const { t } = useTranslation();


    return (
        <div className="flex flex-col h-screen bg-[#f5f7fa]">
            <TopAppBar title={t('admin.layout.title')} />

            <div className="flex items-end justify-around bg-white px-2 pb-3 pt-1">
                {tabItems.map((item) => {
                    const isActive = item.value === activeTab;
                    return (
                        <button
                            key={item.value}
                            type="button"
                            className="flex flex-col items-center gap-1.5 px-3 py-1 text-sm font-semibold transition-colors"
                        >
                            <span className={isActive ? 'text-primary' : 'text-gray-400'}>
                                {t(item.labelKey)}
                            </span>
                            {item.hasPill ? (
                                <Badge className="text-[11px] font-bold rounded-full px-2 min-w-[20px]">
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
