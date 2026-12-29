// Le cose di questo capitolo: il ponte fra due tabelle, la tavola di tutte le coppie, il gancio e il colino delle condizioni, le due vaschette on e where,
// la palla di neve sulla discesa, i mucchietti di righe, le targhette dell'organigramma, i pedoni del torneo. Righello, limiti e tesserini vengono dal capitolo 4,
// cartellina e nomignoli dal 3.
import { memo } from "react";
import { C } from "base";
import { Glow, Label, Materials, Shadow } from "kit";
import { Sieve, mono } from "objects";
import * as F from "../ch4/draw.jsx";
import * as Q from "../ch3/draw.jsx";
export const Say = F.Say, Filters = F.DEFS;
export const Limit = F.Limit;
export const Pass = F.Pass;
export const Ruler = F.Ruler;
export const Clip = Q.Clip;
export const NameTag = Q.NameTag;

export const INK = { employee: C.client, department: C.cache, account: C.server, customer: C.ok, branch: "#f472b6", out: "#cbd5e1" };
export const DEFS = () => <><Filters /><Materials id="z" fade={{ plank: ["#c99a63", "#8a5e30"], stone: ["#8a93a0", "#535c68"], board: ["#23303e", "#141c26"], cell: ["#1c2632", "#141b24"], snow: ["#ffffff", "#b9cfe6"], slope: ["#dbe8f5", "#7f9bb8"], fir: ["#2f7d5d", "#17442f"], ivory: ["#fffaf0", "#c9b78f"], ebony: ["#59636f", "#1b222b"], plate: ["#f7dc7f", "#a87a1f"], tray: ["#54789c", "#304c68"] }} /></>;

// ---- un ponte di assi fra due rive. ok falso: in mezzo manca un pezzo. Da x0 a x1, y è il piano dove si cammina --------------------------------------
export const Bridge = memo(function Bridge({ x0, x1, y, ok, h = 34 }) {
  const w = x1 - x0, n = Math.max(6, Math.round(w / 12)), pw = w / n, miss = (i) => !ok && Math.abs(i - (n - 1) / 2) < n * 0.17, c = ok ? C.ok : C.bad;
  return (
    <g>
      {ok && <Glow x={(x0 + x1) / 2} y={y} r={w * 0.55} color={C.ok} opacity={0.45} />}
      {[x0 + 5, x1 - 5].map((x) => <g key={x}><rect x={x - 8} y={y - 26} width={16} height={h + 32} rx={2} fill="url(#z-stone)" stroke="#2c343e" /><rect x={x - 10} y={y - 30} width={20} height={7} rx={2} fill="#aeb8c4" /></g>)}
      {ok ? <><path d={`M${x0 + 8} ${y - 22}Q${(x0 + x1) / 2} ${y - 2} ${x1 - 8} ${y - 22}`} stroke="#d9c293" strokeWidth={3} fill="none" /><path d={`M${x0 + 12} ${y + h}Q${(x0 + x1) / 2} ${y - 4} ${x1 - 12} ${y + h}`} stroke="url(#z-stone)" strokeWidth={9} fill="none" /></> : <><path d={`M${x0 + 8} ${y - 22}q${w * 0.2} 8 ${w * 0.26} 44`} stroke="#d9c293" strokeWidth={3} fill="none" /><path d={`M${x1 - 8} ${y - 22}q${-w * 0.2} 8 ${-w * 0.26} 44`} stroke="#d9c293" strokeWidth={3} fill="none" /></>}
      {Array.from({ length: n }, (_, i) => !miss(i) && <rect key={i} x={x0 + i * pw + 0.8} y={y + (ok ? 0 : Math.max(0, n * 0.34 - Math.abs(i - (n - 1) / 2)) * 2.4)} width={pw - 1.6} height={8} rx={1.5} fill="url(#z-plank)" stroke="#4a2d14" strokeWidth={0.8} />)}
      <circle cx={x0 + 5} cy={y - 34} r={4} fill={c} /><circle cx={x1 - 5} cy={y - 34} r={4} fill={c} />
    </g>
  );
});

// ---- la tavola delle coppie: una riga per ogni riga della prima tabella, una colonna per ogni riga della seconda. on(r, c): la coppia resta ----------------
export const grid = ({ x, y, cw, ch, rows, cols, left = 92, top = 26 }) => ({ x, y, cw, ch, rows, cols, left, top, w: left + cols.length * cw, h: top + rows.length * ch, cell: (r, c) => [x + left + (c + 0.5) * cw, y + top + (r + 0.5) * ch] });
export function Grid({ at, on, off = () => false, hot, choose, color = C.ok, mark, a = C.client, b = C.cache }) {
  const { x, y, cw, ch, rows, cols, left, top, w, h } = at;
  return (
    <g>
      <rect x={x + left - 5 + 3} y={y + top - 5 + 5} width={cols.length * cw + 10} height={rows.length * ch + 10} rx={5} fill="#000" opacity={0.45} /><rect x={x + left - 5} y={y + top - 5} width={cols.length * cw + 10} height={rows.length * ch + 10} rx={5} fill="url(#z-board)" stroke="url(#o-wood)" strokeWidth={4} />
      {rows.map((t, r) => <Label key={r} x={x + left - 12} y={at.cell(r, 0)[1] + 4.6} anchor="end" bold={hot?.[0] === r} color={hot?.[0] === r ? a : "#c9d1d9"}>{t}</Label>)}
      {cols.map((t, c) => <Label key={c} x={at.cell(0, c)[0]} y={y + top - 12} bold={hot?.[1] === c} color={hot?.[1] === c ? b : "#c9d1d9"}>{t}</Label>)}
      {rows.map((_, r) => cols.map((_, c) => { const [cx, cy] = at.cell(r, c), lit = on(r, c), dim = off(r, c), here = hot && hot[0] === r && hot[1] === c; return <g key={`${r}-${c}`} onClick={choose && (() => choose(r, c))} style={choose && { cursor: "pointer" }}><rect x={cx - cw / 2 + 1} y={cy - ch / 2 + 1} width={cw - 2} height={ch - 2} rx={3} fill={here ? "#33291a" : "url(#z-cell)"} stroke={here ? C.cache : "#2b3744"} strokeWidth={here ? 2.2 : 0.7} />{dim ? <path d={`M${cx - 3} ${cy}h6`} stroke="#3a4654" strokeWidth={1.6} /> : lit ? mark ? mark(cx, cy, r, c) : <g><circle cx={cx + 1} cy={cy + 2} r={Math.min(cw, ch) * 0.3} fill="#000" opacity={0.5} /><circle cx={cx} cy={cy} r={Math.min(cw, ch) * 0.3} fill={color} stroke="#0b0f16" /><circle cx={cx - 1.6} cy={cy - 1.8} r={Math.min(cw, ch) * 0.09} fill="#fff" opacity={0.8} /></g> : <circle cx={cx} cy={cy} r={2.2} fill="#0b0f16" stroke="#4b5665" />}</g>; }))}
    </g>
  );
}
// La stessa tavola vista da lontano: solo punti
export const Dots = memo(function Dots({ x, y, w, h, rows, cols, color = C.bad }) {
  const cw = w / cols, ch = h / rows, r = Math.min(cw, ch) * 0.32;
  return <g><rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx={4} fill="url(#z-board)" stroke="url(#o-wood)" strokeWidth={4} /><path d={Array.from({ length: rows * cols }, (_, i) => { const cx = x + ((i % cols) + 0.5) * cw, cy = y + (Math.floor(i / cols) + 0.5) * ch; return `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }).join("")} fill={color} /></g>;
});

// ---- i due tipi di condizione: un gancio che unisce, un colino che scarta. (x, y) è il centro --------------------------------------------------------------
export const Clasp = ({ x, y, s = 1, color = C.ok }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill="none"><g stroke="#000" strokeOpacity={0.45} strokeWidth={6} transform="translate(1.5 3)"><circle cx={-6} cy={0} r={8} /><circle cx={6} cy={0} r={8} /></g><circle cx={-6} cy={0} r={8} stroke="#8a5a12" strokeWidth={5.4} /><circle cx={-6} cy={0} r={8} stroke="#f2cf6b" strokeWidth={3} /><circle cx={6} cy={0} r={8} stroke="#0b0f16" strokeWidth={5.4} /><circle cx={6} cy={0} r={8} stroke={color} strokeWidth={3.2} /><path d="M-6 -8a8 8 0 0 1 7.6 5.4" stroke="#f2cf6b" strokeWidth={3} /></g>;
export const Strainer = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y + 2}) scale(${s})`}><Sieve x={0} y={0} r={14} /></g>;
// Una condizione su un cartoncino. kind: "join" o "filtro"; lost: quella dimenticata
export const Cond = ({ x, y, w, h = 32, kind, text, lost }) => lost
  ? <g><rect x={x} y={y} width={w} height={h} rx={4} fill={C.bad} fillOpacity={0.12} stroke={C.bad} strokeWidth={2} strokeDasharray="6 5" /><Label x={x + w / 2} y={y + h / 2 + 5} color="#f8a5a0">dimenticata</Label></g>
  : <g><rect x={x + 2} y={y + 4} width={w} height={h} rx={4} fill="#000" opacity={0.45} /><rect x={x} y={y} width={w} height={h} rx={4} fill="url(#q-card)" stroke={kind === "join" ? C.ok : C.cache} strokeWidth={1.8} />{kind === "join" ? <Clasp x={x + 21} y={y + h / 2} s={0.78} /> : <Strainer x={x + 21} y={y + h / 2} s={0.9} />}<text x={x + 43} y={y + h / 2 + 4.8} fontSize={13} fontWeight={600} fill="#1b2028" style={mono}>{text}</text></g>;
// Le vaschette: ognuna è una clausola, con le condizioni che ci hai messo. trays: [[nome, [[kind, testo, lost], ...]], ...]
export const traysH = (trays) => trays.reduce((s, [, l]) => s + 40 + Math.max(1, l.length) * 38 + 12, 0);
export function Trays({ x, y, w, trays }) {
  let top = y;
  return trays.map(([name, list], ti) => { const t = top, h = 40 + Math.max(1, list.length) * 38; top += h + 12; return <g key={ti}><rect x={x + 4} y={t + 7} width={w} height={h} rx={6} fill="#000" opacity={0.4} /><rect x={x} y={t} width={w} height={h} rx={6} fill="#132131" stroke="url(#z-tray)" strokeWidth={5} /><rect x={x + 12} y={t - 2} width={name.length * 8.4 + 24} height={27} rx={3} fill="url(#o-paper)" stroke="#8f8873" /><text x={x + 24} y={t + 16} fontSize={14} fontWeight={700} fill="#1b2028" style={mono}>{name}</text>{list.length ? list.map(([kind, text, lost], i) => <Cond key={i} x={x + 12} y={t + 33 + i * 38} w={w - 24} kind={kind} text={text} lost={lost} />) : <Label x={x + w / 2} y={t + 56} color="#9aa5b1">vuota</Label>}</g>; });
}

// ---- la palla di neve, e la discesa. bits: i colori delle tabelle già raccolte --------------------------------------------------------------------------------
export const Hill = memo(function Hill({ w, h, y0, y1 }) {
  const fir = (x, y, s) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><rect x={-3} y={-8} width={6} height={10} fill="#4a2d14" />{[0, 1, 2].map((i) => <path key={i} d={`M${-20 + i * 5} ${-8 - i * 13}L0 ${-34 - i * 13}L${20 - i * 5} ${-8 - i * 13}z`} fill="url(#z-fir)" stroke="#0f2b1e" />)}<path d="M-6 -50L0 -60L6 -50q-6 4 -12 0z" fill="#fff" opacity={0.9} /></g>;
  const at = (x) => y0 + ((y1 - y0) * x) / w;
  return <g>{[[w * 0.3, 0.7], [w * 0.62, 0.9], [w * 0.9, 0.75]].map(([x, s]) => fir(x, at(x) - 4, s))}<path d={`M0 ${y0}Q${w * 0.5} ${(y0 + y1) / 2 - 6} ${w} ${y1}V${h}H0z`} fill="url(#z-slope)" /><path d={`M0 ${y0}Q${w * 0.5} ${(y0 + y1) / 2 - 6} ${w} ${y1}`} stroke="#fff" strokeWidth={4} fill="none" /></g>;
});
export const Snowball = ({ x, y, r, turn = 0, bits = [] }) => <g><ellipse cx={x + 4} cy={y + r * 0.96} rx={r * 0.95} ry={r * 0.16} fill="#3f5e7d" opacity={0.6} /><circle cx={x} cy={y} r={r} fill="url(#z-snow)" stroke="#8fb0d0" /><g transform={`rotate(${turn} ${x} ${y})`}>{bits.map((c, i) => { const a = (i * 2 * Math.PI) / 3 - 1.2, d = r * 0.46; return <g key={i} transform={`rotate(${i * 38 - 30} ${x + d * Math.cos(a)} ${y + d * Math.sin(a)})`}><rect x={x + d * Math.cos(a) - r * 0.27} y={y + d * Math.sin(a) - r * 0.2} width={r * 0.54} height={r * 0.4} rx={2} fill="#fdfcf8" stroke="#6b6453" strokeWidth={0.8} /><rect x={x + d * Math.cos(a) - r * 0.27} y={y + d * Math.sin(a) - r * 0.2} width={r * 0.54} height={r * 0.12} fill={c} /></g>; })}</g><ellipse cx={x - r * 0.35} cy={y - r * 0.45} rx={r * 0.26} ry={r * 0.16} fill="#fff" opacity={0.75} /></g>;

// ---- un mucchietto di righe: n cartoncini, in file da per. (x, y) è l'angolo in alto a sinistra --------------------------------------------------------------------
export const Heap = memo(function Heap({ x, y, n, per = 6, color = C.client, s = 15 }) {
  return <g>{Array.from({ length: n }, (_, i) => { const l = x + (i % per) * s, t = y + Math.floor(i / per) * s * 0.8; return <g key={i}><rect x={l + 1} y={t + 2} width={s - 3} height={s * 0.55} rx={1.2} fill="#000" opacity={0.5} /><rect x={l} y={t} width={s - 3} height={s * 0.55} rx={1.2} fill="url(#q-card)" stroke={color} strokeWidth={1.1} /></g>; })}</g>;
});

// ---- una targhetta dell'organigramma. (x, y) è il centro ------------------------------------------------------------------------------------------------------------
export const Plaque = memo(function Plaque({ x, y, w = 70, h = 25, text, tone, dim, choose }) {
  return <g opacity={dim ? 0.55 : 1} onClick={choose} style={choose && { cursor: "pointer" }}>{tone && <Glow x={x} y={y} r={w * 0.62} color={tone} opacity={0.65} />}<rect x={x - w / 2 + 2} y={y - h / 2 + 3} width={w} height={h} rx={4} fill="#000" opacity={0.45} /><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={4} fill={tone ? "url(#q-card)" : "url(#z-stone)"} stroke={tone || "#2c343e"} strokeWidth={tone ? 2.4 : 1} /><text x={x} y={y + 4.6} textAnchor="middle" fontSize={13} fontWeight={600} fill={tone ? "#1b2028" : "#f6f8fa"}>{text}</text></g>;
});

// ---- un pedone. (x, y) è il centro della base ------------------------------------------------------------------------------------------------------------------------
export const Pawn = memo(function Pawn({ x, y, h = 24, dark }) {
  const k = h / 24, f = `url(#z-${dark ? "ebony" : "ivory"})`, s = dark ? "#aeb8c4" : "#6b5a34";
  return <g transform={`translate(${x} ${y}) scale(${k})`} stroke={s} strokeWidth={0.9}><ellipse cx={1} cy={0.6} rx={9} ry={2.2} fill="#000" stroke="none" opacity={0.5} /><path d="M-8 0q0 -4 3.4 -5q2.6 -4 2.4 -9h4.4q-0.2 5 2.4 9q3.4 1 3.4 5z" fill={f} /><rect x={-4.6} y={-15.4} width={9.2} height={2.6} rx={1.3} fill={f} /><circle cx={0} cy={-19} r={4.6} fill={f} /><circle cx={-1.5} cy={-20.6} r={1.2} fill="#fff" stroke="none" opacity={0.7} /></g>;
});

export const GALLERY = {
  Bridge: [360, 130, (x) => <><Bridge x0={x - 165} x1={x - 15} y={70} ok /><Bridge x0={x + 15} x1={x + 165} y={70} /></>],
  Grid: [330, 150, (x) => <Grid at={grid({ x: x - 150, y: 8, cw: 60, ch: 26, rows: ["Smith", "Hawthorne", "Gooding"], cols: ["Oper.", "Loans", "Admin."] })} on={(r, c) => [2, 0, 1][r] === c} hot={[1, 0]} />],
  Dots: [160, 110, (x) => <Dots x={x - 60} y={14} w={120} h={76} rows={8} cols={13} />],
  Clasp: [90, 60, (x) => <Clasp x={x} y={28} s={1.3} />],
  Strainer: [90, 60, (x) => <Strainer x={x} y={28} s={1.5} />],
  Trays: [340, 200, (x) => <Trays x={x - 155} y={10} w={310} trays={[["on", [["join", "a.cust_id = c.cust_id"]]], ["where", [["filtro", "c.cust_type_cd = 'B'"]]]]} />],
  Snowball: [420, 190, (x) => <><Hill w={420} h={190} y0={60} y1={150} /><Snowball x={x - 120} y={62} r={22} bits={[C.ok]} /><Snowball x={x + 90} y={86} r={40} bits={[C.ok, C.server, C.client]} /></>],
  Heap: [130, 80, (x) => <Heap x={x - 45} y={12} n={24} />],
  Plaque: [190, 50, (x) => <><Plaque x={x - 44} y={24} text="Fleming" tone={C.cache} /><Plaque x={x + 44} y={24} text="Parker" /></>],
  Pass: [130, 60, (x) => <Pass x={x} y={28} w={104} h={40} text="conto 24" sub="open: 4" on />],
  Clip: F.GALLERY.Roll && Q.GALLERY.Clip,
  NameTag: Q.GALLERY.NameTag,
  Ruler: F.GALLERY.Ruler,
  Pawn: [120, 80, (x, y) => <><Pawn x={x - 24} y={y} h={54} /><Pawn x={x + 24} y={y} h={54} dark /></>],
};
