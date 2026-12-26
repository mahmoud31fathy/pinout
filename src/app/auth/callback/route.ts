import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/supabase";

/** Where the link in the confirmation email lands. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/";
  const target = /^\/(?![/\\])/.test(next) ? next : "/";
  if (code) {
    const { error } = await (await createAuthClient()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(target, url.origin));
  }
  return NextResponse.redirect(new URL("/sign-in", url.origin));
}
