"use client";

import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { LaundryList } from "@/components/ui/laundry-list";
import { cn } from "@/lib/utils";
import type { Laundry, LaundryActiveFilters } from "@/types/laundry";

interface LaundryListPanelProps {
  isOpen: boolean;
  onClose: () => void;
  laundries: Laundry[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onSelect?: (laundry: Laundry) => void;
  onDetails?: (laundry: Laundry) => void;
  onFiltersChange?: (filters: LaundryActiveFilters) => void;
}

export function LaundryListPanel({
  isOpen,
  onClose,
  laundries,
  loading,
  error,
  onRetry,
  onSelect,
  onDetails,
  onFiltersChange,
}: LaundryListPanelProps) {
  const { t } = useTranslation();
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 animate-in bg-black/40 fade-in"
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
          }}
          role="button"
          tabIndex={0}
        />
      )}

      <div
        className={cn(
          "fixed top-0 right-0 z-50 flex h-screen w-full max-w-md flex-col bg-background shadow-2xl transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <LaundryList
          laundries={laundries}
          loading={loading}
          error={error}
          onRetry={onRetry}
          onSelect={onSelect}
          onDetails={onDetails}
          onFiltersChange={onFiltersChange}
          title={
            <div className="flex items-center justify-between p-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  {t("laundryList.nearbyTitle")}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {t("laundryList.results", { count: laundries.length })}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                aria-label={t("laundryList.closePanel")}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          }
        />
      </div>
    </>
  );
}
