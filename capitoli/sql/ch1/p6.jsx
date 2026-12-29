// «SQL Examples»: la query di George, le tre clausole, le modifiche. Poi «What Is MySQL?» e «What's in Store»
import { useState } from "react";
import { C, Hint, Stats, Tick, Toggle } from "base";
import { Badge, Glow, Label, Scene } from "kit";
import { Defs, INK, Sheet, lay } from "./draw.jsx";
import { Scissors, Sieve, Tally, Unit } from "./draw2.jsx";
import { About, Console, Sql } from "./ui.jsx";
import { ACCOUNT, PRODUCT, TXN, only } from "./bank.js";

// ---- la query di George, riga per riga -----------------------------------------------------------------------------------------
// Dalla banca di prova del libro (capitolo 2), solo le righe che servono. «…» sta per tutte le altre
const IND = { name: "individual", cols: [{ name: "cust_id", key: "pk" }, { name: "fname" }, { name: "lname" }], rows: [["1", "James", "Hadley"], ["2", "Susan", "Tingley"], ["…", "", ""], ["8", "George", "Blake"], ["9", "Richard", "Farley"]] };
const PRO = { name: "product", cols: [{ name: "product_cd", key: "pk" }, { name: "name" }], rows: [["CD", "certificate of deposit"], ["CHK", "checking account"], ["MM", "money market account"], ["SAV", "savings account"], ["…", ""]] };
const ACC = { name: "account", cols: [{ name: "account_id", key: "pk" }, { name: "product_cd", key: "fk" }, { name: "cust_id", key: "fk" }], rows: [["14", "CHK", "6"], ["…", "", ""], ["18", "CHK", "8"], ["19", "SAV", "8"], ["21", "CHK", "9"]] };
const MOV = { name: "transaction", cols: [{ name: "txn_id", key: "pk" }, { name: "txn_type_cd" }, { name: "account_id", key: "fk" }, { name: "amount" }, { name: "txn_date" }], rows: [["…", "", "", "", ""], ["11", "DBT", "18", "100.00", "2008-01-05"], ["…", "", "", "", ""]] };
const LONG = `SELECT t.txn_id, t.txn_type_cd, t.txn_date, t.amount
FROM individual i
  INNER JOIN account a ON i.cust_id = a.cust_id
  INNER JOIN product p ON p.product_cd = a.product_cd
  INNER JOIN transaction t ON t.account_id = a.account_id
WHERE i.fname = 'George' AND i.lname = 'Blake'
  AND p.name = 'checking account';`;
const SHORT = `SELECT t.txn_id, t.txn_type_cd, t.txn_date, t.amount
FROM account a
  INNER JOIN transaction t ON t.account_id = a.account_id
WHERE a.cust_id = 8 AND a.product_cd = 'CHK';`;
const SEL = ["Che cosa vuoi indietro", "Quattro colonne, tutte di `transaction`. La `t.` davanti dice da quale tabella vengono: serve quando più tabelle hanno colonne con lo stesso nome."];
const TX = ["Il conto, e i suoi movimenti", "Per ogni conto, le righe di `transaction` che hanno lo stesso `account_id`. È la stessa mossa ogni volta: una chiave esterna da una parte, una chiave primaria dall'altra."];
// Per ogni riga della query: titolo, spiegazione, e che cosa si accende (i persone, a conti, p prodotti, t movimenti)
const EXPLAIN = {
  lunga: [[...SEL, { t: "cells" }], ["Da dove si parte", "Dalla tabella delle persone. La `i` è un soprannome, un *alias*, per non riscrivere `individual` ogni volta.", { i: "all" }], ["Le persone, e i loro conti", "Le righe di `account` con lo stesso `cust_id`. Dopo `ON` c'è il confronto che facevi con il dito.", { i: 0, a: 2 }], ["Il conto, e il suo tipo", "Le righe di `product` con lo stesso `product_cd`. Serve solo perché del prodotto conosciamo il nome e non il codice.", { p: 0, a: 1 }], [...TX, { a: 0, t: 2 }], ["Di chi", "Fra tutte le persone, una: George Blake. Passa la riga 8.", { i: "r3" }], ["E di quale conto", "Fra tutti i prodotti, uno: *checking account*. Passa la riga CHK.", { p: "r1" }]],
  corta: [[...SEL, { t: "cells" }], ["Da dove si parte", "Stavolta direttamente dai conti: le persone e i prodotti non servono più.", { a: "all" }], [...TX, { a: 0, t: 2 }], ["Quale conto", "Quello del cliente 8 con prodotto CHK. Sono i due valori che prima si andavano a cercare nelle altre due tabelle.", { a: "r2" }]],
};
const TINT = { i: INK.customer, a: INK.account, p: INK.product, t: INK.transaction };
export const answer = (cust, prod) => MOV.rows.filter((m) => ACC.rows.some((a) => a[0] === m[2] && a[2] === cust && a[1] === prod)).map((m) => m[0]);
function George() {
  const [which, setWhich] = useState("lunga"), [line, setLine] = useState(2), list = EXPLAIN[which], [title, text, lit] = list[line], short = which === "corta";
  return (
    <>
      <Toggle value={which} onChange={(v) => { setWhich(v); setLine(v === "lunga" ? 2 : 3); }} options={[["lunga", "Partendo dai nomi", "George, Blake, checking account"], ["corta", "Se sai già i codici", "cliente 8, prodotto CHK"]]} />
      <Sql text={short ? SHORT : LONG} on={[line]} choose={setLine} label="La query, una riga alla volta" />
      <Scene h={(w) => (w < 840 ? 674 : 372)} label={`Le quattro tabelle con in evidenza: ${title}`}>
        {(w) => {
          const s = w < 840, o = { bare: s, pad: s ? 5 : 8 }, x0 = (w - 800) / 2, I = lay({ ...IND, x: s ? 6 : x0, y: s ? 6 : 12, ...o }), P = lay({ ...PRO, x: s ? 6 : x0, y: s ? 362 : 192, ...o }), A = lay({ ...ACC, x: s ? w - 262 : x0 + 350, y: s ? 184 : 12, ...o }), T = lay({ ...(s ? only(MOV, ["txn_id", "account_id", "amount", "txn_date"]) : MOV), x: s ? 6 : x0 + 350, y: s ? 540 : 216, ...o });
          const draw = (id, at, map = (c) => c) => {
            const v = lit[id], unused = short && (id === "i" || id === "p"), idle = v === undefined;
            return <Sheet key={id} at={at} color={TINT[id]} opacity={unused ? 0.22 : idle ? 0.42 : 1} col={typeof v === "number" ? map(v) : undefined} row={(r) => (v === "all" || (typeof v === "string" && v === `r${r}`)) && TINT[id]} cell={(r, c) => v === "cells" && r === 1 && c !== map(2) && TINT[id]} off={(r) => typeof v === "string" && v[0] === "r" && v !== `r${r}`} />;
          };
          return <>{draw("i", I)}{draw("p", P)}{draw("a", A)}{draw("t", T, s ? (c) => [0, 1, 1][c] : undefined)}</>;
        }}
      </Scene>
      <About title={title} text={text} h={58} />
      <Console title="la risposta, con tutte e due le query" lines={[{ out: " txn_id | txn_type_cd |  txn_date  | amount\n--------+-------------+------------+--------\n     11 | DBT         | 2008-01-05 | 100.00\n(1 row)" }]} />
    </>
  );
}

// ---- from, where, select -----------------------------------------------------------------------------------------------------------------
const COLS = ["account_id", "cust_id", "balance"], BASE = only(ACCOUNT, COLS);
const WHEN = { niente: ["", () => true], ricchi: ["balance > 100", (r) => +r[2] > 100], sue: ["cust_id = 2", (r) => r[1] === "2"], due: ["balance > 100 AND cust_id = 2", (r) => +r[2] > 100 && r[1] === "2"] };
export const sift = (when, cols) => BASE.rows.filter(WHEN[when][1]).map((r) => cols.map((c) => r[COLS.indexOf(c)]));
function Sifter() {
  const [when, setWhen] = useState("ricchi"), [cols, setCols] = useState(["account_id", "balance"]), kept = BASE.rows.filter(WHEN[when][1]), out = sift(when, cols), flip = (c) => (on) => setCols((l) => (on ? COLS.filter((x) => x === c || l.includes(x)) : l.length > 1 ? l.filter((x) => x !== c) : l));
  return (
    <>
      <Toggle label="where: quali righe" value={when} onChange={setWhen} options={[["niente", "Nessuna condizione"], ["ricchi", "balance > 100"], ["sue", "cust_id = 2"], ["due", "Tutte e due"]]} />
      <p className="label">select: quali colonne</p><div className="controls">{COLS.map((c) => <Tick key={c} checked={cols.includes(c)} onChange={flip(c)}><code>{c}</code></Tick>)}</div>
      <Sql text={`SELECT ${cols.join(", ")}\nFROM account${WHEN[when][0] ? `\nWHERE ${WHEN[when][0]};` : ";\n "}`} label="La query composta" />
      <Scene h={(w) => (w < 860 ? 716 : 274)} label={`Dalla tabella intera restano ${kept.length} righe, e di quelle ${cols.length} colonne`}>
        {(w) => {
          const s = w < 860, o = { bare: true, pad: 5 }, gap = 104, x0 = s ? (w - 216) / 2 : (w - 648 - 2 * gap) / 2, y = s ? [40, 290, 540] : [62, 62, 62], x = (i) => (s ? x0 : x0 + i * (216 + gap));
          const a = lay({ ...BASE, x: x(0), y: y[0], ...o }), b = lay({ name: "account", cols: BASE.cols, rows: kept, x: x(1), y: y[1], ...o }), c = lay({ name: "result set", cols: BASE.cols.filter((q) => cols.includes(q.name)), rows: out, x: x(2), y: y[2], ...o });
          const m = (i) => (s ? [w / 2 - 74, y[i + 1] - 36] : [x(i) + 216 + gap / 2, 134]);
          return (
            <>
              {["from", "where", "select"].map((k, i) => <g key={k}><Badge x={(s ? w / 2 - 26 : x(i) + 12)} y={y[i] - (s ? 22 : 32)} n={i + 1} /><Label x={(s ? w / 2 - 8 : x(i) + 30)} y={y[i] - (s ? 17 : 27)} anchor="start" bold color="#e6edf3" mono>{k}</Label></g>)}
              <Sheet at={a} color={INK.account} off={(r) => !WHEN[when][1](BASE.rows[r])} /><Sheet at={b} color={INK.account} row={() => (when === "niente" ? null : INK.account)} /><Sheet at={c} color="#cbd5e1" />
              <Sieve x={m(0)[0]} y={m(0)[1]} r={s ? 27 : 34} /><Scissors x={m(1)[0]} y={m(1)[1]} s={s ? 0.95 : 1.2} />
            </>
          );
        }}
      </Scene>
      <Stats items={[[`${kept.length} su 5`, "righe passate dal setaccio", INK.account], [`${cols.length} su 3`, "colonne tenute"]]} />
    </>
  );
}

// ---- scrivere, correggere, contare ------------------------------------------------------------------------------------------------------------
// Messaggi copiati da PostgreSQL 19 sulle stesse tabelle
export const START = { product: PRODUCT.rows, transaction: TXN.rows };
const has = (db) => db.product.some((r) => r[0] === "CD");
export const COMMANDS = {
  insert: ["Inserisci", "INSERT INTO product (product_cd, name)\nVALUES ('CD', 'Certificate of Depysit');", (db) => (has(db) ? { db, n: 0, err: "ERROR:  duplicate key value violates unique constraint \"product_pkey\"\nDETAIL:  Key (product_cd)=(CD) already exists." } : { db: { ...db, product: [...db.product, ["CD", "Certificate of Depysit"]] }, n: 1, out: "INSERT 0 1", hot: "CD" })],
  fix: ["Correggi", "UPDATE product\nSET name = 'Certificate of Deposit'\nWHERE product_cd = 'CD';", (db) => { const n = has(db) ? 1 : 0; return { db: { ...db, product: db.product.map((r) => (r[0] === "CD" ? ["CD", "Certificate of Deposit"] : r)) }, n, out: `UPDATE ${n}`, hot: n ? "CD" : null }; }],
  miss: ["Correggi un codice sbagliato", "UPDATE product\nSET name = 'Certificate of Deposit'\nWHERE product_cd = 'CDD';", (db) => ({ db, n: 0, out: "UPDATE 0" })],
  read: ["Leggi", "SELECT name\nFROM product\nWHERE product_cd = 'CD';", (db) => { const r = db.product.find((x) => x[0] === "CD"); return { db, n: r ? 1 : 0, out: r ? `          name\n------------------------\n ${r[1]}\n(1 row)` : " name\n------\n(0 rows)", hot: r ? "CD" : null }; }],
  del: ["Cancella una riga", "DELETE FROM product\nWHERE product_cd = 'CD';", (db) => ({ db: { ...db, product: db.product.filter((r) => r[0] !== "CD") }, n: has(db) ? 1 : 0, out: `DELETE ${has(db) ? 1 : 0}` })],
  all: ["Cancella i movimenti, senza where", "DELETE FROM transaction;", (db) => ({ db: { ...db, transaction: [] }, n: db.transaction.length, out: `DELETE ${db.transaction.length}`, bad: db.transaction.length > 0 })],
  saved: ["Cancella i prodotti, senza where", "DELETE FROM product;", (db) => ({ db, n: 0, err: "ERROR:  update or delete on table \"product\" violates foreign key constraint\n        \"account_product_cd_fkey\" on table \"account\"\nDETAIL:  Key (product_cd)=(CHK) is still referenced from table \"account\"." })],
};
const first = () => ({ id: "insert", ...COMMANDS.insert[2](START) });
function Terminal() {
  const [now, setNow] = useState(first), run = (id) => () => setNow((s) => ({ id, ...COMMANDS[id][2](s.db) })), { db, n, hot, bad, err } = now;
  return (
    <>
      <div className="controls" role="group" aria-label="Il comando da eseguire">{Object.entries(COMMANDS).map(([id, [name]]) => <button key={id} className="btn" aria-pressed={now.id === id} onClick={run(id)}>{name}</button>)}<button className="btn" onClick={() => setNow(first())}>Ricomincia</button></div>
      <Scene h={(w) => (w < 760 ? 436 : 246)} label={`L'ultimo comando ha toccato ${n} righe`}>
        {(w) => {
          const s = w < 760, fill = db.transaction.length ? db.transaction.map((r) => [r[0], r[2], r[3]]) : [["", "", ""]], p = lay({ ...PRODUCT, rows: db.product, x: s ? Math.max(4, (w - 296) / 2) : w * 0.05, y: 14, pad: s ? 6 : 8, w: s ? 0 : 300 }), t = lay({ name: "transaction", cols: [{ name: "txn_id" }, { name: "account_id" }, { name: "amount" }], rows: fill, x: s ? 8 : w * 0.48, y: s ? 204 : 14, pad: 6 }), cx = s ? w - 66 : w * 0.87, cy = s ? 356 : 164;
          return <><Sheet at={p} color={INK.product} row={(r) => db.product[r][0] === hot && C.ok} /><Sheet at={t} color={INK.transaction} />{!db.transaction.length && <Label x={t.x + t.w / 2} y={t.end + 24} bold color="#fca5a5">vuota</Label>}{(bad || err) && <Glow x={cx} y={cy - 46} r={90} color={C.bad} opacity={0.6} />}<Tally x={cx} y={cy} w={s ? 96 : 132} value={err ? null : n} color={bad || err ? C.bad : C.ok} /><Label x={cx} y={cy + 24}>righe toccate</Label></>;
        }}
      </Scene>
      <Console lines={[{ ask: COMMANDS[now.id][1] }, err ? { err } : { out: now.out }]} min={7} />
    </>
  );
}

// ---- cinque server, la stessa frase ----------------------------------------------------------------------------------------------------------------
// Fonti: use-the-index-luke.com, «Querying Top-N Rows»; per Db2 la documentazione di IBM, che dalla 11.1 accetta LIMIT senza impostazioni
const SERVERS = ["PostgreSQL", "MySQL", "Oracle", "SQL Server", "Db2"];
export const SAY = {
  semplice: ["Una query normale", "SELECT cust_id, fname\nFROM individual\nWHERE lname = 'Smith';", ["ok", "ok", "ok", "ok", "ok"], "È il cuore di SQL, quello che copre tutto il libro. Va bene dappertutto, senza cambiare una lettera."],
  limit: ["Con LIMIT", "SELECT cust_id, fname\nFROM individual\nORDER BY lname\nLIMIT 10;", ["ok", "ok", "no", "no", "ok"], "Le prime dieci righe, come si scrivono quasi sempre in PostgreSQL e MySQL. È comodo, ma non è standard. Db2 lo accetta per compatibilità con gli altri, e IBM stessa sconsiglia di usarlo."],
  fetch: ["Con FETCH FIRST", "SELECT cust_id, fname\nFROM individual\nORDER BY lname\nFETCH FIRST 10 ROWS ONLY;", ["ok", "no", "ok", "quasi", "ok"], "La stessa richiesta scritta secondo lo standard, dal 2008. MySQL non la conosce. SQL Server la vuole preceduta da `OFFSET 0 ROWS`, e di suo userebbe `TOP`."],
};
function Dialects() {
  const [id, setId] = useState("semplice"), [, sql, states, text] = SAY[id];
  return (
    <>
      <Toggle value={id} onChange={setId} options={Object.entries(SAY).map(([k, v]) => [k, v[0]])} />
      <Sql text={sql} label="La query mandata a tutti" />
      <Scene h={(w) => (w < 700 ? 366 : 206)} label={SERVERS.map((n, i) => `${n}: ${states[i]}`).join(", ")}>
        {(w, n, H) => {
          const s = w < 700, uw = s ? Math.min(100, (w - 44) / 3) : Math.min(140, (w - 90) / 5), rows = s ? [[0, 1, 2], [3, 4]] : [[0, 1, 2, 3, 4]];
          return rows.map((list, r) => { const y = s ? 172 + r * 180 : H - 22; return <g key={r}><rect x={0} y={y} width={w} height={12} fill="url(#k-floor)" /><line x1={0} x2={w} y1={y} y2={y} stroke="#ffffff14" />{list.map((k, j) => <Unit key={k} x={(w * (j + 0.5)) / list.length - 5} y={y} w={uw} name={SERVERS[k]} state={states[k]} />)}</g>; });
        }}
      </Scene>
      <About title={SAY[id][0]} text={text} h={72} />
    </>
  );
}

const W = (F) => () => <><Defs /><F /></>;
export const scenes = { inglese: W(George), setaccio: W(Sifter), modifica: W(Terminal), dialetti: W(Dialects) };
const play = (...ids) => ids.reduce((s, id) => COMMANDS[id][2](s.db), { db: START });
export const checks = [
  { name: "libro, p. 10: la query di George restituisce il movimento 11", got: () => answer("8", "CHK"), want: ["11"] },
  { name: "le spiegazioni sono tante quante le righe delle due query", got: () => [LONG.split("\n").length === EXPLAIN.lunga.length, SHORT.split("\n").length === EXPLAIN.corta.length], want: [true, true] },
  { name: "setaccio: balance > 100 e cust_id = 2, due colonne", got: () => sift("due", ["account_id", "balance"]), want: [["105", "783.64"], ["106", "500.00"]] },
  { name: "libro, p. 11-12: insert, poi update corregge una riga", got: () => [play("insert").n, play("insert", "fix").n, play("insert", "fix").db.product.at(-1)[1]], want: [1, 1, "Certificate of Deposit"] },
  { name: "libro, p. 12: update su una chiave che non c'è, zero righe", got: () => [play("insert", "miss").n, play("fix").n], want: [0, 0] },
  { name: "libro, p. 12: delete senza where le cancella tutte, sette", got: () => [play("all").n, play("all").db.transaction.length, play("all", "all").n], want: [7, 0, 0] },
  { name: "la chiave esterna salva i prodotti", got: () => play("saved").db.product.length, want: 4 },
];

const P = "SQL Examples", P2 = "What Is MySQL?";
const TOPN = "https://use-the-index-luke.com/sql/partial-results/top-n-queries", IBM = "https://www.ibm.com/docs/en/SSEPGG_11.1.0/com.ibm.db2.luw.sql.ref.doc/doc/r0059212.html";
export const lessons = [
  {
    id: "query", n: "17", part: P, title: "La strada di George, in un comando solo", subtitle: "La prima query vera", pages: "10–11",
    open: `Qualche pagina fa abbiamo trovato i movimenti di George [a mano](#strada): tre tabelle per scoprire tre valori, e la quarta per usarli. Il libro aveva promesso che sarebbe bastato un comando. Eccolo. A prima vista fa un po' paura. Ma **ogni riga è un passo che hai già fatto con il dito**, e puoi guardarle una per una.`,
    blocks: [
      { type: "text", ref: "examples", title: "Una banca più grande", body: `Prima un avvertimento, perché i dati non sono quelli di prima. Le quattro tabelle con George e Sue erano un esempio in piccolo. Da qui il libro usa la sua **banca di prova**: lì le persone stanno in \`individual\`, George è il cliente 8, e il conto corrente si chiama \`checking account\`. Di movimenti ne ha uno solo.` },
      { type: "scene", id: "inglese", title: "Sette righe, quattro tabelle", intro: "Tocca una riga della query e guarda di che cosa parla.", caption: "Le tabelle mostrano solo le righe che servono: i puntini stanno per tutte le altre." },
      { type: "text", title: "Meno tabelle, se sai già qualcosa", body: `Con i nomi servono quattro tabelle, perché due vanno aperte solo per tradurre: da «George Blake» a 8, da «checking account» a CHK. Se quei due codici li hai già, bastano \`account\` e \`transaction\`.

Capita di continuo. In un'API l'identificativo dell'utente arriva con la richiesta, e la query parte da lì. **Prima di scrivere un join, chiediti se quella tabella ti serve davvero**, o se il valore ce l'hai già in mano.` },
      { type: "check", id: "c-tabelle", q: "Nella query lunga vuoi aggiungere, accanto a ogni movimento, il nome del prodotto. Che cosa devi cambiare?", answer: 0, options: [
        ["Solo la prima riga, aggiungendo `p.name`", "`product` è già nella query. Basta chiedere anche una sua colonna."],
        ["Serve un altro join con `product`", "C'è già, è la quarta riga. Finora si usava solo per filtrare."],
        ["La riga del `where`", "`where` decide quali righe passano. Che cosa si vede lo decide `select`."]] },
    ],
    recap: ["Ogni `inner join … on` è un confronto fra una chiave esterna e una primaria.", "`where` tiene solo le righe che interessano, `select` sceglie le colonne.", "Le tabelle che servono solo a tradurre un nome in un codice si possono saltare, se il codice c'è già."],
    words: [["Alias", "Un nome corto dato a una tabella dentro una query, come `t` per `transaction`."], ["Inner join", "Il join che tiene solo le righe che trovano una corrispondenza."]],
  },
  {
    id: "clausole", n: "18", part: P, title: "Da dove, quali righe, quali colonne", subtitle: "Le tre clausole, e l'ordine in cui pensarle", pages: "11",
    open: `La query di George era lunga, ma era fatta di tre pezzi soltanto: \`select\`, \`from\`, \`where\`. Quasi tutte quelle che scriverai li hanno. C'è però un trucco che nessuno dice subito: si scrivono in un ordine **e si pensano in un altro**. Chi si blocca davanti a una query vuota di solito sta cominciando dalla parte sbagliata.`,
    blocks: [
      { type: "text", ref: "examples", title: "Tre clausole", body: `Una query è divisa in **clausole**. Ce ne sono altre per compiti particolari, ma queste tre ci sono quasi sempre:

• \`select\`: una o più cose da restituire;
• \`from\`: uno o più posti da cui prenderle;
• \`where\`: una o più condizioni che le righe devono rispettare.

Fra \`/*\` e \`*/\` puoi mettere dei **commenti**, che il server salta. Due trattini, \`--\`, commentano fino a fine riga.` },
      { type: "scene", id: "setaccio", title: "Setaccio e forbici", intro: "Cambia la condizione e le colonne. La query si riscrive da sola.", caption: "`where` lavora sulle righe intere, `select` sulle colonne di quelle rimaste." },
      { type: "text", title: "Si comincia dal from", body: `Il libro consiglia quest'ordine, e conviene farne un'abitudine:

1. quali tabelle servono? Vanno nel \`from\`;
2. quali righe non interessano? Le condizioni vanno nel \`where\`;
3. quali colonne si vogliono vedere? Solo adesso si scrive il \`select\`.

Proviamo con «tutti i clienti che di cognome fanno Smith». La tabella è \`individual\`. La condizione è \`lname = 'Smith'\`. Le colonne sono \`cust_id\` e \`fname\`: il cognome non serve, è lo stesso per tutti.` },
      { type: "check", id: "c-where", q: "In `SELECT account_id FROM account WHERE balance > 100` la colonna `balance` non compare nel `select`. La query funziona?", answer: 1, options: [
        ["No, si può filtrare solo su colonne che si restituiscono", "Il `where` guarda le righe intere della tabella, prima che le forbici taglino."],
        ["Sì, il filtro lavora prima della scelta delle colonne", "È l'ordine in cui conviene pensarla: `from`, `where`, `select`. Prova con la figura: togli `balance` dalle colonne e lascia la condizione."],
        ["Sì, ma restituisce anche `balance`", "Restituisce solo quello che c'è nel `select`."]] },
    ],
    recap: ["`from` dice dove, `where` quali righe, `select` quali colonne.", "Si scrive partendo da `select`, si pensa partendo da `from`.", "Si può filtrare su una colonna che non si mostra."],
    words: [["Clausola (clause)", "Una delle parti di una query: `select`, `from`, `where`…"], ["Commento (comment)", "Testo che il server ignora, fra `/*` e `*/` oppure dopo `--`."]],
  },
  {
    id: "modifiche", n: "19", part: P, title: "Scrivere, correggere, contare le righe", subtitle: "Insert, update, delete, e la risposta da non ignorare", pages: "11–12",
    open: `Finora abbiamo solo letto, e leggere non fa danni. Le altre tre istruzioni sui dati invece cambiano le cose, e **non chiedono conferma**. Non c'è un «sei sicuro?», e non c'è un tasto per tornare indietro. C'è però una risposta, una riga sola, che quasi tutti ignorano. È il modo più semplice per accorgersi in tempo di un errore.`,
    blocks: [
      { type: "text", ref: "examples", title: "Un prodotto nuovo, con un refuso", body: `La banca aggiunge il certificato di deposito, un conto vincolato, con codice \`CD\`. Chi scrive l'\`insert\` sbaglia una lettera: *Depysit*. Poco male, c'è l'\`update\`.` },
      { type: "scene", id: "modifica", title: "Prova tu, qui non si rompe niente", intro: "L'inserimento è già fatto. Correggilo. Poi prova anche i comandi pericolosi, e guarda il contatore.", caption: "Le risposte sono quelle di PostgreSQL, parola per parola." },
      { type: "text", title: "Il where non è un dettaglio", body: `Anche \`update\` ha un \`where\`, identico a quello di \`select\`. Dice **quali righe** cambiare. Qui la condizione è sulla chiave primaria, quindi si può essere sicuri del risultato: una riga, oppure zero se quel codice non esiste. Due mai.

Senza \`where\` la condizione non c'è, e quindi passano tutte.` },
      { type: "text", title: "Quante righe ho toccato", body: `Dopo ogni istruzione sui dati il server dice quante righe ha:

• restituito, con \`select\`;
• creato, con \`insert\`;
• modificato, con \`update\`;
• cancellato, con \`delete\`.

Dal terminale lo leggi. Da un programma lo chiedi al toolkit, e in node-postgres è [\`result.rowCount\`](https://node-postgres.com/apis/result). Il libro consiglia di guardarlo sempre: se aspettavi 1 e torna 7, qualcosa è andato storto, e il più delle volte è il \`where\` dimenticato.` },
      { type: "rule", body: "Prima di un `update` o di un `delete`, esegui un `select` con lo stesso `where`. Vedi le righe che stai per toccare." },
      { type: "work", body: "Un'API che aggiorna il profilo di un utente, e risponde «salvato» senza guardare `rowCount`, dice «salvato» anche quando le righe toccate sono zero. Con zero la risposta giusta è un 404. E c'è una seconda rete, l'hai vista nella figura: i prodotti non si sono cancellati, perché la **chiave esterna** l'ha impedito. È il motivo per dichiararla nel database, e non solo nel codice." },
      { type: "check", id: "c-conta", q: "La tua API esegue `UPDATE users SET name = $1 WHERE id = $2`. Non c'è nessun errore, e `rowCount` vale 0. Che cosa è successo?", answer: 2, options: [
        ["Il nome era già quello, quindi non c'era niente da cambiare", "In PostgreSQL la riga conta lo stesso, anche se il valore nuovo è uguale al vecchio."],
        ["Il database non ha risposto", "Avresti avuto un errore. Zero è una risposta."],
        ["Non esiste un utente con quell'id", "La query era corretta, e ha trovato zero righe da modificare. Per il server va tutto bene. Accorgersene è compito tuo."]] },
    ],
    recap: ["`insert` crea righe, `update` le modifica, `delete` le cancella. Subito, e senza chiedere.", "`where` sulla chiave primaria: una riga o nessuna. Senza `where`: tutte.", "Il server dice sempre quante righe ha toccato. Guardarlo costa una riga di codice."],
    words: [["Righe toccate (rows affected)", "Quante righe un'istruzione ha restituito, creato, modificato o cancellato."], ["Insert, update, delete", "Le tre istruzioni che cambiano i dati."]],
  },
  {
    id: "server", n: "20", part: P2, title: "Quale server, e come si va avanti", subtitle: "MySQL, gli altri, e il resto del libro", pages: "12–14",
    open: `Tutto quello che hai visto ha bisogno di un programma che lo esegua. Ce ne sono diversi, ognuno con la sua azienda o la sua comunità dietro, e la domanda «quale imparo?» mette ansia a molti. Il capitolo si chiude ridimensionandola. **Il linguaggio è quasi lo stesso dappertutto.** Le differenze ci sono, e conviene sapere dove cercarle.`,
    blocks: [
      { type: "text", ref: "mysql", title: "I nomi che sentirai", body: `I database relazionali si vendono da decenni. Fra i prodotti commerciali i più maturi sono **Oracle** Database, **SQL Server** di Microsoft, **DB2** di IBM e **Sybase** Adaptive Server. Fanno più o meno le stesse cose. Qualcuno regge meglio volumi enormi, qualcun altro documenti e file molto grandi, e tutti seguono bene lo standard.

Accanto a loro c'è l'**open source**. I due nomi che contano sono **PostgreSQL** e **MySQL**. Il libro sceglie MySQL perché è gratuito, facile da installare e molto diffuso: il suo sito dichiarava già dieci milioni di installazioni. E invita a provarci sopra ogni esempio.

Però avverte: **non è un libro su MySQL**. Le sue query girano anche sugli altri, con pochi ritocchi o nessuno. Le particolarità di MySQL le tiene da parte, nell'appendice B.` },
      { type: "scene", id: "dialetti", title: "La stessa frase a cinque server", intro: "Cambia la query e guarda chi la capisce.", caption: `Chi accetta che cosa viene da [Use The Index, Luke](${TOPN}) e, per Db2, dalla [documentazione di IBM](${IBM}).` },
      { type: "today", body: `Qui il libro è invecchiato parecchio.

• MySQL 6.0, la versione dei suoi esempi, **non è mai uscita**: si è fermata [a una versione alfa del maggio 2009](https://en.wikipedia.org/wiki/MySQL). MySQL dal 2010 è di Oracle, e quella a lungo supporto oggi è la 9.7.
• Sybase è stata [comprata da SAP nel 2010](https://www.sap.com/products/acquired-brands/what-is-sybase.html), e il prodotto si chiama SAP ASE.
• Fra chi sviluppa il più usato è PostgreSQL: [58% contro il 35% di MySQL](https://survey.stackoverflow.co/2026/technology/data/databases) nel sondaggio 2026 di Stack Overflow. Per questo **noi useremo PostgreSQL**, e dove la sintassi cambia te lo segnalo.` },
      { type: "text", ref: "store", title: "Il resto del libro", body: `I prossimi quattro capitoli sono la base: le istruzioni sui dati, e soprattutto le tre clausole di \`select\`. Quelli dopo approfondiscono un argomento ciascuno e sono quasi indipendenti. Se uno ti blocca, puoi saltarlo e tornarci.

Tutti gli esempi usano lo **schema della banca**, che arriva nel capitolo 2: dieci minuti spesi lì, e poi in ogni query guardi l'SQL e non le tabelle. Se ti stanca, l'autore invita ad aggiungere tabelle tue, o a inventarti un altro database.

| Capitoli | Di che cosa parlano | Per noi |
| 2–5 | creare e riempire, interrogare, filtrare, più tabelle | sì |
| 6, 8–11 | insiemi, raggruppamenti, sottoquery, join, condizioni | sì |
| 7, 12–15 | conversioni, transazioni, indici, viste, metadati | da altri libri, più aggiornati |

Per chi vuole la teoria, l'autore consiglia i libri di C. J. Date, che con Codd ha lavorato.` },
      { type: "check", id: "c-server2", q: "Trovi un'azienda che ti piace, e usa SQL Server. Tu hai studiato su PostgreSQL. Quanto di quello che sai ti serve ancora?", answer: 0, options: [
        ["Quasi tutto: cambiano alcune scorciatoie e gli strumenti", "Tabelle, chiavi, join, raggruppamenti, sottoquery sono standard. Imparerai `TOP` al posto di `LIMIT`, e poco altro nella prima settimana."],
        ["Solo la teoria: le query sono da imparare di nuovo", "È il contrario di quello che dice il capitolo. Le query girano con pochi ritocchi."],
        ["Tutto, senza nessuna differenza", "Quasi. `LIMIT` per esempio là è un errore, e se non lo sai ci perdi mezza giornata."]] },
    ],
    recap: ["I server principali fanno quasi le stesse cose, e seguono quasi lo stesso standard.", "Le differenze stanno nelle scorciatoie: `LIMIT` non funziona dappertutto.", "Il libro usa MySQL, noi PostgreSQL. I capitoli 2–5 sono la base, gli altri si possono prendere in qualunque ordine."],
    words: [["Open source", "Software con il codice aperto, gratuito da usare."], ["Dialetto", "La versione di SQL di un certo server, con le sue scorciatoie."], ["Schema della banca (bank schema)", "Le tabelle usate in tutti gli esempi del libro."]],
  },
];
