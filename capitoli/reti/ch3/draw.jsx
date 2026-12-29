// Gli oggetti del capitolo 3 che il kit non ha: buste, memoria, persone, posta, gallerie, muri.
// Come nel kit: (x, y) è il punto d'appoggio, la luce viene da in alto a sinistra.
import { memo, useState } from "react";
import { C, Inline, T } from "base";
import { Glow, Label, Photo, Scene, Shadow } from "kit";

const pts = (...p) => p.map((q) => q.join(",")).join(" ");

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
      <linearGradient id="t-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#41604a" /><stop offset="1" stopColor="#1d2f25" /></linearGradient>
      <pattern id="t-brick" width="28" height="16" patternUnits="userSpaceOnUse"><rect width="28" height="16" fill="#5e2f25" /><rect x="0.8" y="0.8" width="26.4" height="6.4" rx="0.8" fill="#a9523d" /><rect x="-13.2" y="8.8" width="26.4" height="6.4" rx="0.8" fill="#964632" /><rect x="14.8" y="8.8" width="26.4" height="6.4" rx="0.8" fill="#b15a43" /></pattern>
    </defs>
  </svg>
));

// ---- buste: il datagramma contiene il segmento, il segmento contiene i dati -----------------
// (x, y) è il centro. level 3: datagramma, 2: segmento, 1: solo i dati. inside: che cosa si vede nella finestra
export function Envelope({ x, y, w = 150, level = 3, ip = "203.0.113.7", port = 443, color = C.client, seed = 0, sun, text, opacity = 1, focus, slice, sealed }) {
  const h = w * 0.62, l = x - w / 2, t = y - h / 2, big = w >= 112;
  const sw = level === 3 ? w * 0.86 : w, sh = level === 3 ? h * 0.56 : h * 0.72, sl = x - sw / 2, st = level === 3 ? t + h * 0.37 : y - sh / 2;
  const say = sw * 0.6 - sh * 0.14 > String(port).length * 7.9 + 50 ? `porta ${port}` : `:${port}`;
  const dw = level === 1 ? w * 0.5 : text !== undefined ? (big ? Math.max(sw * 0.36, Math.min(sw - sh * 0.3 - say.length * 7.9 - 6, text.length * 7.9 + 12)) : sw * 0.42) : big ? Math.min(sw * 0.4, sw - sh * 0.3 - say.length * 7.9 - 8) : sw * 0.42, dh = level === 1 ? w * 0.36 : sh * 0.68, dl = level === 1 ? x - dw / 2 : sl + sw - dw - sh * 0.14, dt = level === 1 ? y - dh / 2 : st + (sh - dh) / 2 + sh * 0.05;
  const data = text !== undefined
    ? <g><rect x={dl} y={dt} width={dw} height={dh} fill="#f6f8fa" stroke="#8b949e" strokeWidth={0.8} />{big && <text x={dl + dw / 2} y={dt + dh / 2 + 4.6} textAnchor="middle" fontSize={13} fontWeight={600} fill="#1f2937" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{text}</text>}</g>
    : <g><rect x={dl - 1.5} y={dt - 1.5} width={dw + 3} height={dh + 3} fill="#fff" />{slice ? <svg x={dl} y={dt} width={dw} height={dh} overflow="hidden"><Photo x={-slice[0] * dw} y={0} w={slice[1] * dw} h={dh} seed={seed} /></svg> : <Photo x={dl} y={dt} w={dw} h={dh} seed={seed} sun={sun} />}</g>;
  return (
    <g opacity={opacity}>
      {level === 3 && (
        <g>
          <rect x={l + 2} y={t + 3} width={w} height={h} rx={3} fill="#0006" />
          <rect x={l} y={t} width={w} height={h} rx={3} fill="url(#t-kraft)" stroke={focus === "ip" ? "#fff" : "#6f5330"} strokeWidth={focus === "ip" ? 2 : 1} />
          <path d={`M${l + 1} ${t + 1}l${w * 0.5} ${h * 0.24}l${w * 0.5 - 2} ${-h * 0.24}`} fill="none" stroke="#7d5e36" strokeWidth={1} opacity={0.6} />
          {big && <text x={l + w * 0.07} y={t + h * 0.29} fontSize={13} fontWeight={700} fill="#2b1d0b" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{ip}</text>}
        </g>
      )}
      {sealed && <g><rect x={sl} y={st} width={sw} height={sh} rx={2.5} fill="#7d5e3622" stroke="#5d4526" strokeWidth={1.2} strokeDasharray="5 5" /><text x={x} y={st + sh / 2 + 5} textAnchor="middle" fontSize={14} fontStyle="italic" fill="#3a2a12">chiusa</text></g>}
      {level >= 2 && !sealed && (
        <g>
          <rect x={sl} y={st} width={sw} height={sh} rx={2.5} fill="url(#k-paper)" stroke={focus === "port" ? "#fff" : "#6b7685"} strokeWidth={focus === "port" ? 2 : 0.9} />
          <rect x={sl} y={st} width={sw} height={Math.max(2.5, sh * 0.13)} fill={color} />
          {big && <text x={sl + sh * 0.14} y={st + sh * 0.68} fontSize={13} fontWeight={700} fill="#1f2937" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{say}</text>}
        </g>
      )}
      {!sealed && data}
    </g>
  );
}

// ---- memoria: un buffer è una fila di chip che si riempie -------------------------------------
// cells: un colore per ogni chip occupato, null per quelli liberi. (x, y) è il centro del bordo basso
export function Ram({ x, y, w = 260, cells, rows = 1, label }) {
  const n = Math.ceil(cells.length / rows), h = Math.max(34, rows * Math.min(40, (w - 24) / n * 1.25) + 20), l = x - w / 2, t = y - h, cw = (w - 24) / n, ch = (h - 20) / rows;
  return (
    <g>
      <Shadow x={x} y={y + 1} w={w * 1.06} h={10} />
      <path d={`M${l} ${t}h${w}v${h - 7}h${-w * 0.46}v-5h-6v5h${-(w * 0.54 - 6)}z`} fill="url(#t-pcb)" stroke="#0a1f15" />
      {Array.from({ length: Math.floor((w - 16) / 5) }, (_, i) => { const gx = l + 8 + i * 5; return gx > l + w * 0.54 - 8 && gx < l + w * 0.54 + 2 ? null : <rect key={i} x={gx} y={y - 11} width={3} height={8} fill="url(#t-gold)" />; })}
      <circle cx={l + 5} cy={t + h * 0.4} r={2.4} fill="#0a0d12" /><circle cx={l + w - 5} cy={t + h * 0.4} r={2.4} fill="#0a0d12" />
      {cells.map((c, i) => {
        const cx = l + 12 + (i % n) * cw + 1.5, cy = t + 5 + Math.floor(i / n) * ch, a = cw - 3, b = ch - 3;
        return <g key={i}><rect x={cx} y={cy} width={a} height={b} rx={1.6} fill={c || "url(#t-chip)"} stroke={c ? "#0b0f16" : "#465061"} strokeWidth={0.8} /><rect x={cx} y={cy} width={a} height={b} rx={1.6} fill="url(#t-gloss)" opacity={c ? 1 : 0.35} /></g>;
      })}
      {label && <Label x={x} y={t - 8}>{label}</Label>}
    </g>
  );
}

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

// ---- posta e strade --------------------------------------------------------------------------------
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

export const Mailbox = memo(({ x, y, h = 46, full }) => (
  <g>
    <Shadow x={x} y={y} w={h * 0.6} h={5} />
    <rect x={x - h * 0.045} y={y - h * 0.5} width={h * 0.09} height={h * 0.5} fill="#6b4433" />
    <path d={`M${x - h * 0.3} ${y - h * 0.5}v${-h * 0.24}a${h * 0.17} ${h * 0.17} 0 0 1 ${h * 0.34} 0h${h * 0.26}v${h * 0.24}z`} fill="#2f5f95" stroke="#11263d" /><path d={`M${x - h * 0.3} ${y - h * 0.5}v${-h * 0.24}a${h * 0.17} ${h * 0.17} 0 0 1 ${h * 0.34} 0v${h * 0.24}z`} fill="#4d8ac9" stroke="#11263d" />
    <path d={`M${x + h * 0.16} ${y - h * 0.62}V${y - h * (full ? 0.98 : 0.62)}h${full ? h * 0.12 : h * 0.14}`} stroke={C.bad} strokeWidth={h * 0.06} fill="none" />
    {full && <rect x={x - h * 0.24} y={y - h * 0.8} width={h * 0.22} height={h * 0.15} fill="#f6f8fa" stroke="#8b949e" transform={`rotate(-8 ${x - h * 0.13} ${y - h * 0.72})`} />}
  </g>
));

// Un camion che porta dati. load: quanta parte del cassone è piena; (x, y) il centro delle ruote a terra
export const Truck = memo(({ x, y, w = 150, tall = 60, color = C.client, label }) => {
  const box = w * 0.72, l = x - w / 2, t = y - 10 - tall;
  return (
    <g>
      <Shadow x={x} y={y + 1} w={w * 1.05} h={9} />
      <rect x={l + box + 2} y={y - 40} width={w - box - 2} height={30} rx={4} fill="url(#k-alu)" /><path d={`M${l + box + 10} ${y - 37}h${w - box - 16}l3 13h${-(w - box - 13)}z`} fill="url(#k-dark)" />
      <rect x={l} y={y - 14} width={w} height={5} fill="#2b323c" />
      <rect x={l} y={t} width={box} height={tall} rx={2} fill="url(#k-paper)" stroke="#59636f" /><rect x={l} y={t} width={box} height={6} fill={color} />
      {Array.from({ length: Math.floor(box / 14) }, (_, i) => <line key={i} x1={l + 10 + i * 14} x2={l + 10 + i * 14} y1={t + 8} y2={y - 12} stroke="#0002" />)}
      {[0.12, 0.24, 0.62, 0.9].map((f) => <g key={f}><circle cx={l + w * f} cy={y - 6} r={7} fill="#11161d" /><circle cx={l + w * f} cy={y - 6} r={3} fill="#9aa5b3" /></g>)}
      {label && <Label x={l + box / 2} y={t + tall / 2 + 8} bold color="#f6f8fa">{label}</Label>}
    </g>
  );
});

// Una galleria di altezza utile h dentro una collina. (x, y): centro, a terra
export const Tunnel = memo(({ x, y, w = 150, h = 70, hill = 130, color = "#8b949e", back }) => {
  const a = w * 0.4, l = x - a;
  if (back) return <path d={`M${x - w * 0.78} ${y}Q${x - w * 0.5} ${y - hill} ${x} ${y - hill}T${x + w * 0.78} ${y}z`} fill="url(#t-hill)" />;
  return (
    <g>
      <path d={`M${l - 8} ${y}V${y - h + 14}q0 -20 20 -20h${2 * a - 24}q20 0 20 20V${y}z`} fill="#77818f" />
      <path d={`M${l} ${y}V${y - h + 12}q0 -12 12 -12h${2 * a - 24}q12 0 12 12V${y}z`} fill="#080b10" stroke="#2f3843" />
      <path d={`M${l + 6} ${y - h + 3}h${2 * a - 12}`} stroke={color} strokeWidth={3} strokeDasharray="8 6" />
    </g>
  );
});

export const Firewall = memo(({ x, y, w = 40, h = 130, label }) => (
  <g>
    <Shadow x={x + 4} y={y} w={w * 1.9} h={9} />
    <polygon points={pts([x + w / 2, y - h], [x + w / 2 + 10, y - h - 6], [x + w / 2 + 10, y - 6], [x + w / 2, y])} fill="#4a231b" /><polygon points={pts([x - w / 2, y - h], [x - w / 2 + 10, y - h - 6], [x + w / 2 + 10, y - h - 6], [x + w / 2, y - h])} fill="#c0705a" />
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill="url(#t-brick)" stroke="#3a1b14" />
    {label && <Label x={x} y={y - h - 14} bold color="#e6edf3">{label}</Label>}
  </g>
));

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

// Una spia con il nome accanto, come su un quadro elettrico
export const Lamp = ({ x, y, on, color = C.ok, r = 6 }) => <g>{on && <Glow x={x} y={y} r={r * 3} color={color} />}<circle cx={x} cy={y} r={r} fill={on ? color : "#1b222b"} stroke={on ? "#fff" : "#566274"} strokeWidth={1.2} /><ellipse cx={x - r * 0.25} cy={y - r * 0.35} rx={r * 0.4} ry={r * 0.24} fill="#fff" opacity={on ? 0.7 : 0.2} /></g>;

// ---- un grafico: assi, tacche e il resto lo disegna chi lo usa -------------------------------------------
// x e y: [min, max]; xt e yt: le tacche. children(X, Y, w, narrow) riceve le due scale
export function Chart({ h = 300, x, y, xt, yt, xl, yl, label, fx = (v) => v, fy = (v) => v, children }) {
  return (
    <Scene h={h} label={label}>
      {(w, n, H) => {
        const l = n ? 46 : 54, r = w - (n ? 10 : 18), t = 30, b = H - 44, X = (v) => l + ((v - x[0]) / (x[1] - x[0])) * (r - l), Y = (v) => b - ((v - y[0]) / (y[1] - y[0])) * (b - t);
        return (
          <>
            {yt.map((v) => <g key={v}><line x1={l} x2={r} y1={Y(v)} y2={Y(v)} stroke="#ffffff12" /><text x={l - 8} y={Y(v) + 4.5} textAnchor="end" fontSize={13} fill="#8b949e">{fy(v)}</text></g>)}
            {(n ? xt.filter((_, i) => i % 2 === 0) : xt).map((v) => <text key={v} x={X(v)} y={b + 18} textAnchor="middle" fontSize={13} fill="#8b949e">{fx(v)}</text>)}
            <text x={r} y={H - 8} textAnchor="end" fontSize={13} fill="#8b949e">{xl}</text><text x={l} y={16} fontSize={13} fill="#8b949e">{yl}</text>
            <line x1={l} x2={r} y1={b} y2={b} stroke="#3a4350" />
            {children(X, Y, w, n)}
          </>
        );
      }}
    </Scene>
  );
}
export const polyline = (points) => "M" + points.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join("L");

// ---- un header in scala: una riga ogni 32 bit --------------------------------------------------------
// fields: [{ id, name, short, bits, value, color, h }]; about: { id: [nome, spiegazione] }
export function Header({ fields, about, start, label, onPick }) {
  const ids = Object.keys(about), [on, choose] = useState(start || ids[0]), i = ids.indexOf(on), setOn = (id) => { choose(id); onPick?.(id); };
  return (
    <div className="hdr">
      <div>
        <div className="ruler" aria-hidden="true"><span>0</span><span>8</span><span>16</span><span>24</span><span>31 bit</span></div>
        <div className="cells" role="group" aria-label={label}>
          {fields.map((f) => <button key={f.id} style={{ gridColumn: `span ${f.bits}`, minHeight: f.h, "--c": f.color || "#58a6ff" }} aria-pressed={f.id === on} onClick={() => setOn(f.id)}><span className="wide">{f.name}</span><span className="slim">{f.short || f.name}</span>{f.value !== undefined && <b>{f.value}</b>}{f.children}</button>)}
        </div>
      </div>
      <div className="about" aria-live="polite"><b>{about[on][0]}</b><p><Inline text={about[on][1]} /></p>
        <div className="controls"><button className="btn" disabled={!i} onClick={() => setOn(ids[i - 1])} aria-label={T.prev}>‹</button><button className="btn" disabled={i === ids.length - 1} onClick={() => setOn(ids[i + 1])} aria-label={T.next}>›</button><span>{i + 1} / {ids.length}</span></div>
      </div>
    </div>
  );
}
export const headerStyle = `
.tut .hdr{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:22px;align-items:start}
.tut .hdr .ruler{display:grid;grid-template-columns:8fr 8fr 8fr 7fr auto;font:13px "JetBrains Mono",monospace;color:var(--dim)}.tut .hdr .ruler span:last-child{margin-left:-1.2em}
.tut .hdr .cells{display:grid;grid-template-columns:repeat(32,minmax(0,1fr));gap:3px;margin-top:4px}
.tut .hdr .cells button{display:flex;flex-direction:column;justify-content:center;min-height:52px;padding:5px 7px;border:1px solid color-mix(in srgb,var(--c) 45%,#0d1117);border-radius:4px;background:color-mix(in srgb,var(--c) 13%,#0d1117);color:var(--text);font:inherit;font-size:13.5px;line-height:1.25;text-align:left;cursor:pointer;overflow:hidden}
.tut .hdr .cells button:hover{background:color-mix(in srgb,var(--c) 24%,#0d1117)}.tut .hdr .cells button[aria-pressed=true]{border-color:var(--c);background:color-mix(in srgb,var(--c) 38%,#0d1117);color:#fff}
.tut .hdr .cells b{font:600 14px "JetBrains Mono",monospace;color:var(--head);overflow-wrap:anywhere}.tut .hdr .slim{display:none}
@media(max-width:860px){.tut .hdr{grid-template-columns:minmax(0,1fr)}.tut .hdr .about p{min-height:0}}
@media(max-width:560px){.tut .hdr .wide{display:none}.tut .hdr .slim{display:inline}.tut .hdr .cells button{padding:4px;font-size:13px}.tut .hdr .cells b{font-size:13px}}
`;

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

// Una chiave, per i numeri segreti. (x, y) il centro dell'anello
export const Key = ({ x, y, s = 1, color = "#facc15" }) => <g transform={`translate(${x} ${y}) scale(${s})`}><circle r={6} fill="none" stroke={color} strokeWidth={3.4} /><path d="M6 0h16v6M15 0v5" fill="none" stroke={color} strokeWidth={3.4} /></g>;

// Un tachimetro. f: da 0 a 1; text: il valore scritto sotto la lancetta
export function Gauge({ x, y, r = 62, f, color = C.client, name, text, marks = 10 }) {
  const a = (g) => ((-210 + 240 * g) * Math.PI) / 180, p = (g, k) => [x + r * k * Math.cos(a(g)), y + r * k * Math.sin(a(g))];
  const arc = (g0, g1, k) => { const [x0, y0] = p(g0, k), [x1, y1] = p(g1, k); return `M${x0} ${y0}A${r * k} ${r * k} 0 ${(g1 - g0) * 240 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
  const v = Math.max(0.001, Math.min(1, f)), tip = p(v, 0.74), l = p(v - 0.28, 0.07), q = p(v + 0.28, 0.07);
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.1} fill="url(#k-alu)" stroke="#2b323c" /><circle cx={x} cy={y} r={r} fill="#0b0f16" />
      <path d={arc(0, 1, 0.86)} fill="none" stroke="#232b36" strokeWidth={r * 0.11} /><path d={arc(0, v, 0.86)} fill="none" stroke={color} strokeWidth={r * 0.11} />
      {Array.from({ length: marks + 1 }, (_, i) => { const [x0, y0] = p(i / marks, 0.78), [x1, y1] = p(i / marks, i % 5 ? 0.7 : 0.62); return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#c9d1d9" strokeWidth={i % 5 ? 1 : 2} />; })}
      <polygon points={pts(l, tip, q)} fill="#f87171" /><circle cx={x} cy={y} r={r * 0.1} fill="#c3cbd5" stroke="#2b323c" />
      <text x={x} y={y + r * 0.56} textAnchor="middle" fontSize={Math.max(13, r * 0.23)} fontWeight={700} fill="#fff">{text}</text>
      {name && <Label x={x} y={y + r * 1.1 + 18} bold color={color}>{name}</Label>}
    </g>
  );
}

// Un disturbo radio: il fulmine che rovina un pacchetto in volo
export const Bolt = ({ x, y, s = 1, color = "#facc15" }) => <path d="M4 -16L-8 3h7l-4 14L9 -4H1z" transform={`translate(${x} ${y}) scale(${s})`} fill={color} stroke="#0b0f16" strokeWidth={1.2} strokeLinejoin="round" />;
