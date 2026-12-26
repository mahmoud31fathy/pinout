import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { createAuthClient } from "./supabase";
import { sql } from "./db";
import { adminOnly, signInRequired } from "./errors";
import type { Viewer } from "./types";

/** Who is making this request. Cached, so one request asks only once. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const auth = await createAuthClient();
  const { data } = await auth.auth.getUser(); // Checked with Supabase, not just read from the cookie.
  if (!data.user) return null;

  const [profile] = await sql<Pick<Viewer, "fullName" | "role">[]>`
    select full_name as "fullName", role from profiles where id = ${data.user.id}`;
  return profile ? { id: data.user.id, email: data.user.email ?? "", ...profile } : null;
});

// For the API: throw, so the caller gets a 401 or 403.
export async function requireViewer() {
  const viewer = await getViewer();
  if (!viewer) throw signInRequired();
  return viewer;
}

export async function requireAdmin() {
  const viewer = await requireViewer();
  if (viewer.role !== "admin") throw adminOnly();
  return viewer;
}

// For pages: send the person somewhere useful.
export async function pageViewer(returnTo: string) {
  return (await getViewer()) ?? redirect(`/sign-in?next=${encodeURIComponent(returnTo)}`);
}

/** Every admin page calls this itself, because Next.js does not re-run a layout on every navigation. */
export async function pageAdmin(returnTo: string) {
  const viewer = await pageViewer(returnTo);
  if (viewer.role !== "admin") notFound();
  return viewer;
}
