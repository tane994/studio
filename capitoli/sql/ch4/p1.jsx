// «Filtering», «Condition Evaluation», «Building a Condition», «Equality Conditions»
import { useState } from "react";
import { About, C, Code, Console, Stats, Stepper, Tick, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Label, Letter, Scene } from "kit";
import { Bin, Cord, Person, Sheet, lay } from "objects";
import { Balance, Bulb, Gate, INK, Knife, Nook, Pass, Say, Shredder } from "./draw.jsx";
import { PSQL, ask, reply, sheet } from "./bank.js";
import { STAFF, old, teller } from "./model.js";

// ---- una coda di messaggi: quali righe tocca un'istruzione ---------------------------------------------------------------------------------
const MAIL = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, sent: [1, 2, 3, 5, 6, 9].includes(i + 1) }));
const DO = {
  select: ["SELECT id, stato FROM messaggio", "legge", C.client], update: ["UPDATE messaggio SET priorita = 1", "modifica", C.cache], delete: ["DELETE FROM messaggio", "cancella", C.bad], insert: ["INSERT INTO messaggio (id, stato) VALUES (13, 'nuovo')", "aggiunge", C.ok],
};
function Touch() {
  const [k, setK] = useState("delete"), [wh, setWh] = useState(true), [sql, verb, color] = DO[k], ins = k === "insert", hit = (m) => !ins && (!wh || m.sent), n = MAIL.filter(hit).length;
  return (
    <>
      <Toggle label="L'istruzione" value={k} onChange={setK} options={Object.keys(DO).map((x) => [x, x])} />
      <Tick checked={wh} onChange={setWh}>Con <code>WHERE stato = 'inviato'</code></Tick>
      <Scene h={(w, n) => (n ? 290 : 230)} label={ins ? "Dodici messaggi in coda, nessuno toccato" : `Dodici messaggi in coda, ${n} toccati`}>{(w, nar) => {
        const cols = nar ? 4 : 6, cw = (w - 20) / cols;
        return MAIL.map((m, i) => { const x = 10 + cw * ((i % cols) + 0.5), y = 48 + Math.floor(i / cols) * (nar ? 90 : 104), on = hit(m), gone = on && k === "delete"; return <g key={i}><Letter x={x} y={y} w={nar ? 46 : 58} color={on ? color : "#4b5665"} opacity={gone ? 0.35 : on ? 1 : 0.8} />{gone && <path d={`M${x - 24} ${y - 14}l48 28m0 -28l-48 28`} stroke={C.bad} strokeWidth={3} />}<Label x={x} y={y + (nar ? 32 : 40)} color={on ? "#fff" : "#9aa5b1"} bold={on}>{m.sent ? "inviato" : "in attesa"}</Label></g>; });
      }}</Scene>
      <Code lang="sql" text={`${sql}${wh ? "\nWHERE stato = 'inviato'" : ""};`} label="L'istruzione scelta" />
      <Say>{ins ? (wh ? "**Errore.** `insert` crea una riga nuova: non c'è niente fra cui scegliere, quindi `where` non è ammessa." : "`insert` aggiunge un messaggio e non guarda gli altri. È l'unica delle quattro che non ha una `where`.") : wh ? `${verb[0].toUpperCase() + verb.slice(1)} **${n} messaggi su 12**: quelli che superano la condizione.` : `${verb[0].toUpperCase() + verb.slice(1)} **tutti e 12**. ${k === "delete" ? "Anche quelli ancora in attesa, che così non partiranno mai." : k === "update" ? "Giusto, se per esempio hai appena aggiunto la colonna `priorita` e vuoi riempirla ovunque." : "Va bene, se vuoi proprio l'intera coda."}`}</Say>
    </>
  );
}

// ---- and: due cancelli uno dopo l'altro ------------------------------------------------------------------------------------------------------
const END = STAFF.length;
function Gates() {
  const s = useStepper(END, { ms: 900, from: 8.35 }), i = Math.min(END - 1, Math.floor(s.t)), f = s.t >= END ? 1 : s.t - i, e = STAFF[i], a = teller(e), b = old(e), seen = s.t >= END ? END : i, ok = STAFF.slice(0, seen).filter((x) => teller(x) && old(x)), stop = !a ? 1 : !b ? 2 : 0;
  return (
    <>
      <Scene h={334} floor={262} label={`${e.lname} davanti ai due cancelli. Finora passati: ${ok.length}`}>{(w, n) => {
        const g1 = w * (n ? 0.3 : 0.32), g2 = w * (n ? 0.66 : 0.6), end = w - (n ? 28 : 90), go = ease(clamp(f * 1.15)), lim = stop === 1 ? g1 - 26 : stop === 2 ? g2 - 26 : end, x = lerp(20, lim, go), done = f > 0.8 && stop;
        return (
          <>
            <Gate x={g1} y={268} w={n ? 52 : 74} h={128} sign={n ? "Teller?" : "title = 'Teller'"} open={f > 0.12 ? a : undefined} />
            <Gate x={g2} y={268} w={n ? 52 : 74} h={128} color={C.cache} sign={n ? "< 2007?" : "start_date < '2007-01-01'"} open={a && f > 0.45 ? b : undefined} />
            <g opacity={done ? 0.45 : 1}><Person x={x} y={296} h={104} shirt={stop ? "#7d5a5a" : "#2f7d5d"} /></g>
            <Pass x={clamp(x, 62, w - 62)} y={316} w={116} text={e.lname} on color={done ? C.bad : C.client} />
            <Label x={w / 2} y={24} bold color="#fff">{`${e.fname} ${e.lname}, ${e.title}`}</Label><Label x={w / 2} y={46} mono>{`dal ${e.start}`}</Label>
          </>
        );
      }}</Scene>
      <Stepper s={s} />
      <Stats items={[[ok.length, "passati", C.ok], [seen - ok.length, "scartati", C.bad], [END - seen, "ancora in coda", C.idle]]} />
      <Say>{s.t >= END ? `Passano in **${ok.length}**: ${ok.map((x) => x.lname).join(", ")}.` : stop === 1 ? `${e.lname} non è un cassiere: si ferma al **primo** cancello, il secondo non conta più.` : stop === 2 ? `${e.lname} è un cassiere, ma è arrivato dopo il 2006: si ferma al **secondo**.` : `${e.lname} supera **tutti e due** i cancelli.`}</Say>
    </>
  );
}

// ---- quattro caselle: le combinazioni di due condizioni -----------------------------------------------------------------------------------------
const CASES = [[true, true], [true, false], [false, true], [false, false]], it = (v) => (v ? "vero" : "falso");
const WHO = ["È un cassiere, assunto prima del 2007", "È un cassiere, assunto dal 2007 in poi", "Non è un cassiere, ma è arrivato prima del 2007", "Non è un cassiere, ed è arrivato dal 2007 in poi"];
const inCase = (c) => STAFF.filter((e) => teller(e) === c[0] && old(e) === c[1]);
function Nooks({ rule, label, pick, choose }) {
  return (
    <Scene h={(w, n) => (n ? 600 : 330)} label={label}>{(w, n) => {
      const cw = n ? w - 16 : (w - 44) / 2, ch = n ? 138 : 146;
      return CASES.map((c, i) => {
        const x = n ? 8 : 12 + (i % 2) * (cw + 20), y = n ? 8 + i * (ch + 11) : 10 + Math.floor(i / 2) * (ch + 20), who = inCase(c), on = rule(...c), per = n ? 3 : 3, pw = (cw - 28) / per;
        return <g key={i}><Nook x={x} y={y} w={cw} h={ch} on={on} title={`${it(c[0])}, ${it(c[1])}`} count={on ? `${who.length} sì` : `${who.length} no`}>{who.map((e, j) => <Pass key={e.id} x={x + 14 + pw * ((j % per) + 0.5)} y={y + 52 + Math.floor(j / per) * 31} w={Math.min(pw - 6, 98)} text={e.lname} color={on ? C.ok : C.idle} on={on} dim={!on} />)}</Nook>{pick === i && <rect x={x - 4} y={y - 4} width={cw + 8} height={ch + 8} rx={7} fill="none" stroke={C.cache} strokeWidth={2.6} />}{choose && <rect x={x} y={y} width={cw} height={ch} fill="#fff" fillOpacity={0} style={{ cursor: "pointer" }} onClick={() => choose(i)} />}</g>;
      });
    }}</Scene>
  );
}
const OPS = { and: (a, b) => a && b, or: (a, b) => a || b };
function Four() {
  const [op, setOp] = useState("or"), [i, setI] = useState(2), c = CASES[i], r = OPS[op](...c), tot = CASES.filter((x) => OPS[op](...x)).reduce((s, x) => s + inCase(x).length, 0);
  return (
    <>
      <Toggle label="L'operatore" value={op} onChange={setOp} options={[["or", "or"], ["and", "and"]]} />
      <Nooks rule={OPS[op]} pick={i} choose={setI} label={`Con ${op} passano ${tot} dipendenti su 18`} />
      <Toggle label="La casella" value={i} onChange={setI} options={CASES.map((x, j) => [j, `${it(x[0])}, ${it(x[1])}`])} />
      <About title={`${it(c[0])} ${op} ${it(c[1])} = ${it(r)}`} text={`${WHO[i]}. ${r ? "**Resta** nel risultato." : "È **scartato**."} In tutto, con \`${op}\`, restano ${tot} dipendenti su 18.`} h={56} />
    </>
  );
}

// ---- tre condizioni: il circuito, e la tabella delle otto combinazioni ------------------------------------------------------------------------------
const EIGHT = [true, false].flatMap((a) => CASES.map(([b, c]) => [a, b, c]));
const SHAPE = { con: [(a, b, c) => a && (b || c), "WHERE end_date IS NULL\n  AND (title = 'Teller' OR start_date < '2007-01-01')"], senza: [(a, b, c) => (a && b) || c, "WHERE end_date IS NULL\n  AND title = 'Teller' OR start_date < '2007-01-01'"] };
const wire = (d, on, k) => <path key={k} d={d} fill="none" stroke={on ? C.ok : "#4b5665"} strokeWidth={on ? 4 : 3} strokeLinejoin="round" />;
function Circuit() {
  const [v, setV] = useState([true, false, true]), [sh, setSh] = useState("con"), [f, sql] = SHAPE[sh], on = f(...v), flip = (i) => setV(v.map((x, j) => (j === i ? !x : x))), NAMES = ["in servizio", "è cassiere", "prima del 2007"], count = EIGHT.filter((r) => f(...r)).length;
  return (
    <>
      <Toggle label="La clausola" value={sh} onChange={setSh} options={[["con", "Con le parentesi"], ["senza", "Senza"]]} />
      <div className="controls" style={{ gap: 22 }}>{NAMES.map((t, i) => <Tick key={t} checked={v[i]} onChange={() => flip(i)}>{t}</Tick>)}</div>
      <Scene h={(w, n) => (n ? 440 : 262)} label={`La lampadina è ${on ? "accesa" : "spenta"}. ${count} combinazioni su otto sono vere`}>{(w, n) => {
        const cw = n ? w : w - 262, k = Math.min(118, cw * 0.27), y1 = 62, y2 = 158, m = (y1 + y2) / 2, bx = cw - 30, [a, b, c] = v, tx = n ? (w - 250) / 2 : w - 250, ty = n ? 222 : 14;
        const A = sh === "con" ? [cw * 0.09, m] : [cw * 0.09, y1], B = [cw * 0.53, y1], CC = sh === "con" ? [cw * 0.53, y2] : [cw * 0.3, y2], j0 = cw * 0.45, j1 = cw * 0.53 + k + 8, mix = sh === "con" ? a : null;
        return (
          <>
            {sh === "con" ? <>{wire(`M4 ${m}H${A[0]}`, true)}{wire(`M${A[0] + k} ${m}H${j0}V${y1}H${B[0]}`, a)}{wire(`M${j0} ${m}V${y2}H${CC[0]}`, a)}{wire(`M${B[0] + k} ${y1}H${j1}V${m}`, mix && b)}{wire(`M${CC[0] + k} ${y2}H${j1}V${m}`, mix && c)}{wire(`M${j1} ${m}H${bx - 18}`, on)}</>
              : <>{wire(`M4 ${m}H${cw * 0.045}V${y1}H${A[0]}`, true)}{wire(`M${cw * 0.045} ${m}V${y2}H${CC[0]}`, true)}{wire(`M${A[0] + k} ${y1}H${B[0]}`, a)}{wire(`M${B[0] + k} ${y1}H${j1}V${m}`, a && b)}{wire(`M${CC[0] + k} ${y2}H${j1}V${m}`, c)}{wire(`M${j1} ${m}H${bx - 18}`, on)}</>}
            <Knife x={A[0]} y={A[1]} w={k} on={a} text={n ? "servizio" : NAMES[0]} /><Knife x={B[0]} y={B[1]} w={k} on={b} text={n ? "cassiere" : NAMES[1]} /><Knife x={CC[0]} y={CC[1]} w={k} on={c} text={n ? "ante 2007" : NAMES[2]} /><Bulb x={bx} y={m} on={on} />
            {EIGHT.map((r, i) => { const here = r.every((x, j) => x === v[j]), y = ty + i * 25 + 12, res = f(...r); return <g key={i} style={{ cursor: "pointer" }} onClick={() => setV(r)}><rect x={tx} y={y - 12} width={242} height={24} rx={4} fill={here ? "#3b2f12" : i % 2 ? "#151c25" : "#1b242f"} stroke={here ? C.cache : "none"} strokeWidth={2} />{r.map((x, j) => <text key={j} x={tx + 12 + j * 56} y={y + 5} fontSize={13} fill={x ? "#e6edf3" : "#7d8896"} fontWeight={x ? 700 : 400}>{it(x)}</text>)}<text x={tx + 232} y={y + 5} textAnchor="end" fontSize={13} fontWeight={700} fill={res ? "#6ee7b7" : "#f8a5a0"}>{res ? "passa" : "no"}</text></g>; })}
          </>
        );
      }}</Scene>
      <Code lang="sql" text={sql} label="La clausola where" />
      <Say>{sh === "con" ? `Passano **${count}** combinazioni su otto. Se l'interruttore «in servizio» è aperto, il resto non conta.` : `Passano **${count}** combinazioni su otto. Adesso «prima del 2007» ha un filo tutto suo: accende la lampadina anche per chi **non lavora più qui**.`}</Say>
    </>
  );
}

// ---- not: le stesse caselle, rovesciate ---------------------------------------------------------------------------------------------------------------
const FLIP = {
  or: ["Senza not", "(title = 'Teller' OR start_date < '2007-01-01')", (a, b) => a || b, "Cassieri, oppure assunti prima del 2007: tre caselle accese."],
  not: ["Con not", "NOT (title = 'Teller' OR start_date < '2007-01-01')", (a, b) => !(a || b), "`not` rovescia **il risultato della parentesi**: le accese si spengono, la spenta si accende. Restano i due che non sono cassieri **e** sono arrivati dal 2007 in poi."],
  re: ["Riscritta", "title != 'Teller' AND start_date >= '2007-01-01'", (a, b) => !a && !b, "Le stesse due persone, senza `not`. Si rovescia ogni condizione, e `or` diventa **`and`**."],
  bad: ["Riscritta male", "title != 'Teller' OR start_date >= '2007-01-01'", (a, b) => !a || !b, "Qui le condizioni sono rovesciate, ma `or` è rimasto. Ne passano dodici: è **un'altra domanda**."],
};
function Flip() {
  const [k, setK] = useState("not"), [, sql, f, text] = FLIP[k];
  return (
    <>
      <Toggle label="La condizione" value={k} onChange={setK} options={Object.entries(FLIP).map(([x, v]) => [x, v[0]])} />
      <Code lang="sql" text={`WHERE end_date IS NULL\n  AND ${sql}`} label="La clausola where" />
      <Nooks rule={f} label={`${FLIP[k][0]}: quali caselle passano`} />
      <Say>{text}</Say>
    </>
  );
}

// ---- la bilancia: una condizione ha due espressioni e un operatore ----------------------------------------------------------------------------------------
const lowBal = (s) => s.replace(/\.00$/, "");
const PARTS = {
  numero: { from: "account", key: "account_id", l: "avail_balance", op: "<", r: "500", about: "A sinistra una **colonna**, a destra un **numero**. L'operatore è un confronto, `<`." },
  stringa: { from: "employee", key: "lname", l: "title", op: "=", r: "'Teller'", about: "Una colonna e una **stringa letterale**, fra apici singoli." },
  funzione: { from: "employee", key: "lname", l: "concat(fname, ' ', lname)", op: "=", r: "'Helen Fleming'", about: "A sinistra c'è una **funzione già pronta**: attacca nome, spazio e cognome. Il confronto si fa con il suo risultato." },
  subquery: { from: "employee", key: "lname", l: "dept_id", op: "=", r: "(SELECT dept_id FROM department WHERE name = 'Loans')", about: "A destra c'è una **subquery**. Il server la esegue, ottiene `2`, e usa quel valore." },
  elenco: { from: "employee", key: "lname", l: "title", op: "IN", r: "('Teller', 'Head Teller', 'Operations Manager')", about: "Un **elenco di espressioni** fra parentesi. Con `in` basta essere uguali a una di loro." },
  calcolo: { from: "account", key: "account_id", l: "avail_balance * 12", op: ">", r: "100000", about: "Anche un operatore **aritmetico** può stare dentro una condizione: prima si moltiplica, poi si confronta." },
};
function Scales() {
  const [k, setK] = useState("numero"), [pass, setPass] = useState(true), p = PARTS[k], cond = `${p.l} ${p.op} ${p.r}`, hit = ask(`SELECT count(*) FROM ${p.from} WHERE ${cond}`).rows[0][0], all = ask(`SELECT count(*) FROM ${p.from}`).rows[0][0];
  const [id, val] = ask(`SELECT ${p.key}, ${p.l} FROM ${p.from} WHERE ${pass ? "" : "NOT "}(${cond}) ORDER BY 1`).rows[0], right = k === "subquery" ? "2" : k === "elenco" ? "uno dei tre" : p.r.replace(/'/g, ""), a = parseFloat(val), b = parseFloat(right), tilt = (p.op === "=" || p.op === "IN") ? (pass ? 0 : 6) : a < b ? 6 : -6;
  return (
    <>
      <Toggle label="Che cosa c'è dentro" value={k} onChange={setK} options={Object.keys(PARTS).map((x) => [x, x])} />
      <Toggle label="La riga sulla bilancia" value={pass} onChange={setPass} options={[[true, "Una che passa"], [false, "Una che non passa"]]} />
      <Scene h={258} label={`${val} ${p.op} ${right}: ${pass ? "vero" : "falso"}`}>{(w, n) => <><Balance x={w / 2} y={236} w={Math.min(w - 4, n ? 350 : 520)} h={186} tilt={tilt} op={p.op} ok={pass} left={lowBal(val)} right={right} /><Label x={w / 2} y={22} bold color="#fff">{p.from === "account" ? `conto ${id}` : id}</Label></>}</Scene>
      <Code lang="sql" text={`SELECT * FROM ${p.from}\nWHERE ${k === "subquery" ? "dept_id = (SELECT dept_id FROM department\n                 WHERE name = 'Loans')" : k === "elenco" ? "title IN ('Teller', 'Head Teller',\n                'Operations Manager')" : cond};`} label="La query" />
      <About title={`${hit} ${hit === "1" ? "riga" : "righe"} su ${all}`} text={p.about} h={58} />
    </>
  );
}

// ---- due uguaglianze con due mestieri -----------------------------------------------------------------------------------------------------------------------
const PT = sheet("SELECT product_type_cd, name FROM product_type ORDER BY product_type_cd", "product_type", { product_type_cd: "pk" }), PR = sheet("SELECT product_cd, name, product_type_cd FROM product ORDER BY product_type_cd, product_cd", "product", { product_cd: "pk", product_type_cd: "fk" });
function Equal() {
  const [wh, setWh] = useState(true);
  return (
    <>
      <Toggle label="Fin dove arrivi" value={wh} onChange={setWh} options={[[false, "Solo on"], [true, "on e where"]]} />
      <Scene h={(w) => (w < 740 ? 440 : 262)} label={wh ? "I quattro prodotti di tipo ACCOUNT" : "Tutti e otto i prodotti, ognuno legato al suo tipo"}>{(w, tiny) => {
        const n = w < 740;
        const small = tiny ? { ...PT, cols: [{ name: "type_cd" }, { name: "name" }] } : PT, pa = tiny ? 3 : n ? 4 : 7, a0 = lay({ ...small, rh: 23, pad: pa }), prod = n ? { ...PR, cols: [{ name: "name" }, { name: "type_cd", key: "fk" }], rows: PR.rows.map((r) => [r[1], r[2]]) } : { ...PR, cols: [{ name: "name" }, { name: "product_type_cd", key: "fk" }], rows: PR.rows.map((r) => [r[1], r[2]]) }, b0 = lay({ ...prod, rh: 23, pad: n ? 4 : 7 });
        const a = lay({ ...small, rh: 23, pad: pa, x: n ? Math.max(2, (w - a0.w) / 2) : w - a0.w - 6, y: n ? 8 : 60 }), b = lay({ ...prod, rh: 23, pad: n ? 4 : 7, x: n ? Math.max(2, (w - b0.w) / 2) : 6, y: n ? 178 : 8 }), t = PR.rows.map((r) => PT.rows.findIndex((x) => x[0] === r[2])), on = (i) => !wh || PT.rows[t[i]][1] === "Customer Accounts";
        return <><Sheet at={b} color={INK.product} off={(r) => !on(r)} row={(r) => on(r) && wh && C.ok} /><Sheet at={a} color={INK.product_type} off={(r) => wh && r !== 0} cell={(r, c) => wh && r === 0 && c === 1 && C.ok} />{!n && t.map((p, i) => <Cord key={i} a={[b.x + b.w - 2, b.row(i)[1]]} b={[a.x + 2, a.row(p)[1]]} sag={6} color={on(i) ? C.ok : C.idle} on={on(i)} dim={!on(i)} />)}</>;
      }}</Scene>
      <Code lang="sql" text={"SELECT pt.name product_type, p.name product\nFROM product p INNER JOIN product_type pt\n  ON p.product_type_cd = pt.product_type_cd\nWHERE pt.name = 'Customer Accounts';"} on={wh ? [2, 3] : [2]} off={wh ? [] : [3]} label="La query del libro" />
      <Say>{wh ? "La riga con `where` tiene solo i prodotti del tipo **Customer Accounts**: quattro su otto." : "La riga con `on` lega ogni prodotto al suo tipo. Finora non ha tolto nessun prodotto: sono otto. *Insurance Offerings* non ha prodotti, quindi non compare."}</Say>
    </>
  );
}

// ---- uguale e diverso: le due metà ------------------------------------------------------------------------------------------------------------------------------
const PRO = ask("SELECT p.name, pt.name FROM product p INNER JOIN product_type pt ON p.product_type_cd = pt.product_type_cd ORDER BY pt.name, p.name").rows;
function Halves() {
  const [op, setOp] = useState("<>"), sql = `SELECT pt.name product_type, p.name product\nFROM product p INNER JOIN product_type pt\n  ON p.product_type_cd = pt.product_type_cd\nWHERE pt.name ${op} 'Customer Accounts'`;
  return (
    <>
      <Toggle label="L'operatore" value={op} onChange={setOp} options={[["=", "="], ["<>", "<>"], ["!=", "!="]]} />
      <Scene h={(w, n) => (n ? 372 : 236)} label={`Con ${op} restano quattro prodotti su otto`}>{(w, n) => [0, 1].map((g) => {
        const on = (op === "=") === (g === 0), list = PRO.filter((p) => (p[1] === "Customer Accounts") === (g === 0)), cw = n ? w - 14 : (w - 36) / 2, x = n ? 7 : 9 + g * (cw + 18), y = n ? 8 + g * 184 : 12;
        return <Nook key={g} x={x} y={y} w={cw} h={n ? 172 : 210} on={on} title={g ? "tutti gli altri" : "Customer Accounts"} count={on ? "4 sì" : "4 no"}>{list.map((p, i) => <Pass key={p[0]} x={x + cw / 2} y={y + (n ? 50 : 58) + i * (n ? 31 : 39)} w={Math.min(cw - 34, 220)} text={p[0]} color={on ? C.ok : C.idle} on={on} dim={!on} />)}</Nook>;
      })}</Scene>
      <Console {...PSQL} lines={[{ ask: sql + ";" }, reply(sql)]} min={11} />
    </>
  );
}

// ---- cancellare: prima guarda, poi premi -----------------------------------------------------------------------------------------------------------------------------
const OLD = [["2", "SAV", "ACTIVE", ""], ["31", "CHK", "CLOSED", "2002-05-14"], ["32", "SAV", "CLOSED", "2002-11-30"], ["33", "CD", "CLOSED", "2004-03-09"], ["10", "CHK", "ACTIVE", ""], ["34", "MM", "FROZEN", "2002-08-01"], ["18", "CHK", "ACTIVE", ""]];
const CUT = {
  due: ["Tutte e due", "WHERE status = 'CLOSED' AND YEAR(close_date) = 2002", (r) => r[2] === "CLOSED" && r[3].startsWith("2002"), "Le due righe che la banca voleva togliere."],
  stato: ["Solo lo stato", "WHERE status = 'CLOSED'", (r) => r[2] === "CLOSED", "Va via anche il conto 33, chiuso nel **2004**. Doveva restare."],
  anno: ["Solo l'anno", "WHERE YEAR(close_date) = 2002", (r) => r[3].startsWith("2002"), "Va via anche il 34, che non è chiuso: è **bloccato**. Qualcuno lo sta controllando."],
  nessuna: ["Niente where", "", () => true, "Va via **tutto**, anche i conti dei clienti attivi. E il server non chiede conferma."],
};
function Destroy() {
  const [k, setK] = useState("due"), s = useStepper(1, { ms: 1400, from: "start" }), [, sql, f, text] = CUT[k], hit = OLD.map(f), n = hit.filter(Boolean).length, gone = s.t > 0.35;
  const change = (v) => { setK(v); s.seek(0); };
  return (
    <>
      <Toggle label="La condizione" value={k} onChange={change} options={Object.entries(CUT).map(([x, v]) => [x, v[0]])} />
      <Scene h={(w, nar) => (nar ? 372 : 232)} label={gone ? `${n} righe cancellate, ne restano ${OLD.length - n}` : `${n} righe da cancellare`}>{(w, nar) => { const a = lay({ name: "account", cols: [{ name: nar ? "id" : "account_id", key: "pk" }, { name: nar ? "cd" : "product_cd" }, { name: "status" }, { name: "close_date" }], rows: OLD, x: 4, y: 8, rh: 23, pad: nar ? 5 : 9 }), x = nar ? w / 2 : (a.x + a.w + w) / 2; return <><Sheet at={a} color={INK.account} row={(r) => hit[r] && !gone && C.bad} off={(r) => hit[r] && gone} strike={(r) => hit[r] && gone} /><Shredder x={x} y={nar ? 360 : 212} w={nar ? 150 : Math.min(150, w - a.w - 40)} h={96} on={s.t > 0.02} f={clamp(s.t)} text={n > 1 ? `${n} righe` : "1 riga"} /></>; }}</Scene>
      <Stepper s={s} />
      <Code lang="sql" text={`${s.t > 0.02 ? "DELETE FROM account" : "SELECT * FROM account    -- prima guarda"}${sql ? "\n" + sql : ""};`} label="L'istruzione" />
      <Say>{`**${n} righe su ${OLD.length}.** ${text}`}</Say>
    </>
  );
}

export const scenes = { coda: Touch, cancelli: Gates, quattro: Four, circuito: Circuit, rovescia: Flip, bilancia: Scales, mestieri: Equal, meta: Halves, distruggi: Destroy };
const E = "Condition Evaluation", CT = "Condition Types";
const q = (sql) => +ask(sql).rows[0][0];
export const checks = [
  { name: "and: cassieri prima del 2007", got: () => q("SELECT count(*) FROM employee WHERE title = 'Teller' AND start_date < '2007-01-01'"), want: STAFF.filter((e) => teller(e) && old(e)).length },
  { name: "or: tutti tranne due", got: () => q("SELECT count(*) FROM employee WHERE title = 'Teller' OR start_date < '2007-01-01'"), want: 16 },
  { name: "tabella 4-2: tre vere su otto", got: () => EIGHT.filter((r) => SHAPE.con[0](...r)).length, want: 3 },
  { name: "tabella 4-3: una vera su otto", got: () => EIGHT.filter(([a, b, c]) => a && !(b || c)).length, want: 1 },
  { name: "not e la versione riscritta danno lo stesso", got: () => CASES.filter((c) => FLIP.not[2](...c) !== FLIP.re[2](...c)).length, want: 0 },
  { name: "not nel database", got: () => q("SELECT count(*) FROM employee WHERE end_date IS NULL AND NOT (title = 'Teller' OR start_date < '2007-01-01')"), want: 2 },
  { name: "riscritta male: 12", got: () => q("SELECT count(*) FROM employee WHERE title != 'Teller' OR start_date >= '2007-01-01'"), want: 12 },
  { name: "prodotti di tipo diverso", got: () => q("SELECT count(*) FROM product p INNER JOIN product_type pt ON p.product_type_cd = pt.product_type_cd WHERE pt.name <> 'Customer Accounts'"), want: 4 },
];

export const lessons = [
  {
    id: "alcune", n: "1", part: "Filtrare", title: "Tutte le righe, o solo alcune", subtitle: "A che cosa serve una condizione", pages: "63",
    open: `Nel capitolo 3 hai usato \`where\` per scegliere qualche riga. Funzionava, ma le condizioni erano due o tre, sempre dello stesso tipo. Questo capitolo parla **solo di loro**: come si combinano, quante forme hanno, e dove ti tradiscono. Prima però una domanda onesta: servono sempre?`,
    blocks: [
      { type: "text", ref: "intro", title: "Quando non serve niente", body: `Qualche volta vuoi davvero lavorare su ogni riga:

• svuotare una tabella di passaggio, usata per caricare i dati in un data warehouse
• riempire una colonna appena aggiunta, su tutte le righe
• leggere tutti i messaggi di una tabella che fa da coda

In questi casi \`where\` non ci vuole. Quasi sempre, però, ti interessa **una parte** delle righe. Per questo tutte le istruzioni che lavorano sui dati, tranne \`insert\`, hanno una \`where\` facoltativa. Dentro ci vanno le **condizioni di filtro**.` },
      { type: "scene", id: "coda", title: "Dodici messaggi in coda", intro: "Cambia istruzione, poi togli `where`.", caption: "La coda è un esempio nostro. Guarda che cosa succede con `insert`." },
      { type: "text", title: "Una regola per select, update e delete", body: `Quello che impari qui vale uguale nelle tre istruzioni. La stessa condizione che in una \`select\` sceglie che cosa **vedere**, in una \`delete\` sceglie che cosa **distruggere**.

La \`select\` ha anche un secondo posto per le condizioni, \`having\`, che filtra i dati già raggruppati. Lo trovi nel capitolo 8.` },
      { type: "check", id: "c-alcune", q: "Hai aggiunto la colonna `lingua` alla tabella `cliente`, e vuoi scrivere `'it'` per tutti. Che cosa scrivi?", answer: 1, options: [
        ["`UPDATE cliente SET lingua = 'it' WHERE lingua = 'it'`", "Nessuna riga ha già `'it'`: la colonna è vuota. Zero righe modificate."],
        ["`UPDATE cliente SET lingua = 'it'`", "Vuoi proprio tutte le righe, quindi nessuna condizione. È uno dei tre casi del libro."],
        ["`INSERT INTO cliente (lingua) VALUES ('it')`", "`insert` aggiunge una riga nuova, un cliente in più. Quelli che ci sono restano com'erano."]] },
    ],
    recap: ["`where` c'è in `select`, `update` e `delete`, ed è facoltativa. In `insert` non c'è.", "Senza `where`, l'istruzione lavora su tutte le righe."],
    words: [["Condizione di filtro (filter condition)", "Una prova che decide quali righe tocca un'istruzione."]],
  },
  {
    id: "and", n: "2", part: E, title: "Un cancello dopo l'altro", subtitle: "Condizioni unite da and", pages: "63",
    open: `Vuoi i cassieri con un po' di esperienza: quelli assunti prima del 2007. Sono due domande, non una. **È un cassiere?** E poi: **è arrivato prima del 2007?** Una riga può rispondere sì alla prima e no alla seconda. Come decide il server?`,
    blocks: [
      { type: "text", ref: "eval", title: "Tutte vere, o niente", body: `Le condizioni di una \`where\` si uniscono con \`and\` e con \`or\`. Se c'è solo \`and\`, devono essere vere **tutte**.

\`WHERE title = 'Teller' AND start_date < '2007-01-01'\`

Puoi leggerla anche al contrario: resta fuori chi non è un cassiere, e resta fuori chi è arrivato nel 2007 o dopo.` },
      { type: "scene", id: "cancelli", title: "Diciotto persone, due cancelli", intro: "Premi play, o manda avanti una persona alla volta.", caption: "I dipendenti e la condizione sono quelli del libro. *Teller* è il cassiere, *Head Teller* il capo cassa." },
      { type: "text", title: "Due, o venti", body: `Il numero di condizioni non cambia la regola. Con dieci \`and\` ci sono undici cancelli, e ne basta **uno chiuso** per restare fuori.` },
      { type: "check", id: "c-and", q: "Helen Fleming è `Head Teller`, assunta nel 2008. Che cosa la esclude?", answer: 2, options: [
        ["Solo la data", "Anche il ruolo non va: `'Head Teller'` non è uguale a `'Teller'`. L'uguaglianza vuole la stringa intera."],
        ["Solo il ruolo", "Il ruolo non va, ma nemmeno la data: il 2008 non è prima del 2007."],
        ["Tutte e due, ma ne bastava una", "Sono false entrambe. Con `and` la prima falsa è già sufficiente."]] },
    ],
    recap: ["Con `and` la riga resta solo se tutte le condizioni sono vere.", "Ne basta una falsa per scartarla."],
    words: [["And", "Unisce condizioni che devono essere tutte vere."]],
  },
  {
    id: "or", n: "3", part: E, title: "Ne basta una", subtitle: "Condizioni unite da or", pages: "64",
    open: `Cambia una parola sola: \`and\` diventa \`or\`. La clausola sembra quasi la stessa, ma adesso ci sono **tre modi** diversi per entrare nel risultato, e uno solo per restarne fuori. Un cassiere arrivato ieri entra. Un direttore che c'è dall'inizio pure. Conviene guardarli tutti una volta, con le persone dentro.`,
    blocks: [
      { type: "text", ref: "eval", title: "Quattro combinazioni", body: `\`WHERE title = 'Teller' OR start_date < '2007-01-01'\`

Con due condizioni i casi possibili sono quattro. Con \`or\` la riga resta se **almeno una** è vera, quindi anche quando lo sono tutte e due.` },
      { type: "scene", id: "quattro", fig: "T4-1", title: "Ognuno nella sua casella", intro: "Tocca una casella. Poi passa a `and` e guarda quali restano accese.", caption: "Il primo valore è «è un cassiere», il secondo «assunto prima del 2007»." },
      { type: "text", title: "Chi resta fuori", body: `Per essere scartati bisogna fallire **entrambe** le prove: non essere cassieri, ed essere arrivati il primo gennaio 2007 o dopo. Sono due: John Gooding e Helen Fleming.` },
      { type: "check", id: "c-or", q: "Nel parlato «vieni in treno o in macchina» vuol dire uno dei due. In SQL, `a OR b` quando sono vere **tutte e due**?", answer: 0, options: [
        ["È vera", "L'`or` di SQL non è una scelta: chiede che ce ne sia almeno una. Due vanno benissimo."],
        ["È falsa", "Sarebbe un «o l'uno o l'altro». In SQL si scrive in un altro modo, per esempio `a <> b` fra due condizioni."],
        ["È un errore", "Nessun errore: è la prima riga della tabella, vero `or` vero."]] },
    ],
    recap: ["Con `or` basta una condizione vera.", "Due condizioni fanno quattro casi: con `or` ne passano tre, con `and` uno."],
    words: [["Or", "Unisce condizioni di cui ne basta una vera."]],
  },
  {
    id: "parentesi", n: "4", part: E, title: "Tre condizioni, otto casi", subtitle: "Usare le parentesi", pages: "64–65",
    open: `Manca un pezzo alla richiesta: chi ha lasciato la banca non ci interessa. Aggiungi quindi una terza condizione, \`end_date IS NULL\`, cioè «non ha una data di fine». Ma adesso nella stessa clausola ci sono \`and\` e \`or\`, e i casi non sono più quattro. Sono **otto**.`,
    blocks: [
      { type: "text", ref: "paren", title: "Dire chi sta con chi", body: `Con tre condizioni o più, e operatori mescolati, usa le **parentesi**. Servono a due lettori: il server, e la persona che aprirà il tuo codice.

La prima condizione dev'essere vera. In più dev'essere vera la seconda, oppure la terza, oppure tutte e due.` },
      { type: "scene", id: "circuito", fig: "T4-2", title: "Un filo comune, due rami", intro: "Accendi e spegni gli interruttori, o tocca una riga della tabella. Poi togli le parentesi.", caption: "La versione senza parentesi non è nel libro. In questa banca nessuno è andato via, quindi la prima condizione è vera per tutti e 18." },
      { type: "text", title: "Cresce in fretta", body: `Due condizioni: quattro casi. Tre: otto. Quattro: sedici. Ogni condizione in più **raddoppia** le combinazioni. Solo tre delle otto portano a un sì, e a mente non è già più ovvio quali.` },
      { type: "check", id: "c-parentesi", q: "Un ex cassiere, assunto nel 2004 e andato via nel 2008. Con le parentesi passa?", answer: 2, options: [
        ["Sì, due condizioni su tre sono vere", "Non si va a maggioranza. Fuori dalla parentesi c'è `and`, e la prima è falsa."],
        ["Sì, perché è arrivato prima del 2007", "È quello che succede **senza** parentesi: la data avrebbe un ramo tutto suo."],
        ["No, la prima condizione è falsa", "`end_date` ha un valore, quindi `IS NULL` è falso. Quello che c'è nella parentesi non può rimediare."]] },
    ],
    recap: ["Con `and` e `or` insieme, metti le parentesi.", "Ogni condizione in più raddoppia le combinazioni."],
    words: [["Parentesi (parentheses)", "Dicono quali condizioni vanno valutate insieme."]],
  },
  {
    id: "not", n: "5", part: E, title: "Il contrario di tutto questo", subtitle: "L'operatore not", pages: "65–66",
    open: `Ti chiedono **gli altri**: quelli che la clausola di prima scartava. La via più veloce è mettere \`not\` davanti alla parentesi. Funziona: basta una parola di tre lettere, e il server capisce al volo. Tu invece, fra sei mesi, dovrai rileggerla due volte.`,
    blocks: [
      { type: "text", ref: "not", title: "Not rovescia un risultato", body: `\`WHERE end_date IS NULL AND NOT (title = 'Teller' OR start_date < '2007-01-01')\`

Prima si valuta la parentesi, poi \`not\` scambia vero e falso. Adesso cerchi chi lavora ancora qui, **non** è un cassiere, **e** ha cominciato dal 2007 in poi.` },
      { type: "scene", id: "rovescia", fig: "T4-3", title: "Le caselle si scambiano", intro: "Confronta le quattro versioni. L'ultima è l'errore classico.", caption: "Prima condizione vera per tutti. Se fosse falsa, passerebbero zero righe in ogni versione: degli otto casi, con `not` ne resta uno solo." },
      { type: "text", title: "Meglio riscriverla", body: `Per una persona \`not\` è faticoso, e infatti nel codice degli altri lo incontrerai poco. Spesso si può togliere:

\`WHERE end_date IS NULL AND title != 'Teller' AND start_date >= '2007-01-01'\`

Il server non ha preferenze. Chi legge sì.` },
      { type: "rule", body: "Per togliere un `not` davanti a una parentesi: rovescia ogni condizione, **e** scambia `or` con `and`." },
      { type: "check", id: "c-not", q: "Come riscrivi `NOT (stato = 'pagato' AND importo > 100)`?", answer: 2, options: [
        ["`stato <> 'pagato' AND importo <= 100`", "Hai rovesciato le condizioni ma non l'operatore. Così perdi, per esempio, un ordine non pagato da 500."],
        ["`stato <> 'pagato' AND importo < 100`", "Due sviste: `and` doveva diventare `or`, e il contrario di «più di 100» comprende anche 100."],
        ["`stato <> 'pagato' OR importo <= 100`", "Perché la coppia non sia vera, basta che **una** delle due sia falsa."]] },
    ],
    recap: ["`not` scambia vero e falso.", "Quasi sempre si può riscrivere in una forma più facile da leggere."],
    words: [["Not", "Rovescia il risultato di una condizione."]],
  },
  {
    id: "pezzi", n: "6", part: "Building a Condition", title: "Smontare una condizione", subtitle: "Espressioni e operatori", pages: "66",
    open: `Finora le condizioni le abbiamo messe insieme. Adesso facciamo un passo indietro e ne apriamo **una sola**. Che cosa può stare a sinistra del segno uguale? E a destra? Meno regole di quello che sembra: pensa a una bilancia, con due piatti e un segno in mezzo.`,
    blocks: [
      { type: "text", ref: "build", title: "I pezzi", body: `Una condizione è fatta di una o più **espressioni**, unite da uno o più **operatori**. Un'espressione può essere:

• un numero, o una stringa come \`'Teller'\`
• una colonna, di una tabella o di una vista
• una funzione già pronta, come \`concat('Learning', ' ', 'SQL')\`
• una subquery
• un elenco, come \`('Teller', 'Head Teller', 'Operations Manager')\`

Gli operatori sono di due tipi. Gli **operatori di confronto**: \`=\`, \`!=\`, \`<\`, \`>\`, \`<>\`, \`like\`, \`in\`, \`between\`. E gli **operatori aritmetici**: \`+\`, \`-\`, \`*\`, \`/\`.` },
      { type: "scene", id: "bilancia", title: "Che cosa metti sui piatti", intro: "Scegli il tipo di espressione, poi una riga che passa e una che non passa.", caption: "Il server ripete questa pesata per ogni riga della tabella." },
      { type: "text", ref: "types", title: "Le famiglie", body: `Con questi pezzi si costruiscono pochi tipi di condizione: uguaglianza, intervallo, appartenenza a un insieme, corrispondenza parziale di un testo. Il resto del capitolo li prende **uno alla volta**.` },
      { type: "check", id: "c-pezzi", q: "Quale di queste **non** è una condizione?", answer: 0, options: [
        ["`avail_balance * 12`", "È un'espressione: dà un numero, non un vero o un falso. Manca il confronto."],
        ["`avail_balance * 12 > 100000`", "Lo è: un calcolo a sinistra, un confronto, un numero a destra."],
        ["`LEFT(lname, 1) = 'T'`", "Lo è: il risultato di una funzione, confrontato con una stringa."]] },
    ],
    recap: ["Una condizione è fatta di espressioni unite da operatori.", "Numeri, stringhe, colonne, funzioni, subquery ed elenchi sono tutti espressioni."],
    words: [["Espressione (expression)", "Qualunque cosa abbia un valore: una colonna, un numero, una funzione, una subquery."], ["Operatore di confronto (comparison operator)", "Confronta due espressioni: `=`, `<`, `like`, `in`…"], ["Operatore aritmetico (arithmetic operator)", "Fa un calcolo: `+`, `-`, `*`, `/`."]],
  },
  {
    id: "uguale", n: "7", part: CT, title: "Uguale a", subtitle: "La condizione più comune", pages: "66–67",
    open: `Una gran parte delle condizioni che scriverai ha la stessa forma: **una colonna, il segno uguale, un'espressione**. Sembra non esserci altro da dire. Invece nella stessa query lo stesso segno può fare due lavori diversi, e distinguerli ti servirà per tutto il capitolo 5.`,
    blocks: [
      { type: "text", ref: "eq", title: "Quattro esempi", body: `Si chiamano **condizioni di uguaglianza**.

| Condizione | A destra c'è |
| \`title = 'Teller'\` | una stringa |
| \`fed_id = '111-11-1111'\` | una stringa |
| \`amount = 375.25\` | un numero |
| \`dept_id = (SELECT dept_id FROM department WHERE name = 'Loans')\` | il valore che esce da una subquery |` },
      { type: "scene", id: "mestieri", title: "Lo stesso segno, due mestieri", intro: "Guarda che cosa fa `on` da sola, poi aggiungi `where`.", caption: "I prodotti della banca, legati al loro tipo." },
      { type: "text", title: "Legare e filtrare", body: `L'uguaglianza in \`on\` è una **condizione di join**: dice quali righe delle due tabelle vanno insieme. Quella in \`where\` è una **condizione di filtro**: dice quali tenere. Il risultato sono i quattro prodotti per i clienti: certificato di deposito, conto corrente, *money market* e conto di risparmio.` },
      { type: "check", id: "c-uguale", q: "Una subquery sta a destra di `=` e restituisce **due** righe. Che cosa succede?", answer: 2, options: [
        ["Il server usa la prima", "Sarebbe una scelta a caso, e il server non la fa."],
        ["La condizione è vera se una delle due è uguale", "Questo è il lavoro di `in`, fra qualche lezione."],
        ["La query si ferma con un errore", "`=` confronta due valori singoli. PostgreSQL dice *more than one row returned by a subquery used as an expression*."]] },
    ],
    recap: ["Un'uguaglianza confronta due espressioni, spesso una colonna e un valore.", "In `on` lega le righe, in `where` le sceglie."],
    words: [["Condizione di uguaglianza (equality condition)", "Chiede che due espressioni siano uguali."]],
  },
  {
    id: "diverso", n: "8", part: CT, title: "Diverso da", subtitle: "La condizione di disuguaglianza", pages: "67",
    open: `Riprendi la query di prima e cambia **un solo carattere**. Invece dei prodotti per i clienti vuoi tutti gli altri. Non devi sapere come si chiamano, e nemmeno quanti sono: ti basta dire quello che **non** vuoi, e il resto arriva da solo.`,
    blocks: [
      { type: "text", ref: "neq", title: "Due modi di scriverlo", body: `Una **condizione di disuguaglianza** è vera quando le due espressioni sono diverse. Puoi scrivere \`<>\` oppure \`!=\`: fanno la stessa cosa.` },
      { type: "scene", id: "meta", title: "Quello che resta", intro: "Passa da `=` a `<>`. Poi prova `!=`.", caption: "Le due query sono del libro. Le risposte sono di PostgreSQL, che può mettere le righe in un altro ordine." },
      { type: "work", body: "`<>` è quello dello standard SQL, `!=` è quello che usano quasi tutti i linguaggi di programmazione. I database più diffusi accettano entrambi. Scegline uno e usa sempre quello nello stesso progetto." },
      { type: "check", id: "c-diverso", q: "Una colonna `sconto` può essere vuota (null). `sconto = 10` e `sconto <> 10` insieme danno tutte le righe della tabella?", answer: 2, options: [
        ["Sì: o è 10, o non lo è", "Con gli otto prodotti funziona, perché ognuno ha un tipo. Dove il valore **manca**, però, non è vera nessuna delle due."],
        ["No, `<>` non funziona con i numeri", "Funziona con numeri, stringhe e date."],
        ["No, le righe senza sconto non compaiono in nessuna delle due", "È la sorpresa che chiude il capitolo: la trovi nella [lezione su null](#sfugge)."]] },
    ],
    recap: ["`<>` e `!=` sono la stessa condizione: vera quando i due valori sono diversi."],
    words: [["Condizione di disuguaglianza (inequality condition)", "Chiede che due espressioni siano diverse."]],
  },
  {
    id: "cancellare", n: "9", part: CT, title: "Prima guarda, poi cancella", subtitle: "Le stesse condizioni, per modificare i dati", pages: "67–68",
    open: `Una volta all'anno la banca butta via i conti vecchi: quelli **chiusi nel 2002**. Una \`select\` con la condizione sbagliata ti mostra le righe sbagliate, e ci ridi sopra. Correggi e riprovi. Una \`delete\` con la condizione sbagliata **le ha già tolte**.`,
    blocks: [
      { type: "text", ref: "modify", title: "Due uguaglianze", body: `\`DELETE FROM account WHERE status = 'CLOSED' AND YEAR(close_date) = 2002;\`

La prima condizione trova i conti chiusi. La seconda prende l'anno della data di chiusura, con la funzione \`year\`, e lo confronta con 2002. Servono tutte e due.` },
      { type: "scene", id: "distruggi", title: "Il distruggidocumenti", intro: "Scegli la condizione, guarda le righe rosse, poi premi play.", caption: "I conti dal 31 al 34 li abbiamo inventati noi: nei dati del libro nessun conto è chiuso." },
      { type: "text", title: "Perché nel libro non cambia niente", body: `L'autore scrive apposta \`delete\` e \`update\` che non toccano nessuna riga. Così i tuoi dati restano uguali ai suoi, e i risultati delle \`select\` continuano a corrispondere.

C'è un motivo serio. MySQL di solito è in modalità **auto-commit**: ogni istruzione diventa definitiva appena finisce, e non si può annullare. Del modo di tenersi una via d'uscita parla il capitolo 12.` },
      { type: "today", body: "In PostgreSQL `year()` non esiste: si scrive [`extract(year FROM close_date) = 2002`](https://www.postgresql.org/docs/current/functions-datetime.html). Anche lì ogni istruzione è definitiva da sola, a meno di aprire prima una [transazione con `BEGIN`](https://www.postgresql.org/docs/current/tutorial-transactions.html): se il numero di righe non ti torna, scrivi `ROLLBACK` e non è successo niente." },
      { type: "rule", body: "Prima di una `delete` o di una `update`, esegui una `select` con la **stessa** `where`. Se le righe sono quelle giuste, cambia solo l'inizio." },
      { type: "check", id: "c-cancellare", q: "Lanci la `delete` e il server risponde `DELETE 0`. Che cosa vuol dire?", answer: 0, options: [
        ["Nessuna riga superava la condizione", "Non è un errore: ha guardato tutte le righe e non ne ha trovate. È quello che succede con i dati del libro."],
        ["La tabella adesso è vuota", "È il contrario: il numero dice quante righe sono state tolte, cioè nessuna."],
        ["C'è un errore di sintassi", "In quel caso avresti letto `ERROR`. Qui l'istruzione è stata eseguita."]] },
    ],
    recap: ["`delete` e `update` scelgono le righe con le stesse condizioni di `select`.", "Con l'auto-commit non si torna indietro: guarda prima con una `select`."],
    words: [["Auto-commit", "Ogni istruzione diventa definitiva appena finisce."]],
  },
];
