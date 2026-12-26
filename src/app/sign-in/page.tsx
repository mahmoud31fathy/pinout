import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: PageProps<"/sign-in">) {
  if (await getViewer()) redirect("/");
  const { next } = await searchParams;
  return <AuthForm mode="sign-in" next={typeof next === "string" ? next : "/"} />;
}
