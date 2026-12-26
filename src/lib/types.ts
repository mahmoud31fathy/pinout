import type { Drawing, OrderStatus } from "./constants";

export type Category = { id: number; slug: string; name: string; productCount: number };

export type Product = {
  id: string;
  sku: string;
  name: string;
  description: string;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
  drawing: Drawing;
  specs: [string, string][];
  pricePiastres: number;
  stockQty: number;
  reorderLevel: number;
};

export type CartLine = { product: Product; quantity: number; linePiastres: number; available: boolean };
export type Cart = { lines: CartLine[]; totalPiastres: number; itemCount: number; canCheckOut: boolean };

export type OrderItem = { productId: string; sku: string; name: string; unitPricePiastres: number; quantity: number };
export type OrderSummary = {
  id: string; number: number; status: OrderStatus; recipient: string; city: string;
  totalPiastres: number; itemCount: number; createdAt: string;
};
export type Order = OrderSummary & { userId: string; phone: string; address: string; items: OrderItem[] };

export type Movement = {
  id: number; sku: string; productName: string; change: number; reason: "received" | "sale" | "order_cancelled" | "correction";
  orderNumber: number | null; note: string | null; createdAt: string;
};

export type Dashboard = {
  totals: { orders: number; openOrders: number; products: number; revenuePiastres: number };
  daily: { day: string; orders: number; revenuePiastres: number }[];
  topProducts: { sku: string; name: string; sold: number }[];
};

export type Viewer = { id: string; email: string; fullName: string; role: "customer" | "admin" };
