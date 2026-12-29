// Le cose di questo capitolo: il progetto di una tabella, gli sportelli dei tipi, la sbarra dei vincoli, il tritacarte, i pacchi con il cartellino, i cibi.
// Il resto (fogli, persone, distributore di numeri) viene da objects.jsx. Se non c'è scritto altro, x è il centro e y il pavimento.
import { memo } from "react";
import { C, clamp } from "base";
import { Glow, Label, Led, Materials, Shadow } from "kit";
import { Pizza, mono, pick } from "objects";

// Un colore per ogni cosa, uguale in tutto il capitolo
export const INK = { person: C.client, food: C.cache, server: C.server };

export const DEFS = () => (
  <Materials id="s" fade={{ blue: ["#2c62a3", "#1b4378"], card: ["#d8a768", "#a97a41"], cardSide: [["#8b6232", "#6b4922"], "x"], cardTop: ["#e9c48e", "#cb9b5c"], tapeOn: ["#f3e4c4", "#d9c293"], cookie: ["#dda35c", "#a9692c"], chip: ["#f8cf62", "#d6962a"], sauce: ["#e8553b", "#b0301f"], bowl: ["#e9eff6", "#a9b6c5"], pasta: ["#f7dc8d", "#dca945"] }}>
    <pattern id="s-grid" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M13 0H0V13" stroke="#fff" strokeOpacity=".13" strokeWidth=".8" fill="none" /></pattern>
    <pattern id="s-stripe" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="skewX(-28)"><rect width="22" height="22" fill="#f6f8fa" /><rect width="11" height="22" fill="#d0342c" /></pattern>
  </Materials>
);

// ---- il progetto di una tabella ------------------------------------------------------------------------------------------
// Carta da progetto: una riga per colonna, con nome, tipo e valori ammessi. (x, y) è l'angolo in alto a sinistra.
// rows: [{ name, type, ok, key: "pk" | "fk" | "both", mark }]; mark accende la riga con quel colore, dim la spegne, strike la barra
const CH = 7.83;
export const plan = ({ x = 0, y = 0, name, rows, w = 330, rh = 25, wide = false }) => ({ x, y, name, rows, w, rh, wide, h: 44 + rows.length * rh + 10, end: y + 54 + rows.length * rh, row: (r) => y + 44 + r * rh + rh / 2 });
export function Blueprint({ at, choose, opacity = 1 }) {
  const { x, y, name, rows, w, h, rh, wide, row } = at, key = rows.some((r) => r.key === "both") ? 28 : rows.some((r) => r.key) ? 20 : 0, c1 = x + 13 + key, c2 = c1 + Math.max(...rows.map((r) => r.name.length)) * CH + 16, c3 = x + w - 58;
  return (
    <g opacity={opacity}>
      <rect x={x + 3} y={y + 6} width={w} height={h} rx={3} fill="#000" opacity={0.45} /><rect x={x} y={y} width={w} height={h} rx={3} fill="url(#s-blue)" stroke="#16365f" /><rect x={x} y={y} width={w} height={h} rx={3} fill="url(#s-grid)" />
      <rect x={x + 5} y={y + 5} width={w - 10} height={h - 10} fill="none" stroke="#dcebff" strokeOpacity={0.55} />
      <text x={x + 14} y={y + 26} fontSize={15} fontWeight={700} fill="#fff" style={mono}>{name}</text><line x1={x + 5} x2={x + w - 5} y1={y + 37} y2={y + 37} stroke="#dcebff" strokeOpacity={0.55} />
      {rows.map((r, i) => { const cy = row(i); return (
        <g key={i} opacity={r.dim ? 0.38 : 1}>
          {r.mark && <rect x={x + 8} y={cy - rh / 2 + 1} width={w - 16} height={rh - 2} rx={3} fill={r.mark} fillOpacity={0.42} stroke={r.mark} />}
          {r.key && <text x={x + 13} y={cy + 4.6} fontSize={13} fontWeight={700} fill={r.key === "pk" ? "#ffe08a" : "#ffffff"} style={mono}>{{ pk: "P", fk: "F", both: "PF" }[r.key]}</text>}
          <text x={c1} y={cy + 4.6} fontSize={13} fontWeight={700} fill="#fff" style={mono}>{r.name}</text><text x={c2} y={cy + 4.6} fontSize={13} fill="#cfe3ff" style={mono}>{r.type}</text>
          {wide && r.ok && <text x={c3} y={cy + 4.6} fontSize={13} fill="#ffe08a" style={mono}>{r.ok}</text>}
          {r.strike && <line x1={c1 - 3} x2={c2 + r.type.length * CH + 3} y1={cy} y2={cy} stroke="#ff9c94" strokeWidth={2.4} />}
          {choose && <rect x={x} y={cy - rh / 2} width={w} height={rh} fill="#fff" fillOpacity={0} style={{ cursor: "pointer" }} onClick={() => choose(i)} />}
        </g>
      ); })}
    </g>
  );
}

// ---- un tipo è uno sportello con una fessura della sua forma --------------------------------------------------------------
// state: "ok", "no" o niente. (x, y) è l'angolo in alto a sinistra
export const Slot = memo(function Slot({ x, y, w = 190, h = 104, type, hint, state, digits }) {
  const cx = x + w / 2, c = state === "ok" ? C.ok : state === "no" ? C.bad : "#7d8896";
  return (
    <g>
      {state && <Glow x={cx} y={y + h / 2} r={w * 0.72} color={c} opacity={0.45} />}
      <polygon points={`${x + w},${y} ${x + w + 8},${y - 6} ${x + w + 8},${y + h - 6} ${x + w},${y + h}`} fill="url(#o-enamelSide)" /><polygon points={`${x},${y} ${x + 8},${y - 6} ${x + w + 8},${y - 6} ${x + w},${y}`} fill="url(#o-enamelTop)" />
      <rect x={x} y={y} width={w} height={h} rx={2} fill="url(#o-enamel)" stroke={state ? c : "#34423c"} strokeWidth={state ? 2.4 : 1} />
      <rect x={x + 10} y={y + 9} width={w - 34} height={25} rx={3} fill="url(#o-paper)" stroke="#8a7a45" /><text x={x + 18} y={y + 26.5} fontSize={13} fontWeight={700} fill="#1b2028" style={mono}>{type}</text>
      <circle cx={x + w - 12} cy={y + 21} r={5} fill={state ? c : "#222b28"} stroke="#0b0f16" />
      <rect x={x + 10} y={y + 43} width={w - 20} height={26} rx={3} fill="#0a0e13" stroke="#d6e0db" strokeOpacity={0.6} />
      {digits && Array.from({ length: digits }, (_, i) => { const n = Math.min(digits, 20), gw = (w - 26) / n; return <rect key={i} x={x + 13 + i * gw} y={y + 47} width={gw - 1.6} height={18} rx={1} fill="#26313b" />; })}
      <text x={cx} y={y + h - 13} textAnchor="middle" fontSize={13} fill="#10201a" fontWeight={600}>{hint}</text>
    </g>
  );
});

// ---- un vincolo è una sbarra ----------------------------------------------------------------------------------------------
// up (da 0 a 1): quanto è alzata. off: c'è, ma nessuno l'ha collegata
export function Barrier({ x, y, w = 130, h = 74, up = 0, color = C.idle, sign, off }) {
  const t = y - h, a = -78 * clamp(up);
  return (
    <g>
      <Shadow x={x} y={y} w={54} /><rect x={x - 14} y={t} width={28} height={h} rx={3} fill="url(#k-steel)" stroke="#7d8896" /><polygon points={`${x + 14},${t} ${x + 21},${t - 5} ${x + 21},${y - 5} ${x + 14},${y}`} fill="url(#k-steelSide)" /><rect x={x - 9} y={t + 24} width={18} height={11} rx={2} fill="#0b0f16" /><Led x={x} y={t + 29.5} color={off ? C.idle : color} r={3} />
      <g transform={`rotate(${a} ${x} ${t + 11})`}><rect x={x - 22} y={t + 5} width={w + 22} height={12} rx={4} fill="url(#s-stripe)" stroke="#5a1713" opacity={off ? 0.5 : 1} /><rect x={x - 22} y={t + 5} width={w + 22} height={3} rx={1.5} fill="#fff" opacity={0.4} /></g>
      <circle cx={x} cy={t + 11} r={6} fill="url(#k-alu)" stroke="#39434f" />
      {off && <path d={`M${x + 14} ${y - 12}q18 2 20 -10M${x + 40} ${y - 26}q6 -10 14 -8`} stroke="#8b949e" strokeWidth={2.4} fill="none" strokeLinecap="round" />}
      {sign && <Label x={x} y={y + 19} bold color="#e6edf3" mono>{sign}</Label>}
    </g>
  );
}

// ---- il tritacarte: quello che entra non torna -----------------------------------------------------------------------------
// strips (da 0 a 1): quante strisce sono già cadute nel cesto
export const Shredder = memo(function Shredder({ x, y, w = 116, h = 112, strips = 0, on }) {
  const l = x - w / 2, t = y - h, n = Math.round(16 * clamp(strips));
  return (
    <g>
      <Shadow x={x} y={y} w={w * 1.25} />{on && <Glow x={x} y={t + 10} r={w * 0.7} color={C.bad} opacity={0.55} />}
      <rect x={l + 7} y={t + 34} width={w - 14} height={h - 34} fill="url(#o-pane)" stroke="#8fa3b8" /><g>{Array.from({ length: n }, (_, i) => <path key={i} d={`M${l + 13 + (i * (w - 28)) / 15} ${y - 4}q${pick(i, 9) - 4} ${-12 - pick(i + 5, 8)} ${pick(i + 2, 7) - 3} ${-24 - pick(i + 9, 26)}`} stroke={i % 4 ? "#f1ead8" : "#9cc6f5"} strokeWidth={3} fill="none" />)}</g>
      <polygon points={`${l + w},${t} ${l + w + 10},${t - 7} ${l + w + 10},${t + 29} ${l + w},${t + 36}`} fill="url(#k-steelSide)" /><polygon points={`${l},${t} ${l + 10},${t - 7} ${l + w + 10},${t - 7} ${l + w},${t}`} fill="url(#k-steelTop)" /><rect x={l} y={t} width={w} height={36} rx={2} fill="url(#k-steel)" stroke="#7d8896" />
      <path d={`M${l + 14} ${t - 3.5}h${w - 20}`} stroke="#05080c" strokeWidth={4} /><rect x={l + 10} y={t + 12} width={w - 44} height={12} rx={2} fill="#0b0f16" /><Led x={l + w - 14} y={t + 18} color={on ? C.bad : C.ok} r={2.6} />
    </g>
  );
});

// ---- un pacco, con il cartellino della data ---------------------------------------------------------------------------------
// tag: il testo; null vuol dire che il cartellino non c'è, "" che c'è ed è bianco. gone: annullato, non partirà
export const Parcel = memo(function Parcel({ x, y, w = 92, tag, gone, color = C.ok }) {
  const h = w * 0.68, l = x - w / 2, t = y - h, d = w * 0.16;
  return (
    <g>
      <Shadow x={x + 4} y={y} w={w * 1.3} />
      <g opacity={gone ? 0.45 : 1}><polygon points={`${l + w},${t} ${l + w + d},${t - d * 0.7} ${l + w + d},${y - d * 0.7} ${l + w},${y}`} fill="url(#s-cardSide)" /><polygon points={`${l},${t} ${l + d},${t - d * 0.7} ${l + w + d},${t - d * 0.7} ${l + w},${t}`} fill="url(#s-cardTop)" /><rect x={l} y={t} width={w} height={h} fill="url(#s-card)" stroke="#6b4922" strokeWidth={0.8} /><rect x={x - 8} y={t} width={16} height={h * 0.42} fill="url(#s-tapeOn)" opacity={0.85} /><polygon points={`${x - 8},${t} ${x - 8 + d},${t - d * 0.7} ${x + 8 + d},${t - d * 0.7} ${x + 8},${t}`} fill="#f3e4c4" opacity={0.85} /></g>
      {tag === null ? <rect x={x - 46} y={y - 30} width={92} height={23} rx={4} fill="#0b0f16aa" stroke="#e6edf3" strokeWidth={1.6} strokeDasharray="5 4" /> : tag !== undefined && <><rect x={x - 46} y={y - 30} width={92} height={23} rx={4} fill="url(#o-paper)" stroke={color} strokeWidth={2} /><text x={x} y={y - 13.6} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028" style={mono}>{tag}</text></>}
    </g>
  );
});

// ---- i cibi. (x, y) è il centro ---------------------------------------------------------------------------------------------
export const Cookie = ({ x, y, r = 16 }) => <g><circle cx={x + 1.5} cy={y + 2.5} r={r} fill="#000" opacity={0.35} /><circle cx={x} cy={y} r={r} fill="url(#s-cookie)" stroke="#6f431a" strokeWidth={1} />{[[-0.42, -0.3], [0.2, -0.5], [0.5, 0.05], [-0.1, 0.05], [-0.5, 0.35], [0.18, 0.5]].map(([a, b], i) => <circle key={i} cx={x + a * r} cy={y + b * r} r={r * (0.13 + (i % 3) * 0.03)} fill="#4a2912" />)}</g>;
export const Nachos = ({ x, y, r = 16 }) => <g>{[[-0.5, 0.2, -18], [0.5, 0.25, 24], [0, -0.25, 4]].map(([a, b, rot], i) => <g key={i} transform={`translate(${x + a * r} ${y + b * r}) rotate(${rot})`}><path d={`M0 ${-r * 0.75}L${r * 0.75} ${r * 0.55}Q0 ${r * 0.8} ${-r * 0.75} ${r * 0.55}z`} fill="url(#s-chip)" stroke="#8f5d15" strokeWidth={1} strokeLinejoin="round" /><path d={`M${-r * 0.2} ${r * 0.1}l${r * 0.12} ${r * 0.14}M${r * 0.15} ${-r * 0.12}l${r * 0.1} ${r * 0.14}`} stroke="#b3741c" strokeWidth={1.4} /></g>)}</g>;
export const Lasagna = ({ x, y, r = 16 }) => { const w = r * 2, l = x - r, t = y - r * 0.7; return <g><ellipse cx={x} cy={y + r * 0.72} rx={r * 1.35} ry={r * 0.26} fill="url(#s-bowl)" stroke="#6b7785" />{[0, 1, 2].map((i) => <g key={i}><rect x={l} y={t + i * r * 0.46 + r * 0.16} width={w} height={r * 0.2} fill="url(#s-pasta)" /><rect x={l} y={t + i * r * 0.46 + r * 0.34} width={w} height={r * 0.28} fill="url(#s-sauce)" /></g>)}<path d={`M${l - 1} ${t + r * 0.2}v${-r * 0.16}h${w + 2}v${r * 0.3}q${-r * 0.15} ${r * 0.2} ${-r * 0.3} 0q${-r * 0.4} ${-r * 0.16} ${-r * 0.8} 0q${-r * 0.2} ${r * 0.26} ${-r * 0.4} 0z`} fill="#ffe6a3" stroke="#a9762a" strokeWidth={0.7} /></g>; };
export const Spaghetti = ({ x, y, r = 16 }) => <g><path d={`M${x - r * 1.25} ${y}a${r * 1.25} ${r * 0.95} 0 0 0 ${r * 2.5} 0z`} fill="url(#s-bowl)" stroke="#6b7785" /><ellipse cx={x} cy={y - r * 0.12} rx={r * 1.05} ry={r * 0.5} fill="url(#s-pasta)" stroke="#a9762a" strokeWidth={0.8} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${x - r * 0.85 + i * r * 0.2} ${y - r * 0.05}q${r * 0.4} ${-r * 0.7} ${r * 0.95} ${-r * 0.02}`} stroke="#c98f2e" strokeWidth={1.2} fill="none" />)}<ellipse cx={x} cy={y - r * 0.38} rx={r * 0.42} ry={r * 0.22} fill="url(#s-sauce)" /></g>;
const DISH = { pizza: Pizza, cookies: Cookie, nachos: Nachos, lasagna: Lasagna, pasta: Spaghetti, spaghetti: Spaghetti };
export const Food = memo(function Food({ name, ...p }) { const F = DISH[name]; return <F {...p} />; });

// ---- la matita che corregge. (x, y) è la punta ---------------------------------------------------------------------------------
export const Pencil = ({ x, y, s = 1, color = "#f0b429" }) => <g transform={`translate(${x} ${y}) rotate(-52) scale(${s})`}><path d="M0 0L13 -5V5z" fill="#efd3a4" stroke="#6b4922" strokeWidth={0.7} /><path d="M0 0L5 -2V2z" fill="#23272e" /><rect x={13} y={-5} width={46} height={10} fill={color} stroke="#7a5514" strokeWidth={0.7} /><rect x={13} y={-5} width={46} height={3} fill="#fff" opacity={0.35} /><rect x={59} y={-5} width={6} height={10} fill="url(#k-alu)" /><rect x={65} y={-5} width={9} height={10} rx={3} fill="#e58a94" /></g>;

// ---- la pressa: entra un progetto, esce un foglio vuoto --------------------------------------------------------------------------
// down (da 0 a 1): quanto è scesa. (x, y) è il centro del piano
export const Press = memo(function Press({ x, y, w = 150, h = 170, down = 0, on, sign = "CREATE TABLE" }) {
  const l = x - w / 2, t = y - h, d = clamp(down) * (h - 108);
  return (
    <g>
      <Shadow x={x} y={y + 26} w={w * 1.3} />{on && <Glow x={x} y={y - 26} r={w * 0.7} color={C.server} opacity={0.5} />}
      {[l + 4, l + w - 16].map((q) => <rect key={q} x={q} y={t + 10} width={12} height={h} fill="url(#k-alu)" stroke="#59636f" strokeWidth={0.7} />)}
      <rect x={x - 9} y={t + 34} width={18} height={30 + d} fill="url(#k-alu)" stroke="#59636f" /><rect x={l + 18} y={t + 60 + d} width={w - 36} height={24} rx={2} fill="url(#k-steel)" stroke="#8b98a8" /><rect x={l + 18} y={t + 60 + d} width={w - 36} height={3} fill="#fff" opacity={0.3} />
      <polygon points={`${l + w},${t} ${l + w + 10},${t - 7} ${l + w + 10},${t + 29} ${l + w},${t + 36}`} fill="url(#k-steelSide)" /><polygon points={`${l},${t} ${l + 10},${t - 7} ${l + w + 10},${t - 7} ${l + w},${t}`} fill="url(#k-steelTop)" /><rect x={l} y={t} width={w} height={36} rx={3} fill="url(#k-steel)" stroke={on ? C.server : "#7d8896"} strokeWidth={on ? 2.2 : 1} /><rect x={l + 9} y={t + 7} width={w - 18} height={22} rx={3} fill="#0d131a" /><text x={x} y={t + 22.5} textAnchor="middle" fontSize={13} fontWeight={700} fill={on ? "#d8c8ff" : "#aeb8c4"} style={mono}>{sign}</text>
      <rect x={l - 10} y={y} width={w + 20} height={24} rx={2} fill="url(#k-steel)" stroke="#7d8896" /><rect x={l - 10} y={y} width={w + 20} height={3} fill="#fff" opacity={0.25} />
    </g>
  );
});

// ---- le estremità di una linea in un diagramma ER ----------------------------------------------------------------------------------
// Il segno sta contro la tabella, e guarda verso la linea. dir: "l", "r", "u", "d", da che parte va la linea.
// kind: "1" una sola, "01" nessuna o una, "0n" nessuna, una o molte
export const End = ({ x, y, dir, kind, color = "#e6edf3" }) => <g transform={`translate(${x} ${y}) rotate(${{ r: 0, d: 90, l: 180, u: 270 }[dir]})`} stroke={color} strokeWidth={1.9} fill="none">{kind === "0n" ? <><path d="M0 -7L12 0L0 7" /><circle cx={17.5} cy={0} r={5.2} fill="#0b0f16" /></> : <><path d="M8 -7.5V7.5" />{kind === "01" && <circle cx={14.5} cy={0} r={5.2} fill="#0b0f16" />}</>}</g>;

// ---- un foglio di calendario. text sul rosso, big sotto. (x, y) è il centro ------------------------------------------------------
export const Leaf = memo(function Leaf({ x, y, w = 96, month, day, year, bad }) {
  const h = w * 1.12, l = x - w / 2, t = y - h / 2;
  return (
    <g>
      <rect x={l + 3} y={t + 6} width={w} height={h} rx={5} fill="#000" opacity={0.45} />{[3, 0].map((d) => <rect key={d} x={l + d} y={t + d} width={w} height={h} rx={5} fill="url(#o-paper)" stroke="#8a836f" strokeWidth={0.7} />)}
      <path d={`M${l} ${t + h * 0.27}V${t + 5}q0 -5 5 -5h${w - 10}q5 0 5 5v${h * 0.27 - 5}z`} fill={bad ? "#59636f" : "url(#o-red)"} />{[0.27, 0.73].map((f) => <g key={f}><circle cx={l + w * f} cy={t + 6} r={4} fill="#0b0f16" /><rect x={l + w * f - 2} y={t - 7} width={4} height={14} rx={2} fill="url(#k-alu)" /></g>)}
      <text x={x} y={t + h * 0.22} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">{bad ? "errore" : month}</text>
      {bad ? <path d={`M${x - 15} ${t + h * 0.45}l30 30m0 -30l-30 30`} stroke={C.bad} strokeWidth={5} strokeLinecap="round" /> : <><text x={x} y={t + h * 0.68} textAnchor="middle" fontSize={w * 0.42} fontWeight={700} fill="#1b2028">{day}</text><text x={x} y={t + h * 0.89} textAnchor="middle" fontSize={14} fontWeight={600} fill="#5b6776">{year}</text></>}
    </g>
  );
});

export const GALLERY = {
  Blueprint: [360, 200, (x) => <Blueprint at={plan({ x: x - 165, y: 12, name: "person", wide: true, rows: [{ name: "person_id", type: "smallint", key: "pk" }, { name: "fname", type: "varchar(20)" }, { name: "gender", type: "char(1)", ok: "M, F", mark: C.cache }, { name: "address", type: "varchar(100)", strike: true }] })} />],
  Slot: [430, 140, (x) => <><Slot x={x - 200} y={14} type="varchar(20)" hint="fino a 20 lettere" digits={20} state="ok" /><Slot x={x + 8} y={14} type="char(1)" hint="una lettera" digits={1} state="no" /></>],
  Barrier: [560, 180, (x, y) => <><Barrier x={x - 240} y={y - 24} w={110} color={C.bad} sign="check" /><Barrier x={x - 60} y={y - 24} w={110} up={1} color={C.ok} sign="check" /><Barrier x={x + 110} y={y - 24} w={110} up={1} off sign="check" /></>],
  Shredder: [300, 160, (x, y) => <><Shredder x={x - 74} y={y} /><Shredder x={x + 70} y={y} strips={1} on /></>],
  Parcel: [470, 120, (x, y) => <><Parcel x={x - 160} y={y} tag="3 nov" /><Parcel x={x - 10} y={y} tag={null} /><Parcel x={x + 140} y={y} tag="" gone /></>],
  Food: [420, 90, (x) => ["pizza", "cookies", "nachos", "lasagna", "spaghetti"].map((n, i) => <Food key={n} name={n} x={x - 160 + i * 80} y={36} r={24} />)],
  Pencil: [110, 100, (x) => <Pencil x={x - 26} y={70} />],
  Press: [420, 230, (x, y) => <><Press x={x - 100} y={y - 26} /><Press x={x + 100} y={y - 26} down={1} on /></>],
  End: [220, 70, (x) => <><line x1={x - 80} x2={x + 80} y1={26} y2={26} stroke="#e6edf3" strokeWidth={2} strokeDasharray="6 4" /><rect x={x - 100} y={8} width={20} height={36} fill="url(#o-paper)" /><rect x={x + 80} y={8} width={20} height={36} fill="url(#o-paper)" /><End x={x - 80} y={26} dir="r" kind="01" /><End x={x + 80} y={26} dir="l" kind="0n" /></>],
  Leaf: [250, 150, (x) => <><Leaf x={x - 60} y={66} month="dicembre" day="21" year="1980" /><Leaf x={x + 60} y={66} bad /></>],
};
