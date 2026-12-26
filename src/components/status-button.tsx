"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import type { OrderStatus } from "@/lib/constants";

type Props = { orderId: string; status: OrderStatus; label: string; confirm?: string; plain?: boolean };

/** Moves an order to its next step. With `confirm`, it asks once before acting. */
export function StatusButton({ orderId, status, label, confirm, plain }: Props) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    setSending(true);
    const result = await api(`/orders/${orderId}`, "PATCH", { status });
    setSending(false);
    setAsking(false);
    setError(result.error?.message ?? "");
    router.refresh();
  }

  if (asking) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{confirm}</span>
        <button className="btn btn-signal btn-small" disabled={sending} onClick={send}>{label}</button>
        <button className="btn btn-plain btn-small" onClick={() => setAsking(false)}>Keep it</button>
      </div>
    );
  }
  return (
    <div>
      <button className={`btn btn-small ${plain ? "btn-plain" : ""}`} disabled={sending} onClick={() => (confirm ? setAsking(true) : send())}>{label}</button>
      {error && <p role="alert" className="error mt-1.5">{error}</p>}
    </div>
  );
}
