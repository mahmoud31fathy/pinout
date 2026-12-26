import Link from "next/link";
import { RevenueChart } from "@/components/revenue-chart";
import { isLow, StockTape } from "@/components/stock-tape";
import { egp } from "@/lib/money";
import { pageAdmin } from "@/lib/viewer";
import { getDashboard } from "@/server/dashboard";
import { listProducts } from "@/server/products";

export default async function OverviewPage() {
  await pageAdmin("/admin");
  const [{ totals, daily, topProducts }, products] = await Promise.all([getDashboard(), listProducts()]);
  const low = products.filter(isLow).sort((a, b) => a.stockQty / (a.reorderLevel || 1) - b.stockQty / (b.reorderLevel || 1));

  return (
    <>
      <h1 className="sr-only">Overview</h1>
      <dl className="grid gap-x-10 gap-y-6 border-b-2 border-ink pb-8 sm:grid-cols-3">
        <div><dt className="text-lg text-soft">Revenue</dt><dd className="wide mt-1 text-4xl">{egp(totals.revenuePiastres)}</dd></div>
        <div><dt className="text-lg text-soft">Orders</dt><dd className="wide mt-1 text-4xl">{totals.orders}</dd>
          <dd className="mt-1">{totals.openOrders > 0 ? <Link className="link font-semibold" href="/admin/orders">{totals.openOrders} to prepare</Link> : "None waiting"}</dd></div>
        <div><dt className="text-lg text-soft">Products</dt><dd className="wide mt-1 text-4xl">{totals.products}</dd>
          <dd className="mt-1">{low.length > 0 ? <Link className="link font-semibold" href="/admin/stock">{low.length} to reorder</Link> : "All well stocked"}</dd></div>
      </dl>
      <div className="mt-10 grid gap-x-14 gap-y-12 lg:grid-cols-[1.7fr_1fr]">
        <div className="grid min-w-0 content-start gap-12">
          <RevenueChart daily={daily} />
        <section>
          <h2 className="wide text-xl">Best sellers</h2>
          {topProducts.length === 0 ? <p className="mt-3">Nothing sold yet. Best sellers appear after the first order.</p> : (
            <ul className="mt-3 grid gap-3">
              {topProducts.map((item) => (
                <li key={item.sku} className="grid grid-cols-[minmax(0,15rem)_1fr] items-center gap-4">
                  <span className="truncate font-medium" title={item.name}>{item.name}</span>
                  <span className="flex items-center gap-2"><span className="h-5 rounded-r bg-ink" style={{ width: `${(item.sold / topProducts[0]!.sold) * 80}%` }} />{item.sold}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        </div>
        <section>
          <h2 className="wide text-xl">Reorder first</h2>
          {low.length === 0 ? <p className="mt-3">Every part is above its reorder level.</p> : (
            <ul className="mt-3 border-t-2 border-ink">
              {low.slice(0, 5).map((product) => (
                <li key={product.id} className="flex items-center justify-between gap-4 border-b border-rule py-3">
                  <Link className="font-medium hover:underline" href={`/admin/parts/${product.id}`}>{product.name}</Link><StockTape product={product} className="shrink-0" />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
