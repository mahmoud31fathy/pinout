import type { Metadata } from "next";
import { MovementTable } from "@/components/movement-table";
import { StockRow } from "@/components/stock-row";
import { isLow } from "@/components/stock-tape";
import { pageAdmin } from "@/lib/viewer";
import { listMovements } from "@/server/inventory";
import { listProducts } from "@/server/products";

export const metadata: Metadata = { title: "Stock" };

export default async function StockPage() {
  await pageAdmin("/admin/stock");
  const [products, movements] = await Promise.all([listProducts(), listMovements()]);
  const low = products.filter(isLow), rest = products.filter((p) => !isLow(p));
  return (
    <>
      <h1 className="wide text-3xl">Stock</h1>
      {[{ title: "To reorder", items: low }, { title: "Well stocked", items: rest }].map(({ title, items }) => items.length > 0 && (
        <section key={title} className="mt-8"><h2 className="wide border-b-2 border-ink pb-2 text-xl">{title}</h2><ul>{items.map((p) => <StockRow key={p.id} product={p} />)}</ul></section>
      ))}
      <section className="mt-14"><h2 className="wide mb-3 text-xl">Latest movements</h2><MovementTable movements={movements} showPart /></section>
    </>
  );
}
