// Sezione 2.4, p. 36-50 del PDF
import { useState } from "react";
import { Anatomy, C, Hint, Inline, Slider, Stats, Stepper, Story, Tick, Toggle, Trace, clamp, num, useStepper } from "base";
import { Cable, Door, FileCard, Flow, Glow, Label, Laptop, Letter, MapView, Phone, Pin, Rack, Scene, Trips, WebPage, along, distance } from "kit";
import { MAPS } from "./maps.js";
import { arcs } from "./world.js";

const P4 = "2.4 Il DNS, la rubrica di Internet", W = MAPS.world;

// ---- models -----------------------------------------------------------------------
export const left = (bytes) => 256 ** (4 - bytes);                          // indirizzi ancora possibili dopo aver letto n byte
export const WEB = ["203.0.113.10", "203.0.113.11", "203.0.113.12"];
export const rotate = (list, n) => list.map((_, i) => list[(i + n) % list.length]);
export const nearest = (from, sites, down = 0) => sites.map((s) => ({ s, km: distance(from, s.slice(2)) })).sort((a, b) => a.km - b.km)[down];
// The messages for one lookup, in the order they travel
export function lookup({ recursive, middle }) {
  const chain = ["root", "tld", ...(middle ? ["mid"] : []), "auth"], m = [["host", "local"]];
  if (recursive) { let at = "local"; for (const x of chain) { m.push([at, x]); at = x; } for (const x of [...chain].reverse().slice(1)) { m.push([at, x]); at = x; } m.push(["root", "local"]); }
  else for (const x of chain) m.push(["local", x], [x, "local"]);
  m.push(["local", "host"]);
  return m.map(([from, to]) => ({ from, to }));
}
// The same trip when the local server remembers. known: names it has already learned
const zone = (n) => n.split(".").slice(-2).join("."), tld = (n) => "." + n.split(".").pop();
const MS = { local: 5, root: 10, tld: 20, auth: 103 };
export const IP = { "www.amazon.com": "198.51.100.10", "aws.amazon.com": "198.51.100.11", "www.netflix.com": "198.51.100.77", "www.wikipedia.org": "192.0.2.44" };
export function ask(name, known = []) {
  const a = known.includes(name), d = a || known.includes(zone(name)), t = d || known.includes(tld(name));
  const m = [{ from: "host", to: "local" }, { from: "local", to: "root", skip: t }, { from: "root", to: "local", skip: t }, { from: "local", to: "tld", skip: d }, { from: "tld", to: "local", skip: d }, { from: "local", to: "auth", skip: a }, { from: "auth", to: "local", skip: a }, { from: "local", to: "host" }];
  const ms = MS.local + (t ? 0 : MS.root) + (d ? 0 : MS.tld) + (a ? 0 : MS.auth);
  return { messages: m, sent: m.filter((x) => !x.skip).length, ms, known: [...new Set([...known, tld(name), zone(name), name])] };
}
// Records of one company: [name, value, type]
export const ZONE = [["impresa.example", "dns1.impresa.example", "NS"], ["dns1.impresa.example", "203.0.113.53", "A"], ["www.impresa.example", "relay1.nord.impresa.example", "CNAME"], ["relay1.nord.impresa.example", "203.0.113.10", "A"], ["impresa.example", "mail.impresa.example", "MX"], ["mail.impresa.example", "203.0.113.25", "A"]];
export function follow(zoneList, name, type) {
  const used = [];
  for (let k = 0; k < 6; k++) {
    let i = zoneList.findIndex(([n, , t]) => n === name && t === type);
    if (i < 0) i = zoneList.findIndex(([n, , t]) => n === name && t === "CNAME");
    if (i < 0) return { used, ip: null };
    used.push(i);
    if (zoneList[i][2] === "A") return { used, ip: zoneList[i][1] };
    name = zoneList[i][1]; type = "A";
  }
  return { used, ip: null };
}
// Share of caches still holding the old record t hours after the change: they were filled at any moment before it
export const stillOld = (ttlHours, t) => Math.max(0, 1 - t / ttlHours);
// How many users out of 100 can't resolve a name. Rough: it only tells "almost nobody" from "many" and "everybody"
export function attack({ target, filter, cache }) {
  if (target === "root") return filter ? 0 : cache ? 2 : 100;
  return cache ? 70 : 100;
}

// ---- 2.4: due modi di chiamare un host ---------------------------------------------------
const OCTETS = [121, 7, 106, 83], LEFT = ["di tutta Internet", "di una rete grande", "di una rete media", "di una rete piccola", "un host solo"];
function Address() {
  const [k, setK] = useState(1);
  return (
    <>
      <Slider label="Byte letti, da sinistra" min={0} max={4} value={k} onChange={setK} />
      <Scene h={(w, n) => (n ? 420 : 246)} label={`Dopo ${k} byte restano ${num(left(k))} indirizzi possibili`}>
        {(w, n) => {
          const s = n ? Math.min(136, w * 0.42) : Math.min(168, w * 0.19), c = s / 16;
          return OCTETS.map((o, i) => {
            const cx = n ? w * (i % 2 ? 0.74 : 0.26) : w * (0.125 + i * 0.25), t = n ? 40 + Math.floor(i / 2) * 208 : 46, l = cx - s / 2, on = i < k, x = l + (o % 16) * c, y = t + Math.floor(o / 16) * c;
            return (
              <g key={i} opacity={i <= k ? 1 : 0.25}>
                <text x={cx} y={t - 14} textAnchor="middle" fontSize={24} fontWeight={700} fill={on ? "#e6edf3" : "#6e7681"} style={{ fontFamily: '"JetBrains Mono",monospace' }}>{on ? o : "?"}</text>
                <rect x={l} y={t} width={s} height={s} fill={i < k || i === k ? "#13263d" : "#0f1722"} stroke="#36506f" />
                <path d={Array.from({ length: 15 }, (_, j) => `M${l + (j + 1) * c} ${t}v${s}M${l} ${t + (j + 1) * c}h${s}`).join("")} stroke="#24405f" strokeWidth={0.7} />
                {on && <><Glow x={x + c / 2} y={y + c / 2} r={26} color={C.client} /><rect x={x} y={y} width={c} height={c} fill={C.client} />{!n && i < 3 && <path d={`M${x + c} ${y}L${l + s + (w * 0.25 - s)} ${t}M${x + c} ${y + c}L${l + s + (w * 0.25 - s)} ${t + s}`} stroke={C.client} opacity={0.5} />}</>}
                <Label x={cx} y={t + s + 20} color="#8b949e">{["una casella su 256", "poi una su 256", "poi una su 256", "poi l'host"][i]}</Label>
              </g>
            );
          });
        }}
      </Scene>
      <Stats items={[[num(left(k)), `indirizzi possibili: ${LEFT[k]}`, C.client]]} />
    </>
  );
}

// ---- 2.4.1: cinque passi -------------------------------------------------------------------
const stepsTold = [
  "Hai scritto `www.trattoria.example/index.html`. Per mandare la richiesta, il browser ha bisogno dell'indirizzo IP del server. E ancora non ce l'ha.",
  "Il browser toglie dalla URL il nome dell'host e lo passa al **client DNS**, un piccolo programma che gira sul tuo stesso computer.",
  "Il client DNS manda una domanda con quel nome a un server DNS. Usa UDP, verso la porta 53.",
  "Arriva la risposta, con l'indirizzo: `203.0.113.10`.",
  "Il client DNS passa l'indirizzo al browser.",
  "Adesso il browser può aprire una connessione TCP con quell'indirizzo, porta 80, e chiedere la pagina.",
];
const FiveSteps = () => (
  <Story frames={stepsTold}>
    {(t, i) => (
      <Scene h={(w, n) => (n ? 356 : 316)} label="Il browser chiede l'indirizzo al DNS, poi contatta il server web">
        {(w, n) => {
          const bw = n ? w * 0.52 : Math.min(300, w * 0.36), l = n ? 4 : 14, B = [l + bw / 2, 96], D = [l + bw / 2, n ? 262 : 234], dns = [w - (n ? 48 : 120), n ? 336 : 296], web = [w - (n ? 48 : 120), n ? 142 : 134], edge = l + bw;
          const f = clamp(t - i + 1), legs = { 1: [[B[0] - 26, B[1] + 30], [D[0] - 26, D[1] - 28]], 2: [[edge, D[1]], [dns[0] - 40, dns[1] - 60]], 3: [[dns[0] - 40, dns[1] - 60], [edge, D[1]]], 4: [[D[0] + 26, D[1] - 28], [B[0] + 26, B[1] + 30]], 5: [[edge, B[1]], [web[0] - 40, web[1] - 60]] }, p = i ? along(legs[i], f) : null;
          return (
            <>
              <rect x={l} y={28} width={bw} height={n ? 290 : 266} rx={12} fill="#0f1b2b" stroke="#36506f" /><Label x={l + 12} y={50} anchor="start" color="#9cc9ff">Il tuo computer</Label>
              {[[B, "Browser", i >= 4 && f >= 1 ? "203.0.113.10" : i > 4 ? "203.0.113.10" : "indirizzo?"], [D, "Client DNS", i >= 3 && (i > 3 || f >= 1) ? "203.0.113.10" : "—"]].map(([[x, y], name, value]) => <g key={name}><rect x={x - bw * 0.4} y={y - 30} width={bw * 0.8} height={60} rx={8} fill="#1c2d4a" stroke={C.client} /><text x={x} y={y - 7} textAnchor="middle" fontSize={15} fontWeight={700} fill="#e6edf3">{name}</text><text x={x} y={y + 15} textAnchor="middle" fontSize={13} fill={value[0] === "2" ? "#7ee787" : "#8b949e"} style={{ fontFamily: '"JetBrains Mono",monospace' }}>{value}</text></g>)}
              <Cable points={[[edge, D[1]], [dns[0] - 40, dns[1] - 60]]} w={5} color={C.cache} /><Cable points={[[edge, B[1]], [web[0] - 40, web[1] - 60]]} w={5} color={i >= 5 ? C.client : "#4b5665"} />
              <Rack x={dns[0]} y={dns[1]} h={n ? 96 : 118} color={C.cache} /><Rack x={web[0]} y={web[1]} h={n ? 90 : 112} seed={4} />
              <Label x={dns[0]} y={n ? dns[1] + 15 : dns[1] + 16} bold color="#fcd9a0">Server DNS</Label><Label x={web[0]} y={web[1] + 17} bold color="#cbb8ff">{n ? "Server web" : "Server web, 203.0.113.10"}</Label>
              {p && f < 1 && <Letter x={p[0]} y={p[1]} color={i === 3 ? C.cache : C.client} label={{ 1: n ? "nome" : "www.trattoria.example", 2: n ? "UDP 53" : "www.trattoria.example?  UDP 53", 3: "203.0.113.10", 4: "203.0.113.10", 5: n ? "TCP 80" : "TCP, porta 80" }[i]} />}
            </>
          );
        }}
      </Scene>
    )}
  </Story>
);

function Rotation() {
  const [n, setN] = useState(0), s = useStepper(2, { ms: 500 }), list = rotate(WEB, Math.max(0, n - 1)), count = WEB.map((ip) => Array.from({ length: n }, (_, k) => rotate(WEB, k)[0]).filter((x) => x === ip).length), pick = WEB.indexOf(list[0]);
  const come = (k) => { setN((x) => x + k); s.restart(); };
  return (
    <>
      <div className="controls"><button className="btn primary" onClick={() => come(1)}>Arriva un client</button><button className="btn" onClick={() => come(10)}>Ne arrivano 10</button><button className="btn" disabled={!n} onClick={() => setN(0)}>Azzera</button></div>
      <Scene h={(w, n2) => (n2 ? 330 : 292)} label={`Client per server: ${count.join(", ")}`}>
        {(w, nr) => {
          const D = [nr ? w * 0.22 : w * 0.2, nr ? 150 : 150], K = [nr ? w * 0.22 : w * 0.2, nr ? 318 : 278], R = WEB.map((_, i) => [nr ? w - 44 : w * 0.8, (nr ? 98 : 92) + i * (nr ? 104 : 92)]), px = nr ? 6 : D[0] + 64, py = nr ? 164 : 52;
          const a = [K[0] + (nr ? 40 : 70), K[1] - 30], b = [R[pick][0] - (nr ? 26 : 34), R[pick][1] - 34], p = along([a, b], clamp(s.t - 1));
          return (
            <>
              {R.map(([x, y], i) => <g key={i}><Cable points={[a, [x - (nr ? 26 : 34), y - 34]]} w={4} color={n && i === pick ? C.client : "#4b5665"} lit={!!n && i === pick} /><Rack x={x} y={y} h={nr ? 72 : 80} seed={i + 2} /><Label x={x - (nr ? 30 : 44)} y={y - 8} anchor="end" color="#c9d1d9">{nr ? `.${WEB[i].split(".")[3]}` : WEB[i]}</Label><text x={x + (nr ? 0 : 58)} y={nr ? y + 17 : y - 28} textAnchor={nr ? "middle" : "start"} fontSize={nr ? 15 : 26} fontWeight={700} fill="#e6edf3">{count[i]}</text></g>)}
              <Rack x={D[0]} y={D[1]} h={nr ? 96 : 110} color={C.cache} /><Label x={D[0]} y={22} bold color="#fcd9a0">Server DNS</Label><Laptop x={K[0]} y={K[1]} w={nr ? 84 : 126} color={C.client} />
              <g><rect x={px} y={py} width={nr ? 134 : 150} height={78} rx={6} fill="#1a1408" stroke={C.cache} />{list.map((ip, i) => <text key={ip} x={px + 10} y={py + 24 + i * 22} fontSize={nr ? 13 : 14} fontWeight={i ? 400 : 700} fill={i ? "#a08c67" : "#fcd9a0"} style={{ fontFamily: '"JetBrains Mono",monospace' }}>{ip}{i ? "" : " ←"}</text>)}</g>
              {n > 0 && s.t > 1 && s.t < 2 && <Letter x={p[0]} y={p[1]} color={C.client} label="GET" />}
            </>
          );
        }}
      </Scene>
      <Hint>{n ? `Risposta numero ${n}: gli indirizzi sono sempre gli stessi tre, ma in testa c'è un altro. Il client prende il primo.` : "Il nome è uno, i server sono tre. Fai arrivare qualche client e guarda l'ordine della lista."}</Hint>
    </>
  );
}

// ---- 2.4.2: un server solo, o tante copie -------------------------------------------------------
const TOWNS = { milano: "Milano", newyork: "New York", sanpaolo: "San Paolo", johannesburg: "Johannesburg", mumbai: "Mumbai", tokyo: "Tokyo", sydney: "Sydney" };
const bendOf = (a, b) => (a[0] < b[0] ? -0.18 : 0.18);
function WorldPick({ copies }) {
  const [city, setCity] = useState("sydney"), [down, setDown] = useState(false), here = W.lonlat[city];
  const best = copies ? nearest(here, W.sites.kroot, down ? 1 : 0) : null, km = copies ? best.km : distance(here, W.lonlat.newyork), dead = !copies && down, ms = 2 * km / 200;
  return (
    <>
      <Toggle label="Da dove parte la domanda" value={city} onChange={setCity} options={Object.entries(TOWNS)} />
      <Tick checked={down} onChange={setDown}>{copies ? "La copia più vicina si guasta" : "Il server si guasta"}</Tick>
      <MapView map={W} areas={{ Italy: C.client }} label={copies ? `La domanda da ${TOWNS[city]} trova una copia a ${num(km)} km` : `La domanda da ${TOWNS[city]} va a New York, a ${num(km)} km`}>
        {(at, go, w, n, sites) => {
          const a = at(city), b = copies ? sites("kroot")[W.sites.kroot.indexOf(best.s)] : at("newyork"), arc = [a, b], far = Math.hypot(a[0] - b[0], a[1] - b[1]) > 14;
          return (
            <>
              {copies && sites("kroot").map(([x, y], i) => <circle key={i} cx={x} cy={y} r={n ? 2 : 3.4} fill={C.cache} stroke="#0b0f16" strokeWidth={0.8} />)}
              {!copies && <g opacity={dead ? 0.5 : 1}><Rack x={b[0]} y={b[1] + 4} h={n ? 40 : 74} color={C.cache} off={dead} /></g>}
              {far && !dead && (copies ? [{ p: arc, bend: bendOf(a, b) }] : arcs(at, city, "newyork")).map(({ p, bend }, i) => <g key={i}><Cable points={p} bend={bend} w={n ? 2 : 3.4} color={C.client} /><Flow points={p} bend={bend} n={2} s={Math.max(1.2, ms / 40)} color="#fff" r={n ? 2 : 3} /></g>)}
              {dead && <><Glow x={b[0]} y={b[1] - 20} r={60} color={C.bad} /><Label x={b[0]} y={b[1] + 24} bold color="#fca5a5">spento</Label></>}
              <Pin p={a} label={TOWNS[city]} bold pulse dy={city === "sydney" || city === "johannesburg" ? 20 : -9} dx={city === "tokyo" || city === "sydney" ? -8 : 8} anchor={city === "tokyo" || city === "sydney" ? "end" : "start"} color={dead ? C.bad : C.client} />
              {!copies && !n && city !== "newyork" && !dead && <Label x={b[0] + 34} y={b[1] - 30} anchor="start" bold color="#fcd9a0">L'unico server DNS</Label>}
            </>
          );
        }}
      </MapView>
      <Stats items={[[dead ? "–" : `${num(km)} km`, copies ? "dalla copia più vicina" : "dal server"], [dead ? "mai" : `${num(ms, ms < 10 ? 1 : 0)} ms`, "la risposta non può arrivare prima di", dead ? C.bad : ms > 80 ? C.cache : C.ok], [dead ? "nessuno" : "tutti", "chi riesce ancora a navigare", dead ? C.bad : C.ok]]} />
      {copies && <Hint>Ogni punto è una sede del root server K, <a href="https://root-servers.org/" target="_blank" rel="noreferrer">dai dati pubblici</a> di dicembre 2026: in Italia ce ne sono a Milano, Piacenza, Prato e Palermo. Ed è solo uno dei tredici.</Hint>}
    </>
  );
}

const TREE = { com: ["amazon.com", "www.amazon.com"], org: ["wikipedia.org", "www.wikipedia.org"], it: ["unibz.it", "www.unibz.it"], edu: ["umass.edu", "gaia.cs.umass.edu"] };
function Tree() {
  const [t, setT] = useState("com"), [zoneName, name] = TREE[t], ids = Object.keys(TREE);
  return (
    <>
      <Toggle label="Cerca" value={t} onChange={setT} options={ids.map((x) => [x, TREE[x][1]])} />
      <Scene h={(w, n) => (n ? 372 : 392)} label={`Per ${name}: root, server di .${t}, server autoritativo di ${zoneName}`}>
        {(w, n) => {
          const X = ids.map((_, i) => w * (0.125 + i * 0.25)), k = ids.indexOf(t), root = [w / 2, n ? 96 : 104], y1 = n ? 216 : 236, y2 = n ? 334 : 356, h = n ? 58 : 76;
          return (
            <>
              {X.map((x, i) => { const on = i === k, col = on ? C.client : "#3a4350"; return <g key={i} opacity={on ? 1 : 0.5}><Cable points={[[root[0], root[1]], [x, y1 - h + 4]]} w={3.5} color={col} lit={on} /><Cable points={[[x, y1], [x, y2 - h + 4]]} w={3.5} color={col} lit={on} />{on && <Flow points={[[root[0], root[1]], [x, y1 - h + 4]]} n={2} s={1.8} color="#fff" r={2.4} />}</g>; })}
              <Rack x={root[0]} y={root[1]} h={n ? 72 : 84} color={C.server} /><Label x={root[0] + (n ? 34 : 44)} y={44} anchor="start" bold color="#e6edf3">Root</Label><Label x={root[0] + (n ? 34 : 44)} y={62} anchor="start" color="#8b949e">{n ? `sa chi gestisce .${t}` : `so chi si occupa di .${t}`}</Label>
              {ids.map((id, i) => { const on = i === k; return <g key={id} opacity={on ? 1 : 0.45} onClick={() => setT(id)} style={{ cursor: "pointer" }}><Rack x={X[i]} y={y1} h={h} seed={i + 2} /><Label x={X[i] + (n ? 19 : 28)} y={y1 - (n ? 24 : 32)} anchor="start" bold={on} color="#e6edf3" size={n ? 13 : 16}>.{id}</Label><Rack x={X[i]} y={y2} h={h} seed={i + 8} />{(on || !n) && <Label x={clamp(X[i], n ? 56 : 0, n ? w - 56 : w)} y={y2 + 17} bold={on} color="#e6edf3">{TREE[id][0]}</Label>}</g>; })}
              {!n && <><Label x={10} y={y1 - 30} anchor="start" color="#8b949e">TLD</Label><Label x={10} y={y2 - 30} anchor="start" color="#8b949e">Autoritativi</Label></>}
            </>
          );
        }}
      </Scene>
      <p className="name">{name.split(".").map((part, i, all) => <span key={i} data-role={i === all.length - 1 ? "tld" : i >= all.length - 2 ? "zone" : ""}>{part}{i < all.length - 1 && <em>.</em>}</span>)}</p>
      <Hint>Il nome si legge da destra: prima <code>.{t}</code>, poi <code>{zoneName}</code>, e solo alla fine l'host. A ogni passo il server sa indicare il successivo.</Hint>
    </>
  );
}

// ---- 2.4.2: il viaggio di una domanda ----------------------------------------------------------------
const KIND = { host: C.client, local: C.cache, root: C.server, tld: C.server, mid: C.server, auth: C.server };
const places = (w, n, middle) => (n
  ? { host: [w * 0.16, 424], local: [w * 0.2, 268], root: [w * 0.55, 106], tld: [w * 0.86, 236], mid: [w * 0.88, 420], auth: [middle ? w * 0.56 : w * 0.8, 420] }
  : { host: [w * 0.12, 376], local: [w * 0.31, 262], root: [w * 0.56, 118], tld: [w * 0.86, 190], mid: [w * 0.9, 372], auth: [middle ? w * 0.64 : w * 0.8, 372] });
function Stage({ w, n, middle, names, children, slots }) {
  const at = places(w, n, middle), h = n ? 72 : 92;
  const label = (id, dx, dy, anchor) => <Label x={at[id][0] + dx} y={at[id][1] + dy} anchor={anchor} bold color={id === "local" ? "#fcd9a0" : id === "host" ? "#9cc9ff" : "#cbb8ff"}>{names[id]}</Label>;
  return (
    <>
      <Laptop x={at.host[0]} y={at.host[1]} w={n ? 80 : 120} color={C.client} /><Rack x={at.local[0]} y={at.local[1]} h={n ? 80 : 104} color={C.cache} seed={3} />
      {["root", "tld", ...(middle ? ["mid"] : []), "auth"].map((id, i) => <Rack key={id} x={at[id][0]} y={at[id][1]} h={h} seed={i + 5} />)}
      {label("host", 0, 17)}{n ? label("local", 14, -88, "end") : label("local", -34, -112, "end")}{label("root", 0, n ? -h - 6 : -h - 10)}{label("tld", n ? 8 : 0, n ? 17 : -h - 10, n ? "end" : "middle")}{middle && label("mid", n ? 12 : 0, 17, n ? "end" : "middle")}{label("auth", 0, 17)}
      {children({ host: [at.host[0] + (n ? 6 : 24), at.host[1] - (n ? 44 : 66)], local: [at.local[0] + (n ? 18 : 24), at.local[1] - (n ? 36 : 48)], root: [at.root[0] - (n ? 18 : 24), at.root[1] - 30], tld: [at.tld[0] - (n ? 20 : 26), at.tld[1] - 34], mid: [at.mid[0] - (n ? 20 : 26), at.mid[1] - 40], auth: [at.auth[0] - (n ? 20 : 26), at.auth[1] - 40] })}
    </>
  );
}
function saying({ from, to }, { recursive, middle }) {
  const q = "gaia.cs.umass.edu", ip = "128.119.245.12";
  if (to === "host") return `Risposta finale: ${q} è ${ip}`;
  if (from === "host") return `Trovami l'indirizzo di ${q}\n(ricorsiva: ci pensi tu, poi mi dici)`;
  if (recursive) return ["root", "tld", "mid", "auth"].includes(from) && (from === "auth" || to === "local" || (from === "tld" && to === "root") || (from === "mid" && to === "tld")) ? `Eccolo: ${ip}` : `Trovami l'indirizzo di ${q}\n(ricorsiva: ognuno passa la domanda al successivo)`;
  if (from === "local") return `Qual è l'indirizzo di ${q}?`;
  return { root: "Non lo so, ma il nome finisce in .edu: ecco gli indirizzi dei server di .edu", tld: "Non lo so, ma di umass.edu si occupa dns.umass.edu: ecco il suo indirizzo", mid: "Non lo so, ma dei nomi in cs.umass.edu si occupa dns.cs.umass.edu: ecco il suo indirizzo", auth: `Sì, questo lo so io: ${ip}` }[from];
}
function Tour() {
  const [recursive, setR] = useState(false), [middle, setM] = useState(false), m = lookup({ recursive, middle }), s = useStepper(m.length, { ms: 850, from: "start" }), i = Math.max(0, Math.ceil(s.t - 1e-6) - 1), change = (f) => (v) => { f(v); s.restart(); };
  const names = { host: "Il tuo PC", local: "Server DNS locale", root: "Root", tld: ".edu", mid: "umass.edu", auth: middle ? "cs.umass.edu" : "umass.edu" };
  return (
    <>
      <Toggle value={recursive} onChange={change(setR)} options={[[false, "Come si fa di solito", "il server locale chiede a tutti"], [true, "Tutto ricorsivo", "ognuno passa la domanda"]]} />
      <Tick checked={middle} onChange={change(setM)}>Il dipartimento ha un suo server DNS</Tick>
      <Scene h={(w, n) => (n ? 446 : 400)} label={`${m.length} messaggi per trovare gaia.cs.umass.edu`}>{(w, n) => <Stage w={w} n={n} middle={middle} names={n ? { ...names, local: "DNS locale" } : names}>{(at) => <Trips at={at} messages={m} t={s.t} colors={KIND} />}</Stage>}</Scene>
      <Stepper s={s} />
      <Trace>{s.t > 0 ? `${i + 1}.  ${saying(m[i], { recursive, middle })}` : "Dall'Università di Bolzano cerchi gaia.cs.umass.edu,\nun host dell'Università del Massachusetts."}</Trace>
      <Stats items={[[`${Math.min(m.length, Math.ceil(s.t - 1e-6))} di ${m.length}`, "messaggi"]]} />
    </>
  );
}
function CacheDns() {
  const [past, setPast] = useState([]), [name, setName] = useState("www.amazon.com"), known = past.reduce((k, x) => ask(x, k).known, []), r = ask(name, known), s = useStepper(r.sent, { ms: 700 }), go = (x) => { setPast([...past, name]); setName(x); s.restart(); };
  const mem = s.t >= r.sent ? r.known : known, names = { host: "Tu", local: "Server DNS locale", root: "Root", tld: tld(name), auth: zone(name) };
  return (
    <>
      <div className="pick"><p className="label">Cerca un nome. Il server locale ricorda quello che ha imparato prima</p><div className="controls">{Object.keys(IP).map((x) => <button key={x} className="btn" aria-pressed={x === name} onClick={() => go(x)}>{x}</button>)}</div></div>
      <Scene h={(w, n) => (n ? 446 : 400)} label={`${r.sent} messaggi per ${name}`}>{(w, n) => <Stage w={w} n={n} names={n ? { ...names, local: "DNS locale" } : names}>{(at) => <Trips at={at} messages={r.messages} t={s.t} colors={KIND} />}</Stage>}</Scene>
      <Stepper s={s} />
      <Stats items={[[r.sent, r.sent === 8 ? "messaggi" : "messaggi invece di 8", r.sent < 8 ? C.ok : undefined], [`${r.ms} ms`, "di attesa"]]} />
      <p className="mem"><span>Nella cache del server locale</span>{mem.length ? mem.map((x) => <b key={x}>{x}</b>) : <i>ancora niente</i>}<button className="btn" onClick={() => { setPast([]); s.restart(); }}>Svuota</button></p>
      <Hint>Dopo <code>www.amazon.com</code> prova <code>aws.amazon.com</code>, poi <code>www.netflix.com</code>, poi di nuovo il primo. Le linee punteggiate sono i viaggi risparmiati. Tempi di esempio, con l'autoritativo in Virginia.</Hint>
    </>
  );
}

// ---- 2.4.3: record -----------------------------------------------------------------------------------------
const QUESTIONS = { web: ["Apro www.impresa.example", "www.impresa.example", "A", "Il nome è un alias: il CNAME porta al nome canonico, e il suo record A all'indirizzo."], mail: ["Scrivo a info@impresa.example", "impresa.example", "MX", "Per la posta si chiede un record MX: dà il nome del server di posta, e il suo record A dà l'indirizzo."], ns: ["Chi conosce i nomi di impresa.example?", "impresa.example", "NS", "Il record NS dà il nome del server autoritativo, il record A il suo indirizzo."] };
function Records() {
  const [q, setQ] = useState("web"), r = follow(ZONE, QUESTIONS[q][1], QUESTIONS[q][2]), s = useStepper(r.used.length + 1, { ms: 800 }), seen = r.used.slice(0, s.step), hosts = [["ns", "Server DNS", ".53"], ["web", "Sito web", ".10"], ["mail", "Posta", ".25"]];
  return (
    <>
      <Toggle value={q} onChange={(v) => { setQ(v); s.restart(); }} options={Object.entries(QUESTIONS).map(([k, [t]]) => [k, t])} />
      <div className="zone"><p><span>Nome</span><span>Valore</span><span>Tipo</span></p>{ZONE.map(([n, v, t], i) => { const k = seen.indexOf(i); return <p key={i} data-on={k >= 0 ? "" : undefined}><span>{n}</span><span>{v}</span><span>{t}{k >= 0 && <b>{k + 1}</b>}</span></p>; })}</div>
      <Scene h={150} label={`La risposta è ${r.ip}`}>
        {(w, n) => { const X = [0.44, 0.67, 0.9].map((f) => f * w), k = hosts.findIndex(([id]) => id === q), a = [n ? 74 : 128, 92], b = [X[k] - (n ? 20 : 26), 92], p = along([a, b], clamp(s.t - r.used.length)); return <><Laptop x={n ? 38 : 74} y={122} w={n ? 70 : 112} color={C.client} />{hosts.map(([id, name, ip], i) => <g key={id} opacity={i === k ? 1 : 0.45}><Rack x={X[i]} y={122} h={n ? 72 : 88} seed={i + 2} color={id === "ns" ? C.cache : C.server} /><Label x={X[i]} y={140} bold={i === k} color="#e6edf3">{n ? ip : `${name}  ${ip}`}</Label></g>)}{s.t > r.used.length && s.t < s.last && <Letter x={p[0]} y={p[1]} color={C.client} />}</>; }}
      </Scene>
      <Hint>{QUESTIONS[q][3]}</Hint>
    </>
  );
}
const TTLS = { 300: "5 minuti", 3600: "1 ora", 86400: "24 ore" };
function Ttl() {
  const [ttl, setTtl] = useState(86400), s = useStepper(24, { ms: 260 }), hours = ttl / 3600, old = Math.round(100 * stillOld(hours, s.t)), clock = (9 + s.step) % 24;
  return (
    <>
      <Toggle label="TTL del record" value={ttl} onChange={setTtl} options={Object.entries(TTLS).map(([v, l]) => [+v, l])} />
      <Scene h={(w, n) => (n ? 262 : 214)} label={`${old} reti su 100 usano ancora il vecchio indirizzo`}>
        {(w, n) => { const cols = n ? 10 : 20, rows = 100 / cols, gw = n ? Math.min(230, w - 90) : w * 0.46, c = gw / cols, l = (w - gw) / 2, t = 28, end = (k) => [k ? w - (n ? 26 : 74) : n ? 26 : 74, n ? 246 : 170]; return <>{[0, 1].map((k) => <g key={k}><Rack x={end(k)[0]} y={end(k)[1]} h={n ? 70 : 112} seed={k ? 4 : 9} color={k ? C.ok : C.bad} off={!k && old === 0} /><Label x={end(k)[0] + (n ? (k ? 20 : -20) : 0)} y={n ? 170 : 190} anchor={n ? (k ? "end" : "start") : "middle"} bold color={k ? "#a7f3d0" : "#fca5a5"}>{k ? "nuovo" : "vecchio"}</Label></g>)}{Array.from({ length: 100 }, (_, i) => { const isOld = (i * 37) % 100 < old; return <circle key={i} cx={l + ((i % cols) + 0.5) * c} cy={t + (Math.floor(i / cols) + 0.5) * Math.min(c, n ? 14 : 26)} r={Math.min(c, n ? 14 : 26) * 0.34} fill={isOld ? C.bad : C.ok} />; })}<Label x={w / 2} y={18} color="#8b949e">{n ? "100 server DNS locali" : "100 server DNS locali, ognuno con la sua copia del record"}</Label>{!n && rows && <Label x={w / 2} y={194} color="#c9d1d9">{old} chiamano ancora il vecchio indirizzo</Label>}</>; }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${clock}:00`, s.step >= 15 ? "del giorno dopo" : "stesso giorno"], [old, "ancora sul vecchio", C.bad], [100 - old, "già sul nuovo", C.ok]]} />
      <Hint>Alle 9:00 sposti il sito su un'altra macchina e cambi il record A. Chi aveva appena salvato la copia la tiene per tutto il TTL. Per questo, prima di un trasloco, si abbassa.</Hint>
    </>
  );
}
const DnsMessage = () => (
  <Anatomy caption="Una risposta DNS, come la mostra dig" lines={[
    [[";; HEADER   id: "], ["40312", "id"]],
    [[";; flags: "], ["qr", "qr"], [" "], ["aa", "aa"], [" "], ["rd", "rd"], [" "], ["ra", "ra"]],
    [["QUERY: 1, ANSWER: 1, AUTHORITY: 1, ADDITIONAL: 1", "conta"]],
    [],
    [[";; QUESTION SECTION"]], [["www.impresa.example.   A", "domanda"]],
    [[";; ANSWER SECTION"]], [["www.impresa.example.   3600   A   203.0.113.10", "risposta"]],
    [[";; AUTHORITY SECTION"]], [["impresa.example.   86400   NS   dns1.impresa.example.", "autorita"]],
    [[";; ADDITIONAL SECTION"]], [["dns1.impresa.example.   86400   A   203.0.113.53", "extra"]],
  ]} about={{
    id: ["Identificatore", "I primi 12 byte sono l'**intestazione**. Comincia con un numero di 16 bit che il server copia dalla domanda nella risposta: così il client sa a quale domanda si riferisce."],
    qr: ["Flag: domanda o risposta", "Un bit solo: 0 vuol dire domanda, 1 risposta. Il formato dei due messaggi è lo stesso, cambia questo bit."],
    aa: ["Flag: autoritativa", "C'è se la risposta viene da un server autoritativo per quel nome. Se arriva da una cache, manca."],
    rd: ["Flag: ricorsione desiderata", "Chi chiede vorrebbe che il server facesse tutto il giro al posto suo."],
    ra: ["Flag: ricorsione disponibile", "Il server fa sapere che è disposto a farlo."],
    conta: ["I quattro contatori", "Quanti elementi ci sono in ognuna delle quattro sezioni che seguono."],
    domanda: ["La domanda", "Il nome cercato e il tipo di record che interessa: qui un indirizzo, tipo `A`. Per la posta sarebbe `MX`."],
    risposta: ["La risposta", "I record trovati, con il loro TTL (3.600 secondi, un'ora). Possono essere più di uno: un sito su tre server ha tre record A."],
    autorita: ["Autorità", "Record di altri server autoritativi per quel dominio."],
    extra: ["Informazioni aggiuntive", "Record utili anche se nessuno li ha chiesti. Qui l'indirizzo del server citato sopra, che altrimenti andrebbe cercato con un'altra domanda."],
  }} />
);

// ---- 2.4.3: registrare un dominio ------------------------------------------------------------------------------
const registerTold = [
  "Hai fondato una startup a Milano e vuoi il dominio `example.com`. Per ora, nel DNS, non esisti.",
  "Lo registri. Al registrar dai anche il nome e l'indirizzo del tuo server DNS: `dns1.example.com`, `192.0.2.53`. Di solito se ne danno due, uno è di riserva.",
  "Il registrar scrive due record **nei server TLD di com**. Da adesso, chi chiede di `example.com` viene mandato da te.",
  "I record del sito e della posta li scrivi tu, **nel tuo server autoritativo**.",
  "Alice, da Sydney, apre `www.example.com`. Il suo server DNS locale chiede a un server TLD di com.",
  "Il TLD risponde con i due record che ci ha messo il registrar: *non lo so, chiedi a* `192.0.2.53`.",
  "Il server locale di Alice chiede a Milano, e riceve l'indirizzo del sito: `192.0.2.10`.",
  "Ora il browser di Alice può aprire una connessione TCP con `192.0.2.10` e chiedere la pagina. Tutto questo prima di vedere un solo pixel.",
];
const TLD_REC = [["example.com", "dns1.example.com", "NS"], ["dns1.example.com", "192.0.2.53", "A"]], MY_REC = [["www.example.com", "192.0.2.10", "A"], ["example.com", "mail.example.com", "MX"], ["mail.example.com", "192.0.2.25", "A"]];
const Register = () => (
  <Story frames={registerTold} ms={1500}>
    {(t, i) => {
      const f = clamp(t - i + 1), wrote = i > 2 || (i === 2 && f > 0.6), mine = i > 3 || (i === 3 && f > 0.5), table = (title, list, on, lit) => <div data-lit={lit || undefined}><b>{title}</b>{list.map((r) => <code key={r[0] + r[2]} data-on={on || undefined}>{on ? `${r[0]}  ${r[2]}  ${r[1]}` : " "}</code>)}</div>;
      return (
        <>
          <MapView map={W} areas={{ Italy: C.client }} label="Alice a Sydney cerca un sito che sta a Milano">
            {(at, go, w, n) => {
              const me = at("milano"), al = at("sydney"), tl = at("singapore"), legs = { 1: [me, me], 2: [me, tl], 4: [al, tl], 5: [tl, al], 6: [al, me], 7: [al, me] }, leg = legs[i], bend = leg && leg[0] !== leg[1] ? bendOf(...leg) * 0.8 : 0, back = i === 6 && f > 0.5, p = leg && along(leg, i === 6 ? (f < 0.5 ? 2 * f : 2 - 2 * f) : f, bend);
              return (
                <>
                  {leg && leg[0] !== leg[1] && <Cable points={leg} bend={bend} w={n ? 2 : 3.4} color={i === 7 ? C.ok : i === 2 ? C.server : C.cache} />}
                  <Rack x={tl[0]} y={tl[1] + 4} h={n ? 34 : 62} color={C.server} />{!n && <Label x={tl[0]} y={tl[1] + 22} bold color="#cbb8ff">Un server TLD di com</Label>}
                  <Rack x={me[0]} y={me[1] + 4} h={n ? 34 : 62} color={C.client} seed={4} /><Label x={me[0] - (n ? 14 : 24)} y={me[1] - (n ? 10 : 20)} anchor="end" bold color="#9cc9ff">Tu, a Milano</Label>
                  {i >= 4 && <><Pin p={al} color={C.cache} pulse /><Label x={al[0] - 12} y={al[1] + 18} anchor="end" bold color="#fcd9a0">{n ? "Alice" : "Alice, a Sydney"}</Label></>}
                  {p && f > 0 && f < 1 && leg[0] !== leg[1] && <Letter x={p[0]} y={p[1]} w={n ? 20 : 28} color={i === 2 ? C.server : i === 5 || back ? C.server : i === 7 ? C.ok : C.cache} label={n ? undefined : { 2: "NS + A", 4: "www.example.com?", 5: "chiedi a 192.0.2.53", 6: back ? "192.0.2.10" : "www.example.com?", 7: "TCP, porta 80" }[i]} />}
                </>
              );
            }}
          </MapView>
          <div className="books">{table("Server TLD di com", TLD_REC, wrote, i === 2 || i === 5)}{table("Il tuo server autoritativo", MY_REC, mine, i === 3 || i === 6)}</div>
        </>
      );
    }}
  </Story>
);

function Attack() {
  const [target, setTarget] = useState("root"), [filter, setFilter] = useState(true), [cache, setCache] = useState(true), hurt = attack({ target, filter, cache }), stopped = target === "root" && filter;
  return (
    <>
      <Toggle label="Che cosa viene colpito" value={target} onChange={setTarget} options={[["root", "I root server", "2002, una marea di ping"], ["dyn", "Un fornitore di DNS", "2016, una marea di domande vere"]]} />
      <Tick checked={filter} onChange={setFilter}>I server scartano i ping</Tick>
      <Tick checked={cache} onChange={setCache}>I server DNS locali hanno una cache</Tick>
      <Scene h={(w, n) => (n ? 220 : 236)} label={`${hurt} utenti su 100 senza DNS`}>
        {(w, n) => {
          const G = n ? 200 : 206, wall = w * 0.62, tx = target === "root" ? (n ? [0.76, 0.92] : [0.74, 0.84, 0.94]) : [0.85], cam = (x, y, k) => <g key={k}><rect x={x - 13} y={y - 9} width={22} height={15} rx={3} fill="url(#k-unit)" stroke={C.bad} /><circle cx={x + 9} cy={y - 1.5} r={5} fill="#0b0f16" stroke={C.bad} strokeWidth={1.6} /><path d={`M${x - 3} ${y + 6}v6h-6`} stroke="#7d8590" strokeWidth={2} fill="none" /></g>, rows = n ? 4 : 5, cols = n ? 3 : 5;
          return (
            <>
              {Array.from({ length: rows }, (_, i) => { const y = 62 + (i * (G - 84)) / (rows - 1), a = [n ? 96 : 200, y], b = [stopped ? wall - 8 : w * tx[0] - (n ? 22 : 34), stopped ? y : G - 30 - i * (n ? 10 : 16)]; return <g key={i}><path d={`M${a.join(" ")}L${b.join(" ")}`} stroke={C.bad} strokeWidth={2} opacity={0.5} /><Flow points={[a, b]} n={5} s={0.9 + i * 0.1} color={C.bad} r={2.6} /></g>; })}
              {Array.from({ length: rows * cols }, (_, i) => cam(22 + (i % cols) * (n ? 30 : 38), 62 + (Math.floor(i / cols) * (G - 84)) / (rows - 1), i))}
              {stopped && <g><rect x={wall - 6} y={42} width={12} height={G - 42} rx={3} fill="url(#k-tile)" /><Label x={wall} y={34} bold color="#e6edf3">filtro</Label></g>}
              {tx.map((f, i) => <Rack key={f} x={w * f} y={G} h={n ? 92 : 130} seed={i + 3} color={stopped ? C.server : C.bad} />)}{!stopped && <Glow x={w * 0.85} y={G - 60} r={90} color={C.bad} opacity={0.6} />}
              <Label x={n ? 52 : 98} y={34} color="#fca5a5">{n ? "infettati" : "dispositivi infettati"}</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[hurt === 0 ? "nessuno" : hurt < 10 ? "quasi nessuno" : hurt < 100 ? "molti" : "tutti", "chi resta senza DNS", hurt < 10 ? C.ok : C.bad]]} />
      <Hint>{target === "root" ? (stopped ? "Il filtro butta via i ping prima che arrivino." : cache ? "I root sono in ginocchio, ma quasi nessuno li chiama: gli indirizzi dei server TLD sono già nelle cache." : "Senza cache ogni ricerca passa dai root. Si ferma tutto.") : cache ? "Il filtro sui ping non serve: queste sono domande DNS in piena regola. La cache aiuta solo finché le copie non scadono." : "Domande vere, nessuna cache: chi usa quel fornitore sparisce subito."}</Hint>
    </>
  );
}

// =====================================================================================================================
export const scenes = { indirizzo: Address, "cinque-passi": FiveSteps, rotazione: Rotation, "uno-solo": () => <WorldPick />, "root-mondo": () => <WorldPick copies />, gerarchia: Tree, ricerca: Tour, "cache-dns": CacheDns, record: Records, ttl: Ttl, "messaggio-dns": DnsMessage, registra: Register, attacco: Attack };

export const checks = [
  { name: "4 byte: 4.294.967.296 indirizzi, poi 256 volte meno a ogni byte", got: () => [left(0), left(1), left(4)], want: [4294967296, 16777216, 1] },
  { name: "la rotazione divide 9 client in parti uguali", got: () => WEB.map((ip) => Array.from({ length: 9 }, (_, k) => rotate(WEB, k)[0]).filter((x) => x === ip).length), want: [3, 3, 3] },
  { name: "libro: 8 messaggi", got: () => lookup({}).length, want: 8 },
  { name: "libro: 10 messaggi con un server intermedio", got: () => lookup({ middle: true }).length, want: 10 },
  { name: "libro: anche la catena ricorsiva ne usa 8", got: () => lookup({ recursive: true }).length, want: 8 },
  { name: "cache vuota 8 messaggi, stesso nome 2, stesso TLD 6, stesso dominio 4", got: () => { const k = ask("www.amazon.com").known; return [ask("www.amazon.com").sent, ask("www.amazon.com", k).sent, ask("www.netflix.com", k).sent, ask("aws.amazon.com", k).sent]; }, want: [8, 2, 6, 4] },
  { name: "Sydney - New York: circa 16.000 km, almeno 160 ms", got: () => 2 * distance(W.lonlat.sydney, W.lonlat.newyork) / 200, want: 160, tol: 1 },
  { name: "da Milano una copia di K è in città", got: () => nearest(W.lonlat.milano, W.sites.kroot).km < 20, want: true },
  { name: "www passa da CNAME e A, la posta da MX e A", got: () => [follow(ZONE, "www.impresa.example", "A"), follow(ZONE, "impresa.example", "MX")].map((r) => [r.used.map((i) => ZONE[i][2]).join("+"), r.ip]), want: [["CNAME+A", "203.0.113.10"], ["MX+A", "203.0.113.25"]] },
  { name: "TTL 24 ore, dopo 6 ore 75 su 100", got: () => stillOld(24, 6), want: 0.75 },
  { name: "libro: nel 2002 filtri e cache hanno salvato gli utenti", got: () => [attack({ target: "root", filter: true, cache: true }), attack({ target: "root", filter: false, cache: false })], want: [0, 100] },
];

export const lessons = [
  {
    id: "2.4.1", n: "2.4.1", part: P4, title: "I servizi del DNS", subtitle: "Dai nomi agli indirizzi, e qualcosa in più", pages: "36–39",
    open: `Agli amici ti presenti con il nome; per l'Agenzia delle Entrate sei un codice fiscale. Sono due modi di indicare la stessa persona, e ognuno va bene a qualcuno. Con gli host di Internet succede lo stesso: alle persone servono nomi facili da ricordare, ai router numeri facili da elaborare. Quindi serve **qualcuno che traduca gli uni negli altri**. È il mestiere del DNS.`,
    blocks: [
      { type: "text", ref: "2.4", title: "Due modi di chiamare un host", body: `• L'**hostname**, come \`www.google.com\`, è fatto per le persone. Però dice poco su dove si trova la macchina: se finisce in \`.fr\` probabilmente è in Francia, ma niente di più. E ha una lunghezza variabile, scomoda per un router.
• L'**indirizzo IP**, come \`121.7.106.83\`, è fatto per le macchine: quattro byte, ognuno scritto come un numero da 0 a 255.

Gli indirizzi IP hanno anche una struttura **gerarchica**. Leggendoli da sinistra a destra ottieni informazioni sempre più precise su dove si trova l'host, cioè in quale delle reti che formano Internet. È come leggere un indirizzo postale dal basso: prima la nazione, poi la città, poi la via.` },
      { type: "scene", id: "indirizzo", title: "Un indirizzo che stringe il campo", intro: "Leggi 121.7.106.83 un byte alla volta. Ogni quadrato ha 256 caselle." },
      { type: "text", ref: "2.4.1", title: "Che cos'è il DNS", body: `Il **Domain Name System** (DNS) è due cose insieme:

1. un **database distribuito**, tenuto da una gerarchia di **server DNS**;
2. un **protocollo a livello applicativo** con cui gli host lo interrogano. Usa UDP, porta 53.

Lo usano le altre applicazioni, come il Web e la posta, ogni volta che hanno un nome e devono trovare l'indirizzo.` },
      { type: "scene", id: "cinque-passi", title: "Cinque passi prima della richiesta HTTP" },
      { type: "text", title: "Un'attesa in più", body: `Il DNS aggiunge quindi un ritardo **prima** di tutto il resto: da pochi millisecondi a qualche secondo. Per fortuna la risposta si trova spesso già nella cache di un server DNS vicino. Lo vedi in [2.4.2](#2.4.2b).` },
      { type: "text", title: "Gli altri tre servizi", body: `Oltre a tradurre, il DNS fa altre tre cose.

• **Alias per gli host.** Una macchina può chiamarsi \`relay1.nord.impresa.example\`: è il suo **nome canonico**, quello vero. Per comodità le si danno uno o più **alias**, come \`www.impresa.example\`. Dato un alias, il DNS restituisce il nome canonico e l'indirizzo.
• **Alias per la posta.** Scrivi a \`info@impresa.example\` senza sapere come si chiama davvero il server che riceve. Il DNS permette perfino che il sito e la posta usino **lo stesso nome** stando su macchine diverse.
• **Distribuzione del carico.** Un sito molto visitato è copiato su più server, ognuno con il suo indirizzo. A ogni domanda il DNS risponde con **tutti** gli indirizzi, ma li fa ruotare. Siccome i client di solito provano il primo, il traffico si divide. Le CDN portano questa idea molto più in là, in [2.6.3](#2.6.3b).` },
      { type: "scene", id: "rotazione", title: "Un nome, tre server" },
      { type: "text", ref: "2.4.1+1", title: "Una funzione vitale, costruita ai bordi", body: `Il DNS è un protocollo applicativo come HTTP: gira sugli host, usa client e server, si appoggia a un trasporto. Ma il suo ruolo è diverso, perché **nessuno lo usa di proposito**: è una funzione di base della rete al servizio delle altre applicazioni. È un altro esempio dell'idea vista in [2.1](#2.1): in Internet la complessità sta ai bordi, non in mezzo.` },
      { type: "today", body: "Le domande al DNS possono viaggiare anche cifrate, dentro HTTPS ([RFC 8484](https://www.rfc-editor.org/rfc/rfc8484), del 2018). In quel caso passano su TCP o QUIC, porta 443." },
      { type: "check", id: "c-rotazione", q: "Tre client chiedono lo stesso nome e ricevono gli stessi tre indirizzi, ma in ordine diverso. Perché?", answer: 0, options: [
        ["Per dividere il traffico fra i tre server", "Ogni client prova il primo della lista, e la rotazione fa in modo che il primo cambi."],
        ["Perché gli indirizzi cambiano di continuo", "Gli indirizzi sono sempre gli stessi tre. Cambia solo l'ordine."],
        ["Perché ognuno ha chiesto a un server DNS diverso", "Succede anche chiedendo sempre allo stesso: è lui che ruota la lista a ogni risposta."]] },
      { type: "work", body: "Quando colleghi un dominio a un servizio di hosting crei proprio un alias: `www` punta a un nome del fornitore. Se domani cambiano macchina, aggiornano il loro indirizzo e tu non tocchi niente." },
    ],
    recap: ["Gli hostname sono per le persone, gli indirizzi IP per i router. Il DNS traduce.", "È un database distribuito, e insieme il protocollo per interrogarlo: UDP, porta 53.", "Offre anche alias per host e posta, e divide il carico facendo ruotare gli indirizzi."],
    words: [["Hostname", "Il nome di un host, facile da ricordare."], ["Indirizzo IP", "Quattro byte che identificano un host e dicono in quale rete si trova."], ["Domain Name System (DNS)", "Il servizio che traduce gli hostname in indirizzi IP."], ["Nome canonico, alias", "Il nome vero di una macchina, e i nomi comodi che le si aggiungono."], ["Distribuzione del carico", "Dividere le richieste fra più server uguali."]],
  },
  {
    id: "2.4.2", n: "2.4.2", part: P4, title: "Come funziona il DNS: una gerarchia distribuita", subtitle: "Perché non basta un server, e come si dividono il lavoro in tanti", pages: "39–42",
    open: `Visto da un'applicazione, il DNS è una scatola nera: entra un nome, esce un indirizzo. In molti programmi è una sola chiamata di funzione. Dentro la scatola però c'è uno dei sistemi distribuiti più grandi del mondo. Per capire perché è fatto così conviene partire dalla soluzione più ovvia, **un unico server con tutti i nomi**, e guardare come fallisce.`,
    blocks: [
      { type: "text", ref: "2.4.2", title: "Perché non un server solo", body: `Un server con tutti i nomi di Internet, e tutti gli altri che chiedono a lui. Semplice, ma non funziona, per quattro motivi:

• **Un solo punto di rottura.** Se si guasta quel server, si ferma Internet.
• **Volume di traffico.** Dovrebbe rispondere, da solo, alle domande di tutti gli host del mondo.
• **Distanza.** Ovunque lo metti, è lontano da qualcuno. Se sta a New York, ogni domanda dall'Australia attraversa il pianeta.
• **Manutenzione.** Dovrebbe avere un record per ogni host esistente, e aggiornarsi a ogni host nuovo.

Un database centralizzato, insomma, **non scala**. Il DNS è distribuito fin dal progetto.` },
      { type: "scene", id: "uno-solo", title: "Il DNS che non esiste: un server a New York", intro: "Scegli da dove parte la domanda. Poi prova a spegnerlo." },
      { type: "text", ref: "2.4.2+1", title: "Tre classi di server", body: `Nessun server DNS conosce tutti i nomi. Le informazioni sono divise fra moltissimi server, organizzati come un albero con tre livelli.

• **Root server.** Stanno in cima. Non sanno dov'è \`www.amazon.com\`, ma sanno chi si occupa di \`.com\`.
• **Server TLD** (*top-level domain*, i domini di primo livello). Ce n'è un gruppo per ogni finale: \`com\`, \`org\`, \`net\`, \`edu\`, e quelli nazionali come \`it\`, \`fr\`, \`uk\`. Sanno chi si occupa di \`amazon.com\`. Quelli di \`com\` li gestisce un'azienda, Verisign.
• **Server autoritativi.** Chi ha host raggiungibili da tutti deve pubblicarne i nomi. Questi server conservano la risposta definitiva. Un'organizzazione può averne di suoi, di solito uno principale e uno di riserva, oppure pagare un fornitore che lo faccia per lei.` },
      { type: "scene", id: "gerarchia", fig: "2.17", title: "Un pezzo dell'albero" },
      { type: "text", title: "I root server nel mondo", body: `I root server sono **13**, con nomi dalla A alla M, gestiti da 12 organizzazioni. Ma tredici sono gli indirizzi, non le macchine: ognuno è **copiato in moltissimi luoghi**, e la tua domanda arriva a una copia vicina. Così spariscono in un colpo solo la distanza e il punto di rottura.` },
      { type: "scene", id: "root-mondo", fig: "2.18", title: "Le copie di uno solo dei tredici, il root server K" },
      { type: "today", body: "Il libro nel 2020 contava più di 1.000 copie in tutto. A dicembre 2026 sono [2.060](https://root-servers.org/)." },
      { type: "check", id: "c-root", q: "Che cosa risponde un root server a chi gli chiede l'indirizzo di `www.amazon.com`?", answer: 2, options: [
        ["L'indirizzo di `www.amazon.com`", "Quello lo sa solo il server autoritativo di Amazon. I root non conoscono i singoli host."],
        ["L'indirizzo del server autoritativo di Amazon", "Questo lo sa il livello sotto, i server TLD di `.com`."],
        ["Gli indirizzi dei server di `.com`", "Ogni livello conosce soltanto quello successivo. È così che nessuno deve sapere tutto."]] },
    ],
    recap: ["Un server unico sarebbe un punto di rottura, sommerso di traffico, lontano da molti e impossibile da aggiornare.", "Root, TLD, autoritativi: ogni livello sa indicare il successivo.", "I root sono 13 indirizzi, copiati in migliaia di posti."],
    words: [["Root server", "I server in cima all'albero: indicano i server TLD."], ["Server TLD (top-level domain)", "I server di un finale come `.com` o `.it`: indicano gli autoritativi."], ["Server autoritativi", "I server che conservano i record definitivi di un'organizzazione."], ["Punto di rottura", "Un pezzo che, se si guasta, ferma tutto il sistema."]],
  },
  {
    id: "2.4.2b", n: "2.4.2", part: P4, title: "Come funziona il DNS: il viaggio di una domanda", subtitle: "Il server locale, le due forme di domanda, la cache", pages: "42–45",
    open: `Sai chi conosce che cosa: i root conoscono i TLD, i TLD conoscono gli autoritativi, gli autoritativi conoscono gli indirizzi. Manca **chi faccia il giro al posto tuo**. È un server che non sta nell'albero, ma che usi tutti i giorni. Qui segui una domanda dall'inizio alla fine, e poi scopri perché quasi mai serve fare tutta la strada.`,
    blocks: [
      { type: "text", ref: "2.4.2+1", title: "Il server DNS locale", body: `Ogni provider, università o azienda ha un **server DNS locale**. Quando ti colleghi a una rete ricevi in automatico il suo indirizzo (se ne occupa DHCP, nel capitolo 4). Di solito è vicinissimo: nella stessa rete, o a pochi router di distanza.

Il tuo computer manda **a lui** tutte le domande. È lui che le porta nella gerarchia, come un intermediario.` },
      { type: "scene", id: "ricerca", fig: ["2.19", "2.20"], title: "Da Bolzano al Massachusetts", intro: "Premi Avvia, o vai avanti un messaggio alla volta. Sotto leggi che cosa si dicono." },
      { type: "text", title: "Ricorsive e iterative", body: `Nella figura ci sono due tipi di domande.

• La prima, dal tuo computer al server locale, è **ricorsiva**: *trovami l'indirizzo*. Chi la riceve si prende tutto il lavoro e torna solo con la risposta.
• Le altre sono **iterative**: chi risponde dice *io non lo so, ma chiedi a lui*, e il server locale riparte da lì.

In teoria ogni domanda può essere dell'uno o dell'altro tipo, e con il primo pulsante vedi una catena tutta ricorsiva. In pratica si fa quasi sempre così: la prima ricorsiva, le altre iterative.` },
      { type: "text", title: "Quando c'è un server in mezzo", body: `Il server TLD non sempre conosce l'autoritativo giusto. Un'università può avere un server DNS di ateneo e uno per ogni dipartimento, responsabile dei suoi host. In quel caso il TLD indica quello di ateneo, che indica quello del dipartimento. I messaggi passano da 8 a **10**.` },
      { type: "text", ref: "2.4.2+2", title: "DNS caching", body: `Otto messaggi per ogni nome sarebbero troppi. Di solito ne bastano molti meno, grazie al **caching**. Quando un server DNS riceve una risposta può tenerne una copia. Se poco dopo qualcuno chiede lo stesso nome, risponde subito, **anche se non è autoritativo**.

Gli indirizzi però possono cambiare, quindi le copie hanno una scadenza, spesso di due giorni. Poi si buttano.

Il server locale ricorda anche gli indirizzi dei **server TLD**. Così salta i root: in pratica ci arriva solo una piccolissima parte delle domande.` },
      { type: "scene", id: "cache-dns", title: "Un server locale che impara" },
      { type: "check", id: "c-cache", q: "Qualcuno nella tua rete ha appena aperto `www.amazon.com`. Adesso tu apri `www.netflix.com`. Da dove comincia il server locale?", answer: 1, options: [
        ["Dal root server", "Non serve: dalla ricerca di prima sa già dove sono i server di `.com`."],
        ["Dal server TLD di `.com`", "Il finale è lo stesso, e il suo indirizzo è in cache. Si risparmiano i due messaggi con il root."],
        ["Da nessuno, risponde subito", "Per rispondere subito dovrebbe avere in cache proprio `www.netflix.com`."]] },
      { type: "work", body: "Con `dig +trace www.netflix.com` rifai questo giro dal tuo terminale: vedi rispondere prima i root, poi i server di `.com`, poi quelli del dominio." },
    ],
    recap: ["Il server locale riceve la tua domanda e fa il giro per te.", "La prima domanda è ricorsiva, le altre iterative: 8 messaggi, 10 se c'è un server intermedio.", "Con la cache i messaggi diventano di solito 2, e i root si saltano quasi sempre."],
    words: [["Server DNS locale", "Il server del tuo provider o della tua azienda, che cerca i nomi per te."], ["Domanda ricorsiva", "Chi la riceve deve tornare con la risposta finale."], ["Domanda iterativa", "Chi la riceve può rispondere indicando a chi chiedere."], ["DNS caching", "Conservare per un po' le risposte ricevute, per riusarle."]],
  },
  {
    id: "2.4.3", n: "2.4.3", part: P4, title: "I record e i messaggi del DNS", subtitle: "Che cosa c'è scritto nel database", pages: "45–48",
    open: `Finora i server DNS «conoscevano dei nomi». Adesso apri il database e guarda com'è fatta una riga. Ha quattro campi, e i tipi importanti sono quattro. Se hai mai collegato un dominio a un sito ne hai già scritta qualcuna, forse copiandola da una guida: qui capisci **che cosa stavi scrivendo**.`,
    blocks: [
      { type: "text", ref: "2.4.3", title: "Il resource record", body: `Il database del DNS è fatto di **resource record** (RR), e ogni risposta ne porta uno o più. Un record ha quattro campi:

\`(Nome, Valore, Tipo, TTL)\`

Il **TTL** (*time to live*) dice per quanto tempo una cache lo può tenere. Il significato di Nome e Valore dipende dal Tipo.

| Tipo | Nome | Valore | A che cosa serve
| **A** | un host | il suo indirizzo IP | è la traduzione vera e propria
| **NS** | un dominio | il nome di un server autoritativo per quel dominio | fa proseguire la domanda lungo la catena
| **CNAME** | un alias | il nome canonico | gli alias degli host
| **MX** | un alias | il nome canonico di un server di posta | gli alias per la posta` },
      { type: "scene", id: "record", title: "Quali righe si usano, e in che ordine", intro: "Sono i record di un'azienda. Il sito ha un alias, e la posta usa il nome dell'azienda." },
      { type: "text", title: "Perché MX è un tipo a parte", body: `Grazie a MX un'azienda può usare **lo stesso nome** per la posta e per un altro server, per esempio il sito. Chi deve consegnare la posta chiede il record MX, chi vuole il sito chiede l'altro: nessuna confusione.` },
      { type: "text", title: "Chi conserva che cosa", body: `Un server **autoritativo** per un host ha il suo record A. Un server che non lo è ha invece due righe che permettono di andare avanti: un record **NS** per il dominio che contiene quell'host, e un record **A** con l'indirizzo del server nominato nell'NS.

Per esempio un server TLD di \`edu\` non sa dov'è \`gaia.cs.umass.edu\`, ma contiene:

• \`(umass.edu, dns.umass.edu, NS)\`
• \`(dns.umass.edu, 128.119.40.111, A)\`` },
      { type: "scene", id: "ttl", title: "Quanto dura una copia", intro: "Il TTL si capisce quando cambi un record: le copie già distribuite non si aggiornano, scadono." },
      { type: "text", ref: "2.4.3+1", title: "I messaggi DNS", body: `I messaggi sono solo di due tipi, **domanda** e **risposta**, e hanno lo stesso formato: un'intestazione di 12 byte e quattro sezioni.` },
      { type: "scene", id: "messaggio-dns", fig: "2.21", title: "Smonta una risposta DNS" },
      { type: "text", title: "Prova tu", body: `Il programma **nslookup** c'è su Windows, macOS e Linux. Apri il terminale e scrivi \`nslookup www.unibz.it\`: manda una domanda e ti mostra i record della risposta. Puoi anche scegliere a quale server chiedere, scrivendolo in fondo. Su macOS e Linux c'è anche \`dig\`, che mostra il messaggio intero, come nella figura.` },
      { type: "check", id: "c-mx", q: "Il sito e la posta di un'azienda usano lo stesso nome, ma stanno su due macchine. Come fa un programma di posta a trovare quella giusta?", answer: 0, options: [
        ["Chiede un record di tipo MX", "Il tipo fa parte della domanda. Stesso nome, tipo diverso, risposta diversa."],
        ["Usa la porta 25 invece della 80", "La porta sceglie il processo dentro un host. Qui gli host sono due, e prima bisogna sapere quale."],
        ["Prova tutti gli indirizzi finché uno risponde", "Non serve: il DNS sa già qual è il server di posta."]] },
      { type: "work", body: "Prima di spostare un sito su un nuovo server, abbassa il TTL a 5 minuti e aspetta che scada quello vecchio. Dopo il trasloco lo rialzi. Senza questo passaggio, per ore una parte degli utenti finisce sulla macchina che stai spegnendo." },
    ],
    recap: ["Un record è (Nome, Valore, Tipo, TTL).", "A dà l'indirizzo, NS manda avanti, CNAME risolve un alias, MX trova la posta.", "Il TTL decide per quanto una copia può circolare.", "Domande e risposte hanno lo stesso formato: intestazione e quattro sezioni."],
    words: [["Resource record (RR)", "Una riga del database DNS: nome, valore, tipo, TTL."], ["TTL (time to live)", "Per quanto tempo una cache può conservare un record."], ["A, NS, CNAME, MX", "I tipi di record per indirizzi, server autoritativi, alias e posta."], ["nslookup, dig", "I programmi per interrogare il DNS da terminale."]],
  },
  {
    id: "2.4.3b", n: "2.4.3", part: P4, title: "Registrare un dominio, e difendere il DNS", subtitle: "Come si entra nel database, e chi prova a romperlo", pages: "48–50",
    open: `Hai visto come si leggono i record. Resta da capire **come ci arrivano**: chi scrive nei server di \`.com\` che il tuo dominio esiste? Il libro lo mostra seguendo una startup appena nata. Poi, in un riquadro, fa la domanda opposta: se senza DNS si fermano Web e posta, che cosa succede quando qualcuno lo attacca?`,
    blocks: [
      { type: "text", ref: "2.4.3+2", title: "Il registrar", body: `Un nome si registra presso un **registrar**: un'azienda che controlla che sia libero, lo inserisce nel DNS e si fa pagare una piccola cifra. Fino al 1999 ce n'era una sola per \`com\`, \`net\` e \`org\`. Oggi sono molte, in concorrenza, e le accredita un ente internazionale, **ICANN**.` },
      { type: "scene", id: "registra", title: "Da zero alla prima visitatrice", intro: "Sotto la mappa vedi i due database che si riempiono." },
      { type: "text", title: "Chi scrive che cosa", body: `Tieni distinti i due livelli. Il **registrar** scrive nei server TLD soltanto chi è il tuo server autoritativo: un record NS e il suo record A. Tutto il resto, sito, posta, sottodomini, lo scrivi **tu** nel tuo server autoritativo, e lo puoi cambiare quando vuoi senza chiedere a nessuno. Una volta si faceva modificando un file; oggi il protocollo ha anche un'operazione per aggiungere e togliere record con un messaggio.` },
      { type: "text", ref: "2.4.3+3", title: "Quanto è vulnerabile il DNS?", body: `Il modo più diretto di colpirlo è un **DDoS** (*distributed denial of service*): si prende il controllo di moltissime macchine, una *botnet*, e le si usa per sommergere un server di traffico. È successo due volte nello stesso giorno dell'anno.

**21 ottobre 2002, contro i root server.** Una botnet riempie di messaggi *ping* tutti e 13 gli indirizzi. Gli utenti quasi non se ne accorgono. Molti root erano protetti da filtri che scartano i ping, e i server locali avevano già in cache gli indirizzi dei TLD.

**21 ottobre 2016, contro Dyn**, una società che gestiva il DNS di molti siti. Circa centomila dispositivi domestici, come telecamere, stampanti e baby monitor, infettati dal malware Mirai, la sommergono di **domande DNS**. Sono molto più difficili da filtrare, perché assomigliano a quelle vere. E un server a questo livello non si salta grazie alla cache, come si fa con i root. Per quasi un giorno Amazon, Twitter, Netflix, GitHub e Spotify hanno problemi.` },
      { type: "scene", id: "attacco", title: "Che cosa ha salvato i root server", intro: "Togli le protezioni una alla volta. I numeri sono indicativi." },
      { type: "text", title: "Risposte false", body: `Ci sono attacchi più sottili. In un **man-in-the-middle** l'attaccante intercetta la domanda e risponde lui, con un indirizzo falso. Nel **DNS poisoning** fa finire un record falso nella cache di un server, che poi lo ripete a tutti. In tutti e due i casi chi cerca la sua banca può finire su un sito identico, ma di qualcun altro.

La difesa è **DNSSEC**, una versione del DNS in cui le risposte sono firmate e quindi si possono verificare.` },
      { type: "check", id: "c-ddos", q: "Supponi che un attacco spenga davvero tutti i root server per un'ora. Perché la maggior parte della gente continuerebbe a navigare?", answer: 1, options: [
        ["Perché i browser conoscono già tutti gli indirizzi", "Ricordano al massimo i siti aperti da poco, non tutti."],
        ["Perché i server locali hanno in cache gli indirizzi dei TLD", "Ai root si chiede solo dove sono i TLD, e quella risposta dura giorni. Per un'ora nessuno ha bisogno di loro."],
        ["Perché i server autoritativi prendono il posto dei root", "Ognuno risponde solo per i propri nomi. Non saprebbero indicare quelli degli altri."]] },
      { type: "work", body: "L'account presso il registrar vale quanto il sito: chi lo controlla decide dove finisce il tuo dominio. Attiva l'accesso a due fattori e il blocco del trasferimento, e tieni i tuoi record su almeno due server DNS." },
    ],
    recap: ["Il registrar scrive nei server TLD due record: NS e A del tuo server autoritativo.", "Tutti gli altri record li scrivi tu, nel tuo server.", "Cache e filtri hanno protetto i root nel 2002. Contro domande vere, come nel 2016, è più difficile.", "DNSSEC serve contro le risposte false."],
    words: [["Registrar", "L'azienda presso cui si registra un nome di dominio."], ["DDoS", "Un attacco che sommerge un server di traffico da moltissime macchine."], ["DNS poisoning", "Far entrare un record falso nella cache di un server DNS."], ["DNSSEC", "Il DNS con risposte firmate, quindi verificabili."]],
  },
];

export const style = `
.tut .name{margin:16px 0 0;font:clamp(20px,4vw,30px)/1.3 "JetBrains Mono",monospace;color:var(--dim)}.tut .name em{font-style:normal;color:#6e7681}.tut .name [data-role=tld]{color:var(--blue)}.tut .name [data-role=zone]{color:#cfe4ff}
.tut .mem{display:flex;flex-wrap:wrap;gap:8px;align-items:center;max-width:none;margin:16px 0 0;font-size:15px}.tut .mem span{flex-basis:100%;color:var(--dim)}.tut .mem b{padding:5px 11px;border:1px solid var(--amber);border-radius:6px;background:#1a1408;color:#fcd9a0;font:14px "JetBrains Mono",monospace}.tut .mem .btn{margin-left:auto}
.tut .zone{margin:4px 0 14px;font:14px/1.5 "JetBrains Mono",monospace}.tut .zone p{display:grid;grid-template-columns:1.15fr 1.15fr 92px;gap:14px;max-width:none;margin:0;padding:7px 10px;border-top:1px solid var(--line);color:var(--dim);overflow-wrap:anywhere}.tut .zone p:first-child{border:0;font-size:13px}.tut .zone [data-on]{background:#1a2740;color:#fff}.tut .zone b{display:inline-grid;place-items:center;width:20px;height:20px;margin-left:8px;border-radius:20px;background:var(--blue);color:#010409;font-size:13px}
.tut .books{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}.tut .books div{padding:12px 14px;border:1px solid var(--line2);border-radius:8px;background:#0a0e14}.tut .books [data-lit]{border-color:var(--amber)}.tut .books b{display:block;margin-bottom:6px;font-size:14px;color:var(--head)}.tut .books code{display:block;min-height:24px;padding:1px 0;background:none;color:var(--code);font-size:13px;white-space:pre-wrap}
@media(max-width:700px){.tut .books{grid-template-columns:minmax(0,1fr)}}@media(max-width:560px){.tut .zone{font-size:13px}.tut .zone p{grid-template-columns:1fr 1fr 74px;gap:8px;padding:7px 4px}}`;
