"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, type ApiError } from "@/lib/client";
import { DRAWINGS, type Drawing } from "@/lib/constants";
import type { Category, Product } from "@/lib/types";
import { Field, SelectField, TextArea } from "./field";
import { PartDrawing } from "./part-drawing";

const drawingNames: Record<Drawing, string> = {
  generic: "Chip", devboard: "Large board", miniboard: "Small board", grille: "Sensor with grille", probe: "Cable probe", fork: "Soil fork", gas: "Gas sensor",
  ultrasonic: "Ultrasonic sensor", radio: "Radio module", antenna: "Radio with antenna", oled: "OLED display", lcd: "LCD display", relay: "Relay", relay4: "Four relays",
  buzzer: "Buzzer", servo: "Servo", buck: "Voltage converter", adapter: "Power supply", resistor: "Resistor", capacitor: "Capacitor", wire: "Wires", breadboard: "Breadboard",
};

/** Specs are typed one per line as "Supply: 5 V". */
const specsToText = (specs: Product["specs"]) => specs.map(([label, value]) => `${label}: ${value}`).join("\n");
function textToSpecs(text: string) {
  return text.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
    const split = line.indexOf(":");
    return split === -1 ? [line, ""] : [line.slice(0, split).trim(), line.slice(split + 1).trim()];
  });
}
const toNumber = (value: FormDataEntryValue | null) => (value === null || value === "" ? undefined : Number(value));

export function PartForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const router = useRouter();
  const [drawing, setDrawing] = useState<Drawing>(product?.drawing ?? "generic");
  const [error, setError] = useState<ApiError | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "saved" | "asking">("idle");
  const fields = error?.fields ?? {};
  const specsError = Object.entries(fields).some(([key]) => key.startsWith("specs")) ? "Write each spec on its own line, like Supply: 5 V." : undefined;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const price = toNumber(form.get("price"));
    const body = {
      sku: form.get("sku"), name: form.get("name"), description: form.get("description"), categoryId: toNumber(form.get("categoryId")), drawing,
      specs: textToSpecs(String(form.get("specs"))), reorderLevel: toNumber(form.get("reorderLevel")),
      pricePiastres: price === undefined ? undefined : Math.round(price * 100),
      ...(!product && { openingStock: toNumber(form.get("openingStock")) }),
    };
    setState("sending");
    const result = await api<{ product: Product }>(product ? `/products/${product.id}` : "/products", product ? "PATCH" : "POST", body);
    setError(result.error);
    setState(result.error ? "idle" : "saved");
    if (result.error) return;
    if (!product) router.push("/admin/parts");
    router.refresh();
  }

  async function remove() {
    setState("sending");
    const result = await api(`/products/${product!.id}`, "DELETE");
    if (result.error) { setError(result.error); setState("idle"); return; }
    router.push("/admin/parts");
    router.refresh();
  }

  return (
    <form onSubmit={save} onChange={() => state === "saved" && setState("idle")} noValidate className="grid gap-x-14 gap-y-8 lg:grid-cols-[1fr_20rem]">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" defaultValue={product?.name} error={fields.name} />
        <Field label="Part number" name="sku" defaultValue={product?.sku} hint="Capital letters, numbers and hyphens" error={fields.sku} />
        <SelectField label="Section" name="categoryId" defaultValue={product?.categoryId ?? categories[0]?.id} error={fields.categoryId}>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </SelectField>
        <Field label="Price in EGP" name="price" type="number" min="0" step="0.01" inputMode="decimal" defaultValue={product ? product.pricePiastres / 100 : undefined} error={fields.pricePiastres} />
        <Field label="Reorder level" name="reorderLevel" type="number" min="0" step="1" defaultValue={product?.reorderLevel ?? 5} hint="At this number the part is marked as low" error={fields.reorderLevel} />
        {!product && <Field label="Opening stock" name="openingStock" type="number" min="0" step="1" defaultValue={0} error={fields.openingStock} />}
        <div className="sm:col-span-2"><TextArea label="Description" name="description" defaultValue={product?.description} error={fields.description} /></div>
        <div className="sm:col-span-2"><TextArea label="Specs" name="specs" rows={5} defaultValue={product && specsToText(product.specs)} hint="One per line, like Supply: 5 V" error={specsError} /></div>
      </div>
      <div className="self-start">
        <SelectField label="Drawing" name="drawing" value={drawing} onChange={(event) => setDrawing(event.target.value as Drawing)}>
          {DRAWINGS.map((name) => <option key={name} value={name}>{drawingNames[name]}</option>)}
        </SelectField>
        <div className="mt-4 bg-bag p-8"><PartDrawing name={drawing} className="w-full" /></div>
      </div>
      <div className="flex flex-wrap items-center gap-4 border-t-2 border-ink pt-6 lg:col-span-2">
        <button className="btn btn-signal" disabled={state === "sending"}>{product ? "Save changes" : "Add part"}</button>
        {state === "saved" && <p role="status" className="font-semibold">Changes saved</p>}
        {error && !error.fields && <p role="alert" className="error">{error.message}</p>}
        {error?.fields && <p role="alert" className="error">Check the marked fields.</p>}
        {product && (state === "asking"
          ? <span className="ml-auto flex flex-wrap items-center gap-2"><span className="font-medium">Delete this part? Past orders keep it.</span><button type="button" className="btn btn-signal btn-small" onClick={remove}>Delete part</button><button type="button" className="btn btn-plain btn-small" onClick={() => setState("idle")}>Keep it</button></span>
          : <button type="button" className="btn btn-plain ml-auto" onClick={() => setState("asking")}>Delete part</button>)}
      </div>
    </form>
  );
}
