"use client";

import { useState } from "react";
import { egp } from "@/lib/money";
import type { Dashboard } from "@/lib/types";

const label = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const compact = new Intl.NumberFormat("en", { notation: "compact" });
const W = 720, H = 240, LEFT = 66, BOTTOM = 28, TOP = 12;

/** Rounds the axis up to a tidy number: 1, 2 or 5 times a power of ten per step. */
function axis(max: number) {
  const raw = Math.max(max, 1) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= raw)!;
  return Array.from({ length: Math.ceil(max / step || 1) + 1 }, (_, i) => i * step);
}

export function RevenueChart({ daily }: { daily: Dashboard["daily"] }) {
  const [active, setActive] = useState<number | null>(null);
  const pounds = daily.map((d) => d.revenuePiastres / 100);
  const ticks = axis(Math.max(...pounds));
  const top = ticks.at(-1)!;
  const slot = (W - LEFT) / daily.length;
  const y = (value: number) => TOP + (H - TOP - BOTTOM) * (1 - value / top);
  const shown = active === null ? null : daily[active]!;

  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 className="wide text-xl">Revenue, last 14 days</h2>
        <p aria-live="polite" className="min-h-6 text-soft">
          {shown ? <><span className="font-semibold text-ink">{egp(shown.revenuePiastres)}</span> on {label.format(new Date(shown.day))}, {shown.orders} {shown.orders === 1 ? "order" : "orders"}</> : "EGP, cancelled orders left out"}
        </p>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full overflow-visible" role="img" aria-label="Column chart of daily revenue. The same figures are in the table below." onPointerLeave={() => setActive(null)}>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={W} y1={y(tick)} y2={y(tick)} stroke={tick === 0 ? "var(--color-ink)" : "var(--color-rule)"} />
            <text x={LEFT - 10} y={y(tick) + 4.5} textAnchor="end" className="tick">{top >= 10_000 ? compact.format(tick) : tick.toLocaleString("en")}</text>
          </g>
        ))}
        {daily.map((d, i) => {
          const height = y(0) - y(pounds[i]!), x = LEFT + i * slot + (slot - 24) / 2, r = Math.min(4, height);
          return (
            <g key={d.day} onPointerEnter={() => setActive(i)}>
              <rect x={LEFT + i * slot} y={TOP} width={slot} height={H - TOP} fill="transparent" />
              {height > 0 && <path d={`M${x} ${y(0)}v${-(height - r)}q0 ${-r} ${r} ${-r}h${24 - 2 * r}q${r} 0 ${r} ${r}v${height - r}z`} fill={active === i ? "var(--color-signal)" : "var(--color-ink)"} />}
              {(daily.length - 1 - i) % 4 === 1 && <text x={x + 12} y={H - 6} textAnchor="middle" className="tick">{label.format(new Date(d.day))}</text>}
            </g>
          );
        })}
      </svg>
      <details className="mt-3">
        <summary className="link w-fit">Show as a table</summary>
        <table className="sheet mt-2 max-w-md">
          <thead><tr><th>Day</th><th className="num">Orders</th><th className="num">Revenue</th></tr></thead>
          <tbody>{daily.map((d) => <tr key={d.day}><td className="!py-1.5">{label.format(new Date(d.day))}</td><td className="num !py-1.5">{d.orders}</td><td className="num !py-1.5">{egp(d.revenuePiastres)}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
