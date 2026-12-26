import type { ReactNode } from "react";
import type { Drawing } from "@/lib/constants";

/** Line drawings of each kind of part, on a 120 by 80 grid. Drawn here so the catalog has one consistent hand. */
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const white = "#fff", bag = "var(--color-bag)", ink = "currentColor";

const Box = ({ x, y, w, h, fill = white, r = 1.5 }: { x: number; y: number; w: number; h: number; fill?: string; r?: number }) =>
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />;
const Holes = ({ x, y, n, step = 4, vertical = false }: { x: number; y: number; n: number; step?: number; vertical?: boolean }) =>
  <>{range(n).map((i) => <circle key={i} cx={vertical ? x : x + i * step} cy={vertical ? y + i * step : y} r={1.1} fill={ink} stroke="none" />)}</>;
const Legs = ({ x, y, n, step = 5, length = 10 }: { x: number; y: number; n: number; step?: number; length?: number }) =>
  <>{range(n).map((i) => <path key={i} d={`M${x + i * step} ${y}v${length}`} />)}</>;
const Side = ({ x, y, n, step = 4, length = 6 }: { x: number; y: number; n: number; step?: number; length?: number }) =>
  <>{range(n).map((i) => <path key={i} d={`M${x} ${y + i * step}h${length}`} />)}</>;
const Mounts = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) =>
  <>{[[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.8} fill={white} />)}</>;
const Relay = ({ x, y }: { x: number; y: number }) => <><Box x={x} y={y} w={17} h={24} fill={bag} /><path d={`M${x + 4} ${y + 6}h9M${x + 4} ${y + 10}h9`} /></>;

const drawings: Record<Drawing, ReactNode> = {
  generic: <><Box x={38} y={22} w={44} h={36} /><Box x={50} y={32} w={20} h={16} fill={bag} /><Side x={32} y={28} n={6} /><Side x={82} y={28} n={6} /></>,
  devboard: <>
    <Box x={14} y={18} w={92} h={44} r={3} /><Holes x={24} y={22} n={19} /><Holes x={24} y={58} n={19} />
    <Box x={62} y={27} w={36} h={26} fill={bag} /><path d="M92 30v20M92 30h-4v5h4M92 38h-4v5h4M92 46h-4" /><Box x={66} y={31} w={18} h={18} />
    <Box x={9} y={34} w={14} h={12} /><Box x={32} y={34} w={12} h={12} fill={bag} /><Box x={49} y={29} w={7} h={5} /><Box x={49} y={46} w={7} h={5} />
  </>,
  miniboard: <>
    <Box x={26} y={26} w={68} h={28} r={2} /><Holes x={32} y={29.5} n={15} /><Holes x={32} y={50.5} n={15} />
    <Box x={21} y={34} w={13} h={12} /><Box x={48} y={34} w={12} h={12} fill={bag} /><Box x={66} y={36} w={6} h={8} /><path d="M80 34v12M84 34v12" />
  </>,
  grille: <>
    <path d="M42 12h36v44H42z" fill={white} /><circle cx={60} cy={8} r={0} /><Box x={46} y={16} w={28} h={36} fill={bag} />
    {range(5).map((r) => range(3).map((c) => <Box key={`${r}${c}`} x={49 + c * 8} y={19 + r * 6.4} w={6} h={3.6} r={1} />))}<Legs x={49} y={56} n={4} step={7.3} length={16} />
  </>,
  probe: <>
    <path d="M12 58c14 0 10-34 26-34s10 32 26 32c8 0 8-14 14-14" strokeWidth={4} /><path d="M12 58c14 0 10-34 26-34s10 32 26 32c8 0 8-14 14-14" stroke={bag} strokeWidth={1.6} />
    <path d="M78 37h26a5 5 0 0 1 0 10H78z" fill={white} /><path d="M83 37v10" /><path d="M12 58l-6-5M12 58H4M12 58l-6 5" />
  </>,
  fork: <>
    <path d="M12 28h34v-2h14v4h40l8 10-8 10H60v4H46v-2H12z" fill={white} /><path d="M62 35h34l4 5-4 5H62z" fill={bag} />
    <Side x={4} y={34} n={3} step={6} length={8} /><Box x={20} y={34} w={8} h={6} /><Box x={33} y={38} w={6} h={5} /><path d="M46 26v28" />
  </>,
  gas: <>
    <Box x={26} y={18} w={68} h={44} r={2} /><Mounts x={31} y={23} w={58} h={34} /><circle cx={56} cy={40} r={17} fill={bag} /><circle cx={56} cy={40} r={12.5} fill={white} />
    <path d="M44 40h25M56 28v25M47.5 31.500l17 17M64.5 31.500l-17 17" /><Box x={79} y={30} w={8} h={8} /><circle cx={83} cy={34} r={2} /><Side x={94} y={31} n={4} step={6} length={9} />
  </>,
  ultrasonic: <>
    <Box x={16} y={18} w={88} h={38} r={2} /><circle cx={37} cy={37} r={15} fill={bag} /><circle cx={83} cy={37} r={15} fill={bag} /><circle cx={37} cy={37} r={10} fill={white} /><circle cx={83} cy={37} r={10} fill={white} />
    <path d="M30 37h14M37 30v14M76 37h14M83 30v14" /><Box x={55} y={23} w={10} h={5} /><Legs x={52} y={56} n={4} step={5.3} length={13} />
  </>,
  radio: <>
    <Box x={24} y={24} w={72} h={34} r={2} /><Box x={48} y={33} w={14} h={14} fill={bag} /><Box x={36} y={36} w={6} h={9} />
    <path d="M70 54V30h6v18h6V30h6v24" /><Holes x={29} y={31} n={4} step={6} vertical /><Holes x={33} y={31} n={4} step={6} vertical /><circle cx={55} cy={52} r={1.5} />
  </>,
  antenna: <>
    <Box x={12} y={34} w={60} h={30} r={2} /><Box x={24} y={39} w={34} h={20} fill={bag} /><Holes x={16.5} y={40} n={4} step={6} vertical /><Holes x={20} y={40} n={4} step={6} vertical />
    <Box x={72} y={44} w={9} h={10} /><path d="M81 45h7v8h-7zM88 46l4-4 6 6-6 5h-4" fill={white} /><path d="M92 42L99 10a3.5 3.5 0 0 1 7 1L98 48z" fill={bag} />
  </>,
  oled: <>
    <Box x={32} y={12} w={56} h={56} r={2} /><Mounts x={36.5} y={16.5} w={47} h={47} /><Legs x={52} y={6} n={4} step={5.3} length={12} />
    <Box x={35} y={24} w={50} h={32} fill={bag} /><path d="M40 47l7-9 6 6 8-11 7 8 6-4 6 5" /><path d="M40 29h14M40 32.500h8" /><path d="M50 60h20" />
  </>,
  lcd: <>
    <Box x={10} y={18} w={100} h={44} r={2} /><Mounts x={14.5} y={22.5} w={91} h={35} /><Box x={20} y={27} w={80} h={26} fill={bag} />
    {range(2).map((r) => range(12).map((c) => <Box key={`${r}${c}`} x={24.5 + c * 6} y={31 + r * 10} w={4.2} h={7.5} r={0.3} />))}<Side x={3} y={31} n={4} step={6} length={7} />
  </>,
  relay: <>
    <Box x={18} y={20} w={84} h={40} r={2} /><Mounts x={23} y={25} w={74} h={30} /><Box x={48} y={27} w={30} h={26} fill={bag} /><path d="M54 34h18M54 38h18M54 42h11" />
    <Box x={83} y={27} w={12} h={26} />{range(3).map((i) => <circle key={i} cx={89} cy={32 + i * 8} r={2.5} />)}<Side x={10} y={33} n={3} step={7} length={8} /><Box x={31} y={36} w={9} h={7} />
  </>,
  relay4: <>
    <Box x={12} y={10} w={96} h={60} r={2} />{range(4).map((i) => <Relay key={i} x={18 + i * 22} y={26} />)}
    {range(4).map((i) => <g key={i}><Box x={18 + i * 22} y={14} w={17} h={8} /><path d={`M${23 + i * 22} 18h2M${28 + i * 22} 18h2`} /></g>)}<Legs x={34} y={58} n={6} step={10} length={17} />
  </>,
  buzzer: <><path d="M36 26v24c0 5 48 5 48 0V26z" fill={white} /><ellipse cx={60} cy={26} rx={24} ry={9} fill={bag} /><ellipse cx={60} cy={26} rx={5} ry={2} fill={white} /><path d="M50 53v18M70 53v14M76 14h7M79.5 10.500v7" /></>,
  servo: <>
    <Box x={34} y={30} w={48} h={38} r={2} /><Box x={26} y={38} w={64} h={6} /><Box x={34} y={22} w={26} h={8} /><Box x={43} y={16} w={8} h={6} />
    <path d="M22 11l25-3 25 3a2.5 2.5 0 0 1 0 5l-25 3-25-3a2.5 2.5 0 0 1 0-5z" fill={bag} /><circle cx={47} cy={13.5} r={2.5} fill={white} /><circle cx={29.5} cy={41} r={0.9} /><circle cx={86.5} cy={41} r={0.9} /><path d="M82 60h12c6 0 6 10 14 10M82 63h10c6 0 6 10 14 10" /><path d="M42 52h30M42 57h20" />
  </>,
  buck: <>
    <Box x={18} y={22} w={84} h={38} r={2} /><circle cx={33} cy={41} r={10} fill={white} /><path d="M27 33c4 3 8 3 12 0" /><circle cx={87} cy={41} r={10} fill={white} /><path d="M81 33c4 3 8 3 12 0" />
    <circle cx={65} cy={44} r={9.5} fill={bag} /><circle cx={65} cy={44} r={4.5} fill={white} /><path d="M57.5 38l5 3.500M65 34.500v5M72.5 38l-5 3.500M57.5 50l5-3.500M65 53.500v-5M72.5 50l-5-3.5" /><Box x={46} y={26} w={14} h={7} /><circle cx={50} cy={29.5} r={1.8} /><Mounts x={22} y={26} w={76} h={30} />
  </>,
  adapter: <>
    <path d="M22 20h36l6 6v28l-6 6H22z" fill={white} /><Box x={28} y={29} w={26} h={22} fill={bag} /><path d="M32 35h18M32 40h18M32 45h10M22 32h-9M22 48h-9" />
    <path d="M64 40h8c12 0 6 24 18 24s6-34 14-34" /><path d="M99 30v-12h10v12z" fill={white} /><path d="M101.5 18v-8h5v8" fill={bag} />
  </>,
  resistor: <>
    <path d="M6 28h24M90 28h24M6 56h24M90 56h24" />
    {[28, 56].map((y) => <g key={y}><path d={`M30 ${y - 7}c6-4 10-4 14-1h32c4-3 8-3 14 1v14c-6 4-10 4-14 1H44c-4 3-8 3-14-1z`} fill={y === 28 ? white : bag} /><path d={`M38 ${y - 9}v18`} strokeWidth={3.5} /><path d={`M50 ${y - 8}v16M59 ${y - 8}v16`} strokeWidth={3} /><path d={`M82 ${y - 9}v18`} strokeWidth={2} /></g>)}
  </>,
  capacitor: <>
    <path d="M42 18v34c0 6 36 6 36 0V18z" fill={white} /><path d="M66 24v31c6-.6 12-1.5 12-3V18z" fill={bag} /><ellipse cx={60} cy={18} rx={18} ry={7} fill={white} /><path d="M52 14.500l16 7M68 14.500l-16 7" /><path d="M54 56v20M66 56v14M69 33h5M69 41h5" />
  </>,
  wire: <>{range(6).map((i) => <g key={i}><path d={`M22 ${15 + i * 10}C48 ${15 + i * 10} 44 ${28 + i * 5} 60 ${28 + i * 5}S72 ${15 + i * 10} 98 ${15 + i * 10}`} strokeWidth={i % 2 ? 1.5 : 3} /><Box x={8} y={12 + i * 10} w={15} h={6} fill={i % 2 ? bag : white} /><Box x={97} y={12 + i * 10} w={15} h={6} fill={i % 2 ? bag : white} /></g>)}</>,
  breadboard: <>
    <Box x={8} y={14} w={104} h={52} r={2} /><path d="M8 24h104M8 56h104" /><Box x={8} y={38} w={104} h={4} fill={bag} r={0} />
    <Holes x={14} y={19} n={24} />{range(3).map((r) => <Holes key={r} x={14} y={28 + r * 3.7} n={24} />)}{range(3).map((r) => <Holes key={r} x={14} y={45 + r * 3.7} n={24} />)}<Holes x={14} y={61} n={24} />
  </>,
};

export function PartDrawing({ name, className, ...box }: { name: Drawing; className?: string; x?: number; y?: number; width?: number; height?: number }) {
  return (
    <svg viewBox="0 0 120 80" className={className} {...box} fill="none" stroke={ink} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {drawings[name] ?? drawings.generic}
    </svg>
  );
}
