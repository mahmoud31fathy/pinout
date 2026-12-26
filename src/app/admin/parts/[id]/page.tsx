import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MovementTable } from "@/components/movement-table";
import { PartForm } from "@/components/part-form";
import { StockForm } from "@/components/stock-form";
import { StockTape } from "@/components/stock-tape";
import { AppError } from "@/lib/errors";
import { idSchema } from "@/lib/schemas";
import { pageAdmin } from "@/lib/viewer";
import { listMovements } from "@/server/inventory";
import { getProduct, listCategories } from "@/server/products";

export const metadata: Metadata = { title: "Edit part" };

export default async function EditPartPage({ params }: PageProps<"/admin/parts/[id]">) {
  const { id } = await params;
  await pageAdmin(`/admin/parts/${id}`);
  if (!idSchema.safeParse(id).success) notFound();
  const product = await getProduct(id).catch((error) => {
    if (error instanceof AppError) notFound();
    throw error;
  });
  const [categories, movements] = await Promise.all([listCategories(), listMovements(id)]);
  return (
    <>
      <Link className="link" href="/admin/parts">Back to parts</Link>
      <h1 className="wide mb-8 mt-3 text-3xl">{product.name}</h1>
      <PartForm product={product} categories={categories} />
      <section className="mt-14 grid gap-x-14 gap-y-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0"><h2 className="wide mb-3 text-xl">Stock history</h2><MovementTable movements={movements} /></div>
        <div className="self-start bg-wash p-6"><StockTape product={product} className="mb-5" /><StockForm productId={product.id} name={product.name} /></div>
      </section>
    </>
  );
}
