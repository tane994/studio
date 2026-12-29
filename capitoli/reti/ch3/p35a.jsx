// Sezione 3.5, prima metà: la connessione, il segmento, i numeri, l'RTT
import { useState } from "react";
import { C, Hint, Inline, Slider, Stats, Stepper, Story, Tick, Toggle, Trace, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Flow, Label, Laptop, Letter, MapView, Phone, Rack, Router, Scene, Shadow, Timeline, along } from "kit";
import { MAPS } from "./maps.js";
import { Chart, Check, Clock, Cross, Defs3, Envelope, Header, Ram, Truck, Tunnel, polyline } from "./draw.jsx";

const TINT = ["#58a6ff", "#34d399", "#f472b6", "#f59e0b", "#a78bfa", "#22d3ee"];

// ---- modelli ------------------------------------------------------------------------------------------
// Rete a circuiti: ogni collegamento ha 4 linee, una per chiamata. TCP: nessuna linea riservata.
const LINES = 4;
export const network = ({ tcp, n }) => (tcp ? { open: n, refused: 0, share: 1 / n } : { open: Math.min(n, LINES), refused: Math.max(0, n - LINES), share: 1 / LINES });

// Il flusso di byte: le scritture si incollano, TCP taglia dove vuole lui
export function cut(writes, mss) {
  const total = writes.reduce((a, b) => a + b, 0), out = [];
  for (let at = 0; at < total; at += mss) out.push([at, Math.min(total, at + mss)]);
  return out;
}
const WRITES = [1500, 1000], CHIP = 250, MSS = 1000, READ = 1250;
export const mssFor = (mtu) => mtu - 40;

// Quanti segmenti per un file, e quale numero porta ognuno
export const FILE = 500000;
export const slices = (mss) => ({ count: Math.ceil(FILE / mss), last: FILE - (Math.ceil(FILE / mss) - 1) * mss });
export const seqOf = (k, mss) => (k - 1) * mss;

// Il riscontro: il primo byte che manca. pieces: [[primo, ultimo], ...] arrivati
export function ackOf(pieces) {
  let next = 0;
  for (const [a, b] of [...pieces].sort((p, q) => p[0] - q[0])) if (a <= next) next = Math.max(next, b + 1);
  return next;
}
const PIECES = [[0, 535], [536, 899], [900, 1000]];

// Misure di RTT, sempre uguali a ogni visita: un generatore con il seme
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export function samples(kind, n = 106) {
  const u = rng(kind === "calma" ? 7 : kind === "agitata" ? 21 : 5);
  return Array.from({ length: n }, (_, i) => {
    if (kind === "calma") return 196 + 12 * u();
    if (kind === "cambia") return (i < 45 ? 130 : 250) + 26 * (u() - 0.5);
    const base = 192 + 34 * u(), spike = u() < 0.36 ? 20 + 90 * u() : 0;
    return base + spike;
  });
}
export function estimate(list, { alpha = 0.125, beta = 0.25, k = 4 } = {}) {
  let est = list[0], dev = list[0] / 2;
  return list.map((s, i) => {
    const before = i ? est + k * dev : 1000;                                     // il timeout in vigore quando il segmento è partito
    if (i) { dev = (1 - beta) * dev + beta * Math.abs(s - est); est = (1 - alpha) * est + alpha * s; }
    return { s, est, dev, timeout: est + k * dev, before, alarm: s > before };
  });
}

// ---- 3.5.1: dove vive una connessione ----------------------------------------------------------------------
function Where() {
  const [tcp, setTcp] = useState(false), [n, setN] = useState(3), r = network({ tcp, n });
  return (
    <>
      <Toggle value={tcp} onChange={setTcp} options={[[false, "Una telefonata", "rete a circuiti"], [true, "Una connessione TCP", "Internet"]]} />
      <Slider label={tcp ? "Connessioni aperte" : "Telefonate in corso"} min={1} max={6} value={n} onChange={setN} />
      <Scene h={(w, nn) => (nn ? 330 : tcp ? 336 : 300)} label={tcp ? `${n} connessioni: lo stato sta nei due host` : `${r.open} telefonate su 4 linee, ${r.refused} rifiutate`}>
        {(w, nn) => {
          const y = 96, a = nn ? 34 : 84, b = w - (nn ? 26 : 72), mids = (nn ? [0.32, 0.68] : [0.27, 0.5, 0.73]).map((f) => lerp(a, b, f)), stops = [a, ...mids, b], R = nn ? 46 : 64, gap = nn ? 6 : 7;
          const card = (x, cw, lines, color) => <g><rect x={x - cw / 2} y={178} width={cw} height={(nn ? 24 : 26) + lines.length * 17} rx={6} fill="#0b0f16" stroke={color} />{lines.map((l, i) => <text key={i} x={x - cw / 2 + 10} y={200 + i * 17} fontSize={13} fill={l[1] || "#c9d1d9"} fontWeight={l[2] ? 600 : 400} style={l[2] ? undefined : { fontFamily: '"JetBrains Mono",monospace' }}>{l[0]}</text>)}</g>;
          const rows = Array.from({ length: n }, (_, i) => [`:${51324 + i * 53}`, TINT[i]]);
          return (
            <>
              {stops.slice(1).map((x, i) => {
                const p0 = stops[i] + (i ? 0 : nn ? 20 : 44), p1 = !tcp && i === stops.length - 2 ? x - (nn ? 38 : 40) : x;
                return tcp ? <g key={i}><Cable points={[[p0, y], [p1, y]]} w={nn ? 14 : 20} color={C.idle} lit={false} />{Array.from({ length: n }, (_, k) => <Flow key={k} points={[[p0, y - 5 + ((k * 7) % 11)], [p1, y - 5 + ((k * 7) % 11)]]} n={1} s={2 + k * 0.37} color={TINT[k]} r={3.4} />)}</g>
                  : <g key={i}>{Array.from({ length: LINES }, (_, k) => <Cable key={k} points={[[p0, y - 1.5 * gap + k * gap], [p1, y - 1.5 * gap + k * gap]]} w={3} color={k < r.open ? TINT[k] : C.idle} lit={k < r.open} />)}</g>;
              })}
              {tcp ? <><Laptop x={a} y={y + (nn ? 18 : 32)} w={nn ? 58 : 108} color={C.client} /><Rack x={b} y={y + (nn ? 32 : 44)} h={nn ? 62 : 88} /></>
                : [a, b].map((x, side) => Array.from({ length: n }, (_, i) => { const ph = nn ? 34 : 46, px = x + ((i % 3) - 1) * ph * 0.62 + (side ? (nn ? -10 : 8) : nn ? 2 : -8), py = y - 2 + Math.floor(i / 3) * (ph + 7), busy = i >= LINES; return <Phone key={`${side}${i}`} x={px} y={py + (n > 3 ? 0 : ph / 2)} h={ph}>{(pw, h) => <><rect width={pw} height={h} fill={busy ? "#2d1517" : "#0d1b2a"} /><path d={`M${pw * 0.25} ${h * 0.4}q${pw * 0.25} ${h * 0.24} ${pw * 0.5} 0`} fill="none" stroke={busy ? C.bad : TINT[i]} strokeWidth={pw * 0.2} strokeLinecap="round" /></>}</Phone>; }))}
              {mids.map((x, i) => <g key={i}><Router x={x} y={y + R / 2} h={R} seed={i + 1} /><Label x={x} y={y - R / 2 - 14} color="#8b949e">{tcp ? "router" : "centrale"}</Label></g>)}
              {tcp ? (
                <>{card(nn ? 58 : 100, nn ? 104 : 168, [[nn ? "ricorda" : "ricorda, per ognuna:", "#8b949e", true], ...rows], C.client)}{card(w - (nn ? 58 : 100), nn ? 104 : 168, [[nn ? "ricorda" : "ricorda, per ognuna:", "#8b949e", true], ...rows], C.server)}
                  {!nn && card(mids[1], 250, [["ricorda delle connessioni:", "#8b949e", true], ["niente"], ["vede solo datagrammi"]], "#3a4350")}{nn && <Label x={w / 2} y={210} color="#c9d1d9">i router: niente</Label>}</>
              ) : (
                mids.map((x, i) => <g key={i}>{card(x, nn ? 92 : 156, nn ? [["riservate", "#8b949e", true], [`${r.open} su ${LINES}`]] : [["tiene riservate", "#8b949e", true], [`${r.open} linee`], [`su ${LINES}`]], C.cache)}</g>)
              )}
              {!tcp && r.refused > 0 && <Label x={w / 2} y={nn ? 296 : 284} color="#fca5a5">{r.refused === 1 ? "una telefonata trova occupato" : `${r.refused} telefonate trovano occupato`}</Label>}
            </>
          );
        }}
      </Scene>
      <Hint>{tcp ? "I pacchetti di tutti si mescolano sugli stessi cavi. Nessuno ha una corsia riservata, e in mezzo nessuno sa chi sta parlando con chi: la connessione esiste solo nella memoria dei due host." : "Ogni telefonata occupa una linea in tutte le centrali, anche quando i due stanno zitti. Finite le linee, la successiva trova occupato."}</Hint>
    </>
  );
}

// ---- 3.5.1: i due buffer --------------------------------------------------------------------------------------------
const bufTold = [
  "Un processo per parte, un socket per parte. Sotto ogni socket TCP ha riservato della memoria durante l'handshake: qui vedi il **buffer di invio** del client e il **buffer di ricezione** del server.",
  "L'applicazione scrive due volte nel socket: prima 1.500 byte, poi 1.000. Per lei è finita. In realtà i byte sono ancora qui, nel buffer di invio.",
  "Ogni tanto TCP ne prende un pezzo e ne fa un **segmento**. Qui al massimo 1.000 byte l'uno: ne escono tre. Il secondo contiene la fine della prima scrittura e l'inizio della seconda.",
  "I segmenti viaggiano, ognuno nel suo datagramma, e i dati finiscono nel buffer di ricezione. Una copia resta nel buffer di invio finché non arriva il riscontro.",
  "L'applicazione legge quando vuole, e quanto vuole: qui due volte 1.250 byte. Due scritture, tre segmenti, due letture: **l'ordine si conserva, i confini no**.",
];
const colorAt = (byte) => (byte < WRITES[0] ? C.client : C.ok);
function Buffers() {
  const total = WRITES[0] + WRITES[1], chips = Array.from({ length: total / CHIP }, (_, i) => colorAt(i * CHIP)), parts = cut(WRITES, MSS);
  return (
    <Story frames={bufTold} ms={1500}>
      {(t, i) => (
        <Scene h={(w, n) => (n ? 440 : 258)} label="Il buffer di invio del client, i segmenti in viaggio, il buffer di ricezione del server">
          {(w, n) => {
            const f = i ? clamp(t - (i - 1)) : 0, bw = n ? w - 24 : Math.min(300, w * 0.34), xa = n ? w / 2 : bw / 2 + 24, xb = n ? w / 2 : w - bw / 2 - 24, ya = n ? 132 : 190, yb = n ? 412 : 190, slots = 12;
            const inA = i === 0 ? 0 : i === 1 ? Math.ceil(ease(f) * chips.length) : chips.length, inB = i < 3 ? 0 : i === 3 ? Math.floor(clamp(f * 1.35 - 0.35) * chips.length + 0.001) : chips.length, taken = i === 4 ? Math.floor(ease(f) * 2.001) * (READ / CHIP) : 0;
            const cellsA = Array.from({ length: slots }, (_, k) => (k < inA ? (i >= 3 ? chips[k] + "55" : chips[k]) : null)), cellsB = Array.from({ length: slots }, (_, k) => (k < inB && k >= taken ? chips[k] : null));
            const seg = (k, x, y, sw) => { const [p, q] = parts[k], len = (q - p) / MSS; return <g key={k}><rect x={x - (sw * len) / 2 - 14} y={y - 15} width={sw * len + 28} height={30} rx={3} fill="url(#k-paper)" stroke="#59636f" /><rect x={x - (sw * len) / 2 - 11} y={y - 12} width={9} height={24} rx={1.5} fill={C.server} />{Array.from({ length: (q - p) / CHIP }, (_, j) => <rect key={j} x={x - (sw * len) / 2 + 2 + (j * sw) / 4} y={y - 11} width={sw / 4 - 3} height={22} rx={1.5} fill={colorAt(p + j * CHIP)} />)}</g>; };
            const road = n ? [[w / 2, ya + 22], [w / 2, yb - 126]] : [[xa + bw / 2 + 6, 172], [xb - bw / 2 - 6, 172]];
            return (
              <>
                {[[xa, ya, "Client", "Processo che scrive", C.client], [xb, yb, "Server", "Processo che legge", C.server]].map(([x, y, , who, color], k) => <g key={k}><rect x={x - bw / 2 - 10} y={y - (n ? 122 : 176)} width={bw + 20} height={n ? 142 : 200} rx={8} fill="#10151d" stroke="#2f3843" /><rect x={x - bw / 2} y={y - (n ? 114 : 166)} width={bw} height={n ? 34 : 60} rx={6} fill={(i === 1 && !k) || (i === 4 && k) ? "#1c3a63" : "#152238"} stroke="#36506f" /><Label x={x} y={y - (n ? 92 : 130)} bold color="#e6edf3">{who}</Label><rect x={x - 34} y={y - (n ? 84 : 112)} width={68} height={22} rx={4} fill="#26303c" stroke={color} /><text x={x} y={y - (n ? 68.5 : 96.5)} textAnchor="middle" fontSize={13} fontWeight={600} fill="#e6edf3">socket</text></g>)}
                <Ram x={xa} y={ya} w={bw} cells={cellsA} /><Ram x={xb} y={yb} w={bw} cells={cellsB} />
                <Label x={xa} y={ya + (n ? 15 : 18)} color="#9cc9ff">buffer di invio</Label><Label x={xb} y={yb + (n ? 15 : 18)} color="#c4b5fd">buffer di ricezione</Label>
                <Cable points={road} w={7} color={C.client} />
                {i === 2 && [0, 1, 2].map((k) => seg(k, n ? w / 2 : w / 2, n ? ya + 46 + k * 38 : 62 + k * 37, n ? 116 : 128))}
                {i === 3 && f < 0.97 && [0, 1, 2].map((k) => { const p = along(road, clamp(f * 1.6 - k * 0.28)); return clamp(f * 1.6 - k * 0.28) < 1 && <g key={k}>{seg(k, p[0], p[1], n ? 70 : 64)}</g>; })}
                {i === 1 && <Label x={xa} y={n ? 6 : ya + 40} color="#c9d1d9">{n ? "" : "1.500 byte e poi 1.000"}</Label>}
                {i === 4 && taken > 0 && <Label x={xb} y={n ? yb - 128 : yb + 40} color="#c9d1d9">{n ? "" : `letti ${num(taken * CHIP)} byte su 2.500`}</Label>}
                {i === 2 && !n && <Label x={w / 2} y={32} color="#c9d1d9">tre segmenti</Label>}{!n && <Label x={w / 2} y={214} color="#8b949e">Internet</Label>}
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- 3.5.1: MTU e MSS --------------------------------------------------------------------------------------------------
const ROADS = [[1500, "Ethernet"], [1492, "PPPoE"], [1420, "VPN"]];
function Mtu() {
  const [road, setRoad] = useState(1420), [mss, setMss] = useState(1460), size = mss + 40, path = Math.min(1500, road), ok = size <= path, s = useStepper(20, { ms: 130 }), high = (v) => 40 + (v - 1390) * 0.42, change = (set) => (v) => { set(v); s.restart(); };
  return (
    <>
      <Toggle label="Il collegamento di mezzo" value={road} onChange={change(setRoad)} options={ROADS.map(([v, name]) => [v, name, `MTU ${num(v)}`])} />
      <Slider label="MSS scelto" min={1360} max={1460} step={4} value={mss} show={`${num(mss)} B`} onChange={change(setMss)} />
      <Scene h={(w, n) => (n ? 196 : 224)} label={ok ? "Il camion passa in tutte le gallerie" : "Il camion non passa nella galleria di mezzo"}>
        {(w, n) => {
          const G = n ? 158 : 184, xs = (n ? [0.2, 0.52, 0.84] : [0.16, 0.45, 0.74]).map((f) => f * w), k = n ? 0.8 : 1, tw = n ? 78 : 150, f = s.t / 20, stop = ok ? w - tw * 0.5 - (n ? 2 : 10) : xs[1] - (n ? 30 : 60) - tw * 0.5, x = lerp(-tw * 0.6, stop, ease(f)), mtus = [1500, road, 1500], T = n ? 72 : 122;
          return (
            <>
              {xs.map((c, i) => <Tunnel key={i} x={c} y={G} w={T} h={high(mtus[i]) * k + 12} hill={(n ? 112 : 142) + (i === 1 ? 10 : 0)} back />)}
              <rect x={0} y={G} width={w} height={44} fill="url(#t-road)" /><path d={`M0 ${G + 20}H${w}`} stroke="#c9d1d9" strokeOpacity={0.35} strokeDasharray="14 12" />
              {xs.map((c, i) => <Tunnel key={i} x={c} y={G} w={T} h={high(mtus[i]) * k + 12} color={i === 1 && !ok ? C.bad : "#facc15"} />)}
              <Truck x={x} y={G + 6} w={tw} tall={high(size) * k - 6} color={ok ? C.client : C.bad} label={n ? undefined : num(size)} />
              {xs.map((c, i) => <Label key={i} x={c} y={G - (n ? 92 : 116)} bold color={i === 1 && !ok ? "#fca5a5" : "#e2e8f0"}>{n ? num(mtus[i]) : `max ${num(mtus[i])} byte`}</Label>)}
              {!ok && f > 0.95 && <Cross x={xs[1] - (n ? 18 : 34)} y={G - (n ? 62 : 84)} r={n ? 7 : 9} />}{ok && f > 0.95 && <Check x={w - (n ? 16 : 30)} y={G - (n ? 78 : 100)} />}
            </>
          );
        }}
      </Scene>
      <Stats items={[[num(size), "byte in tutto: MSS + 40 di header", ok ? C.client : C.bad], [num(path), "la galleria più bassa (path MTU)", "#facc15"], [num(mssFor(path)), "l'MSS più grande che passa"]]} />
      <Hint>{ok ? (mss === mssFor(path) ? "È il valore giusto: riempie la galleria più bassa senza toccarla." : "Passa, ma avanza spazio: con segmenti più piccoli servono più header per gli stessi dati.") : `Un segmento così non passa: il tratto di mezzo accetta al massimo ${num(road)} byte.`} Le altezze sono esagerate, per far vedere la differenza.</Hint>
    </>
  );
}

// ---- 3.5.2: il segmento smontato --------------------------------------------------------------------------------------------
const FLAGS = ["CWR", "ECE", "URG", "ACK", "PSH", "RST", "SYN", "FIN"];
const SHOTS = {
  syn: { name: "Apertura", seq: "2.873.401.556", ack: "0", len: "8", win: "64.240", sum: "0x6b1e", flags: ["SYN"], opt: "MSS 1.460 · window scale 7 · SACK", data: null, note: "Il primo segmento di una connessione: non porta dati, ma propone un MSS nelle opzioni." },
  dati: { name: "Una richiesta HTTP", seq: "2.873.401.557", ack: "990.214.018", len: "5", win: "502", sum: "0x91c4", flags: ["ACK"], opt: null, data: "GET /menu HTTP/1.1 …", note: "Un segmento normale: dati da una parte, conferma di quelli ricevuti dall'altra." },
  fin: { name: "Chiusura", seq: "2.873.401.635", ack: "990.219.402", len: "5", win: "501", sum: "0x0d77", flags: ["ACK", "FIN"], opt: null, data: null, note: "L'ultimo: «non ho altro da dire». Un header e basta." },
};
function TcpSegment() {
  const [which, setWhich] = useState("dati"), x = SHOTS[which];
  const about = {
    src: ["Porta di origine e di destinazione", "Come in UDP: servono al multiplexing e al demultiplexing."], dst: ["Porta di destinazione", "Qui 443, cioè HTTPS. Insieme alla porta di origine e ai due indirizzi IP dice di quale connessione si tratta."],
    seq: ["Numero di sequenza", "32 bit. La posizione del primo byte di dati di questo segmento nel flusso di chi spedisce. Lo vediamo fra poco."],
    ack: ["Numero di riscontro", "32 bit. Il prossimo byte che chi spedisce si aspetta *dall'altro*. Vale solo se il flag ACK è a 1."],
    len: ["Lunghezza dell'header", `4 bit, e conta **parole da 32 bit**: ${x.len} parole sono ${+x.len * 4} byte. Serve perché le opzioni possono allungare l'header. Di solito non ce ne sono, e il valore è 5.`],
    res: ["Non usati", "Quattro bit lasciati liberi per il futuro."],
    flags: ["Flag", "Otto interruttori da un bit. Dicono che tipo di segmento è questo: li trovi accesi o spenti qui sotto, e spiegati nella tabella dopo la figura."],
    win: ["Finestra di ricezione", "16 bit. Quanti byte chi spedisce questo segmento è disposto a **ricevere**. È lo strumento del controllo di flusso, in [3.5.5](#3.5.5)."],
    sum: ["Checksum", "16 bit, lo stesso conto che hai visto in [3.3.2](#3.3.2)."],
    urg: ["Puntatore urgente", "16 bit. Segna dove finiscono i dati urgenti, se il flag URG è acceso. Nella pratica non si usa."],
    ...(x.opt ? { opt: ["Opzioni", "Facoltative e di lunghezza variabile. Servono per esempio a mettersi d'accordo sull'MSS, ad allargare la finestra sulle reti molto veloci (*window scaling*) e a segnare l'ora di partenza (*timestamp*)."] } : {}),
    data: ["Dati", x.data ? "Un pezzo del flusso di byte dell'applicazione, al massimo un MSS." : "Vuoto. Un segmento può esistere anche solo per il suo header."],
  };
  const f = [
    { id: "src", name: "Porta di origine", short: "Porta orig.", bits: 16, value: "51.324".replace(".", ""), color: "#58a6ff" }, { id: "dst", name: "Porta di destinazione", short: "Porta dest.", bits: 16, value: "443", color: "#58a6ff" },
    { id: "seq", name: "Numero di sequenza", bits: 32, value: x.seq, color: "#34d399" }, { id: "ack", name: "Numero di riscontro", bits: 32, value: x.ack, color: "#34d399" },
    { id: "len", name: "Lung.", short: "Lun.", bits: 4, value: x.len, color: "#8b949e" }, { id: "res", name: "liberi", short: "", bits: 4, value: "0", color: "#4b5665" }, { id: "flags", name: "Flag", bits: 8, value: x.flags.length > 1 ? "2 accesi" : "1 acceso", color: "#f59e0b" }, { id: "win", name: "Finestra di ricezione", short: "Finestra", bits: 16, value: x.win, color: "#a78bfa" },
    { id: "sum", name: "Checksum", bits: 16, value: x.sum, color: "#8b949e" }, { id: "urg", name: "Puntatore urgente", short: "Punt. urgente", bits: 16, value: "0", color: "#4b5665" },
    ...(x.opt ? [{ id: "opt", name: "Opzioni (12 byte)", bits: 32, value: x.opt, color: "#f472b6", h: 64 }] : []), { id: "data", name: x.data ? "Dati" : "Dati: nessuno", bits: 32, value: x.data ?? "", color: "#c9d1d9", h: x.data ? 76 : 42 },
  ];
  return (
    <>
      <Toggle value={which} onChange={setWhich} options={Object.entries(SHOTS).map(([k, v]) => [k, v.name])} />
      <Header key={which} label="Il segmento TCP" start="seq" about={about} fields={f} />
      <div className="lamps" role="img" aria-label={`Flag accesi: ${x.flags.join(", ")}`}>{FLAGS.map((n) => <span key={n} data-on={x.flags.includes(n) ? "" : undefined}><i />{n}</span>)}</div>
      <Hint>{x.note}</Hint>
    </>
  );
}

// ---- 3.5.2: il metro dei byte ----------------------------------------------------------------------------------------------------
function Tape() {
  const [mss, setMss] = useState(1000), info = slices(mss), [k0, setK] = useState(3), k = Math.min(k0, info.count), a = seqOf(k, mss), b = Math.min(FILE, a + mss) - 1;
  return (
    <>
      <Toggle label="MSS" value={mss} onChange={setMss} options={[[500, "500 byte"], [1000, "1.000 byte"], [1460, "1.460 byte"]]} />
      <Slider label="Segmento numero" min={1} max={info.count} value={k} show={num(k)} onChange={setK} />
      <Scene h={(w, n) => (n ? 236 : 244)} label={`Il segmento ${k} contiene i byte da ${a} a ${b} e porta il numero di sequenza ${a}`}>
        {(w, n) => {
          const y = n ? 150 : 158, th = n ? 44 : 50, unit = (w * (n ? 0.62 : 0.34)) / mss, m = w / 2, X = (v) => m + (v - (a + mss / 2)) * unit, first = Math.max(0, k - 3), show = Array.from({ length: 6 }, (_, i) => first + i).filter((j) => j <= info.count);
          return (
            <>
              <Shadow x={m} y={y + th + 6} w={w} h={12} />
              {show.map((j) => { const p = seqOf(j + 1, mss), q = Math.min(FILE, p + mss); if (p >= FILE) return null; const on = j + 1 === k, x0 = X(p), x1 = X(q); return (
                <g key={j}>
                  <rect x={x0} y={y - (on ? 8 : 0)} width={Math.max(0, x1 - x0 - 2)} height={th} fill={on ? C.client : "url(#t-tape)"} stroke="#8a6a10" strokeWidth={0.8} />
                  {Array.from({ length: 11 }, (_, i) => p + (i * mss) / 10).filter((v) => v < q).map((v, i) => <line key={i} x1={X(v) + 0.5} x2={X(v) + 0.5} y1={y - (on ? 8 : 0)} y2={y - (on ? 8 : 0) + (i % 5 ? 9 : 16)} stroke={on ? "#08213f" : "#5d4708"} strokeWidth={i % 5 ? 1 : 2} />)}
                  {x1 - Math.max(0, x0) > 74 && x0 < w - 60 && <text x={Math.max(5, x0 + 5)} y={y + th - 8 - (on ? 8 : 0)} fontSize={n ? 13 : 15} fontWeight={700} fill={on ? "#05101f" : "#3d2e03"} style={{ fontFamily: '"JetBrains Mono",monospace' }}>{num(p)}</text>}
                </g>
              ); })}
              <Envelope x={m} y={n ? 60 : 64} w={n ? 176 : 206} level={2} port={443} text={`${num(b - a + 1)} B`} color={C.client} /><path d={`M${m} ${n ? 102 : 112}V${y - 12}`} stroke="#9cc9ff" strokeWidth={1.6} strokeDasharray="3 4" />
              <Label x={m} y={n ? 214 : 232} bold color="#9cc9ff">{n ? `sequenza ${num(a)}` : `numero di sequenza ${num(a)}: il suo primo byte. L'ultimo è il ${num(b)}`}</Label>
              {n && <Label x={m} y={232} color="#c9d1d9">{`byte da ${num(a)} a ${num(b)}`}</Label>}
            </>
          );
        }}
      </Scene>
      <Stats items={[[num(info.count), "segmenti per 500.000 byte", C.client], [num(info.last), "byte nell'ultimo"], [num(seqOf(info.count, mss)), "il numero dell'ultimo"]]} />
    </>
  );
}

// ---- 3.5.2: il primo byte che manca ----------------------------------------------------------------------------------------------------
function Holes() {
  const [got, setGot] = useState([true, false, true]), list = PIECES.filter((_, i) => got[i]), ack = ackOf(list), early = list.filter(([a]) => a > ack).length;
  return (
    <>
      <div className="pick"><p className="label">Che cosa è arrivato ad A</p><div className="ticks">{PIECES.map(([a, b], i) => <Tick key={i} checked={got[i]} onChange={(v) => setGot(got.map((g, j) => (j === i ? v : g)))}>{`byte ${num(a)}–${num(b)}`}</Tick>)}</div></div>
      <Scene h={(w, n) => (n ? 236 : 232)} label={`Il prossimo byte che A aspetta è il ${ack}`}>
        {(w, n) => {
          const l = n ? 12 : 60, r = w - (n ? 12 : 60), X = (v) => l + (v / 1001) * (r - l), y = 104, h = 46, x = X(Math.min(ack, 1001));
          return (
            <>
              <rect x={l} y={y} width={r - l} height={h} rx={3} fill="#0a0d12" stroke="#4b5665" strokeDasharray="5 5" />
              {PIECES.map(([a, b], i) => got[i] && <g key={i}><rect x={X(a)} y={y} width={X(b + 1) - X(a) - 1.5} height={h} fill={a < ack ? C.ok : C.cache} /><rect x={X(a)} y={y} width={X(b + 1) - X(a) - 1.5} height={h / 2} fill="url(#t-gloss)" /></g>)}
              {PIECES.map(([a], i) => <g key={i}><line x1={X(a)} x2={X(a)} y1={y + h} y2={y + h + 8} stroke="#8b949e" /><Label x={X(a) + (i === 2 ? 6 : 0)} y={y + h + 24} color="#c9d1d9">{num(a)}</Label></g>)}
              {!got[1] && got[2] && <Label x={(X(536) + X(900)) / 2} y={y + h / 2 + 5} color="#8b949e">{n ? "manca" : "mancano 364 byte"}</Label>}
              <path d={`M${x} ${y - 4}l-7 -13h14z`} fill="#fff" /><rect x={clamp(x - 82, 4, w - 168)} y={y - 62} width={164} height={42} rx={7} fill="#0b2a4a" stroke={C.client} strokeWidth={1.6} /><text x={clamp(x - 82, 4, w - 168) + 82} y={y - 36} textAnchor="middle" fontSize={16} fontWeight={700} fill="#fff">{`riscontro: ${num(ack)}`}</text>
              <Label x={n ? w / 2 : l} y={y + h + 62} anchor={n ? "middle" : "start"} color={early ? "#fcd34d" : "#a7f3d0"}>{early ? (n ? "un pezzo in anticipo: lo tiene da parte" : "Il pezzo giallo è arrivato in anticipo: A lo tiene da parte, ma nel riscontro non può dirlo.") : ack === 0 ? "ancora niente: aspetta il byte 0" : n ? "tutto in ordine fin qui" : `Tutto in ordine fino al byte ${num(ack - 1)}.`}</Label>
            </>
          );
        }}
      </Scene>
      <Trace>{`arrivati: ${list.map(([a, b]) => `${num(a)}–${num(b)}`).join(", ") || "niente"}\nprimo byte che manca: ${num(ack)}   →   campo riscontro = ${num(ack)}`}</Trace>
    </>
  );
}

// ---- 3.5.2: una lettera con Telnet ----------------------------------------------------------------------------------------------------------
const telTold = [
  "Una sessione Telnet è già aperta. Il client ha scelto 42 come numero iniziale, il server 79: quindi il client aspetta il byte 79 e il server aspetta il byte 42.",
  "Premi **C**. Parte un segmento con un solo byte di dati. Numero di sequenza **42**. Riscontro **79**, perché dal server non è ancora arrivato niente.",
  "Il server risponde con un segmento che fa due cose: conferma (riscontro **43**, cioè «il 42 ce l'ho») e rimanda indietro la lettera, con sequenza **79**. Solo adesso la C compare sullo schermo.",
  "Il client conferma l'eco: riscontro **80**. Non ha niente da scrivere, quindi il segmento è vuoto. Un numero di sequenza però lo deve mettere: tocca al **43**.",
];
function Telnet() {
  return (
    <Story frames={telTold} ms={1400}>
      {(t, i) => (
        <Timeline label="Tre segmenti: la lettera C, l'eco, la conferma" t={t} end={3.1} px={58} top={150}
          actors={[{ id: "a", name: "Host A, il client", short: "Client", color: C.client, draw: (x, y, n) => <Laptop x={x} y={y} w={n ? 64 : 150}>{(w, h) => <><rect width={w} height={h} fill="#06090d" /><text x={w * 0.07} y={n ? 17 : h * 0.3} fontSize={n ? 13 : 15} fill="#7ee787" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{n ? "$ " : "login: "}{t >= 2 ? "C" : ""}<tspan fill="#c9d1d9">▌</tspan></text>{i >= 1 && t < 2 && !n && <text x={w * 0.07} y={h * 0.72} fontSize={13} fill="#8b949e">premuta: C</text>}</>}</Laptop> }, { id: "b", name: "Host B, il server", short: "Server", color: C.server, draw: (x, y, n) => <Rack x={x} y={y} h={n ? 78 : 112} /> }]}
          messages={[{ from: "a", to: "b", at: 0, took: 0.96, label: "seq 42, ack 79, dati 'C'", short: "42, 79, 'C'", color: C.client }, { from: "b", to: "a", at: 1, took: 0.96, label: "seq 79, ack 43, dati 'C'", short: "79, 43, 'C'" }, { from: "a", to: "b", at: 2, took: 0.96, label: "seq 43, ack 80", short: "43, 80", color: C.client }].filter((_, k) => i > k)} />
      )}
    </Story>
  );
}

// ---- 3.5.3: misurare un giro sulla carta ---------------------------------------------------------------------------------------------------------
const RUN = samples("agitata").slice(0, 8);
function Lap() {
  const s = useStepper(RUN.length, { ms: 1500, from: 2.35 }), i = Math.min(RUN.length - 1, Math.floor(s.t)), f = s.t >= RUN.length ? 1 : s.t - i, M = MAPS.atlantico, done = Math.floor(s.t + 1e-6), now = RUN[i] * f;
  return (
    <>
      <MapView map={M} areas={{ Massachusetts: C.client, France: C.server }} zoom={{ x: 14, y: 0, w: 890, h: 400 }} label="Un segmento va da Amherst a Sophia Antipolis e il riscontro torna: il cronometro misura il giro">
        {(at, go, w, n) => {
          const a = at("amherst"), b = at("sophia"), k = n ? 0.62 : 1, back = f > 0.5, p = go("cavo", back ? 2 - 2 * f : 2 * f), line = Array.from({ length: 61 }, (_, j) => go("cavo", j / 60));
          return (
            <>
              <path d={polyline(line)} fill="none" stroke="#05080c" strokeWidth={6} /><path d={polyline(line)} fill="none" stroke={C.idle} strokeWidth={2.2} />
              <Laptop x={a[0] - (n ? 12 : 34)} y={a[1] + 18 * k} w={n ? 46 : 88} color={C.client} /><Rack x={b[0] + (n ? 12 : 24)} y={b[1] + 38 * k} h={n ? 44 : 78} />
              {f < 1 && <Letter x={p[0]} y={p[1]} w={n ? 20 : 30} color={back ? C.server : C.client} />}{!n && f < 1 && <Label x={p[0]} y={p[1] - 18} color="#e2e8f0">{back ? "riscontro" : "segmento"}</Label>}
              <Clock x={w * 0.47} y={n ? 104 : 262} r={n ? 20 : 38} f={(now % 200) / 200} color={C.cache} /><Label x={w * 0.47} y={n ? 146 : 326} bold size={n ? 14 : 18} color="#fcd34d">{`${num(now)} ms`}</Label>
              <Label x={a[0] - (n ? 12 : 34)} y={a[1] - (n ? 30 : 56)} bold color="#e2e8f0">Amherst</Label><Label x={b[0] + (n ? 0 : 12)} y={b[1] - (n ? 28 : 54)} bold color="#e2e8f0">Sophia Antipolis</Label>
            </>
          );
        }}
      </MapView>
      <div className="laps" role="img" aria-label="Le misure prese finora">{RUN.map((v, k) => <span key={k} data-on={k < done ? "" : undefined}><i style={{ height: k < done ? `${((v - 100) / 250) * 100}%` : 0 }} /><b>{k < done ? num(v) : ""}</b></span>)}</div>
      <Stepper s={s} />
      <Hint>Il tracciato sulla carta è lungo circa {num(Math.round(MAPS.atlantico.routes.cavo.km / 100) * 100)} km. Nella fibra la luce ci mette una settantina di millisecondi, andata e ritorno: il resto sono le code nei router, il lavoro dei due host e una strada vera meno diritta. Le misure sono simulate.</Hint>
    </>
  );
}

// ---- 3.5.3: la stima -----------------------------------------------------------------------------------------------------------------------------------
const NETS = [["agitata", "Rete agitata"], ["calma", "Rete tranquilla"], ["cambia", "La strada cambia"]];
const ALPHAS = [0.02, 0.05, 0.125, 0.25, 0.5, 1];
function Estimate() {
  const [net, setNet] = useState("agitata"), [ai, setAi] = useState(2), alpha = ALPHAS[ai], list = samples(net), e = estimate(list, { alpha }), at = 60, x = e[at], prev = e[at - 1];
  return (
    <>
      <Toggle value={net} onChange={setNet} options={NETS} />
      <Slider label="α, il peso dell'ultima misura" min={0} max={5} value={ai} show={num(alpha, 3).replace(/0+$/, "").replace(/,$/, "")} onChange={setAi} />
      <Chart h={300} x={[0, 105]} y={[80, 360]} xt={[0, 15, 30, 45, 60, 75, 90, 105]} yt={[100, 150, 200, 250, 300, 350]} xl="secondi" yl="ms" label={`Le misure dell'RTT e la stima con α = ${alpha}`}>
        {(X, Y, w, n) => <><path d={polyline(list.map((v, i) => [X(i), Y(v)]))} fill="none" stroke={C.client} strokeWidth={1.3} opacity={0.85} />{!n && list.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r={1.8} fill={C.client} />)}<path d={polyline(e.map((o, i) => [X(i), Y(o.est)]))} fill="none" stroke="#0b0f16" strokeWidth={6} /><path d={polyline(e.map((o, i) => [X(i), Y(o.est)]))} fill="none" stroke={C.cache} strokeWidth={3} /></>}
      </Chart>
      <ul className="key"><li><i style={{ background: C.client }} />SampleRTT, le misure</li><li><i style={{ background: C.cache }} />EstimatedRTT, la stima</li></ul>
      <Trace>{`EstimatedRTT = ${num(1 - alpha, 3)} · ${num(prev.est, 1)} + ${num(alpha, 3)} · ${num(x.s, 1)} = ${num(x.est, 1)} ms      (misura del secondo ${at})`}</Trace>
      <Hint>{alpha === 1 ? "Con α = 1 la stima è l'ultima misura, e balla quanto lei." : alpha < 0.1 ? (net === "cambia" ? "Troppa memoria: la strada è cambiata da un pezzo e la stima non se n'è ancora accorta." : "La linea è liscissima. Ma prova con «La strada cambia»: ci mette un'eternità ad adattarsi.") : alpha > 0.2 ? "Più nervosa: ogni picco se la porta dietro." : "Il valore consigliato: liscia i picchi, e in poche decine di misure si adatta se la strada cambia."}</Hint>
    </>
  );
}

// ---- 3.5.3: il timeout ------------------------------------------------------------------------------------------------------------------------------------------
export function judge(net, k) { const e = estimate(samples(net), { k }), rest = e.slice(5); return { alarms: rest.filter((o) => o.alarm).length, wait: rest.reduce((a, o) => a + o.before, 0) / rest.length, n: rest.length, e }; }
function Timeout() {
  const [net, setNet] = useState("agitata"), [k, setK] = useState(4), r = judge(net, k), top = 600;
  return (
    <>
      <Toggle value={net} onChange={setNet} options={NETS} />
      <Slider label="Margine, in DevRTT" min={0} max={8} value={k} show={`${k} ×`} onChange={setK} />
      <Chart h={310} x={[0, 105]} y={[80, top]} xt={[0, 15, 30, 45, 60, 75, 90, 105]} yt={[100, 200, 300, 400, 500, 600]} xl="secondi" yl="ms" label={`Con un margine di ${k} DevRTT i falsi allarmi sono ${r.alarms}`}>
        {(X, Y, w, n) => {
          const cap = (v) => Y(Math.min(top, v)), line = r.e.map((o, i) => [X(i), cap(o.before)]).slice(1);
          return <><path d={`${polyline(line)}L${X(105)} ${Y(80)}L${X(1)} ${Y(80)}z`} fill={C.bad} opacity={0.07} /><path d={polyline(r.e.map((o, i) => [X(i), Y(o.s)]))} fill="none" stroke={C.client} strokeWidth={1.3} opacity={0.85} /><path d={polyline(r.e.map((o, i) => [X(i), Y(o.est)]))} fill="none" stroke={C.cache} strokeWidth={2} /><path d={polyline(line)} fill="none" stroke={C.bad} strokeWidth={2.4} />{r.e.map((o, i) => i > 4 && o.alarm && <circle key={i} cx={X(i)} cy={Y(o.s)} r={n ? 3.5 : 5} fill={C.bad} stroke="#fff" strokeWidth={1.4} />)}</>;
        }}
      </Chart>
      <ul className="key"><li><i style={{ background: C.client }} />SampleRTT</li><li><i style={{ background: C.cache }} />EstimatedRTT</li><li><i style={{ background: C.bad }} />TimeoutInterval</li></ul>
      <Stats items={[[num(r.alarms), `falsi allarmi su ${r.n}`, C.bad], [`${num(r.wait)} ms`, "l'attesa media prima di rispedire"]]} />
      <Hint>{k === 0 ? "Senza margine il timer scade in continuazione per segmenti che stavano arrivando benissimo." : k < 4 ? "Ancora parecchi segmenti rispediti per niente." : k > 5 ? "Quasi nessun falso allarme, ma quando un segmento si perde davvero si resta fermi molto di più." : "Pochi falsi allarmi, e un'attesa ragionevole quando qualcosa si perde davvero."} I pallini rossi sono i segmenti arrivati dopo lo scadere del timer.</Hint>
    </>
  );
}

export const scenes = { "stato-tcp": Where, buffer: () => <><Defs3 /><Buffers /></>, gallerie: () => <><Defs3 /><Mtu /></>, "tcp-segmento": TcpSegment, nastro: () => <><Defs3 /><Tape /></>, buchi: () => <><Defs3 /><Holes /></>, telnet: Telnet, "mappa-rtt": Lap, stima: Estimate, timeout: Timeout };

export const checks = [
  { name: "a circuiti: quattro linee, la quinta telefonata trova occupato", got: () => [network({ tcp: false, n: 5 }).refused, network({ tcp: true, n: 5 }).refused], want: [1, 0] },
  { name: "due scritture, tre segmenti", got: () => cut(WRITES, MSS), want: [[0, 1000], [1000, 2000], [2000, 2500]] },
  { name: "libro p. 16: MTU 1.500, MSS 1.460", got: () => [mssFor(1500), mssFor(1492), mssFor(1420)], want: [1460, 1452, 1380] },
  { name: "libro p. 19: 500 segmenti, numeri 0, 1.000, 2.000", got: () => [slices(1000).count, seqOf(1, 1000), seqOf(2, 1000), seqOf(3, 1000)], want: [500, 0, 1000, 2000] },
  { name: "con MSS 1.460 l'ultimo segmento ha 680 byte", got: () => [slices(1460).count, slices(1460).last], want: [343, 680] },
  { name: "libro p. 19: arrivati 0–535, riscontro 536", got: () => ackOf([[0, 535]]), want: 536 },
  { name: "libro p. 19: anche con 900–1.000 il riscontro resta 536", got: () => ackOf([[0, 535], [900, 1000]]), want: 536 },
  { name: "arrivato il pezzo mancante, il riscontro salta a 1.001", got: () => ackOf(PIECES), want: 1001 },
  { name: "la stima con α = 1/8", got: () => Math.round(estimate([100, 180], { alpha: 0.125 })[1].est), want: 110 },
  { name: "le misure agitate stanno fra 100 e 350 ms, come nel libro", got: () => { const l = samples("agitata"); return [Math.min(...l) > 100, Math.max(...l) < 350, Math.max(...l) > 300]; }, want: [true, true, true] },
  { name: "senza margine molti falsi allarmi, con 4 DevRTT pochi", got: () => [judge("agitata", 0).alarms > 25, judge("agitata", 4).alarms < 6, judge("calma", 4).alarms <= 1], want: [true, true, true] },
];

export const style = `
.tut .ticks{display:flex;flex-wrap:wrap;gap:2px 26px}
.tut .lamps{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;margin-top:16px;padding:12px 10px;border-radius:9px;background:linear-gradient(#1b222b,#0f141b);border:1px solid var(--line2)}
.tut .lamps span{display:grid;justify-items:center;gap:7px;font:600 13px "JetBrains Mono",monospace;color:var(--dim)}.tut .lamps i{width:16px;height:16px;border-radius:16px;background:#0a0d12;border:2px solid #4b5665}.tut .lamps [data-on]{color:#fff}.tut .lamps [data-on] i{background:var(--amber);border-color:#fff3d1;box-shadow:0 0 14px 3px #f59e0b99}
.tut .laps{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px;height:104px;margin-top:14px}.tut .laps span{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;border-bottom:1px solid var(--line2)}.tut .laps i{width:100%;max-width:56px;border-radius:3px 3px 0 0;background:var(--blue)}.tut .laps b{order:-1;font:600 13px "JetBrains Mono",monospace;color:var(--text)}
.tut .key{display:flex;flex-wrap:wrap;gap:6px 24px;margin:12px 0 0!important;padding:0!important;list-style:none;font-size:14px}.tut .key li{margin:0;color:var(--dim)}.tut .key i{display:inline-block;width:18px;height:4px;margin:0 8px 4px 0;border-radius:2px}
@media(max-width:560px){.tut .lamps{gap:2px;padding:12px 4px}.tut .laps{gap:4px}}
`;

const P5 = "3.5 TCP";
export const lessons = [
  {
    id: "3.5.1", n: "3.5.1", part: P5, title: "La connessione TCP", subtitle: "Due computer che si ricordano l'uno dell'altro", pages: "14–17",
    open: `Quasi tutto quello che scrivi viaggia su TCP: pagine, API, query al database. TCP promette che ogni byte arriva, giusto e in ordine, sopra una rete che non promette niente. Ci riesce con gli attrezzi che hai visto in apertura: controllo degli errori, ritrasmissioni, riscontri, timer, numeri. Prima di usarli, però, gli serve una cosa che UDP non ha: che i due lati **si ricordino l'uno dell'altro**. È la connessione, e in questa sezione vediamo di che cosa è fatta.`,
    blocks: [
      { type: "text", ref: "3.5", title: "Dove sta scritto", body: `TCP è descritto da una serie di RFC, i documenti che definiscono i protocolli di Internet. Il libro cita il 793, che è del 1981, e quattro che lo correggono e lo estendono: 1122, 2018, 5681 e 7323.` },
      { type: "today", body: "Nel 2022 è uscito [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293), che sostituisce il 793 e mette in un solo documento quarant'anni di correzioni. Se vuoi leggere la specifica di TCP, parti da lì. Quello che impari in questa sezione resta valido." },
      { type: "text", ref: "3.5.1", title: "Prima ci si presenta", body: `TCP è **orientato alla connessione**: prima di scambiarsi dati, i due processi devono fare un *handshake*, cioè spedirsi alcuni segmenti preliminari per accordarsi. In quel momento tutti e due preparano le variabili che serviranno per tutta la conversazione. Quelle variabili sono lo **stato** della connessione.` },
      { type: "text", title: "Non è un filo riservato", body: `La parola «connessione» fa pensare a una linea occupata, come nelle vecchie reti telefoniche a circuiti. Non è così. La connessione TCP è *logica*: **esiste solo nella memoria dei due host**. Router e switch non ne tengono traccia. Non sanno nemmeno che c'è: vedono passare datagrammi, non connessioni.` },
      { type: "scene", id: "stato-tcp", title: "Una telefonata e una connessione", intro: "Aumenta le conversazioni nei due casi, e guarda chi deve ricordarsi qualcosa." },
      { type: "text", title: "In due, e in tutti e due i sensi", body: `Una connessione TCP è **full-duplex**: i dati possono andare da A a B e da B ad A nello stesso momento. Ed è sempre **punto-punto**: un mittente e un destinatario. Spedire a molti con un'operazione sola, il cosiddetto *multicast*, con TCP non si può.` },
      { type: "text", title: "Come si apre", body: `Il processo che prende l'iniziativa è il **client**, l'altro è il **server**. Il client dice al suo sistema operativo con chi vuole parlare: un nome e un numero di porta. In Node, per esempio, è \`net.connect(443, "negozio.example")\`.

Da lì fa tutto TCP. Il client manda un segmento speciale, il server risponde con un altro segmento speciale, il client chiude con un terzo. I primi due non portano dati dell'applicazione, il terzo può farlo. Tre segmenti, e per questo si chiama **handshake a tre vie** (*three-way handshake*). Lo smontiamo in [3.5.6](#3.5.6).` },
      { type: "text", title: "Dal socket al socket, passando per due buffer", body: `Aperta la connessione, i due processi possono parlarsi. Quando il client scrive nel socket, i dati finiscono nel **buffer di invio**, una zona di memoria messa da parte durante l'handshake. Di tanto in tanto TCP ne prende un pezzo, ci mette davanti un header, e ha pronto un **segmento TCP** da passare alla rete. *Quando* farlo, la specifica non lo impone: TCP spedisce quando gli conviene.

All'arrivo i dati finiscono nel **buffer di ricezione**, e l'applicazione li legge da lì. Ogni lato ha tutti e due i buffer, perché tutti e due spediscono e ricevono.` },
      { type: "scene", id: "buffer", fig: "3.28", title: "Il percorso di 2.500 byte", caption: "Ogni chip vale 250 byte. Qui l'MSS è 1.000 byte, per avere cifre tonde." },
      { type: "text", title: "Quanto è grande un segmento", body: `C'è un massimo ai dati che TCP mette in un segmento: l'**MSS** (*maximum segment size*). Si ricava dal collegamento. Ogni collegamento ha un pacchetto più grande che riesce a trasportare, la **MTU** (*maximum transmission unit*). Ethernet e PPP arrivano a 1.500 byte. Lì dentro devono stare i dati *più* gli header di TCP e IP, di solito 40 byte in tutto. Quindi un MSS tipico è **1.460 byte**.

Il nome inganna: l'MSS conta **solo i dati**, non il segmento intero. È un'abitudine troppo vecchia per cambiarla.

E se più avanti c'è un collegamento più stretto? Conta il più piccolo di tutta la strada, la *path MTU*. Esistono metodi per scoprirla e regolare l'MSS di conseguenza.` },
      { type: "scene", id: "gallerie", title: "Il camion deve passare in tutte le gallerie", intro: "Scegli il collegamento di mezzo, poi trova l'MSS più grande che passa." },
      { type: "text", title: "Che cos'è, alla fine, una connessione", body: `Mettiamo insieme i pezzi. Una connessione TCP è fatta di buffer, variabili e un socket in un host, e di altri buffer, variabili e un socket nell'altro. **In mezzo, niente.**` },
      { type: "check", id: "c-flusso", q: "Il client scrive due volte nel socket: «ciao» e poi «mondo». Il server fa una sola lettura. Che cosa può trovarci?", answer: 1, options: [
        ["Sempre «ciao»", "Sarebbe così se TCP conservasse i confini fra le scritture. Ma TCP vede un flusso di byte, non dei messaggi."],
        ["Un pezzo qualsiasi del flusso: «ciao», «ciaomondo», anche solo «ci»", "L'ordine è garantito, i confini no. Dipende da come TCP ha tagliato i segmenti e da che cosa è già arrivato."],
        ["«mondo», se è arrivato prima", "Questo no: TCP consegna i byte sempre nell'ordine in cui sono stati scritti."]] },
      { type: "work", body: "È il motivo per cui ogni protocollo sopra TCP deve dire dove finisce un messaggio. HTTP/1.1 lo fa con `Content-Length`, WebSocket scrive la lunghezza davanti a ogni frame. Se apri un socket con il modulo `net` di Node, un evento `data` **non è un messaggio**: è un pezzo di flusso, e i confini li devi ricostruire tu." },
      { type: "text", ref: "3.5.1+1", title: "Da dove viene: maggio 1974", body: `All'inizio degli anni Settanta le reti a pacchetti spuntavano ovunque. ARPAnet, la nonna di Internet, era solo una delle tante, e ognuna parlava una lingua sua. Vinton Cerf e Robert Kahn capirono che il problema importante era **collegarle fra loro**, e inventarono un protocollo capace di attraversarle tutte: TCP/IP. All'inizio era una cosa sola; più tardi venne divisa in due parti che lavorano separate, TCP e IP. L'articolo che lo presentava uscì nel maggio 1974.

Non c'erano ancora i PC, né Ethernet, né il Wi-Fi, né il Web. Eppure i due avevano in mente la richiesta giusta: un protocollo che reggesse applicazioni **non ancora inventate**, e che facesse lavorare insieme computer e collegamenti qualsiasi. Nel 2004 hanno ricevuto il premio Turing.` },
      { type: "rule", body: "Una connessione TCP è un accordo fra due memorie. La rete in mezzo non lo sa." },
    ],
    recap: ["Prima dei dati c'è un handshake di tre segmenti.", "Lo stato della connessione sta solo nei due host.", "I dati passano dal buffer di invio al buffer di ricezione; TCP conserva l'ordine dei byte, non i confini fra le scritture.", "L'MSS limita i dati di un segmento: 1.460 byte con una MTU di 1.500."],
    words: [["Orientato alla connessione", "Prima di scambiarsi dati, i due lati si accordano con un handshake."], ["Full-duplex", "I dati possono andare nei due sensi nello stesso momento."], ["Punto-punto", "Un mittente e un destinatario, mai di più."], ["Buffer di invio", "La memoria dove aspettano i dati scritti dall'applicazione, prima della partenza e fino al riscontro."], ["Buffer di ricezione", "La memoria dove aspettano i dati arrivati, finché l'applicazione non li legge."], ["MSS", "Il massimo di dati in un segmento, header esclusi."], ["MTU", "Il pacchetto più grande che un collegamento riesce a trasportare."], ["Path MTU", "La MTU più piccola lungo tutta la strada."]],
  },
  {
    id: "3.5.2", n: "3.5.2", part: P5, title: "Com'è fatto un segmento TCP", subtitle: "Venti byte di header, e ognuno serve a qualcosa", pages: "17–18",
    open: `Un segmento TCP è un pezzo di dati con un header davanti, come in UDP. Solo che l'header è di 20 byte, contro gli 8 di UDP. Quei 12 byte in più sono il prezzo di quello che TCP promette. Non serve impararli a memoria. Serve sapere **a quale domanda risponde ciascuno**, perché le prossime sezioni li useranno uno alla volta.`,
    blocks: [
      { type: "text", ref: "3.5.2", title: "Prima i dati", body: `Quanti dati ci stanno lo decide l'MSS. Un file grande, come la foto di una pagina web, viene tagliato in pezzi da un MSS, tranne l'ultimo che di solito è più corto. Le applicazioni interattive fanno il contrario: con Telnet o SSH ogni tasto premuto è spesso **un segmento con un solo byte di dati**. Con i 20 byte di header, ne viaggiano 21 per una lettera.` },
      { type: "scene", id: "tcp-segmento", fig: "3.29", title: "Un segmento TCP, campo per campo", intro: "Scegli un momento della connessione, poi tocca un campo. Le luci in basso sono i flag.", caption: "I valori sono inventati, ma plausibili. Ogni riga è larga 32 bit." },
      { type: "text", title: "Tre gruppi di campi", body: `**Quelli che conosci già.** Porta di origine, porta di destinazione e checksum fanno lo stesso mestiere che in UDP.

**Quelli per l'affidabilità e il flusso.** Il numero di sequenza e il numero di riscontro servono al trasferimento affidabile. La finestra di ricezione dice quanti byte si è disposti ad accettare.

**Quelli di servizio.** La lunghezza dell'header serve perché le **opzioni** possono allungarlo. Le opzioni si usano per accordarsi sull'MSS, per ingrandire la finestra sulle reti molto veloci e per segnare i tempi.` },
      { type: "text", title: "Gli otto flag", body: `| Flag | Acceso vuol dire
| ACK | il numero di riscontro è valido: questo segmento conferma qualcosa
| SYN, FIN, RST | si apre, si chiude, si rifiuta una connessione: [3.5.6](#3.5.6)
| CWR, ECE | la rete avvisa che è congestionata, senza aspettare di perdere pacchetti (sezione 3.7)
| PSH | passa subito questi dati all'applicazione
| URG | qui ci sono dati urgenti, fino al punto segnato dal **puntatore urgente**

Gli ultimi due e il puntatore urgente li trovi elencati per completezza. Nella pratica nessuno ci fa affidamento.` },
      { type: "today", body: "Il libro scrive che i flag occupano 6 bit, ma poi ne nomina otto. Hanno ragione tutti e due, in momenti diversi: nel 1981 erano sei; CWR ed ECE sono stati aggiunti nel 2001 da [RFC 3168](https://www.rfc-editor.org/rfc/rfc3168), e la specifica attuale li comprende." },
      { type: "check", id: "c-header", q: "Il campo «lunghezza dell'header» vale 8. Quanti byte di opzioni ci sono?", answer: 2, options: [
        ["8", "Il campo non conta i byte: conta parole da 32 bit, cioè da 4 byte."],
        ["32", "32 byte è la lunghezza di tutto l'header: 8 parole da 4. Bisogna togliere la parte fissa."],
        ["12", "8 × 4 = 32 byte di header, meno i 20 fissi. È quello che succede nel primo segmento della figura, quello di apertura."]] },
    ],
    recap: ["L'header di TCP è di 20 byte, più le opzioni.", "Sequenza e riscontro servono all'affidabilità, la finestra al controllo di flusso.", "I flag dicono che tipo di segmento è: SYN apre, FIN chiude, RST rifiuta, ACK conferma."],
    words: [["Numero di sequenza", "La posizione, nel flusso di byte, del primo byte di dati del segmento."], ["Numero di riscontro", "Il prossimo byte che ci si aspetta dall'altro."], ["Finestra di ricezione", "Quanti byte si è disposti a ricevere adesso."], ["Flag", "Un interruttore da un bit nell'header."], ["Opzioni", "La parte facoltativa dell'header: MSS, window scaling, timestamp."]],
  },
  {
    id: "3.5.2b", n: "3.5.2", part: P5, title: "Numeri di sequenza e di riscontro", subtitle: "TCP conta i byte, non i segmenti", pages: "18–22",
    open: `Di tutto l'header, due campi fanno il lavoro più importante: il numero di sequenza e il numero di riscontro. Sono anche quelli che confondono di più, e per un motivo preciso. Ci si aspetta che contino i segmenti: uno, due, tre. Invece **contano i byte**. Una volta accettato questo, il resto viene da sé.`,
    blocks: [
      { type: "text", ref: "3.5.2+1", title: "Un nastro di byte numerati", body: `Per TCP i dati sono un flusso di byte in fila, senza nessuna struttura. Ogni byte ha il suo numero. Il **numero di sequenza** di un segmento è il numero del suo **primo byte**.

Prendi un file da 500.000 byte e un MSS di 1.000, e parti a contare da 0. TCP ne fa 500 segmenti. Il primo porta il numero 0, il secondo 1.000, il terzo 2.000, e così via.` },
      { type: "scene", id: "nastro", fig: "3.30", title: "Un file tagliato a segmenti", intro: "Scorri i segmenti, poi cambia l'MSS." },
      { type: "text", title: "Il riscontro dice che cosa manca", body: `Il **numero di riscontro** è un po' più insidioso. TCP è full-duplex: mentre A spedisce a B, anche B può spedire ad A. Quindi ogni segmento che A manda può portare due informazioni: il numero dei *propri* dati, e una conferma per quelli dell'altro.

La conferma si scrive così: **il numero del prossimo byte che mi aspetto**. Se A ha ricevuto da B i byte da 0 a 535, sta aspettando il 536. Quindi scrive 536.` },
      { type: "scene", id: "buchi", title: "E se ne manca uno in mezzo?", intro: "Accendi e spegni i pezzi arrivati, e guarda il riscontro." },
      { type: "text", title: "Riscontri cumulativi", body: `Finché manca il pezzo 536–899, A continua a scrivere 536, anche se il 900 ce l'ha già. TCP conferma solo **fino al primo buco**: sono i **riscontri cumulativi**. Il vantaggio è che un numero solo riassume tutto quello che è arrivato in ordine.

E il pezzo arrivato in anticipo? La specifica lascia libero chi scrive TCP. Può **buttarlo**, che è più semplice, o **tenerlo da parte** finché il buco non si riempie, che fa risparmiare banda. In pratica si fa la seconda cosa.` },
      { type: "text", title: "Non si parte da zero", body: `Negli esempi si comincia a contare da 0. Nella realtà ognuno dei due lati sceglie **a caso** il proprio numero iniziale. Serve a evitare uno scambio di persona: un segmento rimasto in giro per la rete da una connessione già chiusa, fra gli stessi due host e con le stesse porte, potrebbe sembrare valido in quella nuova. Con numeri di partenza diversi è molto improbabile.` },
      { type: "check", id: "c-riscontro", q: "A riceve i byte da 0 a 999 e quelli da 2.000 a 2.999. Che numero di riscontro manda?", answer: 0, options: [
        ["1.000", "È il primo byte che manca. Dei mille arrivati in anticipo, il riscontro non può dire niente."],
        ["2.000", "Sono i byte arrivati finora, ma il riscontro non è un conteggio: indica il prossimo byte atteso."],
        ["3.000", "Vorrebbe dire «ho tutto fino al 2.999». Mancano mille byte in mezzo."]] },
      { type: "text", ref: "3.5.2+2", title: "Una lettera, tre segmenti", body: `Per vedere i due numeri al lavoro il libro usa **Telnet**, un vecchio protocollo per lavorare su un computer lontano. Oggi quasi tutti preferiscono **SSH**, perché Telnet non cifra niente, nemmeno le password. Ma per questo esempio è perfetto: ogni tasto è un segmento.

C'è una particolarità. La lettera che premi non compare subito: va al server, il server la rimanda indietro, e **solo allora** la vedi. Si chiama *eco*, e ti assicura che quello che leggi sullo schermo è già arrivato ed è stato elaborato dall'altra parte. Ogni lettera quindi attraversa la rete due volte.` },
      { type: "scene", id: "telnet", fig: "3.31", title: "Premi C e guarda lo schermo", caption: "seq è il numero di sequenza, ack il numero di riscontro." },
      { type: "text", title: "Il riscontro si fa dare un passaggio", body: `Nel secondo segmento la conferma viaggia insieme ai dati, senza un segmento tutto suo. È il **piggyback**, letteralmente «a cavalluccio». Il terzo segmento invece non ha dati a cui appoggiarsi, e parte vuoto.` },
      { type: "check", id: "c-seq", q: "Il client spedisce 100 byte con numero di sequenza 500. Il server li riceve tutti. Che riscontro manda?", answer: 1, options: [
        ["599", "Il 599 è l'ultimo byte arrivato. Il riscontro indica il prossimo, quello che si aspetta."],
        ["600", "I byte vanno da 500 a 599. Il prossimo è il 600."],
        ["501", "Così confermerebbe un solo byte. I numeri contano i byte, non i segmenti."]] },
      { type: "work", body: "Se apri una cattura con **Wireshark**, i numeri di sequenza partono da 0: è una cortesia del programma, che mostra i numeri *relativi*. Quelli veri, casuali, si vedono nei dettagli del segmento. E la lettera che compare solo dopo un giro di rete è il motivo per cui SSH verso un server lontano sembra gommoso: stai vedendo l'RTT con i tuoi occhi." },
    ],
    recap: ["Il numero di sequenza di un segmento è quello del suo primo byte.", "Il numero di riscontro è il prossimo byte atteso: conferma tutto quello che viene prima.", "I riscontri sono cumulativi: si fermano al primo buco.", "I numeri iniziali sono casuali, e la conferma può viaggiare insieme ai dati."],
    words: [["Flusso di byte", "I dati come li vede TCP: byte in fila, numerati, senza confini."], ["Riscontro cumulativo", "Conferma in un colpo solo tutti i byte prima di quello indicato."], ["Numero di sequenza iniziale (ISN)", "Il numero, scelto a caso, da cui ciascun lato comincia a contare."], ["Piggyback", "Un riscontro che viaggia dentro un segmento che porta dati."], ["Eco", "Il server rimanda indietro il carattere ricevuto, così compare sullo schermo."]],
  },
  {
    id: "3.5.3", n: "3.5.3", part: P5, title: "Quanto aspettare", subtitle: "Stimare l'RTT e scegliere il timeout", pages: "22–24",
    open: `Quando un segmento si perde, TCP se ne accorge con un timer: se il riscontro non arriva entro un certo tempo, rispedisce. L'idea è semplice. La cifra no. **Troppo corta**, e si rispedisce roba che stava arrivando. **Troppo lunga**, e a ogni perdita si resta fermi a guardare. E la durata giusta dipende da dove sta l'altro computer: molto meno di un millisecondo se è nella stessa stanza, duecento se è oltre l'oceano. TCP deve scoprirla da solo, misurando.`,
    blocks: [
      { type: "text", ref: "3.5.3", title: "Le domande", body: `Il timeout deve essere più lungo dell'**RTT**, il tempo fra la partenza di un segmento e l'arrivo del suo riscontro. Altrimenti si rispedisce sempre. Ma quanto più lungo? E l'RTT, come si stima? Le risposte vengono da un lavoro di Van Jacobson del 1988, e oggi stanno in RFC 6298.` },
      { type: "text", ref: "3.5.3+1", title: "Primo passo: misurare", body: `Una misura si chiama **SampleRTT**: è il tempo da quando un segmento viene passato a IP a quando torna il suo riscontro. Quasi tutte le versioni di TCP non misurano ogni segmento: ne cronometrano **uno alla volta**, e quindi ottengono circa una misura per ogni giro.

Il libro usa una connessione vera: da Amherst, in Massachusetts, a Sophia Antipolis, nel sud della Francia.` },
      { type: "scene", id: "mappa-rtt", title: "Il cronometro sull'Atlantico", intro: "Ogni giro è una misura. Fai partire il film e guarda quanto cambiano." },
      { type: "text", title: "Secondo passo: una media che ha fretta", body: `Le misure ballano, perché cambiano le code nei router e il lavoro dei due host. Una sola non dice molto. Serve una media, che TCP chiama **EstimatedRTT** e aggiorna a ogni nuova misura:

\`EstimatedRTT = 0,875 · EstimatedRTT + 0,125 · SampleRTT\`

Tradotto: la nuova stima è per sette ottavi quella vecchia e per un ottavo l'ultima misura. Il peso della misura si chiama α, e 1/8 è il valore consigliato.

Il bello è che le misure recenti contano più di quelle vecchie, com'è giusto: raccontano la rete di adesso. A ogni aggiornamento il peso di una misura si riduce di un altro ottavo, quindi svanisce in modo esponenziale. In statistica si chiama **EWMA**, *exponential weighted moving average*.` },
      { type: "scene", id: "stima", fig: "3.32", title: "Le misure e la stima", intro: "Cambia il peso dell'ultima misura, e cambia la rete.", caption: "Misure simulate, della stessa ampiezza di quelle del libro: più o meno fra 190 e 330 ms." },
      { type: "text", title: "Terzo passo: misurare quanto balla", body: `Sapere la media non basta. Conta anche **quanto le misure se ne allontanano**. TCP tiene una seconda media, quella degli scarti:

\`DevRTT = 0,75 · DevRTT + 0,25 · |SampleRTT − EstimatedRTT|\`

Se la rete è tranquilla **DevRTT** è piccolo, se è agitata è grande. Qui il peso, chiamato β, è 1/4.` },
      { type: "check", id: "c-karn", q: "TCP rispedisce un segmento, e subito dopo arriva un riscontro. Perché non usa quel tempo come misura dell'RTT?", answer: 2, options: [
        ["Perché sarebbe troppo lungo", "Potrebbe essere troppo lungo o troppo corto. Il problema è proprio che non si sa."],
        ["Perché cronometra solo i segmenti grandi", "La dimensione non c'entra: conta che il segmento sia stato spedito una volta sola."],
        ["Perché non sa a quale delle due copie si riferisce", "Se conferma la prima, il tempo va contato dalla prima partenza; se conferma la seconda, dalla seconda. Non c'è modo di distinguere, quindi TCP misura solo i segmenti spediti una volta."]] },
      { type: "text", ref: "3.5.3+2", title: "Il timeout", body: `Adesso ci sono tutti gli ingredienti. Il timeout è la stima più un margine, e il margine è largo quando la rete balla e stretto quando è calma:

\`TimeoutInterval = EstimatedRTT + 4 · DevRTT\`

Mancano due dettagli. All'inizio, quando non c'è ancora nessuna misura, si parte da **1 secondo**. E quando il timer scade, il valore **si raddoppia**, per non far scadere troppo presto anche il prossimo. Appena arriva una nuova misura si torna alla formula.` },
      { type: "scene", id: "timeout", title: "Perché proprio quattro", intro: "Sposta il margine: a zero, a quattro, a otto." },
      { type: "today", body: "RFC 6298 raccomanda anche di non scendere mai sotto **1 secondo**. Linux si ferma molto più in basso, a [200 millisecondi](https://lists.openwall.net/netdev/2016/06/15/240). Dentro un data center, dove un giro dura meno di un millisecondo, sono comunque un'eternità: è una delle ragioni per cui ogni tanto una richiesta fra due servizi vicini ci mette inspiegabilmente 200 ms in più." },
      { type: "work", body: "Il ragionamento vale per ogni timeout che scrivi. Non partire dalla media: una richiesta su due la supera. Amazon [consiglia](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) di decidere prima quanti falsi allarmi accetti, per esempio uno su mille, e poi usare come timeout il percentile che corrisponde, qui il p99,9 della latenza del servizio che chiami." },
      { type: "text", ref: "3.5.3+3", title: "Gli attrezzi, tutti insieme", body: `Fermiamoci un momento a guardare la cassetta. TCP è affidabile perché usa **riscontri positivi e timer**: conferma quello che arriva, e rispedisce quello che crede perso o rovinato. Attenzione al «crede»: chi spedisce non può sapere se si è perso il segmento, se si è perso il riscontro, o se è tutto solo in ritardo. In ogni caso fa la stessa cosa, rispedisce. I **numeri di sequenza** permettono a chi riceve di riconoscere buchi e doppioni.

TCP usa anche il **pipelining**: tiene in viaggio molti segmenti non ancora confermati, e più il giro è lungo più ci guadagna. Quanti, lo decidono il controllo di flusso, che vediamo in [3.5.5](#3.5.5), e quello di congestione.` },
      { type: "rule", body: "Il timeout giusto è quello che ti aspetti, più quattro volte la tua incertezza." },
    ],
    recap: ["SampleRTT è una misura, EstimatedRTT la media, DevRTT quanto le misure ballano.", "La media è una EWMA: le misure recenti pesano di più.", "Timeout = EstimatedRTT + 4 · DevRTT; si parte da 1 secondo e si raddoppia quando scade.", "Non si misura mai l'RTT su un segmento rispedito."],
    words: [["SampleRTT", "Il tempo misurato fra la partenza di un segmento e il suo riscontro."], ["EstimatedRTT", "La media mobile delle misure."], ["EWMA", "Una media in cui il peso di ogni valore si riduce a ogni aggiornamento."], ["DevRTT", "La media degli scarti fra le misure e la stima."], ["TimeoutInterval", "Quanto TCP aspetta un riscontro prima di rispedire."], ["Riscontro positivo", "Un messaggio che conferma quello che è arrivato, invece di segnalare quello che manca."]],
  },
];
