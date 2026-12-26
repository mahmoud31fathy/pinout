"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, type ApiError } from "@/lib/client";
import { DELIVERY_NOTE } from "@/lib/constants";
import type { Order } from "@/lib/types";
import { Field } from "./field";

export function CheckoutForm({ name, total, disabled }: { name: string; total: string; disabled: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<ApiError | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError(null);
    const { data, error } = await api<{ order: Order }>("/orders", "POST", Object.fromEntries(new FormData(event.currentTarget)));
    if (error) {
      setError(error);
      setSending(false);
      router.refresh(); // Stock may have changed, so show the current numbers.
      return;
    }
    router.push(`/orders/${data.order.id}?placed=true`);
    router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <h2 className="wide text-xl">Deliver to</h2>
      <Field label="Name" name="recipient" defaultValue={name} autoComplete="name" error={error?.fields?.recipient} />
      <Field label="Mobile number" name="phone" type="tel" autoComplete="tel" placeholder="01012345678" error={error?.fields?.phone} />
      <Field label="Address" name="address" autoComplete="street-address" error={error?.fields?.address} />
      <Field label="City" name="city" autoComplete="address-level2" error={error?.fields?.city} />
      {error && !error.fields && <p role="alert" className="error">{error.message}</p>}
      <button className="btn btn-signal text-lg" disabled={disabled || sending}>{sending ? "Placing order" : `Place order, ${total}`}</button>
      <p className="text-soft">{DELIVERY_NOTE}</p>
    </form>
  );
}
