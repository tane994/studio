// «The limit Clause», «Combining the limit clause with the order by clause», «The limit clause's optional second parameter», «Ranking queries»
import { useState } from "react";
import { C, Code, Slider, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { FACES, Leaflet, Line, Podium, Ranking, Rope, Say, Stack, boardH, lineH } from "./draw.jsx";
import { BANK, ask } from "./bank.js";

const COUNT = "SELECT open_emp_id, COUNT(*) how_many\nFROM account\nGROUP BY open_emp_id";
const WHO = Object.fromEntries(ask("SELECT emp_id, lname FROM employee").rows), FACE = { 1: FACES[0], 10: FACES[1], 13: FACES[2], 16: FACES[3] };
const N = Object.fromEntries(ask(COUNT).rows);
const best = () => ask(`${COUNT}\nORDER BY how_many DESC;`).rows;
export const bests = (rest) => ask(`${COUNT}\nORDER BY ${rest};`).rows.map((r) => r[0]).join(" ");

// ---- la fila dei quattro cassieri, con il cordone. ids: l'ordine; k: quanti entrano
const Row = ({ w, ids, k }) => { const W = Math.min(560, w - 6), x = (w - W) / 2, s = (W - 34) / 4, cut = Math.min(k, 4); return <>{ids.map((id, i) => <Stack key={id} x={x + s * (i + 0.5) + (i >= cut ? 34 : 0)} y={150} w={Math.min(70, s - 16)} n={+N[id]} name={WHO[id]} sub={`id ${id}`} dim={i >= cut} />)}<Rope x={x + s * cut + 17} y={150} h={w < 480 ? 84 : 96} label={w < 480 ? "" : `LIMIT ${k}`} /></>; };
const BOOKED = ["1", "10", "13", "16"];
function First() {
  const [k, setK] = useState(3);
  return (
    <>
      <Slider label="Quante righe" value={k} show={`LIMIT ${k}`} min={0} max={6} onChange={setK} />
      <Scene h={204} label={`${Math.min(k, 4)} cassieri su 4`}>{(w) => <Row w={w} ids={BOOKED} k={k} />}</Scene>
      <Stats items={[[4, "righe senza limit", C.client], [Math.min(k, 4), "righe con limit", C.ok]]} />
      <Code lang="sql" text={`${COUNT}\nLIMIT ${k};`} label="La query del libro" on={[3]} />
      <Say>{k === 0 ? "Nessuna riga. Serve quando ti interessano solo i **nomi delle colonne**." : k < 4 ? `Le prime ${k === 1 ? "e basta: una riga" : `${k} righe`}, poi il cordone. Chi resta fuori non sparisce dalla tabella: sparisce dal risultato.` : k === 4 ? "Quattro righe ci sono, e quattro escono." : `Ne hai chieste ${k}, ma sono quattro. Nessun errore: \`limit\` è un **massimo**, non una promessa.`}</Say>
    </>
  );
}

// ---- tre, ma quali? ------------------------------------------------------------------------------------------------------------------------------------------------
// L'ordine di PostgreSQL 16 sulla stessa tabella, senza order by, guardato con psql: 16, 13, 10, 1
const ORDERS = { libro: BOOKED, pg: ["16", "13", "10", "1"], ordine: null };
export const taken = (k) => (ORDERS[k] || best().map((r) => r[0])).slice(0, 3);
export const bestIn = (k) => taken(k).includes("1");
function Which() {
  const [k, setK] = useState("libro"), ids = ORDERS[k] || best().map((r) => r[0]), out = ids[3], sure = k === "ordine";
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={[["libro", "senza order by, MySQL del 2009"], ["pg", "senza order by, PostgreSQL 16"], ["ordine", "con order by"]]} />
      <Scene h={204} label={`Resta fuori ${WHO[out]}`}>{(w) => <Row w={w} ids={ids} k={3} />}</Scene>
      <Stats items={[[WHO[out], `resta fuori, con ${N[out]} conti`, sure ? C.ok : C.bad]]} />
      <Code lang="sql" text={`${COUNT}${sure ? "\nORDER BY how_many DESC" : ""}\nLIMIT 3;`} label="La query" on={sure ? [3, 4] : [3]} />
      <Say>{k === "libro" ? "Tre righe, come chiesto. Ma fuori è rimasto Markham, che ha aperto **il doppio** dei conti di Blake." : k === "pg" ? "Stessa tabella, stessa query, altro server. Stavolta fuori resta Smith, **il migliore di tutti**." : "Prima si mettono in fila dal più bravo, poi scende il cordone. Adesso le tre righe sono **i primi tre**, su qualsiasi server."}</Say>
    </>
  );
}

// ---- l'ultima stazione ------------------------------------------------------------------------------------------------------------------------------------------------
export const EARLY = "SELECT open_emp_id, COUNT(*) how_many\nFROM (SELECT * FROM account LIMIT 3) a\nGROUP BY open_emp_id\nORDER BY how_many DESC;", LATE = `${COUNT}\nORDER BY how_many DESC\nLIMIT 3;`;
export const early = () => ask(EARLY).rows.map((r) => r.join(":")).join(" ");
function Stations() {
  const [k, setK] = useState("fondo"), last = k === "fondo", items = last ? [["FROM", 24], ["GROUP BY", 4], ["ORDER BY", 4], ["LIMIT 3", 3, C.cache]] : [["FROM", 24], ["LIMIT 3", 3, C.cache], ["GROUP BY", 1], ["ORDER BY", 1]];
  return (
    <>
      <Toggle label="Il taglio" value={k} onChange={setK} options={[["fondo", "alla fine"], ["prima", "prima di contare"]]} />
      <Scene h={lineH(4) + 8} label={items.map((i) => `${i[0]} ${i[1]}`).join(", ")}>{(w) => { const W = Math.min(560, w - 8); return <Line x={(w - W) / 2} y={6} w={W} items={items} />; }}</Scene>
      <Code lang="sql" text={last ? LATE : EARLY} label="La query" on={last ? [4] : [1]} />
      <Say>{last ? "I conti vengono letti e contati **tutti e 24**. Il taglio arriva quando i quattro totali sono già pronti e in fila, quindi quei totali sono giusti." : "Per tagliare prima bisogna scriverlo, con una subquery. Restano tre conti, tutti di Roberts, e il «conteggio» dice **3**. È un'altra domanda, e quasi mai quella che volevi."}</Say>
    </>
  );
}

// ---- saltane due ---------------------------------------------------------------------------------------------------------------------------------------------------------
export const skip = (o, n) => ask(`${COUNT}\nORDER BY how_many DESC\n${n > 4 ? "" : `LIMIT ${n} `}OFFSET ${o};`).rows.map((r) => r[0]).join(" ");
function Skip() {
  const [o, setO] = useState(2), [n, setN] = useState(1), [k, setK] = useState("my"), all = n > 4, got = skip(o, n).split(" ").filter(Boolean), rows = best(), tail = k === "my" ? `LIMIT ${o}, ${all ? "999999999" : n};` : all ? `OFFSET ${o};` : `LIMIT ${n} OFFSET ${o};`;
  return (
    <>
      <Slider label="Quante saltarne" value={o} show={String(o)} min={0} max={4} onChange={setO} />
      <Slider label="Quante prenderne" value={n} show={all ? "tutte" : String(n)} min={1} max={5} onChange={setN} />
      <Toggle label="Scritto per" value={k} onChange={setK} options={[["my", "MySQL, come nel libro"], ["pg", "PostgreSQL"]]} />
      <Scene h={boardH(4) + 18} label={`Escono ${got.length} righe`}>{(w) => { const W = Math.min(350, w - 20); return <Ranking x={(w - W) / 2} y={8} w={W} title="conti aperti" rows={rows.map(([id, v], i) => [i, `${WHO[id]}, id ${id}`, v, got.includes(id) ? "si" : i < o ? "prima" : "dopo"])} cut={o} />; }}</Scene>
      <Code lang="sql" text={`${COUNT}\nORDER BY how_many DESC\n${tail}`} label="La query" on={[4]} />
      <Say>{o === 4 ? "Le hai saltate tutte: zero righe, e nessun errore." : o === 2 && n === 1 ? "Salta le righe 0 e 1, e prendine una. Esce **il terzo**, che ha il numero 2, perché si conta da zero." : all ? (k === "my" ? "MySQL vuole per forza il secondo numero. Per dire «tutte le altre» il libro ne mette **uno enorme**." : "In PostgreSQL `offset` può stare da solo: salta, e poi tutto il resto.") : `Il primo numero dice da dove **si parte**, il secondo quante righe **si prendono**. ${got.length < n ? "Qui ce n'erano meno di quelle chieste." : ""}`}</Say>
    </>
  );
}

// ---- le classifiche ------------------------------------------------------------------------------------------------------------------------------------------------------
const ASKS = { tre: ["i tre migliori", "how_many DESC\nLIMIT 3"], terzo: ["il terzo", "how_many DESC\nLIMIT 1 OFFSET 2"], altri: ["tutti tranne i primi due", "how_many DESC\nLIMIT 999999999 OFFSET 2"], due: ["i due peggiori", "how_many ASC\nLIMIT 2"] };
function Podiums() {
  const [k, setK] = useState("due"), got = bests(ASKS[k][1]).split(" "), rows = best();
  return (
    <>
      <Toggle label="Chi cerchi" value={k} onChange={setK} options={Object.entries(ASKS).map(([a, [b]]) => [a, b])} />
      <Scene h={226} label={got.map((g) => WHO[g]).join(", ")}>{(w) => { const W = Math.min(480, w - 10); return <Podium x={(w - W) / 2} y={196} w={W} items={rows.map(([id, v]) => [WHO[id], +v, got.includes(id), FACE[id]])} />; }}</Scene>
      <Code lang="sql" text={`${COUNT}\nORDER BY ${ASKS[k][1]};`} label="La query" on={[3, 4]} />
      <Say>{k === "due" ? "Per chi sta in fondo non serve sapere quanti sono in tutto. Si gira l'ordine, `asc`, e si prendono **i primi due**." : k === "altri" ? "Gli stessi due della domanda «i due peggiori», ma solo perché i cassieri sono quattro. Con cinque uscirebbero tre righe." : k === "terzo" ? "Il terzo e basta. Se c'è un pari merito, però, «il terzo» è una domanda **senza una risposta sola**." : "Smith, Roberts, Markham: quelli da premiare."}</Say>
    </>
  );
}

// ---- pari merito -----------------------------------------------------------------------------------------------------------------------------------------------------------
const OWN = "SELECT cust_id, COUNT(*) num\nFROM account\nGROUP BY cust_id\n";
export const TIE = { solo: (n) => `${OWN}ORDER BY num DESC\nLIMIT ${n};`, ties: (n) => `${OWN}ORDER BY num DESC\nFETCH FIRST ${n} ROWS WITH TIES;`, chiave: (n) => `${OWN}ORDER BY num DESC, cust_id\nLIMIT ${n};` };
const LIST = ask(`${OWN}ORDER BY num DESC, cust_id;`).rows;
export const many = (k, n) => ask(TIE[k](n)).rows.length;
export const atRisk = (n) => { const v = LIST[n - 1][1]; return LIST[n] && LIST[n][1] === v ? LIST.filter((r) => r[1] === v).length : 0; };
function Ties() {
  const [n, setN] = useState(5), [k, setK] = useState("solo"), m = many(k, n), risk = atRisk(n), v = LIST[n - 1][1], over = risk && k === "solo";
  return (
    <>
      <Slider label="Quanti clienti premiare" value={n} show={String(n)} min={1} max={13} onChange={setN} />
      <Toggle label="La query" value={k} onChange={setK} options={[["solo", "limit"], ["ties", "with ties"], ["chiave", "limit, e un secondo criterio"]]} />
      <Scene h={(w) => (w < 560 ? boardH(13) + 16 : boardH(7) + 18)} label={`${m} righe${over ? ", scelte a caso fra pari" : ""}`}>{(w) => { const small = w < 560, W = small ? Math.min(300, w - 20) : Math.min(290, (w - 60) / 2), x = small ? (w - W) / 2 : w / 2 - W - 14, rows = LIST.map(([c, q], i) => [i + 1, `cliente ${c}`, q, i < m ? (over && q === v ? "pari" : "si") : over && q === v ? "pari" : "dopo"]), cut = m; return small ? <Ranking x={x} y={8} w={W} title="conti" rows={rows} cut={cut} /> : <><Ranking x={x} y={8} w={W} title="dal primo al settimo" rows={rows.slice(0, 7)} cut={cut <= 7 ? cut : undefined} /><Ranking x={x + W + 28} y={8} w={W} title="dall'ottavo in poi" rows={rows.slice(7)} cut={cut > 7 ? cut - 7 : undefined} /></>; }}</Scene>
      <Stats items={[[n, "righe chieste", C.client], [m, "righe uscite", m === n ? C.ok : C.cache], [risk, "clienti alla pari sul confine", risk ? C.bad : C.ok]]} />
      <Code lang="sql" text={TIE[k](n)} label="La query" on={k === "chiave" ? [3] : [4]} />
      <Say>{!risk ? "Qui il taglio cade fra due numeri diversi. Non c'è niente da decidere: le tre query danno **le stesse righe**." : k === "solo" ? `Il taglio cade in mezzo a ${risk} clienti con ${v} ${v === "1" ? "conto" : "conti"}. Chi entra lo decide **il server**, e domani può decidere diversamente. In giallo quelli a rischio.` : k === "ties" ? `Chi è alla pari con l'ultimo entra anche lui: escono ${m} righe invece di ${n}. **Nessuno resta fuori per caso.**` : "A parità di conti passa il numero di cliente più basso. Non è più giusto, ma è **sempre lo stesso**, e chiunque lo può spiegare."}</Say>
    </>
  );
}

// ---- le pagine --------------------------------------------------------------------------------------------------------------------------------------------------------------
const NEW = ask("INSERT INTO account (account_id, product_cd, cust_id, open_date) VALUES (30, 'CHK', 5, DATE '2005-01-06');").db;
export const PAGE = { offset: (p) => `SELECT account_id FROM account\nORDER BY account_id DESC\nLIMIT 5 OFFSET ${(p - 1) * 5};`, chiave: (p, last) => `SELECT account_id FROM account\n${last ? `WHERE account_id < ${last}\n` : ""}ORDER BY account_id DESC\nLIMIT 5;` };
export const page = (k, p, moved) => { const first = ask(PAGE[k](1), BANK).rows.map((r) => r[0]); if (p === 1) return first; if (k === "offset") return ask(PAGE.offset(p), moved ? NEW : BANK).rows.map((r) => r[0]); let l = first; for (let i = 2; i <= p; i++) l = ask(PAGE.chiave(i, l.at(-1)), moved ? NEW : BANK).rows.map((r) => r[0]); return l; };
function Pages() {
  const [p, setP] = useState(2), [moved, setM] = useState(true), [k, setK] = useState("offset"), prev = p > 1 ? page(k, p - 1, moved) : null, now = page(k, p, moved), twice = prev ? now.filter((a) => prev.includes(a)) : [];
  return (
    <>
      <Slider label="La pagina che stai guardando" value={p} show={`${p} di 5`} min={1} max={5} onChange={setP} />
      <Toggle label="Mentre leggevi la pagina 1" value={moved} onChange={setM} options={[[false, "non è successo niente"], [true, "si è aperto il conto 30"]]} />
      <Toggle label="Come si chiede la pagina" value={k} onChange={setK} options={[["offset", "con offset"], ["chiave", "dopo l'ultimo che ho visto"]]} />
      <Scene h={204} label={twice.length ? `Il conto ${twice[0]} compare due volte` : "Nessun conto ripetuto"}>{(w) => { const W = Math.min(178, (w - 24) / 2), rows = (l) => l.map((a) => [`conto ${a}`, twice.includes(a) ? C.bad : null]); return prev ? <><Leaflet x={w / 2 - W - 9} y={8} w={W} title={`pagina ${p - 1}`} rows={rows(prev)} on={false} /><Leaflet x={w / 2 + 5} y={8} w={W} title={`pagina ${p}`} rows={rows(now)} /></> : <Leaflet x={(w - W) / 2} y={8} w={W} title="pagina 1" rows={rows(now)} />; }}</Scene>
      <Code lang="sql" text={k === "offset" ? PAGE.offset(p) : PAGE.chiave(p, prev?.at(-1))} label="La query" on={k === "offset" ? [2] : p > 1 ? [1] : []} />
      <Say>{p === 1 ? "La prima pagina è uguale in tutti e due i modi. La differenza comincia dalla seconda." : twice.length ? `Il conto 30 è entrato in cima, e tutti sono scesi di un posto. Il conto ${twice[0]} era l'ultimo di una pagina, e adesso è **il primo della successiva**.` : k === "chiave" ? `Non dici «salta le prime ${(p - 1) * 5}», dici «dopo il conto ${prev.at(-1)}». Un conto nuovo in cima **non sposta niente**.` : "Se la tabella sta ferma, `offset` va benissimo."}</Say>
    </>
  );
}

export const scenes = { cordone: First, quali: Which, stazioni: Stations, saltane: Skip, podio: Podiums, pari: Ties, pagine: Pages };
export const checks = [
  { name: "la query del libro, senza limit", got: () => ask(COUNT).rows.map((r) => r.join(":")).sort().join(" "), want: "10:7 13:3 16:6 1:8" },
  { name: "i primi tre, con order by", got: () => taken("ordine").join(" "), want: "1 10 16" },
  { name: "il migliore c'è?", got: () => ["libro", "pg", "ordine"].map(bestIn), want: [true, false, true] },
  { name: "limit prima di contare", got: early, want: "10:3" },
  { name: "limit 2, 1", got: () => skip(2, 1), want: "16" },
  { name: "limit 2, 999999999", got: () => skip(2, 5), want: "16 13" },
  { name: "i due peggiori", got: () => bests(ASKS.due[1]), want: "13 16" },
  { name: "cinque clienti, con e senza pari merito", got: () => [many("solo", 5), many("ties", 5), atRisk(5), atRisk(3)], want: [5, 8, 5, 0] },
  { name: "la seconda pagina, con un conto nuovo", got: () => [page("offset", 2, true).join(" "), page("chiave", 2, true).join(" "), page("offset", 2, false).join(" ")], want: ["24 23 22 21 19", "23 22 21 19 18", "23 22 21 19 18"] },
];

const P1 = "Solo alcune righe";
export const lessons = [
  {
    id: "massimo", n: "1", part: P1, title: "Bastano i primi tre", subtitle: "The limit Clause", pages: "273–274",
    open: `La banca vuole premiare i tre cassieri che hanno aperto più conti. Una query con \`group by\` li elenca tutti, con il loro numero. Ma il premio è per tre: del quarto, del quinto e del centesimo non importa a nessuno, e non c'è motivo di farseli mandare.`,
    blocks: [
      { type: "text", ref: "limit", title: "Un massimo, in fondo alla query", body: `\`LIMIT 3\` si scrive **per ultimo**, e vuol dire: dammi al massimo tre righe. Tutto il resto della query resta com'era. Il libro lo mette fra le aggiunte di MySQL al linguaggio, ma c'è uguale in PostgreSQL, in SQLite e in molti altri.` },
      { type: "scene", id: "cordone", title: "Quattro cassieri, un cordone", intro: "Ogni cartella è un conto aperto da quel cassiere. Sposta il cordone.", caption: "L'ordine è quello stampato nel libro." },
      { type: "today", body: `Nello standard SQL la parola \`limit\` non c'è. Dal 2008 la forma ufficiale è \`FETCH FIRST 3 ROWS ONLY\`, e [PostgreSQL le accetta tutte e due](https://www.postgresql.org/docs/current/sql-select.html). MySQL conosce solo \`limit\`. SQL Server ha anche \`SELECT TOP 3\`.` },
      { type: "check", id: "c-massimo", q: "Una query dà 4 righe. Aggiungi `LIMIT 10`. Che cosa succede?", answer: 1, options: [
        ["Un errore: dieci righe non ci sono", "`limit` non chiede dieci righe. Dice di non superarle."],
        ["Escono le 4 righe", "Il massimo è 10, le righe sono 4. Escono tutte."],
        ["Escono 4 righe e 6 vuote", "Le righe vengono dai dati. `limit` ne può solo togliere."]] },
    ],
    recap: ["`LIMIT n` tiene al massimo n righe.", "Si scrive per ultimo, dopo tutte le altre clausole."],
    words: [["Limit", "La clausola che mette un massimo al numero di righe del risultato."]],
  },
  {
    id: "quali", n: "2", part: P1, title: "Tre, ma quali?", subtitle: "Combining the limit clause with the order by clause", pages: "274",
    open: `La query di prima ha dato tre cassieri, e tutto sembra a posto: ne avevi chiesti tre. Prima di stampare i diplomi, però, conviene guardare chi è rimasto fuori. Hai detto **quante** righe vuoi. Quali, non l'hai detto. E il server non te lo fa notare.`,
    blocks: [
      { type: "text", ref: "order", title: "Prima in fila, poi si taglia", body: `Una tabella non ha un ordine. Senza \`order by\` il server restituisce le righe come gli viene comodo, e \`limit\` prende le prime che arrivano. Con \`ORDER BY how_many DESC\` l'ordine lo decidi tu, e le prime tre sono davvero le prime tre.` },
      { type: "scene", id: "quali", title: "La stessa domanda, tre risposte", intro: "Guarda ogni volta chi resta oltre il cordone.", caption: "La seconda risposta viene da PostgreSQL 16 con gli stessi dati." },
      { type: "rule", body: `Un \`limit\` senza \`order by\` va bene solo per dare un'occhiata: «fammi vedere qualche riga». Per tutto il resto **vanno in coppia**.` },
      { type: "text", title: "Perché non te ne accorgi", body: `Senza \`order by\` non c'è nessun errore, e magari per mesi l'ordine è quello che speravi. Poi la tabella cresce, il server sceglie un'altra strada per leggerla, e la query comincia a dare altre righe. Il [manuale di PostgreSQL](https://www.postgresql.org/docs/current/sql-select.html) lo dice chiaro: non è un bug, l'ordine non te l'aveva promesso nessuno.` },
      { type: "check", id: "c-quali", q: "`SELECT * FROM account LIMIT 1`, per trovare il conto più vecchio. Oggi esce il conto 1, che è giusto. Va bene così?", answer: 2, options: [
        ["Sì: le tabelle sono in ordine di inserimento", "Può sembrare, finché nessuno modifica o cancella righe. Non è una garanzia."],
        ["Sì, se `account_id` è la chiave primaria", "La chiave evita i doppioni. Non dice in che ordine leggere."],
        ["No: è giusto per caso", "Serve `ORDER BY open_date LIMIT 1`. Allora è giusto per costruzione."]] },
    ],
    recap: ["Senza `order by`, `limit` prende tre righe qualsiasi.", "`order by` con `desc` e poi `limit`: i primi della classifica."],
    words: [["Order by", "La clausola che mette in fila le righe del risultato. Senza, l'ordine non è garantito."]],
  },
  {
    id: "ultima", n: "3", part: P1, title: "L'ultima stazione", subtitle: "Combining the limit clause with the order by clause", pages: "275",
    open: `Viene un dubbio. Se chiedi tre righe soltanto, il server conta lo stesso tutti i conti, o si ferma prima? E allora i numeri accanto ai cassieri sono completi, o sono stati contati a metà? La risposta sta nell'ordine in cui lavorano le clausole.`,
    blocks: [
      { type: "text", ref: "order", title: "Dopo filtri, gruppi e ordine", body: `\`limit\` si applica **quando tutto il resto è finito**: le righe sono state filtrate, raggruppate, messe in fila. Quindi non può cambiare un valore. Può solo decidere quante righe pronte escono.` },
      { type: "scene", id: "stazioni", title: "Ventiquattro conti sul nastro", intro: "Segui il numero di righe, da sopra a sotto. Poi sposta il taglio.", caption: "La seconda query non è nel libro." },
      { type: "work", body: `Non vuol dire che il server faccia sempre tutta la fatica. Se c'è un indice già nell'ordine giusto, per \`ORDER BY account_id LIMIT 3\` legge tre righe e si ferma. Il **risultato** è come se il taglio fosse alla fine, il lavoro può essere molto meno. Con un \`group by\` in mezzo, invece, i conti vanno letti tutti.` },
      { type: "check", id: "c-ultima", q: "`SELECT SUM(avail_balance) FROM account LIMIT 5`. Che cosa esce?", answer: 0, options: [
        ["Il totale di tutti i conti", "La somma dà una riga sola. `limit` arriva dopo, e una riga sta comoda in cinque."],
        ["Il totale di cinque conti", "Per quello bisogna tagliare prima, con una subquery in `from`."],
        ["Cinque totali", "Senza `group by` il gruppo è uno, e la riga anche."]] },
    ],
    recap: ["`limit` lavora per ultimo: non cambia i valori, toglie righe.", "Per tagliare prima di contare serve una subquery."],
  },
  {
    id: "saltare", n: "4", part: P1, title: "Saltane due", subtitle: "The limit clause's optional second parameter", pages: "275–276",
    open: `Dopo i premi, il corso di recupero: la banca lo offre a tutti **tranne i primi due**. Qui il taglio va fatto dall'altra parte. Serve un modo per dire al server di lasciar perdere le prime righe, e di cominciare a consegnare dopo.`,
    blocks: [
      { type: "text", ref: "second", title: "Due numeri", body: `In MySQL \`limit\` accetta due numeri: \`LIMIT 2, 1\`. Il primo dice **da quale riga partire**, il secondo **quante prenderne**. Attenzione alla numerazione: la prima riga è la numero **0**. Partire da 2 vuol dire saltarne due.` },
      { type: "scene", id: "saltane", title: "Da dove si parte, e quante", intro: "I numeri a sinistra sono quelli di MySQL. Prova a chiederle tutte.", caption: "`LIMIT 2, 1` e `LIMIT 2, 999999999` sono le due query del libro." },
      { type: "today", body: `La forma con la virgola si legge male: quale dei due è il salto? Oggi si preferisce \`LIMIT 1 OFFSET 2\`, che funziona [anche in MySQL](https://dev.mysql.com/doc/refman/8.4/en/select.html). PostgreSQL accetta solo questa, e in più lascia scrivere \`OFFSET 2\` da solo, senza numeri giganti.` },
      { type: "check", id: "c-saltare", q: "Vuoi la decima riga di una classifica, e basta. Quale scrivi?", answer: 1, options: [
        ["`LIMIT 1 OFFSET 10`", "Ne salta dieci, quindi dà l'undicesima."],
        ["`LIMIT 1 OFFSET 9`", "Ne salta nove, e la prossima è la decima."],
        ["`LIMIT 10 OFFSET 1`", "Ne salta una e ne prende dieci: dalla seconda all'undicesima."]] },
    ],
    recap: ["`LIMIT salto, quante` in MySQL, `LIMIT quante OFFSET salto` quasi ovunque.", "Si conta da zero: per la terza riga il salto è 2."],
    words: [["Offset", "Il numero di righe da saltare prima di cominciare a restituirle."]],
  },
  {
    id: "pagine", n: "5", part: P1, title: "Pagina due, pagina tre", subtitle: "Una lezione in più", pages: "275–276",
    open: `Un sito che mostra i conti cinque alla volta, dal più recente, con il tasto «avanti». Il primo uso che viene in mente per \`offset\` è questo: per la pagina 2 ne salti cinque, per la 3 dieci. Funziona. Poi qualcuno apre un conto mentre stai leggendo.`,
    blocks: [
      { type: "text", ref: "second", title: "Una pagina è un salto", body: `Con pagine da 5, la pagina *p* salta \`(p − 1) × 5\` righe. Ogni pagina però è **una query nuova**, fatta sui dati di quel momento. Se nel frattempo in cima è entrata una riga, tutte le altre sono scese di un posto, e il salto cade dove non deve.` },
      { type: "scene", id: "pagine", title: "Un conto si apre fra una pagina e l'altra", intro: "Guarda in fondo alla prima pagina e in cima alla seconda. Poi cambia modo di chiedere.", caption: "Il conto 30 è inventato, gli altri sono quelli del libro." },
      { type: "text", title: "Dopo l'ultimo che hai visto", body: `L'altra strada è ricordare dove eri arrivato: \`WHERE account_id < 24 ORDER BY account_id DESC LIMIT 5\`. Si chiama **keyset pagination**, paginazione per chiave. Non ripete e non salta righe, ma ha un limite: si va avanti e indietro, non dritti alla pagina 40.` },
      { type: "work", body: `C'è anche la velocità. Le righe saltate da \`offset\` il server [le deve calcolare lo stesso](https://www.postgresql.org/docs/current/queries-limit.html), e poi le butta. \`OFFSET 100000\` è lento anche se mostri cinque righe. Con la chiave e un indice, la millesima pagina costa come la prima. È una domanda frequente ai colloqui.` },
      { type: "check", id: "c-pagine", q: "Con `offset`, che cosa succede se fra la pagina 1 e la 2 un conto della pagina 1 viene **cancellato**?", answer: 1, options: [
        ["Vedi un conto due volte", "Quello succede quando una riga si aggiunge."],
        ["Un conto non lo vedi mai", "Tutti salgono di un posto. Quello che era primo a pagina 2 adesso è ultimo a pagina 1, che hai già letto."],
        ["Niente: l'hai già visto", "Quello cancellato sì. Ma il salto conta le righe che ci sono adesso."]] },
    ],
    recap: ["Pagina p: `LIMIT n OFFSET (p − 1) × n`.", "Se i dati cambiano, chiedi «dopo l'ultimo che ho visto»."],
    words: [["Keyset pagination (paginazione per chiave)", "Chiedere le righe che vengono dopo l'ultima già vista, invece di saltarne un certo numero."]],
  },
  {
    id: "classifica", n: "6", part: P1, title: "Le query di classifica", subtitle: "Ranking queries", pages: "276",
    open: `I cinque migliori venditori dell'anno. Il terzo per punti segnati nella storia del basket. I due gusti di gelato che nessuno compra. Sono domande diverse, ma dietro hanno la stessa query: un ordine, un salto, un numero. Imparata una, le hai tutte.`,
    blocks: [
      { type: "text", ref: "ranking", title: "Tre scelte, una domanda", body: `Il libro le chiama **query di classifica**, *ranking queries*: \`order by\` più \`limit\`. Le scelte sono tre. **Che cosa** misuri, e finisce in \`order by\`. **Da che parte** cominci: \`desc\` per i migliori, \`asc\` per i peggiori. **Quali posti** vuoi, e lo dicono \`limit\` e \`offset\`.` },
      { type: "scene", id: "podio", title: "Quattro domande sullo stesso podio", intro: "Alza le braccia chi è nella risposta." },
      { type: "check", id: "c-classifica", q: "I due gusti di gelato meno venduti, da una tabella `vendite` (`gusto`, `coni`) con una riga per gusto. Quale va bene?", answer: 2, options: [
        ["`ORDER BY coni DESC LIMIT 2`", "Questi sono i due più venduti."],
        ["`ORDER BY coni LIMIT 2, 2`", "L'ordine è giusto, ma salta proprio i due che cerchi."],
        ["`ORDER BY coni LIMIT 2`", "Senza dire niente l'ordine è `asc`, dal più piccolo. I primi due sono i peggiori."]] },
    ],
    recap: ["Una classifica è un ordine, un verso e un numero di posti.", "Per gli ultimi si gira l'ordine, non si conta la tabella."],
    words: [["Query di classifica (ranking query)", "Una query con order by e limit: chiede i primi, gli ultimi o una certa posizione."]],
  },
  {
    id: "parimerito", n: "7", part: P1, title: "E se sono alla pari?", subtitle: "Una lezione in più", pages: "276",
    open: `Con i cassieri è andata bene: 8, 7, 6 e 3, tutti diversi. Adesso la banca vuole premiare i cinque clienti con più conti. Tre ne hanno tre. Poi ce ne sono **cinque con due**, e i posti rimasti sono due. Chi sale sul palco?`,
    blocks: [
      { type: "text", ref: "ranking", title: "Il taglio in mezzo ai pari", body: `\`limit\` conta le righe e non guarda i valori. Se il confine cade fra due righe uguali, una entra e l'altra no, e non c'è una ragione. \`ORDER BY num DESC\` a quel punto **non basta più** a decidere: è come se non ci fosse.` },
      { type: "scene", id: "pari", title: "Tredici clienti, cinque premi", intro: "Lascia 5, e cambia query. Poi prova 3 e 8.", caption: "I conteggi vengono dalla banca del libro, la domanda è nostra." },
      { type: "text", title: "Due rimedi, due intenzioni", body: `Se nessuno deve restare fuori per caso, \`WITH TIES\` fa entrare anche **tutti quelli alla pari con l'ultimo**. Il numero di righe non lo sai più prima.

Se invece i posti sono contati, aggiungi un secondo criterio, meglio se è una chiave: \`ORDER BY num DESC, cust_id\`. Così due righe non sono mai uguali, e la risposta è sempre la stessa.` },
      { type: "today", body: `\`FETCH FIRST n ROWS WITH TIES\` è [SQL standard](https://www.postgresql.org/docs/current/sql-select.html), in PostgreSQL c'è dalla versione 13. In MySQL non c'è, e si usa la funzione \`RANK()\`: è una *window function*, e la trovi nel prossimo libro del percorso.` },
      { type: "check", id: "c-pari", q: "Ogni mattina un report mostra «gli ultimi 10 movimenti», con `ORDER BY data DESC LIMIT 10`. `data` è un giorno, senza l'ora. Che cosa può andare storto?", answer: 0, options: [
        ["In una giornata con 30 movimenti ne escono 10 a caso", "Hanno tutti la stessa data. Serve un secondo criterio, per esempio l'id del movimento."],
        ["Escono meno di 10 righe", "Succede solo se la tabella ne ha meno di dieci."],
        ["Niente: `order by` c'è", "C'è, ma fra due righe dello stesso giorno non sa scegliere."]] },
    ],
    recap: ["Fra righe alla pari `limit` sceglie a caso.", "`WITH TIES` le tiene tutte, un secondo criterio sceglie sempre le stesse."],
    words: [["With ties", "Tiene anche le righe che valgono quanto l'ultima."]],
  },
];
