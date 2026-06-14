import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import {
    adminModerationService,
    type BlacklistWord,
} from '@/services/admin-moderation.service';

export function AdminBlacklistPage() {
    const { t } = useTranslation();
    const [words, setWords] = useState<BlacklistWord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newWord, setNewWord] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [addError, setAddError] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await adminModerationService.getBlacklist();
                setWords(data);
            } catch {
                toast.banner.error(t('admin.blacklist.fetchError'));
            } finally {
                setIsLoading(false);
            }
        };
        load();
    }, [t]);

    const handleAdd = async () => {
        const trimmed = newWord.trim();
        if (!trimmed) {
            setAddError(t('admin.blacklist.wordRequired'));
            return;
        }
        try {
            setIsAdding(true);
            setAddError(null);
            const created = await adminModerationService.addBlacklistWord(trimmed);
            setWords((prev) => [...prev, created]);
            setNewWord('');
            toast.banner.success(t('admin.blacklist.addSuccess'));
        } catch {
            toast.banner.error(t('admin.blacklist.addError'));
        } finally {
            setIsAdding(false);
        }
    };

    const handleDelete = async (word: BlacklistWord) => {
        try {
            await adminModerationService.deleteBlacklistWord(word.id);
            setWords((prev) => prev.filter((w) => w.id !== word.id));
            toast.banner.success(t('admin.blacklist.deleteSuccess'));
        } catch {
            toast.banner.error(t('admin.blacklist.deleteError'));
        }
    };

    if (isLoading) {
        return (
            <AdminLayout activeTab="blacklist">
                <div className="flex items-center justify-center py-12">
                    <Spinner className="size-8 text-primary" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout activeTab="blacklist">
            <div className="flex items-center justify-between px-5 py-4 bg-[#eef2f6]">
                <h2 className="text-xl font-bold text-foreground">{t('admin.blacklist.title')}</h2>
            </div>

            <div className="px-4 py-4 space-y-4">
                {/* Add word form */}
                <div className="rounded-2xl bg-white p-5 space-y-3">
                    <h3 className="font-semibold text-foreground">{t('admin.blacklist.addTitle')}</h3>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newWord}
                            onChange={(e) => {
                                setNewWord(e.target.value);
                                setAddError(null);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleAdd();
                            }}
                            placeholder={t('admin.blacklist.wordPlaceholder')}
                            className="flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                            disabled={isAdding}
                        />
                        <Button
                            size="sm"
                            className="rounded-full px-5"
                            onClick={handleAdd}
                            disabled={isAdding || !newWord.trim()}
                        >
                            {isAdding ? t('admin.blacklist.adding') : t('admin.blacklist.add')}
                        </Button>
                    </div>
                    {addError && <p className="text-sm text-destructive">{addError}</p>}
                </div>

                {/* Word list */}
                <div className="rounded-2xl bg-white divide-y divide-gray-100">
                    {words.length === 0 ? (
                        <p className="p-6 text-center text-muted-foreground">{t('admin.blacklist.empty')}</p>
                    ) : (
                        words.map((word) => (
                            <div
                                key={word.id}
                                className="flex items-center justify-between px-5 py-3"
                            >
                                <span className="text-sm font-medium text-foreground">{word.word}</span>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(word)}
                                    className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                                >
                                    <Trash2 className="size-3.5" />
                                    {t('common.delete')}
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
