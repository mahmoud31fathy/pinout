import type { Metadata } from "next";
import { AdminNav } from "@/components/admin-nav";
import { pageAdmin } from "@/lib/viewer";

export const metadata: Metadata = { title: { default: "Store desk", template: "%s | Pinout store desk" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await pageAdmin("/admin");
  return <><AdminNav /><div className="page py-10">{children}</div></>;
}
