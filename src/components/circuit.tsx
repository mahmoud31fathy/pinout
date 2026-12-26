import type { Category } from "@/lib/types";
import type { Drawing } from "@/lib/constants";
import { PartDrawing } from "./part-drawing";

type Node = { slug: string; drawing: Drawing; x: number; y: number; w: number; trace?: string; pads?: [number, number][] };

// A working setup: power feeds the board, sensors report to it, and it drives everything on the right.
const nodes: Node[] = [
  { slug: "power", drawing: "adapter", x: 20, y: 20, w: 190, trace: "M210 84H330V150H410", pads: [[210, 84], [410, 150]] },
  { slug: "sensors", drawing: "grille", x: 20, y: 216, w: 190, trace: "M210 270H410", pads: [[210, 270], [410, 270]] },
  { slug: "passives", drawing: "resistor", x: 250, y: 380, w: 170, trace: "M420 434H640V336", pads: [[420, 434], [640, 336]] },
  { slug: "boards", drawing: "devboard", x: 410, y: 84, w: 380 },
  { slug: "wireless", drawing: "antenna", x: 990, y: -170, w: 190, trace: "M990 -112H880V126H790", pads: [[990, -112], [790, 126]] },
  { slug: "displays", drawing: "oled", x: 990, y: 40, w: 190, trace: "M990 98H935V210H790", pads: [[990, 98], [790, 210]] },
  { slug: "outputs", drawing: "relay", x: 990, y: 250, w: 190, trace: "M990 296H790", pads: [[990, 296], [790, 296]] },
];

/** The store's sections, laid out as a wired circuit. Each component links to its section. */
export function Circuit({ categories }: { categories: Category[] }) {
  const find = (slug: string) => categories.find((category) => category.slug === slug);
  const shown = nodes.filter((node) => find(node.slug));

  return (
    <nav aria-label="Sections">
      <svg viewBox="20 0 1160 520" className="circuit hidden w-full overflow-visible lg:block">
        {shown.map((node) => node.trace && (
          <g key={node.slug}>
            <path className="trace" data-trace={node.slug} d={node.trace} />
            {node.pads?.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={7} fill="#fff" stroke="var(--color-ink)" strokeWidth={3} />)}
          </g>
        ))}
        {shown.map(({ slug, drawing, x, y, w }) => {
          const category = find(slug)!;
          const h = slug === "boards" ? 252 : 108;
          return (
            <a key={slug} href={`#${slug}`} className="node" data-node={slug}>
              <rect className="plate" x={x} y={y} width={w} height={h} />
              <PartDrawing name={drawing} x={x + 8} y={y + 6} width={w - 16} height={h - 12} />
              <text className="label" x={x} y={y + h + 24} fontSize={20} fontWeight={650} fill="var(--color-ink)">
                {category.name}<tspan fontWeight={450} fill="var(--color-soft)" dx={8}>{category.productCount}</tspan>
              </text>
            </a>
          );
        })}
      </svg>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:hidden">
        {shown.map(({ slug, drawing }) => (
          <li key={slug} className={slug === "boards" ? "order-first col-span-2" : ""}>
            <a href={`#${slug}`} className="block border-[1.5px] border-ink bg-white p-2 active:border-signal">
              <PartDrawing name={drawing} className="mx-auto h-16" />
              <span className="mt-1 block font-semibold leading-tight">{find(slug)!.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
