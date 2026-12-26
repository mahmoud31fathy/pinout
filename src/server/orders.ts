import "server-only";
import { sql, type Transaction } from "@/lib/db";
import { adminOnly, conflict, notFound } from "@/lib/errors";
import { NEXT_STATUSES, STATUS_LABELS, type OrderStatus } from "@/lib/constants";
import type { CheckoutInput } from "@/lib/schemas";
import type { Order, OrderItem, OrderSummary, Viewer } from "@/lib/types";

const summaryColumns = sql`
  o.id, o.number::int as number, o.status, o.recipient, o.city, o.total_piastres as "totalPiastres", o.created_at as "createdAt",
  (select coalesce(sum(quantity), 0)::int from order_items where order_id = o.id) as "itemCount"`;

type LockedLine = { productId: string; sku: string; name: string; price: number; stock: number; quantity: number };

/**
 * Turns the cart into an order. Everything happens in one transaction: either the order,
 * its items and the stock changes are all saved, or none of them are.
 */
export async function placeOrder(userId: string, delivery: CheckoutInput): Promise<Order> {
  const id = await sql.begin(async (tx) => {
    // Locking the cart rows stops a double click from ordering twice. Locking the products stops
    // two people buying the last piece. The fixed order avoids two checkouts blocking each other.
    const lines = await tx<LockedLine[]>`
      select p.id as "productId", p.sku, p.name, p.price_piastres as price, p.stock_qty as stock, ci.quantity
      from cart_items ci join products p on p.id = ci.product_id
      where ci.user_id = ${userId} and p.archived_at is null
      order by p.id
      for update of ci, p`;

    if (!lines.length) throw conflict("empty_cart", "Your cart is empty.");
    const short = lines.find((line) => line.stock < line.quantity);
    if (short) {
      throw conflict("not_enough_stock", short.stock === 0 ? `${short.name} just sold out. Remove it to continue.` : `Only ${short.stock} of ${short.name} left. Lower the quantity to continue.`);
    }

    const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const [order] = await tx<{ id: string }[]>`
      insert into orders (user_id, recipient, phone, address, city, total_piastres)
      values (${userId}, ${delivery.recipient}, ${delivery.phone}, ${delivery.address}, ${delivery.city}, ${total})
      returning id`;
    const orderId = order!.id;

    await tx`insert into order_items ${tx(lines.map((line) => ({
      order_id: orderId, product_id: line.productId, sku: line.sku, name: line.name,
      unit_price_piastres: line.price, quantity: line.quantity,
    })))}`;
    await tx`insert into stock_movements ${tx(lines.map((line) => ({
      product_id: line.productId, change: -line.quantity, reason: "sale", order_id: orderId, created_by: userId,
    })))}`;
    await tx`delete from cart_items where user_id = ${userId}`;
    return orderId;
  });
  return loadOrder(id);
}

export async function listOrders(viewer: Viewer, scope: "mine" | "all") {
  if (scope === "all" && viewer.role !== "admin") throw adminOnly();
  return sql<OrderSummary[]>`
    select ${summaryColumns} from orders o
    ${scope === "mine" ? sql`where o.user_id = ${viewer.id}` : sql``}
    order by o.created_at desc limit 200`;
}

/** Someone else's order is reported as missing, so order links reveal nothing. */
export async function getOrder(viewer: Viewer, id: string) {
  const order = await loadOrder(id);
  if (order.userId !== viewer.id && viewer.role !== "admin") throw notFound("This order");
  return order;
}

export async function changeOrderStatus(viewer: Viewer, id: string, next: OrderStatus) {
  await sql.begin(async (tx) => {
    const [order] = await tx<{ status: OrderStatus; userId: string }[]>`
      select status, user_id as "userId" from orders where id = ${id} for update`;
    const isAdmin = viewer.role === "admin";
    if (!order || (order.userId !== viewer.id && !isAdmin)) throw notFound("This order");

    const customerMay = order.status === "pending" && next === "cancelled";
    if (!isAdmin && !customerMay) {
      throw conflict("too_late", "This order can no longer be cancelled here because we have started preparing it.");
    }
    if (!NEXT_STATUSES[order.status].includes(next)) {
      throw conflict("invalid_step", `This order is "${STATUS_LABELS[order.status]}" and can't move to "${STATUS_LABELS[next]}".`);
    }

    await tx`update orders set status = ${next}, updated_at = now() where id = ${id}`;
    if (next === "cancelled") await returnStock(tx, id, viewer.id);
  });
  return loadOrder(id);
}

async function returnStock(tx: Transaction, orderId: string, by: string) {
  await tx`
    insert into stock_movements (product_id, change, reason, order_id, created_by)
    select product_id, quantity, 'order_cancelled', order_id, ${by} from order_items
    where order_id = ${orderId} order by product_id`;
}

async function loadOrder(id: string): Promise<Order> {
  const [order] = await sql<Omit<Order, "items">[]>`
    select ${summaryColumns}, o.user_id as "userId", o.phone, o.address from orders o where o.id = ${id}`;
  if (!order) throw notFound("This order");
  const items = await sql<OrderItem[]>`
    select product_id as "productId", sku, name, unit_price_piastres as "unitPricePiastres", quantity
    from order_items where order_id = ${id} order by sku`;
  return { ...order, items: [...items] };
}
