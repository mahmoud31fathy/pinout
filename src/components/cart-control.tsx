"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { api } from "@/lib/client";

type Props = { productId: string; name: string; stockQty: number; inCart: number; signedIn: boolean; returnTo: string };

/** "Add to cart" that turns into a quantity stepper once the part is in the cart. */
export function CartControl({ productId, name, stockQty, inCart, signedIn, returnTo }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const busy = sending || refreshing;

  async function change(quantity: number) {
    if (!signedIn) return router.push(`/sign-in?next=${encodeURIComponent(returnTo)}`);
    setSending(true);
    setError("");
    const result = await api(`/cart/items/${productId}`, "PUT", { quantity });
    setSending(false);
    if (result.error) setError(result.error.message);
    startRefresh(() => router.refresh());
  }

  return (
    <div>
      {inCart === 0 ? (
        <button className="btn w-full" disabled={busy || stockQty === 0} onClick={() => change(1)} aria-label={stockQty === 0 ? `${name} is out of stock` : `Add ${name} to cart`}>
          {stockQty === 0 ? "Out of stock" : "Add to cart"}
        </button>
      ) : (
        <div className="flex border-2 border-ink" role="group" aria-label={`Quantity of ${name}`}>
          <button className="min-h-10 flex-1 px-3 text-xl font-semibold hover:bg-wash" disabled={busy} onClick={() => change(inCart - 1)} aria-label={inCart === 1 ? "Remove from cart" : "One fewer"}>−</button>
          <output className={`grid min-w-12 place-items-center border-x-2 border-ink font-semibold ${busy ? "text-soft" : ""}`}>{inCart}</output>
          <button className="min-h-10 flex-1 px-3 text-xl font-semibold hover:bg-wash disabled:text-rule" disabled={busy || inCart >= stockQty} onClick={() => change(inCart + 1)} aria-label="One more">+</button>
        </div>
      )}
      {error && <p role="alert" className="error mt-1.5 text-balance">{error}</p>}
    </div>
  );
}
