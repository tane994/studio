// Le biciclette vengono dagli esercizi del capitolo 3; ganci, tavola delle coppie, righello e nomignoli dalla teoria del capitolo 5. Qui di nuovo ci sono i negozi di Marta.
// Se non c'è scritto altro, x è il centro e y il pavimento.
import { memo } from "react";
import { C } from "base";
import { Glow, Label, Materials, Shadow } from "kit";
import { mono } from "objects";
import * as B from "../ch4x/draw.jsx";
import { DEFS as Joins, Clasp, Limit, NameTag, Ruler } from "../ch5/draw.jsx";
export const Bike = B.Bike;
export const DEFS = () => <><Joins /><Materials id="b" fade={{ wood: ["#c58f55", "#8a5a2c"], slot: ["#6d7a89", "#3a4553"], door: ["#5b87b0", "#33536f"], doorOn: ["#4fbf93", "#28775a"] }} /><Materials id="s" fade={{ wall: ["#e7dccb", "#b7a78e"], glass: ["#33485c", "#16222e"] }} /></>;

// Un negozio: insegna, tenda a righe, vetrina e porta
export const Store = memo(function Store({ x, y, w = 150, h = 118, name, tone = "#f472b6", on = true, mark }) {
  const l = x - w / 2, t = y - h, n = 8, s = (w + 12) / n;
  return (
    <g opacity={on ? 1 : 0.5}>
      {mark && <Glow x={x} y={y - h / 2} r={w * 0.72} color={mark} opacity={0.5} />}
      <Shadow x={x} y={y} w={w * 1.12} />
      <rect x={l} y={t} width={w} height={h} rx={3} fill="url(#s-wall)" stroke="#5f543f" />
      <rect x={l + 8} y={t + 6} width={w - 16} height={24} rx={3} fill="#1b2430" stroke="#0b0f16" /><text x={x} y={t + 23} textAnchor="middle" fontSize={14} fontWeight={700} fill="#fff">{name}</text>
      <rect x={l + 10} y={t + 52} width={w * 0.52} height={h - 66} rx={2} fill="url(#s-glass)" stroke="#5f543f" strokeWidth={2} /><path d={`M${l + 18} ${y - 22}l18 -34M${l + 30} ${y - 22}l12 -22`} stroke="#fff" strokeOpacity={0.18} strokeWidth={4} />
      <rect x={l + w * 0.68} y={t + 52} width={w * 0.23} height={h - 52} rx={2} fill="url(#b-door)" stroke="#1d3345" strokeWidth={1.6} /><circle cx={l + w * 0.73} cy={y - 28} r={2.4} fill="#f2cf6b" />
      {Array.from({ length: n }, (_, i) => <path key={i} d={`M${l - 6 + i * s} ${t + 34}h${s}v14a${s / 2} ${s / 2.4} 0 0 1 ${-s} 0z`} fill={i % 2 ? "#fbfaf5" : tone} stroke="#0b0f1688" strokeWidth={0.7} />)}
    </g>
  );
});

// ---- le tessere dei gruppi: 168 per 92, senza testo ----------------------------------------------------------------------------
const Sheet = ({ x, y, w = 50, n = 4, tone, hot }) => <g><rect x={x + 2} y={y + 3} width={w} height={n * 11 + 14} rx={2} fill="#000" opacity={0.4} /><rect x={x} y={y} width={w} height={n * 11 + 14} rx={2} fill="#f6f8fa" /><rect x={x} y={y} width={w} height={10} rx={2} fill={tone} />{Array.from({ length: n }, (_, i) => <g key={i}>{hot === i && <rect x={x + 1} y={y + 12 + i * 11} width={w - 2} height={11} fill={tone} opacity={0.45} />}<rect x={x + 6} y={y + 15.5 + i * 11} width={w * 0.24} height={3.6} rx={1.8} fill="#59636f" /><rect x={x + w * 0.46} y={y + 15.5 + i * 11} width={w * 0.4} height={3.6} rx={1.8} fill="#aab4c1" /></g>)}</g>;
export const ByKey = () => <g><Sheet x={14} y={16} tone={C.cache} hot={1} /><Sheet x={106} y={16} tone={C.ok} hot={2} /><path d="M64 45C78 45 92 56 106 56" stroke="#0b0f16" strokeWidth={6} fill="none" /><path d="M64 45C78 45 92 56 106 56" stroke={C.ok} strokeWidth={3} fill="none" /><Clasp x={85} y={50} s={1.05} /></g>;
export const ByTwice = () => <g><Sheet x={62} y={26} w={44} n={3} tone={C.cache} hot={1} /><Sheet x={6} y={20} w={38} tone="#f472b6" hot={0} /><Sheet x={124} y={20} w={38} tone="#f472b6" hot={2} /><path d="M62 54C54 54 52 37 44 37M106 54C114 54 116 60 124 60" stroke="#f472b6" strokeWidth={3} fill="none" /></g>;
export const BySelf = () => <g><Sheet x={42} y={14} w={62} n={5} tone={C.client} hot={4} /><rect x={43} y={26} width={60} height={11} fill={C.client} opacity={0.45} /><path d="M104 75C146 74 146 32 112 31.5" stroke={C.client} strokeWidth={3} fill="none" /><path d="M119 25l-10 6.5l10 6.5z" fill={C.client} /></g>;
export const ByRange = () => <g><rect x={58} y={24} width={56} height={34} fill={C.ok} opacity={0.22} /><Ruler x0={34} x1={132} y={58} h={20} marks={[0, 1, 2, 3, 4, 5, 6].map((i) => [34 + i * 16.3, ""])} /><Limit x={58} y={58} h={36} closed /><Limit x={114} y={58} h={36} side={-1} closed color={C.cache} /><circle cx={86} cy={48} r={6} fill={C.ok} stroke="#0b0f16" /></g>;

export const GALLERY = {
  Store: [520, 150, (x, y) => <><Store x={x - 170} y={y} name="Lecco" /><Store x={x} y={y} name="Como" mark={C.ok} /><Store x={x + 170} y={y} name="Bergamo" on={false} /></>],
  Bike: [180, 130, (x, y) => <Bike x={x} y={y} kind="ebike" color="#34a37a" />],
  ...Object.fromEntries([["ByKey", <ByKey />], ["ByTwice", <ByTwice />], ["BySelf", <BySelf />], ["ByRange", <ByRange />]].map(([n, el]) => [n, [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}>{el}</g>]])),
};
