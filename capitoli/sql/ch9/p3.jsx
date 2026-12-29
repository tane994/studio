// «Subqueries in Filter Conditions», «Subquery As Expression Generators», «Subquery Wrap-up»
import { useState } from "react";
import { C, Code, Console, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { Badge, Doll, Form, Paperwork, Say, TONE, formH } from "./draw.jsx";
import { PSQL, ask, reply } from "./bank.js";

const T7 = [...TONE.slice(0, 5), "#e2e8f0", "#f87171"];

// ---- tre bambole ---------------------------------------------------------------------------------------------------------------------------------------------------
export const DOLLS = {
  2: ["La più piccola", "SELECT COUNT(*) how_many\nFROM account\nGROUP BY open_emp_id;", "Conta i conti di ogni impiegato. Quattro righe, senza dire di chi sono."],
  1: ["Quella di mezzo", "SELECT MAX(emp_cnt.how_many)\nFROM (SELECT COUNT(*) how_many\n  FROM account\n  GROUP BY open_emp_id) emp_cnt;", "Prende quei quattro numeri come se fossero una tabella, `emp_cnt`, e ne tiene **il più alto**: 8."],
  0: ["La più grande", "SELECT open_emp_id, COUNT(*) how_many\nFROM account\nGROUP BY open_emp_id\nHAVING COUNT(*) = (SELECT MAX(emp_cnt.how_many)\n  FROM (SELECT COUNT(*) how_many\n    FROM account\n    GROUP BY open_emp_id) emp_cnt);", "Rifà i gruppi, e tiene quelli che hanno **proprio 8** conti. È l'impiegato 1."],
};
export const doll = (k) => ask(DOLLS[k][1]).rows.map((r) => r.join(" ")).sort().join(", ");
function Dolls() {
  const [k, setK] = useState("2");
  return (
    <>
      <Toggle label="Quale query guardi" value={k} onChange={setK} options={["2", "1", "0"].map((x) => [x, DOLLS[x][0]])} />
      <Scene h={214} floor={200} label={DOLLS[k][0]}>{(w) => { const s = Math.min(150, w * 0.31); return [["0", -1, 180, "impiegato 1"], ["1", 0.05, 136, "8"], ["2", 0.9, 98, "8 7 3 6"]].map(([x, d, h, t]) => <Doll key={x} x={w / 2 + d * s} y={196} h={h} kind={+x} on={k === x} dim={k !== x} text={k === x ? t : null} />); }}</Scene>
      <Console {...PSQL} lines={[{ ask: DOLLS[k][1] }, reply(DOLLS[k][1])]} min={13} />
      <Say>{DOLLS[k][2]}</Say>
    </>
  );
}

// ---- i nomi presi uno per uno -----------------------------------------------------------------------------------------------------------------------------------------------
const PICK = "SELECT\n  (SELECT p.name FROM product p\n   WHERE p.product_cd = a.product_cd\n     AND p.product_type_cd = 'ACCOUNT') product,\n  (SELECT b.name FROM branch b\n   WHERE b.branch_id = a.open_branch_id) branch,\n  (SELECT CONCAT(e.fname, ' ', e.lname) FROM employee e\n   WHERE e.emp_id = a.open_emp_id) name,\n  SUM(a.avail_balance) tot_deposits\nFROM account a\nGROUP BY a.product_cd, a.open_branch_id, a.open_emp_id";
export const COLS = { select: `${PICK};`, avvolta: `SELECT all_prods.product, all_prods.branch,\n  all_prods.name, all_prods.tot_deposits\nFROM\n  (${PICK.replace(/\n/g, "\n   ")}\n  ) all_prods\nWHERE all_prods.product IS NOT NULL;` };
const isNull = (v) => v == null || v === "" || v === "null";
const LINES = ask(COLS.select).rows.slice().sort((a, b) => (isNull(a[0]) ? 1 : 0) - (isNull(b[0]) ? 1 : 0) || String(a[0]).localeCompare(b[0]) || a[1].localeCompare(b[1]));
export const colRows = (k) => { const r = ask(COLS[k]).rows; return [r.length, r.filter((x) => isNull(x[0])).length]; };
function Columns() {
  const [k, setK] = useState("select"), wrap = k === "avvolta", [tot, nul] = colRows(k);
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={[["select", "Subquery in select"], ["avvolta", "Avvolta in un'altra"]]} />
      <Scene h={386} label={`${tot} righe`}>{(w) => { const W = Math.min(640, w - 4), x = (w - W) / 2, small = W < 520; return LINES.map((r, i) => { const n = isNull(r[0]), y = 6 + i * 27, off = n && wrap; return <g key={i} opacity={off ? 0.35 : 1}><rect x={x} y={y} width={W} height={23} rx={3} fill={n ? "#3a2a0c" : "#17202b"} stroke={n ? C.cache : "#2b3744"} strokeDasharray={off ? "4 4" : undefined} /><text x={x + 10} y={y + 16.4} fontSize={13} fontWeight={600} fontStyle={n ? "italic" : undefined} fill={n ? "#ffd98a" : "#fff"}>{n ? "null" : small ? r[0].replace("certificate of deposit", "certif. of deposit").replace(" account", "") : r[0]}</text><text x={x + W * (small ? 0.4 : 0.34)} y={y + 16.4} fontSize={13} fill="#c9d1d9">{small ? r[1].replace(" Branch", "") : r[1]}</text>{!small && <text x={x + W * 0.58} y={y + 16.4} fontSize={13} fill="#c9d1d9">{r[2]}</text>}<text x={x + W - 10} y={y + 16.4} textAnchor="end" fontSize={13} fontWeight={700} fill="#f6d98a">{r[3]}</text>{off && <path d={`M${x + 4} ${y + 12}h${W - 8}`} stroke={C.bad} strokeWidth={1.6} />}</g>; }); }}</Scene>
      <Stats items={[[tot, "righe", C.ok], [nul, "senza nome del prodotto", nul ? C.cache : C.idle]]} />
      <Code lang="sql" text={COLS[k]} label="La query del libro" on={wrap ? [16] : [1, 2, 3]} />
      <Say>{wrap ? "Tutta la query di prima va fra parentesi, in `from`, con il nome `all_prods`. Adesso `product` è una colonna come le altre, e si può **filtrare**." : "Tre righe non hanno il prodotto: sono i prestiti. La condizione su `ACCOUNT` è dentro la subquery, quindi **non toglie la riga**: toglie solo il nome."}</Say>
    </>
  );
}

// ---- in ordine di capo ----------------------------------------------------------------------------------------------------------------------------------------------------------
const BOSS = "(SELECT boss.lname FROM employee boss\n  WHERE boss.emp_id = emp.superior_emp_id)";
export const SORT = { capo: `SELECT emp.emp_id, emp.lname\nFROM employee emp\nWHERE emp.superior_emp_id IS NOT NULL\nORDER BY ${BOSS}, emp.lname;`, nome: "SELECT emp.emp_id, emp.lname\nFROM employee emp\nWHERE emp.superior_emp_id IS NOT NULL\nORDER BY emp.lname;" };
const SUP = Object.fromEntries(ask("SELECT e.emp_id, s.lname FROM employee e INNER JOIN employee s ON e.superior_emp_id = s.emp_id").rows), CHIEF = [...new Set(ask(SORT.capo).rows.map((r) => SUP[r[0]]))];
export const chiefs = () => CHIEF.join(" ");
export const order = (k) => ask(SORT[k]).rows.map((r) => r[0]).join(" ");
function Sorted() {
  const [k, setK] = useState("capo"), l = ask(SORT[k]).rows;
  return (
    <>
      <Toggle label="In ordine di" value={k} onChange={setK} options={[["capo", "cognome del capo"], ["nome", "cognome"]]} />
      <Scene h={(w) => (w < 560 ? 262 : 142)} label={k === "capo" ? "Raggruppati per capo" : "In ordine alfabetico"}>{(w) => { const per = w < 560 ? 3 : 6, bw = Math.min(112, (w - 8) / per - 6), x = (w - per * (bw + 6)) / 2 + 3; return l.map(([id, n], i) => <Badge key={id} x={x + (i % per) * (bw + 6)} y={10 + Math.floor(i / per) * 41} w={bw} id={id} name={n} tone={T7[CHIEF.indexOf(SUP[id])]} />); }}</Scene>
      <Stats items={CHIEF.map((c, i) => [Object.values(SUP).filter((v) => v === c).length, `capo ${c}`, T7[i]])} />
      <Code lang="sql" text={SORT[k]} label="La query, con meno colonne del libro" on={k === "capo" ? [3, 4] : [3]} />
      <Say>{k === "capo" ? "I colori stanno insieme: prima chi ha per capo **Blake**, poi Fleming, poi Hawthorne. Il cognome del capo non è nella riga dell'impiegato, e nemmeno nel risultato: lo trova la subquery." : "Solo per cognome i colori si mescolano. Da `employee` non si vede l'ordine dei capi: c'è un numero, non un nome."}</Say>
    </>
  );
}

// ---- la riga nuova ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const LOOK = (prod, last) => [["product_cd", `SELECT product_cd FROM product WHERE name = '${prod}'`], ["cust_id", "SELECT cust_id FROM customer WHERE fed_id = '555-55-5555'"], ["open_branch_id", "SELECT branch_id FROM branch WHERE name = 'Quincy Branch'"], ["open_emp_id", `SELECT emp_id FROM employee WHERE lname = '${last}' AND fname = 'Frank'`]];
const NEW = { giusto: ["Tutto giusto", "savings account", "Portman"], cassiere: ["«Portmann»", "savings account", "Portmann"], prodotto: ["«saving account»", "saving account", "Portman"] };
export const insertSql = (k) => { const q = LOOK(NEW[k][1], NEW[k][2]).map((r) => `  (${r[1].replace(" WHERE", "\n    WHERE")})`); return `INSERT INTO account\n  (account_id, product_cd, cust_id, open_date, status,\n   open_branch_id, open_emp_id, avail_balance)\nVALUES (30,\n${q[0]},\n${q[1]},\n  '2008-09-25', 'ACTIVE',\n${q[2]},\n${q[3]},\n  0);`; };
export const found = (k) => LOOK(NEW[k][1], NEW[k][2]).map(([, q]) => ask(q).rows[0]?.[0] ?? null);
export const inserted = (k) => { const a = ask(insertSql(k)); return a.error ? "errore" : "ok"; };
function NewRow() {
  const [k, setK] = useState("giusto"), v = found(k), names = LOOK("", "").map((r) => r[0]), bad = inserted(k) === "errore";
  return (
    <>
      <Toggle label="Che cosa hai scritto" value={k} onChange={setK} options={Object.entries(NEW).map(([x, a]) => [x, a[0]])} />
      <Scene h={204} label={bad ? "La riga non entra" : "La riga entra"}>{(w) => { const W = Math.min(380, w - 12); return <Paperwork x={(w - W) / 2} y={12} w={W} title="account, riga 30" rows={names.map((n, i) => [n, v[i] ?? "null", v[i] != null ? "ok" : bad ? "err" : "null"])} />; }}</Scene>
      <Console {...PSQL} lines={[{ ask: insertSql(k) }, reply(insertSql(k))]} min={17} />
      <Say>{{ giusto: "Quattro nomi, quattro foglietti, quattro codici. Una sola istruzione.", cassiere: "Nessun Portmann in banca. La colonna `open_emp_id` accetta i `null`, quindi la riga **entra lo stesso**, senza cassiere. Il server dice `INSERT 0 1`, come se fosse tutto a posto.", prodotto: "Anche qui la subquery non trova niente. Ma `product_cd` è `NOT NULL`: la riga viene **rifiutata**. L'errore di battitura è uguale, a salvarti è stata la tabella." }[k]}</Say>
    </>
  );
}

// ---- dove può stare ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const PLACE = {
  select: [["SELECT nome,", "FROM reparto r;"], 0, "un valore", "Una riga e una colonna: **un valore** per ogni riga che esce. Quasi sempre correlata."],
  from: [["SELECT …", "FROM reparto JOIN"], 1, "una tabella", "Righe e colonne quante vuoi: **una tabella**, con un nome. Non correlata."],
  where: [["SELECT …", "FROM conto", "WHERE saldo >"], 2, "un valore", "**Un valore** dopo `=` o `>`. **Una lista** dopo `in`, `all`, `any`. **Qualunque cosa** dopo `exists`."],
  having: [["SELECT impiegato, COUNT(*)", "FROM conto", "GROUP BY impiegato", "HAVING COUNT(*) ="], 3, "un valore", "Come in `where`, ma a essere confrontati sono i **gruppi**."],
  order: [["SELECT …", "FROM impiegato i", "ORDER BY"], 2, "un valore", "**Un valore** per riga, che serve solo a decidere il posto."],
  set: [["UPDATE conto c", "SET ultima_data ="], 1, "un valore", "**Un valore**, quasi sempre correlato. Se non trova niente, scrive `null`."],
  values: [["INSERT INTO conto", "VALUES (30,"], 1, "un valore", "**Un valore** per colonna, non correlato: non c'è nessuna riga da guardare."],
};
export const places = () => Object.keys(PLACE).length;
function Places() {
  const [k, setK] = useState("where"), [lines, at, val, say] = PLACE[k];
  return (
    <>
      <Toggle label="La clausola" value={k} onChange={setK} options={Object.keys(PLACE).map((x) => [x, x === "order" ? "order by" : x])} />
      <Scene h={150} label={`In ${k}: ${val}`}>{(w) => { const W = Math.min(390, w - 8), H = formH(lines.length); return <Form x={(w - W) / 2} y={(140 - H) / 2} w={W} lines={lines} at={at} val={val} />; }}</Scene>
      <Say>{say}</Say>
    </>
  );
}

export const scenes = { bambole: Dolls, nomi: Columns, capi2: Sorted, modulo: NewRow, posti: Places };
export const checks = [
  { name: "libro, p. 177: 8 conti, l'impiegato 1", got: () => ["2", "1", "0"].map(doll), want: ["3, 6, 7, 8", "8", "1 8"] },
  { name: "la stessa domanda con >= all", got: () => ask("SELECT open_emp_id FROM account GROUP BY open_emp_id HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM account GROUP BY open_emp_id)").rows.join(), want: "1" },
  { name: "libro, pp. 178-179: 14 righe con 3 null, poi 11", got: () => [colRows("select").join(" "), colRows("avvolta").join(" ")], want: ["14 3", "11 0"] },
  { name: "libro, p. 179: l'ordine dei capi", got: () => [order("capo"), chiefs()], want: ["14 15 9 8 7 13 6 5 16 10 17 18 12 11 2 3 4", "Blake Fleming Hawthorne Markham Roberts Smith Tyler"] },
  { name: "libro, p. 180: i quattro codici", got: () => Object.keys(NEW).map((k) => `${found(k).join(" ")} ${inserted(k)}`), want: ["SAV 5 3 15 ok", "SAV 5 3  ok", " 5 3 15 errore"] },
];

const P4 = "Condizioni, colonne, valori";
export const lessons = [
  {
    id: "bambole", n: "15", part: P4, title: "Una bambola dentro l'altra", subtitle: "Subqueries in Filter Conditions", pages: "177",
    open: `Chi ha aperto più conti di tutti? Servono due informazioni che nascono in momenti diversi: quanti conti ha ogni impiegato, e qual è il più alto di quei numeri. La seconda ha bisogno della prima. È la prima volta che incontri **tre query una dentro l'altra**, e a leggerla dall'alto gira la testa.`,
    blocks: [
      { type: "text", ref: "filtri", title: "Anche in having", body: `Una subquery può stare in ogni condizione, non solo in \`where\`. Qui serve in \`having\`, perché da confrontare c'è il conteggio di un gruppo.` },
      { type: "scene", id: "bambole", title: "Leggila dal centro", intro: "Comincia dalla più piccola e vai verso l'esterno." },
      { type: "text", title: "Se in testa sono in due", body: `La query non dice «dammi il primo»: dice «dammi **tutti quelli** che ne hanno quanti il massimo». Se due impiegati fossero pari a 8, uscirebbero tutti e due, ed è di solito quello che vuoi. Con \`ORDER BY … LIMIT 1\` ne uscirebbe uno, scelto a caso.` },
      { type: "work", body: "Con quello che sai, si può togliere una bambola: `HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM account GROUP BY open_emp_id)`. Almeno quanto ognuno, cioè il massimo. Il risultato è lo stesso." },
      { type: "check", id: "c-bambole", q: "Perché non scrivere direttamente `HAVING COUNT(*) = MAX(COUNT(*))`?", answer: 1, options: [
        ["Perché `max` vuole numeri, e `count` dà un testo", "`count` dà un numero."],
        ["Perché `max` lavorerebbe dentro un gruppo solo", "Il massimo va cercato **fra** i gruppi, e ogni gruppo vede solo le proprie righe. Il server rifiuta una funzione di aggregazione dentro un'altra."],
        ["Si può, è solo più lento", "È proprio un errore."]] },
    ],
    recap: ["Le subquery stanno anche in `having`.", "Una query annidata si legge dal centro verso fuori."],
    words: [["Query annidate", "Subquery dentro altre subquery."]],
  },
  {
    id: "colonna", n: "16", part: P4, title: "Un nome per ogni riga", subtitle: "Subquery As Expression Generators: select", pages: "177–179",
    open: `Il report dei depositi si può scrivere in un terzo modo: **senza nessun join**. Per ogni riga che esce, una piccola subquery va a prendere il nome del prodotto, un'altra quello della filiale, un'altra ancora quello dell'impiegato. Funziona, ma escono 14 righe invece di 11.`,
    blocks: [
      { type: "text", ref: "espr", title: "Un valore, dovunque serva un valore", body: `Il capitolo finisce come era cominciato, con le subquery **scalari**. Danno un valore solo, quindi stanno in ogni posto dove va un'espressione: non solo nelle condizioni, ma anche in \`select\`, in \`order by\` e nei \`values\` di una \`insert\`.` },
      { type: "scene", id: "nomi", title: "Tre righe di troppo", intro: "Cerca le righe gialle, poi avvolgi la query.", caption: "Le righe e i totali sono quelli del libro. MySQL mette i `null` in cima, PostgreSQL in fondo." },
      { type: "text", title: "Un filtro nel posto sbagliato", body: `Nella versione con i join, \`product_type_cd = 'ACCOUNT'\` stava nella \`where\` e **toglieva righe**. Qui sta dentro la subquery del nome, e può solo lasciare vuoto il nome. La riga del prestito resta, con il suo totale.

Il rimedio del libro è avvolgere tutto in un'altra query e chiedere \`product IS NOT NULL\`. L'altro è rimettere il join con \`product\`.` },
      { type: "text", title: "Uno in più è un errore", body: `Ogni subquery in \`select\` deve dare **al massimo una riga**. Qui va bene, perché cerca per chiave primaria. Se cercasse per cognome, il primo omonimo fermerebbe tutto il report.` },
      { type: "check", id: "c-colonna", q: "Un reparto senza impiegati. `SELECT d.name, (SELECT COUNT(*) FROM employee e WHERE e.dept_id = d.dept_id) FROM department d`. Che cosa esce per lui?", answer: 0, options: [
        ["Il suo nome, con 0", "La riga di `department` c'è sempre, e `count(*)` su niente dà 0. Con un `inner join` il reparto sparirebbe."],
        ["Il suo nome, con null", "Con `max` o `sum` sì. `count` invece dà 0."],
        ["Niente", "Nessuna condizione toglie la riga: la subquery riempie solo una colonna."]] },
    ],
    recap: ["Una subquery scalare in `select` calcola una colonna.", "Non può togliere righe: se non trova niente, mette `null`."],
    words: [["Generatore di espressioni", "Una subquery scalare usata al posto di un valore, in `select`, `order by` o `values`."]],
  },
  {
    id: "ordine", n: "17", part: P4, title: "In ordine di capo", subtitle: "Subquery As Expression Generators: order by", pages: "179–180",
    open: `L'elenco degli impiegati va stampato in ordine di **cognome del capo**. Però nella riga di un impiegato il capo è solo un numero, e mettere in fila i numeri non è mettere in fila i cognomi. Serve un valore che non c'è, e serve soltanto per ordinare.`,
    blocks: [
      { type: "text", ref: "espr", title: "Una subquery in order by", body: `Dopo \`order by\` può stare un'espressione, quindi anche una subquery scalare. È correlata: per ogni impiegato va a cercare **il suo** capo nella stessa tabella, con un altro alias.` },
      { type: "scene", id: "capi2", title: "Diciassette tesserini", intro: "Il colore dice chi è il capo. Cambia l'ordine.", caption: "Sono 17 e non 18: il presidente non ha un capo, e la `where` lo toglie." },
      { type: "text", title: "Due subquery quasi uguali", body: `La query del libro ne ha due. Una in \`select\` costruisce **nome e cognome** del capo, da mostrare. L'altra in \`order by\` prende **solo il cognome**. Ordinando per la colonna mostrata verrebbe un altro elenco: «Helen Fleming» prima di «John Blake», perché H viene prima di J.` },
      { type: "check", id: "c-ordine", q: "Se togli `WHERE emp.superior_emp_id IS NOT NULL`, dove finisce il presidente?", answer: 2, options: [
        ["Da nessuna parte: dà errore", "La subquery non trova righe, e questo non è un errore: dà `null`."],
        ["Sempre in cima", "In MySQL sì. Ma non tutti i server la pensano così."],
        ["Dipende dal server: in cima o in fondo", "Per lui il valore da ordinare è `null`. MySQL mette i `null` prima, PostgreSQL dopo."]] },
    ],
    recap: ["Una subquery in `order by` ordina per un valore che la riga non ha.", "Quello che ordina e quello che si vede possono essere diversi."],
    words: [],
  },
  {
    id: "modulo", n: "18", part: P4, title: "Compilare senza conoscere i codici", subtitle: "Subquery As Expression Generators: insert", pages: "180",
    open: `Si apre un conto nuovo. Sul modulo ci sono parole: *savings account*, un codice fiscale, *Quincy Branch*, *Frank Portman*. Nella tabella però vanno **quattro codici**. Puoi cercarli con quattro query e ricopiarli, oppure lasciare che li cerchi la \`insert\` stessa.`,
    blocks: [
      { type: "text", ref: "espr", title: "Una subquery per ogni chiave", body: `Nei \`values\` di una \`insert\`, al posto di un codice scrivi una subquery scalare che lo trova. Sono **non correlate**: la riga non esiste ancora, quindi non c'è niente da cui dipendere.` },
      { type: "scene", id: "modulo", title: "Un errore di battitura, due finali", intro: "Prova i due errori. Solo uno viene scoperto.", caption: "Il libro scrive `NULL` in `account_id` e lascia che MySQL scelga il numero. Qui il 30 è scritto a mano." },
      { type: "text", title: "Il difetto di questa strada", body: `Il libro avverte: se la colonna accetta i \`null\`, una subquery che non trova niente **non ferma l'inserimento**. Il danno si scopre mesi dopo, quando qualcuno chiede chi ha aperto quel conto.

La difesa migliore è nella tabella: se un conto deve avere un impiegato, la colonna va dichiarata \`NOT NULL\`.` },
      { type: "check", id: "c-insert", q: "In banca arriva un secondo Frank Portman. Rilanci la stessa `insert`. Che cosa succede?", answer: 1, options: [
        ["Prende il primo dei due", "Il server non sceglie al posto tuo."],
        ["Un errore: la subquery dà più di una riga", "Lo stesso errore dei [due cassieri di Woburn](#scalare). Meglio un errore di un cassiere a caso."],
        ["Inserisce due conti", "`values` descrive una riga sola, e in ogni casella va un valore solo."]] },
    ],
    recap: ["In `values` una subquery può cercare la chiave al posto tuo.", "Se non trova niente mette `null`, e solo un `not null` se ne accorge."],
    words: [],
  },
  {
    id: "quadro", n: "19", part: "Il quadro", title: "Dove può stare, e che forma deve avere", subtitle: "Subquery Wrap-up", pages: "181",
    open: `Hai visto subquery quasi in ogni punto di una query, e l'autore stesso scrive di non preoccuparti se non ti è rimasto tutto. Non serve ricordare una regola per ogni posto. Ne basta una sola: **guarda il buco**. Se ci andrebbe un numero, la subquery deve dare un valore. Se ci andrebbe una tabella, può dare una tabella.`,
    blocks: [
      { type: "text", ref: "fine", title: "Un buco, una forma", body: `Il libro chiude con un elenco. Le subquery stanno in \`select\`, \`from\`, \`where\`, \`having\` e \`order by\`, e in tutte e quattro le istruzioni: \`select\`, \`insert\`, \`update\`, \`delete\`.` },
      { type: "scene", id: "posti", title: "Sette posti", intro: "Scegli la clausola, e guarda che cosa può entrare nel buco." },
      { type: "text", title: "Quale scegliere", body: `| Che cosa ti serve | Che cosa scrivere |
|---|---|
| Un confronto con un massimo, una media, un totale | subquery **scalare** dopo \`>\` o \`=\` |
| Solo le righe che hanno un compagno, senza copie | \`in\` oppure \`exists\` |
| Solo le righe che **non** hanno un compagno | \`not exists\` |
| Colonne prese da tutte e due le tabelle | un **join**, non una subquery |
| Un conteggio o una somma da unire ad altro | subquery in **\`from\`** |
| Un dettaglio in più, senza perdere righe | subquery in **\`select\`** |` },
      { type: "check", id: "c-quadro", q: "Vuoi i conti con il saldo sopra la media **del loro prodotto**. Che subquery serve?", answer: 0, options: [
        ["Correlata e scalare", "La media cambia con il prodotto della riga, quindi correlata. Ed è un numero solo, quindi scalare."],
        ["Non correlata e scalare", "Sarebbe la media di **tutti** i conti, uguale per ogni riga."],
        ["Non correlata, con `in`", "`in` cerca un valore uguale in una lista. Qui serve un «maggiore di»."]] },
    ],
    recap: ["Guarda il buco: decide la forma che la subquery deve avere.", "Colonne da due tabelle: join. Solo un sì o un no: `exists`."],
    words: [],
  },
];
