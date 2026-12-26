import { execFileSync } from "node:child_process";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Viewer } from "@/lib/types";

const server = process.env.LOCAL_PG ?? "postgres://postgres@localhost:54322";
process.env.DATABASE_URL = `${server}/pinout_test`;

const { sql } = await import("@/lib/db");
const cart = await import("@/server/cart");
const orders = await import("@/server/orders");
const products = await import("@/server/products");
const inventory = await import("@/server/inventory");
const dashboard = await import("@/server/dashboard");
const { newProductSchema, checkoutSchema, movementSchema } = await import("@/lib/schemas");

const delivery = { recipient: "Test Person", phone: "01012345678", address: "12 Example Street", city: "Cairo" };
let customer: Viewer, other: Viewer, admin: Viewer;

async function person(name: string, role: Viewer["role"] = "customer"): Promise<Viewer> {
  const email = `${name}-${Math.random()}@example.com`;
  const [user] = await sql<{ id: string }[]>`
    insert into auth.users (email, raw_user_meta_data) values (${email}, ${sql.json({ full_name: name, role: "admin" })}) returning id`;
  if (role === "admin") await sql`update profiles set role = 'admin' where id = ${user!.id}`;
  return { id: user!.id, email, fullName: name, role };
}

let count = 0;
const part = (openingStock: number, pricePiastres = 1000) =>
  products.createProduct({ sku: `TEST-${++count}`, name: `Test part ${count}`, description: "", categoryId: 1, drawing: "generic", specs: [], pricePiastres, reorderLevel: 2, openingStock }, admin.id);
const stock = async (id: string) => (await products.getProduct(id)).stockQty;

beforeAll(() => { execFileSync("dev/reset-db.sh", ["pinout_test"]); }, 30_000);
beforeEach(async () => {
  [customer, other, admin] = await Promise.all([person("customer"), person("other"), person("admin", "admin")]);
});
afterAll(() => sql.end());

describe("placing an order", () => {
  it("saves prices, lowers stock, writes the ledger and empties the cart", async () => {
    const item = await part(10, 2550);
    await cart.setCartQuantity(customer.id, item.id, 3);
    const order = await orders.placeOrder(customer.id, delivery);

    expect(order.totalPiastres).toBe(7650);
    expect(await stock(item.id)).toBe(7);
    expect((await cart.getCart(customer.id)).lines).toHaveLength(0);
    expect((await inventory.listMovements(item.id))[0]).toMatchObject({ change: -3, reason: "sale", orderNumber: order.number });
  });

  it("keeps the old price on an order after the product changes", async () => {
    const item = await part(5, 1000);
    await cart.setCartQuantity(customer.id, item.id, 1);
    const order = await orders.placeOrder(customer.id, delivery);
    await products.updateProduct(item.id, { pricePiastres: 9900 });
    expect((await orders.getOrder(customer, order.id)).items[0]!.unitPricePiastres).toBe(1000);
  });

  it("sells the last piece once when two people check out together", async () => {
    const item = await part(1);
    await cart.setCartQuantity(customer.id, item.id, 1);
    await cart.setCartQuantity(other.id, item.id, 1);
    const results = await Promise.allSettled([orders.placeOrder(customer.id, delivery), orders.placeOrder(other.id, delivery)]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await stock(item.id)).toBe(0);
  });

  it("places one order when the button is pressed twice", async () => {
    const item = await part(10);
    await cart.setCartQuantity(customer.id, item.id, 2);
    const results = await Promise.allSettled([orders.placeOrder(customer.id, delivery), orders.placeOrder(customer.id, delivery)]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await stock(item.id)).toBe(8);
  });

  it("changes nothing when one line is short", async () => {
    const [plenty, scarce] = [await part(10), await part(2)];
    await cart.setCartQuantity(customer.id, plenty.id, 1);
    await cart.setCartQuantity(customer.id, scarce.id, 2);
    await inventory.recordMovement({ productId: scarce.id, change: -1, reason: "correction" }, admin.id);
    await expect(orders.placeOrder(customer.id, delivery)).rejects.toMatchObject({ code: "not_enough_stock" });
    expect(await stock(plenty.id)).toBe(10);
    expect((await cart.getCart(customer.id)).lines).toHaveLength(2);
  });
});

describe("order status", () => {
  const place = async (quantity = 2) => {
    const item = await part(5);
    await cart.setCartQuantity(customer.id, item.id, quantity);
    return { item, order: await orders.placeOrder(customer.id, delivery) };
  };

  it("returns stock once when an order is cancelled", async () => {
    const { item, order } = await place();
    await orders.changeOrderStatus(customer, order.id, "cancelled");
    expect(await stock(item.id)).toBe(5);
    await expect(orders.changeOrderStatus(admin, order.id, "cancelled")).rejects.toMatchObject({ code: "invalid_step" });
    expect(await stock(item.id)).toBe(5);
  });

  it("does not let customers confirm orders or cancel after confirmation", async () => {
    const { order } = await place();
    await expect(orders.changeOrderStatus(customer, order.id, "confirmed")).rejects.toMatchObject({ status: 409 });
    await orders.changeOrderStatus(admin, order.id, "confirmed");
    await expect(orders.changeOrderStatus(customer, order.id, "cancelled")).rejects.toMatchObject({ code: "too_late" });
  });

  it("does not let staff skip steps", async () => {
    const { order } = await place();
    await expect(orders.changeOrderStatus(admin, order.id, "delivered")).rejects.toMatchObject({ code: "invalid_step" });
  });

  it("hides one customer's order from another", async () => {
    const { order } = await place();
    await expect(orders.getOrder(other, order.id)).rejects.toMatchObject({ status: 404 });
    await expect(orders.changeOrderStatus(other, order.id, "cancelled")).rejects.toMatchObject({ status: 404 });
    await expect(orders.listOrders(customer, "all")).rejects.toMatchObject({ status: 403 });
  });

  it("leaves cancelled orders out of revenue", async () => {
    const before = (await dashboard.getDashboard()).totals;
    const { order } = await place();
    const during = await dashboard.getDashboard();
    expect(during.totals.revenuePiastres - before.revenuePiastres).toBe(order.totalPiastres);
    expect(during.daily).toHaveLength(14);
    expect(during.daily.at(-1)!.orders).toBeGreaterThan(0);
    await orders.changeOrderStatus(admin, order.id, "cancelled");
    expect((await dashboard.getDashboard()).totals.revenuePiastres).toBe(before.revenuePiastres);
  });
});

describe("catalog and stock", () => {
  it("finds parts by any word, and treats symbols as plain text", async () => {
    expect((await products.listProducts({ search: "oled 0.96" })).map((p) => p.sku)).toEqual(["DSP-OLED-096"]);
    expect(await products.listProducts({ search: "%" })).toSatisfy((list: { specs: unknown }[]) => list.every((p) => JSON.stringify(p.specs).includes("%")));
    expect(await products.listProducts({ search: "'; drop table products; --" })).toHaveLength(0);
    expect((await products.listProducts({ category: "sensors", inStock: true })).every((p) => p.categorySlug === "sensors" && p.stockQty > 0)).toBe(true);
  });

  it("puts parts named like the search before parts that only mention it", async () => {
    const found = await products.listProducts({ search: "relay" });
    const named = found.map((p) => /relay/i.test(p.name));
    expect(named).toContain(true);
    expect(named.lastIndexOf(true)).toBeLessThan(named.includes(false) ? named.indexOf(false) : named.length);
  });

  it("hides a deleted part but keeps it on old orders", async () => {
    const item = await part(3);
    await cart.setCartQuantity(customer.id, item.id, 1);
    const order = await orders.placeOrder(customer.id, delivery);
    await products.deleteProduct(item.id);
    await expect(products.getProduct(item.id)).rejects.toMatchObject({ status: 404 });
    expect((await orders.getOrder(customer, order.id)).items).toHaveLength(1);
  });

  it("refuses a used part number and stock below zero", async () => {
    const item = await part(3);
    await expect(products.updateProduct(item.id, { sku: "SEN-DHT22" })).rejects.toMatchObject({ code: "sku_taken" });
    await expect(inventory.recordMovement({ productId: item.id, change: -4, reason: "correction" }, admin.id)).rejects.toMatchObject({ code: "below_zero" });
  });

  it("keeps every stock figure equal to its ledger", async () => {
    const wrong = await sql`
      select p.sku from products p left join stock_movements m on m.product_id = p.id
      group by p.id having p.stock_qty <> coalesce(sum(m.change), 0)`;
    expect(wrong).toHaveLength(0);
  });
});

describe("access", () => {
  it("ignores a role sent during sign-up", async () => {
    const [profile] = await sql`select role from profiles where id = ${customer.id}`;
    expect(profile!.role).toBe("customer");
  });

  it.each(["profiles", "products", "orders", "order_items", "cart_items", "stock_movements", "categories"])(
    "blocks the public Supabase key from %s", async (table) => {
      for (const role of ["anon", "authenticated"]) {
        await expect(sql.begin(async (tx) => { await tx.unsafe(`set local role ${role}`); return tx.unsafe(`select * from public.${table}`); })).rejects.toThrow(/permission denied/);
      }
    });
});

describe("validation", () => {
  it("rejects bad input with a message for each field", () => {
    const product = newProductSchema.safeParse({ sku: "a b", name: "", categoryId: 1, drawing: "logo", pricePiastres: -5, reorderLevel: 1 });
    expect(product.error!.issues.map((i) => i.path[0]).sort()).toEqual(["drawing", "name", "pricePiastres", "sku"]);
    expect(checkoutSchema.safeParse({ ...delivery, phone: "12345" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...delivery, phone: "+201012345678" }).success).toBe(true);
    expect(movementSchema.safeParse({ productId: crypto.randomUUID(), change: -2, reason: "received" }).success).toBe(false);
  });
});
