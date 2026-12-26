import { NextResponse } from "next/server";
import { parse, parseBody, route } from "@/lib/api";
import { idSchema, productUpdateSchema } from "@/lib/schemas";
import { requireAdmin } from "@/lib/viewer";
import { deleteProduct, getProduct, updateProduct } from "@/server/products";

type Params = { id: string };

export const GET = route<Params>(async (_request, { id }) =>
  NextResponse.json({ product: await getProduct(parse(idSchema, id)) }));

export const PATCH = route<Params>(async (request, { id }) => {
  await requireAdmin();
  const input = await parseBody(productUpdateSchema, request);
  return NextResponse.json({ product: await updateProduct(parse(idSchema, id), input) });
});

export const DELETE = route<Params>(async (_request, { id }) => {
  await requireAdmin();
  await deleteProduct(parse(idSchema, id));
  return new Response(null, { status: 204 });
});
