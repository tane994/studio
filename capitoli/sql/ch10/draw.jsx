// Le cose di questo capitolo: la riga con il suo compagno e il posto vuoto di chi non ce l'ha, il cesto di chi resta fuori, la bandierina sulla tabella che comanda, la sedia del capo,
// le scatole dei prodotti appese ai tipi, le ruote con le cifre, l'anno appeso al muro, i movimenti infilzati, le due tabelle che confrontano i nomi delle colonne.
import { memo } from "react";
import { C } from "base";
import { Glow, Label, Materials, Shadow } from "kit";
import { mono } from "objects";
import * as K from "../ch9/draw.jsx";
export const Say = K.Say;
export const Badge = K.Badge;
export const DEFS = () => <><K.DEFS /><Materials id="v" fade={{ paper: ["#ffffff", "#dfe4ea"], sign: ["#2d6cb5", "#173e6d"], id: ["#fff6e6", "#ecd9b4"], wick: ["#b98a55", "#6f4822"], pole: ["#d7dde4", "#7b8794"], seat: ["#a8443c", "#5f211c"], wood: ["#a9743f", "#5d3a1a"], box: ["#d8ab74", "#a06f38"], steel: ["#8793a2", "#3c4754"], drum: ["#0c1117", "#f7f4ea"], wall: ["#fbf8ef", "#e4ddca"], lens: ["#9fd0ff", "#3f7fbf"] }} /></>;
const T = ({ x, y, children, size = 13, fill = "#1b2028", anchor = "middle", bold = true, italic, f = mono }) => <text x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 500} fill={fill} textAnchor={anchor} fontStyle={italic ? "italic" : undefined} style={f}>{children}</text>;
const wide = (s, size = 13) => String(s).length * size * 0.602;

// Il posto del compagno che manca. (x, y) in alto a sinistra
export const Blank = memo(function Blank({ x, y, w = 60, h = 26, text = "null", hot }) {
  return <g><rect x={x} y={y} width={w} height={h} rx={3} fill={hot ? "#3a2a0c" : "#10161d"} stroke={hot ? C.cache : "#66737f"} strokeWidth={1.5} strokeDasharray="4 3" />{text && <T x={x + w / 2} y={y + h / 2 + 4.6} fill={hot ? "#ffd98a" : "#a4afbb"} italic>{text}</T>}</g>;
});
// Una riga e il suo compagno: a sinistra il numero, a destra il pezzo dell'altra tabella. b: testo | null (posto vuoto) | undefined (non c'è proprio)
export const Duo = memo(function Duo({ x, y, w = 110, h = 26, a, b, ka = 0.36, ta = C.client, tb = C.cache, lost, hot }) {
  const wa = w * ka;
  return <g opacity={lost ? 0.32 : 1}><rect x={x + 2} y={y + 3} width={b === undefined ? wa : w} height={h} rx={3} fill="#000" opacity={0.4} /><rect x={x} y={y} width={wa} height={h} rx={3} fill="url(#v-paper)" stroke={lost ? C.bad : "#8b98a8"} strokeDasharray={lost ? "4 3" : undefined} /><rect x={x} y={y} width={5} height={h} fill={ta} /><T x={x + wa / 2 + 2} y={y + h / 2 + 4.6}>{a}</T>
    {b === null ? <Blank x={x + wa + 3} y={y} w={w - wa - 3} h={h} hot={hot} /> : b !== undefined && <><rect x={x + wa - 1} y={y} width={w - wa + 1} height={h} rx={3} fill="url(#v-paper)" stroke="#8b98a8" /><rect x={x + w - 5} y={y} width={5} height={h} fill={tb} /><path d={`M${x + wa} ${y + 5}v${h - 10}`} stroke="#8b98a8" strokeDasharray="2 2" /><T x={x + (wa + w) / 2 - 2} y={y + h / 2 + 4.6}>{b}</T></>}</g>;
});
// L'insegna di un'azienda, su due staffe
export const Sign = memo(function Sign({ x, y, w = 120, h = 30, text, dim }) {
  return <g opacity={dim ? 0.35 : 1}><rect x={x + 2} y={y + 4} width={w} height={h} rx={4} fill="#000" opacity={0.42} />{[0.18, 0.82].map((k) => <path key={k} d={`M${x + w * k} ${y}v-7`} stroke="#8b98a8" strokeWidth={3} />)}<rect x={x} y={y} width={w} height={h} rx={4} fill="url(#v-sign)" stroke="#8fb8e6" strokeWidth={1.4} />{[4, w - 4].map((d) => <circle key={d} cx={x + d + (d < 9 ? 2 : -2)} cy={y + 6} r={1.5} fill="#dbe9f8" />)}<text x={x + w / 2} y={y + h / 2 + 4.7} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">{text}</text></g>;
});
// Una persona fra i clienti: il cartoncino con la faccia
export const IdCard = memo(function IdCard({ x, y, w = 120, h = 30, text, n = 0, dim }) {
  const hair = ["#4a2f1d", "#c9a227", "#2b2b30", "#8a3b1c"][n % 4];
  return <g opacity={dim ? 0.35 : 1}><rect x={x + 2} y={y + 4} width={w} height={h} rx={4} fill="#000" opacity={0.42} /><rect x={x} y={y} width={w} height={h} rx={4} fill="url(#v-id)" stroke="#a88a55" /><rect x={x + 4} y={y + 4} width={22} height={h - 8} rx={2} fill="#9db9d4" /><path d={`M${x + 6} ${y + h - 4}q1 -8 9 -8q8 0 9 8z`} fill={C.server} /><circle cx={x + 15} cy={y + h / 2 - 2} r={5} fill="#e8b58f" /><path d={`M${x + 9.6} ${y + h / 2 - 2}q0 -7 5.4 -7q5.4 0 5.4 7q-2 -3 -5.4 -3q-3.4 0 -5.4 3z`} fill={hair} /><text x={x + 31 + (w - 33) / 2} y={y + h / 2 + 4.7} textAnchor="middle" fontSize={13} fontWeight={600} fill="#2b2205">{text}</text></g>;
});
// Il cesto di chi resta fuori. (x, y) è il centro in basso
export const Basket = ({ x, y, w = 130, n, name = "restano fuori" }) => { const h = 46, on = n > 0; return <g><Shadow x={x} y={y + 1} w={w} />{on && Array.from({ length: Math.min(n, 9) }, (_, i) => <rect key={i} x={x - w * 0.36 + (i * (w * 0.62)) / 8} y={y - h - 11 - ((i * 5) % 8)} width={17} height={26} rx={2} transform={`rotate(${((i * 37) % 40) - 20} ${x - w * 0.36 + (i * w * 0.62) / 8 + 8} ${y - h})`} fill="url(#v-paper)" stroke="#8b98a8" />)}<path d={`M${x - w / 2} ${y - h}h${w}l${-w * 0.1} ${h}h${-w * 0.8}z`} fill="url(#v-wick)" stroke="#3d2712" />{[0.32, 0.6, 0.85].map((k) => <path key={k} d={`M${x - w / 2 + w * 0.1 * k} ${y - h + h * k}h${w - w * 0.2 * k}`} stroke="#4d3014" strokeWidth={1.6} strokeDasharray="8 4" opacity={0.7} />)}<rect x={x - w / 2 - 4} y={y - h - 4} width={w + 8} height={9} rx={4.5} fill="url(#v-wick)" stroke="#3d2712" /><rect x={x - 20} y={y - h + 12} width={40} height={24} rx={4} fill="#0b0f16" stroke={on ? C.bad : "#59636f"} strokeWidth={1.6} /><T x={x} y={y - h + 29} size={14} fill={on ? "#ffb4ae" : "#c9d1d9"}>{n}</T><Label x={x} y={y + 20}>{name}</Label></g>; };
// La bandierina sulla tabella che comanda. (x, y) è il piede dell'asta
export const Flag = ({ x, y, h = 46, text = "comanda", color = C.ok }) => { const w = wide(text) + 18; return <g><path d={`M${x} ${y}v${-h}`} stroke="#0b0f16" strokeWidth={6.5} strokeLinecap="round" /><path d={`M${x} ${y}v${-h}`} stroke="#c3ccd6" strokeWidth={3.6} strokeLinecap="round" /><circle cx={x} cy={y - h} r={4} fill="#f6d98a" stroke="#5e4310" /><path d={`M${x + 2} ${y - h + 4}q${w * 0.3} -6 ${w * 0.55} 0t${w * 0.45} 0v22q${-w * 0.2} 5 ${-w * 0.45} 0t${-w * 0.55} 0z`} fill={color} stroke="#0b0f16" /><T x={x + w / 2 + 1} y={y - h + 20} fill="#07130c">{text}</T></g>; };
// La sedia del capo, vuota o con il suo nome sullo schienale. (x, y) è il centro in basso
export const Chair = ({ x, y, s = 1, name, empty }) => <g transform={`translate(${x} ${y}) scale(${s})`}><Shadow x={0} y={1} w={74} /><g opacity={empty ? 0.55 : 1}>{[-24, 24].map((d) => <path key={d} d={`M0 -12L${d} -2`} stroke="#2b323c" strokeWidth={5} strokeLinecap="round" />)}{[-25, 0, 25].map((d) => <circle key={d} cx={d} cy={-2} r={3.6} fill="#0b0f16" stroke="#59636f" />)}<path d="M0 -10v-16" stroke="#59636f" strokeWidth={6} /><rect x={-31} y={-86} width={62} height={52} rx={11} fill="url(#v-seat)" stroke="#2c0d0a" strokeWidth={1.4} />{[[-14, -70], [0, -70], [14, -70], [-14, -50], [14, -50]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r={2} fill="#3d1410" />)}<rect x={-36} y={-38} width={72} height={13} rx={6} fill="url(#v-seat)" stroke="#2c0d0a" strokeWidth={1.4} />{[-1, 1].map((d) => <path key={d} d={`M${d * 34} -34v-15h${-d * 9}`} stroke="#2b323c" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}</g>{empty ? <g><rect x={-24} y={-71} width={48} height={22} rx={3} fill="#10161d" stroke={C.cache} strokeWidth={1.5} strokeDasharray="4 3" /><T x={0} y={-55.4} fill="#ffd98a" italic>null</T></g> : name && <g><rect x={-wide(name) / 2 - 7} y={-71} width={wide(name) + 14} height={22} rx={3} fill="url(#v-paper)" stroke="#8b98a8" /><T x={0} y={-55.4}>{name}</T></g>}</g>;
// La scatola di un prodotto. (x, y) in alto a sinistra
export const Parcel = memo(function Parcel({ x, y, w = 52, h = 34, text, tone, dim }) {
  return <g opacity={dim ? 0.18 : 1}><rect x={x + 2} y={y + 4} width={w} height={h} rx={2} fill="#000" opacity={0.42} /><rect x={x} y={y} width={w} height={h} rx={2} fill="url(#v-box)" stroke="#5d3a1a" /><rect x={x + w / 2 - 4} y={y} width={8} height={8} fill="#efe0bb" opacity={0.85} />{tone && <rect x={x} y={y + h - 6} width={w} height={6} fill={tone} />}<T x={x + w / 2} y={y + h / 2 + (tone ? 4 : 7)} fill="#2a1a08">{text}</T></g>;
});
// La targhetta di un tipo di prodotto, avvitata allo scaffale
export const Hook = ({ x, y, w = 110, h = 34, text, tone, dim }) => <g opacity={dim ? 0.3 : 1}><rect x={x + 2} y={y + 4} width={w} height={h} rx={4} fill="#000" opacity={0.42} /><rect x={x} y={y} width={w} height={h} rx={4} fill="url(#v-steel)" stroke="#161d26" /><rect x={x} y={y} width={7} height={h} rx={3} fill={tone} /><circle cx={x + w - 7} cy={y + 7} r={2.2} fill="#161d26" /><T x={x + w / 2 + 1} y={y + h / 2 + 4.6} fill="#fff">{text}</T></g>;
// Una ruota con le cifre, come in un contatore. list: i valori, i: quello in vista. (x, y) è il centro
export const Dial = ({ x, y, w = 66, list, i, name, tone }) => { const at = (d) => list[(i + d + list.length) % list.length]; return <g><Shadow x={x} y={y + 62} w={w + 16} /><rect x={x - w / 2 - 8} y={y - 58} width={w + 16} height={116} rx={9} fill="url(#v-steel)" stroke="#161d26" /><rect x={x - w / 2} y={y - 50} width={w} height={100} rx={4} fill="#d9d2bf" /><rect x={x - w / 2} y={y - 50} width={w} height={100} rx={4} fill="#000" opacity={0.18} /><rect x={x - w / 2} y={y - 19} width={w} height={38} fill="#fffdf6" stroke={tone} strokeWidth={2.4} /><T x={x} y={y + 8} size={22}>{at(0)}</T>{list.length > 1 && [-1, 1].map((d) => <T key={d} x={x} y={y + d * 34 + 6} size={16} fill="#5b5342">{at(d)}</T>)}<path d={`M${x - w / 2} ${y - 50}h${w}v9h${-w}zM${x - w / 2} ${y + 41}h${w}v9h${-w}z`} fill="#0b0f16" opacity={0.35} /><Label x={x} y={y + 82} color="#fff">{name}</Label></g>; };
// L'anno appeso al muro: una riga per mese, una casella per giorno. len: i giorni di ogni mese; hot: [mese, giorno]; seen: quanti giorni sono già riempiti
export const Year = memo(function Year({ x, y, c = 15, len, hot, seen = 0, left = 34 }) {
  const M = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"], W = left + 31 * c + 12, rp = Math.max(c + 3, 16), H = 12 * rp + 34;
  let n = 0;
  return <g><Shadow x={x + W / 2} y={y + H + 4} w={W} /><rect x={x} y={y} width={W} height={H} rx={5} fill="url(#v-wall)" stroke="#8f8873" /><path d={`M${x} ${y + 5}a5 5 0 0 1 5 -5h${W - 10}a5 5 0 0 1 5 5v13h${-W}z`} fill="#b3261e" />{[0.2, 0.5, 0.8].map((k) => <rect key={k} x={x + W * k - 3} y={y - 5} width={6} height={13} rx={3} fill="#8b98a8" stroke="#161d26" />)}
    {M.map((m, r) => { const Y = y + 26 + r * rp; return <g key={m}><text x={x + 5} y={Y + c / 2 + 4.6} fontSize={13} fontWeight={600} fill="#4a5360">{m}</text>{Array.from({ length: 31 }, (_, d) => { const real = d < len[r], k = real ? n++ : -1, h = hot && hot[0] === r && hot[1] === d; return real ? <rect key={d} x={x + left + d * c} y={Y} width={c - 2} height={c} rx={1.5} fill={h ? C.ok : r === 1 && d === 28 ? "#f0b429" : k <= seen ? "#7fb0ea" : "#d5cdb8"} stroke={h ? "#0b0f16" : "none"} strokeWidth={1.4} /> : null; })}</g>; })}</g>;
});
// I movimenti di un giorno, infilzati uno sull'altro. (x, y) è il centro in basso
export const Spike = ({ x, y, n, w = 40, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><Shadow x={0} y={1} w={w + 8} /><rect x={-w / 2} y={-6} width={w} height={6} rx={3} fill="url(#v-steel)" stroke="#161d26" /><path d={`M0 -6V${-Math.max(26, 14 + n * 2.6)}`} stroke="#c3ccd6" strokeWidth={2.4} strokeLinecap="round" />{Array.from({ length: n }, (_, i) => <rect key={i} x={-14 + ((i * 7) % 5) - 2} y={-9.5 - i * 2.6} width={28} height={3} rx={0.8} transform={`rotate(${((i * 5) % 7) - 3} 0 ${-9 - i * 2.6})`} fill={i % 2 ? "#ffffff" : "#e6dec9"} stroke="#7a8494" strokeWidth={0.5} />)}</g>;
// Una tabella ridotta ai nomi delle sue colonne. cols: [nome, colore se ha un gemello]. (x, y) in alto a sinistra
export const rackH = (n) => n * 27 + 40;
export const Rack = ({ x, y, w = 140, name, cols, tone }) => { const h = rackH(cols.length); return <g><Shadow x={x + w / 2} y={y + h + 3} w={w} /><rect x={x} y={y} width={w} height={h} rx={6} fill="url(#v-wood)" stroke="#2c1808" /><rect x={x + 7} y={y + 6} width={w - 14} height={22} rx={3} fill={tone} /><T x={x + w / 2} y={y + 21.6} fill="#0b0f16">{name}</T>{cols.map(([c, on], i) => { const Y = y + 34 + i * 27; return <g key={c}>{on && <Glow x={x + w / 2} y={Y + 11} r={w * 0.42} color={on} opacity={0.5} />}<rect x={x + 9} y={Y} width={w - 18} height={22} rx={3} fill={on || "url(#v-paper)"} stroke={on ? "#0b0f16" : "#8b98a8"} /><T x={x + w / 2} y={Y + 15.6} fill={on ? "#0b0f16" : "#39424e"}>{c}</T></g>; })}</g>; };
// La lente con cui il server cerca i nomi uguali. (x, y) è il centro del vetro
export const Lens = ({ x, y, r = 26, text, color = C.ok }) => <g><path d={`M${x + r * 0.7} ${y + r * 0.7}l${r * 0.85} ${r * 0.85}`} stroke="#0b0f16" strokeWidth={13} strokeLinecap="round" /><path d={`M${x + r * 0.74} ${y + r * 0.74}l${r * 0.8} ${r * 0.8}`} stroke="url(#v-wood)" strokeWidth={9} strokeLinecap="round" /><circle cx={x} cy={y} r={r + 3} fill="#10202f" stroke="url(#v-pole)" strokeWidth={5} /><circle cx={x} cy={y} r={r} fill="url(#v-lens)" opacity={0.25} /><path d={`M${x - r * 0.6} ${y - r * 0.3}q${r * 0.2} ${-r * 0.4} ${r * 0.6} ${-r * 0.45}`} stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.7} /><T x={x} y={y + 7} size={19} fill={color}>{text}</T></g>;

export const GALLERY = {
  Duo: [260, 80, (x) => <><Duo x={x - 115} y={10} a="24" b="Chilton" w={110} /><Duo x={x + 10} y={10} a="1" b={null} /><Duo x={x - 115} y={46} a="7" lost /></>],
  Blank: [120, 50, (x) => <Blank x={x - 32} y={12} />],
  Sign: [200, 60, (x) => <Sign x={x - 80} y={18} w={160} text="Chilton Engineering" />],
  IdCard: [180, 60, (x) => <IdCard x={x - 65} y={14} w={130} text="Hadley" />],
  Basket: [200, 120, (x) => <Basket x={x} y={88} n={19} />],
  Flag: [160, 70, (x) => <Flag x={x - 35} y={62} />],
  Chair: [220, 110, (x) => <><Chair x={x - 50} y={98} name="Smith" /><Chair x={x + 50} y={98} empty /></>],
  Parcel: [160, 60, (x) => <><Parcel x={x - 60} y={12} text="CHK" /><Parcel x={x + 8} y={12} text="MM" tone={C.ok} /></>],
  Hook: [160, 60, (x) => <Hook x={x - 60} y={12} w={120} text="ACCOUNT" tone={C.client} />],
  Dial: [180, 170, (x) => <Dial x={x} y={66} list={[0, 10, 20, 30]} i={2} name="decine" tone={C.cache} />],
  Year: [560, 270, (x) => <Year x={x - 256} y={14} len={[31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]} hot={[1, 28]} seen={59} />],
  Spike: [160, 90, (x) => <><Spike x={x - 35} y={78} n={21} /><Spike x={x + 35} y={78} n={0} /></>],
  Rack: [340, 170, (x) => <><Rack x={x - 155} y={12} name="account" tone={C.client} cols={[["account_id"], ["cust_id", C.ok], ["product_cd"]]} /><Rack x={x + 15} y={12} name="customer" tone={C.cache} cols={[["cust_id", C.ok], ["fed_id"]]} /></>],
  Lens: [120, 90, (x) => <Lens x={x - 6} y={34} text="=" />],
};
