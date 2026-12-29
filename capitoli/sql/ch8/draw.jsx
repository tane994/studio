// Le cose di questo capitolo: i conti come cedole, le caselle di legno dove si dividono, il torchio che di un gruppo fa un valore solo, la tavola prodotto per filiale con i totali ai bordi,
// il binario delle clausole. Mucchietti, colino e didascalie vengono dal capitolo 5, i gettoni dal 6.
import { memo } from "react";
import { C } from "base";
import { Glow, Label, Materials, Shadow } from "kit";
import { mono } from "objects";
import * as J from "../ch5/draw.jsx";
import * as S from "../ch6/draw.jsx";
export const Say = J.Say;
export const Heap = J.Heap;
export const Strainer = J.Strainer;
export const Coin = S.Token;
export const TONE = [C.client, C.cache, C.server, C.ok, "#f472b6", "#94a3b8"];
export const DEFS = () => <><S.DEFS /><Materials id="g" fade={{ slip: ["#fffdf6", "#e6dec9"], wood: ["#b98a55", "#744a24"], well: ["#1c130b", "#2c1f12"], iron: ["#7a8798", "#39434f"], brass: ["#f6d98a", "#a97a1f"], leaf: ["#ffffff", "#dfe4ea"], cellOn: ["#22405f", "#182c42"], total: ["#1f5a44", "#14382b"], big: ["#6a4a12", "#40300f"] }} /></>;

// Una cedola: un conto, con un valore scritto sopra. (x, y) in alto a sinistra
export const Voucher = memo(function Voucher({ x, y, w = 40, h = 26, text, tone = C.client, dim, on, size = 13 }) {
  return <g opacity={dim ? 0.28 : 1}>{on && <Glow x={x + w / 2} y={y + h / 2} r={Math.min(w * 0.8, 42)} color={C.ok} opacity={0.6} />}<rect x={x + 1.5} y={y + 2.5} width={w} height={h} rx={2.5} fill="#000" opacity={0.45} /><path d={`M${x} ${y}h${w}v${h / 2 - 3}a3 3 0 0 0 0 6v${h / 2 - 3}h${-w}v${-(h / 2 - 3)}a3 3 0 0 0 0 -6z`} fill="url(#g-slip)" stroke={on ? C.ok : "#8f8873"} strokeWidth={on ? 2 : 0.8} /><rect x={x + 4} y={y + 3} width={3.4} height={h - 6} rx={1.5} fill={tone} /><text x={x + w / 2 + 3} y={y + h / 2 + 4.6} textAnchor="middle" fontSize={size} fontWeight={700} fill="#1b2028" style={mono}>{text}</text></g>;
});
// Una casella di legno con la targhetta d'ottone. (x, y) in alto a sinistra; foot: quello che c'è scritto sotto
export const Slot = ({ x, y, w, h, name, tone, off, foot, children }) => (
  <g opacity={off ? 0.4 : 1}>
    <Shadow x={x + w / 2} y={y + h + 4} w={w} /><rect x={x} y={y} width={w} height={h} rx={4} fill="url(#g-well)" stroke="url(#g-wood)" strokeWidth={7} /><path d={`M${x + 4} ${y + 5}h${w - 8}v9h${-(w - 8)}z`} fill="#000" opacity={0.35} />
    <rect x={x + w / 2 - Math.max(22, String(name).length * 4.6 + 10)} y={y - 11} width={Math.max(44, String(name).length * 9.2 + 20)} height={23} rx={3} fill="url(#g-brass)" stroke="#5e4310" /><text x={x + w / 2} y={y + 5.4} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#2b1e05" style={mono}>{name}</text>{tone && <rect x={x + 6} y={y + h - 7} width={w - 12} height={3.4} rx={1.7} fill={tone} />}
    {children}{foot && <Label x={x + w / 2} y={y + h + 24} bold color="#fff">{foot}</Label>}
  </g>
);
// Il valore che esce: un cartellino d'ottone. (x, y) è il centro
export const Outcome = ({ x, y, w = 130, h = 38, text, name, empty }) => <g>{!empty && <Glow x={x} y={y} r={w * 0.6} color={C.cache} opacity={0.35} />}<rect x={x - w / 2 + 2} y={y - h / 2 + 4} width={w} height={h} rx={5} fill="#000" opacity={0.45} /><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={5} fill="url(#g-brass)" stroke="#5e4310" /><rect x={x - w / 2 + 4} y={y - h / 2 + 4} width={w - 8} height={h - 8} rx={3} fill="none" stroke="#7a5716" strokeOpacity={0.5} /><text x={x} y={y + 5.6} textAnchor="middle" fontSize={16} fontWeight={800} fill="#2b1e05" style={mono}>{text}</text>{name && <Label x={x} y={y + h / 2 + 19}>{name}</Label>}</g>;
// Il torchio: sopra la vite, in mezzo il nome della funzione. (x, y) è il centro della base
export const Press = ({ x, y, w = 150, name }) => {
  const h = 116, l = x - w / 2, t = y - h;
  return <g><Shadow x={x} y={y} w={w * 1.2} /><rect x={l + 8} y={t + 22} width={13} height={h - 34} fill="url(#g-iron)" stroke="#161d26" /><rect x={l + w - 21} y={t + 22} width={13} height={h - 34} fill="url(#g-iron)" stroke="#161d26" /><rect x={x - 7} y={t - 4} width={14} height={50} fill="url(#g-brass)" stroke="#5e4310" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${x - 7} ${t + 4 + i * 7}l14 -4`} stroke="#5e4310" strokeWidth={1.4} />)}<rect x={l} y={t + 12} width={w} height={17} rx={4} fill="url(#g-iron)" stroke="#161d26" /><path d={`M${x - 34} ${t - 8}h68`} stroke="#161d26" strokeWidth={9} strokeLinecap="round" /><path d={`M${x - 34} ${t - 8}h68`} stroke="url(#g-iron)" strokeWidth={6} strokeLinecap="round" /><circle cx={x - 36} cy={t - 8} r={6} fill="#b3261e" stroke="#161d26" /><circle cx={x + 36} cy={t - 8} r={6} fill="#b3261e" stroke="#161d26" />
    <rect x={l + 26} y={t + 44} width={w - 52} height={32} rx={4} fill="#0a0e13" stroke="#59636f" /><text x={x} y={t + 65} textAnchor="middle" fontSize={15} fontWeight={800} fill="#7ee787" style={mono}>{name}</text><rect x={l - 4} y={y - 16} width={w + 8} height={16} rx={3} fill="url(#g-iron)" stroke="#161d26" /></g>;
};
// Un null: il posto c'è, il gettone no. (x, y) è il centro
export const Blank = ({ x, y, r = 21 }) => <g><circle cx={x} cy={y} r={r} fill="#0d131a" stroke="#7d8896" strokeWidth={1.6} strokeDasharray="4 4" /><text x={x} y={y + 4.6} textAnchor="middle" fontSize={13} fill="#aab4c1" style={mono}>null</text></g>;

// ---- la tavola a due entrate. at = board({...}); text(r, c): che cosa c'è scritto, o niente. Con la riga e la colonna in più per i totali ---------------------
export const board = ({ x, y, cw, ch, rows, cols, left = 50, top = 30 }) => ({ x, y, cw, ch, rows, cols, left, top, w: left + (cols.length + 1) * cw, h: top + (rows.length + 1) * ch });
export function Matrix({ at, text, tone, right = () => null, below = () => null, corner, rowOn, colOn }) {
  const { x, y, cw, ch, rows, cols, left, top } = at, X = (c) => x + left + c * cw, Y = (r) => y + top + r * ch;
  const cell = (r, c, v, fill, stroke, big) => <g key={`${r}-${c}`}><rect x={X(c) + 1.5} y={Y(r) + 1.5} width={cw - 3} height={ch - 3} rx={3} fill={v == null ? "#0c1117" : fill} stroke={v == null ? "#1f2832" : stroke} strokeDasharray={v == null ? "3 4" : undefined} />{v != null && <text x={X(c) + cw / 2} y={Y(r) + ch / 2 + 4.8} textAnchor="middle" fontSize={cw < 54 ? 13 : 13.5} fontWeight={big ? 800 : 600} fill="#fff" style={mono}>{v}</text>}</g>;
  return <g>{rows.map((n, r) => <Label key={n} x={x + left - 9} y={Y(r) + ch / 2 + 4.8} anchor="end" bold={rowOn}>{n}</Label>)}{cols.map((n, c) => <Label key={n} x={X(c) + cw / 2} y={y + top - 9} bold={colOn}>{n}</Label>)}
    {rows.map((_, r) => cols.map((_, c) => cell(r, c, text(r, c), tone ? tone(r, c) : "url(#g-cellOn)", "#3d6a99")))}{rows.map((_, r) => right(r) != null && cell(r, cols.length, right(r), "url(#g-total)", C.ok, true))}{cols.map((_, c) => below(c) != null && cell(rows.length, c, below(c), "url(#g-total)", C.ok, true))}{corner != null && cell(rows.length, cols.length, corner, "url(#g-big)", C.cache, true)}</g>;
}

// ---- il binario delle clausole: una stazione per clausola. stops: [[nome, che cosa resta, "ok" | "bad" | "off"], ...] in colonna ---------------------------------------------------
export const trackH = (n) => n * 50 + 4;
export const Track = ({ x, y, w, stops }) => <g><path d={`M${x + 16} ${y + 20}V${y + (stops.length - 1) * 50 + 20}`} stroke="#0b0f16" strokeWidth={11} /><path d={`M${x + 16} ${y + 20}V${y + (stops.length - 1) * 50 + 20}`} stroke="#59687a" strokeWidth={6} strokeDasharray="3 4" />{stops.map(([name, left, k], i) => { const c = k === "bad" ? C.bad : k === "off" ? "#59636f" : C.ok, Y = y + i * 50; return <g key={i} opacity={k === "off" ? 0.45 : 1}><circle cx={x + 16} cy={Y + 20} r={11} fill="#0b0f16" stroke={c} strokeWidth={3} /><text x={x + 16} y={Y + 24.8} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff">{i + 1}</text><rect x={x + 40 + 2} y={Y + 4} width={w - 40} height={38} rx={4} fill="#000" opacity={0.4} /><rect x={x + 40} y={Y + 1} width={w - 40} height={38} rx={4} fill="#1a2430" stroke={c} strokeOpacity={0.7} /><text x={x + 52} y={Y + 25} fontSize={13.5} fontWeight={700} fill="#8cc4ff" style={mono}>{name}</text><text x={x + w - 12} y={Y + 25} textAnchor="end" fontSize={13.5} fill={k === "bad" ? "#ffb4ae" : "#e6edf3"}>{left}</text></g>; })}</g>;
// Il foglio di un anno, come in un calendario da parete. (x, y) in alto a sinistra
export const Leaf = ({ x, y, w = 92, h = 104, year, children }) => <g><rect x={x + 3} y={y + 5} width={w} height={h} rx={4} fill="#000" opacity={0.45} /><rect x={x} y={y} width={w} height={h} rx={4} fill="url(#g-leaf)" stroke="#8b98a8" /><path d={`M${x} ${y + 4}a4 4 0 0 1 4 -4h${w - 8}a4 4 0 0 1 4 4v22h${-w}z`} fill="#b3261e" /><text x={x + w / 2} y={y + 18.6} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fff" style={mono}>{year}</text>{[0.25, 0.75].map((k) => <rect key={k} x={x + w * k - 3} y={y - 6} width={6} height={12} rx={3} fill="#8b98a8" stroke="#161d26" />)}{children}</g>;
// Una riga di risultato in cui una colonna dovrebbe contenere più valori. (x, y) in alto a sinistra
export const Jam = ({ x, y, w, values, cols }) => { const k = 150, r = (w - k) / cols.length; return <g><rect x={x + 3} y={y + 5} width={w} height={50} rx={4} fill="#000" opacity={0.45} /><rect x={x} y={y} width={w} height={50} rx={4} fill="url(#g-slip)" stroke="#8f8873" /><rect x={x + 3} y={y + 3} width={k - 6} height={44} rx={3} fill={C.bad} fillOpacity={0.18} stroke={C.bad} strokeWidth={2} strokeDasharray="5 4" />{values.map((v, i) => <g key={v} transform={`rotate(${[-7, 5, -4, 8, -6, 4][i]} ${x + 28 + (i % 3) * 47} ${y + 14 + Math.floor(i / 3) * 24})`}><rect x={x + 7 + (i % 3) * 47} y={y + 4 + Math.floor(i / 3) * 24} width={42} height={20} rx={2} fill="url(#g-brass)" stroke="#5e4310" /><text x={x + 28 + (i % 3) * 47} y={y + 18.6 + Math.floor(i / 3) * 24} textAnchor="middle" fontSize={13} fontWeight={800} fill="#2b1e05" style={mono}>{v}</text></g>)}{cols.map((c, i) => <g key={i}><path d={`M${x + k + i * r} ${y + 5}v40`} stroke="#b9ae93" /><text x={x + k + (i + 0.5) * r} y={y + 30} textAnchor="middle" fontSize={13.5} fontWeight={700} fill="#1b2028" style={mono}>{c}</text></g>)}</g>; };

export const GALLERY = {
  Voucher: [220, 60, (x) => <><Voucher x={x - 80} y={16} text="10" /><Voucher x={x - 20} y={16} text="13" tone={C.cache} on /><Voucher x={x + 40} y={16} text="16" dim /></>],
  Slot: [220, 150, (x) => <Slot x={x - 60} y={24} w={120} h={80} name="CHK" tone={C.ok} foot="10 conti"><Heap x={x - 42} y={48} n={10} per={6} /></Slot>],
  Press: [220, 170, (x) => <Press x={x} y={150} name="sum()" />],
  Outcome: [220, 90, (x) => <Outcome x={x} y={32} text="73008.01" name="un valore" />],
  Blank: [130, 60, (x) => <><Coin x={x - 26} y={30} text="3" /><Blank x={x + 26} y={30} /></>],
  Matrix: [330, 170, (x) => <Matrix at={board({ x: x - 150, y: 4, cw: 70, ch: 30, rows: ["CD", "CHK", "MM"], cols: ["1", "2"] })} text={(r, c) => [["11500", "8000"], ["782", "3316"], ["14833", null]][r][c]} right={(r) => ["19500", "73008", "17045"][r]} corner="170754" />],
  Track: [330, 170, (x) => <Track x={x - 150} y={8} w={300} stops={[["where", "24 righe"], ["group by", "6 gruppi"], ["having", "4 gruppi"]]} />],
  Leaf: [130, 130, (x) => <Leaf x={x - 46} y={14} year="2006"><Heap x={x - 34} y={56} n={8} per={5} /></Leaf>],
  Jam: [420, 80, (x) => <Jam x={x - 200} y={12} w={400} values={["BUS", "CD", "CHK", "MM", "SAV", "SBL"]} cols={["50000.00", "0.00"]} />],
};
