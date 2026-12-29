// Capitolo 1, apertura (le parole delle sezioni 1.1-1.3) e introduzione della 1.4
import { useState } from "react";
import { C, Hint, Inline, Stats, Stepper, Toggle, Trace, clamp, lerp, num, useStepper } from "base";
import { Cable, Flow, Glow, Label, Laptop, Phone, Photo, Rack, Router, Scene, Spinner } from "kit";
import { Defs1, Glass, Pkt, Slots, TONE } from "./draw.jsx";

export const CH = { 2: "https://claude.ai/artifact/Q45pr5xF7bYTveo47J61YB", 3: "https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH", 4: "https://claude.ai/artifact/8782f6rVu1igAeG1fqMwvH", 6: "https://claude.ai/artifact/SDLwVF9zKdGKqNK5QJ9Jc1", 8: "https://claude.ai/artifact/Kd2oWrCjrajKMdmuG7UhME" };

// ---- apertura: la strada, e una lente sull'oggetto scelto ---------------------------------------------------------------
const PIECES = {
  host: ["Host", "Un computer agli estremi della rete: il tuo portatile, un telefono, un server. Il libro lo chiama anche *end system*. I dati nascono qui e finiscono qui. Quello che sta in mezzo li fa solo passare."],
  link: ["Collegamento", "Il pezzo di strada fra una macchina e la successiva: una fibra, un cavo di rame, un ponte radio. Ha una **velocità di trasmissione** (*transmission rate*), che il libro chiama `R`: quanti bit ci si possono spingere dentro in un secondo. Una fibra da 1 Gbps ne accetta un miliardo."],
  pacchetto: ["Pacchetto", "Un file non viaggia intero. Chi spedisce lo taglia in **pacchetti**, e davanti a ognuno scrive un'intestazione con l'indirizzo. La lunghezza si conta in bit e si chiama `L`. Un pacchetto pieno è di 1.500 byte, cioè 12.000 bit."],
  router: ["Router", "Una macchina a cui arrivano più strade. Riceve un pacchetto, legge dove deve andare, lo fa uscire dal lato giusto. Fra te e un sito ce ne sono spesso una decina. Il nome generico che usa il libro è *packet switch*, commutatore di pacchetti."],
  coda: ["Coda", "La memoria davanti a ogni uscita del router (*queue*, o *buffer*). Un collegamento spinge fuori un pacchetto alla volta: se ne arrivano due insieme, uno aspetta qui. Sembra un dettaglio. È il protagonista di mezza sezione."],
};
export const About = ({ title, text, h = 84 }) => <div className="about" aria-live="polite" style={{ marginTop: 16 }}><b>{title}</b><p style={{ minHeight: h, marginBottom: 0 }}><Inline text={text} /></p></div>;

function Road() {
  const [on, setOn] = useState("pacchetto");
  return (
    <>
      <Scene h={(w, n) => (n ? 316 : 352)} floor={undefined} label="Un portatile, due router e un server, uniti da cavi. Una lente ingrandisce l'oggetto scelto">
        {(w, n, H) => {
          const G = H - 32, U = G - 13, small = w < 620, x = [small ? 44 : 92, w * (small ? 0.43 : 0.37), w * (small ? 0.66 : 0.63), w - (small ? 38 : 74)], R = small ? 74 : 84, ly = R + 12;
          const target = { host: [x[0], G - (small ? 26 : 50)], link: [(x[1] + x[2]) / 2, U], pacchetto: [(x[0] + x[1]) / 2 + (small ? 4 : 22), U], router: [x[1], G - (small ? 28 : 42)], coda: [x[2] + (small ? 12 : 20), G - (small ? 22 : 34)] }[on];
          const lx = clamp(target[0] + (on === "host" ? (small ? 60 : 130) : on === "coda" ? (small ? -30 : -90) : 0), R + 8, w - R - 8), d = Math.hypot(target[0] - lx, target[1] - ly) || 1, ux = (target[0] - lx) / d, uy = (target[1] - ly) / d, tip = [target[0], target[1]];
          const Spot = ({ id, children }) => <g onClick={() => setOn(id)} style={{ cursor: "pointer" }} opacity={on === id || (id === "router" && on === "coda") ? 1 : 0.7}>{children}</g>;
          return (
            <>
              <rect x={0} y={G} width={w} height={H - G} fill="url(#k-floor)" /><line x1={0} x2={w} y1={G} y2={G} stroke="#ffffff14" />
              <Spot id="link">{[0, 1, 2].map((i) => <Cable key={i} points={[[x[i], U], [x[i + 1], U]]} w={small ? 6 : 8} color={on === "link" ? C.client : "#7d8590"} />)}<Flow points={[[x[1], U], [x[3], U]]} n={3} s={6} color="#cfe4ff" r={2.4} /></Spot>
              <Spot id="host"><Laptop x={x[0]} y={G} w={small ? 82 : 146}>{(a, b) => <Photo x={0} y={0} w={a} h={b} seed={1} />}</Laptop></Spot>
              <Spot id="router"><Router x={x[1]} y={G} h={small ? 58 : 88} /></Spot><Spot id="router"><Router x={x[2]} y={G} h={small ? 58 : 88} seed={3} /></Spot>
              <Spot id="host"><Rack x={x[3]} y={G} h={small ? 92 : 140} /></Spot>
              <Spot id="pacchetto"><Pkt x={(x[0] + x[1]) / 2 + (small ? 4 : 22)} y={U} w={small ? 26 : 40} n={2} slice={1} /></Spot>
              <path d={`M${lx + ux * R - uy * R * 0.55} ${ly + uy * R + ux * R * 0.55 - R * 0.2}L${tip[0]} ${tip[1]}L${lx + ux * R + uy * R * 0.55} ${ly + uy * R - ux * R * 0.55 - R * 0.2}z`} fill={C.client} opacity={0.13} />
              <circle cx={tip[0]} cy={tip[1]} r={small ? 15 : 20} fill="none" stroke="#e2e8f0" strokeWidth={1.6} />
              <clipPath id="lente"><circle cx={lx} cy={ly} r={R - 3} /></clipPath>
              <circle cx={lx} cy={ly} r={R} fill="#0b1522" />
              <g clipPath="url(#lente)">
                {on === "host" && <Laptop x={lx} y={ly + 62} w={176}>{(a, b) => <><Photo x={0} y={0} w={a} h={b} seed={1} />{[1, 2, 3].map((i) => <path key={i} d={`M${(a * i) / 4} 0V${b}`} stroke="#fff" strokeWidth={2} strokeDasharray="5 4" />)}</>}</Laptop>}
                {on === "link" && <><Glass x0={lx - R} x1={lx + R} y0={ly} r={34} from={0} to={1} dense={0.42} />{["1", "0", "1", "1", "0"].map((b, i) => <text key={i} x={lx - 54 + i * 27} y={ly + 56} textAnchor="middle" fontSize={16} fontWeight={600} fill="#cfe4ff" fontFamily='"JetBrains Mono",monospace' aria-hidden="true">{b}</text>)}</>}
                {on === "pacchetto" && <Pkt x={lx} y={ly} w={132} n="a B" slice={1} />}
                {on === "router" && <><Router x={lx - 6} y={ly + 66} h={126} /><path d={`M${lx - R} ${ly + 6}h40M${lx + 34} ${ly + 6}h28m0 0l-9 -6m9 6l-9 6`} stroke={C.client} strokeWidth={5} fill="none" strokeLinecap="round" /></>}
                {on === "coda" && <><Slots x={lx - 8} y={ly + 34} w={126} h={66} cells={[{ color: "#7d8590", dim: true, n: 4 }, { color: "#7d8590", dim: true, n: 3 }, { color: C.client, n: 2, slice: 1 }]} /><path d={`M${lx + 58} ${ly - 4}h18m0 0l-7 -5m7 5l-7 5`} stroke={TONE.queue} strokeWidth={3} fill="none" strokeLinecap="round" /></>}
              </g>
              <circle cx={lx} cy={ly} r={R} fill="none" stroke="#c3cbd5" strokeWidth={5} /><circle cx={lx} cy={ly} r={R - 3} fill="none" stroke="#5f6a78" strokeWidth={1.4} /><path d={`M${lx - R * 0.62} ${ly - R * 0.56}A${R * 0.84} ${R * 0.84} 0 0 1 ${lx - R * 0.1} ${ly - R * 0.83}`} stroke="#fff" strokeOpacity={0.4} strokeWidth={3} fill="none" strokeLinecap="round" />
              <Label x={x[0]} y={H - 8}>{small ? "tu" : "il tuo portatile"}</Label><Label x={(x[1] + x[2]) / 2} y={H - 8}>i router</Label><Label x={x[3]} y={H - 8}>{small ? "il server" : "un server"}</Label>
            </>
          );
        }}
      </Scene>
      <div className="controls" style={{ marginTop: 14 }}>{Object.entries(PIECES).map(([id, [name]]) => <button key={id} className="btn" aria-pressed={on === id} onClick={() => setOn(id)}>{name}</button>)}</div>
      <About title={PIECES[on][0]} text={PIECES[on][1]} />
    </>
  );
}

// ---- 1.3.1: store-and-forward, mille bit alla volta -------------------------------------------------------------------------
// Pacchetto da 12.000 bit, collegamenti da 1 Mbps: mille bit ogni millisecondo
export const STORE = { bits: 12000, rate: 1e6 };
export const inTray = (t, k) => clamp(Math.floor(t + 1e-6) - 12 * k, 0, 12);          // pezzi arrivati alla macchina k+1 dopo t ms
function Store() {
  const [links, setLinks] = useState(2), end = 12 * links, s = useStepper(end, { ms: 330, from: 19 }), t = Math.min(s.t, end);
  const hop = Math.min(links - 1, Math.floor(t / 12 + 1e-6)), f = t - Math.floor(t + 1e-6), done = t >= end - 1e-6;
  const pick = (n) => { setLinks(n); s.seek(n === 1 ? 7 : 19); };
  return (
    <>
      <Toggle label="Quanti router in mezzo" value={links} onChange={pick} options={[[1, "Nessuno", "un collegamento"], [2, "Uno", "due collegamenti"], [3, "Due", "tre collegamenti"]]} />
      <Scene h={(w) => (w < 620 ? 216 : 240)} label="Un pacchetto diviso in dodici pezzi passa un collegamento alla volta: ogni macchina lo raccoglie tutto prima di rispedirlo">
        {(w, n, H) => {
          const small = w < 620, G = H - 34, m = links + 1, x = Array.from({ length: m }, (_, i) => lerp(small ? 44 : 84, w - (small ? 40 : 76), i / links)), cell = small ? 9 : 13, y = G - (small ? 14 : 18), top = small ? 26 : 30;
          const tray = (i) => (i === 0 ? 12 - clamp(Math.floor(t + 1e-6) + (f > 0 ? 1 : 0), 0, 12) : inTray(t, i - 1) - (i < links ? clamp(Math.floor(t - 12 * i + 1e-6) + (f > 0 && t > 12 * i ? 1 : 0), 0, 12) : 0));
          const half = (i) => (i === 0 ? (small ? 30 : 56) : i === links ? (small ? 18 : 28) : small ? 22 : 34);
          return (
            <>
              <rect x={0} y={G} width={w} height={H - G} fill="url(#k-floor)" /><line x1={0} x2={w} y1={G} y2={G} stroke="#ffffff14" />
              {x.slice(1).map((b, i) => <Glass key={i} x0={x[i] + half(i)} x1={b - half(i + 1)} y0={y} r={small ? 6 : 8} from={!done && hop === i ? clamp(f - 0.25) : 0} to={!done && hop === i && f > 0 ? clamp(f + 0.25) : undefined} dim={hop !== i} />)}
              {x.map((a, i) => i === 0 ? <Laptop key={i} x={a} y={G} w={small ? 70 : 122}>{(p, q) => <Photo x={0} y={0} w={p} h={q} seed={1} />}</Laptop> : i === links ? <Rack key={i} x={a} y={G} h={small ? 74 : 108} /> : <Router key={i} x={a} y={G} h={small ? 52 : 80} seed={i} />)}
              {x.map((a, i) => {
                const k = tray(i), got = i === 0 ? 12 : inTray(t, i - 1), wait = i > 0 && i < links && got < 12 && got > 0, W = 6 * cell + 5, l = clamp(a - W / 2, 3, w - W - 3);
                return (
                  <g key={i}>
                    <rect x={l - 3} y={top - 3} width={W + 6} height={2 * cell + 7} rx={3} fill="#0a0f16" stroke={wait ? TONE.queue : got === 12 && i > 0 ? C.ok : "#4b5665"} strokeWidth={1.3} />
                    {Array.from({ length: 12 }, (_, j) => { const full = i === 0 ? j >= 12 - k : j < got && j >= got - k; return <rect key={j} x={l + (j % 6) * (cell + 1)} y={top + Math.floor(j / 6) * (cell + 1)} width={cell} height={cell} rx={1.5} fill={full ? C.client : "#1b2430"} />; })}
                    <Label x={l + W / 2} y={top + 2 * cell + 24} color={wait ? "#fcd34d" : got === 12 && i > 0 ? "#6ee7b7" : "#8b949e"}>{i === 0 ? (k ? (small ? "da spedire" : "ancora da spedire") : "spedito") : got === 0 ? "niente" : got < 12 ? (small || i === links ? `${got} di 12` : `${got} di 12: aspetta`) : i === links || t <= 12 * i + 1e-6 ? "completo" : k ? "riparte" : "spedito"}</Label>
                  </g>
                );
              })}
              <Label x={x[0]} y={H - 10}>{small ? "tu" : "mittente"}</Label>{x.slice(1, -1).map((a, i) => <Label key={i} x={a} y={H - 10}>{small ? "router" : links === 3 ? `router ${i + 1}` : "router"}</Label>)}<Label x={x[links]} y={H - 10}>server</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${num(t, 0)} ms`, "trascorsi"], [`${end} ms`, "perché arrivi tutto", TONE.trans]]} />
      <Trace>{`L / R = 12.000 bit / 1.000.000 bit/s = 12 ms\n${links} ${links === 1 ? "collegamento" : "collegamenti"} x 12 ms = ${end} ms`}</Trace>
    </>
  );
}

// ---- 1.4: quattro reti, la stessa foto ------------------------------------------------------------------------------------------
// Tempi in secondi. La foto è di 24 pezzi, `rate` pezzi al secondo.
export const NETS = [
  { id: "sogno", name: "La rete dei sogni", delay: 0, rate: Infinity, lost: [], color: C.ok },
  { id: "ritardo", name: "Tanto ritardo", delay: 1.5, rate: 240, lost: [], color: TONE.prop },
  { id: "throughput", name: "Poco throughput", delay: 0.05, rate: 8, lost: [], color: TONE.trans },
  { id: "perdita", name: "Qualche perdita", delay: 0.05, rate: 240, lost: [4, 9, 10, 17, 22], color: C.bad },
];
export const shown = (net, t) => Array.from({ length: 24 }, (_, i) => t >= net.delay + (i + 1) / net.rate - 1e-9 && !net.lost.includes(i));
function Four() {
  const s = useStepper(32, { ms: 100, from: 10 }), t = s.t / 10;
  return (
    <>
      <Scene h={(w) => (w < 520 ? 524 : 296)} label="Quattro telefoni ricevono la stessa foto su quattro reti diverse">
        {(w) => {
          const small = w < 520, ph = small ? 178 : 208;
          return NETS.map((net, i) => {
            const cx = small ? w * (i % 2 ? 0.75 : 0.25) : (w * (i + 0.5)) / 4, base = small ? 214 + Math.floor(i / 2) * 262 : 244, on = shown(net, t), got = on.filter(Boolean).length, end = net.delay + 24 / net.rate, over = t >= end - 1e-9;
            return (
              <g key={net.id}>
                <Label x={cx} y={base - ph - 12} bold color="#e2e8f0">{net.name}</Label>
                <Phone x={cx} y={base} h={ph}>
                  {(a, b) => {
                    const top = b * 0.2, H = b * 0.6;
                    return (
                      <>
                        <rect width={a} height={b} fill="#e9eef4" /><rect width={a} height={b * 0.13} fill="#1f2937" /><circle cx={a * 0.14} cy={b * 0.078} r={b * 0.022} fill={C.client} /><rect x={a * 0.25} y={b * 0.066} width={a * 0.4} height={b * 0.022} rx={2} fill="#cbd5e1" />
                        <rect x={0} y={top} width={a} height={H} fill="#cdd6e0" />
                        {on.map((ok, j) => { const c = j % 4, r = Math.floor(j / 4), pw = a / 4, qh = H / 6; return ok ? <svg key={j} x={c * pw} y={top + r * qh} width={pw + 0.4} height={qh + 0.4} overflow="hidden"><Photo x={-c * pw} y={-r * qh} w={a} h={H} seed={1} /></svg> : net.lost.includes(j) && t >= net.delay + (j + 1) / net.rate ? <rect key={j} x={c * pw} y={top + r * qh} width={pw} height={qh} fill="#2a313b" /> : null; })}
                        {got === 0 && <Spinner x={a / 2} y={top + H / 2} r={11} t={t * 7} />}
                        <rect x={a * 0.08} y={b * 0.86} width={a * 0.66} height={b * 0.022} rx={2} fill="#9aa7b5" /><rect x={a * 0.08} y={b * 0.91} width={a * 0.44} height={b * 0.022} rx={2} fill="#b9c4d0" />
                      </>
                    );
                  }}
                </Phone>
                <Label x={cx} y={base + 24} bold color={got === 24 ? "#6ee7b7" : net.lost.length && over ? "#fca5a5" : "#c9d1d9"}>{got === 0 ? "ancora niente" : got === 24 ? "c'è tutta" : net.lost.length && over ? `mancano ${24 - got} pezzi` : `${got} pezzi su 24`}</Label>
              </g>
            );
          });
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${num(t, 1)} s`, "dal tocco"]]} />
      <Hint>Confronta il secondo e il terzo telefono al secondo 1. Poi al secondo 2.</Hint>
    </>
  );
}

export const scenes = { strada: () => <><Defs1 /><Road /></>, store: () => <><Defs1 /><Store /></>, quattro: Four };
export const checks = [
  { name: "libro, 1.3.1: un collegamento costa L/R, qui 12 ms", got: () => (1000 * STORE.bits) / STORE.rate, want: 12 },
  { name: "store-and-forward: dopo 12 ms il primo router ha tutto, il secondo niente", got: () => [inTray(12, 0), inTray(12, 1)], want: [12, 0] },
  { name: "dopo 24 ms ha tutto anche il secondo", got: () => [inTray(24, 0), inTray(24, 1)], want: [12, 12] },
  { name: "dopo un secondo: tutta, niente, 7 pezzi, 19 pezzi", got: () => NETS.map((n) => shown(n, 1).filter(Boolean).length), want: [24, 0, 7, 19] },
];

const P0 = "Per cominciare", P1 = "1.4 Ritardo, perdita, throughput";
export const lessons = [
  {
    id: "inizio", n: "", part: P0, title: "Prima di cominciare", subtitle: "Di che cosa parla la sezione, e le parole che dà per note", pages: "1",
    open: `Apri una pagina, e per un attimo non succede niente. Quell'attimo costa: chi compra se ne va, al telefono ci si parla sopra, in un gioco si perde. Di solito diciamo «la rete è lenta» e ci fermiamo lì. Questa parte del libro apre quell'attimo e ci guarda dentro: **dove se ne va il tempo**, chi lo spende, che cosa si può fare. Alla fine, davanti a un'attesa, saprai dire di che cosa è fatta.`,
    blocks: [
      { type: "text", ref: "1.4", title: "Come procede la sezione", body: `Il capitolo 1 presenta Internet a chi non l'ha mai vista da dentro. Ne hai tenuta la parte che serve di più a chi progetta, la **1.4**.

• **1.4.1** i quattro motivi per cui un pacchetto perde tempo in un router;
• **1.4.2** uno dei quattro, la coda, da cui vengono quasi tutte le sorprese. E che cosa succede quando è piena;
• **1.4.3** il conto da un capo all'altro della rete, e il programma per misurarlo su quella vera;
• **1.4.4** quanti dati al secondo arrivano davvero, e chi decide il limite.` },
      { type: "text", title: "Cinque parole già dette", body: `Le sezioni prima di questa hanno spiegato come è fatta la strada. Qui le loro parole tornano a ogni riga, quindi conviene averle davanti agli occhi, ognuna sull'oggetto vero.` },
      { type: "scene", id: "strada", title: "Una lente sulla strada", intro: "Tocca un oggetto, oppure scegli una parola qui sotto.", caption: "La fila dei router è accorciata: fra casa tua e un sito di solito ce ne sono di più." },
      { type: "text", title: "Un router aspetta l'ultimo bit", body: `C'è anche una regola, e torna in ogni conto di queste pagine. Un router non può rispedire un pacchetto mentre lo sta ancora ricevendo. Prima lo raccoglie **tutto**, fino all'ultimo bit, e solo dopo comincia a farlo ripartire. Si chiama **store-and-forward**: conserva e inoltra.

Per spingere \`L\` bit dentro un collegamento da \`R\` bit al secondo servono \`L/R\` secondi. Quindi ogni tratto in più aggiunge un altro \`L/R\`.` },
      { type: "scene", id: "store", title: "Dodici pezzi, un tratto alla volta", intro: "Premi Avvia. Poi aggiungi un router e guarda quanto aspetta.", caption: "Ogni quadratino sono mille bit. Per ora facciamo finta che la distanza non conti: un pezzo spedito è un pezzo arrivato." },
      { type: "text", title: "La formula da cui si parte", body: `Con \`N\` collegamenti in fila il pacchetto arriva dopo \`N · L/R\`. È la formula 1.1 del libro, ed è molto ottimista. Conta solo il tempo di spingere fuori i bit, come se il viaggio fosse istantaneo e in giro non ci fosse nessun altro. La 1.4 aggiunge quello che manca.` },
      { type: "check", id: "c-store", q: "Un pacchetto da 12.000 bit deve attraversare tre collegamenti da 1 Mbps, con due router in mezzo. Contando solo `L/R`, dopo quanto è arrivato tutto?", answer: 2, options: [
        ["12 ms", "È il tempo del primo tratto. Poi il router deve spingere fuori gli stessi bit da capo."],
        ["24 ms", "Hai contato i due router e dimenticato il mittente: anche lui deve spingere fuori i bit. I tratti sono tre."],
        ["36 ms", "12 ms per ognuno dei tre collegamenti: `3 · L/R`."]] },
    ],
    recap: ["I dati viaggiano a pacchetti di `L` bit, su collegamenti che ne accettano `R` al secondo.", "Un router riparte solo dopo aver ricevuto l'ultimo bit. Ogni collegamento costa `L/R`.", "Davanti a ogni uscita c'è una coda: un pacchetto alla volta, gli altri aspettano."],
    words: [["Host (end system)", "Un computer agli estremi della rete, dove girano le applicazioni."], ["Collegamento", "Il mezzo fisico fra due macchine vicine: fibra, rame, radio."], ["Velocità di trasmissione (R)", "Quanti bit al secondo si possono spingere in un collegamento."], ["Pacchetto (L)", "Un pezzo di dati con davanti l'indirizzo. La sua lunghezza si conta in bit."], ["Router", "La macchina che riceve un pacchetto e lo manda verso la destinazione."], ["Store-and-forward", "La regola per cui un pacchetto riparte solo quando è arrivato per intero."]],
  },
  {
    id: "1.4", n: "1.4", part: P1, title: "La rete che vorremmo", subtitle: "Tre modi diversi di non essere perfetti", pages: "1",
    open: `Se potessi ordinare una rete su misura, che cosa chiederesti? Probabilmente questo: sposta **quanti dati voglio**, **all'istante**, **senza perderne nemmeno uno**. Il libro comincia da qui, e dice subito che non si può: prima ancora dei soldi, lo vietano le leggi della fisica. Le reti vere si allontanano da quel sogno in tre modi diversi. Confonderli costa caro, perché ognuno ha la sua cura.`,
    blocks: [
      { type: "text", ref: "1.4", title: "Tre limiti, tre parole", body: `• **Ritardo** (*delay*): quanto tempo passa fra quando un dato parte e quando arriva.
• **Perdita** (*loss*): alcuni pacchetti non arrivano proprio.
• **Throughput**: quanti dati al secondo passano da un capo all'altro. In italiano si usa la parola inglese.

Non sono tre gradi della stessa cosa. Una rete può avere un ritardo enorme e un throughput enorme insieme: un furgone pieno di hard disk ci mette ore ad arrivare, ma quando arriva scarica più dati di quanti la tua linea di casa ne porti in un anno. Un'altra può rispondere in un lampo, e lasciar passare pochissimo.` },
      { type: "scene", id: "quattro", title: "La stessa foto, su quattro reti", intro: "Premi Rivedi e guarda i quattro telefoni insieme. Il tempo è quello vero.", caption: "La foto è divisa in 24 pezzi. La quarta rete non rispedisce quello che perde: a rimediare ci pensa TCP, nel capitolo 3." },
      { type: "text", title: "Perché tenerli separati", body: `Il secondo telefono e il terzo sono tutti e due «lenti», ma all'opposto. Uno non mostra niente, e poi mostra tutto. L'altro comincia subito e non finisce mai. Una linea più larga guarisce solo il terzo. Per il secondo bisogna accorciare la strada, per il quarto togliere la ressa.

Le prossime pagine prendono prima ritardo e perdita, che sono parenti, poi il throughput. Il libro la prende con filosofia: è un guaio per chi usa le reti, ma se fossero perfette non ci sarebbe un corso per studiarle.` },
      { type: "check", id: "c-limiti", q: "In videochiamata l'immagine è nitida e non salta mai. Però vi interrompete di continuo, perché ognuno sente l'altro dopo un po'. Quale dei tre limiti è?", answer: 1, options: [
        ["Il throughput", "Se arrivassero pochi bit al secondo l'immagine sarebbe sgranata, o si fermerebbe. Qui è nitida."],
        ["Il ritardo", "I dati arrivano tutti, e abbastanza al secondo. Arrivano tardi. Una linea più larga non cambierebbe niente."],
        ["La perdita", "Con le perdite si vedono macchie e si sentono buchi. Una conversazione che si accavalla è un'altra cosa."]] },
      { type: "work", body: "Quando un utente scrive «il sito è lento», chiedigli che cosa vede. Schermo vuoto, e poi tutto insieme: ritardo. Immagini che si riempiono dall'alto in basso: throughput. Va, si blocca, riparte: perdita, con TCP che rispedisce. Sono tre indagini diverse, e la prima domanda te ne risparmia due." },
    ],
    recap: ["La rete ideale sposta quanto vuoi, subito e senza perdite. Nessuna rete vera lo fa.", "Ritardo, perdita e throughput sono tre limiti indipendenti: si può essere messi male in uno e bene negli altri.", "Hanno cure diverse, quindi prima di curare bisogna sapere quale dei tre è."],
    words: [["Ritardo (delay)", "Il tempo che un dato impiega ad arrivare."], ["Perdita (loss)", "I pacchetti che entrano nella rete e non ne escono."], ["Throughput", "Quanti bit al secondo passano da un capo all'altro della rete."]],
  },
];
