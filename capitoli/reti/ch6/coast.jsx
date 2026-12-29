// La costa orientale degli Stati Uniti: la rete della scuola, quella di Comcast e quella di Google (figura 6.32 del libro),
// con tre finestre che ingrandiscono un posto. I luoghi sono una scelta nostra: il libro non li dice.
import { C } from "base";
import { Door, Glow, Label, Laptop, Pin, Rack, Router } from "kit";
import { Desk, Land, Person, SwitchBox, mono, spot } from "./draw.jsx";
import { DNS, NET, SITE, WEB, longest } from "./addr.js";
import { BobScreen } from "./walk.jsx";
import { MAPS } from "./maps.js";

const M = MAPS.costa, VIEWS = { costa: { big: [136, 42, 0.78], small: [241, 50, 0.45] }, nord: { big: [521, 65, 3.2], small: [548, 66, 1.75] } };
export const TABLES = {
  amherst: ["della scuola", [{ net: NET.scuola, to: "l'aula" }, { net: "0.0.0.0/0", to: "Comcast" }]],
  hartford: ["di Hartford", [{ net: NET.scuola, to: "Amherst" }, { net: "68.87.71.0/24", to: "Boston" }, { net: NET.google, to: "New York" }]],
  philadelphia: ["di Filadelfia", [{ net: NET.comcast, to: "New York" }, { net: NET.google, to: "Google" }]],
  ashburn: ["di Ashburn", [{ net: "64.233.169.0/24", to: "sud" }, { net: NET.comcast, to: "Comcast" }]],
};
export const route = (id, ip) => longest(TABLES[id][1], ip);

// Tutta la geometria della figura, per una larghezza e una vista. two: sul telefono, quale finestra sta accanto alla scuola
export function stage(w, view, two = "web") {
  const small = w < 700, r = small ? w / 348 : w / 878, [x0, y0, k0] = VIEWS[view][small ? "small" : "big"], k = k0 * r, box = { x: -x0 * k, y: -y0 * k, w: M.w * k }, P = (id) => spot(M, id, box);
  const line = (id) => M.routes[id].points.filter((_, i, a) => i % 4 === 0 || i === a.length - 1).map(([a, b]) => [(a - x0) * k, (b - y0) * k]);
  const Hm = small ? 236 * r : 400, half = w / 2 - 4, nord = view === "nord", left = small || nord, ph = 132, pw = 382 * r;
  const at = small ? { scuola: [left ? 0 : half + 8, Hm + 8, half, ph], [two]: [left ? half + 8 : 0, Hm + 8, half, ph] } : { scuola: [486 * r, 10, pw, 126], dns: [486 * r, 146, pw, 106], web: [486 * r, 262, pw, 128] };
  const [sx, sy, sw, sh] = at.scuola, F = sy + sh - 24, flip = small && left, X = (d) => (flip ? sx + sw - d : sx + d), bob = small ? [X(sw - 34), F - 12] : [X(sw - 88), F - 26], hub = small ? [X(sw * 0.5), F - 20] : [X(sw * 0.48), F - 34], gate = small ? [X(24), F - 16] : [X(46), F - 20];
  const g = { small, r, k, box, P, line, H: small ? Hm + ph + 8 : Hm, Hm, at, F, flip, bob, hub, gate, exit: small ? [gate[0], sy] : [sx, nord ? sy + 34 : F - 20], view };
  if (at.dns) { const [a, b, , d] = at.dns; g.dnsIn = small ? [a + 30, b] : [a, b + d - 44]; g.dns = small ? [a + 30, b + d - 40] : [a + 44, b + d - 44]; }
  if (at.web) { const [a, b, c, d] = at.web; g.webIn = small ? [a + c * 0.27, b] : [a, b + d - 44]; g.door = small ? [[a + c * 0.27, b + d - 40], [a + c * 0.74, b + d - 40]] : [[a + 152 * r, b + d - 44], [a + 306 * r, b + d - 44]]; }
  return g;
}
// La strada di un pacchetto, con le fermate che hanno un nome. kind: "dns" o "web"
export function trip(g, kind, door = 0) {
  const pts = [], stop = {}, add = (name, list) => { pts.push(...list); stop[name] = pts.length - 1; };
  add("bob", [g.bob]); add("switch", [g.hub]); add("gate", [g.gate]); add("amherst", [g.exit, g.P("amherst")]); add("hartford", g.line("scuola-r1"));
  if (kind === "dns") { const l = g.line("r1-dns"), h = Math.ceil(l.length / 2); add("mezzo", l.slice(0, h)); add("boston", l.slice(h)); add("server", [g.dnsIn, g.dns]); }
  else { add("philadelphia", g.line("r1-r3")); add("ashburn", g.line("r3-g1")); add("moncks", g.line("g1-web")); add("server", [g.webIn, g.door[0], ...(door ? [g.door[1]] : [])]); }
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const all = len[len.length - 1];
  return { pts, at: (name) => len[stop[name]] / all, cut: (a, b) => pts.slice(Math.min(stop[a], stop[b]), Math.max(stop[a], stop[b]) + 1) };
}

const Frame6 = ({ r: [x, y, w, h], title, sub, hot, children }) => (
  <g>{hot && <Glow x={x + w / 2} y={y + h / 2} r={Math.min(w, 240) * 0.6} color={hot} opacity={0.5} />}<rect x={x} y={y} width={w} height={h} rx={8} fill="#0f1722" stroke={hot || "#3a4657"} strokeWidth={hot ? 2 : 1.2} /><rect x={x + 1} y={y + h - 24} width={w - 2} height={23} fill="#1a222d" /><line x1={x + 1} x2={x + w - 1} y1={y + h - 24} y2={y + h - 24} stroke="#59636f" /><text x={x + 12} y={y + 20} fontSize={13} fontWeight={600} fill="#e6edf3">{title}</text>{sub && <text x={x + w - 12} y={y + 20} textAnchor="end" fontSize={13} fill="#9fb3c8" style={mono}>{sub}</text>}{children}</g>
);
const wire = (pts, color, w = 3) => { const d = "M" + pts.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L"); return <g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke="#05080c" strokeWidth={w + 3} /><path d={d} stroke={color} strokeWidth={w} /></g>; };

export function SchoolBox({ g, hot, mode, t, names = true }) {
  const { small, F, at, bob, hub, gate } = g, [x, , w] = at.scuola;
  return (
    <Frame6 r={at.scuola} title="la scuola" sub={small ? undefined : NET.scuola} hot={hot}>
      {wire([bob, [bob[0], F - 8], [hub[0], F - 8], hub], "#46566b")}{wire([hub, [hub[0], F - 8], [gate[0], F - 8], gate], "#46566b")}
      {!small && <Person x={bob[0] + 58} y={F} h={64} shirt={C.client} flip={-1} armR={62} />}<Desk x={bob[0]} y={F - (small ? 9 : 18)} w={small ? 52 : 76} h={small ? 9 : 18} /><Laptop x={bob[0]} y={F - (small ? 9 : 18)} w={small ? 46 : 62} color={C.client}>{(a, b) => <BobScreen a={a} b={b} mode={mode} t={t} />}</Laptop>
      <SwitchBox x={hub[0]} y={F - (small ? 10 : 20)} w={small ? 40 : 96} h={small ? 14 : 24} /><Router x={gate[0]} y={F} h={small ? 36 : 54} />
      {names && (small ? <Label x={bob[0]} y={F + 17} color="#c9d1d9">Bob</Label> : <><Label x={bob[0] + 14} y={F + 17} color="#c9d1d9">Bob</Label><Label x={hub[0]} y={F + 17} color="#8b949e">switch</Label><Label x={gate[0]} y={F + 17} color="#c9d1d9">router</Label></>)}
    </Frame6>
  );
}
export function DnsBox({ g, hot, card = true }) {
  const { small, at } = g, [x, y, w, h] = at.dns, F = y + h - 24;
  return (
    <Frame6 r={at.dns} title="il server DNS" sub={small ? undefined : DNS} hot={hot}>
      <Rack x={small ? x + 28 : x + 44} y={F} h={small ? 62 : 50} color={C.ok} seed={4} />
      {card && <g><rect x={small ? x + 54 : x + 92} y={F - (small ? 72 : 49)} width={small ? w - 60 : Math.min(270, w - 104)} height={small ? 62 : 43} rx={3} fill="#f6f8fa" stroke="#8b949e" /><rect x={small ? x + 54 : x + 92} y={F - (small ? 72 : 49)} width={5} height={small ? 62 : 43} fill={C.ok} />{small ? <><text x={x + 64} y={F - 54} fontSize={13} fill="#0b0f16">google.com, A</text><text x={x + 64} y={F - 36} fontSize={13} fontWeight={700} fill="#0b0f16">{WEB}</text><text x={x + 64} y={F - 18} fontSize={13} fill="#475569">in cache</text></> : <><text x={x + 106} y={F - 32} fontSize={13} fontWeight={700} fill="#0b0f16" style={mono}>{SITE}  A</text><text x={x + 106} y={F - 14} fontSize={13} fontWeight={700} fill="#0b0f16" style={mono}>{WEB}</text><text x={x + 230} y={F - 14} fontSize={13} fill="#475569">copia in cache</text></>}</g>}
      <Label x={small ? x + w / 2 : x + 44} y={F + 17} color="#8b949e">{small ? DNS : "Boston"}</Label>
    </Frame6>
  );
}
export function WebBox({ g, hot, born, glow }) {
  const { small, at, door, r } = g, [x, y, w, h] = at.web, F = y + h - 24, H = small ? 50 : 56;
  return (
    <Frame6 r={at.web} title={small ? "il server web" : SITE} sub={small ? undefined : WEB} hot={hot}>
      {!small && <Rack x={x + 46 * r} y={F} h={72} seed={7} />}<rect x={door[0][0] - (small ? 24 : 40)} y={F - H - 8} width={door[1][0] - door[0][0] + (small ? 48 : 80)} height={H + 8} fill="#2a3546" />
      <Door x={door[0][0]} y={F} h={H} color="#5b7ea8" open={glow === 0} />{born ? <Door x={door[1][0]} y={F} h={H} color="#b0527f" open={glow === 1} /> : <rect x={door[1][0] - H * 0.26} y={F - H} width={H * 0.52} height={H} fill="none" stroke="#59636f" strokeDasharray="4 4" />}
      <Label x={door[0][0]} y={F + 17} color={glow === 0 ? "#fff" : "#c9d1d9"}>{small ? "porta 80" : "socket di benvenuto, 80"}</Label><Label x={door[1][0]} y={F + 17} color={born ? "#f9a8d4" : "#59636f"}>{born ? (small ? "per Bob" : "socket per Bob") : "…"}</Label>
    </Frame6>
  );
}

// La carta con le reti, i router, e le righe tratteggiate che portano alle finestre
export function Coast({ g, w, show, names = true, nets = true }) {
  const { small, r, box, P, line, k, view, H, Hm, at } = g, band = (ids, color) => <path d={ids.map((id) => "M" + line(id).map((q) => q.join(" ")).join("L")).join("")} fill="none" stroke={color} strokeOpacity={0.17} strokeWidth={view === "nord" ? 48 * r : small ? 24 : 34 * r} strokeLinecap="round" strokeLinejoin="round" />;
  const spotR = (id, label, dx, dy, anchor) => { const p = P(id), h = view === "nord" ? (small ? 40 : 54) : 32 * r; return <g key={id}>{small && view !== "nord" ? <Pin p={p} color="#c9d1d9" r={3.6} /> : <Router x={p[0]} y={p[1] + h * 0.45} h={h} seed={id.length} />}{names && <Label x={p[0] + dx} y={p[1] + dy} anchor={anchor} color="#dfe7ef">{label}</Label>}</g>; };
  const tie = (a, b) => <path d={`M${a.map((v) => v.toFixed(1)).join(" ")}L${b.map((v) => v.toFixed(1)).join(" ")}`} stroke="#8b949e" strokeWidth={1.3} strokeDasharray="4 4" />, nord = view === "nord";
  return (
    <>
      <rect width={w} height={small ? Hm : H} fill="url(#k-sea)" /><Land map={M} x={box.x} y={box.y} w={box.w} /><rect x={-1} y={small ? Hm : H} width={w + 2} height={H} fill="#0c1219" />
      {band(["scuola-r1", "r1-dns", "r1-r3"], C.cache)}{band(["g1-web"], C.server)}
      {["scuola-r1", "r1-dns", "r1-r3", "r3-g1", "g1-web"].map((id) => <g key={id}>{wire(line(id), "#6b7a8d", nord ? 3.4 : 2.2)}</g>)}
      {tie(g.exit, P("amherst"))}{at.dns && show.dns && tie(g.dnsIn, P("boston"))}{at.web && show.web && tie(g.webIn, P("moncks"))}
      <Pin p={P("amherst")} color={C.client} r={4.5} />{names && <Label x={P("amherst")[0] + (nord ? -12 : small ? -8 : -10)} y={P("amherst")[1] + (nord ? 4 : small ? 3 : 1)} anchor="end" color="#dfe7ef">Amherst</Label>}
      <Pin p={P("boston")} color={C.ok} r={4.5} />{names && (!small || nord) && <Label x={P("boston")[0] + (nord ? 0 : 8)} y={P("boston")[1] + (nord ? -14 : 5)} anchor={nord ? "middle" : "start"} color="#dfe7ef">Boston</Label>}
      <Pin p={P("moncks")} color={C.server} r={4.5} />
      {spotR("hartford", "Hartford", nord ? (small ? 26 : 34) : small ? -8 : -16 * r, nord ? (small ? 8 : 10) : small ? 10 : 12, nord ? "start" : "end")}
      {!nord && <>{spotR("philadelphia", "Filadelfia", small ? -8 : -16 * r, small ? 2 : 8, "end")}{spotR("ashburn", "Ashburn", small ? -8 : -16 * r, small ? 10 : 12, "end")}</>}
      {nets && !nord && !small && <><Label x={190 * r} y={80} anchor="end" color="#fcd34d" bold>rete di Comcast</Label><Label x={190 * r} y={98} anchor="end" color="#fcd34d" mono>{NET.comcast}</Label><Label x={132 * r} y={250} anchor="end" color="#c4b5fd" bold>rete di Google</Label><Label x={132 * r} y={268} anchor="end" color="#c4b5fd" mono>{NET.google}</Label></>}
      {nets && nord && <Label x={small ? 6 : 14} y={small ? 20 : 26} anchor="start" color="#fcd34d" bold>rete di Comcast{small ? "" : `, ${NET.comcast}`}</Label>}
    </>
  );
}

// La tabella che un router sta consultando, con la riga scelta accesa
export function RouteCard({ x, y, w, id, ip, small }) {
  const [name, rows] = TABLES[id], hit = route(id, ip), list = small ? [hit] : rows, h = small ? 64 : 30 + list.length * 21;
  return (
    <g><rect x={x + 3} y={y + 4} width={w} height={h} rx={5} fill="#000" opacity={0.4} /><rect x={x} y={y} width={w} height={h} rx={5} fill="#1b2431" stroke={C.cache} strokeWidth={1.6} /><rect x={x} y={y} width={w} height={22} rx={5} fill={C.cache} /><text x={x + 9} y={y + 16} fontSize={13} fontWeight={700} fill="#0b0f16">{small ? `router ${name}` : `la tabella del router ${name}`}</text>
      {list.map((q, i) => { const on = q === hit, yy = y + 41 + i * 21; return small ? <g key={i}><text x={x + 9} y={y + 38} fontSize={13} fill="#fde68a" style={mono}>{q.net}</text><text x={x + 9} y={y + 56} fontSize={13} fontWeight={700} fill="#fff">→ {q.to}</text></g> : <g key={i} opacity={on ? 1 : 0.5}>{on && <rect x={x + 3} y={yy - 15} width={w - 6} height={20} rx={3} fill="#7a5410" />}<text x={x + 9} y={yy} fontSize={13} fill={on ? "#fff" : "#c9d1d9"} style={mono}>{q.net}</text><text x={x + 134} y={yy} fontSize={13} fontWeight={on ? 700 : 400} fill={on ? "#fff" : "#c9d1d9"}>→ {q.to}</text></g>; })}
    </g>
  );
}
export { wire };
