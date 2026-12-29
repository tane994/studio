// «Query Mechanics», «Query Clauses», «The select Clause»
import { useState } from "react";
import { About, C, Code, Console, Stats, Stepper, Story, Tick, Toggle, Trace, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Glow, Label, Laptop, Scene, along } from "kit";
import { Check, Cross, Mill, Page, Sheet, Signpost, Slip, Tag, lay } from "objects";
import { Check3, INK, Mask, NameTag, Plug, Ports, Stamp, ports, Say } from "./draw.jsx";
import { BOOK, PSQL, ask, reply, sheet } from "./bank.js";

// ---- le tabelle che servono ------------------------------------------------------------------------------------------------------
const TABS = {
  employee: ["SELECT emp_id, fname, lname, title, dept_id FROM employee", { emp_id: "pk", dept_id: "fk" }, "Chi lavora in banca", "18 righe, una per dipendente. `dept_id` è una **chiave esterna**: il numero del reparto, da cercare in `department`. Ci sono anche la data di assunzione, `start_date`, e il capo, `superior_emp_id`."],
  department: ["SELECT dept_id, name FROM department", { dept_id: "pk" }, "I reparti", "Tre righe in tutto. È la tabella più piccola, e il libro comincia da qui."],
  customer: ["SELECT cust_id, fed_id, cust_type_cd, city FROM customer", { cust_id: "pk" }, "I clienti", "13 righe: nove persone (`I`, individual) e quattro aziende (`B`, business). `fed_id` è il codice fiscale, e ha due forme diverse."],
  account: ["SELECT account_id, product_cd, cust_id, open_emp_id, avail_balance FROM account", { account_id: "pk", cust_id: "fk", open_emp_id: "fk" }, "I conti", "24 righe. Ogni conto dice di che tipo è (`CHK` conto corrente, `SAV` risparmio…), di quale cliente, chi l'ha aperto e quanto c'è dentro."],
};
function Tables() {
  const [t, setT] = useState("employee"), [sql, keys, title, text] = TABS[t], s = sheet(sql, t, keys);
  return (
    <>
      <Toggle label="La tabella" value={t} onChange={setT} options={Object.keys(TABS).map((k) => [k, k])} />
      <Scene h={52 + s.rows.length * 19 + 20} label={`Il foglio della tabella ${t}, ${s.rows.length} righe`}>{(w, n) => { const a = n ? { ...s, cols: s.cols.slice(0, 4), rows: s.rows.map((r) => r.slice(0, 4)) } : s, q = lay({ ...a, rh: 19, pad: n ? 3 : 9, bare: n }); return <Sheet at={lay({ ...a, x: Math.max(2, (w - q.w) / 2), y: 8, rh: 19, pad: n ? 3 : 9, bare: n })} color={INK[t]} />; }}</Scene>
      <About title={title} text={text} h={84} />
    </>
  );
}

// ---- la connessione: un cavo, un numero ---------------------------------------------------------------------------------------------
const WELCOME = "Welcome to the MySQL monitor.  Commands end with ; or \\g.\nYour MySQL connection id is 11";
const CALL = [
  ["Il server è acceso. Qualcuno è già collegato, sulla presa 9. Tu hai aperto il terminale, ma **non sei ancora attaccato a niente**.", [{ ask: "" }], "bash"],
  ["Ti presenti: nome utente e password. Se il server fosse su un'altra macchina, daresti anche il nome dell'host.", [{ ask: "mysql -u lrngsql -p bank" }, { out: "Enter password: ********" }], "bash"],
  ["Il server controlla, e ti assegna una **connessione**. La tua è la numero **11**, e te lo dice nel saluto.", [{ out: WELCOME }]],
  ["Tutte le query che scrivi passano da lì, una dopo l'altra. La connessione la tiene il programma che l'ha chiesta, qui il terminale.", [{ ask: "SELECT name FROM department;" }, { out: "3 rows in set (0.00 sec)" }]],
  ["Una query scritta male gira da ore. Chi amministra il database vede che viene dalla **11**, e sa quale cavo guardare. Per questo il libro consiglia di segnarsi il numero.", [{ ask: "SELECT … -- da tre ore" }]],
  ["Scrivi `quit`. Il cavo si stacca e la presa torna libera. Succede anche se è il server a spegnersi.", [{ ask: "quit" }, { out: "Bye" }]],
];
function Connect() {
  return (
    <Story frames={CALL.map((c) => c[0])} ms={1000}>
      {(t, i) => {
        const on = t > 1.5 && t < 4.6, busy = i === 4;
        return (
          <>
            <Scene h={250} floor={222} label={on ? "Il tuo computer è attaccato alla presa 11 del server" : "Il tuo computer non è attaccato al server"}>
              {(w, n) => {
                const list = n ? [9, 10, 11, 12] : [9, 10, 11, 12, 13, 14, 15, 16], p = ports({ x: w - (n ? 148 : 280), y: 26, cols: n ? 2 : 4, list }), to = p.at(11), a = [n ? 84 : 148, 176], f = on ? 1 : i === 2 ? ease(clamp((t - 1) * 2)) : i === 5 ? 1 - ease(clamp((t - 4) * 1.6)) : 0, end = [lerp(a[0] + (n ? 30 : 70), to[0], f), lerp(206, to[1] - 2, f)];
                const col = busy ? C.bad : C.client, wire = f === 1 ? [a, [a[0] + 46, 208], [to[0] - 29, 208], [to[0] - 29, end[1]], end] : [a, [lerp(a[0] + 30, (a[0] + to[0]) / 2, f), 210], end], go = i === 3 && t < 3 ? t - 2 : null, m = go !== null && along([a, to], go < 0.5 ? go * 2 : 2 - go * 2, 0);
                return (
                  <>
                    <Ports at={p} used={{ 9: C.cache, ...(f > 0.9 ? { 11: col } : {}) }} hot={busy ? 11 : f > 0.9 && f <= 1 && i === 2 ? 11 : undefined} /><Plug x={p.at(9)[0]} y={p.at(9)[1] - 2} color={C.cache} />
                    <Cable points={wire} bend={18} color={col} w={5} lit={busy} /><Laptop x={a[0]} y={222} w={n ? 120 : 176} color={col}>{(sw, sh) => <rect width={sw} height={sh} fill="#0b1c14" />}</Laptop><Plug x={end[0]} y={end[1]} color={col} />
                    {m && <Page x={m[0]} y={m[1]} w={54} h={26} lines={[]} />}<Label x={a[0]} y={242}>tu</Label>
                    {i === 1 && <Label x={a[0]} y={92} bold color="#fff">lrngsql, ••••••</Label>}{busy && <Label x={n ? a[0] : (a[0] + to[0]) / 2} y={n ? 92 : 238} bold color="#fca5a5">3 ore</Label>}
                  </>
                );
              }}
            </Scene>
            <Console {...(CALL[i][2] ? { title: "terminale", prompt: "$", lang: "sh" } : BOOK)} lines={CALL[i][1]} min={3} />
          </>
        );
      }}
    </Story>
  );
}

// ---- i tre controlli --------------------------------------------------------------------------------------------------------------------
export const TRY = {
  buona: ["SELECT fname\nFROM employee;", "Tutto a posto", ["ok", "ok", "ok"], null, "Passa i tre controlli e arriva all'**ottimizzatore**, che sceglie come eseguirla."],
  cancella: ["DELETE FROM employee\nWHERE emp_id = 7;", "Vuole cancellare", ["no", null, null], "ERROR:  permission denied for table employee", "Questo utente può leggere `employee`, ma non cancellare: gli manca il permesso di eseguire **quell'istruzione**."],
  conti: ["SELECT avail_balance\nFROM account;", "Dati riservati", ["ok", "no", null], "ERROR:  permission denied for table account", "Le `SELECT` le può fare. Ma non su `account`: gli manca il permesso di vedere **quei dati**."],
  sbagliata: ["SELCT fname\nFROM employee;", "Un errore di battitura", ["ok", "ok", "no"], "ERROR:  syntax error at or near \"SELCT\"\nLINE 1: SELCT fname\n        ^", "`SELCT` non è una parola di SQL. Il server non prova a indovinare: dice dove si è fermato."],
};
function Checks() {
  const [k, setK] = useState("buona"), [sql, , st, err, say] = TRY[k], stop = st.includes("no") ? st.indexOf("no") + 1 : 4, s = useStepper(stop, { ms: 750 });
  return (
    <>
      <Toggle label="La richiesta" value={k} onChange={(v) => { setK(v); s.restart(); }} options={Object.entries(TRY).map(([id, a]) => [id, a[1]])} />
      <Scene h={(w) => (w < 700 ? 330 : 250)} floor={(224)} label={stop === 4 ? "La query passa i tre controlli" : `La query si ferma al controllo ${stop}`}>
        {(w) => {
          const n = w < 700, X = n ? [w * 0.17, w * 0.5, w * 0.83] : [w * 0.24, w * 0.47, w * 0.7], cw = n ? w * 0.29 : 150, sign = n ? ["Istruzione?", "Dati?", "Sintassi?"] : ["Puoi farlo?", "Puoi vederli?", "Sintassi?"], px = s.t < 1 ? lerp(n ? 30 : 60, X[0], s.t) : s.t >= 3 ? lerp(X[2], w - (n ? 40 : 90), clamp(s.t - 3)) : lerp(X[s.step - 1], X[Math.min(2, s.step)], s.t - s.step);
          return (
            <>
              {X.map((x, i) => <g key={i}><Check3 x={x} y={220} w={cw} sign={sign[i]} state={s.t >= i + 1 ? st[i] : undefined} shirt={["#7c5cc4", "#2f7d5d", "#58a6ff"][i]} hair={["#4a2f1d", "#2b1d12", "#cfd6de"][i]} skin={["#e8b58f", "#b98058", "#e2b08a"][i]} />{s.t >= i + 1 && st[i] && <Stamp x={x + cw * 0.3} y={76} ok={st[i] === "ok"} />}</g>)}
              <Page x={px} y={n ? 276 : 34} w={n ? 64 : 84} h={n ? 44 : 50} lines={["SQL"]} color={err && s.t >= stop ? C.bad : C.client} />
              {!n && <Label x={w - 70} y={150} bold color={k === "buona" && s.t >= 4 ? C.ok : "#9aa5b1"}>all'ottimizzatore</Label>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Console {...PSQL} title="psql, l'utente «lettore»" prompt="bank=>" lines={s.t >= stop ? [{ ask: sql }, err ? { err } : { out: " fname\n---------\n Michael\n …" }] : [{ ask: sql }]} min={6} />
      <About title={err ? "Fermata" : "Passa"} text={say} h={58} />
    </>
  );
}

// ---- l'ottimizzatore: due strade ----------------------------------------------------------------------------------------------------------
export const COST = { 18: { intera: 1.23, indice: 8.15 }, 100000: { intera: 1826, indice: 8.31 } };              // misurati con EXPLAIN su PostgreSQL 16
export const best = (n) => (COST[n].intera < COST[n].indice ? "intera" : "indice");
function Plans() {
  const [n, setN] = useState(18), c = COST[n], p = best(n);
  return (
    <>
      <Toggle label="Righe nella tabella" value={n} onChange={setN} options={[[18, "18", "i dipendenti della banca"], [100000, "100.000", "una tabella di prova"]]} />
      <Code lang="sql" text="SELECT * FROM employee WHERE emp_id = 7;" label="La query" />
      <Scene h={260} floor={236} label={`L'ottimizzatore sceglie ${p === "intera" ? "di leggere tutta la tabella" : "l'indice"}`}>{(w, k) => <><Signpost x={w * (k ? 0.5 : 0.5)} y={236} h={216} w={k ? 200 : 230} signs={[{ name: "tutta la tabella", cost: `costo ${num(c.intera, c.intera < 100 ? 2 : 0)}` }, { name: "l'indice", cost: `costo ${num(c.indice, 2)}` }]} pick={p === "intera" ? 0 : 1} /></>}</Scene>
      <Say>La query è la stessa. Con 18 righe conviene leggerle tutte, con centomila no: il **piano** cambia con i dati, e tu non hai cambiato una parola.</Say>
    </>
  );
}

// ---- il risultato è un'altra tabella ---------------------------------------------------------------------------------------------------------
const FIND = { Bkadfl: "Bkadfl", Tucker: "Tucker", tutti: null };
export const boxed = (cols, rows) => { const W = cols.map((c, i) => Math.max(c.length, ...rows.map((r) => r[i].length))), bar = `+${W.map((x) => "-".repeat(x + 2)).join("+")}+`, line = (r) => `|${r.map((v, i) => ` ${v.padEnd(W[i])} `).join("|")}|`; return [bar, line(cols), bar, ...rows.map(line), bar].join("\n"); };
function Answer() {
  const [k, setK] = useState("Bkadfl"), [who, setWho] = useState("mysql"), name = FIND[k], sql = `SELECT emp_id, fname, lname\nFROM employee${name ? `\nWHERE lname = '${name}'` : ""};`, a = ask(sql), full = a.rows.length;
  const r = a.rows, few = full > 4 ? [...r.slice(0, 3), ["…", "…", "…"]] : r;
  return (
    <>
      <Toggle label="Il cognome che cerchi" value={k} onChange={setK} options={[["Bkadfl", "Bkadfl"], ["Tucker", "Tucker"], ["tutti", "nessuna condizione"]]} />
      <Toggle label="Il programma" value={who} onChange={setWho} options={[["mysql", "mysql", "quello del libro"], ["psql", "psql", "PostgreSQL"]]} />
      <Scene h={174} label={`Il risultato ha 3 colonne e ${full} righe`}>{(w) => { const d = { name: "risultato", cols: a.cols.map((c) => ({ name: c })), rows: few.length ? few : [], w: 280 }, at = lay({ ...d, x: (w - 280) / 2, y: 14 }); return <><Sheet at={at} color={INK.out} />{!full && <><rect x={at.x} y={at.end + 6} width={at.w} height={50} rx={3} fill="none" stroke="#566274" strokeDasharray="6 5" /><Label x={w / 2} y={at.end + 36}>le colonne ci sono, le righe no</Label></>}</>; }}</Scene>
      <Console {...(who === "mysql" ? BOOK : PSQL)} lines={[{ ask: sql }, { out: who === "mysql" ? (full ? `${boxed(a.cols, few)}\n${full} ${full === 1 ? "row" : "rows"} in set (0.00 sec)` : "Empty set (0.00 sec)") : full > 4 ? `${ask(sql.replace(";", " LIMIT 3;")).text.replace(/\n\(3 rows\)/, "")}\n …\n(${full} rows)` : a.text }]} min={12} />
    </>
  );
}

// ---- l'ordine in cui il server lavora -----------------------------------------------------------------------------------------------------------
const Q6 = ["SELECT lname, start_date", "FROM employee", "WHERE title = 'Teller'", "ORDER BY lname;"];
const STEP = [
  { sql: null, on: null, say: "La query è arrivata. Sulla carta comincia da `SELECT`, ma il server **non comincia da lì**." },
  { sql: "SELECT lname, title, start_date FROM employee", on: 1, name: "from", say: "**From**: prende la tabella. Sul tavolo ci sono tutte le righe e tutte le colonne (qui ne vedi tre)." },
  { sql: "SELECT lname, title, start_date FROM employee WHERE title = 'Teller'", on: 2, name: "where", say: "**Where**: butta le righe che non servono. Restano i nove cassieri." },
  { sql: "SELECT lname, start_date FROM employee WHERE title = 'Teller'", on: 0, name: "select", say: "**Select**: solo adesso sceglie le colonne. `title` è servita per filtrare, e qui sparisce." },
  { sql: "SELECT lname, start_date FROM employee WHERE title = 'Teller' ORDER BY lname", on: 3, name: "order by", say: "**Order by**: mette in fila le righe finali. È sempre l'ultima a passare." },
];
function Clauses() {
  return (
    <Story frames={STEP.map((x) => x.say)} ms={900}>
      {(t, i) => {
        const x = STEP[i], a = x.sql && sheet(x.sql, "sul tavolo");
        return (
          <>
            <Code lang="sql" text={Q6.join("\n")} on={x.on === null ? [] : [x.on]} label="La query, con la clausola al lavoro" />
            <Scene h={(w) => (w < 620 ? 500 : 392)} label={`Passo ${i}: ${a ? `${a.rows.length} righe e ${a.cols.length} colonne` : "niente sul tavolo"}`}>
              {(w) => {
                const n = w < 620, y0 = n ? 122 : 12, S = a && lay({ ...a, x: 0, rh: 17.6, pad: n ? 4 : 8 }), at = a && lay({ ...a, x: n ? (w - S.w) / 2 : 330 + (w - 330 - S.w) / 2, y: y0, rh: 17.6, pad: n ? 4 : 8 });
                return (
                  <>
                    {["from", "where", "select", "order by"].map((m, j) => { const on = i === j + 1, done = i > j + 1; return n ? <g key={m}><Mill x={w * (0.14 + j * 0.24)} y={60} w={78} h={52} lines={[m]} on={on} spin={on ? t * 200 : 0} /></g> : <g key={m} opacity={done ? 0.55 : 1}><Mill x={i ? 170 : 170} y={62 + j * 86} w={180} h={50} lines={[m]} on={on} spin={on ? t * 200 : 0} /><Label x={56} y={67 + j * 86} bold color={on ? "#fff" : "#9aa5b1"}>{j + 1}</Label></g>; })}
                    {at ? <Sheet at={at} color={i > 2 ? INK.out : INK.employee} /> : <Label x={n ? w / 2 : 330 + (w - 330) / 2} y={n ? 260 : 190}>il tavolo è vuoto</Label>}
                  </>
                );
              }}
            </Scene>
            <Stats items={[[a ? num(a.rows.length) : "0", "righe sul tavolo"], [a ? (i < 3 ? "9" : num(a.cols.length)) : "0", "colonne disponibili"]]} />
          </>
        );
      }}
    </Story>
  );
}

// ---- select è una mascherina ------------------------------------------------------------------------------------------------------------------------
const MCOL = { department: ["dept_id", "name"], branch: ["branch_id", "name", "city", "state"] };
function Masked() {
  const [t, setT] = useState("department"), [pick, setPick] = useState(["name"]), names = MCOL[t], cols = names.filter((c) => pick.includes(c)), all = cols.length === names.length, list = cols.length ? cols.join(", ") : "", sql = `SELECT ${list}\nFROM ${t};`;
  const flip = (c) => setPick((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));
  return (
    <>
      <Toggle label="La tabella" value={t} onChange={(v) => { setT(v); setPick(["name"]); }} options={[["department", "department", "quella del libro"], ["branch", "branch", "le filiali"]]} />
      <div className="controls" role="group" aria-label="Le colonne da mostrare">{names.map((c) => <Tick key={c} checked={pick.includes(c)} onChange={() => flip(c)}>{c}</Tick>)}</div>
      <Scene h={190} label={`La mascherina lascia vedere ${cols.length} colonne su ${names.length}`}>{(w, n) => { const d = { ...sheet(`SELECT ${names.join(", ")} FROM ${t}`, t, { dept_id: "pk", branch_id: "pk" }), pad: n && t === "branch" ? 2 : 14, rh: 24, bare: n }, q = lay(d), at = lay({ ...d, x: Math.max(13, (w - q.w) / 2), y: 18 }); return <><Sheet at={at} color={INK.department} /><Mask at={at} open={cols.map((c) => names.indexOf(c))} /></>; }}</Scene>
      {cols.length ? <Console {...PSQL} lines={[{ ask: sql }, reply(sql)]} min={9} /> : <Console {...PSQL} lines={[{ ask: `SELECT … FROM ${t};` }, { out: "scegli almeno una colonna" }]} min={9} />}
      <Say>{all ? "Tutte le colonne, scritte una per una: il risultato è lo stesso di `SELECT *`." : `Il foglio dietro la mascherina è intero. ${cols.length ? "Hai deciso tu che cosa se ne vede." : ""}`}</Say>
    </>
  );
}

// ---- quattro cose che stanno in una select -------------------------------------------------------------------------------------------------------------
const WHO = [1, 7, 18], PIECE = [["emp_id", "Una colonna", "Il valore viene dal foglio, così com'è."], ["'ACTIVE'", "Un letterale", "Un testo scritto da te. Non viene da nessuna tabella, ed è **uguale su ogni riga**."], ["emp_id * 3.14159", "Un'espressione", "Un conto fatto riga per riga, con il valore di quella riga. Moltiplicare un codice per pi greco non serve a niente: è solo l'esempio del libro."], ["UPPER(lname)", "Una funzione", "Il server ha già pronte tante funzioni. Questa riceve un testo e lo restituisce in maiuscolo. In elenco possono starci anche quelle scritte da te."]];
function Pieces() {
  const [who, setWho] = useState(7), [k, setK] = useState(2), sql = `SELECT emp_id, 'ACTIVE', emp_id * 3.14159, UPPER(lname) FROM employee WHERE emp_id = ${who}`, out = ask(sql).rows[0], row = ask(`SELECT emp_id, lname FROM employee WHERE emp_id = ${who}`).rows[0];
  return (
    <>
      <Toggle label="La riga" value={who} onChange={setWho} options={WHO.map((e) => [e, `emp_id ${e}`])} />
      <Code lang="sql" text={`SELECT emp_id,\n  'ACTIVE',\n  emp_id * 3.14159,\n  UPPER(lname)\nFROM employee;`} on={[k]} choose={(i) => i < 4 && setK(i)} label="Quattro pezzi nella select: toccane uno" />
      <Scene h={(w, n) => (n ? 316 : 258)} label={`Dalla riga ${who}, il pezzo ${PIECE[k][0]} dà ${out[k]}`}>
        {(w, n) => {
          const at = lay({ name: "employee", cols: [{ name: "emp_id", key: "pk" }, { name: "lname" }], rows: [row], x: n ? (w - 180) / 2 : 20, y: 14, w: 180 }), used = [[0], [], [0], [1]][k], mx = w * (n ? 0.5 : 0.52), my = n ? 150 : 96, d = { name: "risultato", cols: ["emp_id", "?", "?", n ? "?" : "upper"].map((name) => ({ name })), rows: [out], pad: n ? 4 : 12 }, q = lay(d), r = lay({ ...d, x: (w - q.w) / 2, y: n ? 226 : 172 });
          const a = used.length ? at.cell(0, used[0]) : null, b = r.cell(0, k);
          return <>{a && <Cable points={[[a[0], a[1]], [mx - (n ? 0 : 88), my]]} color={C.client} w={3} />}<Cable points={[[mx, my], [b[0], b[1]]]} color={C.server} w={3} /><Sheet at={at} color={INK.employee} cell={(i, c) => used.includes(c) && C.client} /><Mill x={mx} y={my} w={n ? 200 : 190} h={56} lines={[PIECE[k][0]]} on spin={who * 20} />{!used.length && <Label x={mx} y={my + (n ? 48 : -58)} color="#9aa5b1">dal foglio non entra niente</Label>}<Sheet at={r} color={INK.out} cell={(i, c) => c === k && C.server} /></>;
        }}
      </Scene>
      <About title={PIECE[k][1]} text={PIECE[k][2]} h={84} />
    </>
  );
}
const NOFROM = { libro: [BOOK, "SELECT VERSION(),\n  USER(),\n  DATABASE();", "+-----------------------+-------------------+------------+\n| version()             | user()            | database() |\n+-----------------------+-------------------+------------+\n| 6.0.3-alpha-community | lrngsql@localhost | bank       |\n+-----------------------+-------------------+------------+\n1 row in set (0.05 sec)"], pg: [PSQL, "SELECT current_setting('server_version') AS version,\n  current_user,\n  current_database();", " version | current_user | current_database\n---------+--------------+------------------\n 16.16   | lrngsql      | bank\n(1 row)"] };
function NoFrom() {
  const [k, setK] = useState("libro"), [who, sql, out] = NOFROM[k];
  return (
    <>
      <Toggle value={k} onChange={setK} options={[["libro", "MySQL", "come nel libro"], ["pg", "PostgreSQL"]]} />
      <Scene h={150} label="Una macchina che dà un risultato senza ricevere nessuna tabella">{(w, n) => <><rect x={w * 0.2 - 60} y={30} width={120} height={82} rx={3} fill="none" stroke="#566274" strokeDasharray="6 5" /><Label x={w * 0.2} y={75}>nessuna tabella</Label><Mill x={w * 0.52} y={74} w={n ? 100 : 130} h={64} lines={["funzioni"]} on spin={k === "pg" ? 60 : 0} /><Slip x={w * 0.82} y={74} w={n ? 96 : 130} h={44} title="1 riga" sub="3 valori" color={C.server} on pin={false} /></>}</Scene>
      <Console {...who} lines={[{ ask: sql }, { out }]} min={9} />
    </>
  );
}

// ---- gli alias delle colonne -------------------------------------------------------------------------------------------------------------------------------
const RAW = ["emp_id", "'ACTIVE'", "emp_id * 3.14159", "UPPER(lname)"], NEW = ["", "status", "empid_x_pi", "last_name_upper"];
const head = { mysql: ["emp_id", "ACTIVE", "emp_id * 3.14159", "UPPER(lname)"], pg: ["emp_id", "?column?", "?column?", "upper"] };
function Alias() {
  const [m, setM] = useState("senza"), [who, setWho] = useState("pg"), as = m === "as" ? " AS" : "", sql = `SELECT ${RAW.map((r, i) => (i && m !== "senza" ? `  ${r}${as} ${NEW[i]}` : i ? `  ${r}` : r)).join(",\n")}\nFROM employee;`, cols = m === "senza" ? head[who] : ["emp_id", ...NEW.slice(1)], rows = ask(`SELECT ${RAW.join(", ")} FROM employee WHERE emp_id < 4`).rows;
  return (
    <>
      <Toggle label="Le etichette" value={m} onChange={setM} options={[["senza", "Nessuna"], ["alias", "Alias"], ["as", "Alias con as"]]} />
      <Toggle label="Il server" value={who} onChange={setWho} options={[["pg", "PostgreSQL"], ["mysql", "MySQL", "come nel libro"]]} />
      <Code lang="sql" text={sql} on={m === "senza" ? [] : [1, 2, 3]} label="La query" />
      <Scene h={190} min={600} label={`Le colonne si chiamano ${cols.join(", ")}`}>{(w) => { const q = lay({ cols: cols.map((name) => ({ name })), rows, pad: 13 }), at = lay({ cols: cols.map((name) => ({ name })), rows, pad: 13, x: Math.max(8, (w - q.w) / 2), y: 78 }); return <><Sheet at={at} color={m === "senza" ? C.idle : C.server} />{m !== "senza" && [1, 2, 3].map((i) => <NameTag key={i} x={at.X[i] + at.W[i] / 2 - (NEW[i].length * 8.4 + 30) / 2 + 12} y={i % 2 ? 22 : 54} text={NEW[i]} color={C.server} />)}{m === "senza" && <Label x={w / 2} y={50}>{who === "pg" ? "due colonne con lo stesso nome, che non è un nome" : "l'espressione intera come titolo"}</Label>}</>; }}</Scene>
    </>
  );
}

// ---- i doppioni -------------------------------------------------------------------------------------------------------------------------------------------------
const IDS = () => ask("SELECT cust_id FROM account ORDER BY account_id").rows.map((r) => r[0]);
export const kept = (ids, distinct) => (distinct ? ids.filter((v, i) => ids.indexOf(v) === i) : ids);
function Doubles() {
  const [d, setD] = useState(true), ids = IDS(), s = useStepper(ids.length, { ms: 170 }), step = s.step, seen = {};
  const cards = ids.map((v, i) => { const k = (seen[v] = (seen[v] ?? -1) + 1); return { v, i, k, drop: d && k > 0 }; }), done = cards.filter((c) => c.i < step), out = done.filter((c) => !c.drop).length;
  return (
    <>
      <Toggle value={d} onChange={(v) => { setD(v); s.restart(); }} options={[[false, "SELECT cust_id", "tutte le righe"], [true, "SELECT DISTINCT cust_id", "una per cliente"]]} />
      <Scene h={(w, n) => (n ? 300 : 236)} label={`${out} righe nel risultato`}>
        {(w, n) => {
          const per = n ? 7 : 13, dx = (w - 16) / per, W = Math.min(56, dx - 6), pos = (v, k) => { const j = +v - 1; return [8 + dx * ((j % per) + 0.5), (n ? 122 : 196) + Math.floor(j / per) * 128 - k * 30]; };
          return <>{Array.from({ length: 13 }, (_, j) => { const [x, y] = pos(j + 1, 0); return <rect key={j} x={x - W / 2 - 2} y={y - 15} width={W + 4} height={30} rx={3} fill="none" stroke="#39434f" strokeDasharray="4 4" />; })}{cards.map((c) => { if (c.i > step) return null; const f = c.i < step ? 1 : s.t - step, [x, y] = pos(c.v, c.k); if (c.i === step && !f) return null; return <Slip key={c.i} x={lerp(w / 2, x, ease(f))} y={lerp(16, y, ease(f))} w={W} h={28} title={c.v} color={INK.account} pin={false} dim={c.drop && f >= 1} on={c.i === step - 1 && !c.drop && step < ids.length} />; })}{done.filter((c) => c.drop).map((c) => { const [x, y] = pos(c.v, c.k); return <Cross key={c.i} x={x} y={y} r={7} />; })}</>;
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[num(step), "conti letti", INK.account], [num(out), "righe nel risultato"], [num(done.length - out), "doppioni scartati", C.bad]]} />
    </>
  );
}

export const scenes = { tavoli: Tables, presa: Connect, timbri: Checks, strade: Plans, risultato: Answer, stazioni: Clauses, mascherina: Masked, pezzi: Pieces, senza: NoFrom, etichette: Alias, doppioni: Doubles };
const n = (q) => ask(q).rows.length;
export const checks = [
  { name: "libro, p. 43: 18 dipendenti; p. 42: Bkadfl non c'è", got: () => [n("SELECT fname, lname FROM employee"), n("SELECT emp_id FROM employee WHERE lname = 'Bkadfl'")], want: [18, 0] },
  { name: "libro, p. 44: i tre reparti", got: () => ask("SELECT * FROM department").rows, want: [["1", "Operations"], ["2", "Loans"], ["3", "Administration"]] },
  { name: "libro, p. 45: l'ultima riga con i quattro pezzi", got: () => ask("SELECT emp_id, 'ACTIVE', emp_id * 3.14159, UPPER(lname) FROM employee").rows[17], want: ["18", "ACTIVE", "56.54862", "TULMAN"] },
  { name: "libro, p. 47-48: 24 righe, 13 senza doppioni", got: () => [kept(IDS(), false).length, kept(IDS(), true).length, n("SELECT DISTINCT cust_id FROM account")], want: [24, 13, 13] },
  { name: "nove cassieri", got: () => n("SELECT lname FROM employee WHERE title = 'Teller'"), want: 9 },
  { name: "costi: 18 righe tutta la tabella, 100.000 indice", got: () => [best(18), best(100000)], want: ["intera", "indice"] },
];

const M = "Come lavora una query", S = "La clausola select";
export const lessons = [
  {
    id: "inizio", n: "", part: M, title: "Prima di cominciare", subtitle: "Che cosa sai già, e le tabelle che useremo", pages: "41",
    open: `Nei primi due capitoli hai già visto qualche \`select\`, quasi di passaggio. Bastava a trovare William e a controllare che un insert fosse andato bene. Ma una \`select\` ha **sei parti**, e finora ne hai usate tre senza sapere bene chi fa che cosa. In questo capitolo le smontiamo una alla volta, sui dati della banca del libro.`,
    blocks: [
      { type: "text", ref: "intro", title: "Le parole che diamo per note", body: `• **Riga** e **colonna**: una persona, e una cosa che sappiamo di ogni persona.
• **Chiave primaria**: la colonna che distingue ogni riga dalle altre. Nei fogli ha la chiave piena.
• **Chiave esterna**: un numero che rimanda a una riga di un'altra tabella. Ha la chiave vuota.
• **Risultato** (*result set*): quello che torna da una query. Anche lui ha righe e colonne.` },
      { type: "scene", id: "tavoli", title: "Quattro tabelle della banca", intro: "Sceglile una alla volta: torneranno in tutte le figure.", caption: "Sono i dati del libro. Le tabelle vere hanno qualche colonna in più." },
      { type: "check", id: "c-inizio", q: "In `account` il numero 10 compare tante volte nella colonna `open_emp_id`. È un errore?", answer: 1, options: [
        ["Sì, un numero di dipendente deve essere unico", "Deve esserlo in `employee`, dove è la chiave primaria. Qui è solo un rimando."],
        ["No: la stessa persona ha aperto più conti", "È una chiave esterna. Paula Roberts, la numero 10, ha aperto diversi conti, e ogni conto porta il suo numero."],
        ["Sì, i conti si sono mescolati", "Ogni conto ha il suo `account_id`, e quello non si ripete mai."]] },
    ],
    recap: ["Una `select` ha sei parti, e questo capitolo le presenta tutte.", "La banca ha 18 dipendenti, 3 reparti, 13 clienti e 24 conti."],
    words: [["Risultato (result set)", "La tabella che una query restituisce."]],
  },
  {
    id: "connessione", n: "1", part: M, title: "Un cavo con un numero", subtitle: "Che cos'è una connessione", pages: "41",
    open: `Scrivi una query, premi Invio, arriva la risposta. Ma il server risponde a tante persone insieme: **come fa a sapere che quella risposta è per te?** Prima di qualsiasi query succede una cosa sola, all'inizio, quando dai nome utente e password. Il server ti dà una connessione. È una parola che ritroverai in ogni errore di produzione.`,
    blocks: [
      { type: "text", ref: "mechanics", title: "Chi la chiede la tiene", body: `Se nome e password sono giusti, il server crea una **connessione** e la dà al programma che l'ha chiesta. Nel libro è il terminale \`mysql\`, nel tuo lavoro sarà quasi sempre il backend.

Resta aperta finché il programma la lascia, per esempio quando scrivi \`quit\`, oppure finché il server la chiude, perché viene spento. Ognuna ha un **identificativo di connessione**.` },
      { type: "scene", id: "presa", title: "Dalla password al saluto", intro: "Vai avanti un passo alla volta.", caption: "Il saluto è quello del libro. Le prese sono un disegno: il numero di connessioni ammesse si decide nella configurazione del server." },
      { type: "today", body: `Per sapere il tuo numero a connessione aperta: \`SELECT CONNECTION_ID();\` in MySQL, \`SELECT pg_backend_pid();\` in PostgreSQL. Con quel numero un amministratore può interrompere la query, con [\`KILL\`](https://dev.mysql.com/doc/refman/8.4/en/kill.html) nel primo e [\`pg_cancel_backend\`](https://www.postgresql.org/docs/current/functions-admin.html) nel secondo.` },
      { type: "work", body: "Aprire una connessione costa tempo, quindi un backend ne tiene un gruppo già aperto e lo riusa: è il *connection pool*. Quando leggi `too many clients already`, le prese sono finite. Spesso il motivo è una query lenta che ne tiene occupate troppe." },
      { type: "check", id: "c-conn", q: "Apri due terminali e fai login in tutti e due con lo stesso utente. Quante connessioni hai?", answer: 0, options: [
        ["Due, con due numeri diversi", "La connessione appartiene al programma che l'ha chiesta, non alla persona. Due programmi, due cavi."],
        ["Una, perché l'utente è lo stesso", "Il nome utente dice che cosa puoi fare. Non quanti cavi hai attaccato."],
        ["Una, e il secondo terminale aspetta", "Nessuno aspetta: ogni terminale ha la sua presa, finché ce ne sono di libere."]] },
    ],
    recap: ["Prima delle query c'è una connessione, che il server dà dopo aver controllato nome e password.", "Ogni connessione ha un numero: serve a ritrovare chi sta lanciando una query."],
    words: [["Connessione (database connection)", "Il canale fra un programma e il server, aperto con nome e password."], ["Identificativo di connessione (connection ID)", "Il numero che la distingue dalle altre."]],
  },
  {
    id: "controlli", n: "2", part: M, title: "Tre controlli, poi la strada", subtitle: "Che cosa succede prima dell'esecuzione", pages: "41–42",
    open: `La connessione c'è, e la tua query è arrivata al server. Non viene eseguita subito. Prima qualcuno guarda se **puoi** farla e se è scritta bene, poi qualcun altro decide **come** farla. Sapere in che punto si è fermata una query ti dice già metà della soluzione, quando qualcosa va storto.`,
    blocks: [
      { type: "text", ref: "mechanics", title: "Tre domande a ogni query", body: `Ogni volta, prima di eseguire, il server si chiede:

• hai il **permesso** di eseguire questa istruzione?
• hai il permesso di vedere **quei dati**?
• la **sintassi** è giusta?` },
      { type: "scene", id: "timbri", title: "Dove si ferma la query?", intro: "Cambia la richiesta. L'utente «lettore» può soltanto leggere, e solo `employee`.", caption: "I messaggi vengono da un PostgreSQL 16 con un utente fatto apposta. L'ordine dei tavoli è quello dell'elenco del libro: PostgreSQL in realtà guarda prima la sintassi." },
      { type: "text", title: "Chi sceglie la strada", body: `Se passa, la query va all'**ottimizzatore** (*query optimizer*). Il suo lavoro è trovare il modo più efficiente di eseguirla: guarda, per esempio, in che ordine unire le tabelle nominate in \`from\` e quali **indici** ci sono, cioè gli elenchi ordinati che permettono di trovare una riga senza leggerle tutte.

Quello che sceglie si chiama **piano di esecuzione** (*execution plan*), e il server segue quello.` },
      { type: "scene", id: "strade", title: "Due modi di trovare il dipendente 7", intro: "Cambia il numero di righe.", caption: "Costi stimati da `EXPLAIN` in PostgreSQL 16: sono unità del server, non secondi." },
      { type: "work", body: "Un piano si può leggere: basta scrivere `EXPLAIN` davanti alla query. È la prima cosa da fare davanti a una query lenta. Il libro rimanda a testi dedicati, e nel tuo percorso arriva con *SQL Performance Explained*." },
      { type: "check", id: "c-controlli", q: "Una query risponde `permission denied for table account`. Un collega ti dice di controllare le virgole. Ha ragione?", answer: 2, options: [
        ["Sì, prima di tutto si guarda la sintassi", "Con una virgola sbagliata il messaggio sarebbe `syntax error`, e direbbe anche dove."],
        ["Sì, un errore di sintassi può sembrare un permesso mancante", "I messaggi sono distinti, perché vengono da controlli diversi."],
        ["No: la query è scritta bene, è l'utente che non può vedere quella tabella", "Si risolve con un `GRANT` dato da chi amministra, oppure collegandosi con l'utente giusto."]] },
    ],
    recap: ["Prima di eseguire, il server controlla i permessi sull'istruzione, quelli sui dati e la sintassi.", "Poi l'ottimizzatore sceglie un piano di esecuzione."],
    words: [["Ottimizzatore (query optimizer)", "La parte del server che sceglie come eseguire una query."], ["Piano di esecuzione (execution plan)", "La strada scelta: quali tabelle, in che ordine, con quali indici."]],
  },
  {
    id: "risposta", n: "3", part: M, title: "Quello che torna è una tabella", subtitle: "Risultato, e risultato vuoto", pages: "42–43",
    open: `La query è stata eseguita, e al programma che l'ha chiesta torna il risultato. Nel capitolo 1 hai letto che è solo un'altra tabella. Qui conviene fermarsi un momento su un caso che confonde: **e se non trova niente?** Non è un errore, e il codice che scrivi deve sapere che cosa aspettarsi.`,
    blocks: [
      { type: "text", ref: "mechanics", title: "Righe, colonne, e una riga di conti", body: `Il terminale \`mysql\` disegna il risultato con \`+\`, \`-\` e \`|\`, mette i nomi delle colonne in alto e in fondo scrive quante righe sono: \`18 rows in set\`. Le cornici le aggiunge il programma. Il server ha mandato soltanto i valori.` },
      { type: "scene", id: "risultato", title: "Cercare un cognome che non c'è", intro: "Prova i tre casi, poi cambia programma.", caption: "Il libro cerca «Bkadfl» e chiede solo nomi e cognomi quando li vuole tutti; qui c'è anche `emp_id`." },
      { type: "text", title: "Vuoto non vuol dire sbagliato", body: `Con «Bkadfl» il terminale scrive \`Empty set\`. La domanda era giusta e la risposta è: **nessuno**. Il risultato ha ancora le sue colonne, e zero righe.` },
      { type: "work", body: "In JavaScript un risultato vuoto arriva come `rows = []`, senza eccezioni. Il guaio nasce alla riga dopo: `rows[0].fname` su un array vuoto. Decidi sempre che cosa fare quando la riga non c'è." },
      { type: "check", id: "c-risposta", q: "Un endpoint cerca un utente per email e la query torna zero righe. Che cosa sai di sicuro?", answer: 0, options: [
        ["Che nessuna riga rispetta la condizione", "È tutto quello che dice. Può darsi che l'utente non esista, o che la condizione sia scritta male: un accento, uno spazio, le maiuscole."],
        ["Che la query contiene un errore", "Un errore avrebbe un messaggio. Zero righe sono una risposta."],
        ["Che la tabella è vuota", "Può avere milioni di righe: nessuna va bene."]] },
    ],
    recap: ["Il risultato di una query è una tabella, con le sue righe e le sue colonne.", "Zero righe sono una risposta valida, non un errore."],
    words: [["Risultato vuoto (empty set)", "Un risultato con le colonne e senza righe."]],
  },
  {
    id: "clausole", n: "4", part: "Le clausole", title: "Sei clausole, e un ordine che inganna", subtitle: "Si scrivono in un modo, si eseguono in un altro", pages: "43",
    open: `Finora abbiamo guardato la query da fuori. Adesso apriamola. Una \`select\` è fatta di **clausole**, parti che cominciano ognuna con la sua parola e fanno ognuna un lavoro solo. La cosa che confonde quasi tutti è che l'ordine in cui le scrivi **non è quello in cui il server le usa**. Saperlo spiega metà degli errori strani.`,
    blocks: [
      { type: "text", ref: "clauses", title: "Chi fa che cosa", fig: "T3-1", body: `| Clausola | A che cosa serve |
| \`select\` | Decide quali colonne ci sono nel risultato |
| \`from\` | Dice da quali tabelle prendere i dati, e come collegarle |
| \`where\` | Toglie le righe che non interessano |
| \`group by\` | Raggruppa le righe con lo stesso valore |
| \`having\` | Toglie i gruppi che non interessano |
| \`order by\` | Mette in ordine le righe del risultato finale |

In MySQL solo \`select\` è obbligatoria, e lo stesso vale per PostgreSQL. In pratica ne userai quasi sempre due o tre. Tutte e sei sono nello standard ANSI, quindi le trovi in ogni server.` },
      { type: "text", ref: "select", title: "Select è fra le ultime", body: `Il server valuta \`select\` **fra le ultime**, anche se la scrivi per prima. Il motivo è semplice: prima di scegliere le colonne deve sapere quali potrebbe scegliere, e quelle le porta \`from\`.` },
      { type: "scene", id: "stazioni", title: "La stessa query, nell'ordine del server", intro: "Segui i cognomi dei cassieri, e guarda che cosa resta sul tavolo a ogni passo.", caption: "Mancano `group by` e `having`, che qui non servono: lavorerebbero dopo `where` e prima di `select`. È l'ordine *logico*: il server può fare in un altro modo, se il risultato è identico." },
      { type: "rule", body: "Prima le tabelle, poi le righe, poi le colonne, e per ultimo l'ordine." },
      { type: "check", id: "c-clausole", q: "Una query ha `SELECT lname` e `WHERE title = 'Teller'`. La colonna `title` non è fra quelle scelte. Funziona?", answer: 1, options: [
        ["No: bisogna prima selezionare la colonna su cui si filtra", "Sembra logico leggendo dall'alto. Ma quando lavora `where`, `select` non ha ancora scelto niente."],
        ["Sì: `where` lavora quando tutte le colonne sono ancora sul tavolo", "`title` serve per scegliere le righe, e poi non arriva nel risultato."],
        ["Sì, ma `title` compare lo stesso nel risultato", "Nel risultato ci sono solo le colonne scritte in `select`."]] },
    ],
    recap: ["Le clausole sono sei: select, from, where, group by, having, order by.", "Il server parte da `from`, e valuta `select` quasi alla fine."],
    words: [["Clausola (clause)", "Una parte della query, con la sua parola iniziale e un solo compito."]],
  },
  {
    id: "select", n: "5", part: S, title: "Una mascherina sul foglio", subtitle: "Scegliere le colonne", pages: "43–44",
    open: `Sul tavolo ci sono tutte le colonne che \`from\` ha portato. Di solito non ti servono tutte: per un menù a tendina con i reparti basta il nome. **Select decide che cosa si vede**, e non tocca né la tabella né il numero delle righe. Cominciamo dalla query più corta del libro, e poi la stringiamo.`,
    blocks: [
      { type: "text", ref: "select", title: "L'asterisco, o i nomi", body: `\`SELECT * FROM department\` si legge così: fammi vedere **tutte le colonne e tutte le righe** di \`department\`. L'asterisco vuol dire «ogni colonna».

Al suo posto puoi scrivere i nomi: \`SELECT dept_id, name\`. Se li scrivi tutti il risultato è identico. Se ne scrivi solo uno, vedi solo quella colonna.` },
      { type: "scene", id: "mascherina", title: "Quali colonne passano", intro: "Accendi e spegni le colonne." },
      { type: "rule", body: "La clausola `select` decide quali, fra tutte le colonne possibili, entrano nel risultato." },
      { type: "work", body: "Nel codice di un'applicazione scrivi i nomi. Con `SELECT *` una colonna aggiunta domani, magari pesante o riservata, comincia a viaggiare verso il browser senza che nessuno l'abbia deciso. L'asterisco va benissimo quando esplori a mano." },
      { type: "check", id: "c-select", q: "`SELECT name FROM department` dà tre righe. Quante ne dà `SELECT dept_id, name FROM department`?", answer: 2, options: [
        ["Sei, tre per colonna", "Le colonne si aggiungono in larghezza. Ogni riga ha solo un valore in più."],
        ["Dipende da quali colonne scegli", "Scegliere le colonne non cambia mai il numero delle righe. Fra poco vedrai l'unica eccezione, che ha una parola tutta sua."],
        ["Tre", "Le righe le decidono `from` e `where`. `select` decide la larghezza del risultato, non l'altezza."]] },
    ],
    recap: ["`*` vuol dire tutte le colonne.", "Scegliere le colonne cambia la larghezza del risultato, non il numero di righe."],
    words: [["Asterisco (*)", "In una select, tutte le colonne delle tabelle in from."]],
  },
  {
    id: "pezzi", n: "6", part: S, title: "Non solo colonne", subtitle: "Letterali, espressioni e funzioni", pages: "44–46",
    open: `Se \`select\` potesse mostrare soltanto quello che c'è già scritto nelle tabelle, sarebbe un po' noiosa. Il prezzo con l'IVA, il nome tutto maiuscolo, un'etichetta fissa: **nessuna di queste cose è salvata da qualche parte**. Eppure le vuoi nel risultato. Il server può costruirle al momento, una riga alla volta.`,
    blocks: [
      { type: "text", ref: "select", title: "Quattro ingredienti", body: `Oltre alle colonne, in una \`select\` puoi mettere:

• **letterali**, cioè numeri o testi scritti da te;
• **espressioni**, per esempio \`transaction.amount * -1\`;
• **funzioni già pronte** (*built-in*), come \`ROUND(transaction.amount, 2)\`, che arrotonda a due decimali;
• **funzioni scritte da te** (*user-defined*), create nel database.` },
      { type: "scene", id: "pezzi", title: "Una riga entra, quattro valori escono", intro: "Tocca un pezzo della query, poi cambia riga.", caption: "La query è quella del libro. Nel risultato vero ci sono tutte e 18 le righe." },
      { type: "text", title: "Anche senza from", body: `Se ti serve solo chiamare una funzione o fare un conto, \`from\` si può saltare: non c'è nessuna tabella da leggere. Il risultato ha **una riga**.` },
      { type: "scene", id: "senza", title: "Chiedere al server chi è", caption: "La versione dipende dal server: quella di sinistra è del libro, l'altra è di un PostgreSQL 16." },
      { type: "work", body: "`SELECT 1` è la query senza `from` più lanciata al mondo: molte applicazioni la usano solo per controllare che il database risponda." },
      { type: "check", id: "c-pezzi", q: "Nella tabella ci sono 18 dipendenti. Quante righe dà `SELECT 'ACTIVE' FROM employee`?", answer: 1, options: [
        ["Una: il testo è uno solo", "Sarebbe così senza `from`. Qui `from` porta 18 righe, e per ognuna si calcola che cosa mostrare."],
        ["18, tutte uguali", "Per ogni riga il server mette quel testo. Che non venga dalla tabella non cambia il numero delle righe."],
        ["Un errore: `ACTIVE` non è una colonna", "Con gli apici è un testo. Senza, il server cercherebbe davvero una colonna con quel nome."]] },
    ],
    recap: ["In `select` possono stare letterali, espressioni e funzioni, calcolati riga per riga.", "Senza `from` la query dà una riga sola."],
    words: [["Letterale (literal)", "Un valore scritto direttamente nella query."], ["Espressione (expression)", "Un conto o una combinazione di valori."], ["Funzione già pronta (built-in function)", "Un'operazione con un nome che il server offre, come `UPPER`."]],
  },
  {
    id: "etichette", n: "7", part: S, title: "Dare un nome a quello che calcoli", subtitle: "Gli alias di colonna", pages: "46–47",
    open: `Le colonne della lezione scorsa avevano un problema: **come si chiama** il risultato di \`emp_id * 3.14159\`? Il server ci mette quello che può, e il titolo che ne esce è brutto da leggere e scomodo da usare. Se poi è un programma a leggere il risultato, un nome serve per forza. Allora glielo dai tu.`,
    blocks: [
      { type: "text", ref: "alias", title: "Una parola dopo il pezzo", body: `Un **alias di colonna** è un nome che scrivi subito dopo un pezzo della \`select\`. Vale per quel risultato: nella tabella non cambia niente. Lo vorrai quasi sempre per espressioni e funzioni, e ogni tanto per una colonna che ha un nome poco chiaro.` },
      { type: "scene", id: "etichette", title: "Lo stesso risultato, con e senza etichette", intro: "Cambia server quando non ci sono alias: i due inventano nomi diversi." },
      { type: "text", title: "Con as, o senza", body: `Davanti all'alias puoi mettere la parola \`as\`. Non cambia niente nel risultato: per molti la query si legge meglio, l'autore preferisce non usarla nei suoi esempi. In queste pagine vedrai tutti e due i modi.` },
      { type: "work", body: "Con un driver come `pg`, ogni riga diventa un oggetto con i nomi delle colonne come chiavi. Due colonne `?column?` diventano **una chiave sola**, e un valore si perde. Con `AS empid_x_pi` leggi `row.empid_x_pi` e sei a posto." },
      { type: "check", id: "c-alias", q: "Scrivi per sbaglio `SELECT fname lname FROM employee`, dimenticando la virgola. Che cosa succede?", answer: 2, options: [
        ["Un errore di sintassi", "Sarebbe più comodo. Invece per il server è una frase giusta."],
        ["Escono due colonne lo stesso", "Senza virgola il pezzo è uno solo."],
        ["Esce una colonna: i nomi, con il titolo `lname`", "Il server legge `lname` come alias di `fname`. È uno dei motivi per cui a molti piace scrivere sempre `as`: un alias senza `as` allora salta all'occhio."]] },
    ],
    recap: ["Un alias dà un nome a una colonna del risultato.", "`as` è facoltativo, e rende più chiara l'intenzione."],
    words: [["Alias di colonna (column alias)", "Il nome che dai a una colonna del risultato, solo per quella query."]],
  },
  {
    id: "doppioni", n: "8", part: S, title: "Una volta sola", subtitle: "Distinct, e quando non usarlo", pages: "47–48",
    open: `Vuoi l'elenco dei clienti che hanno almeno un conto. I conti sono in \`account\`, e ogni conto porta il numero del suo cliente. Quindi chiedi \`cust_id\` a \`account\`. Arrivano 24 righe, ma i clienti sono 13: **chi ha tre conti compare tre volte**. Il server non ha sbagliato, ha risposto alla domanda che hai fatto.`,
    blocks: [
      { type: "text", ref: "distinct", title: "Una parola dopo select", body: `Hai chiesto un numero per ogni **conto**. Se vuoi un numero per ogni **cliente**, scrivi \`DISTINCT\` subito dopo \`SELECT\`: il server tiene una riga per ogni valore diverso.

Esiste anche il contrario, \`ALL\`, che lascia tutto. È il comportamento normale, quindi non lo scrive quasi nessuno.` },
      { type: "scene", id: "doppioni", title: "24 conti, 13 clienti", intro: "Guarda le schede cadere, poi togli `DISTINCT`." },
      { type: "text", title: "Non è gratis", body: `Per trovare i doppioni il server deve confrontare le righe fra loro. Il libro dice che le mette **in ordine**, e con un risultato grande ci vuole tempo. Per questo l'autore mette in guardia da un'abitudine: aggiungere \`DISTINCT\` a ogni query «per sicurezza». Meglio conoscere i propri dati, e sapere **se** i doppioni possono esserci.` },
      { type: "today", body: "Oggi il server può evitare di ordinare. Su questa query PostgreSQL 16 sceglie un `HashAggregate`: tiene una tabella dei valori già visti ([documentazione](https://www.postgresql.org/docs/current/using-explain.html)). Costa comunque memoria e lavoro. E c'è un effetto da ricordare: il risultato di `DISTINCT` **non è per forza ordinato**, se non lo chiedi." },
      { type: "check", id: "c-distinct", q: "Con `SELECT DISTINCT cust_id, product_cd FROM account` il cliente 1, che ha un CHK, un SAV e un CD, quante volte compare?", answer: 1, options: [
        ["Una, perché `distinct` è davanti a `cust_id`", "`distinct` non appartiene a una colonna: vale per la riga intera."],
        ["Tre: le tre righe sono diverse fra loro", "Il doppione è una riga uguale in **tutte** le colonne. Qui il prodotto cambia ogni volta."],
        ["Tre, perché con due colonne `distinct` non funziona", "Funziona benissimo: se il cliente avesse due CHK, ne resterebbe uno."]] },
    ],
    recap: ["`DISTINCT` toglie le righe uguali dal risultato, guardando la riga intera.", "Costa lavoro: usalo quando sai che i doppioni ci sono, non per paura."],
    words: [["Distinct", "La parola che toglie dal risultato le righe ripetute."], ["All", "Il contrario, e il comportamento normale: tiene tutte le righe."]],
  },
];
