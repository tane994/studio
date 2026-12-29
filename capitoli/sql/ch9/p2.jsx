// «Correlated Subqueries», «The exists Operator», «Data Manipulation…», «Subqueries As Data Sources», «Data fabrication», «Task-oriented subqueries»
import { useState } from "react";
import { C, Code, Console, Slider, Stats, Story, Toggle } from "base";
import { Label, Scene } from "kit";
import { Check, Cross } from "objects";
import { Track, trackH } from "../ch8/draw.jsx";
import { Bell, Diary, Hatch, Heap, Note, Piggy, Say, TONE, Trestle, Voucher } from "./draw.jsx";
import { PSQL, ask, reply } from "./bank.js";
import { database } from "./sql.js";

const col = (sql, db, i = 0) => ask(sql, db).rows.map((r) => r[i]);
const euro = (v) => (+v).toFixed(2);

// ---- una domanda per ogni cliente -------------------------------------------------------------------------------------------------------------------------------
export const PER = {
  conta: "SELECT c.cust_id, c.cust_type_cd, c.city\nFROM customer c\nWHERE 2 = (SELECT COUNT(*)\n  FROM account a\n  WHERE a.cust_id = c.cust_id);",
  somma: "SELECT c.cust_id, c.cust_type_cd, c.city\nFROM customer c\nWHERE (SELECT SUM(a.avail_balance)\n  FROM account a\n  WHERE a.cust_id = c.cust_id)\n  BETWEEN 5000 AND 10000;",
};
const CUST = ask("SELECT cust_id, COUNT(*), SUM(avail_balance) FROM account GROUP BY cust_id ORDER BY cust_id").rows, OWNER = col("SELECT cust_id FROM account ORDER BY account_id");
const holds = (k, r) => (k === "conta" ? r[1] === "2" : +r[2] >= 5000 && +r[2] <= 10000);
export const kept = (k) => CUST.filter((r) => holds(k, r)).map((r) => r[0]).join(" ");
function PerRow() {
  const [k, setK] = useState("conta"), [i, setI] = useState(0), r = CUST[i], ok = holds(k, r), v = k === "conta" ? r[1] : euro(r[2]);
  return (
    <>
      <Toggle label="Che cosa chiede la subquery" value={k} onChange={setK} options={[["conta", "Quanti conti ha"], ["somma", "Quanti soldi ha"]]} />
      <Slider label="Il cliente di turno" value={i} show={`cliente ${r[0]}`} min={0} max={12} onChange={setI} />
      <Scene h={262} label={`Il cliente ${r[0]} ${ok ? "resta" : "esce di scena"}`}>
        {(w) => { const s = Math.min(46, (w - 6) / 13), x = w / 2 - 6.5 * s, W = Math.min(330, w - 60), hx = (w - W) / 2; return <>
          {CUST.map((c, j) => { const done = j <= i, good = holds(k, c), X = x + j * s; return <g key={j}>{j === i && <path d={`M${X + s / 2} 52v18m-6 -6l6 6l6 -6`} stroke="#fff" strokeWidth={2.6} fill="none" />}<rect x={X + 1.5} y={16} width={s - 3} height={30} rx={4} fill={!done ? "#1a222c" : good ? "#14382b" : "#2a1719"} stroke={!done ? "#3a4654" : good ? C.ok : C.bad} strokeWidth={j === i ? 2.6 : 1.2} /><text x={X + s / 2} y={36} textAnchor="middle" fontSize={13} fontWeight={700} fill={done ? "#fff" : "#8d98a7"}>{c[0]}</text></g>; })}
          <Hatch x={hx} y={80} w={W} h={150} name={`account: cust_id = ${r[0]}`} lit={OWNER.map((o, j) => (o === r[0] ? j : -1)).filter((j) => j >= 0)} reply={v} />
        </>; }}
      </Scene>
      <Stats items={[[i + 1, i ? "domande all'archivio" : "domanda all'archivio", C.client], [CUST.slice(0, i + 1).filter((c) => holds(k, c)).length, "clienti tenuti", C.ok]]} />
      <Code lang="sql" text={PER[k]} label="La query del libro" on={[4]} />
      <Say>{k === "conta" ? `Il cliente ${r[0]} ha ${r[1]} ${r[1] === "1" ? "conto" : "conti"}. ${ok ? "Due è uguale a due: **la riga resta**." : "Non è due: la riga va via."} Alla riga dopo la subquery riparte, con un altro numero al posto di \`c.cust_id\`.` : `Il cliente ${r[0]} ha ${euro(r[2])} in tutto. ${ok ? "È fra 5.000 e 10.000: **resta**." : "È fuori dai due limiti: va via."}`}</Say>
    </>
  );
}

// ---- il campanello: exists contro il join. I movimenti sono nostri -----------------------------------------------------------------------------------------------------------
const TXN = (n) => database({ account: ["account_id int primary key, product_cd varchar(10)", [["1", "CHK"]]], transaction: ["txn_id int primary key, account_id int, txn_date date", Array.from({ length: n }, (_, i) => [String(i + 1), "1", "2008-09-22"])] });
export const RING = {
  exists: "SELECT a.account_id, a.product_cd\nFROM account a\nWHERE EXISTS (SELECT 1\n  FROM transaction t\n  WHERE t.account_id = a.account_id\n    AND t.txn_date = '2008-09-22');",
  join: "SELECT a.account_id, a.product_cd\nFROM account a INNER JOIN transaction t\n  ON t.account_id = a.account_id\nWHERE t.txn_date = '2008-09-22';",
};
const TX = [0, 1, 2, 3, 4].map(TXN), RUNG = Object.fromEntries(Object.keys(RING).map((k) => [k, TX.map((d) => ask(RING[k], d).rows.length)]));
export const rung = (k, n) => RUNG[k][n];
function Exists() {
  const [k, setK] = useState("exists"), [n, setN] = useState(3), out = rung(k, n), e = k === "exists";
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={[["exists", "Con exists"], ["join", "Con un join"]]} />
      <Slider label="Movimenti del conto 1 quel giorno" value={n} show={String(n)} min={0} max={4} onChange={setN} />
      <Scene h={214} label={`${out} righe`}>{(w) => { const cw = Math.min(104, w / 3 - 8), g = Math.min(230, w / 3), xs = [w / 2 - g, w / 2, w / 2 + g]; return <><Label x={xs[0]} y={22}>movimenti</Label><Label x={xs[2]} y={22}>righe che escono</Label>
        {Array.from({ length: n }, (_, i) => <Voucher key={i} x={xs[0] - cw / 2} y={36 + i * 38} w={cw} h={30} text={`22 set, ${i + 1}`} tone={C.server} />)}{n === 0 && <Label x={xs[0]} y={108}>nessuno</Label>}
        {e ? <Bell x={xs[1]} y={136} s={0.95} on={n > 0} /> : <g fill="none" strokeWidth={3} stroke="#6b7887">{n ? Array.from({ length: n }, (_, i) => <path key={i} d={`M${xs[0] + cw / 2 + 8} ${51 + i * 38}H${xs[2] - cw / 2 - 14}m-7 -6l7 6l-7 6`} />) : <path d={`M${xs[1] - 30} 104h60`} strokeDasharray="4 7" />}</g>}
        {Array.from({ length: out }, (_, i) => <Voucher key={i} x={xs[2] - cw / 2} y={(e ? 86 : 36) + i * 38} w={cw} h={30} text="1 | CHK" on={i > 0 && !e ? false : true} />)}{out === 0 && <Label x={xs[2]} y={108}>nessuna</Label>}</>; }}</Scene>
      <Code lang="sql" text={RING[k]} label="La query" on={e ? [2] : [1]} />
      <Say>{n === 0 ? "Nessun movimento: il campanello tace, e il conto non esce. Su questo le due query sono d'accordo." : e ? `${n === 1 ? "Un movimento" : `${n} movimenti`}, **un suono, una riga**. Al primo che trova, \`exists\` ha già la risposta.` : n === 1 ? "Con un movimento solo, il join dà la stessa cosa." : `Il join fa una coppia per movimento: lo stesso conto esce **${n} volte**.`}</Say>
    </>
  );
}

// ---- update con e senza rete --------------------------------------------------------------------------------------------------------------------------------------------------------
const DB = database({ account: ["account_id int primary key, last_activity_date date", [["1", "2005-01-04"], ["4", "2004-12-27"], ["13", "2005-01-05"]]], transaction: ["txn_id int primary key, account_id int references account, txn_date date", [["1", "1", "2008-09-10"], ["2", "1", "2008-09-22"], ["3", "4", "2008-09-15"]]] });
const SET = "UPDATE account a\nSET last_activity_date =\n  (SELECT MAX(t.txn_date)\n   FROM transaction t\n   WHERE t.account_id = a.account_id)";
export const UPD = { senza: `${SET};`, con: `${SET}\nWHERE EXISTS (SELECT 1\n   FROM transaction t\n   WHERE t.account_id = a.account_id);` };
export const after = (k) => ask(`${UPD[k]} SELECT last_activity_date FROM account ORDER BY account_id`, DB).rows.map((r) => (!r[0] || r[0] === "null" ? null : r[0]));
const OLD = ["2005-01-04", "2004-12-27", "2005-01-05"], AC = ["1", "4", "13"], MOV = [["10 set", "22 set"], ["15 set"], []];
function Update() {
  const [k, setK] = useState("senza"), now = after(k);
  return (
    <>
      <Toggle label="L'istruzione" value={k} onChange={setK} options={[["senza", "Senza where"], ["con", "Con where exists"]]} />
      <Scene h={226} label={now[2] ? "Il conto 13 tiene la sua data" : "Il conto 13 perde la sua data"}>{(w) => { const W = Math.min(560, w - 4), x = (w - W) / 2, dw = Math.min(104, W * 0.29), c3 = x + W - dw - 8, vw = 68; return <>{["prima", "movimenti 2008", "dopo"].map((t, i) => <Label key={t} x={[x + 34 + dw / 2 - 4, (x + 30 + dw + c3) / 2, c3 + dw / 2][i]} y={20}>{t}</Label>)}
        {AC.map((a, i) => { const Y = 38 + i * 62, mid = (x + 30 + dw + c3) / 2, nul = now[i] === null; return <g key={a}><Label x={x + 13} y={Y + 26} bold color="#fff">{a}</Label><Diary x={x + 30} y={Y} w={dw} text={OLD[i]} />{MOV[i].map((m, j) => <Voucher key={m} x={mid - vw / 2} y={Y + (MOV[i].length > 1 ? -5 + j * 27 : 8)} w={vw} h={24} text={m} tone={C.server} on={j === MOV[i].length - 1} />)}{!MOV[i].length && <Label x={mid} y={Y + 25}>nessuno</Label>}<Diary x={c3} y={Y} w={dw} text={now[i]} state={!nul && now[i] !== OLD[i] ? "new" : ""} /></g>; })}</>; }}</Scene>
      <Code lang="sql" text={UPD[k]} label="L'istruzione del libro" on={k === "con" ? [5, 6, 7] : []} />
      <Say>{k === "senza" ? "Il conto 13 non ha movimenti: il massimo di niente è `null`, e `null` finisce **sopra la data buona**. Nessun errore, nessun avviso." : "La `where` passa prima. Per il conto 13 il campanello tace, quindi la riga **non viene toccata**. Le altre due sì."}</Say>
    </>
  );
}

// ---- una tabella costruita sul momento --------------------------------------------------------------------------------------------------------------------------------------------------
export const FROM = "SELECT d.dept_id, d.name, e_cnt.how_many num_employees\nFROM department d INNER JOIN\n  (SELECT dept_id, COUNT(*) how_many\n   FROM employee\n   GROUP BY dept_id) e_cnt\n  ON d.dept_id = e_cnt.dept_id;";
const CNT = ask("SELECT dept_id, COUNT(*) FROM employee GROUP BY dept_id ORDER BY dept_id").rows, DEP = ask("SELECT dept_id, name FROM department ORDER BY dept_id").rows;
const BUILD = [
  "La tabella `department` ha tre righe: un numero e un nome. Quanti ci lavorano non c'è scritto. Quel numero **non è in nessuna tabella**.",
  "Prima lavora la subquery in `from`: divide i 18 impiegati per reparto e li conta.",
  "Il risultato è una tabella vera, con righe e colonne, montata su due cavalletti. Le parentesi hanno un nome: `e_cnt`.",
  "Adesso la query esterna fa un join normale, fra `department` e `e_cnt`. Non le importa che una delle due sia nata un attimo fa.",
  "Tre righe, con nome e numero. Il tavolo **si smonta**: fuori da questa query `e_cnt` non esiste.",
];
function Build() {
  return (
    <Story frames={BUILD} ms={900}>
      {(t, i) => (
        <>
          <Scene h={300} floor={286} label={["Tre reparti", "18 impiegati in tre mucchi", "e_cnt è pronta", "Il join", "Tre righe"][i]}>
            {(w) => { const s = Math.min(168, (w - 6) / 3), x = (k) => w / 2 + (k - 1) * s, nw = Math.min(150, s - 10); return <>
              {DEP.map(([d, l], k) => <g key={d}><Voucher x={x(k) - nw / 2} y={18} w={nw} h={34} size={nw < 118 ? 13 : 13.5} text={nw < 130 ? `${d} ${l.slice(0, 8)}${l.length > 8 ? "." : ""}` : `${d} ${l}`} tone={TONE[k]} on={i === 4} />
                {i === 1 && <Heap x={x(k) - Math.min(+CNT[k][1], 5) * 8} y={176} n={+CNT[k][1]} per={5} s={16} color={TONE[k]} />}
                {i >= 3 && <><path d={`M${x(k)} 56V${i === 4 ? 128 : 166}`} stroke={C.ok} strokeWidth={4} strokeDasharray={i === 4 ? "3 7" : undefined} /><circle cx={x(k)} cy={110} r={6} fill="#0b0f16" stroke={C.ok} strokeWidth={3} /></>}
                {i >= 2 && <g opacity={i === 4 ? 0.45 : 1}><Note x={x(k) - 34} y={170} w={68} rows={[`${CNT[k][0]} | ${CNT[k][1]}`]} /></g>}
                {i === 4 && <Label x={x(k)} y={148} bold color="#7ee787" size={16}>{CNT[k][1]}</Label>}</g>)}
              {i >= 2 && <Trestle x={w / 2 - Math.min(250, w / 2 - 8)} y={204} w={Math.min(500, w - 16)} name="e_cnt" gone={i === 4} />}
              {i === 1 && <Label x={w / 2} y={246}>i 18 impiegati, per reparto</Label>}</>; }}
          </Scene>
          <Code lang="sql" text={FROM} label="La query del libro" on={i === 0 ? [] : i < 3 ? [2, 3, 4] : i === 3 ? [1, 5] : [0]} />
        </>
      )}
    </Story>
  );
}

// ---- i tre salvadanai ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export const PIGS = ["Small Fry", "Average Joes", "Heavy Hitters"], CUTS = [2500, 4000, 5000, 6500, 9000];
const ROLL = "SELECT SUM(a.avail_balance) cust_balance\n   FROM account a INNER JOIN product p\n     ON a.product_cd = p.product_cd\n   WHERE p.product_type_cd = 'ACCOUNT'\n   GROUP BY a.cust_id";
const pigSql = (c) => `SELECT grp.name, COUNT(*) num_customers\nFROM\n  (${ROLL}) cust_rollup\n  INNER JOIN\n  (SELECT 'Small Fry' name, 0 low_limit, ${c - 1}.99 high_limit\n   UNION ALL\n   SELECT 'Average Joes', ${c}, 9999.99\n   UNION ALL\n   SELECT 'Heavy Hitters', 10000, 9999999.99) grp\n  ON cust_rollup.cust_balance\n    BETWEEN grp.low_limit AND grp.high_limit\nGROUP BY grp.name;`;
export const sizes = (c) => { const r = ask(pigSql(c)).rows; return PIGS.map((p) => +(r.find((x) => x[0] === p)?.[1] ?? 0)); };
export const RICH = col(ROLL).map(Number).sort((a, b) => a - b);
function Pigs() {
  const [i, setI] = useState(2), c = CUTS[i], g = sizes(c), inn = [RICH.filter((v) => v < c), RICH.filter((v) => v >= c && v < 10000), RICH.filter((v) => v >= 10000)], rows = ask(pigSql(c)).rows.length;
  return (
    <>
      <Slider label="Dove finisce Small Fry" value={i} show={`${c.toLocaleString("it-IT", { useGrouping: "always" })} $`} min={0} max={CUTS.length - 1} onChange={setI} />
      <Scene h={362} label={g.map((v, j) => `${PIGS[j]} ${v}`).join(", ")}>{(w) => { const s = Math.min(190, w / 3), vw = Math.min(100, s - 8); return PIGS.map((p, j) => { const x = w / 2 + (j - 1) * s; return <g key={p}><Piggy x={x} y={92} s={[0.62, 0.88, 1.2][j]} on={g[j] > 0} /><Label x={x} y={118} bold color={g[j] ? "#fff" : "#8d98a7"}>{p}</Label>{inn[j].map((v, r) => <Voucher key={v} x={x - vw / 2} y={130 + r * 28} w={vw} h={24} text={euro(v)} tone={TONE[j]} />)}{!g[j] && <Label x={x} y={150}>nessuno</Label>}</g>; }); }}</Scene>
      <Stats items={[...g.map((v, j) => [v, PIGS[j], TONE[j]]), [rows, "righe nel risultato", C.idle]]} />
      <Say>{c === 5000 ? "I limiti del libro: 5 clienti, 2 e 4. Ogni cedola è un cliente con la somma dei suoi depositi." : !g[1] ? "Fra 9.000 e 10.000 non c'è nessuno, e **Average Joes sparisce**: il risultato ha due righe. Il join tiene solo i gruppi che trovano un cliente." : `Hai spostato un confine cambiando **un numero nella query**. Nessuna tabella da creare, nessuna da correggere.`}</Say>
    </>
  );
}

// ---- prima i conti, poi i nomi -----------------------------------------------------------------------------------------------------------------------------------------------------------------
export const TASK = {
  piatta: "SELECT p.name product, b.name branch,\n  CONCAT(e.fname, ' ', e.lname) name,\n  SUM(a.avail_balance) tot_deposits\nFROM account a INNER JOIN employee e\n    ON a.open_emp_id = e.emp_id\n  INNER JOIN branch b\n    ON a.open_branch_id = b.branch_id\n  INNER JOIN product p\n    ON a.product_cd = p.product_cd\nWHERE p.product_type_cd = 'ACCOUNT'\nGROUP BY p.name, b.name, e.fname, e.lname;",
  prima: "SELECT p.name product, b.name branch,\n  CONCAT(e.fname, ' ', e.lname) name,\n  account_groups.tot_deposits\nFROM\n  (SELECT product_cd, open_branch_id branch_id,\n     open_emp_id emp_id,\n     SUM(avail_balance) tot_deposits\n   FROM account\n   GROUP BY product_cd, open_branch_id, open_emp_id) account_groups\n  INNER JOIN employee e ON e.emp_id = account_groups.emp_id\n  INNER JOIN branch b ON b.branch_id = account_groups.branch_id\n  INNER JOIN product p ON p.product_cd = account_groups.product_cd\nWHERE p.product_type_cd = 'ACCOUNT';",
};
const deposits = +col("SELECT COUNT(*) FROM account a INNER JOIN product p ON a.product_cd = p.product_cd WHERE p.product_type_cd = 'ACCOUNT'")[0], heart = ask("SELECT product_cd, open_branch_id, open_emp_id FROM account GROUP BY product_cd, open_branch_id, open_emp_id").rows.length;
export const taskRows = (k) => ask(TASK[k]).rows.length;
export const passage = () => [deposits, heart];
function TaskFirst() {
  const [k, setK] = useState("prima"), stops = k === "piatta" ? [["from, 3 join", "24 righe"], ["where", `${deposits} righe`], ["group by", `${taskRows(k)} gruppi`], ["select", `${taskRows(k)} righe`]] : [["group by", `da 24 righe a ${heart}`], ["from, 3 join", `${heart} righe`], ["where", `${taskRows(k)} righe`], ["select", `${taskRows(k)} righe`]];
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={[["piatta", "Tutto insieme"], ["prima", "Prima i gruppi"]]} />
      <Scene h={trackH(4) + 14} label={k === "piatta" ? "Il join prima dei gruppi" : "I gruppi prima del join"}>{(w) => { const W = Math.min(430, w - 8); return <Track x={(w - W) / 2} y={8} w={W} stops={stops} />; }}</Scene>
      <Code lang="sql" text={TASK[k]} label="La query del libro" on={k === "piatta" ? [10] : [4, 5, 6, 7, 8]} />
      <Say>{k === "piatta" ? "Il server attacca nomi lunghi a 24 righe, poi raggruppa **per quattro testi**. I nomi servivano solo per la stampa." : `La subquery raggruppa per tre codici corti, e da 24 righe ne restano ${heart}. Solo a quelle si attaccano i nomi. Le undici righe finali sono **le stesse**.`}</Say>
    </>
  );
}

export const scenes = { turno: PerRow, campanello: Exists, date: Update, cavalletti: Build, salvadanai: Pigs, ordine: TaskFirst };
export const checks = [
  { name: "libro, pp. 167-168: i clienti tenuti", got: () => [kept("conta"), col(PER.conta).join(" "), kept("somma"), col(PER.somma).join(" ")], want: ["2 3 6 8 10", "2 3 6 8 10", "4 7 11", "4 7 11"] },
  { name: "exists dà una riga, il join una per movimento", got: () => [RUNG.exists.join(" "), RUNG.join.join(" ")], want: ["0 1 1 1 1", "0 1 2 3 4"] },
  { name: "libro, p. 170: 19 conti che non sono di aziende", got: () => ask("SELECT a.account_id FROM account a WHERE NOT EXISTS (SELECT 1 FROM business b WHERE b.cust_id = a.cust_id)").rows.length, want: 19 },
  { name: "update senza e con la where", got: () => [after("senza").join(" "), after("con").join(" ")], want: ["2008-09-22 2008-09-15 ", "2008-09-22 2008-09-15 2005-01-05"] },
  { name: "libro, p. 172: 14, 1 e 3 impiegati", got: () => ask(FROM).rows.map((r) => r.join(" ")).join(", "), want: "1 Operations 14, 2 Loans 1, 3 Administration 3" },
  { name: "libro, p. 174: 5, 2 e 4 clienti", got: () => [sizes(5000).join(" "), RICH.length], want: ["5 2 4", 11] },
  { name: "i salvadanai e le cedole vanno d'accordo", got: () => CUTS.every((c) => sizes(c)[0] === RICH.filter((v) => v < c).length), want: true },
  { name: "libro, pp. 175-176: 14 gruppi, 11 righe con tutte e due", got: () => [heart, taskRows("piatta"), taskRows("prima"), deposits], want: [14, 11, 11, 21] },
  { name: "le due versioni danno le stesse righe", got: () => ask(TASK.piatta).rows.map(String).sort().join() === ask(TASK.prima).rows.map(String).sort().join(), want: true },
];

const P2 = "Una domanda per ogni riga", P3 = "Tabelle che durano una query";
export const lessons = [
  {
    id: "correlata", n: "9", part: P2, title: "Una domanda per ogni cliente", subtitle: "Correlated Subqueries", pages: "167–169",
    open: `Quali clienti hanno esattamente due conti? Finora la subquery rispondeva una volta, e la risposta andava bene per tutti. Qui no: il cliente 1 ha tre conti, il 2 ne ha due. **La risposta cambia da un cliente all'altro**, quindi la domanda va rifatta ogni volta, con un nome diverso.`,
    blocks: [
      { type: "text", ref: "corr", title: "Una subquery che guarda fuori", body: `Una subquery **correlata** usa una colonna della query esterna. Qui è \`c.cust_id\`, l'ultima parola: \`c\` è la tabella \`customer\`, che sta fuori dalle parentesi.

Per questo non può lavorare prima e una volta sola. Lavora **una volta per ogni riga candidata** (*candidate row*), cioè per ogni riga che potrebbe finire nel risultato. I clienti sono 13: tredici domande.` },
      { type: "scene", id: "turno", title: "Allo sportello, uno alla volta", intro: "Sposta il cliente di turno. L'archivio accende i suoi conti e risponde solo per lui." },
      { type: "text", title: "Anche a sinistra", body: `Nella seconda query la subquery sta **a sinistra** della condizione, prima di \`between\`. Sembra strano, ed è lecito: è un valore come un altro, e può stare da tutte e due le parti.` },
      { type: "text", title: "Il controllo dei saldi, per tutti i conti", body: `Ora si può sistemare il controllo di prima. Al posto del numero 1, scritto due volte, la subquery prende il conto dalla riga esterna:

\`WHERE (a.avail_balance, a.pending_balance) <> (SELECT SUM(…), SUM(…) FROM transaction t WHERE t.account_id = a.account_id)\`

Una sola esecuzione, tutti i conti. E nella \`select\` il libro costruisce il messaggio con \`CONCAT\`, mettendoci dentro il numero del conto sbagliato.` },
      { type: "work", body: "«Una volta per riga» è il modo giusto per **capire** il risultato, non sempre quello in cui il server lavora. Se può, riscrive la subquery come un join. Con milioni di righe la differenza si sente: guarda il piano con `EXPLAIN`, e controlla che la colonna della correlazione abbia un indice." },
      { type: "check", id: "c-corr", q: "Aggiungi alla query esterna `c.cust_type_cd = 'B' AND`. Le aziende sono quattro. Quante domande servono, almeno in teoria?", answer: 1, options: [
        ["Sempre tredici", "Chi è già scartato da un'altra condizione non è più una riga candidata."],
        ["Quattro", "Restano candidate solo le aziende. Per gli altri nove clienti la risposta non serve."],
        ["Una", "Una basterebbe se la risposta fosse la stessa per tutti. Ogni azienda ha i suoi conti."]] },
    ],
    recap: ["Una subquery correlata usa una colonna della query esterna.", "Si può pensare come una domanda ripetuta per ogni riga candidata."],
    words: [["Riga candidata", "Una riga della query esterna che potrebbe finire nel risultato."]],
  },
  {
    id: "campanello", n: "10", part: P2, title: "Il campanello suona una volta", subtitle: "The exists Operator", pages: "169–170",
    open: `Vuoi i conti che hanno avuto **almeno un** movimento il 22 settembre. Uno o cinquanta non fa differenza: ti serve un sì o un no. Contarli tutti sarebbe lavoro inutile, e unirli con un join ti riempirebbe il risultato di copie dello stesso conto.`,
    blocks: [
      { type: "text", ref: "exists", title: "C'è, o non c'è", body: `\`exists (subquery)\` è vero se la subquery dà **almeno una riga**. È l'operatore più usato con le subquery correlate. A sinistra non c'è niente da confrontare: non chiede *quale* valore, chiede solo *se c'è qualcosa*.` },
      { type: "scene", id: "campanello", title: "Exists, o un join", intro: "Aggiungi movimenti e guarda quante righe escono.", caption: "Il conto è del libro, i movimenti di quel giorno li abbiamo messi noi." },
      { type: "text", title: "Che cosa c'è nella select non importa", body: `Dentro \`exists\` il libro scrive \`SELECT 1\`. Poi, per scherzo, \`SELECT t.txn_id, 'hello', 3.1415927\`, e funziona uguale: nessuno legge quei valori, conta solo se **la riga c'è**. Per abitudine si scrive \`select 1\` oppure \`select *\`.` },
      { type: "text", title: "not exists", body: `\`not exists\` è vero quando la subquery non trova **niente**. Il libro lo usa per i conti dei clienti che non sono aziende: si prende ogni conto e si cerca il suo cliente nella tabella \`business\`. Diciannove conti su 24 non lo trovano, ed escono.

E i \`null\`? Qui non fanno danni. Un confronto con un \`null\` non trova la riga, e basta: non c'è nessuna fila di «e» [da rovinare](#null).` },
      { type: "work", body: "`in` o `exists`? Per la stessa domanda danno le stesse righe, e PostgreSQL 16 sulla nostra banca sceglie **lo stesso piano** per tutti e due. Scegli quello che si legge meglio. Per la negazione, invece, prendi l'abitudine di `not exists`." },
      { type: "check", id: "c-exists", q: "`WHERE EXISTS (SELECT COUNT(*) FROM transaction t WHERE t.account_id = a.account_id)`. Quali conti escono?", answer: 2, options: [
        ["Quelli con almeno un movimento", "Sembra così. Ma quante righe dà `count(*)` senza `group by`, quando non trova niente?"],
        ["Nessuno", "Una riga la subquery la dà sempre, quindi il campanello suona."],
        ["Tutti", "`count(*)` senza `group by` dà sempre **una riga**, magari con scritto 0. Una riga c'è, e per `exists` basta."]] },
    ],
    recap: ["`exists` è vero se la subquery trova almeno una riga.", "Non moltiplica le righe, al contrario di un join.", "`not exists` non ha problemi con i `null`."],
    words: [["Operatore exists", "Vero se la subquery restituisce almeno una riga, qualunque cosa ci sia scritto."]],
  },
  {
    id: "modificare", n: "11", part: P2, title: "Prima di scriverci sopra", subtitle: "Data Manipulation Using Correlated Subqueries", pages: "170–171",
    open: `Le subquery non servono solo a leggere. In un \`update\` calcolano il valore nuovo di ogni riga, in un \`delete\` decidono quali righe togliere. Con una differenza: una \`select\` sbagliata la correggi e la rilanci, mentre qui un errore **cancella i dati che c'erano**.`,
    blocks: [
      { type: "text", ref: "dml", title: "Un valore diverso per ogni riga", body: `La colonna \`last_activity_date\` dice quando un conto si è mosso l'ultima volta. Per aggiornarla servono i movimenti di **quel** conto: una subquery correlata dentro \`set\`. Senza \`where\`, l'\`update\` passa su tutte le righe della tabella.` },
      { type: "scene", id: "date", title: "Il conto senza movimenti", intro: "Guarda la terza riga nelle due versioni.", caption: "I tre conti e le date di prima sono del libro. I movimenti del 2008 sono nostri." },
      { type: "text", title: "La stessa domanda, due volte", body: `Le due subquery sono uguali tranne che nella \`select\`: una calcola la data, l'altra chiede se c'è da calcolare qualcosa. Il libro consiglia questa rete **anche se sei convinto** che ogni conto abbia almeno un movimento.` },
      { type: "text", title: "Cancellare chi non ha figli", body: `Con \`delete\` e \`not exists\` si tolgono le righe a cui nessuno fa riferimento. L'esempio del libro è una pulizia di fine mese: i reparti senza impiegati.

\`DELETE FROM department d WHERE NOT EXISTS (SELECT 1 FROM employee e WHERE e.dept_id = d.dept_id);\`

Sulla nostra banca toglie zero righe: tutti e tre i reparti hanno qualcuno. Prima di lanciarlo davvero, scrivi \`SELECT *\` al posto di \`DELETE\` e guarda chi stai per togliere.` },
      { type: "today", body: `Il libro dice che MySQL non accetta gli alias in \`delete\`, e scrive i nomi delle tabelle per intero. [Dalla versione 8.0.16](https://dev.mysql.com/doc/refman/8.0/en/delete.html) li accetta. Resta un altro limite: MySQL non ti lascia cancellare da una tabella e leggerla nella subquery. In PostgreSQL invece cambia l'\`update\`: scrivi \`SET last_activity_date\`, non \`SET a.last_activity_date\` come nel libro, altrimenti è un errore.` },
      { type: "check", id: "c-dml", q: "Nella `delete` dei reparti dimentichi la `where` **dentro** la subquery: `NOT EXISTS (SELECT 1 FROM employee e)`. Che cosa cancella?", answer: 0, options: [
        ["Niente", "Di impiegati ce ne sono, quindi `exists` è vero per ogni reparto. Stavolta ti è andata bene."],
        ["Tutti i reparti", "Succederebbe se la tabella degli impiegati fosse vuota, o se scrivessi `EXISTS` senza `NOT`."],
        ["I reparti vuoti, come prima", "Senza la correlazione la subquery non sa di quale reparto si parla."]] },
    ],
    recap: ["In `set` una subquery correlata calcola il valore nuovo di ogni riga.", "Se non trova niente, scrive `null`: la `where exists` lo impedisce.", "`delete` con `not exists` toglie le righe senza figli."],
    words: [["Aggiornamento correlato", "Un `update` in cui il valore nuovo viene da una subquery che dipende dalla riga."]],
  },
  {
    id: "cavalletti", n: "12", part: P3, title: "Un tavolo su cavalletti", subtitle: "Subqueries As Data Sources", pages: "171–172",
    open: `Vuoi l'elenco dei reparti con **quanti impiegati** hanno. Il nome sta in \`department\`. Il numero non sta da nessuna parte: va calcolato. Sarebbe comodo avere una tabella con i conteggi già pronti, da unire all'altra con un join. Puoi averla: la costruisci dentro la query, e sparisce da sola.`,
    blocks: [
      { type: "text", ref: "quando", title: "Tre mestieri", body: `Fin qui hai visto i tipi di subquery e gli operatori. Da qui il libro cambia domanda: **a che cosa servono?** A tre cose: costruire tabelle, scrivere condizioni, calcolare colonne. Cominciamo dalle tabelle.` },
      { type: "text", ref: "from", title: "Una subquery in from", body: `In \`from\` ci vanno delle tabelle. Una subquery dà righe e colonne, quindi può stare lì anche lei: fra parentesi, con **un nome** subito dopo.` },
      { type: "scene", id: "cavalletti", title: "Montare, usare, smontare", intro: "Segui i conteggi dei tre reparti." },
      { type: "text", title: "Perché è uno strumento così forte", body: `Non sei più limitato alle tabelle che qualcuno ha creato. Ti fabbrichi quella che ti serve, e la unisci ad altre, o ad altre subquery. Il libro osserva che molti report, che una volta volevano più query o un programma apposta, diventano **una query sola**.

La subquery in \`from\` deve essere **non correlata**: lavora prima, e il suo risultato resta in memoria finché la query esterna non ha finito.` },
      { type: "today", body: `Quest'ultima regola adesso ha un'eccezione. Con la parola [\`LATERAL\`](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-LATERAL) davanti, una subquery in \`from\` può usare le colonne delle tabelle scritte prima di lei. Lo stesso manuale dice che in PostgreSQL il nome dopo le parentesi si può omettere, ma lo standard lo vuole: mettilo sempre.` },
      { type: "work", body: "Oggi molti scrivono la stessa cosa con `WITH e_cnt AS (SELECT …)` in cima alla query. Si chiama CTE: stesso risultato, ma si legge dall'alto in basso invece che da dentro a fuori." },
      { type: "check", id: "c-from", q: "Perché non bastava un join fra `department` e `employee`, con `count(*)` e `group by`?", answer: 1, options: [
        ["Perché `count` non si può usare con un join", "Si può, l'hai fatto nel capitolo 8."],
        ["In realtà bastava", "Per questa domanda le due strade danno lo stesso risultato. La subquery diventa utile quando i conteggi sono due, presi da tabelle diverse: contati separatamente, non si gonfiano a vicenda."],
        ["Perché i reparti sono solo tre", "Il numero di righe non c'entra."]] },
    ],
    recap: ["In `from` una subquery fa da tabella, e ha bisogno di un nome.", "Esiste solo per la durata della query."],
    words: [["Tabella derivata", "Il risultato di una subquery scritta in `from`."], ["CTE", "Una subquery con un nome, scritta in cima alla query con `with`."]],
  },
  {
    id: "salvadanai", n: "13", part: P3, title: "Gruppi che nessuno ha salvato", subtitle: "Data fabrication", pages: "173–175",
    open: `La banca vuole dividere i clienti in tre fasce, secondo quanto tengono in deposito: *Small Fry*, *Average Joes*, *Heavy Hitters*. Nel database queste fasce **non esistono**, né come tabella né come colonna. E la settimana prossima qualcuno vorrà spostare i confini.`,
    blocks: [
      { type: "text", ref: "fabbrica", title: "Righe scritte a mano", body: `Una \`select\` senza \`from\` dà una riga con i valori che ci scrivi. Tre, unite con \`union all\`, danno tre righe: una tabella delle fasce, con nome, limite basso e limite alto. L'hai **fabbricata**, e la metti in \`from\` come [il tavolo di prima](#cavalletti).

Nella stessa \`from\` c'è una seconda subquery, \`cust_rollup\`: la somma dei depositi di ogni cliente.` },
      { type: "scene", id: "salvadanai", title: "Undici clienti, tre salvadanai", intro: "Sposta il confine fra i piccoli e i medi. Prova anche l'ultimo valore.", caption: "Il libro usa 5.000 e 10.000. Il confine alto resta fermo." },
      { type: "text", title: "Un join senza uguale", body: `Le due subquery non hanno nessuna colonna in comune. Si uniscono con un intervallo: \`ON cust_rollup.cust_balance BETWEEN grp.low_limit AND grp.high_limit\`. Ogni somma cade in una fascia sola, perché fra una fascia e l'altra non c'è né un buco né una sovrapposizione. Poi un \`group by\` sul nome, e si conta.

I clienti qui sono undici e non tredici: due hanno solo prestiti, e la subquery tiene solo i prodotti di tipo \`ACCOUNT\`.` },
      { type: "text", title: "Perché non creare una tabella", body: `Si potrebbe. Ma l'autore racconta di aver lavorato dove ognuno creava le sue tabelline: dopo un po' il database ne è pieno, nessuno ricorda a che cosa servivano, e non finiscono nemmeno nei backup. La sua regola: una tabella nuova si crea solo per **dati nuovi** che l'azienda ha bisogno di conservare.` },
      { type: "today", body: `Il libro chiama la seconda subquery \`groups\`. Su MySQL 8 la sua query dà un errore di sintassi: [dalla 8.0.2 \`GROUPS\` è una parola riservata](https://dev.mysql.com/doc/refman/8.0/en/keywords.html). Qui si chiama \`grp\`.` },
      { type: "check", id: "c-fabbrica", q: "Scrivi i limiti alti come 4999 e 9999, senza centesimi. Un cliente ha 4999.50. Dove finisce?", answer: 2, options: [
        ["In Small Fry", "Small Fry si ferma a 4999: lui è sopra."],
        ["In Average Joes", "Average Joes comincia da 5000: lui è sotto."],
        ["Da nessuna parte", "Cade nel buco, il join non gli trova una fascia, e il cliente sparisce dal totale senza che nessuno se ne accorga."]] },
    ],
    recap: ["`select` di valori fissi, uniti con `union all`, fa una tabella che non c'è.", "Si può fare un join con un intervallo.", "Le fasce non devono avere né buchi né sovrapposizioni."],
    words: [["Dati fabbricati", "Righe scritte nella query, che non esistono in nessuna tabella."]],
  },
  {
    id: "compiti", n: "14", part: P3, title: "Prima i conti, poi i nomi", subtitle: "Task-oriented subqueries", pages: "175–177",
    open: `Un report: il totale dei depositi per prodotto, filiale e impiegato, **con i nomi** al posto dei codici. Si può fare in un colpo solo, con quattro tabelle e un \`group by\` lungo una riga. Ma se guardi bene, tre di quelle tabelle servono soltanto per la stampa.`,
    blocks: [
      { type: "text", ref: "compito", title: "Il cuore e il vestito", body: `Tutto quello che serve per i totali è in \`account\`: i tre codici e il saldo. \`product\`, \`branch\` e \`employee\` danno solo dei nomi leggibili. Quindi si può dividere il lavoro: **una subquery fa i totali**, la query esterna ci attacca i nomi.` },
      { type: "scene", id: "ordine", title: "Le stesse stazioni, in un altro ordine", intro: "Guarda quante righe arrivano al join." },
      { type: "text", title: "Che cosa ci guadagni", body: `Il libro trova la seconda versione **più bella**, e aggiunge che *potrebbe* essere anche più veloce: i gruppi si fanno su codici corti invece che su nomi lunghi. Nota il «potrebbe».

C'è anche un motivo di correttezza, che il libro non dice. Se a Woburn lavorassero **due Paula Roberts**, la prima versione sommerebbe i conti di tutte e due, perché raggruppa per nome. La seconda raggruppa per numero di impiegato, e le tiene separate.` },
      { type: "check", id: "c-compiti", q: "Nella seconda versione la subquery calcola anche i tre gruppi di prestiti, che poi si buttano. Si può evitare?", answer: 0, options: [
        ["Sì, filtrando dentro la subquery", "Dentro si può scrivere `WHERE product_cd IN (SELECT product_cd FROM product WHERE product_type_cd = 'ACCOUNT')`: una subquery nella subquery."],
        ["No: il tipo di prodotto sta in un'altra tabella", "Sta in `product`, ma una subquery ci arriva."],
        ["Sì, con `having`", "`having` guarda i gruppi, e del tipo di prodotto non sa niente."]] },
    ],
    recap: ["Una subquery può isolare un compito: prima i totali, poi i nomi.", "Raggruppa per codice, non per nome: due omonimi restano due."],
    words: [["Subquery per compito", "Una subquery che svolge una parte del lavoro, per esempio i totali, e lascia il resto alla query esterna."]],
  },
];
