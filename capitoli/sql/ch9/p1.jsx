// «What Is a Subquery?», «Subquery Types», «Noncorrelated Subqueries»
import { useState } from "react";
import { C, Code, Console, Slider, Stats, Story, Toggle } from "base";
import { Label, Scene } from "kit";
import { Check, Cross } from "objects";
import { Badge, Cells, Form, Hatch, Note, Pole, Roster, Say, Scale, TwinLock, formH, scaleAt } from "./draw.jsx";
import { PSQL, ask, reply } from "./bank.js";

const col = (sql, i = 0) => ask(sql).rows.map((r) => r[i]);
const n = (sql) => { const a = ask(sql); return a.error ? "errore" : a.rows.length; };

// ---- la prima subquery, un passo alla volta ----------------------------------------------------------------------------------------------------------------
export const INNER = "SELECT MAX(account_id) FROM account", FIRST = `SELECT account_id, product_cd, cust_id, avail_balance\nFROM account\nWHERE account_id = (${INNER});`;
export const top = () => ask(INNER).rows[0][0];
const STEPS = [
  "La query esterna è un modulo con **un buco**: chi compila non sa ancora il numero del conto. Dentro le parentesi c'è scritto a chi chiederlo.",
  "Prima lavora la query fra parentesi, la **subquery**. Va nell'archivio dei conti e cerca il numero più alto.",
  "Torna con un foglietto: **una riga, una colonna**, il numero 29.",
  "Il foglietto va nel buco. Adesso la condizione è `account_id = 29`, come se l'avessi scritta tu.",
  "La query esterna lavora con il modulo completo e trova il conto. Il foglietto **si butta**: alla prossima query non c'è più.",
];
function First() {
  return (
    <Story frames={STEPS} ms={900}>
      {(t, i) => (
        <>
          <Scene h={(w) => (w < 620 ? 400 : 250)} label={["Il buco è vuoto", "La subquery cerca", "La subquery risponde 29", "Il 29 è nel buco", "Esce il conto 29"][i]}>
            {(w) => {
              const tall = w < 620, fw = Math.min(330, w - 16), fx = tall ? (w - fw) / 2 : Math.max(8, w / 2 - fw - 30), fy = tall ? 178 : 60, hx = tall ? (w - 190) / 2 : w / 2 + 60, hy = tall ? 14 : 34;
              return <><Hatch x={hx} y={hy} name="account" lit={i >= 1 ? [10] : []} reply={i === 2 ? top() : null} /><Form x={fx} y={fy} w={fw} lines={["SELECT …", "FROM account", "WHERE account_id ="]} at={2} val={i >= 3 ? top() : null} />{i === 1 && <Label x={hx + 95} y={hy + 158} color="#fff">{"MAX(account_id)"}</Label>}{i === 4 && <><path d={`M${fx + fw / 2} ${fy + formH(3) + 6}v14m-6 -6l6 6l6 -6`} stroke="#7d8896" strokeWidth={2.6} fill="none" /><Label x={fx + fw / 2} y={fy + formH(3) + 40} bold color="#7ee787">{"29 | SBL | 13 | 50000.00"}</Label>{!tall && <g opacity={0.5}><Note x={hx + 58} y={hy + 146} rows={[top()]} tilt={-14} dim /></g>}</>}</>;
            }}
          </Scene>
          <Code lang="sql" text={FIRST} label="La query del libro" on={i === 1 || i === 2 ? [2] : i === 4 ? [0, 1, 2] : []} />
        </>
      )}
    </Story>
  );
}

// ---- le tre forme -----------------------------------------------------------------------------------------------------------------------------------------------
const SHAPE = {
  una: ["Un valore", 1, 1, "SELECT MAX(account_id)\nFROM account;", "Una riga e una colonna: **un valore**. Sta dovunque starebbe un numero scritto a mano: dopo `=`, dopo `<`, anche dentro una `select`."],
  lista: ["Una colonna", 1, 3, "SELECT branch_id\nFROM branch\nWHERE state = 'MA';", "Più righe e una colonna: **una lista**. Un segno di uguale non basta più: servono operatori che sanno guardare una lista, come `in`."],
  tabella: ["Righe e colonne", 2, 3, "SELECT dept_id, COUNT(*) how_many\nFROM employee\nGROUP BY dept_id;", "Più righe e più colonne: **una tabella**. Può andare in `from`, accanto alle tabelle vere."],
};
export const shapeOf = (k) => { const a = ask(SHAPE[k][3]); return [a.cols.length, a.rows.length]; };
function Shapes() {
  const [k, setK] = useState("una");
  return (
    <>
      <Toggle label="Che cosa restituisce" value={k} onChange={setK} options={Object.entries(SHAPE).map(([x, v]) => [x, v[0]])} />
      <Scene h={112} label={SHAPE[k][0]}>{(w) => { const s = Math.min(150, w / 3); return Object.entries(SHAPE).map(([x, v], i) => <Cells key={x} x={w / 2 + (i - 1) * s} y={54} cols={v[1]} rows={v[2]} on={x === k} />); }}</Scene>
      <Console {...PSQL} lines={[{ ask: SHAPE[k][3] }, reply(SHAPE[k][3])]} min={12} />
      <Say>{SHAPE[k][4]}</Say>
    </>
  );
}

// ---- un valore, o due: Woburn --------------------------------------------------------------------------------------------------------------------------------------
export const WOB = (title) => `SELECT e.emp_id\nFROM employee e INNER JOIN branch b\n  ON e.assigned_branch_id = b.branch_id\nWHERE e.title = '${title}' AND b.city = 'Woburn'`;
export const NOTBY = (title) => `SELECT account_id, product_cd, cust_id, avail_balance\nFROM account\nWHERE open_emp_id <> (${WOB(title).replace(/\n/g, "\n  ")});`;
function OneOrTwo() {
  const [t, setT] = useState("Head Teller"), ids = col(WOB(t)), bad = ids.length > 1, r = reply(NOTBY(t));
  return (
    <>
      <Toggle label="Chi cerca la subquery" value={t} onChange={setT} options={[["Head Teller", "Il capo cassiere"], ["Teller", "I cassieri"]]} />
      <Scene h={176} label={bad ? "Due valori per un buco solo" : "Un valore, un buco"}>{(w) => { const fw = Math.min(300, w - 100), x = (w - fw - 84) / 2; return <><Form x={x} y={40} w={fw} lines={["SELECT …", "FROM account", fw < 270 ? "… open_emp_id <>" : "WHERE open_emp_id <>"]} at={2} val={bad ? null : ids[0]} bad={bad} />{bad ? <><Note x={x + fw + 16} y={62} w={62} rows={ids} tilt={5} bad /><Cross x={x + fw + 6} y={150} /></> : <Check x={x + fw + 40} y={110} r={13} />}</>; }}</Scene>
      <Console {...PSQL} lines={[{ ask: NOTBY(t) }, bad ? r : { out: r.out.split("\n").slice(0, 5).join("\n") + "\n…\n(17 rows)" }]} min={16} />
      <Say>{bad ? "A Woburn i cassieri sono due, l'11 e il 12. Il server non può chiedersi se un numero è diverso **da due numeri insieme**, e si ferma." : "A Woburn il capo cassiere è uno: l'impiegato 10. La condizione diventa `open_emp_id <> 10`, e restano 17 conti su 24."}</Say>
    </>
  );
}

// ---- in, not in: i capi --------------------------------------------------------------------------------------------------------------------------------------------------
const STAFF = ask("SELECT emp_id, lname FROM employee ORDER BY emp_id").rows, BOSSES = ask("SELECT superior_emp_id FROM employee ORDER BY emp_id").rows.map((r) => (r[0] === "" || r[0] == null ? "null" : r[0]));
export const WHO = { in: "SELECT emp_id, fname, lname, title\nFROM employee\nWHERE emp_id IN (SELECT superior_emp_id\n  FROM employee);", notin: "SELECT emp_id, fname, lname, title\nFROM employee\nWHERE emp_id NOT IN (SELECT superior_emp_id\n  FROM employee\n  WHERE superior_emp_id IS NOT NULL);" };
const listed = (k) => col(WHO[k]);
const Staff = ({ w, y, hit, all }) => { const per = w < 560 ? 3 : 6, bw = Math.min(112, (w - 8) / per - 6), x = (w - per * (bw + 6)) / 2 + 3; return STAFF.map(([id, l], i) => <Badge key={id} x={x + (i % per) * (bw + 6)} y={y + Math.floor(i / per) * 41} w={bw} id={id} name={l} on={hit.includes(id)} dim={!all && !hit.includes(id)} />); };
function Bosses() {
  const [k, setK] = useState("in"), hit = listed(k);
  return (
    <>
      <Toggle label="La condizione" value={k} onChange={setK} options={[["in", "in"], ["notin", "not in"]]} />
      <Scene h={(w) => (w < 560 ? 424 : 284)} label={`${hit.length} impiegati`}>{(w) => { const items = k === "in" ? BOSSES : BOSSES.filter((b) => b !== "null"), per = 9, W = Math.min(440, w - 8); return <><Roster x={(w - W) / 2} y={16} w={W} items={items} per={per} title="superior_emp_id" cell={27} /><Staff w={w} y={148} hit={hit} /></>; }}</Scene>
      <Code lang="sql" text={WHO[k]} label="La query del libro" on={k === "in" ? [2, 3] : [4]} />
      <Say>{k === "in" ? "Sulla tavoletta ci sono i 18 valori della subquery. **Sette numeri** compaiono almeno una volta: sono i capi. Il 4 c'è cinque volte, ma esce una volta sola." : "Gli altri **undici**, quelli che non comandano nessuno. Dalla lista è sparito il `null`: è l'ultima riga della subquery a toglierlo."}</Say>
    </>
  );
}

// ---- il null nella lista ---------------------------------------------------------------------------------------------------------------------------------------------------
export const NULLED = { senza: ["1, 2", ["1", "2"]], con: ["1, 2, null", ["1", "2", "null"]] };
export const notIn = (k) => n(`SELECT emp_id FROM employee WHERE emp_id NOT IN (${NULLED[k][0]})`);
export const against = (e, l) => { const v = l.map((x) => (x === "null" ? "?" : x === e ? "no" : "sì")); return [v, v.includes("no") ? "no" : v.includes("?") ? "?" : "sì"]; };
function NullList() {
  const [k, setK] = useState("con"), [e, setE] = useState("5"), l = NULLED[k][1], [v, end] = against(e, l), sql = `SELECT emp_id, fname, lname, title\nFROM employee\nWHERE emp_id NOT IN (${NULLED[k][0].toUpperCase()});`, tone = { "sì": C.ok, no: C.bad, "?": C.cache };
  return (
    <>
      <Toggle label="La lista" value={k} onChange={setK} options={Object.entries(NULLED).map(([x, a]) => [x, a[0]])} />
      <Toggle label="L'impiegato" value={e} onChange={setE} options={[["5", "5, Gooding"], ["2", "2, Barker"]]} />
      <Scene h={184} label={`Impiegato ${e}: ${end}`}>{(w) => { const x = Math.max(4, w / 2 - 162); return <><Badge x={x} y={74} id={e} name={e === "5" ? "Gooding" : "Barker"} w={92} /><Label x={x + 104} y={96} color="#fff">è</Label><Roster x={x + 115} y={18} w={76} items={l} cell={34} /><g>{v.map((r, i) => { const Y = 72 + i * 34; return <g key={i}><Label x={x + 200} y={Y + 5} anchor="start" bold color={tone[r]}>{r === "?" ? "non si sa" : r === "sì" ? "diverso" : "uguale"}</Label></g>; })}</g><rect x={x + 266} y={62} width={56} height={56} rx={8} fill="#0f151d" stroke={tone[end]} strokeWidth={2.4} />{end === "sì" ? <Check x={x + 294} y={91} r={11} /> : end === "no" ? <Cross x={x + 294} y={90} r={10} /> : <text x={x + 294} y={101} textAnchor="middle" fontSize={30} fontWeight={800} fill={C.cache}>?</text>}</>; }}</Scene>
      <Stats items={[[notIn(k), "righe in tutto", notIn(k) ? C.ok : C.bad]]} />
      <Code lang="sql" text={sql} label="La query" on={[2]} />
      <Say>{end === "no" ? "Il 2 è nella lista: `not in` è falso, e la riga non esce. Il `null` qui non cambia niente." : k === "con" ? "Il 5 è diverso da 1 e da 2. È diverso anche dal valore che nessuno conosce? **Non si sa.** E `where` tiene solo le righe con un sì sicuro." : "Il 5 è diverso da tutti: la riga esce. Con questa lista ne escono 16."}</Say>
    </>
  );
}

// ---- all e any sull'asta dei saldi ----------------------------------------------------------------------------------------------------------------------------------------------
const TUCK = "SELECT a.avail_balance\nFROM account a INNER JOIN individual i\n  ON a.cust_id = i.cust_id\nWHERE i.fname = 'Frank' AND i.lname = 'Tucker'";
export const tucker = () => col(TUCK);
const BAL = col("SELECT avail_balance FROM account ORDER BY avail_balance").map(Number), CMP = (op) => `SELECT account_id, cust_id, product_cd, avail_balance\nFROM account\nWHERE avail_balance ${op} (${TUCK.replace(/\n/g, "\n  ")});`;
export const howMany = (op) => n(CMP(op));
const LOW = 1057.75, HIGH = 2212.5, passes = (op, v) => { const f = op[0] === "<" ? (l) => v < l : (l) => v > l, r = [f(LOW), f(HIGH)]; return op.endsWith("ALL") ? r[0] && r[1] : r[0] || r[1]; };
export const byHand = (op) => BAL.filter((v) => passes(op, v)).length;
const Rod = ({ w, op, big }) => { const x0 = 26, x1 = w - 30, p = scaleAt(x0, x1); return <><Pole x={p(LOW)} y={92} h={70} text="1057.75" side={-1} /><Pole x={p(HIGH)} y={92} h={70} text="2212.50" /><Scale x0={x0} x1={x1} y={90} ticks={w < 520 ? [0, 1000, 10000, 50000] : [0, 100, 1000, 5000, 20000, 50000]} dots={big == null ? BAL.map((v) => [v, passes(op, v)]) : [[big, passes(op, big), true]]} /></>; };
const VALS = [122.37, 767.77, 1057.75, 1500, 2212.5, 3000];
function All() {
  const [i, setI] = useState(1), v = VALS[i], a = v < LOW, b = v < HIGH;
  return (
    <>
      <Slider label="Il saldo del conto" value={i} show={v.toFixed(2)} min={0} max={VALS.length - 1} onChange={setI} />
      <Scene h={136} label={a && b ? "Il conto esce" : "Il conto non esce"}>{(w) => <Rod w={w} op="< ALL" big={v} />}</Scene>
      <Stats items={[[a ? "sì" : "no", "minore di 1057.75", a ? C.ok : C.bad], [b ? "sì" : "no", "minore di 2212.50", b ? C.ok : C.bad], [a && b ? "esce" : "non esce", "con < all", a && b ? C.ok : C.bad]]} />
      <Code lang="sql" text={CMP("< ALL")} label="La query del libro" on={[2]} />
      <Say>{a ? "Due sì su due: `all` è soddisfatto. Il saldo sta sotto **anche al più basso** dei due." : b ? "Un sì e un no. Per `all` un solo no basta a scartare la riga." : "Due no."}</Say>
    </>
  );
}
const FOUR = { "< ALL": "Sotto **il più basso**: otto conti.", "> ALL": "Sopra **il più alto**: dodici conti.", "< ANY": "Sotto **almeno uno**, cioè sotto il più alto: undici conti.", "> ANY": "Sopra **almeno uno**, cioè sopra il più basso: quattordici conti. È la query del libro." };
function Any() {
  const [op, setOp] = useState("> ANY"), k = howMany(op);
  return (
    <>
      <Toggle label="La condizione" value={op} onChange={setOp} options={Object.keys(FOUR).map((o) => [o, o.toLowerCase()])} />
      <Scene h={136} label={`${k} conti`}>{(w) => <Rod w={w} op={op} />}</Scene>
      <Stats items={[[k, "conti accesi", C.ok], [24 - k, "conti spenti", C.idle]]} />
      <Code lang="sql" text={CMP(op)} label="La query" on={[2]} />
      <Say>{FOUR[op]}</Say>
    </>
  );
}

// ---- due colonne insieme ----------------------------------------------------------------------------------------------------------------------------------------------------------
export const MULTI = {
  due: "SELECT account_id, product_cd, cust_id\nFROM account\nWHERE open_branch_id = (SELECT branch_id\n    FROM branch WHERE name = 'Woburn Branch')\n  AND open_emp_id IN (SELECT emp_id FROM employee\n    WHERE title = 'Teller' OR title = 'Head Teller');",
  una: "SELECT account_id, product_cd, cust_id\nFROM account\nWHERE (open_branch_id, open_emp_id) IN\n  (SELECT b.branch_id, e.emp_id\n   FROM branch b INNER JOIN employee e\n     ON b.branch_id = e.assigned_branch_id\n   WHERE b.name = 'Woburn Branch'\n     AND (e.title = 'Teller' OR e.title = 'Head Teller'));",
};
const TELLERS = col("SELECT emp_id FROM employee WHERE title = 'Teller' OR title = 'Head Teller'"), OFWOB = col("SELECT emp_id FROM employee WHERE assigned_branch_id = 2 AND (title = 'Teller' OR title = 'Head Teller')");
const PAIR = { a: ["2", "10"], b: ["1", "1"], c: ["2", "13"] };
export const opens = (k, p) => { const [b, e] = PAIR[p]; return b === "2" && (k === "due" ? TELLERS : OFWOB).includes(e); };
function Pairs() {
  const [k, setK] = useState("una"), [p, setP] = useState("a"), [b, e] = PAIR[p], ok = opens(k, p), okE = (k === "due" ? TELLERS : OFWOB).includes(e);
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={[["una", "Una, a due colonne"], ["due", "Due, a una colonna"]]} />
      <Toggle label="Il conto: filiale, impiegato" value={p} onChange={setP} options={[["a", "2, 10"], ["b", "1, 1"], ["c", "2, 13"]]} />
      <Scene h={160} label={ok ? "Si apre" : "Resta chiusa"}>{(w) => <TwinLock x={w / 2 - 135} y={22} a={[b, b === "2"]} b={[e, okE]} names={["filiale", "impiegato"]} open={ok} />}</Scene>
      <Code lang="sql" text={MULTI[k]} label="La query del libro" on={k === "una" ? [2, 3] : [2, 4]} />
      <Say>{p === "a" ? "Filiale 2, impiegato 10: Paula Roberts, capo cassiere **a Woburn**. Si apre con tutte e due le query." : p === "b" ? "Filiale 1, impiegato 1: il presidente, in sede. Nessuna delle due chiavi entra." : k === "una" ? "L'impiegato 13 è un capo cassiere, ma a **Quincy**. La coppia (2, 13) nella tabella non c'è: chiusa." : "La 2 è Woburn, e il 13 è un capo cassiere. Ognuna delle due condizioni guarda **la sua colonna**, e nessuna si accorge che il 13 lavora a Quincy."}</Say>
    </>
  );
}

export const scenes = { busta: First, forme: Shapes, unodue: OneOrTwo, capi: Bosses, macchia: NullList, tutti: All, almeno: Any, chiavi: Pairs };
export const checks = [
  { name: "libro, pp. 157-158: il conto 29", got: () => [top(), ask(FIRST).rows[0].join(" ")], want: ["29", "29 SBL 13 50000.00"] },
  { name: "le tre forme", got: () => Object.keys(SHAPE).map((k) => shapeOf(k).join("x")), want: ["1x1", "1x3", "2x3"] },
  { name: "libro, pp. 159-160: 17 righe, poi errore", got: () => [n(NOTBY("Head Teller")), n(NOTBY("Teller")), col(WOB("Teller")).join(" ")], want: [17, "errore", "11 12"] },
  { name: "libro, pp. 161-162: 7 e 11 impiegati", got: () => [listed("in").join(" "), listed("notin").length], want: ["1 3 4 6 10 13 16", 11] },
  { name: "senza il filtro sui null: zero righe", got: () => n("SELECT emp_id FROM employee WHERE emp_id NOT IN (SELECT superior_emp_id FROM employee)"), want: 0 },
  { name: "libro, p. 164: (1, 2, NULL) dà un insieme vuoto", got: () => [notIn("senza"), notIn("con")], want: [16, 0] },
  { name: "libro, p. 163: <> ALL come NOT IN", got: () => n("SELECT emp_id FROM employee WHERE emp_id <> ALL (SELECT superior_emp_id FROM employee WHERE superior_emp_id IS NOT NULL)"), want: 11 },
  { name: "libro, pp. 164-165: 8 e 14 conti; il server e l'asta sono d'accordo", got: () => Object.keys(FOUR).map((o) => `${howMany(o)}=${byHand(o)}`), want: ["8=8", "12=12", "11=11", "14=14"] },
  { name: "all su una lista vuota è vero", got: () => [n("SELECT account_id FROM account WHERE avail_balance < ALL (SELECT avail_balance FROM account WHERE cust_id = 99)"), n("SELECT account_id FROM account WHERE avail_balance < ANY (SELECT avail_balance FROM account WHERE cust_id = 99)")], want: [24, 0] },
  { name: "libro, p. 166: gli stessi sette conti", got: () => [col(MULTI.due).join(" "), col(MULTI.una).join(" ")], want: ["1 2 3 4 5 17 27", "1 2 3 4 5 17 27"] },
  { name: "la coppia (2, 13)", got: () => [opens("due", "c"), opens("una", "c")], want: [true, false] },
];

const P0 = "Una query dentro un'altra", P1 = "Un valore, una lista, una coppia";
export const lessons = [
  {
    id: "dentro", n: "1", part: P0, title: "Il modulo con un buco", subtitle: "What Is a Subquery?", pages: "157–158",
    open: `Vuoi vedere il conto con il numero più alto. Ma qual è il numero più alto? Potresti scoprirlo con una query, segnartelo su un foglio e scriverne una seconda con quel numero dentro. Funziona, finché qualcuno non apre un conto nuovo tra la prima e la seconda. SQL ti permette di fare le due domande **in una volta sola**.`,
    blocks: [
      { type: "text", ref: "cosa", title: "Una query fra parentesi", body: `Una **subquery** è una query scritta dentro un'altra istruzione SQL, sempre fra parentesi. Quella che la contiene il libro la chiama *containing statement*; qui la chiamiamo **query esterna**.

Di solito la subquery lavora per prima, e il suo risultato prende il posto delle parentesi.` },
      { type: "scene", id: "busta", title: "Dal buco al conto", intro: "Segui il foglietto giallo: nasce, serve a una cosa sola, sparisce.", caption: "La query e i dati sono quelli del libro. In `account` il numero più alto è 29." },
      { type: "text", title: "Una tabella che dura un'istruzione", body: `Il risultato della subquery è come una **tabella temporanea** che esiste per la durata di un'istruzione (*statement scope*): quando la query esterna ha finito, il server libera la memoria.

Se non capisci che cosa fa una subquery, **eseguila da sola**, senza le parentesi. È il primo consiglio del libro, e resta il migliore: vedi il foglietto prima che finisca nel buco.` },
      { type: "check", id: "c-dentro", q: "Domani si apre il conto 30, e tu lanci di nuovo la stessa query con la subquery. Che cosa esce?", answer: 2, options: [
        ["Ancora il 29", "Il 29 non è scritto da nessuna parte nella query: era solo il foglietto di quella volta."],
        ["Un errore, perché il 29 non è più il massimo", "La query non sa niente del 29. Chiede il massimo, e lo chiede ogni volta."],
        ["Il conto 30", "La subquery riparte da capo a ogni esecuzione, e stavolta torna con 30."]] },
    ],
    recap: ["Una subquery sta fra parentesi, dentro un'altra istruzione.", "Il suo risultato serve alla query esterna, poi sparisce."],
    words: [["Subquery", "Una query scritta fra parentesi dentro un'altra istruzione SQL."], ["Query esterna", "L'istruzione che contiene la subquery. In inglese *containing statement*."]],
  },
  {
    id: "tipi", n: "2", part: P0, title: "Due domande per riconoscerla", subtitle: "Subquery Types", pages: "157–158",
    open: `Le subquery che incontrerai sembrano tutte diverse: alcune stanno in \`where\`, altre in \`from\`, altre ancora in \`select\`. Per orientarti bastano due domande, sempre le stesse. **Che forma ha il risultato?** E poi: **potrebbe lavorare da sola?** Il resto del capitolo è ordinato così.`,
    blocks: [
      { type: "text", ref: "tipi", title: "La forma decide dove può stare", body: `Una subquery restituisce righe e colonne, come tutte le query. Se ne restituisce una sola, il risultato vale come un numero. Se ne restituisce tante, no.` },
      { type: "scene", id: "forme", title: "Tre forme", intro: "Guarda quante righe e quante colonne escono, non che cosa c'è scritto." },
      { type: "text", title: "Da sola, oppure no", body: `La seconda domanda divide le subquery in due tipi:

- **non correlata** (*noncorrelated*): non nomina niente della query esterna. La puoi copiare, eseguire, e ti risponde.
- **correlata** (*correlated*): usa una colonna della query esterna. Da sola non può lavorare, perché le manca un pezzo.

Quella del conto 29 è non correlata. Le correlate arrivano [più avanti](#correlata).` },
      { type: "check", id: "c-tipi", q: "`(SELECT COUNT(*) FROM account a WHERE a.cust_id = c.cust_id)`. La copi e la esegui da sola. Che cosa succede?", answer: 0, options: [
        ["Un errore: `c` non esiste", "`c` è una tabella della query esterna. Fuori da lì non c'è, quindi la subquery è correlata."],
        ["Conta tutti i conti", "Per contarli tutti non dovrebbe esserci la `where`. Qui c'è, e nomina una tabella che manca."],
        ["Dà zero", "Zero sarebbe una risposta. Il server non arriva a rispondere: si ferma sul nome `c`."]] },
    ],
    recap: ["Una subquery può dare un valore, una lista o una tabella.", "Non correlata: lavora da sola. Correlata: le serve una colonna della query esterna."],
    words: [["Non correlata", "Una subquery che non nomina niente della query esterna."], ["Correlata", "Una subquery che usa almeno una colonna della query esterna."]],
  },
  {
    id: "scalare", n: "3", part: P1, title: "Un valore solo, o si ferma tutto", subtitle: "Noncorrelated Subqueries", pages: "159–160",
    open: `Al responsabile di Woburn servono i conti che **non** ha aperto il suo capo cassiere. Il nome non c'è nella tabella dei conti: c'è solo un numero di impiegato. La subquery deve quindi attraversare due tabelle per trovarlo. Cambiando una parola, però, la stessa query smette di funzionare.`,
    blocks: [
      { type: "text", ref: "nc", title: "La subquery scalare", body: `Una subquery che dà una riga e una colonna si chiama **scalare** (*scalar subquery*). Può stare da una parte o dall'altra di uno qualunque dei soliti confronti: \`=\`, \`<>\`, \`<\`, \`>\`, \`<=\`, \`>=\`.

Dentro può essere complicata quanto vuoi, con join, \`where\`, \`group by\`, \`having\` e \`order by\`. Conta solo che cosa ne esce.` },
      { type: "scene", id: "unodue", title: "Il capo cassiere, o i cassieri", intro: "Cambia una parola nella subquery, e guarda che cosa torna indietro.", caption: "La seconda è l'errore del libro. MySQL lo scrive così: `ERROR 1242 (21000): Subquery returns more than 1 row`." },
      { type: "text", title: "Una supposizione che scade", body: `La prima query funziona perché a Woburn **c'è un solo capo cassiere**. Il libro lo dice apertamente: è una supposizione. Il giorno in cui ne assumono un secondo, la query di ieri va in errore, e nessuno l'ha toccata.

Dopo un \`=\` metti una subquery solo se sei sicuro che torna una riga: perché cerchi per **chiave primaria**, o perché calcoli un \`max\` o un \`count\` senza \`group by\`.` },
      { type: "text", title: "E se di righe non ne torna nessuna?", body: `Allora il valore è \`null\`, e nessuno ti avvisa. \`open_emp_id <> null\` non è mai vero, quindi escono zero righe. Se da una query del genere non esce niente, prova la subquery da sola: forse hai scritto male il nome della città.` },
      { type: "check", id: "c-scalare", q: "Quale di queste può stare dopo `=` senza rischi, qualunque cosa succeda ai dati?", answer: 1, options: [
        ["`(SELECT emp_id FROM employee WHERE lname = 'Smith')`", "Oggi di Smith ce n'è uno. È un cognome: domani possono essere due."],
        ["`(SELECT MAX(emp_id) FROM employee)`", "Un gruppo solo, quindi una riga sola. Sempre."],
        ["`(SELECT dept_id FROM employee WHERE title = 'Teller')`", "I cassieri sono nove, e la subquery dà nove righe, anche se tutte con lo stesso numero."]] },
    ],
    recap: ["Una subquery scalare dà una riga e una colonna, e vale come un numero.", "Dopo `=` o `<>`, due righe sono un errore."],
    words: [["Subquery scalare", "Una subquery che restituisce una sola riga con una sola colonna."]],
  },
  {
    id: "lista", n: "4", part: P1, title: "Cercare in una lista", subtitle: "in e not in", pages: "160–162",
    open: `Una cosa non può essere uguale a dodici cose. Può però **trovarsi** fra quelle dodici, come un nome in un elenco di invitati. È la domanda giusta per le subquery che danno più righe, e il libro la usa per scoprire chi, in banca, è il capo di qualcuno.`,
    blocks: [
      { type: "text", ref: "piurighe", title: "Quando le righe sono tante", body: `Se la subquery dà una colonna con più righe, \`=\` non serve. Ci sono quattro operatori apposta: \`in\`, \`not in\`, \`all\` e \`any\`. Cominciamo dai primi due, che sono quelli che userai quasi sempre.` },
      { type: "text", ref: "in", title: "in, con una lista scritta a mano", body: `Lo conosci dal capitolo 4: \`WHERE name IN ('Headquarters', 'Quincy Branch')\` vale come due uguaglianze unite da \`or\`. Con due nomi è comodo. Con duecento, o quando i nomi non li sai ancora, la lista la fa **una subquery**.` },
      { type: "scene", id: "capi", title: "Chi è il capo di qualcuno", intro: "La subquery prende da ogni impiegato il numero del suo capo. Poi si controlla, uno per uno, chi c'è nella lista." },
      { type: "text", title: "I doppioni non contano", body: `Nella lista l'Operations Manager compare cinque volte, perché ha cinque persone sotto di sé. Per \`in\` esserci una volta o cinque è uguale: **la domanda è solo se c'è**. Puoi scrivere \`distinct\` nella subquery, se i doppioni ti danno fastidio: il risultato non cambia.` },
      { type: "check", id: "c-lista", q: "Con un join fra impiegati e capi, `employee e INNER JOIN employee s ON s.superior_emp_id = e.emp_id`, mostrando solo `e`, quante righe escono?", answer: 2, options: [
        ["Sette, come con `in`", "Il join non si chiede se la coppia c'è: le fa tutte. Il capo con cinque sottoposti forma cinque coppie."],
        ["Diciotto, una per impiegato", "Il presidente non ha un capo, quindi la sua riga non trova compagno."],
        ["Diciassette", "Una per ogni impiegato che ha un capo, con i capi ripetuti. Con `in`, invece, ogni riga della query esterna esce al massimo una volta."]] },
    ],
    recap: ["`in (subquery)`: tieni la riga se il valore c'è nella lista.", "I doppioni nella lista non moltiplicano le righe."],
    words: [["Operatore in", "Vero se il valore si trova almeno una volta nella lista."]],
  },
  {
    id: "null", n: "5", part: P1, title: "La macchia sulla lista", subtitle: "not in con un null", pages: "162–164",
    open: `La query dei non capi aveva una riga in più: \`WHERE superior_emp_id IS NOT NULL\`. Sembra un dettaglio. Toglila, e la query non va in errore, non avvisa, non dà un numero sbagliato di poco: dà **zero righe**. È una delle domande preferite nei colloqui, perché chi ci è cascato una volta se la ricorda.`,
    blocks: [
      { type: "text", ref: "in", title: "Un confronto alla volta", body: `\`not in\` è una fila di confronti: il numero dev'essere diverso dal primo **e** dal secondo **e** dal terzo. Se uno della lista è \`null\`, quel confronto non dice né sì né no: dice **non si sa** (*unknown*). E un «non si sa» in una fila di «e» rovina tutta la fila.` },
      { type: "scene", id: "macchia", title: "Diverso da chi non conosci", intro: "Prova l'impiegato 5 con le due liste, poi il 2.", caption: "La lista `1, 2, null` è l'esempio del libro, che risponde `Empty set`." },
      { type: "text", title: "Perché con in non succede", body: `\`in\` è una fila di «oppure»: basta **un** sì, e il \`null\` non può toglierlo. Per questo la query dei capi funzionava anche con il \`null\` dentro la lista.

Con \`not in\` serve il contrario: tutti sì. Quindi, prima di scrivere \`not in\` davanti a una subquery, guarda se quella colonna **può essere null**. Se può, filtra i null, oppure usa [not exists](#campanello), che non ha questo problema.` },
      { type: "check", id: "c-null", q: "`emp_id NOT IN (1, 2, NULL)`: può mai dare un impiegato?", answer: 0, options: [
        ["No, nessuno", "L'1 e il 2 prendono un no, tutti gli altri un «non si sa». Nessuno arriva a un sì."],
        ["Sì, tutti tranne l'1 e il 2", "È quello che uno vorrebbe. Ma il confronto con `null` non dà mai sì, e qui serve un sì da ognuno."],
        ["Sì, quelli con `emp_id` null", "`null` diverso da 1 è di nuovo «non si sa». E poi `emp_id` è la chiave primaria: null non può essere."]] },
    ],
    recap: ["Un solo `null` nella lista, e `not in` non dà nessuna riga.", "`in` con un `null` nella lista funziona lo stesso."],
    words: [["Unknown", "Il risultato di un confronto con `null`: né vero né falso. `where` lo tratta come un no."]],
  },
  {
    id: "all", n: "6", part: P1, title: "Meno di tutti", subtitle: "The all operator", pages: "163–164",
    open: `Con \`in\` chiedi se un valore è nella lista. Ma a volte vuoi confrontarlo con la lista **intera**: quali conti hanno meno soldi di ogni conto di Frank Tucker? Lui ne ha due. Un conto deve stare sotto al primo, e deve stare sotto anche al secondo.`,
    blocks: [
      { type: "text", ref: "all", title: "Un confronto, più all", body: `\`all\` si scrive dopo un operatore di confronto: \`< all\`, \`> all\`, \`<> all\`. La condizione è vera solo se il confronto riesce **con ogni valore** della lista.` },
      { type: "scene", id: "tutti", title: "Un conto davanti ai due di Tucker", intro: "Sposta il saldo lungo l'asta. Le due bandierine sono i conti di Tucker.", caption: "L'asta non è in scala: i saldi vanno da 0 a 50.000, e quelli piccoli sarebbero tutti attaccati." },
      { type: "text", title: "<> all è not in, con un altro vestito", body: `Il libro riscrive la query dei non capi con \`<> ALL\`: diverso da tutti. Dà le stesse undici righe, e lo stesso autore ammette che \`not in\` si legge meglio. Ha anche **la stessa trappola**: con un \`null\` nella lista, zero righe.

Dove \`all\` è più naturale è con \`<\` e \`>\`. «Meno di tutti» è come dire meno del minimo, e infatti molti scrivono \`< (SELECT MIN(…) …)\`.` },
      { type: "text", title: "Le due scritture si separano quando la lista è vuota", body: `Se sbagli a scrivere «Tucker», la subquery non dà nessuna riga. Allora \`< ALL\` è vero **per tutti**: 24 conti su 24, perché non c'è nessun valore che possa dire di no. Con \`MIN\`, invece, il confronto è con un \`null\`, ed escono zero righe. Nessuna delle due è un errore, e nessuna delle due è la risposta.` },
      { type: "check", id: "c-all", q: "Il conto 1 ha 1057.75, come il più basso di Tucker. Con `< all` esce?", answer: 1, options: [
        ["Sì", "Non è minore di 1057.75: è uguale. Con uno dei due valori il confronto fallisce."],
        ["No", "Uguale non è minore. Con `<= all` uscirebbe."],
        ["Dipende dall'altro conto", "Rispetto a 2212.50 va bene, ma `all` li vuole tutti e due."]] },
    ],
    recap: ["`all`: il confronto deve riuscire con ogni valore della lista.", "`<> all` fa lo stesso lavoro di `not in`, e ha lo stesso problema con i `null`."],
    words: [["Operatore all", "Dopo un confronto: vero se riesce con tutti i valori della lista."]],
  },
  {
    id: "any", n: "7", part: P1, title: "Basta uno", subtitle: "The any operator", pages: "165",
    open: `Cambia una parola, da \`all\` ad \`any\`, e la domanda diventa più facile da soddisfare: non serve battere tutti i conti di Tucker, **basta batterne uno**. In italiano però «più di uno qualunque» è ambiguo, e molti leggono \`> any\` al contrario. Meglio vederlo sull'asta.`,
    blocks: [
      { type: "text", ref: "any", title: "Vero al primo sì", body: `Con \`any\` la condizione è vera appena **un** confronto riesce. «Più di almeno uno» vuol dire più del minimo: chi supera il più basso ne ha già battuto uno.` },
      { type: "scene", id: "almeno", title: "Quattro combinazioni", intro: "Accesi i conti che escono. Le bandierine non si muovono mai: cambia solo la condizione.", caption: "Il libro mostra `< all` e `> any`. Le altre due le abbiamo aggiunte per confronto." },
      { type: "text", title: "= any è in", body: `\`= any (…)\` vuol dire uguale ad almeno uno: è esattamente \`in\`. Quasi tutti scrivono \`in\`. Attenzione solo a non fare il passo opposto: \`<> any\` **non** è \`not in\`. Vuol dire «diverso da almeno uno», e con due valori diversi nella lista è vero sempre. La negazione di \`in\` è \`<> all\`.` },
      { type: "check", id: "c-any", q: "In quale caso `> all` e `> any` danno per forza le stesse righe?", answer: 2, options: [
        ["Quando la lista è vuota", "Lì sono opposti: `> all` è vero per tutti, `> any` per nessuno."],
        ["Mai", "Prova a immaginare che Tucker chiuda uno dei due conti."],
        ["Quando la lista ha un valore solo", "Se il valore è uno, «tutti» e «almeno uno» sono la stessa cosa."]] },
    ],
    recap: ["`any`: basta un confronto riuscito.", "`> any` è più del minimo, `> all` è più del massimo.", "`= any` è `in`."],
    words: [["Operatore any", "Dopo un confronto: vero se riesce con almeno un valore della lista."]],
  },
  {
    id: "coppie", n: "8", part: P1, title: "Una serratura a due chiavi", subtitle: "Multicolumn Subqueries", pages: "165–167",
    open: `Cerchi i conti aperti a Woburn da un cassiere. Le condizioni sono due, la filiale e la persona, e puoi fare due subquery. Ma filiale e persona in realtà vanno **insieme**: ogni cassiere lavora in una filiale precisa. SQL sa confrontare anche coppie intere.`,
    blocks: [
      { type: "text", ref: "multi", title: "Più colonne, un confronto", body: `Metti le colonne fra parentesi, e la subquery deve dare **altrettante colonne, nello stesso ordine**: \`(open_branch_id, open_emp_id) IN (SELECT b.branch_id, e.emp_id …)\`. La riga esce se la coppia intera è nella lista.` },
      { type: "scene", id: "chiavi", title: "Due chiavi separate, o una coppia", intro: "Prova i tre conti con tutte e due le query. Il terzo in banca non c'è: è qui per farti vedere la differenza.", caption: "Sui dati del libro le due query danno gli stessi sette conti: 1, 2, 3, 4, 5, 17 e 27." },
      { type: "text", title: "Uguali per caso", body: `Il libro presenta le due versioni come equivalenti, e su questi dati lo sono. Ma la prima chiede «la filiale è Woburn, e la persona è un cassiere **di qualunque filiale**». Se un cassiere di Quincy aprisse un conto a Woburn, le due query darebbero risposte diverse.

Si poteva scrivere anche con un join di tre tabelle. Il libro lo dice, ma preferisce mostrarti più strade per lo stesso posto.` },
      { type: "text", title: "Quando la subquery serve davvero", body: `Un cliente si lamenta: il saldo del conto non torna con i movimenti. Per controllare, il libro confronta i due saldi, disponibile e contabile, con **due somme** calcolate sulla tabella dei movimenti:

\`WHERE (avail_balance, pending_balance) <> (SELECT SUM(…), SUM(…) FROM transaction WHERE account_id = 1) AND account_id = 1\`

Le formule dentro le somme per ora mancano, perché serve il \`case\` del capitolo 11. E c'è un limite più grosso: il numero 1 è scritto due volte, quindi controlla **un conto alla volta**. Nella prossima lezione lo togliamo.` },
      { type: "check", id: "c-coppie", q: "Scrivi per sbaglio `(open_branch_id, open_emp_id) IN (SELECT e.emp_id, b.branch_id …)`. Che cosa succede?", answer: 1, options: [
        ["Un errore: le colonne sono al contrario", "Sono tutti numeri interi: per il server il confronto è lecito."],
        ["Nessun errore, ma confronta filiali con impiegati", "Conta la posizione, non il nome. Esce un risultato sbagliato, o vuoto, senza avvisi."],
        ["Il server le rimette in ordine", "Non guarda i nomi, solo le posizioni."]] },
    ],
    recap: ["Puoi confrontare più colonne insieme: `(a, b) in (select x, y …)`.", "Le colonne si abbinano per posizione.", "Due condizioni separate non garantiscono che i due valori stiano insieme."],
    words: [["Subquery a più colonne", "Una subquery che restituisce due o più colonne, da confrontare con altrettante fra parentesi."]],
  },
];
