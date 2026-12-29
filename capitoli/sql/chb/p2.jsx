// «Combination Insert/Update Statements», «Replacing the replace Command», «Ordered Updates and Deletes»
import { useState } from "react";
import { C, Code, Console, Slider, Stats, Story, Toggle, clamp, lerp } from "base";
import { Label, Scene } from "kit";
import { Person } from "objects";
import { Booth, Branch, FACES, LogRoll, Register, Say, Shredder, Sticky, regH, rollH } from "./draw.jsx";
import { BOOK, LOGIN, LOGS, NOTED, PSQL, VISITS, ask, reply } from "./bank.js";

const DAYS = ["2009-03-02", "2009-03-04", "2009-03-06", "2009-03-09", "2009-03-12"], IT = ["lunedì 2 marzo", "mercoledì 4 marzo", "venerdì 6 marzo", "lunedì 9 marzo", "giovedì 12 marzo"];
const CHARLES = { shirt: "#c26a2e", hair: "#3b2a1c" };
const HEAD = (d) => `INSERT INTO branch_usage\n  (branch_id, cust_id, last_visited_on)\nVALUES (1, 5, '${d}')`;
export const PLAIN = (d) => `${HEAD(d)};`;
const COLS = ["branch_id", "cust_id", "last_visited_on"], AT = [0.15, 0.41, 0.76];

// ---- la seconda visita -----------------------------------------------------------------------------------------------------------------------------------------------------
export const plain = (n) => { let db = VISITS(), r = null; for (let i = 0; i < n; i++) { r = ask(PLAIN(DAYS[i]), db); if (r.db) db = r.error ? db : r.db; } return { rows: ask("SELECT * FROM branch_usage", db).rows, error: r?.error?.code || null }; };
const Entry = ({ w, day, small }) => <><Branch x={small ? w * 0.32 : 110} y={152} w={small ? 140 : 164} name="Headquarters" /><Person x={small ? w * 0.78 : 256} y={154} h={82} {...CHARLES} armR={120} /><Label x={small ? w * 0.78 : 256} y={174} color="#fff">Frasier, cliente 5</Label><Label x={small ? w * 0.78 : 256} y={56} color={C.cache}>{day}</Label></>;
function Second() {
  const [n, setN] = useState(2), r = plain(n), prev = VISITS(n > 1 ? [["1", "5", DAYS[0]]] : []), bad = !!r.error, sql = PLAIN(DAYS[n - 1]);
  return (
    <>
      <Slider label="La visita" value={n} show={`numero ${n}, ${IT[n - 1]}`} min={1} max={3} onChange={setN} />
      <Scene h={(w) => (w < 700 ? 330 : 196)} label={bad ? "La riga nuova viene rifiutata" : "Una riga nuova"}>{(w) => { const small = w < 700, W = small ? Math.min(340, w - 16) : Math.min(360, w - 344), x = small ? (w - W) / 2 : w - W - 14; return <><Entry w={w} small={small} day={DAYS[n - 1]} /><Register x={x} y={small ? 196 : 30} w={W} title="branch_usage" cols={COLS} at={AT} n={2} rows={[[["1", "5", DAYS[0]], bad ? null : "nuova"], ...(bad ? [[["1", "5", DAYS[n - 1]], "no"]] : [])]} /></>; }}</Scene>
      <Console {...PSQL} lines={[{ ask: sql }, reply(sql, prev)]} />
      <Say>{bad ? "La coppia (1, 5) nel registro c'è già, e la chiave primaria ne ammette **una sola**. In MySQL l'errore è il 1062, *Duplicate entry '1-5'*. La data vecchia resta lì, sbagliata." : "Prima visita: la coppia (1, 5) non c'era, e la riga entra."}</Say>
    </>
  );
}

// ---- l'upsert ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
const SET = { data: ["last_visited_on = excluded.last_visited_on", "last_visited_on = new.last_visited_on"], conta: ["last_visited_on = excluded.last_visited_on,\n  visits = branch_usage.visits + 1", "last_visited_on = new.last_visited_on,\n  visits = visits + 1"] };
export const UP = { pg: (d, s = "data") => `${HEAD(d)}\nON CONFLICT (branch_id, cust_id)\nDO UPDATE SET ${SET[s][0]};`, my: (d, s = "data") => `${HEAD(d)} AS new\nON DUPLICATE KEY UPDATE\n  ${SET[s][1]};`, libro: (d) => `${HEAD(d)}\nON DUPLICATE KEY UPDATE\n  last_visited_on = '${d}';` };
export const upserts = (n, s) => { let db = VISITS([], s === "conta" ? ", visits int default 1" : ""); for (let i = 0; i < n; i++) db = ask(UP.pg(DAYS[i], s), db).db; return ask("SELECT * FROM branch_usage", db).rows; };
function Upsert() {
  const [n, setN] = useState(3), [k, setK] = useState("libro"), [s, setS] = useState("data"), rows = upserts(n, s), cnt = s === "conta", dial = cnt && k === "libro" ? "my" : k;
  return (
    <>
      <Slider label="Visite di Frasier fino a oggi" value={n} show={`${n}, ${IT[n - 1]}`} min={1} max={5} onChange={setN} />
      <Toggle label="Che cosa si aggiorna" value={s} onChange={setS} options={[["data", "la data"], ["conta", "la data e un contatore"]]} />
      <Toggle label="Scritto per" value={dial} onChange={setK} options={[...(cnt ? [] : [["libro", "MySQL, dal libro"]]), ["my", "MySQL di oggi"], ["pg", "PostgreSQL"]]} />
      <Scene h={(w) => (w < 700 ? 300 : 196)} label={`Una riga, ${rows[0].join(", ")}`}>{(w) => { const small = w < 700, W = small ? Math.min(360, w - 16) : Math.min(380, w - 344), x = small ? (w - W) / 2 : w - W - 14; return <><Entry w={w} small={small} day={DAYS[n - 1]} /><Register x={x} y={small ? 196 : 40} w={W} title="branch_usage" cols={cnt ? ["branch", "cust", "last_visited_on", "visits"] : COLS} at={cnt ? [0.12, 0.3, 0.58, 0.88] : AT} n={1} rows={[[rows[0], n === 1 ? "nuova" : "cambia"]]} /></>; }}</Scene>
      <Stats items={[[1, "riga nel registro", C.ok], [n - 1, n === 2 ? "volta in cui è cambiata" : "volte in cui è cambiata", C.cache], [n === 1 ? 1 : 2, "righe che dichiara MySQL", C.client]]} />
      <Code lang="sql" text={UP[dial](DAYS[n - 1], s)} label="La stessa istruzione, a ogni visita" on={dial === "pg" ? [3, 4, 5] : [3, 4, 5]} />
      <Say>{n === 1 ? "La coppia non c'è: succede un normale **insert**." : dial === "pg" ? "`excluded` è la riga che volevi inserire, quella **respinta**. `branch_usage` è quella che c'era già." : cnt ? "`new` è la riga che volevi inserire. `visits` senza niente davanti è il valore che c'era già: **si parte da quello**." : "La coppia c'è già: invece dell'errore, un **update** su quella riga. MySQL dichiara «2 rows affected», ma la riga è una: è il suo modo di dire che ha aggiornato."}</Say>
    </>
  );
}

// ---- in due nello stesso istante ----------------------------------------------------------------------------------------------------------------------------------------------------
const RACE = [
  "Frasier entra nella filiale 1 per la prima volta. Ritira un documento allo sportello A, e intanto la moglie versa **per suo conto** allo sportello B. Due programmi stanno per segnare la stessa visita.",
  "Lo sportello A chiede: c'è già la coppia (1, 5)? **No.**",
  "Un attimo dopo lo chiede anche B. A non ha ancora scritto niente, quindi la risposta è la stessa: **no.**",
  "A inserisce la riga. Tutto bene.",
  "Anche B inserisce, sicuro che la riga non ci sia. Ma nel frattempo c'è: **errore di chiave duplicata**.",
  "Con l'upsert nessuno chiede prima. A scrive, B scrive, e il controllo lo fa **il server, dentro la stessa istruzione**. Uno inserisce, l'altro aggiorna.",
];
function Race() {
  return (
    <Story frames={RACE} ms={1300}>
      {(t, i) => (
        <Scene h={(w) => (w < 620 ? 402 : 338)} label="Due sportelli e un registro">
          {(w) => {
            const small = w < 620, bw = small ? 124 : 140, G = 170, ax = small ? w * 0.24 : w * 0.2, bx = w - ax, W = Math.min(330, w - 16), rx = (w - W) / 2, ry = small ? 270 : 206;
            const said = (x, text, tone) => <g><rect x={x - 62} y={G + 10} width={124} height={26} rx={6} fill="#0f1720" stroke={tone} strokeWidth={1.6} /><text x={x} y={G + 28} textAnchor="middle" fontSize={13} fontWeight={700} fill={tone}>{text}</text></g>;
            const fly = (k, x) => { const f = clamp(t - k + 1); return f > 0 && f < 1 ? <rect x={lerp(x, w / 2, f) - 26} y={lerp(G - 44, ry + 60, f) - 9} width={52} height={18} rx={3} fill="#fffdf6" stroke={C.cache} strokeWidth={2} /> : null; };
            const rows = i === 5 ? [[["1", "5", DAYS[0]], "cambia"]] : t >= 4 ? [[["1", "5", DAYS[0]]], [["1", "5", DAYS[0]], "no"]] : t >= 3 ? [[["1", "5", DAYS[0]], "nuova"]] : [];
            return <><Booth x={ax} y={G} w={bw} name="sportello A" who={FACES[1]} tone={C.client} busy={i === 1 || i === 3 || i === 5} /><Booth x={bx} y={G} w={bw} name="sportello B" who={FACES[2]} tone={C.server} busy={i === 2 || i === 4 || i === 5} />
              {i === 5 ? <>{said(ax, "inserita", C.ok)}{said(bx, "aggiornata", C.cache)}</> : <>{i >= 3 ? said(ax, "inserita", C.ok) : i >= 1 ? said(ax, "non c'è", C.client) : null}{i >= 4 ? said(bx, "errore", C.bad) : i >= 2 ? said(bx, "non c'è", C.server) : null}</>}
              <Register x={rx} y={ry} w={W} title="branch_usage" cols={COLS} at={AT} n={2} rows={rows} />{fly(3, ax)}{fly(4, bx)}{fly(5, ax)}{fly(5, bx)}</>;
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- replace -------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const NOTES = [["vuole", "un mutuo"], ["parla", "francese"]];
// replace di MySQL: prima una delete, poi una insert. PostgreSQL non ce l'ha, quindi qui sono due istruzioni
export const REPL = `REPLACE INTO branch_usage\n  (branch_id, cust_id, last_visited_on)\nVALUES (1, 5, '2009-03-04');`;
export const swap = (k) => { const db = NOTED(), a = ask(k === "replace" ? `DELETE FROM branch_usage WHERE branch_id = 1 AND cust_id = 5; ${PLAIN(DAYS[1])}` : UP.pg(DAYS[1]), db).db; return { row: ask("SELECT * FROM branch_usage WHERE cust_id = 5", a).rows[0], notes: ask("SELECT note FROM branch_note WHERE cust_id = 5", a).rows.length }; };
function Replace() {
  const [k, setK] = useState("replace"), r = swap(k), rep = k === "replace", gone = 2 - r.notes;
  return (
    <>
      <Toggle label="Seconda visita di Frasier, con" value={k} onChange={setK} options={[["replace", "replace"], ["upsert", "on duplicate key update"]]} />
      <Scene h={(w) => (w < 700 ? 400 : 250)} label={`${r.notes} biglietti rimasti, visite ${r.row[3]}`}>{(w) => { const small = w < 700, W = small ? Math.min(360, w - 16) : Math.min(400, w - 250), x = small ? (w - W) / 2 : 16, sx = small ? w / 2 + 60 : w - 110, sy = small ? 356 : 200; return <><Register x={x} y={14} w={W} title="branch_usage" cols={["branch", "cust", "last_visited_on", "visits"]} at={[0.12, 0.3, 0.58, 0.88]} n={1} rows={[[r.row, rep ? "nuova" : "cambia"]]} />{NOTES.map((l, i) => <Sticky key={i} x={x + 10 + i * 146} y={130 + (i ? 0 : 8)} w={128} lines={l} tilt={i ? 3 : -3} gone={rep} />)}{small ? <Shredder x={sx} y={sy} w={124} n={rep ? 3 : 0} label={rep ? "1 riga, 2 biglietti" : "vuoto"} /> : <Shredder x={sx} y={sy} n={rep ? 3 : 0} label={rep ? "1 riga, 2 biglietti" : "vuoto"} />}</>; }}</Scene>
      <Stats items={[[gone, "biglietti persi", gone ? C.bad : C.ok], [r.row[3], "nel contatore, prima era 7", r.row[3] === "1" ? C.bad : C.client]]} />
      <Code lang="sql" text={rep ? REPL : UP.my(DAYS[1])} label="MySQL" on={rep ? [0] : [3, 4, 5]} />
      <Say>{rep ? "La riga vecchia **viene cancellata**, e una nuova prende il suo posto. Con lei se ne vanno i biglietti, per via di `on delete cascade`, e il contatore riparte da 1." : "La riga è **sempre la stessa**, con una casella cambiata. Quello che non hai nominato resta com'era, e i biglietti anche."}</Say>
    </>
  );
}

// ---- cancellare i più vecchi -------------------------------------------------------------------------------------------------------------------------------------------------------------
export const DEL = { my: (n) => `DELETE FROM login_history\nORDER BY login_date\nLIMIT ${n};`, pg: (n) => `DELETE FROM login_history\nWHERE (cust_id, login_date) IN\n  (SELECT cust_id, login_date\n   FROM login_history\n   ORDER BY login_date, cust_id\n   LIMIT ${n});` };
export const kept = (n) => ask("SELECT cust_id FROM login_history", ask(DEL.pg(n), LOGIN).db).rows.length;
const MON = ["gen", "feb", "mar", "apr"];
function Oldest() {
  const [n, setN] = useState(5), [k, setK] = useState("my"), left = kept(n);
  return (
    <>
      <Slider label="Quanti accessi togliere" value={n} show={`i ${n} più vecchi`} min={1} max={11} onChange={setN} />
      <Toggle label="Scritto per" value={k} onChange={setK} options={[["my", "MySQL"], ["pg", "PostgreSQL"]]} />
      <Scene h={(w) => (w < 560 ? rollH(12) + 14 : rollH(6) + 14)} label={`${n} accessi via, ${left} rimasti`}>{(w) => { const small = w < 560, W = small ? Math.min(250, w - 40) : Math.min(250, (w - 70) / 2), rows = LOGS.map(([c, d], i) => [`cliente ${c}, ${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`, i < n]); return small ? <LogRoll x={(w - W) / 2} y={6} w={W} rows={rows} /> : <><LogRoll x={w / 2 - W - 18} y={6} w={W} rows={rows.slice(0, 6)} /><LogRoll x={w / 2 + 18} y={6} w={W} rows={rows.slice(6)} /></>; }}</Scene>
      <Stats items={[[n, "righe cancellate", C.bad], [left, "righe rimaste", C.ok]]} />
      <Code lang="sql" text={DEL[k](n)} label="L'istruzione" on={k === "my" ? [1, 2] : [4, 5]} />
      <Say>{k === "my" ? "Si mettono in fila dalla data più vecchia, e se ne cancellano le prime. **Nessuna data scritta a mano.**" : "PostgreSQL non accetta `order by` e `limit` in una `delete`. La classifica si fa in una **subquery**, che dà le chiavi delle righe da togliere."}</Say>
    </>
  );
}

export const scenes = { seconda: Second, upsert: Upsert, corsa: Race, replace: Replace, rotolo: Oldest };
export const checks = [
  { name: "la prima e la seconda visita, con insert", got: () => [1, 2].map((n) => { const r = plain(n); return `${r.rows.length} ${r.error}`; }), want: ["1 null", "1 23505"] },
  { name: "cinque visite, con upsert", got: () => upserts(5, "conta").map((r) => r.join(" ")), want: ["1 5 2009-03-12 5"] },
  { name: "replace e upsert", got: () => ["replace", "upsert"].map((k) => { const r = swap(k); return `${r.notes} ${r.row.slice(2).join(" ")}`; }), want: ["0 2009-03-04 1", "2 2009-03-04 7"] },
  { name: "cinque accessi in meno", got: () => kept(5), want: 7 },
];

const P2 = "Inserire o aggiornare", P3 = "Cancellare in ordine";
export const lessons = [
  {
    id: "seconda", n: "8", part: P2, title: "La seconda visita", subtitle: "Combination Insert/Update Statements", pages: "279",
    open: `La banca vuole sapere quando ogni cliente è passato **l'ultima volta** in ogni filiale. Una tabella con tre colonne: filiale, cliente, data. Il cliente 5 viene lunedì, e si aggiunge una riga. Torna mercoledì, e una riga per lui c'è già. Che cosa scrivi adesso?`,
    blocks: [
      { type: "text", ref: "upsert", title: "Una riga per coppia", body: `La tabella si chiama \`branch_usage\`, e la sua chiave primaria è doppia: \`branch_id\` **insieme a** \`cust_id\`. Lo stesso cliente può stare in più filiali, e una filiale ha tanti clienti, ma la stessa coppia c'è una volta sola. È quello che vogliamo: interessa l'ultima visita, non l'elenco.` },
      { type: "scene", id: "seconda", title: "Tre visite in una settimana", intro: "Fai tornare il cliente 5. L'istruzione è sempre un semplice insert.", caption: "Nel libro la colonna ha anche l'ora. Qui basta il giorno." },
      { type: "text", title: "Due istruzioni, e una scelta", body: `Alla prima visita serve un \`insert\`. Dalla seconda in poi serve un \`update\` della data. Chi scrive il programma dovrebbe sapere **ogni volta** in quale dei due casi si trova. Si può chiedere prima alla tabella, con una \`select\`, e poi decidere. Funziona quasi sempre, e quel «quasi» ha una lezione sua, fra poco.` },
      { type: "check", id: "c-seconda", q: "Il cliente 5 va nella filiale 2. Il semplice `insert` di `(2, 5, …)` funziona?", answer: 1, options: [
        ["No: il cliente 5 c'è già", "C'è nella coppia (1, 5). Da solo il cliente non è la chiave."],
        ["Sì: la coppia (2, 5) è nuova", "La chiave è formata da due colonne, e si guardano insieme."],
        ["Sì, e cancella la riga della filiale 1", "Un `insert` non cancella niente."]] },
    ],
    recap: ["Una chiave primaria su due colonne vieta la stessa coppia, non lo stesso cliente.", "Se la riga c'è già, `insert` dà errore."],
  },
  {
    id: "upsert", n: "9", part: P2, title: "Inserisci, oppure aggiorna", subtitle: "Combination Insert/Update Statements", pages: "279–280",
    open: `Sarebbe comodo dire al database tutto insieme: segna questa visita, e se il cliente c'era già cambia solo la data. Senza chiedere prima, senza prendere l'errore e rimediare. È un bisogno così comune che ha un nome suo, metà *update* e metà *insert*.`,
    blocks: [
      { type: "text", ref: "upsert", title: "Se la chiave c'è già", body: `Si chiama **upsert**. In MySQL è un \`insert\` con una coda: \`ON DUPLICATE KEY UPDATE\`, seguito da quello che va cambiato. Se la riga è nuova la coda viene ignorata. Se la chiave è già presente, invece dell'errore parte l'aggiornamento.` },
      { type: "scene", id: "upsert", title: "Sempre la stessa istruzione", intro: "Sposta il cursore, poi prova il contatore e PostgreSQL.", caption: "Il contatore non è nel libro." },
      { type: "text", title: "Cento visite", body: `L'esempio del libro: la stessa istruzione lanciata cento volte. La prima aggiunge una riga, le altre novantanove cambiano la data. Alla fine la riga è una, e il programma non ha dovuto distinguere mai.` },
      { type: "today", body: `PostgreSQL ha l'upsert dalla versione 9.5, del 2016: \`ON CONFLICT (colonne) DO UPDATE\`. [Le colonne vanno dette](https://www.postgresql.org/docs/current/sql-insert.html), e devono avere un vincolo di unicità. \`DO NOTHING\` lascia tutto com'è.

In MySQL la riga nuova si chiamava con \`VALUES(colonna)\`. Oggi è [sconsigliato](https://dev.mysql.com/doc/refman/8.4/en/insert-on-duplicate.html): si dà un nome alla riga, \`AS new\`. Lo standard ha anche \`MERGE\`, più lungo e più generale.` },
      { type: "check", id: "c-upsert", q: "In PostgreSQL scrivi `ON CONFLICT (cust_id) DO UPDATE …` su questa tabella. Che cosa succede?", answer: 2, options: [
        ["Aggiorna tutte le righe del cliente", "Un conflitto è sempre con una riga precisa."],
        ["Aggiorna solo se il cliente è già stato in una filiale", "Per saperlo servirebbe un vincolo che renda unico `cust_id`. Non c'è."],
        ["Un errore: su `cust_id` da solo non c'è nessun vincolo", "La chiave è la coppia. Il conflitto va dichiarato sulle stesse colonne."]] },
    ],
    recap: ["Upsert: inserisce se la chiave è nuova, altrimenti aggiorna.", "MySQL: `ON DUPLICATE KEY UPDATE`. PostgreSQL: `ON CONFLICT (…) DO UPDATE`."],
    words: [["Upsert", "Un'istruzione sola che inserisce una riga, o la aggiorna se la sua chiave c'è già."], ["Excluded", "In PostgreSQL, la riga che volevi inserire e che ha trovato la chiave occupata."]],
  },
  {
    id: "corsa", n: "10", part: P2, title: "Fra la domanda e la risposta", subtitle: "Una lezione in più", pages: "279",
    open: `«Prima controllo se la riga c'è, poi decido.» È quello che farebbe chiunque, ed è la strada che il libro cita per prima, prima di dire che si può evitare. Da soli funziona sempre. Una banca però ha più di uno sportello, e un sito ha più di un visitatore.`,
    blocks: [
      { type: "text", ref: "upsert", title: "Due che chiedono insieme", body: `Fra la \`select\` che controlla e l'\`insert\` che scrive passa un momento, magari un millesimo di secondo. In quel momento un altro può fare la stessa domanda, e ricevere la stessa risposta. Tutti e due hanno ragione quando chiedono, e uno dei due ha torto quando scrive.` },
      { type: "scene", id: "corsa", title: "Due sportelli, una visita", intro: "Vai avanti un passo alla volta.", caption: "La storia è nostra. Il libro dice solo che l'upsert evita il controllo prima." },
      { type: "text", title: "Un'istruzione sola", body: `Con l'upsert il controllo e la scrittura sono **una cosa sola**, e in mezzo non ci può entrare nessuno. PostgreSQL lo [garantisce](https://www.postgresql.org/docs/current/sql-insert.html) anche con molte richieste insieme: o inserisce, o aggiorna.` },
      { type: "work", body: `Si chiama *race condition*, e in inglese lo schema sbagliato è *check then act*: controlla, poi agisci. In prova non si vede quasi mai, perché sei da solo. Compare in produzione, con due clic veloci sullo stesso tasto. La difesa vera è il **vincolo di unicità**: senza, i due sportelli avrebbero scritto due righe e nessuno se ne sarebbe accorto.` },
      { type: "check", id: "c-corsa", q: "Togli la chiave primaria da `branch_usage`, e lasci il controllo con la `select`. Nella storia dei due sportelli, che cosa succede?", answer: 0, options: [
        ["Due righe uguali, e nessun errore", "L'errore dava fastidio, ma proteggeva i dati."],
        ["Lo stesso errore", "L'errore lo dà il vincolo. Senza vincolo, non c'è."],
        ["La seconda riga sostituisce la prima", "Un `insert` non sostituisce mai niente da solo."]] },
    ],
    recap: ["Fra il controllo e la scrittura può passare qualcun altro.", "L'upsert fa le due cose in un'istruzione, e si appoggia al vincolo."],
    words: [["Race condition", "Quando il risultato dipende da chi arriva prima, e nessuno lo ha deciso."]],
  },
  {
    id: "replace", n: "11", part: P2, title: "Rifare la pagina da capo", subtitle: "Replacing the replace Command", pages: "280",
    open: `MySQL aveva una parola per fare la stessa cosa anche prima dell'upsert, fino alla versione 4.1: \`replace\`. C'è ancora, ed è più corta da scrivere. Sembra la stessa cosa, e sulla riga che guardi il risultato è quasi uguale. La differenza è in quello che succede intorno.`,
    blocks: [
      { type: "text", ref: "replace", title: "Prima cancella, poi inserisce", body: `\`REPLACE\` non aggiorna la riga che trova: **la cancella**, e poi ne inserisce una nuova. Se altre tabelle puntano a quella riga, con una chiave esterna e \`on delete cascade\`, la cancellazione si porta via anche le loro righe.` },
      { type: "scene", id: "replace", title: "Una riga con due biglietti attaccati", intro: "La stessa visita, scritta nei due modi.", caption: "La tabella dei biglietti e il contatore sono nostri." },
      { type: "text", title: "Anche senza cascata", body: `C'è un secondo effetto, che non ha bisogno di altre tabelle. Le colonne che non hai nominato [prendono il valore di partenza](https://dev.mysql.com/doc/refman/8.4/en/replace.html), perché la riga è nuova davvero. Con l'upsert restano com'erano. Per questo il libro consiglia l'upsert.` },
      { type: "check", id: "c-replace", q: "Quando `replace` e l'upsert lasciano la tabella identica?", answer: 1, options: [
        ["Sempre: la chiave è la stessa", "La chiave sì. Il resto della riga può cambiare, e le righe collegate possono sparire."],
        ["Quando nomini tutte le colonne, e nessuna tabella punta lì", "Allora la riga nuova è uguale a quella aggiornata, e non c'è niente da trascinare."],
        ["Mai", "Se la chiave è nuova sono tutti e due un semplice `insert`."]] },
    ],
    recap: ["`REPLACE` cancella e reinserisce: colonne non nominate e righe collegate si perdono.", "Meglio l'upsert."],
    words: [["On delete cascade", "La regola di una chiave esterna: se sparisce la riga a cui punto, sparisco anch'io."]],
  },
  {
    id: "vecchi", n: "12", part: P3, title: "I più vecchi per primi", subtitle: "Ordered Updates and Deletes", pages: "280",
    open: `La banca segna ogni accesso al sito: cliente, giorno, ora. La tabella cresce e basta, e ogni tanto va sfoltita. «Cancella i più vecchi» è facile da dire. Ma una \`where\` vuole una condizione, e tu la data non la sai: sai solo **quante** righe togliere.`,
    blocks: [
      { type: "text", ref: "ordered", title: "Una classifica dentro una delete", body: `In MySQL \`order by\` e \`limit\` si possono scrivere anche in un \`update\` e in una \`delete\`. Vuol dire: metti le righe in fila, e fermati dopo tante. È una query di classifica, ma chi è in classifica viene cambiato o cancellato.` },
      { type: "scene", id: "rotolo", title: "Dodici accessi", intro: "Scegli quanti toglierne. Poi guarda la versione di PostgreSQL.", caption: "Righe inventate. Nel libro la tabella ne ha 312, ed è fatta con un cross join." },
      { type: "text", title: "Come la riempie il libro", body: `Per avere dei dati di prova l'autore incrocia i 24 conti con i 13 clienti, e usa la data di apertura del conto per inventare gli accessi. 24 per 13 fa 312. È il \`cross join\` del capitolo 10, usato per **fabbricare righe**.` },
      { type: "today", body: `PostgreSQL non ha questa forma, e non è un gran problema: una subquery trova le chiavi, e la \`delete\` le usa. Se scrivi in MySQL ricorda che [vale su una tabella sola](https://dev.mysql.com/doc/refman/8.4/en/delete.html), non su più tabelle insieme.` },
      { type: "rule", body: `Prima di una \`delete\` con \`limit\`, lancia la **\`select\` con lo stesso ordine e lo stesso limite**. Quelle che vedi sono quelle che perdi.` },
      { type: "check", id: "c-vecchi", q: "In MySQL lanci `DELETE FROM login_history LIMIT 100`, senza `order by`. Che cosa cancella?", answer: 2, options: [
        ["Le cento righe più vecchie", "Nessuno gli ha detto di guardare la data."],
        ["Niente: senza `order by` è un errore", "È accettato. Per questo è pericoloso."],
        ["Cento righe qualsiasi", "Come in una `select`: senza ordine sceglie il server. Solo che qui le righe non tornano indietro."]] },
    ],
    recap: ["In MySQL `update` e `delete` accettano `order by` e `limit`.", "In PostgreSQL la classifica va in una subquery, che dà le chiavi."],
  },
];
