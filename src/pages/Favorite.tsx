import { LaundryCard } from "@/components/ui/laundry-card";
import { SearchInput } from "@/components/ui/search-input";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { useTranslation } from "react-i18next";

export default function Favorite() {
    const { t } = useTranslation();

    
    return (
        <>
            <TopAppBar title={t("favorite.title")} />
            <SearchInput placeholder={t("favorite.searchPlaceholder")} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                <LaundryCard
                    name="Laverie 1"
                    imageSrc="https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?w=200&h=200&fit=crop"
                    machineCount={4}
                    dryerCount={2}
                    distance={0.5}
                    accessible
                />
            </div>
        </>
    )
}