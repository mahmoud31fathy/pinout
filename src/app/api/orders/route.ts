import { NextResponse } from "next/server";
import { parseBody, route } from "@/lib/api";
import { checkoutSchema } from "@/lib/schemas";
import { requireViewer } from "@/lib/viewer";
import { listOrders, placeOrder } from "@/server/orders";

export const GET = route(async (request) => {
  const viewer = await requireViewer();
  const scope = new URL(request.url).searchParams.get("scope") === "all" ? "all" : "mine";
  return NextResponse.json({ orders: await listOrders(viewer, scope) });
});

export const POST = route(async (request) => {
  const viewer = await requireViewer();
  const delivery = await parseBody(checkoutSchema, request);
  return NextResponse.json({ order: await placeOrder(viewer.id, delivery) }, { status: 201 });
});
