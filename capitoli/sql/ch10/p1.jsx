// «Outer Joins», «Left Versus Right Outer Joins», «Three-Way Outer Joins», «Self Outer Joins»
import { useState } from "react";
import { C, Code, Slider, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { Basket, Blank, Chair, Duo, Flag, IdCard, Rack, Say, Sign, rackH } from "./draw.jsx";
import { PSQL, ask, reply } from "./bank.js";

const nil = (v) => v == null || v === "" || v === "null";
export const count = (sql) => ask(sql).rows.length;
const SHORT = { "Chilton Engineering": "Chilton", "Northeast Cooling Inc.": "Cooling", "Superior Auto Body": "Superior", "AAA Insurance Inc.": "AAA" };
const ACC = ask("SELECT account_id, cust_id FROM account ORDER BY account_id").rows;
const FIRMS = Object.fromEntries(ask("SELECT cust_id, name FROM business").rows), FOLK = Object.fromEntries(ask("SELECT cust_id, lname FROM individual").rows);

// ---- 24 conti, uno per tessera --------------------------------------------------------------------------------------------------------------------------
const per = (w) => (w < 560 ? 3 : 6);
const gridH = (n, w) => Math.ceil(n / per(w)) * 34 + 8;
const Tiles = ({ w, y = 6, list }) => { const p = per(w), s = Math.min(124, (w - 2) / p), x = (w - p * s) / 2; return list.map((d, i) => <Duo key={i} x={x + (i % p) * s + 3} y={y + Math.floor(i / p) * 34} w={s - 6} {...d} />); };

export const MISS = {
  customer: "SELECT a.account_id, c.cust_id\nFROM account a INNER JOIN customer c\n  ON a.cust_id = c.cust_id;",
  business: "SELECT a.account_id, b.cust_id, b.name\nFROM account a INNER JOIN business b\n  ON a.cust_id = b.cust_id;",
};
function Missing() {
  const [k, setK] = useState("customer"), n = count(MISS[k]);
  return (
    <>
      <Toggle label="Unisci account con" value={k} onChange={setK} options={[["customer", "customer"], ["business", "business"]]} />
      <Scene h={(w) => gridH(24, w) + 108} label={`${n} righe, ${24 - n} conti restano fuori`}>{(w) => <><Tiles w={w} list={ACC.map(([a, c]) => (k === "customer" ? { a, b: `cl. ${c}` } : FIRMS[c] ? { a, b: SHORT[FIRMS[c]] } : { a, lost: true }))} /><Basket x={w / 2} y={gridH(24, w) + 78} n={24 - n} /></>}</Scene>
      <Stats items={[[24, "conti in banca", C.client], [n, "righe che escono", C.ok]]} />
      <Code lang="sql" text={MISS[k]} label="La query del libro" on={[1]} />
      <Say>{k === "customer" ? "Ogni conto ha il suo cliente, e ogni cliente sta in `customer`. Il join **trova sempre**: 24 conti, 24 righe." : "In `business` ci sono solo quattro clienti. Gli altri 19 conti sono di persone: cercano la loro azienda, non la trovano, e **finiscono nel cesto**."}</Say>
    </>
  );
}

export const STAY = (t, how) => `SELECT a.account_id, a.cust_id, ${t === "business" ? "b.name" : "i.fname, i.lname"}\nFROM account a ${how === "left" ? "LEFT OUTER" : "INNER"} JOIN ${t} ${t[0]}\n  ON a.cust_id = ${t[0]}.cust_id;`;
export const holes = (t) => ask(STAY(t, "left")).rows.filter((r) => nil(r[2])).length;
function Stay() {
  const [t, setT] = useState("business"), [h, setH] = useState("left"), n = count(STAY(t, h)), left = h === "left", M = t === "business" ? FIRMS : FOLK, gap = left ? holes(t) : 0;
  return (
    <>
      <Toggle label="Il join" value={h} onChange={setH} options={[["inner", "inner join"], ["left", "left outer join"]]} />
      <Toggle label="Con la tabella" value={t} onChange={setT} options={[["business", "business"], ["individual", "individual"]]} />
      <Scene h={(w) => gridH(24, w) + 4} label={`${n} righe, ${gap} con il posto vuoto`}>{(w) => <Tiles w={w} list={ACC.map(([a, c]) => (M[c] ? { a, b: SHORT[M[c]] || M[c] } : left ? { a, b: null } : { a, lost: true }))} />}</Scene>
      <Stats items={[[n, "righe", C.ok], [gap, "con il posto vuoto", C.cache]]} />
      <Code lang="sql" text={STAY(t, h)} label="La query" on={[1]} />
      <Say>{left ? `Tutti i 24 conti restano. A chi non trova compagno il server dà un **compagno vuoto**, fatto di \`null\`. ${t === "business" ? "Sono i conti delle persone." : "Stavolta sono i cinque conti delle aziende: il risultato di prima, rovesciato."}` : `Solo chi trova un compagno: ${n} righe. Prova ad aggiungere \`left outer\`.`}</Say>
    </>
  );
}

// ---- da che parte ------------------------------------------------------------------------------------------------------------------------------------
export const SIDE = {
  left: "SELECT c.cust_id, b.name\nFROM customer c LEFT OUTER JOIN business b\n  ON c.cust_id = b.cust_id;",
  right: "SELECT c.cust_id, b.name\nFROM customer c RIGHT OUTER JOIN business b\n  ON c.cust_id = b.cust_id;",
  girata: "SELECT c.cust_id, b.name\nFROM business b RIGHT OUTER JOIN customer c\n  ON c.cust_id = b.cust_id;",
};
export const sideRows = (k) => ask(SIDE[k]).rows.map((r) => r.join("|")).sort().join();
function Sides() {
  const [k, setK] = useState("left"), r = ask(SIDE[k]).rows.slice().sort((a, b) => a[0] - b[0]), tabs = k === "girata" ? ["business", "customer"] : ["customer", "business"], boss = k === "left" ? 0 : 1, N = { customer: 13, business: 4 };
  return (
    <>
      <Toggle label="Il from" value={k} onChange={setK} options={[["left", "customer LEFT business"], ["right", "customer RIGHT business"], ["girata", "business RIGHT customer"]]} />
      <Scene h={(w) => 156 + gridH(13, w)} label={`Comanda ${tabs[boss]}: ${r.length} righe`}>{(w) => { const g = Math.min(100, w / 4); return <>
        {tabs.map((t, i) => <g key={t}><Rack x={w / 2 + (i ? g : -g) - 65} y={62} w={130} name={t} tone={t === "customer" ? C.client : C.cache} cols={[[`${N[t]} righe`]]} />{i === boss && <Flag x={w / 2 + (i ? g : -g) - 38} y={62} />}</g>)}
        <Tiles w={w} y={150} list={r.map(([a, b]) => ({ a, b: nil(b) ? null : SHORT[b] }))} /></>; }}</Scene>
      <Stats items={[[r.length, "righe", C.ok]]} />
      <Code lang="sql" text={SIDE[k]} label="La query" on={[1]} />
      <Say>{k === "left" ? "Comanda la tabella scritta **a sinistra** della parola join: `customer`. Tredici clienti, tredici righe." : k === "right" ? "Cambia una parola, e comanda quella **a destra**. Le aziende sono quattro e tutte hanno un cliente: quattro righe, nessun buco." : "Tabelle scambiate **e** parola scambiata: comanda di nuovo `customer`. È la prima query, scritta al contrario."}</Say>
    </>
  );
}

// ---- on oppure where ------------------------------------------------------------------------------------------------------------------------------------
const MMQ = (tail) => `SELECT c.cust_id, a.account_id, a.avail_balance\nFROM customer c LEFT OUTER JOIN account a\n  ON a.cust_id = c.cust_id\n${tail};`;
export const MM = { on: MMQ("  AND a.product_cd = 'MM'"), where: MMQ("WHERE a.product_cd = 'MM'"), senza: MMQ("  AND a.product_cd = 'MM'\nWHERE a.account_id IS NULL") };
function OnWhere() {
  const [k, setK] = useState("on"), got = Object.fromEntries(ask(MM[k]).rows.map((r) => [r[0], r[2]])), n = Object.keys(got).length;
  return (
    <>
      <Toggle label="La condizione sul prodotto" value={k} onChange={setK} options={[["on", "in on"], ["where", "in where"], ["senza", "in on, più is null"]]} />
      <Scene h={(w) => gridH(13, w) + 4} label={`${n} clienti su 13`}>{(w) => <Tiles w={w} list={Array.from({ length: 13 }, (_, i) => { const c = String(i + 1); return !(c in got) ? { a: c, lost: true } : { a: c, b: nil(got[c]) ? null : got[c], hot: k === "senza" }; })} />}</Scene>
      <Stats items={[[n, "clienti", C.ok], [Object.values(got).filter((v) => !nil(v)).length, "con un money market", C.cache]]} />
      <Code lang="sql" text={MM[k]} label="La query" on={k === "senza" ? [3, 4] : [3]} />
      <Say>{k === "on" ? "`on` dice **chi può fare da compagno**: solo un conto `MM`. Chi non ce l'ha resta, con il posto vuoto. Tredici clienti." : k === "where" ? "`where` passa **dopo**, sulle righe già fatte. Dove il prodotto è `null` il confronto non è vero, e la riga va via. Il `left` non serve più a niente: è diventato un inner join." : "Qui il vuoto è proprio quello che cerchi: restano **solo** quelli che non hanno trovato un compagno. È il modo di chiedere «chi non ce l'ha»."}</Say>
    </>
  );
}

// ---- tre tabelle ------------------------------------------------------------------------------------------------------------------------------------
export const THREE = (how) => `SELECT a.account_id, a.product_cd,\n  CONCAT(i.fname, ' ', i.lname) person_name,\n  b.name business_name\nFROM account a LEFT OUTER JOIN individual i\n  ON a.cust_id = i.cust_id\n  ${how} JOIN business b\n  ON a.cust_id = b.cust_id;`;
const SIX = ["1", "4", "13", "24", "27", "29"].map((a) => [a, ACC.find((r) => r[0] === a)[1]]);
function Three() {
  const [k, setK] = useState("2"), s = +k, inner = s === 3;
  return (
    <>
      <Toggle label="Fin dove sei arrivato" value={k} onChange={setK} options={[["0", "account"], ["1", "+ individual"], ["2", "+ business"], ["3", "business con inner"]]} />
      <Scene h={274} label={["Sei conti", "Tre hanno una persona", "Ognuno ha una persona o un'azienda", "I conti delle persone spariscono"][s]}>{(w) => { const small = w < 560, W = Math.min(560, w - 4), x = (w - W) / 2, a = 46, b = (W - a) * (small ? 0.44 : 0.38), c = W - a - b; return <><Label x={x + a / 2 - 3} y={18}>conto</Label>{s > 0 && <Label x={x + a + b / 2} y={18}>individual</Label>}{s > 1 && <Label x={x + a + b + c / 2} y={18}>business</Label>}
        {SIX.map(([id, cu], i) => { const y = 34 + i * 39, lost = inner && !FIRMS[cu]; return <g key={id} opacity={lost ? 0.28 : 1}><Duo x={x} y={y + 2} w={a - 6} ka={1} a={id} />
          {s > 0 && (FOLK[cu] ? <IdCard x={x + a} y={y} w={b - 8} text={FOLK[cu]} n={i} /> : <Blank x={x + a} y={y} w={b - 8} h={30} />)}
          {s > 1 && (FIRMS[cu] ? <Sign x={x + a + b} y={y} w={c} text={small ? SHORT[FIRMS[cu]] : FIRMS[cu]} /> : <Blank x={x + a + b} y={y} w={c} h={30} />)}
          {lost && <path d={`M${x} ${y + 15}h${W}`} stroke={C.bad} strokeWidth={2.4} />}</g>; })}</>; }}</Scene>
      <Stats items={[[inner ? count(THREE("INNER")) : 24, "righe con tutti i 24 conti", inner ? C.bad : C.ok]]} />
      <Code lang="sql" text={s === 0 ? "SELECT a.account_id\nFROM account a;" : s === 1 ? THREE("").split("\n").slice(0, 2).join("\n").replace(/,$/, "") + "\nFROM account a LEFT OUTER JOIN individual i\n  ON a.cust_id = i.cust_id;" : THREE(inner ? "INNER" : "LEFT OUTER")} label="La query" on={s === 0 ? [1] : s === 1 ? [2] : [5]} />
      <Say>{["Partono i conti. Qui ne vedi sei, ma la query li prende tutti e 24.", "Il primo outer join aggiunge il nome a chi è una persona. I conti delle aziende restano, con un posto vuoto.", "Il secondo riempie dall'altra parte. Ogni conto ha **un nome da una parte e un vuoto dall'altra**, perché un cliente o è una persona o è un'azienda.", "Un inner join messo dopo **butta via** quello che il primo outer join aveva salvato: restano i cinque conti delle aziende."][s]}</Say>
    </>
  );
}

// ---- il presidente ------------------------------------------------------------------------------------------------------------------------------------
export const SELF = (how) => `SELECT e.fname, e.lname,\n  e_mgr.fname mgr_fname, e_mgr.lname mgr_lname\nFROM employee e ${how} JOIN employee e_mgr\n  ON e.superior_emp_id = e_mgr.emp_id;`;
const EMP = ask("SELECT e.emp_id, e.lname, m.lname FROM employee e LEFT OUTER JOIN employee m ON e.superior_emp_id = m.emp_id ORDER BY e.emp_id").rows;
function President() {
  const [k, setK] = useState("INNER"), n = count(SELF(k)), left = k !== "INNER";
  return (
    <>
      <Toggle label="Il join" value={k} onChange={setK} options={[["INNER", "inner join"], ["LEFT OUTER", "left outer join"]]} />
      <Scene h={(w) => (w < 560 ? 446 : 338)} label={`${n} impiegati su 18`}>{(w) => { const p = w < 560 ? 2 : 3, s = Math.min(196, (w - 2) / p), x = (w - p * s) / 2; return <>
        <Label x={w / 2} y={18}>chi comanda Smith?</Label><Chair x={w / 2} y={118} empty={left} name={left ? undefined : "?"} />
        {EMP.map(([id, l, m], i) => <Duo key={id} x={x + (i % p) * s + 3} y={136 + Math.floor(i / p) * 33} w={s - 6} ka={0.5} a={l} b={nil(m) ? (left ? null : undefined) : m} lost={nil(m) && !left} hot tb={C.server} />)}</>; }}</Scene>
      <Stats items={[[n, "righe", left ? C.ok : C.bad], [18, "impiegati", C.client]]} />
      <Code lang="sql" text={SELF(k)} label="La query del libro" on={[2]} />
      <Say>{left ? "Smith torna in cima all'elenco, con la sedia del capo vuota. **18 righe**, una per impiegato." : "Diciassette righe per diciotto persone. Smith è il presidente: `superior_emp_id` è `null`, nessun capo combacia, e sparisce **proprio lui**."}</Say>
    </>
  );
}

// ---- la stessa query, girata ------------------------------------------------------------------------------------------------------------------------------------
const REV = ask("SELECT m.emp_id, m.lname, e.lname FROM employee e RIGHT OUTER JOIN employee m ON e.superior_emp_id = m.emp_id ORDER BY m.emp_id, e.emp_id").rows;
const TEAM = EMP.map(([id, l]) => ({ id, l, team: REV.filter((r) => r[0] === id).map((r) => r[2]) }));
export const upto = (i) => TEAM.slice(0, i + 1).reduce((s, t) => s + t.team.length, 0);
export const alone = TEAM.filter((t) => nil(t.team[0])).length;
function Reverse() {
  const [i, setI] = useState(0), t = TEAM[i], none = nil(t.team[0]);
  return (
    <>
      <Slider label="Il capo di turno" value={i} show={`${t.id}, ${t.l}`} min={0} max={17} onChange={setI} />
      <Scene h={330} label={none ? `${t.l} non comanda nessuno: una riga` : `${t.l}: ${t.team.length} righe`}>{(w) => { const W = Math.min(250, w - 20); return <><Chair x={w / 2} y={122} s={1.15} name={t.l} /><Label x={w / 2 - W / 4} y={148}>impiegato</Label><Label x={w / 2 + W / 4} y={148}>capo</Label>
        {t.team.map((e, j) => <g key={j}>{nil(e) ? <Blank x={w / 2 - W / 2} y={158} w={W / 2 - 3} hot /> : <Duo x={w / 2 - W / 2} y={158 + j * 33} w={W / 2 - 3} ka={1} a={e} />}<Duo x={w / 2 + 1} y={158 + j * 33} w={W / 2 - 1} ka={1} a={t.l} ta={C.server} /></g>)}</>; }}</Scene>
      <Stats items={[[t.team.length, t.team.length === 1 ? "riga da questo capo" : "righe da questo capo", none ? C.cache : C.ok], [upto(i), "righe fin qui", C.client], [28, "righe in tutto", C.idle]]} />
      <Code lang="sql" text={SELF("RIGHT OUTER")} label="La query del libro" on={[2]} />
      <Say>{none ? `${t.l} non è il capo di nessuno. Ma adesso comanda la tabella dei capi, quindi **la sua riga esce lo stesso**, con il posto dell'impiegato vuoto.` : `${t.l} esce ${t.team.length === 1 ? "una volta" : `**${t.team.length} volte**`}, una per ogni persona che comanda.`}</Say>
    </>
  );
}

export const scenes = { mancano: Missing, resta: Stay, verso: Sides, filtro: OnWhere, tre: Three, presidente: President, girata: Reverse };
export const checks = [
  { name: "account con customer, inner", got: () => count(MISS.customer), want: 24 },
  { name: "account con business, inner", got: () => count(MISS.business), want: 5 },
  { name: "left con business: righe e vuoti", got: () => `${count(STAY("business", "left"))} ${holes("business")}`, want: "24 19" },
  { name: "left con individual: righe e vuoti", got: () => `${count(STAY("individual", "left"))} ${holes("individual")}`, want: "24 5" },
  { name: "customer e business, left e right", got: () => `${count(SIDE.left)} ${count(SIDE.right)}`, want: "13 4" },
  { name: "a left b = b right a", got: () => sideRows("left") === sideRows("girata"), want: true },
  { name: "on, where, is null", got: () => `${count(MM.on)} ${count(MM.where)} ${count(MM.senza)}`, want: "13 3 10" },
  { name: "tre tabelle, outer e inner", got: () => `${count(THREE("LEFT OUTER"))} ${count(THREE("INNER"))}`, want: "24 5" },
  { name: "impiegati e capi: inner, left, right", got: () => [SELF("INNER"), SELF("LEFT OUTER"), SELF("RIGHT OUTER")].map(count).join(" "), want: "17 18 28" },
  { name: "le righe sommate capo per capo", got: () => `${upto(17)} ${alone}`, want: "28 11" },
];

const P1 = "Tenere chi non trova", P2 = "Tre tabelle, o la stessa due volte";
export const lessons = [
  {
    id: "mancano", n: "1", part: P1, title: "Diciannove conti nel cesto", subtitle: "Outer Joins", pages: "183–185",
    open: `Finora ogni join trovava sempre quello che cercava, e il libro lo ammette: non ti aveva detto che cosa succede quando **non** trova. In questa banca ci sono 24 conti. Unendoli alla tabella dei clienti restano 24. Unendoli a quella delle aziende diventano cinque, e nessun messaggio dice dove sono finiti gli altri.`,
    blocks: [
      { type: "text", ref: "outer", title: "Prima di unire, conta", body: `I clienti sono 13, con i numeri da 1 a 13, e ognuno ha almeno un conto. La tabella \`customer\` li contiene tutti. La tabella \`business\` solo quattro, da 10 a 13: gli altri nove sono persone, e stanno in \`individual\`.` },
      { type: "scene", id: "mancano", title: "Due join, lo stesso from", intro: "Cambia la seconda tabella, e conta le righe." },
      { type: "text", title: "Perché proprio cinque", body: `Le aziende sono quattro, ma una, la Chilton, ha **due** conti. Quindi cinque righe. Il numero che esce da un inner join non è quello dell'una né dell'altra tabella: è il numero delle coppie che combaciano.` },
      { type: "work", body: "In un report la riga che manca è l'errore peggiore, perché non si vede. Prima di fidarti di un join, confronta il numero di righe con quello della tabella da cui sei partito." },
      { type: "check", id: "c-manca", q: "Unisci `account` con `individual`, con un inner join sul cliente. Quante righe escono?", answer: 1, options: [
        ["24", "Uscirebbero tutte solo se ogni cliente fosse una persona."],
        ["19", "I 24 conti meno i cinque delle aziende."],
        ["9", "Nove sono le persone. Ma parecchie hanno più di un conto, e ogni conto fa la sua riga."]] },
    ],
    recap: ["Un inner join tiene solo le righe che trovano un compagno.", "Le altre spariscono senza nessun avviso."],
    words: [],
  },
  {
    id: "resta", n: "2", part: P1, title: "Un posto vuoto è meglio di niente", subtitle: "Outer Joins", pages: "186–187",
    open: `La direttrice vuole l'elenco di **tutti** i conti, con il nome dell'azienda se il cliente è un'azienda. Quel «se» un inner join non lo sa dire: o c'è l'azienda, o non c'è la riga. Serve un join che tenga il conto comunque, e lasci in bianco il nome.`,
    blocks: [
      { type: "text", ref: "outer", title: "Tutte da una parte, quelle che ci sono dall'altra", body: `Un **outer join** prende tutte le righe di una tabella, e aggiunge i dati dell'altra **solo dove trova un compagno**. Dove non lo trova scrive \`null\` in tutte le colonne che sarebbero venute da lì.` },
      { type: "scene", id: "resta", title: "I conti, con e senza", intro: "Confronta i due join. Poi cambia tabella.", caption: "Nelle tessere i nomi sono accorciati." },
      { type: "text", title: "Che cosa vuol dire quel null", body: `Il \`null\` di un outer join non è scritto in nessuna tabella. La colonna \`business.name\` è obbligatoria, quindi lì dentro un \`null\` non può esserci: **l'ha messo il join**, per dire «qui non ho trovato nessuno».` },
      { type: "today", body: `Nel libro il cliente 8 qui si chiama *George* Blake, mentre negli altri capitoli e nelle soluzioni è *Louis*. È una svista di stampa. Il cognome, che è quello che vedi nelle tessere, non cambia.` },
      { type: "check", id: "c-resta", q: "Un cliente ha tre conti. Fai `FROM customer c LEFT OUTER JOIN account a ON a.cust_id = c.cust_id`. Quante volte esce?", answer: 2, options: [
        ["Una: la tabella a sinistra dà una riga per cliente", "`left` promette **almeno** una riga per cliente, non al massimo una."],
        ["Una, con i tre conti nella stessa riga", "Una riga ha un posto solo per il numero del conto."],
        ["Tre", "Con i compagni un outer join fa come un inner join: una riga per ogni coppia. È diverso solo per chi non ne ha."]] },
    ],
    recap: ["Un outer join tiene tutte le righe di una tabella, anche senza compagno.", "Al posto del compagno che manca mette `null`."],
    words: [["Null di un outer join", "Il segno che il compagno non è stato trovato. Non è scritto in nessuna tabella."], ["Outer join", "Un join che tiene tutte le righe di una delle due tabelle, e riempie di null le colonne dell'altra quando non trova un compagno."]],
  },
  {
    id: "verso", n: "3", part: P1, title: "Chi comanda", subtitle: "Left Versus Right Outer Joins", pages: "187–188",
    open: `Un outer join tiene tutte le righe di **una** tabella. Quale delle due? Non lo decide il contenuto, e nemmeno la condizione in \`on\`. Lo decide una parola, che si riferisce a una cosa molto concreta: da che parte hai scritto il nome della tabella.`,
    blocks: [
      { type: "text", ref: "lr", title: "Sinistra e destra della parola join", body: `\`left outer join\`: la tabella **a sinistra** decide quante righe ci sono, quella a destra dà solo dei valori, quando può. \`right outer join\`: il contrario. La parola dice al server quale delle due può avere dei buchi.` },
      { type: "scene", id: "verso", title: "La bandierina", intro: "Prova i tre from. La bandierina sta sulla tabella che non perde righe." },
      { type: "rule", body: "`A left outer join B` e `B right outer join A` danno le stesse righe." },
      { type: "work", body: "In pratica si scrive quasi sempre `left`: si parte dalla tabella che deve restare intera, e si aggiunge. [Il manuale di MySQL](https://dev.mysql.com/doc/refman/8.4/en/join.html) lo consiglia apertamente, per avere query che funzionano su ogni database. La parola `outer` si può omettere: `left join` è la stessa cosa." },
      { type: "today", body: `E se vuoi tenere tutte le righe di **tutte e due**? Nel libro non c'è, perché MySQL non lo sa fare, e non lo fa neanche oggi. In PostgreSQL si chiama [\`full outer join\`](https://www.postgresql.org/docs/current/queries-table-expressions.html): posti vuoti da una parte e dall'altra. Serve per confrontare due elenchi.` },
      { type: "check", id: "c-verso", q: "Aprono un'azienda nuova: una riga in `business` con un `cust_id` che in `customer` non c'è (supponi che la chiave esterna lo permetta). Quale query la mostra?", answer: 1, options: [
        ["`customer c LEFT OUTER JOIN business b`", "Comanda `customer`, e di quell'azienda non sa niente."],
        ["`customer c RIGHT OUTER JOIN business b`", "Comanda `business`. Il suo nome esce, e il numero del cliente è vuoto."],
        ["`customer c INNER JOIN business b`", "Senza compagno, da un inner join non esce nessuno."]] },
    ],
    recap: ["`left`: restano tutte le righe della tabella a sinistra di join.", "`A left join B` è uguale a `B right join A`."],
    words: [["Left outer join", "Tiene tutte le righe della tabella scritta a sinistra."], ["Right outer join", "Tiene tutte le righe della tabella scritta a destra."]],
  },
  {
    id: "filtro", n: "4", part: P1, title: "Il filtro che disfa il left join", subtitle: "Una lezione in più", pages: "186–188",
    open: `Questa lezione nel libro non c'è, ma nel capitolo 5 l'avevamo promessa. Con un inner join un filtro può stare in \`on\` o in \`where\`, e il risultato non cambia. Con un outer join cambia. È l'errore più comune di chi li usa, e in un colloquio capita spesso che te lo chiedano.`,
    blocks: [
      { type: "text", ref: "lr", title: "Prima o dopo il posto vuoto", body: `Vuoi tutti i clienti, e accanto il loro conto *money market* se ce l'hanno. In questa banca ce l'hanno in tre. La condizione è \`a.product_cd = 'MM'\`. Dove la metti?` },
      { type: "scene", id: "filtro", title: "Tredici clienti e una condizione", intro: "Sposta la condizione da on a where, e conta i clienti.", caption: "I dati sono del libro, la domanda è nostra." },
      { type: "text", title: "L'ordine dei lavori", body: `Il server prima accoppia, guardando \`on\`. Poi aggiunge i posti vuoti. **Solo alla fine** passa \`where\`, e un \`null\` davanti a \`= 'MM'\` non è mai vero. Il \`left\` aveva salvato dieci clienti, il filtro li butta via.

PostgreSQL se ne accorge da solo: nel piano della versione con \`where\` l'outer join non c'è più, c'è un join normale.` },
      { type: "text", title: "Chi non ce l'ha", body: `L'unico controllo sensato in \`where\` sulla tabella che può mancare è \`is null\`, su una colonna che di suo non è mai vuota, come la chiave primaria. È un **anti-join**: la stessa domanda di \`not exists\`, che hai visto nel capitolo 9.` },
      { type: "check", id: "c-filtro", q: "`FROM customer c LEFT JOIN account a ON a.cust_id = c.cust_id WHERE c.city = 'Salem'`. Il `left` serve ancora a qualcosa?", answer: 0, options: [
        ["Sì: un cliente di Salem senza conti resta", "La condizione è su `customer`, la tabella che comanda, e lì la città c'è sempre."],
        ["No: un filtro in `where` lo trasforma sempre in un inner join", "Solo se il filtro guarda una colonna della tabella che può mancare."],
        ["No: bisognava scrivere la città in `on`", "In `on` direbbe chi può fare da compagno. I clienti di altre città resterebbero, con il posto vuoto."]] },
    ],
    recap: ["In un left join, `on` sceglie i compagni e `where` toglie le righe.", "Un filtro in `where` sulla tabella di destra disfa il left join. Tranne `is null`."],
    words: [["Anti-join", "Le righe che non trovano un compagno: left join più is null, oppure not exists."]],
  },
  {
    id: "tre", n: "5", part: P2, title: "Una persona, o un'azienda", subtitle: "Three-Way Outer Joins", pages: "188–190",
    open: `I nomi dei clienti di questa banca stanno in due tabelle diverse: le persone in \`individual\`, le aziende in \`business\`. Per un elenco dei conti con il nome del titolare, chiunque sia, un outer join non basta. Ne servono due, uno dopo l'altro.`,
    blocks: [
      { type: "text", ref: "three", title: "Due outer join in fila", body: `Il secondo lavora sul risultato del primo. \`account\` comanda in tutti e due, quindi le 24 righe restano 24 fino alla fine.` },
      { type: "scene", id: "tre", title: "Un pezzo alla volta", intro: "Aggiungi le tabelle. Poi guarda che cosa fa un inner join all'ultimo posto.", caption: "Nella figura sei conti su 24, e solo i cognomi." },
      { type: "text", title: "La stessa cosa, con una subquery", body: `Il libro la riscrive anche in un altro modo. Il primo outer join va dentro una subquery in \`from\`, chiamata \`account_ind\`. Fuori, \`account_ind left outer join business\`. Le righe sono le stesse, e ogni query ha **un outer join solo**.

È utile quando la catena si allunga: una parte con un nome si può leggere e provare da sola.` },
      { type: "today", body: `Secondo il libro, su altri database quella strada può essere obbligatoria. Oggi no: PostgreSQL, come MySQL, ne accetta in fila quanti ne vuoi.

Una differenza invece c'è, e si vede nel nome delle aziende. In MySQL [\`concat\`](https://dev.mysql.com/doc/refman/8.4/en/string-functions.html) con un \`null\` dà \`null\`. In PostgreSQL [i \`null\` li salta](https://www.postgresql.org/docs/current/functions-string.html), e per le aziende \`person_name\` diventa **uno spazio**, non un vuoto. Con \`i.fname || ' ' || i.lname\` torna \`null\`.` },
      { type: "check", id: "c-tre", q: "Aggiungi in fondo `LEFT OUTER JOIN officer o ON o.cust_id = b.cust_id`, per vedere chi dirige l'azienda. Che cosa succede ai conti delle persone?", answer: 2, options: [
        ["Spariscono, perché `b.cust_id` è `null`", "Con un inner join sì. Ma questo è `left`, e chi non trova resta."],
        ["Prendono un dirigente a caso", "Un `null` non è uguale a niente, quindi nessun dirigente combacia."],
        ["Restano, con un altro posto vuoto", "Il confronto con `null` non riesce mai, e un `left` tiene la riga lo stesso."]] },
    ],
    recap: ["Si possono mettere più outer join in fila: ognuno lavora sul risultato di prima.", "Un inner join dopo un outer join può buttare via le righe appena salvate."],
    words: [],
  },
  {
    id: "capo", n: "6", part: P2, title: "Manca il presidente", subtitle: "Self Outer Joins", pages: "190–191",
    open: `Nel capitolo 5 hai unito la tabella \`employee\` a se stessa, per scrivere accanto a ogni impiegato il nome del capo. Uscivano 17 righe per 18 persone, e mancava proprio quella più in alto. L'avevamo notato e lasciato lì. Adesso hai lo strumento per rimediare: basta decidere quale delle due copie comanda.`,
    blocks: [
      { type: "text", ref: "self", title: "Un self-join, ma outer", body: `Una tabella può fare un outer join con se stessa come con qualsiasi altra: due copie, due alias. \`e\` è l'impiegato, \`e_mgr\` il suo capo. Comanda \`e\`, perché l'elenco è quello degli impiegati.` },
      { type: "scene", id: "presidente", title: "La sedia vuota", intro: "A sinistra l'impiegato, a destra il suo capo. Cerca Smith." },
      { type: "work", body: "Ogni struttura ad albero ha una cima: il presidente, la cartella principale, la categoria senza categoria sopra. Se la unisci a se stessa con un inner join, **la cima sparisce sempre**." },
      { type: "check", id: "c-capo", q: "Con il left join, per Smith `mgr_fname` e `mgr_lname` sono `null`. Nella tabella `employee` c'è una riga con il cognome `null`?", answer: 1, options: [
        ["Sì, è la riga del capo di Smith", "Quella riga non esiste: Smith non ha un capo."],
        ["No, li ha messi il join", "Nella copia `e_mgr` nessuna riga combacia, e il server riempie le sue colonne di `null`."],
        ["Sì, è la riga di Smith", "Il cognome di Smith c'è, ed è nella seconda colonna."]] },
    ],
    recap: ["Una tabella può fare un outer join con se stessa.", "Serve per non perdere chi sta in cima e non ha un superiore."],
    words: [["Self outer join", "Un outer join fra due copie della stessa tabella."]],
  },
  {
    id: "contrario", n: "7", part: P2, title: "Una parola, un'altra domanda", subtitle: "Self Outer Joins", pages: "191–192",
    open: `Prendi la query di prima e cambia \`left\` in \`right\`. Una parola. Le colonne sono le stesse, le tabelle anche, e le righe passano da 18 a 28. Non è un errore: è una domanda diversa, e conviene saperla leggere.`,
    blocks: [
      { type: "text", ref: "self", title: "Adesso comanda la copia dei capi", body: `A destra di \`join\` c'è \`e_mgr\`. Quindi ognuno dei 18 impiegati deve comparire almeno una volta **come capo**. Anche chi capo non è.` },
      { type: "scene", id: "girata", title: "Diciotto capi, uno per volta", intro: "Fai scorrere i capi, e guarda come si arriva a 28." },
      { type: "text", title: "Come si legge", body: `Sette persone comandano qualcuno, e occupano 17 righe. Le altre undici non comandano nessuno, e ne occupano una ciascuna, con le prime due colonne vuote. 17 più 11 fa 28.

«Ogni impiegato, con il suo capo» e «ogni capo, con i suoi impiegati» sembrano la stessa frase. La prima ha un capo per riga, la seconda **un capo per ogni persona che comanda**.` },
      { type: "check", id: "c-contrario", q: "Nella versione con `right`, in quante righe Smith compare nelle prime due colonne, quelle dell'impiegato?", answer: 0, options: [
        ["Nessuna", "Come impiegato dovrebbe trovare un capo, e non ce l'ha. Compare solo a destra, come capo di Barker e di Tyler."],
        ["Una, con il capo vuoto", "Quella è la versione con `left`. Qui a poter essere vuote sono le colonne dell'impiegato."],
        ["Due", "Due volte compare come capo, a destra."]] },
    ],
    recap: ["`left` e `right`, sulla stessa query, fanno due domande diverse.", "Prima decidi quale elenco deve essere completo, poi scegli la parola."],
    words: [],
  },
];
