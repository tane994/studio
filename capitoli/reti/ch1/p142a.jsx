// Capitolo 1, 1.4.2: la coda. Dieci pacchetti insieme, l'intensità di traffico, tre modi di arrivare
import { useMemo, useState } from "react";
import { C, Hint, Slider, Stats, Stepper, Toggle, Trace, clamp, lerp, num, useStepper } from "base";
import { Label, Scene } from "kit";
import { Defs1, Glass, Laser, Pkt, Slots, TONE } from "./draw.jsx";
import { Port, TURN, Track } from "./porta.jsx";
import { PKT, bursts, curve, fifo, mean, periodic, random, waiting } from "./time.js";

// ---- dieci pacchetti nello stesso istante -----------------------------------------------------------------------------------
export const TEN = fifo(Array(10).fill(0), 1);
function Ten() {
  const s = useStepper(10, { ms: 650, from: 4 }), t = s.t, now = Math.min(9, Math.floor(t + 1e-9)), f = t - now, done = t >= 10 - 1e-9;
  return (
    <>
      <Scene h={(w) => (w < 620 ? 356 : 372)} label={`Dieci pacchetti arrivati insieme: dopo ${num(t, 1)} turni ne sono usciti ${Math.floor(t)}`}>
        {(w) => {
          const n = w < 620, mw = n ? w - 112 : 540, mx = n ? 8 : 20, y = n ? 74 : 86, h = n ? 44 : 62, mouth = mx + mw + (n ? 58 : 104), l = n ? 34 : 60, r = w - (n ? 10 : 24), X = (v) => l + ((r - l) * v) / 10, top = n ? 118 : 138, rh = n ? 20 : 20;
          const cells = Array.from({ length: 10 }, (_, i) => { const k = now + (9 - i); return done || k > 9 || (k === now && f > 0.02) ? null : { color: k === now ? TONE.trans : TONE.queue, n: k + 1, seed: k, dim: true }; });
          return (
            <>
              <Slots x={mx + mw / 2} y={y} w={mw} h={h} cells={cells} tight={n} />
              <path d={`M${mx + mw} ${y - h / 2 - 4}H${mouth - (n ? 44 : 66)}`} stroke="#d9b64a" strokeWidth={2.4} /><Laser x={mouth} y={y - h / 2 - 4} w={n ? 44 : 66} h={n ? 24 : 30} on={!done && f > 0} />
              <Glass x0={mouth} x1={w + 6} y0={y - h / 2 - 4} r={n ? 7 : 10} from={0} to={!done && f > 0 ? clamp(f * 1.4) : undefined} />
              {!n && !done && f > 0.02 && <Label x={(mouth + w) / 2} y={y + 22} color="#93c5fd">{`esce il numero ${now + 1}`}</Label>}
              {TEN.map((p, i) => {
                const yy = top + i * rh, wait = Math.min(t, p.start), out = clamp(t - p.start);
                return (
                  <g key={i}>
                    <Label x={l - 10} y={yy + 13} anchor="end" color={t >= p.end ? "#6b7685" : "#c9d1d9"}>{i + 1}</Label>
                    <rect x={l} y={yy + 2} width={r - l} height={rh - 6} rx={2} fill="#141b24" />
                    <rect x={X(0)} y={yy + 2} width={Math.max(0, X(wait) - X(0))} height={rh - 6} fill={TONE.queue} /><rect x={X(p.start)} y={yy + 2} width={Math.max(0, X(p.start + out) - X(p.start))} height={rh - 6} fill={TONE.trans} />
                  </g>
                );
              })}
              <path d={`M${X(t)} ${top - 4}V${top + 10 * rh + 2}`} stroke="#fff" strokeWidth={2} />
              <Label x={l} y={top + 10 * rh + 20} anchor="start" color="#8b949e">0</Label><Label x={r} y={top + 10 * rh + 20} anchor="end" color="#8b949e">12 ms</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[["0", "aspetta il primo", TONE.queue], [`${num(TEN[9].wait * TURN, 1)} ms`, "aspetta l'ultimo", TONE.queue], [`${num(mean(TEN.map((p) => p.wait)) * TURN, 1)} ms`, "in media"], ["1,2 ms", "per farne uscire uno, L/R", TONE.trans]]} />
    </>
  );
}

// ---- intensità di traffico: quanto entra, quanto esce ---------------------------------------------------------------------------
const RATE = 10e6;
export const load = (a) => (a * PKT) / RATE;                                 // La/R
export const after = (a, sec) => Math.max(0, (a - RATE / PKT) * sec);        // pacchetti in fila dopo sec secondi, se a non cala
function Load() {
  const [a, setA] = useState(1100), rho = load(a), s = useStepper(50, { ms: 170, from: 30 }), t = s.t, list = useMemo(() => fifo(periodic(Math.ceil(50 * rho) + 14, rho)), [rho]), q = waiting(list, t), row = after(a, 60), out = rho >= 1 ? "10" : num((a * PKT) / 1e6, 1);
  return (
    <>
      <Slider label="Pacchetti al secondo" min={100} max={1300} step={100} value={a} show={num(a)} onChange={(v) => { setA(v); s.seek(30); }} />
      <Scene h={(w) => (w < 620 ? 250 : 296)} label={`Intensità ${num(rho, 2)}: ${q} pacchetti in fila`}>
        {(w) => { const n = w < 620; return <><Port w={w} y={n ? 62 : 78} list={list} t={t} /><Label x={n ? 6 : 14} y={n ? 112 : 146} anchor="start" color="#c9d1d9">{n ? `entrano ${num((a * PKT) / 1e6, 1)} Mbps` : `entrano ${num((a * PKT) / 1e6, 1)} Mbit al secondo`}</Label><Label x={w - (n ? 6 : 14)} y={n ? 112 : 146} anchor="end" color="#93c5fd">{n ? `escono ${out}` : `escono ${out} Mbit al secondo, al massimo 10`}</Label><Track w={w} y={n ? 154 : 190} h={n ? 66 : 78} list={list} t={t} span={50} top={16} label="pacchetti in coda" /></>; }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[num(rho, 2), "intensità di traffico, La/R", rho > 1 ? C.bad : C.ok], [num(q), "in coda adesso", TONE.queue], [row ? num(Math.round(row)) : "0", "in coda dopo un minuto così"], [row ? `${num((row * TURN) / 1000, 1)} s` : "0", "aspetta chi arriva a quel punto"]]} />
      <Trace>{`La / R = 12.000 bit x ${num(a)} al secondo / 10.000.000 bit/s = ${num(rho, 2)}`}</Trace>
      <Hint>{rho > 1 ? "Entra più di quanto esce. La linea ambra sale, e continua a salire finché il traffico non cala." : "Esce tutto quello che entra, e la coda resta vuota: qui i pacchetti arrivano uno alla volta, a distanza regolare."}</Hint>
    </>
  );
}

// ---- tre modi di arrivare ----------------------------------------------------------------------------------------------------------
const SPAN = 60;
export const arrivals = (kind, rho, size) => fifo(kind === "ondate" ? bursts(Math.ceil((SPAN * rho) / size + 2) * size, rho, size) : kind === "caso" ? random(Math.ceil(SPAN * rho * 1.6) + 20, rho, 21) : periodic(Math.ceil(SPAN * rho) + 14, rho));
export const longRun = (kind, rho, size) => (kind === "ondate" ? (size - 1) / 2 : kind === "caso" ? curve(rho) : 0);
function Ways() {
  const [kind, setKind] = useState("caso"), [r, setR] = useState(80), [size, setSize] = useState(5), rho = r / 100, s = useStepper(SPAN, { ms: 170, from: 34 }), t = s.t, list = useMemo(() => arrivals(kind, rho, size), [kind, rho, size]);
  const seen = list.filter((p) => p.at <= SPAN), avg = longRun(kind, rho, size), some = seen.filter((p) => p.wait > 1e-6).length / seen.length, change = (set) => (v) => { set(v); s.seek(34); };
  return (
    <>
      <Toggle label="Come arrivano" value={kind} onChange={change(setKind)} options={[["fila", "Uno alla volta", "a distanza regolare"], ["ondate", "A ondate", `${size} insieme, poi niente`], ["caso", "A caso", "come succede davvero"]]} />
      <Slider label="Intensità di traffico" min={20} max={95} step={5} value={r} show={num(rho, 2)} onChange={change(setR)} />
      {kind === "ondate" && <Slider label="Pacchetti per ondata" min={2} max={6} value={size} onChange={change(setSize)} />}
      <Scene h={(w) => (w < 620 ? 250 : 296)} label={`Arrivi ${kind === "fila" ? "regolari" : kind === "ondate" ? "a ondate" : "casuali"}, intensità ${num(rho, 2)}: ${waiting(list, t)} pacchetti in coda`}>
        {(w) => { const n = w < 620; return <><Port w={w} y={n ? 62 : 78} list={list} t={t} lanes={kind === "ondate" ? size : 3} /><Track w={w} y={n ? 144 : 176} h={n ? 76 : 92} list={list} t={t} span={SPAN} top={8} label="pacchetti in coda" /></>; }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[avg ? `${num(avg * TURN, 1)} ms` : "0", "attesa media, alla lunga", TONE.queue], [`${num(100 * some)}%`, "hanno aspettato, in figura"], [num(rho, 2), "intensità, uguale nei tre casi"]]} />
      <Trace>{kind === "fila" ? "attesa media = 0" : kind === "ondate" ? `(N - 1) / 2 turni = ${num((size - 1) / 2, 1)} x 1,2 ms = ${num(avg * TURN, 1)} ms` : `alla lunga ${num(avg, 2)} turni x 1,2 ms = ${num(avg * TURN, 1)} ms`}</Trace>
    </>
  );
}

const wrap = (S) => () => <><Defs1 /><S /></>;
export const scenes = { dieci: wrap(Ten), intensita: wrap(Load), arrivi: wrap(Ways) };
export const checks = [
  { name: "libro, p. 5: dieci insieme, il primo aspetta 0 e l'ultimo 9 turni", got: () => [TEN[0].wait, TEN[9].wait], want: [0, 9] },
  { name: "in media 4,5 turni, cioè 5,4 ms", got: () => mean(TEN.map((p) => p.wait)) * TURN, want: 5.4, tol: 1e-9 },
  { name: "500 pacchetti al secondo su 10 Mbps: 0,6. Il doppio: 1,2", got: () => [load(500), load(1000)], want: [0.6, 1.2] },
  { name: "intensità 1,32: dopo un minuto 16.000 in fila", got: () => Math.round(after(1100, 60)), want: 16000 },
  { name: "libro, p. 5: arrivi regolari, nessuna attesa anche a intensità 1", got: () => Math.max(...fifo(periodic(200, 1)).map((p) => p.wait)), want: 0, tol: 1e-9 },
  { name: "libro, p. 5-6: ondate di N, l'n-esimo aspetta n-1 turni", got: () => fifo(bursts(10, 0.8, 5)).slice(5).map((p) => Math.round(p.wait * 1e6) / 1e6), want: [0, 1, 2, 3, 4] },
  { name: "ondate di 5: in media (N-1)/2", got: () => mean(fifo(bursts(500, 0.8, 5)).map((p) => p.wait)), want: longRun("ondate", 0.8, 5), tol: 1e-6 },
  { name: "pool: 20 connessioni, 50 ms a query, 500 al secondo: intensità 1,25", got: () => 500 / (20 / 0.05), want: 1.25 },
];

const P2 = "1.4.2 Code e perdite";
export const lessons = [
  {
    id: "1.4.2", n: "1.4.2", part: P2, title: "L'attesa che non sta mai ferma", subtitle: "Quanto traffico entra, e quanto ne esce", pages: "5",
    open: `Elaborazione, trasmissione e propagazione si possono prevedere: stesso pacchetto, stesso collegamento, stesso tempo. La coda no. Un pacchetto passa dritto, quello dopo aspetta dieci turni, e fra i due c'è un millesimo di secondo. È il più complicato dei quattro ritardi, e il più studiato: ci hanno scritto libri interi, e migliaia di articoli. **Quando è lunga, e quando non si nota nemmeno?**`,
    blocks: [
      { type: "text", ref: "1.4.2", title: "Dieci insieme", body: `Prendi una coda vuota, e fai arrivare dieci pacchetti nello stesso istante. Il primo esce subito: attesa zero. Il secondo aspetta il primo. L'ultimo ne aspetta nove. Hanno fatto la stessa strada nello stesso momento, eppure ognuno ha avuto un'attesa sua.` },
      { type: "scene", id: "dieci", title: "Il primo e il decimo", intro: "Premi Avvia. In ambra l'attesa, in azzurro l'uscita.", caption: "Pacchetti da 1.500 byte su una porta da 10 Mbps: ne esce uno ogni 1,2 ms." },
      { type: "text", title: "Un numero solo non basta", body: `Per questo la coda non si descrive con un tempo, ma con delle statistiche. Quanto si aspetta **in media**. Quanto i singoli casi si allontanano dalla media, cioè la **varianza**. E con quale **probabilità** si supera una certa soglia. L'ultima forse la conosci sotto un altro nome: un cruscotto che dice «p99 = 800 ms» sta dicendo che una richiesta su cento ci mette di più.` },
      { type: "text", title: "Quanto entra, quanto esce", body: `Quanto è lunga la coda dipende da tre cose: quanto traffico arriva, quanto in fretta esce, e *come* arriva. Cominciamo dalle prime due. Se arrivano in media \`a\` pacchetti al secondo, lunghi \`L\` bit, in coda entrano \`La\` bit al secondo. Ne escono al massimo \`R\`. Il rapporto fra i due,

\`La/R\`

si chiama **intensità di traffico** (*traffic intensity*). Per adesso immagina una memoria senza limiti, in cui c'è sempre posto.` },
      { type: "scene", id: "intensita", title: "Entra più di quanto esce", intro: "Cambia quanti pacchetti arrivano. La porta ne fa uscire 833 al secondo, non uno di più." },
      { type: "text", title: "Sopra 1 non c'è rimedio", body: `Se \`La/R\` supera 1, entrano più bit di quanti ne possano uscire. La coda cresce senza fermarsi, e l'attesa va verso l'infinito. Non si aggiusta da sola, e aspettare peggiora le cose. Da qui viene una delle regole d'oro di chi progetta reti.` },
      { type: "rule", body: "Progetta il sistema in modo che l'intensità di traffico non superi mai 1." },
      { type: "check", id: "c-intensita", q: "Su una porta da 10 Mbps arrivano 500 pacchetti al secondo, da 12.000 bit. Va tutto bene. Poi il traffico raddoppia. Che cosa fa la coda?", answer: 0, options: [
        ["Cresce finché il traffico non cala", "L'intensità passa da 0,6 a 1,2. Ogni secondo entrano 2 Mbit più di quanti ne escono, e si accumulano."],
        ["Raddoppia, e lì si ferma", "Fino a 1 un'attesa stabile esiste. A 1,2 no: non c'è un punto in cui la coda si ferma."],
        ["Niente: la porta reggeva bene", "Reggeva a 0,6. Il margine non era il doppio."]] },
      { type: "work", body: "Un pool di connessioni al database è una porta come questa. Con 20 connessioni e query da 50 ms ne passano al massimo 400 al secondo. Se ne arrivano 500 l'intensità è 1,25, e la fila si allunga di 100 ogni secondo. Riavviare il servizio la svuota, e un minuto dopo sei daccapo. Le cure vere sono tre: query più corte, più connessioni, meno richieste accettate." },
    ],
    recap: ["La coda è l'unico ritardo che cambia da un pacchetto all'altro: si descrive con media, varianza e probabilità.", "Intensità di traffico, `La/R`: i bit che entrano divisi per quelli che possono uscire.", "Sopra 1 la coda cresce senza limite, e nessuna attesa è abbastanza lunga."],
    words: [["Intensità di traffico (La/R)", "Quanti bit al secondo arrivano, rispetto a quanti ne possono uscire."], ["p99", "Il tempo che solo una richiesta su cento supera."]],
  },
  {
    id: "1.4.2b", n: "1.4.2", part: P2, title: "Stessa media, code diverse", subtitle: "Conta anche come arrivano", pages: "5–6",
    open: `Sotto 1 la coda non cresce all'infinito. Allora siamo a posto? Non ancora. Due porte con la **stessa** intensità, 0,8, possono comportarsi all'opposto: davanti alla prima non aspetta nessuno, davanti alla seconda quasi tutti. La differenza non sta in quanti pacchetti arrivano, ma in **come** arrivano: uno alla volta, a ondate, oppure quando capita.`,
    blocks: [
      { type: "text", ref: "1.4.2", title: "Uno alla volta, puntuali", body: `Arriva un pacchetto ogni \`L/R\` secondi, esatti. Ognuno trova la porta che si è appena liberata. Attesa: zero, per tutti. E l'intensità è 1, cioè la porta lavora senza un attimo di pausa.` },
      { type: "text", title: "A ondate", body: `Adesso ne arrivano \`N\` tutti insieme, poi niente, e dopo \`N · L/R\` secondi altri \`N\`. L'intensità è la stessa di prima. Ma il primo di ogni ondata non aspetta, il secondo aspetta \`L/R\`, il terzo il doppio, e l'n-esimo \`(n−1) · L/R\`. Il libro lascia a te il conto della media. Qui lo fa la figura: \`(N−1)/2\` turni a testa.` },
      { type: "scene", id: "arrivi", title: "Tre modi di arrivare, la stessa intensità", intro: "Cambia il modo in cui arrivano. Poi, con gli arrivi a caso, porta l'intensità da 0,5 a 0,95.", caption: "Un turno è `L/R`: 1,2 ms. Gli arrivi a caso sono sempre gli stessi, così puoi confrontare." },
      { type: "text", title: "Quando capita", body: `I primi due casi sono da lavagna. Nella realtà gli arrivi sono **casuali**: nessuno schema, a volte due attaccati, a volte un vuoto. Allora \`La/R\` non basta più a dire tutto, ma dà ancora l'idea giusta.

Se l'intensità è vicina a zero i pacchetti sono rari, ed è difficile che uno ne trovi un altro davanti. Se è vicina a 1 ci sono momenti in cui ne arrivano più di quanti ne escono, e si forma la fila. Poi il traffico cala, e la fila si accorcia. Più ci si avvicina a 1, più in media è lunga.` },
      { type: "check", id: "c-ondate", q: "A mezzanotte in punto partono 60 lavori pianificati. Il database ne fa uno alla volta, un secondo l'uno, e nel resto della giornata non fa quasi niente. Quanto aspetta l'ultimo?", answer: 1, options: [
        ["Quasi niente: il database è scarico", "Sulla media del giorno è vero. A mezzanotte no: arrivano tutti nello stesso istante."],
        ["59 secondi", "È un'ondata con `N` = 60: l'ultimo ne ha 59 davanti. Basta farli partire a un secondo l'uno dall'altro, e non aspetta più nessuno."],
        ["30 secondi", "È circa la **media** dei sessanta. L'ultimo aspetta il doppio."]] },
      { type: "work", body: "Le ondate nascono anche da sole: cron tutti allo scoccare dell'ora, cache che scadono nello stesso secondo, mille client che riprovano dopo lo stesso timeout. La cura è aggiungere un po' di caso: minuti diversi, scadenze leggermente diverse, una pausa casuale prima di riprovare." },
    ],
    recap: ["Con arrivi regolari non aspetta nessuno, anche a intensità 1.", "A ondate di `N`, l'ultimo aspetta `N−1` turni, anche se la media del traffico è bassa.", "Con arrivi casuali la coda va e viene, e in media si allunga quando l'intensità si avvicina a 1."],
    words: [["Arrivi casuali", "Pacchetti separati da intervalli imprevedibili, senza uno schema."], ["Turno", "In queste figure, il tempo di far uscire un pacchetto: `L/R`."]],
  },
];
