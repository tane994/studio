// Le cose di questo capitolo: la presa della connessione, il timbro dei controlli, la mascherina di select, la finestra di una vista,
// gli appunti di una subquery, l'etichetta di un nomignolo, l'interruttore di and e or, le vaschette di group by, le pile di monete.
import { memo } from "react";
import { C, Inline, clamp } from "base";
import { Glow, Label, Led, Materials, Shadow } from "kit";
import { Person, mono } from "objects";

export const INK = { employee: C.client, department: C.cache, account: C.server, customer: C.ok, branch: C.cache, out: "#cbd5e1" };
export const DEFS = () => (
  <Materials id="q" fade={{ film: ["#3b4a5e", "#1f2a38"], tray: ["#54789c", "#304c68"], traySide: [["#2b4258", "#1b2c3c"], "x"], sky: ["#8cc8f5", "#dff1fb"], gold: [["#a87a1f", "#f7dc7f 35%", "#e0b23c 60%", "#8f6414"], "x"], goldTop: ["#fbe9a6", "#dcae3c"], bake: ["#3a2a24", "#1d1512"], frame: ["#d7a566", "#8f5f2f"], tag: ["#fdfcf8", "#d9d3c2"] }} />
);

// Una riga sotto la figura, con le stesse marcature dei testi
export const Say = ({ children }) => <p className="hint"><Inline text={[].concat(children).join("")} /></p>;

// ---- il pannello delle connessioni: prese numerate. used: { 11: colore }, (x, y) è l'angolo in alto a sinistra ----------------
export const ports = ({ x, y, cols = 4, list }) => ({ x, y, w: cols * 58 + 20, h: Math.ceil(list.length / cols) * 62 + 40, at: (n) => { const i = list.indexOf(n); return [x + 39 + (i % cols) * 58, y + 62 + Math.floor(i / cols) * 62]; }, list });
export function Ports({ at, used = {}, hot, title = "server" }) {
  const { x, y, w, h, list } = at;
  return (
    <g>
      <polygon points={`${x + w},${y} ${x + w + 12},${y - 8} ${x + w + 12},${y + h - 8} ${x + w},${y + h}`} fill="url(#k-steelSide)" /><polygon points={`${x},${y} ${x + 12},${y - 8} ${x + w + 12},${y - 8} ${x + w},${y}`} fill="url(#k-steelTop)" /><rect x={x} y={y} width={w} height={h} rx={3} fill="url(#k-steel)" stroke="#7d8896" />
      <text x={x + 14} y={y + 23} fontSize={14} fontWeight={700} fill="#e6edf3" style={mono}>{title}</text><Led x={x + w - 16} y={y + 18} r={2.6} />
      {list.map((n) => { const [cx, cy] = at.at(n), c = used[n]; return <g key={n}>{hot === n && <Glow x={cx} y={cy} r={44} color={c || C.bad} opacity={0.7} />}<rect x={cx - 21} y={cy - 17} width={42} height={30} rx={5} fill="#0a0e13" stroke={c || "#59636f"} strokeWidth={c ? 2.2 : 1} />{[-8, 8].map((d) => <circle key={d} cx={cx + d} cy={cy - 2} r={3.4} fill="#000" stroke="#7d8896" />)}<text x={cx} y={cy + 28} textAnchor="middle" fontSize={13} fontWeight={700} fill={c ? "#fff" : "#9aa5b1"} style={mono}>{n}</text></g>; })}
    </g>
  );
}
export const Plug = ({ x, y, color = C.client }) => <g><Glow x={x} y={y} r={26} color={color} opacity={0.5} /><rect x={x - 16} y={y - 12} width={32} height={21} rx={5} fill={color} stroke="#0b0f16" strokeWidth={1.4} /><rect x={x - 13} y={y - 9} width={26} height={4} rx={2} fill="#fff" opacity={0.45} /></g>;

// ---- il tavolo di un controllo: qualcuno guarda, e timbra. state: "ok", "no" o niente -------------------------------------------------
export const Check3 = memo(function Check3({ x, y, w = 150, sign, state, shirt = "#7c5cc4", hair, skin }) {
  const c = state === "ok" ? C.ok : state === "no" ? C.bad : C.idle, t = y - 62;
  return (
    <g>
      {state && <Glow x={x} y={y - 70} r={w * 0.62} color={c} opacity={0.4} />}
      <Person x={x} y={y - 24} h={108} half shirt={shirt} hair={hair} skin={skin} armL={14} armR={42} />
      <Shadow x={x} y={y} w={w * 1.05} /><rect x={x - w / 2} y={t} width={w} height={62} fill="url(#o-wood)" stroke="#3b2410" /><rect x={x - w / 2 - 6} y={t - 4} width={w + 12} height={10} rx={2} fill="url(#o-woodTop)" stroke="#4a2d14" />
      <rect x={x - w / 2 + 9} y={t + 17} width={w - 18} height={30} rx={2} fill="url(#o-paper)" stroke={c} strokeWidth={state ? 2.2 : 0.8} /><text x={x} y={t + 36.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028">{sign}</text>
      <g transform={`translate(${x + w * 0.33} ${t - 4})`}><rect x={-9} y={-10} width={18} height={10} rx={2} fill="url(#o-woodSide)" /><rect x={-3.5} y={-24} width={7} height={15} fill="url(#o-wood)" /><circle cx={0} cy={-26} r={6.5} fill="url(#o-red)" /></g>
    </g>
  );
});
export const Stamp = ({ x, y, ok, text = ok ? "OK" : "NO", r = 19 }) => <g transform={`rotate(-12 ${x} ${y})`} opacity={0.92}><circle cx={x} cy={y} r={r} fill="#fdfcf8" fillOpacity={0.85} stroke={ok ? "#1f9d6a" : "#c43d34"} strokeWidth={3} /><text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={ok ? "#1f9d6a" : "#c43d34"}>{text}</text></g>;

// ---- la mascherina di select: copre il foglio, e ha una feritoia per ogni colonna scelta ---------------------------------------------------
// at: il foglio (lay). open: le colonne che si vedono. lift: quanto è spostata in alto, quando arriva
export function Mask({ at, open, lift = 0, color = C.server }) {
  const l = at.x - 12, t = at.top - 2 - lift, w = at.w + 24, h = at.end - at.top + 12, holes = open.map((c) => `M${at.X[c] + 2} ${t + 2}h${at.W[c] - 4}v${h - 10}h${-(at.W[c] - 4)}z`).join("");
  return <g><path d={`M${l + 4} ${t + 6}h${w}v${h}h${-w}z${holes}`} fillRule="evenodd" fill="#000" opacity={0.35} /><path d={`M${l} ${t}h${w}v${h}h${-w}z${holes}`} fillRule="evenodd" fill="url(#q-film)" fillOpacity={0.95} stroke="#8296ad" /><path d={`M${l + 2} ${t + 1.5}h${w - 4}`} stroke="#fff" strokeOpacity={0.35} />{open.map((c) => <rect key={c} x={at.X[c] + 2} y={t + 2} width={at.W[c] - 4} height={h - 10} fill="none" stroke={color} strokeWidth={2.2} />)}</g>;
}

// ---- una vista è una finestra: dietro c'è sempre la tabella vera. children disegna quello che si vede -----------------------------------------
export function Pane({ x, y, w, h, name, children, color = C.server, shut }) {
  return (
    <g>
      <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} rx={3} fill="url(#q-frame)" stroke="#4a2d14" /><rect x={x - 12} y={y - 12} width={w + 24} height={3} fill="#fff" opacity={0.35} /><rect x={x} y={y} width={w} height={h} fill={shut ? "url(#q-bake)" : "#101a26"} stroke="#4a2d14" />
      {children}
      {!shut && <path d={`M${x + w * 0.62} ${y}h${w * 0.12}L${x + w * 0.34} ${y + h}h${-w * 0.12}z`} fill="#fff" opacity={0.06} />}
      <rect x={x - 20} y={y + h + 10} width={w + 40} height={11} rx={2} fill="url(#o-woodTop)" stroke="#4a2d14" />
      {name && <g><rect x={x + w / 2 - name.length * 4 - 14} y={y - 24} width={name.length * 8 + 28} height={23} rx={3} fill="url(#o-brass)" stroke="#7a5514" /><text x={x + w / 2} y={y - 8} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028" style={mono}>{name}</text></g>}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={color} strokeOpacity={0.35} />
    </g>
  );
}

// ---- gli appunti di una subquery: una cartellina con la molla, che dura una query sola. at: il foglio che porta ---------------------------------
export const Clip = ({ at, children, opacity = 1, color = C.server }) => {
  const x = at.x - 14, y = at.y - 26, w = at.w + 28, h = at.h + 40, m = x + w / 2;
  return <g opacity={opacity}><rect x={x + 4} y={y + 7} width={w} height={h} rx={6} fill="#000" opacity={0.45} /><rect x={x} y={y} width={w} height={h} rx={6} fill="url(#o-wood)" stroke="#4a2d14" /><rect x={x} y={y} width={w} height={3} rx={1.5} fill="#fff" opacity={0.3} />{children}<rect x={m - 34} y={y - 6} width={68} height={17} rx={4} fill="url(#k-alu)" stroke="#59636f" /><circle cx={m} cy={y + 1} r={4} fill="#0b0f16" /><rect x={m - 34} y={y - 6} width={68} height={3} rx={1.5} fill={color} /></g>;
};

// ---- un nomignolo: il cartoncino legato con lo spago. (x, y) è il foro -------------------------------------------------------------------------
export const NameTag = memo(function NameTag({ x, y, text, color = C.client, on = true, size = 14 }) {
  const w = String(text).length * size * 0.6 + 30;
  return <g opacity={on ? 1 : 0.4}><path d={`M${x} ${y}q-16 -16 -26 -4`} stroke="#d9c293" strokeWidth={1.8} fill="none" /><path d={`M${x - 9} ${y}l10 -13h${w - 1}v26h${-(w - 1)}z`} fill="#000" opacity={0.4} transform="translate(2 4)" /><path d={`M${x - 9} ${y}l10 -13h${w - 1}v26h${-(w - 1)}z`} fill="url(#q-tag)" stroke={color} strokeWidth={2} /><circle cx={x + 1} cy={y} r={3.2} fill="#0b0f16" /><text x={x + 12} y={y + size * 0.36} fontSize={size} fontWeight={700} fill="#1b2028" style={mono}>{text}</text></g>;
});

// ---- una condizione è un interruttore: vera, è chiuso e la corrente passa. (x, y) è il morsetto di sinistra ----------------------------------------
export const Knife = ({ x, y, w = 96, on, text, color = C.ok }) => {
  const c = on ? color : "#7d8590", a = on ? 0 : -27;
  return <g><rect x={x - 5} y={y - 10} width={w + 10} height={24} rx={4} fill="#1a222c" stroke="#3a4552" /><circle cx={x + 8} cy={y} r={6} fill="url(#o-brass)" stroke="#7a5514" /><circle cx={x + w - 8} cy={y} r={6} fill="url(#o-brass)" stroke="#7a5514" /><g transform={`rotate(${a} ${x + 8} ${y})`}><rect x={x + 8} y={y - 3.5} width={w - 14} height={7} rx={2} fill="url(#o-bronze)" stroke="#5c3a1e" /><circle cx={x + w - 12} cy={y} r={6.5} fill={c} stroke="#0b0f16" /></g><Label x={x + w / 2} y={y + 33} color={on ? "#fff" : "#9aa5b1"} mono>{text}</Label></g>;
};
export const Bulb = ({ x, y, on, color = C.ok }) => <g>{on && <Glow x={x} y={y} r={54} color={color} />}<path d={`M${x - 7} ${y + 13}h14v12h-14z`} fill="url(#k-alu)" stroke="#59636f" /><path d={`M${x - 8} ${y + 14}q-1 -7 -6 -11a16 16 0 1 1 28 0q-5 4 -6 11z`} fill={on ? "#eafff4" : "#2a333e"} stroke={on ? color : "#59636f"} strokeWidth={1.6} /><path d={`M${x - 5} ${y + 6}l3 -9l4 6l3 -7`} stroke={on ? color : "#59636f"} strokeWidth={1.6} fill="none" /></g>;

// ---- una vaschetta per ogni gruppo, vista di fronte. (x, y) è il centro del fondo. Le schede dentro si vedono spuntare --------------------------------
export function Tray({ x, y, w = 150, h = 64, name, n = 0, color = C.cache, off, tag }) {
  const l = x - w / 2, t = y - h, k = Math.min(n, 18);
  return (
    <g opacity={off ? 0.38 : 1}>
      <Shadow x={x} y={y} w={w * 1.15} /><rect x={l + 5} y={t - 24} width={w - 10} height={h} fill="#132131" stroke="#27405a" />
      {Array.from({ length: k }, (_, i) => <g key={i}><rect x={l + 13 + (i % 3) * 3} y={t - 8 - i * 6.5} width={w - 32} height={40} rx={2} fill="url(#o-paper)" stroke="#8f8873" strokeWidth={0.6} transform={`translate(0 ${-(0)})`} /><rect x={l + 13 + (i % 3) * 3} y={t - 8 - i * 6.5} width={w - 32} height={3} fill={C.client} /></g>).reverse()}
      <polygon points={`${l + w},${t} ${l + w + 10},${t - 7} ${l + w + 10},${y - 7} ${l + w},${y}`} fill="url(#q-traySide)" /><rect x={l} y={t} width={w} height={h} rx={3} fill="url(#q-tray)" stroke="#1b2c3c" /><rect x={l} y={t} width={w} height={3} fill="#fff" opacity={0.35} />
      <rect x={l + 10} y={t + 12} width={w - 20} height={25} rx={2} fill="url(#o-paper)" stroke={color} strokeWidth={1.6} /><text x={x} y={t + 29.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028" style={mono}>{name}</text>
      <text x={x} y={y - 9} textAnchor="middle" fontSize={15} fontWeight={700} fill="#fff" style={mono}>{tag ?? n}</text>
    </g>
  );
}

// ---- una pila di monete, alta quanto il saldo. (x, y) è il centro della base ---------------------------------------------------------------------------
export const Coins = memo(function Coins({ x, y, w = 24, h, on, dim }) {
  const ry = w * 0.17, H = Math.max(h, 0), n = Math.floor(H / 5);
  return <g opacity={dim ? 0.35 : 1}>{on && <Glow x={x} y={y - H / 2} r={Math.max(26, H * 0.6)} color={C.cache} opacity={0.45} />}<ellipse cx={x} cy={y} rx={w / 2} ry={ry} fill={H ? "#8f6414" : "none"} stroke="#8f6414" strokeDasharray={H ? undefined : "3 3"} />{H > 0 && <><rect x={x - w / 2} y={y - H} width={w} height={H} fill="url(#q-gold)" />{Array.from({ length: n }, (_, i) => <path key={i} d={`M${x - w / 2} ${y - i * 5 - 3}a${w / 2} ${ry} 0 0 0 ${w} 0`} stroke="#8a5f12" strokeWidth={0.8} fill="none" />)}<ellipse cx={x} cy={y - H} rx={w / 2} ry={ry} fill="url(#q-goldTop)" stroke="#a87a1f" strokeWidth={0.8} /></>}</g>;
});
// Il numero di posizione sopra una colonna
export const Ordinal = ({ x, y, n, on, color = C.server }) => <g>{on && <Glow x={x} y={y} r={26} color={color} />}<circle cx={x} cy={y} r={12} fill={on ? color : "#1b222b"} stroke={on ? "#0b0f16" : "#59636f"} strokeWidth={1.6} /><text x={x} y={y + 4.8} textAnchor="middle" fontSize={13} fontWeight={700} fill={on ? "#0b0f16" : "#c9d1d9"} style={mono}>{n}</text></g>;
export const ease01 = clamp;

const demo = { x: 0, y: 0, top: 22, end: 122, w: 200, X: [0, 60, 130], W: [60, 70, 70] };
export const GALLERY = {
  Ports: [310, 200, (x) => { const p = ports({ x: x - 126, y: 14, list: [9, 10, 11, 12, 13, 14, 15, 16] }); return <><Ports at={p} used={{ 11: C.client, 9: C.cache }} hot={11} /><Plug x={p.at(11)[0]} y={p.at(11)[1] - 2} /></>; }],
  Check3: [200, 190, (x, y) => <><Check3 x={x} y={y} sign="Sintassi?" state="ok" /><Stamp x={x + 78} y={y - 130} ok /></>],
  Mask: [260, 170, (x) => <g transform={`translate(${x - 100} 14)`}><rect x={0} y={22} width={200} height={100} fill="url(#o-paper)" /><Mask at={demo} open={[1]} /></g>],
  Pane: [260, 200, (x) => <Pane x={x - 90} y={36} w={180} h={110} name="employee_vw" />],
  Clip: [220, 190, (x) => <Clip at={{ x: x - 70, y: 44, w: 140, h: 100 }}><rect x={x - 70} y={44} width={140} height={100} fill="url(#o-paper)" /></Clip>],
  NameTag: [180, 70, (x) => <><NameTag x={x - 60} y={30} text="e" /><NameTag x={x + 20} y={30} text="d" color={C.cache} /></>],
  Knife: [280, 90, (x) => <><Knife x={x - 120} y={34} on text="vera" /><Knife x={x + 14} y={34} text="falsa" /></>],
  Bulb: [130, 90, (x) => <><Bulb x={x - 28} y={34} on /><Bulb x={x + 28} y={34} /></>],
  Tray: [360, 180, (x, y) => <><Tray x={x - 90} y={y} name="Loans" n={1} /><Tray x={x + 84} y={y} name="Operations" n={9} /></>],
  Coins: [150, 130, (x, y) => <><Coins x={x - 40} y={y} h={80} on /><Coins x={x} y={y} h={30} /><Coins x={x + 40} y={y} h={0} /></>],
  Ordinal: [90, 50, (x) => <><Ordinal x={x - 18} y={22} n={2} on /><Ordinal x={x + 18} y={22} n={3} /></>],
};
