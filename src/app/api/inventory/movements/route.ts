import { NextResponse } from "next/server";
import { parse, parseBody, route } from "@/lib/api";
import { idSchema, movementSchema } from "@/lib/schemas";
import { requireAdmin } from "@/lib/viewer";
import { listMovements, recordMovement } from "@/server/inventory";

export const GET = route(async (request) => {
  await requireAdmin();
  const productId = new URL(request.url).searchParams.get("productId");
  return NextResponse.json({ movements: await listMovements(productId ? parse(idSchema, productId) : undefined) });
});

export const POST = route(async (request) => {
  const admin = await requireAdmin();
  const input = await parseBody(movementSchema, request);
  return NextResponse.json({ product: await recordMovement(input, admin.id) }, { status: 201 });
});
