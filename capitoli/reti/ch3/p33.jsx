// Sezione 3.3: UDP
import { useState } from "react";
import { C, Hint, Inline, Slider, Stats, Stepper, Story, Tick, Toggle, Track, clamp, lerp, num, useStepper } from "base";
import { Cable, Flow, Label, Laptop, Letter, Phone, Rack, Router, Scene, Server, Timeline } from "kit";
import { Check, Cross, Defs3, Header, Ram } from "./draw.jsx";

const UDP = "#22d3ee", TCP = C.client;                                          // i due protocolli hanno sempre questi colori

// ---- modelli ----------------------------------------------------------------------------------------
// DNS su UDP: la domanda parte subito, e di rimediare si occupa l'applicazione
export function lookup(trouble) {
  const RTT = 1, WAIT = 1.7, messages = [], notes = [], ask = (to, at, lost) => messages.push({ from: "c", to, at, took: RTT / 2, label: "museo.example?", short: "domanda", color: UDP, lost, where: to === "d2" ? 0.3 : lost ? 0.32 : 0.5 }), say = (from, at, lost) => messages.push({ from, to: "c", at, took: RTT / 2, label: "203.0.113.7", short: "risposta", lost, where: from === "d2" ? 0.7 : 0.5 });
  if (trouble === "bene") { ask("d1", 0); say("d1", 0.5); return { messages, notes, marks: [], end: 1.2, answer: 1 }; }
  const marks = [{ at: 0, to: WAIT, x: "c", label: "l'app aspetta", short: "attesa", color: C.cache }];
  ask("d1", 0, trouble === "domanda");
  if (trouble === "risposta") say("d1", 0.5, true);
  ask("d2", WAIT); say("d2", WAIT + 0.5);
  return { messages, notes, marks, end: WAIT + 1.2, answer: WAIT + 1 };
}

// Una telefonata: un pacchetto ogni 20 ms, uno si perde. Quanto silenzio sente chi ascolta?
const STEP = 20, SLACK = 40, LOST = 9, TALK = 34;
export function call({ tcp, rtt }) {
  const due = (k) => k * STEP + rtt / 2 + SLACK;                                 // quando il pacchetto k andrebbe riprodotto
  if (!tcp) return { silence: STEP, late: 0, heard: Array.from({ length: TALK }, (_, k) => (k === LOST ? null : due(k))) };
  const again = (LOST + 3) * STEP + rtt, back = again + rtt / 2, late = Math.max(0, back - due(LOST));   // tre ACK duplicati, poi la copia
  return { silence: late, late, heard: Array.from({ length: TALK }, (_, k) => (k < LOST ? due(k) : due(k) + late)) };
}
export const firstAnswer = ({ tcp, rtt }) => (tcp ? 2 : 1) * rtt;

// Un server con 48 blocchi di memoria: TCP ne usa due per ogni client, UDP due in tutto
const BLOCKS = 48;
export const memory = ({ tcp, clients }) => { const need = tcp ? clients * 2 : 2; return { used: Math.min(BLOCKS, need), served: tcp ? Math.min(clients, BLOCKS / 2) : clients }; };

export const overhead = (header, data) => header / (header + data);

// Un collegamento da 100 Mbps con dieci connessioni TCP e n video UDP da 8 Mbps
const LINK = 100, VIDEO = 8, FLOWS = 10;
export function crowd(n) {
  const udp = n * VIDEO, through = Math.min(LINK, udp);
  return { udp, through, loss: udp > LINK ? 1 - LINK / udp : 0, tcp: Math.max(0, LINK - udp), each: Math.max(0, LINK - udp) / FLOWS };
}

// Il checksum di Internet: somma in complemento a uno di parole da 16 bit, poi capovolta
export const add16 = (a, b) => { const s = a + b; return (s & 0xffff) + (s >> 16); };
export const checksum = (words) => ~words.reduce(add16, 0) & 0xffff;
export const verify = (words, sum) => [...words, sum].reduce(add16, 0);
const bits = (x, n = 16) => x.toString(2).padStart(n, "0");
export const WORDS = [0b0110011001100000, 0b0101010101010101, 0b1000111100001100];

// Un segmento UDP vero, byte per byte: la domanda DNS per museo.example
const ascii = (s) => [...s].map((c) => c.charCodeAt(0)), be = (x) => [x >> 8, x & 255];
export function dnsSegment() {
  const data = [0x1a, 0x2b, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 5, ...ascii("museo"), 7, ...ascii("example"), 0, 0, 1, 0, 1], head = [...be(53124), ...be(53), ...be(8 + data.length)];
  const all = [...head, 0, 0, ...data], w = [];
  for (let i = 0; i < all.length; i += 2) w.push((all[i] << 8) | (all[i + 1] ?? 0));
  const sum = checksum(w);
  return { bytes: [...head, ...be(sum), ...data], sum, length: 8 + data.length };
}
const SEG = dnsSegment(), hex = (x, n = 2) => x.toString(16).padStart(n, "0");

// ---- 3.3: il DNS su UDP ----------------------------------------------------------------------------------
function Dns() {
  const [trouble, setTrouble] = useState("bene"), r = lookup(trouble), n = Math.round(r.end * 12), s = useStepper(n, { ms: 110 }), t = Math.min(r.end, s.t / 12), change = (v) => { setTrouble(v); s.restart(); };
  return (
    <>
      <Toggle value={trouble} onChange={change} options={[["bene", "Va tutto bene"], ["domanda", "Si perde la domanda"], ["risposta", "Si perde la risposta"]]} />
      <Timeline key={trouble} label={`La risposta arriva dopo ${r.answer} giri`} t={t} end={r.end} px={trouble === "bene" ? 96 : 84} top={104} messages={r.messages} marks={r.marks}
        actors={[{ id: "c", name: "Il tuo computer", short: "Tu", color: UDP, draw: (x, y, nn) => <Laptop x={x} y={y} w={nn ? 62 : 90} /> }, { id: "d1", name: "Server DNS 1", short: "DNS 1", color: C.server, draw: (x, y, nn) => <Rack x={x} y={y} h={nn ? 56 : 74} /> }, { id: "d2", name: "Server DNS 2", short: "DNS 2", color: C.server, draw: (x, y, nn) => <Rack x={x} y={y} h={nn ? 56 : 74} seed={5} /> }]} />
      <Stepper s={s} />
      <Hint>{trouble === "bene" ? "Un messaggio che va, uno che torna. Nessun preliminare." : "UDP non si accorge di niente. È il programma del DNS che aspetta un po', si stanca e chiede a un altro server. Avrebbe potuto anche riprovare con lo stesso, o dire al browser che non ha trovato risposta."}</Hint>
    </>
  );
}

// ---- 3.3: la telefonata ---------------------------------------------------------------------------------------
const wave = (k) => 0.24 + 0.76 * Math.abs(Math.sin(k * 0.83 + 0.6) * Math.sin(k * 0.31 + 1.1));
function Call() {
  const [rtt, setRtt] = useState(120), span = TALK * STEP + 300 / 2 + SLACK + 320, s = useStepper(20, { ms: 170 }), now = (s.t / 20) * span;
  const row = (tcp) => {
    const r = call({ tcp, rtt });
    return (w, n) => {
      const l = n ? 58 : 110, X = (ms) => l + ((ms - rtt / 2 - SLACK) / (span - rtt / 2 - SLACK)) * (w - l - 10), bw = Math.max(2.5, X(STEP + rtt / 2 + SLACK) - X(rtt / 2 + SLACK) - 2), y = 62, color = tcp ? TCP : UDP, g0 = tcp ? X(LOST * STEP + rtt / 2 + SLACK) : X(LOST * STEP + rtt / 2 + SLACK), g1 = g0 + (X(r.silence) - X(0));
      return (
        <>
          <Phone x={n ? 28 : 52} y={114} h={n ? 84 : 98}>{(a, b) => <><rect width={a} height={b} fill="#0d1b2a" /><circle cx={a / 2} cy={b * 0.3} r={a * 0.2} fill={color} /><path d={`M${a * 0.2} ${b * 0.56}q${a * 0.3} ${-b * 0.12} ${a * 0.6} 0v${b * 0.04}h${-a * 0.6}z`} fill={color} opacity={0.7} /><circle cx={a / 2} cy={b * 0.82} r={a * 0.12} fill={C.bad} /></>}</Phone>
          <rect x={g0} y={22} width={Math.max(0, g1 - g0)} height={80} fill={C.bad} opacity={now > LOST * STEP + rtt / 2 + SLACK ? 0.22 : 0} />
          {r.heard.map((at, k) => at !== null && <rect key={k} x={X(at)} y={y - wave(k) * 34} width={bw} height={wave(k) * 68} rx={Math.min(2, bw / 2)} fill={at <= now ? color : "#26303c"} />)}
          {now > LOST * STEP + rtt / 2 + SLACK + r.silence && <Label x={clamp((g0 + g1) / 2, l + 60, w - 70)} y={18} color="#fca5a5">{`${num(r.silence)} ms di silenzio`}</Label>}
        </>
      );
    };
  };
  return (
    <>
      <Slider label="RTT della chiamata" min={20} max={300} step={20} value={rtt} show={`${rtt} ms`} onChange={(v) => { setRtt(v); }} />
      <h4 className="mini" style={{ color: UDP }}>Con UDP</h4><Scene h={120} label={`UDP: ${STEP} ms di silenzio`}>{row(false)}</Scene>
      <h4 className="mini" style={{ color: TCP }}>Con TCP</h4><Scene h={120} label={`TCP: ${call({ tcp: true, rtt }).silence} ms di silenzio`}>{row(true)}</Scene>
      <Stepper s={s} />
      <Hint>Ogni barretta è un pacchetto con 20 ms di voce, e il decimo si perde. Con UDP si sente un colpetto, che spesso non si nota. TCP rispedisce il pezzo mancante e intanto <b>ferma tutto il resto</b>: con {rtt} ms di RTT sono {num(call({ tcp: true, rtt }).silence)} ms di vuoto, e da lì in poi la conversazione resta in ritardo.</Hint>
    </>
  );
}

// ---- 3.3: niente connessione da aprire ----------------------------------------------------------------------------
function First() {
  const [rtt, setRtt] = useState(100), s = useStepper(20, { ms: 80 }), t = (s.t / 20) * 2.15, pair = (tcp) => {
    const q = tcp ? 1 : 0, m = [{ from: "c", to: "s", at: q, took: 0.5, label: "domanda", color: tcp ? TCP : UDP }, { from: "s", to: "c", at: q + 0.5, took: 0.5, label: "risposta" }];
    return tcp ? [{ from: "c", to: "s", at: 0, took: 0.5, label: "apriamo?", color: C.idle }, { from: "s", to: "c", at: 0.5, took: 0.5, label: "va bene", color: C.idle }, ...m] : m;
  };
  const actors = (color) => [{ id: "c", name: "Client", color, draw: (x, y, n) => <Laptop x={x} y={y} w={n ? 58 : 78} /> }, { id: "s", name: "Server", color: C.server, draw: (x, y) => <Rack x={x} y={y} h={62} /> }];
  return (
    <>
      <Slider label="RTT" min={10} max={300} step={10} value={rtt} show={`${rtt} ms`} onChange={setRtt} />
      <div className="duo">
        {[[false, "UDP", UDP], [true, "TCP", TCP]].map(([tcp, name, color]) => <div key={name}><h4 className="mini" style={{ color }}>{name}: {num(firstAnswer({ tcp, rtt }))} ms</h4><Timeline label={`${name}: risposta dopo ${firstAnswer({ tcp, rtt })} ms`} t={t} end={2.15} px={104} top={88} actors={actors(color)} messages={pair(tcp)} /></div>)}
      </div>
      <Stepper s={s} />
    </>
  );
}

// ---- 3.3: che cosa ricorda il server --------------------------------------------------------------------------------
const TINT = ["#58a6ff", "#34d399", "#f472b6", "#f59e0b", "#a78bfa", "#22d3ee", "#facc15", "#fb7185"];
function State() {
  const [tcp, setTcp] = useState(true), [clients, setClients] = useState(9), m = memory({ tcp, clients });
  const cells = Array.from({ length: BLOCKS }, (_, i) => (i >= m.used ? null : tcp ? TINT[Math.floor(i / 2) % TINT.length] : UDP));
  return (
    <>
      <Toggle value={tcp} onChange={setTcp} options={[[true, "Server TCP"], [false, "Server UDP"]]} />
      <Slider label="Client collegati" min={1} max={40} value={clients} onChange={setClients} />
      <Scene h={(w, n) => (n ? 292 : 276)} label={`${clients} client: ${m.used} blocchi di memoria occupati su ${BLOCKS}`}>
        {(w, n) => {
          const rw = n ? w - 20 : Math.min(520, w * 0.58), rx = n ? w / 2 : w - rw / 2 - 26, per = n ? 10 : 8, small = n ? 24 : 34, gx = n ? 14 : 24;
          return (
            <>
              {Array.from({ length: clients }, (_, i) => { const x = gx + (i % per) * (small * (n ? 1.32 : 1.12)) + small / 2, y = (n ? 26 : 62) + Math.floor(i / per) * (small * 1.1), off = tcp && i >= m.served; return <g key={i} opacity={off ? 0.45 : 1}><Laptop x={x} y={y} w={small}>{(a, b) => <rect width={a} height={b} fill={off ? C.bad : tcp ? TINT[i % TINT.length] : UDP} />}</Laptop></g>; })}
              {!n && <Label x={gx + per * small * 0.56} y={34} color="#8b949e">{tcp ? "un colore per ogni client" : "client"}</Label>}
              {!n && <><path d={`M${rx - 150} 84L${rx - rw / 2 + 6} 142M${rx + 150} 84L${rx + rw / 2 - 6} 142`} stroke="#4b5665" strokeWidth={1.4} strokeDasharray="4 5" /><Server x={rx} y={84} w={310} h={46} color={tcp ? TCP : UDP} /><Label x={rx} y={118} color="#8b949e">la memoria del server</Label></>}
              <Ram x={rx} y={n ? 246 : 200} w={rw} rows={n ? 3 : 2} cells={cells} /><Label x={rx} y={n ? 268 : 226} color="#c9d1d9">{tcp ? (n ? "due buffer per ogni client" : "per ogni client: un buffer di invio, uno di ricezione e le sue variabili") : n ? "un solo buffer, per tutti" : "un solo buffer di ricezione, uguale per tutti i client"}</Label>
              {m.served < clients && <Label x={rx} y={n ? 286 : 248} color="#fca5a5">{`memoria finita: ${clients - m.served} client restano fuori`}</Label>}
            </>
          );
        }}
      </Scene>
      <Hint>La memoria è in scala ridotta, ma l'idea è quella: con TCP cresce insieme ai client, con UDP no. Il server UDP non tiene il conto di chi gli ha scritto.</Hint>
    </>
  );
}

// ---- 3.3: quanto pesa l'header ------------------------------------------------------------------------------------------
const LOADS = [[1, "Un tasto premuto", "1 byte"], [160, "20 ms di voce", "160 byte"], [1460, "Un segmento pieno", "1.460 byte"]];
function Weight() {
  const [data, setData] = useState(160), top = 20 + data;
  return (
    <>
      <Toggle value={data} onChange={setData} options={LOADS} />
      <div className="weigh">{[["UDP", 8, UDP], ["TCP", 20, TCP]].map(([name, h, color]) => <div key={name}><p><b style={{ color }}>{name}</b> {h} byte di header su {num(h + data)}: <strong>{num(100 * overhead(h, data), data > 1000 ? 1 : 0)}%</strong></p><Track tall parts={[[0, h / top, color], [h / top, (h + data) / top, "#c3ccd6", data === 1 ? "" : "dati"]]} /></div>)}</div>
      <Hint>{data === 1 ? "Con un byte solo di dati si spedisce quasi soltanto header." : data === 160 ? "Cinquanta pacchetti al secondo per tutta la telefonata: qui la differenza si sente." : "Quando i segmenti sono pieni l'header non lo nota nessuno."}</Hint>
    </>
  );
}

// ---- 3.3: nessuno frena ---------------------------------------------------------------------------------------------------
function Crowd() {
  const [n, setN] = useState(5), r = crowd(n), speed = (x) => Math.max(1.2, 6 - x);
  return (
    <>
      <Slider label="Video UDP da 8 Mbps" min={0} max={30} value={n} show={String(n)} onChange={setN} />
      <Scene h={(w, nn) => (nn ? 262 : 268)} label={`${n} video UDP e dieci connessioni TCP su un collegamento da 100 Mbps`}>
        {(w, nn) => {
          const rx = w * (nn ? 0.5 : 0.48), y = 150, l = nn ? 34 : 80, out = w - (nn ? 26 : 84), cam = Math.min(n, nn ? 8 : 12), pile = Math.min(7, Math.ceil(r.loss * 12));
          const from = (i, k, c) => (k ? [l + (i % (nn ? 4 : 6)) * (nn ? 21 : 27), 52 + Math.floor(i / (nn ? 4 : 6)) * (nn ? 26 : 34)] : [l + (i % 5) * (nn ? 20 : 30), y + 56 + Math.floor(i / 5) * 30]);
          return (
            <>
              <Cable points={[[l + (nn ? 74 : 150), 62], [rx - 14, y - 20]]} w={nn ? 6 : 8} color={UDP} lit={n > 0} opacity={n ? 1 : 0.35} /><Cable points={[[l + (nn ? 84 : 140), y + 66], [rx - 14, y + 12]]} w={nn ? 6 : 8} color={TCP} lit={r.tcp > 0} />
              <Cable points={[[rx + 14, y], [out, y]]} w={nn ? 11 : 16} color={r.loss ? C.bad : C.ok} />
              {n > 0 && <Flow points={[[l + (nn ? 74 : 150), 62], [rx - 14, y - 20]]} n={Math.min(9, 1 + Math.ceil(n / 3))} s={2.4} color={UDP} />}{r.tcp > 0 && <Flow points={[[l + (nn ? 84 : 140), y + 66], [rx - 14, y + 12]]} n={1 + Math.ceil(r.tcp / 22)} s={2.4} color={TCP} />}
              {r.through > 0 && <Flow points={[[rx + 14, y - 3], [out, y - 3]]} n={1 + Math.ceil(r.through / 18)} s={2.2} color={UDP} />}{r.tcp > 0 && <Flow points={[[rx + 14, y + 3], [out, y + 3]]} n={1 + Math.ceil(r.tcp / 18)} s={2.2} color={TCP} />}
              {Array.from({ length: cam }, (_, i) => { const [x, yy] = from(i, true); return <Phone key={i} x={x} y={yy} h={nn ? 24 : 32}>{(a, b) => <rect width={a} height={b} fill={UDP} />}</Phone>; })}{n > cam && <Label x={l + (nn ? 32 : 66)} y={nn ? 98 : 104} color="#8b949e">{`… e altri ${n - cam}`}</Label>}
              {Array.from({ length: 10 }, (_, i) => { const [x, yy] = from(i, false); return <g key={i} opacity={r.tcp > 0 ? 1 : 0.4}><Laptop x={x} y={yy} w={nn ? 19 : 28}>{(a, b) => <rect width={a} height={b} fill={TCP} />}</Laptop></g>; })}
              <Router x={rx} y={y + (nn ? 34 : 42)} h={nn ? 62 : 80} /><Rack x={out + (nn ? 6 : 20)} y={y + (nn ? 38 : 50)} h={nn ? 68 : 96} />
              {Array.from({ length: pile }, (_, i) => <g key={i} transform={`rotate(${(i * 47) % 50 - 25} ${rx - 16 + ((i * 19) % 46)} ${y + 66 + (i % 3) * 10})`}><Letter x={rx - 16 + ((i * 19) % 46)} y={y + (nn ? 62 : 70) + (i % 3) * 10} w={nn ? 18 : 24} color={C.bad} /></g>)}
              <Label x={nn ? 4 : l - 14} y={16} anchor="start" bold color="#67e8f9">{`video, UDP: ${num(r.udp)} Mbps`}</Label><Label x={nn ? 4 : l - 14} y={y + (nn ? 104 : 112)} anchor="start" bold color="#9cc9ff">10 connessioni TCP</Label><Label x={(rx + out) / 2 + 10} y={y - 18} color="#c9d1d9">100 Mbps</Label>
              {r.loss > 0 && <Label x={rx + 6} y={y + (nn ? 104 : 112)} color="#fca5a5">{nn ? "coda piena" : "la coda trabocca"}</Label>}
            </>
          );
        }}
      </Scene>
      <Stats items={[[`${num(100 * r.loss)}%`, "dei pacchetti buttati", C.bad], [`${num(r.each, 1)} Mbps`, "a ogni connessione TCP", TCP], [`${num(r.through)} Mbps`, "ai video", UDP]]} />
      <Hint>{r.loss ? "I video si rovinano a vicenda, e nessuno rallenta. TCP invece vede le perdite e si ritira: le dieci connessioni sono ferme." : r.each < 3 ? "Il collegamento è quasi pieno di video. TCP si stringe per fare posto, UDP non si è spostato di un bit." : "C'è posto per tutti. Aggiungi video e guarda chi cede."} Il modello è semplificato: TCP prende tutto e solo lo spazio che UDP lascia libero.</Hint>
    </>
  );
}

// ---- 3.3.1: quattro campi ---------------------------------------------------------------------------------------------------------
const UF = { src: [0, 2], dst: [2, 4], len: [4, 6], sum: [6, 8], data: [8, 999] };
function UdpSegment() {
  const [on, setOn] = useState("dst");
  const about = {
    src: ["Porta di origine", "Il socket da cui è partito: 53124, scelto a caso dal sistema operativo. Chi risponde lo userà come destinazione."],
    dst: ["Porta di destinazione", "Il socket a cui è diretto: 53, la porta dei server DNS. Serve al **demultiplexing**, cioè a consegnare i dati al processo giusto."],
    len: ["Lunghezza", `Quanti byte è lungo il segmento, **header compreso**: 8 + 31 = ${SEG.length}. Serve perché i dati non sono sempre della stessa misura.`],
    sum: ["Checksum", "Il numero che permette a chi riceve di accorgersi se qualcosa si è rovinato per strada. Come si calcola lo vedi nella prossima sezione."],
    data: ["Dati", "Il messaggio dell'applicazione. Qui è una domanda DNS, «che indirizzo ha museo.example?», e con un'app audio sarebbero campioni di suono."],
  };
  return (
    <>
        <Header label="Il segmento UDP" start="dst" onPick={setOn} about={about} fields={[
          { id: "src", name: "Porta di origine", short: "Porta orig.", bits: 16, value: "53124", color: UDP }, { id: "dst", name: "Porta di destinazione", short: "Porta dest.", bits: 16, value: "53", color: UDP },
          { id: "len", name: "Lunghezza", bits: 16, value: String(SEG.length), color: C.ok }, { id: "sum", name: "Checksum", bits: 16, value: `0x${hex(SEG.sum, 4)}`, color: C.cache },
          { id: "data", name: "Dati dell'applicazione (31 byte)", short: "Dati (31 byte)", bits: 32, value: "museo.example ?", h: 92, color: "#c9d1d9" }]} />
      <pre className="trace bytes" aria-label="Gli stessi byte in esadecimale">{SEG.bytes.map((b, i) => <span key={i} data-on={i >= UF[on][0] && i < UF[on][1] ? "" : undefined}>{hex(b)}</span>)}</pre>
    </>
  );
}

// ---- 3.3.2: il conto, una riga alla volta -----------------------------------------------------------------------------------------------
const Bits = ({ x, flips, onFlip, tone, name, carry }) => (
  <div className="bitrow" data-tone={tone}><span>{name}</span><div>{carry !== undefined && <i className="carry">{carry}</i>}{[...bits(x)].map((b, i) => (onFlip ? <button key={i} aria-label={`${name}, bit ${i + 1}: ${b}`} data-flip={flips?.has(i) ? "" : undefined} data-gap={i % 4 === 3 ? "" : undefined} onClick={() => onFlip(i)}>{b}</button> : <i key={i} data-gap={i % 4 === 3 ? "" : undefined}>{b}</i>))}</div></div>
);
const sumTold = [
  "Un segmento è una fila di byte. Li prendiamo a due a due: tre **parole da 16 bit**. (Un segmento vero ne ha di più, il conto è lo stesso.)",
  "Si sommano le prime due, come a scuola ma in base 2.",
  "Si aggiunge la terza. Il risultato ha **17 cifre**: una di troppo.",
  "La cifra che avanza non si butta: rientra da destra, come un +1. È il *riporto che gira* (wraparound).",
  "Si capovolgono tutti i bit: ogni 0 diventa 1 e ogni 1 diventa 0. Questo è il **checksum**, e finisce nell'header.",
  "Chi riceve somma tutto, checksum compreso. Se niente è cambiato, per forza vengono **sedici 1**: un numero più il suo contrario.",
];
function Sum() {
  const s1 = add16(WORDS[0], WORDS[1]), raw = (s1 + WORDS[2]) & 0xffff, s2 = add16(s1, WORDS[2]), k = checksum(WORDS);
  return (
    <Story frames={sumTold} ms={500}>
      {(t, i) => (
        <div className="bits">
          {WORDS.map((x, j) => <Bits key={j} x={x} name={`parola ${j + 1}`} tone={(i === 1 && j < 2) || (i === 2 && j === 2) || i === 5 ? "on" : i === 0 ? "" : "dim"} />)}
          {i === 5 && <Bits x={k} name="checksum" tone="sum" />}
          <hr />
          {i >= 1 && i < 5 && <Bits x={s1} name="1 + 2" tone={i === 1 ? "res" : "dim"} />}{i === 2 && <Bits x={raw} name="+ 3" tone="res" carry="1" />}{i >= 3 && i < 5 && <Bits x={s2} name="+ 3, con il riporto" tone={i === 3 ? "res" : "dim"} />}
          {i === 4 && <Bits x={k} name="capovolta: checksum" tone="sum" />}{i === 5 && <Bits x={verify(WORDS, k)} name="somma di tutto" tone="ok" />}
        </div>
      )}
    </Story>
  );
}

// ---- 3.3.2: rovina tu qualche bit --------------------------------------------------------------------------------------------------------------
function Flips() {
  const sent = [...WORDS, checksum(WORDS)], [flips, setFlips] = useState([]), got = sent.map((x, r) => flips.filter((f) => Math.floor(f / 16) === r).reduce((v, f) => v ^ (1 << (15 - (f % 16))), x)), total = got.reduce(add16, 0), fine = total === 0xffff;
  const toggle = (r) => (i) => { const id = r * 16 + i; setFlips((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])); };
  const twin = [0 * 16 + 3, 1 * 16 + 3].map((x) => x);                             // stessa colonna, uno 0 e un 1
  return (
    <>
      <div className="bits">{got.map((x, r) => <Bits key={r} x={x} name={r < 3 ? `parola ${r + 1}` : "checksum"} tone={r < 3 ? "" : "sum"} flips={new Set(flips.filter((f) => Math.floor(f / 16) === r).map((f) => f % 16))} onFlip={toggle(r)} />)}<hr /><Bits x={total} name="somma" tone={fine ? "ok" : "bad"} /></div>
      <div className="controls" style={{ marginTop: 14 }}><button className="btn" onClick={() => setFlips([6])}>Rovina un bit</button><button className="btn" onClick={() => setFlips(twin)}>Rovinane due che si compensano</button><button className="btn" onClick={() => setFlips([])} disabled={!flips.length}>Rimetti a posto</button></div>
      <div className="verdict" data-ok={fine && !flips.length ? true : undefined}><b>{fine ? (flips.length ? "Sedici 1, ma i dati sono sbagliati" : "Sedici 1: nessun errore") : "C'è almeno uno 0: qualcosa si è rovinato"}</b><p>{fine ? (flips.length ? "Nella stessa colonna un bit è passato da 0 a 1 e un altro da 1 a 0: la somma non cambia, e il controllo non se ne accorge. È leggero, non infallibile." : "Tocca un bit qualsiasi per capovolgerlo, come farebbe un disturbo.") : "Il checksum dice che c'è un errore. Non dice dove, e non lo corregge."}</p></div>
    </>
  );
}

// ---- 3.3.2: dove può nascere un errore ---------------------------------------------------------------------------------------------------------------
const SPOTS = { cavo: ["Su un cavo Ethernet", 0.17, true], memoria: ["Nella memoria di un router", 0.36, false], altro: ["Su un collegamento senza controllo", 0.52, false] };
export const caught = (where, udp) => (SPOTS[where][2] ? "link" : udp ? "udp" : "nessuno");
function EndToEnd() {
  const [where, setWhere] = useState("cavo"), [udp, setUdp] = useState(true), s = useStepper(20, { ms: 130 }), f = s.t / 20, at = SPOTS[where][1], who = caught(where, udp), stop = who === "link" ? 0.335 : 1, go = Math.min(f * 1.1, stop), hurt = go >= at, change = (set) => (v) => { set(v); s.restart(); };
  return (
    <>
      <Toggle label="Un bit si capovolge" value={where} onChange={change(setWhere)} options={Object.entries(SPOTS).map(([k, v]) => [k, v[0]])} />
      <Tick checked={udp} onChange={change(setUdp)}>Il destinatario controlla il checksum UDP</Tick>
      <Scene h={(w, n) => (n ? 224 : 232)} label={who === "link" ? "Se ne accorge il controllo del collegamento" : who === "udp" ? "Se ne accorge UDP, all'arrivo" : "Non se ne accorge nessuno"}>
        {(w, n) => {
          const y = n ? 136 : 142, a = n ? 32 : 78, b = w - (n ? 26 : 66), X = (g) => lerp(a, b, g), r1 = X(0.36), r2 = X(0.68), p = X(go), R = n ? 50 : 70, chk = [[X(0.17), true], [X(0.52), false], [X(0.84), true]], gone = who === "link" && f * 1.1 > stop + 0.06, done = f > 0.98;
          return (
            <>
              <Cable points={[[a, y], [r1, y]]} w={7} color={C.ok} /><Cable points={[[r1, y], [r2, y]]} w={7} color={C.cache} /><Cable points={[[r2, y], [b, y]]} w={7} color={C.ok} />
              <Laptop x={a} y={y + (n ? 18 : 32)} w={n ? 58 : 110} /><Router x={r1} y={y + R / 2} h={R} /><Router x={r2} y={y + R / 2} h={R} seed={3} /><Rack x={b} y={y + (n ? 34 : 50)} h={n ? 64 : 96} />
              {chk.map(([x, on], i) => <g key={i}><Label x={x} y={y + (n ? 50 : 60)} color={on ? "#a7f3d0" : "#fcd34d"}>{on ? (n ? "Ethernet" : "Ethernet: controlla") : n ? "non controlla" : "questo non controlla"}</Label></g>)}
              {hurt && <path d={`M${X(at) - 4} ${y - (where === "memoria" ? R / 2 + 44 : 58)}l11 18h-8l9 20`} fill="none" stroke="#facc15" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />}
              {!gone && f > 0 && !(go >= 1) && <Letter x={p} y={y} w={n ? 24 : 32} color={hurt ? C.bad : C.client} />}
              {gone && <><Cross x={X(0.36) - R * 0.62} y={y - R * 0.74} /><Label x={X(0.36)} y={n ? 26 : 34} color="#a7f3d0">{n ? "scartato qui" : "il collegamento se ne accorge e lo scarta"}</Label></>}
              {done && who === "udp" && <><Check x={b} y={n ? 50 : 34} r={10} /><Label x={b} y={n ? 26 : 18} color="#a7f3d0">{n ? "UDP se ne accorge" : "se ne accorge UDP, all'arrivo"}</Label></>}
              {done && who === "nessuno" && <><Cross x={b} y={n ? 48 : 32} /><Label x={b} y={n ? 26 : 18} color="#fca5a5">{n ? "nessuno se ne accorge" : "dati sbagliati, e nessuno lo sa"}</Label></>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Hint>{where === "cavo" ? "Ethernet controlla ogni suo tratto: l'errore viene scoperto subito, un salto più in là." : where === "memoria" ? "Il router ha ricevuto i dati giusti e li ha rovinati lui, mentre li teneva in memoria. Quando il cavo successivo li controlla sono già sbagliati, quindi per lui va tutto bene." : "Non tutti i collegamenti del mondo hanno un controllo degli errori, e chi spedisce non può sapere da quali passerà."}</Hint>
    </>
  );
}

export const scenes = { dns: Dns, voce: Call, prima: First, stato: () => <><Defs3 /><State /></>, peso: Weight, intasa: Crowd, "udp-segmento": UdpSegment, somma: Sum, checksum: Flips, "end-to-end": EndToEnd };

export const checks = [
  { name: "DNS senza intoppi: un RTT", got: () => lookup("bene").answer, want: 1 },
  { name: "UDP: un buco di 20 ms, qualunque sia l'RTT", got: () => [call({ tcp: false, rtt: 40 }).silence, call({ tcp: false, rtt: 300 }).silence], want: [20, 20] },
  { name: "TCP: il buco cresce con l'RTT (RTT + 20 ms)", got: () => [call({ tcp: true, rtt: 120 }).silence, call({ tcp: true, rtt: 300 }).silence], want: [140, 320] },
  { name: "prima risposta: 1 RTT con UDP, 2 con TCP", got: () => [firstAnswer({ tcp: false, rtt: 100 }), firstAnswer({ tcp: true, rtt: 100 })], want: [100, 200] },
  { name: "libro p. 9: header 20 byte contro 8", got: () => [overhead(20, 0), overhead(8, 0), Math.round(100 * overhead(8, 160)), Math.round(100 * overhead(20, 160))], want: [1, 1, 5, 11] },
  { name: "memoria: TCP si riempie a 24 client, UDP mai", got: () => [memory({ tcp: true, clients: 30 }).served, memory({ tcp: false, clients: 30 }).served], want: [24, 30] },
  { name: "12 video stanno nel collegamento, 25 perdono metà dei pacchetti", got: () => [crowd(12).loss, crowd(25).loss, crowd(25).each], want: [0, 0.5, 0] },
  { name: "libro p. 12: somma delle prime due parole", got: () => bits(add16(WORDS[0], WORDS[1])), want: "1011101110110101" },
  { name: "libro p. 12: somma delle tre, con il riporto", got: () => bits(WORDS.reduce(add16, 0)), want: "0100101011000010" },
  { name: "libro p. 12: checksum", got: () => bits(checksum(WORDS)), want: "1011010100111101" },
  { name: "libro p. 12: chi riceve trova sedici 1", got: () => bits(verify(WORDS, checksum(WORDS))), want: "1111111111111111" },
  { name: "due bit che si compensano non si vedono", got: () => { const w = [WORDS[0] ^ (1 << 12), WORDS[1] ^ (1 << 12), WORDS[2]]; return [((WORDS[0] >> 12) & 1) !== ((WORDS[1] >> 12) & 1), verify(w, checksum(WORDS)) === 0xffff]; }, want: [true, true] },
  { name: "la domanda DNS è lunga 39 byte e supera il controllo", got: () => { const b = SEG.bytes, w = []; for (let i = 0; i < b.length; i += 2) w.push((b[i] << 8) | (b[i + 1] ?? 0)); return [b.length, w.reduce(add16, 0)]; }, want: [39, 0xffff] },
  { name: "end-to-end: solo il controllo finale vede tutto", got: () => [caught("cavo", false), caught("memoria", false), caught("memoria", true), caught("altro", true)], want: ["link", "nessuno", "udp", "udp"] },
];

export const style = `
.tut .mini{margin:14px 0 6px;font-size:15px;font-weight:600}
.tut .duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.tut .weigh{display:grid;gap:16px;margin-top:6px}.tut .weigh p{margin:0 0 6px;max-width:none;font-size:16px}.tut .weigh b{display:inline-block;min-width:44px}
.tut .bytes{display:flex;flex-wrap:wrap;gap:2px 0}.tut .bytes span{padding:1px 5px;border-radius:3px}.tut .bytes span[data-on]{background:var(--blue);color:#010409}
.tut .bits{padding:14px 16px;border-radius:9px;background:#0a0e14;border:1px solid var(--line)}.tut .bits hr{height:1px;margin:10px 0;border:0;background:var(--line2)}
.tut .bitrow{display:grid;grid-template-columns:168px minmax(0,1fr);gap:12px;align-items:center;margin:3px 0;font-size:14px;color:var(--dim)}.tut .bitrow>div{display:flex;position:relative}
.tut .bitrow i,.tut .bitrow button{flex:0 1 32px;height:34px;padding:0;border:0;border-radius:4px;background:none;color:var(--text);font:600 17px/34px "JetBrains Mono",monospace;font-style:normal;text-align:center;margin-left:2px}.tut .bitrow [data-gap]{margin-right:9px}
.tut .bitrow button{background:#161d27;cursor:pointer}.tut .bitrow button:hover{background:#24344a}.tut .bitrow button[data-flip]{background:#7f1d1d;color:#fff;outline:2px solid var(--red);outline-offset:-2px}
.tut .bitrow[data-tone=on] i{color:var(--blue)}.tut .bitrow[data-tone=dim]{opacity:.42}.tut .bitrow[data-tone=res] i{color:#fff}.tut .bitrow[data-tone=sum] i,.tut .bitrow[data-tone=sum] button{color:var(--amber)}.tut .bitrow[data-tone=ok] i{color:var(--green)}.tut .bitrow[data-tone=bad] i{color:var(--red)}
.tut .bitrow .carry{position:absolute;left:-30px;width:26px;background:#3b2a07;color:var(--amber)!important}
@media(max-width:700px){.tut .duo{grid-template-columns:minmax(0,1fr)}}
@media(max-width:560px){.tut .bits{padding:12px 8px}.tut .bitrow{grid-template-columns:minmax(0,1fr);gap:0}.tut .bitrow i,.tut .bitrow button{flex:1 1 0;font-size:15px}.tut .bitrow button{height:40px;min-height:40px}.tut .bitrow [data-gap]{margin-right:4px}.tut .bitrow [data-gap]:last-child{margin-right:0}.tut .bitrow i,.tut .bitrow button{margin-left:1px}.tut .bitrow .carry{position:static;width:auto;margin-right:3px}}
`;

const P3 = "3.3 UDP";
export const lessons = [
  {
    id: "3.3", n: "3.3", part: P3, title: "UDP, il trasporto ridotto all'osso", subtitle: "Quasi niente, e quattro buoni motivi per volerlo", pages: "7–9",
    open: `Facciamo un esperimento: progettare il protocollo di trasporto più semplice che si può. La prima idea è **non fare niente**: prendere i messaggi dal processo e passarli alla rete, e all'arrivo il contrario. Non basta. Su un computer girano tanti programmi, e qualcuno deve decidere a quale consegnare ogni messaggio. Quindi il minimo è un po' più di niente. UDP è quel minimo. La domanda interessante è perché qualcuno dovrebbe accontentarsi.`,
    blocks: [
      { type: "text", ref: "3.3", title: "Che cosa fa UDP", body: `UDP è descritto in [RFC 768](https://www.rfc-editor.org/rfc/rfc768), un documento di tre pagine. Prende un messaggio dal processo e ci attacca quattro campi: porta di origine, porta di destinazione, e altri due che vedremo fra poco. Poi passa il segmento alla rete, che lo chiude in un datagramma e fa del suo meglio per consegnarlo. Se arriva, UDP legge la porta di destinazione e dà i dati al processo giusto.

Tolti il multiplexing e un controllo leggero sugli errori, non aggiunge niente. Chi sceglie UDP **parla quasi direttamente con IP**.

Prima di spedire, i due lati non si mettono d'accordo su nulla: non c'è handshake. Per questo UDP si dice **senza connessione**.` },
      { type: "text", title: "Un cliente affezionato: il DNS", body: `Quando il tuo computer deve tradurre un nome in un indirizzo, il programma del DNS prepara la domanda e la passa a UDP. Nessun saluto al server prima: UDP aggiunge il suo header e il segmento parte. Poi si aspetta. E se la risposta non arriva? UDP non se ne accorge nemmeno. **Tocca all'applicazione** decidere: rifare la domanda, provare con un altro server, oppure arrendersi e avvisare chi l'aveva chiesta.` },
      { type: "scene", id: "dns", title: "Una domanda che può perdersi" },
      { type: "text", title: "Perché non usare sempre TCP?", body: `TCP è affidabile, UDP no. Sembra una gara già finita. Eppure per alcune applicazioni UDP è la scelta migliore, per quattro motivi.

**Primo: decidi tu che cosa parte, e quando.** Con UDP ogni messaggio va in rete appena lo consegni. TCP invece ha il controllo di congestione, che frena chi spedisce quando un collegamento è intasato. E continua a rispedire un segmento finché l'altro non conferma, *per quanto tempo ci voglia*. Le applicazioni in tempo reale vogliono il contrario: una velocità minima costante, poco ritardo, e pazienza se si perde qualcosa. Quello che serve in più, se serve, se lo costruiscono da sole.` },
      { type: "scene", id: "voce", title: "Una telefonata, un pacchetto perso", intro: "Sposta l'RTT e confronta i due silenzi." },
      { type: "text", title: "Secondo: niente da aprire", body: `TCP comincia ogni conversazione con un handshake di tre messaggi. UDP parte e basta, quindi **non aggiunge ritardo**. È probabilmente il motivo principale per cui il DNS sta su UDP: con TCP sarebbe molto più lento.

Il Web ha fatto la scelta opposta, perché una pagina con dei pezzi mancanti non serve a nessuno. E quel ritardo iniziale lo paga: è una parte importante dell'attesa quando apri un sito. Google ha provato a togliersi il problema con **QUIC**, che usa UDP e rimette l'affidabilità più in alto, nell'applicazione. Lo vediamo in [3.8](#3.8b).` },
      { type: "scene", id: "prima", title: "Quanto manca alla prima risposta" },
      { type: "text", title: "Terzo: niente da ricordare", body: `Per ogni connessione aperta TCP tiene uno **stato** in tutti e due gli host: buffer di invio e di ricezione, parametri per la congestione, numeri di sequenza e di riscontro. Senza quello non potrebbe essere affidabile né regolare la velocità. UDP non ricorda niente di nessuno. Per questo un server dedicato a un'applicazione riesce di solito a servire **molti più client** se usa UDP.` },
      { type: "scene", id: "stato", title: "La memoria del server" },
      { type: "text", title: "Quarto: buste più leggere", body: `L'header di un segmento TCP occupa 20 byte, quello di UDP **soltanto 8**. Quanto pesa la differenza dipende da quanti dati ci sono dentro.` },
      { type: "scene", id: "peso", title: "Quanto spazio va in header" },
      { type: "check", id: "c-gioco", q: "In un gioco online ricevi la posizione dell'avversario 30 volte al secondo. Un aggiornamento si perde. Che cosa conviene?", answer: 1, options: [
        ["Farselo rispedire, come fa TCP", "Quando arriva è già vecchio, e nel frattempo ha tenuto fermi quelli nuovi. Vedresti l'avversario bloccarsi e poi saltare."],
        ["Lasciar perdere e usare il prossimo", "Fra 33 ms ne arriva uno più fresco. Un dato che scade non vale la pena di rispedirlo: è il caso tipico di UDP."],
        ["Chiudere e riaprire la connessione", "Con UDP non c'è nessuna connessione. E con TCP costerebbe un altro handshake."]] },
      { type: "rule", body: "UDP non fa promesse, e quindi non fa aspettare." },
    ],
    recap: ["UDP aggiunge a IP le porte e un controllo sugli errori. Nient'altro.", "Non c'è handshake: è senza connessione.", "Si sceglie per il controllo sui tempi, l'assenza di attesa iniziale, l'assenza di stato e l'header piccolo.", "Se un messaggio si perde, ci pensa l'applicazione."],
    words: [["Senza connessione", "Si spedisce senza accordi preliminari fra i due host."], ["Stato della connessione", "Tutto quello che un host deve ricordare finché una conversazione è aperta."], ["Overhead", "I byte spesi in header invece che in dati."]],
  },
  {
    id: "3.3b", n: "3.3", part: P3, title: "Chi usa UDP, e a quale prezzo", subtitle: "La responsabilità di chi non frena", pages: "9–11",
    open: `Quattro buoni motivi non bastano a far vincere UDP: molte delle applicazioni che conosci stanno su TCP. E chi sceglie UDP si prende una responsabilità. TCP rallenta quando la rete soffre, UDP no. In questa sezione guardiamo chi sta da una parte e chi dall'altra, che cosa succederebbe se **nessuno frenasse**, e come si fa a essere affidabili anche senza TCP.`,
    blocks: [
      { type: "text", ref: "3.3", title: "Chi sta dove", body: `| Applicazione | Protocollo | Trasporto
| Posta elettronica | SMTP | TCP
| Accesso remoto | Telnet, SSH | TCP
| Web | HTTP | TCP
| Web | HTTP/3 | UDP
| Trasferimento di file | FTP | TCP
| File su un server remoto | NFS | di solito UDP
| Streaming di film | DASH | TCP
| Telefonate via Internet | spesso proprietario | UDP o TCP
| Gestione della rete | SNMP | di solito UDP
| Traduzione dei nomi | DNS | di solito UDP

Posta, accesso remoto e file hanno bisogno che arrivi tutto: TCP. Il Web è passato dall'uno all'altro: le prime versioni di HTTP usano TCP, HTTP/3 usa UDP e si costruisce da sé, nell'applicazione, il controllo degli errori e quello della congestione.

Il caso di **SNMP** è istruttivo. Serve a sorvegliare la rete, quindi deve funzionare proprio quando la rete è in crisi. E in quel momento un trasferimento affidabile e ben regolato è la cosa più difficile da ottenere.` },
      { type: "today", body: "Due righe sono cambiate. **NFS** oggi usa TCP: dalla versione 5.6 del kernel, del 2020, Linux [disattiva NFS su UDP](https://bugzilla.redhat.com/show_bug.cgi?id=1794117) se non lo si chiede apposta. E **HTTP/3** non è più una novità: lo offre circa il [40% dei siti](https://w3techs.com/technologies/details/ce-http3)." },
      { type: "text", title: "Telefonate e film: un po' e un po'", body: `Telefonate, videoconferenze e streaming sopportano qualche perdita, quindi l'affidabilità non è decisiva. Quelle in tempo reale, poi, reagiscono molto male al controllo di congestione di TCP. Da qui la tentazione di usare UDP.

Ma ci sono due ragioni per TCP: le perdite in rete sono spesso poche, e **alcune organizzazioni bloccano UDP** per motivi di sicurezza. Così per lo streaming TCP è diventato sempre più attraente.` },
      { type: "text", title: "Il prezzo: se nessuno frena", body: `UDP non ha controllo di congestione, e la rete ne ha bisogno. Immagina che tutti guardino video ad alta qualità con un programma che spedisce a velocità fissa, senza guardare che cosa succede. Le code dei router traboccano, e pochissimi pacchetti arrivano in fondo. C'è di peggio: chi usa TCP vede le perdite, fa il suo dovere e rallenta. Risultato: **i maleducati si fanno del male da soli, e gli educati restano fuori**.` },
      { type: "scene", id: "intasa", title: "Dieci educati e tanti video", intro: "Aggiungi video UDP e guarda le tre cifre." },
      { type: "text", title: "Chi dovrebbe frenare?", body: `Per questo usare UDP per audio e video si può, ma va fatto con attenzione. Diversi ricercatori hanno proposto meccanismi per obbligare *tutte* le sorgenti, UDP comprese, ad adattarsi alla rete.` },
      { type: "text", title: "Affidabili anche senza TCP", body: `Si può avere un trasferimento affidabile usando UDP? Sì, **se l'affidabilità la costruisce l'applicazione**: aggiungendo riscontri e ritrasmissioni, cioè gli attrezzi che hai visto all'inizio. È quello che fa QUIC.

Non è un lavoretto. Chi ci prova passa molto tempo a cercare errori. Ma ne ricava qualcosa di prezioso: i suoi processi comunicano in modo affidabile **senza dover subire i limiti di velocità di TCP**.` },
      { type: "check", id: "c-congestione", q: "Un collegamento è pieno di traffico UDP e i pacchetti cominciano a perdersi. Che cosa fanno le connessioni TCP che passano di lì?", answer: 2, options: [
        ["Accelerano, per riprendersi il posto", "Farebbero traboccare la coda ancora di più. TCP è costruito per fare il contrario."],
        ["Continuano come prima", "Questo è il comportamento di UDP. TCP interpreta le perdite come un segnale di rete intasata."],
        ["Rallentano, fino quasi a fermarsi", "È il controllo di congestione: utile a tutti, ma contro chi non lo ha si finisce per cedere tutto lo spazio."]] },
      { type: "work", body: "Metriche e log spesso viaggiano su UDP: StatsD, per esempio. Se se ne perde uno su mille il grafico non cambia, e l'applicazione non resta mai ad aspettare che il server delle metriche risponda. Il criterio è sempre quello: usa UDP se un messaggio perso **costa meno** di un'attesa." },
    ],
    recap: ["Chi non può perdere niente usa TCP; DNS, SNMP e tempo reale preferiscono UDP.", "Senza controllo di congestione i flussi UDP possono riempire la rete e schiacciare quelli TCP.", "L'affidabilità si può costruire sopra UDP, nell'applicazione. QUIC lo fa."],
    words: [["SNMP", "Il protocollo per sorvegliare e gestire gli apparati di rete."], ["NFS", "Il protocollo per usare i file di un server come se fossero sul proprio disco."], ["Bitrate", "Quanti bit al secondo servono a un audio o a un video."]],
  },
  {
    id: "3.3.1", n: "3.3.1", part: P3, title: "Com'è fatto un segmento UDP", subtitle: "Quattro campi da due byte", pages: "11",
    open: `L'header di UDP è lungo otto byte, e si impara in un minuto. Vale la pena guardarlo da vicino lo stesso: è il modo più semplice per capire che cosa sia davvero un header, cioè **una manciata di numeri messi in un posto fisso**. E tre di questi quattro campi li ritroverai identici in TCP.`,
    blocks: [
      { type: "text", ref: "3.3.1", title: "Prima l'header, poi i dati", body: `I primi otto byte sono l'header: quattro campi di due byte l'uno. Tutto il resto sono dati dell'applicazione. Con il DNS lì dentro c'è una domanda o una risposta, con un'app di musica ci sono campioni audio.

Questo è un segmento vero, quello che parte quando il tuo computer chiede l'indirizzo di *museo.example*. Ogni riga è larga 32 bit, cioè quattro byte.` },
      { type: "scene", id: "udp-segmento", fig: "3.7", title: "Un segmento UDP, byte per byte", intro: "Tocca un campo: sotto si accendono i suoi byte in esadecimale." },
      { type: "text", title: "Un dettaglio che il libro lascia da parte", body: `Nella realtà il checksum si calcola anche su alcuni campi dell'header IP, per esempio gli indirizzi. Qui, come nel libro, lo ignoriamo: il principio non cambia. La cifra della figura è calcolata sul solo segmento.` },
      { type: "check", id: "c-lunghezza", q: "Il campo lunghezza di un segmento UDP vale 108. Quanti byte ha scritto l'applicazione?", answer: 1, options: [
        ["108", "La lunghezza conta tutto il segmento, header compreso."],
        ["100", "108 meno gli 8 byte di header."],
        ["88", "Hai tolto 20 byte: è l'header di TCP. Quello di UDP ne ha 8."]] },
    ],
    recap: ["Porta di origine, porta di destinazione, lunghezza, checksum: 8 byte in tutto.", "La lunghezza comprende l'header.", "Le porte servono al demultiplexing, il checksum a scoprire gli errori."],
    words: [["Porta di origine e di destinazione", "I numeri dei due socket che si parlano."], ["Checksum", "Un numero calcolato sui dati, che permette di accorgersi se sono cambiati."]],
  },
  {
    id: "3.3.2", n: "3.3.2", part: P3, title: "Il checksum", subtitle: "Accorgersi che un bit è cambiato", pages: "11–13",
    open: `Fra la partenza e l'arrivo un segmento passa su cavi disturbati e resta per qualche istante nella memoria di molti router. Ogni tanto un bit cambia: uno 0 diventa 1, o viceversa. Come fa chi riceve ad accorgersene, **se l'originale non ce l'ha**? Il trucco è spedire insieme ai dati un numero calcolato sui dati. Chi riceve rifà il conto, e se non torna sa che qualcosa è andato storto.`,
    blocks: [
      { type: "text", ref: "3.3.2", title: "Il conto", body: `Chi spedisce considera il segmento come una fila di parole da 16 bit, le somma, e capovolge il risultato. Se la somma sfora i 16 bit, la cifra in più non si perde: rientra da destra. Il numero finale va nel campo checksum.

Chi riceve somma tutto, **checksum compreso**. Se niente è cambiato ottiene sedici 1.` },
      { type: "scene", id: "somma", title: "Tre parole, un passo alla volta" },
      { type: "scene", id: "checksum", title: "Adesso fai tu il disturbo", intro: "Questo è quello che arriva. Tocca un bit per rovinarlo." },
      { type: "text", title: "Ma i cavi non controllano già?", body: `Molti protocolli del livello di collegamento, Ethernet compreso, hanno un loro controllo degli errori. E allora perché rifarlo in UDP? Per due motivi.

• **Non tutti i collegamenti ce l'hanno.** IP deve poter viaggiare sopra quasi qualsiasi cosa, e da qualche parte lungo la strada può esserci un tratto che non controlla niente.
• **I bit si rovinano anche fuori dai cavi**, per esempio mentre il segmento aspetta nella memoria di un router. Lì nessun collegamento può accorgersene.` },
      { type: "scene", id: "end-to-end", title: "Tre posti dove può nascere un errore", intro: "Prova ogni posto, prima con il controllo finale e poi senza." },
      { type: "text", title: "Il principio end-to-end", body: `L'unico controllo che vede tutti gli errori è quello fatto **da un estremo all'altro**. È un esempio del famoso **principio end-to-end** della progettazione dei sistemi: se una funzione va comunque completata agli estremi, averla anche nei livelli bassi può essere superfluo, o valere poco rispetto a quello che costa.` },
      { type: "text", title: "E quando l'errore c'è?", body: `UDP se ne accorge, ma **non rimedia**. Alcune implementazioni buttano il segmento, altre lo passano all'applicazione con un avvertimento. Per rimediare davvero serve un trasporto che sappia farsi rispedire i dati. È ora di parlare di TCP.` },
      { type: "check", id: "c-end", q: "Ogni collegamento lungo la strada controlla gli errori. Il checksum di UDP serve ancora a qualcosa?", answer: 0, options: [
        ["Sì: un bit può rovinarsi dentro un router, fra un collegamento e l'altro", "Il controllo di un cavo garantisce solo quel cavo. Quello che succede in memoria lo vede soltanto chi controlla alla fine."],
        ["No: se ogni tratto è controllato, lo è anche il totale", "I tratti non coprono tutta la strada: in mezzo ci sono le memorie dei router."],
        ["Sì: serve a correggere gli errori che i collegamenti trovano", "Il checksum scopre gli errori, non li corregge."]] },
      { type: "work", body: "Il principio end-to-end lo usi già. Il server valida di nuovo i dati anche se il form li ha già controllati. E `npm` confronta l'impronta `integrity` scritta in `package-lock.json` con il pacchetto scaricato, anche se TCP e HTTPS hanno già fatto i loro controlli per strada." },
      { type: "rule", body: "Conta solo il controllo fatto in fondo." },
    ],
    recap: ["Il checksum è la somma delle parole da 16 bit, con il riporto che rientra, capovolta.", "Se chi riceve non trova sedici 1, c'è un errore.", "Serve anche se i collegamenti controllano: è il principio end-to-end.", "UDP scopre gli errori ma non li corregge."],
    words: [["Complemento a uno", "Un numero con tutti i bit capovolti."], ["Wraparound", "Il riporto che esce da sinistra e rientra da destra."], ["Principio end-to-end", "Una funzione che va comunque completata agli estremi non conviene affidarla ai livelli bassi."]],
  },
];
