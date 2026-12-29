// Le cose dei casi: una biblioteca, un hotel, un'officina, l'interno di un server, e i modi di legare e di toccare le cose.
// Stessa luce del kit, dall'alto a sinistra. x è il centro, y il pavimento
import { memo } from "react";
import { C } from "base";
import { Door, Glow, Materials, Shadow } from "kit";
import { Cord, Counter, Person, Tag, mono, pick } from "objects";

export const DEFS = () => (
  <Materials id="w" fade={{ post: [["#e0b33a", "#8f6714"], "x"], tyre: ["#2b3038", "#0c0f13"], chrome: ["#eef2f6", "#8c97a4"], lampOn: ["#ffffff", "#ffe9a8"], slateBoard: ["#25323b", "#172128"], leather: ["#b5683c", "#6f3820"], cover: ["#2f6b52", "#173c2d"], inside: ["#1a2330", "#0c1118"], shelfBack: ["#4a2c13", "#2c1909"] }} />
);
const pts = (...p) => p.map((q) => q.join(",")).join(" ");

// ---- i modi di legare e di toccare le cose -----------------------------------------------------------------------------------------
// I tre modi di legare le cose, in piccolo: 168 per 92. Una scheda è un foglietto con due righe scritte
const Slab = ({ x, y, w = 30, h = 22, tone = "#8f8873", on }) => <g><rect x={x - w / 2 + 1.5} y={y - h / 2 + 2.5} width={w} height={h} rx={2} fill="#000" opacity={0.5} /><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={2} fill="url(#o-paper)" /><rect x={x - w / 2} y={y - h / 2} width={w} height={4.5} rx={1.5} fill={tone} /><path d={`M${x - w / 2 + 5} ${y + 1}h${w - 13}M${x - w / 2 + 5} ${y + 5.5}h${w - 17}`} stroke="#8a8370" strokeWidth={1.7} strokeLinecap="round" />{on && <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={2} fill="none" stroke={tone} strokeWidth={2} />}</g>;
export const Tree = () => <g><path d="M84 25V36M42 48V36H126V48M20 72V62H64V72M42 48V62M126 48V72" fill="none" stroke="#8b949e" strokeWidth={2.6} strokeLinejoin="round" /><Slab x={84} y={14} tone={C.client} on />{[[42, 48], [126, 48], [20, 78], [64, 78], [126, 78]].map(([x, y]) => <Slab key={x + y} x={x} y={y} tone={C.client} />)}</g>;
export const Threads = () => { const P = [[24, 20], [86, 14], [146, 26], [48, 70], [122, 74]], links = [[0, 1], [0, 3], [1, 3], [1, 4], [2, 4], [1, 2], [3, 4]]; return <g>{P.map(([x, y], i) => <Slab key={i} x={x} y={y} tone={C.cache} />)}{links.map(([a, b]) => <Cord key={`${a}${b}`} a={P[a]} b={P[b]} sag={7} color={C.cache} />)}{P.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.4} fill="#d9493f" stroke="#0008" strokeWidth={0.7} />)}</g>; };
export const Same = () => <g>{[[8, 6, 1], [98, 22, 0]].map(([x, y, hit]) => <g key={x}><rect x={x + 2} y={y + 3} width={62} height={64} rx={2} fill="#000" opacity={0.5} /><rect x={x} y={y} width={62} height={64} rx={2} fill="url(#o-paper)" /><rect x={x} y={y} width={62} height={13} rx={2} fill={C.ok} /><path d={`M${x + 24} ${y + 13}v51M${x} ${y + 30}h62M${x} ${y + 47}h62`} stroke="#c9c1ac" strokeWidth={1.2} />{[0, 1, 2].map((r) => <g key={r}>{r === hit ? <rect x={x + 3} y={y + 15.5 + r * 17} width={18} height={12} rx={3} fill="#0f9f6e" stroke="#0b0f16" strokeWidth={1.4} /> : <path d={`M${x + 7} ${y + 21.5 + r * 17}h10`} stroke="#8a8370" strokeWidth={2} strokeLinecap="round" />}<path d={`M${x + 30} ${y + 21.5 + r * 17}h${[24, 18, 21][r]}`} stroke="#8a8370" strokeWidth={2} strokeLinecap="round" /></g>)}</g>)}<text x={84} y={51} textAnchor="middle" fontSize={26} fontWeight={700} fill="#6ee7b7" aria-hidden="true">=</text></g>;

// Che cosa tocca una richiesta, in piccolo: la tabella che cambia forma, una riga che cambia, due modifiche legate insieme
const Grid = ({ x, y, w, cols, rows = 3, tone, skip = () => false, cell = () => null }) => {                                  // cols: larghezze. Un foglio con la testata colorata
  const rh = 15, h = 13 + rows * rh + 2; let at = x; const X = cols.map((c) => { const v = at; at += c; return v; });
  return <g><rect x={x + 2} y={y + 3} width={w} height={h} rx={2} fill="#000" opacity={0.5} /><rect x={x} y={y} width={w} height={h} rx={2} fill="url(#o-paper)" /><rect x={x} y={y} width={w} height={13} rx={2} fill={tone} /><path d={`${X.slice(1).map((v) => `M${v} ${y + 13}v${h - 13}`).join("")}${Array.from({ length: rows - 1 }, (_, r) => `M${x} ${y + 13 + (r + 1) * rh}h${w}`).join("")}`} stroke="#c9c1ac" strokeWidth={1.2} />{Array.from({ length: rows }, (_, r) => cols.map((c, i) => (skip(r, i) ? null : cell(r, i, X[i], y + 13 + r * rh, c) || <path key={`${r}${i}`} d={`M${X[i] + 6} ${y + 21 + r * rh}h${c - 13 - ((r * 5 + i * 3) % 6)}`} stroke="#8a8370" strokeWidth={2} strokeLinecap="round" />)))}</g>;
};
// Una colonna che manca, tratteggiata, e il segno di chi la sta aggiungendo
export const Shape = () => <g><Grid x={14} y={16} w={92} cols={[26, 38, 28]} tone={C.server} /><g fill="#a78bfa22" stroke={C.server} strokeWidth={2} strokeDasharray="5 4"><path d="M108 17h42v59h-42z" /></g><g><circle cx={129} cy={47} r={13} fill={C.server} stroke="#0b0f16" strokeWidth={1.6} /><path d="M129 40.500v13M122.500 47h13" stroke="#0b0f16" strokeWidth={3} strokeLinecap="round" /></g></g>;
// Una riga riscritta: il valore vecchio barrato, la matita su quello nuovo
export const Rows = () => <g><Grid x={22} y={16} w={112} cols={[26, 46, 40]} tone={C.client} skip={(r, i) => r === 1 && i === 1} cell={(r, i, x, y, c) => (r === 1 && i === 2 ? <rect key="hit" x={x - 72} y={y + 1} width={112} height={13} fill="#58a6ff" opacity={0.3} /> : null)} /><path d="M54 52h24" stroke="#8a8370" strokeWidth={2} strokeLinecap="round" /><path d="M51 52h30" stroke={C.bad} strokeWidth={2.4} strokeLinecap="round" /><g transform="translate(88 53) rotate(38)"><path d="M0 0l9 -3.600h36v7.200h-36z" fill="#f2c14e" stroke="#7a5514" strokeWidth={0.9} /><path d="M0 0l9 -3.600v7.200z" fill="#f3dfc0" stroke="#7a5514" strokeWidth={0.7} /><path d="M0 0l3.200 -1.300v2.600z" fill="#1b2028" /><path d="M9 0h36" stroke="#d29a1f" strokeWidth={1.4} /><rect x={43} y={-3.6} width={6} height={7.2} fill="#c9d1d9" /><rect x={48} y={-3.6} width={7} height={7.2} rx={2} fill="#e58a8a" /></g></g>;
// Due righe che stanno insieme, o non ce n'è nessuna: un elastico le tiene
export const Bundle = () => <g>{[[26, 14, C.client], [40, 48, C.ok]].map(([x, y, tone]) => <g key={y}><rect x={x + 2} y={y + 3} width={104} height={27} rx={2.5} fill="#000" opacity={0.5} /><rect x={x} y={y} width={104} height={27} rx={2.5} fill="url(#o-paper)" /><rect x={x} y={y} width={6} height={27} rx={2} fill={tone} /><path d={`M${x + 14} ${y + 10}h28M${x + 14} ${y + 18}h20M${x + 62} ${y + 10}h30M${x + 62} ${y + 18}h22`} stroke="#8a8370" strokeWidth={2.2} strokeLinecap="round" /></g>)}<path d="M80 9q-7 0 -7 7v58q0 8 7 8h7q7 0 7 -8v-58q0 -7 -7 -7z" fill="none" stroke="#5c3a05" strokeWidth={8} opacity={0.55} transform="translate(1.500 2)" /><path d="M80 9q-7 0 -7 7v58q0 8 7 8h7q7 0 7 -8v-58q0 -7 -7 -7z" fill="none" stroke={C.cache} strokeWidth={5.5} /><path d="M74.500 18v50" stroke="#ffe2a6" strokeWidth={1.4} strokeLinecap="round" opacity={0.8} /></g>;

// ---- la biblioteca ---------------------------------------------------------------------------------------------------------------
const SPINES = ["#3f6fa8", "#8a5a2b", "#2f7a5a", "#7a4a9e", "#a8443c", "#c08a2e", "#4b5665", "#256d85"];
// Una libreria piena. shelves: quanti ripiani
export const Bookcase = memo(function Bookcase({ x, y, w = 150, h = 214, shelves = 4, seed = 1 }) {
  const l = x - w / 2, t = y - h, d = 14, bay = (h - 18) / shelves;
  return (
    <g>
      <Shadow x={x + 4} y={y} w={w * 1.2} /><polygon points={pts([l + w, t], [l + w + d, t - 9], [l + w + d, y - 9], [l + w, y])} fill="url(#o-woodSide)" /><polygon points={pts([l, t], [l + d, t - 9], [l + w + d, t - 9], [l + w, t])} fill="url(#o-woodTop)" /><rect x={l} y={t} width={w} height={h} fill="url(#o-wood)" stroke="#3b2410" /><rect x={l + 7} y={t + 7} width={w - 14} height={h - 15} fill="url(#w-shelfBack)" />
      {Array.from({ length: shelves }, (_, s) => { const base = t + 7 + (s + 1) * bay, books = []; let bx = l + 10; for (let i = 0; bx < l + w - 22; i++) { const k = seed * 31 + s * 17 + i, bw = 8 + pick(k, 7), bh = bay * (0.6 + 0.024 * pick(k + 5, 10)); if (pick(k + 9, 11) === 0) { bx += 9; continue; } books.push(<g key={i}><rect x={bx} y={base - bh} width={bw} height={bh} rx={1.2} fill={SPINES[pick(k + 3, SPINES.length)]} stroke="#0b0f16" strokeWidth={0.6} /><path d={`M${bx + 1.8} ${base - bh + 2}v${bh - 4}`} stroke="#fff" opacity={0.25} strokeWidth={1.2} /><path d={`M${bx} ${base - bh * 0.8}h${bw}M${bx} ${base - bh * 0.24}h${bw}`} stroke="#e7c66a" strokeWidth={1.1} opacity={0.85} /></g>); bx += bw + 0.8; } return <g key={s}>{books}<rect x={l + 5} y={base} width={w - 10} height={6} fill="url(#o-woodTop)" stroke="#3b2410" strokeWidth={0.6} /></g>; })}
    </g>
  );
});
// Libri appoggiati uno sull'altro. y è il piano su cui stanno
export const Pile = memo(({ x, y, w = 44, n = 3, seed = 2 }) => <g>{Array.from({ length: n }, (_, i) => { const bw = w - pick(seed + i, 9), bx = x - bw / 2 + pick(seed * 3 + i, 5) - 2; return <g key={i}><rect x={bx} y={y - (i + 1) * 9} width={bw} height={9} rx={1.6} fill={SPINES[pick(seed + i * 7, SPINES.length)]} stroke="#0b0f16" strokeWidth={0.6} /><path d={`M${bx + 3} ${y - (i + 1) * 9 + 2}h${bw - 6}`} stroke="#fff" opacity={0.3} strokeWidth={1.2} /><path d={`M${bx + bw - 3} ${y - (i + 1) * 9 + 2.4}v4.600`} stroke="#f4efdf" strokeWidth={3} /></g>; })}</g>);
// Una pagina della tabella: chiusa, o aperta con il segno rosso sulle righe cercate. marks: posizioni da 0 a 1, separate da spazi
export const Leaf = memo(function Leaf({ x, y, w, h, marks = "", open, just }) {
  const lines = Math.floor((h - 7) / 4.6);
  return (
    <g>
      {just && <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx={3} fill={C.cache} opacity={0.55} />}{open && <rect x={x + 1.5} y={y + 2} width={w} height={h} rx={1.5} fill="#000" opacity={0.5} />}
      <rect x={x} y={y} width={w} height={h} rx={1.5} fill={open ? "url(#o-paper)" : "#222b36"} stroke={open ? C.cache : "#35414f"} strokeWidth={open ? 1.4 : 1} /><path d={Array.from({ length: lines }, (_, i) => `M${x + 3.5} ${y + 5 + i * 4.6}h${w - 7 - ((i * 7) % 5)}`).join("")} stroke={open ? "#c3baa3" : "#3a4756"} strokeWidth={1.1} />
      {open && marks && marks.split(" ").map((m, i) => <path key={i} d={`M${x + 2.5} ${y + 3 + m * (h - 6)}h${w - 5}`} stroke="#dc2626" strokeWidth={h > 22 ? 2.2 : 1.6} strokeLinecap="round" />)}
    </g>
  );
});

// ---- dentro il server --------------------------------------------------------------------------------------------------------------
// Un armadio d'acciaio aperto davanti. (l, t) è l'angolo in alto a sinistra, b il pavimento
export const Cabin = memo(({ l, t, r, b, name, on }) => <g><Shadow x={(l + r) / 2} y={b} w={r - l + 30} /><polygon points={pts([r, t], [r + 12, t - 8], [r + 12, b - 8], [r, b])} fill="url(#k-steelSide)" stroke="#0a0d12" /><polygon points={pts([l, t], [l + 12, t - 8], [r + 12, t - 8], [r, t])} fill="url(#k-steelTop)" /><rect x={l} y={t} width={r - l} height={b - t} fill="url(#k-steel)" stroke="#0a0d12" /><rect x={l + 7} y={t + 30} width={r - l - 14} height={b - t - 38} rx={3} fill="url(#w-inside)" stroke="#05080c" strokeWidth={1.4} /><path d={`M${l + 8.5} ${b - 9}V${t + 31.5}H${r - 9}`} stroke="#000" strokeOpacity={0.5} strokeWidth={3} fill="none" /><text x={l + 14} y={t + 20} fontSize={14} fontWeight={700} fill="#e6edf3">{name}</text><circle cx={l + 14 + name.length * 8.2 + 8} cy={t + 15.5} r={3.6} fill={on ? C.ok : "#4b5665"} /></g>);
// La domanda come la vede il server: prima un testo qualsiasi, poi parole con un senso, poi con il valore al suo posto.
// read: da 0 a 3, quante righe sono state capite. hole: dove sta il posto di $1. (x, y) è l'angolo in alto a sinistra
const ASK = [[["SELECT", 1], [" "], ["start_date", 2], [", "], ["days", 2]], [["FROM", 1], [" "], ["loan", 2]], [["WHERE", 1], [" "], ["reader_id", 2], [" = "]]], CH = 7.8;
export const HOLE = [10 + 18 * CH + 15, 62], ASKW = 206, ASKH = 78;
export const Question = memo(function Question({ x, y, read = 0, value }) {
  return (
    <g>
      <rect x={x + 3} y={y + 5} width={ASKW} height={ASKH} rx={2} fill="#000" opacity={0.5} /><rect x={x} y={y} width={ASKW} height={ASKH} rx={2} fill="url(#o-paper)" /><rect x={x} y={y} width={5} height={ASKH} fill={read >= 3 ? C.ok : "#9a937f"} />
      {ASK.map((l, i) => { let at = x + 10; const known = read > i; return <g key={i}>{l.map(([s, kind], j) => { const px = at; at += s.length * CH; return s.trim() ? <g key={j}>{known && kind === 2 && <rect x={px - 2} y={y + 9 + i * 22} width={s.length * CH + 4} height={18} rx={3} fill="#6ee7b7" />}<text x={px} y={y + 23 + i * 22} fontSize={13} fontWeight={known && kind ? 700 : 400} fill={!known ? "#7c7460" : kind === 1 ? "#6d28d9" : "#151b23"} style={mono} xmlSpace="preserve">{s}</text></g> : null; })}</g>; })}
      {value === undefined ? <g><rect x={x + HOLE[0] - 13} y={y + HOLE[1] - 10} width={26} height={20} rx={4} fill={read >= 3 ? "#fff" : "none"} stroke={read >= 3 ? C.cache : "#9a937f"} strokeWidth={1.8} strokeDasharray={read >= 3 ? "4 3" : undefined} /><text x={x + HOLE[0]} y={y + HOLE[1] + 4.6} textAnchor="middle" fontSize={13} fontWeight={700} fill={read >= 3 ? "#92400e" : "#7c7460"} style={mono}>$1</text></g> : <Tag x={x + HOLE[0]} y={y + HOLE[1]} text={value} color={C.cache} />}
    </g>
  );
});
// Il dizionario dei dati, aperto alla pagina di una tabella. lit: quante voci sono state trovate, da 0 a 3
export const Dictionary = memo(function Dictionary({ x, y, w = 206, h = 104, name, rows, lit = 0 }) {
  const m = x + w / 2;
  return (
    <g>
      <rect x={x + 2} y={y + 7} width={w} height={h} rx={5} fill="#000" opacity={0.5} /><rect x={x - 3} y={y} width={w + 6} height={h + 2} rx={5} fill="url(#w-cover)" stroke="#0c2219" />
      {[[x + 4, "M"], [m, "N"]].map(([px, k]) => <g key={k}><rect x={px + (k === "M" ? -2 : 2)} y={y + 6} width={w / 2 - 4} height={h - 10} fill="#cfc8b4" /><rect x={px} y={y + 4} width={w / 2 - 4} height={h - 10} fill="url(#o-paper)" /></g>)}
      <path d={`M${m} ${y + 4}v${h - 10}`} stroke="#6b6453" strokeWidth={1.2} /><path d={`M${m - 9} ${y + 4}h9v${h - 10}h-9z`} fill="#6b6453" opacity={0.12} /><path d={`M${m} ${y + 4}h11v${h - 10}h-11z`} fill="#6b6453" opacity={0.1} />
      <text x={x + 12} y={y + 21} fontSize={14} fontWeight={700} fill="#151b23" style={mono}>{name}</text><path d={`M${x + 11} ${y + 27}h${w / 2 - 22}M${m + 9} ${y + 27}h${w / 2 - 22}`} stroke="#6b6453" />
      {rows.map(([a, b], i) => <g key={a}>{lit > i && <rect x={x + 9} y={y + 32 + i * 20} width={w / 2 - 16} height={18} rx={3} fill="#6ee7b7" />}<text x={x + 12} y={y + 46 + i * 20} fontSize={13} fontWeight={lit > i ? 700 : 400} fill="#151b23" style={mono}>{a}</text><text x={m + 12} y={y + 46 + i * 20} fontSize={13} fill="#4a4636" style={mono}>{b}</text></g>)}
    </g>
  );
});

// ---- l'hotel -----------------------------------------------------------------------------------------------------------------
// Il quadro delle chiavi dietro il banco. keys: [numero, c'è la chiave?]
export const KeyRack = memo(function KeyRack({ x, y, keys, w = keys.length * 46 + 18, h = 74, lit }) {
  const l = x - w / 2;
  return (
    <g>
      <rect x={l + 3} y={y + 4} width={w} height={h} rx={5} fill="#000" opacity={0.4} /><rect x={l} y={y} width={w} height={h} rx={5} fill="url(#o-wood)" stroke="#3b2410" /><rect x={l + 5} y={y + 5} width={w - 10} height={h - 10} rx={3} fill="#5b3819" />
      {keys.map(([n, here], i) => { const kx = l + 9 + (i + 0.5) * ((w - 18) / keys.length); return <g key={n}>{lit === n && <Glow x={kx} y={y + 44} r={34} color={C.cache} opacity={0.7} />}<rect x={kx - 17} y={y + 9} width={34} height={17} rx={3} fill="#f4efdf" stroke="#8d8268" strokeWidth={0.7} /><text x={kx} y={y + 22} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028" style={mono}>{n}</text><circle cx={kx} cy={y + 34} r={2.4} fill="url(#o-brass)" />{here && <g transform={`translate(${kx} ${y + 36})`}><circle r={5.4} cy={5} fill="none" stroke="#e2b23f" strokeWidth={2.6} /><path d="M0 10v17m0 -6h5m-5 5h4" stroke="#e2b23f" strokeWidth={2.6} fill="none" strokeLinecap="round" /></g>}</g>; })}
    </g>
  );
});
export const Bell = memo(({ x, y, r = 13 }) => <g><ellipse cx={x} cy={y - 1.5} rx={r * 1.15} ry={3} fill="#4a3208" /><path d={`M${x - r} ${y - 3}a${r} ${r * 0.95} 0 0 1 ${2 * r} 0z`} fill="url(#o-brass)" stroke="#7a5514" strokeWidth={0.8} /><path d={`M${x - r * 0.55} ${y - 6}a${r * 0.7} ${r * 0.62} 0 0 1 ${r * 0.5} -${r * 0.5}`} stroke="#fff8d8" strokeWidth={1.8} fill="none" opacity={0.8} strokeLinecap="round" /><circle cx={x} cy={y - r - 3} r={2.6} fill="url(#o-brass)" stroke="#7a5514" strokeWidth={0.6} /></g>);
export const Suitcase = memo(({ x, y, w = 40, color = "url(#w-leather)" }) => { const h = w * 1.18, l = x - w / 2, t = y - h; return <g><Shadow x={x} y={y} w={w * 1.4} /><path d={`M${x - w * 0.16} ${t}v${-w * 0.42}h${w * 0.32}v${w * 0.42}`} fill="none" stroke="#8d98a7" strokeWidth={2.4} /><rect x={l} y={t} width={w} height={h - 3} rx={w * 0.12} fill={color} stroke="#2a150a" /><rect x={l + w * 0.12} y={t} width={w * 0.1} height={h - 3} fill="#0003" /><rect x={l + w * 0.78} y={t} width={w * 0.1} height={h - 3} fill="#0003" /><path d={`M${l + 3} ${t + 5}h${w - 6}`} stroke="#fff" opacity={0.25} strokeWidth={2} strokeLinecap="round" /><circle cx={l + w * 0.2} cy={y - 2} r={3} fill="#11161d" /><circle cx={l + w * 0.8} cy={y - 2} r={3} fill="#11161d" /></g>; });
// Il banco di un hotel, con chi ci lavora dietro. text: che cosa dice
export const Reception = memo(function Reception({ x, y, w = 190, h = 118, keys = [[101, 1], [204, 0], [207, 1], [301, 1]], lit }) {
  return <g><KeyRack x={x} y={y - h - 114} keys={keys} lit={lit} /><Person x={x - w * 0.1} y={y - 34} h={h} half shirt="#3f5f8f" hair="#2f2019" armL={12} armR={38} /><Counter x={x} y={y} w={w} h={72} /><Bell x={x + w * 0.33} y={y - 76} /></g>;
});
export const RoomDoor = ({ x, y, h = 128, n, on }) => <g>{on && <Glow x={x} y={y - h * 0.5} r={h * 0.8} color={C.server} opacity={0.6} />}<Door x={x} y={y} h={h} number={n} color="#6b4a78" /></g>;

// ---- l'officina -----------------------------------------------------------------------------------------------------------------
// Un'auto vista di fronte, perché si legga la targa
export const Car = memo(function Car({ x, y, w = 130, color = "#c0392b", plate, small }) {
  const s = w / 130, dark = "#0b0f16";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      <ellipse cx={0} cy={0} rx={70} ry={7} fill="url(#k-shadow)" />
      <rect x={-58} y={-26} width={20} height={26} rx={5} fill="url(#w-tyre)" /><rect x={38} y={-26} width={20} height={26} rx={5} fill="url(#w-tyre)" />
      <path d="M-46 -62q5 -30 14 -33q32 -5 64 0q9 3 14 33z" fill={color} stroke={dark} strokeWidth={1.4} />
      <path d="M-39 -63q4 -22 11 -25q28 -4 56 0q7 3 11 25z" fill="#12202e" /><path d="M-39 -63q4 -22 11 -25q28 -4 56 0q7 3 11 25z" fill="url(#o-pane)" /><path d="M-22 -87l-10 24h12l9 -25z" fill="#fff" opacity={0.16} />
      <path d="M-49 -68q-12 -2 -13 6q0 6 13 5zM49 -68q12 -2 13 6q0 6 -13 5z" fill={color} stroke={dark} strokeWidth={1.2} />
      <path d="M-60 -40q0 -20 14 -23q46 -7 92 0q14 3 14 23v22q0 6 -7 6h-106q-7 0 -7 -6z" fill={color} stroke={dark} strokeWidth={1.4} /><path d="M-54 -46q3 -10 10 -12q44 -6 88 0q7 2 10 12" stroke="#fff" strokeOpacity={0.34} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M-56 -43q1 -8 9 -8h13q4 0 2 6l-3 7q-1 3 -5 3h-10q-7 0 -6 -8zM56 -43q-1 -8 -9 -8h-13q-4 0 -2 6l3 7q1 3 5 3h10q7 0 6 -8z" fill="url(#w-lampOn)" stroke={dark} strokeWidth={1.1} />
      <rect x={-24} y={-49} width={48} height={11} rx={4} fill="#10151c" /><path d="M-22 -45.500h44M-22 -41.500h44" stroke="#59636f" strokeWidth={1} /><circle cx={0} cy={-52} r={3.4} fill="url(#w-chrome)" />
      <rect x={-52} y={-19} width={104} height={8} rx={4} fill="#1b222b" />
      {!small && plate && <g><rect x={-37} y={-34.5} width={74} height={17} rx={2} fill="#f6f8fa" stroke="#30363d" strokeWidth={0.9} /><rect x={-37} y={-34.5} width={6} height={17} fill="#1f4fa3" /><rect x={31} y={-34.5} width={6} height={17} fill="#1f4fa3" /><text y={-21.4} textAnchor="middle" fontSize={13} fontWeight={700} fill="#10151c" style={mono}>{plate}</text></g>}
    </g>
  );
});
// Un ponte a due colonne: l'auto sta a `up` pixel da terra
export const Lift = memo(function Lift({ x, y, w = 190, h = 190, up = 84, children }) {
  return <g><rect x={x - w / 2 - 12} y={y - 5} width={w + 24} height={5} rx={2} fill="#5d6773" />{[-1, 1].map((s) => <g key={s}><rect x={x + (s * w) / 2 - 9} y={y - h} width={18} height={h - 3} rx={2} fill="url(#w-post)" stroke="#5c420c" /><path d={`M${x + (s * w) / 2 - 4} ${y - h + 8}v${h - 20}`} stroke="#5c420c" strokeWidth={2} opacity={0.5} /><path d={`M${x + (s * w) / 2} ${y - up + 3}h${-s * w * 0.24}`} stroke="#aab4c0" strokeWidth={9} strokeLinecap="round" /><rect x={x + (s * w) / 2 - 12} y={y - up - 6} width={24} height={18} rx={3} fill="#3d4856" stroke="#0b0f16" /></g>)}<rect x={x - w / 2 - 9} y={y - h - 8} width={w + 18} height={11} rx={3} fill="url(#w-post)" stroke="#5c420c" /><g transform={`translate(0 ${-up})`}>{children}</g></g>;
});
// Il listino, scritto con il gesso
export const PriceBoard = memo(({ x, y, w = 150, title, rows }) => { const h = 42 + rows.length * 22; return <g><rect x={x - w / 2 + 3} y={y + 4} width={w} height={h} rx={3} fill="#000" opacity={0.4} /><rect x={x - w / 2} y={y} width={w} height={h} rx={3} fill="url(#o-wood)" stroke="#3b2410" /><rect x={x - w / 2 + 6} y={y + 6} width={w - 12} height={h - 12} fill="url(#w-slateBoard)" /><text x={x} y={y + 24} textAnchor="middle" fontSize={13} fontWeight={700} fill="#f4f1e2">{title}</text>{rows.map(([a, b], i) => <g key={i} fontSize={14} fill="#dfe8dc"><text x={x - w / 2 + 16} y={y + 45 + i * 22}>{a}</text><text x={x + w / 2 - 16} y={y + 45 + i * 22} textAnchor="end" fontWeight={600}>{b}</text></g>)}</g>; });

// Un cartellino con un testo lungo, che si può accendere a pezzi. parts: [[testo, colore o niente], ...]
export const Code = ({ x, y, parts, size = 15, tone = "#d9c79a", dead }) => {
  const cw = size * 0.6, text = parts.map((p) => p[0]).join(""), w = text.length * cw + 44, l = x - w / 2, h = size + 20;
  let at = l + 30;
  return <g opacity={dead ? 0.55 : 1}><path d={`M${l + 14} ${y - h / 2}H${l + w}V${y + h / 2}H${l + 14}L${l} ${y}z`} fill="#000" opacity={0.4} transform="translate(3 4)" /><path d={`M${l + 14} ${y - h / 2}H${l + w}V${y + h / 2}H${l + 14}L${l} ${y}z`} fill="url(#o-paper)" stroke={tone} strokeWidth={2} strokeLinejoin="round" /><circle cx={l + 17} cy={y} r={4} fill="#0b0f16" />{parts.map(([s, c], i) => { const px = at; at += s.length * cw; return <g key={i}>{c && <rect x={px - 2} y={y - size * 0.72} width={s.length * cw + 4} height={size * 1.44} rx={3} fill={c} />}<text x={px} y={y + size * 0.34} fontSize={size} fontWeight={700} fill="#151b23" style={mono}>{s}</text></g>; })}{dead && <path d={`M${l + 8} ${y}H${l + w - 6}`} stroke={C.bad} strokeWidth={3} />}</g>;
};

export const GALLERY = {
  Tree: [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}><Tree /></g>], Threads: [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}><Threads /></g>], Same: [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}><Same /></g>],
  Shape: [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}><Shape /></g>], Rows: [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}><Rows /></g>], Bundle: [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}><Bundle /></g>],
  Bookcase: [210, 260, (x, y) => <Bookcase x={x - 6} y={y} />], Pile: [90, 60, (x, y) => <Pile x={x} y={y} n={4} />], Leaf: [150, 80, (x) => <><Leaf x={x - 62} y={12} w={24} h={32} /><Leaf x={x - 24} y={12} w={24} h={32} open marks="0.3" /><Leaf x={x + 14} y={12} w={24} h={32} open marks="0.15 0.6" just /></>],
  Question: [470, 110, (x) => <><Question x={x - 222} y={10} read={0} /><Question x={x + 14} y={10} read={3} value="3" /></>], Dictionary: [240, 140, (x) => <Dictionary x={x - 103} y={10} name="loan" rows={[["start_date", "date"], ["days", "integer"], ["reader_id", "integer"]]} lit={2} />], Cabin: [240, 200, (x, y) => <Cabin l={x - 100} t={24} r={x + 90} b={y} name="il server" on />],
  Reception: [270, 270, (x, y) => <Reception x={x} y={y} lit={204} />], KeyRack: [220, 110, (x) => <KeyRack x={x} y={12} keys={[[101, 1], [204, 0], [207, 1], [301, 1]]} />], Bell: [70, 60, (x, y) => <Bell x={x} y={y} r={18} />], Suitcase: [90, 110, (x, y) => <Suitcase x={x} y={y} />], RoomDoor: [110, 190, (x, y) => <RoomDoor x={x} y={y} n={204} on />],
  Car: [320, 130, (x, y) => <><Car x={x - 80} y={y} w={140} color="#c0392b" plate="GA123BC" /><Car x={x + 80} y={y} w={140} color="#3f7fbf" plate="FX900LL" /></>], Lift: [250, 230, (x, y) => <Lift x={x} y={y}><Car x={x} y={y} w={120} color="#6b7683" plate="EB555KK" /></Lift>], PriceBoard: [180, 130, (x) => <PriceBoard x={x} y={10} title="LISTINO" rows={[["freni", "180"], ["olio", "60"], ["gomme", "320"]]} />],
  Code: [330, 70, (x) => <Code x={x} y={30} parts={[["204", "#c4b1fd"], ["-"], ["20260312", "#fbbf5a"], ["-"], ["BIANCHI", "#7cb8ff"]]} />],
};
