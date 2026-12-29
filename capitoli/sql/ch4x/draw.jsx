// Il noleggio di biciclette viene dagli esercizi del capitolo 3; righello, lista, stampino, scatola e luci dalla teoria del capitolo 4. Qui di nuovo ci sono gli armadietti.
// Se non c'è scritto altro, x è il centro e y il pavimento.
import { memo } from "react";
import { C } from "base";
import { Glow, Label, Led, Materials, Shadow } from "kit";
import { mono } from "objects";
import { DEFS as Filters, Crate, Limit, Plate, Roll, Ruler } from "../ch4/draw.jsx";

export const DEFS = () => <><Filters /><Materials id="b" fade={{ wood: ["#c58f55", "#8a5a2c"], slot: ["#6d7a89", "#3a4553"], door: ["#5b87b0", "#33536f"], doorOn: ["#4fbf93", "#28775a"] }} /></>;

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

// Un armadietto con il suo numero, che è un'etichetta e non una quantità
export const Locker = ({ x, y, w = 58, h = 92, code, on, dim }) => <g opacity={dim ? 0.4 : 1}>{on && <Glow x={x} y={y - h / 2} r={w} color={C.ok} opacity={0.5} />}<Shadow x={x} y={y} w={w * 1.1} /><rect x={x - w / 2} y={y - h} width={w} height={h} rx={3} fill={`url(#b-door${on ? "On" : ""})`} stroke="#0b0f16" strokeWidth={1.4} />{[0, 1, 2].map((i) => <path key={i} d={`M${x - w * 0.28} ${y - h + 34 + i * 6}h${w * 0.56}`} stroke="#0b0f16" strokeOpacity={0.55} strokeWidth={2} />)}<rect x={x - w / 2 + 5} y={y - h + 7} width={w - 10} height={20} rx={2} fill="url(#o-paper)" /><text x={x} y={y - h + 22} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1b2028" style={mono}>{code}</text><circle cx={x + w / 2 - 9} cy={y - h * 0.36} r={3.4} fill="url(#o-brass)" stroke="#5c3a1e" /></g>;

// Le etichette dei gruppi, 112 per 92
export const ByRange = () => <g><Ruler x0={26} x1={92} y={56} h={22} marks={[0, 1, 2, 3, 4].map((i) => [26 + i * 16.5, ""])} /><Limit x={42} y={56} h={38} closed /><Limit x={76} y={56} h={38} side={-1} color={C.cache} /></g>;
export const ByList = () => <g transform="translate(20 6) scale(.62)"><Roll x={0} y={4} w={118} title="solo" items={[["CHK", true], ["SAV", true]]} /></g>;
export const ByShape = () => <g><Plate x={8} y={26} w={28} h={40} ch="_" /><Plate x={36} y={26} w={28} h={40} ch="a" mood="on" /><Plate x={64} y={26} w={42} h={40} ch="%" /></g>;
export const ByNull = () => <g transform="translate(56 84) scale(.86)"><Crate x={0} y={0} w={84} h={52} name="null" value={null} on /></g>;

export const GALLERY = {
  Bike: [520, 130, (x, y) => <>{["city", "mtb", "ebike"].map((k, i) => <Bike key={k} x={x - 160 + i * 160} y={y} kind={k} color={["#3f9bd8", "#d9643a", "#34a37a"][i]} />)}</>],
  Rack: [300, 60, (x, y) => <Rack x={x} y={y} />],
  Locker: [220, 130, (x, y) => <><Locker x={x - 66} y={y} code="2" on /><Locker x={x} y={y} code="100" /><Locker x={x + 66} y={y} code="9" dim /></>],
  Groups: [480, 110, (x) => <>{[ByRange, ByList, ByShape, ByNull].map((G, i) => <g key={i} transform={`translate(${x - 236 + i * 120} 8)`}><G /></g>)}</>],
};
