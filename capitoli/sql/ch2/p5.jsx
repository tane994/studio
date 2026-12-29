// «The Bank Schema» (tabella 2-10) e l'appendice A, il diagramma ER (figura A-1)
import { useState } from "react";
import { About, C, Console, Toggle } from "base";
import { Glow, Label, Scene } from "kit";
import { Board, Sheet, Slip, lay, mono } from "objects";
import { End, INK } from "./draw.jsx";
import { PSQL } from "./data.js";

// ---- tabella 2-10 ------------------------------------------------------------------------------------------------------------------
const HUE = { chi: C.client, cosa: C.cache, dove: C.server };
export const BANK = [
  ["customer", "chi", "Una persona o un'azienda che la banca conosce.", "William o la ditta di William: per questa tabella sono tutti e due clienti."],
  ["individual", "chi", "Un cliente che non è un'azienda.", "È un **sottotipo** (*subtype*) di `customer`: ogni riga completa un cliente con quello che vale solo per le persone, come nome, cognome e data di nascita."],
  ["business", "chi", "Un cliente che è un'azienda.", "L'altro **sottotipo** di `customer`. Qui ci sono il nome della ditta e la data in cui è stata costituita."],
  ["officer", "chi", "Una persona che può operare per conto di un cliente azienda.", "Un'azienda non va allo sportello da sola: ci va qualcuno per lei."],
  ["product_type", "cosa", "Un gruppo di prodotti con una funzione simile.", "Per esempio i conti da una parte e i prestiti dall'altra."],
  ["product", "cosa", "Un servizio che la banca offre ai clienti.", "Un conto corrente, un mutuo: il servizio in vendita, non quello di qualcuno in particolare."],
  ["account", "cosa", "Un certo prodotto aperto per un certo cliente.", "Mette insieme le altre: **questo** cliente, **questo** prodotto."],
  ["transaction", "cosa", "Una modifica al saldo di un conto.", "Un versamento, un prelievo. Attento al nome: non è la «transazione» del database."],
  ["branch", "dove", "Un luogo dove si fanno operazioni bancarie.", "Una filiale."],
  ["department", "dove", "Un gruppo di dipendenti che svolge una certa funzione della banca.", "Un reparto."],
  ["employee", "dove", "Una persona che lavora per la banca.", "Il cassiere, ma anche chi lo dirige."],
];
function Wall() {
  const [i, setI] = useState(6), [name, , def, more] = BANK[i], rows = ["chi", "cosa", "dove"].map((g) => BANK.map((b, k) => [b, k]).filter(([b]) => b[1] === g));
  return (
    <>
      <Scene h={(w) => (w < 600 ? 432 : 262)} label={`Le undici tabelle della banca. Scelta: ${name}`}>
        {(w) => {
          const n = w < 600, pos = []; let y = n ? 52 : 58;
          rows.forEach((r, g) => { const per = n ? 2 : 4; r.forEach(([, k], j) => { pos[k] = [n ? w * (0.27 + 0.46 * (j % per)) : 210 + (j + 0.5) * ((w - 230) / 4), y + Math.floor(j / per) * 56]; }); pos[`g${g}`] = y; y += n ? Math.ceil(r.length / per) * 56 + 16 : 72; });
          return <><Board w={w} h={n ? 428 : 256} />{!n && ["Con chi lavora", "Che cosa vende", "Chi ci lavora, e dove"].map((t, g) => <Label key={g} x={28} y={pos[`g${g}`] + 5} anchor="start" bold color="#ffe9c4">{t}</Label>)}{BANK.map((b, k) => <g key={k} style={{ cursor: "pointer" }} onClick={() => setI(k)}><Slip x={pos[k][0]} y={pos[k][1]} w={n ? 132 : 142} h={42} title={b[0]} color={HUE[b[1]]} on={k === i} tilt={(k % 3) - 1} /></g>)}</>;
        }}
      </Scene>
      <div className="controls" role="group" aria-label="La tabella">{BANK.map(([t], k) => <button key={t} className="btn" aria-pressed={k === i} onClick={() => setI(k)}>{t}</button>)}</div>
      <About title={name} text={`${def} ${more}`} h={84} />
    </>
  );
}
const NODROP = "ERROR:  cannot drop table person because other objects depend on it\nDETAIL:  constraint fk_fav_food_person_id on table favorite_food depends on table person\nHINT:  Use DROP ... CASCADE to drop the dependent objects too.";
export function drop(order) { const have = new Set(["person", "favorite_food"]); return order.map((t) => { if (t === "person" && have.has("favorite_food")) return false; have.delete(t); return true; }); }
const ORDER = { person: ["person", "favorite_food"], food: ["favorite_food", "person"] };
function Drop() {
  const [k, setK] = useState("person"), did = drop(ORDER[k]), left = ORDER[k].filter((_, i) => !did[i]);
  return (
    <>
      <Toggle label="Quale prima" value={k} onChange={setK} options={[["person", "Prima person"], ["food", "Prima favorite_food"]]} />
      <Scene h={128} label={left.length ? "Resta la tabella person" : "Tutte e due le tabelle sono state tolte"}>{(w, n) => ["person", "favorite_food"].map((t, i) => { const at = lay({ name: t, cols: [{ name: "person_id", key: i ? "fk" : "pk" }, ...(n ? [] : [{ name: i ? "food" : "fname" }])], rows: [["", ""], [""]].map((r) => r.slice(0, n ? 1 : 2)), x: i ? w * 0.54 : w * (n ? 0.04 : 0.18), y: 16, w: n ? 130 : 190 }), gone = !left.includes(t); return <g key={t}>{gone ? <><rect x={at.x} y={at.y} width={at.w} height={at.h} rx={4} fill="none" stroke="#566274" strokeDasharray="6 5" /><Label x={at.x + at.w / 2} y={at.y + at.h / 2 + 4}>tolta</Label></> : <><Glow x={at.x + at.w / 2} y={at.y + 50} r={100} color={C.bad} opacity={0.35} /><Sheet at={at} color={INK.person} /></>}</g>; })}</Scene>
      <Console {...PSQL} lines={ORDER[k].flatMap((t, i) => [{ ask: `DROP TABLE ${t};` }, did[i] ? { out: "DROP TABLE" } : { err: NODROP }])} min={7} />
    </>
  );
}

// ---- come si legge una linea ----------------------------------------------------------------------------------------------------------------
const SIDE = {
  account: ["Partendo da un prodotto", "0n", "Il segno vicino ad `account`: un cerchio, poi una forchetta. **Zero, uno o molti.** Un prodotto può non avere ancora nessun conto, averne uno, o averne migliaia."],
  product: ["Partendo da un conto", "1", "Il segno vicino a `product`: una stanghetta sola, niente cerchio. **Esattamente uno.** Un conto senza prodotto non può esistere, e non può averne due."],
};
const box = (x, y, w, name, pk, rest) => ({ x, y, w, name, pk, rest, h: 25 + (pk.length + rest.length) * 20 + 16 });
function Table({ b, on, dim, choose }) {
  const { x, y, w, name, pk, rest, h } = b, cut = y + 25 + pk.length * 20 + 6;
  return (
    <g opacity={dim ? 0.35 : 1} onClick={choose} style={choose && { cursor: "pointer" }}>
      <text x={x + 2} y={y + 15} fontSize={13} fontWeight={700} fill={on ? "#fff" : "#c9d1d9"} style={mono}>{name}</text>
      <rect x={x + 3} y={y + 26} width={w} height={h - 25} rx={3} fill="#000" opacity={0.45} /><rect x={x} y={y + 22} width={w} height={h - 25} rx={3} fill="url(#o-paper)" stroke={on ? C.client : "#8f8873"} strokeWidth={on ? 3 : 1} /><rect x={x} y={y + 22} width={w} height={cut - y - 22} rx={3} fill={C.client} opacity={0.26} /><line x1={x} x2={x + w} y1={cut} y2={cut} stroke="#6b6453" strokeWidth={1.4} />
      {[...pk, ...rest].map((c, i) => <text key={i} x={x + 8} y={y + 40 + i * 20 + (i >= pk.length ? 6 : 0)} fontSize={13} fontWeight={i < pk.length ? 700 : 400} fill={/\(FK\)/.test(c) ? "#8a4b00" : "#151b23"} style={mono}>{c}</text>)}
    </g>
  );
}
function Line() {
  const [k, setK] = useState("account");
  return (
    <>
      <Toggle label="Da che parte leggi" value={k} onChange={setK} options={[["account", SIDE.account[0]], ["product", SIDE.product[0]]]} />
      <Scene h={(w) => (w < 560 ? 330 : 176)} label={`Fra account e product. Accanto ad account: zero, uno o molti. Accanto a product: uno solo. In evidenza ${k}`}>
        {(w) => {
          const n = w < 560, a = box(n ? (w - 210) / 2 : 40, n ? 6 : 16, 210, "account", ["account_id"], ["product_cd (FK)", "cust_id (FK)", "…"]), p = box(n ? (w - 210) / 2 : w - 250, n ? 204 : 26, 210, "product", ["product_cd"], ["name", "product_type_cd (FK)"]);
          const m = n ? w / 2 : 0, ya = a.y + a.h - 3, yp = p.y + 22, yy = 92, A = n ? [m, ya] : [a.x + a.w, yy], B = n ? [m, yp] : [p.x, yy], G = k === "account" ? A : B;
          return <><Glow x={G[0] + (n ? 0 : k === "account" ? 12 : -10)} y={G[1] + (n ? (k === "account" ? 12 : -10) : 0)} r={46} color={C.cache} /><Table b={a} on={k === "account"} /><Table b={p} on={k === "product"} /><line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#e6edf3" strokeWidth={2} /><End x={A[0]} y={A[1]} dir={n ? "d" : "r"} kind="0n" color={k === "account" ? "#ffd27a" : "#e6edf3"} /><End x={B[0]} y={B[1]} dir={n ? "u" : "l"} kind="1" color={k === "product" ? "#ffd27a" : "#e6edf3"} />{!n && <Label x={w / 2} y={132} mono>product_cd</Label>}</>;
        }}
      </Scene>
      <About title={SIDE[k][0]} text={SIDE[k][2]} h={84} />
    </>
  );
}

// ---- figura A-1, disegnata da capo ----------------------------------------------------------------------------------------------------------------
const B = {
  branch: box(10, 6, 180, "branch", ["branch_id"], ["name", "address", "city", "state", "zip"]),
  department: box(10, 224, 180, "department", ["dept_id"], ["name"]),
  employee: box(330, 6, 230, "employee", ["emp_id"], ["fname", "lname", "start_date", "end_date", "superior_emp_id (FK)", "dept_id (FK)", "title", "assigned_branch_id (FK)"]),
  transaction: box(10, 356, 236, "transaction", ["txn_id"], ["txn_date", "account_id (FK)", "txn_type_cd", "amount", "teller_emp_id (FK)", "execution_branch_id (FK)", "funds_avail_date"]),
  account: box(330, 316, 230, "account", ["account_id"], ["product_cd (FK)", "cust_id (FK)", "open_date", "close_date", "last_activity_date", "status", "open_branch_id (FK)", "open_emp_id (FK)", "avail_balance", "pending_balance"]),
  product: box(670, 330, 196, "product", ["product_cd"], ["name", "product_type_cd (FK)", "date_offered", "date_retired"]),
  product_type: box(670, 190, 196, "product_type", ["product_type_cd"], ["name"]),
  customer: box(330, 648, 230, "customer", ["cust_id"], ["fed_id", "cust_type_cd", "address", "city", "state", "postal_code"]),
  individual: box(670, 560, 196, "individual", ["cust_id (FK)"], ["fname", "lname", "birth_date"]),
  business: box(670, 736, 196, "business", ["cust_id (FK)"], ["name", "state_id", "incorp_date"]),
  officer: box(10, 640, 210, "officer", ["officer_id"], ["cust_id (FK)", "fname", "lname", "title", "start_date", "end_date"]),
};
// [figlia, colonna, madre, segno accanto alla madre, punti dalla figlia alla madre, verso della linea alla figlia e alla madre]
export const LINKS = [
  ["employee", "assigned_branch_id", "branch", "01", [[330, 60], [190, 60]], "l", "r", "Un impiegato lavora in una filiale, o in nessuna. In una filiale lavorano zero, uno o molti impiegati."],
  ["employee", "dept_id", "department", "01", [[330, 196], [260, 196], [260, 262], [190, 262]], "l", "r", "Un impiegato sta in un reparto, o in nessuno."],
  ["employee", "superior_emp_id", "employee", "01", [[560, 150], [610, 150], [610, 60], [560, 60]], "r", "r", "La linea torna sulla **stessa tabella**: il superiore di un impiegato è un altro impiegato. Chi sta in cima non ha un superiore."],
  ["account", "open_branch_id", "branch", "01", [[330, 420], [290, 420], [290, 118], [190, 118]], "l", "r", "La filiale dove il conto è stato aperto. Può mancare."],
  ["account", "open_emp_id", "employee", "01", [[500, 338], [500, 228]], "u", "d", "L'impiegato che ha aperto il conto. Può mancare."],
  ["account", "product_cd", "product", "1", [[560, 400], [670, 400]], "r", "l", "Un conto è di **un** prodotto, sempre. Un prodotto può avere zero, uno o molti conti."],
  ["account", "cust_id", "customer", "1", [[445, 574], [445, 670]], "d", "u", "Un conto è di **un** cliente. Un cliente può avere più conti, o nessuno."],
  ["product", "product_type_cd", "product_type", "1", [[768, 352], [768, 268]], "u", "d", "Ogni prodotto sta in un tipo solo."],
  ["transaction", "account_id", "account", "1", [[246, 500], [330, 500]], "r", "l", "Un movimento riguarda **un** conto. Un conto ha zero, uno o molti movimenti."],
  ["transaction", "teller_emp_id", "employee", "01", [[220, 378], [220, 304], [390, 304], [390, 228]], "u", "d", "Il cassiere che l'ha fatto. Se il movimento è stato fatto al bancomat, non c'è."],
  ["transaction", "execution_branch_id", "branch", "01", [[208, 378], [208, 100], [190, 100]], "u", "r", "La filiale dove è stato fatto. Può mancare."],
  ["individual", "cust_id", "customer", "1", [[670, 620], [620, 620], [620, 710], [560, 710]], "l", "r", "Una persona è **un** cliente. `cust_id` qui è chiave primaria e chiave esterna insieme: è così che si fa un sottotipo."],
  ["business", "cust_id", "customer", "1", [[670, 790], [560, 790]], "l", "r", "Un'azienda è **un** cliente. Anche qui la chiave è la stessa del cliente."],
  ["officer", "cust_id", "business", "1", [[115, 816], [115, 880], [768, 880], [768, 856]], "d", "d", "Chi firma per un'azienda punta a `business`, non a `customer`: solo un'azienda può averne uno."],
];
export const around = (t) => LINKS.filter((l) => l[0] === t || l[2] === t);
const NOTE = { account: "Il centro del diagramma: un conto mette insieme cliente, prodotto, filiale e impiegato, e poi raccoglie i movimenti.", employee: "Una delle sue linee esce e rientra: è l'unica tabella che punta a se stessa.", customer: "Sotto ha i suoi due sottotipi, `individual` e `business`.", branch: "Nessuna chiave esterna: non dipende da nessuno, ma in tre dipendono da lei." };
function Diagram() {
  const [t, setT] = useState("account"), [l, setL] = useState(null), mine = around(t), link = l === null ? null : LINKS[l], lit = (x) => (link ? x === link : mine.includes(x)), box2 = (n) => n === t || (link ? n === link[0] || n === link[2] : mine.some((x) => x[0] === n || x[2] === n));
  return (
    <>
      <div className="controls" role="group" aria-label="La tabella">{Object.keys(B).map((n) => <button key={n} className="btn" aria-pressed={n === t} onClick={() => { setT(n); setL(null); }}>{n}</button>)}</div>
      <Scene h={900} min={892} label={`Diagramma con undici tabelle e quattordici linee. Scelta: ${t}, con ${mine.length} linee`}>
        {() => <>{[...LINKS].sort((a, b) => lit(a) - lit(b)).map((x) => { const on = lit(x), c = on ? "#ffd27a" : "#5d6a7a", [p, q] = [x[4][0], x[4].at(-1)]; return <g key={x[0] + x[1]} opacity={on ? 1 : 0.55}><path d={`M${x[4].map((a) => a.join(" ")).join("L")}`} stroke={c} strokeWidth={on ? 2.6 : 1.8} fill="none" strokeLinejoin="round" /><End x={p[0]} y={p[1]} dir={x[5]} kind="0n" color={c} /><End x={q[0]} y={q[1]} dir={x[6]} kind={x[3]} color={c} /></g>; })}{Object.entries(B).map(([n, b]) => <Table key={n} b={b} on={n === t} dim={!box2(n)} choose={() => { setT(n); setL(null); }} />)}</>}
      </Scene>
      <div className="controls" role="group" aria-label={`Le linee di ${t}`}>{mine.map((x) => { const k = LINKS.indexOf(x); return <button key={k} className="btn" aria-pressed={l === k} onClick={() => setL(l === k ? null : k)}>{`${x[0]}.${x[1]}`}</button>; })}</div>
      <About title={link ? `${link[0]}.${link[1]} → ${link[2]}` : `${t}: ${mine.length} ${mine.length === 1 ? "linea" : "linee"}`} text={link ? link[7] : `${NOTE[t] || BANK.find((x) => x[0] === t)[2]} Tocca una delle sue linee qui sopra per leggerla.`} h={84} />
    </>
  );
}

export const scenes = { bacheca: Wall, togliere: Drop, linea: Line, diagramma: Diagram };
export const checks = [
  { name: "tabella 2-10: undici tabelle, le stesse del diagramma", got: () => [BANK.length, BANK.map((b) => b[0]).sort().join() === Object.keys(B).sort().join()], want: [11, true] },
  { name: "libro, p. 39: tredici con person e favorite_food", got: () => BANK.length + 2, want: 13 },
  { name: "figura A-1: ogni chiave esterna ha la sua linea", got: () => Object.values(B).flatMap((b) => [...b.pk, ...b.rest].filter((c) => /FK/.test(c)).map((c) => `${b.name}.${c.replace(" (FK)", "")}`)).sort().join() === LINKS.map((l) => `${l[0]}.${l[1]}`).sort().join(), want: true },
  { name: "appendice A: un conto ha un solo prodotto", got: () => LINKS.find((l) => l[0] === "account" && l[1] === "product_cd")[3], want: "1" },
  { name: "PostgreSQL 19: person per prima non si può togliere", got: () => [drop(ORDER.person), drop(ORDER.food)], want: [[false, true], [true, true]] },
];

export const lessons = [
  {
    id: "banca", n: "20", part: "The Bank Schema", title: "Undici tabelle, una banca", subtitle: "Le tabelle che userai fino alla fine del libro", pages: "38–40",
    open: `William, Susan e i loro cibi hanno finito il loro lavoro. Da qui in poi il libro usa un gruppo di tabelle più serio: quelle di una **piccola banca**. Ti accompagneranno in ogni capitolo, in ogni query, in ogni join. Vale la pena conoscerle adesso, quando non c'è ancora nessuna query da capire.`,
    blocks: [
      { type: "text", ref: "bank", title: "Lo schema della banca", body: `Lo **schema della banca** (*bank schema*) ha undici tabelle. I nomi sono in inglese e quasi si spiegano da soli. Quasi: \`product\` è un servizio della banca, e \`account\` è quel servizio aperto da qualcuno.` },
      { type: "scene", id: "bacheca", fig: "T2-10", title: "Chi c'è", intro: "Tocca un cartellino.", caption: "Le definizioni sono quelle della tabella 2-10 del libro, tradotte. I tre gruppi e gli esempi sono miei." },
      { type: "text", title: "Chiedere al server", body: `Per vedere le tabelle di un database c'è \`SHOW TABLES\` in MySQL, e \`\\dt\` in psql. L'autore ne trova **tredici**: le undici della banca più \`person\` e \`favorite_food\`. Le ultime due non servono più, e si tolgono con \`DROP TABLE\`. Anche qui conta l'ordine.` },
      { type: "scene", id: "togliere", title: "Togliere le due tabelle", intro: "Prova a cominciare da person.", caption: "`DELETE` toglie le righe e lascia la tabella. `DROP TABLE` toglie la tabella, con tutto quello che c'è dentro." },
      { type: "text", title: "Com'è fatta customer", body: `Per vedere le colonne di una tabella che non conosci, \`DESC\` o \`\\d\`. Ecco \`customer\`, e adesso sai leggere ogni parola:

| Colonna | Tipo | Null | Altro |
|---|---|---|---|
| \`cust_id\` | int unsigned | no | chiave primaria, auto_increment |
| \`fed_id\` | varchar(12) | no | |
| \`cust_type_cd\` | enum('I','B') | no | I individuo, B azienda |
| \`address\` | varchar(30) | sì | |
| \`city\` | varchar(20) | sì | |
| \`state\` | varchar(20) | sì | |
| \`postal_code\` | varchar(10) | sì | |

L'autore invita a fare esperimenti: aggiungere tabelle, cambiare dati, rompere tutto. Si può sempre buttare il database e ricrearlo dal file di partenza.` },
      { type: "work", body: "Due tabelle per i due sottotipi, più una comune, è una scelta che incontrerai spesso: utenti privati e aziende, pagamenti con carta e con bonifico. L'alternativa è una tabella sola con tante colonne null. Quella della banca è più rigorosa, l'altra più comoda da leggere." },
      { type: "check", id: "c-banca", q: "Maria apre un secondo conto di risparmio, uguale al primo. In quali tabelle nasce una riga nuova?", answer: 0, options: [
        ["Solo in `account`", "Maria c'è già in `customer` e `individual`, il conto di risparmio c'è già in `product`. Nuovo è soltanto il legame fra i due."],
        ["In `account` e in `product`", "Un prodotto è un'offerta della banca, non il conto di qualcuno. Ce n'è uno per tutti."],
        ["In `account` e in `customer`", "Maria è sempre la stessa cliente. Una seconda riga sarebbe un doppione."]] },
    ],
    recap: ["Lo schema della banca ha undici tabelle, e `account` ne unisce molte.", "`individual` e `business` sono i due sottotipi di `customer`.", "`SHOW TABLES` o `\\dt` elencano le tabelle, `DROP TABLE` ne toglie una."],
    words: [["Sottotipo (subtype)", "Una tabella che completa un'altra per una parte delle sue righe, con la stessa chiave."], ["DROP TABLE", "Toglie una tabella intera, dati compresi."]],
  },
  {
    id: "mappa", n: "21", part: "Appendix A: ER Diagram", title: "La mappa", subtitle: "Leggere un diagramma entità-relazioni", pages: "271–272",
    open: `Undici definizioni in fila non dicono la cosa più importante: **come si passa da una tabella all'altra**. Da un cliente ai suoi movimenti, per esempio, quanta strada c'è? Per questo in fondo al libro c'è un disegno, nell'appendice A. All'inizio sembra un groviglio. Ma ha solo due regole, e poi lo leggi come una cartina.`,
    blocks: [
      { type: "text", ref: "er", title: "Rettangoli e linee", body: `Un **diagramma entità-relazioni** (*entity-relationship diagram*, ER) mostra le **entità**, cioè le tabelle, e i legami fra loro.

• **Un rettangolo è una tabella.** Il nome sta sopra. In cima ci sono le colonne della chiave primaria, poi una riga, poi tutte le altre. Accanto alle chiavi esterne c'è scritto (FK).
• **Una linea è una chiave esterna.** I segni alle due estremità dicono **quante** righe sono ammesse da quella parte: zero, una, molte.` },
      { type: "scene", id: "linea", title: "Una linea si legge due volte", intro: "Cambia il punto di partenza.", caption: "È l'esempio del libro. Il segno da guardare è sempre quello **dall'altra parte**, accanto alla tabella d'arrivo." },
      { type: "text", title: "Zero oppure uno", body: `C'è un terzo segno: stanghetta e cerchio insieme, **nessuno o uno**. Compare dove la chiave esterna può essere null. Un movimento fatto al bancomat non ha un cassiere, quindi \`teller_emp_id\` resta vuoto, e la linea verso \`employee\` ha quel cerchio. Un disegno, insomma, ti dice anche dove aspettarti dei null.` },
      { type: "scene", id: "diagramma", fig: "A-1", title: "Tutta la banca", intro: "Scegli una tabella, poi una delle sue linee. Sul telefono il disegno si trascina di lato.", caption: "Le tabelle, le colonne e i segni sono quelli della figura A-1. La disposizione è diversa e i tipi delle colonne non ci sono, per farci stare tutto." },
      { type: "work", body: "Non serve disegnarlo a mano: quasi tutti i programmi per database lo ricavano dalle chiavi esterne. Con una condizione: che le chiavi esterne **ci siano**. In un progetto che non le dichiara, il disegno è un mucchio di rettangoli senza linee, e la mappa sta solo nella testa di chi c'era." },
      { type: "check", id: "c-mappa", q: "Vuoi l'elenco dei movimenti di un cliente. Guarda il diagramma: quali tabelle ti servono?", answer: 1, options: [
        ["`customer` e `transaction`, basta collegarle", "Fra le due non c'è nessuna linea: in `transaction` non c'è `cust_id`."],
        ["`customer`, `account` e `transaction`", "Il cliente ha dei conti, i conti hanno dei movimenti. Seguire le linee vuol dire sapere già quali join scrivere, ed è l'argomento del capitolo 5."],
        ["Tutte quelle collegate a `customer`", "`individual`, `business` e `officer` aggiungono dettagli sul cliente, ma non portano ai movimenti."]] },
    ],
    recap: ["Un rettangolo è una tabella, una linea è una chiave esterna.", "I segni alle estremità dicono quante righe: una, nessuna o una, nessuna o molte.", "Seguire le linee vuol dire trovare i join."],
    words: [["Diagramma entità-relazioni (ER)", "Il disegno delle tabelle e dei legami fra loro."], ["Entità (entity)", "Una cosa di cui il database tiene traccia. Nel diagramma, un rettangolo."]],
  },
];
