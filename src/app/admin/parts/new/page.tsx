import type { Metadata } from "next";
import { PartForm } from "@/components/part-form";
import { pageAdmin } from "@/lib/viewer";
import { listCategories } from "@/server/products";

export const metadata: Metadata = { title: "Add a part" };

export default async function NewPartPage() {
  await pageAdmin("/admin/parts/new");
  return <><h1 className="wide mb-8 text-3xl">Add a part</h1><PartForm categories={await listCategories()} /></>;
}
