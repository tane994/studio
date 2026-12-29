// Gli oggetti del capitolo 6 che il kit non ha. I primi vengono dai capitoli 3 e 4, gli altri sono le macchine di un data center.
// Come nel kit: (x, y) è il punto d'appoggio, la luce viene da in alto a sinistra.
import { memo } from "react";
import { C, clamp, lerp } from "base";
import { Glow, Label, Led, Shadow } from "kit";

const pts = (...p) => p.map((q) => q.join(",")).join(" ");
const pick = (seed, n) => Math.abs(Math.floor(Math.sin(seed * 127.1 + 11.7) * 43758.5)) % n;
export const mono = { fontFamily: '"JetBrains Mono",monospace' };

// Una carta geografica dentro una scena qualsiasi: serve quando accanto alla carta ci vuole altro.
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

// ---- persone ----------------------------------------------------------------------------------
// arms: gradi da "lungo il corpo" (0) a "in alto" (180), a sinistra e a destra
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

// Un fumetto: (x, y) è la punta. Il testo può stare su più righe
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

// ---- posta ------------------------------------------------------------------------------------------------
// Un datagramma come busta: mittente in alto, destinatario in mezzo, il francobollo dice la versione.
// (x, y) è il centro. from e to: [testo, colore]. Sotto i 150 px le scritte diventano righe.
export function Datagram({ x, y, w = 190, from, to, v = 4, color = C.client, note, opacity = 1, glow, children }) {
  const big = w >= 150, h = big ? Math.max(74, w * 0.42) : w * 0.6, l = x - w / 2, t = y - h / 2, s = big ? 1 : w / 150, line = (yy, a, c) => <rect x={l + w * 0.1} y={yy} width={w * a} height={Math.max(1.5, h * 0.06)} rx={1} fill={c} />;
  return (
    <g opacity={opacity}>
      {glow && <Glow x={x} y={y} r={w * 0.62} color={glow} opacity={0.7} />}
      <rect x={l + 2} y={t + 3} width={w} height={h} rx={3} fill="#000" opacity={0.35} /><rect x={l} y={t} width={w} height={h} rx={3} fill="url(#k-paper)" stroke="#59636f" strokeWidth={0.8} /><rect x={l} y={t} width={w} height={Math.max(3, h * 0.06)} fill={color} />
      <g><rect x={l + w - 32 * (big ? 1 : s * 1.6)} y={t + h * 0.13} width={25 * (big ? 1 : s * 1.6)} height={27 * (big ? 1 : s * 1.4)} rx={1.5} fill={color} stroke="#fff" strokeWidth={big ? 1.6 : 0.8} strokeDasharray={big ? "2.4 1.6" : undefined} />{big && <text x={l + w - 19.5} y={t + h * 0.13 + 18} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0b0f16">v{v}</text>}</g>
      {big ? <>
        {from && <text x={l + 9} y={t + h * 0.06 + 18} fontSize={13} fill={from[1] || "#475569"} fontWeight={from[1] ? 700 : 400} style={mono}>{from[0]}</text>}
        {to && <text x={l + 16} y={t + h * 0.62 + 4} fontSize={w >= 200 ? 15 : 13} fontWeight={700} fill={to[1] || "#0b0f16"} style={mono}>{to[0]}</text>}
        {note && <text x={l + 9} y={t + h - 8} fontSize={13} fill="#475569">{note}</text>}
      </> : <>{line(t + h * 0.24, 0.4, from?.[1] || "#94a3b8")}{line(t + h * 0.55, 0.62, to?.[1] || "#334155")}{line(t + h * 0.72, 0.5, to?.[1] || "#334155")}</>}
      {children}
    </g>
  );
}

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

export const Printer = memo(({ x, y, w = 60 }) => <g><Shadow x={x} y={y} w={w * 1.1} /><rect x={x - w * 0.32} y={y - w * 0.78} width={w * 0.64} height={w * 0.34} fill="#f6f8fa" stroke="#8b949e" strokeWidth={0.7} /><rect x={x - w / 2} y={y - w * 0.5} width={w} height={w * 0.46} rx={4} fill="url(#k-steel)" stroke="#2b323c" /><rect x={x - w * 0.36} y={y - w * 0.24} width={w * 0.72} height={w * 0.1} rx={2} fill="#0b0f16" /><rect x={x - w * 0.3} y={y - w * 0.18} width={w * 0.6} height={w * 0.16} fill="#f6f8fa" /><circle cx={x + w * 0.38} cy={y - w * 0.4} r={2} fill={C.ok} /></g>);

export const Desk = memo(({ x, y, w = 200, h = 26 }) => <g><rect x={x - w / 2} y={y} width={w} height={6} rx={2} fill="url(#t-wood)" stroke="#4a2f17" strokeWidth={0.8} /><rect x={x - w / 2 + 8} y={y + 6} width={5} height={h - 6} fill="#5a3a1e" /><rect x={x + w / 2 - 13} y={y + 6} width={5} height={h - 6} fill="#5a3a1e" /></g>);
export const Screen = memo(({ x, y, w = 58 }) => { const h = w * 0.62; return <g><rect x={x - w * 0.16} y={y - 4} width={w * 0.32} height={4} rx={1} fill="#59636f" /><rect x={x - 2.5} y={y - 11} width={5} height={8} fill="#59636f" /><rect x={x - w / 2} y={y - 10 - h} width={w} height={h} rx={3} fill="url(#k-black)" stroke="#8b949e" strokeWidth={0.8} /><rect x={x - w / 2 + 3} y={y - 7 - h} width={w - 6} height={h - 6} fill="#10233b" /><path d={`M${x - w * 0.36} ${y - 14 - h * 0.62}h${w * 0.4}M${x - w * 0.36} ${y - 14 - h * 0.42}h${w * 0.55}M${x - w * 0.36} ${y - 14 - h * 0.22}h${w * 0.3}`} stroke="#3d6ea5" strokeWidth={2} /></g>; });
// La funzione hash come macchina: si versano gli ingredienti nell'imbuto, da destra esce un biglietto con un numero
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


// ---- macchine di rete -------------------------------------------------------------------------------------
// Uno switch da armadio, visto di fronte: due file di porte e, a destra, le uscite più veloci. lit: { [porta]: colore }
export const SwitchBox = memo(function SwitchBox({ x, y, w = 150, h = 30, cols, lit = {}, up = 2, color = C.ok, dead, glow }) {
  const l = x - w / 2, t = y - h, d = Math.min(10, h * 0.32), n = cols || clamp(Math.floor((w * 0.7) / Math.max(6, h * 0.38)), 3, 24), rows = h >= 20 ? 2 : 1, pw = (w * 0.7) / n, ph = rows === 2 ? h * 0.3 : h * 0.5, x0 = l + w * 0.05, ux = l + w * 0.79, uw = (w * 0.15) / Math.max(1, up);
  return (
    <g opacity={dead ? 0.5 : 1}>
      {glow && <Glow x={x} y={y - h / 2} r={Math.min(w * 0.55, h * 3.2)} color={glow} opacity={0.6} />}
      <polygon points={pts([l, t], [l + d, t - d * 0.6], [l + w + d, t - d * 0.6], [l + w, t])} fill="url(#k-steelTop)" /><polygon points={pts([l + w, t], [l + w + d, t - d * 0.6], [l + w + d, y - d * 0.6], [l + w, y])} fill="url(#k-steelSide)" />
      <rect x={l} y={t} width={w} height={h} rx={1.5} fill="url(#k-unit)" stroke="#0a0d12" strokeWidth={0.8} />
      {Array.from({ length: n * rows }, (_, i) => { const c = lit[i], px = x0 + (i % n) * pw, py = rows === 2 ? t + h * (i < n ? 0.14 : 0.54) : t + h * 0.26; return <g key={i}><rect x={px + pw * 0.1} y={py} width={pw * 0.8} height={ph} rx={0.8} fill={c || "#07090d"} stroke="#66738a" strokeWidth={0.5} />{!dead && pw > 5 && <circle cx={px + pw / 2} cy={rows === 2 ? (i < n ? t + h * 0.08 : y - h * 0.09) : t + h * 0.14} r={Math.max(0.8, h * 0.028)} fill={c || (pick(i + w, 3) ? color : "#2b323c")} />}</g>; })}
      {Array.from({ length: up }, (_, i) => <rect key={i} x={ux + i * uw + 1} y={t + h * 0.22} width={uw - 2} height={h * 0.56} rx={1} fill="#07090d" stroke={dead ? "#566274" : C.client} strokeWidth={0.9} />)}
      {dead && <Cross x={x} y={y - h / 2} r={Math.min(12, h * 0.42)} />}
    </g>
  );
});

// Il mappamondo: quello che sta fuori
export const Globe = memo(({ x, y, r = 24, color = C.client }) => (
  <g fill="none" stroke="#bfe1ff" strokeWidth={1}>
    <circle cx={x} cy={y} r={r} fill="url(#k-hall)" stroke={color} strokeWidth={1.8} /><ellipse cx={x} cy={y} rx={r * 0.42} ry={r} opacity={0.6} /><path d={`M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}M${x - r * 0.87} ${y - r * 0.5}h${r * 1.74}M${x - r * 0.87} ${y + r * 0.5}h${r * 1.74}`} opacity={0.6} />
  </g>
));

// Un server a lama aperto, visto dall'alto: a sinistra il davanti con i dischi, a destra il retro con la scheda di rete. hot: il pezzo acceso
export function Blade({ x, y, w = 300, h = 140, hot }) {
  const l = x - w / 2, t = y - h, on = (k) => (hot === k ? "#fff" : "#0b0f14"), sw = (k) => (hot === k ? 2 : 0.8);
  const fan = (cy) => <g key={cy}><rect x={l + w * 0.225} y={cy - h * 0.09} width={w * 0.05} height={h * 0.18} rx={1.5} fill="#11161d" stroke="#4b5665" strokeWidth={0.7} /><circle cx={l + w * 0.25} cy={cy} r={Math.min(w * 0.021, h * 0.075)} fill="#2b323c" stroke="#66738a" strokeWidth={0.6} /></g>;
  const cpu = (cx) => <g key={cx}><rect x={cx - w * 0.062} y={t + h * 0.31} width={w * 0.124} height={h * 0.38} rx={1.5} fill="url(#k-alu)" stroke={on("cpu")} strokeWidth={sw("cpu")} />{Array.from({ length: 9 }, (_, i) => <line key={i} x1={cx - w * 0.055 + i * w * 0.0138} x2={cx - w * 0.055 + i * w * 0.0138} y1={t + h * 0.34} y2={t + h * 0.66} stroke="#5f6a78" strokeWidth={0.8} />)}</g>;
  const ram = (cx) => [0, 1].map((s) => Array.from({ length: 4 }, (_, i) => <rect key={`${cx}${s}${i}`} x={cx - w * 0.062} y={t + h * (s ? 0.74 : 0.08) + i * h * 0.048} width={w * 0.124} height={h * 0.034} rx={0.8} fill="url(#t-pcb)" stroke={hot === "ram" ? "#fff" : "#0a1f15"} strokeWidth={hot === "ram" ? 1.2 : 0.5} />));
  return (
    <g>
      <rect x={l + 3} y={t + 5} width={w} height={h} rx={4} fill="#000" opacity={0.4} />
      <rect x={l} y={t} width={w} height={h} rx={3} fill="#29313b" stroke="#7a8797" strokeWidth={1.4} /><rect x={l + w * 0.29} y={t + h * 0.05} width={w * 0.53} height={h * 0.9} rx={2} fill="#0f3a2a" stroke="#0a1f15" />
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x={l + w * 0.015} y={t + h * 0.05 + i * h * 0.23} width={w * 0.19} height={h * 0.2} rx={1.5} fill="url(#k-tray)" stroke={on("disk")} strokeWidth={sw("disk")} /><rect x={l + w * 0.03} y={t + h * 0.09 + i * h * 0.23} width={w * 0.13} height={h * 0.03} fill="#12171e" /><circle cx={l + w * 0.185} cy={t + h * 0.15 + i * h * 0.23} r={1.6} fill={C.ok} /></g>)}
      {[0.14, 0.34, 0.54, 0.74, 0.9].map((f) => fan(t + h * f))}
      {[0.42, 0.68].map((f) => cpu(l + w * f))}{[0.42, 0.68].map((f) => ram(l + w * f))}
      <g><rect x={l + w * 0.845} y={t + h * 0.08} width={w * 0.14} height={h * 0.36} rx={1.5} fill="url(#t-pcb)" stroke={on("nic")} strokeWidth={sw("nic")} /><rect x={l + w * 0.87} y={t + h * 0.17} width={w * 0.05} height={h * 0.16} fill="url(#t-chip)" /><rect x={l + w * 0.95} y={t + h * 0.12} width={w * 0.055} height={h * 0.12} rx={1} fill="#dfe7ef" stroke="#59636f" /><rect x={l + w * 0.95} y={t + h * 0.28} width={w * 0.055} height={h * 0.12} rx={1} fill="#dfe7ef" stroke="#59636f" /></g>
      <rect x={l + w * 0.845} y={t + h * 0.54} width={w * 0.14} height={h * 0.38} rx={1.5} fill="url(#k-alu)" stroke="#0b0f14" strokeWidth={0.8} /><path d={`M${l + w * 0.87} ${t + h * 0.6}h${w * 0.09}M${l + w * 0.87} ${t + h * 0.66}h${w * 0.09}M${l + w * 0.87} ${t + h * 0.72}h${w * 0.09}`} stroke="#5f6a78" strokeWidth={1.2} />
      {hot && <Glow x={l + w * { cpu: 0.55, ram: 0.55, disk: 0.11, nic: 0.92 }[hot]} y={t + h * { cpu: 0.5, ram: 0.5, disk: 0.5, nic: 0.26 }[hot]} r={w * 0.16} color="#fff" opacity={0.28} />}
    </g>
  );
}

// ---- quello che tiene in piedi un data center --------------------------------------------------------------------
const tone = (hot, off) => (off ? 0.34 : 1) * (hot === false ? 0.38 : 1);
export const Pylon = memo(({ x, y, h = 120, hot }) => {
  const b = h * 0.13, arm = (f, a) => <path key={f} d={`M${x - h * a} ${y - h * f}H${x + h * a}M${x - h * a} ${y - h * f}L${x} ${y - h * (f + 0.06)}L${x + h * a} ${y - h * f}`} />;
  return <g stroke="#9aa5b3" fill="none" strokeWidth={1.3} opacity={tone(hot)}><path d={`M${x - b} ${y}L${x - h * 0.03} ${y - h}H${x + h * 0.03}L${x + b} ${y}`} strokeWidth={2} />{[0, 1, 2, 3, 4].map((i) => { const f = i / 5, g = (i + 1) / 5, a = lerp(b, h * 0.03, f), c = lerp(b, h * 0.03, g); return <path key={i} d={`M${x - a} ${y - h * f}L${x + c} ${y - h * g}M${x + a} ${y - h * f}L${x - c} ${y - h * g}`} strokeWidth={0.9} opacity={0.8} />; })}{arm(0.9, 0.17)}{arm(0.74, 0.23)}{arm(0.58, 0.17)}{[[0.9, 0.17], [0.74, 0.23], [0.58, 0.17]].flatMap(([f, a]) => [-1, 1].map((s) => <line key={`${f}${s}`} x1={x + s * h * a} x2={x + s * h * a} y1={y - h * f} y2={y - h * (f - 0.045)} stroke="#e8edf2" strokeWidth={2.2} />))}</g>;
});
export const Transformer = memo(({ x, y, w = 60, hot }) => {
  const h = w * 0.62, l = x - w / 2, t = y - h;
  return <g opacity={tone(hot)}><Shadow x={x} y={y} w={w * 1.3} /><rect x={l + w * 0.18} y={t} width={w * 0.64} height={h} rx={2} fill="url(#k-wall)" stroke="#2b323c" />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={l + i * w * 0.045} y={t + h * 0.16} width={w * 0.03} height={h * 0.72} fill="#8a96a6" stroke="#2b323c" strokeWidth={0.5} /><rect x={l + w * 0.835 + i * w * 0.045} y={t + h * 0.16} width={w * 0.03} height={h * 0.72} fill="#59636f" stroke="#2b323c" strokeWidth={0.5} /></g>)}{[0.32, 0.5, 0.68].map((f) => <g key={f}><path d={`M${l + w * f} ${t}v${-h * 0.42}`} stroke="#a65a45" strokeWidth={w * 0.05} />{[0.1, 0.22, 0.34].map((g) => <rect key={g} x={l + w * f - w * 0.045} y={t - h * g} width={w * 0.09} height={h * 0.05} rx={1} fill="#c98a6a" />)}</g>)}<path d={`M${x + 1} ${t + h * 0.24}l${-w * 0.09} ${h * 0.3}h${w * 0.08}l${-w * 0.04} ${h * 0.24}l${w * 0.14} ${-h * 0.36}h${-w * 0.08}l${w * 0.05} ${-h * 0.18}z`} fill="#facc15" stroke="#0b0f16" strokeWidth={0.7} /></g>;
});
export const Genset = memo(({ x, y, w = 90, hot, run }) => {
  const h = w * 0.42, l = x - w / 2, t = y - h;
  return <g opacity={tone(hot)}><Shadow x={x} y={y} w={w * 1.15} /><rect x={l + w * 0.72} y={t - h * 0.62} width={w * 0.06} height={h * 0.64} rx={2} fill="#7a8797" stroke="#2b323c" strokeWidth={0.7} /><rect x={l + w * 0.7} y={t - h * 0.7} width={w * 0.1} height={h * 0.1} rx={2} fill="#59636f" />{run && [0, 1, 2].map((i) => <circle key={i} cx={l + w * 0.75 + i * 7} cy={t - h * 0.86 - i * 9} r={5 + i * 3} fill="#8b949e" opacity={0.35 - i * 0.09} />)}<rect x={l} y={t} width={w} height={h} rx={2} fill="#3f6b4f" stroke="#1d2f25" /><rect x={l} y={t} width={w} height={h * 0.1} fill="#5a8a6b" />{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={l + w * (0.06 + i * 0.065)} x2={l + w * (0.06 + i * 0.065)} y1={t + h * 0.24} y2={t + h * 0.78} stroke="#1d2f25" strokeWidth={2.2} />)}<rect x={l + w * 0.44} y={t + h * 0.22} width={w * 0.24} height={h * 0.66} fill="none" stroke="#1d2f25" /><circle cx={l + w * 0.65} cy={t + h * 0.55} r={1.6} fill="#facc15" /><rect x={l + w * 0.76} y={t + h * 0.26} width={w * 0.16} height={h * 0.3} rx={1} fill="#0b0f16" stroke="#8b949e" strokeWidth={0.6} /><circle cx={l + w * 0.8} cy={t + h * 0.41} r={1.7} fill={run ? C.ok : C.idle} /><circle cx={l + w * 0.87} cy={t + h * 0.41} r={1.7} fill="#facc15" /><rect x={l + w * 0.04} y={y - 2} width={w * 0.92} height={3} fill="#1d222a" /></g>;
});
// Un armadio di batterie: quello che regge il primo minuto
export const Ups = memo(({ x, y, w = 40, h = 96, level = 1, hot }) => {
  const l = x - w / 2, t = y - h;
  return <g opacity={tone(hot)}><Shadow x={x} y={y} w={w * 1.4} /><rect x={l} y={t} width={w} height={h} rx={2} fill="url(#k-steel)" stroke="#59636f" strokeWidth={0.8} />{[0, 1, 2, 3].map((i) => { const by = t + h * 0.2 + i * h * 0.19; return <g key={i}><rect x={l + w * 0.14} y={by} width={w * 0.62} height={h * 0.13} rx={1.5} fill="#0b0f16" stroke="#8b98a8" strokeWidth={0.8} /><rect x={l + w * 0.76} y={by + h * 0.04} width={w * 0.05} height={h * 0.05} fill="#8b98a8" /><rect x={l + w * 0.17} y={by + 1.6} width={w * 0.56 * level} height={h * 0.13 - 3.2} fill={level > 0.4 ? C.ok : C.bad} opacity={0.85} /></g>; })}<rect x={l + w * 0.14} y={t + h * 0.06} width={w * 0.72} height={h * 0.08} rx={1} fill="#10233b" /></g>;
});
export const Chiller = memo(({ x, y, w = 70, hot }) => {
  const h = w * 0.4, l = x - w / 2, t = y - h;
  return <g opacity={tone(hot)}><rect x={l} y={t} width={w} height={h} fill="url(#k-wallSide)" stroke="#1c232c" strokeWidth={0.8} /><rect x={l + 3} y={t + h * 0.36} width={w - 6} height={h * 0.5} fill="url(#k-louver)" />{[0.27, 0.73].map((f) => <g key={f}><ellipse cx={l + w * f} cy={t} rx={w * 0.19} ry={h * 0.17} fill="#0d1218" stroke="#8b98a8" strokeWidth={0.9} /><path d={`M${l + w * f - w * 0.15} ${t}h${w * 0.3}M${l + w * f} ${t - h * 0.13}v${h * 0.26}`} stroke="#8b98a8" strokeWidth={1.4} /></g>)}</g>;
});

// Un container da nave, con la fiancata aperta. children(l, t, w, h): l'interno
export function Container({ x, y, w = 420, h, color = "#2f5f95", children, wheels }) {
  h = h || w * 0.22;
  const l = x - w / 2, t = y - h, e = Math.max(10, w * 0.045), n = Math.floor(e / 4);
  return (
    <g>
      <Shadow x={x} y={y + (wheels ? 12 : 1)} w={w * 1.08} h={10} />
      <rect x={l} y={t} width={w} height={h} fill="#0a1626" stroke="#11263d" strokeWidth={1.5} />{children?.(l + e, t + h * 0.1, w - 2 * e, h * 0.82)}
      {[l, l + w - e].map((q) => <g key={q}><rect x={q} y={t} width={e} height={h} fill={color} />{Array.from({ length: n }, (_, i) => <line key={i} x1={q + 2 + i * 4} x2={q + 2 + i * 4} y1={t + 4} y2={y - 4} stroke="#0004" strokeWidth={1.6} />)}</g>)}
      <rect x={l - 2} y={t - 3} width={w + 4} height={h * 0.1 + 3} fill={color} stroke="#11263d" strokeWidth={0.8} /><rect x={l - 2} y={y - h * 0.08} width={w + 4} height={h * 0.08 + 2} fill={color} stroke="#11263d" strokeWidth={0.8} />{[[l - 2, t - 3], [l + w - 7, t - 3], [l - 2, y - 6], [l + w - 7, y - 6]].map(([a, b], i) => <rect key={i} x={a} y={b} width={9} height={8} fill="#c3cbd5" stroke="#2b323c" strokeWidth={0.6} />)}
    </g>
  );
}

// Una macchina virtuale: un computer intero dentro un cubo di vetro, che si può spostare
export const Vm = ({ x, y, s = 40, color = C.ok, label, opacity = 1 }) => {
  const d = s * 0.26, l = x - s / 2, t = y - s;
  return (
    <g opacity={opacity}>
      <Glow x={x} y={y - s / 2} r={s * 1.05} color={color} opacity={0.45} />
      <polygon points={pts([l, t], [l + d, t - d * 0.7], [l + s + d, t - d * 0.7], [l + s, t])} fill={color} opacity={0.45} stroke={color} /><polygon points={pts([l + s, t], [l + s + d, t - d * 0.7], [l + s + d, y - d * 0.7], [l + s, y])} fill={color} opacity={0.28} stroke={color} />
      <rect x={l} y={t} width={s} height={s} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={1.4} /><rect x={l + s * 0.16} y={t + s * 0.18} width={s * 0.68} height={s * 0.44} rx={2} fill="#0b0f16" stroke="#dfe7ef" strokeWidth={0.8} /><path d={`M${l + s * 0.25} ${t + s * 0.31}l${s * 0.1} ${s * 0.08}l${-s * 0.1} ${s * 0.08}M${l + s * 0.42} ${t + s * 0.49}h${s * 0.18}`} fill="none" stroke={color} strokeWidth={Math.max(1.2, s * 0.045)} strokeLinecap="round" /><rect x={l + s * 0.38} y={t + s * 0.62} width={s * 0.24} height={s * 0.1} fill="#dfe7ef" /><rect x={l + s * 0.28} y={t + s * 0.72} width={s * 0.44} height={s * 0.05} fill="#dfe7ef" />
      {label && <Label x={x + d / 2} y={y + 16} bold color="#e6edf3">{label}</Label>}
    </g>
  );
};
