// Gli oggetti del capitolo 8 che il kit non ha. Persone, scrivanie e macina vengono dal capitolo 6; il resto è di questo capitolo.
// Come nel kit: (x, y) è il punto d'appoggio, la luce viene da in alto a sinistra.
import { memo } from "react";
import { C, clamp, lerp } from "base";
import { Glow, Label, Led, Shadow } from "kit";

const pts = (...p) => p.map((q) => q.join(",")).join(" ");
const pick = (seed, n) => Math.abs(Math.floor(Math.sin(seed * 127.1 + 11.7) * 43758.5)) % n;
export const mono = { fontFamily: '"JetBrains Mono",monospace' };
export const Land = memo(function Land({ map, x = 0, y = 0, w, areas = {} }) {
  const k = w / map.w;
  return (
    <svg x={x} y={y} width={w} height={map.h * k} overflow="hidden">
      <rect width="100%" height="100%" fill="url(#k-sea)" />
      <g transform={`scale(${k})`} strokeLinejoin="round">
        <path d={map.grid} fill="none" stroke="#fff" strokeOpacity=".05" vectorEffect="non-scaling-stroke" />
        <path d={map.land} fill="none" stroke="#1d4a75" strokeOpacity=".35" strokeWidth={7} vectorEffect="non-scaling-stroke" />
        <path d={map.land} fill="#2a3645" fillRule="evenodd" stroke="#4d5f75" strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
        <path d={map.borders} fill="none" stroke="#121a24" strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
        {Object.entries(areas).map(([id, color]) => <path key={id} d={map.areas[id]} fill={color} fillOpacity=".38" stroke={color} strokeWidth={1.2} fillRule="evenodd" vectorEffect="non-scaling-stroke" />)}
      </g>
    </svg>
  );
}, (a, b) => a.map === b.map && a.w === b.w && a.x === b.x && a.y === b.y);
export const spot = (map, id, { x = 0, y = 0, w }) => { const [a, b] = map.at[id]; return [x + (a * w) / map.w, y + (b * w) / map.w]; };
export const onRoute = (map, id, f, { x = 0, y = 0, w }) => {
  const p = map.routes[id].points, i = Math.max(0, Math.min(1, f)) * (p.length - 1), j = Math.min(p.length - 2, Math.floor(i)), k = w / map.w, g = i - j;
  return [x + (p[j][0] + (p[j + 1][0] - p[j][0]) * g) * k, y + (p[j][1] + (p[j + 1][1] - p[j][1]) * g) * k];
};
export const routePath = (map, id, { x = 0, y = 0, w }) => "M" + map.routes[id].points.map(([a, b]) => `${x + (a * w) / map.w} ${y + (b * w) / map.w}`).join("L");
export const Defs3 = memo(() => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
      <linearGradient id="t-kraft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d3b07c" /><stop offset="1" stopColor="#a98252" /></linearGradient>
      <linearGradient id="t-pcb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c7a55" /><stop offset="1" stopColor="#164630" /></linearGradient>
      <linearGradient id="t-chip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a313b" /><stop offset="1" stopColor="#0c1016" /></linearGradient>
      <linearGradient id="t-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7dc82" /><stop offset="1" stopColor="#b3862c" /></linearGradient>
      <linearGradient id="t-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".42" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <linearGradient id="t-tape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe169" /><stop offset="1" stopColor="#e0b42c" /></linearGradient>
      <linearGradient id="t-rock" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7d7467" /><stop offset=".55" stopColor="#5d564c" /><stop offset="1" stopColor="#3b372f" /></linearGradient>
      <linearGradient id="t-van" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbfcfd" /><stop offset="1" stopColor="#c3ccd6" /></linearGradient>
      <linearGradient id="t-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#343b45" /><stop offset="1" stopColor="#1d222a" /></linearGradient>
      <linearGradient id="t-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9713c" /><stop offset="1" stopColor="#744a22" /></linearGradient>
      <linearGradient id="t-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#41604a" /><stop offset="1" stopColor="#1d2f25" /></linearGradient>
      <pattern id="t-brick" width="28" height="16" patternUnits="userSpaceOnUse"><rect width="28" height="16" fill="#5e2f25" /><rect x="0.8" y="0.8" width="26.4" height="6.4" rx="0.8" fill="#a9523d" /><rect x="-13.2" y="8.8" width="26.4" height="6.4" rx="0.8" fill="#964632" /><rect x="14.8" y="8.8" width="26.4" height="6.4" rx="0.8" fill="#b15a43" /></pattern>
    </defs>
  </svg>
));
export const Person = memo(function Person({ x, y, h = 70, skin = "#e8b58f", hair = "#4a2f1d", shirt = C.client, pants = "#35445a", long, armL = 18, armR = 18, flip = 1, half }) {
  const r = h * 0.12, top = y - h + r, sh = top + r * 1.25, hip = y - h * 0.4, a = h * 0.3, limb = h * 0.075, X = (d) => x + d * flip;
  const hand = (deg, s) => { const g = (deg * Math.PI) / 180; return [X(s * (h * 0.13 + a * Math.sin(g))), sh + h * 0.06 + a * Math.cos(g)]; };
  const [lx, ly] = hand(armL, -1), [rx, ry] = hand(armR, 1);
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {!half && <><Shadow x={x} y={y} w={h * 0.5} h={h * 0.07} /><path d={`M${X(-h * 0.055)} ${hip}L${X(-h * 0.075)} ${y - h * 0.03}M${X(h * 0.055)} ${hip}L${X(h * 0.075)} ${y - h * 0.03}`} stroke={pants} strokeWidth={h * 0.095} fill="none" /><path d={`M${X(-h * 0.075)} ${y - h * 0.018}h${flip * -h * 0.035}M${X(h * 0.075)} ${y - h * 0.018}h${flip * h * 0.035}`} stroke="#11161d" strokeWidth={h * 0.05} /></>}
      {long && <path d={`M${X(-r * 0.95)} ${top}q${flip * -r * 0.35} ${r * 1.6} ${flip * r * 0.1} ${r * 2}h${flip * r * 1.7}q${flip * r * 0.4} ${-r * 0.5} ${flip * r * 0.1} ${-r * 2}z`} fill={hair} />}
      <path d={`M${X(-h * 0.13)} ${sh + h * 0.05}L${lx} ${ly}`} stroke={shirt} strokeWidth={limb} fill="none" /><path d={`M${X(h * 0.13)} ${sh + h * 0.05}L${rx} ${ry}`} stroke={shirt} strokeWidth={limb} fill="none" />
      <circle cx={lx} cy={ly} r={limb * 0.55} fill={skin} /><circle cx={rx} cy={ry} r={limb * 0.55} fill={skin} />
      <path d={`M${X(-h * 0.14)} ${sh + h * 0.03}q0 ${-h * 0.045} ${flip * h * 0.05} ${-h * 0.045}h${flip * h * 0.18}q${flip * h * 0.05} 0 ${flip * h * 0.05} ${h * 0.045}L${X(h * 0.115)} ${hip + h * 0.02}H${X(-h * 0.115)}z`} fill={shirt} />
      <path d={`M${X(-h * 0.14)} ${sh + h * 0.03}q0 ${-h * 0.045} ${flip * h * 0.05} ${-h * 0.045}h${flip * h * 0.06}L${X(-h * 0.06)} ${hip + h * 0.02}H${X(-h * 0.115)}z`} fill="#fff" opacity={0.14} />
      <rect x={x - h * 0.03} y={top + r * 0.7} width={h * 0.06} height={r * 0.7} fill={skin} />
      <circle cx={x} cy={top} r={r} fill={skin} />
      <path d={`M${x - r * 1.04} ${top + r * 0.05}a${r * 1.04} ${r * 1.06} 0 0 1 ${r * 2.08} 0q${-r * 0.5} ${-r * 0.62} ${-r * 1.1} ${-r * 0.55}q${-r * 0.6} ${r * 0.02} ${-r * 0.98} ${r * 0.55}z`} fill={hair} />
      {h > 46 && <><circle cx={x - r * 0.36} cy={top + r * 0.14} r={r * 0.1} fill="#1b1410" /><circle cx={x + r * 0.36} cy={top + r * 0.14} r={r * 0.1} fill="#1b1410" /><path d={`M${x - r * 0.3} ${top + r * 0.48}q${r * 0.3} ${r * 0.26} ${r * 0.6} 0`} stroke="#8a4a36" strokeWidth={r * 0.1} fill="none" /></>}
    </g>
  );
});
export function Bubble({ x, y, lines, side = 1, color = "#f6f8fa", ink = "#0b0f16", size = 14, gap = 12, w: wide }) {
  const list = [].concat(lines), w = wide || Math.max(...list.map((s) => s.length)) * size * 0.56 + 22, h = list.length * (size + 4) + 14, l = side > 0 ? x + gap : x - gap - w, t = y - h - 4;
  return (
    <g>
      <path d={side > 0 ? `M${x} ${y}L${l + 14} ${t + h - 8}h14z` : `M${x} ${y}L${l + w - 14} ${t + h - 8}h-14z`} fill={color} />
      <rect x={l} y={t} width={w} height={h} rx={9} fill={color} />
      {list.map((s, i) => <text key={i} x={l + w / 2} y={t + 7 + (i + 1) * (size + 4) - 4} textAnchor="middle" fontSize={size} fontWeight={600} fill={ink}>{s}</text>)}
    </g>
  );
}
export const Cross = ({ x, y, r = 9, color = C.bad }) => <path d={`M${x - r} ${y - r}l${2 * r} ${2 * r}m0 ${-2 * r}l${-2 * r} ${2 * r}`} stroke={color} strokeWidth={3.4} strokeLinecap="round" />;
export const Check = ({ x, y, r = 9, color = C.ok }) => <path d={`M${x - r} ${y}l${r * 0.7} ${r * 0.8}l${r * 1.3} ${-r * 1.7}`} stroke={color} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
export const Clock = ({ x, y, r = 16, f = 0, color = C.cache, on = true }) => {
  const g = f * 2 * Math.PI - Math.PI / 2, big = f > 0.5 ? 1 : 0;
  return (
    <g opacity={on ? 1 : 0.4}>
      <rect x={x - r * 0.16} y={y - r * 1.36} width={r * 0.32} height={r * 0.3} fill="#8b98a8" /><circle cx={x} cy={y} r={r} fill="#f6f8fa" stroke="#59636f" strokeWidth={r * 0.14} />
      {f > 0 && (f >= 0.999 ? <circle cx={x} cy={y} r={r * 0.78} fill={color} opacity={0.85} /> : <path d={`M${x} ${y}V${y - r * 0.78}A${r * 0.78} ${r * 0.78} 0 ${big} 1 ${x + r * 0.78 * Math.cos(g)} ${y + r * 0.78 * Math.sin(g)}z`} fill={color} opacity={0.85} />)}
      <path d={`M${x} ${y}L${x + r * 0.7 * Math.cos(g)} ${y + r * 0.7 * Math.sin(g)}`} stroke="#0b0f16" strokeWidth={r * 0.13} strokeLinecap="round" />
    </g>
  );
};
export const Van = memo(({ x, y, w = 70, flip = 1, color = C.client }) => {
  const h = w * 0.5, X = (f) => x + (f - 0.5) * w * flip;
  return (
    <g>
      <Shadow x={x} y={y + 1} w={w * 1.1} />
      <path d={`M${X(0)} ${y - h * 0.16}V${y - h * 0.94}Q${X(0)} ${y - h} ${X(0.03)} ${y - h}H${X(0.66)}V${y - h * 0.86}H${X(0.8)}L${X(0.93)} ${y - h * 0.52}L${X(1)} ${y - h * 0.44}V${y - h * 0.16}z`} fill="url(#t-van)" stroke="#59636f" strokeWidth={0.8} />
      <path d={`M${X(0.69)} ${y - h * 0.8}H${X(0.785)}L${X(0.89)} ${y - h * 0.52}H${X(0.69)}z`} fill="url(#k-dark)" stroke="#59636f" strokeWidth={0.6} />
      <rect x={Math.min(X(0), X(0.66))} y={y - h * 0.4} width={w * 0.66} height={h * 0.12} fill={color} />
      <g transform={`translate(${X(0.32)} ${y - h * 0.68})`}><rect x={-w * 0.09} y={-w * 0.055} width={w * 0.18} height={w * 0.115} rx={1} fill="none" stroke={color} strokeWidth={w * 0.022} /><path d={`M${-w * 0.09} ${-w * 0.05}l${w * 0.09} ${w * 0.065}l${w * 0.09} ${-w * 0.065}`} fill="none" stroke={color} strokeWidth={w * 0.022} /></g>
      {[0.2, 0.8].map((f) => <g key={f}><circle cx={X(f)} cy={y - h * 0.15} r={w * 0.085} fill="#11161d" /><circle cx={X(f)} cy={y - h * 0.15} r={w * 0.04} fill="#9aa5b3" /></g>)}
      <circle cx={X(0.98)} cy={y - h * 0.34} r={w * 0.02} fill="#ffe9a8" />
    </g>
  );
});
export const Desk = memo(({ x, y, w = 200, h = 26 }) => <g><rect x={x - w / 2} y={y} width={w} height={6} rx={2} fill="url(#t-wood)" stroke="#4a2f17" strokeWidth={0.8} /><rect x={x - w / 2 + 8} y={y + 6} width={5} height={h - 6} fill="#5a3a1e" /><rect x={x + w / 2 - 13} y={y + 6} width={5} height={h - 6} fill="#5a3a1e" /></g>);
export const Screen = memo(({ x, y, w = 58 }) => { const h = w * 0.62; return <g><rect x={x - w * 0.16} y={y - 4} width={w * 0.32} height={4} rx={1} fill="#59636f" /><rect x={x - 2.5} y={y - 11} width={5} height={8} fill="#59636f" /><rect x={x - w / 2} y={y - 10 - h} width={w} height={h} rx={3} fill="url(#k-black)" stroke="#8b949e" strokeWidth={0.8} /><rect x={x - w / 2 + 3} y={y - 7 - h} width={w - 6} height={h - 6} fill="#10233b" /><path d={`M${x - w * 0.36} ${y - 14 - h * 0.62}h${w * 0.4}M${x - w * 0.36} ${y - 14 - h * 0.42}h${w * 0.55}M${x - w * 0.36} ${y - 14 - h * 0.22}h${w * 0.3}`} stroke="#3d6ea5" strokeWidth={2} /></g>; });
const cog = (cx, cy, r, n, turn) => `M${Array.from({ length: n * 4 }, (_, i) => { const a = turn + (i / (n * 4)) * Math.PI * 2, q = i % 4 < 2 ? r : r * 0.76; return `${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`; }).join("L")}z`;
export function HashMill({ x, y, h = 84, turn = 0, ticket, paper = 1 }) {
  const b = h * 0.5, bw = h * 1.05, t = y - b, tw = ticket ? ticket.length * 9.2 + 18 : 0;
  return (
    <g>
      <Shadow x={x} y={y + 1} w={bw * 1.3} h={9} />
      {ticket && paper > 0 && <g><rect x={x + bw / 2 - 4} y={t + b * 0.3} width={(tw + 8) * paper} height={27} fill="#f6f8fa" stroke="#8b949e" strokeWidth={0.8} />{paper >= 1 && <><path d={`M${x + bw / 2 + tw + 4} ${t + b * 0.3}l-4 4.5l4 4.5l-4 4.5l4 4.5l-4 4.5l4 4.5`} fill="none" stroke="#0b0f16" strokeWidth={2.5} /><text x={x + bw / 2 + 2 + tw / 2} y={t + b * 0.3 + 19} textAnchor="middle" fontSize={15} fontWeight={700} fill="#7c2d12" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{ticket}</text></>}</g>}
      <path d={`M${x - h * 0.46} ${y - h}h${h * 0.92}L${x + h * 0.15} ${t + 2}h${-h * 0.3}z`} fill="url(#k-alu)" stroke="#2b323c" /><ellipse cx={x} cy={y - h} rx={h * 0.46} ry={h * 0.075} fill="#1b2129" stroke="#c3cbd5" strokeWidth={1.4} />
      <rect x={x - bw / 2} y={t} width={bw} height={b} rx={5} fill="url(#k-alu)" stroke="#2b323c" /><rect x={x - bw * 0.36} y={t + b * 0.16} width={bw * 0.72} height={b * 0.68} rx={4} fill="#0b0f16" stroke="#59636f" />
      <path d={cog(x - bw * 0.15, y - b / 2, b * 0.3, 8, turn)} fill="#8b949e" /><circle cx={x - bw * 0.15} cy={y - b / 2} r={b * 0.09} fill="#0b0f16" /><path d={cog(x + bw * 0.155, y - b / 2, b * 0.3, 8, -turn + 0.2)} fill="#c98a2b" /><circle cx={x + bw * 0.155} cy={y - b / 2} r={b * 0.09} fill="#0b0f16" />
      <rect x={x + bw / 2 - 5} y={t + b * 0.22} width={7} height={35} rx={2} fill="#2b323c" />
    </g>
  );
}
export const Globe = memo(({ x, y, r = 24, color = C.client }) => (
  <g fill="none" stroke="#bfe1ff" strokeWidth={1}>
    <circle cx={x} cy={y} r={r} fill="url(#k-hall)" stroke={color} strokeWidth={1.8} /><ellipse cx={x} cy={y} rx={r * 0.42} ry={r} opacity={0.6} /><path d={`M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}M${x - r * 0.87} ${y - r * 0.5}h${r * 1.74}M${x - r * 0.87} ${y + r * 0.5}h${r * 1.74}`} opacity={0.6} />
  </g>
));

// ---- materiali di questo capitolo ---------------------------------------------------------------------------
export const Defs8 = memo(() => (
  <><Defs3 /><svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
      <radialGradient id="q-brass" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#fbe7a6" /><stop offset=".45" stopColor="#d9ab4c" /><stop offset="1" stopColor="#8a6120" /></radialGradient>
      <radialGradient id="q-copper" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#f3c19b" /><stop offset=".5" stopColor="#c07a4b" /><stop offset="1" stopColor="#6f3f22" /></radialGradient>
      <linearGradient id="q-bronze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9a679" /><stop offset="1" stopColor="#80502b" /></linearGradient>
      <linearGradient id="q-case" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a30" /><stop offset=".12" stopColor="#6d4423" /><stop offset="1" stopColor="#47290f" /></linearGradient>
      <linearGradient id="q-parch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#ece2c6" /></linearGradient>
      <linearGradient id="q-cipher" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#33404f" /><stop offset="1" stopColor="#1f2935" /></linearGradient>
      <linearGradient id="q-lead" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dfe5ec" /><stop offset="1" stopColor="#8e99a6" /></linearGradient>
      <linearGradient id="q-safe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#65727f" /><stop offset="1" stopColor="#333d48" /></linearGradient>
      <pattern id="q-noise" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="none" /><rect width="3" height="9" fill="#fff" opacity=".04" /></pattern>
    </defs>
  </svg></>
));

// ---- i tre della storia: Alice, Bob e Trudy, sempre gli stessi ---------------------------------------------------
export const INK = { alice: "#a78bfa", bob: "#58a6ff", trudy: "#f87171", ca: "#f5c451" };
const BODY = { alice: { shirt: "#7f63cf", hair: "#5a3520", skin: "#dca27a", long: true }, bob: { shirt: "#3d86d8", hair: "#6a4427", skin: "#ecbd98" }, trudy: { shirt: "#8e2b31", hair: "#8e2b31", skin: "#d8a586", pants: "#20242c" } };
export const Who = memo(function Who({ id, x, y, h = 84, flip = 1, armL = 14, armR = 14, name, half }) {
  const r = h * 0.12, top = y - h + r;
  return (
    <g>
      <Shadow x={x} y={y} w={h * 0.6} h={h * 0.07} />
      {id === "alice" && <path d={`M${x - r * 1.12} ${top}Q${x - r * 1.35} ${top + r * 2.1} ${x - r * 1.18} ${top + r * 2.75}Q${x} ${top + r * 3.05} ${x + r * 1.18} ${top + r * 2.75}Q${x + r * 1.35} ${top + r * 2.1} ${x + r * 1.12} ${top}Q${x + r * 0.9} ${top - r * 1.22} ${x} ${top - r * 1.2}Q${x - r * 0.9} ${top - r * 1.22} ${x - r * 1.12} ${top}z`} fill="#4a2a19" />}
      {id === "trudy" && <path d={`M${x - r * 1.5} ${top + r * 1.7}Q${x - r * 1.75} ${top - r * 1.25} ${x} ${top - r * 1.42}Q${x + r * 1.75} ${top - r * 1.25} ${x + r * 1.5} ${top + r * 1.7}z`} fill="#6b1f25" stroke="#3f1014" strokeWidth={1} />}
      <Person x={x} y={y} h={h} flip={flip} armL={armL} armR={armR} half={half} {...BODY[id]} />
      {id === "bob" && h > 46 && <g fill="none" stroke="#1b2430" strokeWidth={r * 0.11}><circle cx={x - r * 0.38} cy={top + r * 0.14} r={r * 0.27} /><circle cx={x + r * 0.38} cy={top + r * 0.14} r={r * 0.27} /><path d={`M${x - r * 0.11} ${top + r * 0.12}h${r * 0.22}`} /></g>}
      {name !== undefined && <Label x={x} y={y + 18} color={INK[id]} bold>{name || id[0].toUpperCase() + id.slice(1)}</Label>}
    </g>
  );
});

// ---- chiavi. Il segno nella testa è quello del libro: + pubblica, − privata, = la stessa per tutti e due -------------
export function KeyArt({ x, y, w = 64, kind = "sym", color = C.client, rot = 0, seed = 1, opacity = 1 }) {
  const r = w * 0.2, a = -w / 2, metal = { priv: "url(#t-gold)", pub: "url(#k-alu)", sym: "url(#q-bronze)" }[kind], s = w * 0.05, teeth = [0, 1, 2, 3].map((i) => 0.55 + 0.45 * (pick(seed * 7 + i * 3 + 1, 4) / 3));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={opacity}>
      <path d={`M${a + 2 * r - 1} ${-s}H${w / 2 - s}l${s} ${s}l${-s} ${s}${teeth.map((t, i) => { const X = w / 2 - s - i * w * 0.085; return `H${X}v${w * 0.1 * t}h${-w * 0.05}v${-w * 0.1 * t}`; }).join("")}H${a + 2 * r - 1}z`} fill={metal} stroke="#2b2416" strokeWidth={0.8} strokeLinejoin="round" />
      <rect x={a + 2 * r + w * 0.02} y={-s * 1.7} width={w * 0.045} height={s * 3.4} rx={1} fill={metal} stroke="#2b2416" strokeWidth={0.7} />
      <circle cx={a + r} cy={0} r={r} fill={metal} stroke="#2b2416" strokeWidth={0.9} /><circle cx={a + r} cy={0} r={r * 0.68} fill={color} stroke="#0b0f16" strokeWidth={0.8} />
      <g transform={`rotate(${-rot} ${a + r} 0)`} stroke="#0b0f16" strokeWidth={Math.max(1.6, w * 0.036)} strokeLinecap="round">{kind === "sym" ? <path d={`M${a + r * 0.66} ${-r * 0.17}h${r * 0.68}m0 ${r * 0.34}h${-r * 0.68}`} /> : <path d={`M${a + r * 0.64} 0h${r * 0.72}${kind === "pub" ? `M${a + r} ${-r * 0.36}v${r * 0.72}` : ""}`} />}</g>
    </g>
  );
}

// Una macchina per cifrare: cassa di legno, lampadine, e la feritoia per la chiave in alto. (x, y) è la base, in mezzo
export function CipherBox({ x, y, w = 132, label = "AES", run = 0, keyKind, keyColor, keySeed, keyIn = 1, tint = C.cache }) {
  const h = w * 0.6, l = x - w / 2, t = y - h, n = 8, on = run > 0 && run < 1, beat = Math.floor(run * 14);
  return (
    <g>
      <Shadow x={x} y={y + 1} w={w * 1.2} />
      {keyKind && <KeyArt x={x} y={t - w * 0.13 - (1 - keyIn) * w * 0.24} w={w * 0.44} kind={keyKind} color={keyColor} seed={keySeed} rot={90} />}
      <rect x={l - w * 0.05} y={y - h * 0.42} width={w * 0.07} height={h * 0.24} rx={2} fill="#1b2129" /><rect x={l + w * 0.98} y={y - h * 0.42} width={w * 0.07} height={h * 0.24} rx={2} fill="#1b2129" />
      <rect x={l} y={t} width={w} height={h} rx={w * 0.04} fill="url(#q-case)" stroke="#2a170a" strokeWidth={1.2} /><rect x={l + w * 0.05} y={t + h * 0.09} width={w * 0.9} height={h * 0.82} rx={w * 0.025} fill="#14181e" stroke="#05080c" />
      <rect x={x - w * 0.09} y={t - 3} width={w * 0.18} height={6} rx={2} fill="url(#t-gold)" stroke="#2b2416" strokeWidth={0.8} />
      {[0, 1, 2].map((row) => Array.from({ length: n - (row === 1 ? 1 : 0) }, (_, i) => { const lit = on && pick(beat * 13 + row * 9 + i, 5) === 0, cx = l + w * (0.125 + (row === 1 ? 0.05 : 0)) + (i * w * 0.75) / (n - 1), cy = t + h * (0.22 + row * 0.155); return <g key={`${row}${i}`}>{lit && <Glow x={cx} y={cy} r={w * 0.07} color={tint} />}<circle cx={cx} cy={cy} r={w * 0.026} fill={lit ? "#ffe9a8" : "#333c47"} stroke="#59636f" strokeWidth={0.6} /></g>; }))}
      <rect x={x - w * 0.27} y={t + h * 0.65} width={w * 0.54} height={h * 0.2} rx={2} fill="#d9ab4c" stroke="#5e4212" strokeWidth={0.8} /><text x={x} y={t + h * 0.65 + h * 0.1 + 4.8} textAnchor="middle" fontSize={Math.max(13, w * 0.1)} fontWeight={700} fill="#2a1c06" letterSpacing={0.6}>{label}</text>
    </g>
  );
}

// ---- fogli. (x, y) è il centro ----------------------------------------------------------------------------------------
// kind: plain, si legge; cipher, testo cifrato; parch, documento
export function Sheet({ x, y, w = 150, h, lines = [], kind = "plain", size = 13, head, color, opacity = 1, tilt = 0, foot, center, tones = {} }) {
  const lh = size + 5, H = h || lines.length * lh + 20 + (head ? 16 : 0), l = x - w / 2, t = y - H / 2, c = kind === "cipher", ink = c ? "#c5d2e0" : "#1b2430", fold = Math.min(13, w * 0.12);
  return (
    <g opacity={opacity} transform={tilt ? `rotate(${tilt} ${x} ${y})` : undefined} aria-hidden={tilt ? true : undefined}>
      <path d={`M${l + 3} ${t + 4}h${w - fold}l${fold} ${fold}v${H - fold}h${-w}z`} fill="#000" opacity={0.35} />
      <path d={`M${l} ${t}h${w - fold}l${fold} ${fold}v${H - fold}h${-w}z`} fill={c ? "url(#q-cipher)" : kind === "parch" ? "url(#q-parch)" : "url(#k-paper)"} stroke={c ? "#8b98a8" : "#59636f"} strokeWidth={0.9} />{c && <path d={`M${l} ${t}h${w - fold}l${fold} ${fold}v${H - fold}h${-w}z`} fill="url(#q-noise)" />}
      <path d={`M${l + w - fold} ${t}v${fold}h${fold}z`} fill={c ? "#5b6a7a" : "#aeb8c2"} stroke="#59636f" strokeWidth={0.6} />
      {color && <rect x={l} y={t} width={w - fold} height={4} fill={color} />}
      {head && <text x={l + 10} y={t + 19} fontSize={13} fontWeight={600} fill={c ? "#8b98a8" : "#5b6776"}>{head}</text>}
      {lines.map((s, i) => <text key={i} x={center ? x : l + 10} y={t + (head ? 20 : 7) + (i + 1) * lh - 1} textAnchor={center ? "middle" : undefined} fontSize={size} fontWeight={tones[i] ? 700 : 500} fill={tones[i] || ink} style={mono} xmlSpace="preserve">{s}</text>)}
      {foot}
    </g>
  );
}

// Ceralacca: la firma digitale. Il colore è quello di chi ha firmato
export const Seal = ({ x, y, r = 15, color = "#b3261e", broken, letter, ribbon }) => (
  <g>
    {ribbon && <path d={`M${x - r * 0.5} ${y + r * 0.5}l${-r * 0.45} ${r * 1.75}l${r * 0.55} ${-r * 0.35}l${r * 0.35} ${r * 0.5}l${r * 0.2} ${-r * 1.9}zM${x + r * 0.5} ${y + r * 0.5}l${r * 0.45} ${r * 1.75}l${-r * 0.55} ${-r * 0.35}l${-r * 0.35} ${r * 0.5}l${-r * 0.2} ${-r * 1.9}z`} fill={color} stroke="#0b0f16" strokeWidth={0.7} opacity={0.92} />}
    <path d={`M${Array.from({ length: 14 }, (_, i) => { const g = (i / 14) * Math.PI * 2, q = r * (i % 2 ? 1.07 : 0.95); return `${(x + q * Math.cos(g)).toFixed(1)} ${(y + q * Math.sin(g)).toFixed(1)}`; }).join("L")}z`} fill={color} stroke="#0b0f16" strokeWidth={0.8} strokeLinejoin="round" /><circle cx={x} cy={y} r={r * 0.7} fill="#0002" stroke="#fff" strokeOpacity={0.35} strokeWidth={1} />
    {letter && <text x={x} y={y + r * 0.34} textAnchor="middle" fontSize={Math.max(13, r * 0.95)} fontWeight={700} fill="#fff">{letter}</text>}
    {broken && <><path d={`M${x - r * 0.2} ${y - r * 1.1}l${r * 0.35} ${r * 0.65}l${-r * 0.45} ${r * 0.5}l${r * 0.5} ${r * 1.05}`} fill="none" stroke="#0b0f16" strokeWidth={r * 0.2} /><path d={`M${x - r * 0.2} ${y - r * 1.1}l${r * 0.35} ${r * 0.65}l${-r * 0.45} ${r * 0.5}l${r * 0.5} ${r * 1.05}`} fill="none" stroke="#f6f8fa" strokeWidth={r * 0.06} /></>}
  </g>
);

export const Padlock = ({ x, y, h = 34, open, color = C.ok, sign }) => {
  const w = h * 0.78, b = h * 0.58, t = y - b;
  return (
    <g>
      <path d={`M${x - w * 0.29} ${t + 2}V${t - h * 0.16}a${w * 0.29} ${h * 0.27} 0 0 1 ${w * 0.58} 0${open ? "v" + h * 0.02 : `V${t + 2}`}`} transform={open ? `rotate(-24 ${x - w * 0.29} ${t})` : undefined} fill="none" stroke="#aab4c1" strokeWidth={h * 0.115} strokeLinecap="round" />
      <rect x={x - w / 2} y={t} width={w} height={b} rx={h * 0.09} fill={color} stroke="#0b0f16" strokeWidth={0.9} /><rect x={x - w / 2} y={t} width={w} height={b * 0.35} rx={h * 0.09} fill="#fff" opacity={0.2} />
      {sign ? <text x={x} y={t + b * 0.72} textAnchor="middle" fontSize={b * 0.72} fontWeight={700} fill="#0b0f16">{sign}</text> : <><circle cx={x} cy={t + b * 0.42} r={h * 0.075} fill="#0b0f16" /><path d={`M${x} ${t + b * 0.42}v${b * 0.28}`} stroke="#0b0f16" strokeWidth={h * 0.06} /></>}
    </g>
  );
};

// ---- lettere di piombo e bit ---------------------------------------------------------------------------------------------
export const Type = memo(({ x, y, s = 22, c, tone, dim }) => (
  <g opacity={dim ? 0.45 : 1}><rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={2.5} fill={tone || "url(#q-lead)"} stroke="#0b0f16" strokeWidth={0.8} /><path d={`M${x - s / 2 + 1.4} ${y + s / 2 - 1.4}V${y - s / 2 + 1.4}H${x + s / 2 - 1.4}`} fill="none" stroke="#fff" strokeOpacity={0.5} />
    <text x={x} y={y + s * 0.26} textAnchor="middle" fontSize={Math.max(13, s * 0.72)} fontWeight={700} fill="#10151c" style={mono}>{c}</text></g>
));
// Una fila di bit come tasti illuminati: acceso vale 1
export const Bits = ({ x, y, bits, s = 24, gap = 3, color = C.client, hot, center = true }) => { const w = bits.length * (s + gap) - gap, l = center ? x - w / 2 : x; return <g>{[...bits].map((b, i) => <g key={i}>{+b === 1 && <Glow x={l + i * (s + gap) + s / 2} y={y} r={s * 0.85} color={color} opacity={0.55} />}<rect x={l + i * (s + gap)} y={y - s / 2} width={s} height={s} rx={4} fill={+b === 1 ? color : "#1a222c"} stroke={hot ? "#fff" : +b === 1 ? "#0b0f16" : "#4b5665"} strokeWidth={hot ? 1.8 : 1} />{s >= 17 && <text x={l + i * (s + gap) + s / 2} y={y + 5} textAnchor="middle" fontSize={Math.max(13, s * 0.6)} fontWeight={700} fill={+b === 1 ? "#0b0f16" : "#aab4c1"} style={mono}>{b}</text>}</g>)}</g>; };
export const Plus = ({ x, y, r = 12, color = "#f6f8fa" }) => <g><circle cx={x} cy={y} r={r} fill="#0b0f16" stroke={color} strokeWidth={2} /><path d={`M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`} stroke={color} strokeWidth={2} /></g>;

// Il disco cifrante: fuori l'alfabeto in chiaro, dentro quello cifrato, girato di k posti. hot: la lettera che si sta leggendo
const ABC = "abcdefghijklmnopqrstuvwxyz";
export function Disc({ x, y, r = 110, k = 3, hot, small, color = C.cache }) {
  const step = 360 / 26, ring = (R, turn, size, fill) => [...ABC].map((c, i) => { const g = ((i * step + turn - 90) * Math.PI) / 180; return <text key={c} transform={`translate(${(x + R * Math.cos(g)).toFixed(1)} ${(y + R * Math.sin(g)).toFixed(1)}) rotate(${(i * step + turn).toFixed(1)})`} y={size * 0.34} textAnchor="middle" fontSize={size} fontWeight={700} fill={fill} style={mono}>{c}</text>; }), fs = Math.max(13, r * 0.135);
  const wedge = (g0, g1, a, b) => { const P = (g, R) => `${(x + R * Math.cos(((g - 90) * Math.PI) / 180)).toFixed(1)} ${(y + R * Math.sin(((g - 90) * Math.PI) / 180)).toFixed(1)}`; return `M${P(g0, a)}L${P(g0, b)}A${b} ${b} 0 0 1 ${P(g1, b)}L${P(g1, a)}A${a} ${a} 0 0 0 ${P(g0, a)}z`; };
  return (
    <g>
      <ellipse cx={x + r * 0.05} cy={y + r * 0.09} rx={r * 1.04} ry={r * 1.03} fill="#000" opacity={0.4} />
      <circle cx={x} cy={y} r={r} fill="url(#q-brass)" stroke="#4a330d" strokeWidth={1.4} /><circle cx={x} cy={y} r={r * 0.73} fill="url(#q-copper)" stroke="#3c200e" strokeWidth={1.4} />
      {Array.from({ length: 26 }, (_, i) => { const g = (((i + 0.5) * step - 90) * Math.PI) / 180, c = Math.cos(g), s = Math.sin(g); return <path key={i} d={`M${x + r * 0.74 * c} ${y + r * 0.74 * s}L${x + r * 0.985 * c} ${y + r * 0.985 * s}`} stroke="#4a330d" strokeWidth={0.7} opacity={0.6} />; })}
      <g transform={`rotate(${-k * step} ${x} ${y})`}>{Array.from({ length: 26 }, (_, i) => { const g = (((i + 0.5) * step - 90) * Math.PI) / 180, c = Math.cos(g), s = Math.sin(g); return <path key={i} d={`M${x + r * 0.47 * c} ${y + r * 0.47 * s}L${x + r * 0.72 * c} ${y + r * 0.72 * s}`} stroke="#3c200e" strokeWidth={0.7} opacity={0.6} />; })}</g>
      {hot >= 0 && <path d={wedge((hot - 0.5) * step, (hot + 0.5) * step, r * 0.47, r * 0.985)} fill="#fff" fillOpacity={0.5} stroke="#fff" strokeWidth={1.6} />}
      {!small && <g aria-hidden="true">{ring(r * 0.86, 0, fs, "#2a1c06")}{ring(r * 0.6, -k * step, fs * 0.92 < 13 ? 13 : fs * 0.92, "#2b1206")}</g>}
      <circle cx={x} cy={y} r={r * 0.46} fill="url(#q-brass)" stroke="#4a330d" /><circle cx={x} cy={y} r={r * 0.33} fill="#14181e" stroke="#4a330d" /><text x={x} y={y + r * 0.1} textAnchor="middle" fontSize={Math.max(14, r * 0.26)} fontWeight={700} fill={color === C.cache ? "#ffd88a" : color}>{k}</text>
    </g>
  );
}

// ---- in rete -------------------------------------------------------------------------------------------------------------------
// La pinza di Trudy: si chiude su un cavo e ne copia il traffico. (x, y) è il punto del cavo
export const Tap = ({ x, y, w = 30, color = C.bad }) => <g><rect x={x - w / 2} y={y - w * 0.3} width={w} height={w * 0.6} rx={3} fill="url(#k-steel)" stroke={color} strokeWidth={1.4} /><Led x={x - w * 0.24} y={y} color={color} blink={1} r={1.6} /><rect x={x - w * 0.04} y={y - w * 0.12} width={w * 0.38} height={w * 0.24} rx={1.5} fill="#0b0f16" /></g>;

// Una cassa d'acciaio con dentro dei dati: chiusa da una serratura, che ha il colore di chi la può aprire
export function Strongbox({ x, y, w = 90, h = w * 0.68, color = C.cache, open = 0, children }) {
  const l = x - w / 2, t = y - h;
  return (
    <g>
      <Shadow x={x} y={y + 1} w={w * 1.2} />
      <rect x={l} y={t} width={w} height={h} rx={4} fill="url(#q-safe)" stroke="#0b0f16" strokeWidth={1.2} /><rect x={l + w * 0.07} y={t + h * 0.1} width={w * 0.86} height={h * 0.8} rx={3} fill={open ? "#0b1016" : "#3d4854"} stroke="#1a2029" />
      {open ? children : <><circle cx={x} cy={t + h / 2} r={h * 0.25} fill="url(#k-steel)" stroke="#0b0f16" />{[0, 60, 120].map((a) => <path key={a} d={`M${x - h * 0.2} ${t + h / 2}h${h * 0.4}`} transform={`rotate(${a} ${x} ${t + h / 2})`} stroke="#aab4c1" strokeWidth={2} strokeLinecap="round" />)}<circle cx={x} cy={t + h / 2} r={h * 0.1} fill={color} stroke="#0b0f16" /></>}
      {[[0.035, 0.05], [0.965, 0.05], [0.035, 0.95], [0.965, 0.95]].map(([a, b]) => <circle key={`${a}${b}`} cx={l + w * a} cy={t + h * b} r={1.6} fill="#aab4c1" />)}
    </g>
  );
}

// La bottega di Alice (o la sua imitazione). sign: l'insegna
export const Shop = memo(({ x, y, w = 120, sign = "Alice", color = "#7f63cf", goods = "bottle" }) => {
  const h = w * 0.72, l = x - w / 2, t = y - h, n = 6;
  return (
    <g>
      <Shadow x={x} y={y} w={w * 1.2} /><rect x={l} y={t} width={w} height={h} fill="url(#k-plaster)" stroke="#2b323c" /><rect x={l} y={t} width={w} height={h * 0.23} fill="#1b2430" /><text x={x} y={t + h * 0.115 + 5} textAnchor="middle" fontSize={Math.max(13, w * 0.115)} fontWeight={700} fill="#ffe6b0">{sign}</text>
      <rect x={l + w * 0.06} y={t + h * 0.42} width={w * 0.52} height={h * 0.46} fill="#ffe6b0" stroke="#4a3a1c" strokeWidth={1.4} /><rect x={l + w * 0.67} y={t + h * 0.42} width={w * 0.25} height={h * 0.58} fill="#3c2a1a" stroke="#241608" /><rect x={l + w * 0.7} y={t + h * 0.47} width={w * 0.19} height={h * 0.25} fill="#ffe6b0" /><circle cx={l + w * 0.71} cy={t + h * 0.8} r={1.8} fill="#facc15" />
      {goods === "bottle" ? [0.14, 0.28, 0.42].map((f, i) => <Bottle key={f} x={l + w * (f + 0.03)} y={t + h * 0.87} h={h * 0.34} color={["#a78bfa", "#f472b6", "#58a6ff"][i]} />) : <Pizza x={l + w * 0.32} y={t + h * 0.66} r={h * 0.18} />}
      {Array.from({ length: n }, (_, i) => <path key={i} d={`M${l + (i * w) / n} ${t + h * 0.23}h${w / n}v${h * 0.13}q${-w / n / 2} ${h * 0.09} ${-w / n} 0z`} fill={i % 2 ? "#f6f8fa" : color} stroke="#0b0f16" strokeWidth={0.6} />)}
    </g>
  );
});
export const Bottle = ({ x, y, h = 30, color = "#a78bfa" }) => <g><rect x={x - h * 0.1} y={y - h} width={h * 0.2} height={h * 0.2} rx={1} fill="url(#t-gold)" /><rect x={x - h * 0.06} y={y - h * 0.82} width={h * 0.12} height={h * 0.1} fill="#dbe7f3" /><rect x={x - h * 0.24} y={y - h * 0.74} width={h * 0.48} height={h * 0.74} rx={h * 0.07} fill="#e9f1fa" stroke="#5b6776" strokeWidth={0.8} /><rect x={x - h * 0.19} y={y - h * 0.48} width={h * 0.38} height={h * 0.43} rx={h * 0.04} fill={color} opacity={0.85} /></g>;
export const Pizza = ({ x, y, r = 16 }) => <g><circle cx={x} cy={y} r={r} fill="#d99a4e" stroke="#7c4a1a" strokeWidth={1} /><circle cx={x} cy={y} r={r * 0.82} fill="#e8553b" /><circle cx={x} cy={y} r={r * 0.76} fill="#ffd879" opacity={0.75} />{[[-0.3, -0.25], [0.28, -0.32], [0.05, 0.12], [-0.38, 0.3], [0.4, 0.28]].map(([a, b], i) => <circle key={i} cx={x + a * r} cy={y + b * r} r={r * 0.15} fill="#b3261e" />)}</g>;
