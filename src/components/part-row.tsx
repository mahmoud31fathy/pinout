import Link from "next/link";
import { egp } from "@/lib/money";
import type { Product } from "@/lib/types";
import { CartControl } from "./cart-control";
import { PartDrawing } from "./part-drawing";
import { StockTape } from "./stock-tape";

export function PartRow({ product, inCart, signedIn, returnTo }: { product: Product; inCart: number; signedIn: boolean; returnTo: string }) {
  return (
    <li className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-x-4 gap-y-3 border-b border-rule py-4 sm:grid-cols-[7rem_1fr_9.5rem] xl:grid-cols-[7.5rem_1fr_9.5rem_7rem_9rem] xl:gap-x-6">
      <PartDrawing name={product.drawing} className="w-full self-start sm:self-center" />
      <div className="col-span-2 min-w-0 sm:col-span-1">
        <h3 className="text-lg font-semibold leading-snug"><Link className="hover:underline" href={`/parts/${product.sku}`}>{product.name}</Link></h3>
        <p className="narrow text-soft">{product.sku}</p>
        <dl className="narrow mt-1 flex flex-wrap gap-x-4">
          {product.specs.slice(0, 3).map(([label, value]) => (
            <div key={label} className="flex gap-1.5"><dt className="text-soft">{label}</dt><dd className="font-medium">{value}</dd></div>
          ))}
        </dl>
      </div>
      <StockTape product={product} className="col-start-2 sm:col-start-auto" />
      <p className="narrow text-right text-lg font-semibold sm:col-start-2 sm:text-left xl:col-start-auto xl:text-right">{egp(product.pricePiastres)}</p>
      <div className="col-span-2 col-start-2 sm:col-span-1 sm:col-start-3 xl:col-start-auto">
        <CartControl productId={product.id} name={product.name} stockQty={product.stockQty} inCart={inCart} signedIn={signedIn} returnTo={returnTo} />
      </div>
    </li>
  );
}
