import type { Metadata } from "next";
import Link from "next/link";
import { CartControl } from "@/components/cart-control";
import { CheckoutForm } from "@/components/checkout-form";
import { PartDrawing } from "@/components/part-drawing";
import { egp } from "@/lib/money";
import { pageViewer } from "@/lib/viewer";
import { getCart } from "@/server/cart";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const viewer = await pageViewer("/cart");
  const cart = await getCart(viewer.id);

  if (!cart.lines.length) {
    return (
      <div className="page py-12">
        <h1 className="wide text-4xl">Your cart is empty</h1>
        <p className="mb-6 mt-3 text-lg">Add a part from the catalog and it will wait for you here, on any device you sign in from.</p>
        <Link href="/" className="btn">Browse the catalog</Link>
      </div>
    );
  }

  return (
    <div className="page py-10">
      <h1 className="wide text-4xl">Cart</h1>
      <div className="mt-6 grid gap-x-14 gap-y-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <ul className="border-t-2 border-ink">
            {cart.lines.map(({ product, quantity, linePiastres, available }) => (
              <li key={product.id} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-x-4 gap-y-3 border-b border-rule py-4 sm:grid-cols-[5.5rem_1fr_9rem_7.5rem]">
                <PartDrawing name={product.drawing} />
                <div className="min-w-0">
                  <Link className="font-semibold hover:underline" href={`/parts/${product.sku}`}>{product.name}</Link>
                  <p className="narrow text-soft">{egp(product.pricePiastres)} each</p>
                  {!available && <p className="error mt-1">{product.stockQty === 0 ? "Sold out. Remove it to continue." : `Only ${product.stockQty} left. Lower the quantity to continue.`}</p>}
                </div>
                <p className="narrow text-right text-lg font-semibold sm:order-last">{egp(linePiastres)}</p>
                <div className="col-start-2 col-end-4 sm:col-auto"><CartControl productId={product.id} name={product.name} stockQty={product.stockQty} inCart={quantity} signedIn returnTo="/cart" /></div>
              </li>
            ))}
          </ul>
          <p className="flex items-baseline justify-between py-5"><span className="text-lg">Total for {cart.itemCount} {cart.itemCount === 1 ? "piece" : "pieces"}</span><span className="wide text-3xl">{egp(cart.totalPiastres)}</span></p>
        </div>
        <aside className="self-start bg-wash p-6"><CheckoutForm name={viewer.fullName} total={egp(cart.totalPiastres)} disabled={!cart.canCheckOut} /></aside>
      </div>
    </div>
  );
}
