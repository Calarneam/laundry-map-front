import { useLoaderData, useRevalidator } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LaundryCard } from "@/components/ui/laundry-card";
import { SearchInput } from "@/components/ui/search-input";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { STORAGE_BASE_URL } from "@/services/api";
import type { FavoriteLaundry } from "@/types/laundry";
import { userService } from "@/services/user.service";

export default function Favorite() {
    const { t } = useTranslation();
    const laundries = useLoaderData()
    const revalidator = useRevalidator();

    const handleRemove = async (laundromatId: number) => {
        await userService.removeFavorite(laundromatId);
        revalidator.revalidate();
    };
    
    return (
        <>
            <TopAppBar title={t("favorite.title")} />
            <SearchInput placeholder={t("favorite.searchPlaceholder")} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                { laundries.map((laundry: FavoriteLaundry) => (
                    <LaundryCard
                        key={laundry.id}
                        name={laundry.name}
                        imageSrc={
                            laundry.medias[0]?.url
                                ? `${STORAGE_BASE_URL}${laundry.medias[0].url}`
                                : undefined
                        }
                        machineCount={laundry.equipments.washer}
                        dryerCount={laundry.equipments.dryer}
                        isLive={laundry.isWiLineReference}
                        distance={
                            laundry.distanceMeters != null
                                ? Number((laundry.distanceMeters / 1000).toFixed(1))
                                : undefined
                        }
                        isFavorite={true}
                        onFavoriteToggle={() => handleRemove(laundry.id)}
                        onClick={() => {}}
                        />
                )) }
            </div>
        </>
    )
}