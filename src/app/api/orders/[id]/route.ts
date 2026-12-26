import { NextResponse } from "next/server";
import { parse, parseBody, route } from "@/lib/api";
import { idSchema, orderStatusSchema } from "@/lib/schemas";
import { requireViewer } from "@/lib/viewer";
import { changeOrderStatus, getOrder } from "@/server/orders";

type Params = { id: string };

export const GET = route<Params>(async (_request, { id }) => {
  const viewer = await requireViewer();
  return NextResponse.json({ order: await getOrder(viewer, parse(idSchema, id)) });
});

export const PATCH = route<Params>(async (request, { id }) => {
  const viewer = await requireViewer();
  const { status } = await parseBody(orderStatusSchema, request);
  return NextResponse.json({ order: await changeOrderStatus(viewer, parse(idSchema, id), status) });
});
