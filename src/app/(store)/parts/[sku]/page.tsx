import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CartControl } from "@/components/cart-control";
import { PartDrawing } from "@/components/part-drawing";
import { PartGallery } from "@/components/part-gallery";
import { StockTape } from "@/components/stock-tape";
import { egp } from "@/lib/money";
import { photosOf } from "@/lib/photos";
import { getViewer } from "@/lib/viewer";
import { getCart } from "@/server/cart";
import { findProductBySku, listProducts } from "@/server/products";

type Props = PageProps<"/parts/[sku]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await findProductBySku((await params).sku);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function PartPage({ params }: Props) {
  const product = await findProductBySku((await params).sku);
  if (!product) notFound();
  const [viewer, siblings] = await Promise.all([getViewer(), listProducts({ category: product.categorySlug })]);
  const cart = viewer ? await getCart(viewer.id) : null;
  const inCart = cart?.lines.find((line) => line.product.id === product.id)?.quantity ?? 0;
  const others = siblings.filter((p) => p.id !== product.id);

  return (
    <div className="page py-8">
      <Link className="link" href={`/#${product.categorySlug}`}>Back to {product.categoryName.toLowerCase()}</Link>
      <div className="mt-5 grid gap-x-14 gap-y-8 lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[auto_1fr]">
        <div className="lg:row-span-2"><PartGallery drawing={product.drawing} name={product.name} photos={photosOf(product.sku)} /></div>
        <div>
          <h1 className="wide text-3xl sm:text-4xl">{product.name}</h1>
          <p className="narrow mt-2 text-lg text-soft">{product.sku}</p>
          <p className="mt-5 max-w-[52ch] text-lg leading-relaxed">{product.description}</p>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <p className="wide text-3xl">{egp(product.pricePiastres)}</p>
            <StockTape product={product} />
          </div>
          <div className="mt-6 max-w-60">
            <CartControl productId={product.id} name={product.name} stockQty={product.stockQty} inCart={inCart} signedIn={!!viewer} returnTo={`/parts/${product.sku}`} />
          </div>
          {inCart > 0 && <p className="mt-3"><Link className="link" href="/cart">Go to cart</Link></p>}
        </div>
        {product.specs.length > 0 && (
          <table className="sheet self-start">
            <caption className="wide border-b-2 border-ink pb-2 text-left text-xl">Specs</caption>
            <tbody>
              {product.specs.map(([label, value]) => <tr key={label}><th scope="row" className="w-2/5 !border-b !border-rule !py-2.5">{label}</th><td className="font-medium">{value}</td></tr>)}
            </tbody>
          </table>
        )}
      </div>
      {others.length > 0 && (
        <section className="mt-14">
          <h2 className="wide border-b-2 border-ink pb-2 text-xl">Other {product.categoryName.toLowerCase()}</h2>
          <ul className="grid sm:grid-cols-2 sm:gap-x-14">
            {others.map((p) => (
              <li key={p.id} className="border-b border-rule">
                <Link href={`/parts/${p.sku}`} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-3 hover:text-signal">
                  <PartDrawing name={p.drawing} /><span className="font-medium">{p.name}</span><span className="narrow font-semibold">{egp(p.pricePiastres)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
