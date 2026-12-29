// Sezione 4.3.2, prima parte: interfacce, subnet, CIDR
import { useState } from "react";
import { C, Hint, Inline, Slider, Stats, Story, Toggle, Trace, clamp, ease, lerp, num } from "base";
import { Building, Cable, Glow, HomeRouter, Label, Laptop, Phone, Rack, Router, Scene, Shadow } from "kit";
import { Defs3, Desk, Dip, Person, Plug, Printer, Screen, Switch, mono } from "./draw.jsx";
import { base, bin, cidr, mask, size, toInt, toStr } from "./ip.js";

const PINK = "#f472b6", CYAN = "#22d3ee";

// ---- trentadue interruttori ---------------------------------------------------------------------------------
const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];
export const byteOf = (b) => parseInt(b, 2);
const SAMPLES = [["193.32.216.9", "193.32.216.9"], ["255.255.255.255", "Tutti a 1"], ["0.0.0.0", "Tutti a 0"]];
function Bits() {
  const [b, setB] = useState(bin(toInt("193.32.216.9"))), bytes = [0, 1, 2, 3].map((i) => b.slice(i * 8, i * 8 + 8)), flip = (i) => setB(b.slice(0, i) + (b[i] === "1" ? "0" : "1") + b.slice(i + 1));
  const [last, setLast] = useState(0), on = WEIGHTS.filter((_, i) => bytes[last][i] === "1");
  return (
    <>
      <div className="controls">{SAMPLES.map(([a, name]) => <button key={a} className="btn" aria-pressed={b === bin(toInt(a))} onClick={() => setB(bin(toInt(a)))}>{name}</button>)}</div>
      <div className="dips">
        {bytes.map((x, k) => (
          <div className="dip" key={k} data-on={k === last ? "" : undefined}>
            <div className="levers" role="group" aria-label={`Numero ${k + 1} dell'indirizzo`}>{WEIGHTS.map((v, i) => <button key={i} role="switch" aria-checked={x[i] === "1"} aria-label={`Bit che vale ${v}`} onClick={() => { flip(k * 8 + i); setLast(k); }}><small>{v}</small><i /><b>{x[i]}</b></button>)}</div>
            <output>{byteOf(x)}</output>
          </div>
        ))}
      </div>
      <Trace>{`${bytes.join(" ")}\n${bytes.map((x) => String(byteOf(x)).padEnd(8)).join(" ").trimEnd()}\n\nindirizzo: ${bytes.map(byteOf).join(".")}`}</Trace>
      <Hint>{`Il ${["primo", "secondo", "terzo", "quarto"][last]} numero: ${on.length ? `${on.join(" + ")} = ${byteOf(bytes[last])}` : "tutte le levette sono giù, quindi 0"}. Con otto levette non si va oltre 255.`}</Hint>
    </>
  );
}

// ---- figure 4.18 e 4.19: sette computer, tre stanze, un router --------------------------------------------------------
export const ROOMS = [
  { net: "223.1.1.0/24", name: "Ufficio", color: C.client, hosts: [["screen", "223.1.1.1"], ["laptop", "223.1.1.2"], ["screen", "223.1.1.3"]], port: "223.1.1.4" },
  { net: "223.1.2.0/24", name: "Sala riunioni", color: C.ok, wifi: true, hosts: [["laptop", "223.1.2.1"], ["phone", "223.1.2.2"]], port: "223.1.2.9" },
  { net: "223.1.3.0/24", name: "Magazzino", color: PINK, hosts: [["rack", "223.1.3.1"], ["printer", "223.1.3.2"]], port: "223.1.3.27" },
];
export const Thing = ({ kind, x, y, s = 1 }) => kind === "screen" ? <Screen x={x} y={y} w={56 * s} /> : kind === "laptop" ? <Laptop x={x} y={y} w={70 * s}>{(a, b) => <rect width={a} height={b} fill="#10233b" />}</Laptop> : kind === "phone" ? <Phone x={x} y={y} h={46 * s} /> : kind === "rack" ? <Rack x={x} y={y} h={62 * s} /> : <Printer x={x} y={y} w={54 * s} />;
const TOP = { screen: 45, laptop: 46, phone: 46, rack: 62, printer: 42 };
// Un indirizzo con la parte comune colorata
export const Addr = ({ x, y, a, color, on, size: fs = 13.5, anchor = "middle", hide = 0 }) => { const parts = a.split("."), head = parts.slice(hide, 3).join(".") + "."; return <text x={x} y={y} textAnchor={anchor} fontSize={fs} fontWeight={600} style={mono} stroke="#0b0f16" strokeWidth={3.5} paintOrder="stroke" fill="#e6edf3"><tspan fill={on ? color : "#e6edf3"}>{(hide ? "." : "") + head}</tspan><tspan>{parts[3]}</tspan></text>; };
const roomsTold = [
  "Un'azienda piccola: sette macchine in tre stanze, e un **router**. Dentro una stanza le macchine sono collegate fra loro da uno switch, oppure dal Wi-Fi. Per andare da una stanza all'altra si passa dal router.",
  "Il punto in cui un cavo entra in una macchina si chiama **interfaccia**. Un computer di solito ne ha una sola. Il router tre: una per ogni cavo.",
  "Gli indirizzi non sono delle macchine, sono delle **interfacce**. Quindi il router ne ha tre, uno per porta. Gli altri uno a testa.",
  "Guarda una stanza alla volta. I primi tre numeri sono **uguali per tutti**, e vale anche per la porta del router che dà su quella stanza. Cambia solo l'ultimo.",
  "Adesso stacca tutti i cavi dalle macchine. Restano tre pezzi di rete isolati: sono le tre **subnet**. Ognuna prende il nome dalla parte in comune, per esempio `223.1.1.0/24`.",
];
function Rooms() {
  return (
    <Story frames={roomsTold} ms={900}>
      {(t, i) => (
        <Scene h={(w) => (w < 760 ? 520 : 420)} label={roomsTold[i].replace(/[*`]/g, "")}>
          {(w) => {
            const n = w < 760;
            const cut = clamp(t - 3), gap = 20 * ease(cut), addr = t >= 1.5, same = t >= 2.5, face = clamp(t), g = n ? 6 : 16, rw = n ? w - 46 : (w - 2 * g) / 3, rh = n ? 124 : 214, room = (k) => (n ? [40, 4 + k * (rh + 8)] : [k * (rw + g), 4]);
            const pw = n ? w - 8 : 460, px = w / 2, py = n ? 508 : 408, ph = n ? 62 : 74, port = (k) => px + (k - 1) * (n ? 112 : 146), portY = py - ph + (n ? 24 : 28);
            return (
              <>
                {ROOMS.map((r, k) => {
                  const [x, y] = room(k), fy = y + rh - (n ? 30 : 46), sx = n ? x + 34 : x + rw / 2, sy = y + (n ? 80 : 70), up = r.hosts.length === 3 ? sx + 46 : sx, from = (j) => (r.hosts.length === 3 ? [-40, -6, 52][j] : (j - 0.5) * 44), at = r.hosts.map((_, j) => (n ? x + 62 + ((j + 0.5) * (rw - 66)) / r.hosts.length : x + ((j + 0.5) * rw) / r.hosts.length)), s = n ? 0.74 : 1;
                  return (
                    <g key={r.name}>
                      <rect x={x} y={y} width={rw} height={rh} rx={6} fill="#121a26" stroke={cut > 0.5 ? r.color : "#2f3b4b"} strokeWidth={cut > 0.5 ? 2.2 : 1} />{cut > 0 && <rect x={x} y={y} width={rw} height={rh} rx={6} fill={r.color} opacity={0.1 * cut} />}
                      <text x={x + 10} y={y + 20} fontSize={14} fontWeight={600} fill="#c9d1d9">{r.name}</text>{cut > 0.5 && <text x={x + rw - 10} y={y + 20} textAnchor="end" fontSize={n ? 13.5 : 15} fontWeight={700} fill={r.color} style={mono}>{r.net}</text>}
                      <Desk x={n ? x + 64 + (rw - 66) / 2 : x + rw / 2} y={fy} w={n ? rw - 76 : rw - 24} h={n ? 12 : 24} />
                      {r.hosts.map(([kind], j) => { const ty = fy - TOP[kind] * s - 2 - gap; return r.wifi ? <path key={j} d={`M${sx + (n ? 16 : (j ? 22 : -22))} ${sy - (n ? 10 : 4)}Q${(sx + at[j]) / 2} ${(sy + ty) / 2 - 16} ${at[j]} ${ty}`} fill="none" stroke={r.color} strokeWidth={2} strokeDasharray="2 6" strokeLinecap="round" opacity={1 - cut * 0.6} /> : <g key={j}><Cable points={n ? [[sx - 14 + j * 8, sy - 8], [sx - 14 + j * 8, y + 44 - j * 6], [at[j], y + 44 - j * 6], [at[j], Math.max(y + 45 - j * 6, ty - 8)]] : [[sx + from(j), sy - 6], [at[j], ty - 10]]} w={n ? 3 : 4} color={r.color} lit={!cut} /><Plug x={at[j]} y={ty + 1} color={r.color} s={n ? 0.7 : 0.9} /></g>; })}
                      {n ? <Cable points={[[sx, sy], [sx, sy + 14], [10 + k * 10, sy + 14], [10 + k * 10, py - ph - 16 - k * 9], [port(k), py - ph - 16 - k * 9], [port(k), portY - gap - 10]]} w={4} color={r.color} lit={!cut} /> : <Cable points={[[up, sy], [up, 262], [port(k), 284], [port(k), portY - gap - 10]]} w={5} color={r.color} lit={!cut} />}
                      {r.wifi ? <HomeRouter x={sx} y={sy + 2} w={n ? 38 : 56} waves={!cut} /> : <Switch x={sx} y={sy + 2} w={n ? 52 : 108} h={n ? 20 : 26} color={r.color} />}
                      {r.hosts.map(([kind, a], j) => { const ty = fy - TOP[kind] * s - 2; return <g key={a}><Thing kind={kind} x={at[j]} y={fy} s={s} />{i >= 1 && <circle cx={at[j]} cy={ty} r={5 + 3 * (i === 1 ? face : 0)} fill="none" stroke="#fff" strokeWidth={2} opacity={i === 1 ? face : 0.7} />}{addr && <Addr x={at[j]} y={fy + (n ? 24 : 38)} a={a} color={r.color} on={same} size={n ? 13 : 14} hide={0} />}</g>; })}
                    </g>
                  );
                })}
                <Shadow x={px} y={py + 4} w={pw * 1.04} /><rect x={px - pw / 2} y={py - ph} width={pw} height={ph} rx={5} fill="url(#k-steel)" stroke="#59636f" />
                <text x={px - pw / 2 + 10} y={py - ph + (n ? 17 : 20)} fontSize={14} fontWeight={600} fill="#e6edf3">router</text>
                {ROOMS.map((r, k) => <g key={r.port}><rect x={port(k) - 17} y={portY - 4} width={34} height={20} rx={2} fill="#07090d" stroke="#8b949e" /><Plug x={port(k)} y={portY + 5 - gap * 1.2} color={r.color} />{i >= 1 && <circle cx={port(k)} cy={portY + 5} r={12 + 4 * (i === 1 ? face : 0)} fill="none" stroke="#fff" strokeWidth={2} opacity={i === 1 ? face : 0.7} />}{addr && <Addr x={port(k)} y={py - (n ? 10 : 12)} a={r.port} color={r.color} on={same} size={n ? 13 : 14} />}</g>)}
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- figura 4.20: tre sedi, sei subnet -----------------------------------------------------------------------------------
export const NETS = [
  { net: "223.1.1.0/24", color: C.client, what: "la sede di Bolzano", ports: ["223.1.1.1", "223.1.1.4", "223.1.1.3"], site: 0 },
  { net: "223.1.2.0/24", color: C.ok, what: "la sede di Trento", ports: ["223.1.2.1", "223.1.2.2", "223.1.2.6"], site: 1 },
  { net: "223.1.3.0/24", color: PINK, what: "la sede di Verona", ports: ["223.1.3.1", "223.1.3.2", "223.1.3.27"], site: 2 },
  { net: "223.1.9.0/24", color: C.cache, what: "il cavo Bolzano–Trento", ports: ["223.1.9.2", "223.1.9.1"] },
  { net: "223.1.8.0/24", color: CYAN, what: "il cavo Trento–Verona", ports: ["223.1.8.1", "223.1.8.0"] },
  { net: "223.1.7.0/24", color: C.server, what: "il cavo Bolzano–Verona", ports: ["223.1.7.0", "223.1.7.1"] },
];
// La ricetta del libro: stacca le interfacce e conta i pezzi che restano. links: coppie di interfacce collegate senza router in mezzo
export function islands(links) {
  const up = {}, find = (x) => (up[x] === undefined || up[x] === x ? x : find(up[x]));
  for (const [a, b] of links) { up[a] ??= a; up[b] ??= b; up[find(a)] = find(b); }
  return new Set(Object.keys(up).map(find)).size;
}
function Sites() {
  const [cut, setCut] = useState("attaccate"), [on, setOn] = useState(0), off = cut === "staccate", N = NETS[on];
  return (
    <>
      <Toggle label="Le interfacce" value={cut} onChange={setCut} options={[["attaccate", "Collegate"], ["staccate", "Staccate"]]} />
      <Scene h={(w) => (w < 760 ? 356 : 372)} label={off ? "Staccate le interfacce restano sei pezzi di rete isolati" : "Tre sedi, ognuna con un router, collegate a due a due da tre cavi interrati"}>
        {(w) => {
          const n = w < 760;
          const X = n ? [58, w / 2, w - 58] : [w * 0.165, w * 0.5, w * 0.835], bw = n ? 106 : 214, gy = n ? 190 : 196, top = n ? 44 : 40, ry = gy + (n ? 60 : 66), rh = n ? 34 : 46, half = n ? 17 : 26, g = off ? (n ? 9 : 16) : 0, low = n ? 322 : 330, dim = (k) => (off && k !== on ? 0.75 : 1), hide = n ? 2 : 0;
          const wires = [[3, [X[0] + half, ry - rh / 2], [X[1] - half, ry - rh / 2]], [4, [X[1] + half, ry - rh / 2], [X[2] - half, ry - rh / 2]]], fs = n ? 13 : 13.5;
          return (
            <>
              <rect x={-20} y={gy} width={w + 40} height={240} fill="#17130f" /><path d={`M-20 ${gy}H${w + 40}`} stroke="#5b4a35" strokeWidth={3} />
              {Array.from({ length: n ? 14 : 34 }, (_, i) => <ellipse key={i} cx={(i * 137) % (w + 20)} cy={gy + 22 + ((i * 61) % (n ? 140 : 150))} rx={3 + (i % 3) * 2} ry={2 + (i % 2)} fill="#2b2218" />)}
              {off && [[0, 1, 2], [3, 4], [5]].flat().map((k) => k < 3 ? <rect key={k} x={X[k] - bw / 2 - 4} y={top - 4} width={bw + 8} height={gy - top + 2} rx={8} fill={NETS[k].color} opacity={k === on ? 0.34 : 0.14} /> : k < 5 ? <path key={k} d={`M${wires[k - 3][1][0] + g} ${wires[k - 3][1][1]}H${wires[k - 3][2][0] - g}`} stroke={NETS[k].color} strokeWidth={26} strokeLinecap="round" opacity={k === on ? 0.4 : 0.16} /> : <path key={k} d={`M${X[0]} ${ry + g + 8}V${low}H${X[2]}V${ry + g + 8}`} fill="none" stroke={NETS[k].color} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" opacity={k === on ? 0.4 : 0.16} />)}
              {["Bolzano", "Trento", "Verona"].map((name, k) => {
                const x = X[k], net = NETS[k], hx = [x - bw * 0.24, x + bw * 0.24], fy = gy - (n ? 40 : 34), sy = top + (n ? 48 : 50);
                return (
                  <g key={name} opacity={dim(k)}>
                    <rect x={x - bw / 2} y={top} width={bw} height={gy - top} fill="#121a26" stroke={off ? net.color : "#3a4759"} strokeWidth={off && k === on ? 2.4 : 1.2} /><polygon points={`${x - bw / 2 - 8},${top} ${x},${top - (n ? 24 : 30)} ${x + bw / 2 + 8},${top}`} fill="#3c4756" /><text x={x} y={top - 6} textAnchor="middle" fontSize={13.5} fontWeight={600} fill="#e6edf3">{name}</text>
                    {hx.map((h, j) => <g key={j}><Cable points={[[x + (j ? 10 : -10), sy], [h, fy - (n ? 26 : 38) - g]]} w={3.5} color={net.color} lit={!off} /><Plug x={h} y={fy - (n ? 25 : 37) - g} color={net.color} s={0.7} /></g>)}
                    <Cable points={[[x, sy], [x, ry - rh - 4 - g]]} w={4} color={net.color} lit={!off} /><Plug x={x} y={ry - rh - g} color={net.color} s={0.8} />
                    <Switch x={x} y={sy + 2} w={n ? 52 : 84} h={20} color={net.color} /><Desk x={x} y={fy} w={bw - 2} h={gy - fy} />
                    {hx.map((h, j) => <g key={j}><Laptop x={h} y={fy} w={n ? 34 : 52}>{(a, b) => <rect width={a} height={b} fill="#10233b" />}</Laptop><Addr x={h} y={fy + (n ? 27 : 25)} a={net.ports[j]} color={net.color} on={off} size={fs} hide={hide} /></g>)}
                    <rect x={x - (n ? 30 : 48)} y={gy + 1} width={n ? 60 : 96} height={ry - gy + 4} fill="#0f141c" stroke="#3a4350" /><Router x={x} y={ry} h={rh} seed={k + 1} />
                    <Addr x={n ? (k === 2 ? x - 8 : x + 10) : x + 30} y={gy + 17} a={net.ports[2]} color={net.color} on={off} size={fs} anchor={n && k === 2 ? "end" : "start"} hide={hide} />
                  </g>
                );
              })}
              {wires.map(([k, a, b]) => <g key={k} opacity={dim(k)}><Cable points={[[a[0] + g + 6, a[1]], [b[0] - g - 6, b[1]]]} w={n ? 4 : 6} color={NETS[k].color} lit={!off} /><Plug x={a[0] + g} y={a[1]} dir="left" color={NETS[k].color} s={n ? 0.6 : 0.8} /><Plug x={b[0] - g} y={b[1]} dir="right" color={NETS[k].color} s={n ? 0.6 : 0.8} /><Addr x={a[0] + (n ? 4 : 30)} y={a[1] + (n ? 24 : 28)} a={NETS[k].ports[0]} color={NETS[k].color} on={off} size={fs} anchor="start" hide={hide} /><Addr x={b[0] - (n ? 4 : 30)} y={b[1] + (n ? 24 : 28)} a={NETS[k].ports[1]} color={NETS[k].color} on={off} size={fs} anchor="end" hide={hide} /></g>)}
              <g opacity={dim(5)}><Cable points={[[X[0], ry + g + 6], [X[0], low], [X[2], low], [X[2], ry + g + 6]]} w={n ? 4 : 6} color={NETS[5].color} lit={!off} /><Plug x={X[0]} y={ry + g} dir="up" color={NETS[5].color} s={n ? 0.6 : 0.8} /><Plug x={X[2]} y={ry + g} dir="up" color={NETS[5].color} s={n ? 0.6 : 0.8} /><Addr x={X[0] + 14} y={low - 12} a={NETS[5].ports[0]} color={NETS[5].color} on={off} size={fs} anchor="start" hide={hide} /><Addr x={X[2] - 14} y={low - 12} a={NETS[5].ports[1]} color={NETS[5].color} on={off} size={fs} anchor="end" hide={hide} /></g>
            </>
          );
        }}
      </Scene>
      {off ? <div className="nets" role="group" aria-label="Le sei subnet">{NETS.map((x, k) => <button key={x.net} className="btn" style={{ "--c": x.color }} aria-pressed={k === on} onClick={() => setOn(k)}>{x.net}</button>)}</div> : <Hint>Quante subnet vedi? Fai la tua ipotesi, poi stacca le interfacce.</Hint>}
      {off && <p className="now"><Inline text={`**${N.net}** è ${N.what}. Interfacce: ${N.ports.slice(0, -1).join(", ")} e ${N.ports.at(-1)}.`} /></p>}
    </>
  );
}

// ---- CIDR: la piastra sulle levette --------------------------------------------------------------------------------------------
export const block = (a, x) => { const lo = base(toInt(a), x), n = size(x); return { first: toStr(lo), last: toStr(lo + n - 1), n, mask: mask(x) }; };
function Prefix() {
  const [x, setX] = useState(21), [y, setY] = useState(24), [r, setR] = useState(0), sub = Math.max(x, y), b = block("200.23.16.0", x), lo = toInt(b.first), ip = toStr(lo + Math.floor(((r * 0.61803) % 1) * b.n)), s = bin(toInt(ip)), nets = 2 ** (sub - x);
  const tone = (i) => (i < x ? "#cbd5e1" : i < sub ? C.cache : C.ok);
  return (
    <>
      <Slider label="Prefisso dell'organizzazione" min={16} max={28} value={x} onChange={setX} show={`/${x}`} />
      <Slider label="Subnet interne" min={x} max={30} value={sub} onChange={setY} show={`/${sub}`} />
      <Scene h={(w, n) => (n ? 296 : 186)} label={`L'indirizzo ${ip}: i primi ${x} bit sono fissi`}>
        {(w, n) => {
          const per = n ? 8 : 32, g = n ? (w - 60) / 8 : (w - 50) / 32, h = n ? 44 : 60, rows = n ? 4 : 1, X0 = n ? 6 : 8, rowY = (k) => (n ? 14 + k * 62 : 60), at = (i) => X0 + 4 + (i % per) * g + (n ? 0 : Math.floor(i / 8) * 10);
          const plate = Array.from({ length: n ? 4 : 1 }, (_, k) => [k, Math.max(0, Math.min(per, x - k * per))]).filter(([, c]) => c > 0);
          return (
            <>
              {[0, 1, 2, 3].map((k) => <g key={k}><Dip x={n ? X0 : X0 + k * (8 * g + 10)} y={rowY(n ? k : 0)} bits={s.slice(k * 8, k * 8 + 8)} g={g} h={h} tone={tone} from={k * 8} /><text x={n ? w - 6 : X0 + k * (8 * g + 10) + 4 * g} y={n ? rowY(k) + 29 : rowY(0) + h + 28} textAnchor={n ? "end" : "middle"} fontSize={n ? 15 : 18} fontWeight={700} fill="#e6edf3" style={mono}>{ip.split(".")[k]}</text></g>)}
              {plate.map(([k, c]) => { const l = at(k * per) - 4, r2 = at(k * per + c - 1) + g, yy = rowY(k) - 7; return <g key={k}><rect x={l + 2} y={yy + 4} width={r2 - l} height={h + 14} rx={4} fill="#000" opacity={0.4} /><rect x={l} y={yy} width={r2 - l} height={h + 14} rx={4} fill="url(#k-steel)" stroke="#c3cbd5" />{[[l + 7, yy + 7], [r2 - 7, yy + 7], [l + 7, yy + h + 7], [r2 - 7, yy + h + 7]].map(([a, d], q) => <g key={q}><circle cx={a} cy={d} r={3.2} fill="#aeb7c2" stroke="#2b323c" strokeWidth={0.7} /><path d={`M${a - 2} ${d - 1.4}l4 2.8`} stroke="#2b323c" strokeWidth={1} /></g>)}
                {[...s.slice(k * per, k * per + c)].map((v, i) => <text key={i} x={at(k * per + i) + g / 2} y={rowY(k) + h / 2 + 5} textAnchor="middle" fontSize={n ? 16 : 15} fontWeight={700} fill="#dbe3ec" style={mono}>{v}</text>)}</g>; })}
              {!n && <><Label x={(at(0) + at(x - 1) + g) / 2} y={36} bold color="#c3cbd5">{`prefisso: ${x} bit`}</Label>{sub > x && <Label x={(at(x) + at(sub - 1) + g) / 2} y={36} bold color="#fcd34d">{sub - x > 3 ? `subnet: ${sub - x} bit` : "subnet"}</Label>}{sub < 32 && <Label x={(at(sub) + at(31) + g) / 2} y={36} bold color="#6ee7b7">{32 - sub > 3 ? `host: ${32 - sub} bit` : "host"}</Label>}</>}
              {n && <><Label x={14} y={280} anchor="start" bold color="#c3cbd5">{`prefisso ${x} bit`}</Label>{sub > x && <Label x={w / 2 - 6} y={280} bold color="#fcd34d">{`subnet ${sub - x}`}</Label>}<Label x={w - 8} y={280} anchor="end" bold color="#6ee7b7">{`host ${32 - sub} bit`}</Label></>}
            </>
          );
        }}
      </Scene>
      <div className="controls" style={{ marginTop: 14 }}><button className="btn" onClick={() => setR(r + 1)}>Un altro indirizzo del blocco</button></div>
      <Trace>{`blocco        ${b.first}/${x}\nmaschera      ${b.mask}\nva da         ${b.first}\na             ${b.last}`}</Trace>
      <Stats items={[[num(b.n), "indirizzi nel blocco"], [num(nets), "subnet dentro", C.cache], [num(size(sub)), "indirizzi per subnet", C.ok]]} />
      <Hint>Un router lontano guarda solo i bit sotto la piastra. Quelli gialli contano appena si entra, quelli verdi solo nell'ultima stanza.</Hint>
    </>
  );
}

// ---- prima di CIDR: tre taglie sole ------------------------------------------------------------------------------------------------
export const fits = (hosts, x) => size(x) - 2 >= hosts;
export function choices(hosts) {
  const cls = fits(hosts, 24) ? ["C", 24] : fits(hosts, 16) ? ["B", 16] : ["A", 8], x = Array.from({ length: 23 }, (_, i) => 30 - i).find((v) => fits(hosts, v));
  return { cls: cls[0], clsX: cls[1], x, wasteCls: size(cls[1]) - 2 - hosts, wasteCidr: size(x) - 2 - hosts };
}
const HOSTS = [100, 200, 400, 500, 1000, 2000, 4000, 8000, 16000, 32000, 60000];
// Un palazzo di 256 finestre: ogni finestra è un /24. lit: quante hanno qualcuno, own: quante sono dell'azienda
const Block256 = ({ x, y, g, own, lit, color }) => { const w = 16 * g + 12; return <g><Shadow x={x + w / 2} y={y + 3} w={w * 1.1} /><rect x={x} y={y - 16 * g - 14} width={w} height={16 * g + 14} rx={3} fill="#1b2430" stroke="#4b5665" /><rect x={x - 4} y={y - 16 * g - 20} width={w + 8} height={7} rx={2} fill="#3c4756" />{Array.from({ length: 256 }, (_, i) => { const cx = x + 6 + (i % 16) * g, cy = y - 8 - (Math.floor(i / 16) + 1) * g; return <rect key={i} x={cx + g * 0.18} y={cy + g * 0.14} width={g * 0.64} height={g * 0.7} fill={i < lit ? "#ffe6a3" : i < own ? "#3a1d22" : "#0d131b"} stroke={i < own ? (i < lit ? "#facc15" : color) : "#26303d"} strokeWidth={i < own ? 0.9 : 0.5} />; })}</g>; };
function Classes() {
  const [k, setK] = useState(5), hosts = HOSTS[k], c = choices(hosts), used = Math.max(1, Math.ceil(hosts / 254)), cidrOwn = Math.max(1, size(c.x) / 256);
  return (
    <>
      <Slider label="Computer dell'azienda" min={0} max={HOSTS.length - 1} value={k} onChange={setK} show={num(hosts)} />
      <Scene h={(w, n) => (n ? 664 : 366)} label={`Con le classi l'azienda prende una classe ${c.cls} e spreca ${c.wasteCls} indirizzi. Con CIDR prende un /${c.x} e ne spreca ${c.wasteCidr}`}>
        {(w, n) => {
          const g = n ? 14 : 15.4, bw = 16 * g + 12, one = (x, y, title, sub, own, waste, color) => <g><Block256 x={x} y={y} g={g} own={Math.min(256, own)} lit={Math.min(used, own)} color={color} /><Label x={x + bw / 2} y={y - 16 * g - 46} bold size={15} color="#e6edf3">{title}</Label><Label x={x + bw / 2} y={y - 16 * g - 28} color="#8b949e">{sub}</Label><Label x={x + bw / 2} y={y + 24} bold size={15} color={color}>{`${num(waste)} sprecati`}</Label></g>;
          const ax = n ? (w - bw) / 2 : w * 0.27 - bw / 2, ay = n ? 290 : 326, bx = n ? (w - bw) / 2 : w * 0.73 - bw / 2, by = n ? 630 : 326;
          return <>{one(ax, ay, `con le classi: ${c.cls}, cioè /${c.clsX}`, `${num(size(c.clsX) - 2)} posti`, size(c.clsX) / 256, c.wasteCls, C.bad)}{one(bx, by, `con CIDR: /${c.x}`, `${num(size(c.x) - 2)} posti`, cidrOwn, c.wasteCidr, C.ok)}{!n && <><Person x={w / 2 - 14} y={326} h={62} shirt="#8a6d1f" /><Label x={w / 2} y={350} color="#c9d1d9">{`${num(hosts)} computer`}</Label></>}</>;
        }}
      </Scene>
      <Hint>{`Ogni palazzo ha 256 finestre, e una finestra vale 256 indirizzi. Accese: quelle che servono. Bordo rosso: assegnate all'azienda e vuote, nessun altro può usarle.`}</Hint>
    </>
  );
}

export const scenes = { levette: Bits, interfacce: () => <><Defs3 /><Rooms /></>, isole: () => <><Defs3 /><Sites /></>, prefisso: Prefix, classi: () => <><Defs3 /><Classes /></> };

export const checks = [
  { name: "193.32.216.9 in binario", got: () => bin(toInt("193.32.216.9")).match(/.{8}/g).join(" "), want: "11000001 00100000 11011000 00001001" },
  { name: "ogni stanza sta tutta nella sua subnet, porta del router compresa", got: () => ROOMS.every((r) => [...r.hosts.map((h) => h[1]), r.port].every((a) => base(toInt(a), 24) === cidr(r.net)[0])), want: true },
  { name: "tre stanze, tre isole", got: () => islands(ROOMS.flatMap((r) => r.hosts.map((h) => [h[1], r.port]))), want: 3 },
  { name: "figura 4.20: sei isole", got: () => islands(NETS.flatMap((n) => n.ports.slice(1).map((p) => [n.ports[0], p]))), want: 6 },
  { name: "ogni interfaccia di 4.20 sta nella sua subnet", got: () => NETS.every((n) => n.ports.every((p) => base(toInt(p), 24) === cidr(n.net)[0])), want: true },
  { name: "/21 lascia 11 bit, cioè 2048 indirizzi e 8 subnet /24", got: () => [32 - 21, size(21), size(21) / size(24)], want: [11, 2048, 8] },
  { name: "classe C 254, classe B 65.534", got: () => [size(24) - 2, size(16) - 2], want: [254, 65534] },
  { name: "2.000 host: classe B, oltre 63.000 sprecati; con CIDR /21", got: () => { const c = choices(2000); return [c.cls, c.wasteCls, c.x, c.wasteCidr]; }, want: ["B", 63534, 21, 46] },
  { name: "circa 4 miliardi di indirizzi", got: () => size(0), want: 4294967296 },
];

export const style = `
.tut .dips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:16px 0}
.tut .dip{padding:8px 8px 6px;border-radius:7px;background:linear-gradient(#2459e0,#1a45b8);box-shadow:0 4px 10px #0008,inset 0 1px 0 #ffffff44}.tut .dip[data-on]{outline:2px solid #9cc9ff;outline-offset:2px}
.tut .dip .levers{display:grid;grid-template-columns:repeat(8,minmax(0,1fr))}.tut .dip button{display:grid;justify-items:center;gap:4px;min-height:40px;padding:2px 0;border:0;background:none;color:#fff;cursor:pointer;font:inherit}
.tut .dip small{font-size:13px;line-height:1.2;color:#dbe7ff;font-family:"JetBrains Mono",monospace;letter-spacing:-.06em}.tut .dip i{position:relative;width:62%;max-width:19px;height:42px;border-radius:3px;background:#0a1f57;box-shadow:inset 0 1px 4px #000a}.tut .dip i:after{content:"";position:absolute;left:2px;right:2px;top:21px;height:19px;border-radius:2px;background:linear-gradient(#fff,#cbd5e1);transition:top .15s}.tut .dip [aria-checked=true] i:after{top:2px}
.tut .dip b{font:600 14px "JetBrains Mono",monospace}.tut .dip button:hover i{outline:1px solid #fff8}.tut .dip output{display:block;margin-top:4px;border-top:1px solid #ffffff3a;padding-top:4px;text-align:center;font:700 20px "JetBrains Mono",monospace;color:#fff}
@media(max-width:900px){.tut .dips{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:620px){.tut .dips{grid-template-columns:minmax(0,1fr);gap:12px}.tut .dip{display:grid;grid-template-columns:minmax(0,1fr) 58px;align-items:center}.tut .dip output{border-top:0;border-left:1px solid #ffffff3a}}
.tut .nets{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.tut .nets .btn{border-left:4px solid var(--c);font-family:"JetBrains Mono",monospace;font-size:14px}
`;

const P2 = "4.3.2 Gli indirizzi";
export const lessons = [
  {
    id: "4.3.2", n: "4.3.2", part: P2, title: "Gli indirizzi IPv4", subtitle: "Di chi è un indirizzo, e che cos'è una subnet", pages: "4–7",
    open: `Ogni datagramma porta scritto dove deve andare: 32 bit, quattro numeri separati da punti. Li hai visti mille volte, in un log o in un file di configurazione, e sembrano targhe assegnate a caso. **Non lo sono.** Dentro quei numeri c'è anche in quale rete sta la macchina, ed è l'unico motivo per cui un router la trova fra miliardi. Per imparare a leggerli si parte da una domanda che sembra sciocca: di **chi** è, un indirizzo IP?`,
    blocks: [
      { type: "text", ref: "4.3.2", title: "Il confine fra la macchina e il cavo", body: `La risposta spontanea è «del computer». Quasi. Un computer di solito è attaccato alla rete con **un collegamento solo**, e tutto quello che spedisce esce da lì. Il punto di confine fra la macchina e il collegamento si chiama **interfaccia**.

Un router per mestiere prende un datagramma da un cavo e lo rimette su un altro. Quindi di interfacce ne ha **almeno due**, una per cavo. IP assegna un indirizzo a **ogni interfaccia**, non a ogni macchina. È una distinzione da poco finché guardi un portatile. Diventa essenziale appena guardi un router.` },
      { type: "text", title: "Trentadue bit", body: `Un indirizzo è lungo **32 bit**, cioè 4 byte. Le combinazioni sono 2³², **circa 4 miliardi**. Nessuno vuole leggere file di zeri e uni, quindi si scrive in **notazione decimale puntata**: ogni byte diventa un numero da 0 a 255, e fra uno e l'altro si mette un punto.` },
      { type: "scene", id: "levette", title: "Un indirizzo è un pannello di levette", intro: "Tocca una levetta: su vale 1, giù vale 0. Il numero in fondo è la somma di quelle alzate. L'indirizzo di partenza è l'esempio del libro." },
      { type: "text", title: "Non si scelgono a piacere", body: `Su Internet ogni interfaccia deve avere un indirizzo **unico al mondo**. Fanno eccezione quelle nascoste dietro un NAT, di cui parliamo in [4.3.3](#4.3.3).

Essere unico però non basta. Una parte dell'indirizzo è **obbligata**: dipende dal pezzo di rete a cui l'interfaccia è attaccata. Per vedere come, entriamo in una piccola azienda.` },
      { type: "scene", id: "interfacce", fig: ["4.18", "4.19"], title: "Sette computer, tre stanze, un router", intro: "Vai avanti un passo alla volta.", caption: "Gli indirizzi sono quelli delle figure 4.18 e 4.19 del libro." },
      { type: "text", title: "La subnet", body: `Un gruppo di interfacce che si raggiungono **senza passare da un router** forma una **subnet**, o sottorete. (Il libro avverte che la troverai chiamata anche *rete IP*, o soltanto *rete*.) In mezzo può esserci uno switch Ethernet oppure un access point Wi-Fi. Quelli non contano, perché non sono router: come funzionano dentro lo raccontano i capitoli 6 e 7.

Anche la subnet ha un indirizzo suo: \`223.1.1.0/24\`. Il \`/24\` si chiama **subnet mask**, maschera, e dice **quanti bit**, contando da sinistra, sono in comune. Qui sono 24, cioè i primi tre numeri. Se domani in Ufficio arriva un computer nuovo, il suo indirizzo dovrà per forza cominciare con 223.1.1.` },
      { type: "text", title: "La ricetta per trovarle", body: `Una subnet non ha bisogno di computer. Due router uniti da un cavo ne formano una anche loro, con due interfacce in tutto. Come fai allora a non dimenticarne nessuna? Il libro dà una ricetta: **stacca ogni interfaccia dalla sua macchina**. La rete si spezza in isole, e ogni isola è una subnet.` },
      { type: "scene", id: "isole", fig: "4.20", title: "Quante subnet ci sono?", intro: "La stessa azienda è cresciuta: tre sedi, tre router, e tre cavi che li uniscono a due a due.", caption: "Il libro disegna la stessa rete, con gli stessi indirizzi, nella figura 4.20. Sul telefono gli indirizzi sono abbreviati: cominciano tutti con 223.1." },
      { type: "text", title: "Perché si assomigliano tutte", body: `Ogni azienda con più sedi ha molte subnet, e dentro ciascuna la parte iniziale è la stessa per tutti. In teoria due subnet della stessa azienda potrebbero avere indirizzi lontanissimi fra loro. In pratica si somigliano: qui cominciano tutte e sei con 223.1. Non è ordine per l'ordine. È quello che permette a Internet di funzionare, e gli dedichiamo la [prossima lezione](#4.3.2b).` },
      { type: "work", body: "Che l'indirizzo sia dell'interfaccia lo vedi ogni volta che avvii un server. Ascoltare su `0.0.0.0` vuol dire «su tutte le mie interfacce». Ascoltare su `127.0.0.1` vuol dire solo su quella interna, che risponde a chi sta sulla stessa macchina. È la causa più comune di un container che gira ma da fuori non risponde." },
      { type: "check", id: "c-interfaccia", q: "Un portatile è collegato alla rete sia con il cavo sia con il Wi-Fi, tutti e due accesi. Quanti indirizzi IPv4 ha?", answer: 1, options: [
        ["Uno, perché è un computer solo", "L'indirizzo non è del computer. Ogni interfaccia ha il suo, e qui le interfacce sono due."],
        ["Due, uno per ogni interfaccia", "La scheda di rete e la scheda Wi-Fi sono due confini diversi con la rete. Sono distinte anche se la subnet è la stessa."],
        ["Nessuno finché non sceglie quale usare", "Le due interfacce ricevono l'indirizzo appena si collegano. La scelta di quale usare viene dopo, datagramma per datagramma."]] },
      { type: "check", id: "c-isole", q: "Due router sono uniti da un cavo. Ognuno ha poi uno switch con attaccati 20 computer. Quante subnet ci sono?", answer: 2, options: [
        ["2, una per switch", "Hai contato i due gruppi di computer. Stacca anche i due capi del cavo fra i router: resta un'isola in più."],
        ["40, una per computer", "I computer attaccati allo stesso switch si raggiungono senza router: stanno tutti nella stessa subnet."],
        ["3", "I due gruppi di computer, più il cavo fra i due router: anche quello è una rete senza router in mezzo, con due sole interfacce."],
        ["1, perché sono tutti collegati", "Sono collegati, ma attraverso i router. Una subnet finisce dove ne comincia uno."]] },
    ],
    recap: ["L'indirizzo è dell'interfaccia. Un router ne ha tanti quanti sono i suoi cavi.", "32 bit, scritti come quattro numeri da 0 a 255.", "Una subnet è un'isola: le interfacce che si raggiungono senza router.", "Chi sta nella stessa subnet ha gli stessi bit iniziali, e la maschera dice quanti."],
    words: [["Interfaccia", "Il confine fra una macchina e un collegamento. È lei ad avere l'indirizzo."], ["Notazione decimale puntata", "Il modo di scrivere i 32 bit come quattro numeri: 193.32.216.9."], ["Subnet", "Le interfacce che si raggiungono senza attraversare un router."], ["Subnet mask", "Quanti bit iniziali sono comuni a tutta la subnet: /24, oppure scritto 255.255.255.0."], ["Switch", "L'apparecchio che collega fra loro le macchine di una stessa subnet, via cavo."]],
  },
  {
    id: "4.3.2b", n: "4.3.2", part: P2, title: "CIDR e il prefisso", subtitle: "Perché al resto del mondo bastano i primi bit", pages: "7–9",
    open: `Un router nel mezzo di Internet inoltra datagrammi per miliardi di destinazioni. Se la sua tabella avesse una riga per ognuna, sarebbe enorme e lentissima da consultare. Invece funziona, e il trucco è lo stesso del telefono. Da Palermo chiami un ufficio di Bolzano: alla rete, per portare la chiamata dalla parte giusta, basta lo **0471**. Del resto del numero si occupa Bolzano. Anche un indirizzo IP ha un **prefisso**. Tutto sta nel decidere quanto dev'essere lungo.`,
    blocks: [
      { type: "text", ref: "4.3.2", title: "a.b.c.d/x", body: `La regola con cui si distribuiscono gli indirizzi si chiama **CIDR** (*Classless Interdomain Routing*, e si pronuncia come *cider*, il sidro). Prende l'idea della subnet e la allarga a Internet intera. Un blocco di indirizzi si scrive **a.b.c.d/x**: la *x* dice quanti bit, da sinistra, formano la prima parte. Quei bit sono il **prefisso**.

Un'organizzazione riceve un blocco di indirizzi **tutti di fila**, quindi con lo stesso prefisso, e li distribuisce fra le sue macchine.` },
      { type: "text", title: "Fuori e dentro", body: `Il prefisso divide il mondo in due.

**Fuori** dall'organizzazione, i router guardano solo i primi x bit. Una riga sola nella tabella, a.b.c.d/x, basta per mandare da quella parte **qualunque** datagramma diretto lì. Così le tabelle restano piccole.

**Dentro** contano gli altri 32 − x bit: sono quelli che distinguono una macchina dall'altra. Possono essere divisi ancora. Con un /21 ne restano 11. L'organizzazione può usarne tre per numerare le sue subnet, che diventano dei /24, e gli ultimi otto per le macchine. A chi sta fuori non deve nemmeno dirlo.` },
      { type: "scene", id: "prefisso", title: "Le levette sotto la piastra", intro: "La piastra d'acciaio copre i bit che l'organizzazione ha ricevuto e non può cambiare. Le altre levette sono sue. Sposta i due cursori." },
      { type: "check", id: "c-blocco", q: "L'indirizzo 172.31.40.7 fa parte del blocco 172.31.32.0/20?", answer: 2, options: [
        ["No, perché 40 è diverso da 32", "Il terzo numero non è tutto prefisso. Un /20 ne fissa solo i primi 4 bit, e gli altri 4 sono liberi."],
        ["No: un /20 contiene solo indirizzi che cominciano con 172.31.32", "Quello è un /24. Un /20 ne tiene insieme sedici: da 172.31.32 a 172.31.47."],
        ["Sì, il blocco va da 172.31.32.0 a 172.31.47.255", "32 è 0010 0000 e 40 è 0010 1000. I primi quattro bit coincidono, e il /20 guarda solo quelli."],
        ["Dipende dalla maschera del computer", "La maschera qui è già data, ed è il /20 del blocco. Basta confrontare i primi 20 bit."]] },
      { type: "text", title: "Prima di CIDR: tre taglie", body: `Per anni la *x* non si è potuta scegliere. Il prefisso doveva essere lungo **8, 16 o 24 bit**, e le reti si chiamavano di classe **A**, **B** e **C**. È il **classful addressing**: come un negozio di scarpe con tre numeri soli.

Una classe C ha 2⁸ − 2 = **254** posti, perché due dei 256 indirizzi sono riservati. Troppo pochi per molte aziende. Una classe B ne ha **65.534**, troppi per quasi tutte. Un'azienda con **2.000 computer** in una C non ci stava, e riceveva una B. Più di **63.000 indirizzi** restavano vuoti, e nessun altro poteva usarli. Le classi B stavano finendo in fretta, e quelle già assegnate erano mezze deserte.` },
      { type: "scene", id: "classi", title: "La stessa azienda, due palazzi", intro: "Cambia il numero di computer e confronta che cosa le veniva assegnato con le classi e che cosa riceve con CIDR.", caption: "A pagina 9 il libro scrive una volta 65.634 posti: è un refuso, 2¹⁶ − 2 fa 65.534, il numero che usa poche righe dopo." },
      { type: "today", body: "CIDR ha preso il posto delle classi [nel 1993](https://www.rfc-editor.org/rfc/rfc4632), ma le parole sono rimaste. Se un collega dice «una classe C» intende un /24, e niente di più." },
      { type: "work", body: "Quando crei una VPC su AWS scegli proprio una *x*, [da /16 a /28](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html), e poi tagli il blocco in subnet. AWS si tiene cinque indirizzi per ognuna, i primi quattro e l'ultimo: in un /24 ti restano 251 posti. Prima di decidere, controlla che il blocco non si sovrapponga a quelli che già usi, compreso `172.17.0.0/16` di Docker: due reti con gli stessi indirizzi non si possono collegare fra loro." },
      { type: "rule", body: "Fuori conta il prefisso, dentro conta il resto." },
    ],
    recap: ["Un blocco si scrive a.b.c.d/x, e i primi x bit sono il prefisso.", "Ai router lontani basta una riga per tutto il blocco.", "Ogni bit in meno nel prefisso raddoppia gli indirizzi.", "Prima di CIDR c'erano tre taglie: 254, 65.534 o 16 milioni di posti."],
    words: [["CIDR", "Il modo di assegnare gli indirizzi a blocchi, con un prefisso della lunghezza che serve."], ["Prefisso", "I bit iniziali comuni a tutto il blocco, i soli che i router esterni guardano."], ["Classful addressing", "Il sistema di prima, con prefissi di soli 8, 16 o 24 bit (classi A, B, C)."]],
  },
];
