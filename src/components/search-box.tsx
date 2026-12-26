"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { api } from "@/lib/client";
import { egp } from "@/lib/money";
import type { Product } from "@/lib/types";
import { PartDrawing } from "./part-drawing";

const SHOWN = 6;
const PAUSE = 180; // Wait for a short pause in typing, so each letter does not cost a request.

type Results = { query: string; products: Product[]; failed?: boolean };

/** Shows matching parts while you type. Without JavaScript it is still a normal search form. */
export function SearchBox() {
  const router = useRouter();
  const listId = useId();
  const [text, setText] = useState("");
  const [results, setResults] = useState<Results | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const query = text.trim();

  useEffect(() => {
    if (!query) return;
    let current = true; // A slow answer to an old query must not replace a newer one.
    const timer = setTimeout(async () => {
      const { data } = await api<{ products: Product[] }>(`/products?search=${encodeURIComponent(query)}`);
      if (!current) return;
      setResults({ query, products: data?.products ?? [], failed: !data });
      setActive(-1);
    }, PAUSE);
    return () => { current = false; clearTimeout(timer); };
  }, [query]);

  const shown = query && results ? results.products.slice(0, SHOWN) : [];
  const total = results?.products.length ?? 0;
  const visible = open && !!query && !!results;
  const allHref = `/?search=${encodeURIComponent(query)}`;
  const hrefs = [...shown.map((product) => `/parts/${product.sku}`), ...(total > 0 ? [allHref] : [])];

  function go(href: string) {
    setOpen(false);
    setActive(-1);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); // Also puts the phone keyboard away.
    router.push(href);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") return setOpen(false);
    if (!visible || !hrefs.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) => (index === -1 && step === -1 ? hrefs.length - 1 : (index + step + hrefs.length) % hrefs.length));
    }
    if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      go(hrefs[active]!);
    }
  }

  const option = (index: number) => ({
    id: `${listId}-${index}`,
    role: "option" as const,
    "aria-selected": index === active,
    onPointerEnter: () => setActive(index),
    onPointerDown: (event: React.PointerEvent) => event.preventDefault(), // Keep the box open until the click lands.
    onClick: () => go(hrefs[index]!),
  });

  return (
    <form action="/" role="search" className="relative order-last flex w-full md:order-none md:w-auto md:max-w-lg md:flex-1"
      onSubmit={(event) => { event.preventDefault(); go(query ? allHref : "/"); }}>
      <input name="search" type="search" className="input border-r-0" placeholder="Name, part number or spec" autoComplete="off"
        role="combobox" aria-label="Search parts" aria-expanded={visible} aria-controls={listId} aria-autocomplete="list"
        aria-activedescendant={visible && active >= 0 ? `${listId}-${active}` : undefined}
        value={text} onChange={(event) => { setText(event.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={onKeyDown} />
      <button className="btn">Search</button>

      {visible && (
        <div className="absolute inset-x-0 top-full z-30 border-2 border-t-0 border-ink bg-white">
          {total === 0 ? (
            <p className="px-4 py-3">{results.failed ? "Search isn’t working right now. Try again in a moment." : `No parts match “${results.query}”. Try a spec like I2C or 3.3 V.`}</p>
          ) : (
            <ul id={listId} role="listbox" aria-label="Matching parts">
              {shown.map((product, index) => (
                <li key={product.id} {...option(index)} className={`grid cursor-pointer grid-cols-[3.5rem_1fr_auto] items-center gap-3 border-b border-rule px-3 py-2 ${index === active ? "bg-bag" : ""}`}>
                  <PartDrawing name={product.drawing} />
                  <span className="min-w-0"><span className="block truncate font-semibold">{product.name}</span><span className="narrow text-soft">{product.sku}</span></span>
                  <span className="narrow text-right"><span className="block font-semibold">{egp(product.pricePiastres)}</span>{product.stockQty === 0 && <span className="text-signal">Out of stock</span>}</span>
                </li>
              ))}
              <li {...option(shown.length)} className={`cursor-pointer px-4 py-3 font-semibold ${active === shown.length ? "bg-bag" : ""}`}>
                {total === 1 ? "Show the 1 match in the catalog" : `Show all ${total} matches in the catalog`}
              </li>
            </ul>
          )}
        </div>
      )}
      <p role="status" className="sr-only">{visible ? `${total} ${total === 1 ? "part matches" : "parts match"}` : ""}</p>
    </form>
  );
}
