// Gli oggetti del capitolo 4 che il kit non ha. I primi vengono dal capitolo 3.
// Come nel kit: (x, y) è il punto d'appoggio, la luce viene da in alto a sinistra.
import { memo, useState } from "react";
import { C, Inline, T } from "base";
import { Glow, Label, Shadow } from "kit";

const pts = (...p) => p.map((q) => q.join(",")).join(" ");
export const mono = { fontFamily: '"JetBrains Mono",monospace' };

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

// ---- strade -----------------------------------------------------------------------------------------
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

// ---- un header da aprire: i campi larghi quanto i loro bit --------------------------------------------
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

// ---- cartelli ----------------------------------------------------------------------------------------------
// Un palo con le frecce, come a un incrocio. rows: [{ text, right, color, on }]. (x, y) è la base del palo
export function Signpost({ x, y, w = 150, rows, gap = 27, foot = 26 }) {
  const top = y - foot - rows.length * gap;
  return (
    <g>
      <Shadow x={x} y={y} w={34} h={6} /><rect x={x - 3.5} y={top - 10} width={7} height={y - top + 10} rx={2} fill="url(#k-steel)" stroke="#2b323c" /><circle cx={x} cy={top - 12} r={5} fill="#c3cbd5" stroke="#2b323c" />
      {rows.map((r, i) => {
        const yy = top + i * gap, h = gap - 5, a = r.right ? x - w * 0.36 : x + w * 0.36, d = r.right ? 1 : -1, tip = a + d * w;
        return <g key={i} opacity={r.dim ? 0.55 : 1}><path d={`M${a} ${yy}H${tip - d * 11}L${tip} ${yy + h / 2}L${tip - d * 11} ${yy + h}H${a}z`} fill={r.color || "#1f5f3a"} stroke={r.on ? "#fff" : "#e8edf2"} strokeWidth={r.on ? 2.2 : 1} /><text x={(a + tip - d * 8) / 2} y={yy + h / 2 + 4.8} textAnchor="middle" fontSize={13} fontWeight={600} fill="#fff">{r.text}</text></g>;
      })}
    </g>
  );
}

// ---- cose di casa ---------------------------------------------------------------------------------------------
export const Tv = memo(({ x, y, w = 90, on = true, color = C.server }) => { const h = w * 0.56; return <g><Shadow x={x} y={y} w={w * 0.7} /><rect x={x - w * 0.16} y={y - 6} width={w * 0.32} height={6} rx={2} fill="#3a4350" /><rect x={x - 3} y={y - 12} width={6} height={8} fill="#3a4350" /><rect x={x - w / 2} y={y - 12 - h} width={w} height={h} rx={3} fill="url(#k-black)" stroke="#8b949e" /><rect x={x - w / 2 + 3} y={y - 9 - h} width={w - 6} height={h - 6} fill={on ? "#10233b" : "#0b0f16"} />{on && <path d={`M${x - w * 0.07} ${y - 12 - h * 0.66}l${w * 0.16} ${h * 0.16}l${-w * 0.16} ${h * 0.16}z`} fill={color} />}</g>; });
export const Printer = memo(({ x, y, w = 60 }) => <g><Shadow x={x} y={y} w={w * 1.1} /><rect x={x - w * 0.32} y={y - w * 0.78} width={w * 0.64} height={w * 0.34} fill="#f6f8fa" stroke="#8b949e" strokeWidth={0.7} /><rect x={x - w / 2} y={y - w * 0.5} width={w} height={w * 0.46} rx={4} fill="url(#k-steel)" stroke="#2b323c" /><rect x={x - w * 0.36} y={y - w * 0.24} width={w * 0.72} height={w * 0.1} rx={2} fill="#0b0f16" /><rect x={x - w * 0.3} y={y - w * 0.18} width={w * 0.6} height={w * 0.16} fill="#f6f8fa" /><circle cx={x + w * 0.38} cy={y - w * 0.4} r={2} fill={C.ok} /></g>);

// Il nastro con i raggi X: (x, y) è il pavimento sotto la macchina. scan: 0..1 quanto è accesa
export function Scanner({ x, y, w = 150, h = 118, lit, label }) {
  return (
    <g>
      <Shadow x={x} y={y} w={w * 1.2} h={9} />
      <rect x={x - w / 2} y={y - h} width={w} height={h - 26} rx={6} fill="url(#k-steel)" stroke="#2b323c" /><rect x={x - w / 2} y={y - h} width={w} height={14} rx={6} fill="#facc15" opacity={0.85} />
      {Array.from({ length: Math.floor(w / 16) }, (_, i) => <path key={i} d={`M${x - w / 2 + 4 + i * 16} ${y - h + 13}l8 -12h7l-8 12z`} fill="#0b0f16" />)}
      <rect x={x - w / 2 + 12} y={y - h + 26} width={w - 24} height={h - 62} fill={lit ? "#0f3b2c" : "#0b0f16"} stroke="#59636f" />{lit && <path d={`M${x} ${y - h + 26}L${x - 34} ${y - 36}H${x + 34}z`} fill={C.ok} opacity={0.22} />}
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={x - w / 2 + 12 + i * 5} y={y - h + 26} width={4} height={h - 62} fill="#1f2933" opacity={0.85} />)}{Array.from({ length: 5 }, (_, i) => <rect key={i} x={x + w / 2 - 17 - i * 5} y={y - h + 26} width={4} height={h - 62} fill="#1f2933" opacity={0.85} />)}
      <rect x={x - w * 0.42} y={y - 26} width={9} height={26} fill="#3a4350" /><rect x={x + w * 0.42 - 9} y={y - 26} width={9} height={26} fill="#3a4350" />
      {label && <Label x={x} y={y - h - 10} bold color="#e6edf3">{label}</Label>}
    </g>
  );
}
export const Belt = ({ x0, x1, y }) => <g><rect x={x0} y={y} width={x1 - x0} height={9} rx={4.5} fill="#2b323c" stroke="#59636f" />{Array.from({ length: Math.floor((x1 - x0) / 26) + 1 }, (_, i) => <circle key={i} cx={x0 + 7 + i * 26} cy={y + 4.5} r={3} fill="#8b949e" />)}</g>;

// ---- cavi, prese, switch ---------------------------------------------------------------------------------------
// Uno switch da parete: (x, y) è il centro in basso
export const Switch = memo(({ x, y, w = 104, h = 24, color = C.ok }) => {
  const n = Math.max(3, Math.floor((w - 14) / 17)), g = (w - 14) / n;
  return <g><rect x={x - w / 2} y={y - h} width={w} height={h} rx={3} fill="url(#k-steel)" stroke="#59636f" strokeWidth={0.8} />{Array.from({ length: n }, (_, i) => <g key={i}><rect x={x - w / 2 + 7 + i * g + g * 0.12} y={y - h * 0.62} width={g * 0.76} height={h * 0.48} rx={1} fill="#07090d" stroke="#59636f" strokeWidth={0.6} /><circle cx={x - w / 2 + 7 + i * g + g / 2} cy={y - h * 0.8} r={1.5} fill={color} /></g>)}</g>;
});
// Lo spinotto in fondo a un cavo. dir: da che parte guarda ("up", "down", "left", "right")
export const Plug = ({ x, y, dir = "down", color = C.client, s = 1 }) => <g transform={`translate(${x} ${y}) rotate(${{ down: 0, left: 90, up: 180, right: 270 }[dir]}) scale(${s})`}><rect x={-5} y={-13} width={10} height={6} rx={1.5} fill={color} /><rect x={-6} y={-8} width={12} height={9} rx={1.2} fill="#dfe7ef" stroke="#59636f" strokeWidth={0.7} /><path d="M-3.5 -1v-3.4M-1.2 -1v-3.4M1.2 -1v-3.4M3.5 -1v-3.4" stroke="#b45309" strokeWidth={0.9} /></g>;
export const Desk = memo(({ x, y, w = 200, h = 26 }) => <g><rect x={x - w / 2} y={y} width={w} height={6} rx={2} fill="url(#t-wood)" stroke="#4a2f17" strokeWidth={0.8} /><rect x={x - w / 2 + 8} y={y + 6} width={5} height={h - 6} fill="#5a3a1e" /><rect x={x + w / 2 - 13} y={y + 6} width={5} height={h - 6} fill="#5a3a1e" /></g>);
export const Screen = memo(({ x, y, w = 58 }) => { const h = w * 0.62; return <g><rect x={x - w * 0.16} y={y - 4} width={w * 0.32} height={4} rx={1} fill="#59636f" /><rect x={x - 2.5} y={y - 11} width={5} height={8} fill="#59636f" /><rect x={x - w / 2} y={y - 10 - h} width={w} height={h} rx={3} fill="url(#k-black)" stroke="#8b949e" strokeWidth={0.8} /><rect x={x - w / 2 + 3} y={y - 7 - h} width={w - 6} height={h - 6} fill="#10233b" /><path d={`M${x - w * 0.36} ${y - 14 - h * 0.62}h${w * 0.4}M${x - w * 0.36} ${y - 14 - h * 0.42}h${w * 0.55}M${x - w * 0.36} ${y - 14 - h * 0.22}h${w * 0.3}`} stroke="#3d6ea5" strokeWidth={2} /></g>; });
// Interruttori DIP: un blocchetto con le levette. bits: stringa di 0 e 1; tone(i) colora la levetta
export function Dip({ x, y, bits, g = 22, h = 44, tone = () => "#f6f8fa", from = 0 }) {
  const w = bits.length * g + 8;
  return (
    <g>
      <rect x={x + 1.5} y={y + 3} width={w} height={h} rx={3} fill="#000" opacity={0.4} /><rect x={x} y={y} width={w} height={h} rx={3} fill="#1d4ed8" stroke="#0b2f86" /><path d={`M${x + 3} ${y + 2}h${w - 6}`} stroke="#fff" opacity={0.35} strokeWidth={1.6} />
      {[...bits].map((b, i) => { const l = x + 4 + i * g + g * 0.2, sw = g * 0.6, top = y + h * 0.16, sh = h * 0.68; return <g key={i}><rect x={l} y={top} width={sw} height={sh} rx={1.6} fill="#0a1f57" /><rect x={l + 1} y={b === "1" ? top + 1 : top + sh / 2} width={sw - 2} height={sh / 2 - 1} rx={1.2} fill={tone(i + from)} stroke="#64748b" strokeWidth={0.5} /></g>; })}
    </g>
  );
}
export const Key = ({ x, y, s = 1, color = "#facc15" }) => <g transform={`translate(${x} ${y}) scale(${s})`}><circle r={6} fill="none" stroke={color} strokeWidth={3.4} /><path d="M6 0h16v6M15 0v5" fill="none" stroke={color} strokeWidth={3.4} /></g>;

