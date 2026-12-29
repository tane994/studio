// «When Good Statements Go Bad»: chiave doppia, chiave esterna inesistente, valore non ammesso, data nel formato sbagliato
import { useState } from "react";
import { About, Anatomy, C, Console, Stats, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Glow, Label, Scene } from "kit";
import { Cord, Cross, Sheet, Tag, lay } from "objects";
import { Barrier, Food, INK, Leaf } from "./draw.jsx";
import { BOOK, MYSQL, PSQL, SUSAN, WILLIAM, eats, people } from "./data.js";

// ---- la chiave doppia ------------------------------------------------------------------------------------------------------------------
const NEW = {
  uno: ["Charles, con il numero 1", ["1", "Charles", "Fulton", "1968-01-15"], true], dopo: ["Charles, senza numero", ["3", "Charles", "Fulton", "1968-01-15"], false], gemello: ["Un altro William, senza numero", ["3", "William", "Turner", "1972-05-27"], false],
};
const COLS = ["person_id", "fname", "lname", "birth_date"], HAVE = people([WILLIAM, SUSAN], COLS);
export const enter = (k) => (HAVE.rows.some((r) => r[0] === NEW[k][1][0]) ? null : [...HAVE.rows, NEW[k][1]]);
const DOUBLE = { uno: "Il numero 1 è già di William. Il server guarda la chiave prima di scrivere, e la riga non entra.", dopo: "Il numero lo dà il server, e i numeri del server non si ripetono. Charles entra.", gemello: "**Entra.** Stesso nome, stessa data di nascita, numero diverso: per il database sono due persone. La chiave primaria garantisce che le righe siano diverse, non che lo siano le persone." };
function Double() {
  const [k, setK] = useState("uno"), s = useStepper(1, { ms: 900 }), r = enter(k), v = NEW[k][1], hand = NEW[k][2], done = s.t >= 1, q = v.slice(1);
  return (
    <>
      <Toggle label="Chi arriva" value={k} onChange={(x) => { setK(x); s.restart(); }} options={Object.entries(NEW).map(([id, a]) => [id, a[0]])} />
      <Scene h={(w) => (w < 700 ? 300 : 178)} min={0} label={r ? "La riga entra con il numero 3" : "La riga viene fermata: il numero 1 c'è già"}>
        {(w) => {
          const n = w < 700, names = n ? [0, 1, 2] : [0, 1, 2, 3], rows = done && r ? r : [...HAVE.rows, ["", "", "", ""]], at = lay({ name: "person", cols: names.map((i) => HAVE.cols[i]), rows: rows.map((x) => names.map((i) => x[i])), x: n ? (w - 290) / 2 : w - 470, y: n ? 160 : 34, w: n ? 290 : 450 });
          const bx = n ? w / 2 + 24 : w - 640, by = n ? 128 : 146, x0 = n ? 62 : 74, x1 = n ? bx - 62 : bx - 80, go = r ? 1.4 : 1, x = lerp(x0, x1, clamp(ease(s.t) * go)), text = `${hand ? "1, " : ""}${v[1]}`;
          return <><Barrier x={bx} y={by} w={n ? 92 : 116} h={76} color={r ? C.ok : C.bad} up={r ? ease(clamp(s.t * 2)) : 0} sign={n ? undefined : "pk_person"} /><Sheet at={at} color={INK.person} row={(i) => done && (r ? i === 2 && C.ok : i === 0 && C.bad)} cell={(i, j) => done && !r && !i && !j && C.bad} />{!(done && r) && <Tag x={x} y={by - 22} text={text} color={done ? C.bad : "#e6edf3"} />}{done && !r && <Cross x={x} y={by - 54} r={8} />}</>;
        }}
      </Scene>
      <Console {...PSQL} lines={[{ ask: `INSERT INTO person (${hand ? "person_id, " : ""}fname, lname, birth_date)\nVALUES (${[...(hand ? ["1"] : []), ...q.map((x) => `'${x}'`)].join(", ")});` }, r ? { out: "INSERT 0 1" } : { err: `ERROR:  duplicate key value violates unique constraint "pk_person"\nDETAIL:  Key (person_id)=(1) already exists.` }]} min={5} />
      <About title={r ? "Accettata" : "Chiave doppia"} text={DOUBLE[k]} h={84} />
    </>
  );
}

// ---- madre e figlia -------------------------------------------------------------------------------------------------------------------------
export const orphan = (engine, mother) => ({ ok: mother || engine === "MyISAM", orphan: !mother && engine === "MyISAM" });
const E1452 = "ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails (`bank`.`favorite_food`, CONSTRAINT `fk_fav_food_person_id` FOREIGN KEY (`person_id`) REFERENCES `person` (`person_id`))";
function Orphan() {
  const [mother, setMother] = useState(false), [engine, setEngine] = useState("InnoDB"), r = orphan(engine, mother);
  return (
    <>
      <Toggle label="La persona 999" value={mother} onChange={setMother} options={[[false, "Non esiste"], [true, "Inserita prima"]]} />
      <Toggle label="Il motore delle due tabelle" value={engine} onChange={setEngine} options={[["InnoDB", "InnoDB"], ["MyISAM", "MyISAM"]]} />
      <Scene h={(w) => (w < 640 ? 396 : 236)} label={r.orphan ? "La lasagna entra senza una persona" : r.ok ? "La lasagna entra, la persona 999 esiste" : "La lasagna viene fermata"}>
        {(w) => {
          const n = w < 640, p = lay({ name: "person", cols: [{ name: "person_id", key: "pk" }, { name: "fname" }], rows: [["1", "William"], ["2", "Susan"], mother ? ["999", "Nora"] : ["", ""]], x: n ? 6 : 12, y: n ? 28 : 36, w: 196 }), f = lay({ ...eats([["1", "pizza"], ["1", "cookies"], ["1", "nachos"], r.ok ? ["999", "lasagna"] : ["", ""]], "fk"), x: n ? w - 216 : w - 226, y: n ? 226 : 36, w: 206 });
          const bx = n ? 70 : w / 2 - 44, by = n ? 330 : 210, a = n ? [p.x + 98, p.end + 2] : [p.x + p.w, p.row(2)[1]], b = n ? [f.x, f.row(3)[1]] : [f.x, f.row(3)[1]];
          return (
            <>
              <Label x={p.x + 96} y={p.y - 8} anchor="start" color="#9ec8ff" bold>madre</Label><Label x={f.x + 150} y={f.y + 16} anchor="start" color="#f7c876" bold>figlia</Label>
              <Barrier x={bx} y={by} h={78} w={n ? 88 : 128} off={engine === "MyISAM"} up={r.ok ? 1 : 0} color={r.ok ? C.ok : C.bad} />
              {r.ok && !r.orphan && <Cord a={a} b={b} sag={n ? 20 : 34} color={C.ok} on />}
              <Sheet at={p} color={INK.person} row={(i) => i === 2 && mother && C.ok} /><Sheet at={f} color={INK.food} row={(i) => i === 3 && r.ok && (r.orphan ? C.bad : C.ok)} />
              {!r.ok && <><Tag x={n ? 62 : bx - 62} y={by - (n ? 104 : 24)} text="999, lasagna" color={C.bad} /><Food name="lasagna" x={n ? 62 : bx - 62} y={by - (n ? 134 : 72)} r={n ? 15 : 19} /></>}
              {engine === "MyISAM" && <Label x={bx} y={by + 20}>non collegata</Label>}
            </>
          );
        }}
      </Scene>
      <Console {...MYSQL} lines={[...(mother ? [{ ask: "INSERT INTO person (person_id, fname) VALUES (999, 'Nora');" }, { out: "Query OK, 1 row affected (0.00 sec)" }] : []), { ask: "INSERT INTO favorite_food (person_id, food)\nVALUES (999, 'lasagna');" }, r.ok ? { out: "Query OK, 1 row affected (0.00 sec)" } : { err: E1452.replace(": a foreign", ":\n        a foreign").replace(" FOREIGN", "\n        FOREIGN") }]} min={6} />
      <About title={r.orphan ? "Entra, ma è orfana" : r.ok ? "Prima la madre, poi la figlia" : "Fermata"} text={r.orphan ? "MyISAM legge la chiave esterna quando crei la tabella, non dice niente, e poi **non la controlla**. La lasagna piace a una persona che non c'è." : r.ok ? "La persona 999 esiste, quindi la riga figlia ha a chi puntare." : "Il server cerca 999 nella tabella madre, non lo trova e rifiuta la riga figlia."} h={84} />
    </>
  );
}

// ---- leggere un messaggio -------------------------------------------------------------------------------------------------------------------------
const OUT = {
  libro: ["MySQL: la Z", [[["ERROR "], ["1265", "n"], [" ("], ["01000", "s"], ["): "], ["Data truncated", "m"]], [["for column "], ["'gender'", "c"], [" "], ["at row 1", "r"]]], {
    n: ["Il numero dell'errore", "È di MySQL e solo suo. Cercandolo trovi la pagina giusta della documentazione."],
    s: ["Il codice standard", "Cinque caratteri, uguali in tutti i database che seguono lo standard. Si chiama **SQLSTATE**. `01` all'inizio vorrebbe dire «avviso»: MySQL qui lo tratta come un errore."],
    m: ["Il messaggio", "«Dati troncati». È fuorviante: nessuno ha tagliato niente. Vuol dire che Z non è fra i valori dell'enum."],
    c: ["La colonna", "**La parte più utile.** Se il messaggio è oscuro, comincia da qui: qualcosa non va con il valore di `gender`."],
    r: ["La riga", "La prima fra quelle che l'istruzione stava scrivendo. Conta quando ne inserisci cento insieme."] }],
  pg: ["PostgreSQL: la Z", [[["ERROR:  "], ["23514", "s"], [": new row for relation "], ["\"person\"", "t"]], [["violates "], ["check constraint", "m"], [" "], ["\"person_gender_check\"", "c"]], [["DETAIL:  "], ["Failing row contains (1, William, Turner, Z, …).", "d"]]], {
    s: ["Il codice standard", "`23` vuol dire «vincolo violato», `514` che è un check. psql lo mostra solo se glielo chiedi con `\\set VERBOSITY verbose`. Nel codice invece arriva sempre."],
    t: ["La tabella", "PostgreSQL chiama *relation* le tabelle, come Codd."],
    m: ["Che tipo di regola", "Un check, una chiave, un null vietato. Qui il messaggio è molto più chiaro di quello di MySQL."],
    c: ["Il nome del vincolo", "È quello scelto da te, oppure dal server se non l'hai scelto. Ecco perché conviene dare nomi che si capiscono."],
    d: ["Il dettaglio", "La riga intera che non è entrata, compresa la Z. Comodo, ma attento a non mostrarlo agli utenti: dentro ci sono i dati."] }],
};
function Message() {
  const [k, setK] = useState("libro");
  return <><Toggle label="Chi risponde" value={k} onChange={setK} options={Object.entries(OUT).map(([id, o]) => [id, o[0]])} /><Anatomy key={k} caption={OUT[k][0]} lines={OUT[k][1]} about={OUT[k][2]} start="m" /></>;
}

// ---- le date: un testo e un formato --------------------------------------------------------------------------------------------------------------------
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"], MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const RE = { "%Y": "(\\d{4})", "%m": "(\\d{1,2})", "%d": "(\\d{1,2})", "%b": "([A-Za-z]{3})" }, pieces = (f) => f.match(/%[a-zA-Z]/g);
export function parse(text, fmt) {
  const m = new RegExp(`^${fmt.replace(/%[Ymdb]/g, (x) => RE[x])}$`).exec(text); if (!m) return null;
  const g = {}; pieces(fmt).forEach((p, i) => { g[p] = m[i + 1]; });
  const mo = g["%b"] ? MON.indexOf(g["%b"].toUpperCase()) + 1 : +g["%m"], d = +g["%d"], y = +g["%Y"];
  return mo >= 1 && mo <= 12 && d >= 1 && d <= new Date(Date.UTC(y, mo, 0)).getUTCDate() ? { y, mo, d } : null;
}
export const auto = (text, server) => parse(text, "%Y-%m-%d") || (server === "pg" ? parse(text, "%b-%d-%Y") || parse(text, "%m/%d/%Y") : null);
const FMT = { niente: ["Nessun formato"], nome: ["%b-%d-%Y", "Mon-DD-YYYY"], gma: ["%d/%m/%Y", "DD/MM/YYYY"], mga: ["%m/%d/%Y", "MM/DD/YYYY"] }, WORD = { "%Y": "anno", "%m": "mese", "%d": "giorno", "%b": "mese" }, TONE = { "%Y": C.server, "%m": C.cache, "%b": C.cache, "%d": C.client };
export const read = (text, k, server) => (k === "niente" ? auto(text, server) : parse(text, FMT[k][0]));
// I messaggi di to_date, presi da PostgreSQL 19
const PGERR = (text, k) => `ERROR:  ${k === "nome" ? `invalid value "${text}" for "Mon"` : text[0] === "D" ? `invalid value "DE" for "${k === "gma" ? "DD" : "MM"}"` : `date/time field value out of range: "${text}"`}`;
function Dates() {
  const [text, setText] = useState("DEC-21-1980"), [k, setK] = useState("niente"), [server, setServer] = useState("mysql"), r = read(text, k, server), my = server === "mysql", iso = r && `${r.y}-${String(r.mo).padStart(2, "0")}-${String(r.d).padStart(2, "0")}`;
  const f = k === "niente" ? (r && !my ? (["%Y-%m-%d", "%b-%d-%Y", "%m/%d/%Y"].find((x) => parse(text, x))) : "%Y-%m-%d") : FMT[k][0], parts = text.split(/[-/]/), marks = pieces(f), amb = text === "03/04/1980";
  const sql = k === "niente" ? `'${text}'` : my ? `str_to_date('${text}', '${FMT[k][0]}')` : `to_date('${text}', '${FMT[k][1]}')`;
  const err = my ? (k === "niente" ? `ERROR 1292 (22007): Incorrect date value: '${text}' for column 'birth_date' at row 1` : `ERROR 1411 (HY000): Incorrect datetime value: '${text}' for function str_to_date`) : k === "niente" ? `ERROR:  date/time field value out of range: "${text}"` : PGERR(text, k);
  return (
    <>
      <Toggle label="Il testo che arriva" value={text} onChange={setText} options={["DEC-21-1980", "1980-12-21", "21/12/1980", "03/04/1980"].map((x) => [x, x])} />
      <Toggle label="Il formato dichiarato" value={k} onChange={setK} options={[["niente", "Nessuno"], ["nome", my ? FMT.nome[0] : FMT.nome[1]], ["gma", my ? FMT.gma[0] : FMT.gma[1]], ["mga", my ? FMT.mga[0] : FMT.mga[1]]]} />
      <Toggle label="Il server" value={server} onChange={setServer} options={[["mysql", "MySQL 8"], ["pg", "PostgreSQL 19"]]} />
      <Scene h={(w) => (w < 560 ? 292 : 178)} label={r ? `La data diventa ${r.d} ${MESI[r.mo - 1]} ${r.y}` : "Il testo non corrisponde al formato"}>
        {(w) => {
          const n = w < 560, W = n ? w : w * 0.62, x = (i) => W * (0.2 + i * 0.3), lx = n ? w / 2 : w * 0.82, ly = n ? 224 : 90;
          return <><Label x={8} y={18} anchor="start" color="#9aa5b1">il testo</Label><Label x={8} y={144} anchor="start" color="#9aa5b1">{k === "niente" ? "come lo legge" : "il formato"}</Label>{parts.map((p, i) => <g key={i}><Cord a={[x(i), 58]} b={[x(i), 100]} sag={0} color={r ? TONE[marks[i]] : C.bad} dim={!r} /><Tag x={x(i)} y={46} text={p} color={r ? TONE[marks[i]] : C.bad} /><Tag x={x(i)} y={112} text={WORD[marks[i]]} color={TONE[marks[i]]} /></g>)}<g>{r && <Glow x={lx} y={ly} r={90} color={amb ? C.cache : C.ok} opacity={0.4} />}<Leaf x={lx} y={ly} w={100} month={r && MESI[r.mo - 1]} day={r && String(r.d)} year={r && String(r.y)} bad={!r} /></g></>;
        }}
      </Scene>
      <Console {...(my ? MYSQL : PSQL)} lines={[{ ask: `UPDATE person\nSET birth_date = ${sql}\nWHERE person_id = 1;` }, r ? { out: my ? "Query OK, 1 row affected (0.00 sec)\nRows matched: 1  Changed: 1  Warnings: 0" : "UPDATE 1" } : { err }]} min={6} />
      <About title={r ? `${r.d} ${MESI[r.mo - 1]} ${r.y}` : "Non è una data, per il server"} text={!r ? (k === "niente" ? (my ? "Senza un formato, MySQL si aspetta anno, mese, giorno." : "PostgreSQL ha provato a leggerlo come mese, giorno, anno. Il mese 21 non esiste.") : "I pezzi del testo non corrispondono a quelli del formato.") : amb ? (k === "niente" ? "PostgreSQL ha **deciso da solo**: con l'impostazione di partenza, all'americana, il primo numero è il mese. Chi ha scritto 3 aprile non lo saprà mai." : "Lo stesso testo può essere il 3 aprile o il 4 marzo. Nessuno dei due dà errore: **l'unica differenza è il formato che hai scritto tu**.") : k === "niente" && !my && text !== "1980-12-21" ? "PostgreSQL riconosce anche il nome del mese in inglese, e qui non può sbagliarsi. MySQL invece rifiuta." : `Nel database finisce ${iso}. Il testo di partenza non resta da nessuna parte.`} h={84} />
    </>
  );
}

export const scenes = { doppia: Double, orfana: Orphan, messaggio: Message, calendario: Dates };
const all = (k, s) => ["DEC-21-1980", "1980-12-21", "21/12/1980", "03/04/1980"].map((t) => { const r = read(t, k, s); return r && [r.y, r.mo, r.d].join("-"); });
export const checks = [
  { name: "libro, p. 36: Charles con il numero 1 viene rifiutato, un gemello con un altro numero no", got: () => [enter("uno"), enter("gemello").length], want: [null, 3] },
  { name: "libro, p. 36: la figlia senza madre; MyISAM la lascia passare", got: () => [orphan("InnoDB", false).ok, orphan("InnoDB", true).ok, orphan("MyISAM", false).orphan], want: [false, true, true] },
  { name: "libro, p. 37: senza formato errore, con %b-%d-%Y 21 dicembre 1980", got: () => [read("DEC-21-1980", "niente", "mysql"), read("DEC-21-1980", "nome", "mysql")], want: [null, { y: 1980, mo: 12, d: 21 }] },
  { name: "MySQL 8.0, senza formato", got: () => all("niente", "mysql"), want: [null, "1980-12-21", null, null] },
  { name: "PostgreSQL 19, senza formato", got: () => all("niente", "pg"), want: ["1980-12-21", "1980-12-21", null, "1980-3-4"] },
  { name: "con i formati, uguali sui due server", got: () => ["nome", "gma", "mga"].map((k) => all(k, "pg")), want: [["1980-12-21", null, null, null], [null, null, "1980-12-21", "1980-4-3"], [null, null, null, "1980-3-4"]] },
];

const P = "When Good Statements Go Bad", FK = "https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html", FM = "https://www.postgresql.org/docs/current/functions-formatting.html";
const DAY = [["%a", "giorno della settimana, corto: Sun, Mon", "Dy"], ["%b", "nome del mese, corto: Jan, Feb", "Mon"], ["%c", "numero del mese, 0..12", "FMMM"], ["%d", "giorno del mese, 00..31", "DD"], ["%f", "microsecondi, 000000..999999", "US"], ["%H", "ora su 24, 00..23", "HH24"], ["%h", "ora su 12, 01..12", "HH12"], ["%i", "minuti, 00..59", "MI"], ["%j", "giorno dell'anno, 001..366", "DDD"], ["%M", "nome del mese, intero", "Month"], ["%m", "numero del mese", "MM"], ["%p", "AM o PM", "AM"], ["%s", "secondi, 00..59", "SS"], ["%W", "giorno della settimana, intero", "Day"], ["%w", "giorno della settimana, 0 = domenica", "D (1 = domenica)"], ["%Y", "anno, quattro cifre", "YYYY"]];
export const lessons = [
  {
    id: "doppia", n: "16", part: P, title: "Quando il server dice di no", subtitle: "Il primo errore: una chiave doppia", pages: "36",
    open: `Finora l'autore ha mostrato quasi solo istruzioni riuscite. Ma le regole che abbiamo messo nelle tabelle servono proprio quando qualcosa va storto. Da qui in avanti si sbaglia apposta, quattro volte, per vedere **chi se ne accorge e che cosa risponde**. Un errore letto adesso, con calma, è uno in meno da capire alle due di notte.`,
    blocks: [
      { type: "text", ref: "bad", title: "Quattro modi di sbagliare", body: `Quando inserisci o cambi dati puoi urtare contro una chiave primaria, una chiave esterna, i valori ammessi in una colonna, o il formato di una data. In tutti e quattro i casi l'istruzione è scritta bene. Sono i dati che non rispettano la definizione della tabella.` },
      { type: "text", ref: "dup", title: "La chiave doppia", body: `Arriva Charles Fulton. Chi scrive l'insert si mette a dare i numeri da solo, scavalcando il server, e sceglie l'1. Ma l'1 è di William.` },
      { type: "scene", id: "doppia", title: "Tre persone alla sbarra", intro: "Prova tutti e tre. L'ultimo è quello strano.", caption: "Messaggi di PostgreSQL 19. In MySQL: `ERROR 1062 (23000): Duplicate entry '1' for key …`." },
      { type: "work", body: "Se nel tuo sistema due iscritti con la stessa email sono un errore, **dillo al database**: `UNIQUE (email)`. Controllare prima con una select non basta, per lo stesso motivo del numero più alto più uno. Lascia provare l'insert, e quando torna il codice `23505` rispondi 409, «esiste già»." },
      { type: "check", id: "c-doppia", q: "Nella tabella compaiono due righe identiche per la stessa cliente, con `person_id` diversi. Di chi è la colpa?", answer: 1, options: [
        ["Del vincolo di chiave primaria, che non ha funzionato", "Ha funzionato: i due numeri sono diversi. Non gli è mai stato chiesto di guardare i nomi."],
        ["Del progetto: manca una regola su che cosa rende unica una persona", "Una chiave inventata rende uniche le righe. Che cosa renda unica una persona, per esempio l'email, va detto a parte."],
        ["Di nessuno, i duplicati sono inevitabili", "Quelli per dati scritti in modo diverso sì. Quelli con la stessa email si possono impedire."]] },
    ],
    recap: ["Un insert con una chiave già usata viene rifiutato.", "La chiave primaria rende uniche le righe, non le persone.", "Se un altro dato deve essere unico, serve un vincolo in più."],
    words: [["Chiave doppia (duplicate key)", "L'errore di quando una chiave primaria esiste già."]],
  },
  {
    id: "orfana", n: "17", part: P, title: "Una lasagna per nessuno", subtitle: "Una chiave esterna che non esiste", pages: "36–37",
    open: `Alla persona 999 piace la lasagna. Ma chi è la persona 999? Nella tabella ci sono William e Susan, l'1 e il 2. La riga è scritta bene, il numero è un numero, il cibo è un cibo. **Punta soltanto verso qualcuno che non c'è.** È l'errore per cui abbiamo messo la chiave esterna.`,
    blocks: [
      { type: "text", ref: "orphan", title: "Madre e figlia", body: `Fra due tabelle collegate c'è un rapporto preciso. \`favorite_food\` dipende da \`person\` per una parte dei suoi dati. Per questo si chiama **figlia** (*child*), e \`person\` è la **madre** (*parent*).

La conseguenza è una regola sull'ordine. Quando inserisci in tutte e due, **la riga madre viene prima**. Quando cancelli è il contrario, come hai visto con William.` },
      { type: "scene", id: "orfana", title: "La figlia chiede: c'è mia madre?", intro: "Inserisci prima la persona 999. Poi toglila, e cambia motore.", caption: "Provato su MySQL 8.0. PostgreSQL ha un motore solo, e la controlla sempre." },
      { type: "text", title: "Il motore conta", body: `In MySQL ogni tabella vive dentro uno **storage engine**, il pezzo di programma che la scrive sul disco. Ce n'è più di uno, e il libro avverte: la chiave esterna viene controllata solo se le tabelle usano **InnoDB**. Dei motori parla il capitolo 12.` },
      { type: "today", body: `Dal 2010, con MySQL 5.5, InnoDB è il motore predefinito: se non scrivi niente, la chiave esterna funziona. La [documentazione di oggi](${FK}) aggiunge un secondo motore che la controlla, NDB, usato nei cluster.` },
      { type: "check", id: "c-orfana", q: "Un file da importare contiene ordini e clienti mescolati. L'importazione si ferma con «is not present in table customer». Che cosa fai?", answer: 2, options: [
        ["Tolgo la chiave esterna e importo tutto", "Funziona, e forse ti porti dentro ordini senza cliente. A rimetterla te ne accorgi: il server rifiuta finché ci sono."],
        ["Ripeto l'importazione finché passa", "Le righe arrivano sempre nello stesso ordine, e l'errore pure."],
        ["Importo prima i clienti, poi gli ordini", "Prima le madri, poi le figlie. Se l'errore resta, c'è un ordine di un cliente che davvero non esiste, ed è una cosa da sapere."]] },
    ],
    recap: ["La tabella che punta è la figlia, quella puntata è la madre.", "Si inserisce prima la madre, si cancella prima la figlia.", "In MySQL la chiave esterna vale solo con un motore che la controlla. InnoDB lo fa."],
    words: [["Figlia (child)", "La tabella che contiene la chiave esterna."], ["Madre (parent)", "La tabella a cui la chiave esterna punta."], ["Storage engine", "In MySQL, il programma che conserva le righe di una tabella."]],
  },
  {
    id: "valori", n: "18", part: P, title: "Leggere un errore a pezzi", subtitle: "Un valore non ammesso", pages: "37",
    open: `Terzo sbaglio: qualcuno mette Z nel genere di William. L'abbiamo già fatto davanti alla sbarra, e sappiamo che non passa. Questa volta guardiamo la **risposta**. L'autore stesso la trova confusa, e ha ragione: parla di dati «troncati», e nessuno ha troncato niente.`,
    blocks: [
      { type: "text", ref: "values", title: "Confuso, ma non inutile", body: `MySQL risponde \`Data truncated for column 'gender' at row 1\`. Non dice «Z non è ammessa». Però dice **quale colonna**, e di solito basta quello per capire. Un messaggio di errore non si legge come una frase, si legge a pezzi.` },
      { type: "scene", id: "messaggio", title: "Anatomia di un errore", intro: "Tocca le parti colorate. Poi guarda come lo dice PostgreSQL.", caption: "Lo stesso sbaglio, `UPDATE person SET gender = 'Z' WHERE person_id = 1`, con un enum in MySQL e un check in PostgreSQL." },
      { type: "text", title: "Cinque codici da riconoscere", body: `Il testo del messaggio cambia da un server all'altro, e da una versione all'altra. Il codice no. In PostgreSQL gli sbagli di questo capitolo sono:

| Codice | Che cosa è successo |
|---|---|
| 23505 | una chiave doppia |
| 23503 | una chiave esterna senza la sua madre, o una madre con ancora delle figlie |
| 23514 | un check non rispettato |
| 23502 | un null dove è vietato |
| 22001 | un testo troppo lungo per la colonna |` },
      { type: "work", body: "Nel codice confronta il codice, mai il testo: `if (err.code === '23505')`. E traduci. All'utente serve «questa email è già registrata», non il nome di un vincolo. Il messaggio originale va nei log." },
      { type: "check", id: "c-valori", q: "Un errore dice `new row for relation \"position\" violates check constraint \"shares_positive\"`. Che cosa controlli per primo?", answer: 0, options: [
        ["Il valore di `shares` che stavo scrivendo", "Il nome del vincolo ti ha già detto la colonna e la regola. Mancava solo il numero, e di solito sta nel DETAIL."],
        ["I permessi sulla tabella", "Un problema di permessi ha un altro codice e un altro messaggio."],
        ["Se la tabella `position` esiste", "Esiste, altrimenti il server non saprebbe che regola è stata violata."]] },
    ],
    recap: ["Un valore fuori elenco viene rifiutato, da un enum o da un check.", "In un errore cerca la colonna o il nome del vincolo.", "Nel codice usa il codice dell'errore, non il testo."],
    words: [["SQLSTATE", "Il codice di cinque caratteri che accompagna ogni errore SQL."]],
  },
  {
    id: "date", n: "19", part: P, title: "Tre aprile o quattro marzo?", subtitle: "Le date scritte in un altro formato", pages: "37–38",
    open: `Ultimo sbaglio, e il più comune. Le date arrivano come testo, da un modulo o da un file, e ognuno le scrive a modo suo. Il server ne capisce una forma sola di sicuro: anno, mese, giorno. Con le altre può dare errore, e sarebbe la cosa migliore. Oppure può **capire un altro giorno e stare zitto**.`,
    blocks: [
      { type: "text", ref: "dates", title: "Dire come va letta", body: `L'autore prova a scrivere \`'DEC-21-1980'\` e MySQL rifiuta. La soluzione è non sperare: si dichiara il **formato** (*format string*) con cui leggere il testo. In MySQL la funzione è \`str_to_date\`, e il formato è \`'%b-%d-%Y'\`: nome del mese, trattino, giorno, trattino, anno.

Adesso il server accetta. E William, commenta l'autore, è diventato di colpo otto anni più giovane.` },
      { type: "scene", id: "calendario", title: "Lo stesso testo, letto in modi diversi", intro: "Parti da DEC-21-1980 e trova il formato giusto. Poi passa a 03/04/1980.", caption: "Provato su MySQL 8.0 e PostgreSQL 19. In PostgreSQL la funzione è `to_date`." },
      { type: "text", title: "I segni del formato", body: `Molti server scrivono i formati come \`YYYY-MM-DD\`. MySQL usa invece un segno di percentuale e una lettera. Maiuscole e minuscole contano: \`%M\` è il nome del mese, \`%m\` il numero, e i minuti sono \`%i\`. Non serve impararli, serve sapere che ci sono.

| MySQL | Che cosa indica | PostgreSQL |
|---|---|---|
${DAY.map(([a, b, c]) => `| \`${a}\` | ${b} | \`${c}\` |`).join("\n")}` },
      { type: "today", body: `La seconda colonna viene dal libro. La terza l'ho aggiunta io dalla [documentazione di PostgreSQL](${FM}), dove i formati servono a \`to_date\` e a \`to_char\`.` },
      { type: "rule", body: "Una data in un formato qualsiasi va letta dichiarando il formato. E quando la scrivi tu, scrivila sempre anno-mese-giorno." },
      { type: "check", id: "c-date", q: "Importi un file con date come 03/04/1980 e 21/12/1980. PostgreSQL si ferma alla seconda. La prima è entrata bene?", answer: 1, options: [
        ["Sì, se fosse sbagliata avrebbe dato errore", "L'errore arriva solo quando il «mese» è maggiore di 12. Con i giorni dall'1 al 12 lo scambio non si vede."],
        ["No, probabilmente è diventata il 4 marzo", "La seconda ti dice che il file è scritto giorno/mese. Quindi la prima era il 3 aprile, ed è entrata come 4 marzo. Meno male che c'era un 21."],
        ["Dipende dalla lingua del computer di chi legge", "Dipende da un'impostazione del server, `DateStyle`. Chi legge vede una data già sbagliata."]] },
    ],
    recap: ["Senza un formato, scrivi le date anno-mese-giorno.", "`str_to_date` in MySQL e `to_date` in PostgreSQL leggono un testo con il formato che dichiari.", "Una data letta male spesso non dà errore."],
    words: [["Formato (format string)", "La descrizione dei pezzi di una data: `%d/%m/%Y`."]],
  },
];
