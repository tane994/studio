// Gli oggetti di questo capitolo: carta, nastri, schede e fili, tabelle, la macchina che custodisce i dati.
// Sono disegnati per i database. Dal kit vengono solo la stanza, la luce e le etichette; persone e fumetti dai capitoli sulle reti.
// Come nel kit: se non è scritto altro (x, y) è il punto d'appoggio, e la luce viene da in alto a sinistra.
import { memo } from "react";
import { C, clamp, lerp } from "base";
import { Glow, Label, Led, Shadow } from "kit";

const pts = (...p) => p.map((q) => q.join(",")).join(" ");
export const pick = (seed, n) => Math.abs(Math.floor(Math.sin(seed * 127.1 + 11.7) * 43758.5)) % n;
export const mono = { fontFamily: '"JetBrains Mono",monospace' };
// Un colore per ogni cosa della banca, uguale in tutte le figure del capitolo
export const INK = { customer: C.client, account: C.cache, transaction: C.ok, product: C.server };

// ---- materiali -----------------------------------------------------------------------------------------------------
const FADE = {
  paper: [["#fdfcf8", "#e6e1d3"]], page: [["#f8f1d4", "#e6daae"]], manila: [["#efd696", "#cfa95e"]], wood: [["#b9834b", "#7a4d24"]], woodSide: [["#7a4d24", "#4a2d14"], "x"], woodTop: [["#cf9a5f", "#a06c38"]],
  brass: [["#f8df8c", "#b3862c"]], enamel: [["#9db1a8", "#667a71"]], enamelSide: [["#55675f", "#34423c"], "x"], enamelTop: [["#b4c6be", "#8ba098"]], beige: [["#eee9dc", "#bdb5a0"]], beigeSide: [["#a39b86", "#6f6856"], "x"], beigeTop: [["#f7f3e8", "#d6cfbd"]],
  panel: [["#2f3a47", "#151b23"]], pcb: [["#2f8159", "#164630"]], chip: [["#2a313b", "#0c1016"]], cloth: [["#8f3b34", "#5a211d"]], glass: [["#cfe6ff55", "#7fa8d022 45%", "#cfe6ff33"], "xy"], spine: [["#00000000", "#0000004d"], "x"], spineL: [["#0000004d", "#00000000"], "x"], red: [["#e0584c", "#a02c24"]],
};
const ROUND = { reel: ["#f3f6f9", "#b4bfcc 70%", "#7b8796"], tape: ["#7a5238", "#5a3a28 60%", "#38241a"], platter: ["#f4f7fa", "#c4ccd6 55%", "#8f9baa"], crt: ["#123524", "#0a1f15 70%", "#05100a"] };
const stop = (s, i, n) => { const [color, at] = s.split(" "); return <stop key={i} offset={at || `${(100 * i) / (n - 1)}%`} stopColor={color} />; };
export const Defs = memo(() => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
      {Object.entries(FADE).map(([id, [stops, dir]]) => <linearGradient key={id} id={`d-${id}`} x1="0" y1="0" x2={dir ? 1 : 0} y2={dir === "x" ? 0 : 1}>{stops.map((s, i) => stop(s, i, stops.length))}</linearGradient>)}
      {Object.entries(ROUND).map(([id, stops]) => <radialGradient key={id} id={`d-${id}`} cx=".42" cy=".38" r=".72">{stops.map((s, i) => stop(s, i, stops.length))}</radialGradient>)}
      <pattern id="d-cork" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="#8d6540" />{Array.from({ length: 46 }, (_, i) => <ellipse key={i} cx={pick(i, 46)} cy={pick(i + 90, 46)} rx={0.8 + pick(i + 7, 4) * 0.5} ry={0.7 + pick(i + 3, 3) * 0.4} fill={["#6f4c2c", "#a77c52", "#7c5735", "#b58b60"][i % 4]} opacity={0.75} />)}</pattern>
      <pattern id="d-edges" width="2.4" height="4" patternUnits="userSpaceOnUse"><rect width="2.4" height="4" fill="#e9dfba" /><rect width=".9" height="4" fill="#b3a67c" /></pattern>
      <pattern id="d-scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".28" /></pattern>
    </defs>
  </svg>
));

// ---- la tabella, su un foglio -----------------------------------------------------------------------------------------
const CW = 7.8;                                                              // un carattere mono a 13px
// chiave primaria: ottone pieno. Chiave esterna: solo il contorno. x è il lato sinistro, y il centro
export const KeyMark = ({ x, y, kind = "pk", s = 1 }) => {
  const ink = kind === "pk" ? "#7a5514" : "#2b5f95";
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={ink} strokeLinecap="round"><path d="M6.6 0h6.6m-2.6 0v2.8m2.6 -2.8v2.2" strokeWidth={1.7} /><circle cx={3.5} cy={0} r={3.3} fill={kind === "pk" ? "#e2b23f" : "#f4f8fc"} strokeWidth={1.3} /><circle cx={3.2} cy={0} r={0.9} fill={ink} stroke="none" /></g>;
};
// Prima le misure, poi il disegno: così una figura sa dove sta ogni cella. (x, y) è l'angolo in alto a sinistra
// cols: [{ name, key: "pk" | "fk" }]; rows: [["103", "CHK"], ...]; w: larghezza minima; bare: senza le chiavi disegnate, per il telefono
export function lay({ x = 0, y = 0, name, cols: given, rows, rh = 23, pad = 8, w: want = 0, bare }) {
  const cols = bare ? given.map(({ key, ...c }) => c) : given;
  const cw = cols.map((c, i) => Math.ceil(Math.max(c.name.length * CW + (c.key ? 17 : 0), ...rows.map((r) => String(r[i] ?? "").length * CW))) + 2 * pad);
  const own = cw.reduce((a, b) => a + b, 0), extra = Math.max(0, want - own) / cols.length, W = cw.map((v) => v + extra), w = own + extra * cols.length;
  const X = W.map((_, i) => x + W.slice(0, i).reduce((a, b) => a + b, 0)), tab = name ? 25 : 0, top = y + tab, first = top + rh + 2, h = tab + rh + 2 + rows.length * rh + 4;
  return { x, y, w, h, end: y + h, tab, top, rh, pad, W, X, name, cols, rows, rowY: (r) => first + r * rh, cell: (r, c) => [X[c] + W[c] / 2, first + r * rh + rh / 2], row: (r) => [x + w / 2, first + r * rh + rh / 2] };
}
// row(r) e cell(r, c) danno un colore quando qualcosa va acceso, off(r) spegne una riga, col è una colonna da accendere
export function Sheet({ at, color = C.idle, row = () => null, cell = () => null, off = () => false, col, opacity = 1, strike, choose }) {
  const { x, w, tab, top, rh, pad, W, X, name, cols, rows, rowY, end } = at, tw = name ? name.length * CW + 24 : 0;
  return (
    <g opacity={opacity}>
      <rect x={x + 3} y={top + 5} width={w} height={end - top} rx={3} fill="#000" opacity={0.5} />
      {name && <><path d={`M${x} ${top + 2}V${top - tab + 7}q0 -6 6 -6h${tw - 14}q5 0 7 5l5 ${tab - 4}z`} fill={color} /><path d={`M${x + 1} ${top - tab + 8}q0 -6 6 -6h${tw - 16}`} stroke="#fff" strokeOpacity={0.45} fill="none" /><text x={x + 10} y={top - 7} fontSize={13} fontWeight={700} fill="#0b0f16" style={mono}>{name}</text></>}
      <rect x={x} y={top} width={w} height={end - top} rx={2} fill="url(#d-paper)" />
      <rect x={x} y={top} width={w} height={rh + 2} fill={color} opacity={0.3} /><line x1={x} x2={x + w} y1={top + rh + 2} y2={top + rh + 2} stroke="#6b6453" strokeWidth={1.4} />
      {col !== undefined && <rect x={X[col]} y={top} width={W[col]} height={end - top} fill={color} opacity={0.32} />}
      {rows.map((_, r) => { const c = row(r); return <g key={r}>{c && <><rect x={x} y={rowY(r)} width={w} height={rh} fill={c} opacity={0.4} /><rect x={x} y={rowY(r)} width={4} height={rh} fill={c} /></>}{r > 0 && <line x1={x + 4} x2={x + w - 4} y1={rowY(r)} y2={rowY(r)} stroke="#c9c1ac" strokeWidth={0.8} />}</g>; })}
      {X.slice(1).map((v, i) => <line key={i} x1={v} x2={v} y1={top + 3} y2={end - 4} stroke="#c9c1ac" strokeWidth={0.8} />)}
      {cols.map((c, i) => <g key={i}>{c.key && <KeyMark x={X[i] + pad} y={top + rh / 2 + 1.5} kind={c.key} />}<text x={X[i] + pad + (c.key ? 17 : 0)} y={top + rh / 2 + 6} fontSize={13} fontWeight={700} fill="#1b2028" style={mono}>{c.name}</text></g>)}
      {rows.map((r, i) => r.map((v, j) => { const c = cell(i, j), [cx, cy] = at.cell(i, j); return <g key={`${i}-${j}`} opacity={off(i) ? 0.3 : 1}>{c && <rect x={X[j] + 2.5} y={rowY(i) + 2} width={W[j] - 5} height={rh - 4} rx={4} fill={c} stroke="#0b0f16" strokeWidth={1.2} />}<text x={X[j] + pad} y={cy + 4.7} fontSize={13} fontWeight={c ? 700 : 400} fill="#151b23" style={mono}>{v}</text>{strike?.(i, j) && <line x1={X[j] + pad - 3} x2={X[j] + pad + String(v).length * CW + 3} y1={cy} y2={cy} stroke={C.bad} strokeWidth={2.4} />}</g>; }))}
      {choose && rows.map((_, r) => <rect key={r} x={x} y={rowY(r)} width={w} height={rh} fill="#fff" fillOpacity={0} style={{ cursor: "pointer" }} onClick={() => choose(r)} />)}
    </g>
  );
}
// Un valore in viaggio da una cella all'altra
export const Tag = ({ x, y, text, color, opacity = 1 }) => { const w = String(text).length * CW + 18; return <g opacity={opacity}><Glow x={x} y={y} r={w * 0.8} color={color} opacity={0.55} /><rect x={x - w / 2} y={y - 12} width={w} height={24} rx={5} fill={color} stroke="#0b0f16" strokeWidth={1.6} /><text x={x} y={y + 4.7} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0b0f16" style={mono}>{text}</text></g>; };

// ---- bacheca, schede e fili -----------------------------------------------------------------------------------------
export const Board = memo(function Board({ x = 0, y = 0, w, h }) {
  return <g><rect x={x} y={y} width={w} height={h} rx={7} fill="url(#d-wood)" /><rect x={x + 9} y={y + 9} width={w - 18} height={h - 18} fill="url(#d-cork)" /><rect x={x + 9} y={y + 9} width={w - 18} height={h - 18} fill="#1a1008" opacity={0.34} /><path d={`M${x + 9} ${y + h - 9}V${y + 9}H${x + w - 9}`} stroke="#000" strokeOpacity={0.55} strokeWidth={5} fill="none" /><rect x={x + 0.7} y={y + 0.7} width={w - 1.4} height={h - 1.4} rx={6.5} fill="none" stroke="#d9a56c" strokeOpacity={0.5} /></g>;
});
export const Pin = ({ x, y, color = "#d9493f", r = 4.2 }) => <g><ellipse cx={x + 2.2} cy={y + 3.2} rx={r} ry={r * 0.7} fill="#000" opacity={0.45} /><circle cx={x} cy={y} r={r} fill={color} stroke="#0008" strokeWidth={0.7} /><circle cx={x - r * 0.32} cy={y - r * 0.35} r={r * 0.32} fill="#fff" opacity={0.85} /></g>;
// Una scheda di cartoncino. (x, y) è il centro
export const Slip = memo(function Slip({ x, y, w = 112, h = 40, title, sub, color = C.idle, on, dim, tilt = 0, pin = true }) {
  const l = x - w / 2, t = y - h / 2;
  return (
    <g transform={tilt ? `rotate(${tilt} ${x} ${y})` : undefined} opacity={dim ? 0.42 : 1}>
      <rect x={l + 2.5} y={t + 4} width={w} height={h} rx={2.5} fill="#000" opacity={0.42} />
      {on && <rect x={l - 4} y={t - 4} width={w + 8} height={h + 8} rx={6} fill={color} opacity={0.55} />}
      <rect x={l} y={t} width={w} height={h} rx={2.5} fill="url(#d-paper)" stroke={on ? color : "#8f8873"} strokeWidth={on ? 2.4 : 0.7} /><rect x={l} y={t} width={w} height={6} rx={2} fill={color} />
      <text x={x} y={sub ? t + h * 0.52 : y + 7.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028">{title}</text>{sub && <text x={x} y={t + h * 0.52 + 16} textAnchor="middle" fontSize={13} fill="#4b5058">{sub}</text>}
      {pin && <Pin x={x} y={t + 2} color={color} />}
    </g>
  );
});
const bow = (a, b, sag, side) => [(a[0] + b[0]) / 2 + side, (a[1] + b[1]) / 2 + sag];
export const cordAt = (a, b, f, sag = 12, side = 0) => { const m = bow(a, b, sag, side), g = 1 - f; return [g * g * a[0] + 2 * g * f * m[0] + f * f * b[0], g * g * a[1] + 2 * g * f * m[1] + f * f * b[1]]; };
export const Cord = ({ a, b, sag = 12, side = 0, color, on, dim, opacity = 1 }) => {
  const m = bow(a, b, sag, side), d = `M${a[0]} ${a[1]}Q${m[0]} ${m[1]} ${b[0]} ${b[1]}`;
  return <g fill="none" strokeLinecap="round" opacity={dim ? 0.3 : opacity}><path d={d} stroke="#000" strokeOpacity={0.45} strokeWidth={on ? 6 : 4} transform="translate(1.6 2.8)" /><path d={d} stroke={color} strokeWidth={on ? 4.6 : 2.6} /><path d={d} stroke="#fff" strokeOpacity={on ? 0.6 : 0.32} strokeWidth={1} strokeDasharray="2.4 3.2" /></g>;
};

// ---- elenco telefonico e schedario ------------------------------------------------------------------------------------
// Il libro aperto. pos (da 0 a 1): a che punto è aperto, e le pagine si spostano da un lato all'altro.
// left e right: { head: "Blake", rows: [null oppure { text, mark }] }. (x, y) è il centro, in basso
export const PhoneBook = memo(function PhoneBook({ x, y, w = 420, h = 230, pos = 0.5, left, right }) {
  const pw = w / 2, tl = 3 + 15 * pos, tr = 3 + 15 * (1 - pos), t = y - h;
  const page = (s) => `M${x} ${t + 13}Q${x + s * pw * 0.36} ${t - 7} ${x + s * pw} ${t + 3}V${y - 9}Q${x + s * pw * 0.36} ${y - 19} ${x} ${y}z`;
  const side = (s, p, id) => {
    const x0 = s < 0 ? x - pw + 15 : x + 15, x1 = s < 0 ? x - 15 : x + pw - 15, n = p.rows.length, rh = (h - 58) / n;
    return (
      <g key={id}>
        <path d={page(s)} fill="url(#d-page)" /><path d={page(s)} fill={`url(#d-spine${s < 0 ? "" : "L"})`} opacity={0.5} />
        <text x={s < 0 ? x0 : x1} y={t + 24} textAnchor={s < 0 ? "start" : "end"} fontSize={15} fontWeight={700} fill="#2a2415">{p.head}</text><line x1={x0} x2={x1} y1={t + 31} y2={t + 31} stroke="#6b5f39" />
        {p.rows.map((r, i) => { const ry = t + 38 + i * rh, W = x1 - x0; return r?.text ? <g key={i}><rect x={x0 - 4} y={ry - 1} width={W + 8} height={rh} rx={2} fill={r.mark || "#ffe04d"} /><text x={x0} y={ry + rh * 0.5 + 4} fontSize={13} fontWeight={600} fill="#1b1a12">{r.text}</text></g> : <g key={i} fill="#5d5333" opacity={0.7}><rect x={x0} y={ry + rh * 0.38} width={W * (0.24 + 0.012 * pick(i + s * 7 + Math.round(pos * 50), 9))} height={3} rx={1} /><rect x={x0 + W * 0.42} y={ry + rh * 0.42} width={W * (0.2 + 0.014 * pick(i * 3 + s, 9))} height={2.2} rx={1} opacity={0.65} /><rect x={x1 - W * 0.17} y={ry + rh * 0.38} width={W * 0.17} height={3} rx={1} />{r?.read && <rect x={x0 - 4} y={ry} width={W + 8} height={rh - 1} rx={2} fill="#7a6a35" opacity={0.3} />}{r?.wrong && <path d={`M${x0 - 3} ${ry + rh * 0.5 + 1}H${x1 + 3}`} stroke="#c22f24" strokeWidth={2.6} strokeLinecap="round" opacity={1.4} />}</g>; })}
      </g>
    );
  };
  return (
    <g>
      <Shadow x={x} y={y + 6} w={w * 1.12} h={26} />
      <path d={`M${x - pw - tl - 5} ${t + 9}H${x + pw + tr + 5}V${y + 3}H${x + 14}q-14 9 -28 0H${x - pw - tl - 5}z`} fill="#27415f" stroke="#101a27" />
      <rect x={x - pw - tl} y={t + 4} width={tl + 4} height={h - 12} fill="url(#d-edges)" /><rect x={x + pw - 4} y={t + 4} width={tr + 4} height={h - 12} fill="url(#d-edges)" />
      {side(-1, left, "l")}{side(1, right, "r")}
    </g>
  );
});
// Lo schedario di metallo. open: quanto è aperto ogni cassetto (da 0 a 1); lit: { cassetto: [cartelle accese] }
export const Cabinet = memo(function Cabinet({ x, y, w = 170, h = 250, labels, open = [], lit = {}, color = C.cache }) {
  const n = labels.length, d = 20, up = 13, l = x - w / 2, t = y - h, dh = (h - 32) / n;
  return (
    <g>
      <Shadow x={x + 8} y={y} w={w * 1.4} />
      <polygon points={pts([l + w, t], [l + w + d, t - up], [l + w + d, y - up], [l + w, y])} fill="url(#d-enamelSide)" /><polygon points={pts([l, t], [l + d, t - up], [l + w + d, t - up], [l + w, t])} fill="url(#d-enamelTop)" /><rect x={l} y={t} width={w} height={h} fill="#2c3a34" /><rect x={l} y={y - 16} width={w} height={16} fill="url(#d-enamel)" /><rect x={l + 8} y={y - 7} width={w - 16} height={7} fill="#1b2521" />
      {labels.map((text, i) => {
        const o = open[i] || 0, top = t + 7 + i * dh, s = 1 + 0.05 * o, dy = o * dh * 0.42, fw = (w - 10) * s, fl = x - fw / 2, ft = top + dy, fh = dh - 5, m = 9;
        return (
          <g key={i}>
            {o > 0 && <><polygon points={pts([l + 7, top + 2], [l + w - 7, top + 2], [fl + fw - 4, ft + 6], [fl + 4, ft + 6])} fill="#141c18" />{Array.from({ length: m }, (_, k) => { const f = (k + 1) / (m + 1), cy = lerp(top + 5, ft + 4, f), cw = lerp(w - 26, fw - 18, f), hot = lit[i]?.includes(k), lift = hot ? 13 : 0, tx = x - cw / 2 + (cw - 34) * ((k % 4) / 3); return <g key={k}><path d={`M${x - cw / 2} ${cy + 12}v${-8 - lift}H${tx}l3 -6h28l3 6H${x + cw / 2}v${8 + lift}z`} fill={hot ? color : "url(#d-manila)"} stroke="#7b5d26" strokeWidth={0.7} /></g>; })}</>}
            <rect x={fl} y={ft} width={fw} height={fh} rx={2} fill="url(#d-enamel)" stroke="#2a3831" /><rect x={fl + 2} y={ft + 1.4} width={fw - 4} height={1.6} fill="#fff" opacity={0.35} />
            <rect x={x - 27} y={ft + fh * 0.17} width={54} height={20} rx={2} fill="#c9a24a" /><rect x={x - 25} y={ft + fh * 0.17 + 2} width={50} height={16} fill="#fbf8ee" /><text x={x} y={ft + fh * 0.17 + 14.7} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028">{text}</text>
            <path d={`M${x - 21} ${ft + fh * 0.72}q0 7 7 7h28q7 0 7 -7`} stroke="url(#d-brass)" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
});

// ---- nastri ----------------------------------------------------------------------------------------------------------
// Una bobina: full è quanto nastro c'è sopra, turn i gradi di rotazione. (x, y) è il centro
export const Reel = ({ x, y, r = 28, full = 1, turn = 0, color, label }) => {
  const hub = r * 0.4, tape = Math.sqrt(hub * hub + full * ((r * 0.9) ** 2 - hub * hub));
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#dbe7f3" opacity={0.28} /><circle cx={x} cy={y} r={tape} fill="url(#d-tape)" />{full > 0.05 && <circle cx={x} cy={y} r={(tape + hub) / 2} fill="none" stroke="#8a6248" strokeWidth={0.6} opacity={0.6} />}
      <g transform={`rotate(${turn} ${x} ${y})`}>{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a} ${x} ${y})`} d={`M${x - r * 0.13} ${y - r * 0.9}h${r * 0.26}l${-r * 0.05} ${r * 0.36}h${-r * 0.16}z`} fill="#eaf2fa" opacity={0.34} />)}</g>
      <circle cx={x} cy={y} r={r} fill="none" stroke="#c9d3de" strokeWidth={r * 0.06} />
      <circle cx={x} cy={y} r={hub} fill={color || "url(#d-reel)"} stroke="#4b5665" strokeWidth={0.8} />
      <g transform={`rotate(${turn} ${x} ${y})`}>{[60, 180, 300].map((a) => { const g = (a * Math.PI) / 180; return <circle key={a} cx={x + hub * 0.66 * Math.cos(g)} cy={y + hub * 0.66 * Math.sin(g)} r={hub * 0.15} fill="#0b0f16" />; })}</g>
      {label !== undefined && <text x={x} y={y + 4.8} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0b0f16">{label}</text>}
    </g>
  );
};
// Un lettore di nastri degli anni Sessanta: due bobine, la testina, e sotto le colonne in cui il nastro fa un'ansa
export const TapeDrive = ({ x, y, h = 240, reel, pos = 0, turn = 0, on, color = C.cache }) => {
  const w = h * 0.52, d = w * 0.13, up = d * 0.55, l = x - w / 2, t = y - h, r = w * 0.215, ry = t + h * 0.235, a = [x - w * 0.24, ry], b = [x + w * 0.24, ry], hy = t + h * 0.45, col = [x - w * 0.26, x + w * 0.26], ct = t + h * 0.5, cb = t + h * 0.79, sway = on ? 0.07 * Math.sin(turn / 40) : 0, dip = (k) => lerp(ct, cb, 0.55 + (k ? sway : -sway)), cw = w * 0.1;
  return (
    <g>
      <Shadow x={x + d / 2} y={y} w={w * 1.45} />
      <polygon points={pts([l + w, t], [l + w + d, t - up], [l + w + d, y - up], [l + w, y])} fill="url(#d-beigeSide)" /><polygon points={pts([l, t], [l + d, t - up], [l + w + d, t - up], [l + w, t])} fill="url(#d-beigeTop)" />
      <rect x={l} y={t} width={w} height={h} fill="url(#d-beige)" stroke="#5f5847" strokeWidth={0.8} />
      <rect x={l + 5} y={t + 5} width={w - 10} height={h * 0.07} fill="url(#d-panel)" />{[0.22, 0.4, 0.58, 0.76].map((f, i) => <rect key={f} x={l + w * f - 5} y={t + 5 + h * 0.022} width={10} height={h * 0.028} rx={1} fill={(i === 0 && reel) || (i === 1 && on) ? (i ? color : C.ok) : "#4b5665"} />)}
      <rect x={l + 6} y={t + h * 0.095} width={w - 12} height={h * 0.72} rx={3} fill="#1c222b" stroke="#59616d" />
      {col.map((cx, i) => <g key={i}><rect x={cx - cw} y={ct} width={2 * cw} height={cb - ct} fill="#0a0e14" stroke="#59616d" strokeWidth={0.8} /></g>)}
      <rect x={x - w * 0.12} y={hy - h * 0.035} width={w * 0.24} height={h * 0.075} rx={2} fill="url(#k-alu)" /><rect x={x - 2} y={hy + h * 0.022} width={4} height={h * 0.022} fill="#0b0f16" />{on && <Glow x={x} y={hy + h * 0.03} r={w * 0.2} color={color} opacity={0.8} />}
      {reel && <path d={`M${a[0] - r * 0.86} ${ry + r * 0.3}L${col[0] - cw + 3} ${ct + 4}V${dip(0) - cw}a${cw - 3} ${cw - 3} 0 0 0 ${2 * cw - 6} 0V${ct + 2}L${x - w * 0.1} ${hy + h * 0.042}H${x + w * 0.1}L${col[1] - cw + 3} ${ct + 2}V${dip(1) - cw}a${cw - 3} ${cw - 3} 0 0 0 ${2 * cw - 6} 0V${ct + 4}L${b[0] + r * 0.86} ${ry + r * 0.3}`} fill="none" stroke="#a8764f" strokeWidth={1.8} />}
      {reel ? <><Reel x={a[0]} y={a[1]} r={r} full={1 - 0.92 * pos} turn={-turn} label={reel} color={color} /><Reel x={b[0]} y={b[1]} r={r} full={0.04 + 0.92 * pos} turn={-turn * 1.2} /></> : [a, b].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={r * 0.34} fill="#4b5665" stroke="#7d8896" />)}
      <rect x={l + 6} y={t + h * 0.095} width={w - 12} height={h * 0.38} fill="url(#d-glass)" opacity={0.5} />
      <rect x={l + 8} y={y - h * 0.16} width={w - 16} height={h * 0.13} fill="none" stroke="#8d8671" />{[0.3, 0.5, 0.7].map((f) => <line key={f} x1={l + 16} x2={l + w - 16} y1={y - h * 0.16 + h * 0.13 * f} y2={y - h * 0.16 + h * 0.13 * f} stroke="#8d8671" />)}
    </g>
  );
};
// Lo scaffale: una bobina per posto, di taglio. out: posti vuoti; hot: posto acceso
export const TapeRack = memo(function TapeRack({ x, y, w = 200, h = 220, cols = 12, rows = 3, out = [], hot, color = C.cache }) {
  const l = x - w / 2, t = y - h, cw = (w - 12) / cols, rh = (h - 8) / rows;
  return (
    <g>
      <Shadow x={x} y={y} w={w * 1.12} /><rect x={l} y={t} width={w} height={h} fill="#10151c" stroke="#59616d" />
      {Array.from({ length: rows * cols }, (_, i) => { const c = i % cols, r = Math.floor(i / cols), cx = l + 6 + (c + 0.5) * cw, by = t + 4 + (r + 1) * rh - 5, bh = rh * 0.8, bw = cw * 0.72, lit = hot === i; return out.includes(i) ? <rect key={i} x={cx - bw / 2} y={by - bh} width={bw} height={bh} rx={2} fill="none" stroke={color} strokeDasharray="3 3" /> : <g key={i}>{lit && <Glow x={cx} y={by - bh / 2} r={bh * 0.6} color={color} />}<rect x={cx - bw / 2} y={by - bh} width={bw} height={bh} rx={2.5} fill={lit ? color : ["#8b98a8", "#7a8797", "#9aa7b6", "#6f7c8c"][pick(i, 4)]} stroke="#0b0f16" strokeWidth={0.7} /><rect x={cx - bw / 2 + 1.5} y={by - bh * 0.66} width={bw - 3} height={bh * 0.24} fill="#f4f1e6" /><rect x={cx - bw / 2 + 1.2} y={by - bh + 2} width={1.4} height={bh - 4} fill="#fff" opacity={0.35} /></g>; })}
      {Array.from({ length: rows }, (_, r) => <g key={r}><rect x={l} y={t + 4 + (r + 1) * rh - 5} width={w} height={4.5} fill="url(#k-alu)" /></g>)}
      <rect x={l - 3} y={t - 3} width={6} height={h + 3} fill="url(#k-steelTop)" /><rect x={l + w - 3} y={t - 3} width={6} height={h + 3} fill="url(#k-steelTop)" />
    </g>
  );
});
// Un calcolatore di quegli anni: pannello di spie, e una finestra dove si vede che cosa tiene in memoria (children disegna dentro)
export function OldComputer({ x, y, w = 250, h = 230, tick = 0, busy, children }) {
  const d = 18, up = 11, l = x - w / 2, t = y - h, n = Math.floor((w - 34) / 11), ph = h * 0.27;
  return (
    <g>
      <Shadow x={x + 6} y={y} w={w * 1.25} />
      <polygon points={pts([l + w, t], [l + w + d, t - up], [l + w + d, y - up], [l + w, y])} fill="url(#d-beigeSide)" /><polygon points={pts([l, t], [l + d, t - up], [l + w + d, t - up], [l + w, t])} fill="url(#d-beigeTop)" /><rect x={l} y={t} width={w} height={h} fill="url(#d-beige)" stroke="#5f5847" strokeWidth={0.8} />
      <rect x={l + 9} y={t + 9} width={w - 18} height={ph} rx={2} fill="url(#d-panel)" />
      {Array.from({ length: n * 4 }, (_, i) => { const lit = pick(i * 7 + tick * 13, 5) < (busy ? 3 : 1); return <circle key={i} cx={l + 20 + (i % n) * 11} cy={t + 9 + ph * (0.2 + 0.2 * Math.floor(i / n))} r={2.3} fill={lit ? "#ffcf70" : "#3a4554"} />; })}
      <rect x={l + 9} y={t + ph + 18} width={w - 18} height={h * 0.42} rx={3} fill="#0d131a" stroke="#59616d" strokeWidth={1.4} />{children?.(x, t + ph + 18 + h * 0.21, w - 18, h * 0.42)}
      {[0.86, 0.9, 0.94].map((f) => <line key={f} x1={l + 16} x2={l + w - 16} y1={t + h * f} y2={t + h * f} stroke="#8d8671" />)}
    </g>
  );
}

// ---- la macchina di oggi ------------------------------------------------------------------------------------------------
// Un modulo di memoria: cells = [null oppure { text, color }]. (x, y) è il centro, in basso
export const Dimm = memo(function Dimm({ x, y, w = 300, h = 62, cells }) {
  const l = x - w / 2, t = y - h, cw = (w - 18) / cells.length;
  return (
    <g>
      <rect x={l + 3} y={t + 5} width={w} height={h - 7} rx={3} fill="#000" opacity={0.5} /><rect x={l} y={t} width={w} height={h - 7} rx={3} fill="url(#d-pcb)" stroke="#0a1f15" />
      {Array.from({ length: Math.floor((w - 14) / 6) }, (_, i) => <rect key={i} x={l + 7 + i * 6} y={y - 10} width={3.6} height={9} fill="url(#d-brass)" />)}
      {cells.map((c, i) => <g key={i}><rect x={l + 9 + i * cw + 2} y={t + 6} width={cw - 4} height={h - 24} rx={3} fill={c ? c.color : "url(#d-chip)"} stroke={c ? "#0b0f16" : "#3f8a68"} strokeWidth={1} />{c && <text x={l + 9 + (i + 0.5) * cw} y={t + 6 + (h - 24) / 2 + 4.8} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0b0f16" style={mono}>{c.text}</text>}</g>)}
    </g>
  );
});
// Un disco aperto: il piatto e il braccio. at (da 0 a 1) è la traccia sotto la testina, lit accende il settore. (x, y) centro in basso
export const Disk = memo(function Disk({ x, y, w = 190, at = 0.5, lit, color = C.cache, text }) {
  const h = w * 0.7, l = x - w / 2, t = y - h, cx = l + w * 0.4, cy = t + h * 0.5, R = h * 0.42, px = l + w * 0.87, py = t + h * 0.82, tr = lerp(R * 0.9, R * 0.42, at), hx = cx + tr * Math.cos(-0.16), hy = cy + tr * Math.sin(-0.16);
  const arc = (r, a0, a1) => `M${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)}A${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}`;
  return (
    <g>
      <rect x={l + 3} y={t + 6} width={w} height={h} rx={7} fill="#000" opacity={0.5} /><rect x={l} y={t} width={w} height={h} rx={7} fill="url(#k-steelTop)" stroke="#8b98a8" strokeWidth={1.2} /><rect x={l + 5} y={t + 5} width={w - 10} height={h - 10} rx={5} fill="#141a22" />
      {[[0.035, 0.05], [0.965, 0.05], [0.035, 0.95], [0.965, 0.95]].map(([a, b]) => <circle key={`${a}${b}`} cx={l + w * a + (a < 0.5 ? 3 : -3)} cy={t + h * b + (b < 0.5 ? 3 : -3)} r={2.4} fill="#aeb8c4" stroke="#39434f" strokeWidth={0.7} />)}
      <circle cx={cx} cy={cy} r={R} fill="url(#d-platter)" stroke="#6b7685" />{[0.86, 0.72, 0.58, 0.44].map((f) => <circle key={f} cx={cx} cy={cy} r={R * f} fill="none" stroke="#5d6875" strokeWidth={0.5} opacity={0.55} />)}
      <path d={`M${cx} ${cy}L${cx - R * 0.5} ${cy - R * 0.86}A${R} ${R} 0 0 1 ${cx - R * 0.12} ${cy - R * 0.99}z`} fill="#fff" opacity={0.55} /><path d={`M${cx} ${cy}L${cx + R * 0.45} ${cy + R * 0.89}A${R} ${R} 0 0 1 ${cx + R * 0.05} ${cy + R * 0.99}z`} fill="#fff" opacity={0.35} />
      {lit && <><path d={arc(tr, -0.75, 0.2)} fill="none" stroke={color} strokeWidth={R * 0.17} strokeLinecap="round" /><Glow x={hx} y={hy} r={R * 0.75} color={color} opacity={0.75} /></>}
      <circle cx={cx} cy={cy} r={R * 0.2} fill="url(#k-alu)" stroke="#59636f" /><circle cx={cx} cy={cy} r={R * 0.06} fill="#39434f" />
      <path d={`M${px - 5} ${py - 7}L${hx - 2} ${hy - 1.5}l3 4L${px + 6} ${py + 5}z`} fill="url(#k-alu)" stroke="#4b5665" strokeWidth={0.8} /><circle cx={px} cy={py} r={h * 0.075} fill="url(#k-alu)" stroke="#4b5665" /><rect x={hx - 5} y={hy - 3.5} width={9} height={7} rx={1.4} fill={lit ? color : "#2b333d"} stroke="#0b0f16" strokeWidth={0.7} />
      {text && <Label x={cx} y={y + 18}>{text}</Label>}
    </g>
  );
});
// Una macchina con il fianco tolto: processore, memoria, dischi. on: il pezzo acceso; pick(id) quando lo si tocca
export function OpenTower({ x, y, w = 330, h = 300, on, choose = () => {} }) {
  const l = x - w / 2, t = y - h, bx = l + w * 0.05, bw = w * 0.52, by = t + h * 0.1, bh = h * 0.62, dx = l + w * 0.62, dw = w * 0.33, cx = bx + bw * 0.34, cy = by + bh * 0.36, fr = Math.min(bw * 0.27, bh * 0.27), any = Boolean(on);
  const Part = ({ id, children }) => <g onClick={() => choose(id)} style={{ cursor: "pointer" }} opacity={!any || on === id ? 1 : 0.38}>{children}</g>;
  return (
    <g>
      <Shadow x={x} y={y + 2} w={w * 1.15} /><polygon points={pts([l + w, t], [l + w + 22, t - 13], [l + w + 22, y - 13], [l + w, y])} fill="url(#k-steelSide)" /><polygon points={pts([l, t], [l + 22, t - 13], [l + w + 22, t - 13], [l + w, t])} fill="url(#k-steelTop)" />
      <rect x={l} y={t} width={w} height={h} rx={3} fill="url(#k-steel)" stroke="#8b98a8" strokeWidth={1.4} /><rect x={l + 7} y={t + 7} width={w - 14} height={h - 14} fill="#0b1016" />
      <rect x={bx} y={by} width={bw} height={bh} rx={2} fill="#14352a" stroke="#2f6a50" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${bx + 8 + pick(i, 40)} ${by + bh * (0.08 + i * 0.1)}h${bw * 0.3}l8 8h${bw * (0.2 + 0.02 * pick(i + 3, 9))}`} stroke="#2a6a50" strokeWidth={1.1} fill="none" />)}
      {[0, 1, 2].map((i) => <rect key={i} x={bx + 10} y={by + bh * (0.74 + i * 0.085)} width={bw * 0.62} height={4.5} rx={1} fill="#0a0e13" stroke="#59616d" strokeWidth={0.6} />)}
      <rect x={bx} y={y - h * 0.24} width={bw} height={h * 0.17} rx={2} fill="url(#k-steelTop)" stroke="#59616d" /><circle cx={bx + bw * 0.5} cy={y - h * 0.155} r={h * 0.065} fill="url(#k-vent)" stroke="#59616d" />
      <Part id="programma"><rect x={cx - fr * 1.12} y={cy - fr * 1.12} width={fr * 2.24} height={fr * 2.24} rx={4} fill="url(#k-steelTop)" stroke={on === "programma" ? C.server : "#7d8896"} strokeWidth={on === "programma" ? 2.4 : 1} /><circle cx={cx} cy={cy} r={fr} fill="#0b0f16" />{[0, 1, 2, 3, 4, 5, 6].map((k) => <path key={k} transform={`rotate(${k * 51.4} ${cx} ${cy})`} d={`M${cx} ${cy}q${fr * 0.5} ${-fr * 0.2} ${fr * 0.36} ${-fr * 0.86}q${-fr * 0.32} ${-fr * 0.02} ${-fr * 0.36} ${fr * 0.86}`} fill="#4b5665" stroke="#6b7685" strokeWidth={0.5} />)}<circle cx={cx} cy={cy} r={fr * 0.26} fill={on === "programma" ? C.server : "#7d8896"} />{on === "programma" && <Glow x={cx} y={cy} r={fr * 1.7} color={C.server} opacity={0.55} />}</Part>
      <Part id="memoria">{[0, 1, 2, 3].map((k) => { const mx = bx + bw * (0.7 + k * 0.077), mh = bh * 0.66; return <g key={k}><rect x={mx} y={by + bh * 0.06} width={bw * 0.052} height={mh} rx={1} fill="url(#d-pcb)" stroke={on === "memoria" ? C.ok : "#0a1f15"} strokeWidth={on === "memoria" ? 1.6 : 0.8} />{[0, 1, 2, 3, 4].map((j) => <rect key={j} x={mx + 2} y={by + bh * 0.06 + 6 + (j * (mh - 10)) / 5} width={bw * 0.052 - 4} height={(mh - 10) / 5 - 5} rx={1} fill={on === "memoria" ? C.ok : "#0c1016"} />)}</g>; })}{on === "memoria" && <Glow x={bx + bw * 0.84} y={by + bh * 0.38} r={bw * 0.36} color={C.ok} opacity={0.5} />}</Part>
      <Part id="disco">{[0, 1, 2].map((k) => { const dy = by + k * (h * 0.27), dh = h * 0.235; return <g key={k}><rect x={dx} y={dy} width={dw} height={dh} rx={3} fill="url(#k-alu)" stroke={on === "disco" ? C.cache : "#59636f"} strokeWidth={on === "disco" ? 2.4 : 1} /><circle cx={dx + dw * 0.42} cy={dy + dh * 0.5} r={dh * 0.39} fill="url(#d-platter)" stroke="#6b7685" /><circle cx={dx + dw * 0.42} cy={dy + dh * 0.5} r={dh * 0.09} fill="#4b5665" /><path d={`M${dx + dw * 0.86} ${dy + dh * 0.8}L${dx + dw * 0.55} ${dy + dh * 0.42}`} stroke="#4b5665" strokeWidth={3.4} strokeLinecap="round" /><Led x={dx + dw - 8} y={dy + 8} color={C.ok} blink={k} />{on === "disco" && <path d={`M${dx + dw * 0.42 + dh * 0.29} ${dy + dh * 0.5}A${dh * 0.29} ${dh * 0.29} 0 0 0 ${dx + dw * 0.42} ${dy + dh * 0.21}`} stroke={C.cache} strokeWidth={5} fill="none" strokeLinecap="round" />}</g>; })}</Part>
      <Part id="dati">{on === "dati" && [0, 1, 2].map((k) => { const sx = dx + dw * (0.1 + 0.07 * k), sy = by + h * (0.03 + 0.27 * k); return <g key={k}><rect x={sx + 2} y={sy + 3} width={dw * 0.76} height={h * 0.17} fill="#000" opacity={0.5} /><rect x={sx} y={sy} width={dw * 0.76} height={h * 0.17} fill="url(#d-paper)" /><rect x={sx} y={sy} width={dw * 0.76} height={9} fill={[INK.customer, INK.account, INK.transaction][k]} />{[0.42, 0.62, 0.82].map((f) => <path key={f} d={`M${sx + 5} ${sy + h * 0.17 * f}h${dw * 0.66}`} stroke="#9a937f" />)}{[0.35, 0.68].map((f) => <path key={f} d={`M${sx + dw * 0.76 * f} ${sy + 9}v${h * 0.17 - 9}`} stroke="#9a937f" />)}</g>; })}</Part>
    </g>
  );
}

// ---- allo sportello --------------------------------------------------------------------------------------------------------
export const Counter = memo(function Counter({ x, y, w = 200, h = 74 }) {
  const l = x - w / 2, t = y - h, n = Math.max(2, Math.round(w / 70));
  return <g><Shadow x={x} y={y} w={w * 1.15} /><rect x={l} y={t} width={w} height={h} fill="url(#d-wood)" stroke="#3b2410" />{Array.from({ length: n }, (_, i) => <rect key={i} x={l + 7 + (i * (w - 8)) / n} y={t + 19} width={(w - 8) / n - 7} height={h - 29} rx={2} fill="#6b4320" stroke="#4a2d14" />)}<rect x={l - 7} y={t - 4} width={w + 14} height={11} rx={2} fill="url(#d-woodTop)" stroke="#4a2d14" /></g>;
});
// Il distributore di numeri: ognuno esce una volta sola
export const Dispenser = memo(function Dispenser({ x, y, h = 150, next }) {
  const t = y - h, w = 56, bh = 62;
  return <g><Shadow x={x} y={y} w={60} /><ellipse cx={x} cy={y - 3} rx={20} ry={5} fill="#4b5665" /><rect x={x - 2.5} y={t + bh - 4} width={5} height={h - bh} fill="url(#k-alu)" /><rect x={x - w / 2} y={t} width={w} height={bh} rx={13} fill="url(#d-red)" stroke="#5c1712" /><rect x={x - w / 2 + 6} y={t + 5} width={w - 12} height={6} rx={3} fill="#fff" opacity={0.3} /><rect x={x - 19} y={t + bh - 23} width={38} height={6} rx={3} fill="#3a0f0b" /><path d={`M${x - 15} ${t + bh - 20}h30v35l-5 -3l-5 3l-5 -3l-5 3l-5 -3l-5 3z`} fill="#fbfaf5" stroke="#b9b19c" strokeWidth={0.7} /><text x={x} y={t + bh + 5} textAnchor="middle" fontSize={17} fontWeight={700} fill="#1b2028" style={mono}>{next}</text></g>;
});

// ---- persone (dai capitoli sulle reti) --------------------------------------------------------------------------------------
export const Person = memo(function Person({ x, y, h = 70, skin = "#e8b58f", hair = "#4a2f1d", shirt = C.client, pants = "#35445a", long, coat, armL = 18, armR = 18, flip = 1, half }) {
  const r = h * 0.12, top = y - h + r, sh = top + r * 1.25, hip = y - h * 0.4, a = h * 0.3, limb = h * 0.075, X = (d) => x + d * flip;
  const hand = (deg, s) => { const g = (deg * Math.PI) / 180; return [X(s * (h * 0.13 + a * Math.sin(g))), sh + h * 0.06 + a * Math.cos(g)]; };
  const [lx, ly] = hand(armL, -1), [rx, ry] = hand(armR, 1);
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {!half && <><Shadow x={x} y={y} w={h * 0.5} h={h * 0.07} /><path d={`M${X(-h * 0.055)} ${hip}L${X(-h * 0.075)} ${y - h * 0.03}M${X(h * 0.055)} ${hip}L${X(h * 0.075)} ${y - h * 0.03}`} stroke={pants} strokeWidth={h * 0.095} fill="none" /><path d={`M${X(-h * 0.075)} ${y - h * 0.018}h${flip * -h * 0.035}M${X(h * 0.075)} ${y - h * 0.018}h${flip * h * 0.035}`} stroke="#11161d" strokeWidth={h * 0.05} /></>}
      {long && <path d={`M${X(-r * 0.95)} ${top}q${flip * -r * 0.35} ${r * 1.6} ${flip * r * 0.1} ${r * 2}h${flip * r * 1.7}q${flip * r * 0.4} ${-r * 0.5} ${flip * r * 0.1} ${-r * 2}z`} fill={hair} />}
      <path d={`M${X(-h * 0.13)} ${sh + h * 0.05}L${lx} ${ly}`} stroke={shirt} strokeWidth={limb} fill="none" /><path d={`M${X(h * 0.13)} ${sh + h * 0.05}L${rx} ${ry}`} stroke={shirt} strokeWidth={limb} fill="none" />
      <circle cx={lx} cy={ly} r={limb * 0.55} fill={skin} /><circle cx={rx} cy={ry} r={limb * 0.55} fill={skin} />
      <path d={`M${X(-h * 0.14)} ${sh + h * 0.03}q0 ${-h * 0.045} ${flip * h * 0.05} ${-h * 0.045}h${flip * h * 0.18}q${flip * h * 0.05} 0 ${flip * h * 0.05} ${h * 0.045}L${X(h * (coat ? 0.15 : 0.115))} ${hip + h * (coat ? 0.16 : 0.02)}H${X(-h * (coat ? 0.15 : 0.115))}z`} fill={shirt} />
      {coat && <path d={`M${x} ${sh + h * 0.02}V${hip + h * 0.16}M${x - h * 0.05} ${sh}l${h * 0.05} ${h * 0.08}l${h * 0.05} ${-h * 0.08}`} stroke="#8d98a7" strokeWidth={h * 0.012} fill="none" />}
      <path d={`M${X(-h * 0.14)} ${sh + h * 0.03}q0 ${-h * 0.045} ${flip * h * 0.05} ${-h * 0.045}h${flip * h * 0.06}L${X(-h * 0.06)} ${hip + h * 0.02}H${X(-h * 0.115)}z`} fill="#fff" opacity={0.14} />
      <rect x={x - h * 0.03} y={top + r * 0.7} width={h * 0.06} height={r * 0.7} fill={skin} /><circle cx={x} cy={top} r={r} fill={skin} />
      <path d={`M${x - r * 1.04} ${top + r * 0.05}a${r * 1.04} ${r * 1.06} 0 0 1 ${r * 2.08} 0q${-r * 0.5} ${-r * 0.62} ${-r * 1.1} ${-r * 0.55}q${-r * 0.6} ${r * 0.02} ${-r * 0.98} ${r * 0.55}z`} fill={hair} />
      {h > 46 && <><circle cx={x - r * 0.36} cy={top + r * 0.14} r={r * 0.1} fill="#1b1410" /><circle cx={x + r * 0.36} cy={top + r * 0.14} r={r * 0.1} fill="#1b1410" /><path d={`M${x - r * 0.3} ${top + r * 0.48}q${r * 0.3} ${r * 0.26} ${r * 0.6} 0`} stroke="#8a4a36" strokeWidth={r * 0.1} fill="none" /></>}
    </g>
  );
});
export function Bubble({ x, y, lines, side = 1, color = "#f6f8fa", ink = "#0b0f16", size = 14, gap = 12, w: wide }) {
  const list = [].concat(lines), w = wide || Math.max(...list.map((s) => s.length)) * size * 0.56 + 22, h = list.length * (size + 4) + 14, l = side > 0 ? x + gap : x - gap - w, t = y - h - 4;
  return (
    <g>
      <path d={side > 0 ? `M${x} ${y}L${l + 14} ${t + h - 8}h14z` : `M${x} ${y}L${l + w - 14} ${t + h - 8}h-14z`} fill={color} /><rect x={l} y={t} width={w} height={h} rx={9} fill={color} />
      {list.map((s, i) => <text key={i} x={l + w / 2} y={t + 7 + (i + 1) * (size + 4) - 4} textAnchor="middle" fontSize={size} fontWeight={600} fill={ink}>{s}</text>)}
    </g>
  );
}
export const Cross = ({ x, y, r = 9, color = C.bad }) => <path d={`M${x - r} ${y - r}l${2 * r} ${2 * r}m0 ${-2 * r}l${-2 * r} ${2 * r}`} stroke={color} strokeWidth={3.4} strokeLinecap="round" />;
export const Check = ({ x, y, r = 9, color = C.ok }) => <path d={`M${x - r} ${y}l${r * 0.7} ${r * 0.8}l${r * 1.3} ${-r * 1.7}`} stroke={color} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
export { clamp, lerp };
