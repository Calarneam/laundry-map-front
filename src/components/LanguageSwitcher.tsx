import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

function LanguageSwitcher() {
    const { i18n } = useTranslation();

    return (
        <div className="fixed top-4 right-4 z-50">
            <Select value={i18n.language} onValueChange={(val) => i18n.changeLanguage(val as string)}>
                <SelectTrigger size="sm" className="w-32 bg-white/90 backdrop-blur-sm shadow-sm border-border/50">
                    <Globe className="size-4 shrink-0 text-muted-foreground" />
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="fr">Français</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}

export default LanguageSwitcher;
