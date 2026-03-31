import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PriceItem {
  /** Nom principal (ex: "Petit lavage") */
  name: string;
  /** Sous-titre optionnel (ex: "Machine (7kg)") */
  description?: string;
  /** Prix affiché (ex: 3.5 → "3,50€") */
  price: number;
  /** Devise (défaut "€") */
  currency?: string;
}

export interface PriceListProps {
  title?: string;
  items: PriceItem[];
  className?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatPrice(price: number, currency = "€") {
  return (
    price.toLocaleString("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + currency
  );
}

// ─── PriceRow ────────────────────────────────────────────────────────────────

function PriceRow({ name, description, price, currency }: PriceItem) {
  return (
    <div className="flex items-center justify-between px-6 py-5">
      <div className="flex flex-col gap-0.5">
        <span className="text-lg font-semibold text-foreground">{name}</span>
        {description && (
          <span className="text-sm text-muted-foreground">{description}</span>
        )}
      </div>
      <span className="ml-8 shrink-0 text-xl font-bold text-foreground tabular-nums">
        {formatPrice(price, currency)}
      </span>
    </div>
  );
}

// ─── PriceList ────────────────────────────────────────────────────────────────

export function PriceList({ title, items, className }: PriceListProps) {
  return (
    <section className={cn("w-full", className)} aria-label={title ?? "Tarifs"}>
      {title && (
        <h2 className="mb-4 text-xl font-extrabold text-foreground">{title}</h2>
      )}
      <div className="rounded-2xl bg-card">
        {items.map((item) => (
          <div
            key={`${item.name}-${item.description ?? ""}-${item.price}-${item.currency ?? ""}`}
            className={cn(
              item !== items[items.length - 1] &&
                "border-b border-muted-foreground/20",
            )}
          >
            <PriceRow {...item} />
          </div>
        ))}
      </div>
    </section>
  );
}
