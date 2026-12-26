import "server-only";
import { sql } from "@/lib/db";
import { conflict } from "@/lib/errors";
import type { Cart, Product } from "@/lib/types";
import { getProduct, productColumns } from "./products";

export async function getCart(userId: string): Promise<Cart> {
  const rows = await sql<(Product & { quantity: number })[]>`
    select ${productColumns}, ci.quantity
    from cart_items ci join products p on p.id = ci.product_id join categories c on c.id = p.category_id
    where ci.user_id = ${userId} and p.archived_at is null
    order by ci.added_at, p.sku`;

  const lines = rows.map(({ quantity, ...product }) => ({
    product,
    quantity,
    linePiastres: product.pricePiastres * quantity,
    available: product.stockQty >= quantity,
  }));
  return {
    lines,
    totalPiastres: lines.reduce((sum, line) => sum + line.linePiastres, 0),
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    canCheckOut: lines.length > 0 && lines.every((line) => line.available),
  };
}

/** Sets the quantity rather than adding to it, so a repeated request changes nothing. */
export async function setCartQuantity(userId: string, productId: string, quantity: number) {
  if (quantity === 0) {
    await sql`delete from cart_items where user_id = ${userId} and product_id = ${productId}`;
    return getCart(userId);
  }
  const product = await getProduct(productId);
  if (product.stockQty < quantity) {
    throw conflict("not_enough_stock", product.stockQty === 0 ? `${product.name} is out of stock.` : `Only ${product.stockQty} of ${product.name} left.`);
  }
  await sql`
    insert into cart_items (user_id, product_id, quantity) values (${userId}, ${productId}, ${quantity})
    on conflict (user_id, product_id) do update set quantity = excluded.quantity`;
  return getCart(userId);
}
