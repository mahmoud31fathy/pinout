import type { Metadata } from "next";
import Link from "next/link";
import { STATUS_LABELS } from "@/lib/constants";
import { formatDay } from "@/lib/dates";
import { egp } from "@/lib/money";
import { pageViewer } from "@/lib/viewer";
import { listOrders } from "@/server/orders";

export const metadata: Metadata = { title: "Your orders" };

export default async function OrdersPage() {
  const viewer = await pageViewer("/orders");
  const orders = await listOrders(viewer, "mine");
  return (
    <div className="page max-w-4xl py-10">
      <h1 className="wide text-4xl">Your orders</h1>
      {orders.length === 0 ? (
        <><p className="mb-6 mt-3 text-lg">You haven’t ordered anything yet.</p><Link href="/" className="btn">Browse the catalog</Link></>
      ) : (
        <ul className="mt-6 border-t-2 border-ink">
          {orders.map((order) => (
            <li key={order.id} className="border-b border-rule">
              <Link href={`/orders/${order.id}`} className="grid grid-cols-[1fr_auto] gap-x-6 py-4 hover:bg-wash sm:grid-cols-[8rem_1fr_7rem_8rem] sm:items-baseline">
                <span className="text-lg font-semibold">Order {order.number}</span>
                <span className="order-last sm:order-none">{STATUS_LABELS[order.status]}</span>
                <span className="order-last text-right text-soft sm:order-none">{formatDay(order.createdAt)}</span>
                <span className="narrow text-right text-lg font-semibold">{egp(order.totalPiastres)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
