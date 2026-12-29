// «The from Clause»: i tre tipi di tabella, la subquery, la vista, il legame fra due tabelle, i nomignoli
import { useState } from "react";
import { About, C, Code, Console, Stats, Stepper, Story, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Glow, Label, Scene, Shadow } from "kit";
import { Bin, Cabinet, Cord, Cross, Mill, Sheet, Tag, lay } from "objects";
import { Clip, INK, NameTag, Pane, Say } from "./draw.jsx";
import { BANK, PSQL, ask, reply, sheet } from "./bank.js";
import { run } from "./sql.js";

const mini = (name, cols, rows, more) => ({ name, cols: cols.map((c) => ({ name: c })), rows, ...more });
const three = ask("SELECT emp_id, lname FROM employee WHERE emp_id < 4").rows;

// ---- tre cose che from accetta --------------------------------------------------------------------------------------------------------
const KIND = {
  permanente: ["Tabella permanente", "Creata con `CREATE TABLE`. Le righe sono salvate, e ci restano finché qualcuno non le cancella. È il caso normale.", "FROM employee"],
  temporanea: ["Tabella temporanea", "Le righe che tornano da una **subquery**. Esistono mentre la query gira, e poi non ci sono più.", "FROM (SELECT emp_id, lname FROM employee) e"],
  virtuale: ["Tabella virtuale", "Creata con `CREATE VIEW`. Si usa come una tabella, ma di suo **non ha righe**: fa vedere quelle di un'altra.", "FROM employee_vw"],
};
function Kinds() {
  const [k, setK] = useState("permanente");
  return (
    <>
      <Toggle label="Da dove vengono le righe" value={k} onChange={setK} options={Object.entries(KIND).map(([id, a]) => [id, a[0]])} />
      <Scene h={(w, n) => (n ? 330 : 270)} floor={246} label={KIND[k][0]}>
        {(w, n) => {
          const at = lay({ ...mini(k === "virtuale" ? undefined : "employee", ["emp_id", "lname"], three), x: w / 2 - 80, y: 70, w: 160 }), cx = w * (n ? 0.2 : 0.22);
          if (k === "permanente") return <><Cabinet x={n ? 74 : cx} y={242} w={n ? 116 : 160} h={214} labels={["account", "customer", "employee", "product"]} open={[0, 0, 1, 0]} lit={{ 2: [2] }} color={INK.employee} /><Sheet at={{ ...lay({ ...mini("employee", ["emp_id", "lname"], three), x: n ? w - 172 : w * 0.52, y: 84, w: n ? 160 : 200 }) }} color={INK.employee} /><Label x={n ? w - 92 : w * 0.52 + 100} y={226}>salvate sul disco</Label></>;
          if (k === "temporanea") return <><Clip at={at}><Sheet at={at} color={C.server} /></Clip><Bin x={w - (n ? 40 : 120)} y={242} /><Label x={w - (n ? 46 : 120)} y={266}>fra poco</Label></>;
          return <><Pane x={w / 2 - 110} y={44} w={220} h={148} name="employee_vw"><Sheet at={at} color={INK.employee} opacity={0.92} /></Pane><Label x={w / 2} y={236}>le righe sono dietro il vetro</Label></>;
        }}
      </Scene>
      <Code lang="sql" text={KIND[k][2]} label="Come si scrive in from" />
      <About title={KIND[k][0]} text={KIND[k][1]} h={58} />
    </>
  );
}

// ---- la subquery passo per passo ------------------------------------------------------------------------------------------------------------
const IN = "SELECT emp_id, fname, lname, start_date, title\n      FROM employee", OUTER = `SELECT e.emp_id, e.fname, e.lname\nFROM (${IN}) e;`;
const SUBS = [
  ["La query di fuori chiede tre colonne a qualcosa che si chiama `e`. Ma `e` **non esiste ancora**.", []],
  ["Si comincia da dentro le parentesi. La subquery legge `employee` e produce una tabella con **cinque colonne**, sulla cartellina.", [2, 1]],
  ["La tabella temporanea riceve un nome: `e`. Da qui in poi la query di fuori la usa come una tabella qualsiasi.", [2]],
  ["La query di fuori prende tre delle cinque colonne.", [0]],
  ["La risposta è pronta. La cartellina non serve più, e sparisce. `employee` non si è accorta di niente.", []],
];
function Sub() {
  return (
    <Story frames={SUBS.map((x) => x[0])} ms={900}>
      {(t, i) => (
        <>
          <Code lang="sql" text={OUTER} on={SUBS[i][1]} label="Una query dentro un'altra" />
          <Scene h={(w) => (w < 720 ? 420 : 236)} label={`Passo ${i} della subquery`}>
            {(w) => {
              const n = w < 720, d = sheet(`SELECT ${n ? "emp_id, fname, lname, title" : "emp_id, fname, lname, start_date, title"} FROM employee WHERE emp_id < 5`, null), nc = n ? 2 : 14, a = lay({ ...d, x: n ? (w - lay({ ...d, pad: nc }).w) / 2 : 34, y: 42, pad: n ? 2 : 6 }), r = sheet("SELECT emp_id, fname, lname FROM employee WHERE emp_id < 5", "risultato"), q = lay({ ...r, pad: 8 }), b = lay({ ...r, pad: 8, x: n ? (w - q.w) / 2 : w - q.w - 12, y: n ? 236 : 36 });
              const show = i >= 1 ? (i === 4 ? 1 - clamp(t - 3) * 0.88 : clamp(t * 1.4)) : 0;
              return <>{show > 0 ? <Clip at={a} opacity={show}><Sheet at={a} color={C.server} cell={(k, c) => i === 3 && c < 3 && C.server} /></Clip> : <><rect x={a.x - 14} y={a.y - 26} width={a.w + 28} height={a.h + 40} rx={6} fill="none" stroke="#566274" strokeDasharray="6 5" /><Label x={a.x + a.w / 2} y={a.y + 70}>e: non c'è ancora</Label></>}{i >= 2 && i < 4 && <NameTag x={a.x + a.w - 34} y={18} text="e" color={C.server} />}{i >= 3 && <g opacity={i === 3 ? clamp((t - 2) * 1.5) : 1}><Sheet at={b} color={INK.out} /></g>}<Label x={a.x + a.w / 2} y={a.y + a.h + 34}>{i >= 1 && i < 4 ? "le prime 4 righe di 18" : ""}</Label></>;
            }}
          </Scene>
        </>
      )}
    </Story>
  );
}

// ---- la vista: niente righe, solo una definizione ------------------------------------------------------------------------------------------------
const DEFV = "CREATE VIEW employee_vw AS\nSELECT emp_id, fname, lname,\n  EXTRACT(YEAR FROM start_date) AS start_year\nFROM employee;", FULLV = (db) => ask("SELECT emp_id, EXTRACT(YEAR FROM start_date) AS start_year FROM employee WHERE emp_id < 5 ORDER BY emp_id", db);
const MOVED = run(BANK, "UPDATE employee SET start_date = '2009-01-05' WHERE emp_id = 3").db;
const VS = {
  crea: ["1. Crea la vista", DEFV, "CREATE VIEW", "Il server mette via **la query**, nel dizionario dei dati. Nessuna riga viene copiata, nessuna viene generata."],
  usa: ["2. Interrogala", "SELECT emp_id, start_year\nFROM employee_vw;", null, "La tua query viene **fusa** con quella della vista, e ne esce una sola, che lavora su `employee`: `SELECT emp_id, EXTRACT(YEAR FROM start_date) FROM employee`."],
  cambia: ["3. Cambia la tabella", "UPDATE employee SET start_date = '2009-01-05'\nWHERE emp_id = 3;", "UPDATE 1", "Hai toccato solo `employee`. Ma dalla finestra si vede subito il 2009, perché dietro il vetro c'è sempre la tabella vera."],
};
function View() {
  const [k, setK] = useState("usa"), db = k === "cambia" ? MOVED : BANK, raw = ask("SELECT emp_id, lname, start_date FROM employee WHERE emp_id < 5 ORDER BY emp_id", db), v = FULLV(db), [, sql, out, say] = VS[k];
  return (
    <>
      <Toggle value={k} onChange={setK} options={Object.entries(VS).map(([id, a]) => [id, a[0]])} />
      <Scene h={(w) => (w < 660 ? 420 : 236)} label="A sinistra la tabella employee, a destra la vista employee_vw">
        {(w) => {
          const n = w < 660, a = lay({ ...mini("employee", raw.cols, raw.rows), x: n ? (w - 260) / 2 : 14, y: n ? 8 : 40, pad: 7 }), pw = 200, px = n ? (w - pw) / 2 : w - pw - 40, py = n ? 226 : 46, b = lay({ ...mini(undefined, ["emp_id", "start_year"], v.rows), x: px + 14, y: py + 14, w: pw - 28 });
          return <><Cable points={n ? [[w / 2, a.end], [w / 2, py - 8]] : [[a.x + a.w, 110], [px - 12, 110]]} color={C.server} w={4} /><Sheet at={a} color={INK.employee} row={(r) => r === 2 && k === "cambia" && C.cache} /><Pane x={px} y={py} w={pw} h={136} name="employee_vw" shut={k === "crea"}>{k !== "crea" && <Sheet at={b} color={C.server} row={(r) => r === 2 && k === "cambia" && C.cache} />}{k === "crea" && <><Label x={px + pw / 2} y={py + 62} color="#d9c293">dentro c'è solo</Label><Label x={px + pw / 2} y={py + 82} color="#d9c293">la definizione</Label></>}</Pane></>;
        }}
      </Scene>
      <Console {...PSQL} lines={[{ ask: sql }, { out: out || ask("SELECT emp_id, EXTRACT(YEAR FROM start_date) AS start_year FROM employee LIMIT 4").text.replace("(4 rows)", " …\n(18 rows)") }]} min={9} />
      <About title={VS[k][0].slice(3)} text={say} h={84} />
    </>
  );
}

// ---- il legame: da dept_id al nome -----------------------------------------------------------------------------------------------------------------------
const EMP = ask("SELECT emp_id, lname, dept_id FROM employee WHERE emp_id < 9 ORDER BY emp_id").rows, DEP = ask("SELECT dept_id, name FROM department").rows;
export const lookup = (e) => [e[0], e[1], DEP.find((d) => d[0] === e[2])[1]];
function Link() {
  const s = useStepper(EMP.length, { ms: 800, from: 1 }), i = Math.max(0, Math.ceil(s.t - 1e-6) - 1), e = EMP[i], hit = DEP.findIndex((d) => d[0] === e[2]), f = s.t - Math.floor(s.t - 1e-6 < 0 ? 0 : s.t - 1e-6);
  return (
    <>
      <Code lang="sql" on={[2]} label="La query con il legame" text={"SELECT employee.emp_id, employee.lname, department.name AS dept_name\nFROM employee INNER JOIN department\n  ON employee.dept_id = department.dept_id;"} />
      <Scene h={(w) => (w < 700 ? 640 : 250)} label={`${e[1]} ha dept_id ${e[2]}: in department è ${DEP[hit][1]}`}>
        {(w) => {
          const n = w < 700, a = lay({ name: "employee", cols: [{ name: "emp_id", key: "pk" }, { name: "lname" }, { name: "dept_id", key: "fk" }], rows: EMP, x: n ? 6 : 8, y: 8, pad: n ? 5 : 7 }), b = lay({ name: "department", cols: [{ name: "dept_id", key: "pk" }, { name: "name" }], rows: DEP, x: n ? w - 214 : a.x + a.w + 74, y: n ? 258 : 60, pad: n ? 3 : 6 }), done = EMP.slice(0, s.step).map(lookup), c = lay({ name: "risultato", cols: [{ name: "emp_id" }, { name: "lname" }, { name: "dept_name" }], rows: EMP.map((_, r) => done[r] || ["", "", ""]), x: n ? 6 : w - 296, y: n ? 392 : 8, w: 286 }), p = a.cell(i, 2), q = b.cell(hit, 0);
          return <><Sheet at={a} color={INK.employee} row={(r) => r === i && C.client} cell={(r, k) => r === i && k === 2 && C.cache} /><Sheet at={b} color={INK.department} row={(r) => r === hit && C.cache} /><Sheet at={c} color={INK.out} row={(r) => r === s.step - 1 && C.ok} /><Cord a={[a.x + a.w, p[1]]} b={[b.x, q[1]]} color={C.cache} on sag={n ? 4 : 14} />{s.t % 1 > 0.02 && <Tag x={lerp(a.x + a.w, b.x, ease(f))} y={lerp(p[1], q[1], ease(f))} text={e[2]} color={C.cache} />}</>;
        }}
      </Scene>
      <Stepper s={s} />
      <About title={`${e[1]}: dept_id ${e[2]}`} text={`Il server cerca il **${e[2]}** fra i \`dept_id\` di \`department\`, e trova ${DEP[hit][1]}.`} h={40} />
    </>
  );
}

// ---- i nomignoli delle tabelle ---------------------------------------------------------------------------------------------------------------------------------
const NICK = {
  interi: ["Nomi interi", "SELECT employee.emp_id, employee.fname, employee.lname,\n  department.name dept_name\nFROM employee INNER JOIN department\n  ON employee.dept_id = department.dept_id;", "Ogni colonna porta davanti il nome della sua tabella. Si capisce, ma è lungo."],
  alias: ["Alias", "SELECT e.emp_id, e.fname, e.lname,\n  d.name dept_name\nFROM employee e INNER JOIN department d\n  ON e.dept_id = d.dept_id;", "`employee` diventa `e` e `department` diventa `d`, solo per questa query. Il risultato è identico."],
  as: ["Alias con as", "SELECT e.emp_id, e.fname, e.lname,\n  d.name AS dept_name\nFROM employee AS e INNER JOIN department AS d\n  ON e.dept_id = d.dept_id;", "Come per le colonne, `as` è facoltativo. L'autore dice che metà dei colleghi che ha conosciuto lo usa e metà no."],
  misto: ["Mescolati", "SELECT employee.emp_id, e.fname, e.lname,\n  d.name dept_name\nFROM employee e INNER JOIN department d\n  ON e.dept_id = d.dept_id;", "Se dai un nomignolo a una tabella, in quella query **il nome vero non vale più**. PostgreSQL se ne accorge, e suggerisce quello giusto."],
};
function Nick() {
  const [k, setK] = useState("alias"), [, sql, say] = NICK[k], a = ask(sql), nick = k !== "interi";
  return (
    <>
      <Toggle value={k} onChange={setK} options={Object.entries(NICK).map(([id, x]) => [id, x[0]])} />
      <Scene h={150} label={nick ? "employee porta il cartellino e, department il cartellino d" : "Le due tabelle senza cartellini"}>{(w, n) => { const A = lay({ ...mini("employee", ["emp_id", "lname", "dept_id"].slice(n ? 1 : 0), EMP.slice(0, 2).map((r) => r.slice(n ? 1 : 0))), x: 6, y: 34, pad: n ? 4 : 10 }), B = lay({ ...mini("department", ["dept_id", "name"].slice(0), DEP.slice(0, 2)), x: 0, y: 34, pad: n ? 3 : 10 }), g = lay({ ...mini("department", ["dept_id", "name"], DEP.slice(0, 2)), x: w - B.w - 6, y: 34, pad: n ? 3 : 10 }); return <><Sheet at={A} color={INK.employee} /><Sheet at={g} color={INK.department} />{nick && <><NameTag x={A.x + (n ? 92 : 122)} y={42} text="e" color={INK.employee} /><NameTag x={g.x + (n ? 98 : 134)} y={42} text="d" color={INK.department} /></>}</>; }}</Scene>
      <Console {...PSQL} lines={[{ ask: sql }, a.error ? { err: a.text } : { out: ask(sql.replace(";", " LIMIT 3;")).text.replace("(3 rows)", " …\n(18 rows)") }]} min={12} />
      <About title={`${sql.replace(/\s+/g, " ").length} caratteri`} text={say} h={58} />
    </>
  );
}

export const scenes = { tipi: Kinds, cartellina: Sub, finestra: View, legame: Link, cartellini: Nick };
const J = "FROM employee e INNER JOIN department d ON e.dept_id = d.dept_id";
export const checks = [
  { name: "libro, p. 49: la subquery dà 18 righe e 3 colonne", got: () => { const a = ask(OUTER); return [a.rows.length, a.cols.length]; }, want: [18, 3] },
  { name: "libro, p. 50: gli anni della vista", got: () => ask("SELECT EXTRACT(YEAR FROM start_date) y FROM employee ORDER BY emp_id").rows.map((r) => r[0]).join(" "), want: "2005 2006 2005 2006 2007 2008 2008 2006 2006 2006 2004 2007 2004 2006 2007 2005 2006 2006" },
  { name: "cambiando la tabella cambia la vista", got: () => FULLV(MOVED).rows[2][1], want: "2009" },
  { name: "libro, p. 51: i reparti dei primi otto", got: () => EMP.map(lookup).map((r) => r[2]), want: ask(`SELECT d.name ${J} WHERE e.emp_id < 9 ORDER BY e.emp_id`).rows.map((r) => r[0]) },
  { name: "libro, p. 52: con e senza alias lo stesso risultato", got: () => ["interi", "alias", "as"].map((k) => ask(NICK[k][1]).rows.length), want: [18, 18, 18] },
  { name: "mescolare nome e alias è un errore", got: () => ask(NICK.misto[1]).error?.hint, want: 'Perhaps you meant to reference the table alias "e".' },
];

const F = "La clausola from";
export const lessons = [
  {
    id: "tipi", n: "9", part: F, title: "Che cosa può stare in from", subtitle: "Tre tipi di tabella", pages: "48–49",
    open: `Per ora in \`from\` c'è sempre stata una tabella sola, creata da qualcuno e salvata sul disco. Si direbbe che \`from\` è l'elenco delle tabelle, e molti libri si fermano lì. L'autore allarga la definizione in due direzioni: **che cosa conta come tabella**, e che cosa bisogna dire quando ce n'è più di una.`,
    blocks: [
      { type: "text", ref: "from", title: "Una definizione più larga", body: `La clausola \`from\` dice quali tabelle usa la query, **e come sono collegate fra loro**. Sono due idee diverse. In questa lezione e nelle prossime due guardiamo la prima, poi passiamo al legame.` },
      { type: "text", ref: "tables", title: "Conta solo che ci siano righe", body: `«Tabella» fa pensare a righe salvate da qualche parte. Per \`from\` basta meno: un insieme di righe che stanno insieme. Dove siano, o se siano mai state scritte, non importa. Così le tabelle diventano di tre tipi.` },
      { type: "scene", id: "tipi", title: "Salvata, di passaggio, o soltanto vista", intro: "Prova i tre tipi." },
      { type: "check", id: "c-tipi", q: "Nel capitolo 1 hai letto che il risultato di una query è una tabella. Che cosa ne segue per `from`?", answer: 1, options: [
        ["Niente: in `from` ci vogliono tabelle vere", "Per `from` una tabella è vera se ha righe e colonne, comunque nascano."],
        ["Che in `from` si può mettere un'altra query", "Produce righe e colonne, quindi va bene. È la tabella temporanea della prossima lezione."],
        ["Che ogni risultato viene salvato nel database", "Al contrario: se non lo salvi tu, sparisce appena l'hai ricevuto."]] },
    ],
    recap: ["`from` dice quali tabelle si usano, e come sono collegate.", "Una tabella può essere permanente, temporanea o virtuale."],
    words: [["Tabella permanente (permanent table)", "Creata con create table, con le righe salvate."], ["Tabella temporanea (temporary table)", "Le righe prodotte da una subquery."], ["Tabella virtuale (virtual table)", "Una vista: si usa come una tabella, ma non ha righe sue."]],
  },
  {
    id: "subquery", n: "10", part: F, title: "Una query fra parentesi", subtitle: "Le tabelle fatte da una subquery", pages: "49–50",
    open: `Il primo tipo lo conosci già. Il secondo nasce e muore dentro una query: invece del nome di una tabella scrivi **un'altra \`select\`, fra parentesi**. Sembra un trucco da esperti, ma la regola è quella di sempre: se produce righe e colonne, \`from\` la accetta. Le serve solo un nome.`,
    blocks: [
      { type: "text", ref: "sub", title: "Dentro, poi fuori", body: `Una **subquery** è una query contenuta in un'altra. Sta fra parentesi, e può comparire in vari punti di una \`select\`. Dentro \`from\` fa una cosa precisa: produce una tabella temporanea, che tutte le altre clausole possono vedere e che può essere collegata alle altre tabelle di \`from\`.` },
      { type: "scene", id: "cartellina", title: "Cinque colonne dentro, tre fuori", intro: "Segui la cartellina.", caption: "È l'esempio del libro. L'autore stesso avverte che è semplice e poco utile: serve solo a vedere il meccanismo. Le subquery hanno un capitolo intero, il 9." },
      { type: "text", title: "La e in fondo", body: `Dopo la parentesi c'è una \`e\`: è l'**alias** della tabella temporanea. Non avendo un nome suo, la query di fuori non saprebbe come chiamarla. Per questo scrive \`e.emp_id\`, \`e.fname\`, \`e.lname\`.` },
      { type: "check", id: "c-sub", q: "La subquery non sceglie `dept_id`. La query di fuori può scrivere `e.dept_id`?", answer: 0, options: [
        ["No: sulla cartellina quella colonna non c'è", "La query di fuori vede solo quello che la subquery ha prodotto. Risposta del server: `column e.dept_id does not exist`."],
        ["Sì, perché `dept_id` è in `employee`", "Ma `e` non è `employee`: è la tabella con cinque colonne che ne è uscita."],
        ["Sì, se la subquery ha tutte le righe", "Le righe ci sono tutte. È la colonna che manca."]] },
    ],
    recap: ["Una subquery in `from` crea una tabella che dura una query sola.", "La query di fuori la chiama con il suo alias, e ne vede solo le colonne scelte dentro."],
    words: [["Subquery", "Una query contenuta in un'altra, fra parentesi."]],
  },
  {
    id: "vista", n: "11", part: F, title: "Una finestra sulla tabella", subtitle: "Le viste", pages: "50–51",
    open: `La subquery dura un attimo. Ma se la stessa ti serve ogni giorno, in dieci punti diversi, ricopiarla è un problema: prima o poi due copie diventano diverse. Si può **darle un nome e salvarla nel database**, e da quel momento usarla come una tabella. Si chiama vista, ed è il terzo tipo.`,
    blocks: [
      { type: "text", ref: "view", title: "Una query conservata", body: `Una **vista** (*view*) è una query salvata nel dizionario dei dati. Sembra una tabella e si interroga come una tabella, ma **non ha dati suoi**. Per questo il libro la chiama virtuale. Quando la interroghi, il server fonde la tua query con la sua definizione ed esegue il risultato della fusione.` },
      { type: "scene", id: "finestra", title: "Che cosa c'è dietro il vetro", intro: "Fai i tre passi in ordine, e guarda Tyler nel terzo.", caption: "Il libro usa `YEAR(start_date)`, che è di MySQL. In PostgreSQL si scrive `EXTRACT(YEAR FROM start_date)`. L'aggiornamento del terzo passo è nostro." },
      { type: "text", title: "Perché se ne creano", body: `I motivi del libro sono due: **nascondere colonne** agli utenti, e **semplificare** un database complicato. Con il permesso sulla vista e non sulla tabella, qualcuno può vedere nomi e cognomi senza arrivare mai allo stipendio.` },
      { type: "work", body: "In PostgreSQL esistono anche le *materialized view*: quelle sì che copiano le righe, e vanno rinfrescate con `REFRESH`. Prima di fidarti di una vista in un progetto, guarda quale delle due è." },
      { type: "check", id: "c-vista", q: "Una vista su `account` è lenta. Un collega dice: «strano, avevamo creato la vista proprio per renderla veloce». Che cosa gli rispondi?", answer: 2, options: [
        ["Che va creata di nuovo, i dati saranno vecchi", "Una vista non ha dati, quindi non invecchia."],
        ["Che bisogna metterla in memoria", "Non c'è niente da mettere in memoria: è solo il testo di una query."],
        ["Che una vista accorcia la query da scrivere, non il lavoro da fare", "Viene fusa con la tua query, e il server legge le stesse righe di prima."]] },
    ],
    recap: ["Una vista è una query salvata con un nome, senza righe sue.", "Serve a nascondere colonne e a semplificare, non ad andare più veloci."],
    words: [["Vista (view)", "Una query conservata nel database, che si usa come una tabella."]],
  },
  {
    id: "legame", n: "12", part: F, title: "Dal numero al nome", subtitle: "Collegare due tabelle", pages: "51",
    open: `Nella tabella dei dipendenti il reparto è un numero. Per il server va benissimo, per chi legge no: **chi si ricorda che 3 vuol dire Administration?** Il nome c'è, ma sta in un'altra tabella. È qui che serve la seconda metà della definizione di \`from\`: dire non solo quali tabelle, ma come sono legate.`,
    blocks: [
      { type: "text", ref: "links", title: "Se le tabelle sono due, di' come si toccano", body: `La query del libro prende tre colonne da \`employee\` e una da \`department\`, quindi in \`from\` ci sono tutte e due. Il collegamento si chiama **join**. Il meccanismo è la chiave esterna: ogni dipendente porta con sé il \`dept_id\` del suo reparto.

La condizione si scrive dopo \`on\`, ed è la **condizione di join**: \`employee.dept_id = department.dept_id\`.` },
      { type: "scene", id: "legame", title: "Una ricerca per ogni riga", intro: "Premi play, oppure vai avanti una riga alla volta.", caption: "I primi otto dipendenti. Nel libro la query ha anche `fname`, e dà 18 righe." },
      { type: "text", title: "Non è obbligatorio, è lo standard", body: `Nessun server ti costringe a scrivere il legame dentro \`from\`. Ma è il modo approvato dallo standard ANSI, e quello che funziona allo stesso modo su server diversi. Qui l'autore vuole solo incuriosirti: i join sono il tema dei capitoli 5 e 10.` },
      { type: "check", id: "c-legame", q: "Il reparto 1 cambia nome da Operations a Banking. Quante righe devi aggiornare?", answer: 0, options: [
        ["Una, in `department`", "I dipendenti portano solo il numero. Alla prossima query il join troverà il nome nuovo per tutti."],
        ["Quattordici, una per dipendente", "Sarebbe così se il nome del reparto fosse scritto in `employee`. È proprio quello che le due tabelle evitano."],
        ["Quindici, una e quattordici", "In `employee` il nome non c'è: non c'è niente da cambiare."]] },
    ],
    recap: ["Se in `from` ci sono due tabelle, va detto come si collegano.", "La condizione di join si scrive dopo `on`, e di solito confronta una chiave esterna con una chiave primaria."],
    words: [["Join", "Il collegamento fra due tabelle in una query."], ["Condizione di join (join condition)", "Quello che si scrive dopo on: quando due righe vanno insieme."]],
  },
  {
    id: "nomignoli", n: "13", part: F, title: "Un cartellino per ogni tabella", subtitle: "Gli alias di tabella", pages: "52",
    open: `Con due tabelle nasce un problema nuovo: \`dept_id\` c'è in tutte e due, quindi **di quale parli?** Nella query di prima abbiamo scritto ogni volta il nome intero, \`employee.dept_id\`. Funziona, ma con tre o quattro tabelle la query diventa un muro di parole ripetute. C'è un modo più corto.`,
    blocks: [
      { type: "text", ref: "talias", title: "Due modi di dire quale", body: `Fuori da \`from\`, quando nomini una colonna in \`select\`, \`where\`, \`group by\`, \`having\` o \`order by\`, puoi scrivere:

• il **nome intero** della tabella: \`employee.emp_id\`;
• un **alias di tabella**, un nomignolo che le dai in \`from\` e usi in tutta la query: \`e.emp_id\`.` },
      { type: "scene", id: "cartellini", title: "Quattro versioni della stessa query", intro: "Provale tutte. L'ultima non funziona." },
      { type: "text", title: "Corti, ma sensati", body: `Con gli alias l'istruzione è più compatta e non confonde, **purché li scegli con criterio**. \`e\` per \`employee\` si capisce. \`a\`, \`b\`, \`c\` in ordine di apparizione costringono chi legge a tornare ogni volta in cima.` },
      { type: "work", body: "`column reference \"dept_id\" is ambiguous` è l'errore di chi ha dimenticato il cartellino: la colonna esiste in due tabelle e il server non indovina. Capita anche mesi dopo, quando qualcuno aggiunge a una tabella una colonna che l'altra aveva già. Con il prefisso su ogni colonna non succede." },
      { type: "check", id: "c-nomi", q: "L'alias `e` si scrive in `from`, ma `select` lo usa già alla prima riga. Perché non è un errore?", answer: 1, options: [
        ["Perché il server legge la query due volte", "Non è questo il motivo: conta l'ordine in cui lavorano le clausole."],
        ["Perché `from` viene valutata prima di `select`", "Quando tocca a `select`, il cartellino è già stato messo. È l'ordine delle clausole che hai visto prima."],
        ["Perché `e` è l'iniziale di `employee`", "Il server non guarda le iniziali. Potevi chiamarla `zebra`."]] },
    ],
    recap: ["Un alias di tabella accorcia i nomi e dice a quale tabella appartiene ogni colonna.", "Una volta dato l'alias, in quella query il nome intero non si usa più."],
    words: [["Alias di tabella (table alias)", "Il nomignolo di una tabella, valido in una query sola."]],
  },
];
