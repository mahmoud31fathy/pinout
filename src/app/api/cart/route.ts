import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { requireViewer } from "@/lib/viewer";
import { getCart } from "@/server/cart";

export const GET = route(async () => {
  const viewer = await requireViewer();
  return NextResponse.json({ cart: await getCart(viewer.id) });
});
