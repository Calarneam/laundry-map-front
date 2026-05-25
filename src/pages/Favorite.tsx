import { useCallback, useEffect, useRef, useState } from "react";
import { useLoaderData, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Heart } from "lucide-react";
import { LaundryCard } from "@/components/ui/laundry-card";
import { SearchInput } from "@/components/ui/search-input";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { STORAGE_BASE_URL } from "@/services/api";
import type { FavoriteLaundry } from "@/types/laundry";
import { userService } from "@/services/user.service";
import type { FavoriteLoaderData } from "@/loaders/favorite.loader";
import { ROUTES } from "@/routes";

export default function Favorite() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { laundries: initialLaundries, coords } = useLoaderData() as FavoriteLoaderData;

    const [laundries, setLaundries] = useState<FavoriteLaundry[]>(initialLaundries);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const previousSearch = useRef(search);

    const fetchFavorites = useCallback(
        async (searchValue: string) => {
            setLoading(true);
            try {
                const result =
                    (await userService.getFavorites(
                        coords?.latitude ?? null,
                        coords?.longitude ?? null,
                        searchValue,
                    )) ?? [];
                setLaundries(result);
            } finally {
                setLoading(false);
            }
        },
        [coords],
    );

    useEffect(() => {
        if (previousSearch.current === search) return;
        previousSearch.current = search;
        const handle = setTimeout(() => {
            void fetchFavorites(search);
        }, 300);
        return () => clearTimeout(handle);
    }, [search, fetchFavorites]);

    const handleRemove = async (laundromatId: number) => {
        await userService.removeFavorite(laundromatId);
        await fetchFavorites(search);
    };

    const goToDetail = (id: number) =>
        navigate(ROUTES.LAUNDRY_DETAIL.replace(":id", String(id)));

    return (
        <>
            <TopAppBar title={t("favorite.title")} />

            {/* Search */}
            <div className="px-4 pt-3 pb-2">
                <SearchInput
                    placeholder={t("favorite.searchPlaceholder")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Content */}
            <div className="px-4 pb-safe">
                {loading ? (
                    <div className="space-y-3 pt-2">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
                        ))}
                    </div>
                ) : laundries.length === 0 ? (
                    /* Empty state */
                    <div className="flex flex-col items-center gap-3 py-16 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                            <Heart className="size-8 text-muted-foreground/50" strokeWidth={1.5} />
                        </div>
                        <p className="text-sm font-medium text-foreground">
                            {search
                                ? t("favorite.emptySearch", { defaultValue: "Aucun favori ne correspond à votre recherche" })
                                : t("favorite.empty", { defaultValue: "Vous n'avez pas encore de favoris" })}
                        </p>
                        {!search && (
                            <p className="text-xs text-muted-foreground">
                                {t("favorite.emptyHint", { defaultValue: "Appuyez sur ♡ sur une laverie pour l'ajouter ici" })}
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3 pt-2 md:grid-cols-2 lg:grid-cols-3">
                        {laundries.map((laundry: FavoriteLaundry) => (
                            <LaundryCard
                                key={laundry.id}
                                name={laundry.name}
                                imageSrc={
                                    laundry.medias[0]?.url
                                        ? `${STORAGE_BASE_URL}${laundry.medias[0].url}`
                                        : undefined
                                }
                                machineCount={laundry.equipments?.washer}
                                dryerCount={laundry.equipments?.dryer}
                                isLive={laundry.isWiLineReference}
                                distance={
                                    laundry.distanceMeters != null
                                        ? Math.round((laundry.distanceMeters / 1000) * 10) / 10
                                        : undefined
                                }
                                isFavorite
                                onFavoriteToggle={() => handleRemove(laundry.id)}
                                onClick={() => goToDetail(laundry.id)}
                                onDetailsClick={() => goToDetail(laundry.id)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
