import { NextResponse } from "next/server";
import { parse, parseBody, route } from "@/lib/api";
import { newProductSchema, productQuerySchema } from "@/lib/schemas";
import { requireAdmin } from "@/lib/viewer";
import { createProduct, listProducts } from "@/server/products";

export const GET = route(async (request) => {
  const query = Object.fromEntries(new URL(request.url).searchParams);
  return NextResponse.json({ products: await listProducts(parse(productQuerySchema, query)) });
});

export const POST = route(async (request) => {
  const admin = await requireAdmin();
  const input = await parseBody(newProductSchema, request);
  return NextResponse.json({ product: await createProduct(input, admin.id) }, { status: 201 });
});
