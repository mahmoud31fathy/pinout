import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderSteps } from "@/components/order-steps";
import { StatusButton } from "@/components/status-button";
import { DELIVERY_NOTE, NEXT_STATUSES } from "@/lib/constants";
import { formatTime } from "@/lib/dates";
import { AppError } from "@/lib/errors";
import { amount, egp } from "@/lib/money";
import { idSchema } from "@/lib/schemas";
import { pageViewer } from "@/lib/viewer";
import { getOrder } from "@/server/orders";

export const metadata: Metadata = { title: "Order" };

const adminLabels = { confirmed: "Confirm order", shipped: "Mark as shipped", delivered: "Mark as delivered", cancelled: "Cancel order", pending: "" };

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const viewer = await pageViewer(`/orders/${id}`);
  if (!idSchema.safeParse(id).success) notFound();
  const order = await getOrder(viewer, id).catch((error) => {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  });
  const placed = (await searchParams).placed === "true";
  const isAdmin = viewer.role === "admin";
  const steps = isAdmin ? NEXT_STATUSES[order.status] : order.status === "pending" ? (["cancelled"] as const) : [];

  return (
    <div className="page max-w-4xl py-10">
      {placed && order.status === "pending" && <p role="status" className="mb-8 bg-bag px-5 py-4 text-lg font-semibold">Order placed. {DELIVERY_NOTE}</p>}
      <Link className="link" href={isAdmin ? "/admin/orders" : "/orders"}>{isAdmin ? "Back to all orders" : "Back to your orders"}</Link>
      <h1 className="wide mt-3 text-4xl">Order {order.number}</h1>
      <p className="mb-8 mt-2 text-lg text-soft">Placed {formatTime(order.createdAt)}</p>
      <OrderSteps status={order.status} />
      <div className="mt-10 grid gap-x-14 gap-y-8 md:grid-cols-[1fr_15rem]">
        <div className="overflow-x-auto">
          <table className="sheet">
            <thead><tr><th>Part</th><th className="num">Pieces</th><th className="num">Each</th><th className="num">EGP</th></tr></thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.productId}>
                  <td><span className="font-medium">{item.name}</span><br /><span className="narrow text-soft">{item.sku}</span></td>
                  <td className="num">{item.quantity}</td><td className="num narrow">{amount(item.unitPricePiastres)}</td>
                  <td className="num narrow font-semibold">{amount(item.unitPricePiastres * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="flex items-baseline justify-between py-4"><span className="text-lg">Total</span><span className="wide text-2xl">{egp(order.totalPiastres)}</span></p>
        </div>
        <div>
          <h2 className="wide text-lg">Deliver to</h2>
          <address className="mt-2 not-italic leading-relaxed">{order.recipient}<br />{order.address}<br />{order.city}<br />{order.phone}</address>
          <div className="mt-6 grid justify-items-start gap-3">
            {steps.map((step) => (
              <StatusButton key={step} orderId={order.id} status={step} label={adminLabels[step]} plain={step === "cancelled"}
                confirm={step === "cancelled" ? "Cancel this order?" : undefined} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
