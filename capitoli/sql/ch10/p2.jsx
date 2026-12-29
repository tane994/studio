// «Cross Joins», «Natural Joins», e il quadro
import { useState } from "react";
import { C, Code, Slider, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { Blank, Dial, Duo, Hook, Lens, Parcel, Rack, Say, Spike, Year } from "./draw.jsx";
import { BANK, ask } from "./bank.js";
import { count } from "./p1.jsx";
import { database } from "./sql.js";

const nil = (v) => v == null || v === "" || v === "null";

// ---- otto prodotti per tre tipi ------------------------------------------------------------------------------------------------------------------------------------
export const CROSS = "SELECT pt.name, p.product_cd, p.name\nFROM product p CROSS JOIN product_type pt;";
const PRO = ask("SELECT product_cd, product_type_cd FROM product ORDER BY product_cd").rows, TYP = ["ACCOUNT", "INSURANCE", "LOAN"], TT = [C.client, C.cache, C.server];
export const truly = (n, m) => PRO.slice(0, n).filter((p) => TYP.slice(0, m).includes(p[1])).length;
function Cross() {
  const [n, setN] = useState(8), [m, setM] = useState(3);
  return (
    <>
      <Slider label="Prodotti" value={n} show={String(n)} min={1} max={8} onChange={setN} />
      <Slider label="Tipi" value={m} show={String(m)} min={1} max={3} onChange={setM} />
      <Scene h={(w) => (w < 620 ? 282 : 174)} label={`${n} per ${m} fa ${n * m} righe`}>{(w) => { const small = w < 620, hw = 112, s = Math.min(64, (w - (small ? 4 : hw + 24)) / 8), W = 8 * s + (small ? 0 : hw + 16), x = (w - W) / 2, x0 = x + (small ? 0 : hw + 16); return TYP.map((t, r) => { const y = small ? 8 + r * 90 : 14 + r * 52, on = r < m; return <g key={t}><Hook x={x} y={y} w={hw} h={small ? 28 : 36} text={t} tone={TT[r]} dim={!on} />{PRO.map(([p, own], c) => <Parcel key={p} x={x0 + c * s + 2} y={small ? y + 38 : y} w={s - 5} h={36} text={p} dim={!on || c >= n} tone={own === t ? C.ok : undefined} />)}</g>; }); }}</Scene>
      <Stats items={[[n * m, "righe", C.client], [truly(n, m), truly(n, m) === 1 ? "coppia vera" : "coppie vere", C.ok]]} />
      <Code lang="sql" text={CROSS} label="La query del libro" on={[1]} />
      <Say>{`${n} ${n === 1 ? "prodotto" : "prodotti"} per ${m} ${m === 1 ? "tipo" : "tipi"}: **${n * m}** righe. ${n === 8 && m === 3 ? "Il mutuo compare anche fra le assicurazioni. In verde le otto coppie che sono vere anche per la banca: a un cross join non interessa." : "Nessuna condizione, quindi ogni scatola va sotto ogni targhetta."}`}</Say>
    </>
  );
}

// ---- le tre ruote --------------------------------------------------------------------------------------------------------------------------------------
const ten = (k, n = 10) => Array.from({ length: n }, (_, i) => i * k), uni = (l) => l.map((v, i) => `SELECT ${v}${i ? "" : " num"}`).join(" UNION ALL ");
const DIG = `(${uni(ten(1))}) ones\n  CROSS JOIN\n  (${uni(ten(10))}) tens\n  CROSS JOIN\n  (${uni(ten(100, 4))}) hundreds`;
const SHOWN = "(SELECT 0 num UNION ALL SELECT 1 UNION ALL … SELECT 9) ones\n  CROSS JOIN\n  (SELECT 0 num UNION ALL SELECT 10 UNION ALL … SELECT 90) tens\n  CROSS JOIN\n  (SELECT 0 num UNION ALL SELECT 100 UNION ALL\n   SELECT 200 UNION ALL SELECT 300) hundreds";
export const span = () => { const r = ask(`SELECT ones.num + tens.num + hundreds.num n FROM ${DIG} ORDER BY 1`).rows.map((x) => +x[0]); return `${r.length} ${r[0]} ${r.at(-1)} ${new Set(r).size}`; };
function Digits() {
  const [a, setA] = useState(9), [b, setB] = useState(5), [c, setC] = useState(0), n = a + b * 10 + c * 100;
  return (
    <>
      <Slider label="ones, dieci righe" value={a} show={String(a)} min={0} max={9} onChange={setA} />
      <Slider label="tens, dieci righe" value={b} show={String(b * 10)} min={0} max={9} onChange={setB} />
      <Slider label="hundreds, quattro righe" value={c} show={String(c * 100)} min={0} max={3} onChange={setC} />
      <Scene h={194} label={`${c * 100} più ${b * 10} più ${a} fa ${n}`}>{(w) => { const s = Math.min(130, w / 3.05); return <><Dial x={w / 2 - s} y={78} list={ten(100, 4)} i={c} name="hundreds" tone={C.server} /><Dial x={w / 2} y={78} list={ten(10)} i={b} name="tens" tone={C.cache} /><Dial x={w / 2 + s} y={78} list={ten(1)} i={a} name="ones" tone={C.client} />{[-0.5, 0.5].map((d) => <text key={d} x={w / 2 + d * s} y={86} textAnchor="middle" fontSize={24} fontWeight={700} fill="#fff">+</text>)}</>; }}</Scene>
      <Stats items={[[n, "questa riga", C.ok], ["10 × 10 × 4", "combinazioni", C.idle], [400, "righe, da 0 a 399", C.client]]} />
      <Code lang="sql" text={`SELECT ones.num + tens.num + hundreds.num\nFROM\n  ${SHOWN};`} label="La query, con gli elenchi accorciati" on={[3, 5]} />
      <Say>{`Una riga di ogni tabella: ${c * 100} + ${b * 10} + ${a} = **${n}**. Nessun'altra combinazione dà ${n}, quindi ogni numero esce una volta sola.`}</Say>
    </>
  );
}

// ---- un numero, un giorno ------------------------------------------------------------------------------------------------------------------------------------
const iso = (y, n) => new Date(Date.UTC(y, 0, 1 + n)).toISOString().slice(0, 10), LEN = (y) => Array.from({ length: 12 }, (_, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate()), MES = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const DAYQ = (y, d = DIG) => `SELECT DATE '${y}-01-01'\n  + (ones.num + tens.num + hundreds.num) dt\nFROM\n  ${d}\nWHERE DATE '${y}-01-01'\n  + (ones.num + tens.num + hundreds.num) < '${y + 1}-01-01'\nORDER BY 1;`;
export const days = (y) => { const r = ask(DAYQ(y)).rows.map((x) => x[0]); return `${r.length} ${r[0]} ${r.at(-1)} ${r.every((d, i) => d === iso(y, i))}`; };
function Days() {
  const [y, setY] = useState("2008"), [n, setN] = useState(59), d = iso(+y, n), tot = +y === 2008 ? 366 : 365, out = n >= tot, m = +d.slice(5, 7) - 1, g = +d.slice(8);
  return (
    <>
      <Toggle label="L'anno" value={y} onChange={setY} options={[["2008", "2008"], ["2009", "2009"]]} />
      <Slider label="Giorni da aggiungere al primo gennaio" value={n} show={`+ ${n}`} min={0} max={399} onChange={setN} />
      <Scene h={(w) => 12 * Math.max(Math.min(17, Math.floor((w - 50) / 31)) + 3, 16) + 60} label={out ? `${d}: scartato` : d}>{(w) => { const c = Math.min(17, Math.floor((w - 50) / 31)); return <Year x={(w - 46 - 31 * c) / 2} y={14} c={c} len={LEN(+y)} hot={out ? null : [m, g - 1]} seen={n} />; }}</Scene>
      <Stats items={[[d, out ? "scartato da where" : "il giorno", out ? C.bad : C.ok], [tot, "giorni che restano", C.client], [400 - tot, "numeri di troppo", C.idle]]} />
      <Code lang="sql" text={DAYQ(+y, SHOWN)} label="La query, per PostgreSQL" on={[0, 1, 9, 10]} />
      <Say>{out ? `Primo gennaio più ${n} giorni fa **${g} gennaio ${+y + 1}**: è già l'anno dopo, e la \`where\` lo toglie.` : n === 59 ? (y === "2008" ? "Più 59 fa il **29 febbraio**. Nessuno ha scritto nella query che il 2008 è bisestile: il server lo sa." : "Nel 2009 lo stesso 59 cade il **primo marzo**. Il 29 febbraio non c'è, e i giorni diventano 365.") : `Più ${n} fa il **${g === 1 ? "primo" : g} ${MES[m]}**.`}</Say>
    </>
  );
}

// ---- i giorni a zero ------------------------------------------------------------------------------------------------------------------------------------
const TX = database({ transaction: ["txn_id int primary key, account_id int, txn_date date", Array.from({ length: 21 }, (_, i) => [String(i + 1), String((i % 13) + 1), "2008-01-05"])] });
const FIFTEEN = `(SELECT DATE '2008-01-01' + ones.num + tens.num dt FROM (${uni(ten(1))}) ones CROSS JOIN (${uni(ten(10, 2))}) tens WHERE DATE '2008-01-01' + ones.num + tens.num < '2008-01-16') days`;
const ZQ = (how, cnt, d) => `SELECT days.dt, COUNT(${cnt})\nFROM transaction t ${how} JOIN\n  ${d}\n  ON days.dt = t.txn_date\nGROUP BY days.dt\nORDER BY 1;`;
const ZERO = { giusta: ["RIGHT OUTER", "t.txn_id"], inner: ["INNER", "t.txn_id"], stella: ["RIGHT OUTER", "*"] };
const zero = (k) => Object.fromEntries(ask(ZQ(...ZERO[k], FIFTEEN), TX).rows);
export const tally = (k) => { const z = zero(k); return `${Object.keys(z).length} ${z["2008-01-04"] ?? "-"} ${z["2008-01-05"]}`; };
function Zeros() {
  const [k, setK] = useState("giusta"), z = zero(k), n = Object.keys(z).length;
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={[["giusta", "outer, count(t.txn_id)"], ["inner", "inner join"], ["stella", "outer, count(*)"]]} />
      <Scene h={330} label={`${n} giorni su 15`}>{(w) => { const s = Math.min(118, w / 5), x = w / 2 - 2.5 * s; return Array.from({ length: 15 }, (_, i) => { const d = iso(2008, i), v = z[d], X = x + (i % 5) * s, Y = 8 + Math.floor(i / 5) * 107, bad = k === "stella" && v === "1"; return <g key={d}><rect x={X + 3} y={Y} width={s - 6} height={101} rx={5} fill={v === undefined ? "none" : "#131b25"} stroke={v === undefined ? "#59636f" : bad ? C.bad : v === "21" ? C.ok : "#33404e"} strokeWidth={bad || v === "21" ? 2 : 1.2} strokeDasharray={v === undefined ? "5 5" : undefined} />
        {v !== undefined && <Spike x={X + s * 0.36} y={Y + 76} n={i === 4 ? 21 : 0} w={Math.min(36, s * 0.5)} />}{v !== undefined && <text x={X + s * 0.76} y={Y + (v.length > 1 && s < 90 ? 20 : 58)} textAnchor="middle" fontSize={v.length > 1 ? 18 : 22} fontWeight={700} fill={bad ? "#ff9d96" : v === "0" ? "#8d98a7" : "#7ee787"}>{v}</text>}<Label x={X + s / 2} y={Y + 95}>{`${i + 1} gen`}</Label></g>; }); }}</Scene>
      <Stats items={[[n, n === 1 ? "riga" : "righe", n === 15 ? C.ok : C.bad], [Object.values(z).reduce((a, v) => a + +v, 0), "movimenti contati", k === "stella" ? C.bad : C.ok]]} />
      <Code lang="sql" text={ZQ(...ZERO[k], "(… la query dei giorni …) days")} label="La query del libro, accorciata" on={k === "stella" ? [0] : [1]} />
      <Say>{k === "giusta" ? "Comanda `days`, quindi ogni giorno ha la sua riga. `count(t.txn_id)` conta solo i numeri **veri**: dove il movimento manca, dà 0." : k === "inner" ? "Un giorno senza movimenti non trova compagno e sparisce. Nel grafico il 4 e il 6 gennaio non ci sono, e sembra che i dati **manchino**." : "`count(*)` conta le righe, e la riga del giorno vuoto esiste: l'ha fatta l'outer join. Quattordici giorni fermi diventano quattordici movimenti **inventati**."}</Say>
    </>
  );
}

// ---- il server sceglie da solo ------------------------------------------------------------------------------------------------------------------------------------
const COLS = (t) => ask(`SELECT * FROM ${t} WHERE 1 = 1`).cols;
export const twins = (a, b) => COLS(a).filter((c) => COLS(b).includes(c)).join(" ");
const PAIR = {
  customer: ["account", "customer", ["account_id", "product_cd", "cust_id", "open_branch_id"], ["cust_id", "fed_id", "cust_type_cd", "city"], "SELECT a.account_id, a.cust_id,\n  c.cust_type_cd, c.fed_id\nFROM account a NATURAL JOIN customer c;"],
  branch: ["account", "branch", ["account_id", "product_cd", "cust_id", "open_branch_id"], ["branch_id", "name", "address", "city"], "SELECT a.account_id, a.cust_id,\n  a.open_branch_id, b.name\nFROM account a NATURAL JOIN branch b;"],
  tipo: ["product", "product_type", ["product_cd", "name", "product_type_cd", "date_offered"], ["product_type_cd", "name"], "SELECT p.product_cd, p.date_offered\nFROM product p NATURAL JOIN product_type pt;"],
};
export const natural = (k) => count(PAIR[k][4]);
function Natural() {
  const [k, setK] = useState("customer"), [a, b, ca, cb, sql] = PAIR[k], tw = twins(a, b).split(" ").filter(Boolean), tone = (c) => (tw.includes(c) ? [C.ok, "#f472b6"][tw.indexOf(c)] : undefined), n = natural(k);
  return (
    <>
      <Toggle label="Le due tabelle" value={k} onChange={setK} options={[["customer", "account, customer"], ["branch", "account, branch"], ["tipo", "product, product_type"]]} />
      <Scene h={198} label={tw.length ? `Nomi uguali: ${tw.join(", ")}` : "Nessun nome uguale"}>{(w) => { const rw = Math.min(170, (w - 62) / 2), g = Math.min(56, (w - 2 * rw) / 2); return <><Rack x={w / 2 - g - rw} y={12} w={rw} name={a} tone={C.client} cols={ca.map((c) => [c, tone(c)])} /><Rack x={w / 2 + g} y={12} w={rw} name={b} tone={C.cache} cols={cb.map((c) => [c, tone(c)])} />
        {tw.map((c) => { const y1 = 57 + ca.indexOf(c) * 27, y2 = 57 + cb.indexOf(c) * 27; return <path key={c} d={`M${w / 2 - g - 9} ${y1}C${w / 2} ${y1} ${w / 2} ${y2} ${w / 2 + g + 9} ${y2}`} fill="none" stroke={tone(c)} strokeWidth={3} />; })}<Lens x={w / 2 - 3} y={tw.length ? 160 : 84} r={g > 40 ? 24 : 18} text={String(tw.length)} color={tw.length === 1 ? C.ok : C.bad} /></>; }}</Scene>
      <Stats items={[[n, "righe", n === 24 ? C.ok : C.bad], [{ customer: 24, branch: 24, tipo: 8 }[k], "quelle giuste", C.idle]]} />
      <Code lang="sql" text={sql} label="La query" on={[k === "tipo" ? 1 : 2]} />
      <Say>{k === "customer" ? "Un nome solo in comune, `cust_id`, ed è quello buono. Il server scrive al posto tuo `a.cust_id = c.cust_id`: **24 righe**." : k === "branch" ? "La chiave esterna si chiama `open_branch_id`, quella primaria `branch_id`. Nomi diversi, quindi nessuna condizione: è diventato un cross join, 24 per 4, **96 righe**." : "Un nome uguale di troppo: `name`. Il server vuole uguali **tutte e due** le colonne, e nessun prodotto si chiama come il suo tipo. **Zero righe**."}</Say>
    </>
  );
}

// ---- il quadro: tre corsi e tre istruttori ------------------------------------------------------------------------------------------------------------------------------------
const GYM = database({ istruttore: ["id int primary key, nome varchar(10)", [["1", "Anna"], ["2", "Leo"], ["3", "Rita"]]], corso: ["id int primary key, nome varchar(10), istruttore_id int", [["1", "Yoga", "1"], ["2", "Judo", null], ["3", "Boxe", "2"]]] });
const HOW = { inner: ["INNER JOIN", "Solo le coppie. Judo e Rita non ci sono."], left: ["LEFT JOIN", "Tutti i corsi: **Judo resta**, senza istruttore. Rita no."], right: ["RIGHT JOIN", "Tutti gli istruttori: **Rita resta**, senza corso. Judo no."], full: ["FULL OUTER JOIN", "Tutti e due gli elenchi interi, accoppiati dove si può."], cross: ["CROSS JOIN", "Ogni corso con ogni istruttore. Chi insegna che cosa non conta più."] };
const gymSql = (k) => `SELECT c.nome, i.nome\nFROM corso c ${HOW[k][0]} istruttore i${k === "cross" ? "" : "\n  ON i.id = c.istruttore_id"};`;
export const gym = (k) => ask(gymSql(k), GYM).rows;
function Gym() {
  const [k, setK] = useState("inner"), r = gym(k);
  return (
    <>
      <Toggle label="Il join" value={k} onChange={setK} options={Object.keys(HOW).map((h) => [h, h])} />
      <Scene h={196} label={`${r.length} righe`}>{(w) => { const cw = Math.min(118, (w - 14) / 3), W = Math.min(210, w - 20), many = r.length > 4; return <><Label x={w / 2} y={18}>corso e istruttore</Label>{r.map(([c, i], j) => { const x = many ? w / 2 - 1.5 * cw + (j % 3) * cw + 3 : w / 2 - W / 2, y = 32 + (many ? Math.floor(j / 3) : j) * 38, ww = many ? cw - 6 : W; return nil(c) ? <g key={j}><Duo x={x + ww / 2} y={y} w={ww / 2} h={30} ka={1} a={i} ta={C.cache} /><Blank x={x} y={y} w={ww / 2 - 3} h={30} hot /></g> : <Duo key={j} x={x} y={y} w={ww} h={30} ka={0.5} a={c} b={nil(i) ? null : i} hot />; })}</>; }}</Scene>
      <Stats items={[[r.length, "righe", C.ok]]} />
      <Code lang="sql" text={gymSql(k)} label="La query" on={[1]} />
      <Say>{HOW[k][1]}</Say>
    </>
  );
}

export const scenes = { palestra: Gym, incrocio: Cross, cifre: Digits, anno: Days, zeri: Zeros, naturale: Natural };
export const checks = [
  { name: "prodotti per tipi", got: () => `${count(CROSS)} ${truly(8, 3)}`, want: "24 8" },
  { name: "tre elenchi incrociati", got: () => span(), want: "400 0 399 400" },
  { name: "i giorni del 2008", got: () => days(2008), want: "366 2008-01-01 2008-12-31 true" },
  { name: "i giorni del 2009", got: () => days(2009), want: "365 2009-01-01 2009-12-31 true" },
  { name: "movimenti: outer con count(colonna)", got: () => tally("giusta"), want: "15 0 21" },
  { name: "movimenti: inner", got: () => tally("inner"), want: "1 - 21" },
  { name: "movimenti: outer con count(*)", got: () => tally("stella"), want: "15 1 21" },
  { name: "natural join: righe", got: () => ["customer", "branch", "tipo"].map(natural).join(" "), want: "24 96 0" },
  { name: "la palestra: inner, left, right, full, cross", got: () => ["inner", "left", "right", "full", "cross"].map((k) => gym(k).length).join(" "), want: "2 3 3 4 9" },
  { name: "nomi in comune", got: () => [twins("account", "customer"), twins("account", "branch"), twins("product", "product_type")].join("/"), want: "cust_id//name product_type_cd" },
];

const P3 = "Tutti con tutti", P4 = "Lasciar scegliere al server";
export const lessons = [
  {
    id: "incrocio", n: "8", part: P3, title: "Ogni scatola sotto ogni targhetta", subtitle: "Cross Joins", pages: "192–193",
    open: `Nel capitolo 5 il prodotto cartesiano era un incidente: dimenticavi la condizione, e le righe si moltiplicavano. Ma a volte tutte le combinazioni sono proprio quelle che vuoi. In quel caso conviene **dirlo**, così chi legge la query sa che non è una dimenticanza.`,
    blocks: [
      { type: "text", ref: "cross", title: "Senza on, di proposito", body: `Si scrive \`cross join\`, e non ha una condizione: ogni riga della prima tabella con ogni riga della seconda. Il numero di righe è una moltiplicazione, sempre.` },
      { type: "scene", id: "incrocio", title: "Otto prodotti, tre tipi", intro: "Cambia quante righe ha ogni tabella." },
      { type: "text", title: "A che cosa serve?", body: `Molti libri di SQL, dice l'autore, spiegano che cos'è e aggiungono che non serve quasi mai. Lui invece ha un caso in cui lo trova molto utile: **fabbricare** una tabella grande partendo da tabelle piccole. Le prossime tre lezioni sono quel caso.` },
      { type: "work", body: "I casi veri sono quasi tutti così: ogni taglia con ogni colore, ogni negozio con ogni mese, ogni persona con ogni turno. Prima si fa la griglia completa, poi ci si attaccano i dati con un outer join." },
      { type: "today", body: "In MySQL `cross join`, `inner join` e `join` [sono la stessa parola](https://dev.mysql.com/doc/refman/8.4/en/join.html): un `join` senza `on` parte, e ti dà tutte le combinazioni. In PostgreSQL un `inner join` senza `on` è un errore di sintassi. È un errore che ti salva." },
      { type: "check", id: "c-cross", q: "Tre tabelle da 10, 10 e 4 righe, unite con due `cross join`. Quante righe?", answer: 2, options: [
        ["24", "Quella è la somma. Mettere le tabelle **una sotto l'altra** è il mestiere di `union all`."],
        ["104", "Il secondo cross join lavora sul risultato del primo, che ha già 100 righe."],
        ["400", "10 per 10 fa 100, e 100 per 4 fa 400."]] },
    ],
    recap: ["`cross join` dà tutte le combinazioni, e non ha `on`.", "Le righe sono il prodotto: 8 × 3 = 24."],
    words: [["Cross join", "Un prodotto cartesiano voluto: ogni riga di una tabella con ogni riga dell'altra."]],
  },
  {
    id: "cifre", n: "9", part: P3, title: "Quattrocento numeri con 24 righe", subtitle: "Cross Joins", pages: "193–195",
    open: `Ti serve una tabella con una riga per ogni giorno del 2008, e nel database non c'è. Con il trucco dei salvadanai, \`union all\`, dovresti scrivere 366 \`select\`. Si può fare molto meglio, con un'idea che usi da quando hai imparato a contare: **le cifre**.`,
    blocks: [
      { type: "text", ref: "cross", title: "Prima i numeri, poi i giorni", body: `L'autore divide il lavoro. Se avesse i numeri da 0 in su, i giorni verrebbero da soli: il primo gennaio, più zero, più uno, più due. E i numeri si ottengono incrociando tre elenchi corti: le unità, le decine e le centinaia.` },
      { type: "scene", id: "cifre", title: "Tre ruote", intro: "Gira le ruote. Ogni posizione è una riga del cross join." },
      { type: "text", title: "Il conto della fatica", body: `Gli elenchi hanno dieci, dieci e quattro righe: **ventiquattro** \`select\` scritte a mano, e ne escono 400. Con un quarto elenco da dieci, le migliaia, dalle 34 righe ne uscirebbero... prova tu, qui sotto.` },
      { type: "check", id: "c-cifre", q: "Unità, decine, centinaia e migliaia, tutte da dieci righe. Quante `select` scrivi, e quanti numeri ottieni?", answer: 1, options: [
        ["40 `select`, 40 numeri", "Così sarebbe con `union all`. Il cross join moltiplica."],
        ["40 `select`, 10.000 numeri", "Le righe che scrivi si sommano, quelle che escono si moltiplicano."],
        ["10.000 `select`, 10.000 numeri", "È quello che ti sei risparmiato."]] },
    ],
    recap: ["Incrociando le cifre si fabbricano tutti i numeri che servono.", "Quello che scrivi si somma, quello che esce si moltiplica."],
    words: [],
  },
  {
    id: "anno", n: "10", part: P3, title: "Il 29 febbraio arriva da solo", subtitle: "Cross Joins", pages: "195–197",
    open: `Hai i numeri da 0 a 399. Per farli diventare giorni si sommano a una data di partenza. I problemi sono due: 400 sono troppi, perché un anno ne ha 366 al massimo, e i mesi non sono tutti lunghi uguali. Il primo lo risolvi con una \`where\`. Il secondo **non è affar tuo**.`,
    blocks: [
      { type: "text", ref: "cross", title: "Una data più un numero", body: `Il libro usa la funzione di MySQL: \`DATE_ADD('2008-01-01', INTERVAL n DAY)\`. In PostgreSQL basta un più: \`DATE '2008-01-01' + n\`. In tutti e due i casi è il server che sa quando finisce un mese.` },
      { type: "scene", id: "anno", title: "L'anno al muro", intro: "Fai scorrere i giorni. Prova 59 nei due anni, e poi vai oltre la fine." },
      { type: "text", title: "Il calendario non si scrive a mano", body: `Il 2008 è bisestile, e nella query non c'è scritto da nessuna parte. Aggiungendo 59 giorni al primo gennaio il server arriva al 29 febbraio da solo. Una lista di date copiata a mano prima o poi se lo dimentica.` },
      { type: "today", body: `Oggi questa parte si scrive in una riga. In PostgreSQL c'è una funzione apposta: \`generate_series(DATE '2008-01-01', DATE '2008-12-31', INTERVAL '1 day')\`. In MySQL, dalla versione 8, si usa una query ricorsiva, e [il manuale](https://dev.mysql.com/doc/refman/8.4/en/with.html) la mostra proprio con le date. Il metodo delle cifre resta buono dove non c'è altro, e per capire i cross join.` },
      { type: "check", id: "c-anno", q: "Togli la `where` dalla query del 2008. Che cosa cambia?", answer: 0, options: [
        ["Escono anche 34 giorni del 2009", "400 numeri, 400 date: arriva fino al 3 febbraio 2009."],
        ["Un errore, perché il giorno 367 non esiste", "Per una data non c'è un «troppo grande»: dopo il 31 dicembre viene il primo gennaio."],
        ["Niente, il server si ferma alla fine dell'anno", "Il server non sa che ti interessava solo il 2008."]] },
    ],
    recap: ["Una data più un numero fa una data: i mesi li conosce il server.", "I giorni di troppo si tolgono con `where`."],
    words: [],
  },
  {
    id: "zeri", n: "11", part: P3, title: "I giorni in cui non è successo niente", subtitle: "Cross Joins", pages: "197–198",
    open: `La domanda finale è semplice: quanti movimenti ci sono stati, **ogni giorno** del 2008? Con un \`group by\` sulla tabella dei movimenti escono solo i giorni che ne hanno. Quelli fermi non sono scritti da nessuna parte, e un gruppo non può nascere da zero righe. Ma adesso i giorni li sai fabbricare.`,
    blocks: [
      { type: "text", ref: "cross", title: "Tutto insieme", body: `La tabella \`days\` ha un giorno per riga, e **comanda**. I movimenti si attaccano dove ci sono. Poi si raggruppa per giorno e si conta. Il libro scrive \`transaction t right outer join days\`, che è come \`days left outer join transaction t\`.` },
      { type: "scene", id: "zeri", title: "Le prime due settimane", intro: "Confronta le tre versioni. Guarda soprattutto l'ultima.", caption: "Il libro stampa 21 movimenti il 5 gennaio e zero negli altri giorni. Qui solo i primi quindici." },
      { type: "rule", body: "Dopo un outer join conta una colonna della tabella che può mancare: `count(t.txn_id)`, non `count(*)`." },
      { type: "text", title: "Che cosa c'è in questa query", body: `L'autore la chiama una delle più interessanti del libro fin qui: cross join, outer join, una funzione sulle date, i gruppi, \`union all\` e \`count\`. Ammette anche che non è la soluzione più elegante. Ma ogni pezzo lo conosci.` },
      { type: "work", body: "È il motivo per cui un grafico «per giorno» a volte unisce con una linea dritta due punti lontani: i giorni a zero non sono arrivati. Molte aziende tengono una vera tabella calendario, con una riga per giorno, proprio per questo join." },
      { type: "check", id: "c-zeri", q: "Vuoi l'incasso di ogni giorno: `SUM(t.amount)` al posto di `COUNT(t.txn_id)`. Che cosa esce nei giorni senza movimenti?", answer: 1, options: [
        ["0", "Per `count` sì. La somma di nessun valore però non è zero."],
        ["`null`", "Nessun valore da sommare. Se vuoi 0, scrivi `COALESCE(SUM(t.amount), 0)`."],
        ["Niente, la riga non c'è", "La riga c'è: comanda `days`."]] },
    ],
    recap: ["Per vedere gli zeri serve una tabella che contenga tutti i giorni.", "Dopo un outer join si usa `count(colonna)`, non `count(*)`."],
    words: [],
  },
  {
    id: "naturale", n: "12", part: P4, title: "Il server guarda i nomi", subtitle: "Natural Joins", pages: "198–200",
    open: `C'è un ultimo tipo di join, per i pigri. Lo dice l'autore, che si mette nel gruppo. Tu scrivi solo le due tabelle, e la condizione la trova il server. Come fa? Non legge le chiavi esterne, e non capisce che cosa c'è dentro. Guarda **come si chiamano** le colonne.`,
    blocks: [
      { type: "text", ref: "natural", title: "Stesso nome, stessa cosa?", body: `Un \`natural join\` prende tutte le colonne che hanno lo stesso nome nelle due tabelle, e pretende che siano uguali. Funziona quando la chiave esterna si chiama come la chiave primaria. E quando **nient'altro** si chiama uguale.` },
      { type: "scene", id: "naturale", title: "Tre coppie di tabelle", intro: "Il numero nella lente dice quanti nomi uguali ha trovato.", caption: "Le prime due query sono del libro, la terza è nostra. Delle tabelle si vedono solo alcune colonne." },
      { type: "text", title: "Il verdetto del libro", body: `Vale la pena, per scrivere una riga in meno? L'autore risponde *assolutamente no*: usa un inner join, con la condizione scritta. Nessuno dei due risultati sbagliati dà un errore.` },
      { type: "work", body: "Il pericolo più grande arriva dopo. Oggi il `natural join` funziona. Fra un anno qualcuno aggiunge a tutte e due le tabelle una colonna `created_at` o `status`, e la query comincia a perdere righe **senza che nessuno l'abbia toccata**." },
      { type: "today", body: `C'è una via di mezzo, che il libro mostra nel capitolo 5: \`account join customer using (cust_id)\`. Il nome lo scrivi una volta, e lo scegli tu. [Il manuale di PostgreSQL](https://www.postgresql.org/docs/current/queries-table-expressions.html) dice che \`using\` è abbastanza al sicuro quando le tabelle cambiano, e che \`natural\` è molto più rischioso.` },
      { type: "check", id: "c-naturale", q: "`FROM employee e NATURAL JOIN department d`. In comune c'è solo `dept_id`. Poi qualcuno aggiunge a `department` una colonna `start_date`, con la data in cui è nato il reparto. Che cosa succede?", answer: 2, options: [
        ["Niente, la chiave resta `dept_id`", "Il server non guarda le chiavi, guarda i nomi. E `start_date` c'è anche in `employee`."],
        ["Un errore: colonna ambigua", "Per un `natural join` un nome ripetuto non è un problema. È una condizione in più."],
        ["Restano solo gli impiegati assunti il giorno in cui è nato il reparto", "Adesso devono essere uguali `dept_id` **e** `start_date`. Quasi sempre, zero righe."]] },
    ],
    recap: ["`natural join` unisce sulle colonne con lo stesso nome, tutte.", "Se non ne trova diventa un cross join. Meglio scrivere la condizione."],
    words: [["Natural join", "Un join in cui la condizione la ricava il server dai nomi uguali delle colonne."]],
  },
  {
    id: "quadro", n: "13", part: "Il quadro", title: "Quale join per quale domanda", subtitle: "Tutto il capitolo", pages: "183–200",
    open: `Adesso i join sono parecchi, e i nomi si somigliano. Per scegliere non serve ricordare le definizioni. Bastano due domande, da farsi prima di scrivere \`from\`: **quale elenco deve essere completo?** E che cosa deve succedere a chi non trova un compagno?`,
    blocks: [
      { type: "text", ref: "natural", title: "Tre corsi, tre istruttori", body: `Una palestra ha tre corsi e tre istruttori. Judo non ha ancora nessuno, e Rita è appena arrivata. Ogni join racconta questa situazione in un altro modo.` },
      { type: "scene", id: "palestra", title: "Cinque join sugli stessi dati", intro: "Cambia join, e cerca Judo e Rita.", caption: "La palestra è nostra. In MySQL il quarto non c'è." },
      { type: "text", title: "Dalla domanda al join", body: `| Che cosa ti chiedono | Che cosa scrivere |
|---|---|
| Solo le coppie che esistono | \`inner join\` |
| Tutti gli A, con il loro B se c'è | \`A left join B\` |
| Gli A che **non** hanno un B | \`A left join B … where B.id is null\`, o \`not exists\` |
| Tutti gli A e tutti i B, accoppiati dove si può | \`full outer join\`, non in MySQL |
| Tutte le combinazioni | \`cross join\` |
| Quanti B per ogni A, anche zero | \`A left join B\`, \`count(B.id)\`, \`group by\` |
| Un numero per ogni giorno, anche fermo | una tabella di giorni, poi \`left join\` |` },
      { type: "text", title: "Tre controlli dopo", body: `1. **Conta le righe.** Con un left join non possono essere meno della tabella che comanda.
2. **Guarda \`where\`.** C'è una colonna della tabella che può mancare? Allora il left join è già [disfatto](#filtro).
3. **Guarda \`count\`.** Se c'è l'asterisco, gli [zeri sono diventati uno](#zeri).` },
      { type: "check", id: "c-quadro", q: "Vuoi tutti i prodotti della banca con il numero dei loro conti, anche quelli che nessuno ha mai aperto. Da dove parti?", answer: 0, options: [
        ["`product p LEFT JOIN account a`, con `COUNT(a.account_id)`", "L'elenco completo è quello dei prodotti, quindi comanda `product`. E `count` sulla colonna dà 0 ai due che non hanno conti."],
        ["`account a LEFT JOIN product p`, con `COUNT(*)`", "Qui comandano i conti: i prodotti mai usati non compaiono."],
        ["`product p LEFT JOIN account a`, con `COUNT(*)`", "Il verso è giusto. Ma i due prodotti senza conti risulterebbero averne uno."]] },
    ],
    recap: ["Prima domanda: quale elenco deve essere completo?", "Poi controlla numero di righe, `where` e `count`."],
    words: [],
  },
];
