// «Selective Aggregation», «Checking for Existence», «Division-by-Zero Errors», «Conditional Updates», «Handling Null Values»
import { useState } from "react";
import { C, Code, Console, Slider, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { Duo } from "../ch10/draw.jsx";
import { Calc, Cashbox, Cheque, DayPad, Ledge, Panel, Passbook, Pie, Say, calcH, panelH } from "./draw.jsx";
import { BANK, PSQL, TX, ask, moves, reply } from "./bank.js";

const nil = (v) => v == null || v === "" || v === "null";
const DB = TX();
const day = (d) => `DATE '2005-01-0${d}'`;

// ---- quanto c'è davvero sul conto -------------------------------------------------------------------------------------------------------------------------------
const SIGN = "CASE\n        WHEN t.txn_type_cd = 'DBT' THEN t.amount * -1\n        ELSE t.amount\n      END", FREE = (d) => `CASE\n        WHEN t.funds_avail_date > ${day(d)} THEN 0\n        WHEN t.txn_type_cd = 'DBT' THEN t.amount * -1\n        ELSE t.amount\n      END`;
export const ALERT = (d) => `SELECT CONCAT('ALERT! : Account #', a.account_id,\n  ' Has Incorrect Balance!')\nFROM account a\nWHERE (a.avail_balance, a.pending_balance) <>\n  (SELECT\n      SUM(${FREE(d)}),\n      SUM(${SIGN})\n   FROM transaction t\n   WHERE t.account_id = a.account_id);`;
export const each = (d) => ask(`SELECT t.txn_id,\n${FREE(d)},\n${SIGN}\nFROM transaction t WHERE t.account_id = 13 ORDER BY 1`, DB).rows;
export const totals = (d) => ask(`SELECT SUM(${FREE(d)}), SUM(${SIGN}) FROM transaction t WHERE t.account_id = 13`, DB).rows[0];
// sql.js non confronta una coppia con una subquery usando <>. Con una riga sola, not in è la stessa cosa (controllato su PostgreSQL 16 con la query vera)
export const alerts = (d) => ask(ALERT(d).replace("<>", "NOT IN"), DB).rows.map((r) => r[0]);
const M13 = moves("13"), IT = { "2004-01-27": "27 gen 2004", "2004-11-15": "15 nov 2004", "2005-01-07": "7 gen 2005" };
const plus = (v) => (+v > 0 ? `+${v}` : String(v));
function Funds() {
  const [d, setD] = useState(5), r = each(d), [av, pe] = totals(d), bad = alerts(d).length > 0;
  return (
    <>
      <Slider label="Oggi è il" value={d} show={`${d} gennaio 2005`} min={5} max={9} onChange={setD} />
      <Scene h={(w) => (w < 620 ? 470 : 396)} label={`Disponibile ${av}, in arrivo compreso ${pe}`}>{(w) => { const small = w < 620, cw = small ? 150 : 200, W = Math.min(600, w - 4), x = (w - W) / 2, s = (W - cw) / 2, top = small ? 118 : 104; return <><DayPad x={w / 2} y={80} day={String(d)} month="gen" />
        <Label x={x + cw + s * 0.5} y={top - 4} bold color="#fff">disponibile</Label><Label x={x + cw + s * 1.5} y={top - 4} bold color="#fff">contabile</Label>
        {M13.map((m, i) => { const y = top + 8 + i * 64; return <g key={m[0]}><Cheque x={x} y={y} w={cw} kind={m[3]} amount={m[4]} when={small ? IT[m[5]] : `dal ${IT[m[5]]}`} wait={+r[i][1] === 0} />{[r[i][1], r[i][2]].map((v, j) => <text key={j} x={x + cw + s * (j + 0.5)} y={y + 33} textAnchor="middle" fontSize={small ? 14 : 16} fontWeight={700} fill={+v === 0 ? C.cache : +v < 0 ? "#ff9d96" : "#7ee787"}>{+v === 0 ? "0" : plus(v)}</text>)}</g>; })}
        {small ? <><Cashbox x={x + W * 0.25} y={top + 292} w={W / 2 - 14} value={av} name="disponibile" tone={C.ok} warn={bad} /><Cashbox x={x + W * 0.75} y={top + 292} w={W / 2 - 14} value={pe} name="contabile" /></> : <><Label x={x + cw / 2} y={top + 236} color="#fff">la somma</Label><Cashbox x={x + cw + s * 0.5} y={top + 266} w={s - 26} value={av} name="" tone={C.ok} warn={bad} /><Cashbox x={x + cw + s * 1.5} y={top + 266} w={s - 26} value={pe} name="" /></>}</>; }}</Scene>
      <Stats items={[["2237.97", "disponibile scritto nel conto", C.client], [av, "disponibile ricalcolato", bad ? C.bad : C.ok], [alerts(d).length, "avvisi", bad ? C.bad : C.ok]]} />
      <Code lang="sql" text={ALERT(d)} label="La query del libro, con la data al posto di CURRENT_TIMESTAMP()" on={[5, 6, 7, 8, 9]} />
      <Say>{bad ? "L'assegno è diventato disponibile, ma in `account` il saldo è ancora quello vecchio. Le due coppie sono diverse, e parte l'**avviso**." : `L'assegno da 660 è arrivato il 5, e si può usare dal 7. Per ora nel disponibile vale **zero**, nel contabile vale intero. I saldi scritti tornano: nessun avviso.`}</Say>
    </>
  );
}

// ---- sì o no ------------------------------------------------------------------------------------------------------------------------------------------------------
const YN = (p, n) => `  CASE\n    WHEN EXISTS (SELECT 1 FROM account a\n      WHERE a.cust_id = c.cust_id\n        AND a.product_cd = '${p}') THEN 'Y'\n    ELSE 'N'\n  END ${n}`;
const PAIRS = { libro: [["CHK", "has_checking"], ["SAV", "has_savings"]], altri: [["CD", "has_cd"], ["MM", "has_mm"]] };
export const HAS = (k) => `SELECT c.cust_id,\n${PAIRS[k].map((p) => YN(...p)).join(",\n")}\nFROM customer c;`;
export const yes = (k) => [1, 2].map((i) => ask(HAS(k)).rows.filter((r) => r[i] === "Y").length);
const SHORT = { "Chilton Engineering": "Chilton", "Northeast Cooling Inc.": "Cooling", "Superior Auto Body": "Superior", "AAA Insurance Inc.": "AAA" };
const NAME = Object.fromEntries([...ask("SELECT cust_id, lname FROM individual").rows, ...ask("SELECT cust_id, name FROM business").rows].map(([c, n]) => [c, SHORT[n] || n]));
export const TWICE = "SELECT c.cust_id, a.product_cd FROM customer c LEFT JOIN account a ON a.cust_id = c.cust_id;";
function Lights() {
  const [k, setK] = useState("libro"), r = ask(HAS(k)).rows.slice().sort((a, b) => a[0] - b[0]), n = yes(k);
  return (
    <>
      <Toggle label="Che cosa cerchi" value={k} onChange={setK} options={[["libro", "CHK e SAV"], ["altri", "CD e MM"]]} />
      <Scene h={panelH(13) + 20} label={`${n[0]} e ${n[1]} clienti su 13`}>{(w) => { const W = Math.min(340, w - 8); return <Panel x={(w - W) / 2} y={6} w={W} cols={PAIRS[k].map((p) => p[0])} rows={r.map(([c, ...v]) => [`${c.padStart(2, "\u00a0")} ${NAME[c]}`, ...v.map((x) => x === "Y")])} />; }}</Scene>
      <Stats items={[[13, "righe, una per cliente", C.client], [n[0], `hanno un ${PAIRS[k][0][0]}`, C.ok], [n[1], `hanno un ${PAIRS[k][1][0]}`, C.ok]]} />
      <Code lang="sql" text={HAS(k)} label="La query" on={[2, 3, 4]} />
      <Say>{k === "libro" ? "Tre clienti hanno tutte e due le spie spente: Young, la Cooling e la AAA. Conti ne hanno, ma di altro tipo." : "Farley ha tutte e due le spie accese. La maggior parte dei clienti nessuna, e **le righe restano 13**."}</Say>
    </>
  );
}

// ---- da tre in su ---------------------------------------------------------------------------------------------------------------------------------------------
const SOME = { tutti: "", CHK: "\n           AND a.product_cd = 'CHK'", SAV: "\n           AND a.product_cd = 'SAV'" };
export const BANDS = (k) => `SELECT c.cust_id,\n  CASE (SELECT COUNT(*) FROM account a\n         WHERE a.cust_id = c.cust_id${SOME[k]})\n    WHEN 0 THEN 'None'\n    WHEN 1 THEN '1'\n    WHEN 2 THEN '2'\n    ELSE '3+'\n  END num_accounts\nFROM customer c;`;
export const band = (k, b) => ask(BANDS(k)).rows.filter((r) => r[1] === b).map((r) => r[0]).sort((a, b) => a - b);
const LIST = ["None", "1", "2", "3+"], HUE = ["#94a3b8", C.client, C.cache, C.ok];
function Bands() {
  const [k, setK] = useState("tutti");
  return (
    <>
      <Toggle label="Conta" value={k} onChange={setK} options={[["tutti", "tutti i conti"], ["CHK", "solo CHK"], ["SAV", "solo SAV"]]} />
      <Scene h={(w) => (w < 470 ? 360 : 250)} label={LIST.map((b) => `${b}: ${band(k, b).length}`).join(", ")}>{(w) => { const small = w < 470, per = small ? 6 : 13, W = small ? w - 8 : Math.min(620, w - 8); let y = 0; return LIST.map((b, i) => { const l = band(k, b), lines = Math.max(1, Math.ceil(l.length / per)); return Array.from({ length: lines }, (_, j) => { y += j ? 46 : i ? 60 : 44; return <Ledge key={`${b}${j}`} x={(w - W) / 2} y={y} w={W} name={b} list={l.slice(j * per, (j + 1) * per)} tone={HUE[i]} />; }); }); }}</Scene>
      <Code lang="sql" text={BANDS(k)} label="La query" on={k === "tutti" ? [1, 2] : [1, 2, 3]} />
      <Say>{k === "tutti" ? "Tre clienti hanno tre conti. Se ne aprissero altri dieci resterebbero lì: oltre il tre la domanda **non distingue più**." : k === "CHK" ? "Nessuno ha due conti correnti. Lo zero invece si riempie: tre clienti non ne hanno." : "Nove clienti senza libretto. È l'elenco delle persone a cui la banca potrebbe proporne uno."}</Say>
    </>
  );
}

// ---- diviso zero ------------------------------------------------------------------------------------------------------------------------------------------------
const PAID = ask("UPDATE account SET avail_balance = 0 WHERE account_id = 27;").db;
const DIV = { nudo: "prod_tots.tot_balance", case: "\n  CASE\n    WHEN prod_tots.tot_balance = 0 THEN 1\n    ELSE prod_tots.tot_balance\n  END", nullif: "NULLIF(prod_tots.tot_balance, 0)" };
export const SHARE = (k, only) => `SELECT a.cust_id, a.product_cd,\n  a.avail_balance / ${DIV[k]} percent_of_total\nFROM account a INNER JOIN\n (SELECT a.product_cd, SUM(a.avail_balance) tot_balance\n  FROM account a\n  GROUP BY a.product_cd) prod_tots\n  ON a.product_cd = prod_tots.product_cd${only ? "\nWHERE a.product_cd = 'BUS'" : ""}`;
export const share = (k, paid) => { const a = ask(SHARE(k), paid ? PAID : BANK); return a.error ? a.text.split("\n")[0] : a.rows; };
const PROD = ["CHK", "SAV", "CD", "MM", "SBL", "BUS"];
function Slices() {
  const [paid, setP] = useState(false), [k, setK] = useState("nudo"), got = share(k, paid), err = typeof got === "string", tot = ask("SELECT product_cd, SUM(avail_balance) FROM account GROUP BY product_cd", paid ? PAID : BANK).rows, bus = err ? [] : got.filter((r) => r[1] === "BUS").sort((a, b) => a[0] - b[0]);
  const parts = (p) => { const t = +tot.find((r) => r[0] === p)[1]; return t ? ask("SELECT product_cd, avail_balance FROM account ORDER BY account_id", paid ? PAID : BANK).rows.filter((r) => r[0] === p).map((r) => r[1] / t) : []; };
  return (
    <>
      <Toggle label="I prestiti BUS" value={paid} onChange={setP} options={[[false, "come nel libro"], [true, "tutti saldati"]]} />
      <Toggle label="Il denominatore" value={k} onChange={setK} options={[["nudo", "così com'è"], ["case", "con case"], ["nullif", "con nullif"]]} />
      <Scene h={(w) => (w < 560 ? 420 : 282)} label={paid ? "La torta BUS è vuota" : "Sei torte"}>{(w) => { const p = w < 560 ? 2 : 3, r = 38, s = Math.min(210, w / p); return PROD.map((n, i) => { const f = parts(n); return <Pie key={n} x={w / 2 + (i % p - (p - 1) / 2) * s} y={40 + Math.floor(i / p) * 138} r={r} parts={f} empty={!f.length} name={`${n}, ${f.length || 2} ${f.length === 1 ? "conto" : "conti"}`} />; }); }}</Scene>
      <Stats items={err ? [[0, "righe: la query si ferma", C.bad]] : [[24, "righe", C.ok], ...bus.map((r) => [nil(r[2]) ? "null" : (+r[2]).toFixed(6), `cliente ${r[0]}, BUS`, C.cache])]} />
      {err ? <Console {...PSQL} lines={[{ ask: `${SHARE(k)};` }, reply(`${SHARE(k)};`, PAID)]} /> : <Code lang="sql" text={`${SHARE(k)};`} label="La query" on={k === "case" ? [2, 3, 4, 5] : [1]} />}
      <Say>{err ? "Un prodotto con il totale a zero, e PostgreSQL ferma **tutta** la query. Le altre 22 righe erano giuste, e non le vedi." : !paid ? "Ogni conto diviso per il totale del suo prodotto. Il prestito a zero è il **numeratore**: 0 diviso qualcosa fa 0, e va bene." : k === "case" ? "Diviso 1 invece che 0. La query arriva in fondo, e ai due prestiti dà **0**. Leggibile, ma l'hai deciso tu: una quota di zero su zero non esiste." : "`nullif(x, 0)` dà `null` quando x è 0. Diviso `null` fa `null`: **«non si può dire»**, che è la verità."}</Say>
    </>
  );
}

// ---- l'update ------------------------------------------------------------------------------------------------------------------------------------------------------
export const UPD = `UPDATE account\nSET last_activity_date = DATE '2005-01-05',\n  pending_balance = pending_balance +\n    (SELECT t.amount *\n       CASE t.txn_type_cd WHEN 'DBT' THEN -1 ELSE 1 END\n     FROM transaction t\n     WHERE t.txn_id = 999),\n  avail_balance = avail_balance +\n    (SELECT\n       CASE\n         WHEN t.funds_avail_date > DATE '2005-01-05' THEN 0\n         ELSE t.amount *\n           CASE t.txn_type_cd WHEN 'DBT' THEN -1 ELSE 1 END\n       END\n     FROM transaction t\n     WHERE t.txn_id = 999)\nWHERE account.account_id =\n  (SELECT t.account_id\n   FROM transaction t\n   WHERE t.txn_id = 999);`;
const WHAT = "SELECT pending_balance, avail_balance, last_activity_date FROM account WHERE account_id = 1;";
export const after = (kind, free) => ask(`${UPD}\n${WHAT}`, TX([["999", "2005-01-05", "1", kind, "250.00", free ? "2005-01-05" : "2005-01-07"]])).rows[0];
const BEFORE = ask(WHAT, DB).rows[0], COLS = ["pending_balance", "avail_balance", "last_activity_date"];
function Update() {
  const [kind, setK] = useState("CDT"), [free, setF] = useState(false), now = after(kind, free), cr = kind === "CDT";
  return (
    <>
      <Toggle label="Il movimento 999" value={kind} onChange={setK} options={[["CDT", "entra, CDT"], ["DBT", "esce, DBT"]]} />
      <Toggle label="I soldi sono disponibili" value={free} onChange={setF} options={[[true, "subito"], [false, "dal 7 gennaio"]]} />
      <Scene h={258} label={COLS.map((c, i) => `${c}: ${now[i]}`).join(", ")}>{(w) => { const W = Math.min(480, w - 14); return <><Cheque x={w / 2 - 95} y={12} w={190} kind={kind} amount="250.00" when={free ? "dal 5 gen 2005" : "dal 7 gen 2005"} wait={!free} /><path d={`M${w / 2} 76v18m-7 -7l7 7l7 -7`} stroke="#aab4c1" strokeWidth={2.6} fill="none" /><Passbook x={(w - W) / 2} y={104} w={W} title="conto 1" rows={COLS.map((c, i) => [c, BEFORE[i], now[i]])} /></>; }}</Scene>
      <Code lang="sql" text={UPD} label="L'update del libro, con la data del 5 gennaio" on={free ? [4, 11, 12] : [4, 10]} />
      <Say>{free ? `${cr ? "Entra" : "Esce"}, e subito: i due saldi si muovono **insieme**, di 250 ${cr ? "in su" : "in giù"}.` : `Il contabile cambia, il disponibile no: il \`case\` gli ha sommato **zero**. ${cr ? "I soldi ci sono, ma non si possono ancora spendere." : "Un'uscita che aspetta: il conto la sa già, ma non l'ha ancora pagata."}`}</Say>
    </>
  );
}

// ---- il null nei conti --------------------------------------------------------------------------------------------------------------------------------------------
const FILL = { nudo: "avail_balance", zero: "CASE WHEN avail_balance IS NULL THEN 0 ELSE avail_balance END", uno: "CASE WHEN avail_balance IS NULL THEN 1 ELSE avail_balance END" };
export const TAPE = (op, k) => { const v = k === "nudo" ? "NULL" : `(CASE WHEN NULL IS NULL THEN ${k === "zero" ? 0 : 1} END)`; return ask(op === "+" ? `SELECT 100.00 + ${v} + 50.00` : `SELECT 100.00 * ${v} * 2`).rows[0][0]; };
function Tape() {
  const [op, setO] = useState("+"), [k, setK] = useState("nudo"), out = TAPE(op, k), bad = nil(out), mid = k === "nudo" ? "null" : k === "zero" ? "0" : "1", good = (op === "+" && k === "zero") || (op === "*" && k === "uno"), sg = op === "+" ? "+" : "×";
  return (
    <>
      <Toggle label="Il conto" value={op} onChange={setO} options={[["+", "una somma"], ["*", "un prodotto"]]} />
      <Toggle label="Il saldo che manca" value={k} onChange={setK} options={[["nudo", "resta null"], ["zero", "diventa 0"], ["uno", "diventa 1"]]} />
      <Scene h={calcH(3) + 28} label={`Risultato: ${bad ? "null" : out}`}>{(w) => <Calc x={w / 2} y={calcH(3) + 8} w={220} lines={[["", "100.00"], [sg, mid, good ? "#0c5a35" : "#b3261e"], [sg, op === "+" ? "50.00" : "2"]]} out={bad ? "null" : out} bad={bad} />}</Scene>
      <Code lang="sql" text={`SELECT 100.00 ${op}\n  ${FILL[k]}\n  ${op} ${op === "+" ? "50.00" : "2"}\nFROM account;`} label="La formula" on={[1]} />
      <Say>{bad ? "Basta un `null`, in qualunque punto, e tutto il conto diventa `null`. Gli altri numeri non contano più." : good ? `Il valore che **non cambia** il conto: ${op === "+" ? "0 in una somma" : "1 in un prodotto"}. Gli altri numeri si salvano.` : op === "+" ? "Un euro mai esistito. In una somma il valore neutro è 0." : "Tutto azzerato: 100 per 0 fa 0. In un prodotto il valore neutro è 1."}</Say>
    </>
  );
}

// ---- non solo in select ------------------------------------------------------------------------------------------------------------------------------------------------
export const PLACE = {
  alfa: "SELECT title, lname\nFROM employee\nORDER BY title, lname;",
  order: "SELECT title, lname\nFROM employee\nORDER BY\n  CASE title\n    WHEN 'President' THEN 1\n    WHEN 'Vice President' THEN 2\n    WHEN 'Treasurer' THEN 3\n    ELSE 4\n  END, title, lname;",
  group: "SELECT\n  CASE\n    WHEN avail_balance < 1000 THEN 'sotto 1000'\n    WHEN avail_balance < 10000 THEN 'sotto 10000'\n    ELSE 'oltre'\n  END fascia,\n  COUNT(*) conti\nFROM account\nGROUP BY\n  CASE\n    WHEN avail_balance < 1000 THEN 'sotto 1000'\n    WHEN avail_balance < 10000 THEN 'sotto 10000'\n    ELSE 'oltre'\n  END;",
};
export const fasce = () => ask(PLACE.group).rows.map((r) => `${r[0]}: ${r[1]}`).sort().join(", ");
function Places() {
  const [k, setK] = useState("alfa"), r = ask(PLACE[k]).rows, g = k === "group";
  return (
    <>
      <Toggle label="Dove sta il case" value={k} onChange={setK} options={[["alfa", "da nessuna parte"], ["order", "in order by"], ["group", "in group by"]]} />
      <Scene h={264} label={r.slice(0, 7).map((x) => x.join(" ")).join(", ")}>{(w) => { const W = Math.min(400, w - 6), x = (w - W) / 2; return <>{r.slice(0, 7).map(([a, b], i) => <Duo key={`${a}${b}`} x={x} y={8 + i * 33} w={W} h={27} ka={0.6} a={a} b={b} ta={k === "order" && i < 3 ? C.ok : C.client} tb={C.server} />)}{!g && <Label x={w / 2} y={254}>…altre 11 righe</Label>}</>; }}</Scene>
      <Stats items={[[r.length, g ? "righe, una per fascia" : "righe", C.ok]]} />
      <Code lang="sql" text={PLACE[k]} label="La query" on={k === "order" ? [3, 4, 5, 6, 7, 8] : g ? [9, 10, 11, 12, 13] : []} />
      <Say>{k === "alfa" ? "In ordine alfabetico il presidente finisce a metà, fra gli `Operations Manager` e i cassieri. Per il computer è giusto." : k === "order" ? "Il `case` dà un numero a ogni titolo, e si ordina per quello. Il numero **non si vede** nel risultato." : "Le fasce non sono in nessuna tabella. Le inventa il `case`, e `group by` ci raggruppa sopra."}</Say>
    </>
  );
}

export const scenes = { fondi: Funds, spie: Lights, mensole: Bands, torte: Slices, libretto: Update, rotolo: Tape, posti: Places };
export const checks = [
  { name: "conto 13, saldi il 5 e il 7", got: () => [5, 7].map((d) => totals(d).join(" ")).join(" / "), want: "2237.97 2897.97 / 2897.97 2897.97" },
  { name: "avvisi, giorno per giorno", got: () => [5, 6, 7, 8, 9].map((d) => alerts(d).length).join(" "), want: "0 0 1 1 1" },
  { name: "l'avviso è del conto 13", got: () => alerts(7)[0], want: "ALERT! : Account #13 Has Incorrect Balance!" },
  { name: "chi ha CHK e SAV", got: () => yes("libro").join(" "), want: "10 4" },
  { name: "chi ha CD e MM", got: () => yes("altri").join(" "), want: "4 3" },
  { name: "con un join le righe diventano 24", got: () => ask(TWICE).rows.length, want: 24 },
  { name: "clienti per numero di conti", got: () => LIST.map((b) => band("tutti", b).join(",")).join(" | "), want: " | 5,7,11,12,13 | 2,3,6,8,10 | 1,4,9" },
  { name: "conti correnti: zero, uno, due", got: () => LIST.map((b) => band("CHK", b).length).join(" "), want: "3 10 0 0" },
  { name: "libretti", got: () => LIST.map((b) => band("SAV", b).length).join(" "), want: "9 4 0 0" },
  { name: "quote del libro (CD)", got: () => share("case", false).filter((r) => r[1] === "CD").map((r) => (+r[2]).toFixed(6)).sort().join(" "), want: "0.076923 0.153846 0.256410 0.512821" },
  { name: "prestiti saldati, senza case", got: () => share("nudo", true), want: "ERROR:  division by zero" },
  { name: "prestiti saldati, con case e nullif", got: () => ["case", "nullif"].map((k) => share(k, true).filter((r) => r[1] === "BUS").map((r) => (nil(r[2]) ? "null" : +r[2])).join(" ")).join(" / "), want: "0 0 / null null" },
  { name: "update: quattro casi", got: () => [["CDT", true], ["CDT", false], ["DBT", true], ["DBT", false]].map((a) => after(...a).slice(0, 2).join(" ")).join(" / "), want: "1307.75 1307.75 / 1307.75 1057.75 / 807.75 807.75 / 807.75 1057.75" },
  { name: "somma e prodotto con un null", got: () => ["+", "*"].flatMap((o) => ["nudo", "zero", "uno"].map((k) => { const v = TAPE(o, k); return nil(v) ? "null" : +v; })).join(" "), want: "null 150 151 null 0 200" },
  { name: "fasce di saldo", got: fasce, want: "oltre: 4, sotto 10000: 12, sotto 1000: 8" },
];

const P3 = "Somme che scelgono", P4 = "Domande, divisioni, buchi";
export const lessons = [
  {
    id: "segno", n: "8", part: P3, title: "I soldi che ci sono, e quelli che arrivano", subtitle: "Selective Aggregation", pages: "209–210",
    open: `Nel capitolo 9 avevi lasciato una query a metà. Doveva trovare i conti con il saldo che non torna, sommando i movimenti, ma al posto delle formule c'erano due segnaposto. Mancava uno strumento: qualcosa che guardasse **ogni movimento** e decidesse se aggiungerlo, toglierlo o ignorarlo. Adesso c'è.`,
    blocks: [
      { type: "text", ref: "selective", title: "Due complicazioni", body: `Nella tabella \`transaction\` gli importi sono sempre positivi: se i soldi entrano o escono lo dice \`txn_type_cd\`, \`CDT\` oppure \`DBT\`. E un assegno versato oggi può essere disponibile solo fra qualche giorno: la data è in \`funds_avail_date\`.

Per questo un conto ha due saldi. Quello **contabile**, \`pending_balance\`, conta tutto. Quello **disponibile**, \`avail_balance\`, solo quello che puoi già spendere.` },
      { type: "text", title: "Due case, uno dentro ogni somma", body: `Per il contabile basta girare il segno: \`DBT\` si moltiplica per −1, il resto passa così com'è. Per il disponibile si aggiunge una condizione **davanti**: se la data è nel futuro, zero.` },
      { type: "scene", id: "fondi", title: "Il conto 13, in cinque giorni", intro: "Fai passare i giorni, e guarda l'assegno da 660.", caption: "Il libro non stampa i movimenti: questi sono inventati. Le query sono le sue." },
      { type: "text", title: "Che cosa scopre", body: `Dal 7 gennaio l'avviso è giusto. Il saldo disponibile è una copia, e una copia va aggiornata: qualcuno, la mattina del 7, doveva spostare i 660 euro. È il tipo di errore per cui la query è stata scritta.` },
      { type: "today", body: `\`CURRENT_TIMESTAMP()\` con le parentesi è di MySQL. In PostgreSQL si scrive \`CURRENT_TIMESTAMP\`, senza. Qui la data è fissa, perché il risultato non cambi ogni giorno.` },
      { type: "check", id: "c-segno", q: "Nel `case` del disponibile scambi le prime due righe: prima `DBT`, poi la data. Per quali movimenti cambia il risultato?", answer: 2, options: [
        ["Per nessuno", "Quasi: serve un movimento per cui sono vere tutte e due le condizioni."],
        ["Per i versamenti non ancora disponibili", "Non sono `DBT`: passano oltre la prima riga, e la seconda li mette a zero come prima."],
        ["Per le uscite con una data futura", "Prima valevano 0. Adesso la riga `DBT` arriva prima, e le toglie subito."]] },
    ],
    recap: ["Un `case` dentro `sum` decide riga per riga che cosa sommare.", "Può cambiare il segno, o mettere zero al posto di quello che non va contato."],
    words: [["Saldo contabile", "Tutti i movimenti, anche quelli non ancora disponibili. Nel libro è pending_balance."], ["Saldo disponibile", "Solo i movimenti che si possono già usare. Nel libro è avail_balance."]],
  },
  {
    id: "esiste", n: "9", part: P4, title: "Ce l'ha o non ce l'ha", subtitle: "Checking for Existence", pages: "211",
    open: `La direttrice vuole un foglio con tutti i clienti, e accanto due caselle: ha un conto corrente? ha un libretto? Non le interessa quanti, solo sì o no. Con un join un cliente con tre conti uscirebbe tre volte. Qui deve uscire una volta sola, con le sue due risposte.`,
    blocks: [
      { type: "text", ref: "exist", title: "Exists come condizione", body: `Nel capitolo 9 \`exists\` stava in \`where\`, e sceglieva le righe. Ma è una condizione come le altre, quindi può stare anche dopo \`when\`. Così non toglie nessuno: **scrive la risposta** accanto a ognuno, \`'Y'\` oppure \`'N'\`.` },
      { type: "scene", id: "spie", title: "Tredici clienti, due spie", intro: "Leggi il quadro. Poi cambia i prodotti." },
      { type: "text", title: "Perché non un join", body: `Un \`left join\` con \`account\` dà 24 righe, una per conto. Per tornare a 13 servirebbe un \`group by\`. Con \`exists\` ogni domanda sta per conto suo: per aggiungerne una terza aggiungi una colonna, e le altre due non cambiano.` },
      { type: "today", body: `In PostgreSQL \`exists\` è già un valore, \`true\` o \`false\`, e lo puoi scrivere direttamente nella \`select\`. MySQL fa lo stesso, con 1 e 0. Il \`case\` serve quando vuoi scegliere tu che cosa mostrare.` },
      { type: "check", id: "c-esiste", q: "Un cliente ha due conti `SAV`. Che cosa c'è nella sua colonna `has_savings`?", answer: 0, options: [
        ["Y", "`exists` chiede se c'è almeno una riga. Due vanno bene come una."],
        ["YY", "Il `case` dà un valore solo, quello del primo `when` vero."],
        ["Un errore, perché la subquery trova due righe", "Succede quando la subquery deve dare un **valore**. `exists` guarda solo se c'è qualcosa."]] },
    ],
    recap: ["`exists` può stare dopo `when`: risponde sì o no, senza togliere righe.", "Una colonna per ogni domanda, una riga per ogni cliente."],
    words: [],
  },
  {
    id: "fino", n: "10", part: P4, title: "Da tre in su è lo stesso", subtitle: "Checking for Existence", pages: "211–212",
    open: `A volte il numero conta, ma solo fino a un certo punto. La banca cerca i clienti a cui proporre un altro conto: chi ne ha zero, chi uno, chi due. Chi ne ha tre, sette o dodici per questa domanda è la stessa persona, e vederli distinti è solo rumore.`,
    blocks: [
      { type: "text", ref: "exist", title: "Un conteggio in cima al case", body: `Qui la forma breve va benissimo. Il valore in cima è una subquery, che conta i conti del cliente. Sotto ci sono le risposte: \`0\`, \`1\`, \`2\`. Tutto il resto finisce in \`else\`, che stavolta vuol dire **«tre o più»**.` },
      { type: "scene", id: "mensole", title: "Quattro mensole", intro: "Sulle mensole ci sono i numeri dei clienti. Cambia che cosa si conta." },
      { type: "text", title: "Le risposte sono testi", body: `\`'1'\` e \`'2'\` sono fra apici perché \`'None'\` e \`'3+'\` sono testi, e il tipo della colonna è uno solo. Da quel momento non sono più numeri: non ci puoi fare una somma, e in ordine \`'10'\` verrebbe prima di \`'2'\`.` },
      { type: "check", id: "c-fino", q: "Nella forma breve la subquery è scritta una volta. Con le condizioni diventerebbe `WHEN (SELECT COUNT(*) …) = 0 … WHEN (SELECT COUNT(*) …) = 1 …`. Che cosa ci perdi?", answer: 1, options: [
        ["Niente: è la stessa cosa scritta più lunga", "Il risultato è lo stesso. Il lavoro no."],
        ["Il conteggio può essere rifatto per ogni `when`", "Per un cliente con tre conti sono tre subquery invece di una. E la formula è scritta tre volte: basta sbagliarne una."],
        ["Non si può: una subquery non può stare dopo `when`", "Può: hai appena visto `exists` in quel posto."]] },
    ],
    recap: ["Il `case` può raccogliere tanti valori in poche categorie.", "In cima alla forma breve può esserci una subquery: si calcola una volta."],
    words: [],
  },
  {
    id: "zero", n: "11", part: P4, title: "Dividere una torta che non c'è", subtitle: "Division-by-Zero Errors", pages: "212–213",
    open: `Quanta parte dei soldi di un prodotto sta in ogni conto? Il saldo diviso per il totale del prodotto. Funziona da mesi. Poi i due clienti con un prestito \`BUS\` finiscono di pagare, il totale diventa zero, e la mattina dopo il report non si apre.`,
    blocks: [
      { type: "text", ref: "zero", title: "Ogni divisione ha un caso proibito", body: `Dividere per zero non si può, e i database reagiscono in modi diversi. Oracle dà un errore, e anche PostgreSQL. MySQL scrive \`null\` e va avanti, che secondo il libro è quasi peggio: il valore sparisce **e nessuno te lo dice**.` },
      { type: "scene", id: "torte", title: "Sei prodotti, sei torte", intro: "Salda i prestiti, poi prova i tre denominatori." },
      { type: "text", title: "Con che cosa lo sostituisci", body: `Il libro mette 1 al posto dello zero. Qui va bene: se il totale è zero perché tutti i saldi sono a zero, il risultato è 0. Ma un totale può fare zero anche con +500 e −500, e allora 500 diviso 1 darebbe 500, una «percentuale» senza senso.` },
      { type: "today", body: `Oggi si usa quasi sempre [\`nullif(totale, 0)\`](https://www.postgresql.org/docs/current/functions-conditional.html), che c'è anche in MySQL: se il totale è zero diventa \`null\`, e la divisione dà \`null\`. In una riga, e senza inventare un numero.

In [MySQL](https://dev.mysql.com/doc/refman/8.4/en/sql-mode.html) una \`select\` che divide per zero dà ancora \`null\`, ma con un avviso. In un \`insert\` o in un \`update\`, con le impostazioni di oggi, è un errore.` },
      { type: "work", body: "Attenzione ai totali: `CASE WHEN COUNT(*) > 0 THEN SUM(a / b) END` non protegge niente. Le funzioni di gruppo si calcolano **prima** del `case` che le contiene, [come avverte il manuale](https://www.postgresql.org/docs/current/sql-expressions.html). Il controllo va dentro: `SUM(a / NULLIF(b, 0))`." },
      { type: "check", id: "c-zero", q: "In questa banca il prestito del cliente 10 è a zero, quello dell'11 no. Perché oggi la query funziona anche senza `case`?", answer: 1, options: [
        ["Perché lo zero viene saltato", "Non lo salta: il cliente 10 esce, con quota 0."],
        ["Perché lo zero è sopra, non sotto", "Sotto c'è il totale del prodotto, 9345.55. Zero diviso un numero fa zero."],
        ["Perché PostgreSQL arrotonda", "Con zero al denominatore darebbe errore, per quante cifre abbia."]] },
    ],
    recap: ["Proteggi ogni denominatore che può essere zero.", "`nullif(x, 0)` fa diventare lo zero un `null`, e la divisione dà `null`."],
    words: [["Nullif", "Una funzione con due valori: se sono uguali dà null, altrimenti dà il primo."]],
  },
  {
    id: "aggiorna", n: "12", part: P4, title: "Un update che sa scegliere", subtitle: "Conditional Updates", pages: "213–214",
    open: `È appena arrivato il movimento numero 999, e il conto va aggiornato. Il saldo contabile cambia sempre. Quello disponibile dipende da una data, e il segno dipende dal tipo. Potresti leggere il movimento, decidere nel programma e scrivere uno di quattro \`update\` diversi. Oppure ne scrivi uno.`,
    blocks: [
      { type: "text", ref: "update", title: "Tre case in un update", body: `Dopo il segno \`=\`, in \`set\`, ci può stare un'espressione, e quindi un \`case\`. Due sono uguali e girano il segno: \`CASE t.txn_type_cd WHEN 'DBT' THEN -1 ELSE 1 END\`. Il terzo guarda la data e decide se al disponibile si aggiunge l'importo oppure zero. Il secondo del segno sta **dentro** a quello della data: un \`case\` può contenerne un altro.` },
      { type: "scene", id: "libretto", title: "Il movimento 999", intro: "Prova le quattro combinazioni, e guarda il libretto.", caption: "Conto e movimento sono inventati, l'istruzione è quella del libro." },
      { type: "text", title: "Sommare zero", body: `Il \`case\` non può «non fare niente»: deve sempre dare un valore. Per lasciare le cose come stanno si dà un valore che non cambia niente, che in una somma è 0. In un \`set\` diretto sarebbe la colonna stessa: \`SET prezzo = CASE WHEN … THEN prezzo * 0.9 ELSE prezzo END\`.` },
      { type: "work", body: "In quell'ultimo esempio, se dimentichi `else prezzo` i prezzi delle altre righe diventano `null`. Tutti. In un `update` l'`else` non è facoltativo, è **la parte più importante**." },
      { type: "check", id: "c-aggiorna", q: "Un'istruzione sola invece di quattro. Qual è il vantaggio più grande?", answer: 2, options: [
        ["È più corta da scrivere", "Sono venti righe: ognuna delle quattro sarebbe più corta."],
        ["È l'unico modo di aggiornare tre colonne insieme", "Un `update` può cambiare quante colonne vuole anche senza `case`."],
        ["La decisione e la scrittura avvengono insieme", "Il programma non deve leggere prima e scrivere dopo, e in mezzo nessuno può cambiare il movimento."]] },
    ],
    recap: ["Un `case` in `set` sceglie il valore da scrivere.", "Senza `else`, le righe che non rispettano nessuna condizione diventano `null`."],
    words: [],
  },
  {
    id: "null", n: "13", part: P4, title: "Un buco in mezzo al conto", subtitle: "Handling Null Values", pages: "214–215",
    open: `In una tabella \`null\` è il valore giusto per quello che non si sa. Quando però lo mostri a qualcuno, una casella vuota sembra un errore. E quando ci fai un conto va peggio: basta un buco in mezzo a una formula, e il risultato è tutto un buco.`,
    blocks: [
      { type: "text", ref: "null", title: "Da mostrare: una parola", body: `Per chi legge basta una sostituzione: \`CASE WHEN title IS NULL THEN 'Unknown' ELSE title END\`. Nella tabella non cambia niente, cambia solo quello che si vede.` },
      { type: "text", title: "Da calcolare: un numero neutro", body: `Un conto aperto e mai usato può avere \`avail_balance\` a \`null\`. Se entra in una formula, la formula dà \`null\`. Il libro consiglia di sostituirlo con un numero che non disturbi: **0** se stai sommando, **1** se stai moltiplicando o dividendo.` },
      { type: "scene", id: "rotolo", title: "100, un saldo che manca, e altri numeri", intro: "Prova la somma e il prodotto, con tutte e tre le scelte." },
      { type: "today", body: `Per questo caso la forma corta è [\`coalesce(avail_balance, 0)\`](https://www.postgresql.org/docs/current/functions-conditional.html): il primo valore che non è \`null\`. Fa la stessa cosa del \`case\`, è standard, e la trovi in tutti i database. In MySQL c'è anche \`ifnull\`.` },
      { type: "work", body: "Prima di sostituire chiediti che cosa vuol dire quel vuoto. «Mai usato» si può leggere come zero. «Non ancora comunicato» no: metterci 0 fa sembrare sicuro un numero che nessuno conosce. E con `avg` cambia il risultato, perché lo zero viene contato e il `null` no." },
      { type: "check", id: "c-null", q: "`SUM(avail_balance)` su 24 conti, uno con il saldo `null`. Che cosa esce?", answer: 1, options: [
        ["`null`", "Con il segno `+` sì. `sum` però è una funzione di gruppo."],
        ["La somma degli altri 23", "Le funzioni di gruppo saltano i `null`. Il segno `+` no."],
        ["Un errore", "Un `null` non è un errore, né per `+` né per `sum`."]] },
    ],
    recap: ["Un `null` in una formula rende `null` tutto il risultato.", "Sostituiscilo con 0 in una somma, con 1 in un prodotto. Oppure usa `coalesce`."],
    words: [["Coalesce", "Una funzione che dà il primo dei suoi valori che non è null."]],
  },
  {
    id: "posto", n: "14", part: P4, title: "Non solo nella select", subtitle: "Una lezione in più", pages: "204–205",
    open: `Il libro lo dice in una riga, all'inizio del capitolo, e poi non ci torna: un \`case\` può stare in ogni punto in cui sta un'espressione. Finora l'hai visto nella \`select\`, dentro \`sum\` e in un \`update\`. Ci sono altri due posti che risolvono problemi molto comuni.`,
    blocks: [
      { type: "text", ref: "null", title: "Un ordine che non è l'alfabeto", body: `Gli impiegati in ordine di importanza, e non alfabetico. Nella tabella quell'ordine non c'è, ma lo puoi scrivere tu: un \`case\` in \`order by\` dà un numero a ogni titolo.` },
      { type: "scene", id: "posti", title: "Lo stesso case, altri posti", intro: "Guarda le prime righe cambiare.", caption: "I dati sono del libro, le due query sono nostre." },
      { type: "text", title: "Gruppi che prima non c'erano", body: `Con un \`case\` in \`group by\` raggruppi per una cosa che non è una colonna: una fascia di saldo, un trimestre, «cliente nuovo o vecchio». Va scritto due volte uguale, in \`select\` e in \`group by\`. PostgreSQL e MySQL accettano anche il nome: \`GROUP BY fascia\`.` },
      { type: "work", body: "Se lo stesso `case` ti serve in tre query, forse è un dato e non una formula. Una tabellina `titolo`, `livello` da unire con un join si corregge in un posto solo." },
      { type: "check", id: "c-posto", q: "In `where` un `case` si può scrivere: `WHERE CASE WHEN product_cd = 'CHK' THEN avail_balance > 1000 ELSE true END`. Conviene?", answer: 2, options: [
        ["Sì, è il modo normale", "Funziona in PostgreSQL, ma chi legge deve ricostruire la condizione."],
        ["No, dà errore", "Una condizione è un'espressione come un'altra."],
        ["Di solito no: bastano `and` e `or`", "`product_cd <> 'CHK' OR avail_balance > 1000` dice la stessa cosa, e il server può usare meglio gli indici."]] },
    ],
    recap: ["In `order by` un `case` dà un ordine scelto da te.", "In `group by` crea gruppi che non sono scritti in nessuna colonna."],
    words: [],
  },
];
