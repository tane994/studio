// «The where Clause», «The group by and having Clauses», «The order by Clause»
import { useState } from "react";
import { About, C, Code, Console, Stats, Stepper, Tick, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Label, Scene } from "kit";
import { Sheet, Slip, lay } from "objects";
import { Bulb, Coins, INK, Knife, Ordinal, Tray, Say } from "./draw.jsx";
import { PSQL, ask, reply, sheet } from "./bank.js";

const STAFF = ask("SELECT emp_id, fname, lname, start_date, title FROM employee ORDER BY emp_id").rows.map(([id, fname, lname, start, title]) => ({ id, fname, lname, start, title }));

// ---- where: due interruttori e una lampadina -------------------------------------------------------------------------------------------
const HT = (e) => e.title === "Head Teller", AFTER = (d) => (e) => e.start > d;
const WH = {
  una: ["WHERE title = 'Head Teller'", (e) => HT(e), "Una condizione sola. Dei 18 dipendenti ne passano 4, gli altri 14 sono scartati."],
  and: ["WHERE title = 'Head Teller'\n  AND start_date > '2006-01-01'", (e) => HT(e) && AFTER("2006-01-01")(e), "Con `and` gli interruttori sono **in fila**: se uno è aperto, la corrente si ferma. Restano 2 righe."],
  or: ["WHERE title = 'Head Teller'\n  OR start_date > '2006-01-01'", (e) => HT(e) || AFTER("2006-01-01")(e), "Con `or` sono **affiancati**: basta che uno sia chiuso. Le righe diventano 15."],
};
export const pass = (k) => STAFF.filter(WH[k][1]);
const wire = (d, on) => <path d={d} fill="none" stroke={on ? C.ok : "#4b5665"} strokeWidth={on ? 4 : 3} strokeLinejoin="round" />;
function StaffSheet({ w, n, x, y = 8, on, pick, choose }) {
  const at = lay({ name: "employee", cols: [{ name: n ? "lname" : "lname" }, { name: "start_date" }, { name: "title" }], rows: STAFF.map((e) => [e.lname, e.start, n ? e.title.replace("Operations", "Oper.") : e.title]), x, y, rh: 18.5, pad: n ? 3 : 7 });
  return <Sheet at={at} color={INK.employee} off={(r) => !on(STAFF[r])} row={(r) => (r === pick ? C.cache : on(STAFF[r]) && C.ok)} choose={choose} />;
}
function Where() {
  const [k, setK] = useState("and"), [p, setP] = useState(12), e = STAFF[p], a = HT(e), b = AFTER("2006-01-01")(e), ok = WH[k][1](e), hit = pass(k);
  return (
    <>
      <Toggle label="La condizione" value={k} onChange={setK} options={[["una", "Una sola"], ["and", "Due con and"], ["or", "Due con or"]]} />
      <Code lang="sql" text={`SELECT emp_id, fname, lname, start_date, title\nFROM employee\n${WH[k][0]};`} on={k === "una" ? [2] : [2, 3]} label="La query" />
      <Scene h={(w) => (w < 760 ? 630 : 388)} label={`${hit.length} righe passano. ${e.lname}: ${ok ? "passa" : "scartato"}`}>
        {(w) => {
          const n = w < 760, L = n ? 14 : 392, T = n ? 440 : 110, R = w - (n ? 26 : 40), g = R - L, kw = Math.min(118, g * 0.3), two = k !== "una", x1 = L + g * (k === "and" ? 0.08 : 0.3), x2 = L + g * 0.5, y = T + 60, up = y - 42, dn = y + 66;
          return (
            <>
              <StaffSheet w={w} n={n} x={n ? 4 : 8} on={WH[k][1]} pick={p} choose={setP} />
              <Label x={(L + R) / 2} y={T - 24} bold color="#fff">{`${e.fname} ${e.lname}`}</Label><Label x={(L + R) / 2} y={T - 4}>{`${e.title}, dal ${e.start}`}</Label>
              {k === "una" && <>{wire(`M${L} ${y}H${x1 + 8}`, true)}{wire(`M${x1 + kw - 8} ${y}H${R - 16}`, ok)}<Knife x={x1} y={y} w={kw} on={a} text="Head Teller" /></>}
              {k === "and" && <>{wire(`M${L} ${y}H${x1 + 8}`, true)}{wire(`M${x1 + kw - 8} ${y}H${x2 + 8}`, a)}{wire(`M${x2 + kw - 8} ${y}H${R - 16}`, ok)}<Knife x={x1} y={y} w={kw} on={a} text="Head Teller" /><Knife x={x2} y={y} w={kw} on={b} text="dopo 1/1/2006" /></>}
              {two && k === "or" && <>{wire(`M${L} ${y}H${L + 22}V${up}H${x1 + 8}M${L + 22} ${y}V${dn}H${x1 + 8}`, true)}{wire(`M${x1 + kw - 8} ${up}H${R - 52}V${y}`, a)}{wire(`M${x1 + kw - 8} ${dn}H${R - 52}V${y}`, b)}{wire(`M${R - 52} ${y}H${R - 16}`, ok)}<Knife x={x1} y={up} w={kw} on={a} text="Head Teller" /><Knife x={x1} y={dn} w={kw} on={b} text="dopo 1/1/2006" /></>}
              <Bulb x={R - 8} y={y - 14} on={ok} />
            </>
          );
        }}
      </Scene>
      <Stats items={[[num(hit.length), "righe passano", C.ok], [num(18 - hit.length), "scartate"]]} />
      <About title={`${e.lname}: ${ok ? "passa" : "scartato"}`} text={WH[k][2]} h={58} />
    </>
  );
}

// ---- le parentesi -----------------------------------------------------------------------------------------------------------------------------
const TE = (e) => e.title === "Teller";
const PAR = {
  libro: ["Quella del libro", "WHERE (title = 'Head Teller' AND start_date > '2006-01-01')\n   OR (title = 'Teller' AND start_date > '2007-01-01')", (e) => (HT(e) && AFTER("2006-01-01")(e)) || (TE(e) && AFTER("2007-01-01")(e)), "Due gruppi, ognuno con la sua data: i capi cassa dal 2006, i cassieri dal 2007."],
  senza: ["Senza parentesi", "WHERE title = 'Head Teller' OR title = 'Teller'\n  AND start_date > '2007-01-01'", (e) => HT(e) || (TE(e) && AFTER("2007-01-01")(e)), "Per il server `and` lega più stretto di `or`. La data vale quindi **solo per i cassieri**, e John Blake, assunto nel 2004, passa lo stesso."],
  spostate: ["Attorno a or", "WHERE (title = 'Head Teller' OR title = 'Teller')\n  AND start_date > '2007-01-01'", (e) => (HT(e) || TE(e)) && AFTER("2007-01-01")(e), "Le stesse parole di prima, con due parentesi in più. Adesso la data vale per tutti e due i ruoli."],
};
export const group = (k) => STAFF.filter(PAR[k][2]);
function Parens() {
  const [k, setK] = useState("libro"), hit = group(k);
  return (
    <>
      <Toggle label="Dove sono le parentesi" value={k} onChange={setK} options={Object.entries(PAR).map(([id, a]) => [id, a[0]])} />
      <Code lang="sql" text={`SELECT emp_id, fname, lname, start_date, title\nFROM employee\n${PAR[k][1]};`} on={[2, 3]} label="La query" />
      <Scene h={390} label={`Passano ${hit.length} righe: ${hit.map((e) => e.lname).join(", ")}`}>{(w) => { const n = w < 560; return <><StaffSheet w={w} n={n} x={n ? 2 : 8} on={PAR[k][2]} />{w > 600 && hit.map((e, i) => <Slip key={e.id} x={w - Math.min(130, (w - 380) / 2)} y={42 + i * 47} w={Math.min(230, w - 400)} h={40} title={`${e.fname} ${e.lname}`} sub={`${e.title}, ${e.start.slice(0, 4)}`} color={C.ok} pin={false} />)}</>; }}</Scene>
      <Stats items={[[num(hit.length), "righe passano", C.ok]]} />
      <About title={PAR[k][0]} text={PAR[k][3]} h={84} />
    </>
  );
}

// ---- group by e having: le vaschette ---------------------------------------------------------------------------------------------------------------
const PLACE = ask("SELECT e.lname, d.name FROM employee e INNER JOIN department d ON e.dept_id = d.dept_id ORDER BY e.emp_id").rows, DEPS = ["Administration", "Loans", "Operations"];
export const counts = (k = 18) => DEPS.map((d) => PLACE.slice(0, k).filter((p) => p[1] === d).length);
function Groups() {
  const [cut, setCut] = useState(false), s = useStepper(18, { ms: 260 }), n = counts(s.step), done = s.t >= 18, now = PLACE[s.step], f = s.t - s.step;
  return (
    <>
      <Code lang="sql" text={`SELECT d.name, count(e.emp_id) num_employees\nFROM department d INNER JOIN employee e\n  ON d.dept_id = e.dept_id\nGROUP BY d.name${cut ? "\nHAVING count(e.emp_id) > 2;" : ";"}`} on={cut ? [3, 4] : [3]} label="La query" />
      <div className="controls"><Tick checked={cut} onChange={setCut}>Aggiungi having: solo i reparti con più di due persone</Tick></div>
      <Scene h={270} floor={248} label={DEPS.map((d, i) => `${d}: ${n[i]}`).join(", ")}>
        {(w, k) => { const X = DEPS.map((_, i) => w * (i + 0.5) / 3), tw = k ? w / 3 - 14 : 168; return <>{DEPS.map((d, i) => <Tray key={d} x={X[i]} y={244} w={tw} name={k ? ["Admin.", "Loans", "Operat."][i] : d} n={n[i]} off={cut && done && n[i] <= 2} color={cut && done && n[i] <= 2 ? C.bad : INK.department} />)}{now && f > 0 && <Slip x={lerp(w / 2, X[DEPS.indexOf(now[1])], ease(f))} y={lerp(20, 130, ease(f))} w={k ? 84 : 110} h={30} title={now[0]} color={INK.employee} pin={false} on />}{cut && done && <Label x={X[1]} y={132} bold color="#fca5a5">having lo scarta</Label>}</>; }}
      </Scene>
      <Stepper s={s} />
      <Console {...PSQL} lines={[done ? reply(`SELECT d.name, count(e.emp_id) num_employees FROM department d INNER JOIN employee e ON d.dept_id = e.dept_id GROUP BY d.name ${cut ? "HAVING count(e.emp_id) > 2" : ""} ORDER BY d.name`) : { out: "…" }]} min={6} />
    </>
  );
}

// ---- order by: due colonne, una dopo l'altra -----------------------------------------------------------------------------------------------------------
const ORD = {
  no: ["", "Nessun ordine richiesto: le righe arrivano come il server le trova. Qui sembra l'ordine dei conti, ma **nessuno lo garantisce**."],
  uno: ["ORDER BY open_emp_id", "I conti dello stesso dipendente sono finalmente vicini. Dentro ogni blocco, però, i prodotti sono alla rinfusa."],
  due: ["ORDER BY open_emp_id, product_cd", "Prima il dipendente. **A parità di dipendente**, il prodotto in ordine alfabetico."],
  scambio: ["ORDER BY product_cd, open_emp_id", "Le stesse due colonne, scambiate. Adesso comanda il prodotto, e i blocchi dei dipendenti si spezzano."],
};
const TONE = { 1: C.client, 10: C.cache, 13: C.server, 16: C.ok };
export const blocks = (k) => { const r = ask(`SELECT open_emp_id, product_cd FROM account ${ORD[k][0]}`).rows; return r.filter((x, i) => !i || x[0] !== r[i - 1][0]).length; };
function Order() {
  const [k, setK] = useState("uno"), r = ask(`SELECT open_emp_id, product_cd FROM account ${ORD[k][0]}`).rows;
  return (
    <>
      <Toggle label="L'ordine" value={k} onChange={setK} options={[["no", "Nessuno"], ["uno", "open_emp_id"], ["due", "open_emp_id, product_cd"], ["scambio", "product_cd, open_emp_id"]]} />
      <Code lang="sql" text={`SELECT open_emp_id, product_cd\nFROM account${k === "no" ? ";" : `\n${ORD[k][0]};`}`} on={k === "no" ? [] : [2]} label="La query" />
      <Scene h={(w, n) => (n ? 296 : 268)} label={`24 righe, ${blocks(k)} blocchi di dipendenti`}>{(w, n) => { const two = [r.slice(0, 12), r.slice(12)]; return two.map((rows, j) => { const cw = n ? (w - 16) / 2 : 250, at = lay({ name: j ? undefined : "risultato", cols: [{ name: n ? "emp" : "open_emp_id" }, { name: n ? "prod" : "product_cd" }], rows, x: n ? 4 + j * (cw + 8) : w / 2 - 270 + j * 290, y: j ? 33 : 8, w: cw, rh: 18, bare: true }); return <g key={j}><Sheet at={at} color={INK.out} row={(i) => TONE[rows[i][0]]} /></g>; }); }}</Scene>
      <Stats items={[[num(blocks(k)), "blocchi di righe dello stesso dipendente"]]} />
      <About title={k === "no" ? "Così come vengono" : ORD[k][0]} text={ORD[k][1]} h={58} />
      <Say>Il risultato è uno solo, diviso in due fogli per farlo stare qui. Ogni colore è un dipendente.</Say>
    </>
  );
}

// ---- asc e desc: le pile di monete --------------------------------------------------------------------------------------------------------------------------
function Direction() {
  const [d, setD] = useState("DESC"), [top, setTop] = useState(true), r = ask(`SELECT account_id, avail_balance FROM account ORDER BY avail_balance ${d}`).rows, max = 50000;
  return (
    <>
      <Toggle label="Il verso" value={d} onChange={setD} options={[["ASC", "asc", "dal più piccolo"], ["DESC", "desc", "dal più grande"]]} />
      <Code lang="sql" text={`SELECT account_id, product_cd, open_date, avail_balance\nFROM account\nORDER BY avail_balance${d === "DESC" ? " DESC" : ""};`} on={[2]} label="La query" />
      <div className="controls"><Tick checked={top} onChange={setTop}>Segna le prime cinque righe</Tick></div>
      <Scene h={236} floor={204} label={`I 24 saldi in ordine ${d === "DESC" ? "decrescente" : "crescente"}: il primo è ${r[0][1]}`}>{(w, n) => { const list = n ? [...r.slice(0, 8)] : r, dx = (w - 24) / list.length; return list.map(([id, v], i) => <g key={id}><Coins x={12 + dx * (i + 0.5)} y={200} w={Math.min(26, dx - 5)} h={(+v / max) * 160} on={top && i < 5} dim={top && i >= 5} /><Label x={12 + dx * (i + 0.5)} y={225} mono color={top && i < 5 ? "#fff" : "#9aa5b1"}>{id}</Label></g>); }}</Scene>
      <Console {...PSQL} lines={[{ out: ask(`SELECT account_id, product_cd, open_date, avail_balance FROM account ORDER BY avail_balance ${d} LIMIT 5`).text.replace("(5 rows)", " …\n(24 rows)") }]} min={8} />
      <Say>Sotto ogni pila c'è il numero del conto. Il 25 ha zero dollari: la pila è solo un segno per terra.</Say>
    </>
  );
}

// ---- ordinare per un conto: le ultime tre cifre ------------------------------------------------------------------------------------------------------------------
const EXP = { cust: ["cust_id", "Il numero del cliente. Le aziende, arrivate dopo, sono in fondo."], fed: ["fed_id", "Il codice per intero, letto da sinistra: tutte le aziende cominciano con `04`, e vanno in cima."], fine: ["RIGHT(fed_id, 3)", "Solo le ultime tre cifre. Persone e aziende si mescolano, e due codici diversi finiscono vicini perché **finiscono** uguale."] };
export const byEnd = (k) => ask(`SELECT cust_id, cust_type_cd, city, state, fed_id, RIGHT(fed_id, 3) FROM customer ORDER BY ${EXP[k][0]}${k === "fine" ? ", cust_id" : ""}`).rows;
function Expr() {
  const [k, setK] = useState("fine"), r = byEnd(k);
  return (
    <>
      <Toggle label="order by" value={k} onChange={setK} options={Object.entries(EXP).map(([id, a]) => [id, a[0]])} />
      <Code lang="sql" text={`SELECT cust_id, cust_type_cd, city, state, fed_id\nFROM customer\nORDER BY ${EXP[k][0]};`} on={[2]} label="La query" />
      <Scene h={320} label={`I clienti nell'ordine ${r.map((x) => x[0]).join(", ")}`}>{(w, n) => { const pickd = n ? [0, 1, 4] : [0, 1, 2, 3, 4], names = ["cust_id", n ? "type" : "cust_type_cd", "city", "state", "fed_id"], d = { name: "risultato", cols: pickd.map((i) => ({ name: names[i] })), rows: r.map((x) => pickd.map((i) => x[i])), rh: 19.5, pad: n ? 5 : 9 }, q = lay(d), at = lay({ ...d, x: Math.max(4, (w - q.w - (n ? 0 : 60)) / 2), y: 8 }), last = pickd.length - 1; return <><Sheet at={at} color={INK.customer} row={(i) => (r[i][1] === "B" ? C.cache : null)} />{k === "fine" && r.map((x, i) => { const [, cy] = at.cell(i, last), l = x[4].length * 7.8, tx = at.X[last] + at.pad + l - 25; return <g key={x[0]}><rect x={tx} y={cy - 8.5} width={27} height={17} rx={3} fill={C.ok} fillOpacity={0.55} stroke="#0b0f16" strokeWidth={0.8} /></g>; })}</>; }}</Scene>
      <About title={EXP[k][0]} text={EXP[k][1]} h={58} />
      <Say>In arancione le quattro aziende. Di 1 e 10, che finiscono tutti e due con 111, nessuno dice chi va prima.</Say>
    </>
  );
}

// ---- ordinare per posizione ----------------------------------------------------------------------------------------------------------------------------------------
const COLS = ["emp_id", "title", "start_date", "fname", "lname"];
export const placed = (list, by) => ask(`SELECT ${list.join(", ")} FROM employee ORDER BY ${by}`).rows;
function Position() {
  const [more, setMore] = useState(false), [names, setNames] = useState(false), list = more ? ["emp_id", "dept_id", ...COLS.slice(1)] : COLS, by = names ? "title, lname" : "2, 5", used = names ? [list.indexOf("title"), list.indexOf("lname")] : [1, 4], r = placed(list, by);
  return (
    <>
      <div className="controls"><Tick checked={more} onChange={setMore}>Aggiungi dept_id come seconda colonna</Tick></div>
      <Toggle label="order by" value={names} onChange={setNames} options={[[false, "2, 5", "per posizione"], [true, "title, lname", "per nome"]]} />
      <Code lang="sql" text={`SELECT ${list.join(", ")}\nFROM employee\nORDER BY ${by};`} on={[2]} label="La query" />
      <Scene h={272} min={640} label={`Ordinato per ${used.map((i) => list[i]).join(" e poi ")}. Prima riga: ${r[0].join(", ")}`}>{(w) => { const d = { cols: list.map((name) => ({ name })), rows: r.slice(0, 9), pad: 10, rh: 21 }, q = lay(d), at = lay({ ...d, x: Math.max(4, (w - q.w) / 2), y: 44 }); return <><Sheet at={at} color={INK.out} cell={(i, c) => (c === used[0] ? "#c9b8ff" : c === used[1] ? "#ffe08a" : null)} />{list.map((c, i) => <Ordinal key={c} x={at.X[i] + at.W[i] / 2} y={22} n={i + 1} on={!names && (i === 1 || i === 4)} color={i === 1 ? C.server : C.cache} />)}</>; }}</Scene>
      <Say>{more && !names ? "Nessun errore. Ma adesso la colonna 2 è `dept_id` e la 5 è `fname`: l'ordine è cambiato, e la query non dice perché." : more ? "Con i nomi l'ordine resta quello di prima, anche con una colonna in più." : "Viola è la prima colonna che decide, giallo la seconda. Qui ci sono le prime nove righe."}</Say>
    </>
  );
}

export const scenes = { interruttori: Where, parentesi: Parens, vaschette: Groups, fila: Order, monete: Direction, codici: Expr, posizioni: Position };
const cnt = (w) => ask(`SELECT emp_id FROM employee ${w}`).rows.length;
export const checks = [
  { name: "libro, p. 52-54: 4, 2 e 15 righe", got: () => ["una", "and", "or"].map((k) => pass(k).length), want: [4, 2, 15] },
  { name: "la figura e il motore contano uguale", got: () => ["una", "and", "or"].map((k) => cnt(WH[k][0])), want: [4, 2, 15] },
  { name: "libro, p. 54: con le parentesi 5 righe; le altre due 7 e 4", got: () => ["libro", "senza", "spostate"].map((k) => [group(k).length, cnt(PAR[k][1])]), want: [[5, 5], [7, 7], [4, 4]] },
  { name: "libro, p. 55: Administration 3, Operations 14, e Loans 1", got: () => counts(), want: [3, 1, 14] },
  { name: "libro, p. 56-57: il dipendente 1 ha CD CD CHK CHK CHK MM MM SAV", got: () => ask("SELECT product_cd FROM account WHERE open_emp_id = 1 ORDER BY product_cd").rows.map((r) => r[0]).join(" "), want: "CD CD CHK CHK CHK MM MM SAV" },
  { name: "quattro blocchi quando comanda il dipendente", got: () => [blocks("uno"), blocks("due")], want: [4, 4] },
  { name: "libro, p. 57: i saldi più alti", got: () => ask("SELECT account_id FROM account ORDER BY avail_balance DESC LIMIT 4").rows.map((r) => r[0]), want: ["29", "28", "24", "15"] },
  { name: "libro, p. 58: 1, 10, 2, 11, 3, 12 per le ultime tre cifre", got: () => byEnd("fine").slice(0, 6).map((r) => r[0]), want: ["1", "10", "2", "11", "3", "12"] },
  { name: "libro, p. 59: per posizione 2, 5 si comincia da Blake", got: () => placed(COLS, "2, 5").slice(0, 5).map((r) => r[4]), want: ["Blake", "Fleming", "Markham", "Roberts", "Gooding"] },
];

const W = "La clausola where", O = "La clausola order by";
export const lessons = [
  {
    id: "where", n: "14", part: W, title: "Chi passa e chi no", subtitle: "Una condizione, poi due", pages: "52–54",
    open: `Quasi tutte le query viste finora hanno restituito **ogni riga** della tabella. Con 18 dipendenti va ancora bene, con due milioni di ordini no. E poi di solito la domanda è un'altra: chi sono i capi cassa? Chi è arrivato dopo il 2006? A scartare le righe che non interessano pensa \`where\`.`,
    blocks: [
      { type: "text", ref: "where", title: "Una prova per ogni riga", body: `La clausola \`where\` contiene una o più **condizioni**. Il server le prova su ogni riga: se il risultato è vero la riga resta, altrimenti è scartata. Con più condizioni si usano gli operatori \`and\`, \`or\` e \`not\`.

• Con **and** devono essere vere **tutte**.
• Con **or** ne basta **una**.` },
      { type: "scene", id: "interruttori", title: "Interruttori in fila, o affiancati", intro: "Tocca un dipendente e cambia l'operatore. Prova Blake con `and` e poi con `or`.", caption: "Le due condizioni sono quelle del libro. Un interruttore chiuso è una condizione vera." },
      { type: "text", title: "Più condizioni non vuol dire meno righe", body: `Aggiungere una condizione con \`and\` può solo **togliere** righe: da 4 a 2. Aggiungerla con \`or\` può solo **farne entrare** altre: da 4 a 15. Nel secondo caso ci sono tutti e quattro i capi cassa, più chiunque sia arrivato dopo il primo gennaio 2006.` },
      { type: "check", id: "c-where", q: "In italiano: «mostrami i capi cassa **e** i cassieri». Quale condizione scrivi?", answer: 2, options: [
        ["`title = 'Head Teller' AND title = 'Teller'`", "È la parola che hai detto, ma nessuno ha due ruoli insieme: zero righe. La «e» dell'italiano unisce due gruppi, `and` chiede due cose alla stessa riga."],
        ["`title = 'Head Teller' AND 'Teller'`", "`'Teller'` da solo non è una condizione. PostgreSQL risponde con un errore, MySQL no, e fa qualcosa che non volevi."],
        ["`title = 'Head Teller' OR title = 'Teller'`", "Per ogni riga la domanda è: è un capo cassa, oppure un cassiere? Basta un sì."]] },
    ],
    recap: ["`where` tiene le righe per cui la condizione è vera.", "Con `and` devono essere vere tutte le condizioni, con `or` almeno una."],
    words: [["Condizione di filtro (filter condition)", "Una prova che il server fa su ogni riga."], ["And, or, not", "Gli operatori che combinano o rovesciano le condizioni."]],
  },
  {
    id: "parentesi", n: "15", part: W, title: "Dire che cosa va con che cosa", subtitle: "And e or insieme", pages: "54",
    open: `Con un operatore solo non ci si può sbagliare. Ma la richiesta vera è spesso più storta: i capi cassa arrivati dal 2006 in poi, **oppure** i cassieri arrivati dal 2007. Qui servono tutti e due gli operatori, e nasce una domanda che nel parlato non si nota: **la data vale per chi?**`,
    blocks: [
      { type: "text", ref: "where", title: "Le parentesi raggruppano", body: `Le **parentesi** tengono insieme le condizioni che vanno valutate insieme. Prima si guarda dentro ogni gruppo, poi si combinano i risultati.` },
      { type: "scene", id: "parentesi", title: "Le stesse parole, tre risposte", intro: "Confronta la seconda e la terza: cambiano solo le parentesi.", caption: "La prima query è del libro. Le altre due le abbiamo aggiunte per mostrare che cosa succede se le parentesi mancano o si spostano." },
      { type: "text", title: "Per chi legge dopo", body: `Il server ha la sua regola: senza parentesi, \`and\` viene prima di \`or\`. Il consiglio dell'autore è di non affidarsi alla memoria, e di mettere **sempre** le parentesi quando mescoli operatori diversi. Così tu, il server e chi modificherà la query fra un anno leggete la stessa cosa.` },
      { type: "rule", body: "Se nella stessa `where` ci sono sia `and` sia `or`, metti le parentesi." },
      { type: "work", body: "In un'app con più clienti il guaio classico è `WHERE company_id = 7 AND status = 'open' OR status = 'late'`. Le righe `late` arrivano da **tutte** le aziende. Nessun errore, e dati di altri sullo schermo." },
      { type: "check", id: "c-par", q: "Quale di queste due è uguale a `a OR b AND c`?", answer: 0, options: [
        ["`a OR (b AND c)`", "`and` lega per primo. Le parentesi qui non cambiano niente, rendono solo visibile quello che il server fa già."],
        ["`(a OR b) AND c`", "È come la si legge da sinistra a destra. Il server però non legge così."],
        ["Tutte e due", "Se `a` è vera e `c` è falsa, la prima passa e la seconda no."]] },
    ],
    recap: ["Le parentesi dicono quali condizioni vanno valutate insieme.", "Senza, `and` viene prima di `or`: spesso non è quello che intendevi."],
    words: [["Parentesi (parentheses)", "Raggruppano le condizioni quando gli operatori sono diversi."]],
  },
  {
    id: "gruppi", n: "16", part: "Group by e having", title: "Non le persone, i reparti", subtitle: "Un'occhiata ai gruppi", pages: "54–55",
    open: `Finora ogni riga del risultato era una riga presa da una tabella: un dipendente, un conto. A volte però non vuoi l'elenco, vuoi **la tendenza**: quante persone ci sono in ogni reparto? Nessuna riga contiene quel numero. Bisogna cucinare un po' i dati, prima di servirli. L'autore ne dà solo un assaggio.`,
    blocks: [
      { type: "text", ref: "group", title: "Prima si raggruppa, poi si conta", body: `\`group by\` mette insieme le righe che hanno lo stesso valore in una colonna. Da quel momento il risultato ha **una riga per gruppo**, e su ogni gruppo si può fare un conto, per esempio \`count\`.

\`having\` filtra i gruppi, come \`where\` filtra le righe.` },
      { type: "scene", id: "vaschette", title: "Diciotto persone, tre vaschette", intro: "Guarda le schede cadere, poi aggiungi `having`.", caption: "Il risultato con `having` è quello del libro: due reparti su tre." },
      { type: "text", title: "Basta così, per ora", body: `Queste due clausole sono un po' più difficili delle altre quattro. L'autore le nomina perché non ti colgano di sorpresa, e chiede di aspettare il capitolo 8 per usarle davvero. Per adesso basta riconoscerle quando le vedi.` },
      { type: "check", id: "c-gruppi", q: "Vuoi contare solo le persone assunte dopo il 2006, reparto per reparto. Dove metti la condizione sulla data?", answer: 1, options: [
        ["In `having`, perché c'è un `group by`", "`having` lavora sui gruppi già fatti. Lì una singola data di assunzione non si vede più."],
        ["In `where`: scarta le persone prima di raggrupparle", "La data è di ogni persona, quindi si guarda finché ci sono ancora le singole righe."],
        ["In `order by`", "Quella mette in fila, non scarta niente."]] },
    ],
    recap: ["`group by` riduce le righe a una per gruppo.", "`having` filtra i gruppi, `where` filtra le righe."],
    words: [["Group by", "La clausola che raggruppa le righe con lo stesso valore."], ["Having", "La clausola che toglie i gruppi che non interessano."]],
  },
  {
    id: "ordine", n: "17", part: O, title: "Mettere in fila", subtitle: "Una colonna, poi un'altra", pages: "55–57",
    open: `Le righe giuste ci sono. Ma in che ordine arrivano? Lo hai già letto nel capitolo 2 con i cibi di William: **nessuno in particolare**. Se guardi i conti per capire che cosa ha aperto ogni impiegato, i suoi sono sparsi ovunque. L'ordine va chiesto, e c'è una clausola fatta solo per questo.`,
    blocks: [
      { type: "text", ref: "order", title: "Chiedere un ordine", body: `\`order by\` mette in ordine il risultato usando una o più colonne, o anche espressioni costruite sulle colonne. Se ne scrivi due, la seconda decide solo quando la prima **è pari**.` },
      { type: "scene", id: "fila", title: "Chi ha aperto che cosa", intro: "Prova i quattro casi e guarda i colori.", caption: "Dati del libro. L'ultimo caso è nostro: serve a vedere che l'ordine delle colonne conta." },
      { type: "check", id: "c-ordine", q: "Rubrica telefonica: `ORDER BY lname, fname`. Dove finisce Susan Barker rispetto a Robert Tyler?", answer: 0, options: [
        ["Prima: Barker viene prima di Tyler", "Il cognome basta a decidere, e il nome non viene nemmeno guardato."],
        ["Dopo: Susan viene dopo Robert", "Il nome conta solo fra persone con lo stesso cognome."],
        ["Non si può sapere, i nomi e i cognomi si contraddicono", "Non c'è contraddizione: comanda sempre la prima colonna."]] },
    ],
    recap: ["Senza `order by` l'ordine non è garantito.", "Con più colonne, ognuna decide solo i pareggi di quella prima."],
    words: [["Order by", "La clausola che ordina le righe del risultato."]],
  },
  {
    id: "verso", n: "18", part: O, title: "Dal più grande", subtitle: "Ascendente e discendente", pages: "57–58",
    open: `L'ordine alfabetico dei prodotti va dalla A alla Z, ed è quello che ti aspetti. Con i soldi di solito vuoi il contrario: **prima i conti più ricchi**, il resto se ne avanza il tempo. La clausola è la stessa, serve solo dirle da che parte cominciare.`,
    blocks: [
      { type: "text", ref: "ascdesc", title: "Asc è già lì, desc va scritto", body: `Dopo una colonna puoi scrivere \`asc\` (**ascendente**, dal più piccolo) o \`desc\` (**discendente**, dal più grande). \`asc\` è il comportamento normale, quindi in pratica scriverai soltanto \`desc\`.` },
      { type: "scene", id: "monete", title: "I 24 saldi in fila", intro: "Cambia verso.", caption: "Ogni pila è alta in proporzione al saldo. Sul telefono ci sono le prime otto." },
      { type: "text", title: "Le classifiche", body: `L'ordine discendente è quello delle classifiche: «i cinque conti con il saldo più alto». MySQL ha la clausola \`limit\`, che dopo aver ordinato tiene solo le prime righe. Ce l'ha anche PostgreSQL. Non è nello standard ANSI, e la trovi nell'appendice B.` },
      { type: "check", id: "c-verso", q: "`ORDER BY open_emp_id, avail_balance DESC`. A che cosa si riferisce `DESC`?", answer: 2, options: [
        ["A tutte e due le colonne", "Lo pensano in tanti. Per averle tutte e due al contrario va scritto due volte."],
        ["A `open_emp_id`, che comanda", "Vale per la colonna che ha subito prima."],
        ["Solo ad `avail_balance`", "I dipendenti restano dal numero più piccolo, e i conti di ognuno vanno dal più ricco al più povero."]] },
    ],
    recap: ["`desc` ordina dal più grande al più piccolo, e vale solo per la colonna che lo precede."],
    words: [["Ascendente (ascending)", "Dal più piccolo al più grande: è il comportamento normale."], ["Discendente (descending)", "Dal più grande al più piccolo."]],
  },
  {
    id: "calcolo", n: "19", part: O, title: "Ordinare per qualcosa che non c'è", subtitle: "Espressioni in order by", pages: "58–59",
    open: `Per ora abbiamo ordinato per valori scritti nella tabella. Ma a volte il criterio non è salvato da nessuna parte: i nomi per lunghezza, i clienti per le **ultime tre cifre** del codice fiscale. Se puoi calcolarlo, puoi usarlo per ordinare, anche se poi nel risultato non lo mostri.`,
    blocks: [
      { type: "text", ref: "expr", title: "Un'espressione al posto della colonna", body: `In \`order by\` può stare un'**espressione**. L'esempio del libro usa \`right(fed_id, 3)\`, una funzione che prende gli ultimi tre caratteri di un testo. \`fed_id\` è un numero di previdenza per le persone e un codice d'impresa per le aziende.` },
      { type: "scene", id: "codici", title: "Gli stessi clienti, tre file diverse", intro: "Cambia il criterio." },
      { type: "work", body: "Se una lista impaginata ordina per qualcosa che può essere pari, due righe possono scambiarsi di posto fra una pagina e l'altra, e l'utente ne vede una due volte. Aggiungi sempre in fondo una colonna unica: `ORDER BY RIGHT(fed_id, 3), cust_id`." },
      { type: "check", id: "c-calcolo", q: "Vuoi i dipendenti ordinati dal cognome più corto al più lungo, senza vedere la lunghezza nel risultato. Si può?", answer: 1, options: [
        ["No: si ordina solo per le colonne scelte in `select`", "`order by` può usare anche quello che non mostri, come `fed_id` tagliato nella figura."],
        ["Sì: `ORDER BY LENGTH(lname)`", "Il server calcola la lunghezza per ogni riga, la usa per ordinare, e non la mostra."],
        ["Sì, ma prima bisogna salvare la lunghezza in una colonna", "Non serve: si calcola al momento."]] },
    ],
    recap: ["In `order by` puoi mettere un'espressione, anche se nel risultato non compare."],
    words: [["Right()", "Una funzione che restituisce gli ultimi caratteri di un testo."]],
  },
  {
    id: "posizione", n: "20", part: O, title: "Un numero al posto del nome", subtitle: "Ordinare per posizione", pages: "59",
    open: `Ultima scorciatoia del capitolo. Le colonne di \`select\` hanno un posto: la prima, la seconda, la terza. In \`order by\` puoi scrivere **quel numero** invece del nome, e risparmiare qualche tasto. È comodo mentre provi una query a mano. Ed è una piccola trappola, quando la query finisce nel codice.`,
    blocks: [
      { type: "text", ref: "place", title: "2, 5", body: `\`ORDER BY 2, 5\` vuol dire: per la seconda colonna della \`select\`, e poi per la quinta. I numeri sono **segnaposto** (*placeholder*), non valori.` },
      { type: "scene", id: "posizioni", title: "Che cosa succede se la select cambia", intro: "Aggiungi la colonna, poi passa ai nomi." },
      { type: "text", title: "La regola dell'autore", body: `Aggiungere una colonna in \`select\` senza ritoccare i numeri dà risultati inattesi, e nessuno ti avvisa. L'autore usa a volte le posizioni nelle query scritte al volo, **mai nel codice**.` },
      { type: "check", id: "c-posto", q: "`SELECT lname, fname FROM employee ORDER BY 3`. Che cosa succede?", answer: 0, options: [
        ["Un errore: nella select non c'è una terza colonna", "PostgreSQL risponde `ORDER BY position 3 is not in select list`. È il caso fortunato: almeno te ne accorgi."],
        ["Ordina per la terza colonna di `employee`", "Il numero si riferisce alla `select`, non alla tabella."],
        ["Ordina per il numero 3, quindi non ordina", "Un numero intero scritto lì è sempre una posizione."]] },
    ],
    recap: ["I numeri in `order by` sono posizioni nella `select`.", "Vanno bene per una prova veloce. Nel codice si scrivono i nomi."],
    words: [["Segnaposto numerico (numeric placeholder)", "Il posto di una colonna nella select, usato al suo posto in order by."]],
  },
];
