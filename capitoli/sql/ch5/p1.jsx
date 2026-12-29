// «What Is a Join?», «The ANSI Join Syntax», «Joining Three or More Tables»
import { useState } from "react";
import { About, C, Code, Console, Stats, Stepper, Story, Tick, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Label, Scene } from "kit";
import { Cord, Cross, Sheet, Signpost, lay } from "objects";
import { Bridge, Clasp, Dots, Grid, Heap, Hill, INK, NameTag, Say, Snowball, Strainer, Trays, grid, traysH } from "./draw.jsx";
import { PSQL, ask, reply } from "./bank.js";

const EMP = ask("SELECT emp_id, lname, dept_id, title, start_date FROM employee ORDER BY emp_id").rows, DEP = ask("SELECT dept_id, name FROM department ORDER BY dept_id").rows;
const depOf = (e) => DEP.findIndex((d) => d[0] === e[2]);

// ---- quale colonna fa da ponte -------------------------------------------------------------------------------------------------------------
const PLANK = {
  dept_id: [2, true, "Il **1** di Hawthorne è il **1** di Operations. Non è una coincidenza: `dept_id` è stata messa in `employee` apposta, come chiave esterna verso `department`."],
  title: [3, false, "Nessun titolo compare in `department`. Non c'è niente da confrontare, e il ponte non sta su."],
  emp_id: [0, false, "Qui i numeri si trovano: il dipendente 1 e il reparto 1. Ma vogliono dire **due cose diverse**. Il server collegherebbe Smith a Operations senza protestare, e sarebbe falso."],
};
const FOUR = [EMP[0], EMP[3], EMP[4], EMP[5]];
function Span() {
  const [k, setK] = useState("dept_id"), [c, ok, text] = PLANK[k];
  return (
    <>
      <Toggle label="La colonna di employee" value={k} onChange={setK} options={Object.keys(PLANK).map((x) => [x, x])} />
      <Scene h={(w) => (w < 700 ? 386 : 184)} label={ok ? "Il ponte regge: dept_id c'è in tutte e due le tabelle" : `Con ${k} il ponte non regge`}>{(w) => {
        const n = w < 700, a = lay({ name: "employee", cols: [{ name: "lname" }, { name: k, key: k === "dept_id" ? "fk" : k === "emp_id" ? "pk" : undefined }], rows: FOUR.map((r) => [r[1], r[c]]), x: 6, y: 18, w: n ? 0 : 250 }), b0 = { name: "department", cols: [{ name: "dept_id", key: "pk" }, { name: "name" }], rows: DEP }, bw = lay(b0).w, b = lay({ ...b0, x: w - bw - 8, y: n ? 252 : 30 }), hit = ok ? [2, 0, 1, 0] : [], x0 = n ? 40 : a.x + a.w + 6, x1 = n ? w - 40 : b.x - 6;
        return <><Sheet at={a} color={INK.employee} col={1} row={(r) => r === 1 && ok && C.ok} /><Sheet at={b} color={INK.department} col={0} row={(r) => ok && r === hit[1] && C.ok} /><Bridge x0={x0} x1={x1} y={n ? 200 : 104} ok={ok} /></>;
      }}</Scene>
      <Say>{text}</Say>
    </>
  );
}

// ---- tutte le coppie: quanto cresce ------------------------------------------------------------------------------------------------------------
const PAIR = {
  due: ["employee, department", [18, 3], "FROM employee e CROSS JOIN department d", "Ogni dipendente compare tre volte, una per reparto."],
  clienti: ["account, customer", [24, 13], "FROM account a CROSS JOIN customer c", "Ogni conto è attribuito a tutti e tredici i clienti."],
  tre: ["account, employee, branch", [24, 18, 4], "FROM account a CROSS JOIN employee e\n  CROSS JOIN branch b", "Ventiquattro conti per diciotto dipendenti, e tutto questo quattro volte, una per filiale."],
};
export const product = (k) => PAIR[k][1].reduce((a, b) => a * b, 1);
function Everyone() {
  const [k, setK] = useState("due"), [, d, sql, text] = PAIR[k];
  return (
    <>
      <Toggle label="Le tabelle in from" value={k} onChange={setK} options={Object.entries(PAIR).map(([x, v]) => [x, v[0]])} />
      <Scene h={(w, n) => (n ? 420 : 390)} label={`${d.join(" per ")}: ${product(k)} coppie`}>{(w, n) => {
        if (k === "due") { const cw = n ? (w - 104) / 3 : 150, g = grid({ x: n ? 4 : (w - 92 - 450) / 2, y: 6, cw, ch: 19, rows: EMP.map((e) => e[1]), cols: n ? ["Oper.", "Loans", "Admin."] : DEP.map((e) => e[1]) }); return <Grid at={g} on={() => true} color={C.bad} />; }
        const L = d[2] || 1, cols = L > 1 ? 2 : 1, gw = L > 1 ? Math.min(330, (w - 40) / 2) : Math.min(420, w - 60), gh = L > 1 ? 160 : 340, x0 = (w - cols * gw - (cols - 1) * 20) / 2;
        return Array.from({ length: L }, (_, i) => <Dots key={i} x={x0 + (i % cols) * (gw + 20)} y={18 + Math.floor(i / cols) * (gh + 24)} w={gw} h={gh} rows={d[0]} cols={d[1]} />);
      }}</Scene>
      <Stats items={[[d.join(" × "), "righe di partenza", C.idle], [num(product(k)), "righe nel risultato", C.bad]]} />
      <Code lang="sql" text={`SELECT count(*)\n${sql};`} label="Come si chiede in PostgreSQL" />
      <Say>{text}</Say>
    </>
  );
}

// ---- con on: una riga a testa ----------------------------------------------------------------------------------------------------------------------
function Keep() {
  const s = useStepper(EMP.length, { ms: 420, from: "start" }), i = Math.min(EMP.length - 1, Math.max(0, Math.ceil(s.t - 1e-6) - 1)), done = Math.ceil(s.t - 1e-6), f = s.t - Math.floor(s.t), c = s.t >= EMP.length ? depOf(EMP[i]) : Math.min(2, Math.floor((f || 0.99) * 3)), e = EMP[i];
  return (
    <>
      <Code lang="sql" on={[2]} label="La query con on" text={"SELECT e.fname, e.lname, d.name\nFROM employee e INNER JOIN department d\n  ON e.dept_id = d.dept_id;"} />
      <Scene h={390} label={`Provate ${done * 3} coppie, tenute ${done}`}>{(w, n) => { const cw = n ? (w - 104) / 3 : 150, g = grid({ x: n ? 4 : (w - 92 - 450) / 2, y: 6, cw, ch: 19, rows: EMP.map((x) => x[1]), cols: n ? ["1 Oper.", "2 Loans", "3 Admin."] : DEP.map((x) => `${x[0]} ${x[1]}`) }); return <Grid at={g} on={(r, k) => (r < done - 1 || s.t >= EMP.length || (r === done - 1 && k <= c)) && depOf(EMP[r]) === k} off={(r, k) => (r < done - 1 || s.t >= EMP.length || (r === done - 1 && k <= c)) && depOf(EMP[r]) !== k} hot={done ? [i, c] : null} />; }}</Scene>
      <Stepper s={s} />
      <Stats items={[[done * 3, "coppie provate", C.idle], [done, "tenute", C.ok], [done * 2, "scartate", C.bad]]} />
      <Say>{done ? `**${e[1]}** ha \`dept_id\` ${e[2]}: delle sue tre coppie resta quella con ${DEP[depOf(e)][1]}.` : "Premi play, o vai avanti un dipendente alla volta."}</Say>
    </>
  );
}

// ---- chi non trova compagno --------------------------------------------------------------------------------------------------------------------------
export const match = (es, ds) => es.flatMap((e) => ds.filter((d) => d[0] === e[1]).map((d) => [e[0], d[1]]));
function Alone() {
  const [mk, setMk] = useState(true), [x99, setX] = useState(true), es = [["Smith", "3"], ["Hawthorne", "1"], ["Gooding", "2"], ...(x99 ? [["Rossi", "99"]] : [])], ds = [...DEP, ...(mk ? [["4", "Marketing"]] : [])], out = match(es, ds);
  return (
    <>
      <div className="controls" style={{ gap: 22 }}><Tick checked={mk} onChange={setMk}>Un reparto senza dipendenti</Tick><Tick checked={x99} onChange={setX}>Un dipendente con il reparto 99</Tick></div>
      <Scene h={(w) => (w < 700 ? 322 : 176)} label={`Nel risultato ci sono ${out.length} righe`}>{(w) => {
        const n = w < 700, a = lay({ name: "employee", cols: [{ name: "lname" }, { name: "dept_id", key: "fk" }], rows: es, x: 3, y: 10, pad: n ? 3 : 9 }), b0 = { name: "department", cols: [{ name: n ? "id" : "dept_id", key: "pk" }, { name: "name" }], rows: ds, pad: n ? 3 : 9 }, b = lay({ ...b0, x: n ? w - lay(b0).w - 5 : a.x + a.w + 80, y: 10 }), r0 = { name: "risultato", cols: [{ name: "lname" }, { name: "name" }], rows: out }, r = lay({ ...r0, x: n ? (w - lay(r0).w) / 2 : w - lay(r0).w - 6, y: n ? 178 : 10 });
        return <><Sheet at={a} color={INK.employee} row={(i) => i === 3 && C.bad} /><Sheet at={b} color={INK.department} row={(i) => i === 3 && C.bad} /><Sheet at={r} color={INK.out} />{es.slice(0, 3).map((e, i) => <Cord key={i} a={[a.x + a.w - 2, a.row(i)[1]]} b={[b.x + 2, b.row(ds.findIndex((d) => d[0] === e[1]))[1]]} color={C.ok} on sag={8} />)}{x99 && <><Cord a={[a.x + a.w - 2, a.row(3)[1]]} b={[(a.x + a.w + b.x) / 2, a.row(3)[1] + 16]} color={C.bad} sag={10} /><Cross x={(a.x + a.w + b.x) / 2} y={a.row(3)[1] + 16} r={5} /></>}</>;
      }}</Scene>
      <Say>{`Righe nel risultato: **${out.length}**. ${mk && x99 ? "Marketing e Rossi non hanno un compagno dall'altra parte, e non compare nessuno dei due." : mk ? "Marketing non ha dipendenti: nel risultato non c'è, come se non esistesse." : x99 ? "Rossi ha un numero che in `department` non esiste: sparisce dal risultato." : "Tutti hanno un compagno, e non si perde nessuno."}`}</Say>
    </>
  );
}

// ---- quattro modi di scriverlo --------------------------------------------------------------------------------------------------------------------------
const FORM = {
  inner: ["inner join", "SELECT e.fname, e.lname, d.name\nFROM employee e INNER JOIN department d\n  ON e.dept_id = d.dept_id", "La forma da usare: dice **quale join** è, e **come** si uniscono le righe."],
  solo: ["join e basta", "SELECT e.fname, e.lname, d.name\nFROM employee e JOIN department d\n  ON e.dept_id = d.dept_id", "Se non dici quale, il server fa un inner join. Il risultato è identico, ma chi legge deve saperlo."],
  using: ["using", "SELECT e.fname, e.lname, d.name\nFROM employee e INNER JOIN department d\n  USING (dept_id)", "Una scorciatoia, possibile solo se la colonna ha **lo stesso nome** nelle due tabelle."],
  senza: ["senza on", "SELECT e.fname, e.lname, d.name\nFROM employee e JOIN department d", "Nel MySQL del libro è un prodotto cartesiano da 54 righe. PostgreSQL non lo accetta: se lo vuoi davvero, scrivi `CROSS JOIN`."],
};
function Forms() {
  const [k, setK] = useState("inner"), [, sql, text] = FORM[k], a = ask(sql);
  return (
    <>
      <Toggle label="Come lo scrivi" value={k} onChange={setK} options={Object.entries(FORM).map(([x, v]) => [x, v[0]])} />
      <Console {...PSQL} lines={[{ ask: sql + ";" }, a.error ? { err: a.text } : { out: ask(sql + " LIMIT 4").text.replace("(4 rows)", " …\n(18 rows)") }]} min={11} />
      <Say>{text}</Say>
    </>
  );
}

// ---- la virgola di una volta, e la condizione dimenticata --------------------------------------------------------------------------------------------------
const J1 = "a.open_emp_id = e.emp_id", J2 = "e.assigned_branch_id = b.branch_id", F1 = "e.start_date < '2007-01-01'", F2 = "(e.title = 'Teller' OR e.title = 'Head Teller')", F3 = "b.name = 'Woburn Branch'";
export const oldSql = (lost) => `SELECT a.account_id, a.cust_id, a.open_date, a.product_cd\nFROM account a, branch b, employee e\nWHERE ${[lost !== 1 && J1, F1, lost !== 2 && J2, F2, F3].filter(Boolean).join("\n  AND ")}`;
export const newSql = (lost) => `SELECT a.account_id, a.cust_id, a.open_date, a.product_cd\nFROM account a INNER JOIN employee e${lost !== 1 ? `\n  ON ${J1}` : ""}\n  INNER JOIN branch b${lost !== 2 ? `\n  ON ${J2}` : ""}\nWHERE ${[F1, F2, F3].join("\n  AND ")}`;
function Comma() {
  const [now, setNow] = useState(false), [lost, setLost] = useState(0), sql = (now ? newSql : oldSql)(lost), a = ask(sql), f2 = "title: Teller o Head Teller";
  const trays = now ? [["on", [["join", J1, lost === 1]]], ["on", [["join", J2, lost === 2]]], ["where", [["filtro", F1], ["filtro", f2], ["filtro", F3]]]] : [["where", [["join", J1, lost === 1], ["filtro", F1], ["join", J2, lost === 2], ["filtro", f2], ["filtro", F3]]]];
  return (
    <>
      <Toggle label="La sintassi" value={now} onChange={setNow} options={[[false, "Con le virgole", "prima del 1992"], [true, "Con join e on", "SQL92"]]} />
      <Toggle label="Dimentica una condizione" value={lost} onChange={setLost} options={[[0, "Nessuna"], [1, "Conto e impiegato"], [2, "Impiegato e filiale"]]} />
      <Scene h={388} label={now ? "Le condizioni di join stanno in on, i filtri in where" : "Tutte le condizioni stanno insieme in where"}>{(w) => { const tw = Math.min(w - 12, 520); return <><Clasp x={w / 2 - 112} y={20} /><Label x={w / 2 - 92} y={25} anchor="start">lega</Label><Strainer x={w / 2 + 20} y={20} /><Label x={w / 2 + 42} y={25} anchor="start">scarta</Label><g transform={`translate(0 ${48 + (336 - traysH(trays)) / 2})`}><Trays x={(w - tw) / 2} y={0} w={tw} trays={trays} /></g></>; }}</Scene>
      <Code lang="sql" text={sql + ";"} label="La query intera" />
      <Stats items={[[a.error ? "errore" : a.rows.length, a.error ? "la query non parte" : "righe", a.error || !lost ? C.ok : C.bad], ["7", "righe giuste", C.ok]]} />
      <Say>{!lost ? "Sette conti, nelle due versioni. Cambia solo quanto è facile vedere **che cosa fa** ogni condizione." : a.error ? "PostgreSQL si ferma: `INNER JOIN` senza la sua `ON` è un **errore di sintassi**. Lo scopri subito." : `**${a.rows.length} righe invece di 7**, e nessun errore. ${lost === 1 ? "Ogni conto è stato combinato con tutti gli impiegati di Woburn che passano i filtri." : "Woburn è stata combinata con tutti gli impiegati esperti, di qualunque filiale."}`}</Say>
    </>
  );
}

// ---- la palla di neve ------------------------------------------------------------------------------------------------------------------------------------------
const TB = { customer: ["c", ["fed_id"], INK.customer], account: ["a", ["account_id"], INK.account], employee: ["e", ["fname", "lname"], INK.employee] };
const ROLL = { cae: ["customer", "account", "employee"], ace: ["account", "customer", "employee"], eac: ["employee", "account", "customer"] };
const ON = { ca: "a.cust_id = c.cust_id", ae: "a.open_emp_id = e.emp_id" };
export const rollSql = (k) => { const o = ROLL[k], on = (t) => (t === "employee" || (t === "account" && o[0] === "employee") ? ON.ae : ON.ca); return `SELECT a.account_id, c.fed_id, e.fname, e.lname\nFROM ${o[0]} ${TB[o[0]][0]} INNER JOIN ${o[1]} ${TB[o[1]][0]}\n  ON ${on(o[1])}\n  INNER JOIN ${o[2]} ${TB[o[2]][0]}\n  ON ${on(o[2])}\nWHERE c.cust_type_cd = 'B'`; };
const FULL = ask("SELECT a.account_id, c.fed_id, e.fname, e.lname FROM account a INNER JOIN customer c ON a.cust_id = c.cust_id INNER JOIN employee e ON a.open_emp_id = e.emp_id WHERE c.cust_type_cd = 'B' ORDER BY a.account_id"), CI = Object.fromEntries(FULL.cols.map((c, i) => [c, i]));
const LN = [[1], [1, 2], [3, 4]];
function Roll3() {
  const [k, setK] = useState("cae"), o = ROLL[k];
  return (
    <>
      <Toggle label="L'ordine in from" value={k} onChange={setK} options={Object.entries(ROLL).map(([x, v]) => [x, v.join(", ")])} />
      <Story reset={k} ms={1100} frames={[`In cima c'è una tabella sola, \`${o[0]}\`.`, `Si unisce \`${o[1]}\`. Il risultato intermedio ha già le colonne di **tutte e due**.`, `Arriva \`${o[2]}\`. Non si unisce a \`${o[1]}\`, ma a **tutta la palla**: può usare qualsiasi colonna già raccolta.`, "Il filtro tiene solo le aziende: **cinque righe**. Cambia l'ordine in alto, e arrivi qui lo stesso."]}>
        {(t, i) => (
          <>
            <Code lang="sql" text={rollSql(k) + ";"} on={i < 3 ? LN[i] : [5]} label="La query" />
            <Scene h={(w, n) => (n ? 392 : 390)} label={`Raccolte ${Math.min(3, i + 1)} tabelle`}>{(w, n) => {
              const have = Math.min(3, i + 1), cols = o.slice(0, have).flatMap((x) => TB[x][1]), a0 = { name: i < 3 ? "risultato intermedio" : "risultato", cols: cols.map((c) => ({ name: c })), rows: FULL.rows.map((r) => cols.map((c) => r[CI[c]])), pad: n ? 3 : 10 }, a = lay({ ...a0, x: (w - lay(a0).w) / 2, y: 212 }), f = clamp(t / 3), x = lerp(w * 0.1, w * 0.8, ease(f)), r = lerp(20, n ? 46 : 52, f), sy = 62 + (130 * x) / w;
              return <><Hill w={w} h={206} y0={62} y1={178} /><Snowball x={x} y={sy - r * 0.9} r={r} turn={t * 200} bits={o.slice(0, have).map((q) => TB[q][2])} />{o.slice(1).map((q, j) => i < j + 1 && <NameTag key={q} x={w * (j ? 0.68 : 0.36)} y={142 + j * 36} text={q} color={TB[q][2]} />)}<Sheet at={a} color={C.idle} cell={(r2, c) => { const own = o.slice(0, have).find((q) => TB[q][1].includes(cols[c])); return own === o[have - 1] && i < 3 && TB[own][2]; }} /></>;
            }}</Scene>
          </>
        )}
      </Story>
    </>
  );
}

// ---- da dove conviene partire --------------------------------------------------------------------------------------------------------------------------------------
const q = (sql) => +ask(sql).rows[0][0];
const HEAD = { customer: q("SELECT count(*) FROM customer WHERE cust_type_cd = 'B'"), account: q("SELECT count(*) FROM account"), employee: q("SELECT count(*) FROM employee"), ca: q("SELECT count(*) FROM account a INNER JOIN customer c ON a.cust_id = c.cust_id WHERE c.cust_type_cd = 'B'"), ea: q("SELECT count(*) FROM account a INNER JOIN employee e ON a.open_emp_id = e.emp_id") };
export const START = { customer: [["customer, solo aziende", HEAD.customer], ["+ account", HEAD.ca], ["+ employee", HEAD.ca]], account: [["account", HEAD.account], ["+ customer, solo aziende", HEAD.ca], ["+ employee", HEAD.ca]], employee: [["employee", HEAD.employee], ["+ account", HEAD.ea], ["+ customer, solo aziende", HEAD.ca]] };
const load = (k) => START[k].reduce((s, x) => s + x[1], 0);
function First() {
  const [k, setK] = useState("customer"), st = START[k];
  return (
    <>
      <Toggle label="La tabella di partenza" value={k} onChange={setK} options={Object.keys(START).map((x) => [x, x])} />
      <Scene h={(w) => (w < 700 ? 560 : 262)} label={`Partendo da ${k}, ${st.map((x) => x[1]).join(", poi ")} righe`}>{(w) => {
        const n = w < 700, x0 = n ? 14 : 250, cw = n ? w : (w - 262) / 3, col = { customer: C.ok, account: C.server, employee: C.client };
        return <><Signpost x={n ? w / 2 : 112} y={246} h={222} w={n ? 220 : 196} pick={Object.keys(START).indexOf(k)} signs={Object.keys(START).map((x) => ({ name: x, cost: `${load(x)} righe in tutto` }))} />{st.map(([t, c], i) => { const x = n ? 26 : x0 + i * cw, y = n ? 272 + i * 96 : 62; return <g key={i}><Label x={x} y={y + 8} anchor="start" bold color="#fff">{t}</Label><Heap x={n ? x + 60 : x} y={n ? y + 24 : y + 56} n={c} per={n ? 14 : 6} color={col[t.replace("+ ", "").split(",")[0]]} s={n ? 17 : 20} /><Label x={n ? x : x} y={n ? y + 40 : y + 40} anchor="start" size={n ? 17 : 20} bold color="#fff">{c}</Label></g>; })}</>;
      }}</Scene>
      <Say>{k === "customer" ? `Si parte da **${HEAD.customer} aziende**, e non si ha mai in mano più di ${HEAD.ca} righe.` : k === "account" ? `Si leggono tutti i **${HEAD.account} conti**, e solo dopo si scopre che ne servivano ${HEAD.ca}.` : `Il filtro sulle aziende arriva per ultimo: fino a lì ci si porta dietro **tutto**. Il risultato è lo stesso, il lavoro no.`}</Say>
    </>
  );
}

export const scenes = { ponte: Span, tutte: Everyone, tieni: Keep, soli: Alone, forme: Forms, virgola: Comma, valanga: Roll3, partenza: First };
export const checks = [
  { name: "libro, p. 82: 54 righe", got: () => [q("SELECT count(*) FROM employee e CROSS JOIN department d"), product("due")], want: [54, 54] },
  { name: "gli altri due prodotti", got: () => [q("SELECT count(*) FROM account a CROSS JOIN customer c"), q("SELECT count(*) FROM account a CROSS JOIN employee e CROSS JOIN branch b")], want: [product("clienti"), product("tre")] },
  { name: "libro, p. 84: 18 righe, con on e con using", got: () => ["inner", "solo", "using"].map((k) => ask(FORM[k][1]).rows.length), want: [18, 18, 18] },
  { name: "la tavola e il motore sono d'accordo", got: () => EMP.map((e) => DEP[depOf(e)][1]).join(), want: ask("SELECT d.name FROM employee e INNER JOIN department d ON e.dept_id = d.dept_id ORDER BY e.emp_id").rows.map((r) => r[0]).join() },
  { name: "libro, p. 87: i sette conti di Woburn", got: () => [0, 1].map((n) => ask((n ? newSql : oldSql)(0)).rows.map((r) => r[0]).sort((a, b) => a - b).join(" ")), want: ["1 2 3 4 5 17 27", "1 2 3 4 5 17 27"] },
  { name: "una condizione in meno, vecchia sintassi", got: () => [1, 2].map((l) => ask(oldSql(l)).rows.length), want: [48, 16] },
  { name: "una condizione in meno, sintassi nuova: errore", got: () => [1, 2].map((l) => !!ask(newSql(l)).error), want: [true, true] },
  { name: "libro, pp. 88-89: tre ordini, le stesse cinque righe", got: () => Object.keys(ROLL).map((k) => ask(rollSql(k)).rows.map((r) => r.join()).sort().join("|") === FULL.rows.map((r) => r.join()).sort().join("|")), want: [true, true, true] },
  { name: "righe in mano a ogni passo", got: () => Object.values(START).map((s) => s.map((x) => x[1]).join()), want: ["4,5,5", "24,5,5", "18,24,5"] },
];

const W = "Che cos'è un join", A = "La sintassi ANSI", T3 = "Tre tabelle o più";
export const lessons = [
  {
    id: "ponte", n: "1", part: W, title: "Una colonna fa da ponte", subtitle: "Rimettere insieme quello che era diviso", pages: "81–82",
    open: `Nel capitolo 2 una tabella con dentro tutto è diventata due: \`person\` e \`favorite_food\`. Era la cosa giusta per salvare i dati. Ma chi vuole un foglio con nome, indirizzo e cibi preferiti li vuole **insieme**, sulla stessa riga. Serve un modo per tornare indietro, senza rovinare il lavoro fatto.`,
    blocks: [
      { type: "text", ref: "intro", title: "Il pezzo che mancava", body: `Quel modo si chiama **join**. L'hai già intravisto nel capitolo 3, e d'ora in poi lo userai quasi sempre: le query su una tabella sola esistono, ma la maggior parte ne vuole due, tre o più.

Qui c'è il tipo più semplice e più comune, l'inner join. Gli altri li trovi nel capitolo 10.` },
      { type: "text", ref: "what", title: "Dove sta il legame", body: `Prendiamo la richiesta del libro: nome e cognome di ogni dipendente, **e il nome del suo reparto**. I primi due stanno in \`employee\`. Il terzo sta in \`department\`, che ha solo due colonne: \`dept_id\` e \`name\`.

Il collegamento c'è già, ed è la colonna \`employee.dept_id\`: contiene il numero del reparto, cioè è una **chiave esterna** verso \`department\`. Il server la usa come un ponte per passare da una tabella all'altra.` },
      { type: "scene", id: "ponte", title: "Quale colonna regge?", intro: "Prova a costruire il ponte con tre colonne diverse.", caption: "Quattro dipendenti su diciotto. Le altre due prove non sono nel libro." },
      { type: "work", body: "Davanti a un database che non conosci, la prima cosa da cercare sono le chiavi esterne: in `psql`, `\\d employee` le elenca in fondo. Ti dicono quali join hanno senso, prima ancora di guardare i dati." },
      { type: "check", id: "c-ponte", q: "`account.cust_id` e `customer.cust_id`: perché si possono usare come ponte?", answer: 2, options: [
        ["Perché hanno lo stesso nome", "Il nome aiuta chi legge, ma non basta e non serve. In `employee` la filiale è `assigned_branch_id`, e il ponte verso `branch.branch_id` regge benissimo."],
        ["Perché sono tutte e due numeri", "Anche `emp_id` e `dept_id` sono numeri, e collegarli non vuol dire niente."],
        ["Perché indicano la stessa cosa: un certo cliente", "Il numero in `account` è stato scritto lì proprio per dire di chi è il conto."]] },
    ],
    recap: ["Un join riunisce righe di tabelle diverse in una riga sola.", "Il ponte è una colonna che nelle due tabelle indica la stessa cosa: di solito una chiave esterna e la chiave primaria a cui punta."],
    words: [["Join", "L'operazione che unisce le righe di due tabelle."]],
  },
  {
    id: "cartesiano", n: "2", part: W, title: "Tutti con tutti", subtitle: "Il prodotto cartesiano", pages: "82–83",
    open: `Proviamo nel modo più ingenuo: mettiamo le due tabelle in \`from\`, con la parola \`join\` in mezzo, e **non diciamo altro**. I dipendenti sono 18 e i reparti 3. Quante righe ti aspetti? Diciotto, probabilmente. Il server del libro ne restituisce cinquantaquattro.`,
    blocks: [
      { type: "text", ref: "cart", title: "Nessuno gli ha detto come", body: `Guardando bene, i 18 dipendenti compaiono **tre volte**, una per ogni reparto. Il resto della riga è identico. Non sapendo come unire le due tabelle, il server ha fatto l'unica cosa possibile: ha unito ogni riga della prima con ogni riga della seconda.

18 × 3 = 54. È il **prodotto cartesiano**, e un join di questo tipo si chiama **cross join**.` },
      { type: "scene", id: "tutte", title: "Un punto per ogni riga del risultato", intro: "Passa a tabelle più grandi, poi a tre.", caption: "La prima è la query del libro. Le altre due usano tabelle della stessa banca." },
      { type: "text", title: "Serve, ogni tanto", body: `Di solito un prodotto cartesiano è un errore: qualcuno ha dimenticato di dire come si uniscono le tabelle. L'autore scherza: raramente si usa, almeno **di proposito**. I casi in cui serve davvero sono nel capitolo 10.` },
      { type: "today", body: "`FROM employee e JOIN department d` senza altro funziona ancora in MySQL, dove [`JOIN`, `CROSS JOIN` e `INNER JOIN` sono la stessa cosa](https://dev.mysql.com/doc/refman/8.4/en/join.html). In PostgreSQL è un errore di sintassi: per averle tutte devi scrivere `CROSS JOIN`, cioè dire che lo fai apposta." },
      { type: "check", id: "c-cart", q: "Due tabelle da mille righe, e hai dimenticato la condizione. Quante righe tornano?", answer: 0, options: [
        ["Un milione", "Mille per mille. Per questo in produzione l'errore si nota da un server che non risponde più."],
        ["Duemila", "Sarebbe la somma. Il prodotto cartesiano moltiplica: ogni riga con ogni riga."],
        ["Mille", "Succederebbe con la condizione giusta, se ogni riga avesse un solo compagno."]] },
    ],
    recap: ["Senza condizione, il server unisce ogni riga di una tabella con ogni riga dell'altra.", "Le righe del risultato sono il prodotto delle righe di partenza."],
    words: [["Prodotto cartesiano (Cartesian product)", "Tutte le coppie possibili fra le righe di due tabelle."], ["Cross join", "Il join che produce il prodotto cartesiano."]],
  },
  {
    id: "on", n: "3", part: W, title: "Una riga a testa", subtitle: "La condizione dopo on", pages: "83–84",
    open: `Delle 54 righe ne volevamo 18: una per dipendente, **con il suo reparto e non con gli altri due**. Le righe giuste ci sono già, in mezzo alle sbagliate. Basta dire al server quali coppie tenere, e il legame lo conosciamo. Manca solo il posto in cui scriverlo.`,
    blocks: [
      { type: "text", ref: "inner", title: "Una parola in più", body: `Il posto è \`on\`, una parte della clausola \`from\`:

\`FROM employee e JOIN department d ON e.dept_id = d.dept_id\`

Si può leggere così: di tutte le coppie, tieni quelle in cui il \`dept_id\` del dipendente è uguale al \`dept_id\` del reparto.` },
      { type: "scene", id: "tieni", title: "Tre coppie a testa, ne resta una", intro: "Premi play. Verde: la coppia resta.", caption: "È la definizione, non il modo in cui il server lavora: lui trova le coppie giuste senza provarle tutte." },
      { type: "text", title: "Seguiamo una riga", body: `Susan Hawthorne ha \`dept_id\` uguale a 1. Nel risultato quel numero non si vede, ma il server lo usa: cerca in \`department\` la riga con 1, e ne prende il nome, *Operations*.` },
      { type: "check", id: "c-on", q: "In `department` ogni `dept_id` compare una volta sola. Che cosa succederebbe se il reparto 2 ci fosse due volte?", answer: 1, options: [
        ["Un errore", "L'errore lo dà la chiave primaria, quando inserisci la seconda riga. Il join, se le trova, le usa tutte e due."],
        ["Gooding comparirebbe due volte", "Avrebbe due coppie valide. Un join può anche **moltiplicare** le righe: succede ogni volta che dall'altra parte i compagni sono più di uno."],
        ["Il server prenderebbe la prima", "Non sceglie mai: tiene tutte le coppie per cui la condizione è vera."]] },
    ],
    recap: ["Dopo `on` si scrive quali coppie di righe vanno insieme.", "Se una riga ha più compagni, nel risultato compare più volte."],
    words: [["On", "La parte di from che contiene la condizione di join."]],
  },
  {
    id: "esclusi", n: "4", part: W, title: "Chi non trova compagno", subtitle: "Quello che un inner join lascia fuori", pages: "84",
    open: `Nella banca del libro ogni dipendente ha un reparto, e ogni reparto ha almeno un dipendente. È comodo, e **nasconde un problema**. Che cosa succede a una riga che dall'altra parte non trova nessuno? Aggiungiamone due, una per tabella, e contiamo.`,
    blocks: [
      { type: "text", ref: "inner", title: "Niente coppia, niente riga", body: `Se un valore c'è in una tabella e non nell'altra, per quella riga il join **fallisce**, e la riga non entra nel risultato. Un join che si comporta così si chiama **inner join**, ed è il più usato.` },
      { type: "scene", id: "soli", title: "Marketing e Rossi", intro: "Aggiungi e togli i due casi difficili.", caption: "Il reparto senza dipendenti e il numero 99 sono i due esempi del libro. Il cognome è nostro." },
      { type: "text", title: "E se li volessi?", body: `A volte vuoi l'elenco di **tutti** i reparti, anche di quelli vuoti. L'inner join non te lo può dare. Serve un **outer join**, che tiene le righe di una tabella anche quando il compagno non c'è. È nel capitolo 10.` },
      { type: "work", body: "Un inner join che perde righe non dà nessun avviso. La difesa è contare: se i clienti sono 1.200 e il report ne ha 1.150, cinquanta non avevano un compagno in una delle tabelle unite. Quasi sempre è una chiave esterna vuota." },
      { type: "check", id: "c-soli", q: "`department` ha 4 reparti, uno senza dipendenti. La query con l'inner join dà i nomi di 3 reparti. Come lo chiami?", answer: 1, options: [
        ["Un errore del server", "Ha fatto quello che chiede un inner join: solo le coppie che esistono."],
        ["Il comportamento normale: il quarto non ha coppie", "Se ti serve comunque nell'elenco, la domanda è un'altra, e il join pure."],
        ["Una condizione `on` sbagliata", "La condizione è giusta. È la riga che non ha con chi unirsi."]] },
    ],
    recap: ["In un inner join, una riga senza compagno sparisce dal risultato.", "Per tenerla serve un outer join."],
    words: [["Inner join", "Il join che tiene solo le righe con un compagno in tutte e due le tabelle."], ["Outer join", "Il join che tiene anche le righe senza compagno. Capitolo 10."]],
  },
  {
    id: "scrivere", n: "5", part: W, title: "Dillo, che è un inner join", subtitle: "Il tipo di join, on e using", pages: "84–86",
    open: `Finora abbiamo scritto \`JOIN\` e basta, e il server ha capito. Ma i tipi di join sono più di uno, e chi legge la tua query fra sei mesi **potrebbe non essere sicuro** di quale volevi. Forse sarai tu. Costa una parola in più, e l'autore consiglia di prenderci l'abitudine subito.`,
    blocks: [
      { type: "text", ref: "inner", title: "La parola in più", body: `La parola è \`INNER\`. Se non scrivi il tipo, il server fa un inner join: è il valore predefinito. Scriverlo non cambia il risultato, ma toglie il dubbio.

C'è anche una scorciatoia per la condizione. Quando la colonna **si chiama allo stesso modo** nelle due tabelle, al posto di \`on\` puoi usare \`using\`, con il nome fra parentesi.` },
      { type: "scene", id: "forme", title: "Quattro modi, tre risultati uguali", intro: "Provali tutti. Il quarto non parte." },
      { type: "text", title: "On, sempre", body: `L'autore preferisce usare sempre \`on\`. Il motivo è semplice: \`using\` va bene solo in un caso particolare, quindi prima o poi dovresti mescolare le due forme. Con \`employee\` e \`branch\`, per esempio, non si può: di qua la colonna è \`assigned_branch_id\`, di là \`branch_id\`.` },
      { type: "check", id: "c-using", q: "Che cosa risponde PostgreSQL a `FROM employee e JOIN branch b USING (branch_id)`?", answer: 0, options: [
        ["Un errore: in `employee` quella colonna non c'è", "Dice proprio questo: `column \"branch_id\" specified in USING clause does not exist in left table`."],
        ["Diciotto righe", "Le daresti con `ON e.assigned_branch_id = b.branch_id`. `using` vuole lo stesso nome da tutte e due le parti."],
        ["Settantadue righe, 18 × 4", "Non ripiega su un prodotto cartesiano: si ferma."]] },
    ],
    recap: ["`JOIN` da solo vuol dire `INNER JOIN`. Scrivilo per intero.", "`using` è una scorciatoia per colonne con lo stesso nome. `on` va bene sempre."],
    words: [["Using", "Forma abbreviata di on, quando la colonna ha lo stesso nome nelle due tabelle."]],
  },
  {
    id: "virgola", n: "6", part: A, title: "Prima c'era la virgola", subtitle: "La sintassi vecchia e quella SQL92", pages: "86–88",
    open: `Prima o poi troverai una query con le tabelle in fila, separate da **virgole**, e nessun \`join\` da nessuna parte. Funziona, e in certi uffici si scrive ancora così. Vale la pena saperla leggere. E vale la pena sapere perché lo standard, nel 1992, ne ha proposta un'altra.`,
    blocks: [
      { type: "text", ref: "ansi", title: "Tutto in where", body: `La sintassi che hai visto finora è quella della versione **SQL92** dello standard ANSI, e tutti i database più diffusi l'hanno adottata. Quasi tutti però sono nati prima, e capiscono anche la forma vecchia:

\`FROM employee e, department d WHERE e.dept_id = d.dept_id\`

Niente \`on\`: la condizione di join finisce in \`where\`, insieme ai filtri. Con due tabelle si legge ancora. L'autore prova con tre: i conti aperti da **cassieri esperti**, assunti prima del 2007, che lavorano nella filiale di **Woburn**.` },
      { type: "scene", id: "virgola", title: "Cinque condizioni, due mestieri", intro: "Confronta le due sintassi. Poi dimentica una condizione, in tutte e due.", caption: "Il gancio è una condizione di join, il colino un filtro. Le due query sono quelle del libro; la condizione dimenticata l'abbiamo aggiunta noi." },
      { type: "text", title: "Tre motivi per quella nuova", body: `• **Si capisce di più**: le condizioni di join stanno in \`on\`, i filtri in \`where\`.
• **Si dimentica di meno**: ogni coppia di tabelle ha la sua \`on\`.
• **Funziona ovunque**: la vecchia sintassi cambia un po' da un server all'altro. Il tipo di join, per esempio, si indicava con caratteri speciali dentro \`where\`.` },
      { type: "work", body: "Se devi correggere una query con le virgole, prima riscrivila con `INNER JOIN`, senza cambiare altro, e controlla che le righe siano le stesse. Spesso l'errore salta fuori da solo: una tabella resta senza la sua `on`." },
      { type: "check", id: "c-virgola", q: "Una query vecchia ha 4 tabelle separate da virgole. Quante condizioni di join ti aspetti in `where`, almeno?", answer: 1, options: [
        ["Quattro, una per tabella", "La prima tabella non si unisce a niente: è da lì che si comincia."],
        ["Tre", "Ogni tabella dopo la prima va legata a quelle che ci sono già. Se ne trovi due, da qualche parte c'è un prodotto cartesiano."],
        ["Una sola", "Basta per due tabelle. Le altre due resterebbero combinate con tutto."]] },
    ],
    recap: ["Nella sintassi vecchia le tabelle sono separate da virgole, e le condizioni di join stanno in `where`.", "Con `join` e `on` si legge meglio, si dimentica meno, e funziona allo stesso modo ovunque."],
    words: [["SQL92", "La versione del 1992 dello standard, che ha introdotto join e on."]],
  },
  {
    id: "valanga", n: "7", part: T3, title: "La palla di neve", subtitle: "Unire tre tabelle", pages: "88–90",
    open: `Per ogni conto delle aziende vuoi il numero e il codice fiscale. Due tabelle, una \`on\`: ormai è facile. Poi qualcuno chiede: «mi metti anche **chi l'ha aperto**?». Il nome sta in \`employee\`. Diventano tre tabelle, due join e due \`on\`, e guardando la query viene un dubbio: la terza, a che cosa si unisce?`,
    blocks: [
      { type: "text", ref: "three", title: "Una tabella in più, una on in più", body: `La regola è sempre quella: ogni tabella nuova arriva con il suo tipo di join e la sua \`on\`.

Se le tabelle sono scritte nell'ordine conto, cliente, dipendente, sembra che \`employee\` venga unita a \`customer\`. Non è così, e si vede cambiando l'ordine: **le righe non cambiano**.` },
      { type: "scene", id: "valanga", title: "Giù per la discesa", intro: "Segui i passi, poi cambia l'ordine delle tabelle.", caption: "Il foglio mostra solo le cinque righe che arrivano in fondo. I tre ordini sono quelli del libro." },
      { type: "text", title: "Perché proprio la neve", body: `Le prime due tabelle mettono in moto la palla. Ogni altra si attacca a quello che c'è già, cioè al **risultato intermedio**, che scendendo raccoglie sempre più colonne. Quindi \`employee\` non si unisce a \`customer\`, e a rigore nemmeno ad \`account\`: si unisce a quello che è uscito dal primo join.

L'immagine è dell'autore, che scriveva il capitolo durante un inverno del New England con quasi tre metri di neve.` },
      { type: "check", id: "c-valanga", q: "Vuoi aggiungere anche il **nome della filiale** in cui è stato aperto il conto (`account.open_branch_id`). Che cosa scrivi in più?", answer: 2, options: [
        ["Un'altra `on` sull'ultimo join", "Una `on` da sola non porta tabelle. Il nome sta in `branch`, che va nominata."],
        ["`branch b` in `where`", "In `where` vanno le condizioni. Le tabelle stanno in `from`."],
        ["`INNER JOIN branch b ON a.open_branch_id = b.branch_id`", "La quarta tabella, con il suo join e la sua condizione. `a` è già nella palla, anche se `account` non è l'ultima."]] },
    ],
    recap: ["Ogni tabella in più porta il suo join e la sua `on`.", "Si unisce al risultato intermedio, non all'ultima tabella scritta."],
    words: [["Risultato intermedio (intermediate result set)", "Le righe ottenute dai join fatti fin lì."]],
  },
  {
    id: "ordine", n: "8", part: T3, title: "Chi comincia lo decide il server", subtitle: "L'ordine delle tabelle conta?", pages: "90",
    open: `Tre ordini, lo stesso risultato. Resta un sospetto: magari le righe sono uguali, ma una versione **va più veloce** delle altre? Sarebbe logico partire dalla tabella giusta, e lo è davvero. Solo che non è compito tuo: qui vediamo di chi è, e che cosa guarda per decidere.`,
    blocks: [
      { type: "text", ref: "three", title: "Tu dici che cosa, lui decide come", body: `SQL è un linguaggio **non procedurale**: descrivi che cosa vuoi e quali tabelle servono, non i passi per arrivarci. Quelli li sceglie il server.

Con le statistiche che tiene sulle tabelle, ne prende una come punto di partenza, la **tabella di partenza** (*driving table*). Poi decide in che ordine aggiungere le altre. L'ordine in cui le scrivi in \`from\` non conta.` },
      { type: "scene", id: "partenza", title: "Tre strade per le stesse cinque righe", intro: "Scegli da dove si parte.", caption: "Un modello semplice: contiamo le righe che restano in mano dopo ogni passo. Un server vero considera anche gli indici e il disco." },
      { type: "text", title: "Se vuoi decidere tu", body: `Si può imporre un ordine, quando sei convinto che il server sbagli. In MySQL scrivi \`SELECT STRAIGHT_JOIN\`, e le tabelle vengono unite come le hai messe in \`from\`. SQL Server ha \`FORCE ORDER\`, Oracle i suggerimenti \`ORDERED\` e \`LEADING\`. Sono casi rari: di solito ha ragione lui.` },
      { type: "today", body: "In PostgreSQL non c'è una parola da mettere nella query, ma un'impostazione: con [`SET join_collapse_limit = 1`](https://www.postgresql.org/docs/current/explicit-joins.html) i join si fanno nell'ordine in cui li scrivi. Per vedere che strada ha scelto il server basta `EXPLAIN` davanti alla query." },
      { type: "check", id: "c-ordine", q: "Un collega riordina le tabelle in `from` «per renderla più veloce». Che cosa gli dici?", answer: 0, options: [
        ["Che il server sceglie l'ordine da sé, e di guardare `EXPLAIN`", "Se la query è lenta, il motivo sta quasi sempre altrove: spesso manca un indice."],
        ["Che va messa per prima la più piccola", "È quello che di solito fa il server, senza che tu sposti niente. E «piccola» vuol dire dopo i filtri."],
        ["Che così cambiano le righe del risultato", "No: con gli inner join il risultato è lo stesso in qualunque ordine."]] },
    ],
    recap: ["L'ordine delle tabelle in `from` non cambia il risultato di un inner join, e di solito nemmeno la velocità.", "Il punto di partenza lo sceglie il server, con le sue statistiche."],
    words: [["Non procedurale (nonprocedural)", "Un linguaggio in cui dici che cosa vuoi, non come ottenerlo."], ["Tabella di partenza (driving table)", "Quella da cui il server comincia i join."], ["Straight_join", "In MySQL, obbliga a unire le tabelle nell'ordine in cui sono scritte."]],
  },
];
