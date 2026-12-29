// I negozi e le bici vengono dagli esercizi del capitolo 5, i cerchi dalla teoria del 6. Di nuovo: il quaderno dei clienti di ogni negozio, gli scontrini, le tessere dei quattro operatori.
import { memo } from "react";
import { C } from "base";
import { Glow, Materials, Shadow } from "kit";
import { mono } from "objects";
import { DEFS as Circles, Hoops, hoops } from "../ch6/draw.jsx";
import * as S from "../ch5x/draw.jsx";
export const Store = S.Store;
export const DEFS = () => <><Circles /><S.DEFS /><Materials id="w" fade={{ cover: ["#5a6b80", "#323e4c"], page: ["#fbf8ef", "#e4ddc9"], slip: ["#ffffff", "#e2e7ec"] }} /></>;

// Il quaderno dei clienti: un nome per riga. mark(i): il colore della riga, o niente. (x, y) in alto a sinistra
export const Notebook = memo(function Notebook({ x, y, w = 150, names, title, tone, mark = () => null, dim = () => false, rows = names.length }) {
  const h = 46 + rows * 27;
  return (
    <g>
      <Shadow x={x + w / 2} y={y + h + 4} w={w * 1.05} /><rect x={x - 5} y={y - 4} width={w + 10} height={h + 9} rx={6} fill="url(#w-cover)" stroke="#161d26" />
      <rect x={x} y={y} width={w} height={h} rx={3} fill="url(#w-page)" /><rect x={x} y={y} width={w} height={27} rx={3} fill={tone} /><text x={x + w / 2 + 8} y={y + 18.6} textAnchor="middle" fontSize={14} fontWeight={700} fill="#10151c">{title}</text>
      {names.map((n, i) => { const c = mark(i), Y = y + 34 + i * 27; return <g key={i} opacity={dim(i) ? 0.38 : 1}>{c && <rect x={x + 18} y={Y} width={w - 24} height={23} rx={3} fill={c} fillOpacity={0.5} />}<path d={`M${x + 18} ${Y + 25}h${w - 24}`} stroke="#b9c7d8" strokeWidth={1} /><text x={x + 26} y={Y + 17} fontSize={14} fontWeight={600} fill="#1b2028">{n}</text></g>; })}
      {Array.from({ length: Math.floor(h / 16) }, (_, i) => <g key={i}><circle cx={x + 8} cy={y + 12 + i * 16} r={2.6} fill="#1b2430" /><path d={`M${x + 8} ${y + 12 + i * 16}c-15 -7 -15 5 -3 3`} stroke="#c3ccd6" strokeWidth={2} fill="none" /></g>)}
    </g>
  );
});
// Uno scontrino con il bordo strappato. gone: cancellato. (x, y) in alto a sinistra
export const Receipt = memo(function Receipt({ x, y, w = 58, h = 62, day, text, tone, gone, mark }) {
  const n = 6, s = w / n, d = `M${x} ${y}h${w}v${h}${Array.from({ length: n }, () => `l${-s / 2} 5l${-s / 2} -5`).join("")}z`;
  return <g>{mark && <Glow x={x + w / 2} y={y + h / 2} r={w * 0.8} color={mark} opacity={0.6} />}<path d={d} transform="translate(2 4)" fill="#000" opacity={0.45} /><g opacity={gone ? 0.4 : 1}><path d={d} fill="url(#w-slip)" stroke="#9aa5b1" strokeWidth={0.8} /><rect x={x} y={y} width={w} height={5} fill={tone} /><text x={x + w / 2} y={y + 25} textAnchor="middle" fontSize={13} fill="#26303c">{day}</text><text x={x + w / 2} y={y + 48} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1b2028" style={mono}>{text}</text></g></g>;
});

// ---- le tessere dei gruppi: 168 per 92, senza testo ----------------------------------------------------------------------------------------------
const Rings = ({ lit, color }) => { const g = hoops(168, 46, 36, 38); return <Hoops g={g} lit={lit} a="" b="" color={color} />; };
const Pile = ({ x, y, tone, n = 3 }) => <g>{Array.from({ length: n }, (_, i) => <g key={i}><rect x={x + 1.5} y={y + i * 11 + 2} width={64} height={9} rx={2} fill="#000" opacity={0.4} /><rect x={x} y={y + i * 11} width={64} height={9} rx={2} fill="#f6f8fa" /><rect x={x} y={y + i * 11} width={6} height={9} rx={2} fill={tone} /><rect x={x + 13} y={y + i * 11 + 3} width={38} height={3} rx={1.5} fill="#7d8896" /></g>)}</g>;
export const ByAll = () => <g><Pile x={12} y={12} tone={C.client} /><Pile x={12} y={50} tone={C.cache} /><path d="M86 46h16m-6 -6l6 6l-6 6" stroke="#aab4c1" strokeWidth={3} fill="none" /><Pile x={106} y={13} tone={C.client} /><Pile x={106} y={46} tone={C.cache} /></g>;
export const ByUnion = () => <Rings lit={["a", "ab", "b"]} color={C.ok} />;
export const ByBoth = () => <Rings lit={["ab"]} color={C.server} />;
export const ByMinus = () => <Rings lit={["a"]} color={C.client} />;

export const GALLERY = {
  Notebook: [220, 210, (x) => <Notebook x={x - 75} y={16} title="Lecco" tone="#f472b6" names={["Rossi", "Conti", "Weber", "Moretti"]} mark={(i) => (i === 1 ? C.ok : null)} />],
  Receipt: [240, 100, (x) => <><Receipt x={x - 70} y={16} day="4 lug" text="25" tone={C.ok} mark={C.ok} /><Receipt x={x + 12} y={16} day="4 lug" text="40" tone={C.client} gone /></>],
  Store: [220, 150, (x, y) => <Store x={x} y={y} name="Lecco" />],
  ...Object.fromEntries([["ByAll", <ByAll />], ["ByUnion", <ByUnion />], ["ByBoth", <ByBoth />], ["ByMinus", <ByMinus />]].map(([n, el]) => [n, [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}>{el}</g>]])),
};
