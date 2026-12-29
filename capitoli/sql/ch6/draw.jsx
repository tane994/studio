// Le cose di questo capitolo: due cerchi di legno posati uno sull'altro con i gettoni dentro, i cartoncini usciti da una query, il vassoio che li raccoglie,
// la macchina che toglie i doppioni, gli incastri dei tipi di colonna, le graffe di chi si esegue prima. Il mucchietto di righe viene dal capitolo 5.
import { memo } from "react";
import { C } from "base";
import { Glow, Label, Led, Materials, Shadow } from "kit";
import { mono, Cord as Wire } from "objects";
import * as J from "../ch5/draw.jsx";
export const Say = J.Say;
export const Heap = J.Heap;
export const Cord = Wire;
export const A = C.client, B = C.cache;
export const DEFS = () => <><J.DEFS /><Materials id="e" fade={{ hoopA: ["#7db4f5", "#2d5f9c"], hoopB: ["#f7c665", "#a8700f"], token: ["#f3dcb4", "#b98a4f"], body: ["#59687a", "#2a3440"], lip: ["#8b98a8", "#4b5766"], tray: ["#c99a63", "#7f5229"], pegA: ["#8fc0fa", "#3a75b8"], pegB: ["#fbd486", "#b67f1c"] }} /></>;

// ---- due cerchi uguali che si sovrappongono. lit: le zone accese fra "a", "ab", "b" -----------------------------------------------------------------
export const hoops = (w, cy, r, d = r * 1.08) => { const ax = w / 2 - d / 2, bx = w / 2 + d / 2, m = w / 2, h = Math.sqrt(r * r - (d * d) / 4); return { r, cy, ax, bx, m, h, at: { a: [(ax - r + bx - r) / 2, cy], ab: [m, cy], b: [(ax + r + bx + r) / 2, cy] } }; };
export function Hoops({ g, lit = [], a = "A", b = "B", color = C.ok }) {
  const { r, cy, ax, bx, m, h } = g, R = `A${r} ${r} 0`, zone = { a: `M${m} ${cy - h}${R} 1 0 ${m} ${cy + h}${R} 0 1 ${m} ${cy - h}z`, b: `M${m} ${cy - h}${R} 1 1 ${m} ${cy + h}${R} 0 0 ${m} ${cy - h}z`, ab: `M${m} ${cy - h}${R} 0 1 ${m} ${cy + h}${R} 0 1 ${m} ${cy - h}z` };
  return (
    <g>
      {Object.entries(zone).map(([k, d]) => <path key={k} d={d} fill={lit.includes(k) ? color : "#1a2430"} fillOpacity={lit.includes(k) ? 0.42 : 0.75} />)}
      {[[ax, "A"], [bx, "B"]].map(([x, k]) => <g key={k} fill="none"><circle cx={x + 2} cy={cy + 5} r={r} stroke="#000" strokeOpacity={0.45} strokeWidth={9} /><circle cx={x} cy={cy} r={r} stroke="#0b0f16" strokeWidth={10} /><circle cx={x} cy={cy} r={r} stroke={`url(#e-hoop${k})`} strokeWidth={7} /><circle cx={x} cy={cy} r={r + 1.6} stroke="#fff" strokeOpacity={0.35} strokeWidth={1.3} strokeDasharray={`${r * 1.4} ${r * 9}`} transform={`rotate(-150 ${x} ${cy})`} /></g>)}
      <Label x={ax - r * 0.62} y={cy - r - 10} bold color="#a9cdfb">{a}</Label><Label x={bx + r * 0.62} y={cy - r - 10} bold color="#f7cf85">{b}</Label>
    </g>
  );
}
// Un gettone di legno. (x, y) è il centro
export const Token = memo(function Token({ x, y, text, r = 21, dim, on }) {
  return <g opacity={dim ? 0.32 : 1}>{on && <Glow x={x} y={y} r={r * 1.7} color={C.ok} opacity={0.5} />}<ellipse cx={x + 2} cy={y + r * 0.35} rx={r} ry={r * 0.9} fill="#000" opacity={0.45} /><circle cx={x} cy={y + 3} r={r} fill="#7a5226" /><circle cx={x} cy={y} r={r} fill="url(#e-token)" stroke="#6b4720" strokeWidth={1.2} /><circle cx={x} cy={y} r={r - 4} fill="none" stroke="#8a6231" strokeOpacity={0.6} /><text x={x} y={y + 4.8} textAnchor="middle" fontSize={13.5} fontWeight={700} fill="#2b1a08">{text}</text></g>;
});

// ---- un cartoncino: una riga uscita da una query. tone: il colore della query da cui viene. (x, y) in alto a sinistra --------------------------------
export const Card = memo(function Card({ x, y, w = 40, h = 30, text, tone = A, dim, gone }) {
  return gone ? <rect x={x} y={y} width={w} height={h} rx={3} fill={C.bad} fillOpacity={0.12} stroke={C.bad} strokeDasharray="4 4" /> : <g opacity={dim ? 0.35 : 1}><rect x={x + 1.5} y={y + 3} width={w} height={h} rx={3} fill="#000" opacity={0.45} /><rect x={x} y={y} width={w} height={h} rx={3} fill="url(#q-card)" stroke="#8f8873" strokeWidth={0.8} /><rect x={x} y={y} width={w} height={5} rx={2} fill={tone} /><text x={x + w / 2} y={y + h / 2 + 7} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028" style={mono}>{text}</text></g>;
});
// Il vassoio di legno che raccoglie le righe. (x, y) in alto a sinistra
export const Tray = ({ x, y, w, h, name }) => <g><Shadow x={x + w / 2} y={y + h + 3} w={w} /><rect x={x} y={y} width={w} height={h} rx={6} fill="#2a1c0e" stroke="url(#e-tray)" strokeWidth={7} /><rect x={x + 5} y={y + 5} width={w - 10} height={12} fill="#000" opacity={0.3} />{name && <><rect x={x + 14} y={y - 12} width={name.length * 7.6 + 20} height={24} rx={3} fill="url(#o-paper)" stroke="#8f8873" /><text x={x + 24} y={y + 4.6} fontSize={13} fontWeight={700} fill="#1b2028">{name}</text></>}</g>;

// ---- la macchina fra due query. check: confronta le righe e butta i doppioni. (x, y) in alto a sinistra --------------------------------------------------
export const Merger = ({ x, y, w = 190, h = 78, name, check, out }) => (
  <g>
    <Shadow x={x + w / 2} y={y + h + 3} w={w * 1.05} />
    {[0.25, 0.75].map((k) => <path key={k} d={`M${x + w * k - 30} ${y - 14}h60l-12 20h-36z`} fill="url(#e-lip)" stroke="#161d26" />)}
    <rect x={x} y={y} width={w} height={h} rx={8} fill="url(#e-body)" stroke="#161d26" strokeWidth={1.4} /><path d={`M${x + 8} ${y + 3}h${w - 16}`} stroke="#fff" strokeOpacity={0.25} strokeWidth={2} />
    <rect x={x + 14} y={y + 14} width={w - 28} height={26} rx={4} fill="#0a0e13" stroke="#0b0f16" /><text x={x + w / 2} y={y + 31.6} textAnchor="middle" fontSize={14} fontWeight={700} fill="#7ee787" style={mono}>{name}</text>
    <Led x={x + 24} y={y + 58} r={5} color={check ? C.ok : "#4b5665"} /><text x={x + 38} y={y + 62.6} fontSize={13} fill={check ? "#d8f7e6" : "#aab4c1"}>{check ? "confronta le righe" : "non confronta"}</text>
    <rect x={x + w / 2 - 34} y={y + h - 4} width={68} height={9} rx={2} fill="#0a0e13" stroke="url(#e-lip)" strokeWidth={2} />
    {check && out > 0 && <g><path d={`M${x + w - 2} ${y + 50}h22v18`} stroke="url(#e-lip)" strokeWidth={9} fill="none" /></g>}
  </g>
);

// ---- il tipo di una colonna è la forma dell'incastro: tondo per i numeri, quadrato per i testi, a punta per le date ----------------------------------------
const SHAPE = { numero: "M0 -11a11 11 0 0 1 0 22z", testo: "M0 -11h12v22h-12z", data: "M0 -12l15 12l-15 12z" };
export const Peg = ({ x, y, kind, hole }) => <path transform={`translate(${x} ${y})`} d={SHAPE[kind]} fill={hole ? "#0b1017" : "url(#e-pegA)"} stroke={hole ? "#b67f1c" : "#1d3f66"} strokeWidth={1.4} />;
// Una colonna di qua e una di là. a, b: [nome, tipo] o niente. gap: quanto restano lontane. (x, y) in alto a sinistra, w larghezza di tutto
export function Joint({ x, y, w, a, b, h = 38 }) {
  const ok = a && b && a[1] === b[1], gap = ok ? 0 : 30, k = (w - 30) / 2, cy = y + h / 2, bx = x + k + (ok ? 15 : gap), plate = (px, fill, t, sx, anchor) => <g><rect x={px + 2} y={y + 4} width={k} height={h} rx={4} fill="#000" opacity={0.45} /><rect x={px} y={y} width={k} height={h} rx={4} fill={fill} stroke="#0b0f16" /><text x={sx} y={y + 16} textAnchor={anchor} fontSize={13} fontWeight={700} fill="#10151c" style={mono}>{t[0]}</text><text x={sx} y={y + 31} textAnchor={anchor} fontSize={13} fill="#26303c">{t[1]}</text></g>;
  const ax = ok ? x + 15 : x, none = (px) => <rect x={px} y={y} width={k} height={h} rx={4} fill="none" stroke={C.bad} strokeWidth={1.6} strokeDasharray="5 5" />;
  return <g>{ok && <Glow x={x + w / 2} y={cy} r={34} color={C.ok} opacity={0.4} />}{b ? <>{plate(bx, "url(#e-pegB)", b, bx + 24, "start")}<Peg x={bx - 0.5} y={cy} kind={a ? b[1] : b[1]} hole /></> : none(bx)}{a ? <>{plate(ax, "url(#e-pegA)", a, ax + 10, "start")}<Peg x={ax + k - 0.8} y={cy} kind={a[1]} /></> : none(ax)}</g>;
}

// ---- le query di una query composta, in colonna, con le graffe di chi si esegue prima ------------------------------------------------------------------------
export const Strip = ({ x, y, w, h = 40, name, list, tone }) => <g><rect x={x + 2} y={y + 4} width={w} height={h} rx={4} fill="#000" opacity={0.45} /><rect x={x} y={y} width={w} height={h} rx={4} fill="url(#q-card)" stroke="#8f8873" /><rect x={x} y={y} width={6} height={h} rx={2} fill={tone} /><text x={x + 15} y={y + 16.5} fontSize={13} fontWeight={700} fill="#1b2028">{name}</text><text x={x + 15} y={y + 33} fontSize={13} fill="#1b2028" style={mono}>{list}</text></g>;
export const Op = ({ x, y, text, w = text.length * 8.4 + 18, tone = "#7ee787" }) => <g><rect x={x} y={y - 12} width={w} height={24} rx={12} fill="#0a0e13" stroke={tone} strokeWidth={1.4} /><text x={x + w / 2} y={y + 4.7} textAnchor="middle" fontSize={13} fontWeight={700} fill={tone} style={mono}>{text}</text></g>;
export const Brace = ({ x, xb = x, col = x + 16, y0, y1, n, color = C.ok }) => <g><path d={`M${x} ${y0}H${col}V${y1}H${xb}`} stroke="#0b0f16" strokeWidth={6} fill="none" /><path d={`M${x} ${y0}H${col}V${y1}H${xb}`} stroke={color} strokeWidth={3} fill="none" /><circle cx={col} cy={(y0 + y1) / 2} r={12} fill={color} stroke="#0b0f16" strokeWidth={2} /><text x={col} y={(y0 + y1) / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill="#0b1017">{n}</text></g>;

export const GALLERY = {
  Hoops: [330, 230, (x) => <g transform={`translate(${x - 160} 0)`}><Hoops g={hoops(320, 122, 84)} lit={["ab"]} /></g>],
  Token: [220, 80, (x) => <><Token x={x - 50} y={40} text="Ada" /><Token x={x} y={40} text="Ivo" on /><Token x={x + 50} y={40} text="Lia" dim /></>],
  Card: [220, 70, (x) => <><Card x={x - 80} y={20} text="10" /><Card x={x - 20} y={20} text="11" tone={B} /><Card x={x + 40} y={20} text="" gone /></>],
  Tray: [260, 120, (x) => <><Tray x={x - 110} y={24} w={220} h={70} name="risultato" /><Card x={x - 90} y={48} text="10" /></>],
  Merger: [280, 140, (x) => <Merger x={x - 95} y={34} name="UNION" check out={1} />],
  Joint: [360, 150, (x) => <><Joint x={x - 160} y={14} w={320} a={["cust_id", "numero"]} b={["cust_id", "numero"]} /><Joint x={x - 160} y={62} w={320} a={["name", "testo"]} b={["birth_date", "data"]} /></>],
  Brace: [360, 170, (x) => <><Strip x={x - 160} y={14} w={230} name="Conti SAV e MM" list="1 2 3 4" tone={A} /><Op x={x - 140} y={74} text="UNION" /><Strip x={x - 160} y={96} w={230} name="Woburn" list="1 2 7 11" tone={B} /><Brace x={x + 78} y0={34} y1={116} n={1} /></>],
};
