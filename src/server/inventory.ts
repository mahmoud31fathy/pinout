import "server-only";
import { sql } from "@/lib/db";
import { conflict } from "@/lib/errors";
import type { MovementInput } from "@/lib/schemas";
import type { Movement } from "@/lib/types";
import { getProduct } from "./products";

export async function listMovements(productId?: string) {
  return sql<Movement[]>`
    select m.id::int as id, p.sku, p.name as "productName", m.change, m.reason, o.number::int as "orderNumber", m.note, m.created_at as "createdAt"
    from stock_movements m join products p on p.id = m.product_id left join orders o on o.id = m.order_id
    ${productId ? sql`where m.product_id = ${productId}` : sql``}
    order by m.id desc limit 60`;
}

export async function recordMovement(input: MovementInput, adminId: string) {
  await getProduct(input.productId);
  await sql`
    insert into stock_movements (product_id, change, reason, note, created_by)
    values (${input.productId}, ${input.change}, ${input.reason}, ${input.note || null}, ${adminId})`.catch((error) => {
    if (error.constraint_name === "stock_not_negative") throw conflict("below_zero", "That would take the stock below 0.");
    throw error;
  });
  return getProduct(input.productId);
}
