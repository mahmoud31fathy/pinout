"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, type ApiError } from "@/lib/client";
import { Field } from "./field";

/** Records a delivery or a correction. Stock is never typed over directly. */
export function StockForm({ productId, name, onDone }: { productId: string; name: string; onDone?: () => void }) {
  const router = useRouter();
  const [reason, setReason] = useState<"received" | "correction">("received");
  const [error, setError] = useState<ApiError | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    setSending(true);
    const change = form.get("change");
    const result = await api("/inventory/movements", "POST", { productId, reason, change: change === "" ? undefined : Number(change), note: form.get("note") });
    setSending(false);
    setError(result.error);
    if (result.error) return;
    element.reset();
    router.refresh();
    onDone?.();
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4" aria-label={`Change stock of ${name}`}>
      <fieldset className="grid gap-2">
        <legend className="mb-2 font-semibold">What happened?</legend>
        <label className="flex gap-2.5"><input type="radio" name="reason" className="accent-ink" checked={reason === "received"} onChange={() => setReason("received")} />Stock arrived</label>
        <label className="flex gap-2.5"><input type="radio" name="reason" className="accent-ink" checked={reason === "correction"} onChange={() => setReason("correction")} />The count was wrong</label>
      </fieldset>
      <Field label={reason === "received" ? "Pieces received" : "Difference"} name="change" type="number" step="1" hint={reason === "correction" ? "Use a minus sign to remove pieces, like -3" : undefined} error={error?.fields?.change} />
      <Field label="Note (optional)" name="note" error={error?.fields?.note} />
      {error && !error.fields && <p role="alert" className="error">{error.message}</p>}
      <button className="btn" disabled={sending}>{reason === "received" ? "Add to stock" : "Correct stock"}</button>
    </form>
  );
}
