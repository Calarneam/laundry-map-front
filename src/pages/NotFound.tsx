import { WashingMachine } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TopAppBar } from '@/components/ui/top-app-bar';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/routes';

function NotFound() {
    const { t } = useTranslation();
    return (
        <>
            <TopAppBar title="LaundryMap" />
            <main className="flex flex-col items-center justify-center gap-6 min-h-[calc(100vh-3.5rem)] px-4 text-center">
                <div className="relative flex items-center justify-center size-28 rounded-3xl bg-secondary">
                    <WashingMachine className="size-14 text-primary" strokeWidth={1.5} />
                    <span className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white shadow">
                        !
                    </span>
                </div>

                <div className="flex flex-col gap-2">
                    <p className="text-[72px] font-bold leading-none text-primary">404</p>
                    <h2 className="text-2xl font-bold text-foreground">{t('notFound.title')}</h2>
                    <p className="text-muted-foreground max-w-xs">
                        {t('notFound.description')}
                    </p>
                </div>

                <Link to={ROUTES.HOME}>
                    <Button size="lg" className="rounded-full px-8">
                        {t('notFound.backHome')}
                    </Button>
                </Link>
            </main>
        </>
    );
}

export default NotFound;
