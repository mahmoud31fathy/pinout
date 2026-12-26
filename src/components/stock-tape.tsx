import type { Product } from "@/lib/types";

const POCKETS = 10;

/** At or below the reorder level, a part counts as low. */
export const isLow = (p: Pick<Product, "stockQty" | "reorderLevel">) => p.stockQty <= p.reorderLevel;

/**
 * Stock drawn as a strip of component tape. A full strip is four times the reorder level,
 * so the pockets show how comfortable the stock is, not just how many pieces there are.
 */
export function StockTape({ product, className }: { product: Pick<Product, "stockQty" | "reorderLevel">; className?: string }) {
  const { stockQty, reorderLevel } = product;
  const filled = stockQty === 0 ? 0 : Math.max(1, Math.min(POCKETS, Math.round((stockQty / Math.max(1, reorderLevel * 4)) * POCKETS)));
  const color = isLow(product) ? "var(--color-signal)" : "var(--color-ink)";
  const label = stockQty === 0 ? "Out of stock" : isLow(product) ? `Only ${stockQty} left` : `${stockQty} in stock`;

  return (
    <div className={className}>
      <svg viewBox="0 0 142 24" width={142} height={24} aria-hidden="true" className="block">
        <rect x={1} y={1} width={140} height={22} fill="#fff" stroke="var(--color-ink)" />
        {Array.from({ length: POCKETS }, (_, i) => (
          <g key={i}>
            <circle cx={8 + i * 14} cy={5.5} r={1.7} fill="var(--color-ink)" />
            <rect x={3.5 + i * 14} y={10} width={9} height={10} fill={i < filled ? color : "#fff"} stroke={i < filled ? color : "var(--color-rule)"} />
          </g>
        ))}
      </svg>
      <p className={`narrow mt-1 font-medium ${isLow(product) ? "text-signal" : "text-ink"}`}>{label}</p>
    </div>
  );
}
