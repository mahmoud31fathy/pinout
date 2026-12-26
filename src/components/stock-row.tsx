"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { PartDrawing } from "./part-drawing";
import { StockForm } from "./stock-form";
import { StockTape } from "./stock-tape";

export function StockRow({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-b border-rule py-3">
      <div className="grid grid-cols-[4rem_1fr] items-center gap-x-4 gap-y-2 sm:grid-cols-[4rem_1fr_9.5rem_7rem_8.5rem]">
        <PartDrawing name={product.drawing} />
        <p><span className="font-semibold">{product.name}</span><br /><span className="narrow text-soft">{product.sku}</span></p>
        <StockTape product={product} className="col-start-2 sm:col-auto" />
        <p className="narrow col-start-2 text-soft sm:col-auto">Reorder at {product.reorderLevel}</p>
        <button className="btn btn-plain btn-small col-start-2 justify-self-start sm:col-auto sm:justify-self-end" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Change stock"}</button>
      </div>
      {open && <div className="mt-4 max-w-sm bg-wash p-5 sm:ml-20"><StockForm productId={product.id} name={product.name} onDone={() => setOpen(false)} /></div>}
    </li>
  );
}
