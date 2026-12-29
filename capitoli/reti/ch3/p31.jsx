// Apertura e sezione 3.1: dov'è il livello di trasporto e che cosa fa
import { useState } from "react";
import { C, Hint, Inline, Stats, Stepper, Story, Toggle, clamp, ease, lerp, useStepper } from "base";
import { Building, Cable, Door, Flow, Glow, HomeRouter, Label, Laptop, Letter, Lock, MapView, Photo, Pin, Rack, Router, Scene, Shadow, Timeline, WebPage, along } from "kit";
import { MAPS } from "./maps.js";
import { Check, Clock, Cross, Defs3, Envelope, Land, Mailbox, Person, Van, headerStyle, onRoute, routePath, spot } from "./draw.jsx";

// ---- modelli -------------------------------------------------------------------------------------
// Tre pacchetti su una rete che può perderli. Il tempo si misura in viaggi di sola andata.
// level 0: niente attrezzi; 1: ACK e timer; 2: anche i numeri di sequenza; 3: anche il pipelining
const WAIT = 2.6;
export function tools({ level, lose }) {
  const messages = [], got = [], notes = [], marks = [], where = level === 3 ? 0.2 : 0.5, data = (k, at, extra) => messages.push({ from: "a", to: "b", at, took: 1, where, label: level > 1 ? `dati ${k}` : "dati", ...extra });
  if (level === 0) {
    [1, 2, 3].forEach((k, i) => { const lost = lose === "dato" && k === 2; data(k, i * 0.7, { lost }); if (!lost) got.push([i * 0.7 + 1, k]); });
    return { messages, got, notes, marks, end: 2.8 };
  }
  const ack = (k, at, extra) => messages.push({ from: "b", to: "a", at, took: 1, where, label: level > 1 ? `ACK ${k}` : "ACK", ...extra });
  const send = (k, at) => {                                                  // restituisce l'istante in cui il mittente è tranquillo
    const lost = lose === "dato" && k === 2, deaf = lose === "ack" && k === 2;
    data(k, at, { lost });
    if (!lost) { got.push([at + 1, k]); ack(k, at + 1, { lost: deaf }); }
    if (!lost && !deaf) return at + 2;
    const again = at + WAIT;
    marks.push({ at, to: again, x: "a", label: "timer", short: "timer", color: C.cache });
    data(k, again); ack(k, again + 1);
    if (lost) got.push([again + 1, k]);
    else if (level === 1) got.push([again + 1, k]);                        // senza numeri non può accorgersi che è un doppione
    else notes.push({ at: again + 1, x: "b", dx: 14, label: "doppione: via", short: "doppione", color: "#fcd34d" });
    return again + 2;
  };
  if (level === 3) {                                                          // tutti insieme; chi riceve tiene da parte quelli in anticipo e li consegna in ordine
    const done = [1, 2, 3].map((k, i) => send(k, i * 0.6)), at = (k) => got.find((x) => x[1] === k)[0];
    messages.sort((a, b) => a.at - b.at);
    return { messages, got: [1, 2, 3].map((k) => [Math.max(...[1, 2, 3].filter((j) => j <= k).map(at)), k]), notes, marks, end: Math.max(...done) + 0.2 };
  }
  let t = 0;
  for (const k of [1, 2, 3]) t = send(k, t) + 0.12;
  return { messages, got, notes, marks, end: t + 0.1 };
}

// IP: sei datagrammi, ognuno con una lettera. Nessuna promessa su che cosa arriva.
export const WORD = "GRAZIE";
const flip = (ch) => String.fromCharCode(ch.charCodeAt(0) ^ 1);              // un solo bit capovolto: I diventa H
export function bestEffort(mode) {
  return [...WORD].map((letter, i) => {
    const at = i * 0.6, low = mode === "ordine" && (i === 1 || i === 3), lost = mode === "perde" && (i === 2 || i === 4), bad = mode === "rovina" && i === 4;
    return { i, letter, out: bad ? flip(letter) : letter, at, low, lost, bad, arrive: lost ? null : at + (low ? 4.6 : 3) };
  });
}
export const received = (mode) => bestEffort(mode).filter((d) => !d.lost).sort((a, b) => a.arrive - b.arrive).map((d) => d.out).join("");

// Il trasporto all'arrivo: guarda la porta e sceglie il processo
export const APPS = [{ port: 51324, name: "Browser", color: C.client }, { port: 51377, name: "Chat", color: C.ok }, { port: 52010, name: "Musica", color: "#f472b6" }, { port: 52466, name: "Backup", color: C.cache }];
export const demux = (port) => APPS.find((a) => a.port === port)?.name ?? null;
export const letters = (cousins) => cousins * cousins;

// ---- apertura: dietro il socket ------------------------------------------------------------------------
const PIECES = {
  processo: ["Processo", "Un programma in esecuzione: il browser, la chat, il server web. Su un computer ne girano molti insieme, e sono **loro** a parlarsi, non i computer."],
  socket: ["Socket", "L'uscio di un processo verso la rete. Il programma ci infila i messaggi che partono e ci trova quelli che arrivano. Sopra c'è il tuo codice, sotto il sistema operativo."],
  porta: ["Numero di porta", "Il numero scritto sopra l'uscio, da 0 a 65535. I server ne usano di noti: 80 per HTTP, 443 per HTTPS, 53 per il DNS. Al browser ne tocca uno qualsiasi, scelto lì per lì."],
  trasporto: ["Livello di trasporto", "Il piano di cui parla tutto il capitolo. Sta nel sistema operativo, fra i socket e la rete, e lo abitano due protocolli: **TCP** e **UDP**."],
  ip: ["Indirizzo IP", "Il numero che identifica il computer su Internet. Il livello di rete conosce solo questo: porta un pacchetto fino alla macchina, non fino al programma."],
  router: ["Router e coda", "Riceve un pacchetto, legge l'indirizzo e lo passa alla macchina successiva. Se ne arrivano troppi insieme li mette in **coda**, e quando la coda è piena li butta. È così che i pacchetti si perdono."],
  rtt: ["RTT", "*Round-trip time*, il tempo di andata e ritorno: da quando un pacchetto piccolo parte a quando torna la risposta. Fra l'Italia e la Virginia sono circa 100 millisecondi."],
};
export const About = ({ title, text, min = 84 }) => <div className="about" aria-live="polite" style={{ marginTop: 16 }}><b>{title}</b><p style={{ minHeight: min, marginBottom: 0 }}><Inline text={text} /></p></div>;
function Inside() {
  const [on, setOn] = useState("processo"), W = 872, F = [44, 148, 206, 258];
  const Spot = ({ id, children }) => <g onClick={() => setOn(id)} style={{ cursor: "pointer" }} opacity={on === id ? 1 : 0.55}>{children}</g>;
  const host = (l, w, name, ip, rooms) => (
    <g>
      <Shadow x={l + w / 2} y={F[3] + 2} w={w * 1.1} />
      <polygon points={`${l - 10},${F[0]} ${l + w / 2},${F[0] - 30} ${l + w + 10},${F[0]}`} fill="#3c4756" /><text x={l + w / 2} y={F[0] - 8} textAnchor="middle" fontSize={14} fontWeight={600} fill="#e6edf3">{name}</text>
      <rect x={l} y={F[0]} width={w} height={F[1] - F[0]} fill="#152238" stroke="#36506f" />
      <Spot id="processo">{rooms.map(([title], i) => <text key={title} x={l + ((i + 0.5) * w) / rooms.length} y={F[0] + 20} textAnchor="middle" fontSize={14} fontWeight={600} fill="#e6edf3">{title}</text>)}{on === "processo" && rooms.map(([title], i) => <rect key={title} x={l + (i * w) / rooms.length + 4} y={F[0] + 4} width={w / rooms.length - 8} height={F[1] - F[0] - 8} fill="none" stroke={C.client} strokeWidth={2} rx={4} />)}</Spot>
      <Spot id="socket">{rooms.map(([title, , color], i) => <Door key={title} x={l + ((i + 0.5) * w) / rooms.length - 26} y={F[1]} h={46} color={color} open={on === "socket"} />)}</Spot>
      <Spot id="porta">{rooms.map(([title, port], i) => { const x = l + ((i + 0.5) * w) / rooms.length + 18; return <g key={title}><rect x={x - 22} y={F[1] - 46} width={48} height={19} rx={3} fill={on === "porta" ? C.client : "#0b0f16"} stroke="#7d8590" /><text x={x + 2} y={F[1] - 32} textAnchor="middle" fontSize={13} fontWeight={600} fill={on === "porta" ? "#0b0f16" : "#e6edf3"}>{port}</text></g>; })}</Spot>
      <Spot id="trasporto"><rect x={l} y={F[1]} width={w} height={F[2] - F[1]} fill={on === "trasporto" ? "#1c3a63" : "#1f2937"} stroke={on === "trasporto" ? C.client : "#3a4350"} strokeWidth={on === "trasporto" ? 2 : 1} /><text x={l + w / 2} y={F[1] + 24} textAnchor="middle" fontSize={14} fontWeight={700} fill="#e6edf3">trasporto</text><text x={l + w / 2} y={F[1] + 44} textAnchor="middle" fontSize={13} fill="#9cc9ff">TCP, UDP</text></Spot>
      <Spot id="ip"><rect x={l} y={F[2]} width={w} height={F[3] - F[2]} fill="#1a1f27" stroke={on === "ip" ? C.client : "#3a4350"} strokeWidth={on === "ip" ? 2 : 1} /><text x={l + (w - 138) / 2} y={F[2] + 31} textAnchor="middle" fontSize={14} fill="#c9d1d9">rete: IP</text><rect x={l + w - 138} y={F[2] + 13} width={122} height={27} rx={4} fill="#0b2a4a" stroke={C.client} /><text x={l + w - 77} y={F[2] + 31} textAnchor="middle" fontSize={13.5} fontWeight={600} fill="#e6edf3">{ip}</text></Spot>
    </g>
  );
  return (
    <>
      <Scene h={312} min={W} label="Due computer in sezione: i processi in alto, i socket con il numero di porta, il trasporto, la rete; in mezzo i router">
        {(w) => {
          const line = [[330, 240], [600, 240]];
          return (
            <g transform={`translate(${(w - W) / 2} 0)`}>
              <rect x={-400} y={F[3]} width={W + 800} height={60} fill="#141a22" /><line x1={-400} x2={W + 400} y1={F[3]} y2={F[3]} stroke="#4b5665" strokeWidth={2} />
              <Cable points={line} w={6} color={on === "rtt" ? C.cache : C.client} /><Flow points={line} n={2} s={3} color="#fff" r={2.2} /><Flow points={[[330, 236], [600, 236]]} n={2} s={3} color={C.server} r={2.2} back />
              {host(18, 312, "Portatile di Giulia", "198.51.100.24", [["Browser", 51324, "#2f5f95"], ["Chat", 51377, "#2c7a55"], ["Musica", 52010, "#9b3f74"]])}
              {host(600, 254, "Server", "203.0.113.7", [["Server web", 443, "#5b4a8f"]])}
              <Spot id="router"><Router x={416} y={F[3]} h={62} /><Router x={520} y={F[3]} h={62} seed={4} /><Label x={468} y={186} color="#8b949e">router</Label></Spot>
              <Spot id="rtt"><path d="M344 120H586m0 0l-10 -6m10 6l-10 6M586 142H344m0 0l10 -6m-10 6l10 6" fill="none" stroke={C.cache} strokeWidth={2.4} strokeLinecap="round" /><Clock x={465} y={76} r={18} f={on === "rtt" ? 0.66 : 0.25} /><Label x={465} y={112} color="#fcd34d">andata</Label><Label x={465} y={160} color="#fcd34d">e ritorno</Label></Spot>
              <Label x={465} y={296} color="#8b949e">Internet</Label>
            </g>
          );
        }}
      </Scene>
      <div className="controls" style={{ marginTop: 14 }}>{Object.entries(PIECES).map(([id, [name]]) => <button key={id} className="btn" aria-pressed={on === id} onClick={() => setOn(id)}>{name}</button>)}</div>
      <About title={PIECES[on][0]} text={PIECES[on][1]} />
    </>
  );
}

// ---- apertura: gli attrezzi della sezione 3.4 --------------------------------------------------------------
export const Got = ({ list, now, all, label = "L'applicazione riceve", note, bad }) => (
  <div className="got"><p className="label">{label}</p><div>{Array.from({ length: all }, (_, i) => <b key={i} data-on={list[i] !== undefined ? "" : undefined} data-bad={bad?.(i) ? "" : undefined}>{list[i] ?? ""}</b>)}{note && <span>{note}</span>}</div></div>
);
const toolHint = {
  "0": { niente: "Finché va tutto bene non serve nessun attrezzo.", dato: "Il 2 è sparito, e nessuno dei due se n'è accorto.", ack: "Senza riscontri non c'è nessun ACK da perdere." },
  "1": { niente: "Ogni pacchetto aspetta il suo ACK prima di lasciare il posto al successivo.", dato: "L'ACK non arriva, il timer scade, il mittente rispedisce. Il buco è chiuso.", ack: "Il 2 era arrivato, ma il mittente non può saperlo e lo rispedisce. Il destinatario crede che sia un pacchetto nuovo: **doppione**." },
  "2": { niente: "Stesso scambio di prima: i numeri servono quando qualcosa va storto.", dato: "Come prima: il timer se ne accorge e il 2 riparte.", ack: "Adesso il destinatario riconosce il numero 2, butta la copia e rimanda l'ACK. Niente doppioni." },
  "3": { niente: "Tre pacchetti in viaggio insieme: il tempo totale si dimezza.", dato: "Si perde solo il 2, e solo il 2 riparte. Il 3 era già arrivato: il destinatario lo tiene da parte e lo consegna dopo, in ordine.", ack: "Riparte il 2, il destinatario lo riconosce e lo butta." },
};
function Tools() {
  const [level, setLevel] = useState(0), [lose, setLose] = useState("dato"), r = tools({ level, lose }), n = Math.ceil(r.end * 5), s = useStepper(n, { ms: 190 }), t = Math.min(r.end, s.t / 5);
  const change = (set) => (v) => { set(v); s.restart(); }, got = r.got.filter(([at]) => at <= t + 1e-6).map(([, k]) => k), done = t >= r.end - 0.01;
  const twice = (i) => got.indexOf(got[i]) < i && got[i] !== undefined;
  return (
    <>
      <Toggle label="Attrezzi in uso" value={level} onChange={change(setLevel)} options={[[0, "Nessuno"], [1, "ACK e timer"], [2, "+ numeri di sequenza"], [3, "+ pipelining"]]} />
      <Toggle label="Che cosa va storto" value={lose} onChange={change(setLose)} options={[["niente", "Niente"], ["dato", "Si perde il pacchetto 2"], ["ack", "Si perde l'ACK del 2"]]} />
      <Timeline key={`${level}${lose}`} label={`Il destinatario riceve ${r.got.map((x) => x[1]).join(", ")}`} t={t} end={r.end} px={level === 0 ? 62 : level === 3 ? 58 : 40} top={98} messages={r.messages} marks={r.marks} notes={r.notes}
        actors={[{ id: "a", name: "Mittente", color: C.client, draw: (x, y, nn) => <Laptop x={x} y={y} w={nn ? 62 : 84} /> }, { id: "b", name: "Destinatario", color: C.server, draw: (x, y, nn) => <Rack x={x} y={y} h={nn ? 58 : 72} /> }]} />
      <Got list={got} all={Math.max(3, r.got.length)} bad={twice} note={!done ? "" : lose === "dato" && level === 0 ? "manca il 2" : lose === "ack" && level === 1 ? "il 2 è arrivato due volte" : ""} />
      <Stepper s={s} />
      <Hint><Inline text={toolHint[level][lose]} /></Hint>
    </>
  );
}

// ---- 3.1: comunicazione logica ----------------------------------------------------------------------------------
function Logical() {
  const [real, setReal] = useState(false), s = useStepper(12, { ms: real ? 420 : 170, from: 5 }), M = MAPS.atlantico, hops = [0.1, 0.15, 0.21, 0.74, 0.81, 0.9];
  return (
    <>
      <Toggle value={real} onChange={(v) => { setReal(v); s.restart(); }} options={[[false, "Come la vede il programma"], [true, "Com'è davvero"]]} />
      <MapView map={M} areas={{ Massachusetts: C.client, France: C.server }} zoom={{ x: 14, y: 0, w: 890, h: 400 }} label={real ? "Dal Massachusetts alla Francia passando per molti router e un cavo sottomarino" : "Un filo diretto fra due programmi, uno in Massachusetts e uno in Francia"}>
        {(at, go, w, n, sites) => {
          const a = at("amherst"), b = at("sophia"), k = n ? 0.62 : 1, f = s.t / s.last, [x, y] = real ? go("cavo", f) : along([a, b], f);
          const line = Array.from({ length: 61 }, (_, i) => go("cavo", i / 60));
          return (
            <>
              {!real && <rect width={w} height="100%" fill="#0a0f17" opacity={0.62} />}
              {real ? <><path d={"M" + line.map((p) => p.join(" ")).join("L")} fill="none" stroke="#05080c" strokeWidth={6} /><path d={"M" + line.map((p) => p.join(" ")).join("L")} fill="none" stroke={C.client} strokeWidth={2.4} />{(n ? [0.13, 0.76, 0.88] : hops).map((h, i) => { const [hx, hy] = go("cavo", h); return <Router key={h} x={hx} y={hy + 9 * k} h={n ? 26 : 28} seed={i} />; })}</>
                : <Cable points={[a, b]} w={n ? 5 : 8} color={C.client} />}
              <Laptop x={a[0] - (n ? 12 : 34)} y={a[1] + 18 * k} w={n ? 46 : 88} color={C.client} /><Rack x={b[0] + (n ? 12 : 24)} y={b[1] + 38 * k} h={n ? 44 : 78} />
              {f > 0 && f < 1 && <Letter x={x} y={y} w={n ? 20 : 30} color={C.client} />}
              <Label x={a[0] - (n ? 12 : 34)} y={a[1] - (n ? 30 : 56)} bold color="#e2e8f0">Amherst</Label><Label x={b[0] + (n ? 0 : 12)} y={b[1] - (n ? 28 : 54)} bold color="#e2e8f0">Sophia Antipolis</Label>
              <Label x={w * 0.47} y={n ? 142 : real ? 40 : 46} color={real ? "#c9d1d9" : "#9cc9ff"}>{real ? (n ? "router, fibra, un cavo nell'oceano" : "router, fibra, un cavo sul fondo dell'oceano") : "da un socket all'altro"}</Label>
            </>
          );
        }}
      </MapView>
      <Stepper s={s} />
      <Hint>{real ? "Il tracciato è indicativo: qui i router sono pochi, nella realtà possono essere una ventina o più. Nessuno di loro sa che esiste una conversazione." : "Il filo diretto non esiste. È quello che il livello di trasporto fa credere al programma, ed è il motivo per cui il tuo codice non parla mai di router."}</Hint>
    </>
  );
}

// ---- 3.1: una busta dentro l'altra ----------------------------------------------------------------------------------
const nestTold = [
  "Sul portatile un processo ha una foto da mandare. Pesa 4.000 byte, troppi per un pacchetto solo.",
  "La infila nel socket, e da qui se ne occupa il **trasporto**. Per prima cosa la divide in pezzi più piccoli.",
  "A ogni pezzo aggiunge un header, con il numero di porta e altri campi. Header più pezzo fanno un **segmento**: la busta bianca.",
  "Il livello di **rete** chiude ogni segmento in un **datagramma**, la busta marrone, e sopra scrive l'indirizzo IP del destinatario.",
  "I router leggono la busta marrone e la passano avanti. Quella bianca **non la aprono**: del numero di porta non sanno niente.",
  "All'arrivo la rete apre la busta marrone e passa il segmento al trasporto.",
  "Il trasporto legge il numero di porta, rimette insieme i pezzi e consegna la foto al processo giusto.",
];
function Nest() {
  return (
    <Story frames={nestTold} ms={1300}>
      {(t, i) => (
        <Scene h={(w, n) => (n ? 356 : 392)} label="Una foto divisa in tre pezzi, chiusa in segmenti e poi in datagrammi, attraversa un router e viene ricomposta">
          {(w, n) => {
            const f = i ? ease(clamp(t - (i - 1))) : 0, G = n ? 316 : 348, m = w / 2, big = n ? w * 0.31 : 196, cy = n ? 112 : 118, gap = n ? w * 0.325 : 222, X = (k) => m + (k - 1) * gap;
            const pw = n ? 180 : 250, ph = pw * 0.62, home = [n ? 46 : 104, G], srv = [w - (n ? 34 : 88), G], road = [[home[0] + (n ? 30 : 64), G + 16], [srv[0] - (n ? 20 : 38), G + 16]];
            const level = i === 2 ? (f > 0.5 ? 2 : 1) : i === 3 ? (f > 0.5 ? 3 : 2) : i === 5 ? (f > 0.5 ? 2 : 3) : i >= 6 ? (f > 0.5 ? 1 : 2) : 3;
            const at = i <= 1 ? 0 : i === 4 ? 1 : 2, glow = i === 0 ? null : i < 4 ? home : i > 4 ? srv : null;
            return (
              <>
                <rect x={0} y={G} width={w} height={60} fill="#141a22" /><line x1={0} x2={w} y1={G} y2={G} stroke="#4b5665" strokeWidth={2} />
                <Cable points={road} w={6} color={C.client} />
                {glow && <Glow x={glow[0]} y={G - 34} r={n ? 60 : 110} color={C.client} opacity={0.7} />}
                <Laptop x={home[0]} y={G} w={n ? 82 : 132} color={C.client}>{(a, b) => <><rect width={a} height={b} fill="#101a28" /><Photo x={a * 0.2} y={b * 0.16} w={a * 0.6} h={b * 0.62} seed={5} /></>}</Laptop>
                <Rack x={srv[0]} y={G} h={n ? 74 : 104} /><Router x={m} y={G} h={n ? 52 : 70} />
                {i <= 1 && f < 1 && i === 0 && <Photo x={m - pw / 2} y={cy - ph / 2} w={pw} h={ph} seed={5} />}
                {i === 1 && [0, 1, 2].map((k) => { const d = (k - 1) * f * (n ? 14 : 34), x = m - pw / 2 + (k * pw) / 3 + d; return <svg key={k} x={x} y={cy - ph / 2} width={pw / 3} height={ph} overflow="hidden"><Photo x={(-k * pw) / 3} y={0} w={pw} h={ph} seed={5} /></svg>; })}
                {(i === 2 || i === 3 || i === 5) && [0, 1, 2].map((k) => <Envelope key={k} x={X(k)} y={cy} w={big * (level === 3 ? 1 : 0.94)} level={level} slice={[k, 3]} seed={5} color={C.client} />)}
                {i === 4 && [0, 1, 2].map((k) => { const p = along(road, clamp(f * (0.93 - k * 0.34))); return <Envelope key={k} x={p[0]} y={p[1] - (n ? 14 : 20)} w={n ? 40 : 66} slice={[k, 3]} seed={5} />; })}
                {i === 4 && <><Envelope x={m} y={cy - (n ? 14 : 20)} w={n ? 160 : 232} focus="ip" sealed /><Label x={m} y={cy + (n ? 56 : 74)} color="#9cc9ff">quello che legge il router</Label><path d={`M${m - 14} ${cy + (n ? 66 : 86)}L${m} ${G - (n ? 58 : 80)}L${m + 14} ${cy + (n ? 66 : 86)}`} fill="none" stroke="#9cc9ff" strokeWidth={1.4} opacity={0.6} /></>}
                {i === 6 && [0, 1, 2].map((k) => { const d = (k - 1) * (1 - f) * (n ? 14 : 34), x = m - pw / 2 + (k * pw) / 3 + d; return <svg key={k} x={x} y={cy - ph / 2} width={pw / 3} height={ph} overflow="hidden"><Photo x={(-k * pw) / 3} y={0} w={pw} h={ph} seed={5} /></svg>; })}
                {i !== 4 && <Label x={m} y={cy + (n ? 78 : 96)} color="#9cc9ff">{["la foto, nel processo", "tre pezzi", n ? "tre segmenti, per la porta 443" : "tre segmenti: a ogni pezzo la sua busta con il numero di porta", n ? "tre datagrammi, per 203.0.113.7" : "tre datagrammi: la busta marrone porta l'indirizzo del computer", "", n ? "di nuovo tre segmenti" : "tre segmenti: la busta marrone ha finito il suo lavoro", "la foto, nel processo dietro la porta 443"][i]}</Label>}
                <Label x={home[0]} y={G + 30} color="#8b949e">{n ? "" : "portatile"}</Label><Label x={m} y={G + (n ? 34 : 38)} color="#8b949e">router</Label><Label x={srv[0]} y={G + 30} color="#8b949e">{n ? "" : "server"}</Label>
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- 3.1.1: due case sulla carta ---------------------------------------------------------------------------------------------
const SKIN = ["#e8b58f", "#c98d62", "#8d5a3b", "#f0c6a4"], HAIR = ["#4a2f1d", "#1d1410", "#b5652a", "#d9a441", "#6b4433"];
function Family({ x, y, w = 128, color, lit }) {                          // una casa con dodici finestre, e dietro ogni finestra un ragazzo
  const h = w * 0.92, l = x - w / 2, t = y - h, cw = (w - 14) / 4, ch = (h * 0.72) / 3;
  return (
    <g>
      {lit && <Glow x={x} y={y - h * 0.4} r={w * 1.05} color={color} opacity={0.6} />}<Shadow x={x} y={y} w={w * 1.3} />
      <polygon points={`${l - 6},${t + 2} ${x},${t - w * 0.26} ${l + w + 6},${t + 2}`} fill="url(#k-tile)" /><rect x={l + w * 0.72} y={t - w * 0.25} width={w * 0.08} height={w * 0.17} fill="#8a5546" />
      <rect x={l} y={t} width={w} height={h} fill="url(#k-plaster)" stroke="#59636f" strokeWidth={0.8} />
      {Array.from({ length: 12 }, (_, i) => {
        const cx = l + 7 + (i % 4) * cw, cy = t + 6 + Math.floor(i / 4) * ch, a = cw - 5, b = ch - 5, r = Math.min(a, b) * 0.27;
        return <g key={i}><rect x={cx + 2.5} y={cy} width={a} height={b} rx={1.5} fill="url(#k-night)" stroke="#59636f" strokeWidth={0.8} /><path d={`M${cx + 2.5 + a / 2 - r * 1.3} ${cy + b}q0 ${-r * 1.1} ${r * 1.3} ${-r * 1.1}t${r * 1.3} ${r * 1.1}z`} fill={["#58a6ff", "#f87171", "#34d399", "#f472b6", "#a78bfa"][(i * 3 + (color === C.client ? 0 : 1)) % 5]} /><circle cx={cx + 2.5 + a / 2} cy={cy + b - r * 1.7} r={r} fill={SKIN[(i * 7 + (color === C.client ? 1 : 0)) % 4]} /><path d={`M${cx + 2.5 + a / 2 - r} ${cy + b - r * 1.7}a${r} ${r} 0 0 1 ${2 * r} 0q${-r} ${-r * 0.7} ${-2 * r} 0z`} fill={HAIR[(i * 5 + (color === C.client ? 0 : 2)) % 5]} /></g>;
      })}
      <rect x={x - w * 0.075} y={y - h * 0.24} width={w * 0.15} height={h * 0.24} fill="#6b4433" stroke="#3a241b" />
      <rect x={l} y={t} width={w} height={3} fill={color} />
    </g>
  );
}
const mailTold = [
  "Due case, una sulla costa ovest e una sulla costa est, con dodici ragazzi ciascuna. Ogni settimana ognuno scrive a tutti i cugini dell'altra casa: 12 × 12 = **144 lettere**.",
  "**Ann** fa il giro delle stanze, raccoglie le lettere di fratelli e sorelle e le consegna al postino.",
  "La **posta** le porta da una casa all'altra. Smista, carica, guida. Ad Ann non chiede niente, e non sa chi siano i cugini.",
  "Il postino lascia tutto all'altra casa. Per la posta il lavoro finisce qui: ha servito **una casa**, non una persona.",
  "**Bill** prende il mucchio, legge i nomi sulle buste e dà a ognuno le sue.",
  "Per i cugini la posta *sono* Ann e Bill: hanno a che fare solo con loro. Eppure i due sono soltanto i due capi della catena, quelli dentro casa.",
];
function Cousins() {
  const M = MAPS.usa;
  return (
    <Story frames={mailTold} ms={1500}>
      {(t, i) => (
        <Scene h={(w, n) => (n ? 372 : w * 0.5)} label="La carta degli Stati Uniti con due case, una in California e una in Virginia, e un furgone della posta che va dall'una all'altra">
          {(w, n) => {
            const box = n ? { x: 0, y: 176, w } : { x: 0, y: 0, w }, a = spot(M, "ovest", box), b = spot(M, "est", box), hw = n ? 118 : Math.min(136, w * 0.15), f = i ? clamp(t - (i - 1)) : 0;
            const HA = n ? [hw / 2 + 8, 158] : [a[0] - hw * 0.42, a[1] + 4], HB = n ? [w - hw / 2 - 8, 158] : [b[0] + hw * 0.5, b[1] + 4], leg = i === 2 ? lerp(n ? 0 : 0.17, n ? 1 : 0.82, ease(f)) : i < 2 ? (n ? 0 : 0.17) : n ? 1 : 0.82, v = onRoute(M, "posta", leg, box), east = onRoute(M, "posta", Math.min(1, leg + 0.01), box)[0] >= v[0] - 0.5;
            const ann = i === 1 ? lerp(0, 1, ease(f)) : i > 1 ? 1 : 0, bill = i === 4 ? 1 - ease(f) : i > 4 ? 0 : 1, ph = n ? 46 : 62;
            const A = [HA[0] + hw * (0.5 + 0.2 * ann) + (n ? 6 : 12), HA[1] + 1], B = [HB[0] - hw * (0.5 + 0.2 * bill) - (n ? 6 : 14), HB[1] + 1];
            const bag = (x, y, s = 1) => <g>{[0, 1, 2].map((k) => <rect key={k} x={x - 9 * s + k * 2} y={y - 6 * s - k * 3 * s} width={18 * s} height={11 * s} rx={1.4} fill="#f6f8fa" stroke="#6b7685" transform={`rotate(${(k - 1) * 7} ${x} ${y})`} />)}</g>;
            return (
              <>
                <Land map={M} {...box} areas={{ California: C.client, Virginia: C.server }} />
                <path d={routePath(M, "posta", box)} fill="none" stroke="#0b0f16" strokeWidth={5} /><path d={routePath(M, "posta", box)} fill="none" stroke="#c9d1d9" strokeWidth={2} strokeDasharray="7 6" opacity={0.75} />
                {(() => { const c = onRoute(M, "posta", 0.47, box); return <><Building x={c[0]} y={c[1] + (n ? 4 : 8)} w={n ? 26 : 52} h={n ? 20 : 40} floors={2} cols={4} color={C.cache} seed={3} />{!n && <Label x={c[0]} y={c[1] - 46} color="#8b949e">centro di smistamento</Label>}</>; })()}
                {n && <><path d={`M${HA[0]} ${HA[1]}L${a[0]} ${a[1]}M${HB[0]} ${HB[1]}L${b[0]} ${b[1]}`} stroke="#8b949e" strokeWidth={1.4} strokeDasharray="3 4" /><Pin p={a} color={C.client} /><Pin p={b} color={C.server} /></>}
                <Family x={HA[0]} y={HA[1]} w={hw} color={C.client} lit={i === 0 || i === 1} /><Family x={HB[0]} y={HB[1]} w={hw} color={C.server} lit={i === 0 || i === 4} />
                <Person x={A[0]} y={A[1]} h={ph} long hair="#b5652a" shirt={C.client} armR={i === 1 || i === 2 ? 80 : 18} /><Person x={B[0]} y={B[1]} h={ph} hair="#1d1410" skin="#c98d62" shirt={C.server} armL={i === 4 ? 80 : 18} />
                {i === 1 && bag(A[0] + ph * 0.36, A[1] - ph * 0.5)}{i === 4 && bag(B[0] - ph * 0.36, B[1] - ph * 0.5)}
                {(n ? i === 2 : i >= 1 && i <= 3) && <Van x={v[0]} y={v[1] + 6} w={n ? 40 : 66} flip={east ? 1 : -1} />}
                {i === 3 && <g opacity={ease(f)}>{bag(HB[0] - hw * 0.62, HB[1] - 6, 1.3)}</g>}
                <Label x={A[0]} y={A[1] - ph - 8} bold color="#9cc9ff">Ann</Label><Label x={B[0]} y={B[1] - ph - 8} bold color="#c4b5fd">Bill</Label>
                {!n && <><Label x={HA[0]} y={HA[1] + 20} color="#8b949e">costa ovest</Label><Label x={HB[0]} y={HB[1] + 20} color="#8b949e">costa est</Label></>}
                <Label x={w * 0.53} y={n ? 340 : w * 0.5 - 40} bold color="#e2e8f0">{i === 0 ? "144 lettere a settimana, da ogni casa" : i === 2 ? "la posta: da casa a casa" : i === 1 ? "Ann: dai ragazzi al postino" : i === 4 ? "Bill: dal mucchio ai ragazzi" : ""}</Label>
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- 3.1.1: che cosa si può aggiungere da casa ----------------------------------------------------------------------------------
const LACKS = {
  perde: ["Sì, si può rimediare", "Ann numera le lettere e ne tiene una copia. Bill le manda una cartolina per ogni lettera ricevuta; se la cartolina non arriva, Ann rispedisce. La posta continua a perderne, i cugini non se ne accorgono più.", "Nella rete: **trasferimento affidabile** sopra una rete che perde, rovina e duplica i pacchetti. È quello che fa TCP.", true],
  tempi: ["No, non c'è rimedio", "Se la posta non dice entro quanti giorni consegna, Ann non può prometterlo ai cugini. Può correre fino alla cassetta, ma il viaggio non dipende da lei.", "Nella rete: se il livello di rete non garantisce **ritardo e banda**, non può farlo nemmeno il trasporto.", false],
  apre: ["Sì, si può rimediare", "Ann chiude ogni lettera in una cassetta con il lucchetto, e solo Bill ha la chiave. Chi apre il sacco per strada trova delle cassette chiuse.", "Nella rete: la **cifratura**, che nasconde i messaggi anche se la rete non garantisce la riservatezza. Lo fa TLS.", true],
};
function Remedies() {
  const [lack, setLack] = useState("perde"), s = useStepper(10, { ms: 260 }), f = s.t / s.last, x = LACKS[lack], change = (v) => { setLack(v); s.restart(); };
  return (
    <>
      <Toggle label="Il difetto della posta" value={lack} onChange={change} options={[["perde", "Perde qualche lettera"], ["tempi", "Non promette quando arriva"], ["apre", "Qualcuno può aprire le buste"]]} />
      <Scene h={(w, n) => (n ? 208 : 232)} label={x[0]}>
        {(w, n) => {
          const G = n ? 176 : 196, hw = n ? 78 : 118, a = n ? hw / 2 + 6 : hw / 2 + 24, b = w - a, ph = n ? 46 : 62, r0 = a + hw / 2 + (n ? 30 : 56), r1 = b - hw / 2 - (n ? 30 : 56), at = (g) => lerp(r0, r1, clamp(g)), v = lerp(r0, r1 - (n ? 34 : 60), ease(clamp(f * 1.15)));
          return (
            <>
              <rect x={0} y={G} width={w} height={40} fill="url(#t-road)" /><path d={`M0 ${G + 16}H${w}`} stroke="#c9d1d9" strokeOpacity={0.35} strokeDasharray="14 12" />
              <Family x={a} y={G} w={hw} color={C.client} /><Family x={b} y={G} w={hw} color={C.server} />
              <Person x={r0 - (n ? 14 : 26)} y={G} h={ph} long hair="#b5652a" shirt={C.client} armR={80} /><Person x={r1 + (n ? 14 : 26)} y={G} h={ph} hair="#1d1410" skin="#c98d62" shirt={C.server} armL={80} />
              <Van x={v} y={G + 14} w={n ? 60 : 88} />
              {lack === "perde" && (() => {
                const lx = at(n ? 0.12 : 0.42), fall = clamp((f - 0.4) / 0.18), re = clamp((f - 0.62) / 0.36);
                return <>{f > 0.38 && <g opacity={0.95}><g transform={`rotate(${fall * 14} ${lx} ${G - 10 + fall * 22})`}><rect x={lx - 16} y={G - 32 + fall * 32} width={32} height={21} rx={2} fill="#f6f8fa" stroke={C.bad} strokeWidth={1.8} /><text x={lx} y={G - 16.5 + fall * 32} textAnchor="middle" fontSize={14} fontWeight={700} fill="#0b0f16">3</text></g></g>}
                  {f > 0.62 && <><Letter x={at(re)} y={n ? 62 : 70} w={n ? 26 : 32} color={C.ok} /><Label x={at(re) - (n ? 20 : 26)} y={n ? 50 : 56} anchor="end" color="#a7f3d0">{n ? "copia della 3" : "copia della lettera 3"}</Label><path d={`M${r0} ${n ? 62 : 70}H${at(re)}`} stroke={C.ok} strokeWidth={1.6} strokeDasharray="4 5" /></>}{f >= 1 && <Check x={r1} y={n ? 34 : 40} r={11} />}</>;
              })()}
              {lack === "tempi" && <><Clock x={w / 2} y={n ? 62 : 74} r={n ? 24 : 32} f={f} color={C.bad} /><Label x={w / 2} y={n ? 112 : 132} color="#fca5a5">{f < 1 ? "quando arriva?" : "nessuno lo può promettere"}</Label></>}
              {lack === "apre" && <><Person x={at(0.5) + (n ? 20 : 34)} y={G - 2} h={ph} hair="#11161d" shirt="#4b5665" pants="#2b323c" armL={95} /><g transform={`translate(${v} ${n ? 100 : 104})`}><rect x={-15} y={-20} width={30} height={22} rx={3} fill="url(#k-unit)" stroke="#8b98a8" /><Lock x={0} y={-1} h={17} /></g><Label x={at(0.5) + (n ? 20 : 34)} y={G - ph - 12} color="#fca5a5">{f > 0.5 ? "è chiusa!" : "vediamo…"}</Label></>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <div className="verdict" data-ok={x[3] || undefined}><b>{x[0]}</b><p>{x[1]}</p><p><Inline text={x[2]} /></p></div>
    </>
  );
}

// ---- 3.1.2: IP, sei datagrammi e nessuna promessa ---------------------------------------------------------------------------------
const ipHint = {
  perde: "La coda del primo router era piena, e lui ha buttato due datagrammi. Non avvisa nessuno.",
  ordine: "Il secondo e il quarto hanno preso un'altra strada, più lunga. Sono arrivati, ma dopo quelli partiti più tardi.",
  rovina: "Un disturbo ha capovolto un bit: in ASCII la I è 01001001, la H è 01001000. IP consegna lo stesso, perché i dati non li controlla.",
};
function BestEffort() {
  const [mode, setMode] = useState("perde"), list = bestEffort(mode), end = Math.max(...list.map((d) => d.arrive || 0)) + 0.4, n10 = Math.ceil(end * 5), s = useStepper(n10, { ms: 170 }), t = Math.min(end, s.t / 5);
  const got = list.filter((d) => d.arrive && d.arrive <= t).sort((a, b) => a.arrive - b.arrive), change = (v) => { setMode(v); s.restart(); };
  return (
    <>
      <Toggle value={mode} onChange={change} options={[["perde", "Ne perde"], ["ordine", "Li mescola"], ["rovina", "Li rovina"]]} />
      <Scene h={(w, n) => (n ? 272 : 268)} label={`Sei datagrammi con le lettere di GRAZIE: arriva ${received(mode)}`}>
        {(w, n) => {
          const y = n ? 128 : 122, a = [n ? 34 : 86, y], r1 = [n ? 98 : w * 0.31, y], up = [w * 0.52, n ? 66 : 62], low = [w * 0.52, n ? 204 : 196], r4 = [w - (n ? 92 : w * 0.31), y], b = [w - (n ? 26 : 72), y];
          const fast = [a, r1, up, r4, b], slow = [a, r1, low, r4, b], R = n ? 38 : 58;
          return (
            <>
              <Cable points={[a, r1, up, r4, b]} w={6} color={C.client} /><Cable points={[r1, low, r4]} w={6} color={mode === "ordine" ? C.client : C.idle} lit={mode === "ordine"} />
              <Laptop x={a[0]} y={y + (n ? 22 : 34)} w={n ? 62 : 118} color={C.client} /><Rack x={b[0] + (n ? 0 : 8)} y={y + (n ? 38 : 58)} h={n ? 70 : 108} />
              {[[r1, 1], [up, 2], [low, 3], [r4, 4]].map(([p, k]) => <Router key={k} x={p[0]} y={p[1] + R * 0.5} h={R} seed={k} />)}
              {mode === "perde" && <Label x={r1[0]} y={y - R * 0.5 - 14} color="#fca5a5">{n ? "coda piena" : "coda piena: butta"}</Label>}
              {mode === "ordine" && <Label x={low[0]} y={low[1] + R * 0.5 + 18} color="#c9d1d9">{n ? "strada più lunga" : "la strada più lunga"}</Label>}
              {mode === "rovina" && <><path d={`M${lerp(up[0], r4[0], 0.5) - 5} ${lerp(up[1], r4[1], 0.5) - 44}l12 20h-9l10 22`} fill="none" stroke="#facc15" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" /><Label x={lerp(up[0], r4[0], 0.5) + (n ? 6 : 10)} y={lerp(up[1], r4[1], 0.5) - 52} color="#fcd34d">disturbo</Label></>}
              {list.map((d) => {
                const f = clamp((t - d.at) / (d.low ? 4.6 : 3)), stop = 0.32, route = d.low ? slow : fast;
                if (f <= 0 || (f >= 1 && !d.lost)) return null;
                const cut = d.lost && f > stop, p = along(route, cut ? stop : f), fall = cut ? clamp((f - stop) * 4) : 0, hurt = d.bad && f > 0.62;
                if (fall >= 1) return null;
                return <g key={d.i} opacity={1 - fall * 0.8}><Letter x={p[0]} y={p[1] + fall * 60} w={n ? 24 : 30} color={cut || hurt ? C.bad : C.client} /><Label x={p[0]} y={p[1] + fall * 60 - (n ? 12 : 15)} bold color="#fff">{hurt ? d.out : d.letter}</Label></g>;
              })}
            </>
          );
        }}
      </Scene>
      <Got label="Il computer di destinazione riceve" list={got.map((d) => d.out)} all={6} bad={(i) => got[i]?.bad || (mode === "ordine" && got[i] && got[i].i !== i)} note={t >= end - 0.01 && mode === "perde" ? "due lettere non arriveranno mai" : ""} />
      <Stepper s={s} />
      <Hint>{ipHint[mode]}</Hint>
    </>
  );
}

// ---- 3.1.2: multiplexing e demultiplexing ----------------------------------------------------------------------------------------------
const STREAM = [0, 1, 0, 2, 3, 1, 2, 0];
function Sorting() {
  const [out, setOut] = useState(false), s = useStepper(11, { ms: 620, from: 4.5 }), t = s.t;
  return (
    <>
      <Toggle value={out} onChange={(v) => { setOut(v); s.restart(); }} options={[[false, "Quando arrivano", "demultiplexing"], [true, "Quando partono", "multiplexing"]]} />
      <Scene h={(w, n) => (n ? 330 : 330)} label={out ? "Quattro programmi, un solo cavo in uscita" : "Un solo cavo in entrata, quattro programmi"}>
        {(w, n) => {
          const l = n ? 6 : w * 0.17, r = w - (n ? 6 : w * 0.06), bw = r - l, x = (i) => l + ((i + 0.5) * bw) / 4, top = 34, floor = 146, desk = 236, base = 286, m = n ? l + bw * 0.5 : l + bw * 0.5, now = Math.floor(t);
          return (
            <>
              <rect x={l} y={top} width={bw} height={floor - top} fill="#152238" stroke="#36506f" /><rect x={l} y={floor} width={bw} height={desk - floor} fill="#1f2937" stroke="#3a4350" /><rect x={l} y={desk} width={bw} height={base - desk} fill="#1a1f27" stroke="#3a4350" />
              <polygon points={`${l - (n ? 4 : 12)},${top} ${(l + r) / 2},${top - 26} ${r + (n ? 4 : 12)},${top}`} fill="#3c4756" /><Label x={(l + r) / 2} y={top - 7} bold color="#e6edf3">198.51.100.24</Label>
              <Cable points={[[-10, desk + 30], [m, desk + 30], [m, desk - 26]]} w={7} color={C.client} />
              {APPS.map((a, i) => <g key={a.port}><path d={`M${m} ${desk - 26}C${m} ${floor + 46} ${x(i)} ${floor + 58} ${x(i)} ${floor + 2}`} fill="none" stroke="#0a0d12" strokeWidth={9} /><path d={`M${m} ${desk - 26}C${m} ${floor + 46} ${x(i)} ${floor + 58} ${x(i)} ${floor + 2}`} fill="none" stroke={a.color} strokeWidth={3} opacity={0.75} />
                <Label x={x(i)} y={top + 22} bold color="#e6edf3">{a.name}</Label><Door x={x(i)} y={floor} h={n ? 48 : 54} color={a.color} open={STREAM.some((k, j) => k === i && Math.abs(t - (out ? j : j + 2.6)) < 0.45)} /><rect x={x(i) - 25} y={floor + 6} width={50} height={19} rx={3} fill="#0b0f16" stroke="#7d8590" /><text x={x(i)} y={floor + 20} textAnchor="middle" fontSize={13} fontWeight={600} fill="#e6edf3">{a.port}</text></g>)}
              <circle cx={m} cy={desk - 26} r={13} fill="url(#k-unit)" stroke="#8b98a8" /><circle cx={m} cy={desk - 26} r={5} fill={C.client} />
              <Label x={n ? r - 8 : r - 12} y={desk - 12} anchor="end" color="#9cc9ff">trasporto</Label><Label x={n ? r - 8 : r - 12} y={base - 14} anchor="end" color="#8b949e">rete</Label>
              {STREAM.map((k, j) => {
                const f = clamp((t - j) / 2.8), a = APPS[k];
                if (f <= 0 || f >= 1) return null;
                const g = out ? 1 - f : f, wire = [[-24, desk + 30], [m, desk + 30], [m, desk - 26]], e = clamp((g - 0.55) / 0.45), u = 1 - e;
                const p = g < 0.55 ? along(wire, g / 0.55) : [u ** 3 * m + 3 * u * u * e * m + 3 * u * e * e * x(k) + e ** 3 * x(k), u ** 3 * (desk - 26) + 3 * u * u * e * (floor + 46) + 3 * u * e * e * (floor + 58) + e ** 3 * (floor - 14)];
                return <Envelope key={j} x={p[0]} y={p[1]} w={n ? 34 : 44} level={2} color={a.color} seed={k} />;
              })}
              <Label x={m} y={base + 24} color="#c9d1d9">{out ? "ognuno aggiunge la sua porta, poi un cavo solo per tutti" : n ? "si legge la porta, si sceglie il socket" : "sul cavo sono mescolati: si legge il numero di porta e si sceglie il socket"}</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
    </>
  );
}

export const scenes = { dentro: () => <><Defs3 /><Inside /></>, attrezzi: Tools, logica: Logical, busta: () => <><Defs3 /><Nest /></>, cugini: () => <><Defs3 /><Cousins /></>, rimedi: () => <><Defs3 /><Remedies /></>, ip: BestEffort, smista: () => <><Defs3 /><Sorting /></> };

export const checks = [
  { name: "senza attrezzi il pacchetto perso non arriva", got: () => tools({ level: 0, lose: "dato" }).got.map((x) => x[1]), want: [1, 3] },
  { name: "ACK e timer lo recuperano", got: () => tools({ level: 1, lose: "dato" }).got.map((x) => x[1]), want: [1, 2, 3] },
  { name: "senza numeri un ACK perso fa un doppione", got: () => tools({ level: 1, lose: "ack" }).got.map((x) => x[1]), want: [1, 2, 2, 3] },
  { name: "con i numeri il doppione si butta", got: () => tools({ level: 2, lose: "ack" }).got.map((x) => x[1]), want: [1, 2, 3] },
  { name: "con il pipelining si finisce prima della metà più un po'", got: () => tools({ level: 3, lose: "niente" }).end < tools({ level: 2, lose: "niente" }).end * 0.6, want: true },
  { name: "libro p. 3: 144 lettere a settimana", got: () => letters(12), want: 144 },
  { name: "IP che perde", got: () => received("perde"), want: "GRZE" },
  { name: "IP che mescola: stesse lettere, altro ordine", got: () => [received("ordine") === WORD, [...received("ordine")].sort().join("")], want: [false, [...WORD].sort().join("")] },
  { name: "IP che rovina: un bit, una lettera diversa", got: () => received("rovina"), want: "GRAZHE" },
  { name: "demultiplexing: la porta 51377 è la chat", got: () => [demux(51377), demux(9999)], want: ["Chat", null] },
];

export const style = `
.tut .got{margin-top:14px}.tut .got div{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.tut .got b{display:grid;place-items:center;min-width:42px;height:42px;padding:0 8px;border:1px dashed var(--line2);border-radius:8px;font-size:19px;color:var(--head)}.tut .got b[data-on]{border:1px solid var(--blue);background:#1c2d4a}.tut .got b[data-bad]{border-color:#c2413b;background:#2d1517}.tut .got span{font-size:15px;color:#fca5a5}
.tut .verdict{margin-top:14px;padding:14px 18px;border-left:3px solid var(--red);background:#1a1114}.tut .verdict[data-ok]{border-color:var(--green);background:#0d1a16}.tut .verdict b{font-size:17px;color:var(--head)}.tut .verdict p{margin:6px 0 0}
${headerStyle}`;

const P0 = "Apertura", P1 = "3.1 Il livello di trasporto";
export const lessons = [
  {
    id: "inizio", n: "", part: P0, title: "Prima di cominciare", subtitle: "Dove eravamo rimasti, e le idee che il capitolo dà per note", pages: "1",
    open: `Nel [capitolo 2](https://claude.ai/artifact/Q45pr5xF7bYTveo47J61YB) finivamo sempre davanti allo stesso uscio: il **socket**. L'applicazione ci infila un messaggio, e quello esce da un altro socket dall'altra parte del mondo. Di che cosa succeda in mezzo non ci siamo mai occupati. Questo capitolo apre l'uscio. Dietro c'è il **livello di trasporto**: riceve una rete che sa solo spostare pacchetti da un computer all'altro, e ogni tanto ne perde uno, e ne ricava un servizio su cui un programma può contare.`,
    blocks: [
      { type: "text", ref: "start", title: "Come procede il capitolo", body: `Il libro alterna due cose: i **princìpi**, cioè i problemi in generale, e i **protocolli veri** che li risolvono, TCP e UDP. I problemi grossi sono due:

• come fanno due programmi a parlarsi in modo affidabile, se la rete in mezzo perde e rovina i pacchetti;
• come si regola la velocità di chi spedisce, per non intasare la rete.

Qui trovi quattro sezioni, nello stesso ordine e con gli stessi numeri del libro: che cosa fa il trasporto (3.1), **UDP** (3.3), **TCP** (3.5, la più lunga), e che cosa sta venendo dopo, cioè **QUIC** (3.8).` },
      { type: "text", title: "Dove siamo: dentro il computer", body: `Ripartiamo dalle parole dei primi due capitoli, ognuna sopra l'oggetto vero. Ogni computer è disegnato come una palazzina in sezione: in alto i programmi, sotto il sistema operativo che li serve.` },
      { type: "scene", id: "dentro", title: "Dietro il socket", intro: "Tocca un oggetto, oppure scegli una parola qui sotto.", caption: "Gli indirizzi sono quelli riservati agli esempi. Sul telefono la figura si scorre di lato." },
      { type: "text", title: "Gli attrezzi contro una rete che perde", body: `Hai scartato quattro sezioni: la 3.2 sul multiplexing, la 3.4 sui princìpi dell'affidabilità, la 3.6 e la 3.7 sulla congestione. Quelle che restano, però, ne usano le idee senza rispiegarle. L'essenziale sta in quattro attrezzi:

• **ACK** (*acknowledgment*, riscontro): il messaggino con cui chi riceve dice «ho ricevuto»;
• **timer**: se l'ACK non arriva entro un certo tempo, chi spedisce rispedisce;
• **numero di sequenza**: ogni pacchetto ha il suo, così un doppione si riconosce;
• **pipelining**: non aspettare un ACK prima di spedire il pacchetto dopo, ma tenerne molti in viaggio insieme.` },
      { type: "scene", id: "attrezzi", title: "Perché servono tutti e quattro", intro: "Parti senza attrezzi e fai perdere un pacchetto. Poi aggiungine uno alla volta." },
      { type: "text", title: "Due parole ancora", body: `Con il pipelining nasce una scelta. Quando se ne perde uno, si rispedisce **anche tutto quello partito dopo** (*Go-Back-N*) o **soltanto quello** (*Selective Repeat*)? Il primo è più semplice, il secondo spreca meno. In [3.5.4](#3.5.4b) vedrai che cosa ha scelto TCP.

E c'è la **congestione**. Se tutti insieme spediscono più di quanto un router riesca a inoltrare, la sua coda si allunga, i ritardi crescono, e quando la coda è piena i pacchetti si perdono. Rispedire più in fretta peggiora le cose. TCP se ne accorge e rallenta: come, sta nella sezione 3.7, che qui non c'è. Basta sapere che lo fa.` },
      { type: "check", id: "c-attrezzi", q: "Il mittente non riceve l'ACK di un pacchetto. Che cosa può concludere?", answer: 2, options: [
        ["Che il pacchetto si è perso", "È una delle possibilità. Ma potrebbe essersi perso l'ACK, dopo che il pacchetto era arrivato."],
        ["Che il destinatario è spento", "Può darsi, ma da un singolo ACK mancante non si capisce."],
        ["Niente di sicuro: rispedisce, e basta", "Perso il pacchetto, perso l'ACK, o solo in ritardo: da lontano sono uguali. Per questo servono i numeri di sequenza: rendono innocua una spedizione di troppo."]] },
    ],
    recap: ["Il trasporto sta fra i socket e la rete, dentro il sistema operativo.", "ACK e timer recuperano quello che si perde, i numeri di sequenza eliminano i doppioni, il pipelining fa risparmiare tempo.", "Da un ACK che manca non si può capire che cosa è andato storto."],
    words: [["ACK (riscontro)", "Il messaggio con cui chi riceve conferma di aver ricevuto."], ["Timeout", "Il momento in cui il timer scade e chi spedisce rispedisce."], ["Numero di sequenza", "Il numero che distingue un pacchetto dagli altri, e una copia da un pacchetto nuovo."], ["Pipelining", "Tenere in viaggio più pacchetti insieme, senza aspettare i riscontri uno per uno."], ["Go-Back-N", "Dopo una perdita, rispedire quel pacchetto e tutti i successivi."], ["Selective Repeat", "Dopo una perdita, rispedire solo quello che manca."], ["Congestione", "Troppi pacchetti per la capacità di un router: code, ritardi, perdite."]],
  },
  {
    id: "3.1", n: "3.1", part: P1, title: "Che cosa fa il livello di trasporto", subtitle: "Far sembrare vicini due programmi lontani", pages: "1–2",
    open: `Immagina due programmi, uno ad Amherst negli Stati Uniti e l'altro vicino a Nizza. Fra loro ci sono un oceano, molti router, cavi di ogni tipo. Chi scrive il programma non vuole saperne niente: vuole mettere un messaggio in un socket e vederlo uscire dall'altro. Qualcuno deve dargli questa **illusione di vicinanza**. È il mestiere del livello di trasporto. Qui vediamo in che cosa consiste e, soprattutto, **su quali macchine si svolge**.`,
    blocks: [
      { type: "text", ref: "3.1", title: "Comunicazione logica", body: `Un protocollo di trasporto offre una **comunicazione logica** fra processi che girano su host diversi. *Logica* vuol dire questo: per l'applicazione è come se i due host fossero collegati da un filo diretto. In realtà possono stare ai due lati del pianeta, uniti da tanti router e da collegamenti diversissimi fra loro. Le applicazioni si scambiano messaggi attraverso il filo immaginario, senza preoccuparsi di com'è fatta la strada.` },
      { type: "scene", id: "logica", fig: "3.1", title: "Lo stesso messaggio, visto da due punti", intro: "Prima guarda con gli occhi del programma, poi con quelli della rete." },
      { type: "text", title: "Sta negli host, non nei router", body: `Per fabbricare l'illusione bisogna lavorare ai due estremi, e lì soltanto. TCP e UDP stanno **negli host e non nei router**. Il lavoro è questo.

Chi **spedisce** prende i messaggi dell'applicazione e, se sono grandi, li divide in pezzi. A ogni pezzo aggiunge un header di trasporto: il risultato si chiama **segmento**. Lo passa al livello di rete, che lo chiude in un pacchetto suo, il **datagramma**, e lo spedisce.

Chi **riceve** fa il contrario: la rete tira fuori il segmento dal datagramma, il trasporto lo elabora e mette i dati a disposizione dell'applicazione.` },
      { type: "scene", id: "busta", title: "Una busta dentro l'altra" },
      { type: "text", title: "Più di un protocollo", body: `Una rete può offrire più protocolli di trasporto, e ognuno dà alle applicazioni un insieme diverso di servizi. Internet ne ha due: **TCP** e **UDP**.` },
      { type: "check", id: "c-dove", q: "Vuoi provare una versione nuova di TCP fra il tuo portatile e un tuo server. Quali macchine devi aggiornare?", answer: 0, options: [
        ["Solo il portatile e il server", "Il trasporto vive lì. I router in mezzo leggono la busta esterna e inoltrano: del segmento che c'è dentro non si occupano."],
        ["Anche i router lungo la strada", "I router lavorano sui campi del datagramma, cioè sul livello di rete. Il segmento lo trasportano chiuso."],
        ["Tutta Internet, insieme", "Se fosse così non cambierebbe mai niente. Invece di TCP ne girano molte versioni diverse, come vedrai in [3.8](#3.8)."]] },
      { type: "rule", body: "La rete porta buste da un computer all'altro. Il trasporto le prepara alla partenza e le apre all'arrivo; in mezzo nessuno ci guarda dentro." },
    ],
    recap: ["Il trasporto dà ai processi l'illusione di un filo diretto: è una comunicazione logica.", "Lavora solo sugli host. I router vedono il datagramma, non il segmento.", "Messaggio a pezzi, più header, uguale segmenti; ogni segmento viaggia dentro un datagramma."],
    words: [["Comunicazione logica", "L'effetto di un collegamento diretto fra due processi, qualunque sia la strada vera."], ["Segmento", "Il pacchetto del livello di trasporto: un pezzo di messaggio con il suo header."], ["Datagramma", "Il pacchetto del livello di rete, che contiene il segmento."]],
  },
  {
    id: "3.1.1", n: "3.1.1", part: P1, title: "Trasporto e rete: chi fa che cosa", subtitle: "Due case, ventiquattro cugini e la posta", pages: "1–4",
    open: `Il livello di rete sta subito sotto il trasporto, e a prima vista fanno lo stesso lavoro: tutti e due «mettono in comunicazione». La differenza è sottile, ma decide tutto il resto: **la rete mette in comunicazione due host, il trasporto due processi**. Per non confonderli il libro usa un paragone con due famiglie che si scrivono. Funziona così bene che lo usiamo anche noi, con le case al loro posto sulla carta.`,
    blocks: [
      { type: "scene", ref: "3.1.1", id: "cugini", title: "Centoquarantaquattro lettere a settimana" },
      { type: "text", title: "Chi è chi", body: `La posta collega **due case**. Ann e Bill collegano **i cugini**. Ora basta cambiare i nomi:

| Nella storia | Nella rete
| le lettere nelle buste | i messaggi delle applicazioni
| i cugini | i processi
| le case | gli host
| Ann e Bill | il protocollo di trasporto
| la posta, postini compresi | il protocollo di rete` },
      { type: "text", title: "Ognuno a casa sua", body: `Ann e Bill lavorano **soltanto dentro casa**. Non smistano lettere nei centri della posta e non guidano furgoni. Allo stesso modo il trasporto vive negli host: porta i messaggi dal processo fino al bordo della rete, e viceversa. Su come si muovano *dentro* la rete non ha voce in capitolo.

Vale anche il contrario: i router non toccano, e nemmeno riconoscono, quello che il trasporto ha aggiunto ai messaggi.` },
      { type: "text", title: "Stessa posta, altro servizio", body: `Un giorno Ann e Bill vanno in vacanza e li sostituiscono due cugini più piccoli, Susan e Harvey. Fanno lo stesso lavoro, ma peggio: passano meno spesso, e ogni tanto perdono una lettera (qualcuna la mastica il cane). La posta è identica a prima. È cambiato il **modello di servizio**, cioè l'insieme di quello che i ragazzi possono aspettarsi.

Succede anche in rete. Sopra lo stesso livello di rete possono esserci più protocolli di trasporto, e ognuno offre alle applicazioni un modello di servizio diverso.` },
      { type: "text", title: "Che cosa si può promettere, e che cosa no", body: `Quello che Ann e Bill possono offrire dipende da quello che offre la posta. Per il trasporto è uguale: molti suoi limiti sono i limiti della rete che ha sotto. Alcuni difetti della rete, però, si possono **correggere dai due estremi**. Altri no.` },
      { type: "scene", id: "rimedi", title: "I difetti della posta, visti da casa", intro: "Scegli un difetto. Ann e Bill possono farci qualcosa?" },
      { type: "check", id: "c-ritardo", q: "La tua app deve ricevere ogni messaggio entro 50 ms, senza eccezioni. Quale protocollo di trasporto te lo garantisce?", answer: 2, options: [
        ["TCP, perché è affidabile", "Affidabile vuol dire che i dati arrivano, non che arrivano entro un certo tempo. Per farli arrivare TCP può aspettare e rispedire."],
        ["UDP, perché è leggero", "Parte subito e non aspetta nessuno, ma se la rete è lenta o perde il pacchetto non può farci niente."],
        ["Nessuno dei due", "Il livello di rete di Internet non garantisce tempi, e il trasporto non può promettere quello che non riceve. Si progetta l'app perché sopporti qualche ritardo."]] },
      { type: "rule", body: "La rete collega le case, il trasporto collega chi ci abita." },
    ],
    recap: ["La rete dà comunicazione logica fra host, il trasporto fra processi.", "Il trasporto lavora solo ai bordi: dentro la rete non decide niente.", "Affidabilità e cifratura si possono aggiungere dai due estremi. Tempi e banda no, se la rete non li garantisce."],
    words: [["Modello di servizio", "Quello che un livello promette a chi lo usa: consegna, ordine, tempi, banda, riservatezza."], ["Bordo della rete", "Il punto in cui l'host passa i pacchetti alla rete, e li riceve."]],
  },
  {
    id: "3.1.2", n: "3.1.2", part: P1, title: "TCP e UDP a colpo d'occhio", subtitle: "Che cosa ricevono dalla rete, e che cosa ci aggiungono", pages: "4–6",
    open: `Internet offre alle applicazioni due protocolli di trasporto, e chi ne scrive una **deve sceglierne uno nel momento in cui crea il socket**. Questa sezione li mette uno accanto all'altro, prima di smontarli nelle prossime. Per capire quanto lavoro fanno bisogna però sapere da che cosa partono. Quindi cominciamo da sotto: dal servizio, molto modesto, che ricevono dalla rete.`,
    blocks: [
      { type: "text", ref: "3.1.2", title: "I due protocolli, e un nome da sistemare", body: `**UDP** (*User Datagram Protocol*) è inaffidabile e senza connessione. **TCP** (*Transmission Control Protocol*) è affidabile e orientato alla connessione.

I loro pacchetti li chiameremo tutti **segmenti**. In giro troverai anche «datagramma UDP», persino nei documenti ufficiali, gli RFC. Ma gli stessi documenti chiamano *datagramma* anche il pacchetto del livello di rete, e si finisce per non capirsi. Qui, come nel libro, *datagramma* vuol dire solo quello.` },
      { type: "text", title: "Che cosa promette IP: niente", body: `Il protocollo di rete di Internet si chiama **IP** (*Internet Protocol*) e collega host con host. Ognuno ha almeno un **indirizzo IP**: per questo capitolo basta sapere questo.

Il suo servizio si chiama **best-effort**, «farò del mio meglio». IP ce la mette tutta per consegnare i segmenti, ma non garantisce che arrivino, né che arrivino in ordine, né che i dati dentro siano intatti. Un servizio così si dice **inaffidabile**.` },
      { type: "scene", id: "ip", title: "Sei datagrammi, tre modi di deludere", intro: "Ogni datagramma porta una lettera della parola GRAZIE." },
      { type: "text", title: "Primo compito: dal computer al programma", body: `Il compito fondamentale di TCP e UDP è allungare la consegna. IP arriva fino al computer; loro proseguono **fino al processo**. L'operazione ha due nomi, uno per verso:

• **multiplexing**, alla partenza: raccogliere i dati da tanti socket, mettere a ognuno il numero di porta e mandarli tutti sullo stesso cavo;
• **demultiplexing**, all'arrivo: leggere il numero di porta e consegnare ogni segmento al socket giusto.` },
      { type: "scene", id: "smista", title: "Un cavo, quattro programmi", caption: "I colori servono a te per seguire i segmenti. Il computer ha solo il numero di porta." },
      { type: "text", title: "Secondo compito: accorgersi degli errori", body: `Tutti e due aggiungono all'header un campo per scoprire se i dati si sono rovinati per strada. Consegna al processo e controllo degli errori sono il minimo indispensabile, e sono **gli unici due servizi che offre UDP**. Come IP, UDP resta inaffidabile: un segmento può arrivare rovinato, o non arrivare affatto.` },
      { type: "text", title: "Che cosa aggiunge TCP", body: `Due servizi in più, e molto lavoro.

**Il trasferimento affidabile dei dati.** Con controllo di flusso, numeri di sequenza, riscontri e timer, TCP fa in modo che i dati arrivino al processo giusti e in ordine. Prende il servizio inaffidabile fra host di IP e lo trasforma in uno **affidabile fra processi**.

**Il controllo di congestione.** Più che un servizio per te, è un servizio per tutta Internet: impedisce a una connessione di sommergere i router e i collegamenti che attraversa. TCP regola la velocità di chi spedisce, cercando di dare a ogni connessione che passa da un collegamento intasato una parte uguale della banda. Il traffico UDP invece **non ha freni**: spedisce alla velocità che vuole, per tutto il tempo che vuole.

| | IP | UDP | TCP
| Consegna fino a | il computer | il processo | il processo
| Controlla se i dati sono rovinati | no | sì | sì
| Garantisce che arrivino, e in ordine | no | no | sì
| Rallenta se la rete è intasata | no | no | sì

Un protocollo con le ultime due righe è per forza complicato. È il motivo per cui a UDP bastano poche pagine e a TCP serve quasi tutto il resto del capitolo.` },
      { type: "check", id: "c-minimo", q: "Che cosa ti dà UDP che IP da solo non ti darebbe?", answer: 1, options: [
        ["La sicurezza che i dati arrivino", "Quella è di TCP. UDP eredita da IP tutta l'inaffidabilità."],
        ["La consegna al processo giusto e un controllo sugli errori", "Tutto qui: numeri di porta e checksum. È davvero poco più di IP."],
        ["Una velocità regolata sulla rete", "Al contrario: UDP non rallenta mai, qualunque cosa succeda in rete."]] },
      { type: "work", body: "In Node il trasporto lo scegli con il modulo: `net` apre socket TCP, `dgram` socket UDP. Nel browser lo sceglie il browser: `fetch` e WebSocket usano TCP, oppure QUIC quando c'è HTTP/3 ([3.8](#3.8b)); WebRTC, per le videochiamate, preferisce UDP." },
    ],
    recap: ["IP fa del suo meglio e non garantisce niente: né consegna, né ordine, né integrità.", "UDP aggiunge a IP solo la consegna al processo e un controllo sugli errori.", "TCP aggiunge il trasferimento affidabile e il controllo di congestione."],
    words: [["Best-effort", "Un servizio che fa il possibile ma non garantisce niente."], ["Multiplexing", "Raccogliere i dati di molti socket e mandarli in rete, ognuno con la sua porta."], ["Demultiplexing", "Consegnare ogni segmento che arriva al socket indicato dal numero di porta."], ["Trasferimento affidabile", "Tutto arriva, senza errori, senza buchi, senza doppioni e in ordine."], ["Controllo di congestione", "Rallentare chi spedisce quando la rete è intasata."]],
  },
];
