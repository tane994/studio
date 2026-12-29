// Le cose nuove di questi esercizi: il noleggio di biciclette, gli scontrini, le tessere dei gruppi. Lo sportello e le monete vengono dalla teoria.
// Se non c'è scritto altro, x è il centro e y il pavimento.
import { memo } from "react";
import { C } from "base";
import { Glow, Label, Led, Materials, Shadow } from "kit";
import { Cross, Page, mono } from "objects";

export const DEFS = () => (
  <Materials id="b" fade={{ tyre: ["#2a313b", "#11161d"], wood: ["#c58f55", "#8a5a2c"], sign: ["#f3e4c4", "#d9c293"], slot: ["#6d7a89", "#3a4553"], gold: [["#a87a1f", "#f7dc7f 35%", "#e0b23c 60%", "#8f6414"], "x"], goldTop: ["#fbe9a6", "#dcae3c"] }} />
);

// kind: city (cestino), mtb (gomme grosse), ebike (batteria). w è la distanza da una ruota all'altra, più le ruote
export const Bike = memo(function Bike({ x, y, w = 130, color = C.ok, kind = "city", dim }) {
  const s = w / 130, r = 25, A = [-39, -r], B = [39, -r], P = [-7, -23], S = [-17, -58], H = [28, -62];
  const tube = (d, k = 5) => <><path d={d} stroke="#0008" strokeWidth={k + 1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={d} stroke={color} strokeWidth={k} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={dim ? 0.35 : 1}>
      <Shadow x={0} y={0} w={126} />
      {[A, B].map(([a, b], i) => <g key={i}><circle cx={a} cy={b} r={r - 3} fill="none" stroke="#1a2028" strokeWidth={kind === "mtb" ? 8 : 5} /><circle cx={a} cy={b} r={r - 6} fill="none" stroke="#c6cfda" strokeWidth={1.6} />{[0, 30, 60, 90, 120, 150].map((d) => <path key={d} d="M-18 0H18" transform={`translate(${a} ${b}) rotate(${d + 8})`} stroke="#aab4c1" strokeWidth={0.7} />)}<circle cx={a} cy={b} r={3.4} fill="url(#k-alu)" /></g>)}
      <path d={`M${A[0]} ${A[1] - 3}L${P[0]} ${P[1] - 8}M${A[0]} ${A[1] + 3}L${P[0]} ${P[1] + 8}`} stroke="#59636f" strokeWidth={1.6} />
      {tube(`M${A}L${P}L${S}Z`, 4)}{tube(`M${P}L26 -54L${S[0] + 1} -52`)}{tube(`M${H[0] - 3} -66L${B}`, 4.4)}
      {kind === "ebike" && <g transform="translate(9 -37) rotate(-43)"><rect x={-15} y={-6.5} width={30} height={13} rx={3.5} fill="#10151c" stroke="#7d8896" /><rect x={-11} y={-2.6} width={16} height={5} rx={1.5} fill={C.ok} /><Led x={10} y={0} r={1.7} /></g>}
      <circle cx={P[0]} cy={P[1]} r={8.5} fill="#2a313b" stroke="#aab4c1" strokeWidth={1.6} /><path d={`M${P[0] - 4} ${P[1] - 11}L${P[0] + 4} ${P[1] + 11}`} stroke="#cfd7e0" strokeWidth={2.8} strokeLinecap="round" /><path d={`M${P[0] - 10} ${P[1] - 12}h11M${P[0] - 1} ${P[1] + 12}h11`} stroke="#10151c" strokeWidth={3.6} strokeLinecap="round" />
      <path d={`M${S[0]} ${S[1]}L-19 -67`} stroke="#c6cfda" strokeWidth={3} /><path d="M-33 -69q14 -6 26 0q-8 5 -26 0z" fill="#10151c" stroke="#59636f" />
      <path d={`M25 -66L23 -76q2 -5 ${kind === "mtb" ? "12 -3" : "-10 -4"}`} stroke="#c6cfda" strokeWidth={3} fill="none" strokeLinecap="round" />
      {kind === "city" && <g><path d="M31 -78h25l-4 19H35z" fill="url(#b-wood)" stroke="#5f3d1c" /><path d="M33 -72h21M34 -66h18M39 -78l1 19M47 -78v19" stroke="#5f3d1c" strokeWidth={1} /></g>}
    </g>
  );
});
export const Rack = ({ x, y, w = 260 }) => <g><Shadow x={x} y={y + 1} w={w * 1.02} h={12} /><rect x={x - w / 2} y={y - 7} width={w} height={7} rx={3} fill="url(#b-slot)" stroke="#8c98a8" strokeWidth={0.8} />{Array.from({ length: Math.round(w / 26) }, (_, i) => <path key={i} d={`M${x - w / 2 + 14 + i * 26} ${y - 5}v-15q0 -5 5 -5t5 5v15`} fill="none" stroke="#8c98a8" strokeWidth={2.4} />)}</g>;
export const HireSign = ({ x, y, h = 130, text = "Noleggio" }) => <g><Shadow x={x} y={y} w={44} /><rect x={x - 3} y={y - h} width={6} height={h} fill="url(#b-wood)" /><g transform={`translate(${x} ${y - h + 4})`}><rect x={-49} y={2} width={98} height={34} rx={5} fill="#000" opacity={0.35} /><rect x={-50} y={-1} width={100} height={34} rx={5} fill="url(#b-sign)" stroke="#7b5426" strokeWidth={1.6} /><text y={21} textAnchor="middle" fontSize={14.5} fontWeight={700} fill="#3b2410">{text}</text></g></g>;

// Uno scontrino: carta stretta con il bordo strappato. (x, y) è il centro
export const Receipt = ({ x, y, w = 92, h = 74, head, lines, hot, gone }) => {
  const l = x - w / 2, t = y - h / 2, n = 9, d = w / n, teeth = Array.from({ length: n }, () => `l${-d / 2} 5l${-d / 2} -5`).join("");
  return <g opacity={gone ? 0.28 : 1}><path d={`M${l + 2} ${t + 4}h${w}v${h}${teeth}z`} fill="#000" opacity={0.4} /><path d={`M${l} ${t}h${w}v${h}${teeth}z`} fill={hot ? "#fff3d6" : "#fbfaf5"} stroke={hot ? C.cache : "#b9b5a6"} strokeWidth={hot ? 2 : 1} />{head && <text x={x} y={t + 17} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2330" style={mono}>{head}</text>}{lines.map((s, i) => <text key={i} x={x} y={t + (head ? 36 : 28) + i * 19} textAnchor="middle" fontSize={13} fontWeight={i === lines.length - 1 ? 700 : 400} fill="#1b2330" style={mono}>{s}</text>)}</g>;
};
export const Pile = ({ x, y, n, w = 34, dim, hot, color = C.cache }) => {
  const k = Math.max(1, Math.round(n)), t = 5;
  return <g opacity={dim ? 0.4 : 1}>{hot && <Glow x={x} y={y - (k * t) / 2} r={34 + k * 2} color={color} opacity={0.55} />}<Shadow x={x} y={y} w={w * 1.4} />{Array.from({ length: k }, (_, i) => <g key={i}><path d={`M${x - w / 2} ${y - i * t - 4}v${-t + 1}h${w}v${t - 1}a${w / 2} 4.6 0 0 1 ${-w} 0z`} fill="url(#b-gold)" stroke="#7d5712" strokeWidth={0.7} /><ellipse cx={x} cy={y - i * t - 3 - t} rx={w / 2} ry={4.6} fill="url(#b-goldTop)" stroke="#7d5712" strokeWidth={0.7} /></g>)}</g>;
};

// ---- le tessere dei gruppi: 168 per 92, senza testo ----------------------------------------------------------------------------
const Lines = ({ x, y, w = 60, n = 4, h = 13, tone = "#58a6ff", mark = () => null, cut }) => <g><rect x={x + 2} y={y + 3} width={w} height={n * h + 10} rx={2} fill="#000" opacity={0.4} /><rect x={x} y={y} width={w} height={n * h + 10} rx={2} fill="#f6f8fa" /><rect x={x} y={y} width={w} height={9} rx={2} fill={tone} />{Array.from({ length: n }, (_, i) => <g key={i}>{mark(i) && <rect x={x + 1} y={y + 10 + i * h} width={w - 2} height={h - 1} fill={mark(i)} />}<rect x={x + 6} y={y + 14 + i * h} width={(cut || w) * 0.34} height={3.6} rx={1.8} fill="#7d8896" />{!cut && <rect x={x + w * 0.54} y={y + 14 + i * h} width={w * 0.34} height={3.6} rx={1.8} fill="#aeb7c2" />}</g>)}</g>;
const Socket = ({ x, y, c }) => <g><rect x={x - 25} y={y - 22} width={50} height={44} rx={7} fill="url(#k-steel)" stroke="#7d8896" /><rect x={x - 16} y={y - 13} width={32} height={26} rx={5} fill="#0a0e13" stroke={c} strokeWidth={1.6} />{[-7, 7].map((d) => <circle key={d} cx={x + d} cy={y} r={3} fill="#000" stroke="#7d8896" />)}</g>;
export const Unplugged = () => <g><path d="M8 66C30 66 30 46 52 46" stroke="#0b0f16" strokeWidth={9} fill="none" /><path d="M8 66C30 66 30 46 52 46" stroke="#7d8896" strokeWidth={6} fill="none" /><rect x={50} y={35} width={24} height={22} rx={4} fill={C.client} stroke="#0b0f16" /><path d="M74 41h9M74 51h9" stroke="#d7dee7" strokeWidth={3.4} strokeLinecap="round" /><Socket x={134} y={46} c={C.bad} /></g>;
export const Refused = () => <g><Page x={70} y={47} w={74} h={62} color={C.cache} lines={[]} /><path d="M42 36h44M42 46h56M42 56h36" stroke="#9aa5b1" strokeWidth={4} strokeLinecap="round" /><g transform="rotate(-12 114 52)"><circle cx={114} cy={52} r={24} fill="#fdfcf8" stroke="#c43d34" strokeWidth={3.4} /><Cross x={114} y={52} r={10} color="#c43d34" /></g></g>;
export const Ran = () => <g><path d="M14 46H58" stroke={C.ok} strokeWidth={5} strokeLinecap="round" /><path d="M50 35L62 46L50 57" stroke={C.ok} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /><Lines x={78} y={12} w={76} n={4} tone={C.ok} /></g>;
export const BySelect = () => <g><Lines x={20} y={14} w={70} tone={C.server} /><path d="M57 6V82" stroke={C.server} strokeWidth={2.4} strokeDasharray="5 4" /><path d="M96 46H112M106 39l7 7l-7 7" stroke="#9aa5b1" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /><Lines x={120} y={14} w={30} cut={56} tone={C.server} /></g>;
export const ByWhere = () => <g><Lines x={20} y={14} w={60} tone={C.bad} mark={(i) => i % 2 && "#f7b4ad"} /><path d="M88 46H104M98 39l7 7l-7 7" stroke="#9aa5b1" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /><Lines x={112} y={27} w={46} n={2} tone={C.bad} /></g>;
export const ByOrder = () => <g>{[[24, 26], [44, 44], [64, 16]].map(([x, h]) => <rect key={x} x={x - 8} y={76 - h} width={16} height={h} rx={2} fill="#7d8896" />)}<path d="M80 50H94M88 43l7 7l-7 7" stroke="#9aa5b1" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />{[[112, 44], [132, 26], [152, 16]].map(([x, h]) => <rect key={x} x={x - 8} y={76 - h} width={16} height={h} rx={2} fill={C.client} />)}<path d="M12 78H160" stroke="#ffffff30" /></g>;

export const GALLERY = {
  Bike: [460, 140, (x, y) => <><Bike x={x - 150} y={y} color="#3f9bd8" kind="city" /><Bike x={x} y={y} color="#d9643a" kind="mtb" /><Bike x={x + 150} y={y} color="#34a37a" kind="ebike" /></>],
  Shop: [360, 180, (x, y) => <><Rack x={x + 30} y={y} w={230} /><Bike x={x + 30} y={y} color="#3f9bd8" /><HireSign x={x - 120} y={y} /></>],
  Receipt: [260, 130, (x) => <><Receipt x={x - 60} y={60} head="n. 1" lines={["5 giugno", "40.00"]} /><Receipt x={x + 60} y={60} lines={["5 giugno", "40.00"]} hot /></>],
  Pile: [220, 130, (x, y) => <><Pile x={x - 50} y={y} n={4} /><Pile x={x} y={y} n={12} hot /><Pile x={x + 50} y={y} n={7} dim /></>],
  ...Object.fromEntries([["Unplugged", <Unplugged />], ["Refused", <Refused />], ["Ran", <Ran />], ["BySelect", <BySelect />], ["ByWhere", <ByWhere />], ["ByOrder", <ByOrder />]].map(([n, el]) => [n, [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}>{el}</g>]])),
};
