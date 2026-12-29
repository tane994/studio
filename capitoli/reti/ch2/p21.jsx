// Apertura del capitolo e sezione 2.1, p. 1-14 del PDF
import { useState } from "react";
import { Anatomy, C, Hint, Slider, Stats, Stepper, Story, Tick, Toggle, Trace, clamp, lerp, num, useStepper } from "base";
import { Building, Cable, DataCenter, Door, Flow, Glow, HomeRouter, House, Label, Laptop, Letter, Lock, Photo, Rack, Router, Scene, Timeline, WebPage, along } from "kit";

const P1 = "2.1 Principi delle applicazioni di rete";

// ---- models -----------------------------------------------------------------------
// How much each user gets when everybody asks for `ask` Mbps at the same time
export function share({ p2p, users, servers = 1, ask = 5, server = 1000, upload = 5, seed = 100 }) {
  const need = users * ask, have = p2p ? seed + users * upload : servers * server;
  return { need, have, each: Math.min(ask, have / users) };
}
// What four applications experience on a network that nobody repairs: loss in %, rate in kbps, delay in ms
export function feel({ loss, kbps, delay }) {
  const secs = 8000 / kbps;                                                 // a 1 MB file
  return {
    file: loss ? ["bad", "Rovinato: mancano dei pezzi"] : ["ok", `Intero, in ${secs < 100 ? `${num(secs, secs < 10 ? 1 : 0)} s` : `${num(secs / 60)} min`}`],
    call: kbps < 32 ? ["bad", "Non parte: servono 32 kbps"] : delay > 400 ? ["bad", "Ci si parla sopra"] : loss > 10 ? ["bad", "Parole mangiate"] : delay > 150 || loss > 3 ? ["so", "Si capisce, con disturbi"] : ["ok", "Come di persona"],
    film: kbps < 3000 ? ["bad", "Si blocca: servono 3 Mbps"] : loss > 5 ? ["so", "Qualche macchia sull'immagine"] : ["ok", "Fluido, anche con qualche secondo di ritardo"],
    game: kbps < 10 ? ["bad", "Non parte: servono 10 kbps"] : delay > 300 ? ["bad", "Spari a chi non c'è più"] : delay > 100 || loss > 5 ? ["so", "Si nota a ogni mossa"] : ["ok", "Risponde subito"],
  };
}
// Four packets, with or without someone who takes care of them. Times in units of one way across the network
export function transport({ tcp, loss }) {
  const m = [], out = [];
  const send = (at, n, took = 1, lost = false) => { m.push({ from: "c", to: "s", at, took, label: `dato ${n}`, short: `${n}`, lost, where: 0.1 + n * 0.13 }); if (!lost) out.push([at + took, n]); };
  if (tcp) {
    m.push({ from: "c", to: "s", at: 0, took: 0.9, label: "ci sei?  (SYN)", short: "SYN", color: C.idle }, { from: "s", to: "c", at: 1, took: 0.9, label: "ci sono  (SYN-ACK)", short: "SYN-ACK", color: C.idle });
    [1, 2, 3, 4].forEach((n, i) => send(2 + i * 0.42, n, 0.9, loss && n === 2));
    if (loss) { m.push({ from: "s", to: "c", at: 4.3, took: 0.9, label: "mi manca il 2", short: "manca il 2", color: C.cache }); send(5.3, 2, 0.9); }
  } else { send(0, 1, 0.9); send(0.42, 2, 0.9, loss); send(0.84, 3, 1.5); send(1.26, 4, 0.75); }
  out.sort((a, b) => a[0] - b[0]);
  const got = [];                                                           // TCP keeps back what arrives early
  if (tcp) { let next = 1, at = 0; const wait = {}; for (const [t, n] of out) { wait[n] = t; while (wait[next]) { at = Math.max(at, t); got.push([at, next++]); } } } else got.push(...out);
  return { messages: m, got, end: Math.max(...m.map((x) => x.at + x.took)) + 0.3 };
}
// A readable stand-in for a cipher: same length every time, no resemblance to the text
export const scramble = (s) => { let h = 2166136261, out = ""; for (let i = 0; i < Math.max(16, s.length); i++) { h = Math.imul(h ^ (s.charCodeAt(i % Math.max(1, s.length)) + i * 31), 16777619) >>> 0; out += (h & 255).toString(16).padStart(2, "0") + (i % 2 ? " " : ""); } return out.trim(); };
// The doors of a host: which process listens on which port
export const DOORS = [[22, "SSH"], [25, "Posta"], [80, "Web"], [443, "Web cifrato"], [5432, "Database"]];
export const deliver = (port) => DOORS.find(([n]) => n === port)?.[1] ?? null;

// ---- apertura: chi c'è lungo la strada ------------------------------------------------
const PIECES = {
  host: ["Host", "Un computer agli estremi di Internet: portatile, telefono, server. Il libro lo chiama **host** oppure *end system*, le due parole vogliono dire la stessa cosa. È qui, e solo qui, che girano le applicazioni."],
  accesso: ["Rete di accesso", "Il primo tratto, da casa tua al provider. Qui il Wi-Fi arriva al router di casa, e da lì parte la fibra. Col telefono in strada il primo tratto è la rete mobile."],
  isp: ["ISP", "*Internet Service Provider*: la società che ti collega. I provider piccoli si collegano a quelli grandi, e quelli grandi fra loro. Internet è questa **rete di reti**, e nessuno la possiede tutta."],
  router: ["Router", "Riceve un pacchetto, guarda a chi è destinato e lo passa alla macchina successiva. Fa solo questo, milioni di volte al secondo. Non sa se dentro c'è una pagina web o un film."],
  link: ["Collegamento", "Il filo fra due macchine: rame, fibra, onde radio. La sua capacità si misura in **bit al secondo** (bps). Questo è [MAREA](https://en.wikipedia.org/wiki/MAREA), il cavo sottomarino che va da Bilbao a Virginia Beach: 6.600 km di fibra sul fondo dell'Atlantico."],
  pacchetto: ["Pacchetto", "I messaggi lunghi viaggiano spezzati in **pacchetti**, di solito al massimo 1.500 byte l'uno. Ognuno porta scritto l'indirizzo del destinatario e può perdersi per strada."],
  datacenter: ["Data center", "Un edificio pieno di server. Questo sta ad Ashburn, in Virginia, nella contea con la [più alta concentrazione di data center al mondo](https://www.loudoun.gov/6408/Data-Centers-The-Loudoun-Story). Tanti siti che apri dall'Italia rispondono da lì."],
};
function Journey() {
  const [on, setOn] = useState("host"), G = 218, U = G + 30;
  const X = { house: 56, laptop: 150, home: 232, isp: 312, r1: 398, sea0: 446, sea1: 610, r2: 656, dc: 772 };
  const line = [[X.laptop, U], [X.r1, U], [X.sea0 + 8, U + 4], [X.sea0 + 44, 288], [X.sea1 - 44, 288], [X.sea1 - 8, U + 4], [X.dc - 60, U]];
  const Spot = ({ id, x, y, r, children }) => <g onClick={() => setOn(id)} style={{ cursor: "pointer" }} opacity={on === id ? 1 : 0.62}>{on === id && <Glow x={x} y={y} r={r} color={C.client} opacity={0.75} />}{children}</g>;
  return (
    <>
      <Scene h={318} min={872} label="Dal portatile di casa a un data center in Virginia: rete di casa, provider, router, cavo sottomarino">
        {(w) => (
          <g transform={`translate(${(w - 872) / 2} 0)`}>
            <path d={`M-400 ${G}H${X.sea0}C${X.sea0 + 14} ${G + 60} ${X.sea0 + 24} 302 ${X.sea0 + 60} 304H${X.sea1 - 60}C${X.sea1 - 24} 302 ${X.sea1 - 14} ${G + 60} ${X.sea1} ${G}H1500V330H-400z`} fill="#1b2129" />
            <path d={`M${X.sea0 + 3} ${G + 12}H${X.sea1 - 3}C${X.sea1 - 14} ${G + 66} ${X.sea1 - 24} 302 ${X.sea1 - 60} 304H${X.sea0 + 60}C${X.sea0 + 24} 302 ${X.sea0 + 14} ${G + 66} ${X.sea0 + 3} ${G + 12}z`} fill="#123a63" />
            <path d={`M${X.sea0 + 3} ${G + 12}${"q8 -5 16 0t16 0".repeat(4)}h20H${X.sea1 - 3}`} fill="none" stroke="#5aa2e0" strokeWidth={1.6} />
            <path d={`M-400 ${G}H${X.sea0}M${X.sea1} ${G}H1500`} stroke="#4b5665" strokeWidth={2} />
            <Spot id="link" x={(X.sea0 + X.sea1) / 2} y={288} r={80}><Cable points={line} w={5} color={on === "link" ? C.client : "#7d8590"} />{[X.laptop, X.home, X.isp, X.r1, X.r2].map((x) => <line key={x} x1={x} x2={x} y1={G} y2={U} stroke="#7d8590" strokeWidth={2} />)}</Spot>
            <Spot id="accesso" x={X.home} y={G - 26} r={70}><House x={X.house} y={G} w={82} /><HomeRouter x={X.home} y={G} w={56} waves /></Spot>
            <Spot id="host" x={X.laptop} y={G - 34} r={90}><Laptop x={X.laptop} y={G} w={100} color={C.client}>{(a, b) => <WebPage w={a} h={b} />}</Laptop></Spot>
            <Spot id="isp" x={X.isp + 5} y={G - 50} r={90}><Building x={X.isp} y={G} w={66} h={112} color={C.cache} seed={4} /></Spot>
            <Spot id="router" x={X.r1} y={G - 34} r={70}><Router x={X.r1} y={G} h={66} /></Spot>
            <Spot id="router" x={X.r2} y={G - 34} r={70}><Router x={X.r2} y={G} h={66} seed={3} /></Spot>
            <Spot id="datacenter" x={X.dc} y={G - 40} r={150}><DataCenter x={X.dc} y={G} w={188} /></Spot>
            <Flow points={line} n={2} s={7} color="#cfe4ff" r={2.4} />
            <Spot id="pacchetto" x={528} y={268} r={44}><Letter x={528} y={268} w={26} color={C.client} /></Spot>
            <Label x={(X.house + X.isp) / 2} y={26} color="#8b949e">Italia</Label><Label x={(X.sea0 + X.sea1) / 2} y={26} color="#8b949e">Oceano Atlantico</Label><Label x={X.dc} y={26} color="#8b949e">Virginia</Label>
          </g>
        )}
      </Scene>
      <div className="controls" style={{ marginTop: 14 }}>{Object.entries(PIECES).map(([id, [name]]) => <button key={id} className="btn" aria-pressed={on === id} onClick={() => setOn(id)}>{name}</button>)}</div>
      <About title={PIECES[on][0]} text={PIECES[on][1]} />
    </>
  );
}
import { Inline } from "base";
const About = ({ title, text }) => <div className="about" aria-live="polite" style={{ marginTop: 16 }}><b>{title}</b><p style={{ minHeight: 84, marginBottom: 0 }}><Inline text={text} /></p></div>;

// ---- 2.1: i cinque livelli -----------------------------------------------------------------
const LAYERS = ["applicazione", "trasporto", "rete", "collegamento", "fisico"];
const layersTold = [
  "Il browser sul portatile vuole una pagina dal server. In mezzo ci sono due router: nella realtà di solito sono una decina o più.",
  "Il browser scrive la richiesta nel livello **applicazione** e la passa sotto. Ogni livello fa la sua parte e la consegna a quello successivo, fino al **fisico**, che la trasforma in segnali sul filo.",
  "Il primo router risale solo fino al livello **rete**: legge l'indirizzo di destinazione, decide da che parte mandare il pacchetto e lo rimette sul filo. Che dentro ci sia una pagina web non lo sa.",
  "Il secondo router fa lo stesso. Guarda che cosa manca sopra la rete: né trasporto né applicazione. **Non c'è un posto dove il tuo codice potrebbe girare.**",
  "Il server risale tutti e cinque i livelli e consegna la richiesta al programma che la aspettava. Da un capo all'altro si sono parlati due programmi, e nessun altro ha letto il messaggio.",
];
function Layers() {
  return (
    <Story frames={layersTold} ms={1700}>
      {(t, i) => (
        <Scene h={(w, n) => (n ? 314 : 350)} label="I cinque livelli sul portatile e sul server, tre sui router in mezzo">
          {(w, n) => {
            const x = [0.14, 0.39, 0.62, 0.86].map((f) => f * w), bw = Math.min(n ? 74 : 132, w * 0.21), lh = 27, top = 30, y = (k) => top + (k + 0.5) * lh, wire = top + 5 * lh + 14, ground = n ? 296 : 332;
            const legs = [null, [[x[0], y(0)], [x[0], wire]], [[x[0], wire], [x[1] - 9, wire], [x[1] - 9, y(2)], [x[1] + 9, y(2)], [x[1] + 9, wire]], [[x[1] + 9, wire], [x[2] - 9, wire], [x[2] - 9, y(2)], [x[2] + 9, y(2)], [x[2] + 9, wire]], [[x[2] + 9, wire], [x[3], wire], [x[3], y(0)]]];
            const leg = Math.max(1, i), f = i ? clamp(t - (leg - 1)) : 0, p = i ? along(legs[leg], f) : [x[0], y(0)];
            const stack = (k, full, color, name) => (
              <g key={k}>
                {LAYERS.map((l, j) => (full || j > 1) && <g key={l}><rect x={x[k] - bw / 2} y={top + j * lh + 1} width={bw} height={lh - 2} rx={3} fill={j === 0 ? color : "#26303c"} stroke={Math.abs(p[0] - x[k]) < 12 && Math.abs(p[1] - y(j)) < lh / 2 ? "#fff" : "#3a4654"} strokeWidth={1.2} /><text x={x[k]} y={y(j) + 4.5} textAnchor="middle" fontSize={13} fontWeight={j ? 400 : 700} fill={j ? "#c9d1d9" : "#0b0f16"}>{n ? l.slice(0, 6) + "." : l}</text></g>)}
                {!full && <rect x={x[k] - bw / 2} y={top + 1} width={bw} height={2 * lh - 3} rx={3} fill="none" stroke="#3a4654" strokeDasharray="4 4" />}
                <line x1={x[k]} x2={x[k]} y1={wire} y2={wire + 24} stroke="#3a4654" strokeDasharray="2 5" />
                <Label x={x[k]} y={18} bold color="#e6edf3">{name}</Label>
              </g>
            );
            return (
              <>
                <Cable points={[[x[0], wire], [x[3], wire]]} w={5} color="#7d8590" />
                {stack(0, true, C.client, n ? "Client" : "Portatile")}{stack(1, false, "", "Router")}{stack(2, false, "", "Router")}{stack(3, true, C.server, "Server")}
                <Laptop x={x[0]} y={ground} w={n ? 78 : 168}>{(a, b) => <WebPage w={a} h={b} text={false} />}</Laptop><Router x={x[1]} y={ground} h={n ? 50 : 88} /><Router x={x[2]} y={ground} h={n ? 50 : 88} seed={5} /><Rack x={x[3]} y={ground} h={n ? 84 : 124} />
                <Letter x={p[0]} y={p[1]} w={n ? 24 : 28} color="#fff" />
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- 2.1.1: client-server e P2P ----------------------------------------------------------------
function Architectures() {
  const [p2p, setP2p] = useState(false), [exp, setExp] = useState(17), [servers, setServers] = useState(1);
  const users = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000][Math.round(exp / 100 * 8)] ?? 20, r = share({ p2p, users, servers }), max = 25000, good = r.each >= 5, color = good ? C.ok : r.each > 2 ? C.cache : C.bad;
  return (
    <>
      <Toggle value={p2p} onChange={setP2p} options={[[false, "Client-server", "tutti chiedono al server"], [true, "Peer-to-peer", "gli utenti si servono a vicenda"]]} />
      <Slider label="Utenti collegati" min={0} max={100} step={12.5} value={exp} show={num(users)} onChange={setExp} />
      {!p2p && <Slider label="Server accesi" min={1} max={20} value={servers} onChange={setServers} />}
      <Scene h={(w, n) => (n ? 300 : 330)} label={p2p ? "Portatili collegati direttamente fra loro" : "Portatili collegati tutti a un server centrale"}>
        {(w, n) => {
          const k = n ? 6 : 8, lw = n ? 54 : 78, cx = w / 2, screen = (a, b) => <rect width={a} height={b} fill={color} opacity={0.32} />;
          if (p2p) {
            const p = Array.from({ length: k }, (_, i) => { const a = (Math.PI * 2 * (i + 0.5)) / k; return [cx + Math.cos(a) * w * 0.36, (n ? 160 : 176) + Math.sin(a) * (n ? 96 : 104)]; });
            const links = p.flatMap((a, i) => [1, 2, 3].filter((s) => (i + s) % k !== i && !(s === 3 && i % 2)).map((s) => [a, p[(i + s) % k]]));
            return <>{links.map(([a, b], i) => <g key={i}><Cable points={[a, b]} w={3} color={color} /><Flow points={[a, b]} n={1} s={2.4 + (i % 4) * 0.4} color="#fff" r={2} back={i % 2 === 1} /></g>)}{p.map(([x, y], i) => <Laptop key={i} x={x} y={y + lw * 0.3} w={lw}>{screen}</Laptop>)}</>;
          }
          const ground = n ? 132 : 150, y = n ? 284 : 312, p = Array.from({ length: k }, (_, i) => [((i + 0.5) * w) / k, y]);
          return (
            <>
              {p.map(([x], i) => <g key={i}><Cable points={[[cx + (i - (k - 1) / 2) * 7, ground], [x, y - lw * 0.55]]} w={3} color={color} /><Flow points={[[cx + (i - (k - 1) / 2) * 7, ground], [x, y - lw * 0.55]]} n={1} s={good ? 2 : 6} color="#fff" r={2} /></g>)}
              {servers > 6 ? <DataCenter x={cx} y={ground} w={n ? 220 : 300} /> : Array.from({ length: servers }, (_, i) => <Rack key={i} x={cx + (i - (servers - 1) / 2) * (n ? 50 : 66)} y={ground} h={n ? 92 : 122} seed={i + 1} />)}
              {p.map(([x], i) => <Laptop key={i} x={x} y={y} w={n ? 46 : lw}>{screen}</Laptop>)}
            </>
          );
        }}
      </Scene>
      <Bars rows={[["Chiedono", r.need, C.client], ["Disponibile", r.have, color]]} max={max} />
      <Stats items={[[`${num(r.each, r.each < 5 ? 1 : 0)} Mbps`, "a testa, su 5 chiesti", color], [p2p ? "0" : num(servers), "server da pagare"]]} />
      <Hint>Esempio: ogni utente chiede 5 Mbps, un server ne regge 1.000, un peer ne può ridare 5. Porta gli utenti a 5.000 nei due casi.</Hint>
    </>
  );
}
const Bars = ({ rows, max }) => <div className="bars">{rows.map(([name, v, color]) => <p key={name}><span>{name}</span><span className="track"><i style={{ width: `${clamp((100 * v) / max, 0.6, 100)}%`, left: 0, background: color }} /></span><output>{num(v)} Mbps</output></p>)}</div>;

// ---- 2.1.2: client e server sono ruoli -------------------------------------------------------------
function Roles() {
  const [s, setS] = useState("a");
  const pairs = s === "a" ? [["A", "B"]] : s === "b" ? [["B", "A"]] : [["A", "B"], ["B", "A"]];
  return (
    <>
      <Toggle label="Due computer in una rete P2P. Chi comincia?" value={s} onChange={setS} options={[["a", "A chiede un file a B"], ["b", "B chiede un file a A"], ["ab", "Tutti e due, insieme"]]} />
      <Scene h={210} label="Il client è chi comincia la sessione">
        {(w, n) => {
          const x = { A: w * (n ? 0.17 : 0.2), B: w * (n ? 0.83 : 0.8) }, lw = n ? 92 : 140;
          return (
            <>
              {["A", "B"].map((k) => <g key={k}><Laptop x={x[k]} y={190} w={lw}>{(a, b) => <text x={a / 2} y={b * 0.66} textAnchor="middle" fontSize={b * 0.5} fontWeight={700} fill="#c9d1d9">{k}</text>}</Laptop></g>)}
              {pairs.map(([a, b], i) => {
                const y = pairs.length > 1 ? 62 + i * 74 : 100, d = Math.sign(x[b] - x[a]), x0 = x[a] + d * lw * 0.62, x1 = x[b] - d * lw * 0.62;
                return <g key={i}><Cable points={[[x0, y], [x1, y]]} w={4} color={i ? C.server : C.client} /><Flow points={[[x0, y], [x1, y]]} n={2} s={2.2} color="#fff" r={2.4} /><path d={`M${x1 + d * 4} ${y}l${-12 * d} -6v12z`} fill={i ? C.server : C.client} /><Label x={x0 + d * 4} y={y - 12} anchor={d > 0 ? "start" : "end"} color="#9cc9ff" bold>client</Label><Label x={x1 - d * 4} y={y - 12} anchor={d > 0 ? "end" : "start"} color="#cbb8ff" bold>server</Label>{!n && <Label x={(x0 + x1) / 2} y={y + 22} color="#8b949e">{a} apre la sessione</Label>}</g>;
              })}
            </>
          );
        }}
      </Scene>
      <Hint>Con due sessioni aperte, lo stesso processo è client in una e server nell'altra. Non è una contraddizione: il ruolo appartiene alla sessione.</Hint>
    </>
  );
}

// ---- 2.1.2: il socket --------------------------------------------------------------------------------
const socketTold = [
  "Due host. Al piano di sopra il **processo**, cioè il codice che scrivi tu. Al piano di sotto **TCP**, che fa parte del sistema operativo. Fra i due piani una sola apertura: il socket.",
  "Il processo spinge il messaggio attraverso la porta. In Node è `socket.write(\"ciao\")`. Da questo momento non è più in mano tua.",
  "TCP mette il messaggio in un **buffer**, una sala d'attesa in memoria, e lo spedisce in pacchetti quando la rete è pronta a riceverli.",
  "Sull'altro host TCP raccoglie i pacchetti nel suo buffer, controlla che ci siano tutti e ricompone il messaggio.",
  "Il processo destinatario lo riceve dalla sua porta: `socket.on(\"data\", …)`. Di pacchetti, router e cavi non ha visto niente.",
];
function Socket() {
  return (
    <Story frames={socketTold} ms={1300}>
      {(t, i) => (
        <Scene h={308} label="Due host: il processo sopra, TCP sotto, il socket in mezzo">
          {(w, n) => {
            const bw = n ? w * 0.42 : Math.min(300, w * 0.33), X = [bw / 2 + (n ? 6 : w * 0.05), w - bw / 2 - (n ? 6 : w * 0.05)], top = 30, mid = 158, bot = 262;
            const dx = n ? 0 : bw * 0.28, door = (k) => X[k] + (k ? dx : -dx), buf = (k) => X[k] + (k ? -1 : 1) * (n ? 0 : bw * 0.12);
            const pts = [[door(0), n ? 88 : 72], [door(0), mid + 26], [buf(0), 214], [buf(1), 214], [door(1), n ? 88 : 72]];
            const leg = clamp(Math.ceil(t) - 1, 0, 3), f = clamp(t - leg), route = [[pts[0], pts[1]], [pts[1], pts[2], [X[0] + bw / 2, 236], [w / 2, 236]], [[w / 2, 236], [X[1] - bw / 2, 236], pts[3]], [pts[3], [door(1), mid + 26], pts[4]]][leg], p = i ? along(route, f) : pts[0];
            return (
              <>
                <Cable points={[[X[0] + bw / 2, 236], [X[1] - bw / 2, 236]]} w={7} color={C.client} />{!n && <><Router x={w / 2} y={286} h={56} /><Label x={w / 2} y={302} color="#8b949e">Internet</Label></>}
                {[0, 1].map((k) => (
                  <g key={k}>
                    <rect x={X[k] - bw / 2} y={top} width={bw} height={mid - top} fill="#152238" stroke="#36506f" /><rect x={X[k] - bw / 2} y={mid} width={bw} height={bot - mid} fill="#1a1f27" stroke="#3a4350" /><polygon points={`${X[k] - bw / 2 - 8},${top} ${X[k]},${top - 24} ${X[k] + bw / 2 + 8},${top}`} fill="#3c4756" />
                    <rect x={X[k] - bw / 2} y={mid - 4} width={bw} height={8} fill="#566274" />
                    <Door x={door(k)} y={mid} h={n ? 54 : 62} open={(k === 0 && i === 1) || (k === 1 && i === 4)} color={k ? "#5b4a8f" : "#2f5f95"} />
                    <Label x={n ? X[k] : X[k] + (k ? -dx * 0.9 : dx * 0.75)} y={n ? 54 : 76} bold color="#e6edf3">{k ? (n ? "Server web" : "Processo: server web") : n ? "Browser" : "Processo: browser"}</Label>{!n && <Label x={X[k] + (k ? -dx * 0.9 : dx * 0.75)} y={98} color="#9cc9ff">lo controlli tu</Label>}
                    {!n && <Label x={X[k] + (k ? -dx * 0.9 : dx * 0.75)} y={mid - 14} color="#c9d1d9">socket {k ? "→" : "←"}</Label>}
                    {[0, 1, 2, 3].map((b) => <rect key={b} x={buf(k) - 46 + b * 23} y={202} width={21} height={24} rx={2} fill={b < 3 && i && (k ? (leg === 2 && f > 0.8) || (leg === 3 && f < 0.3) : leg === 1 && f > 0.3 && f < 0.75) ? C.client : "#0b0f16"} stroke="#566274" />)}
                    <Label x={X[k]} y={194 - (n ? 8 : 0)} color="#c9d1d9">TCP{n ? "" : ", con i suoi buffer"}</Label><Label x={X[k]} y={252} color="#8b949e">{n ? "sistema op." : "lo controlla il sistema operativo"}</Label>
                  </g>
                ))}
                <Letter x={p[0]} y={p[1]} w={30} color={C.client} label={!n && (leg === 0 || (leg === 3 && f > 0.7)) ? "ciao" : undefined} />{n && (leg === 0 || (leg === 3 && f > 0.7)) && <Label x={p[0] + 20} y={p[1] + 5} anchor="start">ciao</Label>}
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- 2.1.2: indirizzo e porta -------------------------------------------------------------------------
function Ports() {
  const [port, setPort] = useState(80), s = useStepper(2, { ms: 900 }), who = deliver(port), go = (p) => { setPort(p); s.restart(); };
  return (
    <>
      <div className="pick"><p className="label">Spedisci un messaggio a 203.0.113.10, porta…</p><div className="controls">{[80, 443, 25, 5432, 8080].map((p) => <button key={p} className="btn" aria-pressed={p === port} onClick={() => go(p)}>{p}</button>)}</div></div>
      <Scene h={262} label={`Un host con cinque porte. Il messaggio per la porta ${port} ${who ? `arriva al processo ${who}` : "viene respinto"}`}>
        {(w, n) => {
          const bw = w - (n ? 16 : 120), l = (w - bw) / 2, y = 214, x = (i) => l + ((i + 0.5) * bw) / 5, k = DOORS.findIndex(([p]) => p === port), to = k < 0 ? x(4) + bw * 0.08 : x(k), inside = s.t > 1;
          const p = inside ? [k < 0 ? lerp(to, w + 40, s.t - 1) : to, k < 0 ? y + 18 : lerp(y + 18, y - 30, s.t - 1)] : [lerp(-20, to, s.t), y + 18];
          return (
            <>
              <rect x={l} y={40} width={bw} height={y - 40} fill="url(#k-wall)" /><rect x={l - 6} y={32} width={bw + 12} height={10} fill="url(#k-roof)" /><rect x={0} y={y} width={w} height={48} fill="#1b2129" /><line x1={0} x2={w} y1={y} y2={y} stroke="#4b5665" strokeWidth={2} />
              <rect x={w / 2 - 88} y={10} width={176} height={28} rx={4} fill="#0b2a4a" stroke={C.client} /><text x={w / 2} y={29} textAnchor="middle" fontSize={15} fontWeight={600} fill="#e6edf3">203.0.113.10</text>
              {DOORS.map(([num, name], i) => {
                const lit = i === k && s.t >= 1.5;
                return <g key={num}><rect x={x(i) - bw * 0.085} y={62} width={bw * 0.17} height={44} rx={3} fill={lit ? "url(#k-night)" : "url(#k-dark)"} stroke="#59636f" /><text x={x(i)} y={n && name.includes(" ") ? 80 : 89} textAnchor="middle" fontSize={13} fontWeight={600} fill={lit ? "#0b0f16" : "#c9d1d9"}>{n && name.includes(" ") ? <><tspan x={x(i)}>{name.split(" ")[0]}</tspan><tspan x={x(i)} dy={16}>{name.split(" ")[1]}</tspan></> : name}</text><Door x={x(i)} y={y} h={n ? 62 : 72} number={num} open={i === k && s.t > 0.9} color="#7a4c3a" /></g>;
              })}
              <Letter x={p[0]} y={p[1]} w={28} color={k < 0 && inside ? C.bad : C.client} opacity={k >= 0 && s.t > 1.9 ? 0 : 1} />
            </>
          );
        }}
      </Scene>
      <Trace>{who ? `203.0.113.10:${port}   →   ${who}` : `$ curl http://203.0.113.10:8080\ncurl: (7) Failed to connect: Connection refused`}</Trace>
      <Hint>{who ? "L'indirizzo IP trova l'edificio, il numero di porta trova la porta giusta." : "Dietro la porta 8080 non c'è nessun processo in ascolto. L'host esiste e risponde, ma per dire di no."}</Hint>
    </>
  );
}

// ---- 2.1.3: la rete senza garanzie ------------------------------------------------------------------------
const MOOD = { ok: C.ok, so: C.cache, bad: C.bad };
function Lab() {
  const [loss, setLoss] = useState(0), [k, setK] = useState(8), [delay, setDelay] = useState(40);
  const kbps = [8, 16, 32, 64, 128, 500, 1000, 3000, 5000][k], f = feel({ loss, kbps, delay }), show = kbps < 1000 ? `${kbps} kbps` : `${kbps / 1000} Mbps`;
  const hole = (i) => Math.abs(Math.sin(i * 91.7) * 1000) % 100 < loss * 1.6;
  const pics = {
    file: (w) => <><Photo x={0} y={0} w={w} h={96} seed={1} />{loss > 0 && Array.from({ length: 60 }, (_, i) => hole(i) && <rect key={i} x={((i % 10) * w) / 10} y={Math.floor(i / 10) * 16} width={w / 10 + 0.5} height={16.5} fill="#0b0f16" />)}</>,
    call: (w) => <>{Array.from({ length: 40 }, (_, i) => { const h = 12 + 62 * Math.abs(Math.sin(i * 0.9) * Math.sin(i * 0.23 + 1)); return <rect key={i} x={(i * w) / 40} y={48 - h / 2} width={w / 40 - 2} height={h} rx={2} fill={kbps < 32 ? "#30363d" : hole(i) ? "#30363d" : C.client} />; })}{delay > 150 && <Label x={w / 2} y={90}>«…pronto?»</Label>}</>,
    film: (w) => <><Photo x={0} y={0} w={w} h={96} seed={4} blocks={loss > 5 ? 26 : 0} />{kbps < 3000 && <><rect width={w} height={96} fill="#000a" /><path d={`M${w / 2 - 12} 34v28M${w / 2 + 8} 34v28`} stroke="#fff" strokeWidth={8} /></>}</>,
    game: (w) => { const lag = clamp(delay / 600) * w * 0.55; return <><rect width={w} height={96} fill="#101b16" /><path d={`M0 76H${w}`} stroke="#2f5d45" strokeWidth={2} /><circle cx={w * 0.76} cy={58} r={14} fill={C.bad} opacity={0.35} strokeDasharray="3 3" stroke={C.bad} /><circle cx={w * 0.76 - lag} cy={58} r={14} fill={C.bad} /><path d={`M${w * 0.76 - 22} 58h44M${w * 0.76} 36v44`} stroke="#fff" strokeWidth={2} /></>; },
  };
  return (
    <>
      <Slider label="Pacchetti persi" min={0} max={20} value={loss} show={`${loss}%`} onChange={setLoss} />
      <Slider label="Throughput" min={0} max={8} value={k} show={show} onChange={setK} />
      <Slider label="Ritardo" min={10} max={600} step={10} value={delay} show={`${delay} ms`} onChange={setDelay} />
      <div className="lab">{[["file", "Scaricare un file"], ["call", "Telefonata"], ["film", "Film in streaming"], ["game", "Gioco in rete"]].map(([id, name]) => <div key={id}><h4>{name}</h4><Scene h={96} label={f[id][1]}>{(w) => pics[id](w)}</Scene><p style={{ color: MOOD[f[id][0]] }}>{f[id][1]}</p></div>)}</div>
      <Hint>La rete di questa figura non ripara niente: quello che si perde è perso. Le soglie sono indicative. Prova a rovinare una sola applicazione alla volta: quale cursore tocca solo il file? Quale solo il gioco e la telefonata?</Hint>
    </>
  );
}

// ---- 2.1.4: TCP e UDP -----------------------------------------------------------------------------------------
function TcpUdp() {
  const [tcp, setTcp] = useState(true), [loss, setLoss] = useState(true), r = transport({ tcp, loss }), n = Math.round(r.end * 4), s = useStepper(n, { ms: 230 }), t = s.t / 4;
  const got = r.got.filter(([at]) => at <= t + 1e-6).map(([, k]) => k), all = got.length === r.got.length, sorted = got.every((k, i) => k === i + 1);
  const change = (f) => (v) => { f(v); s.restart(); };
  return (
    <>
      <Toggle value={tcp} onChange={change(setTcp)} options={[[true, "TCP"], [false, "UDP"]]} />
      <Tick checked={loss} onChange={change(setLoss)}>Il pacchetto 2 si perde per strada</Tick>
      <Timeline key={tcp} label={`${tcp ? "TCP" : "UDP"}: ${r.got.map(([, k]) => k).join(", ")} consegnati`} t={t} end={r.end} px={46} top={100} messages={r.messages} actors={[{ id: "c", name: "Mittente", color: C.client, draw: (x, y, n) => <Laptop x={x} y={y} w={n ? 62 : 86} /> }, { id: "s", name: "Destinatario", color: C.server, draw: (x, y, n) => <Rack x={x} y={y} h={n ? 58 : 74} /> }]} />
      <div className="got"><p className="label">L'applicazione destinataria riceve</p><div>{r.got.map((_, i) => <b key={i} data-on={got[i] ? "" : undefined}>{got[i] ?? ""}</b>)}{!tcp && loss && all && <span>il 2 non arriverà mai</span>}</div></div>
      <Stepper s={s} />
      <Hint>{tcp ? (loss ? "Il 3 e il 4 sono arrivati, ma TCP li tiene da parte: all'applicazione li consegna solo quando ha anche il 2. È il prezzo dell'ordine: **si aspetta**.".replace(/\*\*/g, "") : "Prima dei dati c'è un giro completo di handshake. È il costo fisso di ogni connessione, e lo ritrovi in 2.2.2.") : loss ? "Nessuno si accorge del buco. Se il 2 era importante, tocca all'applicazione rimediare." : "Il 4 ha trovato una strada più veloce e ha superato il 3. UDP lo consegna così come arriva."}</Hint>
    </>
  );
}

// ---- 2.1.4: TLS -------------------------------------------------------------------------------------------------
function Tls() {
  const [tls, setTls] = useState(false), [text, setText] = useState("utente=giulia&password=tramonto42");
  return (
    <>
      <Toggle value={tls} onChange={setTls} options={[[false, "Solo TCP"], [true, "TCP con TLS"]]} />
      <label className="field" style={{ gridTemplateColumns: "minmax(120px,190px) 1fr" }}><span>Messaggio inventato</span><input type="text" className="typed" value={text} maxLength={60} onChange={(e) => setText(e.target.value)} /></label>
      <Scene h={236} label={tls ? "Chi ascolta il cavo vede solo testo cifrato" : "Chi ascolta il cavo legge la password"}>
        {(w, n) => {
          const y = 122, a = n ? 54 : 110, b = w - (n ? 44 : 90), m = w / 2, spy = tls ? scramble(text || " ") : text || "(niente)", rows = spy.match(n ? /.{1,24}/g : /.{1,44}/g).slice(0, 3), bw = n ? 214 : 380;
          return (
            <>
              <Cable points={[[a, y - 8], [b, y - 8]]} w={8} color={tls ? C.ok : C.client} /><Flow points={[[a, y - 8], [b, y - 8]]} n={4} s={4} color="#fff" />
              <Laptop x={a} y={y} w={n ? 92 : 140} color={C.client}>{(sw, sh) => <><rect width={sw} height={sh} fill="#f6f8fa" /><rect x={sw * 0.2} y={sh * 0.22} width={sw * 0.6} height={sh * 0.16} rx={2} fill="#fff" stroke="#8b949e" /><rect x={sw * 0.2} y={sh * 0.46} width={sw * 0.6} height={sh * 0.16} rx={2} fill="#fff" stroke="#8b949e" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={sw * (0.27 + i * 0.07)} cy={sh * 0.54} r={sh * 0.025} fill="#24292f" />)}<rect x={sw * 0.2} y={sh * 0.7} width={sw * 0.6} height={sh * 0.16} rx={2} fill={C.client} /></>}</Laptop>
              <Rack x={b} y={y} h={n ? 84 : 112} />
              {tls && <><Lock x={a + (n ? 58 : 92)} y={y - 18} h={22} /><Lock x={b - (n ? 34 : 50)} y={y - 18} h={22} /></>}
              <rect x={m - 13} y={y - 24} width={26} height={32} rx={4} fill="url(#k-unit)" stroke={C.bad} strokeWidth={1.6} /><circle cx={m} cy={y - 8} r={4} fill={C.bad} /><path d={`M${m} ${y + 8}v24`} stroke={C.bad} strokeWidth={2} />
              <rect x={m - bw / 2} y={y + 32} width={bw} height={72} rx={6} fill="#0b0508" stroke={C.bad} /><Label x={m} y={y - 36} color="#fca5a5">qualcuno ascolta il cavo</Label>
              {rows.map((r, i) => <text key={i} x={m - bw / 2 + 12} y={y + 54 + i * 19} fontSize={n ? 13 : 14} fill={tls ? "#7d8590" : "#fecaca"} style={{ fontFamily: '"JetBrains Mono",monospace' }}>{r}</text>)}
            </>
          );
        }}
      </Scene>
      <Hint>{tls ? "Chi ascolta vede quanto è lungo il messaggio e a chi va, ma non che cosa dice. (Il testo cifrato qui è dimostrativo.)" : "Basta controllare uno solo dei collegamenti lungo la strada, per esempio il Wi-Fi di un bar."}</Hint>
    </>
  );
}

// ---- 2.1.5: un protocollo, smontato -----------------------------------------------------------------------------------
const Protocol = () => (
  <Anatomy caption="Una richiesta HTTP e la sua risposta" lines={[
    [["GET", "tipi"], [" "], ["/menu.html", "semantica"], [" HTTP/1.1"]],
    [["Host", "sintassi"], [":", "sintassi"], [" www.trattoria.example"]],
    [],
    [["(il server deve rispondere)", "regole"]],
    [],
    [["HTTP/1.1 "], ["200 OK", "semantica"]],
    [["Content-Type", "sintassi"], [":", "sintassi"], [" text/html"]],
    [],
    [["<h1>Il menu di oggi</h1> …"]],
  ]} about={{
    tipi: ["I tipi di messaggio", "HTTP ne ha due: la **richiesta**, che comincia con un verbo come `GET`, e la **risposta**, che comincia con la versione e un codice. Non esistono altri tipi."],
    sintassi: ["La sintassi", "Come è scritto. Ogni campo sta su una riga, con il **nome, i due punti, il valore**. Una riga vuota separa i campi dal contenuto. Se manca, chi legge non sa dove finisce una cosa e comincia l'altra."],
    semantica: ["La semantica", "Che cosa vuol dire. `/menu.html` è il documento che voglio. `200` significa che è andato tutto bene, `404` che il documento non c'è. Sono numeri qualunque: hanno un significato solo perché tutti si sono messi d'accordo."],
    regole: ["Le regole", "Chi parla e quando. In HTTP comincia sempre il client, e a ogni richiesta il server deve mandare **una** risposta. In altri protocolli, come quello della posta, è il server a salutare per primo."],
  }} />
);

const PARTS = { html: ["HTML", "il formato dei documenti", "Il server manda dei byte, ma nessuno sa come trasformarli in titoli, immagini e link."], browser: ["Browser", "il programma client", "Non c'è chi faccia la richiesta né chi disegni la pagina."], server: ["Server web", "il programma server", "La richiesta parte, ma nessuno la aspetta: connessione rifiutata."], http: ["HTTP", "il protocollo", "I due programmi ci sono, ma parlano lingue diverse: nessuno capisce i messaggi dell'altro."] };
function Pieces() {
  const [off, setOff] = useState(null);
  return (
    <>
      <div className="pick"><p className="label">Il Web è fatto di quattro pezzi. Toglierne uno</p><div className="controls">{Object.entries(PARTS).map(([id, [name, sub]]) => <button key={id} className="btn" aria-pressed={off === id} onClick={() => setOff(off === id ? null : id)}><span>{name}<small>{sub}</small></span></button>)}</div></div>
      <Scene h={196} label="Portatile, cavo e server: i pezzi del Web">
        {(w, n) => {
          const a = n ? 62 : w * 0.24, b = w - (n ? 46 : w * 0.24), y = 176, lw = n ? 112 : 176;
          return (
            <>
              <Cable points={[[a, y - 12], [b, y - 12]]} w={6} color={off === "http" ? C.bad : C.client} dash={off === "http"} />{!off && <Flow points={[[a, y - 12], [b, y - 12]]} n={3} s={3} color="#fff" />}
              <Laptop x={a} y={y} w={lw} color={C.client}>{(sw, sh) => off === "browser" ? <rect width={sw} height={sh} fill="#0d1520" /> : off === "html" ? <><rect width={sw} height={sh} fill="#fbfcfd" />{[0, 1, 2, 3, 4].map((i) => <text key={i} x={6} y={16 + i * 16} fontSize={13} fill="#57606a" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{["¤§ 3f 9a ¶", "00 1c ÿ þ", "7b ¤ e2 41", "§§ 0d 0a 0d", "c4 ¶ 9f 22"][i]}</text>)}</> : off ? <><rect width={sw} height={sh} fill="#fbfcfd" /><text x={sw / 2} y={sh / 2 + 5} textAnchor="middle" fontSize={13} fill="#57606a">{n ? "nessuna risposta" : "Impossibile raggiungere il sito"}</text></> : <WebPage w={sw} h={sh} />}</Laptop>
              <Rack x={b} y={y} h={n ? 104 : 142} off={off === "server"} />
              {!n && <Label x={w / 2} y={y - 34} color={off === "http" ? "#fca5a5" : "#c9d1d9"}>{off === "http" ? "nessuna lingua in comune" : "HTTP"}</Label>}
            </>
          );
        }}
      </Scene>
      <Hint>{off ? PARTS[off][2] : "Ci sono tutti e quattro, e la pagina si vede."}</Hint>
    </>
  );
}

// =====================================================================================================================
export const scenes = { viaggio: Journey, livelli: Layers, architetture: Architectures, ruoli: Roles, socket: Socket, porte: Ports, laboratorio: Lab, "tcp-udp": TcpUdp, tls: Tls, protocollo: Protocol, pezzi: Pieces };

export const checks = [
  { name: "200 utenti da 5 Mbps saturano un server da 1.000", got: () => share({ p2p: false, users: 200 }).each, want: 5 },
  { name: "5.000 utenti su un server: 0,2 Mbps a testa", got: () => share({ p2p: false, users: 5000 }).each, want: 0.2 },
  { name: "nel P2P la quota a testa non scende", got: () => share({ p2p: true, users: 5000 }).each, want: 5 },
  { name: "TCP con una perdita: tutto e in ordine", got: () => transport({ tcp: true, loss: true }).got.map((x) => x[1]), want: [1, 2, 3, 4] },
  { name: "TCP consegna 2, 3 e 4 insieme, quando arriva il 2", got: () => new Set(transport({ tcp: true, loss: true }).got.slice(1).map((x) => x[0])).size, want: 1 },
  { name: "UDP con una perdita: 1, 4, 3", got: () => transport({ tcp: false, loss: true }).got.map((x) => x[1]), want: [1, 4, 3] },
  { name: "libro: a 32 kbps la telefonata funziona, a 16 no", got: () => [feel({ loss: 0, kbps: 32, delay: 40 }).call[0], feel({ loss: 0, kbps: 16, delay: 40 }).call[0]], want: ["ok", "bad"] },
  { name: "una perdita rovina il file ma non la telefonata", got: () => [feel({ loss: 1, kbps: 5000, delay: 40 }).file[0], feel({ loss: 1, kbps: 5000, delay: 40 }).call[0]], want: ["bad", "ok"] },
  { name: "libro: porta 80 il Web, 25 la posta", got: () => [deliver(80), deliver(25), deliver(8080)], want: ["Web", "Posta", null] },
];

export const lessons = [
  {
    id: "inizio", n: "", part: "Apertura", title: "Prima di cominciare", subtitle: "Di che cosa parla il capitolo, e le parole che dà per scontate", pages: "1",
    open: `Ogni volta che apri un sito, mandi un messaggio o guardi un film, due programmi su due computer lontani si stanno parlando. Questo capitolo spiega **come si parlano**: chi chiama chi, che cosa si dicono, di quali servizi della rete hanno bisogno. È il *livello applicativo*, quello dove vive anche il codice che scrivi tu.`,
    blocks: [
      { type: "text", ref: "start", title: "Come procede il capitolo", body: `Il libro comincia dalle applicazioni perché sono terreno conosciuto: Web, posta e streaming li usi già. Prima fissa i concetti che valgono per tutte (2.1). Poi ne smonta alcune, una alla volta: il **Web** con il suo protocollo HTTP (2.2), il **DNS** che traduce i nomi in indirizzi (2.4), lo **streaming video** con le CDN (2.6).

Qui trovi queste quattro sezioni, nello stesso ordine e con gli stessi numeri del libro. Mancano la posta elettronica (2.3), la distribuzione di file P2P (2.5) e la programmazione dei socket (2.7), che avevi scartato.` },
      { type: "text", title: "Le parole che il capitolo\u00a01 ha già spiegato", body: `Il capitolo 2 dà per note alcune parole del capitolo 1. Eccole, ognuna sopra l'oggetto vero. È la strada che fa una pagina web fra un portatile in Italia e un data center in Virginia.` },
      { type: "scene", id: "viaggio", title: "Chi c'è fra te e un sito", intro: "Tocca un oggetto, oppure scegli una parola qui sotto.", caption: "Distanze e misure non sono in scala. Sul telefono la figura si scorre di lato." },
      { type: "text", title: "Come si usa questa pagina", body: `• Le **figure** si muovono: premi *Avanti*, sposta i cursori, cambia le scelte. Si può sempre tornare indietro.
• Le **domande** sono facoltative. Non bloccano niente, e puoi cambiare risposta quante volte vuoi.
• In fondo a ogni sezione ci sono le **parole nuove** con la definizione, e in alto le pagine del PDF, se vuoi confrontare.
• Dove il libro, che è del 2020, è invecchiato, trovi una nota **Oggi** con la fonte.` },
    ],
    words: [["Host (end system)", "Un computer collegato a Internet ai suoi estremi. Le applicazioni girano solo qui."], ["ISP", "La società che dà l'accesso a Internet a case, aziende o altri ISP."], ["Router", "La macchina che inoltra i pacchetti verso la destinazione."], ["Pacchetto", "Un pezzo di messaggio con l'indirizzo di chi lo deve ricevere."], ["Data center", "Un edificio che ospita molti server."]],
  },
  {
    id: "2.1", n: "2.1", part: P1, title: "Principi delle applicazioni di rete", subtitle: "Dove gira il tuo codice, e dove non può girare", pages: "1–3",
    open: `Supponi di avere un'idea per una nuova applicazione: una chat, un gioco, un servizio di prenotazioni. Prima di scrivere una riga c'è una domanda da cui dipende tutto il resto: **su quali macchine deve girare?** La risposta è semplice, ed è anche il motivo per cui su Internet nascono applicazioni nuove di continuo.`,
    blocks: [
      { type: "text", ref: "2.1", title: "Programmi diversi, su host diversi", body: `Creare un'applicazione di rete vuol dire scrivere programmi che girano su **host diversi** e si parlano attraverso la rete. Nel Web sono due: il *browser*, sul tuo portatile o telefono, e il *server web*, su un'altra macchina. Con Netflix è lo stesso: c'è l'app che usi tu e c'è il programma sui suoi server. I server stanno spesso in un data center, ma non è obbligatorio.

E le macchine in mezzo? Fra i due host ci sono router e switch che non sono tuoi. Per quelli **non devi scrivere niente, e non potresti nemmeno volendo**. Per capire perché bisogna guardare come è organizzata la rete: a strati.` },
      { type: "text", title: "Cinque livelli, uno sopra l'altro", body: `Portare un messaggio da un programma all'altro è un lavoro complicato, quindi è diviso in cinque livelli. Ognuno fa una cosa sola e usa il servizio di quello sotto, senza sapere come funziona.

| Livello | Di che cosa si occupa | Dove sta
| 5. Applicazione | i messaggi fra i programmi: HTTP, DNS | nel tuo codice e nelle sue librerie
| 4. Trasporto | la consegna da un programma a un altro: TCP, UDP | nel sistema operativo
| 3. Rete | la strada da un host a un altro: IP | negli host e nei router
| 2. Collegamento | il tratto fino alla macchina accanto: Wi-Fi, Ethernet | nelle schede di rete, negli switch, nei router
| 1. Fisico | i bit nel rame, nella fibra, nell'aria | nell'hardware` },
      { type: "scene", id: "livelli", fig: "2.1", title: "Il viaggio di una richiesta, visto dall'interno", caption: "Portatile e server hanno tutti e cinque i livelli. I router si fermano al terzo: i primi due riquadri tratteggiati sono i livelli che non hanno." },
      { type: "text", title: "Perché questa scelta conta", body: `Tenere le applicazioni solo ai bordi della rete ha una conseguenza enorme: per lanciarne una non devi chiedere il permesso a chi gestisce la rete, né aspettare che qualcuno aggiorni i router. Installi i programmi sugli host, e funziona. Web, streaming e videochiamate sono nati così, sopra una rete che non era stata pensata per nessuno di loro.` },
      { type: "check", id: "c-router", q: "Vuoi che le immagini della tua app vengano compresse «a metà strada», dentro i router del provider. Che cosa te lo impedisce?", answer: 2, options: [
        ["Serve un accordo con ogni provider", "L'accordo non basterebbe. Su quelle macchine mancano proprio i livelli su cui gira un'applicazione."],
        ["I router sono troppo lenti", "Al contrario: sono velocissimi, ma sanno fare una cosa sola, inoltrare pacchetti."],
        ["Sui router non c'è un livello applicativo", "Leggono l'indirizzo e inoltrano, tutto qui. Per elaborare qualcosa a metà strada devi mettere lì un **host**, cioè un tuo server. È quello che fanno le CDN, in [2.6.3](#2.6.3)."]] },
      { type: "rule", body: "Le applicazioni vivono negli host, ai bordi della rete. In mezzo si inoltrano pacchetti e basta." },
    ],
    recap: ["Un'applicazione di rete è fatta di programmi su host diversi che si scambiano messaggi.", "La rete è divisa in cinque livelli: gli host li hanno tutti, i router solo i tre più bassi.", "Per questo puoi lanciare un'applicazione nuova senza toccare la rete."],
    words: [["Livello applicativo", "Il più alto dei cinque: i messaggi fra i programmi e le regole per scambiarseli."], ["Livello di trasporto", "Consegna i messaggi da un programma a un altro. In Internet lo fanno TCP e UDP."], ["Livello di rete", "Trova la strada da un host a un altro, un router alla volta."]],
  },
  {
    id: "2.1.1", n: "2.1.1", part: P1, title: "Architetture delle applicazioni", subtitle: "Client-server o peer-to-peer", pages: "3–4",
    open: `Sai dove gira il tuo software: sugli host. Adesso devi decidere **come dividere il lavoro fra loro**: chi resta sempre acceso, chi chiede, chi risponde. È l'**architettura dell'applicazione**, e la scegli tu. Non va confusa con l'architettura della rete, cioè i cinque livelli di prima: quella è già fatta, e per te è un insieme di servizi da usare così com'è.`,
    blocks: [
      { type: "text", ref: "2.1.1", title: "Client-server", body: `Le applicazioni di oggi partono quasi tutte da uno di due schemi. Il primo è il **client-server**: c'è un host sempre acceso, il *server*, che risponde alle richieste di molti altri host, i *client*.

Due cose lo rendono raggiungibile in ogni momento: è **sempre acceso**, e ha un **indirizzo IP fisso e noto**, cioè il numero che lo identifica su Internet. I client invece vanno e vengono, e fra loro non si parlano: due browser non si scambiano mai niente direttamente. Funzionano così il Web, la posta, il trasferimento di file (FTP) e l'accesso remoto (Telnet).` },
      { type: "text", title: "Quando un server non basta: il data center", body: `Una macchina sola crolla appena il sito diventa popolare. Per questo dietro un nome come google.com non c'è un computer ma un **data center**: tantissimi server che, visti da fuori, si comportano come uno solo molto potente. I più grandi arrivano a centinaia di migliaia di macchine. Motori di ricerca, negozi online, webmail e social stanno in uno o più data center; Google nel 2020 ne aveva 19 in giro per il mondo.

Tutto questo si paga: corrente, manutenzione, e soprattutto la banda per far uscire i dati.` },
      { type: "text", title: "Peer-to-peer", body: `Il secondo schema è il **peer-to-peer**, o P2P. Di server dedicati ce ne sono pochi o nessuno. Si parlano direttamente i computer degli utenti, i *peer*, che stanno in case, uffici e università e sono collegati solo ogni tanto. L'esempio classico è BitTorrent, per condividere file.

Il suo vantaggio si chiama **autoscalabilità** (*self-scalability*): ogni peer che arriva porta lavoro, perché chiede file, ma porta anche capacità, perché ne distribuisce ad altri. E costa poco, perché non servono né data center né banda da comprare.` },
      { type: "scene", id: "architetture", fig: "2.2", title: "Che cosa succede quando arrivano tutti insieme", intro: "Aumenta gli utenti nei due schemi e guarda la seconda barra: è ferma o si muove?" },
      { type: "text", title: "Il prezzo del P2P", body: `Quando non c'è un centro diventa difficile garantire **sicurezza, prestazioni e affidabilità**: dipendi da computer che non controlli e che possono sparire da un momento all'altro.` },
      { type: "check", id: "c-p2p", q: "In una notte gli utenti di un'app P2P raddoppiano. Che cosa succede alla capacità totale del sistema?", answer: 1, options: [
        ["Resta uguale, quindi tutti rallentano", "Questo è il client-server: lì la capacità è quella dei server che hai acceso, e non cresce da sola."],
        ["Cresce insieme agli utenti", "Ogni peer nuovo chiede banda, ma mette a disposizione anche la sua. È l'autoscalabilità."],
        ["Si dimezza", "A dimezzarsi sarebbe la quota a testa, e solo se la capacità fosse fissa. Nel P2P non lo è."]] },
      { type: "work", body: "Quasi tutto quello che scrivi è client-server. Il P2P lo ritrovi nelle videochiamate con WebRTC, dove audio e video possono passare direttamente da un browser all'altro senza caricare i tuoi server." },
    ],
    recap: ["Client-server: un host sempre acceso, con un indirizzo fisso, serve tutti gli altri.", "La sua capacità è quella che compri. Per crescere servono altri server, fino al data center.", "P2P: gli utenti si servono a vicenda, e la capacità cresce con loro. In cambio perdi controllo."],
    words: [["Architettura client-server", "Un server sempre acceso risponde a molti client, che non si parlano fra loro."], ["Architettura P2P", "I computer degli utenti si parlano direttamente, con pochi server dedicati o nessuno."], ["Autoscalabilità", "La proprietà per cui ogni utente in più porta anche capacità in più."], ["Data center", "Molti server che si presentano al mondo come uno solo molto potente."]],
  },
  {
    id: "2.1.2", n: "2.1.2", part: P1, title: "Processi che comunicano", subtitle: "Processo, socket, porta: come un messaggio trova il programma giusto", pages: "4–7",
    open: `Hai scelto l'architettura. Ma su un computer girano decine di programmi insieme: quando dalla rete arriva un messaggio, **a quale di loro va dato?** E da dove entra? Le risposte sono tre parole che usi già, forse senza averle mai guardate da vicino: *processo*, *socket* e *porta*.`,
    blocks: [
      { type: "text", ref: "2.1.2", title: "A parlarsi sono i processi", body: `A essere precisi, non comunicano i programmi ma i **processi**. Un processo è un programma in esecuzione su un host. Se due processi stanno sulla stessa macchina si parlano con gli strumenti del sistema operativo, e qui non ci interessano. Se stanno su **host diversi**, magari con sistemi operativi diversi, si scambiano **messaggi** attraverso la rete: uno lo crea e lo spedisce, l'altro lo riceve e, se serve, risponde.` },
      { type: "text", ref: "2.1.2+1", title: "Chi è il client, chi è il server", body: `Un'applicazione di rete è fatta di coppie di processi, e in ogni coppia i ruoli sono due. La regola per distinguerli è questa: **client è chi comincia la conversazione, server è chi aspetta di essere contattato.**

Nel Web non ci sono dubbi: è il browser a contattare il server web. Nel P2P sembra ambiguo, perché lo stesso processo scarica da qualcuno e intanto manda file a qualcun altro. Ma la regola si applica a **una sessione alla volta**: chi chiede il file è il client, chi lo dà è il server.` },
      { type: "scene", id: "ruoli", title: "Il ruolo dipende da chi comincia" },
      { type: "text", ref: "2.1.2+2", title: "Il socket: la porta di casa del processo", body: `Un processo non tocca la rete direttamente. Passa da un'interfaccia software che si chiama **socket**. Il libro la spiega con una casa: il processo è la casa, il socket è la sua porta. Quando vuoi spedire un messaggio lo spingi fuori dalla porta, e ti fidi che là fuori ci sia un servizio di trasporto che lo porta fino alla porta del destinatario.

Il socket è quindi il confine fra il livello applicativo e quello di trasporto. Si chiama anche **API** (*Application Programming Interface*) fra l'applicazione e la rete, perché è il punto in cui il tuo codice si aggancia. **Da una parte del confine decidi tutto tu, dall'altra quasi niente**: puoi scegliere il protocollo di trasporto e al massimo regolare qualche parametro, come la grandezza dei buffer.` },
      { type: "scene", id: "socket", fig: "2.3", title: "Un messaggio passa da una porta all'altra" },
      { type: "text", ref: "2.1.2+3", title: "Indirizzi: quale host, quale processo", body: `Per ricevere una lettera serve un indirizzo. Per ricevere un messaggio di rete ne servono **due**:

1. L'**indirizzo IP** dell'host: un numero di 32 bit che lo identifica su Internet.
2. Il **numero di porta**: dice a quale processo di quell'host è destinato il messaggio, o meglio a quale socket.

Senza il secondo l'host non saprebbe a chi consegnare, perché le applicazioni di rete aperte sono molte. Alle più diffuse è assegnato un numero fisso: **80 per i server web, 25 per i server di posta** (che usano il protocollo SMTP). L'elenco completo lo tiene un ente apposito, [IANA](https://www.iana.org/assignments/service-names-port-numbers).` },
      { type: "scene", id: "porte", title: "Un indirizzo, molte porte", intro: "Pensa all'host come a un palazzo: l'indirizzo IP è la via con il numero civico, la porta è l'interno." },
      { type: "today", body: "Il Web cifrato (HTTPS) usa la porta **443**, ed è quella che incontri quasi sempre. Accanto agli indirizzi da 32 bit (IPv4) ci sono quelli da 128 bit (IPv6), nati perché i primi non bastavano più. Il libro ne parla nel capitolo 4." },
      { type: "check", id: "c-ruolo", q: "Il tuo backend interroga il database. In quella conversazione, chi è il client?", answer: 0, options: [
        ["Il backend", "È lui che apre la conversazione. Verso i browser è un server, verso il database è un client: il ruolo dipende dalla sessione, non dalla macchina."],
        ["Il database", "Il database sta in ascolto e aspetta di essere contattato: è il server."],
        ["Nessuno dei due, sono entrambi server", "«Server» come nome di una macchina è un'altra cosa. Qui conta soltanto chi comincia."]] },
      { type: "work", body: "`EADDRINUSE: address already in use :::3000` vuol dire proprio questo: un altro processo sta già ascoltando su quella porta. Due processi non possono aspettare messaggi dietro lo stesso numero." },
    ],
    recap: ["Comunicano i processi, scambiandosi messaggi.", "Client è chi comincia la sessione, server è chi aspetta.", "Il socket è la porta fra il tuo codice e il trasporto. Per raggiungerlo servono indirizzo IP e numero di porta."],
    words: [["Processo", "Un programma in esecuzione su un host."], ["Client / server", "I due ruoli in una sessione: chi la comincia e chi aspetta di essere contattato."], ["Socket (API)", "L'interfaccia software attraverso cui un processo spedisce e riceve messaggi."], ["Indirizzo IP", "Il numero, di 32 bit in IPv4, che identifica un host."], ["Numero di porta", "Il numero che identifica un socket, e quindi un processo, dentro l'host."]],
  },
  {
    id: "2.1.3", n: "2.1.3", part: P1, title: "I servizi che un trasporto può offrire", subtitle: "Affidabilità, throughput, tempi, sicurezza", pages: "7–9",
    open: `Il processo ha spinto il messaggio fuori dal socket. Dall'altra parte c'è un protocollo di trasporto che deve portarlo a destinazione, e di solito **puoi scegliere quale**. Il libro la paragona alla scelta fra treno e aereo: il primo ti lascia in centro, il secondo ci mette meno. Nessuno dei due è migliore in assoluto, dipende da che cosa ti serve. Quindi, prima di scegliere: che cosa si può chiedere a un trasporto?`,
    blocks: [
      { type: "text", ref: "2.1.3", title: "Quattro cose da chiedere", body: `Il libro le raggruppa in quattro dimensioni. Per ora le guarda in astratto, come se potessi ordinare una rete su misura; quello che Internet offre davvero arriva nella sezione dopo.` },
      { type: "text", ref: "2.1.3+1", title: "1. Trasferimento affidabile", body: `In rete i pacchetti si perdono. Un router con la memoria piena scarta quelli in più; un pacchetto arriva con dei bit rovinati e viene buttato. Per la posta, un file, una pagina web o un bonifico, perderne uno è un disastro.

Se un protocollo garantisce che tutto arrivi, completo e senza errori, offre un **trasferimento affidabile** dei dati: il processo mette i dati nel socket e può smettere di pensarci. Altre applicazioni sono invece **tolleranti alle perdite**: in una telefonata o in un video, un pacchetto che manca è un piccolo disturbo, non la fine della chiamata.` },
      { type: "text", ref: "2.1.3+2", title: "2. Throughput", body: `Il **throughput** è la velocità con cui i bit arrivano al destinatario. Cambia in continuazione, perché la strada è condivisa con altre comunicazioni che vanno e vengono. Un servizio utile sarebbe quindi un minimo garantito: *almeno r bit al secondo, sempre*.

Lo vorrebbero le applicazioni **sensibili alla banda**. Una telefonata che codifica la voce a 32 kbps ha bisogno di 32 kbps: con la metà non diventa più lenta, diventa inutilizzabile, a meno di passare a una codifica più leggera. Le applicazioni **elastiche** usano invece quello che trovano. Posta, file e pagine web con poca banda arrivano più tardi, ma arrivano.` },
      { type: "text", ref: "2.1.3+3", title: "3. Tempi", body: `Un'altra garanzia possibile riguarda il ritardo: per esempio, *ogni bit arriva entro 100 ms*. La vorrebbero le applicazioni **interattive in tempo reale**: telefonate, videoconferenze, giochi in rete. Al telefono un ritardo lungo crea pause innaturali e ci si parla sopra; in un gioco passa troppo tempo fra il tuo gesto e la risposta. Per le altre applicazioni meno ritardo è sempre meglio, ma non c'è una soglia oltre la quale smettono di funzionare.` },
      { type: "scene", id: "laboratorio", title: "Quattro applicazioni, la stessa rete che peggiora" },
      { type: "text", ref: "2.1.3+4", title: "4. Sicurezza", body: `Infine un trasporto può proteggere i dati. Può **cifrarli** alla partenza e decifrarli all'arrivo, così chi li intercetta lungo la strada non li legge. Può garantire che nessuno li abbia modificati (*integrità*) e che dall'altra parte ci sia davvero chi dice di essere (*autenticazione*). Il libro approfondisce nel capitolo 8.` },
      { type: "check", id: "c-elastica", q: "Il throughput si dimezza all'improvviso. Quale di queste applicazioni continua a fare il suo lavoro?", answer: 0, options: [
        ["Il download di un file da 2 GB", "È elastica: ci mette il doppio, ma il file che arriva è identico."],
        ["Una telefonata a 32 kbps, con 40 kbps disponibili", "Le restano 20 kbps e gliene servono 32. O cambia codifica, o cade."],
        ["Una diretta video a 3 Mbps, con 4 Mbps disponibili", "Le restano 2 Mbps e ne consuma 3: si blocca."]] },
      { type: "rule", body: "Prima chiediti che cosa rovina la tua applicazione: un dato perso, poca banda o troppo ritardo. Poi scegli il trasporto." },
    ],
    recap: ["Affidabilità: tutto arriva, completo e corretto. Non serve a tutti.", "Throughput: le applicazioni sensibili alla banda hanno un minimo, quelle elastiche no.", "Tempi: contano per ciò che è interattivo in tempo reale.", "Sicurezza: cifratura, integrità, autenticazione."],
    words: [["Trasferimento affidabile", "Il protocollo garantisce che i dati arrivino completi e senza errori."], ["Tolleranti alle perdite", "Applicazioni che funzionano anche se qualche dato manca, come audio e video."], ["Throughput", "I bit al secondo che arrivano davvero al destinatario."], ["Sensibili alla banda", "Applicazioni che sotto un certo throughput non funzionano."], ["Elastiche", "Applicazioni che usano la banda che c'è, poca o tanta."]],
  },
  {
    id: "2.1.4", n: "2.1.4", part: P1, title: "I servizi che Internet offre davvero", subtitle: "TCP, UDP, TLS e quello che nessuno promette", pages: "9–13",
    open: `Finora abbiamo ordinato da un menu immaginario. Quello vero ha **due piatti: TCP e UDP**. Scegliere fra i due è una delle prime decisioni quando crei un'applicazione. Il libro parte dai bisogni di alcune applicazioni note, poi guarda che cosa offre ciascun protocollo, e alla fine fa i conti con quello che manca.`,
    blocks: [
      { type: "text", ref: "2.1.4", fig: "2.4", title: "Che cosa serve a chi", body: `Ecco le dimensioni della sezione precedente applicate a casi reali. La sicurezza ha una storia a parte, più sotto.

| Applicazione | Può perdere dati? | Throughput | Sensibile ai tempi?
| Trasferimento di file | no | elastico | no
| Posta elettronica | no | elastico | no
| Pagine web | no | elastico, bastano pochi kbps | no
| Telefonate e videochiamate | sì, qualcuno | audio: da pochi kbps a 1 Mbps; video: da 10 kbps a 5 Mbps | sì, centinaia di ms
| Streaming di video registrati | sì, qualcuno | come sopra | sì, ma di qualche secondo
| Giochi in rete | sì, qualcuno | da pochi kbps a 10 kbps | sì, centinaia di ms
| Messaggi sul telefono | no | elastico | sì e no` },
      { type: "text", ref: "2.1.4+1", title: "TCP: una connessione, e niente si perde", body: `Chi usa TCP riceve due servizi insieme.

• **Una connessione.** Prima dei dati, client e server si scambiano alcuni messaggi di controllo per prepararsi: è l'**handshake**, la stretta di mano. Da quel momento fra i due socket esiste una **connessione TCP**. È *full-duplex*, cioè tutti e due possono spedire nello stesso momento. Alla fine va chiusa.
• **Un trasferimento affidabile.** I byte che entrano in un socket escono dall'altro uguali, nello stesso ordine, senza buchi e senza doppioni.

TCP ha anche un **controllo di congestione**, che non serve a te ma a tutti gli altri: quando la rete è intasata rallenta chi spedisce, e cerca di dare a ogni connessione la sua giusta parte di banda.` },
      { type: "text", ref: "2.1.4+2", title: "UDP: il minimo indispensabile", body: `UDP non aggiunge quasi niente. Non c'è handshake, quindi il primo messaggio parte subito. Non c'è garanzia: un messaggio può **non arrivare mai**, e quelli che arrivano possono essere **fuori ordine**. Non c'è controllo di congestione: chi spedisce va alla velocità che vuole, anche se poi la rete ne consegna di meno.` },
      { type: "scene", id: "tcp-udp", title: "Quattro pacchetti, due modi di spedirli", intro: "Il tempo scorre verso il basso. In fondo vedi che cosa riceve l'applicazione, e quando." },
      { type: "text", ref: "2.1.4+3", title: "Mettere TCP in sicurezza: TLS", body: `Né TCP né UDP cifrano. Una password scritta in chiaro nel socket attraversa in chiaro **tutti** i collegamenti fino al destinatario, e chi ne controlla uno può leggerla. Per questo è nato **TLS** (*Transport Layer Security*), che aggiunge a TCP cifratura, integrità dei dati e autenticazione.

Attenzione a dove sta. **TLS non è un terzo protocollo di trasporto**: è codice del livello applicativo, una libreria che client e server includono, con un suo socket. Il processo scrive in chiaro nel socket TLS; TLS cifra e passa il risultato al socket TCP. All'arrivo succede il contrario.` },
      { type: "scene", id: "tls", title: "Che cosa vede chi ascolta il cavo" },
      { type: "today", body: "Il libro cita la versione 1.2 di TLS. Dal 2018 c'è la [1.3](https://www.rfc-editor.org/rfc/rfc8446), che apre la connessione con un giro di messaggi in meno." },
      { type: "text", ref: "2.1.4+4", fig: "2.5", title: "Quello che nessuno promette", body: `Riprendi le quattro dimensioni. Affidabilità: c'è TCP. Sicurezza: c'è TCP con TLS. **Throughput e tempi: non c'è nessuno.** Nessun protocollo di trasporto di Internet garantisce una banda minima o un ritardo massimo.

Eppure telefoniamo e videochiamiamo tutti i giorni. Queste applicazioni funzionano perché sono progettate per cavarsela senza garanzie, e di solito la rete basta. Ma se il ritardo diventa eccessivo o la banda crolla, nessun trucco le salva.

| Applicazione | Protocollo applicativo | Trasporto
| Posta elettronica | SMTP | TCP
| Accesso remoto | Telnet | TCP
| Web | HTTP | TCP
| Trasferimento di file | FTP | TCP
| Streaming video | HTTP, DASH | TCP
| Telefonate via Internet | SIP, RTP o protocolli proprietari | UDP o TCP

Le prime scelgono TCP per l'affidabilità. Le telefonate preferiscono UDP: qualche perdita la sopportano, mentre il controllo di congestione di TCP le rallenterebbe. Molti firewall però bloccano il traffico UDP, quindi tengono TCP come piano B.` },
      { type: "check", id: "c-chat", q: "Una chat deve mostrare tutti i messaggi, nell'ordine giusto. Che trasporto scegli?", answer: 0, options: [
        ["TCP", "Tutto e in ordine è esattamente quello che offre. Con UDP dovresti riscrivere tu le stesse cose."],
        ["UDP, perché è più veloce", "Un messaggio potrebbe sparire o arrivare dopo quello successivo, e toccherebbe a te accorgertene."],
        ["TLS, perché è più sicuro", "TLS non è un'alternativa: sta sopra TCP. La risposta completa è TCP, e sopra TLS."]] },
      { type: "work", body: "WebSocket, le richieste al backend, le connessioni al database: sotto c'è TCP. Se un'interfaccia in tempo reale va a scatti su una rete mobile, spesso è l'attesa che hai visto qui: un pacchetto perso ferma anche quelli arrivati dopo." },
    ],
    recap: ["TCP: handshake, tutto arriva e in ordine, rallenta se la rete è intasata.", "UDP: nessun preliminare e nessuna garanzia.", "TLS sta sopra TCP, nel livello applicativo, e aggiunge la sicurezza.", "Banda minima e ritardo massimo non li garantisce nessuno."],
    words: [["Handshake", "I messaggi di controllo che client e server si scambiano prima dei dati."], ["Connessione TCP", "Il legame fra due socket che nasce con l'handshake, usabile in entrambe le direzioni."], ["Controllo di congestione", "Il meccanismo con cui TCP rallenta quando la rete è intasata."], ["UDP", "Il trasporto minimo: spedisce senza handshake e senza garanzie."], ["TLS", "Una libreria del livello applicativo che cifra e autentica quello che passa in TCP."]],
  },
  {
    id: "2.1.5", n: "2.1.5", part: P1, title: "I protocolli a livello applicativo", subtitle: "Che cosa c'è scritto nei messaggi", pages: "13–14",
    open: `I processi si scambiano messaggi attraverso i socket, e TCP o UDP li trasportano. Manca un pezzo: **che cosa c'è scritto in quei messaggi?** Perché il browser di un'azienda si capisca con il server di un'altra serve un accordo preciso su come sono fatti e su quando si mandano. Quell'accordo è un **protocollo a livello applicativo**.`,
    blocks: [
      { type: "text", ref: "2.1.5", title: "Quattro cose su cui accordarsi", body: `Un protocollo a livello applicativo stabilisce:

• i **tipi** di messaggio, per esempio richiesta e risposta;
• la **sintassi**: quali campi ci sono e come si separano;
• la **semantica**: che cosa significa ogni campo;
• le **regole**: quando un processo manda un messaggio e come risponde a quelli che riceve.` },
      { type: "scene", id: "protocollo", title: "Le quattro cose in un messaggio vero", intro: "È una richiesta HTTP con la sua risposta. Tocca le parti evidenziate." },
      { type: "text", title: "Pubblici o proprietari", body: `Alcuni protocolli sono descritti in documenti pubblici, gli **RFC** (*Request for Comments*). HTTP è uno di questi, ed è per questo che qualunque browser che segue le regole può parlare con qualunque server che le segue. Altri sono **proprietari**, cioè tenuti riservati da chi li ha creati: l'esempio del libro è Skype.` },
      { type: "text", title: "Il protocollo non è l'applicazione", body: `HTTP è importante, ma è **solo un pezzo** del Web. Il Web è fatto anche di un formato per i documenti (HTML), dei browser e dei server web. Lo stesso vale per Netflix: ci sono i server con i film, quelli per gli abbonamenti, le app sui dispositivi, e un protocollo, DASH, che regola lo scambio fra app e server. Lo vedremo in [2.6.2](#2.6.2).` },
      { type: "scene", id: "pezzi", title: "Togli un pezzo al Web" },
      { type: "text", ref: "2.1.6", title: "2.1.6 Le applicazioni trattate nel libro", body: `Invece di fare un'enciclopedia, il libro ne sceglie cinque, diffuse e importanti: Web, posta elettronica, DNS, streaming video e P2P. Comincia dal Web per due motivi: lo usano tutti, e il suo protocollo è facile da capire. Il **DNS** è un caso a parte: nessuno lo usa di proposito, ma quasi tutte le altre applicazioni lo chiamano per tradurre i nomi in indirizzi. È l'esempio di una funzione vitale della rete costruita nel livello applicativo.` },
      { type: "check", id: "c-protocollo", q: "Due aziende diverse scrivono un browser e un server web senza mai parlarsi. Perché funzionano insieme?", answer: 2, options: [
        ["Usano entrambe TCP", "TCP consegna i byte, ma non dice che cosa significano. Potrebbero ricevere tutto e non capire niente."],
        ["Usano lo stesso linguaggio di programmazione", "Il linguaggio non esce dalla macchina. Sulla rete passano solo messaggi."],
        ["Seguono lo stesso protocollo pubblico", "L'RFC di HTTP fissa tipi, sintassi, semantica e regole. Chi lo rispetta si capisce con chiunque altro lo rispetti."]] },
      { type: "work", body: "Quando progetti un'API o i messaggi di una coda, stai scrivendo un piccolo protocollo. Le quattro voci sono una buona checklist: quali messaggi esistono, che forma hanno, che cosa significa ogni campo, chi risponde a chi e quando." },
    ],
    recap: ["Un protocollo applicativo fissa tipi, sintassi, semantica e regole dei messaggi.", "Se è pubblico, programmi scritti da aziende diverse si capiscono.", "È un pezzo dell'applicazione, non l'applicazione."],
    words: [["Protocollo a livello applicativo", "L'accordo su come sono fatti i messaggi fra i processi e su quando si mandano."], ["RFC", "I documenti pubblici che definiscono i protocolli di Internet."]],
  },
];

export const style = `
.tut .bars{margin-top:16px}.tut .bars p{display:grid;grid-template-columns:104px 1fr 108px;gap:12px;align-items:center;max-width:none;margin:0 0 8px;font-size:15px}.tut .bars .track i{padding:0}
.tut .lab{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-top:10px}.tut .lab h4{margin:0 0 6px;font-size:15px;color:var(--head)}.tut .lab p{margin:8px 0 0;font-size:14px;line-height:1.4;font-weight:600}
.tut .got{margin-top:14px}.tut .got div{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.tut .got b{display:grid;place-items:center;width:42px;height:42px;border:1px dashed var(--line2);border-radius:8px;font-size:19px;color:var(--head)}.tut .got b[data-on]{border:1px solid var(--blue);background:#1c2d4a}.tut .got span{font-size:15px;color:#fca5a5}
.tut .typed{width:100%;min-height:44px;padding:8px 12px;border:1px solid var(--line2);border-radius:8px;background:#0a0e14;color:var(--text);font:16px "JetBrains Mono",monospace}
@media(max-width:700px){.tut .lab{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.tut .bars p{grid-template-columns:84px 1fr 96px;gap:8px;font-size:14px}}`;
