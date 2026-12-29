// Gli oggetti del capitolo 1 che il kit non ha. Persone, fumetti, carte e orologio vengono dai capitoli 3 e 8; il resto è di questo capitolo.
// Come nel kit: (x, y) è il punto d'appoggio, la luce viene da in alto a sinistra.
import { memo } from "react";
import { C, calm, clamp, lerp } from "base";
import { Cable, Glow, Label, Led, Photo, Scene, Shadow } from "kit";

const pts = (...p) => p.map((q) => q.join(",")).join(" ");
const pick = (seed, n) => Math.abs(Math.floor(Math.sin(seed * 127.1 + 11.7) * 43758.5)) % n;
export const mono = { fontFamily: '"JetBrains Mono",monospace' };
// Un colore per ogni ritardo, uguale in tutte le figure del capitolo
export const TONE = { proc: C.server, queue: C.cache, trans: C.client, prop: C.ok, lost: C.bad };
export const NAME = { proc: "elaborazione", queue: "coda", trans: "trasmissione", prop: "propagazione" };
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

// ---- materiali di questo capitolo -------------------------------------------------------------------------------
export const Defs1 = memo(() => (
  <>
    <Defs3 />
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <linearGradient id="u-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1122" /><stop offset=".62" stopColor="#16243f" /><stop offset="1" stopColor="#2b3b57" /></linearGradient>
        <linearGradient id="u-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a4a67" /><stop offset="1" stopColor="#25324a" /></linearGradient>
        <linearGradient id="u-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e2a3d" /><stop offset="1" stopColor="#121a27" /></linearGradient>
        <linearGradient id="u-asphalt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a313b" /><stop offset="1" stopColor="#1a1f27" /></linearGradient>
        <linearGradient id="u-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fd2ff" stopOpacity=".34" /><stop offset=".3" stopColor="#5a86b0" stopOpacity=".12" /><stop offset=".75" stopColor="#3c5f82" stopOpacity=".16" /><stop offset="1" stopColor="#9fd2ff" stopOpacity=".3" /></linearGradient>
        <linearGradient id="u-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6db8ff" /><stop offset=".12" stopColor="#3f8fe0" /><stop offset="1" stopColor="#1c558f" /></linearGradient>
        <linearGradient id="u-spill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd27a" /><stop offset=".12" stopColor="#e09a2a" /><stop offset="1" stopColor="#93590d" /></linearGradient>
        <linearGradient id="u-booth" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#dfe5ec" /><stop offset="1" stopColor="#98a3b1" /></linearGradient>
        <radialGradient id="u-globe" cx=".36" cy=".32" r=".78"><stop offset="0" stopColor="#1f5f9e" /><stop offset=".6" stopColor="#123a66" /><stop offset="1" stopColor="#071527" /></radialGradient>
        <radialGradient id="u-shade" cx=".34" cy=".3" r=".8"><stop offset="0" stopColor="#fff" stopOpacity=".14" /><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".62" /></radialGradient>
        <radialGradient id="u-air"><stop offset=".9" stopColor="#7cc4ff" stopOpacity="0" /><stop offset=".935" stopColor="#7cc4ff" stopOpacity=".42" /><stop offset="1" stopColor="#7cc4ff" stopOpacity="0" /></radialGradient>
        <linearGradient id="u-solar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4f86d8" /><stop offset="1" stopColor="#1b3468" /></linearGradient>
        <pattern id="u-pcb" width="26" height="22" patternUnits="userSpaceOnUse"><rect width="26" height="22" fill="#123c2b" /><path d="M0 6h9l4 4h13M0 17h15l4 -4h7" stroke="#1f5b42" strokeWidth="1" fill="none" /><circle cx="9" cy="6" r="1.5" fill="#2f7a5a" /><circle cx="19" cy="13" r="1.5" fill="#2f7a5a" /></pattern>
        <pattern id="u-mesh" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#ffffff14" strokeWidth="1" /></pattern>
      </defs>
    </svg>
  </>
));

// ---- pacchetti e bit ---------------------------------------------------------------------------------------------
// Un pacchetto: la testa con l'indirizzo davanti, i dati dietro. (x, y) è il centro, e va verso destra.
export const Pkt = memo(function Pkt({ x, y, w = 46, color = C.client, n, seed = 1, slice, dim, opacity = 1, flip = 1 }) {
  const h = w * 0.62, head = w * (String(n ?? "").length === 2 ? 0.36 : 0.27), l = x - w / 2, t = y - h / 2, dx = flip > 0 ? l + 2 : l + head + 1, dw = w - head - 3, hx = flip > 0 ? l + w - head : l, fine = w >= 26;
  return (
    <g opacity={opacity}>
      <rect x={l} y={t} width={w} height={h} rx={Math.min(3, w * 0.08)} fill={dim ? "#aeb8c4" : "#f6f8fa"} stroke="#0b0f16" strokeWidth={1} />
      {fine && !dim ? <svg x={dx} y={t + 2} width={dw} height={h - 4} overflow="hidden"><Photo x={slice === undefined ? 0 : -slice * dw} y={0} w={slice === undefined ? dw : dw * 4} h={h - 4} seed={seed} /></svg> : fine ? [0.3, 0.52, 0.74].map((f, i) => <rect key={f} x={dx + 2} y={t + h * f - 1} width={dw * [0.8, 0.62, 0.74][i]} height={Math.max(1.2, h * 0.07)} fill="#7d8896" />) : null}
      <rect x={hx} y={t} width={head} height={h} rx={Math.min(3, w * 0.08)} fill={color} />
      {n !== undefined && w >= 38 ? <text x={hx + head / 2} y={y + 4.7} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0b0f16" aria-hidden="true">{n}</text> : fine && [0.32, 0.5, 0.68].map((f) => <rect key={f} x={hx + head * 0.24} y={t + h * f - 1} width={head * 0.52} height={1.6} fill="#0b0f16" opacity={0.7} />)}
    </g>
  );
});

// Fibra vista da vicino: un tubo di vetro, e dentro la luce fra due punti (da 0 a 1). dense: quanto sono fitti i lampi
export function Glass({ x0, x1, y0, y1 = y0, r = 9, color = C.client, from, to, dense = 1, dim }) {
  const vertical = Math.abs(y1 - y0) > Math.abs(x1 - x0), at = (f) => [lerp(x0, x1, f), lerp(y0, y1, f)], [ax, ay] = at(clamp(from ?? 0)), [bx, by] = at(clamp(to ?? 0)), lit = to !== undefined && to > (from ?? 0) + 1e-4 && to > 0 && (from ?? 0) < 1;
  const dash = [7, 4, 2.5, 4, 7, 9, 2.5, 4, 2.5, 9].map((v) => Math.max(0.8, v / dense)).join(" ");
  return (
    <g>
      {vertical ? <rect x={x0 - r} y={Math.min(y0, y1)} width={2 * r} height={Math.abs(y1 - y0)} rx={2} fill="#0d1a2a" stroke="#4d6f93" strokeWidth={1} /> : <><rect x={Math.min(x0, x1)} y={y0 - r} width={Math.abs(x1 - x0)} height={2 * r} rx={2} fill="#0d1a2a" /><rect x={Math.min(x0, x1)} y={y0 - r} width={Math.abs(x1 - x0)} height={2 * r} rx={2} fill="url(#u-glass)" stroke="#4d6f93" strokeWidth={1} /></>}
      <path d={`M${x0} ${y0}L${x1} ${y1}`} stroke={dim ? "#24384e" : "#2c4a68"} strokeWidth={r * 0.7} />
      {lit && <><path d={`M${ax} ${ay}L${bx} ${by}`} stroke={color} strokeWidth={r * 1.7} opacity={0.24} strokeLinecap="round" /><path d={`M${ax} ${ay}L${bx} ${by}`} stroke="#eaf4ff" strokeWidth={r * 0.62} strokeDasharray={dash} /><path d={`M${ax} ${ay}L${bx} ${by}`} stroke={color} strokeWidth={r * 0.62} strokeDasharray={dash} opacity={0.55} /></>}
    </g>
  );
}

// La memoria di un router: una scheda con dei posti, ognuno tiene un pacchetto. cells: null oppure { color, n, seed, dim }
// I pacchetti escono da destra, quindi il primo della fila è l'ultimo posto.
export function Slots({ x, y, w = 260, cells, h = 58, label, tight }) {
  const l = x - w / 2, t = y - h, cw = (w - 16) / cells.length, pw = Math.min(cw - 4, (h - 24) / 0.62);
  return (
    <g>
      <Shadow x={x} y={y + 1} w={w * 1.04} h={9} />
      <rect x={l} y={t} width={w} height={h - 6} rx={3} fill="url(#t-pcb)" stroke="#0a1f15" />
      {Array.from({ length: Math.floor((w - 12) / 5) }, (_, i) => <rect key={i} x={l + 6 + i * 5} y={y - 9} width={3} height={8} fill="url(#t-gold)" />)}
      {cells.map((c, i) => (
        <g key={i}>
          <rect x={l + 8 + i * cw + 1.5} y={t + 6} width={cw - 3} height={h - 21} rx={2} fill="#0a0f16" stroke="#3f8a68" strokeWidth={0.9} />
          {c && (tight || pw < 14 ? <rect x={l + 8 + i * cw + 3} y={t + 8} width={Math.max(2, cw - 6)} height={h - 25} rx={1.5} fill={c.color} /> : <Pkt x={l + 8 + (i + 0.5) * cw} y={t + 6 + (h - 21) / 2} w={pw} color={c.color} n={c.n} seed={c.seed} dim={c.dim} />)}
        </g>
      ))}
      {label && <Label x={x} y={t - 8}>{label}</Label>}
    </g>
  );
}

// Un chip con le zampette, e quello che c'è scritto sopra
export function Chip({ x, y, w = 80, h = 52, on, color = TONE.proc, children }) {
  const l = x - w / 2, t = y - h / 2, n = Math.floor((w - 8) / 9);
  return (
    <g>
      {on && <Glow x={x} y={y} r={w * 0.95} color={color} opacity={0.75} />}
      {Array.from({ length: n }, (_, i) => <g key={i}><rect x={l + 6 + i * ((w - 12) / n)} y={t - 5} width={4} height={6} fill="#c9ced6" /><rect x={l + 6 + i * ((w - 12) / n)} y={t + h - 1} width={4} height={6} fill="#c9ced6" /></g>)}
      <rect x={l} y={t} width={w} height={h} rx={4} fill="url(#t-chip)" stroke={on ? color : "#4b5665"} strokeWidth={on ? 1.8 : 1} /><circle cx={l + 7} cy={t + 7} r={2} fill="#4b5665" />
      {children}
    </g>
  );
}

// Il trasmettitore ottico infilato nella porta: da qui la luce entra nella fibra. (x, y) è il centro della bocca, a destra
export const Laser = memo(function Laser({ x, y, w = 62, h = 30, on, color = TONE.trans, down }) {
  return (
    <g transform={down ? `rotate(90 ${x} ${y})` : undefined}>
      <rect x={x - w} y={y - h / 2} width={w} height={h} rx={2.5} fill="url(#k-alu)" stroke="#59636f" /><rect x={x - w + 5} y={y - h / 2 + 5} width={w * 0.42} height={h - 10} rx={1.5} fill="#1b222b" /><rect x={x - w + 8} y={y - h / 2 + 8} width={w * 0.42 - 6} height={3} fill="#4b5665" />
      <rect x={x - w * 0.34} y={y - h * 0.34} width={w * 0.34} height={h * 0.68} fill="#8b98a8" /><rect x={x - w * 0.12} y={y - h * 0.24} width={w * 0.12} height={h * 0.48} fill="#0b0f16" />
      {on && <Glow x={x} y={y} r={h * 0.95} color={color} />}
      <circle cx={x - w * 0.06} cy={y} r={3} fill={on ? "#fff" : "#39434f"} />
    </g>
  );
});

// ---- il tempo ---------------------------------------------------------------------------------------------------
// Una barra fatta di tempi: parts [[secondi, colore, nome], ...]
export function Bar({ x, y, w, h = 16, parts, total, back = true }) {
  let at = x;
  return <g>{back && <rect x={x} y={y} width={w} height={h} rx={3} fill="#1b222b" />}{parts.map(([v, color], i) => { const s = (w * v) / total, l = at; at += s; return s > 0.05 ? <rect key={i} x={l} y={y} width={Math.max(1.2, s)} height={h} rx={s > 6 ? 2 : 0} fill={color} /> : null; })}</g>;
}

// ---- autostrada ---------------------------------------------------------------------------------------------------
export const Car = memo(function Car({ x, y, w = 30, color = "#58a6ff", lights = true }) {
  const h = w * 0.4, l = x - w / 2;
  return (
    <g>
      <ellipse cx={x} cy={y + 0.5} rx={w * 0.52} ry={w * 0.05} fill="#000" opacity={0.5} />
      {lights && <polygon points={pts([l + w, y - h * 0.46], [l + w * 1.7, y - h * 0.72], [l + w * 1.7, y + h * 0.04])} fill="#ffe9a8" opacity={0.16} />}
      <path d={`M${l} ${y - h * 0.2}V${y - h * 0.52}Q${l} ${y - h * 0.62} ${l + w * 0.07} ${y - h * 0.63}L${l + w * 0.2} ${y - h * 0.68}L${l + w * 0.32} ${y - h * 0.97}Q${l + w * 0.34} ${y - h} ${l + w * 0.38} ${y - h}H${l + w * 0.6}Q${l + w * 0.65} ${y - h} ${l + w * 0.68} ${y - h * 0.95}L${l + w * 0.79} ${y - h * 0.66}L${l + w * 0.95} ${y - h * 0.56}Q${l + w} ${y - h * 0.53} ${l + w} ${y - h * 0.44}V${y - h * 0.2}z`} fill={color} stroke="#0b0f16" strokeWidth={0.8} />
      <path d={`M${l + w * 0.25} ${y - h * 0.67}L${l + w * 0.345} ${y - h * 0.91}H${l + w * 0.47}V${y - h * 0.67}zM${l + w * 0.51} ${y - h * 0.67}V${y - h * 0.91}H${l + w * 0.62}L${l + w * 0.73} ${y - h * 0.67}z`} fill="#152436" />
      <path d={`M${l + w * 0.04} ${y - h * 0.5}H${l + w * 0.94}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={0.8} />
      {[0.2, 0.8].map((f) => <g key={f}><circle cx={l + w * f} cy={y - h * 0.17} r={h * 0.2} fill="#0b0f16" /><circle cx={l + w * f} cy={y - h * 0.17} r={h * 0.09} fill="#9aa5b3" /></g>)}
      <circle cx={l + w * 0.97} cy={y - h * 0.44} r={w * 0.028} fill="#fff3c4" /><circle cx={l + w * 0.02} cy={y - h * 0.44} r={w * 0.025} fill="#ff5d5d" />
    </g>
  );
});

// Notte, stelle e montagne. ground: dove comincia la terra
export const Night = memo(function Night({ w, h, ground, moon = 0.86, seed = 3 }) {
  const ridge = (base, a, n, s) => { const p = Array.from({ length: n + 1 }, (_, i) => [(-20 + (i * (w + 40)) / n).toFixed(1), (base - a * (0.25 + (0.75 * pick(s + i * 3, 100)) / 100) * (i % 2 ? 1 : 0.45)).toFixed(1)]); return `M-20 ${ground}L${p.map((q) => q.join(" ")).join("L")}L${w + 20} ${ground}z`; };
  return (
    <g>
      <rect width={w} height={h} fill="url(#u-night)" />
      {Array.from({ length: Math.round(w / 14) }, (_, i) => <circle key={i} cx={(pick(seed + i, 997) / 997) * w} cy={(pick(seed * 7 + i, 991) / 991) * ground * 0.6} r={0.5 + (pick(i, 10) / 10) * 0.8} fill="#fff" opacity={0.35 + (pick(i * 3, 10) / 10) * 0.5} />)}
      <circle cx={w * moon} cy={ground * 0.24} r={11} fill="#f4efdc" /><circle cx={w * moon + 5} cy={ground * 0.24 - 3} r={10} fill="#131f36" />
      <path d={ridge(ground - 18, ground * 0.46, Math.max(9, Math.round(w / 62)), 5)} fill="url(#u-far)" /><path d={ridge(ground - 4, ground * 0.24, Math.max(7, Math.round(w / 88)), 9)} fill="url(#u-near)" />
    </g>
  );
});

// Un casello: la cabina, la tettoia con il semaforo, la sbarra. open: 0 giù, 1 su. (x, y) è il punto della sbarra sulla strada
export function Toll({ x, y, s = 1, open = 0, name, busy }) {
  const g = (-78 * clamp(open) * Math.PI) / 180, L = 34 * s;
  return (
    <g>
      <rect x={x - 6 * s} y={y - 84 * s} width={7 * s} height={78 * s} fill="#6b7685" /><rect x={x - 46 * s} y={y - 92 * s} width={92 * s} height={12 * s} rx={2} fill="url(#k-alu)" stroke="#59636f" /><rect x={x - 46 * s} y={y - 82 * s} width={92 * s} height={3 * s} fill="#2f3945" />
      <rect x={x + 14 * s} y={y - 79 * s} width={18 * s} height={12 * s} rx={2} fill="#0b0f16" />{open > 0.4 ? <path d={`M${x + 18 * s} ${y - 73 * s}h${10 * s}m${-4 * s} ${-3 * s}l${4 * s} ${3 * s}l${-4 * s} ${3 * s}`} stroke={C.ok} strokeWidth={2 * s} fill="none" /> : <path d={`M${x + 19 * s} ${y - 76 * s}l${8 * s} ${6 * s}m0 ${-6 * s}l${-8 * s} ${6 * s}`} stroke={C.bad} strokeWidth={2 * s} />}
      <rect x={x - 38 * s} y={y - 50 * s} width={26 * s} height={43 * s} rx={2} fill="url(#u-booth)" stroke="#59636f" /><rect x={x - 34 * s} y={y - 45 * s} width={18 * s} height={17 * s} fill="url(#k-night)" /><circle cx={x - 25 * s} cy={y - 35 * s} r={3.4 * s} fill="#6b4433" /><path d={`M${x - 31 * s} ${y - 28 * s}q${6 * s} ${-5 * s} ${12 * s} 0z`} fill="#35445a" />{busy && <Glow x={x - 25 * s} y={y - 36 * s} r={22 * s} color="#fff" opacity={0.35} />}
      <rect x={x + 1 * s} y={y - 22 * s} width={7 * s} height={20 * s} fill="#c9a227" stroke="#5c4a10" strokeWidth={0.7} />
      <path d={`M${x + 4.5 * s} ${y - 18 * s}l${L * Math.cos(g)} ${L * Math.sin(g)}`} stroke="#f6f8fa" strokeWidth={3.4 * s} strokeLinecap="round" /><path d={`M${x + 4.5 * s} ${y - 18 * s}l${L * Math.cos(g)} ${L * Math.sin(g)}`} stroke={C.bad} strokeWidth={3.4 * s} strokeDasharray={`${6 * s} ${6 * s}`} />
      {name && <Label x={x} y={y - 99 * s} bold color="#e2e8f0">{name}</Label>}
    </g>
  );
}

// Il cartello verde delle autostrade italiane
export const RoadSign = memo(({ x, y, text, w = text.length * 8.6 + 22, h = 24, leg = 26 }) => <g>{[-0.3, 0.3].map((f) => <rect key={f} x={x + w * f - 1.5} y={y - leg} width={3} height={leg} fill="#8b98a8" />)}<rect x={x - w / 2} y={y - leg - h} width={w} height={h} rx={3} fill="#1c7a3e" stroke="#e8f5ec" strokeWidth={1.4} /><text x={x} y={y - leg - h / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#fff">{text}</text></g>);

// ---- cielo -------------------------------------------------------------------------------------------------------
// La Terra vista dallo spazio, con le terre vere. (x, y) è il centro
export const Globe = memo(function Globe({ map, x, y, r }) {
  const k = r / map.sphere.r;
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.07} fill="url(#u-air)" /><circle cx={x} cy={y} r={r} fill="url(#u-globe)" />
      <g transform={`translate(${x - r} ${y - r}) scale(${k})`} strokeLinejoin="round"><path d={map.land} fill="#4f6b52" fillRule="evenodd" stroke="#7d9a7c" strokeWidth={0.8} vectorEffect="non-scaling-stroke" />{map.areas.Italy && <path d={map.areas.Italy} fill={C.client} vectorEffect="non-scaling-stroke" />}</g>
      <circle cx={x} cy={y} r={r} fill="url(#u-shade)" />
    </g>
  );
});
export const Sat = memo(({ x, y, s = 1, color = "#c9d1d9" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((d) => <g key={d}><rect x={d > 0 ? 9 : -35} y={-8} width={26} height={16} fill="url(#u-solar)" stroke="#9fb8dd" strokeWidth={0.8} /><path d={`M${d > 0 ? 17.7 : -26.3} -8v16M${d > 0 ? 26.3 : -17.7} -8v16M${d > 0 ? 9 : -35} 0h26`} stroke="#9fb8dd" strokeWidth={0.7} /><rect x={d > 0 ? 6 : -9} y={-1} width={3} height={2} fill="#8b98a8" /></g>)}
    <rect x={-6.5} y={-9} width={13} height={18} rx={2} fill="url(#t-gold)" stroke="#6b5312" strokeWidth={0.8} /><path d="M-6 12q6 6 12 0z" fill={color} stroke="#59636f" strokeWidth={0.7} /><path d="M0 14v5" stroke={color} strokeWidth={1.4} />
  </g>
));
export const Dish = memo(({ x, y, h = 34, flip = 1 }) => <g><Shadow x={x} y={y} w={h * 0.9} h={5} /><path d={`M${x - h * 0.16} ${y}L${x} ${y - h * 0.42}L${x + h * 0.16} ${y}`} stroke="#8b98a8" strokeWidth={2.4} fill="none" /><g transform={`rotate(${40 * flip} ${x} ${y - h * 0.55})`}><path d={`M${x - h * 0.42} ${y - h * 0.62}Q${x} ${y - h * 0.18} ${x + h * 0.42} ${y - h * 0.62}z`} fill="url(#k-alu)" stroke="#59636f" /><path d={`M${x} ${y - h * 0.5}V${y - h * 0.94}`} stroke="#8b98a8" strokeWidth={1.8} /><circle cx={x} cy={y - h * 0.96} r={2.4} fill={C.bad} /></g></g>);

// ---- telefono di una volta ----------------------------------------------------------------------------------------
export const Pole = memo(({ x, y, h = 90 }) => <g><rect x={x - 2.5} y={y - h} width={5} height={h} fill="#6b4a2f" /><rect x={x - 15} y={y - h + 9} width={30} height={4} fill="#7d5838" />{[-12, 12].map((d) => <rect key={d} x={x + d - 1.6} y={y - h + 3} width={3.2} height={7} rx={1} fill="#cfe0ea" />)}</g>);
export const Modem = memo(({ x, y, w = 66 }) => <g><Shadow x={x} y={y} w={w * 1.15} /><polygon points={pts([x - w * 0.44, y - w * 0.3], [x + w * 0.44, y - w * 0.3], [x + w / 2, y - w * 0.2], [x - w / 2, y - w * 0.2])} fill="#d8d0bd" /><rect x={x - w / 2} y={y - w * 0.2} width={w} height={w * 0.2} rx={2} fill="#b9b09a" stroke="#6d6653" />{[0, 1, 2, 3, 4, 5].map((i) => <Led key={i} x={x - w * 0.36 + i * w * 0.12} y={y - w * 0.1} color={i % 2 ? C.bad : C.ok} r={1.4} blink={i % 3 ? i : undefined} />)}</g>);

// ---- acqua ---------------------------------------------------------------------------------------------------------
// Un tubo di vetro fra due punti: `cap` lo spessore, `flow` quanta parte è piena (da 0 a 1)
export function Pipe({ x0, x1, y, cap, flow = 1, run = true, hot, color = "url(#u-water)" }) {
  const t = y - cap / 2, wet = cap * clamp(flow), L = x1 - x0, N = Math.max(1, Math.round(L / 46));
  return (
    <g>
      <rect x={x0} y={t} width={L} height={cap} fill="#0a1420" />
      {wet > 0.4 && <><rect x={x0} y={y + cap / 2 - wet} width={L} height={wet} fill={color} />{run && wet > 3 && Array.from({ length: N }, (_, i) => { const yy = y + cap / 2 - wet * (0.25 + 0.5 * ((i * 0.618) % 1)); return calm() ? <rect key={i} x={x0 + ((i + 0.3) / N) * L} y={yy} width={10} height={1.6} rx={0.8} fill="#fff" opacity={0.5} /> : <rect key={i} y={yy} width={11} height={1.6} rx={0.8} fill="#fff" opacity={0.55}><animate attributeName="x" from={x0} to={x1 - 11} dur={`${(L / 70).toFixed(1)}s`} begin={`${((-i * L) / 70 / N).toFixed(2)}s`} repeatCount="indefinite" /></rect>; })}</>}
      <rect x={x0} y={t} width={L} height={cap} fill="url(#u-glass)" stroke={hot ? C.bad : "#5f7d9c"} strokeWidth={hot ? 2 : 1.1} />
      {[x0, x1].map((q) => <rect key={q} x={q - 3} y={t - 4} width={6} height={cap + 8} rx={1.5} fill="url(#k-alu)" stroke="#59636f" strokeWidth={0.8} />)}
    </g>
  );
}
// Una vasca di vetro, piena per la frazione f
export const Tank = ({ x, y, w = 90, h = 90, f = 0, color = "url(#u-water)", hot }) => <g><Shadow x={x} y={y} w={w * 1.2} /><rect x={x - w / 2} y={y - h} width={w} height={h} fill="#0a1420" />{f > 0 && <rect x={x - w / 2} y={y - h * clamp(f)} width={w} height={h * clamp(f)} fill={color} />}<rect x={x - w / 2} y={y - h} width={w} height={h} fill="url(#u-glass)" />{[0.25, 0.5, 0.75].map((q) => <path key={q} d={`M${x + w / 2 - 9} ${y - h * q}h9`} stroke="#9fb8d0" strokeWidth={1} />)}<path d={`M${x - w / 2} ${y - h - 4}V${y}H${x + w / 2}V${y - h - 4}`} fill="none" stroke={hot ? C.bad : "#8fa9c4"} strokeWidth={2.4} /></g>;

// ---- voce e aria ---------------------------------------------------------------------------------------------------
export const Mic = memo(({ x, y, h = 90, on }) => <g><Shadow x={x} y={y} w={h * 0.6} />{on && <Glow x={x} y={y - h * 0.76} r={h * 0.42} color={C.client} opacity={0.6} />}<rect x={x - h * 0.22} y={y - h * 0.05} width={h * 0.44} height={h * 0.05} rx={2} fill="url(#k-alu)" /><rect x={x - 2} y={y - h * 0.44} width={4} height={h * 0.4} fill="#8b98a8" /><path d={`M${x - h * 0.2} ${y - h * 0.78}v${h * 0.12}a${h * 0.2} ${h * 0.2} 0 0 0 ${h * 0.4} 0v${-h * 0.12}`} fill="none" stroke="#8b98a8" strokeWidth={2.4} /><rect x={x - h * 0.13} y={y - h} width={h * 0.26} height={h * 0.46} rx={h * 0.13} fill="url(#k-steel)" stroke="#66738a" /><rect x={x - h * 0.13} y={y - h} width={h * 0.26} height={h * 0.3} rx={h * 0.13} fill="url(#k-vent)" stroke="#66738a" /></g>);
export const Bin = memo(({ x, y, w = 54, h = 50 }) => <g><Shadow x={x} y={y} w={w * 1.2} /><path d={`M${x - w / 2} ${y - h}h${w}l${-w * 0.1} ${h}h${-w * 0.8}z`} fill="#5b1f22" stroke={C.bad} strokeWidth={1.6} />{[0.28, 0.5, 0.72].map((f) => <path key={f} d={`M${x - w / 2 + w * f} ${y - h + 8}v${h - 15}`} stroke={C.bad} strokeOpacity={0.55} strokeWidth={1.6} />)}<rect x={x - w / 2 - 3} y={y - h - 4} width={w + 6} height={5} rx={2} fill={C.bad} /></g>);

// ---- un grafico: assi, tacche, e il resto lo disegna chi lo usa -----------------------------------------------------
// x e y: [min, max]; xt e yt: le tacche. children(X, Y, w, narrow, b) riceve le due scale e la base
export function Chart({ h = 300, x, y, xt, yt, xl, yl, label, fx = (v) => v, fy = (v) => v, left, top = 30, children }) {
  return (
    <Scene h={h} label={label}>
      {(w, n, H) => {
        const l = left ?? (n ? 40 : 52), r = w - (n ? 10 : 18), b = H - 44, X = (v) => l + ((v - x[0]) / (x[1] - x[0])) * (r - l), Y = (v) => b - ((v - y[0]) / (y[1] - y[0])) * (b - top);
        return (
          <>
            {yt.map((v) => <g key={v}><line x1={l} x2={r} y1={Y(v)} y2={Y(v)} stroke="#ffffff12" /><text x={l - 7} y={Y(v) + 4.5} textAnchor="end" fontSize={13} fill="#8b949e">{fy(v)}</text></g>)}
            {(n ? xt.filter((_, i) => i % 2 === 0) : xt).map((v) => <text key={v} x={X(v)} y={b + 18} textAnchor="middle" fontSize={13} fill="#8b949e">{fx(v)}</text>)}
            <text x={r} y={H - 6} textAnchor="end" fontSize={13} fill="#8b949e">{xl}</text><text x={n ? 4 : l} y={16} fontSize={13} fill="#8b949e">{yl}</text>
            <line x1={l} x2={r} y1={b} y2={b} stroke="#3a4350" />
            {children(X, Y, w, n, b)}
          </>
        );
      }}
    </Scene>
  );
}
export const polyline = (points) => "M" + points.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join("L");
// La stessa cosa a gradini, per una quantità che cambia di colpo
export const steps = (points) => points.map(([a, b], i) => (i ? `H${a.toFixed(1)}V${b.toFixed(1)}` : `M${a.toFixed(1)} ${b.toFixed(1)}`)).join("");
