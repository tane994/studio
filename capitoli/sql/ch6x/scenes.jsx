// Le figure dei casi e delle soluzioni. I risultati li calcola il motore
import { useState } from "react";
import { C, Code, Inline, Toggle } from "base";
import { Label, Scene } from "kit";
import { Cross } from "objects";
import { run, show } from "sql";
import { BOOKS, CASH, INK, MOVE, PRODUCTS, STICK, THREE } from "./data.js";
import { Notebook, Receipt, Store } from "./draw.jsx";
import { Cord, Hoops, Token, hoops } from "../ch6/draw.jsx";

const Under = ({ children, h = "3.4em" }) => <p style={{ margin: "14px 0 0", minHeight: h }} aria-live="polite"><Inline text={children} /></p>;
export const rows = (db, sql) => { const o = run(db, sql); if (o.error) throw new Error(`${o.error.message}\n${sql}`); return o.results[0].rows; };
const names = (db, t) => rows(db, `SELECT name FROM ${t} ORDER BY card_id`).map((r) => r[0]);

// ---- la prima pagina: tre negozi, tre quaderni ----------------------------------------------------------------------------------------------------
const SHOPS = [["lecco", "Lecco"], ["como", "Como"], ["bergamo", "Bergamo"]];
export const where = (n) => SHOPS.filter(([t]) => names(STICK, t).includes(n)).map((s) => s[1]);
function Desks() {
  const [n, setN] = useState("Rossi"), at = where(n);
  return (
    <>
      <Toggle label="Chi cerchi" value={n} onChange={setN} options={["Rossi", "Conti", "Weber", "Poli"].map((x) => [x, x])} />
      <Scene h={(w) => (w < 620 ? 500 : 280)} label={`${n}: ${at.join(", ")}`}>{(w) => { const s = w < 620; return SHOPS.map(([t, city], i) => { const x = s ? w * (i === 2 ? 0.5 : 0.25 + 0.5 * i) : w * (0.18 + 0.32 * i), y = s ? (i === 2 ? 340 : 98) : 118, l = names(STICK, t), nw = s ? 128 : 144; return <g key={t}><Store x={x} y={y} w={s ? 138 : 160} h={s ? 84 : 104} name={city} mark={at.includes(city) ? C.ok : null} on={at.includes(city)} /><Notebook x={x - nw / 2} y={y + 16} w={nw} names={l} title={t} tone={INK[t]} mark={(j) => (l[j] === n ? C.ok : null)} dim={(j) => l[j] !== n} rows={3} /></g>; }); }}</Scene>
      <Under>{at.length > 1 ? `**${n}** è scritto in ${at.length} quaderni, e per Marta è una persona sola. Quante righe esce dipende dall'operatore.` : `**${n}** è solo a ${at[0]}.`}</Under>
    </>
  );
}

// ---- la previsione: due quaderni, e che cosa esce --------------------------------------------------------------------------------------------------------
const OPS = { "UNION ALL": "union all", UNION: "solo union", INTERSECT: "intersect", EXCEPT: "except" };
export const mix = (op, db = BOOKS, flip) => rows(db, `SELECT name FROM ${flip ? "como" : "lecco"} ${op} SELECT name FROM ${flip ? "lecco" : "como"}`).map((r) => r[0]);
export function Twobooks({ ran }) {
  const [op, setOp] = useState("UNION ALL"), a = names(BOOKS, "lecco"), b = names(BOOKS, "como"), out = ran ? mix(op) : [], sure = (l, i) => (op === "UNION ALL" ? true : out.includes(l[i]) && (l === a || op !== "UNION" || !a.includes(l[i])) && l.indexOf(l[i]) === i && (l === a || op === "UNION"));
  return (
    <>
      {ran && <Toggle label="L'operatore" value={op} onChange={setOp} options={Object.entries(OPS)} />}
      <Scene h={220} label={ran ? `Escono ${out.length} righe` : "I due quaderni"}>{(w) => { const nw = Math.min(160, w / 2 - 26), g = 18; return [[a, "lecco", w / 2 - nw - g], [b, "como", w / 2 + g]].map(([l, t, x]) => <Notebook key={t} x={x} y={14} w={nw} names={l} title={t} tone={INK[t]} rows={5} mark={(i) => (ran && sure(l, i) ? C.ok : null)} dim={(i) => ran && !sure(l, i)} />); }}</Scene>
      {ran && <Under>{`**${out.length} righe**: ${out.join(", ")}. ${{ "UNION ALL": "Nessuno è stato confrontato con nessuno.", UNION: "Rossi era scritto due volte a Lecco e una a Como: ne resta uno.", INTERSECT: "Una volta sola ciascuno, anche se a Lecco Rossi c'è due volte.", EXCEPT: "Chi è anche a Como esce, con tutte le sue copie." }[op]}`}</Under>}
    </>
  );
}
// il gemello: due file di numeri
const NUM = [[7, 7, 7, 8, 9], [7, 7, 8, 10]], values = (l) => l.map((v) => `SELECT ${v} n`).join(" UNION ALL ");
export const nums = (op) => rows(BOOKS, `(${values(NUM[0])}) ${op} (${values(NUM[1])})`).map((r) => r[0]);
export function Tworows({ ran }) {
  return <><Scene h={150} label="A: 7 7 7 8 9. B: 7 7 8 10">{(w) => NUM.map((l, r) => <g key={r}><Label x={24} y={46 + r * 62} bold color={r ? "#f7cf85" : "#a9cdfb"}>{r ? "B" : "A"}</Label>{l.map((v, i) => <Token key={i} x={70 + i * Math.min(58, (w - 100) / 5)} y={41 + r * 62} text={v} />)}</g>)}</Scene>{ran && <Under h="0">{["UNION", "EXCEPT", "EXCEPT ALL", "INTERSECT ALL"].map((o) => `\`${o.toLowerCase()}\`: ${nums(o).sort((x, y) => x - y).join(", ")}`).join(". ") + "."}</Under>}</>;
}
// tre quaderni, due operatori
const T = (a, b) => `SELECT name FROM lecco\n${a}\nSELECT name FROM como\n${b}\nSELECT name FROM bergamo`;
export const PLANS = { uno: T("UNION ALL", "UNION"), due: T("UNION", "UNION ALL"), tre: T("UNION", "INTERSECT") };
export const plan = (k) => rows(THREE, PLANS[k]).map((r) => r[0]);
export function Threebooks({ ran }) {
  const [k, setK] = useState("uno");
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={[["uno", "La prima"], ["due", "La seconda"], ["tre", "La terza"]]} />
      <Scene h={166} label="I tre quaderni">{(w) => { const nw = Math.min(150, w / 3 - 22), g = (w - nw * 3) / 4; return SHOPS.map(([t], i) => <Notebook key={t} x={g + i * (nw + g)} y={14} w={nw} names={names(THREE, t)} title={t} tone={INK[t]} rows={3} />); }}</Scene>
      <Code lang="sql" text={PLANS[k] + ";"} label="La query" />
      {ran && <Under>{`**${plan(k).length} righe**: ${plan(k).join(", ")}.`}</Under>}
    </>
  );
}

// la banca: chi ha che conto
export function Lists({ ran }) {
  return <><Scene h={196} label="Tre liste di clienti">{(w) => { const st = Math.min(52, (w - 90) / 5); return ["CHK", "SAV", "MM"].map((p, r) => <g key={p}><Label x={14} y={42 + r * 60} anchor="start" bold>{p}</Label>{rows(PRODUCTS, `SELECT cust_id FROM account WHERE product_cd = '${p}' ORDER BY cust_id`).map(([v], i) => <Token key={v} x={84 + i * st} y={37 + r * 60} text={v} />)}</g>); }}</Scene>{ran && <Under h="0">La prima: 1, 2, 3, 4, 6. La seconda: 1, 2, 3, 4, e di nuovo 1, 2, 3, 4, 6. La terza: 1, 2, 3, 6.</Under>}</>;
}

// ---- le due versioni di una tabella ---------------------------------------------------------------------------------------------------------------------------
const OLD = "SELECT rental_id, bike_id, paid FROM old_rental", NEW = "SELECT rental_id, bike_id, paid FROM new_rental";
export const sides = () => ({ a: rows(MOVE, `${OLD} EXCEPT ${NEW} ORDER BY 1`), ab: rows(MOVE, `${OLD} INTERSECT ${NEW} ORDER BY 1`), b: rows(MOVE, `${NEW} EXCEPT ${OLD} ORDER BY 1`) });
function Copies() {
  const [k, setK] = useState("a"), z = sides(), lit = { a: ["a"], b: ["b"], due: ["a", "b"] }[k];
  return (
    <>
      <Toggle label="Che cosa controlli" value={k} onChange={setK} options={[["a", "Vecchia meno nuova"], ["b", "Nuova meno vecchia"], ["due", "Le due differenze"]]} />
      <Scene h={(w) => (w < 560 ? 262 : 288)} label={`Righe accese: ${lit.flatMap((x) => z[x]).length}`}>{(w) => { const g = hoops(w, w < 560 ? 144 : 158, w < 560 ? Math.min(98, w * 0.29) : 110); return <><Hoops g={g} lit={lit} a="Vecchia" b="Nuova" color={C.cache} />{Object.entries(z).flatMap(([s, l]) => l.map((r, i) => <Token key={s + r[0]} x={g.at[s][0]} y={g.at[s][1] + (i - (l.length - 1) / 2) * 54} text={`n. ${r[0]}`} r={24} dim={!lit.includes(s)} />))}</>; }}</Scene>
      <Under>{{ a: "Il 4 non è mai arrivato. Il 3 c'è anche di là, ma con un altro prezzo: **la riga intera è diversa**, quindi conta come mancante.", b: "Il 5 è comparso dal nulla, e c'è il 3 con il prezzo nuovo. Guardando solo la prima differenza non li avresti visti.", due: "Quattro righe da controllare. Il 3 compare due volte, una per versione, ed è comodo: vedi i due prezzi." }[k]}</Under>
    </>
  );
}

// ---- cassa contro banca: ogni versamento cancella uno scontrino -----------------------------------------------------------------------------------------------
const PAY = "SELECT day, amount FROM ", CHECK = { "EXCEPT ALL": "except all", EXCEPT: "solo except" };
export const missing = (op) => rows(CASH, `${PAY}till ${op} ${PAY}bank`).map((r) => `${+r[0].slice(8)}:${parseInt(show(r[1]))}`);
function Slips() {
  const [op, setOp] = useState("EXCEPT ALL"), all = op === "EXCEPT ALL", a = CASH.till.rows, b = CASH.bank.rows, key = (r) => r.map(show).join(), used = new Set(), pair = b.map((r) => { const i = a.findIndex((x, j) => !used.has(j) && key(x) === key(r)); used.add(i); return i; }), gone = (i) => (all ? used.has(i) : b.some((r) => key(r) === key(a[i]))), left = missing(op).length;
  return (
    <>
      <Toggle label="L'operatore" value={op} onChange={setOp} options={Object.entries(CHECK)} />
      <Scene h={278} label={`Restano ${left} scontrini`}>{(w) => { const st = Math.min(84, (w - 12) / 5), W = Math.min(58, st - 8), X = (i) => w / 2 + (i - 2) * st, day = (r) => `${+r[0].slice(8)} lug`; return <><Label x={w / 2} y={20} bold color="#7fe0b8">in cassa</Label><Label x={w / 2} y={268} bold color="#a9cdfb">in banca</Label>
        {all && pair.map((i, j) => <Cord key={j} a={[X(i), 100]} b={[X(j) , 172]} color={C.bad} on sag={0} />)}
        {a.map((r, i) => <g key={i}><Receipt x={X(i) - W / 2} y={34} w={W} day={day(r)} text={parseInt(show(r[1]))} tone={C.ok} gone={gone(i)} mark={gone(i) ? null : C.ok} />{gone(i) && <Cross x={X(i)} y={66} r={12} color={C.bad} />}</g>)}{b.map((r, i) => <Receipt key={i} x={X(i) - W / 2} y={172} w={W} day={day(r)} text={parseInt(show(r[1]))} tone={C.client} />)}</>; }}</Scene>
      <Under>{all ? "Tre incassi da 25, due versamenti: **uno manca**, insieme ai 18 del 5 luglio." : "Un versamento da 25 basta a far sparire tutti e tre gli incassi. Dei 25 euro mancanti **non resta traccia**."}</Under>
    </>
  );
}

export const SCENES = { quaderni: Desks, copie: Copies, scontrini: Slips };
export const CHECKS = [
  { name: "chi è in quali quaderni", got: () => ["Rossi", "Conti", "Weber", "Poli"].map((n) => where(n).length), want: [2, 2, 1, 1] },
  { name: "due quaderni: 8, 5, 2, 2, 1", got: () => [...Object.keys(OPS).map((o) => mix(o).length), mix("EXCEPT", BOOKS, true).length], want: [8, 5, 2, 2, 1] },
  { name: "due file di numeri", got: () => ["UNION", "EXCEPT", "EXCEPT ALL", "INTERSECT ALL"].map((o) => nums(o).length), want: [4, 1, 2, 3] },
  { name: "tre quaderni: 4, 6, 3", got: () => ["uno", "due", "tre"].map((k) => plan(k).length), want: [4, 6, 3] },
  { name: "vecchia e nuova", got: () => Object.values(sides()).map((l) => l.map((r) => r[0]).join()), want: ["3,4", "1,2", "3,5"] },
  { name: "cassa e banca", got: () => Object.keys(CHECK).map((o) => missing(o).sort().join()), want: ["4:25,5:18", "5:18"] },
];
