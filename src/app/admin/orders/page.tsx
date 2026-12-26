import type { Metadata } from "next";
import Link from "next/link";
import { StatusButton } from "@/components/status-button";
import { NEXT_STATUSES, STATUS_LABELS } from "@/lib/constants";
import { formatTime } from "@/lib/dates";
import { amount } from "@/lib/money";
import { pageAdmin } from "@/lib/viewer";
import { listOrders } from "@/server/orders";

export const metadata: Metadata = { title: "Orders" };
const action = { confirmed: "Confirm", shipped: "Mark as shipped", delivered: "Mark as delivered", pending: "", cancelled: "" };

export default async function AdminOrdersPage() {
  const viewer = await pageAdmin("/admin/orders");
  const orders = await listOrders(viewer, "all");
  return (
    <>
      <h1 className="wide text-3xl">Orders</h1>
      {orders.length === 0 ? <p className="mt-3 text-lg">No orders yet. They appear here as soon as a customer places one.</p> : (
        <div className="mt-6 overflow-x-auto">
          <table className="sheet min-w-[52rem]">
            <thead><tr><th>Order</th><th>Placed</th><th>Customer</th><th className="num">Pieces</th><th className="num">EGP</th><th className="pl-6">Status</th><th className="num">Next step</th></tr></thead>
            <tbody>
              {orders.map((order) => {
                const next = NEXT_STATUSES[order.status][0];
                return (
                  <tr key={order.id}>
                    <td><Link className="link font-semibold" href={`/orders/${order.id}`}>{order.number}</Link></td>
                    <td className="narrow whitespace-nowrap">{formatTime(order.createdAt)}</td>
                    <td>{order.recipient}<span className="text-soft">, {order.city}</span></td>
                    <td className="num">{order.itemCount}</td><td className="num narrow font-semibold">{amount(order.totalPiastres)}</td>
                    <td className={`pl-6 ${order.status === "pending" ? "font-bold" : order.status === "cancelled" ? "text-soft line-through" : ""}`}>{STATUS_LABELS[order.status]}</td>
                    <td><div className="flex justify-end">{next && next !== "cancelled" && <StatusButton orderId={order.id} status={next} label={action[next]} plain={order.status !== "pending"} />}</div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
