// Sezione 6.6.1, seconda parte: la gerarchia, il collo di bottiglia, le tante strade
import { useState } from "react";
import { C, Hint, Inline, Slider, Stats, Stepper, Tick, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Flow, Glow, Label, Letter, Rack, Router, Scene, along } from "kit";
import { Check, Cross, Defs3, Globe, HashMill, SwitchBox, mono } from "./draw.jsx";

const PINK = "#f472b6";

// ---- figura 6.30: l'albero -----------------------------------------------------------------------------------
// net > BR > R1, R2 > B, F > A, C, D, E > rack da 1 a 16. Il load balancer è attaccato a B
const UP = { A: "B", C: "B", D: "F", E: "F", B: "R1", F: "R2", R1: "BR", R2: "BR", BR: "net" };
export const parent = (x) => (typeof x === "number" ? ["A", "C", "D", "E"][Math.ceil(x / 4) - 1] : UP[x]);
const climb = (x) => { const p = [x]; while (parent(p.at(-1))) p.push(parent(p.at(-1))); return p; };
export function route(a, b) {
  const pa = climb(a), pb = climb(b), top = pa.find((x) => pb.includes(x)), way = [...pa.slice(0, pa.indexOf(top) + 1), ...pb.slice(0, pb.indexOf(top)).reverse()];
  if (a !== "net") return way;
  const i = way.indexOf("B");                                                 // da fuori si passa prima dal load balancer
  return [...way.slice(0, i + 1), "LB", ...way.slice(i)];
}
export function reach(a, b, broken, twins) { const way = route(a, b), stop = way.indexOf(broken); return { way, stop: stop < 0 ? null : stop, ok: stop < 0 || !!twins }; }
const TRIPS = { near: [1, 2, "Rack 1 → rack 2"], mid: [1, 5, "Rack 1 → rack 5"], far: [1, 12, "Rack 1 → rack 12"], net: ["net", 3, "Internet → rack 3"] };
const CALL = { BR: "border router", R1: "router di accesso", R2: "router di accesso", B: "switch B", F: "switch di primo livello", A: "switch A", C: "switch C", D: "switch di secondo livello", E: "switch di secondo livello", LB: "load balancer", net: "Internet" };
const BROKE = { A: "lo switch A", B: "lo switch B", R1: "il router di accesso" }, cap = (x) => x[0].toUpperCase() + x.slice(1);
const nameOf = (x) => (typeof x === "number" ? `rack ${x}` : CALL[x]);
function Tree() {
  const [trip, setTrip] = useState("mid"), [broken, setBroken] = useState("none"), [twins, setTwins] = useState(false), [a, b] = TRIPS[trip], r = reach(a, b, broken, twins), last = r.ok ? r.way.length - 1 : r.stop - 0.35, s = useStepper(last, { ms: 520 }), go = (f) => (v) => { f(v); s.restart(); };
  const cut = { none: [], A: [1, 2, 3, 4], B: [1, 2, 3, 4, 5, 6, 7, 8], R1: [1, 2, 3, 4, 5, 6, 7, 8] }[broken];
  const told = r.ok ? `${cap(r.way.filter((x) => x !== "net").map(nameOf).join(", "))}: **${r.way.filter((x) => x !== "net").length} passaggi**, contando i TOR.${r.stop !== null ? ` ${cap(BROKE[broken])} è rotto, ma c'è il suo gemello.` : ""}` : `Si ferma: ${BROKE[broken]} è rotto, e non c'è un'altra strada. ${{ A: "I rack da 1 a 4 sono tagliati fuori da tutto il resto.", B: "I rack da 1 a 8 non vedono più Internet né l'altra metà, e le due metà di quel gruppo non si parlano.", R1: "I rack da 1 a 8 si parlano ancora fra loro, ma sono staccati da Internet e dall'altra metà." }[broken]}`;
  return (
    <>
      <Toggle label="Percorso" value={trip} onChange={go(setTrip)} options={Object.entries(TRIPS).map(([k, x]) => [k, x[2]])} />
      <Toggle label="Che cosa si rompe" value={broken} onChange={go(setBroken)} options={[["none", "Niente"], ["A", "Lo switch A"], ["B", "Lo switch B"], ["R1", "Un router di accesso"]]} />
      <Tick checked={twins} onChange={go(setTwins)}>Con i doppioni: due di ogni switch e di ogni router</Tick>
      <Scene h={(w) => (w < 720 ? 470 : 486)} label={told.replace(/\*/g, "")}>
        {(w) => {
          const n = w < 720, F = n ? 446 : 458, gap = n ? (w - 12) / 8 : (w - 24) / 16, rx = (k) => (n ? 6 : 12) + (k - 0.5) * gap, rh = Math.min(n ? 74 : 92, gap / 0.6), T = F - rh, mid = (i, j) => (rx(i) + rx(j)) / 2;
          const Y = n ? { net: 26, BR: 96, R: 164, B: 224, A: 300 } : { net: 28, BR: 100, R: 172, B: 236, A: 316 }, at = { net: [n ? w * 0.72 : w / 2, Y.net], BR: [n ? w * 0.72 : w / 2, Y.BR], R1: [mid(1, 8) + (n ? 0 : 0), Y.R], R2: [n ? w + 20 : mid(9, 16), Y.R], B: [mid(1, 8), Y.B], F: [n ? w + 90 : mid(9, 16), Y.B], A: [mid(1, 4), Y.A], C: [mid(5, 8), Y.A], D: [n ? w + 90 : mid(9, 12), Y.A], E: [n ? w + 130 : mid(13, 16), Y.A], LB: [mid(1, 8) - (n ? 112 : 128), Y.B] };
          const HB = n ? 44 : 50, SH = n ? 16 : 20, mark = (x) => (typeof x === "number" ? [rx(x), T + 2] : x === "net" ? at.net : x === "LB" ? [at.LB[0] + 16, Y.B - 12] : /^(BR|R)/.test(x) ? [at[x][0], at[x][1] - HB / 2] : [at[x][0], at[x][1] - SH / 2]);
          const twin = (x) => [n ? 12 : 20, n ? -10 : -13], alt = (x) => { const m = mark(x); return x === broken && twins ? [m[0] + twin(x)[0], m[1] + twin(x)[1]] : m; };
          const edges = [["net", "BR"], ["BR", "R1"], ["BR", "R2"], ["R1", "B"], ["R2", "F"], ["B", "A"], ["B", "C"], ["F", "D"], ["F", "E"], ["B", "LB"], ...Array.from({ length: n ? 8 : 16 }, (_, i) => [parent(i + 1), i + 1])];
          const road = r.way.map(alt), done = Math.floor(s.t + 1e-6), pos = along([road[Math.min(done, road.length - 1)], road[Math.min(done + 1, road.length - 1)]], ease(s.t - done)), used = r.way.slice(0, done + 1), lit = (p, q) => used.some((x, i) => i && ((used[i - 1] === p && x === q) || (used[i - 1] === q && x === p)));
          const box = (x, W) => { const dead = x === broken; return <g key={x}>{twins && x !== "LB" && <SwitchBox x={at[x][0] + twin(x)[0]} y={at[x][1] + twin(x)[1]} w={W} h={SH} glow={dead ? C.ok : undefined} />}<SwitchBox x={at[x][0]} y={at[x][1]} w={W} h={SH} dead={dead} glow={used.includes(x) && !dead ? C.client : undefined} /></g>; };
          const rt = (x) => <g key={x}>{twins && x !== "BR" && <Router x={at[x][0] + twin(x)[0]} y={at[x][1] + twin(x)[1]} h={HB} seed={5} />}<g opacity={x === broken ? 0.45 : 1}><Router x={at[x][0]} y={at[x][1]} h={HB} seed={x.length} /></g>{x === broken && <Cross x={at[x][0]} y={at[x][1] - HB / 2} r={12} />}</g>;
          return (
            <>
              <rect x={-10} y={F} width={w + 20} height={60} fill="#141a22" />
              {twins && edges.filter(([p, q]) => typeof q === "number" || ["B", "F"].includes(p)).map(([p, q]) => { if (q === "LB") return null; const m = mark(p), d = twin(p), o = mark(q); return <path key={`${p}${q}t`} d={`M${m[0] + d[0]} ${m[1] + d[1]}L${o[0]} ${o[1]}`} stroke="#3a4a5e" strokeWidth={1.6} />; })}
              {edges.map(([p, q]) => <g key={`${p}${q}`}><Cable points={[mark(p), mark(q)]} w={typeof q === "number" ? 3 : 5} color={C.client} lit={lit(p, q) && !(broken === p || broken === q)} /></g>)}
              {r.ok && r.stop !== null && used.includes(broken) && <path d={`M${road.slice(Math.max(0, r.stop - 1), Math.min(road.length, r.stop + 2)).map((p) => p.join(" ")).join("L")}`} fill="none" stroke={C.ok} strokeWidth={3} />}
              <Globe x={at.net[0]} y={Y.net} r={n ? 20 : 24} /><Label x={at.net[0] + 34} y={Y.net + 5} anchor="start">Internet</Label>{rt("BR")}{rt("R1")}{!n && rt("R2")}{box("B", n ? 74 : 92)}{!n && box("F", 92)}{box("A", n ? 66 : 78)}{box("C", n ? 66 : 78)}{!n && box("D", 78)}{!n && box("E", 78)}
              <Rack x={at.LB[0]} y={Y.B + 12} h={n ? 44 : 54} color={C.cache} units={4} />{!n && <Rack x={at.F[0] + 128} y={Y.B + 12} h={54} color={C.cache} units={4} />}{!n && <Cable points={[[at.F[0] + 46, Y.B - 10], [at.F[0] + 112, Y.B - 10]]} w={5} lit={false} />}
              {Array.from({ length: n ? 8 : 16 }, (_, i) => { const k = i + 1, off = cut.includes(k) && !twins; return <g key={k}><g opacity={off ? 0.5 : 1}><Rack x={rx(k)} y={F} h={rh} seed={k} color={k === a || k === b ? C.client : C.server} /><SwitchBox x={rx(k) - 1} y={T + 8} w={gap * 0.72} h={8} up={1} /></g><Label x={rx(k)} y={F + 17} bold={k === a || k === b} color={k === a || k === b ? "#9cc9ff" : off ? "#fca5a5" : "#8b949e"}>{k}</Label></g>; })}
              <Label x={at.A[0] - (n ? 44 : 54)} y={Y.A - 3} bold anchor="end">A</Label><Label x={at.B[0] + (n ? 56 : 72)} y={Y.B - 3} bold anchor="start">B</Label><Label x={at.C[0] + (n ? 48 : 60)} y={Y.A - 3} bold anchor="start">C</Label>
              <Label x={at.LB[0]} y={Y.B + 30} color="#fcd34d">load balancer</Label><Label x={at.BR[0] + (n ? 30 : 36)} y={Y.BR - 18} anchor="start" color="#8b949e">{n ? "border" : "border router"}</Label><Label x={at.R1[0] - (n ? 28 : 34)} y={Y.R - 20} anchor="end" color="#8b949e">{n ? "accesso" : "router di accesso"}</Label>
              {!n && <><Label x={at.F[0] - 58} y={Y.B - 4} anchor="end" color="#8b949e">primo livello</Label><Label x={mid(12, 13)} y={Y.A - 4} color="#8b949e">secondo livello</Label></>}{n && <Label x={w - 6} y={Y.R + 4} anchor="end" color="#8b949e">{b > 8 ? `rack ${b} →` : "altri 8 rack →"}</Label>}
              {(s.t < last || !r.ok) && <Letter x={pos[0]} y={pos[1]} w={n ? 20 : 24} color={r.ok ? C.client : C.bad} />}{!r.ok && s.t >= last && <Cross x={pos[0]} y={pos[1]} r={14} />}{r.ok && s.t >= last && (n && b > 8 ? <Check x={w - 22} y={Y.R + 22} r={8} /> : <Check x={rx(b) + 2} y={T - 14} r={8} />)}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
    </>
  );
}

// ---- le VLAN viste dall'alto ---------------------------------------------------------------------------------------
export const VLAN = { racks: 100, per: 40, every: 30 };                     // 4.000 host; ognuno fa una domanda ARP ogni 30 secondi
export const SIZES = [120, 200, 400, 800, 2000, 4000];
export const noise = (size) => ({ heard: size - 1, vlans: Math.ceil((VLAN.racks * VLAN.per) / size), perSec: (size - 1) / VLAN.every });
function Vlans() {
  const [i, setI] = useState(2), size = SIZES[i], z = noise(size), k = size / VLAN.per;
  return (
    <>
      <Slider label="Host in ogni VLAN" min={0} max={SIZES.length - 1} value={i} show={num(size)} onChange={setI} />
      <Scene h={(w, n) => (n ? 420 : 330)} label={`Una sala con 100 rack vista dall'alto. Una domanda ARP interrompe ${num(z.heard)} macchine su 4.000`}>
        {(w, n) => {
          const cols = n ? 10 : 20, rows = 100 / cols, cw = (w - 20) / cols, rh = n ? 26 : 38, aisle = n ? 13 : 24, y0 = n ? 16 : 22, me = n ? 34 : 27, group = Math.floor(me / k);
          return Array.from({ length: 100 }, (_, r) => {
            const c = r % cols, q = Math.floor(r / cols), x = 10 + c * cw + 2, y = y0 + q * rh + q * aisle, W = cw - 4, H = rh, mine = Math.floor(r / k) === group, tone = mine ? C.cache : "#46566b", dots = Array.from({ length: 40 }, (_, j) => `M${(x + W * (0.12 + 0.108 * (j % 8))).toFixed(1)} ${(y + H * (0.16 + 0.17 * Math.floor(j / 8))).toFixed(1)}h0`).join("");
            return (
              <g key={r}>
                {mine && <rect x={x - 2} y={y - 2} width={W + 4} height={H + 4} rx={2} fill={C.cache} opacity={0.24} />}<rect x={x} y={y} width={W} height={H} rx={1.5} fill="url(#k-steel)" stroke={mine ? C.cache : "#2b3644"} strokeWidth={mine ? 1.4 : 0.8} />
                <path d={dots} stroke={tone} strokeWidth={n ? 2.1 : 3} strokeLinecap="round" />
                {r === me && <><Glow x={x + W / 2} y={y + H / 2} r={n ? 26 : 38} color="#fff" /><circle cx={x + W / 2} cy={y + H / 2} r={n ? 4 : 6} fill="#fff" stroke="#0b0f16" strokeWidth={1.5} /></>}
              </g>
            );
          });
        }}
      </Scene>
      <Stats items={[[num(z.heard), "macchine interrotte da una domanda", C.cache], [num(z.vlans), z.vlans === 1 ? "VLAN in tutto" : "VLAN in tutto"], [num(z.perSec, z.perSec < 10 ? 1 : 0), "domande al secondo per ogni macchina"]]} />
      <Hint>Il puntino bianco è chi chiede. L'ultimo numero suppone che ogni host faccia una domanda ogni 30 secondi.</Hint>
    </>
  );
}

// ---- 40 flussi in un cavo da 100 Gbps -------------------------------------------------------------------------------
// link: i cavi A–B e B–C. Quelli dai TOR ad A e a C restano da 100
export const flowRate = ({ n = 10, where = "far", link = 100, nic = 10 }) => (where === "rack" ? nic : Math.min(nic, 100 / n, where === "near" ? nic : link / (4 * n)));
export const copyTime = (gbps) => 8000 / gbps;                               // secondi per un terabyte
const HUE = [C.client, C.cache, PINK, C.ok];
const clock = (s) => (s < 3600 ? `${num(s / 60)} minuti` : `${num(Math.floor(s / 3600))} h ${num((s % 3600) / 60)} min`);
function Funnel() {
  const [n, setN] = useState(10), [where, setWhere] = useState("far"), [link, setLink] = useState(100), rate = flowRate({ n, where, link }), want = 4 * n * 10, used = where === "far" ? Math.min(link, 4 * n * rate) : 0;
  return (
    <>
      <Toggle label="Dove sta l'altro host" value={where} onChange={setWhere} options={[["rack", "Nello stesso rack"], ["near", "Nel rack accanto"], ["far", "Oltre lo switch B", "1→5, 2→6, 3→7, 4→8"]]} />
      <Slider label="Flussi da ogni rack" min={1} max={10} value={n} onChange={setN} />
      <Toggle label="I cavi fra A, B e C" value={link} onChange={setLink} options={[[100, "100 Gbps"], [400, "400 Gbps", "molto più cari"]]} />
      <Scene h={(w, m) => (m ? 366 : 400)} label={`${4 * n} flussi. Ognuno va a ${num(rate, 1)} Gbps su 10`}>
        {(w, m) => {
          const F = m ? 344 : 376, rh = m ? 62 : 92, T = F - rh, X = (k) => (k < 4 ? (m ? 24 : 58) + k * (m ? 38 : 84) : w - (m ? 24 : 58) - (7 - k) * (m ? 38 : 84)), A = [(X(0) + X(3)) / 2, m ? 206 : 208], Cc = [(X(4) + X(7)) / 2, A[1]], B = [w / 2, m ? 62 : 66], px = m ? 0.11 : 0.14;
          const nrm = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / L, (q[0] - p[0]) / L]; }, band = (p, q, from, to, fill, key, op = 1) => { const [a, b] = nrm(p, q); return <polygon key={key} points={[[p[0] + a * from, p[1] + b * from], [q[0] + a * from, q[1] + b * from], [q[0] + a * to, q[1] + b * to], [p[0] + a * to, p[1] + b * to]].map((z) => z.join(",")).join(" ")} fill={fill} opacity={op} />; };
          const pipe = (p, q, shares, key, cap = 100) => { const W = cap * px; let u = -W / 2; return <g key={key}>{band(p, q, -W / 2 - 3, W / 2 + 3, "#05080c", "o")}{band(p, q, -W / 2, W / 2, "#1a2431", "b")}{shares.map(([g, c], i) => { const h = g * px, e = band(p, q, u, u + h, c, i, 0.92); u += h; return e; })}{shares.flatMap(([g, c, cnt], i) => { let u0 = -W / 2 + shares.slice(0, i).reduce((a, z) => a + z[0] * px, 0); return Array.from({ length: Math.max(0, cnt - 1) }, (_, j) => { const o = u0 + ((j + 1) * g * px) / cnt, [a, b] = nrm(p, q); return g * px / cnt > 1.6 ? <line key={`${i}-${j}`} x1={p[0] + a * o} y1={p[1] + b * o} x2={q[0] + a * o} y2={q[1] + b * o} stroke="#0b0f16" strokeWidth={0.7} /> : null; }); })}</g>; };
          const far = where === "far", near = where === "near", all = HUE.map((c) => [n * rate, c, n]);
          return (
            <>
              <rect x={-10} y={F} width={w + 20} height={60} fill="#141a22" />
              {pipe([A[0] + 6, A[1] - 12], [B[0] - 30, B[1] + 4], far ? all : [], "ab", link)}{pipe([B[0] + 30, B[1] + 4], [Cc[0] - 6, Cc[1] - 12], far ? all : [], "bc", link)}
              {[0, 1, 2, 3].map((k) => { const on = far || (near && k < 2), y0 = T + 4; return <g key={k}>{pipe([X(k), y0], [A[0] + (k - 1.5) * (m ? 9 : 14), A[1]], on ? [[n * rate, near ? HUE[0] : HUE[k], n]] : [], `l${k}`)}{pipe([Cc[0] + (k - 1.5) * (m ? 9 : 14), Cc[1]], [X(k + 4), y0], far ? [[n * rate, HUE[k], n]] : [], `r${k}`)}</g>; })}
              <SwitchBox x={A[0]} y={A[1] + 8} w={m ? 82 : 128} h={m ? 20 : 26} glow={far && rate < 10 ? C.bad : undefined} /><SwitchBox x={Cc[0]} y={Cc[1] + 8} w={m ? 82 : 128} h={m ? 20 : 26} /><SwitchBox x={B[0]} y={B[1] + 8} w={m ? 86 : 138} h={m ? 20 : 26} />
              {Array.from({ length: 8 }, (_, k) => <g key={k}><Rack x={X(k)} y={F} h={rh} seed={k + 1} color={far ? HUE[k % 4] : near && k < 2 ? HUE[0] : where === "rack" && k === 0 ? HUE[0] : C.idle} />{where === "rack" && k === 0 && <Glow x={X(0)} y={F - rh / 2} r={rh * 0.7} color={C.client} />}<Label x={X(k)} y={F + 17} bold={far} color="#c9d1d9">{k + 1}</Label></g>)}
              <Label x={A[0] - (m ? 46 : 78)} y={A[1]} bold anchor="end">A</Label><Label x={B[0]} y={B[1] - 24} bold>B</Label><Label x={Cc[0] + (m ? 48 : 80)} y={Cc[1]} bold anchor="start">C</Label>
              {!m && <><Label x={(A[0] + B[0]) / 2 - 40} y={(A[1] + B[1]) / 2 - (link * px) / 2 - 26} anchor="end" color={far && rate < 10 ? "#fca5a5" : "#8b949e"}>{far ? `chiesti ${num(want)} Gbps, ne passano ${num(used)}` : `${link} Gbps, vuoto`}</Label></>}
              {m && far && [`chiesti ${num(want)}`, `passano ${num(used)}`].map((x, i) => <Label key={i} x={w / 2} y={A[1] + 40 + i * 18} color={rate < 10 ? "#fca5a5" : "#8b949e"}>{x}</Label>)}
            </>
          );
        }}
      </Scene>
      <Stats items={[[`${num(rate, rate % 1 ? 1 : 0)} Gbps`, "per ogni flusso, su 10 possibili", rate < 10 ? C.bad : C.ok], [clock(copyTime(rate)), "per copiare un terabyte"], [num(4 * n), "flussi in tutto"]]} />
    </>
  );
}

// ---- figura 6.31: tante strade ------------------------------------------------------------------------------------------
// TOR 1–8 collegati agli switch di secondo livello 1 e 2, TOR 9–16 a 3 e 4; ogni switch di secondo livello a tutti e quattro quelli di primo
export const twos = (r) => (r <= 8 ? [1, 2] : [3, 4]);
export function ways(a, b, dead = []) {
  const ok = (x) => !dead.includes(x), up = twos(a).map((k) => `s${k}`).filter(ok), down = twos(b).map((k) => `s${k}`).filter(ok), top = ["p1", "p2", "p3", "p4"].filter(ok);
  if (up.length && twos(a)[0] === twos(b)[0]) return up.map((s) => [a, s, b]);
  return up.flatMap((u) => top.flatMap((p) => down.map((d) => [a, u, p, d, b])));
}
export const between = (dead = []) => ["p1", "p2", "p3", "p4"].filter((p) => !dead.includes(p)).map((p) => ["s1", p, "s2"]);
export const disjoint = (a, b, dead = []) => { const w = ways(a, b, dead); return Math.min(new Set(w.map((x) => x[1])).size, new Set(w.map((x) => x.at(-2))).size, w[0]?.length === 5 ? new Set(w.map((x) => x[2])).size : 9); };
const BREAK = { none: [[], "Niente"], one: [["p2"], "Uno di primo livello"], two: [["p2", "p3"], "Due di primo livello"], mid: [["s1"], "Uno di secondo livello"] };
function Mesh() {
  const [see, setSee] = useState("far"), [br, setBr] = useState("none"), dead = BREAK[br][0], list = see === "two" ? (dead.includes("s1") ? [] : between(dead)) : ways(1, see === "far" ? 11 : 3, dead), sep = see === "two" ? list.length : disjoint(1, see === "far" ? 11 : 3, dead), dest = see === "far" ? 11 : 3;
  const used = new Set(list.flatMap((p) => p.slice(1).map((x, i) => `${p[i]}|${x}`)));
  return (
    <>
      <Toggle label="Fra che cosa" value={see} onChange={setSee} options={[["two", "I primi due switch di secondo livello"], ["near", "Rack 1 e rack 3"], ["far", "Rack 1 e rack 11"]]} />
      <Toggle label="Che cosa si rompe" value={br} onChange={setBr} options={Object.entries(BREAK).map(([k, x]) => [k, x[1]])} />
      <Scene h={(w) => (w < 720 ? 344 : 396)} label={`${list.length} strade possibili, ${sep} senza niente in comune`}>
        {(w) => {
          const m = w < 720, racks = m ? [1, 2, 3, 4, 9, 10, 11, 12] : Array.from({ length: 16 }, (_, i) => i + 1), F = m ? 320 : 372, gap = (w - 16) / racks.length, rh = Math.min(m ? 72 : 88, gap / 0.6), T = F - rh, rx = (k) => 8 + (racks.indexOf(k) + 0.5) * gap, sx = (k) => w * (m ? [0.13, 0.38, 0.62, 0.87] : [0.14, 0.38, 0.62, 0.86])[k - 1], y1 = m ? 48 : 54, y2 = m ? 158 : 176, sw = m ? 70 : 112, sh = m ? 18 : 24, pos = (x) => (typeof x === "number" ? [rx(x), T + 2] : [sx(+x[1]), (x[0] === "p" ? y1 : y2) - sh / 2]);
          const wires = [...[1, 2, 3, 4].flatMap((s) => [1, 2, 3, 4].map((p) => [`s${s}`, `p${p}`])), ...racks.flatMap((r) => twos(r).map((s) => [r, `s${s}`]))];
          return (
            <>
              <rect x={-10} y={F} width={w + 20} height={60} fill="#141a22" />
              {wires.map(([a, b]) => { const on = used.has(`${a}|${b}`) || used.has(`${b}|${a}`), off = dead.includes(a) || dead.includes(b); return <g key={`${a}${b}`}><path d={`M${pos(a).join(" ")}L${pos(b).join(" ")}`} stroke={on ? "#05080c" : "none"} strokeWidth={8} /><path d={`M${pos(a).join(" ")}L${pos(b).join(" ")}`} stroke={on ? C.client : off ? "#2b2226" : "#37465a"} strokeWidth={on ? 3.6 : 1.5} strokeDasharray={off ? "3 5" : undefined} /></g>; })}
              {list.slice(0, 4).map((p, i) => { const q = see === "far" ? list[[0, 3, 9, 14][i] % list.length] : p; return <Flow key={`${see}${br}${i}`} points={q.map(pos)} n={2} s={3.4 + i * 0.5} color="#fff" r={2.4} />; })}
              {[1, 2, 3, 4].map((k) => <SwitchBox key={`p${k}`} x={sx(k)} y={y1} w={sw} h={sh} dead={dead.includes(`p${k}`)} />)}{[1, 2, 3, 4].map((k) => <SwitchBox key={`s${k}`} x={sx(k)} y={y2} w={sw} h={sh} dead={dead.includes(`s${k}`)} glow={see === "two" && k < 3 && !dead.includes(`s${k}`) ? C.client : undefined} />)}
              {racks.map((r) => { const on = see !== "two" && (r === 1 || r === dest); return <g key={r}><Rack x={rx(r)} y={F} h={rh} seed={r} color={on ? C.client : C.server} /><SwitchBox x={rx(r) - 1} y={T + 8} w={gap * 0.72} h={8} up={1} /><Label x={rx(r)} y={F + 17} bold={on} color={on ? "#9cc9ff" : "#8b949e"}>{r}</Label></g>; })}
              <Label x={w / 2} y={y1 - sh - (m ? 12 : 14)} color="#8b949e">primo livello</Label><Label x={w / 2} y={y2 + (m ? 18 : 20)} color="#8b949e">secondo livello</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[num(list.length), list.length === 1 ? "strada possibile" : "strade possibili", C.client], [num(sep), sep === 1 ? "che non dipende dalle altre" : "che non hanno niente in comune"], [`${num(sep * 100)} Gbps`, "in tutto, con cavi da 100", sep ? C.ok : C.bad]]} />
    </>
  );
}

// ---- ECMP: un hash sceglie la strada ---------------------------------------------------------------------------------------
export const hash = (text) => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1540483477) >>> 0; return (h ^ (h >>> 15)) >>> 0; };
export const flowsOf = (seed) => Array.from({ length: 8 }, (_, i) => { const port = 49152 + ((i * 1973 + seed * 977) % 16000), key = `10.0.1.${11 + i}:${port}>10.0.9.${21 + i}:443/tcp`; return { i, port, key, lane: hash(key) % 4 }; });
export function lanes(seed, spray) {
  const flows = flowsOf(seed), n = [0, 1, 2, 3].map((k) => flows.filter((f) => f.lane === k).length), each = spray ? flows.map(() => 50) : flows.map((f) => Math.min(50, 100 / n[f.lane]));
  return { flows, n, each, total: each.reduce((a, b) => a + b, 0), worst: Math.min(...each) };
}
const EIGHT = ["#58a6ff", "#f59e0b", "#34d399", "#f472b6", "#a78bfa", "#facc15", "#22d3ee", "#fb923c"];
function Ecmp() {
  const [seed, setSeed] = useState(3), [spray, setSpray] = useState(false), r = lanes(seed, spray);
  return (
    <>
      <Toggle label="Che cosa si divide" value={spray} onChange={setSpray} options={[[false, "I flussi", "ECMP: ogni flusso su una strada"], [true, "I pacchetti", "ogni flusso su tutte le strade"]]} />
      <Scene h={(w) => (w < 720 ? 386 : 336)} label={`Quattro strade da 100 Gbps. ${spray ? "Pacchetti sparsi su tutte" : `Flussi per strada: ${r.n.join(", ")}`}. In tutto passano ${num(r.total)} Gbps su 400`}>
        {(w) => {
          const m = w < 720, x0 = m ? 14 : 300, x1 = w - (m ? 14 : 74), y = (k) => (m ? 102 : 44) + k * (m ? 74 : 76), H = m ? 44 : 48, cx = (x0 + x1) / 2;
          return (
            <>
              {!m && <><Label x={14} y={28} anchor="start" bold>otto flussi da 50 Gbps</Label>{r.flows.map((f, i) => <g key={i}><rect x={14} y={42 + i * 23} width={12} height={12} rx={2} fill={EIGHT[i]} /><text x={34} y={53 + i * 23} fontSize={13} fill="#c9d1d9" style={mono}>10.0.1.{11 + i}:{f.port}</text><text x={168} y={53 + i * 23} fontSize={13} fontWeight={700} fill={EIGHT[i]} style={mono}>→ {spray ? "tutte" : f.lane + 1}</text></g>)}<HashMill x={70} y={318} h={74} turn={seed * 0.7} ticket={spray ? "?" : String(r.flows[0].lane + 1)} /><Label x={158} y={276} anchor="start" color="#8b949e">hash di indirizzi</Label><Label x={158} y={294} anchor="start" color="#8b949e">e porte</Label></>}
              {m && <><HashMill x={54} y={66} h={56} turn={seed * 0.7} ticket={spray ? "tutte" : `strada ${r.flows[0].lane + 1}`} /><Label x={w - 8} y={22} anchor="end" color="#8b949e">otto flussi da 50 Gbps</Label><Label x={w - 8} y={41} anchor="end" color="#8b949e">hash di indirizzi e porte</Label></>}
              {[0, 1, 2, 3].map((k) => {
                const mine = spray ? r.flows : r.flows.filter((f) => f.lane === k), jam = !spray && mine.length > 2, share = spray ? 12.5 : mine.length ? Math.min(50, 100 / mine.length) : 0; let u = 0;
                return (
                  <g key={k}>
                    <rect x={x0 - 3} y={y(k) - 3} width={x1 - x0 + 6} height={H + 6} rx={8} fill="#05080c" stroke={jam ? C.bad : "#46566b"} strokeWidth={jam ? 2.2 : 1.4} /><rect x={x0} y={y(k)} width={x1 - x0} height={H} rx={6} fill="#1a2431" />
                    {mine.map((f) => { const h = (share / 100) * H, yy = y(k) + u; u += h; return <g key={f.i}><rect x={x0 + 2} y={yy + 0.6} width={x1 - x0 - 4} height={h - 1.2} fill={EIGHT[f.i]} opacity={0.9} />{h > 12 && Array.from({ length: 3 }, (_, q) => <path key={q} d={`M${lerp(x0, x1, 0.16 + q * 0.33)} ${yy + h / 2 - 4}l6 4l-6 4`} fill="none" stroke="#0b0f16" strokeWidth={1.8} opacity={0.6} />)}</g>; })}
                    {!m && <SwitchBox x={cx} y={y(k) + H / 2 + 11} w={96} h={22} />}<text x={m ? x0 + 8 : x0 - 14} y={m ? y(k) - 8 : y(k) + H / 2 + 5} textAnchor={m ? "start" : "end"} fontSize={14} fontWeight={700} fill="#c9d1d9">{m ? `strada ${k + 1}` : k + 1}</text>
                    <Label x={m ? x1 - 2 : x1 + 10} y={m ? y(k) - 8 : y(k) + H / 2 + 5} anchor={m ? "end" : "start"} bold color={jam ? "#fca5a5" : !u ? "#8b949e" : "#c9d1d9"}>{spray ? "piena" : !mine.length ? "vuota" : jam ? `${mine.length} flussi` : mine.length === 2 ? "piena" : "metà"}</Label>
                  </g>
                );
              })}
            </>
          );
        }}
      </Scene>
      <Stats items={[[`${num(r.total)} Gbps`, "passano, su 400 possibili", r.total < 400 ? C.bad : C.ok], [`${num(r.worst, r.worst % 1 ? 1 : 0)} Gbps`, "al flusso più lento, che ne voleva 50"]]} />
      {spray ? <p className="now short">I pacchetti fanno strade diverse e arrivano in disordine: <b className="seq">1 3 2 5 4 6</b>. Se nessuno li rimette in fila, TCP vede un buco e pensa a una perdita.</p> : <div className="controls" style={{ marginTop: 14 }}><button className="btn" onClick={() => setSeed((x) => (x + 1) % 40)}>Riapri le connessioni, con altre porte</button></div>}
    </>
  );
}

export const scenes = { albero: () => <><Defs3 /><Tree /></>, vlan: () => <><Defs3 /><Vlans /></>, imbuto: () => <><Defs3 /><Funnel /></>, strade: () => <><Defs3 /><Mesh /></>, ecmp: () => <><Defs3 /><Ecmp /></> };
export const checks = [
  { name: "rack 1 e 2: si sale solo fino ad A", got: () => route(1, 2), want: [1, "A", 2] },
  { name: "rack 1 e 5: A, B, C, come nell'esempio del libro", got: () => route(1, 5), want: [1, "A", "B", "C", 5] },
  { name: "rack 1 e 12: si passa dal border router", got: () => route(1, 12).includes("BR"), want: true },
  { name: "da Internet si passa dal load balancer", got: () => route("net", 3), want: ["net", "BR", "R1", "B", "LB", "B", "A", 3] },
  { name: "B rotto: 1 e 2 si parlano, 1 e 5 no, con i doppioni sì", got: () => [reach(1, 2, "B").ok, reach(1, 5, "B").ok, reach(1, 5, "B", true).ok], want: [true, false, true] },
  { name: "VLAN da 400: 399 macchine interrotte, 10 VLAN per 4.000 host", got: () => [noise(400).heard, noise(400).vlans], want: [399, 10] },
  { name: "libro, p. 4: 40 flussi su 100 Gbps, 2,5 Gbps ciascuno", got: () => flowRate({}), want: 2.5 },
  { name: "nello stesso rack sempre 10 Gbps", got: () => flowRate({ where: "rack" }), want: 10 },
  { name: "con cavi da 400 Gbps i 40 flussi vanno a 10", got: () => flowRate({ link: 400 }), want: 10 },
  { name: "libro, p. 4: quattro strade fra i primi due switch di secondo livello, 400 Gbps", got: () => between().length * 100, want: 400 },
  { name: "rack 1 e 11: 16 strade, 2 del tutto separate", got: () => [ways(1, 11).length, disjoint(1, 11)], want: [16, 2] },
  { name: "con uno switch di primo livello rotto restano 12 strade", got: () => ways(1, 11, ["p2"]).length, want: 12 },
  { name: "senza uno di secondo livello i due rack si parlano ancora", got: () => [ways(1, 11, ["s1"]).length, disjoint(1, 11, ["s1"])], want: [8, 1] },
  { name: "lo stesso flusso prende sempre la stessa strada", got: () => hash("10.0.1.11:50000>10.0.9.21:443/tcp") === hash("10.0.1.11:50000>10.0.9.21:443/tcp"), want: true },
  { name: "pacchetti sparsi: 400 Gbps pieni", got: () => lanes(3, true).total, want: 400 },
];
export const style = `.tut .seq{font-family:"JetBrains Mono",monospace;letter-spacing:.12em;color:var(--amber)}`;
const P1 = "6.6.1 Architetture";
export const lessons = [
  {
    id: "6.6.1c", n: "6.6.1", part: P1, title: "Un albero di switch", subtitle: "Come si collegano centomila macchine", pages: "3",
    open: `Un data center piccolo, con qualche migliaio di host, si può fare con **un solo switch** molto grande: qualche decina di rack attaccati lì, un load balancer, un border router, fine. Con centomila host uno switch così non esiste. La risposta classica è quella delle grandi organizzazioni, **una gerarchia**: ogni switch si occupa di pochi vicini, e tutto quello che va più lontano lo passa al piano di sopra.`,
    blocks: [
      { type: "text", ref: "6.6.1+2", title: "Tre piani", body: `In cima c'è il border router, che parla con Internet. Sotto di lui stanno i **router di accesso**: nel disegno sono due, nella realtà possono essere molti di più. Sotto ogni router di accesso ci sono tre livelli di switch:

• uno di **primo livello** (*tier-1*), a cui è attaccato anche il load balancer;
• alcuni di **secondo livello** (*tier-2*);
• i **TOR**, che sono il terzo livello, ognuno con il suo rack.

Quasi tutti i collegamenti sono Ethernet, un po' in rame e un po' in fibra. Con tre piani così si arriva a centinaia di migliaia di host.` },
      { type: "scene", id: "albero", fig: "6.30", title: "Salire quanto basta, poi scendere", intro: "Scegli un percorso e guarda fin dove deve salire. Poi rompi qualcosa." },
      { type: "text", title: "Due di tutto", body: `Chi vende cloud promette che le applicazioni si possano raggiungere sempre. Per questo i pezzi importanti sono **doppi**, apparecchi e cavi: ogni TOR è attaccato a due switch di secondo livello, e router di accesso e switch hanno un gemello. Nella figura del libro non si vedono, per non riempirla di linee. Qui li accendi con la casella.` },
      { type: "text", title: "Una subnet grande, divisa in pezzi", body: `Gli host sotto lo stesso router di accesso formano **una sola subnet**. È comodo, ma ha un prezzo che conosci già: ogni domanda [ARP](#inizio-b) parte in broadcast, e la sentono tutti. Con migliaia di host diventa un brusio continuo. Perciò la subnet si divide in **VLAN** di qualche centinaio di host, e il brusio resta dentro ognuna.` },
      { type: "scene", id: "vlan", title: "Chi sente la domanda", intro: "Una sala con 4.000 server, vista dall'alto. Uno chiede «chi ha questo indirizzo?». Cambia la grandezza delle VLAN e guarda quanti altri vengono interrotti." },
      { type: "check", id: "c-albero", q: "Si rompe lo switch B, e non ci sono doppioni. Un host del rack 1 riesce ancora a parlare con uno del rack 2?", answer: 0, options: [
        ["Sì: per arrivarci basta salire fino ad A", "Si sale solo fino al primo switch in comune. B serve per andare più lontano: al rack 5, nell'altra metà, o fuori."],
        ["No, perché B sta sopra A", "Sta sopra, ma il percorso non ci passa. Dal rack 1 al rack 2 si va e si torna dentro lo switch A."],
        ["Solo quando A avrà imparato una strada nuova", "Non ce n'è bisogno: la strada per il rack 2 è rimasta la stessa di prima."]] },
    ],
    recap: ["Border router, router di accesso, e tre livelli di switch: così si arriva a centinaia di migliaia di host.", "Il traffico sale solo fino al primo switch in comune, poi scende.", "I pezzi importanti sono doppi, perché un guasto non isoli un'intera ala.", "Le VLAN tengono il broadcast di ARP dentro gruppi di qualche centinaio di host."],
    words: [["Router di accesso", "Il router sotto il border router: ognuno serve una parte del data center."], ["Tier-1, tier-2", "Gli switch di primo e secondo livello, fra i router di accesso e i TOR."], ["Architettura gerarchica", "Una rete ad albero, dove ogni livello raccoglie il traffico di quello sotto."], ["Ridondanza", "Avere apparecchi e cavi doppi, così il guasto di uno non ferma niente."]],
  },
  {
    id: "6.6.1d", n: "6.6.1", part: P1, title: "Il collo di bottiglia", subtitle: "Quaranta flussi in un cavo da cento gigabit", pages: "3–4",
    open: `Con la gerarchia puoi collegare tutte le macchine che vuoi. Ma se il traffico fra due gruppi di rack deve passare per forza dallo stesso switch, lassù si fa la coda. Il libro la chiama **capacità fra host limitata**, e la spiega con un conto che vale la pena di rifare, perché è lo stesso che farai un giorno chiedendoti come mai una copia fra due macchine velocissime sia così lenta.`,
    blocks: [
      { type: "text", ref: "6.6.1+2", title: "Il conto", body: `Ogni host ha un cavo da **10 Gbps** verso il suo TOR. Fra uno switch e l'altro i cavi sono da **100 Gbps**. Due host dello stesso rack si parlano sempre a 10 Gbps pieni: il limite è la loro scheda di rete.

Adesso dieci host del rack 1 mandano dati a dieci host del rack 5. Intanto altri dieci vanno dal rack 2 al 6, dieci dal 3 al 7, dieci dal 4 all'8. Sono **40 flussi**, e devono passare tutti dal cavo fra gli switch A e B, poi da quello fra B e C.` },
      { type: "scene", id: "imbuto", fig: "6.30", title: "Quaranta flussi, un cavo", intro: "Si apre sull'esempio del libro. Il cavo è largo quanto la sua capacità, e i colori sono le quattro coppie di rack.", caption: "Il conto divide il cavo in parti uguali fra i flussi, come fa il libro." },
      { type: "text", title: "Più si sale, peggio va", body: `A 2,5 Gbps una scheda da 10 lavora a un quarto di quello che potrebbe. E i flussi che devono salire ancora, fino al router di accesso, stanno peggio, perché lassù si aggiunge il traffico di tutti gli altri.

In gergo questa rete è *oversubscribed*, promette più di quello che ha. Qui il rapporto è 4 a 1: gli host possono chiedere 400 Gbps, il cavo ne porta 100.` },
      { type: "text", title: "Tre modi per uscirne", body: `1. **Cavi e switch più veloci.** Funziona, ma il conto sale parecchio: switch e router con porte ad alta velocità sono molto cari.
2. **Avvicinare chi si parla spesso**, nello stesso rack o in uno vicino. Aiuta fino a un certo punto. Un motore di ricerca gira su migliaia di host che si parlano tutti con tutti. E chi vende cloud vuole poter mettere una macchina virtuale **dove c'è posto**, non dove fa comodo alla rete.
3. **Aggiungere strade.** Non un cavo più grosso, ma tanti cavi in parallelo. È la soluzione che ha vinto, e merita [una pagina sua](#6.6.1e).` },
      { type: "check", id: "c-imbuto", q: "Venti coppie di host in rack diversi copiano dati insieme, tutte attraverso lo stesso cavo da 100 Gbps. Le schede sono da 10 Gbps. A che velocità va ogni copia?", answer: 1, options: [
        ["10 Gbps, la velocità della scheda", "Sarebbe vero con dieci coppie: 10 × 10 = 100. Con venti se ne chiedono 200, e il cavo ne ha la metà."],
        ["5 Gbps", "100 diviso 20. Metà della scheda resta ferma, e nessun aggiornamento dei server può cambiarlo."],
        ["100 Gbps, la velocità del cavo", "È la capacità di tutto il cavo, da dividere fra chi lo usa. E comunque una scheda da 10 non può spedire a 100."]] },
      { type: "work", body: "Il secondo rimedio lo puoi chiedere anche tu. Un *cluster placement group* di AWS mette le tue macchine nello [stesso segmento della rete, ad alta capacità](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/placement-strategies.html). È l'opposto dello *spread* di [qualche pagina fa](#6.6.1): vicine per andare veloci, lontane per non rompersi insieme. Per un calcolo distribuito serve il primo, per le repliche di un database il secondo." },
    ],
    recap: ["Nello stesso rack il limite è la scheda di rete, fra rack diversi è il cavo in alto.", "40 flussi su un cavo da 100 Gbps: 2,5 Gbps a testa, invece di 10.", "I rimedi sono tre: cavi più veloci, macchine più vicine, più strade."],
    words: [["Capacità fra host limitata", "Quando due host in rack diversi vanno molto più piano della loro scheda di rete."], ["Oversubscription", "Il rapporto fra quello che gli host possono chiedere e quello che la rete può portare."], ["Flusso", "I dati di una connessione fra due host."]],
  },
  {
    id: "6.6.1e", n: "6.6.1", part: P1, title: "Tante strade invece di una larga", subtitle: "Reti molto collegate, e chi sceglie la strada", pages: "4–5",
    open: `Se una strada è intasata puoi allargarla, oppure costruirne altre accanto. Nei data center ha vinto la seconda idea: tanti switch normali, collegati in modo che fra due punti ci siano **molte strade diverse**. C'è più capacità, e se una si interrompe restano le altre. Nasce però una domanda nuova: quando le strade sono tutte buone, **chi decide quale prendere?**`,
    blocks: [
      { type: "text", ref: "6.6.1+2", title: "Ognuno collegato a molti", body: `Nella rete qui sotto ogni TOR è attaccato a **due** switch di secondo livello, e ognuno di questi a **tutti e quattro** quelli di primo livello. Prendi i primi due switch di secondo livello. Fra loro ci sono quattro strade da 100 Gbps, una per ogni switch di primo livello, e insieme portano **400 Gbps**.

I vantaggi sono due. Più **capacità**, e più **affidabilità**: le quattro sono strade diverse davvero, senza cavi né switch in comune. Facebook ha preso la stessa via, con ogni TOR attaccato a quattro switch di secondo livello invece che a due.` },
      { type: "scene", id: "strade", fig: "6.31", title: "Quante strade ci sono", intro: "Scegli i due estremi, poi rompi uno switch e conta quelle che restano." },
      { type: "text", title: "Chi sceglie la strada", body: `Con tante strade equivalenti, usarne una sola sarebbe uno spreco. Dividere il traffico su più strade si chiama **multi-path routing**, e in queste reti è la normalità.

La regola più semplice è **ECMP** (*Equal Cost Multi Path*, [RFC 2992](https://www.rfc-editor.org/rfc/rfc2992)): fra le uscite che costano uguale, ogni switch ne sceglie una **a caso**. Non è un vero sorteggio. Lo switch calcola un hash di indirizzi e porte, quindi i pacchetti di una stessa connessione prendono sempre la stessa strada, e arrivano in ordine.` },
      { type: "scene", id: "ecmp", title: "Otto flussi per quattro strade", intro: "Ogni flusso vorrebbe 50 Gbps e ogni strada ne porta 100, quindi sulla carta ci stanno tutti. Guarda che cosa combina il caso." },
      { type: "text", title: "Dividere più fine", body: `Il caso non è equo. Due flussi grossi possono finire sulla stessa strada mentre quella accanto è vuota. Per questo sono nati metodi più raffinati, che bilanciano il traffico a grana più fine.

Quelli visti finora spostano flussi interi. Altri progetti mandano su strade diverse **i singoli pacchetti** dello stesso flusso. Così si riempie tutto, ma i pacchetti arrivano in disordine, e qualcuno deve rimetterli in fila.` },
      { type: "check", id: "c-ecmp", q: "Copi un backup fra due macchine con schede da 25 Gbps, in una connessione sola. Resti inchiodato a 5 Gbps, e la rete è quasi vuota. Che cosa provi per prima cosa?", answer: 2, options: [
        ["Macchine con una scheda di rete più veloce", "La scheda ne ha già 25 e ne usa 5. Il limite è quello che un singolo flusso può prendere."],
        ["Un algoritmo di compressione migliore", "Riduce i dati, e può aiutare. Ma la velocità del flusso resta quella, e la rete resta vuota."],
        ["Più connessioni in parallelo", "Ogni connessione ha una porta diversa, quindi un hash diverso, e può prendere un'altra strada. Cinque connessioni, cinque flussi."]] },
      { type: "today", body: "L'idea dei pacchetti sparsi è uscita dai laboratori. [ENA Express](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ena-express.html) di AWS distribuisce i pacchetti di un flusso su più strade, si allontana da quelle intasate, e all'arrivo li rimette in ordine. Un flusso solo passa così da 5 a 25 Gbps." },
      { type: "work", body: "Una connessione, una strada. Per questo su AWS un singolo flusso [si ferma a 5 Gbps](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-network-bandwidth.html), 10 dentro un cluster placement group, anche se la macchina può fare molto di più. Quando sposti file grandi apri più connessioni insieme: è quello che fa `aws s3 cp`, che divide il file in parti e ne carica dieci alla volta." },
    ],
    recap: ["Tanti switch normali in parallelo danno più capacità e più affidabilità di uno solo più veloce.", "Fra i primi due switch di secondo livello quattro strade da 100 fanno 400 Gbps.", "ECMP sceglie la strada con un hash: un flusso, una strada.", "Dividere i pacchetti riempie meglio la rete, ma vanno riordinati all'arrivo."],
    words: [["Strade diverse (path diversity)", "Avere più percorsi fra due punti, senza cavi né switch in comune."], ["Multi-path routing", "Usare più strade insieme verso la stessa destinazione."], ["ECMP", "Equal Cost Multi Path: fra le strade che costano uguale, la scelta la fa un hash."], ["Hash", "Una funzione che da un testo ricava un numero, sempre lo stesso per lo stesso testo."]],
  },
];
