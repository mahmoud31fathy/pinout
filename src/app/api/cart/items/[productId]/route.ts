import { NextResponse } from "next/server";
import { parse, parseBody, route } from "@/lib/api";
import { cartQuantitySchema, idSchema } from "@/lib/schemas";
import { requireViewer } from "@/lib/viewer";
import { setCartQuantity } from "@/server/cart";

type Params = { productId: string };

export const PUT = route<Params>(async (request, { productId }) => {
  const viewer = await requireViewer();
  const { quantity } = await parseBody(cartQuantitySchema, request);
  return NextResponse.json({ cart: await setCartQuantity(viewer.id, parse(idSchema, productId), quantity) });
});

export const DELETE = route<Params>(async (_request, { productId }) => {
  const viewer = await requireViewer();
  return NextResponse.json({ cart: await setCartQuantity(viewer.id, parse(idSchema, productId), 0) });
});
