// Capitolo 1, 1.4.2: la curva dell'attesa e i pacchetti persi
import { useMemo, useState } from "react";
import { C, Hint, Slider, Stats, Stepper, Trace, num, useStepper } from "base";
import { Glow, Label, Scene } from "kit";
import { Chart, Defs1, Pkt, TONE, polyline } from "./draw.jsx";
import { Port, TURN, Track } from "./porta.jsx";
import { curve, fifo, losses, p99, random, trial, waiting } from "./time.js";
import { CH } from "./p14.jsx";

// ---- figura 1.18: la curva ------------------------------------------------------------------------------------------------------
const TOP = 20, LINE = Array.from({ length: 196 }, (_, i) => i / 200).filter((r) => curve(r) <= TOP), HUNDRED = Array.from({ length: 196 }, (_, i) => i / 200).filter((r) => p99(r) <= TOP);
let dots;
const tests = () => (dots ||= Array.from({ length: 19 }, (_, i) => (i + 1) * 0.05).map((r, i) => [r, trial(r, r > 0.82 ? 400000 : 40000, 100 + i).mean]));
const wait = (x) => (x === Infinity ? "senza fine" : `${num(x * TURN, x * TURN < 10 ? 1 : 0)} ms`);
export const more = (rho, by = 0.05) => curve(rho * (1 + by)) / curve(rho) - 1;         // di quanto cresce l'attesa se il traffico cresce di by
function Curve() {
  const [r, setR] = useState(80), rho = r / 100, W = curve(rho), next = rho * 1.05, W2 = curve(next), up = more(rho), row = Math.round(rho * W);
  return (
    <>
      <Slider label="Intensità di traffico" min={5} max={97} value={r} show={num(rho, 2)} onChange={setR} />
      <Scene h={(w) => (w < 620 ? 66 : 74)} label={`In media ${row} pacchetti in coda`}>
        {(w) => { const n = w < 620, pw = n ? 11 : 24, gap = n ? 12 : 27, x1 = w - (n ? 16 : 40); return <><path d={`M${n ? 8 : 20} ${n ? 25 : 28}H${w - 6}`} stroke="#26313f" strokeWidth={n ? 14 : 24} strokeLinecap="round" />{Array.from({ length: row }, (_, i) => <Pkt key={i} x={x1 - i * gap} y={n ? 25 : 28} w={pw} color={TONE.queue} dim />)}{row === 0 && <Label x={x1} y={n ? 30 : 33} anchor="end" color="#8b949e">quasi sempre vuota</Label>}<Label x={n ? 8 : 20} y={n ? 58 : 66} anchor="start" color="#c9d1d9">{`in media, in fila ${row === 1 ? "ce n'è 1" : `ce ne sono ${row}`}`}</Label></>; }}
      </Scene>
      <Chart h={336} x={[0, 1.06]} y={[0, TOP]} xt={[0, 0.2, 0.4, 0.6, 0.8, 1]} yt={[0, 5, 10, 15, 20]} fx={(v) => num(v, 1)} xl="intensità di traffico, La/R" yl="attesa media, in turni" label={`Curva dell'attesa: a intensità ${num(rho, 2)} l'attesa media è di ${num(W, 1)} turni`}>
        {(X, Y, w, n, b) => {
          const y = Math.max(Y(TOP), Y(Math.min(W, TOP + 1)));
          return (
            <>
              <rect x={X(1)} y={30} width={Math.max(0, w - (n ? 10 : 18) - X(1))} height={b - 30} fill={C.bad} opacity={0.12} /><path d={`M${X(1)} 30V${b}`} stroke={C.bad} strokeWidth={1.8} strokeDasharray="6 5" />
              <path d={polyline(HUNDRED.map((q) => [X(q), Y(p99(q))]))} fill="none" stroke="#8b949e" strokeWidth={1.6} strokeDasharray="3 5" />{!n && <Label x={X(0.79)} y={Y(13.4)} anchor="end" color="#aeb8c4">1 su 100 aspetta più di così</Label>}{n && <Label x={X(0.7)} y={Y(13.4)} anchor="end" color="#aeb8c4">1 su 100 oltre qui</Label>}
              <path d={`${polyline(LINE.map((q) => [X(q), Y(curve(q))]))}V${b}H${X(0)}z`} fill={TONE.queue} opacity={0.1} /><path d={polyline(LINE.map((q) => [X(q), Y(curve(q))]))} fill="none" stroke={TONE.queue} strokeWidth={3} strokeLinejoin="round" />
              {tests().filter(([, m]) => m <= TOP).map(([q, m]) => <circle key={q} cx={X(q)} cy={Y(m)} r={3} fill="#0b0f16" stroke="#fcd34d" strokeWidth={1.4} />)}
              {W2 <= TOP && <><path d={`M${X(rho)} ${Y(W)}H${X(next)}V${Y(W2)}`} stroke="#e2e8f0" strokeWidth={1.4} strokeDasharray="3 3" fill="none" /><circle cx={X(next)} cy={Y(W2)} r={4.5} fill="#e2e8f0" stroke="#0b0f16" /></>}
              <path d={`M${X(rho)} ${b}V${y}H${X(0)}`} stroke={TONE.queue} strokeWidth={1.2} strokeDasharray="2 4" fill="none" /><Glow x={X(rho)} y={y} r={18} color={TONE.queue} /><circle cx={X(rho)} cy={y} r={6} fill={TONE.queue} stroke="#0b0f16" strokeWidth={1.6} />
              {W > TOP && <Label x={X(rho) - 10} y={y + 16} anchor="end" bold color="#fcd34d">{`${num(W, 0)} turni, fuori dal foglio`}</Label>}
            </>
          );
        }}
      </Chart>
      <Stats items={[[wait(W), "attesa media", TONE.queue], [wait(W2), "se il traffico cresce del 5%", "#e2e8f0"], [up === Infinity ? "senza fine" : `+${num(100 * up)}%`, "in più di attesa"], [p99(rho) === Infinity ? "oltre 100 ms" : wait(p99(rho)), "aspetta 1 pacchetto su 100"]]} />
      <Hint>{rho < 0.5 ? "Qui c'è spazio: un po' di traffico in più non lo nota nessuno." : rho < 0.85 ? "La curva comincia a salire. Porta il cursore verso 0,95, un passo alla volta." : "Siamo sulla parte ripida: cinque per cento di traffico in più, e l'attesa cambia di colpo."}</Hint>
    </>
  );
}

// ---- la coda ha un fondo -----------------------------------------------------------------------------------------------------------
const SPAN = 60;
export const film = (rho, places) => fifo(random(Math.ceil(SPAN * rho * 1.5) + 24, rho, 21), 1, places);
function Full() {
  const [r, setR] = useState(120), [k, setK] = useState(5), rho = r / 100, s = useStepper(SPAN, { ms: 170, from: 41 }), t = s.t, list = useMemo(() => film(rho, k), [rho, k]), long = useMemo(() => losses(rho, k, 60000), [rho, k]);
  const seen = list.filter((p) => p.at <= t + 1e-9), lost = seen.filter((p) => p.lost).length, change = (set) => (v) => { set(v); s.seek(41); };
  return (
    <>
      <Slider label="Intensità di traffico" min={50} max={150} step={10} value={r} show={num(rho, 1)} onChange={change(setR)} />
      <Slider label="Posti in coda" min={1} max={12} value={k} onChange={change(setK)} />
      <Scene h={(w) => (w < 620 ? 312 : 356)} label={`Coda con ${k} posti, intensità ${num(rho, 1)}: ${waiting(list, t)} occupati, ${lost} pacchetti buttati su ${seen.length}`}>
        {(w) => {
          const n = w < 620, y = n ? 54 : 66, bin = n ? 170 : 192;
          return (
            <>
              <Port w={w} y={y} list={list} t={t} places={k} seats={12} bin={bin} />
              <Label x={n ? w * 0.3 + 24 : w * 0.31 + 34} y={bin - 8} anchor="start" bold color="#fca5a5">{`${lost} ${lost === 1 ? "buttato" : "buttati"}`}</Label><Label x={w - 8} y={bin - 8} anchor="end" color="#8b949e">{`su ${seen.length} arrivati`}</Label>
              <Track w={w} y={n ? 222 : 248} h={n ? 60 : 76} list={list} t={t} span={SPAN} top={Math.max(4, k)} places={k} label={n ? "in coda; × buttato" : "pacchetti in coda; ogni × è un pacchetto buttato"} />
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${num(100 * long.lost, 100 * long.lost < 10 ? 1 : 0)}%`, "persi, alla lunga", C.bad], [`${num(long.wait * TURN, 1)} ms`, "attesa media di chi passa", TONE.queue], [`${num(k * TURN, 1)} ms`, "attesa più lunga possibile"]]} />
      <Hint>Aggiungi posti: se ne buttano meno, e tutti gli altri aspettano di più. Toglili, e succede il contrario.</Hint>
    </>
  );
}

const wrap = (S) => () => <><Defs1 /><S /></>;
export const scenes = { curva: wrap(Curve), pieno: wrap(Full) };
const pct = (x) => Math.round(1000 * x) / 10;
export const checks = [
  { name: "da 0,8 a 0,9 l'attesa più che raddoppia", got: () => [curve(0.8), curve(0.9)].map((x) => Math.round(x * 100) / 100), want: [2, 4.5] },
  { name: "libro, p. 6: la stessa crescita del 5% pesa sempre di più", got: () => [0.2, 0.5, 0.8, 0.9].map((r) => Math.round(100 * more(r))), want: [6, 11, 31, 91] },
  { name: "la simulazione segue la formula", got: () => trial(0.7, 200000, 3).mean, want: curve(0.7), tol: 0.06 },
  { name: "1 su 100: la tabella segue la simulazione", got: () => trial(0.8, 400000, 4).p99, want: p99(0.8), tol: 0.6 },
  { name: "nove repliche invece di dieci: da 0,85 a 0,94, attesa tripla", got: () => [Math.round((1000 * 0.85 * 10) / 9) / 1000, Math.round((10 * curve((0.85 * 10) / 9)) / curve(0.85)) / 10], want: [0.944, 3] },
  { name: "10 o 20 posti a intensità 1,2: quasi le stesse perdite", got: () => [10, 20].map((k) => Math.round(100 * losses(1.2, k, 200000).lost)), want: [17, 17] },
  { name: "e più del doppio dell'attesa", got: () => losses(1.2, 20, 200000).wait / losses(1.2, 10, 200000).wait, want: 2.25, tol: 0.15 },
  { name: "pochi posti e poco traffico: quasi niente perso", got: () => losses(0.5, 5, 200000).lost < 0.002, want: true },
];

const P2 = "1.4.2 Code e perdite", L4S = "https://www.ietf.org/archive/id/draft-livingood-low-latency-deployment-12.html", PG = "https://node-postgres.com/apis/pool", SRE = "https://sre.google/sre-book/addressing-cascading-failures/";
export const lessons = [
  {
    id: "1.4.2c", n: "1.4.2", part: P2, title: "La curva che si impenna", subtitle: "Attesa media e intensità di traffico", pages: "6",
    open: `Una porta lavora all'80%. Il mese dopo il traffico cresce di un ottavo, e si arriva al 90%. Di quanto si allunga l'attesa? Verrebbe da dire: di un ottavo anche lei. Invece **più che raddoppia**. È la figura più importante di tutta la sezione, e non riguarda solo i router. Vale per un database, per un gruppo di worker, per la cassa del supermercato.`,
    blocks: [
      { type: "text", ref: "1.4.2", title: "Piatta, poi ripida", body: `Con poco traffico l'attesa media è quasi zero, e anche raddoppiarlo non si nota. Avvicinandosi a 1 la curva si alza sempre più in fretta. Un piccolo aumento in percentuale del traffico diventa un aumento **molto più grande**, in percentuale, dell'attesa.` },
      { type: "scene", id: "curva", fig: "1.18", title: "Cinque per cento di traffico in più", intro: "Sposta il cursore. Il punto bianco è dove finisci se il traffico cresce del 5%.", caption: "Un turno è il tempo di far uscire un pacchetto: qui 1,2 ms, cioè 1.500 byte a 10 Mbps." },
      { type: "text", title: "L'hai già provata in autostrada", body: `Se fai spesso una strada che di solito è trafficata, la sua intensità è già vicina a 1. Un giorno c'è una partita, o un cantiere, e arriva qualche auto in più. Ci metti il doppio. Eppure non ci sono il doppio delle auto.` },
      { type: "text", title: "Da dove vengono i numeri", body: `Il libro disegna questa curva senza numeri, per far vedere la forma. Quelli della figura sono un'aggiunta, e valgono per un caso preciso: arrivi del tutto casuali, pacchetti lunghi uguali. Allora l'attesa media è \`ρ / (2 · (1 − ρ))\` turni, dove ρ (*rho*) è l'intensità. A 0,8 fa 2 turni, a 0,9 ne fa 4,5, a 0,95 quasi 10.

I puntini gialli sono una prova: per ognuno la pagina ha fatto passare almeno quarantamila pacchetti da una coda simulata, uno dopo l'altro.` },
      { type: "check", id: "c-repliche", q: "Hai dieci copie dello stesso servizio, ognuna occupata all'85%. Per risparmiare ne spegni una, e le altre nove si dividono il suo traffico. Che cosa succede all'attesa in coda?", answer: 2, options: [
        ["Cresce dell'11%", "Dell'11% cresce il carico di ogni copia. Ma a 0,85 sei già sulla parte ripida, e l'attesa cresce molto di più."],
        ["Resta quella: siamo ancora sotto 1", "Sotto 1 la coda non cresce all'infinito, ma non vuol dire che resti ferma."],
        ["Triplica", "Ogni copia passa da 0,85 a 0,94, e l'attesa media da 2,8 a 8,5 turni. Hai risparmiato il 10% e triplicato l'attesa."]] },
      { type: "rule", body: "Vicino al pieno, un po' di traffico in più costa tantissima attesa." },
      { type: "work", body: "Per questo un autoscaler si tara spesso sul 60 o 70%, e non sul 95. Quel 30% che sembra sprecato è lo spazio per i picchi. E guarda il p99, non la media: quando la curva comincia a salire, il p99 si muove per primo." },
    ],
    recap: ["L'attesa media è quasi zero con poco traffico, e sale sempre più in fretta verso intensità 1.", "Da 0,8 a 0,9 di intensità l'attesa più che raddoppia.", "Chi vuole tempi stabili lascia margine: il 100% di utilizzo costa un'attesa senza fine."],
    words: [["ρ (rho)", "L'intensità di traffico, nelle formule sulle code. È lo stesso `La/R`."]],
  },
  {
    id: "1.4.2d", n: "1.4.2", part: P2, title: "Quando non c'è più posto", subtitle: "I pacchetti persi", pages: "7",
    open: `Finora la coda poteva allungarsi quanto voleva. Ma una coda è memoria, la memoria costa, e in un router ce n'è una quantità fissa. Quindi l'attesa non arriva mai davvero all'infinito. Prima succede un'altra cosa: un pacchetto si presenta, e **trova tutto occupato**. Il router non sa dove metterlo. Che cosa ne fa?`,
    blocks: [
      { type: "text", ref: "1.4.2+1", title: "Lo butta", body: `Lo **scarta** (*drop*). Quel pacchetto è **perso** (*lost*), e il router passa al successivo. Quanti posti ci siano in coda dipende da come è fatto il router e da quanto l'hai pagato. Ma per quanti siano, sono un numero.` },
      { type: "scene", id: "pieno", title: "Cinque posti, e troppi pacchetti", intro: "Premi Avvia e tieni d'occhio il cestino. Poi cambia i posti.", caption: "Gli stessi arrivi casuali di prima. Le percentuali alla lunga vengono da 60.000 pacchetti simulati." },
      { type: "text", title: "Visto da casa tua", body: `Chi spedisce non vede niente di tutto questo. Vede un pacchetto che è entrato nella rete e non è mai uscito dall'altra parte. Più l'intensità cresce, più ne spariscono. Per questo un nodo si giudica con due numeri: quanto fa aspettare, e con quale **probabilità perde** un pacchetto.

Perso non vuol dire perduto. Di solito rimediano i due estremi: chi ha spedito se ne accorge, e rispedisce. È uno dei mestieri di TCP, nel [capitolo 3](${CH[3]}).` },
      { type: "text", title: "Una coda più lunga non è gratis", body: `Verrebbe voglia di mettere più memoria e non pensarci più. Funziona per un picco: i pacchetti in eccesso aspettano, e poi escono. Se invece entra **sempre** più di quanto esce, anche la coda lunga si riempie. Si perde quasi lo stesso, e in più tutti gli altri aspettano dietro a una fila più lunga.` },
      { type: "check", id: "c-memoria", q: "Un router sempre intasato, con intensità 1,2, ha 10 posti in coda. Lo sostituisci con uno uguale che ne ha 20. Che cosa ottieni?", answer: 0, options: [
        ["Quasi le stesse perdite, e più del doppio dell'attesa", "Entra il 20% in più di quello che può uscire. Quel 20% va buttato comunque, con 10 posti o con 20."],
        ["Metà delle perdite", "I posti assorbono un picco. Qui non è un picco: anche il ventesimo posto si riempie, e resta pieno."],
        ["Nessuna perdita, solo più attesa", "Varrebbe per una coda infinita. Con 20 posti, il ventunesimo pacchetto si butta."]] },
      { type: "today", body: `La memoria è diventata economica, e molti router di casa hanno code lunghissime. Non perdono quasi niente, ma durante un upload la videochiamata aspetta dietro a secondi di dati. Il difetto ha un nome, *bufferbloat*. La cura più recente si chiama **L4S**, e dà a chi ha fretta una coda a parte, tenuta cortissima. Comcast [dice](${L4S}) di averla portata in oltre dieci milioni di case, a gennaio 2026.` },
      { type: "work", body: `Metti un limite a ogni coda che scrivi. Nel driver \`pg\` per Node il pool ha 10 connessioni, e [di fabbrica](${PG}) chi non ne trova una libera aspetta senza scadenza. Finché non imposti \`connectionTimeoutMillis\`, la tua coda è infinita. Il [manuale SRE di Google](${SRE}) consiglia code corte, metà dei thread o meno, e di rifiutare subito il resto: un errore immediato si gestisce, una risposta dopo un minuto no.` },
    ],
    recap: ["Una coda ha un numero di posti. Chi arriva quando è piena viene scartato.", "Le perdite crescono con l'intensità: un nodo si giudica su ritardo e probabilità di perdita insieme.", "Più memoria assorbe i picchi. Contro un traffico che è sempre troppo, aggiunge solo attesa."],
    words: [["Scartare (drop)", "Buttare un pacchetto che non trova posto in coda."], ["Pacchetto perso", "Un pacchetto entrato nella rete e mai uscito."], ["Bufferbloat", "Il ritardo creato da code troppo lunghe."]],
  },
];
