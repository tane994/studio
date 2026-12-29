// «Table Creation»: dal foglio bianco al progetto delle due tabelle
import { useState } from "react";
import { About, C, Stats, Story, Toggle, Trace, clamp, ease, lerp } from "base";
import { Glow, Label, Scene } from "kit";
import { Bubble, Check, Cross, Page, Person, Sheet, Tag, lay } from "objects";
import { Blueprint, Food, INK, Slot, plan } from "./draw.jsx";
import { FIRST, FOODS, SECOND, row } from "./data.js";

// ---- i tipi: chi lascia passare che cosa -------------------------------------------------------------------------------------
const real = (v) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v); if (!m) return false; const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[3]; };
export const TYPES = {
  smallint: ["da −32.768 a 32.767", (v) => /^-?\d+$/.test(v) && +v >= -32768 && +v <= 32767],
  "varchar(20)": ["fino a 20 caratteri", (v) => v.length <= 20, 20],
  "char(1)": ["un carattere", (v) => v.length <= 1, 1],
  date: ["AAAA-MM-GG", real],
};
export const accepted = (v) => Object.keys(TYPES).filter((t) => TYPES[t][1](v));
const TRY = {
  "1972-05-27": "Una data. Passa dallo sportello `date`, ma anche da `varchar(20)`: per lui sono dieci caratteri qualsiasi.",
  "1972-02-30": "Il 30 febbraio non esiste, e `date` lo sa. `varchar(20)` invece lo prende senza dire niente.",
  Boston: "Un testo corto. Entra solo in `varchar(20)`.",
  M: "Un carattere solo. Entra in `char(1)`, e anche in `varchar(20)`, che accetta tutto quello che sta sotto i venti.",
  "70000": "È un numero, ma troppo grande per `smallint`. In `varchar(20)` entra come testo, e un testo non si somma.",
};
function Types() {
  const [v, setV] = useState("1972-05-27"), ok = accepted(v);
  return (
    <>
      <Toggle label="Il valore che arriva" value={v} onChange={setV} options={Object.keys(TRY).map((k) => [k, k])} />
      <Scene h={(w) => (w < 700 ? 316 : 200)} label={`${v} passa da: ${ok.join(", ")}`}>
        {(w) => {
          const s = w < 700, cols = s ? 2 : 4, gap = s ? 18 : 22, sw = Math.min(196, (w - 12 - gap * (cols - 1)) / cols), x0 = (w - sw * cols - gap * (cols - 1)) / 2;
          return <><Tag x={w / 2} y={22} text={v} color="#e6edf3" />{Object.entries(TYPES).map(([t, [hint, , digits]], i) => <Slot key={t} x={x0 + (i % cols) * (sw + gap)} y={(s ? 60 : 70) + Math.floor(i / cols) * 126} w={sw} type={t} hint={hint} digits={digits} state={ok.includes(t) ? "ok" : "no"} />)}</>;
        }}
      </Scene>
      <About title={`Passa da ${ok.length === 1 ? "uno sportello" : `${ok.length} sportelli`} su 4`} text={TRY[v]} h={58} />
    </>
  );
}

// ---- tabella 2-7: la prima stesura ---------------------------------------------------------------------------------------------
const WHY = [
  ["name, varchar(40)", "Testo di lunghezza variabile: chi si chiama Ann Lee occupa sette caratteri, chi ha tre nomi molti di più. Fino a 40 va bene tutto."],
  ["gender, char(1)", "Un carattere solo. Nella terza colonna c'è una nota: sono ammessi solo M e F. Per ora è una nota sulla carta, e **nessuno la fa rispettare**."],
  ["birth_date, date", "Giorno, mese e anno. L'ora di nascita non serve a nessuno, quindi il tipo `date` basta."],
  ["address, varchar(100)", "Tutto l'indirizzo in un testo, scritto come viene."],
  ["favorite_foods, varchar(200)", "Un elenco, in un testo: *pizza, cookies, nachos*. Come il nome e l'indirizzo, è **testo libero**: ci si può scrivere quello che si vuole."],
];
const FORM = [["Name", "William Turner"], ["Gender", "M"], ["Birth date", "27 May 1972"], ["Address", "1225 Tremont St., Boston, MA"], ["Favorite foods", "pizza, cookies, nachos"]];
function First() {
  const [i, setI] = useState(4);
  return (
    <>
      <Scene h={(w) => (w < 720 ? 430 : 236)} label="A sinistra il questionario di William Turner, a destra il progetto della tabella person">
        {(w) => {
          const s = w < 720, pw = s ? Math.min(w - 16, 330) : 316, bw = s ? w - 12 : 440, at = plan({ x: s ? 6 : w - bw - 14, y: s ? 244 : 22, name: "person", rows: FIRST.map((r, k) => row(r, { mark: k === i && C.cache })), w: bw, wide: true });
          return <><Page x={s ? w / 2 : 20 + pw / 2} y={s ? 114 : 112} w={pw} h={212} head="Chi sei?" lines={FORM.flatMap(([a, b]) => [a.toLowerCase(), `  ${b}`])} size={13} tones={{}} foot={<rect x={(s ? w / 2 - pw / 2 : 20) + 5} y={(s ? 12 : 10) + 19 + i * 36} width={pw - 10} height={36} rx={4} fill={C.cache} opacity={0.3} />} /><Blueprint at={at} choose={setI} /></>;
        }}
      </Scene>
      <div className="controls" role="group" aria-label="La colonna">{FIRST.map(([n], k) => <button key={n} className="btn" aria-pressed={i === k} onClick={() => setI(k)}>{n}</button>)}</div>
      <About title={WHY[i][0]} text={WHY[i][1]} h={84} />
    </>
  );
}

// ---- tabelle 2-8 e 2-9: la seconda stesura, un difetto alla volta ----------------------------------------------------------------
const TOLD = [
  "La prima stesura, cinque colonne. Adesso si rilegge cercando due cose: colonne che contengono **più informazioni**, e righe che si potrebbero **confondere**.",
  "`name` è composta: dentro ci sono un nome e un cognome. Diventa **due colonne**.",
  "Due persone possono avere lo stesso nome, lo stesso genere e la stessa data di nascita. Nessuna colonna garantisce che una riga sia unica. Si aggiunge un numero: `person_id`, la **chiave primaria**.",
  "Anche `address` è composta: via, città, stato o provincia, paese, codice postale. Diventa **cinque colonne**.",
  "`favorite_foods` è un elenco, con zero, uno o più cibi. Non diventa più colonne: esce, e diventa **un'altra tabella**. Il `person_id` che si porta dietro dice di chi è ogni cibo.",
];
const by = (names) => SECOND.filter((r) => names.includes(r[0]));
export const DRAFT = [
  FIRST,
  [...by(["first_name", "last_name"]), ...FIRST.slice(1)],
  [...by(["person_id", "first_name", "last_name"]), ...FIRST.slice(1)],
  [...SECOND, FIRST[4]],
  SECOND,
];
const OLD = [null, ["name"], [], ["address"], ["favorite_foods"]];
function Refine() {
  return (
    <Story frames={TOLD} ms={1300}>
      {(t, i) => {
        const f = i ? t - i + 1 : 1, half = f < 0.45, now = DRAFT[half ? i - 1 : i], before = i ? DRAFT[i - 1].map((r) => r[0]) : [];
        const rows = now.map((r) => row(r, half ? { mark: OLD[i].includes(r[0]) && C.bad } : { mark: i > 0 && !before.includes(r[0]) && C.ok }));
        return (
          <Scene h={(w) => (w < 700 ? 500 : 346)} label={`Il progetto dopo il passo ${i}: ${rows.length} colonne`}>
            {(w) => {
              const s = w < 700, bw = s ? w - 12 : 420, a = plan({ x: s ? 6 : 12, y: 12, name: "person", rows, w: bw, wide: true }), out = i === 4 && !half ? ease(clamp((f - 0.45) / 0.55)) : 0;
              const b = plan({ x: s ? 6 : lerp(180, w - 372, out), y: s ? lerp(300, 372, out) : lerp(190, 60, out), name: "favorite_food", rows: FOODS.map((r) => row(r, { mark: out < 1 && C.ok })), w: s ? w - 12 : 360 });
              return <><Blueprint at={a} />{out > 0 && <><Blueprint at={b} opacity={0.35 + 0.65 * out} />{out === 1 && !s && <><path d={`M${a.x + bw} ${a.row(0)}C${a.x + bw + 46} ${a.row(0)} ${b.x - 46} ${b.row(0)} ${b.x} ${b.row(0)}`} stroke={C.ok} strokeWidth={2.6} fill="none" strokeDasharray="6 4" /><Label x={b.x + 180} y={b.end + 24}>lo stesso person_id, in due tabelle</Label></>}</>}</>;
            }}
          </Scene>
        );
      }}
    </Story>
  );
}

// ---- «How Much Is Enough?» -----------------------------------------------------------------------------------------------------------
const SAID = ["pasta", "spaghetti", "pasta"];
export const likes = (free) => (free ? SAID.filter((x) => x === "pasta").length : SAID.length);
function Enough() {
  const [free, setFree] = useState(true);
  return (
    <>
      <Toggle label="Come si raccoglie il cibo preferito" value={free} onChange={setFree} options={[[true, "Ognuno scrive quello che vuole", "la tabella di prima"], [false, "Si sceglie da un elenco", "una tabella in più, food"]]} />
      <Scene h={(w) => (w < 700 ? (free ? 380 : 514) : 250)} floor={224} label={free ? "Tre persone scrivono pasta, spaghetti, pasta" : "Tre persone scelgono pasta dall'elenco"}>
        {(w) => {
          const s = w < 700, step = s ? (w - 20) / 3 : 142, X = (k) => (s ? 10 + step * (k + 0.5) : 76 + k * step);
          const f = lay({ name: "favorite_food", cols: [{ name: "person_id", key: "pk" }, { name: free ? "food" : "food_id", key: free ? "pk" : "fk" }], rows: SAID.map((x, k) => [String(k + 1), free ? x : "1"]), x: s ? 14 : w - 420, y: s ? 246 : 26, pad: 7 });
          const l = lay({ name: "food", cols: [{ name: "food_id", key: "pk" }, { name: "food_name" }], rows: [["1", "pasta"], ["2", "pizza"], ["3", "nachos"]], x: s ? 14 : w - 192, y: s ? 386 : 26, pad: 7 });
          return (
            <>
              {SAID.map((x, k) => <g key={k}><Person x={X(k)} y={218} h={116} shirt={["#3d6ea8", "#7c5cc4", "#2f7d5d"][k]} hair={["#2b1d12", "#6a2f1d", "#cfd6de"][k]} long={k === 1} armR={36} /><Food name={free ? x : "pasta"} x={X(k) + (s ? 30 : 42)} y={152} r={13} /><Bubble x={X(k) + 4} y={98} side={k === 2 && s ? -1 : 1} gap={-34} lines={free ? x : "la 1"} color={free && k === 1 ? "#ffd9d6" : "#f6f8fa"} /></g>)}
              <Sheet at={f} color={INK.food} cell={(r, c) => c === 1 && (free ? (r === 1 ? C.bad : C.ok) : C.server)} />{!free && <Sheet at={l} color={C.server} row={(r) => r === 0 && C.server} />}
            </>
          );
        }}
      </Scene>
      <Stats items={[[`${likes(free)} su 3`, "amano la pasta, secondo il conteggio", likes(free) === 3 ? C.ok : C.bad], [free ? "sì" : "no", "resta la parola che ha scritto la persona"]]} />
      <Trace>{free ? "SELECT count(*) FROM favorite_food WHERE food = 'pasta';" : "SELECT count(*) FROM favorite_food WHERE food_id = 1;"}</Trace>
    </>
  );
}

export const scenes = { sportelli: Types, stesura: First, rifinire: Refine, pasta: Enough };
export const checks = [
  { name: "PostgreSQL 19: chi accetta 1972-05-27", got: () => accepted("1972-05-27"), want: ["varchar(20)", "date"] },
  { name: "PostgreSQL 19: 70000 non sta in smallint", got: () => accepted("70000"), want: ["varchar(20)"] },
  { name: "PostgreSQL 19: 30 febbraio", got: () => accepted("1972-02-30"), want: ["varchar(20)"] },
  { name: "M: varchar e char(1)", got: () => accepted("M"), want: ["varchar(20)", "char(1)"] },
  { name: "libro, p. 25: cinque colonne nella prima stesura", got: () => DRAFT[0].length, want: 5 },
  { name: "libro, p. 26: dieci colonne nella seconda, più due", got: () => [DRAFT[4].length, FOODS.length], want: [10, 2] },
  { name: "pasta: due su tre, poi tre su tre", got: () => [likes(true), likes(false)], want: [2, 3] },
];

const P0 = "Table Creation", DONT = "https://wiki.postgresql.org/wiki/Don't_Do_This";
export const lessons = [
  {
    id: "inizio", n: "", part: P0, title: "Prima di cominciare", subtitle: "Di che cosa parla il capitolo, e i quattro tipi che dà per noti", pages: "25",
    open: `Nel capitolo 1 le tabelle c'erano già: le hai lette, collegate, interrogate. Ma **qualcuno le aveva fatte**. Adesso tocca a te. Si parte da un'idea vaga, «voglio tenere traccia di alcune persone e di che cosa mangiano», e si arriva a due tabelle vere, piene di dati. Poi si prova a romperle apposta, perché è lì che si capisce a che cosa servono i vincoli.`,
    blocks: [
      { type: "text", ref: "creation", title: "Il giro completo", body: `Il capitolo segue una tabella dalla nascita:

1. la **disegni** sulla carta;
2. la **rifinisci**, finché ogni cosa sta in un posto solo;
3. la **crei** con \`CREATE TABLE\`;
4. la **riempi**, la correggi, cancelli qualcosa;
5. provi a scriverci cose sbagliate, e guardi **chi ti ferma**.

Alla fine c'è la banca completa, undici tabelle, che ti accompagna per il resto del libro.` },
      { type: "text", title: "Un tipo è uno sportello", body: `Ogni colonna ha un **tipo**: dice che cosa può starci dentro. Pensalo come uno sportello con una fessura della forma giusta. In questo capitolo ne bastano quattro: \`smallint\` per i numeri interi piccoli, \`varchar(n)\` per un testo lungo al massimo *n*, \`char(n)\` per un testo di lunghezza fissa, \`date\` per una data senza ora.` },
      { type: "scene", id: "sportelli", title: "Che cosa passa da dove", intro: "Scegli un valore e guarda quali sportelli lo accettano.", caption: "Il comportamento è quello di PostgreSQL 19. In MySQL `smallint` può essere `unsigned`, senza segno: allora va da 0 a 65.535." },
      { type: "text", title: "Il tipo è il primo controllo", body: `\`varchar(20)\` ha accettato **tutto**, 30 febbraio compreso. È il motivo per non usare il testo quando esiste un tipo più preciso: una data scritta in una colonna di testo è una data che nessuno ha controllato.

Vale anche al contrario: non serve più precisione di quella che userai. Se di un'attività ti interessa solo quanto è durata, il libro consiglia una colonna \`time\`, e non due colonne con data e ora di inizio e di fine da sottrarre ogni volta.` },
      { type: "today", body: `Il libro sceglie \`varchar(20)\` quasi per ogni testo. In PostgreSQL la [guida della comunità](${DONT}) consiglia di non mettere un limite per abitudine: \`text\` occupa lo stesso spazio, e un limite scelto a caso prima o poi rifiuta un cognome vero. Sconsiglia anche \`char(n)\`. Qui teniamo i tipi del libro, così ritrovi le sue tabelle.` },
      { type: "check", id: "c-tipi", q: "Devi salvare il numero di telefono dei clienti. Che tipo scegli?", answer: 1, options: [
        ["Un intero: è fatto di cifre", "Lo zero iniziale sparirebbe, e il + del prefisso non entrerebbe. Con un telefono non si fanno conti."],
        ["Un testo", "È un'etichetta, non una quantità. La domanda da farsi è: ha senso sommarlo? Se no, di solito è testo."],
        ["`char(10)`, perché i numeri hanno dieci cifre", "Non tutti, e non in tutti i paesi. La lunghezza fissa va bene solo quando è fissa davvero."]] },
    ],
    recap: ["Una tabella nasce sulla carta, poi diventa un'istruzione, poi si riempie.", "Il tipo di una colonna è il primo controllo sui dati. Più è preciso, più errori ferma.", "Un testo accetta quasi tutto, anche quello che non dovrebbe."],
    words: [["Tipo di dato (data type)", "Che cosa può contenere una colonna: numeri, testi, date."], ["varchar(n)", "Testo di lunghezza variabile, fino a n caratteri."], ["char(n)", "Testo di lunghezza fissa. Se è più corto si riempie di spazi."]],
  },
  {
    id: "stesura", n: "1", part: P0, title: "Che cosa vuoi sapere di una persona", subtitle: "Primo passo: il disegno", pages: "25",
    open: `Hai i tipi, e hai un'idea: una tabella con delle persone. La tentazione è aprire l'editor e scrivere subito \`CREATE TABLE\`. Il libro invece parte dalla carta, con un **brainstorming**: per ora non importa se le colonne sono giuste, importa non dimenticare niente. A correggere si pensa dopo, e correggere un foglio non costa nulla.`,
    blocks: [
      { type: "text", ref: "design", title: "Un elenco, poi un tipo accanto a ogni voce", body: `Che cosa descrive una persona? L'autore ne scrive cinque: nome, genere, data di nascita, indirizzo, cibi preferiti. L'elenco non è completo, ma basta per cominciare.

Il secondo giro è dare a ogni voce **un nome di colonna e un tipo**, e annotare i valori ammessi quando sono pochi.` },
      { type: "scene", id: "stesura", fig: "T2-7", title: "Dal questionario al progetto", intro: "Tocca una colonna e guarda da quale risposta viene.", caption: "Il questionario è di William Turner, la prima persona che finirà in questa tabella." },
      { type: "text", title: "Funziona, ma non è finita", body: `Questa tabella si potrebbe creare così com'è, e il server non avrebbe niente da ridire. Il problema viene dopo, quando vorrai **chiederle** qualcosa. Chi abita a Boston? A chi piacciono i nachos? Tutte e due le risposte sono lì, ma sepolte dentro un testo.` },
      { type: "check", id: "c-stesura", q: "In questa prima stesura, chi impedisce di scrivere `X` nella colonna `gender`?", answer: 2, options: [
        ["Il tipo `char(1)`", "Il tipo controlla che sia un carattere, e X lo è."],
        ["La nota «M, F» nella terza colonna", "È scritta sul progetto. Nel database non è ancora arrivato niente."],
        ["Nessuno, per ora", "Il progetto dice che cosa vuoi. Per farlo rispettare serve un vincolo, e lo aggiungeremo fra poco."]] },
    ],
    recap: ["Si comincia elencando le informazioni, senza preoccuparsi della forma.", "Poi ogni voce riceve un nome, un tipo e, se sono pochi, i valori ammessi."],
    words: [["Testo libero (free-form)", "Una colonna in cui si può scrivere qualsiasi cosa, senza una struttura."]],
  },
  {
    id: "rifinire", n: "2", part: P0, title: "Quattro difetti in cinque colonne", subtitle: "Secondo passo: rifinire", pages: "26–27",
    open: `La prima stesura ha cinque colonne e sembra ragionevole. Però nel capitolo 1 c'era una regola, la **normalizzazione**: niente doppioni, a parte le chiavi esterne, e niente colonne composte, cioè con più informazioni dentro. Riletta con quella regola in mano, questa tabella ha un difetto quasi in ogni riga. Li sistemiamo uno alla volta.`,
    blocks: [
      { type: "text", ref: "refine", title: "Due domande da fare a ogni colonna", body: `La prima: **contiene una cosa sola?** Se ne contiene un numero fisso, come nome e cognome, si divide in più colonne. Se ne contiene un elenco, che può essere vuoto o lungo, serve un'altra tabella.

La seconda riguarda le righe: **se due sono uguali in tutto, come le distinguo?**` },
      { type: "scene", id: "rifinire", fig: ["T2-8", "T2-9"], title: "Da una tabella a due", intro: "Vai avanti un passo alla volta. In rosso quello che non va, in verde quello che lo sostituisce.", caption: "Nel libro `person_id` è `smallint unsigned`: in MySQL vuol dire senza numeri negativi. PostgreSQL non ha tipi senza segno. Sul progetto P segna le colonne della chiave primaria, F quelle della chiave esterna." },
      { type: "text", title: "Perché i cibi non diventano colonne", body: `Si poteva fare \`food1\`, \`food2\`, \`food3\`. Ma chi ne ha quattro non ci sta, chi ne ha uno lascia buchi, e per sapere a chi piace la pizza bisogna guardare in tre colonne. **Un elenco si allunga verso il basso, non verso destra**: una riga per ogni cibo.

Nella tabella nuova la chiave primaria è fatta dalle due colonne insieme, \`person_id\` e \`food\`. E \`person_id\` ha anche un secondo lavoro: è una chiave esterna verso \`person\`.` },
      { type: "rule", body: "Un numero fisso di parti diventa più colonne. Un elenco diventa un'altra tabella." },
      { type: "check", id: "c-rifinire", q: "In un'app gli articoli hanno una colonna `tags`, con dentro `react, sql, css`. Come la rifinisci?", answer: 0, options: [
        ["Una tabella `article_tag`, con una riga per ogni coppia articolo e tag", "È un elenco di lunghezza variabile, come i cibi. Così «tutti gli articoli su sql» è un confronto fra valori uguali."],
        ["Tre colonne: `tag1`, `tag2`, `tag3`", "Al quarto tag la tabella va cambiata, e ogni ricerca deve guardare in tre posti."],
        ["Va bene così, si cerca con `LIKE '%sql%'`", "Troverebbe anche `mysql` e `nosql`. Ed è la ricerca che l'indice aiuta meno."]] },
    ],
    recap: ["Una colonna composta si divide: `name` in due, `address` in cinque.", "Se nessuna colonna rende unica una riga, si aggiunge un numero.", "Un elenco esce dalla tabella e si porta dietro la chiave di chi lo possiede."],
    words: [["Normalizzazione (normalization)", "Togliere doppioni e colonne composte, finché ogni informazione sta in un posto solo."], ["Colonna composta (compound column)", "Una colonna che contiene più informazioni insieme."]],
  },
  {
    id: "quanto", n: "3", part: P0, title: "Pasta o spaghetti?", subtitle: "Quando fermarsi", pages: "27",
    open: `Le tabelle adesso sono due, e ogni colonna dice una cosa sola. Sembra finita. Poi una persona scrive che ama la *pasta*, e un'altra gli *spaghetti*. **È lo stesso cibo o no?** Il database non lo sa: per lui sono due testi diversi. Il libro si ferma su questo in un riquadro, perché la risposta non è una regola. È una scelta.`,
    blocks: [
      { type: "text", ref: "enough", title: "Un passo in più, se serve", body: `Se vuoi evitare il problema, le persone non devono scrivere: devono **scegliere da un elenco**. L'elenco è una terza tabella, \`food\`, con \`food_id\` e \`food_name\`. In \`favorite_food\` al posto del testo resta una chiave esterna.` },
      { type: "scene", id: "pasta", title: "La stessa domanda a tre persone", intro: "Cambia il modo di raccogliere la risposta e guarda il conteggio.", caption: "La seconda persona ama gli spaghetti. Con l'elenco sceglie la voce più vicina." },
      { type: "text", title: "Che cosa si perde", body: `Con l'elenco il progetto è completamente normalizzato e il conteggio torna. Però la parola *spaghetti* non è scritta da nessuna parte: hai la voce dell'elenco, non quello che la persona voleva dire.

Se ti basta conservare la risposta così com'è, puoi lasciare la tabella com'era. **Dipende da che cosa ci farai**, e il libro va avanti con la versione semplice.` },
      { type: "work", body: "Nei moduli della tua app è la scelta fra un campo di testo e un menu. Se su quel campo un giorno vorrai filtrare, contare o fare un grafico, parti dal menu: ripulire dopo migliaia di risposte scritte a mano costa molto di più." },
      { type: "check", id: "c-quanto", q: "Un modulo ha il campo «Come ci hai conosciuto?». Ogni mese vuoi un grafico delle risposte, ma vuoi anche leggere quelle insolite. Che cosa fai?", answer: 1, options: [
        ["Solo testo libero: poi si raggruppa a mano", "Funziona con cinquanta risposte. Il grafico di ogni mese diventa mezza giornata di lavoro."],
        ["Un elenco con la voce «altro», e un testo libero accanto", "L'elenco serve a contare, il testo a non perdere quello che l'elenco non prevede. Sono due informazioni diverse, quindi due colonne."],
        ["Solo l'elenco, perché è più normalizzato", "Il grafico viene bene, ma le risposte insolite non le vedrai mai."]] },
    ],
    recap: ["Due parole per la stessa cosa sono, per il database, due cose.", "Un elenco da cui scegliere evita il problema, e costa una tabella in più.", "Quanto normalizzare dipende dalle domande che farai ai dati."],
    words: [["Tabella di riferimento (lookup table)", "Una tabella con le voci fra cui si può scegliere, come `food`."]],
  },
];
