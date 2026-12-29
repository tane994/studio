// Le cose del capitolo 2 che tornano negli esercizi (la sbarra, i cibi, i fogli di calendario), e quelle nuove: la palestra, la cartolina, il quaderno, le tessere degli errori.
// Il resto (fogli, persone, distributore di numeri) viene da objects.jsx. Se non c'è scritto altro, x è il centro e y il pavimento.
import { memo } from "react";
import { C, clamp } from "base";
import { Glow, Label, Led, Materials, Shadow } from "kit";
import { Cross, KeyMark, Person, Pizza, mono } from "objects";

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

// ---- i cibi. (x, y) è il centro ---------------------------------------------------------------------------------------------
export const Cookie = ({ x, y, r = 16 }) => <g><circle cx={x + 1.5} cy={y + 2.5} r={r} fill="#000" opacity={0.35} /><circle cx={x} cy={y} r={r} fill="url(#s-cookie)" stroke="#6f431a" strokeWidth={1} />{[[-0.42, -0.3], [0.2, -0.5], [0.5, 0.05], [-0.1, 0.05], [-0.5, 0.35], [0.18, 0.5]].map(([a, b], i) => <circle key={i} cx={x + a * r} cy={y + b * r} r={r * (0.13 + (i % 3) * 0.03)} fill="#4a2912" />)}</g>;
export const Nachos = ({ x, y, r = 16 }) => <g>{[[-0.5, 0.2, -18], [0.5, 0.25, 24], [0, -0.25, 4]].map(([a, b, rot], i) => <g key={i} transform={`translate(${x + a * r} ${y + b * r}) rotate(${rot})`}><path d={`M0 ${-r * 0.75}L${r * 0.75} ${r * 0.55}Q0 ${r * 0.8} ${-r * 0.75} ${r * 0.55}z`} fill="url(#s-chip)" stroke="#8f5d15" strokeWidth={1} strokeLinejoin="round" /><path d={`M${-r * 0.2} ${r * 0.1}l${r * 0.12} ${r * 0.14}M${r * 0.15} ${-r * 0.12}l${r * 0.1} ${r * 0.14}`} stroke="#b3741c" strokeWidth={1.4} /></g>)}</g>;
export const Lasagna = ({ x, y, r = 16 }) => { const w = r * 2, l = x - r, t = y - r * 0.7; return <g><ellipse cx={x} cy={y + r * 0.72} rx={r * 1.35} ry={r * 0.26} fill="url(#s-bowl)" stroke="#6b7785" />{[0, 1, 2].map((i) => <g key={i}><rect x={l} y={t + i * r * 0.46 + r * 0.16} width={w} height={r * 0.2} fill="url(#s-pasta)" /><rect x={l} y={t + i * r * 0.46 + r * 0.34} width={w} height={r * 0.28} fill="url(#s-sauce)" /></g>)}<path d={`M${l - 1} ${t + r * 0.2}v${-r * 0.16}h${w + 2}v${r * 0.3}q${-r * 0.15} ${r * 0.2} ${-r * 0.3} 0q${-r * 0.4} ${-r * 0.16} ${-r * 0.8} 0q${-r * 0.2} ${r * 0.26} ${-r * 0.4} 0z`} fill="#ffe6a3" stroke="#a9762a" strokeWidth={0.7} /></g>; };
export const Spaghetti = ({ x, y, r = 16 }) => <g><path d={`M${x - r * 1.25} ${y}a${r * 1.25} ${r * 0.95} 0 0 0 ${r * 2.5} 0z`} fill="url(#s-bowl)" stroke="#6b7785" /><ellipse cx={x} cy={y - r * 0.12} rx={r * 1.05} ry={r * 0.5} fill="url(#s-pasta)" stroke="#a9762a" strokeWidth={0.8} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${x - r * 0.85 + i * r * 0.2} ${y - r * 0.05}q${r * 0.4} ${-r * 0.7} ${r * 0.95} ${-r * 0.02}`} stroke="#c98f2e" strokeWidth={1.2} fill="none" />)}<ellipse cx={x} cy={y - r * 0.38} rx={r * 0.42} ry={r * 0.22} fill="url(#s-sauce)" /></g>;
const DISH = { pizza: Pizza, cookies: Cookie, nachos: Nachos, lasagna: Lasagna, pasta: Spaghetti, spaghetti: Spaghetti };
export const Food = memo(function Food({ name, ...p }) { const F = DISH[name]; return <F {...p} />; });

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

// ---- la palestra. y è il pavimento ----------------------------------------------------------------------------------------------
export const Dumbbell = ({ x, y, s = 1, color = "#3b4653" }) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-9} y={-10} width={18} height={5} rx={2} fill="url(#k-alu)" />{[-1, 1].map((k) => <g key={k}><rect x={k * 13 - 5} y={-16} width={10} height={16} rx={3} fill={color} stroke="#0b0f16" strokeWidth={0.8} /><rect x={k * 20 - 3} y={-13} width={6} height={10} rx={2} fill={color} stroke="#0b0f16" strokeWidth={0.8} /><rect x={k * 13 - 5} y={-16} width={10} height={4} rx={2} fill="#fff" opacity={0.2} /></g>)}</g>;
export const Kettlebell = ({ x, y, r = 13, color = "#c2577a" }) => <g><Shadow x={x} y={y} w={r * 2.8} /><path d={`M${x - r * 0.62} ${y - r * 1.5}q${-r * 0.1} ${-r * 1.1} ${r * 0.62} ${-r * 1.1}q${r * 0.72} 0 ${r * 0.62} ${r * 1.1}`} fill="none" stroke="#59636f" strokeWidth={r * 0.34} /><circle cx={x} cy={y - r * 0.95} r={r} fill={color} stroke="#0b0f16" strokeWidth={0.8} /><circle cx={x - r * 0.35} cy={y - r * 1.3} r={r * 0.26} fill="#fff" opacity={0.3} /></g>;
export const WeightRack = memo(function WeightRack({ x, y, w = 150, h = 92 }) {
  const l = x - w / 2, n = Math.floor((w - 20) / 50);
  return <g><Shadow x={x} y={y} w={w * 1.15} />{[l + 6, l + w - 6].map((q) => <path key={q} d={`M${q} ${y}V${y - h}`} stroke="#6b7785" strokeWidth={7} strokeLinecap="round" />)}{[0, 1].map((r) => { const sy = y - 24 - r * 42; return <g key={r}><rect x={l} y={sy} width={w} height={7} rx={2} fill="url(#k-steel)" stroke="#8b98a8" strokeWidth={0.7} />{Array.from({ length: n }, (_, i) => <Dumbbell key={i} x={l + (w / n) * (i + 0.5)} y={sy} s={0.9} color={["#c2577a", "#3f7fbf", "#2f8f6b"][(i + r) % 3]} />)}</g>; })}</g>;
});
export const CourseBoard = memo(({ x, y, w = 150, rows }) => { const h = 34 + rows.length * 22; return <g><rect x={x - w / 2 + 3} y={y + 4} width={w} height={h} rx={5} fill="#000" opacity={0.4} /><rect x={x - w / 2} y={y} width={w} height={h} rx={5} fill="#f1f5f9" stroke="#8b98a8" strokeWidth={3} /><text x={x} y={y + 21} textAnchor="middle" fontSize={13} fontWeight={700} fill="#6d3fc4">CORSI</text>{rows.map((r, i) => <text key={r} x={x} y={y + 42 + i * 22} textAnchor="middle" fontSize={14} fontWeight={600} fill="#1b2028">{r}</text>)}</g>; });

// ---- la cartolina e il quaderno. (x, y) è il centro --------------------------------------------------------------------------------
export const Postcard = ({ x, y, w = 420, h = 200, small }) => {
  const l = x - w / 2, t = y - h / 2, m = small ? l + w * 0.44 : l + w * 0.5, ink = "#24425f", hand = { fontFamily: '"Segoe Print","Bradley Hand",cursive' };
  return (
    <g transform={`rotate(-1.6 ${x} ${y})`}>
      <rect x={l + 4} y={t + 7} width={w} height={h} rx={4} fill="#000" opacity={0.45} /><rect x={l} y={t} width={w} height={h} rx={4} fill="#f7f0dc" stroke="#a99c78" />
      <path d={`M${m} ${t + 18}V${t + h - 18}`} stroke="#b8a982" strokeWidth={1.4} />
      {["Ho cambiato", "casa! Scrivetemi", "qui, d'ora in poi.", "", "Susan"].map((s, i) => <text key={i} x={l + 16} y={t + 46 + i * 24} fontSize={small ? 13 : 15} fill={ink} style={hand}>{s}</text>)}
      <rect x={l + w - 56} y={t + 14} width={42} height={50} fill="#fff" stroke="#b8a982" strokeDasharray="3 2.4" /><rect x={l + w - 52} y={t + 18} width={34} height={42} fill="#3f7fbf" /><path d={`M${l + w - 52} ${t + 60}v-12l10 -12l8 9l6 -6l10 12v9z`} fill="#1b4378" /><circle cx={l + w - 27} cy={t + 28} r={4.5} fill="#ffe08a" />
      {[0, 1].map((i) => <circle key={i} cx={l + w - 62} cy={t + 36} r={19 - i * 4} fill="none" stroke="#4b5058" strokeWidth={1.3} opacity={0.6} />)}
      {["14 Elm St.", "Salem, MA", "01970"].map((s, i) => <g key={s}><path d={`M${m + 12} ${t + 101 + i * 32}H${l + w - 14}`} stroke="#b8a982" /><text x={m + 14} y={t + 96 + i * 32} fontSize={16} fontWeight={700} fill={ink} style={i === 2 ? { ...mono, letterSpacing: "2px" } : hand}>{s}</text></g>)}
    </g>
  );
};
// rows: [[titolo, minuti, elenco], ...]
export const Notebook = ({ x, y, w = 560, rows, small }) => {
  const rh = small ? 92 : 44, h = 58 + rows.length * rh + 14, l = x - w / 2, t = y - h / 2, c = small ? [34, 34, w - 52] : [40, w * 0.27, w * 0.4], head = ["titolo", "minuti", "ingredienti"];
  return (
    <g>
      <rect x={l + 5} y={t + 8} width={w} height={h} rx={5} fill="#000" opacity={0.45} /><rect x={l} y={t} width={w} height={h} rx={5} fill="#fbf7ea" stroke="#a99c78" />{Array.from({ length: Math.floor((h - 20) / 22) }, (_, i) => <path key={i} d={`M${l + 24} ${t + 30 + i * 22}H${l + w - 8}`} stroke="#bcd0e6" strokeWidth={0.8} />)}<path d={`M${l + 28} ${t + 4}V${t + h - 4}`} stroke="#e79a94" />
      {Array.from({ length: Math.floor(h / 26) }, (_, i) => <g key={i}><circle cx={l + 13} cy={t + 18 + i * 26} r={4} fill="#0b0f16" /><path d={`M${l - 7} ${t + 16 + i * 26}q8 -7 20 1`} stroke="#8b98a8" strokeWidth={2.6} fill="none" /></g>)}
      {!small && head.map((s, i) => <text key={s} x={l + c[i]} y={t + 27} fontSize={13} fontWeight={700} fill="#8a5a1c">{s}</text>)}{small && <text x={l + 34} y={t + 27} fontSize={13} fontWeight={700} fill="#8a5a1c">titolo, minuti, ingredienti</text>}
      {rows.map(([a, b, d], i) => { const q = t + (small ? 58 : 66) + i * rh; return <g key={a} fontSize={16} fontWeight={600} fill="#24425f"><text x={l + c[0]} y={q}>{a}</text>{small ? <text x={l + 130} y={q}>{b}</text> : <text x={l + c[1]} y={q}>{b}</text>}<text x={l + (small ? 34 : c[2])} y={small ? q + 28 : q} fill="#b91c1c">{d}</text></g>; })}
    </g>
  );
};

// ---- le tessere per scegliere: 168 per 100 -------------------------------------------------------------------------------------------
const Rows = ({ x, y, w = 60, n = 3, lit, color, tone = "#7d8896" }) => <g><rect x={x + 2} y={y + 3} width={w} height={13 + n * 13} rx={2} fill="#000" opacity={0.4} /><rect x={x} y={y} width={w} height={13 + n * 13} rx={2} fill="url(#o-paper)" stroke="#8f8873" strokeWidth={0.7} /><rect x={x} y={y} width={w} height={8} rx={2} fill={tone} />{Array.from({ length: n }, (_, i) => <rect key={i} x={x + 5} y={y + 13 + i * 13} width={w - 10} height={9} rx={2} fill={lit === i ? color : "#c9c1a8"} />)}</g>;
export const Enters = () => <g><path d="M30 26H72" stroke={C.ok} strokeWidth={5} strokeLinecap="round" /><path d="M62 14L76 26L62 38" stroke={C.ok} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /><Rows x={84} y={12} w={64} n={4} lit={0} color={C.ok} tone={C.ok} /></g>;
export const KeyTwice = () => <g><Rows x={52} y={14} w={96} n={4} lit={-1} tone={C.client} />{[28, 67].map((y) => <g key={y}><rect x={57} y={y - 1} width={86} height={9} rx={2} fill={C.bad} /><KeyMark x={24} y={y + 4} s={1.6} /></g>)}</g>;
export const Orphan = () => <g><Rows x={12} y={16} w={56} n={3} lit={1} color={C.cache} tone={C.cache} /><path d="M72 47H100" stroke={C.cache} strokeWidth={3} strokeDasharray="6 5" /><rect x={106} y={16} width={52} height={52} rx={3} fill="none" stroke={C.client} strokeWidth={2} strokeDasharray="6 5" /><text x={132} y={51} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.client}>?</text></g>;
export const Refused = () => <Barrier x={36} y={92} w={104} h={62} color={C.bad} />;
export const BankCard = ({ kind }) => ({
  customer: <Person x={84} y={96} h={90} long hair="#6b3d1f" shirt={C.client} />,
  account: <g><rect x={39} y={19} width={96} height={64} rx={4} fill="#000" opacity={0.4} /><rect x={36} y={14} width={96} height={64} rx={4} fill="#1f5c46" stroke="#0b2f22" /><rect x={36} y={14} width={10} height={64} fill="#174634" /><rect x={56} y={26} width={64} height={22} rx={2} fill="url(#o-paper)" /><text x={88} y={41.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028">Maria</text><path d="M58 60h60M58 67h40" stroke="#e2b23f" strokeWidth={2} /></g>,
  product: <g><rect x={40} y={13} width={94} height={78} rx={3} fill="#000" opacity={0.4} /><rect x={37} y={9} width={94} height={78} rx={3} fill="#f6f8fa" stroke="#8b98a8" /><rect x={37} y={9} width={94} height={20} rx={3} fill={C.server} /><text x={84} y={24} textAnchor="middle" fontSize={13} fontWeight={700} fill="#120b22">LISTINO</text>{[0, 1, 2].map((i) => <g key={i}><rect x={46} y={39 + i * 15} width={48} height={5} rx={2} fill="#59636f" /><rect x={106} y={39 + i * 15} width={16} height={5} rx={2} fill={C.server} /></g>)}</g>,
  transaction: <g><path d="M46 10h76v78l-9.500 -6l-9.500 6l-9.500 -6l-9.500 6l-9.500 -6l-9.500 6l-9.500 -6l-9.500 6z" fill="url(#o-paper)" stroke="#8f8873" />{[["+", "100"], ["−", "20"]].map(([s, n], i) => <text key={n} x={112} y={34 + i * 24} textAnchor="end" fontSize={17} fontWeight={700} fill={i ? "#b91c1c" : "#1d6b3a"} style={mono}>{s + n}</text>)}</g>,
}[kind]);
export const Hops = ({ n }) => { const w = 26, gap = (148 - (n + 1) * w) / n, at = (i) => 10 + i * (w + gap); return <g>{Array.from({ length: n }, (_, i) => <path key={i} d={`M${at(i) + w} 48H${at(i + 1)}`} stroke={C.cache} strokeWidth={4} />)}{Array.from({ length: n + 1 }, (_, i) => <Rows key={i} x={at(i)} y={26} w={w} n={2} tone={i === 0 || i === n ? C.client : "#7d8896"} />)}</g>; };

export const GALLERY = {
  Barrier: [330, 150, (x, y) => <><Barrier x={x - 130} y={y - 24} w={100} color={C.bad} sign="check" /><Barrier x={x + 40} y={y - 24} w={100} up={1} color={C.ok} sign="check" /></>],
  Food: [420, 90, (x) => ["pizza", "cookies", "nachos", "lasagna", "spaghetti"].map((n, i) => <Food key={n} name={n} x={x - 160 + i * 80} y={36} r={24} />)],
  Leaf: [250, 150, (x) => <><Leaf x={x - 60} y={66} month="maggio" day="9" year="1988" /><Leaf x={x + 60} y={66} month="settembre" day="5" year="1988" /></>],
  Gym: [420, 150, (x, y) => <><WeightRack x={x - 110} y={y} /><Kettlebell x={x + 10} y={y} /><CourseBoard x={x + 120} y={20} rows={["Yoga", "Boxe"]} /></>],
  Postcard: [460, 240, (x) => <Postcard x={x} y={112} />], Notebook: [600, 200, (x) => <Notebook x={x} y={90} rows={[["Pancakes", "20", "farina, uova, latte"], ["Omelette", "10", "uova, burro"]]} />],
  ...Object.fromEntries([["Enters", <Enters />], ["KeyTwice", <KeyTwice />], ["Orphan", <Orphan />], ["Refused", <Refused />], ["customer", <BankCard kind="customer" />], ["account", <BankCard kind="account" />], ["product", <BankCard kind="product" />], ["transaction", <BankCard kind="transaction" />], ["Hop1", <Hops n={1} />], ["Hop2", <Hops n={2} />], ["Hop3", <Hops n={3} />]].map(([n, el]) => [n, [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}>{el}</g>]])),
};
