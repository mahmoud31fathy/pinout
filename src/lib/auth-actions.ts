"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAuthClient } from "./supabase";
import { parse } from "./api";
import { AppError } from "./errors";
import { signInSchema, signUpSchema } from "./schemas";

export type AuthState = { message?: string; fields?: Record<string, string>; values?: { email?: string; fullName?: string }; sentTo?: string };

/** Only allow paths on this site, so a crafted link cannot send someone elsewhere after signing in. */
const safePath = (value: FormDataEntryValue | null) => (typeof value === "string" && /^\/(?![/\\])/.test(value) ? value : "/");

export async function signIn(_state: AuthState, form: FormData): Promise<AuthState> {
  const values = { email: String(form.get("email") ?? "") };
  try {
    const input = parse(signInSchema, Object.fromEntries(form));
    const { error } = await (await createAuthClient()).auth.signInWithPassword(input);
    if (error?.code === "email_not_confirmed") return { values, message: "Open the link we emailed you to confirm your address, then sign in." };
    if (error) return { values, message: error.code === "invalid_credentials" ? "The email or password is wrong." : "Sign-in failed. Try again in a moment." };
  } catch (error) {
    if (error instanceof AppError) return { values, fields: error.fields };
    throw error;
  }
  revalidatePath("/", "layout");
  redirect(safePath(form.get("next")));
}

export async function signUp(_state: AuthState, form: FormData): Promise<AuthState> {
  const values = { email: String(form.get("email") ?? ""), fullName: String(form.get("fullName") ?? "") };
  const next = safePath(form.get("next"));
  try {
    const { fullName, email, password } = parse(signUpSchema, Object.fromEntries(form));
    const { data, error } = await (await createAuthClient()).auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName }, emailRedirectTo: `${(await headers()).get("origin")}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error?.code === "user_already_exists") return { values, message: "This email already has an account. Sign in instead." };
    if (error?.code === "weak_password") return { values, fields: { password: "Choose a stronger password." } };
    if (error) return { values, message: "The account could not be created. Try again in a moment." };
    if (!data.session) return { values, sentTo: email };
  } catch (error) {
    if (error instanceof AppError) return { values, fields: error.fields };
    throw error;
  }
  revalidatePath("/", "layout");
  redirect(next);
}

export async function signOut() {
  await (await createAuthClient()).auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
