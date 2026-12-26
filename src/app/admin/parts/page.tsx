import type { Metadata } from "next";
import Link from "next/link";
import { PartDrawing } from "@/components/part-drawing";
import { isLow } from "@/components/stock-tape";
import { amount } from "@/lib/money";
import { pageAdmin } from "@/lib/viewer";
import { listProducts } from "@/server/products";

export const metadata: Metadata = { title: "Parts" };

export default async function AdminPartsPage() {
  await pageAdmin("/admin/parts");
  const products = await listProducts();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="wide text-3xl">Parts</h1><Link className="btn btn-signal" href="/admin/parts/new">Add a part</Link></div>
      <div className="mt-6 overflow-x-auto">
        <table className="sheet min-w-[46rem]">
          <thead><tr><th className="w-20"><span className="sr-only">Drawing</span></th><th>Name</th><th>Part number</th><th>Section</th><th className="num">Stock</th><th className="num">EGP</th></tr></thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td className="!py-2"><PartDrawing name={product.drawing} className="w-16" /></td>
                <td><Link className="link font-semibold" href={`/admin/parts/${product.id}`}>{product.name}</Link></td>
                <td className="narrow">{product.sku}</td><td>{product.categoryName}</td>
                <td className={`num ${isLow(product) ? "font-bold text-signal" : ""}`}>{product.stockQty}{isLow(product) && <span className="sr-only">, low</span>}</td>
                <td className="num narrow font-semibold">{amount(product.pricePiastres)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
