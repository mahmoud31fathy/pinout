import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { requireAdmin } from "@/lib/viewer";
import { getDashboard } from "@/server/dashboard";

export const GET = route(async () => {
  await requireAdmin();
  return NextResponse.json(await getDashboard());
});
