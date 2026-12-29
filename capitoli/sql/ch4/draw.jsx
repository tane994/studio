// Le cose di questo capitolo: il cancello di una condizione, il tesserino di chi passa, le caselle di vero e falso, la bilancia di una condizione,
// il distruggidocumenti, il righello degli intervalli, i tasselli delle lettere, la lista all'ingresso, lo stampino di like, la scatola vuota di null, le tre luci.
import { memo } from "react";
import { C, Inline } from "base";
import { Glow, Label, Materials, Shadow } from "kit";
import { Check, Cross, mono } from "objects";

export const INK = { employee: C.client, department: C.cache, account: C.server, customer: C.ok, product: C.cache, product_type: C.server, out: "#cbd5e1" };
export const DEFS = () => (
  <Materials id="q" fade={{ gold: [["#a87a1f", "#f7dc7f 35%", "#e0b23c 60%", "#8f6414"], "x"], goldTop: ["#fbe9a6", "#dcae3c"], tag: ["#fdfcf8", "#d9d3c2"], card: ["#fdfcf8", "#e6dfcd"], tile: ["#fff8e6", "#e2d2a8"], tileOn: ["#d9fbe9", "#8fdcb8"], tileNo: ["#ffdcd8", "#eda39b"], nook: ["#17202b", "#0e151d"], carton: ["#c99a63", "#94683a"], cartonIn: ["#4a321c", "#2a1c0f"], cartonTop: ["#dcb380", "#b98a52"], shred: ["#4d5866", "#2c343e"], ruler: ["#f3d58a", "#d2a644"] }} />
);

// Una riga sotto la figura, con le stesse marcature dei testi
export const Say = ({ children }) => <p className="hint"><Inline text={[].concat(children).join("")} /></p>;

// ---- un cancello con la sbarra: chi non rispetta la condizione non passa. (x, y) è il piede del montante ---------------------------------
export const Gate = memo(function Gate({ x, y, h = 96, w = 74, open, color = C.client, sign }) {
  return (
    <g>
      <Shadow x={x} y={y} w={40} /><rect x={x - 9} y={y - h} width={18} height={h} rx={3} fill="url(#k-steel)" stroke="#7d8896" /><rect x={x - 14} y={y - 7} width={28} height={8} rx={2} fill="url(#k-steelTop)" />
      <g transform={`rotate(${open ? -74 : 0} ${x} ${y - h * 0.5})`}><rect x={x} y={y - h * 0.5 - 5} width={w} height={10} rx={3} fill="#f6f8fa" stroke="#0b0f16" />{[0, 1, 2].map((i) => <rect key={i} x={x + 14 + (i * (w - 18)) / 3} y={y - h * 0.5 - 4} width={(w - 18) / 6} height={8} fill={open ? C.ok : C.bad} />)}</g>
      <circle cx={x} cy={y - h * 0.5} r={7} fill="url(#o-brass)" stroke="#7a5514" /><circle cx={x} cy={y - h + 10} r={4.5} fill={open === undefined ? "#1b222b" : open ? C.ok : C.bad} stroke="#0b0f16" />
      {sign && <g><rect x={x - sign.length * 3.95 - 9} y={y - h - 31} width={sign.length * 7.9 + 18} height={25} rx={3} fill="url(#o-paper)" stroke={color} strokeWidth={1.8} /><text x={x} y={y - h - 14} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028" style={mono}>{sign}</text></g>}
    </g>
  );
});

// ---- il tesserino di una riga: nome, e una seconda scritta. (x, y) è il centro ----------------------------------------------------------------
export const Pass = memo(function Pass({ x, y, w = 92, h = 26, text, sub, color = C.client, on, dim, choose }) {
  const l = x - w / 2, t = y - h / 2;
  return <g opacity={dim ? 0.34 : 1} onClick={choose} style={choose && { cursor: "pointer" }}><rect x={l + 2} y={t + 3} width={w} height={h} rx={4} fill="#000" opacity={0.45} /><rect x={l} y={t} width={w} height={h} rx={4} fill="url(#q-card)" stroke={on ? color : "#8f8873"} strokeWidth={on ? 2.2 : 0.8} /><rect x={l} y={t + 3} width={5} height={h - 6} rx={1.5} fill={color} /><text x={l + 11} y={y + (sub && h > 30 ? -3 : 4.6)} fontSize={13} fontWeight={600} fill="#1b2028">{text}</text>{sub && (h > 30 ? <text x={l + 11} y={y + 13} fontSize={13} fill="#4b5665" style={mono}>{sub}</text> : <text x={l + w - 7} y={y + 4.6} textAnchor="end" fontSize={13} fill="#4b5665" style={mono}>{sub}</text>)}</g>;
});

// ---- una casella per ogni combinazione di vero e falso ------------------------------------------------------------------------------------------
export const Nook = ({ x, y, w, h, on, title, count, children }) => <g>{on && <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx={7} fill={C.ok} opacity={0.18} />}<rect x={x} y={y} width={w} height={h} rx={3} fill="url(#q-nook)" stroke="url(#o-wood)" strokeWidth={6} /><rect x={x + 3} y={y + 3} width={w - 6} height={7} fill="#000" opacity={0.5} /><rect x={x} y={y} width={w} height={h} rx={3} fill="none" stroke={on ? C.ok : "#4a2d14"} strokeWidth={on ? 2.6 : 1} />{children}<Label x={x + 14} y={y + 27} anchor="start" bold color={on ? "#6ee7b7" : "#9aa5b1"}>{title}</Label><Label x={x + w - 14} y={y + 27} anchor="end" bold color={on ? "#fff" : "#9aa5b1"}>{count}</Label></g>;

// ---- la bilancia: un'espressione per piatto, in mezzo l'operatore. tilt > 0 pesa a destra. (x, y) è il centro della base -------------------------------
export function Balance({ x, y, w = 420, h = 190, tilt = 0, left, right, op, ok }) {
  const a = (tilt * Math.PI) / 180, t = y - h, r = w / 2 - 70, ends = [-1, 1].map((s) => [x + s * r * Math.cos(a), t + 22 + s * r * Math.sin(a)]);
  const pan = ([px, py], text, c) => { const pw = Math.max(110, text.length * 7.9 + 22), b = py + 78; return <g><path d={`M${px} ${py}L${px - 48} ${b}M${px} ${py}L${px + 48} ${b}`} stroke="#c9a86a" strokeWidth={1.4} /><path d={`M${px - 58} ${b}h116q-14 17 -58 17t-58 -17z`} fill="url(#o-brass)" stroke="#7a5514" /><rect x={px - pw / 2} y={b - 33} width={pw} height={32} rx={4} fill="url(#q-card)" stroke={c} strokeWidth={2} /><text x={px} y={b - 12} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028" style={mono}>{text}</text></g>; };
  return (
    <g>
      <Shadow x={x} y={y} w={170} /><path d={`M${x - 62} ${y}q8 -20 50 -22h24q42 2 50 22z`} fill="url(#o-woodTop)" stroke="#4a2d14" /><rect x={x - 5} y={t + 20} width={10} height={h - 40} fill="url(#o-brass)" stroke="#7a5514" />
      <g transform={`rotate(${tilt} ${x} ${t + 22})`}><rect x={x - r} y={t + 18} width={r * 2} height={8} rx={4} fill="url(#o-brass)" stroke="#7a5514" /></g>
      {pan(ends[0], left, C.client)}{pan(ends[1], right, C.cache)}
      <Glow x={x} y={t + 22} r={44} color={ok ? C.ok : C.bad} opacity={0.6} /><circle cx={x} cy={t + 22} r={23} fill="#0b0f16" stroke={ok ? C.ok : C.bad} strokeWidth={3} /><text x={x} y={t + 27} textAnchor="middle" fontSize={op.length > 2 ? 13 : 17} fontWeight={700} fill="#fff" style={mono}>{op}</text>
    </g>
  );
}

// ---- il distruggidocumenti: f va da 0 a 1 mentre il foglio scende. (x, y) è il centro del fondo --------------------------------------------------------
export function Shredder({ x, y, w = 150, h = 92, f = 0, on, text }) {
  const l = x - w / 2, t = y - h, k = 13;
  return (
    <g>
      <Shadow x={x} y={y} w={w * 1.2} /><path d={`M${l + 8} ${t + 26}h${w - 16}l-6 ${h - 26}h${-(w - 28)}z`} fill="#121a24" stroke="#3a4552" />
      {on && Array.from({ length: k }, (_, i) => <path key={i} d={`M${l + 24 + (i * (w - 48)) / (k - 1)} ${t + 27}q${i % 2 ? 5 : -5} ${(h - 34) * 0.5 * f} ${i % 3 ? -2 : 3} ${(h - 34) * f}`} stroke={i % 4 ? "#f3eee0" : "#c9bfa5"} strokeWidth={4} fill="none" />)}
      {on && f < 1 && <g><clipPath id="shred"><rect x={l} y={t - 90} width={w} height={96} /></clipPath><g clipPath="url(#shred)"><rect x={l + 20} y={t - 62 + 70 * f} width={w - 40} height={66} fill="url(#q-card)" stroke="#8f8873" /><text x={x} y={t - 34 + 70 * f} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028" style={mono}>{text}</text></g></g>}
      <rect x={l} y={t} width={w} height={28} rx={5} fill="url(#q-shred)" stroke="#7d8896" /><rect x={l + 16} y={t + 5} width={w - 32} height={6} rx={3} fill="#05080c" /><circle cx={l + w - 14} cy={t + 19} r={3.4} fill={on ? C.bad : "#3a4552"} />
    </g>
  );
}

// ---- il righello di un intervallo, e i suoi due cursori. closed: il limite è compreso -----------------------------------------------------------------------
export const Ruler = ({ x0, x1, y, h = 34, marks }) => <g><rect x={x0 - 18} y={y + 5} width={x1 - x0 + 40} height={h} rx={3} fill="#000" opacity={0.45} /><rect x={x0 - 20} y={y} width={x1 - x0 + 40} height={h} rx={3} fill="url(#q-ruler)" stroke="#7a5514" />{marks.map(([v, text], i) => <g key={i}><path d={`M${v} ${y}v${text ? 13 : 7}`} stroke="#5c3a10" strokeWidth={text ? 1.6 : 1} />{text && <text x={v} y={y + 27} textAnchor="middle" fontSize={13} fontWeight={700} fill="#3b2410" style={mono}>{text}</text>}</g>)}</g>;
export const Limit = ({ x, y, h = 90, side = 1, closed, color = C.ok, text }) => <g><path d={`M${x} ${y}v${-h}`} stroke={color} strokeWidth={2.6} strokeDasharray={closed ? undefined : "5 4"} /><path d={`M${x} ${y - h}h${side * 13}m0 -5l${side * 7} 5l${side * -7} 5z`} stroke={color} strokeWidth={2.6} fill={color} /><circle cx={x} cy={y - h} r={6.5} fill={closed ? color : "#0b0f16"} stroke={color} strokeWidth={2.6} />{text && <Label x={x} y={y - h - 14} bold color="#fff" mono>{text}</Label>}</g>;

// ---- un tassello con una lettera. mood: "on", "no" o niente ------------------------------------------------------------------------------------------------
export const Tile = memo(function Tile({ x, y, s = 28, ch, mood, dim }) {
  return <g opacity={dim ? 0.35 : 1}><rect x={x + 2} y={y + 3} width={s - 2} height={s} rx={4} fill="#000" opacity={0.45} /><rect x={x} y={y} width={s - 2} height={s} rx={4} fill={`url(#q-tile${mood === "on" ? "On" : mood === "no" ? "No" : ""})`} stroke={mood === "on" ? "#1f9d6a" : mood === "no" ? "#c43d34" : "#a78c4c"} strokeWidth={mood ? 1.8 : 1} /><path d={`M${x + 4} ${y + 2}h${s - 10}`} stroke="#fff" strokeOpacity={0.8} /><text x={x + (s - 2) / 2} y={y + s * 0.5 + Math.max(13, s * 0.56) * 0.35} textAnchor="middle" fontSize={Math.max(13, s * 0.56)} fontWeight={700} fill="#1b2028" style={mono}>{ch}</text></g>;
});

// ---- la lista all'ingresso: una cartellina con i valori ammessi. items: [testo, acceso, nuovo]. (x, y) è l'angolo in alto a sinistra --------------------------
export const Roll = ({ x, y, w = 132, items, title, color = C.server, rh = 27 }) => { const h = 50 + Math.max(items.length, 1) * rh; return <g><rect x={x + 4} y={y + 7} width={w} height={h} rx={6} fill="#000" opacity={0.45} /><rect x={x} y={y} width={w} height={h} rx={6} fill="url(#o-wood)" stroke="#4a2d14" /><rect x={x + 9} y={y + 13} width={w - 18} height={h - 22} rx={2} fill="url(#q-card)" stroke="#8f8873" /><text x={x + w / 2} y={y + 34} textAnchor="middle" fontSize={13} fontWeight={700} fill="#4b5665">{title}</text>{items.map(([text, on, fresh], i) => <g key={text} opacity={on === false ? 0.4 : 1}>{fresh && <rect x={x + 11} y={y + 41 + i * rh} width={w - 22} height={rh - 3} fill={C.ok} opacity={0.4} />}<text x={x + 22} y={y + 58 + i * rh} fontSize={14} fontWeight={700} fill="#1b2028" style={mono}>{text}</text>{on && <Check x={x + w - 28} y={y + 53 + i * rh} r={6} color="#1f9d6a" />}</g>)}<rect x={x + w / 2 - 28} y={y - 6} width={56} height={16} rx={4} fill="url(#k-alu)" stroke="#59636f" /><rect x={x + w / 2 - 28} y={y - 6} width={56} height={3} rx={1.5} fill={color} /></g>; };

// ---- lo stampino di like: una piastra per ogni pezzo. Lettera fissa, _ una finestra, % un soffietto che si allunga --------------------------------------------------
export const Plate = ({ x, y, w, h = 40, ch, mood }) => {
  const c = mood === "on" ? C.ok : mood === "no" ? C.bad : "#8296ad", kind = ch === "%" ? "bellows" : ch === "_" ? "window" : "fixed";
  return <g><rect x={x + 2} y={y + 4} width={w - 4} height={h} rx={4} fill="#000" opacity={0.45} /><rect x={x + 1} y={y} width={w - 4} height={h} rx={4} fill={kind === "bellows" ? "#3b2a5c" : "url(#k-steel)"} stroke={c} strokeWidth={mood ? 2.4 : 1.4} />{kind === "bellows" && Array.from({ length: Math.max(2, Math.round((w - 10) / 9)) }, (_, i) => <path key={i} d={`M${x + 6 + (i * (w - 14)) / (Math.max(2, Math.round((w - 10) / 9)) - 1)} ${y + 3}v${h - 6}`} stroke="#a78bfa" strokeOpacity={0.45} strokeWidth={1.6} />)}{kind === "window" && <rect x={x + 6} y={y + 6} width={w - 14} height={h - 12} rx={2} fill="#0b0f16" stroke={c} strokeDasharray="4 3" />}<Label x={x + w / 2 - 1} y={y + h / 2 + 6} size={16} bold mono color="#fff">{ch}</Label></g>;
};

// ---- una scatola aperta: quello che c'è dentro si vede. Vuota, è null. (x, y) è il centro del fondo --------------------------------------------------------------
export const Crate = ({ x, y, w = 96, h = 62, value, name, on, children }) => {
  const l = x - w / 2, t = y - h, empty = value === null;
  return <g>{on && <Glow x={x} y={y - h / 2} r={w * 0.8} color={empty ? C.cache : C.client} opacity={0.6} />}<Shadow x={x} y={y} w={w * 1.2} /><polygon points={`${l},${t} ${l + 12},${t - 17} ${l + w - 12},${t - 17} ${l + w},${t}`} fill="url(#q-cartonIn)" stroke="#4a2d14" /><polygon points={`${l},${t} ${l - 17},${t + 13} ${l - 7},${t - 7} ${l + 12},${t - 17}`} fill="url(#q-cartonTop)" stroke="#6b4a26" /><polygon points={`${l + w},${t} ${l + w + 17},${t + 13} ${l + w + 7},${t - 7} ${l + w - 12},${t - 17}`} fill="url(#q-cartonTop)" stroke="#6b4a26" />{!empty && (children || <g><rect x={x - Math.max(24, String(value).length * 4.2 + 8)} y={t - 26} width={Math.max(48, String(value).length * 8.4 + 16)} height={34} rx={3} fill="url(#q-card)" stroke="#8f8873" /><text x={x} y={t - 6} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1b2028" style={mono}>{value}</text></g>)}<rect x={l} y={t} width={w} height={h} fill="url(#q-carton)" stroke="#6b4a26" /><rect x={x - 11} y={t} width={22} height={h} fill="#e8d3ad" opacity={0.35} /><rect x={l + 8} y={y - 29} width={w - 16} height={21} rx={2} fill="url(#o-paper)" /><text x={x} y={y - 14} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028" style={mono}>{name}</text></g>;
};

// ---- le tre risposte di una condizione: vero, null, falso. (x, y) è il centro -------------------------------------------------------------------------------------
export const Verdict = ({ x, y, w = 270, v }) => <g><rect x={x - w / 2 + 3} y={y - 33} width={w} height={74} rx={9} fill="#000" opacity={0.45} /><rect x={x - w / 2} y={y - 38} width={w} height={74} rx={9} fill="url(#k-steel)" stroke="#7d8896" />{[["vero", C.ok, true], ["null", C.cache, null], ["falso", C.bad, false]].map(([text, c, k], i) => { const cx = x + (i - 1) * w * 0.31, on = v === k; return <g key={text}>{on && <Glow x={cx} y={y - 9} r={40} color={c} />}<circle cx={cx} cy={y - 9} r={15} fill={on ? c : "#1b222b"} stroke={on ? "#fff" : "#59636f"} strokeWidth={2} /><ellipse cx={cx - 4} cy={y - 14} rx={5} ry={3} fill="#fff" opacity={on ? 0.7 : 0.15} /><text x={cx} y={y + 27} textAnchor="middle" fontSize={14} fontWeight={700} fill={on ? "#fff" : "#9aa5b1"}>{text}</text></g>; })}</g>;

// ---- una condizione è un interruttore: vera, è chiuso e la corrente passa. (x, y) è il morsetto di sinistra ----------------------------------------
export const Knife = ({ x, y, w = 96, on, text, color = C.ok }) => {
  const c = on ? color : "#7d8590", a = on ? 0 : -27;
  return <g><rect x={x - 5} y={y - 10} width={w + 10} height={24} rx={4} fill="#1a222c" stroke="#3a4552" /><circle cx={x + 8} cy={y} r={6} fill="url(#o-brass)" stroke="#7a5514" /><circle cx={x + w - 8} cy={y} r={6} fill="url(#o-brass)" stroke="#7a5514" /><g transform={`rotate(${a} ${x + 8} ${y})`}><rect x={x + 8} y={y - 3.5} width={w - 14} height={7} rx={2} fill="url(#o-bronze)" stroke="#5c3a1e" /><circle cx={x + w - 12} cy={y} r={6.5} fill={c} stroke="#0b0f16" /></g><Label x={x + w / 2} y={y + 33} color={on ? "#fff" : "#9aa5b1"} mono>{text}</Label></g>;
};
export const Bulb = ({ x, y, on, color = C.ok }) => <g>{on && <Glow x={x} y={y} r={54} color={color} />}<path d={`M${x - 7} ${y + 13}h14v12h-14z`} fill="url(#k-alu)" stroke="#59636f" /><path d={`M${x - 8} ${y + 14}q-1 -7 -6 -11a16 16 0 1 1 28 0q-5 4 -6 11z`} fill={on ? "#eafff4" : "#2a333e"} stroke={on ? color : "#59636f"} strokeWidth={1.6} /><path d={`M${x - 5} ${y + 6}l3 -9l4 6l3 -7`} stroke={on ? color : "#59636f"} strokeWidth={1.6} fill="none" /></g>;

// ---- una pila di monete, alta quanto il saldo. (x, y) è il centro della base ---------------------------------------------------------------------------
export const Coins = memo(function Coins({ x, y, w = 24, h, on, dim }) {
  const ry = w * 0.17, H = Math.max(h, 0), n = Math.floor(H / 5);
  return <g opacity={dim ? 0.35 : 1}>{on && <Glow x={x} y={y - H / 2} r={Math.max(26, H * 0.6)} color={C.cache} opacity={0.45} />}<ellipse cx={x} cy={y} rx={w / 2} ry={ry} fill={H ? "#8f6414" : "none"} stroke="#8f6414" strokeDasharray={H ? undefined : "3 3"} />{H > 0 && <><rect x={x - w / 2} y={y - H} width={w} height={H} fill="url(#q-gold)" />{Array.from({ length: n }, (_, i) => <path key={i} d={`M${x - w / 2} ${y - i * 5 - 3}a${w / 2} ${ry} 0 0 0 ${w} 0`} stroke="#8a5f12" strokeWidth={0.8} fill="none" />)}<ellipse cx={x} cy={y - H} rx={w / 2} ry={ry} fill="url(#q-goldTop)" stroke="#a87a1f" strokeWidth={0.8} /></>}</g>;
});

export const GALLERY = {
  Gate: [300, 170, (x, y) => <><Gate x={x - 100} y={y} sign="cassiere" open /><Gate x={x + 40} y={y} sign="< 2007" open={false} /></>],
  Pass: [230, 60, (x) => <><Pass x={x - 54} y={26} text="Fowler" on /><Pass x={x + 54} y={26} text="CHK" sub="14" w={80} color={C.server} /></>],
  Nook: [230, 130, (x) => <Nook x={x - 95} y={14} w={190} h={90} on title="vero, falso" count="3"><Pass x={x - 30} y={76} text="Tucker" on color={C.ok} /></Nook>],
  Knife: [280, 90, (x) => <><Knife x={x - 120} y={34} on text="vera" /><Knife x={x + 14} y={34} text="falsa" /></>],
  Bulb: [130, 90, (x) => <><Bulb x={x - 28} y={34} on /><Bulb x={x + 28} y={34} /></>],
  Balance: [460, 240, (x, y) => <Balance x={x} y={y} left="122.37" right="500" op="<" ok tilt={7} />],
  Shredder: [200, 200, (x, y) => <Shredder x={x} y={y} on f={0.5} text="conto 31" />],
  Ruler: [330, 160, (x) => <><Ruler x0={x - 140} x1={x + 140} y={110} marks={[0, 1, 2, 3, 4].map((i) => [x - 140 + i * 70, String(2004 + i)])} /><Limit x={x - 70} y={110} h={70} closed /><Limit x={x + 70} y={110} h={70} side={-1} color={C.bad} /></>],
  Tile: [180, 60, (x) => ["T", "u", "c"].map((c, i) => <Tile key={c} x={x - 45 + i * 30} y={12} ch={c} mood={["on", undefined, "no"][i]} />)],
  Roll: [170, 180, (x) => <Roll x={x - 66} y={16} title="codici" items={[["CHK", true], ["SAV", true], ["BUS", false]]} />],
  Plate: [250, 70, (x) => <><Plate x={x - 100} y={12} w={36} ch="_" /><Plate x={x - 64} y={12} w={36} ch="a" mood="on" /><Plate x={x - 28} y={12} w={90} ch="%" /></>],
  Crate: [320, 150, (x, y) => <><Crate x={x - 80} y={y} name="end_date" value="2008-03-31" w={104} /><Crate x={x + 70} y={y} name="end_date" value={null} on w={104} /></>],
  Verdict: [310, 100, (x) => <Verdict x={x} y={46} v={null} />],
  Coins: [150, 130, (x, y) => <><Coins x={x - 40} y={y} h={80} on /><Coins x={x} y={y} h={30} /><Coins x={x + 40} y={y} h={0} /></>],
};
