import "server-only";
import { sql } from "@/lib/db";
import { conflict, notFound } from "@/lib/errors";
import type { Category, Product } from "@/lib/types";
import type { ProductInput, ProductUpdate } from "@/lib/schemas";

export const productColumns = sql`
  p.id, p.sku, p.name, p.description, p.category_id as "categoryId", c.slug as "categorySlug", c.name as "categoryName",
  p.drawing, p.specs, p.price_piastres as "pricePiastres", p.stock_qty as "stockQty", p.reorder_level as "reorderLevel"`;

export async function listCategories() {
  return sql<Category[]>`
    select c.id, c.slug, c.name, count(p.id)::int as "productCount"
    from categories c left join products p on p.category_id = c.id and p.archived_at is null
    group by c.id order by c.position`;
}

export async function listProducts(filter: { search?: string; category?: string; inStock?: boolean } = {}) {
  // Every word has to appear somewhere, so "oled 0.96" finds "OLED display, 0.96 inch".
  // Parts with the word in their name come before parts that only mention it in a spec.
  const words = (filter.search ?? "").split(/\s+/).filter(Boolean).slice(0, 6);
  return sql<Product[]>`
    select ${productColumns}
    from products p join categories c on c.id = p.category_id
    where p.archived_at is null
      ${filter.category ? sql`and c.slug = ${filter.category}` : sql``}
      ${filter.inStock ? sql`and p.stock_qty > 0` : sql``}
      ${words.length
        ? words.map((word) => sql`and position(lower(${word}) in lower(p.sku || ' ' || p.name || ' ' || c.name || ' ' || p.specs::text)) > 0`)
        : sql``}
    ${words.length ? sql`order by position(lower(${words[0]!}) in lower(p.name)) = 0, c.position, p.name` : sql`order by c.position, p.name`}`;
}

export async function getProduct(id: string) {
  const [product] = await sql<Product[]>`
    select ${productColumns} from products p join categories c on c.id = p.category_id
    where p.id = ${id} and p.archived_at is null`;
  if (!product) throw notFound("This part");
  return product;
}

export async function findProductBySku(sku: string) {
  const [product] = await sql<Product[]>`
    select ${productColumns} from products p join categories c on c.id = p.category_id
    where p.sku = ${sku.toUpperCase()} and p.archived_at is null`;
  return product ?? null;
}

export async function createProduct(input: ProductInput, adminId: string) {
  const id = await sql.begin(async (tx) => {
    const [row] = await tx<{ id: string }[]>`
      insert into products (sku, name, description, category_id, drawing, specs, price_piastres, reorder_level)
      values (${input.sku}, ${input.name}, ${input.description}, ${input.categoryId}, ${input.drawing},
              ${tx.json(input.specs)}, ${input.pricePiastres}, ${input.reorderLevel})
      returning id`;
    if (input.openingStock > 0) {
      await tx`insert into stock_movements (product_id, change, reason, note, created_by)
               values (${row!.id}, ${input.openingStock}, 'received', 'Opening stock', ${adminId})`;
    }
    return row!.id;
  }).catch(explainProductError);
  return getProduct(id);
}

export async function updateProduct(id: string, input: ProductUpdate) {
  const changes: Record<string, unknown> = {};
  if (input.sku !== undefined) changes.sku = input.sku;
  if (input.name !== undefined) changes.name = input.name;
  if (input.description !== undefined) changes.description = input.description;
  if (input.categoryId !== undefined) changes.category_id = input.categoryId;
  if (input.drawing !== undefined) changes.drawing = input.drawing;
  if (input.specs !== undefined) changes.specs = sql.json(input.specs);
  if (input.pricePiastres !== undefined) changes.price_piastres = input.pricePiastres;
  if (input.reorderLevel !== undefined) changes.reorder_level = input.reorderLevel;

  const rows = await sql<{ id: string }[]>`
    update products set ${sql(changes as Record<string, string>)}, updated_at = now()
    where id = ${id} and archived_at is null returning id`.catch(explainProductError);
  if (!rows.length) throw notFound("This part");
  return getProduct(id);
}

/** Deleting hides a part. Its row stays, because old orders and stock movements point to it. */
export async function deleteProduct(id: string) {
  await sql.begin(async (tx) => {
    const rows = await tx`update products set archived_at = now() where id = ${id} and archived_at is null returning id`;
    if (!rows.length) throw notFound("This part");
    await tx`delete from cart_items where product_id = ${id}`;
  });
}

function explainProductError(error: unknown): never {
  const code = (error as { code?: string }).code;
  if (code === "23505") throw conflict("sku_taken", "Another part already uses this part number, or used it before it was deleted.");
  if (code === "23503") throw conflict("unknown_category", "Choose a section from the list.");
  throw error;
}
