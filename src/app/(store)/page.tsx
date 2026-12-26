import Link from "next/link";
import { Circuit } from "@/components/circuit";
import { PartRow } from "@/components/part-row";
import { productQuerySchema } from "@/lib/schemas";
import { getViewer } from "@/lib/viewer";
import { getCart } from "@/server/cart";
import { listCategories, listProducts } from "@/server/products";

export default async function CatalogPage({ searchParams }: PageProps<"/">) {
  const parsed = productQuerySchema.safeParse(await searchParams);
  const query = parsed.success ? parsed.data : { inStock: false };
  const [viewer, categories, products] = await Promise.all([getViewer(), listCategories(), listProducts(query)]);
  const cart = viewer ? await getCart(viewer.id) : null;
  const inCart = new Map(cart?.lines.map((line) => [line.product.id, line.quantity]));

  const sections = categories.map((category) => ({ ...category, items: products.filter((p) => p.categoryId === category.id) })).filter((s) => s.items.length);
  const search = query.search;
  const params = new URLSearchParams({ ...(search && { search }), ...(query.inStock && { inStock: "true" }) }).toString();
  const returnTo = params ? `/?${params}` : "/";
  const toggle = new URLSearchParams({ ...(search && { search }), ...(!query.inStock && { inStock: "true" }) }).toString();

  return (
    <>
      {!search && (
        <div className="bg-bag">
          <div className="page py-8 lg:py-10">
            <h1 className="wide max-w-[17ch] text-[2rem] sm:text-5xl">Every part between the sensor and the switch</h1>
            <p className="mb-7 mt-3 max-w-[46ch] text-lg">Boards, sensors, radios and relays, sold by the piece. Pick a part of the circuit to see what fits there.</p>
            <Circuit categories={categories} />
          </div>
        </div>
      )}

      <div className="page mt-10 gap-12 lg:grid lg:grid-cols-[11rem_1fr]">
        <aside className="hidden lg:block">
          <nav aria-label="Jump to a section" className="sticky top-6">
            <ul>
              {sections.map((section) => (
                <li key={section.id}><a href={`#${section.slug}`} className="flex justify-between border-b border-rule py-2 font-medium hover:text-signal">{section.name}<span className="text-soft">{section.items.length}</span></a></li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            {search
              ? <h1 className="wide text-3xl">{products.length === 0 ? "No parts" : products.length === 1 ? "1 part" : `${products.length} parts`} for “{search}”</h1>
              : <p className="text-lg">{products.length} parts{query.inStock && " in stock"}</p>}
            <p className="flex gap-5">
              {search && <Link className="link" href="/">Clear search</Link>}
              <Link className="link" href={toggle ? `/?${toggle}` : "/"} scroll={false}>{query.inStock ? "Show sold-out parts too" : "Show only parts in stock"}</Link>
            </p>
          </div>

          {products.length === 0 && (
            <p className="mt-6 max-w-[52ch] text-lg">Try fewer words, a part number like SEN-DHT22, or a spec like I2C or 3.3 V.</p>
          )}

          {sections.map((section) => (
            <section key={section.id} id={section.slug} aria-labelledby={`${section.slug}-title`} className="mt-10 scroll-mt-6">
              <h2 id={`${section.slug}-title`} className="wide border-b-2 border-ink pb-2 text-2xl">{section.name}</h2>
              <ul>
                {section.items.map((product) => (
                  <PartRow key={product.id} product={product} inCart={inCart.get(product.id) ?? 0} signedIn={!!viewer} returnTo={returnTo} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
