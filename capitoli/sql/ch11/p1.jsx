// «What Is Conditional Logic?», «The Case Expression», «Searched» e «Simple Case Expressions», «Result Set Transformations»
import { useState } from "react";
import { C, Code, Console, Slider, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { Duo } from "../ch10/draw.jsx";
import { Abacus, Blank, Door, Drawers, IdCard, Pass, Pigeon, Rails, Say, Sign } from "./draw.jsx";
import { PSQL, ask, reply } from "./bank.js";

const nil = (v) => v == null || v === "" || v === "null";
const SHORT = { "Chilton Engineering": "Chilton", "Northeast Cooling Inc.": "Cooling", "Superior Auto Body": "Superior", "AAA Insurance Inc.": "AAA" };
const FROM = "FROM customer c LEFT OUTER JOIN individual i\n  ON c.cust_id = i.cust_id\n  LEFT OUTER JOIN business b\n  ON c.cust_id = b.cust_id;";
export const NAMES = {
  due: `SELECT c.cust_id, c.cust_type_cd,\n  CONCAT(i.fname, ' ', i.lname) indiv_name,\n  b.name business_name\n${FROM}`,
  uno: `SELECT c.cust_id,\n  CASE\n    WHEN c.cust_type_cd = 'I'\n      THEN CONCAT(i.fname, ' ', i.lname)\n    WHEN c.cust_type_cd = 'B'\n      THEN b.name\n    ELSE 'Unknown'\n  END name\n${FROM}`,
};
const WHO = ask("SELECT c.cust_id, c.cust_type_cd, i.lname, b.name FROM customer c LEFT JOIN individual i ON c.cust_id = i.cust_id LEFT JOIN business b ON c.cust_id = b.cust_id ORDER BY c.cust_id").rows;
const FIVE = ["1", "4", "8", "10", "13"].map((c) => WHO.find((r) => r[0] === c));

// ---- lo scambio ----------------------------------------------------------------------------------------------------------------------------------------------
function Fork() {
  const [k, setK] = useState("due"), uno = k === "uno";
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={[["due", "due colonne"], ["uno", "una colonna, con case"]]} />
      <Scene h={258} label={uno ? "Un nome per riga" : "Due colonne, ognuna con dei buchi"}>{(w) => { const W = Math.min(600, w - 4), x = (w - W) / 2, a = 62, small = W < 460, r = uno ? (small ? 66 : 120) : 0, col = uno ? W - a - r : (W - a) / 2; return <><Label x={x + 26} y={18}>cliente</Label>{(uno ? ["name"] : ["indiv_name", "business_name"]).map((n, i) => <Label key={n} x={x + a + r + col * (i + 0.5)} y={18} mono>{n}</Label>)}
        {FIVE.map(([id, t, l, b], i) => { const y = 32 + i * 45, man = t === "I"; return <g key={id}><Duo x={x} y={y + 2} w={54} a={id} b={t} ka={0.56} ta={man ? C.client : C.cache} tb={man ? C.client : C.cache} />{uno && <Rails x={x + a - 4} y={y + 1} w={r} h={28} n={2} on={man ? 0 : 1} />}
          {uno ? (man ? <IdCard x={x + a + r + 4} y={y} w={col - 8} text={l} n={i} /> : <Sign x={x + a + r + 4} y={y} w={col - 8} text={small ? SHORT[b] : b} />) : <>{man ? <IdCard x={x + a + 4} y={y} w={col - 8} text={l} n={i} /> : <Blank x={x + a + 4} y={y} w={col - 8} h={30} />}{man ? <Blank x={x + a + col + 4} y={y} w={col - 8} h={30} /> : <Sign x={x + a + col + 4} y={y} w={col - 8} text={small ? SHORT[b] : b} />}</>}</g>; })}</>; }}</Scene>
      <Stats items={[[13, "righe", C.client], [uno ? 1 : 2, uno ? "colonna con il nome" : "colonne con il nome", uno ? C.ok : C.cache]]} />
      <Code lang="sql" text={NAMES[k]} label="La query del libro" on={uno ? [1, 2, 3, 4, 5, 6, 7] : [1, 2]} />
      <Say>{uno ? "Per ogni riga il server guarda il tipo, e **prende una strada sola**. Esce una colonna, senza buchi." : "Ogni riga ha un nome e un buco. A scegliere quale colonna leggere deve pensarci **chi riceve** il risultato, tutte le volte."}</Say>
    </>
  );
}

// ---- le porte in fila -------------------------------------------------------------------------------------------------------------------------------------------
const W1 = [["title = 'Head Teller'", "Head Teller"], ["title = 'Teller'\n      AND EXTRACT(YEAR FROM start_date) > 2007", "Teller Trainee"], ["title = 'Teller'\n      AND EXTRACT(YEAR FROM start_date) < 2006", "Experienced Teller"], ["title = 'Teller'", "Teller"]];
const LIGHT = ["'Head Teller'", "'Teller', > 2007", "'Teller', < 2006", "'Teller'", "else"];
const ORD = { libro: [0, 1, 2, 3], prima: [0, 3, 1, 2] };
export const LADDER = (k) => `SELECT lname,\n  CASE\n${ORD[k].map((i) => `    WHEN ${W1[i][0]}\n      THEN '${W1[i][1]}'`).join("\n")}\n    ELSE 'Non-Teller'\n  END badge\nFROM employee`;
const EMP = ask("SELECT emp_id, lname, start_date, title FROM employee ORDER BY emp_id").rows;
const YES = W1.map(([c]) => new Set(ask(`SELECT emp_id FROM employee WHERE ${c}`).rows.map((r) => r[0])));
const badges = (k) => ask(`${LADDER(k)} ORDER BY emp_id;`).rows.map((r) => r[1]);
export const tally = (k) => { const m = {}; badges(k).forEach((b) => { m[b] = (m[b] || 0) + 1; }); return Object.keys(m).sort().map((b) => `${b} ${m[b]}`).join(", "); };
function Ladder() {
  const [i, setI] = useState(6), [k, setK] = useState("libro"), e = EMP[i], got = badges(k), at = ORD[k].findIndex((j) => YES[j].has(e[0])), stop = at < 0 ? 4 : at;
  return (
    <>
      <Slider label="L'impiegato di turno" value={i} show={`${e[0]}, ${e[1]}`} min={0} max={17} onChange={setI} />
      <Toggle label="L'ordine dei when" value={k} onChange={setK} options={[["libro", "quello del libro"], ["prima", "«Teller» più in alto"]]} />
      <Scene h={(w) => (w < 620 ? 366 : 246)} label={`${e[1]}: ${got[i]}`}>{(w) => { const small = w < 620, dw = small ? w - 8 : Math.min(430, w - 220), x = small ? 4 : (w - dw - 210) / 2, y0 = small ? 134 : 10; return <><Pass x={small ? w / 2 : x + dw + 124} y={small ? 18 : 66} w={small ? 230 : 196} name={e[1]} since={e[2]} title={e[3]} badge={got[i]} />
        {[...ORD[k].map((j) => [LIGHT[j], W1[j][1]]), [LIGHT[4], "Non-Teller"]].map(([c, t], j) => <Door key={c} x={x} y={y0 + j * 46} w={dw} when={c} then={t} state={j < stop ? "no" : j === stop ? "si" : "salta"} />)}</>; }}</Scene>
      <Stats items={[[got.filter((b) => b === "Teller Trainee").length, "Teller Trainee", C.server], [got.filter((b) => b === "Experienced Teller").length, "Experienced Teller", C.cache], [got.filter((b) => b === "Teller").length, "Teller", C.client]]} />
      <Code lang="sql" text={`${LADDER(k)};`} label="La query" />
      <Say>{k === "prima" ? "La porta generica apre a **tutti** i cassieri. Quelle dopo non le raggiunge più nessuno: zero apprendisti, zero esperti, e nessun errore." : at === 1 ? "È cassiere ed è entrato nel 2008. Si apre la **seconda** porta. Anche la quarta si aprirebbe, ma nessuno ci arriva più." : at === 3 ? "Le prime tre dicono di no. La quarta non chiede l'anno, e prende tutti i cassieri **rimasti**." : at < 0 ? "Quattro porte chiuse. Resta `else`, che non chiede niente." : "La prima porta che dice sì decide. Le altre restano **spente**: il server non le guarda."}</Say>
    </>
  );
}

// ---- senza else ----------------------------------------------------------------------------------------------------------------------------------------------
export const TAIL = (end) => `SELECT lname,\n  CASE\n    WHEN title = 'Head Teller' THEN 'Head Teller'\n    WHEN title = 'Teller' THEN 'Teller'${end}\n  END badge\nFROM employee`;
const ENDS = { si: "\n    ELSE 'Non-Teller'", no: "", zero: "\n    ELSE 0" };
export const lost = () => ask(TAIL("")).rows.filter((r) => nil(r[1])).length;
function NoElse() {
  const [k, setK] = useState("no"), a = ask(`${TAIL(ENDS[k])} ORDER BY emp_id;`), sh = { "Head Teller": "Head", Teller: "Teller", "Non-Teller": "Non-T." };
  return (
    <>
      <Toggle label="In fondo" value={k} onChange={setK} options={[["si", "else 'Non-Teller'"], ["no", "niente else"], ["zero", "else 0"]]} />
      <Scene h={(w) => (w < 560 ? 318 : 214)} label={a.error ? "La query non parte" : `${a.rows.filter((r) => nil(r[1])).length} cartellini vuoti`}>{(w) => { const p = w < 560 ? 2 : 3, s = Math.min(200, (w - 2) / p), x = (w - p * s) / 2; return EMP.map(([id, l], i) => <Duo key={id} x={x + (i % p) * s + 3} y={8 + Math.floor(i / p) * 34} w={s - 6} ka={0.56} a={l} b={a.error ? undefined : nil(a.rows[i][1]) ? null : sh[a.rows[i][1]]} lost={!!a.error} hot tb={C.server} />); }}</Scene>
      {a.error ? <Console {...PSQL} lines={[{ ask: `${TAIL(ENDS[k])};` }, reply(`${TAIL(ENDS[k])};`)]} /> : <Code lang="sql" text={`${TAIL(ENDS[k])};`} label="La query" on={k === "si" ? [4] : []} />}
      <Say>{k === "si" ? "Chi non trova una porta aperta finisce in `else`. Diciotto righe, diciotto valori." : k === "no" ? `Le righe sono ancora 18, perché \`case\` **non toglie righe**. Ma cinque cartellini sono vuoti: senza \`else\` il valore è \`null\`.` : "Un testo oppure un numero, nella stessa colonna, non si può. PostgreSQL sceglie il numero, e poi non riesce a leggere «Head Teller» come un numero."}</Say>
    </>
  );
}

// ---- i cassetti -----------------------------------------------------------------------------------------------------------------------------------------------
export const SUBQ = "SELECT c.cust_id,\n  CASE\n    WHEN c.cust_type_cd = 'I' THEN\n      (SELECT CONCAT(i.fname, ' ', i.lname)\n       FROM individual i\n       WHERE i.cust_id = c.cust_id)\n    WHEN c.cust_type_cd = 'B' THEN\n      (SELECT b.name\n       FROM business b\n       WHERE b.cust_id = c.cust_id)\n    ELSE 'Unknown'\n  END name\nFROM customer c;";
export const opened = (t, n = 13) => WHO.slice(0, n).filter((r) => r[1] === t).length;
export const same = () => { const f = (q) => ask(q).rows.map((r) => r.join("|")).sort().join(); return f(SUBQ) === f(NAMES.uno); };
function Cabinet() {
  const [n, setN] = useState(3), r = WHO[n - 1], man = r[1] === "I";
  return (
    <>
      <Slider label="Il cliente di turno" value={n} show={`${n} di 13`} min={1} max={13} onChange={setN} />
      <Scene h={(w) => (w < 560 ? 254 : 168)} label={`individual aperto ${opened("I", n)} volte, business ${opened("B", n)}`}>{(w) => { const small = w < 560, dw = small ? Math.min(300, w - 20) : 260, dx = small ? (w - dw) / 2 : w / 2 + 10; return <>
        <g transform={small ? `translate(${w / 2 - 125} 4)` : `translate(${w / 2 - 270} 46)`}><Duo x={0} y={2} w={64} a={r[0]} b={r[1]} ka={0.56} ta={man ? C.client : C.cache} tb={man ? C.client : C.cache} /><path d="M72 15h28m-7 -6l7 6l-7 6" stroke="#aab4c1" strokeWidth={2.4} fill="none" />{man ? <IdCard x={110} y={0} w={140} text={r[2]} n={n} /> : <Sign x={110} y={0} w={140} text={SHORT[r[3]]} />}</g>
        <Drawers x={dx} y={small ? 56 : 14} w={dw} items={[["individual", opened("I", n), man, C.client], ["business", opened("B", n), !man, C.cache]]} /></>; }}</Scene>
      <Stats items={[[n, "clienti", C.client], [n, "cassetti aperti", C.ok]]} />
      <Code lang="sql" text={SUBQ} label="La query del libro" on={man ? [2, 3, 4, 5] : [6, 7, 8, 9]} />
      <Say>{n === 13 ? "Alla fine 9 aperture da una parte e 4 dall'altra: **una per cliente**, mai due." : `Il cliente ${r[0]} è ${man ? "una persona" : "un'azienda"}: si apre **solo** il cassetto \`${man ? "individual" : "business"}\`. L'altra subquery per questa riga non parte nemmeno.`}</Say>
    </>
  );
}

// ---- la forma breve ---------------------------------------------------------------------------------------------------------------------------------------------
export const BRIEF = (v, f) => (f === "breve" ? `SELECT CASE ${v}\n  WHEN 'I' THEN 'persona'\n  WHEN 'B' THEN 'azienda'\n  WHEN NULL THEN 'manca il tipo'\n  ELSE 'tipo sconosciuto'\nEND;` : `SELECT CASE\n  WHEN ${v} = 'I' THEN 'persona'\n  WHEN ${v} = 'B' THEN 'azienda'\n  WHEN ${v} IS NULL THEN 'manca il tipo'\n  ELSE 'tipo sconosciuto'\nEND;`);
export const brief = (v, f) => ask(BRIEF(v, f)).rows[0][0];
const OUTS = ["persona", "azienda", "manca il tipo", "tipo sconosciuto"];
function Brief() {
  const [v, setV] = useState("'I'"), [f, setF] = useState("breve"), out = brief(v, f), at = OUTS.indexOf(out);
  return (
    <>
      <Toggle label="Il tipo del cliente" value={v} onChange={setV} options={[["'I'", "'I'"], ["'B'", "'B'"], ["'X'", "'X'"], ["NULL", "null"]]} />
      <Toggle label="La forma" value={f} onChange={setF} options={[["breve", "breve"], ["lunga", "con le condizioni"]]} />
      <Scene h={176} label={`${v}: ${out}`}>{(w) => { const W = Math.min(520, w - 6); return <><Label x={w / 2} y={20} color="#fff" bold>{`arriva ${v === "NULL" ? "null" : v}, esce «${out}»`}</Label><Pigeon x={(w - W) / 2} y={40} w={W} items={[["'I'", "persona"], ["'B'", "azienda"], ["null", W < 460 ? "manca" : "manca il tipo"], ["else", W < 460 ? "boh" : "tipo sconosciuto"]].map(([a, b], i) => [a, b, i === at])} /></>; }}</Scene>
      <Code lang="sql" text={BRIEF(v, f)} label="Con il valore al posto della colonna" on={[at + 1]} />
      <Say>{v === "NULL" ? (f === "breve" ? "La casella `null` c'è, ma non riceve **mai** niente. La forma breve confronta con `=`, e `null = null` non è vero. La lettera finisce in `else`." : "Qui la condizione la scrivi tu, e puoi usare `is null`. Adesso la casella funziona.") : f === "breve" ? "Un valore in cima, e una casella per ogni risposta. Il server scrive da solo il segno `=`." : "La stessa scelta, con il confronto ripetuto ogni volta. Più lunga, ma dopo `when` ci sta **qualsiasi** condizione."}</Say>
    </>
  );
}

// ---- il pallottoliere ---------------------------------------------------------------------------------------------------------------------------------------------
const YEARS = [2000, 2001, 2002, 2003, 2004, 2005], RANGE = "FROM account\nWHERE open_date > '1999-12-31'\n  AND open_date < '2006-01-01'";
export const TALL = `SELECT EXTRACT(YEAR FROM open_date) year,\n  COUNT(*) how_many\n${RANGE}\nGROUP BY EXTRACT(YEAR FROM open_date)`;
export const WIDE = `SELECT\n${YEARS.map((y) => `  SUM(CASE WHEN EXTRACT(YEAR FROM open_date) = ${y}\n      THEN 1 ELSE 0 END) year_${y}`).join(",\n")}\n${RANGE};`;
const BORN = ask("SELECT account_id, EXTRACT(YEAR FROM open_date) FROM account ORDER BY account_id").rows.map(([a, y]) => [a, +y]);
export const wire = (n) => YEARS.map((y) => BORN.slice(0, n).filter((b) => b[1] === y).length);
function Beads() {
  const [n, setN] = useState(24), now = wire(n), b = BORN[n - 1], hot = YEARS.indexOf(b[1]);
  return (
    <>
      <Slider label="Conti letti" value={n} show={`${n} di 24`} min={1} max={24} onChange={setN} />
      <Scene h={248} label={now.join(", ")}>{(w) => { const W = Math.min(520, w - 30); return <><Label x={w / 2} y={16} color="#fff" bold>{`conto ${b[0]}, aperto nel ${b[1]}`}</Label><Abacus x={(w - W) / 2} y={28} w={W} items={YEARS.map((y, i) => [String(y), now[i]])} hot={hot} /></>; }}</Scene>
      <Stats items={[[n, "conti letti", C.client], [now.reduce((a, c) => a + c, 0), "palline", C.cache], [1, "riga nel risultato", C.ok]]} />
      <Code lang="sql" text={WIDE} label="La query del libro" on={[1 + hot * 2, 2 + hot * 2]} />
      <Say>{n === 24 ? "Il risultato è una riga sola: 3, 4, 5, 3, 9, 0. E il 2005 **c'è**, con il suo zero." : `Ogni conto passa davanti a tutti e sei i fili. A cinque porta **zero**, a uno porta **uno**: il ${b[1]}.`}</Say>
    </>
  );
}

// ---- contare con else 0 -------------------------------------------------------------------------------------------------------------------------------------------
const IS04 = "WHEN EXTRACT(YEAR FROM open_date) = 2004 THEN 1";
export const COUNTS = { sum: `SELECT SUM(CASE ${IS04} ELSE 0 END)\nFROM account;`, count: `SELECT COUNT(CASE ${IS04} END)\nFROM account;`, errore: `SELECT COUNT(CASE ${IS04} ELSE 0 END)\nFROM account;` };
export const counted = (k) => +ask(COUNTS[k]).rows[0][0];
function Zeroes() {
  const [k, setK] = useState("sum"), n = counted(k);
  return (
    <>
      <Toggle label="La funzione" value={k} onChange={setK} options={[["sum", "sum, else 0"], ["count", "count, senza else"], ["errore", "count, else 0"]]} />
      <Scene h={(w) => (w < 560 ? 284 : 148)} label={`Risultato: ${n}`}>{(w) => { const p = w < 560 ? 3 : 6, s = Math.min(124, (w - 2) / p), x = (w - p * s) / 2; return BORN.map(([a, y], i) => <Duo key={a} x={x + (i % p) * s + 3} y={8 + Math.floor(i / p) * 34} w={s - 6} ka={0.5} a={a} b={y === 2004 ? "1" : k === "count" ? null : "0"} tb={y === 2004 ? C.ok : "#8b98a8"} />); }}</Scene>
      <Stats items={[[n, k === "errore" ? "risultato, sbagliato" : "risultato", n === 9 ? C.ok : C.bad], [9, "conti aperti nel 2004", C.cache]]} />
      <Code lang="sql" text={COUNTS[k]} label="La query" on={[0]} />
      <Say>{k === "sum" ? "Nove 1 e quindici 0. La somma non sente gli zeri: **9**." : k === "count" ? "Senza `else`, gli altri quindici sono `null`, e `count` i `null` **non li conta**. Di nuovo 9." : "Per `count` lo zero è un valore come un altro. Conta anche quello, e risponde **24**: tutti."}</Say>
    </>
  );
}

export const scenes = { scambio: Fork, porte: Ladder, senza: NoElse, cassetti: Cabinet, caselle: Brief, pallottoliere: Beads, contare: Zeroes };
export const checks = [
  { name: "due colonne e una: righe", got: () => `${ask(NAMES.due).rows.length} ${ask(NAMES.uno).rows.length}`, want: "13 13" },
  { name: "con case nessun nome vuoto", got: () => ask(NAMES.uno).rows.filter((r) => nil(r[1])).length, want: 0 },
  { name: "le porte, ordine del libro", got: () => tally("libro"), want: "Experienced Teller 1, Head Teller 4, Non-Teller 4, Teller 7, Teller Trainee 1".replace("Non-Teller 4", "Non-Teller 5") },
  { name: "le porte, Teller più in alto", got: () => tally("prima"), want: "Head Teller 4, Non-Teller 5, Teller 9" },
  { name: "senza else, valori vuoti", got: lost, want: 5 },
  { name: "else 0: errore di PostgreSQL", got: () => ask(TAIL(ENDS.zero)).text.split("\n")[0], want: 'ERROR:  invalid input syntax for type integer: "Head Teller"' },
  { name: "cassetti aperti", got: () => `${opened("I")} ${opened("B")}`, want: "9 4" },
  { name: "subquery e outer join, stesso risultato", got: same, want: true },
  { name: "forma breve e null", got: () => `${brief("NULL", "breve")} / ${brief("NULL", "lunga")}`, want: "tipo sconosciuto / manca il tipo" },
  { name: "conti per anno, una riga per anno", got: () => ask(`${TALL} ORDER BY 1;`).rows.map((r) => r.join(":")).join(" "), want: "2000:3 2001:4 2002:5 2003:3 2004:9" },
  { name: "conti per anno, una colonna per anno", got: () => ask(WIDE).rows[0].join(" "), want: "3 4 5 3 9 0" },
  { name: "sum, count, count sbagliato", got: () => Object.keys(COUNTS).map(counted).join(" "), want: "9 9 24" },
];

const P1 = "L'espressione case", P2 = "Le righe diventano colonne";
export const lessons = [
  {
    id: "bivio", n: "1", part: P1, title: "Una riga, una strada", subtitle: "What Is Conditional Logic?", pages: "203–204",
    open: `Nel capitolo 10 hai messo accanto a ogni conto il nome del titolare, e sono venute due colonne: una per le persone, una per le aziende, e in ogni riga una delle due era vuota. Funziona, ma chi legge deve scegliere ogni volta. Quella scelta la può fare il server, riga per riga.`,
    blocks: [
      { type: "text", ref: "what", title: "Scegliere mentre la query gira", body: `**Logica condizionale** vuol dire questo: prendere una strada o un'altra a seconda dei dati. Nei linguaggi di programmazione si scrive con \`if\`. In SQL si scrive con un'**espressione case**: se vale questa condizione dammi questo valore, se vale quest'altra dammi quello.` },
      { type: "scene", id: "scambio", title: "Tredici clienti, due tabelle di nomi", intro: "Passa da due colonne a una. Le righe e i join restano gli stessi.", caption: "Nella figura cinque clienti su 13, con il cognome." },
      { type: "text", title: "Dove sta", body: `Il \`case\` è scritto nella \`select\`, al posto di una colonna, e come una colonna ha un nome: \`name\`. Comincia con \`case\` e finisce con \`end\`. Non sceglie le righe: quello lo fanno i join e \`where\`. Sceglie **che cosa scrivere** in ognuna.` },
      { type: "text", ref: "case", title: "Perché non una funzione", body: `Ogni database ha anche le sue scorciatoie: \`if()\` in MySQL, \`decode()\` in Oracle. Il \`case\` ha due vantaggi. È nello standard SQL dal 1992, e lo capiscono tutti. E fa parte della lingua: lo puoi usare in \`select\`, \`insert\`, \`update\` e \`delete\`.` },
      { type: "today", body: `Fra le funzioni che imitano l'*if* il libro mette anche \`coalesce()\`, e la dà a SQL Server. In realtà è standard, c'è [in PostgreSQL](https://www.postgresql.org/docs/current/functions-conditional.html) come negli altri, e fa una cosa sola: restituisce il primo valore che non è \`null\`. La ritrovi in fondo al capitolo.` },
      { type: "check", id: "c-bivio", q: "Aggiungi un `case` alla `select` di una query che dava 13 righe. Quante ne dà adesso?", answer: 0, options: [
        ["Sempre 13", "Un `case` produce un valore per ogni riga. Le righe non le tocca."],
        ["Solo quelle in cui una condizione è vera", "Quello è il lavoro di `where`. Dove nessuna condizione è vera, il `case` dà comunque un valore."],
        ["Una per ogni `when`", "I `when` sono strade alternative: ogni riga ne prende una sola."]] },
    ],
    recap: ["Un'espressione `case` sceglie, riga per riga, quale valore scrivere.", "È SQL standard, e sta dove starebbe una colonna."],
    words: [["Espressione case", "Un'espressione che dà un valore diverso a seconda di quale condizione è vera. Comincia con case e finisce con end."], ["Logica condizionale", "Prendere una strada o un'altra a seconda dei dati."]],
  },
  {
    id: "ordine", n: "2", part: P1, title: "La prima porta che si apre", subtitle: "Searched Case Expressions", pages: "205–206",
    open: `La banca vuole stampare i cartellini. Un cassiere entrato da poco è un apprendista, uno entrato da tanto è un esperto, gli altri sono cassieri e basta. Un impiegato del 2008 è apprendista, ma è **anche** un cassiere: due condizioni vere insieme. Quale vince?`,
    blocks: [
      { type: "text", ref: "searched", title: "Dall'alto in basso", body: `Dopo ogni \`when\` c'è una condizione, dopo \`then\` il valore da dare. Il server le prova **nell'ordine in cui sono scritte**. Alla prima vera prende il suo valore e si ferma: le altre non le guarda. Se nessuna è vera, vale \`else\`.` },
      { type: "scene", id: "porte", title: "Quattro when e un else", intro: "Fai passare i 18 impiegati. Poi sposta in alto la porta generica.", caption: "Nelle porte le condizioni sono abbreviate. Per l'anno il libro usa `YEAR()`, che in PostgreSQL non c'è: qui c'è `EXTRACT`." },
      { type: "rule", body: "Le condizioni più **strette** prima, le più larghe dopo. `else` per ultimo." },
      { type: "text", title: "L'ordine fa parte della logica", body: `La quarta porta dice solo \`title = 'Teller'\`, eppure vuol dire «cassiere, **e non** degli anni di prima». Quel pezzo non è scritto: viene dal fatto di essere arrivati fin lì. Chi sposta una riga cambia il significato delle altre.` },
      { type: "check", id: "c-ordine", q: "`CASE WHEN saldo > 1000 THEN 'medio' WHEN saldo > 10000 THEN 'alto' ELSE 'basso' END`. Che cosa esce per un saldo di 50.000?", answer: 1, options: [
        ["alto", "La condizione è vera, ma è la seconda, e il server si è già fermato."],
        ["medio", "50.000 è più di 1000, quindi la prima dice sì. «Alto» non può uscire mai."],
        ["Un errore: due condizioni sono vere", "È normale che più condizioni siano vere. Vince la prima."]] },
    ],
    recap: ["Le condizioni si provano dall'alto: vince la prima vera.", "Le più strette vanno prima, altrimenti non le raggiunge nessuno."],
    words: [["When, then", "La condizione da provare, e il valore da dare se è vera."]],
  },
  {
    id: "nessuno", n: "3", part: P1, title: "E se nessuna si apre", subtitle: "Searched Case Expressions", pages: "205–206",
    open: `Nel libro \`else\` è fra parentesi quadre: si può non scrivere. Non dà errore, la query funziona, e sui dati di prova va tutto bene. Poi un giorno arriva una riga che non avevi previsto. Che cosa scrive il server, se nessuna condizione è vera e tu non hai detto niente?`,
    blocks: [
      { type: "text", ref: "searched", title: "Due regole sui valori", body: `La prima: senza \`else\`, chi non trova una porta aperta prende \`null\`. La seconda: i valori dopo i vari \`then\`, e quello di \`else\`, devono essere **tutti dello stesso tipo**. Una colonna ha un tipo solo, e il \`case\` è una colonna.` },
      { type: "scene", id: "senza", title: "Cinque cartellini in bianco", intro: "Togli else, poi metti un numero dove gli altri sono testi." },
      { type: "work", body: "Scrivi `else` anche quando sei sicuro che non serva. `else 'Unknown'` fa vedere il caso che non avevi previsto, un `null` lo nasconde. Se invece il `null` è proprio quello che vuoi, `else null` dice a chi legge che ci hai pensato." },
      { type: "today", body: `Il libro dice che i valori devono avere lo stesso tipo. PostgreSQL si accontenta che si possano [portare a un tipo comune](https://www.postgresql.org/docs/current/functions-conditional.html), per esempio un intero e un decimale. [MySQL](https://dev.mysql.com/doc/refman/8.4/en/flow-control-functions.html) è più largo: con un testo e un numero fa diventare testo tutta la colonna, senza dire niente.` },
      { type: "check", id: "c-nessuno", q: "`CASE WHEN title = 'Teller' THEN 'cassa' END`. Per il presidente che cosa esce?", answer: 2, options: [
        ["La sua riga non c'è", "Le righe restano tutte. È il valore che manca."],
        ["Una stringa vuota", "Il vuoto di SQL è `null`, che è diverso da un testo lungo zero."],
        ["`null`", "Nessuna condizione è vera, e non c'è `else`."]] },
    ],
    recap: ["Senza `else`, dove nessuna condizione è vera esce `null`.", "Tutti i valori di un `case` devono avere un tipo comune."],
    words: [["Else", "Il valore da dare quando nessuna condizione è vera. Se manca, è null."]],
  },
  {
    id: "cassetti", n: "4", part: P1, title: "Aprire solo il cassetto giusto", subtitle: "Searched Case Expressions", pages: "206",
    open: `La query con i due outer join unisce ogni cliente a tutte e due le tabelle dei nomi, anche se poi gliene serve una. È come aprire due cassetti per prendere un foglio. Dopo \`then\` però può esserci qualsiasi espressione, e una subquery è un'espressione.`,
    blocks: [
      { type: "text", ref: "searched", title: "Una subquery dopo then", body: `In \`from\` resta solo \`customer\`. Il nome lo va a prendere una **subquery correlata**, come quelle del capitolo 9: per ogni cliente, una riga. E siccome il \`case\` calcola solo il valore della strada scelta, per una persona la subquery delle aziende non parte.` },
      { type: "scene", id: "cassetti", title: "Due cassetti", intro: "Fai passare i tredici clienti, e guarda quale cassetto si apre." },
      { type: "text", title: "È davvero meglio?", body: `L'autore preferisce questa versione, perché il server legge dalle due tabelle solo quando serve. Il conteggio è vero: nel piano di PostgreSQL la prima subquery gira 9 volte e la seconda 4.

Ma ogni giro è una ricerca a sé. Con milioni di clienti, milioni di piccole ricerche possono costare più di un join fatto **una volta sola**. Il risultato è identico, quindi si misura con \`explain analyze\` e si sceglie.` },
      { type: "check", id: "c-cassetti", q: "La subquery dopo `then` trova due righe per lo stesso cliente. Che cosa succede?", answer: 1, options: [
        ["Il cliente esce due volte", "È quello che farebbe un join. Un `case` dà un valore solo."],
        ["La query si ferma con un errore", "Lì ci sta un valore, e due righe non sono un valore. È la regola delle subquery scalari."],
        ["Prende la prima", "Il server non sceglie al posto tuo: serve `limit 1`, o una condizione migliore."]] },
    ],
    recap: ["Dopo `then` può esserci anche una subquery.", "Il `case` calcola solo il valore della strada scelta."],
    words: [],
  },
  {
    id: "breve", n: "5", part: P1, title: "La forma breve, e la casella che non riceve", subtitle: "Simple Case Expressions", pages: "206–207",
    open: `Quando tutte le condizioni sono «questa colonna è uguale a…», riscrivere ogni volta il nome della colonna è noioso. Per questo c'è una forma più corta: il valore va in cima, una volta sola, e sotto restano le risposte. Comoda, con un punto cieco.`,
    blocks: [
      { type: "text", ref: "simple", title: "Il valore in cima", body: `Quello visto finora è il **case con condizioni**: dopo ogni \`when\` ne scrivi una tu. Nel **case semplice** dopo \`case\` c'è un valore, e dopo \`when\` un altro valore. Le condizioni le costruisce il server, e sono tutte uguaglianze.` },
      { type: "scene", id: "caselle", title: "Quattro caselle per la posta", intro: "Cambia il tipo del cliente, e prova il null con tutte e due le forme." },
      { type: "text", title: "Quale usare", body: `Con la forma breve non puoi scrivere «maggiore di», «fra», «oppure», \`like\`, \`is null\`. Il consiglio del libro è di tenerla per i casi più semplici, e di usare l'altra in tutti gli altri.` },
      { type: "check", id: "c-breve", q: "Quale di questi `case` si può riscrivere nella forma breve?", answer: 2, options: [
        ["`WHEN saldo < 0 … WHEN saldo = 0 …`", "La seconda sì, la prima no: non è un'uguaglianza."],
        ["`WHEN citta = 'Salem' … WHEN stato = 'MA' …`", "Sono uguaglianze, ma su due colonne diverse. In cima ci sta un valore solo."],
        ["`WHEN citta = 'Salem' … WHEN citta = 'Woburn' …`", "Stessa colonna, sempre uguale a qualcosa: `CASE citta WHEN 'Salem' … WHEN 'Woburn' …`."]] },
    ],
    recap: ["Il `case` semplice confronta un valore con altri valori, sempre con `=`.", "Per questo `when null` non è mai vero."],
    words: [["Case con condizioni", "Il case in cui dopo ogni when c'è una condizione completa."], ["Case semplice", "Il case con un valore in cima, confrontato con quelli dopo ogni when."]],
  },
  {
    id: "colonne", n: "6", part: P2, title: "Sei fili e una riga sola", subtitle: "Result Set Transformations", pages: "208–209",
    open: `Quanti conti sono stati aperti ogni anno, dal 2000 al 2005? Con un \`group by\` escono cinque righe, una sotto l'altra. Ma il modulo della direttrice è largo: una riga sola, e **una colonna per ogni anno**. In SQL le righe nascono dai dati, le colonne le scrivi tu.`,
    blocks: [
      { type: "text", ref: "transform", title: "Un uno o uno zero", body: `L'idea è scrivere sei colonne, e in ognuna una somma. Quella del 2002 somma **1** per i conti aperti nel 2002 e **0** per tutti gli altri. Sommare degli uno è un modo di contare. Non c'è \`group by\`: il gruppo è uno solo, tutta la tabella, e quindi esce una riga.` },
      { type: "scene", id: "pallottoliere", title: "Un pallottoliere con sei fili", intro: "Porta il cursore a sinistra, e fai passare i conti uno alla volta." },
      { type: "text", title: "Due differenze", body: `Con il \`group by\` il 2005 non c'era: nessun conto, nessun gruppo. Qui c'è, con uno zero, perché la colonna l'hai scritta tu.

Il prezzo è lo stesso fatto visto da sinistra: le colonne vanno sapute **prima**. Per sei anni va bene. Una colonna per ogni anno dal 1905 non la vuole scrivere nessuno.` },
      { type: "today", body: `L'operazione si chiama **pivot**. SQL Server e Oracle hanno una clausola \`pivot\` apposta, e lo dice già il libro. PostgreSQL e MySQL non ce l'hanno: PostgreSQL offre una funzione a parte, [\`crosstab\`](https://modern-sql.com/use-case/pivot). La somma di \`case\` funziona dappertutto.` },
      { type: "work", body: "È uno degli usi più comuni di `case` nei report. Spesso si combina con un `group by`: una riga per filiale, una colonna per anno. Il `group by` decide le righe, i `case` le colonne." },
      { type: "check", id: "c-colonne", q: "Alla query con le sei colonne aggiungi `GROUP BY open_branch_id`. Le filiali con dei conti sono quattro. Che cosa esce?", answer: 1, options: [
        ["Una riga, 24 colonne", "Le colonne sono quelle che hai scritto: sei."],
        ["Quattro righe, sei colonne", "Le somme si fanno dentro ogni gruppo, e i gruppi sono quattro."],
        ["Ventiquattro righe", "Una riga per conto uscirebbe senza le somme."]] },
    ],
    recap: ["`sum(case … then 1 else 0 end)` conta le righe che rispettano una condizione.", "Una somma per colonna fa diventare colonne le righe."],
    words: [["Pivot", "Trasformare i valori di una colonna in altrettante colonne del risultato."]],
  },
  {
    id: "contare", n: "7", part: P2, title: "Per count uno zero vale uno", subtitle: "Una lezione in più", pages: "208–209",
    open: `Se devo contare, perché scrivo \`sum\`? La domanda viene a tutti, e la risposta è che si può usare anche \`count\`. Però basta lasciare \`else 0\` dov'era, e il risultato diventa sbagliato senza un avviso. È un errore piccolo, che si trova spesso nelle query degli altri.`,
    blocks: [
      { type: "text", ref: "transform", title: "Che cosa vede la funzione", body: `La funzione non vede la condizione. Vede una colonna di valori già pronti, 24, uno per conto. Quello che cambia è che cosa ne fa: \`sum\` li somma, \`count\` conta quelli **che non sono \`null\`**.` },
      { type: "scene", id: "contare", title: "Quanti conti del 2004?", intro: "Guarda i valori che arrivano alla funzione, poi cambiala.", caption: "I dati sono del libro, il confronto è nostro." },
      { type: "today", body: `In PostgreSQL c'è una forma ancora più chiara: \`COUNT(*) FILTER (WHERE …)\`. La condizione sta fuori, e [alla funzione arrivano solo le righe giuste](https://www.postgresql.org/docs/current/sql-expressions.html#SYNTAX-AGGREGATES). È standard, ma MySQL non ce l'ha: per una query che deve girare ovunque resta il \`case\`.` },
      { type: "check", id: "c-contare", q: "Vuoi la **media** dei saldi dei soli conti `CHK`: `AVG(CASE WHEN product_cd = 'CHK' THEN avail_balance ELSE 0 END)`. È giusta?", answer: 0, options: [
        ["No: gli zeri abbassano la media", "Entrano 24 valori, e 14 sono zeri che non c'entrano. Senza `else` sarebbero `null`, e `avg` li salterebbe."],
        ["Sì: lo zero non cambia la somma", "La somma no. Ma la media divide anche per il numero dei valori, e quello cambia."],
        ["No: `avg` non accetta un `case`", "Lo accetta come tutte le altre: un `case` è un'espressione."]] },
    ],
    recap: ["Con `sum` ci vuole `else 0`. Con `count` e `avg` niente `else`.", "Una funzione di gruppo salta i `null`, non gli zeri."],
    words: [["Filter", "In PostgreSQL, una condizione scritta dopo una funzione di gruppo: conta solo le righe che la rispettano."]],
  },
];
