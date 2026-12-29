// «The intersect Operator», «The except Operator», «Set Operation Rules»
import { useState } from "react";
import { C, Code, Console, Slider, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { Cross } from "objects";
import { A, B, Brace, Card, Cord, Heap, Hoops, Op, Say, Strip, Token, hoops } from "./draw.jsx";
import { PSQL, ask, reply } from "./bank.js";

const W1 = "SELECT emp_id\nFROM employee\nWHERE assigned_branch_id = 2\n  AND (title = 'Teller' OR title = 'Head Teller')", W2 = "SELECT DISTINCT open_emp_id\nFROM account\nWHERE open_branch_id = 2";
const col = (sql) => ask(sql).rows.map((r) => r[0]);
const Three = ({ w, a, b, sets, lit, narrow }) => { const g = hoops(w, narrow ? 144 : 156, narrow ? Math.min(94, w * 0.28) : 108); return <><Hoops g={g} lit={lit} a={a} b={b} />{Object.entries(sets).map(([z, l]) => (typeof l === "number" ? <text key={z} x={g.at[z][0]} y={g.at[z][1] + 11} textAnchor="middle" fontSize={32} fontWeight={800} fill={lit.includes(z) ? "#fff" : "#9aa5b1"}>{l}</text> : l.length ? l.map((v, i) => <Token key={v} x={g.at[z][0]} y={g.at[z][1] + (i - (l.length - 1) / 2) * 52} text={v} dim={!lit.includes(z)} />) : <Label key={z} x={g.at[z][0]} y={g.at[z][1] + 5} color="#7d8896">vuoto</Label>))}</>; };

// ---- intersect ----------------------------------------------------------------------------------------------------------------------------------
const INT = {
  persone: ["Dipendenti e clienti", "SELECT emp_id, fname, lname\nFROM employee", "SELECT cust_id, fname, lname\nFROM individual", "**Zero righe.** I numeri coincidono spesso, i cognomi due volte, ma nessuna riga è uguale in tutte e tre le colonne. È l'insieme vuoto, non un errore."],
  woburn: ["Le due query di Woburn", W1, W2, "**Una riga: il 10.** Paula Roberts è l'unica che lavora a Woburn e ci ha anche aperto dei conti."],
};
export const inter = (k) => col(`${INT[k][1]}\nINTERSECT\n${INT[k][2]}`);
function Common() {
  const [k, setK] = useState("persone"), [, x, y, text] = INT[k], sets = k === "persone" ? { a: ask(x).rows.length, ab: inter(k).length, b: ask(y).rows.length } : { a: col(`${W1} EXCEPT ${W2} ORDER BY 1`), ab: inter(k), b: [] };
  return (
    <>
      <Toggle label="Le due query" value={k} onChange={setK} options={Object.entries(INT).map(([v, l]) => [v, l[0]])} />
      <Scene h={(w) => (w < 560 ? 262 : 288)} label={`In comune: ${inter(k).length}`}>{(w) => <Three w={w} narrow={w < 560} a={k === "persone" ? "Dipendenti" : "Ci lavora"} b={k === "persone" ? "Clienti" : "Ci apre conti"} sets={sets} lit={["ab"]} />}</Scene>
      <Code lang="sql" text={`${x}\nINTERSECT\n${y};`} label="La query del libro" />
      <Say>{text}</Say>
    </>
  );
}

// ---- except, e lo stesso al contrario ----------------------------------------------------------------------------------------------------------------
export const minus = (flip) => col(flip ? `${W2}\nEXCEPT\n${W1} ORDER BY 1` : `${W1}\nEXCEPT\n${W2} ORDER BY 1`);
function Minus() {
  const [f, setF] = useState("no"), flip = f === "si", got = minus(flip);
  return (
    <>
      <Toggle label="Chi viene per primo" value={f} onChange={setF} options={[["no", "Chi ci lavora"], ["si", "Chi ci apre conti"]]} />
      <Scene h={(w) => (w < 560 ? 262 : 288)} label={`Restano: ${got.join(", ") || "nessuna riga"}`}>{(w) => <Three w={w} narrow={w < 560} a="Ci lavora" b="Ci apre conti" sets={{ a: minus(false), ab: inter("woburn"), b: [] }} lit={[flip ? "b" : "a"]} />}</Scene>
      <Code lang="sql" text={flip ? `${W2}\nEXCEPT\n${W1};` : `${W1}\nEXCEPT\n${W2};`} label="La query" />
      <Say>{flip ? "**Zero righe.** L'unica che ha aperto conti a Woburn è Roberts, e Roberts ci lavora: tolta lei, non resta nessuno." : "**11 e 12.** Lavorano a Woburn, e a Woburn non hanno mai aperto un conto. È una domanda che con un inner join non sapresti fare."}</Say>
    </>
  );
}

// ---- except all: uno contro uno --------------------------------------------------------------------------------------------------------------------------
const SA = ["10", "11", "12", "10", "10"];
export const exceptAll = (a, b) => { const left = [...b]; return a.filter((v) => { const i = left.indexOf(v); if (i < 0) return true; left.splice(i, 1); return false; }); };
export const except = (a, b) => [...new Set(a.filter((v) => !b.includes(v)))];
function Cancel() {
  const [k, setK] = useState("EXCEPT ALL"), [n, setN] = useState(2), sb = Array(n).fill("10"), all = k === "EXCEPT ALL", out = all ? exceptAll(SA, sb) : except(SA, sb), tens = [0, 3, 4], hit = all ? tens.slice(0, n) : n ? tens : [];
  return (
    <>
      <Toggle label="L'operatore" value={k} onChange={setK} options={[["EXCEPT", "except"], ["EXCEPT ALL", "except all"]]} />
      <Slider label="Quante volte c'è 10 in B" value={n} show={String(n)} min={0} max={4} onChange={setN} />
      <Scene h={262} label={`Restano ${out.join(", ")}`}>{(w) => { const gap = Math.min(76, (w - 70) / 5), x0 = w / 2 - gap * 2 + 14, X = (i) => x0 + i * gap; return <>
        <Label x={18} y={66} bold color="#a9cdfb">A</Label><Label x={18} y={172} bold color="#f7cf85">B</Label>
        {all && sb.map((_, i) => tens[i] !== undefined && <Cord key={i} a={[X(tens[i]), 82]} b={[X(i), 150]} color={C.bad} on sag={0} />)}
        {SA.map((v, i) => <Card key={i} x={X(i) - 22} y={44} w={44} h={36} text={v} tone={A} dim={hit.includes(i)} />)}{hit.map((i) => <Cross key={i} x={X(i)} y={62} r={11} color={C.bad} />)}
        {sb.map((v, i) => <Card key={i} x={X(i) - 22} y={150} w={44} h={36} text={v} tone={B} dim={all && i >= 3} />)}{!n && <Label x={X(0)} y={172} color="#9aa5b1">vuoto</Label>}
        <Label x={w / 2} y={232} bold color="#d8f7e6">{`Restano: ${out.join("  ") || "nessuna riga"}`}</Label></>; }}</Scene>
      <Say>{all ? (n >= 3 ? "Ogni 10 di B ne cancella uno di A. Sono finiti tutti, e quelli in più in B **non fanno niente**." : `Ogni 10 di B ne cancella **uno** di A: ${n ? `${n === 2 ? "ne resta 1" : `ne restano ${3 - n}`}` : "qui non ce n'è nessuno, quindi A resta com'era, doppioni compresi"}.`) : n ? "Basta **un** 10 in B, e in A spariscono tutti. Quante volte compare non conta." : "In B non c'è niente da togliere. Ma `except` elimina comunque i doppioni, e di 10 ne resta uno."}</Say>
    </>
  );
}

// ---- order by ------------------------------------------------------------------------------------------------------------------------------------------------
const OB = (o, al) => `SELECT emp_id${al ? " id" : ""}, assigned_branch_id${al ? " branch" : ""}\nFROM employee\nWHERE title = 'Teller'\nUNION\nSELECT open_emp_id${al ? " id" : ""}, open_branch_id${al ? " branch" : ""}\nFROM account\nWHERE product_cd = 'SAV'\nORDER BY ${o}`;
const SORT = { emp_id: ["order by emp_id", OB("emp_id"), "Dodici righe, in ordine. `emp_id` è il nome della colonna **nella prima** query, e il risultato si chiama così."], open_emp_id: ["order by open_emp_id", OB("open_emp_id"), "Un errore. `open_emp_id` è un nome della seconda query, e nel risultato non c'è più."], id: ["Con gli alias", OB("id", true), "Lo stesso alias in tutte e due le query. Non devi più ricordarti quale delle due viene prima."] };
function Sorted() {
  const [k, setK] = useState("emp_id"), [, sql, text] = SORT[k];
  return (
    <>
      <Toggle label="L'ultima riga" value={k} onChange={setK} options={Object.entries(SORT).map(([x, v]) => [x, v[0]])} />
      <Console {...PSQL} lines={[{ ask: sql + ";" }, reply(sql)]} min={24} />
      <Say>{text}</Say>
    </>
  );
}

// ---- l'ordine degli operatori: contiamo le righe ----------------------------------------------------------------------------------------------------------------
const Q1 = "SELECT cust_id\nFROM account\nWHERE product_cd IN ('SAV', 'MM')", Q2 = "SELECT a.cust_id\nFROM account a INNER JOIN branch b\n  ON a.open_branch_id = b.branch_id\nWHERE b.name = 'Woburn Branch'", Q3 = "SELECT cust_id\nFROM account\nWHERE avail_balance BETWEEN 500 AND 2500", Q4 = "SELECT cust_id\nFROM account\nWHERE product_cd = 'CD'\n  AND avail_balance < 1000";
const TURN = { uno: ["union all, poi union", ["UNION ALL", "UNION"]], due: ["union, poi union all", ["UNION", "UNION ALL"]] };
export const counts = (k) => { const [a, b] = TURN[k][1]; return [ask(Q1).rows.length, ask(`${Q1}\n${a}\n${Q2}`).rows.length, ask(`${Q1}\n${a}\n${Q2}\n${b}\n${Q3}`).rows.length]; };
const alone = [Q1, Q2, Q3].map((q) => ask(q).rows.length);
function Turns() {
  const [k, setK] = useState("uno"), ops = TURN[k][1], n = counts(k);
  return (
    <>
      <Toggle label="Gli operatori, dall'alto" value={k} onChange={setK} options={Object.entries(TURN).map(([x, v]) => [x, v[0]])} />
      <Scene h={330} label={`${n[0]} righe, poi ${n[1]}, poi ${n[2]}`}>{(w) => { const nr = w < 560, x1 = nr ? 6 : w / 2 - 290, x2 = nr ? w * 0.54 : w / 2 + 70, per = nr ? 7 : 9, s = nr ? 11 : 14, step = s * 1.3; return [0, 1, 2].map((i) => { const y = 40 + i * 104, res = [C.idle, C.ok, C.ok][i]; return <g key={i}>
        {i > 0 && <><Op x={x1} y={y - 26} text={ops[i - 1]} tone={ops[i - 1] === "UNION" ? "#7ee787" : "#aab4c1"} /><path d={`M${x2 + 30} ${y - 40}v22m-6 -7l6 7l6 -7`} stroke="#7d8896" strokeWidth={2.4} fill="none" /></>}
        <Label x={x1} y={y + 8} anchor="start" bold>{`${i + 1}ª query: ${alone[i]}`}</Label><Heap x={x1} y={y + 18} n={alone[i]} per={per} s={s} color={[A, B, C.server][i]} />
        <Label x={x2} y={y + 8} anchor="start" bold color="#fff">{i ? `in mano: ${n[i]}` : "in mano: 7"}</Label><Heap x={x2} y={y + 18} n={n[i]} per={per} s={s} color={res} /></g>; }); }}</Scene>
      <Stats items={[[n[2], "righe alla fine", C.ok], [ask(`${Q1} UNION ${Q2} UNION ${Q3}`).rows.length, "clienti diversi", C.idle]]} />
      <Say>{k === "uno" ? "`union` arriva **per ultima**, e ripulisce tutto quello che trova: anche i doppioni lasciati da `union all`. Restano nove righe, una per cliente." : "`union` ripulisce le prime due, poi `union all` ci butta sopra la terza **senza guardare**. Diciassette righe, e i doppioni sono tornati."}</Say>
      <Code lang="sql" text={`${Q1}\n${ops[0]}\n${Q2}\n${ops[1]}\n${Q3};`} label="La query del libro" on={[3, 8]} />
    </>
  );
}

// ---- parentesi ------------------------------------------------------------------------------------------------------------------------------------------------------
const set = (sql) => col(`SELECT DISTINCT cust_id FROM (${sql}) x ORDER BY cust_id`).join(" ") || "nessuno";
const WITH = `(${Q1} UNION ALL ${Q2}) INTERSECT (${Q3} EXCEPT ${Q4})`, BARE = `${Q1} UNION ALL ${Q2} INTERSECT ${Q3} EXCEPT ${Q4}`;
export const finals = () => [col(`${WITH} ORDER BY 1`).join(" "), col(`${BARE} ORDER BY 1`).join(" ")];
const BR = {
  con: ["Con le parentesi", [[0, 1, 1, 6, 6, 24], [2, 3, 2, 6, 6, 24], [0.5, 2.5, 3, 38, 38, 74]], [`Prima coppia: ${set(`${Q1} UNION ALL ${Q2}`)}`, `Seconda coppia: ${set(`${Q3} EXCEPT ${Q4}`)}`], "Le due coppie si calcolano per conto loro, e `intersect` arriva **alla fine**. Il cliente 8 resta fuori: non ha conti fra 500 e 2.500 dollari."],
  senza: ["Senza", [[1, 2, 1, 6, 6, 24], [0, 1.5, 2, 6, 38, 54], [0.75, 3, 3, 68, 6, 84]], [`Woburn e saldo: ${set(`${Q2} INTERSECT ${Q3}`)}`, `Con la prima query: ${set(`${Q1} UNION ALL (${Q2} INTERSECT ${Q3})`)}`], "`intersect` ha la **precedenza**, quindi si prende le due query che gli stanno accanto. La prima query arriva dopo, e il cliente 8 con lei: nessuno gli ha chiesto il saldo."],
};
function Parens() {
  const [k, setK] = useState("con"), [, br, mid, text] = BR[k], out = finals()[k === "con" ? 0 : 1], names = ["Risparmio o money market", "Conti aperti a Woburn", "Saldo da 500 a 2.500", "CD sotto i 1.000"], ops = ["UNION ALL", "INTERSECT", "EXCEPT"];
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={Object.entries(BR).map(([x, v]) => [x, v[0]])} />
      <Scene h={330} label={`Clienti: ${out}`}>{(w) => { const W = Math.min(300, w - 108), x = (w - W - 96) / 2, Y = (i) => 14 + i * 80; return <>{names.map((n, i) => <Strip key={n} x={x} y={Y(i)} w={W} name={n} list={set([Q1, Q2, Q3, Q4][i])} tone={[A, B, C.server, C.idle][i]} />)}{ops.map((o, i) => <Op key={o} x={x + 16} y={Y(i) + 60} text={o} tone={o === "INTERSECT" ? "#7ee787" : "#aab4c1"} />)}{br.map(([a, b, n, xa, xb, col]) => <Brace key={n} x={x + W + xa} xb={x + W + xb} col={x + W + col} y0={Y(a) + 20} y1={Y(b) + 20} n={n} color={[C.client, C.cache, C.ok][n - 1]} />)}</>; }}</Scene>
      <Say>{`**1.** ${mid[0]}. **2.** ${mid[1]}. **3.** Risultato: **${out}**. ${text}`}</Say>
    </>
  );
}

export const scenes = { comune: Common, meno: Minus, uno: Cancel, ordina: Sorted, turni: Turns, graffe: Parens };
export const checks = [
  { name: "libro, p. 106: vuoto, poi 10", got: () => [inter("persone").length, inter("woburn").join()], want: [0, "10"] },
  { name: "libro, p. 107: 11 e 12; al contrario niente", got: () => [minus(false).join(" "), minus(true).length], want: ["11 12", 0] },
  { name: "libro, p. 108: except e except all", got: () => [except(SA, ["10", "10"]).join(" "), exceptAll(SA, ["10", "10"]).sort().join(" ")], want: ["11 12", "10 11 12"] },
  { name: "except all: modello e motore", got: () => [0, 1, 3].map((n) => exceptAll(SA, Array(n).fill("10")).length), want: [5, 4, 2] },
  { name: "libro, p. 109: dodici righe ordinate, poi errore", got: () => [ask(SORT.emp_id[1]).rows.length, ask(SORT.emp_id[1]).rows[4].join(":"), !!ask(SORT.open_emp_id[1]).error], want: [12, "10:2", true] },
  { name: "libro, pp. 110-111: 9 e 17 righe", got: () => [counts("uno").join(" "), counts("due").join(" ")], want: ["7 14 9", "7 8 17"] },
  { name: "con e senza parentesi", got: finals, want: ["1 2 3 4 9", "1 2 3 4 8 9"] },
];

const P2 = "Gli operatori", P3 = "Le regole";
export const lessons = [
  {
    id: "intersect", n: "7", part: P2, title: "La parte in mezzo", subtitle: "intersect", pages: "106",
    open: `Fra chi lavora a Woburn, chi **ci ha anche aperto dei conti**? Le due liste le abbiamo già, sono quelle della lezione prima. Con \`union\` le abbiamo sommate. Adesso ci interessa soltanto chi compare in tutte e due, cioè la parte in mezzo ai cerchi.`,
    blocks: [
      { type: "text", ref: "intersect", title: "Stesse query, altro operatore", body: `Al posto di \`union\` si scrive \`intersect\`, e il resto non cambia. Il risultato sono le righe che escono **da tutte e due** le query, una volta sola.

Se le due liste non hanno niente in comune, il risultato è l'insieme vuoto: zero righe, e nessun errore.` },
      { type: "scene", id: "comune", title: "Vuoto, e poi uno", intro: "Le due coppie di query del libro.", caption: "Nella prima i numeri dicono quante righe ha ogni query. Nella seconda i gettoni sono gli `emp_id`." },
      { type: "text", title: "E intersect all?", body: `Lo standard prevede anche \`intersect all\`, che nella parte in comune **tiene i doppioni**: se una riga c'è due volte di qua e tre di là, esce due volte. Serve di rado.` },
      { type: "today", body: `L'autore scriveva senza poter eseguire queste query: il suo MySQL non aveva né \`intersect\` né \`except\`, e nel 2009 \`intersect all\` ce l'aveva solo DB2. MySQL li ha [dalla versione 8.0.31](https://dev.mysql.com/doc/relnotes/mysql/8.0/en/news-8-0-31.html), del 2022. PostgreSQL ha tutte e sei le forme, \`all\` comprese.` },
      { type: "check", id: "c-comune", q: "Un'altra query chiede la stessa cosa con un join: `employee` unita ad `account` su `emp_id = open_emp_id`, filiale 2 da tutte e due le parti. Quante righe dà, se Roberts ha aperto sette conti?", answer: 2, options: [
        ["Una, come `intersect`", "Il join tiene tutte le coppie valide, e Roberts ne ha sette."],
        ["Zero", "Le coppie ci sono: è la condizione di `emp_id`."],
        ["Sette, e servirebbe un `distinct`", "`intersect` confronta righe intere e toglie i doppioni da sé."]] },
    ],
    recap: ["`intersect` tiene le righe che escono da tutte e due le query, una volta sola."],
    words: [["intersect", "Le righe che escono da tutte e due le query."]],
  },
  {
    id: "except", n: "8", part: P2, title: "Il primo, meno il secondo", subtitle: "except", pages: "107",
    open: `Le domande più utili sono spesso su quello che **non** è successo. Chi lavora a Woburn e non ci ha mai aperto un conto? In nessuna tabella c'è scritto «mai». C'è una lista di chi ci lavora e una di chi ha aperto conti: basta togliere la seconda dalla prima.`,
    blocks: [
      { type: "text", ref: "except", title: "Una sottrazione", body: `\`except\` restituisce le righe della prima query che **non** escono dalla seconda. Delle tre operazioni è l'unica in cui l'ordine conta, come in una sottrazione: 3 meno 1 non è 1 meno 3.` },
      { type: "scene", id: "meno", title: "Chi manca all'appello", intro: "Poi scambia le due query.", caption: "La prima è la query del libro, la seconda è la stessa al contrario." },
      { type: "today", body: `In Oracle si chiamava solo \`minus\`, un nome fuori dallo standard. [Dalla versione 21c](https://docs.oracle.com/en/database/oracle/oracle-database/21/sqlrf/The-UNION-ALL-INTERSECT-MINUS-Operators.html) si può scrivere anche \`except\`.` },
      { type: "work", body: "Per dire «mai» hai già visto `not in`, con il suo difetto: un null nella lista, e non esce più niente. `except` quel difetto non ce l'ha, perché nel confrontare le righe **due null contano come uguali**. In compenso toglie i doppioni." },
      { type: "check", id: "c-meno", q: "Vuoi le bici che non sono **mai** state noleggiate, con il modello. `SELECT bike_id, model FROM bike EXCEPT SELECT bike_id FROM rental` non parte. Perché?", answer: 0, options: [
        ["Le due query non hanno lo stesso numero di colonne", "La regola vale per tutti gli operatori. Trova prima i numeri con `except`, poi unisci il risultato a `bike` per avere il modello."],
        ["`except` non accetta tabelle diverse", "Le tabelle possono essere quelle che vuoi: contano le colonne."],
        ["Manca `distinct` nella seconda", "`except` i doppioni li gestisce già."]] },
    ],
    recap: ["`except` toglie dalla prima query le righe della seconda.", "Qui l'ordine conta."],
    words: [["except", "Le righe della prima query che non escono dalla seconda. In Oracle si chiamava solo `minus`."]],
  },
  {
    id: "exceptall", n: "9", part: P2, title: "Uno contro uno", subtitle: "except all", pages: "107–108",
    open: `Hai cinque biglietti in tasca, e tre sono uguali. Un amico ti dice: «Togli quelli che ho io», e lui di quello ne ha **due**. Ne butti via tre, o due? Dipende da che cosa intendeva, e per questo di \`except\` esistono due versioni.`,
    blocks: [
      { type: "text", ref: "except", title: "Tutti, oppure uno per uno", body: `• \`except\` guarda **se** una riga c'è nella seconda query. Se c'è, spariscono tutte le sue copie.
• \`except all\` guarda **quante volte** c'è. Ogni copia della seconda ne cancella una della prima, e basta.

Con A = 10, 11, 12, 10, 10 e B = 10, 10, il primo dà 11 e 12. Il secondo dà 10, 11 e 12.` },
      { type: "scene", id: "uno", title: "Cancella i 10", intro: "Cambia l'operatore, e quante copie ci sono in B.", caption: "Con due copie in B è l'esempio del libro." },
      { type: "work", body: "`except all` serve quando i doppioni **vogliono dire qualcosa**: due movimenti uguali sullo stesso conto sono due movimenti, non un errore. Per controllare che una copia di una tabella sia completa ci vuole questo: `except` direbbe «nessuna differenza» anche se nella copia ne manca uno." },
      { type: "check", id: "c-uno", q: "A = 7, 7, 7, 8 e B = 7, 9. Che cosa dà `A except all B`?", answer: 1, options: [
        ["8", "Così farebbe `except`: il 7 c'è in B, quindi via tutti."],
        ["7, 7, 8", "Il 7 di B ne cancella uno. Il 9 non trova niente da cancellare."],
        ["7, 8", "Sarebbe se poi togliessi anche i doppioni rimasti. `all` li lascia."]] },
    ],
    recap: ["`except` cancella tutte le copie, `except all` una per una."],
    words: [["except all", "Ogni copia della seconda query ne cancella una della prima."]],
  },
  {
    id: "ordinare", n: "10", part: P3, title: "In fila, una volta sola", subtitle: "order by in una query composta", pages: "108–109",
    open: `Il risultato di due query è un elenco solo, e lo vuoi **in ordine**. Dove metti \`order by\`? Dopo la prima, dopo la seconda, dopo tutte e due? E se la stessa colonna si chiama \`emp_id\` in una e \`open_emp_id\` nell'altra, quale dei due nomi usi?`,
    blocks: [
      { type: "text", ref: "sort", title: "In fondo, con i nomi della prima", body: `C'è **un solo \`order by\`**, dopo l'ultima query, e vale per tutto il risultato.

I nomi delle colonne li decide **la prima query**. Quelli della seconda spariscono: servono solo a prendere i dati.` },
      { type: "scene", id: "ordina", title: "Quale nome capisce", intro: "Prova i tre modi di scrivere l'ultima riga.", caption: "La query del libro: i cassieri con la loro filiale, e chi ha aperto conti di risparmio con la filiale del conto." },
      { type: "text", title: "Il consiglio dell'autore", body: `Dai alle colonne **gli stessi alias** in tutte e due le query. Se un giorno qualcuno scambia le due metà, l'\`order by\` funziona ancora.` },
      { type: "check", id: "c-ordina", q: "Il risultato ha 12 righe. I cassieri sono 9, e i conti di risparmio 4. Dov'è finita la tredicesima?", answer: 2, options: [
        ["L'ha tolta `order by`", "`order by` cambia la posizione delle righe, non quante sono."],
        ["Era un conto senza impiegato", "Tutti i conti hanno chi li ha aperti."],
        ["Era un doppione, e l'ha tolto `union`", "Fra i quattro conti di risparmio c'è due volte la stessa coppia: `10, 2`, Roberts a Woburn."]] },
    ],
    recap: ["Un solo `order by`, in fondo.", "I nomi delle colonne sono quelli della prima query."],
  },
  {
    id: "precedenza", n: "11", part: P3, title: "Chi arriva per ultimo pulisce", subtitle: "L'ordine degli operatori", pages: "109–111",
    open: `Tre query e due operatori: \`union all\` e \`union\`. Li hai messi in un certo ordine senza pensarci troppo, tanto **sommano tutti e due**. Poi un collega li scambia, «per ordine alfabetico», e il report passa da 9 righe a 17. Che cosa è cambiato?`,
    blocks: [
      { type: "text", ref: "prec", title: "Dall'alto in basso", body: `Una query composta con tre o più query si calcola **dall'alto in basso**. Il primo operatore lavora sulle prime due, il secondo sul loro risultato e sulla terza, e così via.

Quindi \`union\` toglie i doppioni di quello che ha **in mano in quel momento**. Non può sapere che cosa arriverà dopo.` },
      { type: "scene", id: "turni", title: "Quante righe in mano, a ogni passo", intro: "Scambia i due operatori, e segui i mucchi.", caption: "Le tre query e i due risultati sono quelli del libro." },
      { type: "check", id: "c-turni", q: "Quattro query, e alla fine non vuoi doppioni. Vuoi anche far lavorare il server il meno possibile. Che cosa scrivi?", answer: 0, options: [
        ["`union all`, `union all`, `union`", "Le righe si confrontano una volta sola, alla fine."],
        ["`union`, `union`, `union`", "Il risultato è giusto. In teoria si confronta tre volte, anche se molti server se ne accorgono e lo fanno una volta."],
        ["`union`, `union all`, `union all`", "Pulisce subito e poi sporca: i doppioni delle ultime due restano."]] },
    ],
    recap: ["Dall'alto in basso: un `union` pulisce solo quello che è già arrivato."],
    words: [["Precedenza", "Quale operatore si applica prima quando ce n'è più di uno."]],
  },
  {
    id: "parentesi", n: "12", part: P3, title: "Quattro query e due graffe", subtitle: "La precedenza di intersect, e le parentesi", pages: "111",
    open: `«Dall'alto in basso» ha **un'eccezione**. È la stessa che conosci dall'aritmetica: in 2 + 3 × 4 il conto non comincia da sinistra. Fra gli insiemi, la moltiplicazione è \`intersect\`. E come in aritmetica, se vuoi un altro ordine ci sono le parentesi.`,
    blocks: [
      { type: "text", ref: "prec", title: "Intersect passa davanti", body: `Lo standard dà a \`intersect\` la **precedenza** sugli altri operatori: si calcola per primo, dovunque sia scritto. \`union\` ed \`except\` stanno alla pari, e fra loro vale l'ordine in cui li scrivi.

Con le **parentesi** decidi tu quali query si combinano prima.` },
      { type: "scene", id: "graffe", title: "La stessa query, con e senza", intro: "Le graffe dicono chi si calcola per primo: 1, 2, 3.", caption: "La query con le parentesi è quella del libro, che non ne stampa il risultato. Accanto a ogni query ci sono i clienti che trova, una volta ciascuno." },
      { type: "today", body: `Il MySQL dell'autore non accettava le parentesi, e lui doveva sistemare le query nell'ordine giusto. Oggi [le accetta](https://dev.mysql.com/doc/refman/8.0/en/parenthesized-query-expressions.html), e anche lì \`intersect\` passa davanti.` },
      { type: "work", body: "Se in una query ci sono due operatori diversi, metti le parentesi anche quando non servono. Chi legge non si ricorda la regola, e spesso nemmeno chi scrive." },
      { type: "check", id: "c-graffe", q: "`A union B intersect C`. Vuoi quelli che stanno in C, e in più in A oppure in B. Va bene così?", answer: 1, options: [
        ["Sì: si legge da sinistra", "`intersect` passa davanti: prima si calcola B con C, poi si aggiunge A **tutto intero**."],
        ["No: serve `(A union B) intersect C`", "Così prima si mettono insieme A e B, e poi si tiene solo chi è in C."],
        ["No: serve `A union (B intersect C)`", "Quella è la stessa query di partenza, con le parentesi scritte."]] },
    ],
    recap: ["`intersect` si calcola prima degli altri. Con le parentesi decidi tu."],
  },
];
