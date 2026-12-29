// Apertura, «Introduction to Databases»: la carta, i nastri, la macchina di oggi
import { useState } from "react";
import { C, Hint, Slider, Stats, Stepper, Story, Toggle, Trace, clamp, lerp, num, useStepper } from "base";
import { Cable, Flow, Glow, Label, Laptop, Scene } from "kit";
import { Cabinet, Defs, Dimm, Disk, INK, OldComputer, OpenTower, Person, PhoneBook, Reel, Slip, TapeDrive, TapeRack, mono, pick } from "./draw.jsx";
import { About, Choose } from "./ui.jsx";
import { halving, looks, memory, stale } from "./bank.js";

// ---- apertura: la macchina con il fianco tolto ----------------------------------------------------------------------------
const PIECES = {
  client: ["Client", "Chi fa le domande: la tua API, un terminale, un programma con le finestre. Non tocca mai i dati. Manda una frase, aspetta, riceve una risposta."],
  programma: ["Server di database", "Un programma sempre acceso, che riceve le frasi, le esegue e risponde: PostgreSQL, MySQL, Oracle. Il libro lo chiama *database server*, e quando pensa alla parte che lavora *database engine*, il motore. Attento alla parola «server»: qui è il programma, non la macchina."],
  dati: ["Database", "I dati: clienti, conti, movimenti, e le regole che li tengono insieme. Lo stesso server ne può custodire molti, uno accanto all'altro. I dati più il programma, insieme, sono un **sistema di database** (*database system*)."],
  memoria: ["Memoria", "Dove stanno i dati che si usano in questo momento. Arrivarci costa circa 100 nanosecondi. È più piccola del disco, e quando si spegne la macchina si svuota."],
  disco: ["Disco", "Dove i dati restano anche a macchina spenta. È grande e lento: per arrivare a un punto qualsiasi un SSD ci mette decine di microsecondi, un disco che gira qualche **milli**secondo, cioè decine di migliaia di volte la memoria."],
};
const Prompt = (a, b) => <g>{[[0.12, 0.34, C.client], [0.5, 0.2, "#c9d1d9"]].map(([x, l, c], i) => <rect key={i} x={a * x} y={b * 0.16} width={a * l} height={b * 0.06} rx={1} fill={c} />)}<rect x={a * 0.12} y={b * 0.29} width={a * 0.24} height={b * 0.06} rx={1} fill={C.client} /><rect x={a * 0.4} y={b * 0.29} width={a * 0.36} height={b * 0.06} rx={1} fill="#c9d1d9" />{[0.5, 0.62, 0.74].map((y, i) => <g key={y}>{[0.12, 0.38, 0.64].map((x, k) => <rect key={x} x={a * x} y={b * y} width={a * 0.2} height={b * 0.055} rx={1} fill={i ? "#7d8896" : "#d5dce4"} opacity={k === 2 ? 0.7 : 1} />)}</g>)}</g>;
function Machine() {
  const [on, setOn] = useState("programma");
  return (
    <>
      <Scene h={(w, n) => (n ? 440 : 352)} label="Un portatile collegato a una macchina con il fianco tolto: dentro si vedono processore, memoria e dischi">
        {(w, n, H) => {
          const G = H - 30, tw = n ? Math.min(w - 44, 310) : Math.min(400, w * 0.46), tx = n ? w / 2 - 8 : w - tw / 2 - 44, lx = n ? 78 : w * 0.21, lw = n ? 116 : Math.min(270, w * 0.3), ly = n ? 108 : G, wire = n ? [[lx + 50, ly - 12], [w * 0.62, ly - 12], [w * 0.62, G - 262]] : [[lx + lw / 2 - 6, G - 18], [tx - tw / 2, G - 18]];
          return (
            <>
              <rect x={0} y={G} width={w} height={H - G} fill="url(#k-floor)" /><line x1={0} x2={w} y1={G} y2={G} stroke="#ffffff14" />
              <Cable points={wire} w={6} color={C.client} /><Flow points={wire} n={2} color="#fff" r={2.3} />
              <g onClick={() => setOn("client")} style={{ cursor: "pointer" }} opacity={on === "client" ? 1 : 0.6}>{on === "client" && <Glow x={lx} y={ly - lw * 0.36} r={lw * 0.74} color={C.client} opacity={0.45} />}<Laptop x={lx} y={ly} w={lw}>{Prompt}</Laptop></g>
              <OpenTower x={tx} y={G} w={tw} h={n ? 258 : 298} on={on} choose={setOn} />
              <Label x={lx} y={n ? ly + 20 : H - 9}>chi chiede</Label><Label x={tx} y={H - 9}>la macchina, con il fianco tolto</Label>
            </>
          );
        }}
      </Scene>
      <Choose items={Object.entries(PIECES).map(([id, [name]]) => [id, name])} on={on} set={setOn} label="Che cosa guardare" />
      <About title={PIECES[on][0]} text={PIECES[on][1]} />
    </>
  );
}

// ---- cercare nella carta: con l'ordine e senza ---------------------------------------------------------------------------------
const NAMES = "Adams Allen Baker Bell Blake Brown Carter Clark Cole Cooper Davis Evans Fisher Ford Foster Garcia Grant Green Hall Harris Hill Howard Hughes Jackson Jones Kelly King Lee Lewis Long Martin Mason Miller Moore Morgan Murphy Nelson Owens Parker Perry Price Reed Rivera Ross Russell Scott Smith Stone Taylor Turner Walker Ward Watson White Wood Wright Young".split(" ");
const nameAt = (f) => NAMES[clamp(Math.floor(f * NAMES.length), 0, NAMES.length - 1)], BLAKE = 4.5 / NAMES.length;
const hours = (s) => (s < 90 ? `${num(s)} secondi` : s < 5400 ? `${num(s / 60)} minuti` : s < 172800 ? `${num(s / 3600)} ore` : `${num(s / 86400)} giorni`);
function Paper() {
  const [what, setWhat] = useState("elenco"), [by, setBy] = useState("ordine"), [p, setP] = useState(5), book = what === "elenco";
  const n = book ? 10 ** p : 2000, last = looks(n), s = useStepper(last, { ms: 420 }), k = s.step, sorted = by === "ordine", path = halving(n, BLAKE), now = path[Math.max(0, k - 1)], left = sorted ? Math.max(1, Math.floor(n / 2 ** k)) : n - k, done = sorted && k === last;
  const again = (f) => (v) => { f(v); s.restart(); };
  return (
    <>
      <Toggle label="Dove cerchi" value={what} onChange={again(setWhat)} options={[["elenco", "Elenco telefonico"], ["schedario", "Schedario di un medico", "2.000 pazienti"]]} />
      <Toggle label="Che cosa cerchi" value={by} onChange={again(setBy)} options={book ? [["ordine", "George Blake", "per cognome"], ["altro", "Chi abita al 14 di Elm Street", "per indirizzo"]] : [["ordine", "La cartella di Blake", "per cognome"], ["altro", "Chi è allergico alla penicillina", "per contenuto"]]} />
      <Scene h={(w, n) => (n ? 296 : 330)} floor={undefined} label="Un elenco telefonico aperto, oppure uno schedario, e sotto la parte ancora da guardare">
        {(w, nr, H) => {
          const G = H - 66, pos = done ? BLAKE : sorted ? (k ? now.at : 0.5) : k / n, rows = (from) => Array.from({ length: 11 }, (_, i) => { const r = from + i + 1; if (sorted) return done && from === 0 && i === 5 ? { text: nr ? "Blake George" : "Blake George, 14 Elm St" } : null; return r === k ? { text: nr ? "non è lui" : "non abita lì", mark: "#f0a9a0" } : r < k ? { read: true } : null; });
          const a = sorted ? now.lo : k / n, b = sorted ? now.hi : 1, x0 = 26, x1 = w - 26, fa = k ? a : 0, fb = k ? b : 1;
          return (
            <>
              <rect x={0} y={G} width={w} height={H - G} fill="url(#k-floor)" /><line x1={0} x2={w} y1={G} y2={G} stroke="#ffffff14" />
              {book ? <PhoneBook x={w / 2} y={G - 6} w={Math.min(w - 50, 470)} h={nr ? 196 : 226} pos={pos} left={{ head: nameAt(pos - 0.006), rows: rows(0) }} right={{ head: nameAt(pos + 0.006), rows: rows(11) }} />
                : <Cabinet x={w / 2 - 10} y={G} w={nr ? 170 : 190} h={nr ? 212 : 246} labels={["A–F", "G–M", "N–S", "T–Z"]} open={sorted ? [k ? 1 : 0, 0, 0, 0] : [0.85, 0.85, 0.85, 0.85]} lit={k ? { 0: [sorted ? (done ? 3 : clamp(Math.floor(now.at * 36), 0, 8)) : Math.min(8, k - 1)] } : {}} color={done ? C.ok : C.cache} />}
              <rect x={x0} y={G + 22} width={x1 - x0} height={12} rx={3} fill="#1b222b" stroke="#39434f" /><rect x={x0 + (x1 - x0) * fa} y={G + 22} width={Math.max(4, (x1 - x0) * (fb - fa))} height={12} rx={2} fill={done ? C.ok : C.cache} />
              <Label x={x0} y={G + 54} anchor="start">A</Label><Label x={x1} y={G + 54} anchor="end">Z</Label><Label x={w / 2} y={G + 54} color={done ? "#6ee7b7" : "#fcd34d"} bold>{done ? "trovato" : `può essere in ${num(left)} posti`}</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      {book && <Slider label="Persone nell'elenco" min={3} max={6} value={p} show={num(10 ** p)} onChange={(v) => { setP(v); s.seek(Infinity); }} />}
      <Stats items={[[num(k), "righe guardate finora"], [num(left), "posti dove potrebbe ancora essere", done ? C.ok : C.cache]]} />
      <Trace>{sorted ? `${num(n)} voci in ordine, metà via a ogni sguardo: ${last} sguardi\na uno al secondo, ${hours(last)}` : `${num(n)} voci, e l'ordine non aiuta: nel caso peggiore ${num(n)} sguardi\na uno al secondo, ${hours(n)}`}</Trace>
    </>
  );
}

// ---- l'elenco invecchia ------------------------------------------------------------------------------------------------------------
const TURN = Array.from({ length: 36 }, (_, i) => i).sort((a, b) => pick(a * 5 + 3, 997) - pick(b * 5 + 3, 997));
function Printed() {
  const [m, setM] = useState(18), bad = new Set(TURN.slice(0, Math.round(36 * stale(m)))), page = (from) => Array.from({ length: 18 }, (_, i) => (bad.has(from + i) ? { wrong: true } : null));
  return (
    <>
      <Scene h={(w, n) => (n ? 290 : 330)} label={`Due pagine dell'elenco ${m} mesi dopo la stampa: ${bad.size} voci su 36 sono sbagliate`}>{(w, n, H) => <><rect x={0} y={H - 30} width={w} height={30} fill="url(#k-floor)" /><PhoneBook x={w / 2} y={H - 26} w={Math.min(w - 50, 540)} h={H - 66} pos={0.5} left={{ head: "Kelly", rows: page(0) }} right={{ head: "King", rows: page(18) }} /></>}</Scene>
      <Slider label="Mesi dalla stampa" min={0} max={48} value={m} onChange={setM} />
      <Stats items={[[`${bad.size} su 36`, "voci sbagliate in queste due pagine", C.bad], [`${num(100 * stale(m))}%`, "di tutto l'elenco"]]} />
    </>
  );
}

// ---- la sala dei nastri ------------------------------------------------------------------------------------------------------------
const ROOM = [
  "Una trentina di bobine nello scaffale, e due soli lettori. Quello a destra è già occupato. La memoria del calcolatore tiene **una scheda alla volta**.",
  "Arriva una richiesta: il saldo del **conto 104**. Sta sulla bobina 7, e la bobina 7 è nello scaffale.",
  "Il tecnico va a prenderla e la monta sul lettore libero. Finora il calcolatore non ha fatto niente.",
  "Il nastro scorre. Per arrivare al conto 104 deve passare davanti a **tutto quello che c'è prima**: non può saltare.",
  "Eccolo. La scheda entra in memoria, la risposta esce.",
  "Seconda richiesta: il **conto 230**, sulla bobina 19. Nessun lettore è libero, quindi il tecnico smonta la 7, la riporta a posto e torna con l'altra.",
  "Il nastro scorre di nuovo, e il conto 230 entra in memoria. Di posto ce n'è uno solo: **la scheda del 104 se ne va**.",
  "Qualcuno richiede il **conto 104**. L'avevamo letto un minuto fa, ma in memoria non c'è più, e la bobina 7 è tornata nello scaffale. Si ricomincia da capo.",
];
function Room() {
  return (
    <Story frames={ROOM} ms={1900}>
      {(t, i) => (
        <Scene h={(w) => (w < 860 ? 484 : 326)} label="Una sala macchine degli anni Sessanta: scaffale di bobine, tecnico, due lettori e il calcolatore">
          {(w, n, H) => {
            const s = w < 860, G = s ? 214 : H - 30, dh = s ? 152 : 216, rx = s ? 60 : 98, rw = s ? 106 : 170, A = s ? w - 52 : w * 0.515, B = s ? A - 96 : w * 0.365, home = s ? (rx + rw / 2 + B - 40) / 2 : (rx + rw / 2 + B - 56) / 2 + 2, near = rx + (s ? 30 : 46), cx = s ? w / 2 - 6 : w * 0.795, cw = s ? Math.min(w - 60, 300) : Math.min(282, w * 0.31), G2 = H - (s ? 26 : 30), ch = s ? 176 : 196;
            const go = (a) => { const f = clamp(t - a); return f <= 0 || f >= 1 ? home : f < 0.42 ? lerp(home, near, f / 0.42) : f < 0.56 ? near : lerp(near, home, (f - 0.56) / 0.44); }, px = t > 1 && t < 2 ? go(1) : t > 4 && t < 5 ? go(4) : home, back = (a) => t > a + 0.5 && t < a + 1, hold = back(1) ? 7 : t > 4.02 && t < 4.48 ? 7 : back(4) ? 19 : null;
            const reel = t >= 2 && t <= 4.02 ? 7 : t >= 5 ? 19 : null, pos = reel === 7 ? 0.62 * clamp(t - 2) + 0.06 * clamp(t - 3) : reel === 19 ? 0.4 * clamp(t - 5) : 0, runs = (t > 2 && t < 4) || (t > 5 && t < 6), out = [11, ...(t > 1.5 && t < 4.48 ? [6] : []), ...(t > 4.5 ? [18] : [])], hot = i === 1 || i === 7 ? 6 : i === 2 && t < 1.5 ? 6 : i === 5 && t < 4.5 ? 18 : undefined;
            const card = t >= 3.6 && t < 5.7 ? ["conto 104", "250 dollari"] : t >= 5.7 ? ["conto 230", "1.310 dollari"] : null, ask = i === 0 ? null : i < 4 ? ["conto 104?", C.client] : i === 4 ? ["250 dollari", C.ok] : i === 5 ? ["conto 230?", C.client] : i === 6 ? ["1.310 dollari", C.ok] : ["di nuovo conto 104?", C.bad];
            return (
              <>
                {[...(s ? [G] : []), G2].map((g) => <g key={g}><rect x={0} y={g} width={w} height={s && g === G ? 14 : H - g} fill="url(#k-floor)" /><line x1={0} x2={w} y1={g} y2={g} stroke="#ffffff14" /></g>)}
                <TapeRack x={rx} y={G} w={rw} h={s ? 150 : 206} cols={10} rows={3} out={out} hot={hot} />
                <TapeDrive x={A} y={G} h={dh} reel="12" pos={0.5} turn={t * 300} color={C.idle} /><TapeDrive x={B} y={G} h={dh} reel={reel} pos={pos} turn={pos * 2600} on={runs} />
                <OldComputer x={cx} y={G2} w={cw} h={ch} busy={runs} tick={Math.floor(t * 5)}>{(mx, my, mw, mh) => <>{card ? <Slip x={mx + (s ? 28 : 0)} y={my + (s ? 3 : 7)} w={s ? 136 : 150} h={50} title={card[0]} sub={card[1]} color={INK.account} pin={false} /> : <Label x={mx} y={my + 14} color="#8b949e">niente</Label>}<Label x={mx - mw / 2 + 8} y={my - mh / 2 + 17} anchor="start" color="#8b949e">in memoria</Label></>}</OldComputer>
                <Person x={px} y={G} h={s ? 104 : 132} shirt="#e6ebf1" coat hair="#2b1d12" armR={hold ? 62 : 18} flip={hold && !back(1) && !back(4) ? -1 : 1} />{hold && <Reel x={px + (back(1) || back(4) ? 1 : -1) * (s ? 34 : 43)} y={G - (s ? 58 : 74)} r={s ? 13 : 17} label={hold} color={C.cache} />}
                {ask && <Slip x={cx} y={s ? 262 : 48} w={ask[0].length * 7.6 + 32} h={32} title={ask[0]} color={ask[1]} pin={false} />}
                <Label x={rx} y={G + 20}>scaffale</Label><Label x={(A + B) / 2} y={G + 20}>lettori</Label>{!s && <Label x={cx} y={G2 + 20}>calcolatore</Label>}
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- oggi: le stesse richieste, con più o meno memoria -------------------------------------------------------------------------------
export const ASKS = [104, 230, 104, 107, 104, 230, 512, 104, 107, 230, 104, 512], TRACK = { 104: 0.15, 230: 0.45, 107: 0.75, 512: 1 }, SEEK = 4;
export const reads = (m) => memory(ASKS, m).filter((x) => !x.hit).length;
function Today() {
  const [m, setM] = useState(3), s = useStepper(ASKS.length, { ms: 620, from: 7 }), k = s.step, all = memory(ASKS, m), now = all[k - 1], miss = all.slice(0, k).filter((x) => !x.hit).length;
  return (
    <>
      <Slider label="Schede che stanno in memoria" min={1} max={4} value={m} onChange={(v) => { setM(v); s.seek(ASKS.length); }} />
      <Scene h={(w, n) => (n ? 472 : 300)} label={`Dodici richieste: ${miss} letture dal disco, ${k - miss} dalla memoria`}>
        {(w, n) => {
          const per = n ? 6 : 12, bw = (w - 32) / per, y0 = 34, y1 = n ? 172 : 138, mw = Math.min(n ? w - 40 : w * 0.46, 90 * m + 24), mx = n ? w / 2 : w * 0.3, dx = n ? w / 2 : w * 0.77, dw = n ? 206 : Math.min(214, w * 0.27), dy = n ? 446 : 270, hit = now?.hit;
          const road = n ? `M${dx} ${dy - dw * 0.7 - 24}V${y1 + 72}m-7 9l7 -9l7 9` : `M${dx - dw / 2 - 10} ${y1 + 30}H${mx + mw / 2 + 16}m9 -7l-9 7l9 7`;
          return (
            <>
              <Label x={16} y={20} anchor="start" color="#8b949e">le richieste, una dopo l'altra</Label>
              {all.map((a, i) => { const x = 16 + (i % per) * bw, y = y0 + Math.floor(i / per) * 38, c = i < k ? (a.hit ? C.ok : C.cache) : "#2b333d"; return <g key={i}><rect x={x + 3} y={y} width={bw - 6} height={30} rx={5} fill={c} opacity={i < k ? (i === k - 1 ? 1 : 0.62) : 1} stroke={i === k - 1 ? "#fff" : "#0b0f16"} strokeWidth={i === k - 1 ? 2 : 1} /><text x={x + bw / 2} y={y + 20} textAnchor="middle" fontSize={14} fontWeight={700} fill={i < k ? "#0b0f16" : "#8b949e"} style={mono}>{a.ask}</text></g>; })}
              <Label x={mx} y={y1 - 14} color={hit ? "#6ee7b7" : "#c9d1d9"} bold={hit}>{hit ? "in memoria: c'era già" : "in memoria"}</Label>
              {hit && <Glow x={mx} y={y1 + 26} r={mw * 0.5} color={C.ok} opacity={0.35} />}<Dimm x={mx} y={y1 + 58} w={mw} cells={Array.from({ length: m }, (_, i) => (now?.box[i] ? { text: String(now.box[i]), color: hit && i === 0 ? C.ok : i === 0 ? C.cache : "#9fb0c2" } : null))} />
              <Disk x={dx} y={dy - 18} w={dw} at={now ? TRACK[now.ask] : 0.5} lit={now && !hit} />
              {now && !hit && <path d={road} stroke={C.cache} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              <Label x={dx} y={dy + 6} color={now && !hit ? "#fcd34d" : "#c9d1d9"} bold={now && !hit}>{now && !hit ? `sul disco: si legge la ${now.ask}` : "sul disco: tutte"}</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[num(miss), "letture dal disco", C.cache], [num(k - miss), "già in memoria", C.ok], [`${num(miss * SEEK)} ms`, "ad aspettare il disco"]]} />
      <Hint>Metti la memoria a 1: è la sala dei nastri. Poi sali di un posto alla volta.</Hint>
    </>
  );
}

const W = (F) => () => <><Defs /><F /></>;
export const scenes = { macchina: W(Machine), elenco: W(Paper), stampa: W(Printed), sala: W(Room), oggi: W(Today) };
export const checks = [
  { name: "100.000 voci in ordine: 17 sguardi", got: () => looks(1e5), want: 17 },
  { name: "un milione: 20; mille: 10; 2.000 pazienti: 11", got: () => [looks(1e6), looks(1e3), looks(2000)], want: [20, 10, 11] },
  { name: "la ricerca a metà arriva davvero su Blake", got: () => { const p = halving(1e5, BLAKE).at(-1); return p.lo <= BLAKE && BLAKE <= p.hi && p.hi - p.lo < 1 / 60000; }, want: true },
  { name: "un milione di righe a una al secondo: 12 giorni; 100.000: 28 ore", got: () => [hours(1e6), hours(1e5)], want: ["12 giorni", "28 ore"] },
  { name: "dopo un anno è sbagliata una voce su dieci, dopo quattro il 34%", got: () => [stale(12), stale(48)].map((x) => Math.round(100 * x)), want: [10, 34] },
  { name: "IBM 729: 2.400 piedi a 75 pollici al secondo, 6,4 minuti", got: () => (2400 * 12) / 75 / 60, want: 6.4, tol: 1e-9 },
  { name: "dodici richieste: 12, 10, 7, 4 letture dal disco con 1, 2, 3, 4 posti", got: () => [1, 2, 3, 4].map(reads), want: [12, 10, 7, 4] },
];

const P0 = "Per cominciare", P1 = "Introduction to Databases";
export const lessons = [
  {
    id: "inizio", n: "", part: P0, title: "Prima di cominciare", subtitle: "Di che cosa parla il capitolo, e le parole che dà per note", pages: "1",
    open: `In un'app tocchi «salva», e da qualche parte un programma prende quei dati, li mette al sicuro e si impegna a ritrovarli fra dieci anni. È il database. Quasi tutti imparano a usarlo prima di capirlo: qualche \`SELECT\`, un ORM, e via. Questo capitolo torna indietro di sessant'anni e racconta **come ci si è arrivati**: che cosa non andava prima, e perché la risposta è fatta proprio di tabelle, di chiavi, e di una lingua che si chiama SQL.`,
    blocks: [
      { type: "text", ref: "background", title: "Come procede il capitolo", body: `Il primo capitolo di *Learning SQL* è una storia breve, e dentro ci sono quasi tutte le idee che servono dopo.

• **Prima delle tabelle**: un elenco telefonico, i nastri, gli alberi, le schede legate fra loro. Ogni soluzione toglie un difetto e ne lascia un altro.
• **Il modello relazionale**: tabelle, chiavi, e la regola su che cosa si può ripetere.
• **SQL**: da dove viene, com'è diviso, che cosa decide al posto tuo, e i primi comandi.
• **Il server**: quale programma li esegue, e come va avanti il libro.` },
      { type: "text", title: "Una parola, tre cose", body: `Nel parlato si dice «il database» per tre cose diverse: i dati, il programma che li custodisce, la macchina su cui gira. Il libro le distingue, ma non si ferma a spiegarle. Conviene vederle una volta sull'oggetto vero.` },
      { type: "scene", id: "macchina", title: "Dentro la macchina", intro: "Tocca un pezzo, oppure scegli una parola qui sotto.", caption: "I tempi di memoria e dischi sono ordini di grandezza, [raccolti a Berkeley](https://colin-scott.github.io/personal_website/research/interactive_latency.html). Tornano spesso: metà del lavoro di un database consiste nell'andare sul disco il meno possibile." },
      { type: "text", title: "Le parole della banca", body: `Tutto il libro usa la stessa banca americana. Mettiamo in chiaro adesso i suoi vocaboli, così dopo guardi soltanto l'SQL.

| Nel libro | Codice | Che cos'è |
| checking account | \`CHK\` | conto corrente |
| savings account | \`SAV\` | conto di risparmio |
| money market account | \`MM\` | conto di deposito, di solito rende di più |
| line of credit | \`LOC\` | linea di credito, un fido |
| debit | \`DBT\` | addebito: soldi che escono |
| credit | \`CDT\` | accredito: soldi che entrano |` },
      { type: "check", id: "c-server", q: "Su una macchina gira PostgreSQL. Custodisce due database, `banca` e `negozio`, e la tua API si collega a tutti e due. Quanti server di database ci sono?", answer: 0, options: [
        ["Uno", "Il server di database è il programma, PostgreSQL. I database sono quello che custodisce, e ne può custodire quanti vuole."],
        ["Due, uno per database", "Qui si confondono i dati con il programma. I due database sono due raccolte di dati, ma a rispondere è lo stesso PostgreSQL."],
        ["Tre, contando l'API", "L'API sta dall'altra parte: fa le domande, quindi è un client."]] },
    ],
    recap: ["Il database sono i dati. Il server di database è il programma che li custodisce e risponde. Il client è chi chiede.", "La memoria è veloce e si svuota, il disco è lento e ricorda.", "La banca del libro ha conti correnti, di risparmio, money market e linee di credito."],
    words: [["Database", "Un insieme di informazioni collegate fra loro."], ["Server di database (database server, engine)", "Il programma sempre acceso che custodisce i dati e risponde alle domande."], ["Sistema di database (database system)", "I dati e il programma, considerati insieme."], ["Client", "Il programma che fa le domande: un'API, un terminale."]],
  },
  {
    id: "carta", n: "1", part: P1, title: "Un elenco telefonico è un database", subtitle: "Che cosa fa bene la carta, e dove si ferma", pages: "1",
    open: `Partiamo da un oggetto che ha fatto il suo lavoro per un secolo: l'elenco telefonico. Nomi, indirizzi e numeri di tutti quelli che vivono in una zona, e basta sfogliare. Eppure certe domande semplici lo mettono in ginocchio. Vedere **quali, e perché**, serve più di una definizione: i database elettronici sono nati per rimediare proprio a quei difetti, uno per uno.`,
    blocks: [
      { type: "text", ref: "databases", title: "Basta che siano collegate", body: `Un **database** è un insieme di informazioni collegate fra loro. Non serve un computer, e nemmeno una tabella. L'elenco telefonico lo è, perché ogni numero è legato a un nome e a un indirizzo.

E ha già dentro un'idea ottima: è in **ordine alfabetico**. Per trovare qualcuno non lo leggi tutto. Lo apri a metà, guardi se il nome viene prima o dopo, e scarti l'altra metà. Poi di nuovo.` },
      { type: "scene", id: "elenco", title: "La stessa carta, due domande", intro: "Premi Rivedi. Poi cambia che cosa cerchi, e alla fine prova lo schedario.", caption: "La barra è tutto l'elenco, dalla A alla Z. La parte colorata è quella dove la risposta potrebbe ancora essere." },
      { type: "text", title: "Un ordine solo", body: `L'elenco è **indicizzato** per cognome e nome. Un indice è un ordine che permette di saltare. Ma un libro sta in un ordine solo. L'indirizzo c'è, scritto su ogni riga, e in teoria si può cercare. In pratica bisogna leggere tutto.

I difetti della carta quindi sono tre:

1. **trovare qualcuno richiede tempo**, e più voci ci sono più ne richiede;
2. **si cerca in un verso solo**, quello scelto da chi l'ha stampato;
3. **invecchia**. Appena esce dalla tipografia qualcuno trasloca, o cambia numero.` },
      { type: "scene", id: "stampa", title: "Il giorno dopo la stampa", intro: "Sposta il tempo in avanti.", caption: "Facciamo finta che in un anno cambi una voce su dieci. Il libro non dà un numero: dice solo che da lì in poi l'elenco è sempre un po' meno giusto." },
      { type: "text", title: "Vale per tutta la carta", body: `Non è colpa dell'elenco. Lo **schedario** di un medico, con le cartelle dei pazienti, ha gli stessi difetti. Per questo i **sistemi di database** sono fra le prime applicazioni scritte per i computer. Tenendo i dati in forma elettronica promettevano tre cose, una per difetto: trovare più in fretta, indicizzare gli stessi dati in più modi, dare a tutti la versione di adesso.` },
      { type: "check", id: "c-indice", q: "Vuoi che l'elenco di carta risponda in fretta anche a «chi abita al 14 di Elm Street?», senza perdere la ricerca per cognome. Che cosa fai?", answer: 1, options: [
        ["Lo riordino per indirizzo", "Così trovi gli indirizzi e perdi i cognomi. Un libro sta in un ordine solo."],
        ["Stampo un secondo elenco, ordinato per indirizzo", "È quello che fa un database quando crea un **indice**: un'altra copia, in un altro ordine, che dice dove guardare. Ha un prezzo: occupa spazio, e va aggiornata a ogni trasloco."],
        ["Uso caratteri più piccoli, così le pagine sono meno", "Le pagine calano, le righe da leggere no."]] },
    ],
    recap: ["Un database è un insieme di informazioni collegate. Può essere di carta.", "Un indice è un ordine che permette di saltare: 17 sguardi invece di 100.000.", "La carta cerca lentamente, in un verso solo, e invecchia. I sistemi di database nascono contro questi tre difetti."],
    words: [["Indice", "Un ordine dei dati che permette di trovare senza leggere tutto."], ["Sistema di database", "Un meccanismo computerizzato per conservare e ritrovare dati."]],
  },
  {
    id: "nastri", n: "2", part: P1, title: "Dai nastri alla memoria", subtitle: "I primi sistemi, e che cosa è cambiato", pages: "1–2",
    open: `Il primo passo fuori dalla carta è un nastro magnetico. Su una bobina stanno milioni di caratteri, e una macchina li legge senza stancarsi. Rispetto a uno schedario è un altro mondo. Rispetto al tuo portatile è un mondo lentissimo, per motivi che vale la pena vedere da vicino. Uno in particolare: **la memoria è poca, e il posto dove stanno i dati è lento**. Chi progetta un database ci combatte ancora oggi.`,
    blocks: [
      { type: "text", ref: "databases", title: "Prima di tutto, qualcuno si alza", body: `Siamo negli anni Sessanta. I dati stanno su **nastri**, e i nastri sono molti più dei **lettori**. Quindi servono dei tecnici che vadano a prendere la bobina giusta, la montino, e poi la smontino per fare posto a un'altra.` },
      { type: "scene", id: "sala", title: "Il saldo del conto 104", intro: "Vai avanti un passo alla volta. Conta quante volte si legge lo stesso conto." },
      { type: "text", title: "Due lentezze diverse", body: `La prima è il nastro: si legge **in fila**. Una bobina di quegli anni era lunga 730 metri e scorreva a poco meno di due metri al secondo ([IBM 729](https://en.wikipedia.org/wiki/IBM_729)): dall'inizio alla fine, più di sei minuti. Se quello che cerchi è in fondo, li paghi tutti.

La seconda è la memoria. Ne avevano pochissima, quindi quello che si era appena letto andava buttato per fare posto al resto. Se poi serviva ancora, si tornava al nastro. **Lo stesso dato si rileggeva molte volte.**` },
      { type: "text", title: "Oggi", body: `I nastri sono spariti da questo lavoro, e i tecnici con loro. Un sistema moderno sparge terabyte di dati su molti dischi veloci, e ne tiene in memoria decine di gigabyte. La differenza grossa è la seconda: **la prima volta un dato si legge dal disco, le volte dopo è già lì**.` },
      { type: "scene", id: "oggi", title: "Le stesse dodici richieste", intro: "Cambia quanti posti ci sono in memoria.", caption: "Quando la memoria è piena se ne va la scheda che non serve da più tempo. Il conto usa 4 ms a lettura, un disco che gira. Con un SSD i tempi si accorciano, ma il numero di letture resta lo stesso." },
      { type: "today", body: `Il libro è del 2009, e «decine di gigabyte» era tanto. Oggi si affitta una macchina con [32 terabyte di memoria](https://aws.amazon.com/about-aws/whats-new/2024/05/amazon-ec2-high-memory-u7i-instances), e molti database ci stanno per intero. L'idea non è cambiata: PostgreSQL chiama quei posti [shared buffers](https://www.postgresql.org/docs/current/runtime-config-resource.html), ed è una delle prime cose che si regolano.` },
      { type: "check", id: "c-nastro", q: "Una volta al mese un programma legge tutti i movimenti, dal primo all'ultimo, e stampa gli estratti conto. Per questo lavoro il nastro è una cattiva scelta?", answer: 2, options: [
        ["Sì, il nastro è lento in qualunque lavoro", "È lento quando deve cercare. Leggere tutto in fila è l'unica cosa che fa bene."],
        ["Sì, perché bisogna aspettare il tecnico", "Lo si aspetta una volta sola, all'inizio. Su un lavoro di ore non si sente."],
        ["No, qui serve tutto e nell'ordine in cui sta", "Nessuna ricerca, nessun ritorno indietro. È la stessa ragione per cui più avanti vedrai un database scegliere di [leggere tutta la tabella](#ottimizzatore) invece di usare un indice."]] },
    ],
    recap: ["I nastri si leggono in fila, e qualcuno deve montarli.", "Con poca memoria lo stesso dato si rilegge molte volte.", "Oggi i dati stanno su molti dischi, e quelli che servono spesso restano in memoria."],
    words: [["Nastro magnetico", "Un supporto che si legge solo in fila, dall'inizio alla fine."], ["Memoria (buffer)", "Dove restano i dati appena letti, pronti per la prossima richiesta."]],
  },
];
