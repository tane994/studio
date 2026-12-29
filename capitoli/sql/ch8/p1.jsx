// «Grouping Concepts», «Aggregate Functions»
import { useState } from "react";
import { C, Code, Console, Slider, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { Blank, Coin, Heap, Jam, Outcome, Press, Say, Slot, TONE, Track, Voucher, trackH } from "./draw.jsx";
import { PSQL, ask, reply } from "./bank.js";
import { database } from "./sql.js";

const col = (sql, i = 0) => ask(sql).rows.map((r) => r[i]);
export const PRODUCTS = ["BUS", "CD", "CHK", "MM", "SAV", "SBL"];
const OPEN = col("SELECT open_emp_id FROM account ORDER BY account_id"), WHO = ["1", "10", "13", "16"], who = (v) => TONE[WHO.indexOf(v)];

// ---- 24 cedole, poi quattro caselle ---------------------------------------------------------------------------------------------------------------
const Q = { righe: ["Le righe come sono", "SELECT open_emp_id\nFROM account;"], gruppi: ["group by", "SELECT open_emp_id\nFROM account\nGROUP BY open_emp_id;"], conta: ["group by e count(*)", "SELECT open_emp_id, COUNT(*) how_many\nFROM account\nGROUP BY open_emp_id;"] };
export const rowsOf = (k) => ask(Q[k][1]).rows.length;
export function Piles({ w, y = 24, foot, items = OPEN, keys = WHO, tone = who, off = () => false, text = (v) => v, h = 128 }) {
  const per = w < 560 ? 2 : keys.length, gap = 18, sw = Math.min(150, (w - gap * (per - 1) - 12) / per), x0 = (w - per * sw - gap * (per - 1)) / 2, vw = 36, cols = Math.max(1, Math.floor((sw - 16) / (vw + 4)));
  return keys.map((k, i) => { const l = items.filter((v) => v === k), x = x0 + (i % per) * (sw + gap), Y = y + Math.floor(i / per) * (h + 52), m = (sw - cols * (vw + 4) + 4) / 2; return <Slot key={k} x={x} y={Y} w={sw} h={h} name={k} tone={tone(k)} off={off(k)} foot={foot?.(k, l)}>{l.map((v, j) => <Voucher key={j} x={x + m + (j % cols) * (vw + 4)} y={Y + 18 + Math.floor(j / cols) * 30} w={vw} text={text(v)} tone={tone(k)} />)}</Slot>; });
}
function Sorting() {
  const [k, setK] = useState("righe");
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={Object.entries(Q).map(([x, v]) => [x, v[0]])} />
      <Scene h={(w) => (w < 560 ? 372 : 196)} label={`${rowsOf(k)} righe`}>{(w) => { if (k !== "righe") return <Piles w={w} foot={(id, l) => (k === "conta" ? `${l.length} conti` : "una riga")} />; const per = w < 560 ? 6 : 12, s = Math.min(54, (w - 10) / per), x = (w - per * s) / 2; return OPEN.map((v, i) => <Voucher key={i} x={x + (i % per) * s + 4} y={(w < 560 ? 90 : 60) + Math.floor(i / per) * 44} w={s - 8} h={30} text={v} tone={who(v)} />); }}</Scene>
      <Code lang="sql" text={Q[k][1]} label="La query del libro" on={k === "righe" ? [] : k === "gruppi" ? [2] : [0, 2]} />
      <Say>{{ righe: "Ventiquattro righe, e ogni numero è l'impiegato che ha aperto il conto. Quanti ne ha aperti il 16? Tocca contare con il dito.", gruppi: "**Quattro righe**, una per casella. Le cedole ci sono ancora, ma dal risultato non si vedono più.", conta: "Le stesse caselle, e di ognuna **quante cedole contiene**: 8, 7, 3 e 6. Il 16 ne ha aperti sei." }[k]}</Say>
    </>
  );
}

// ---- where arriva prima dei gruppi ---------------------------------------------------------------------------------------------------------------------
const F = { where: "SELECT open_emp_id, COUNT(*) how_many\nFROM account\nWHERE COUNT(*) > 4\nGROUP BY open_emp_id;", having: "SELECT open_emp_id, COUNT(*) how_many\nFROM account\nGROUP BY open_emp_id\nHAVING COUNT(*) > 4;" };
export const filterRows = (k) => { const a = ask(F[k]); return a.error ? "errore" : a.rows.length; };
function Before() {
  const [k, setK] = useState("where"), bad = k === "where", stops = bad ? [["from", "24 righe"], ["where", "count di che cosa?", "bad"], ["group by", "mai arrivati", "off"], ["select", "", "off"]] : [["from", "24 righe"], ["group by", "4 gruppi"], ["having", "3 gruppi"], ["select", "3 righe"]];
  return (
    <>
      <Toggle label="Dove metti COUNT(*) > 4" value={k} onChange={setK} options={[["where", "In where"], ["having", "In having"]]} />
      <Scene h={trackH(4) + 14} label={bad ? "La query si ferma a where" : "Restano tre gruppi"}>{(w) => { const W = Math.min(430, w - 8); return <Track x={(w - W) / 2} y={8} w={W} stops={stops} />; }}</Scene>
      <Console {...PSQL} lines={[{ ask: F[k] }, reply(F[k])]} min={12} />
      <Say>{bad ? "La `where` lavora **una riga alla volta**, e a quel punto i gruppi non ci sono ancora. Il server non ha niente da contare." : "La `having` guarda le caselle **già piene**. Quella del 13 ha solo tre cedole, e la butta via intera."}</Say>
    </>
  );
}

// ---- cinque funzioni, lo stesso gruppo ---------------------------------------------------------------------------------------------------------------------
const FN = { MAX: "max", MIN: "min", AVG: "avg", SUM: "sum", COUNT: "count" }, CHK = "SELECT account_id, avail_balance FROM account WHERE product_cd = 'CHK' ORDER BY account_id";
export const five = Object.fromEntries(Object.keys(FN).map((f) => { const v = ask(`SELECT ${f}(${f === "COUNT" ? "*" : "avail_balance"}) FROM account WHERE product_cd = 'CHK'`).rows[0][0]; return [f, f === "COUNT" ? v : (+v).toFixed(2)]; }));
const bal = col(CHK, 1);
function Functions() {
  const [f, setF] = useState("MAX"), hit = (v) => (f === "MAX" || f === "MIN" ? (+v).toFixed(2) === five[f] : true);
  return (
    <>
      <Toggle label="La funzione" value={f} onChange={setF} options={Object.entries(FN).map(([k, v]) => [k, `${v}()`])} />
      <Scene h={(w) => (w < 560 ? 404 : 344)} label={`${FN[f]} dà ${five[f]}`}>{(w) => { const per = w < 560 ? 3 : 5, s = Math.min(112, (w - 6) / per), x = (w - per * s) / 2, R = Math.ceil(10 / per); return <>{bal.map((v, i) => <Voucher key={i} x={x + (i % per) * s + 5} y={12 + Math.floor(i / per) * 36} w={s - 10} h={28} text={v} on={hit(v) && (f === "MAX" || f === "MIN")} dim={!hit(v)} />)}<path d={`M${w / 2} ${14 + R * 36}v18m-7 -7l7 7l7 -7`} stroke="#7d8896" strokeWidth={2.6} fill="none" /><Press x={w / 2} y={R * 36 + 178} w={170} name={`${FN[f]}()`} /><Outcome x={w / 2} y={R * 36 + 218} w={150} text={five[f]} /></>; }}</Scene>
      <Say>{{ MAX: "Il saldo **più alto**. Una cedola vince, le altre nove non contano.", MIN: "Il saldo **più basso**.", AVG: "La **media**: la somma divisa per quanti sono. Otto conti su dieci stanno sotto: a tirarla su sono i due più ricchi.", SUM: "La **somma** di tutti e dieci.", COUNT: "**Quanti** sono. Dei saldi non gli importa niente." }[f]}</Say>
    </>
  );
}

// ---- un gruppo solo, o uno per prodotto ------------------------------------------------------------------------------------------------------------------------
const G = {
  uno: ["Un gruppo solo", "SELECT MAX(avail_balance) max_b, MIN(avail_balance) min_b,\n  COUNT(*) num\nFROM account;"],
  misto: ["Aggiungo product_cd", "SELECT product_cd, MAX(avail_balance) max_b, MIN(avail_balance) min_b,\n  COUNT(*) num\nFROM account;"],
  sei: ["E la scrivo in group by", "SELECT product_cd, MAX(avail_balance) max_b, MIN(avail_balance) min_b,\n  COUNT(*) num\nFROM account\nGROUP BY product_cd;"],
};
export const groups = (k) => { const a = ask(G[k][1]); return a.error ? "errore" : a.rows.length; };
const ofP = col("SELECT product_cd FROM account ORDER BY account_id");
function Implicit() {
  const [k, setK] = useState("uno");
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={Object.entries(G).map(([x, v]) => [x, v[0]])} />
      <Scene h={222} label={{ uno: "Un gruppo", misto: "Sei codici per una riga sola", sei: "Sei gruppi" }[k]}>{(w) => { if (k === "sei") { const per = w < 620 ? 3 : 6, sw = Math.min(118, (w - (per - 1) * 12 - 10) / per), x = (w - per * sw - (per - 1) * 12) / 2; return PRODUCTS.map((p, i) => { const n = ofP.filter((v) => v === p).length, X = x + (i % per) * (sw + 12), Y = (per === 6 ? 60 : 16) + Math.floor(i / per) * 104; return <Slot key={p} x={X} y={Y} w={sw} h={54} name={p} tone={TONE[i]} foot={`${n} ${n > 1 ? "conti" : "conto"}`}><Heap x={X + (sw - Math.min(n, 5) * 14) / 2} y={Y + 21} n={n} per={5} s={14} color={TONE[i]} /></Slot>; }); }
        const W = Math.min(420, w - 16), x = (w - W) / 2; return <><Slot x={x} y={24} w={W} h={74} name="tutta la tabella" foot={k === "uno" ? "24 conti, una riga" : ""}><Heap x={w / 2 - 12 * 13} y={52} n={24} per={24} s={13} /></Slot>{k === "misto" ? <><Label x={w / 2} y={130} color="#ffb4ae">la riga del risultato è una, i codici sono sei</Label><Jam x={x} y={146} w={W} values={PRODUCTS} cols={w < 420 ? ["max", "min"] : ["50000.00", "0.00", "24"]} /></> : <Outcome x={w / 2} y={174} w={Math.min(W, 260)} text="50000.00 | 0.00 | 24" />}</>; }}</Scene>
      <Console {...PSQL} lines={[{ ask: G[k][1] }, reply(G[k][1])]} min={14} />
      <Say>{{ uno: "Nessuno ha scritto `group by`, e il gruppo c'è lo stesso: **tutte le righe**. Per questo esce una riga sola.", misto: "Un massimo per tutta la tabella è un valore. `product_cd`, per tutta la tabella, **sono sei valori**. Quale ci scriveresti?", sei: "Adesso ogni casella ha un prodotto solo, quindi `product_cd` ha un valore solo. Sei gruppi, sei righe." }[k]}</Say>
    </>
  );
}

// ---- count(distinct) --------------------------------------------------------------------------------------------------------------------------------------------
const D = { tutti: "SELECT COUNT(open_emp_id)\nFROM account;", distinti: "SELECT COUNT(DISTINCT open_emp_id)\nFROM account;" };
export const counted = (k) => +ask(D[k]).rows[0][0];
function Distinct() {
  const [k, setK] = useState("tutti"), all = [...OPEN].sort((a, b) => a - b);
  return (
    <>
      <Toggle label="Che cosa conta" value={k} onChange={setK} options={[["tutti", "count(open_emp_id)"], ["distinti", "count(distinct …)"]]} />
      <Scene h={(w) => (w < 560 ? 290 : 196)} label={`Il conto dà ${counted(k)}`}>{(w) => { const per = w < 560 ? 6 : 12, s = Math.min(54, (w - 10) / per), x = (w - per * s) / 2, R = 24 / per; return <>{all.map((v, i) => <Voucher key={i} x={x + (i % per) * s + 4} y={14 + Math.floor(i / per) * 42} w={s - 8} h={30} text={v} tone={who(v)} dim={k === "distinti" && all.indexOf(v) !== i} on={k === "distinti" && all.indexOf(v) === i} />)}<Outcome x={w / 2} y={R * 42 + 54} text={counted(k)} name={k === "tutti" ? "righe con un impiegato" : "impiegati diversi"} /></>; }}</Scene>
      <Code lang="sql" text={D[k]} label="La query del libro" />
      <Say>{k === "tutti" ? "Ventiquattro, cioè quanti sono **i conti**. Nessuno voleva sapere questo." : "Di ogni valore si conta una copia: **quattro impiegati**. Gli altri venti sono doppioni, e per trovarli il server ha dovuto confrontarli."}</Say>
    </>
  );
}

// ---- un'espressione dentro la funzione. I tre conti sono nostri -----------------------------------------------------------------------------------------------------------
const TRE = [["A", 1200, 1000], ["B", 5000, 4990], ["C", 900, 240]];
export const uncleared = (k) => (k === "riga" ? Math.max(...TRE.map(([, p, a]) => p - a)) : Math.max(...TRE.map((r) => r[1])) - Math.max(...TRE.map((r) => r[2])));
function Expression() {
  const [k, setK] = useState("riga"), best = k === "riga" ? [2, 2] : [1, 1];
  return (
    <>
      <Toggle label="La formula" value={k} onChange={setK} options={[["riga", "max(pending - avail)"], ["dopo", "max(pending) - max(avail)"]]} />
      <Scene h={236} label={`Esce ${uncleared(k)}`}>{(w) => { const c = Math.min(104, (w - 50) / 3), x = (w - c * 3 - 34) / 2 + 34, dif = k === "riga"; return <>{["atteso", "disponibile", dif ? "differenza" : ""].map((t, i) => <Label key={i} x={x + c * (i + 0.5)} y={20}>{t}</Label>)}{TRE.map(([n, p, a], r) => <g key={n}><Label x={x - 18} y={54 + r * 40} bold>{n}</Label><Voucher x={x + 5} y={35 + r * 40} w={c - 10} h={28} text={p} on={!dif && r === best[0]} /><Voucher x={x + c + 5} y={35 + r * 40} w={c - 10} h={28} text={a} on={!dif && r === best[1]} />{dif && <Voucher x={x + c * 2 + 5} y={35 + r * 40} w={c - 10} h={28} text={p - a} tone={C.cache} on={r === 2} />}</g>)}<Outcome x={w / 2} y={186} text={uncleared(k)} name={dif ? "il massimo delle differenze" : "5000 - 4990"} /></>; }}</Scene>
      <Say>{k === "riga" ? "Prima la differenza **di ogni riga**, poi il massimo. Il conto con più soldi in arrivo è C, che è il più povero." : "Prima i due massimi, poi la differenza. È un numero che **non risponde a nessuna domanda**."}</Say>
    </>
  );
}

// ---- i null: la tabella di prova del libro ------------------------------------------------------------------------------------------------------------------------------
const NUMS = (n) => database({ number_tbl: ["val integer", [[1], [3], [5], ...Array.from({ length: n }, () => [null])]] });
export const nums = (n) => ask("SELECT COUNT(*) num_rows, COUNT(val) num_vals, SUM(val) total, MAX(val) max_val, AVG(val) avg_val FROM number_tbl", NUMS(n)).rows[0].map((v, i) => (i === 4 ? (+v).toFixed(2) : v));
function Nulls() {
  const [n, setN] = useState(0), v = nums(n);
  return (
    <>
      <Slider label="Quanti null aggiungi" value={n} show={String(n)} min={0} max={4} onChange={setN} />
      <Scene h={84} label={`Tre numeri e ${n} null`}>{(w) => { const s = Math.min(58, (w - 20) / 7), x = (w - (3 + n) * s) / 2 + s / 2; return <>{[1, 3, 5].map((t, i) => <Coin key={t} x={x + i * s} y={40} text={t} />)}{Array.from({ length: n }, (_, i) => <Blank key={i} x={x + (3 + i) * s} y={40} />)}</>; }}</Scene>
      <Stats items={[[v[0], "count(*)", n ? C.cache : C.ok], [v[1], "count(val)", C.ok], [v[2], "sum(val)", C.ok], [v[3], "max(val)", C.ok], [v[4], "avg(val)", C.ok]]} />
      <Say>{n ? `Solo \`count(*)\` si è mosso, perché conta le **righe**. Le altre guardano i valori, e un null non è un valore. La media è 9 diviso 3, non 9 diviso ${3 + n}.` : "Tre righe, tre valori. Per ora `count(*)` e `count(val)` sembrano la stessa cosa."}</Say>
    </>
  );
}

export const scenes = { caselle: Sorting, prima: Before, cinque: Functions, implicito: Implicit, distinti: Distinct, differenza: Expression, vuoti: Nulls };
export const checks = [
  { name: "libro, pp. 143-144: 24, 4 e 4 righe", got: () => Object.keys(Q).map(rowsOf), want: [24, 4, 4] },
  { name: "libro, p. 145: errore, poi tre righe", got: () => [filterRows("where"), filterRows("having")], want: ["errore", 3] },
  { name: "libro, p. 146: i conti correnti", got: () => Object.values(five), want: ["38552.05", "122.37", "7300.80", "73008.01", "10"] },
  { name: "sotto la media sono otto su dieci", got: () => bal.filter((v) => +v < 7300.8).length, want: 8 },
  { name: "gruppi: uno, errore, sei", got: () => Object.keys(G).map(groups), want: [1, "errore", 6] },
  { name: "libro, p. 148: 24 e 4", got: () => [counted("tutti"), counted("distinti")], want: [24, 4] },
  { name: "libro, p. 149: il massimo in arrivo è 660", got: () => (+ask("SELECT MAX(pending_balance - avail_balance) FROM account").rows[0][0]).toFixed(2), want: "660.00" },
  { name: "i tre conti nostri", got: () => [uncleared("riga"), uncleared("dopo")], want: [660, 10] },
  { name: "libro, pp. 149-150: senza e con un null", got: () => [nums(0).join(" "), nums(1).join(" ")], want: ["3 3 9 5 3.00", "4 3 9 5 3.00"] },
];

const P0 = "Fare i mucchi", P1 = "Le funzioni";
export const lessons = [
  {
    id: "mucchi", n: "1", part: P0, title: "Ventiquattro cedole sul tavolo", subtitle: "group by e count(*)", pages: "143–144",
    open: `La banca salva **un conto per riga**, perché a qualcuno serve vederli uno per uno. Ma chi dirige gli sportelli ha un'altra domanda: *quanti* conti apre ogni impiegato? La risposta c'è già nella tabella, solo che è sparsa su 24 righe. E in una banca vera sarebbero ventiquattromila.`,
    blocks: [
      { type: "text", ref: "concetti", title: "Dividere, poi contare", body: `Se i conti fossero di carta faresti così: prendi le cedole una per una e le metti in caselle diverse, **una casella per impiegato**. Poi conti quante ce ne sono in ognuna.

In SQL la prima parte la fa \`group by\`, la seconda \`count(*)\`. L'asterisco vuol dire: conta tutto quello che c'è nella casella.` },
      { type: "scene", id: "caselle", title: "Dai conti agli impiegati", intro: "Tre query, una dopo l'altra. Guarda quante righe escono.", caption: "Le 24 righe di `account` sono quelle del libro. Il numero sulla cedola è `open_emp_id`." },
      { type: "text", title: "Una riga per casella", body: `Con \`group by\` il risultato ha **una riga per ogni valore diverso** della colonna. \`count()\` è una **funzione di aggregazione**: prende tutte le righe di un gruppo e ne tira fuori un valore solo.` },
      { type: "today", body: `Nel libro i gruppi escono sempre in ordine, 1, 10, 13, 16: il MySQL di allora ordinava da sé dopo un \`group by\`. [Dalla versione 8.0 non lo fa più](https://dev.mysql.com/blog-archive/removal-of-implicit-and-explicit-sorting-for-group-by/), e PostgreSQL non l'ha mai promesso. Se l'ordine ti serve, scrivi \`order by\`.` },
      { type: "check", id: "c-caselle", q: "Raggruppi i 24 conti per `account_id`, la chiave primaria. Quante righe escono?", answer: 1, options: [
        ["Una", "Per averne una sola dovrebbero avere tutti lo stesso valore."],
        ["Ventiquattro", "Ogni valore è diverso: ventiquattro caselle con una cedola dentro."],
        ["Quattro, come prima", "Le caselle dipendono dalla colonna. Gli impiegati erano quattro, i numeri di conto sono ventiquattro."]] },
    ],
    recap: ["`group by` divide le righe in gruppi: una riga del risultato per gruppo.", "`count(*)` conta le righe di ogni gruppo."],
    words: [["Gruppo", "Le righe che hanno lo stesso valore nelle colonne di `group by`."], ["Funzione di aggregazione", "Una funzione che da tutte le righe di un gruppo ricava un valore solo."]],
  },
  {
    id: "primadopo", n: "2", part: P0, title: "Il filtro che arriva troppo presto", subtitle: "Un primo sguardo a having", pages: "145",
    open: `Adesso la direttrice vuole solo gli impiegati con **più di quattro conti**. È una condizione, e le condizioni le metti in \`where\`: lo fai da due capitoli. Stavolta il server la rifiuta, e non è un errore di battitura: è una questione di tempi.`,
    blocks: [
      { type: "text", ref: "concetti", title: "Prima i filtri, poi i gruppi", body: `\`group by\` lavora **dopo** \`where\`. Quando la \`where\` decide se tenere una riga, le caselle sono ancora vuote, e «quante cedole ci sono nella casella» non vuol dire niente.

Per i gruppi c'è un'altra clausola, \`having\`, che lavora quando le caselle sono piene.` },
      { type: "scene", id: "prima", title: "La stessa condizione in due posti", intro: "Segui le stazioni dall'alto.", caption: "Le due query del libro. L'errore è quello di PostgreSQL 16; MySQL dice `Invalid use of group function`." },
      { type: "check", id: "c-prima", q: "«Per ogni impiegato, quanti conti ha aperto **dal 2004 in poi**.» Dove va la condizione sulla data?", answer: 0, options: [
        ["In `where`", "La data è scritta su ogni cedola. Le cedole vecchie si tolgono prima di fare i mucchi."],
        ["In `having`", "`having` vede le caselle, e una casella non ha una data: ne ha tante."],
        ["In tutte e due", "Una volta tolte le righe vecchie non c'è altro da filtrare."]] },
    ],
    recap: ["`where` filtra le righe, `having` filtra i gruppi."],
    words: [["having", "La clausola con le condizioni sui gruppi, controllate dopo `group by`."]],
  },
  {
    id: "funzioni", n: "3", part: P1, title: "Un torchio, cinque funzioni", subtitle: "max, min, avg, sum, count", pages: "145–146",
    open: `Contare è una delle cose che si possono fare con un mucchio. Dei dieci conti correnti della banca puoi voler sapere anche **quanto c'è in tutto**, quanto ha il più ricco, quanto hanno in media. Sono dieci numeri che devono diventare uno.`,
    blocks: [
      { type: "text", ref: "funzioni", title: "Le cinque che trovi dappertutto", body: `Ogni server ha le sue funzioni particolari. Queste però le hanno tutti i principali:

• \`max()\` e \`min()\`: il valore più alto e il più basso;
• \`avg()\`: la media;
• \`sum()\`: la somma;
• \`count()\`: quanti sono.

Si possono usare tutte insieme nella stessa \`select\`: il gruppo è lo stesso, e ognuna lo legge a modo suo.` },
      { type: "scene", id: "cinque", title: "I dieci conti correnti", intro: "Cambia la funzione.", caption: "I saldi disponibili dei conti con `product_cd = 'CHK'`. Il libro stampa la media con sei decimali, 7300.800985, perché salvava i saldi come numeri approssimati." },
      { type: "work", body: "Una media da sola racconta poco. Qui dice 7.300 dollari, e sette clienti su dieci ne hanno meno di 2.300. Metti sempre accanto a `avg` almeno `min`, `max` e `count`: costa una riga." },
      { type: "check", id: "c-cinque", q: "Un cliente apre un undicesimo conto corrente, con saldo 0. Quale delle cinque **non** cambia?", answer: 2, options: [
        ["`count`", "Da 10 passa a 11."],
        ["`avg`", "La stessa somma divisa per 11: scende."],
        ["`sum`", "Aggiungere zero non sposta la somma. Nemmeno `max` cambia, mentre `min` diventa 0."]] },
    ],
    recap: ["`max`, `min`, `avg`, `sum`, `count`: da tante righe un valore."],
    words: [["avg", "La media dei valori: la somma divisa per quanti sono."]],
  },
  {
    id: "impliciti", n: "4", part: P1, title: "Sei codici per una riga sola", subtitle: "Gruppi impliciti ed espliciti", pages: "146–147",
    open: `La query sui conti correnti non aveva nessun \`group by\`, eppure funzionava. Allora togli il filtro, aggiungi \`product_cd\` alla \`select\`, e ti aspetti i numeri di **ogni prodotto**. Ti sembra chiarissimo. Il server risponde con un errore, che è il più comune di tutto il capitolo.`,
    blocks: [
      { type: "text", ref: "impliciti", title: "Il gruppo che nessuno ha scritto", body: `Se nella \`select\` c'è una funzione di aggregazione e manca \`group by\`, il server fa **un gruppo implicito**: tutte le righe che hanno passato la \`where\`. Un gruppo, una riga.

Appena aggiungi una colonna normale c'è un problema: per quella riga sola, quale valore ci va? Devi rendere **esplicito** come dividere, con \`group by\`.` },
      { type: "scene", id: "implicito", title: "Da uno a sei gruppi", intro: "Prova le tre query nell'ordine.", caption: "Le query del libro, con tre funzioni al posto di cinque." },
      { type: "text", title: "La regola", body: `In una query con gruppi, ogni colonna della \`select\` deve essere una di queste due cose:

• una colonna scritta in \`group by\`, che dentro il gruppo ha un valore solo;
• l'argomento di una funzione di aggregazione, che un valore solo lo produce.` },
      { type: "check", id: "c-implicito", q: "`SELECT product_cd, open_emp_id, COUNT(*) FROM account GROUP BY product_cd`. Che cosa risponde il server?", answer: 1, options: [
        ["Un errore su `product_cd`", "Quella è in `group by`: va bene."],
        ["Un errore su `open_emp_id`", "I conti correnti li hanno aperti in quattro. Quale impiegato dovrebbe scrivere?"],
        ["Sei righe, con un impiegato a caso", "Il MySQL di una volta lo faceva davvero, se configurato male. Oggi si rifiuta anche lui."]] },
    ],
    recap: ["Senza `group by`, una funzione di aggregazione lavora su un gruppo solo: tutte le righe.", "Ogni colonna della `select` sta in `group by` o dentro una funzione."],
    words: [["Gruppo implicito", "Tutte le righe della query, quando ci sono funzioni di aggregazione e nessun `group by`."]],
  },
  {
    id: "distinti", n: "5", part: P1, title: "Contare gli impiegati, non i conti", subtitle: "count(distinct)", pages: "147–148",
    open: `Quanti impiegati hanno aperto almeno un conto? Ne vedi quattro a occhio. Provi a farlo dire al server con \`count(open_emp_id)\`, e risponde **24**. Ha contato giusto, ma la cosa sbagliata: i conti, e tu volevi le persone.`,
    blocks: [
      { type: "text", ref: "distinti", title: "Valori, o valori diversi", body: `\`count(open_emp_id)\` conta le righe in cui quella colonna ha un valore. Che il valore sia sempre lo stesso non gli interessa.

Se vuoi i valori **diversi**, lo devi dire: \`count(distinct open_emp_id)\`.` },
      { type: "scene", id: "distinti", title: "Ventiquattro, o quattro", intro: "Aggiungi `distinct`.", caption: "Le righe sono in ordine di impiegato, come nella pagina 147 del libro." },
      { type: "work", body: "È la differenza fra **visite** e **visitatori**, ordini e clienti. Quando qualcuno ti dà un numero, chiedi sempre: quanti eventi, o quante persone? In una query è una parola sola, e il risultato può essere sei volte più piccolo." },
      { type: "check", id: "c-distinti", q: "`SELECT open_branch_id, COUNT(DISTINCT cust_id) FROM account GROUP BY open_branch_id`. Che cosa dice ogni riga?", answer: 0, options: [
        ["Una filiale, e quanti clienti ci hanno aperto conti", "I doppioni si tolgono dentro ogni gruppo: chi ha tre conti in una filiale conta uno."],
        ["Una filiale, e quanti conti ha", "Quello sarebbe `count(*)`."],
        ["Una filiale, e quanti clienti ha solo lei", "Un cliente con conti in due filiali verrebbe contato in tutte e due."]] },
    ],
    recap: ["`count(distinct …)` conta i valori diversi."],
    words: [["count(distinct)", "Conta i valori diversi, uno per ciascuno."]],
  },
  {
    id: "espressioni", n: "6", part: P1, title: "Un calcolo dentro la funzione", subtitle: "Aggregare un'espressione", pages: "149",
    open: `Un assegno appena versato si vede sul saldo, ma i soldi non si possono ancora usare. Per ogni conto la banca tiene **due saldi**, quello atteso e quello disponibile. La differenza sono i soldi in arrivo, e non c'è nessuna colonna che la contenga. Qual è la più grande?`,
    blocks: [
      { type: "text", ref: "espressioni", title: "Non serve una colonna", body: `Dentro una funzione di aggregazione puoi mettere un'**espressione**:

\`SELECT MAX(pending_balance - avail_balance) max_uncleared FROM account;\`

Il server la calcola per ogni riga e poi cerca il massimo. Sui conti del libro il risultato è **660.00**. L'espressione può essere complicata quanto vuoi, purché dia un numero, un testo o una data.` },
      { type: "scene", id: "differenza", title: "Prima il calcolo, o prima il massimo?", intro: "Cambia la formula.", caption: "I tre conti sono nostri, per vedere la differenza." },
      { type: "text", title: "Che cosa verrà", body: `Nel capitolo 11 dentro la funzione finirà un'espressione \`case\`, che decide riga per riga **se contarla**. È uno dei modi più usati per fare i report.` },
      { type: "check", id: "c-differenza", q: "Una tabella di ordini ha `prezzo` e `quantita`. L'incasso totale è…", answer: 2, options: [
        ["`SUM(prezzo) * SUM(quantita)`", "Moltiplica tutti i prezzi per tutte le quantità, anche quelle di altri ordini."],
        ["`SUM(prezzo * SUM(quantita))`", "Una funzione di aggregazione dentro l'altra: il server si ferma."],
        ["`SUM(prezzo * quantita)`", "L'incasso di ogni riga, e poi la somma."]] },
    ],
    recap: ["Dentro una funzione può stare un'espressione: si calcola su ogni riga, prima di aggregare."],
  },
  {
    id: "null", n: "7", part: P1, title: "Chi non ha risposto non fa media", subtitle: "I null nelle funzioni", pages: "149–150",
    open: `Tre amici ti dicono quanto hanno speso: 1, 3 e 5 euro. Il quarto **non risponde**. Qual è la spesa media? Se dividi per tre stai ignorando il quarto, se dividi per quattro stai dicendo che ha speso zero. Il server una delle due la sceglie, e non te lo dice.`,
    blocks: [
      { type: "text", ref: "null", title: "Una tabella con tre numeri", body: `L'autore crea \`number_tbl\`, con una colonna sola, e ci mette 1, 3 e 5. Poi aggiunge un null ed esegue la stessa query.` },
      { type: "scene", id: "vuoti", title: "Aggiungi un null", intro: "Quale numero si muove?", caption: "Con zero null e con uno sono i due risultati del libro." },
      { type: "text", title: "La regola", body: `\`sum\`, \`max\`, \`min\`, \`avg\` e \`count(val)\` **saltano i null**. \`count(*)\` è l'unica che li conta, perché conta righe e non valori.` },
      { type: "work", body: "La regola ha una coda che nel libro non c'è: se non resta **nessun** valore, `sum` non dà 0, dà `null`. Succede con un mese senza vendite. `COALESCE(SUM(paid), 0)` vuol dire: la somma, e se è null metti 0." },
      { type: "check", id: "c-vuoti", q: "Un sondaggio: 100 righe, 40 con `voto` null. `AVG(voto)` dà 8. Che cosa puoi dire?", answer: 1, options: [
        ["Le 100 persone in media hanno dato 8", "Quaranta non hanno votato."],
        ["In media 8, fra le 60 che hanno risposto", "`avg` divide per i valori che ci sono. Per saperlo ti serve anche `count(voto)`."],
        ["La media vera è 4,8", "Sarebbe così se chi non risponde valesse zero. Non l'ha detto nessuno."]] },
    ],
    recap: ["Le funzioni saltano i null. Solo `count(*)` conta tutte le righe."],
  },
];
