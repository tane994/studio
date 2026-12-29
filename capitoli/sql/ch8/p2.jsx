// «Generating Groups», «Group Filter Conditions»
import { useState } from "react";
import { C, Code, Console, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { Check, Cross } from "objects";
import { Heap, Leaf, Matrix, Say, Slot, Strainer, TONE, board } from "./draw.jsx";
import { PRODUCTS } from "./p1.jsx";
import { PSQL, ask, reply } from "./bank.js";

const whole = (v) => String(Math.round(+v)), dot = (v) => whole(v).replace(/\B(?=(\d{3})+$)/g, ".");

// ---- una colonna: scegli quale ----------------------------------------------------------------------------------------------------------------------
const BY = { product_cd: "prodotto", open_branch_id: "filiale", open_emp_id: "impiegato", cust_id: "cliente" };
export const byOne = (c) => ask(`SELECT ${c}, SUM(avail_balance), COUNT(*) FROM account GROUP BY ${c} ORDER BY ${c}`).rows;
function One() {
  const [c, setC] = useState("product_cd"), g = byOne(c), sql = `SELECT ${c}, SUM(avail_balance) prod_balance\nFROM account\nGROUP BY ${c};`;
  return (
    <>
      <Toggle label="Un gruppo per ogni" value={c} onChange={setC} options={Object.entries(BY)} />
      <Scene h={410} label={`${g.length} gruppi`}>{(w) => { const W = Math.min(560, w - 8), x = (w - W) / 2, rh = Math.min(48, 380 / g.length), y0 = 14 + (380 - rh * g.length) / 2; return g.map(([k, s, n], i) => <g key={k}><rect x={x} y={y0 + i * rh + 3} width={W} height={rh - 6} rx={4} fill="#17202b" stroke="#2b3744" /><rect x={x} y={y0 + i * rh + 3} width={5} height={rh - 6} rx={2} fill={TONE[i % 6]} /><Label x={x + 18} y={y0 + i * rh + rh / 2 + 5} anchor="start" bold color="#fff">{k}</Label><Heap x={x + 72} y={y0 + i * rh + rh / 2 - 4} n={+n} per={12} s={W < 420 ? 12 : 15} color={TONE[i % 6]} /><Label x={x + W - 12} y={y0 + i * rh + rh / 2 + 5} anchor="end" bold color="#f6d98a">{s}</Label></g>); }}</Scene>
      <Code lang="sql" text={sql} label="La query" on={[2]} />
      <Say>{`**${g.length} gruppi.** ${{ product_cd: "È la query del libro. Quasi tre quarti dei soldi stanno in due gruppi, conti correnti e prestiti.", open_branch_id: "Le stesse 24 righe, divise in un altro modo. Il totale non cambia mai: cambia come lo guardi.", open_emp_id: "Gli stessi mucchi delle filiali, con altre etichette: in questa banca ogni impiegato apre conti in una filiale sola.", cust_id: "Tredici clienti, tredici caselle. Più valori diversi ha la colonna, più righe escono." }[c]}`}</Say>
    </>
  );
}

// ---- due colonne: la tavola prodotto per filiale --------------------------------------------------------------------------------------------------------------
const PAIRS = ask("SELECT product_cd, open_branch_id, SUM(avail_balance), COUNT(*) FROM account GROUP BY product_cd, open_branch_id").rows, BR = ["1", "2", "3", "4"];
export const cellOf = (p, b) => PAIRS.find((r) => r[0] === p && r[1] === b)?.[2] ?? null;
const sumOf = (f) => PAIRS.filter(f).reduce((s, r) => s + +r[2], 0);
export const total = { p: (p) => sumOf((r) => r[0] === p), b: (b) => sumOf((r) => r[1] === b), all: () => sumOf(() => true) };
const at = (w, y = 6) => { const cw = Math.min(88, (w - 48) / 5), W = 46 + cw * 5; return board({ x: (w - W) / 2, y, cw, ch: 34, rows: PRODUCTS, cols: BR, left: 46 }); };
const txt = (r, c) => { const v = cellOf(PRODUCTS[r], BR[c]); return v === null ? null : dot(v); };
const TWO = { p: ["Solo il prodotto", "product_cd"], b: ["Solo la filiale", "open_branch_id"], pb: ["Tutte e due", "product_cd, open_branch_id"] };
export const twoRows = (k) => ask(`SELECT ${TWO[k][1]}, SUM(avail_balance) FROM account GROUP BY ${TWO[k][1]}`).rows.length;
function Two() {
  const [k, setK] = useState("pb");
  return (
    <>
      <Toggle label="group by" value={k} onChange={setK} options={Object.entries(TWO).map(([x, v]) => [x, v[0]])} />
      <Scene h={284} label={`${twoRows(k)} righe`}>{(w) => <><Matrix at={at(w)} text={(r, c) => (k === "pb" ? txt(r, c) : null)} rowOn={k !== "b"} colOn={k !== "p"} right={(r) => (k === "p" ? dot(total.p(PRODUCTS[r])) : null)} below={(c) => (k === "b" ? dot(total.b(BR[c])) : null)} /></>}</Scene>
      <Code lang="sql" text={`SELECT ${TWO[k][1]},\n  SUM(avail_balance) tot_balance\nFROM account\nGROUP BY ${TWO[k][1]};`} label="La query" on={[3]} />
      <Say>{{ p: "Sei righe: tutte le filiali di un prodotto finiscono nella stessa casella.", b: "Quattro righe, una per filiale.", pb: "**Quattordici righe**, una per ogni coppia che esiste. Le caselle tratteggiate sono coppie senza conti: non danno zero, **non danno niente**." }[k]}</Say>
    </>
  );
}

// ---- per giorno, o per anno ----------------------------------------------------------------------------------------------------------------------------------------
const YEARS = ask("SELECT EXTRACT(YEAR FROM start_date) y, COUNT(*) how_many FROM employee GROUP BY EXTRACT(YEAR FROM start_date) ORDER BY y").rows, DAYS = ask("SELECT start_date FROM employee GROUP BY start_date ORDER BY start_date").rows.map((r) => r[0]);
export const years = () => YEARS.map((r) => r.join(":")).join(" ");
function ByYear() {
  const [k, setK] = useState("anno"), day = k === "giorno";
  return (
    <>
      <Toggle label="Un gruppo per ogni" value={k} onChange={setK} options={[["giorno", "start_date"], ["anno", "anno di start_date"]]} />
      <Scene h={(w) => (w < 560 ? 272 : 166)} label={day ? `${DAYS.length} gruppi da uno` : "Cinque gruppi"}>{(w) => { const per = w < 560 ? 3 : 5, lw = Math.min(104, (w - 10) / per - 12), x = (i) => { const row = Math.floor(i / per), n = Math.min(per, 5 - row * per); return w / 2 - (n * (lw + 12)) / 2 + 6 + (i % per) * (lw + 12); }; return YEARS.map(([y, n], i) => { const X = x(i), Y = 18 + Math.floor(i / per) * 126, l = DAYS.filter((d) => d.startsWith(y)); return <Leaf key={y} x={X} y={Y} w={lw} h={104} year={y}>{day ? l.map((d, j) => <text key={d} x={X + (l.length > 4 ? (j % 2 ? lw * 0.74 : lw * 0.27) : lw / 2)} y={Y + 44 + (l.length > 4 ? Math.floor(j / 2) : j) * 15} textAnchor="middle" fontSize={13} fill="#26303c">{`${+d.slice(8)}/${+d.slice(5, 7)}`}</text>) : <><text x={X + lw / 2} y={Y + 66} textAnchor="middle" fontSize={30} fontWeight={800} fill="#1b2028">{n}</text><Heap x={X + lw / 2 - Math.min(+n, 6) * 6} y={Y + 80} n={+n} per={6} s={12} /></>}</Leaf>; }); }}</Scene>
      <Code lang="sql" text={day ? "SELECT start_date, COUNT(*) how_many\nFROM employee\nGROUP BY start_date;" : "SELECT EXTRACT(YEAR FROM start_date) year,\n  COUNT(*) how_many\nFROM employee\nGROUP BY EXTRACT(YEAR FROM start_date);"} label="La query" />
      <Say>{day ? `**${DAYS.length} gruppi, tutti da uno.** Nessuno è stato assunto lo stesso giorno di un altro, quindi raggruppare non è servito a niente.` : "**Cinque gruppi.** Il 2006 è stato l'anno buono: otto assunzioni."}</Say>
    </>
  );
}

// ---- i totali ai bordi ------------------------------------------------------------------------------------------------------------------------------------------------
const RO = { no: ["group by", "GROUP BY product_cd, open_branch_id", 14], rollup: ["rollup", "GROUP BY ROLLUP(product_cd, open_branch_id)", 14 + 6 + 1], cube: ["cube", "GROUP BY CUBE(product_cd, open_branch_id)", 14 + 6 + 4 + 1] };
export const rollRows = (k) => PAIRS.length + (k === "no" ? 0 : PRODUCTS.length + 1) + (k === "cube" ? BR.length : 0);
function Rollup() {
  const [k, setK] = useState("no");
  return (
    <>
      <Toggle label="Quali totali" value={k} onChange={setK} options={Object.entries(RO).map(([x, v]) => [x, v[0]])} />
      <Scene h={284} label={`${rollRows(k)} righe`}>{(w) => <Matrix at={at(w)} text={txt} right={(r) => (k === "no" ? null : dot(total.p(PRODUCTS[r])))} below={(c) => (k === "cube" ? dot(total.b(BR[c])) : null)} corner={k === "no" ? null : dot(total.all())} />}</Scene>
      <Stats items={[[14, "coppie", C.client], [k === "no" ? 0 : 6, "totali per prodotto", C.ok], [k === "cube" ? 4 : 0, "totali per filiale", C.ok], [k === "no" ? 0 : 1, "totale generale", C.cache], [rollRows(k), "righe in tutto", C.idle]]} />
      <Code lang="sql" text={`SELECT product_cd, open_branch_id,\n  SUM(avail_balance) tot_balance\nFROM account\n${RO[k][1]};`} label="In PostgreSQL" on={[3]} />
      <Say>{{ no: "Quattordici somme, e nessun totale. Per averli dovresti fare un'altra query, oppure sommare a mano.", rollup: "**Sette righe in più**: un totale per ogni prodotto, in verde, e quello generale in fondo.", cube: "Altre quattro, i totali **per filiale**. `cube` calcola tutte le combinazioni." }[k]}</Say>
    </>
  );
}

// ---- due setacci ----------------------------------------------------------------------------------------------------------------------------------------------------------
const W = { no: ["nessun filtro", ""], mille: ["saldo da 1.000 in su", "WHERE avail_balance >= 1000\n"] }, H = { no: ["nessun filtro", ""], diecimila: ["somma da 10.000 in su", "HAVING SUM(avail_balance) >= 10000"] };
const sieveSql = (a, b) => `SELECT product_cd, SUM(avail_balance) prod_balance\nFROM account\n${W[a][1]}GROUP BY product_cd${H[b][1] ? "\n" + H[b][1] : ""};`;
export const sieved = (a, b) => ask(sieveSql(a, b)).rows.map((r) => r[0]).sort().join(" ");
const ACC = ask("SELECT product_cd, avail_balance FROM account ORDER BY account_id").rows;
function Sieves() {
  const [a, setA] = useState("no"), [b, setB] = useState("diecimila"), keep = sieved(a, b).split(" ");
  return (
    <>
      <Toggle label="In where, sulle righe" value={a} onChange={setA} options={Object.entries(W).map(([x, v]) => [x, v[0]])} />
      <Toggle label="In having, sui gruppi" value={b} onChange={setB} options={Object.entries(H).map(([x, v]) => [x, v[0]])} />
      <Scene h={(w) => (w < 620 ? 330 : 236)} label={`Restano ${keep.join(", ")}`}>{(w) => { const per = w < 620 ? 3 : 6, g = 12, sw = Math.min(120, (w - (per - 1) * g - 10) / per), x = (w - per * sw - (per - 1) * g) / 2; return <><Strainer x={w / 2 - 74} y={22} s={1.1} /><Label x={w / 2 - 50} y={27} anchor="start">{a === "no" ? "passano 24 righe" : `passano ${ACC.filter((r) => +r[1] >= 1000).length} righe su 24`}</Label>{PRODUCTS.map((p, i) => { const all = ACC.filter((r) => r[0] === p), l = all.filter((r) => a === "no" || +r[1] >= 1000), X = x + (i % per) * (sw + g), Y = 62 + Math.floor(i / per) * 134, ok = keep.includes(p), sum = l.reduce((s, r) => s + +r[1], 0); return <g key={p}><Slot x={X} y={Y} w={sw} h={66} name={p} tone={TONE[i]} off={!ok} foot={l.length ? dot(sum) : "vuota"}><Heap x={X + (sw - Math.min(5, Math.max(1, l.length)) * 14) / 2} y={Y + 24} n={l.length} per={5} s={14} color={TONE[i]} /></Slot>{ok ? <Check x={X + sw / 2} y={Y + 108} color={C.ok} /> : <Cross x={X + sw / 2} y={Y + 108} r={7} color={C.bad} />}</g>; })}</>; }}</Scene>
      <Code lang="sql" text={sieveSql(a, b)} label="La query" />
      <Say>{`Restano **${keep.length}** gruppi. ${a === "mille" ? "La `where` ha tolto otto cedole **prima** di sommare: le somme sono più basse, e `SAV` è sparito perché non gli è rimasta nessuna riga." : b === "diecimila" ? "Le somme sono intere, poi la `having` butta via le caselle sotto i 10.000. È il risultato del libro." : "Nessun filtro, sei prodotti."}`}</Say>
    </>
  );
}

// ---- having con funzioni che non si vedono --------------------------------------------------------------------------------------------------------------------------------------------
const MM = ask("SELECT product_cd, MIN(avail_balance), MAX(avail_balance), SUM(avail_balance) FROM account GROUP BY product_cd ORDER BY product_cd").rows, HQ = "SELECT product_cd, SUM(avail_balance) prod_balance\nFROM account\nWHERE status = 'ACTIVE'\nGROUP BY product_cd\nHAVING MIN(avail_balance) >= 1000\n  AND MAX(avail_balance) <= 10000;";
export const hidden = () => ask(HQ).rows.map((r) => r[0]).sort().join(" ");
function Hidden() {
  const [k, setK] = useState("dentro"), inside = k === "dentro";
  return (
    <>
      <Toggle label="Guarda" value={k} onChange={setK} options={[["dentro", "Che cosa vede il server"], ["fuori", "Che cosa vedi tu"]]} />
      <Scene h={262} label={`Passano ${hidden()}`}>{(w) => { const cs = inside ? ["min", "max", "sum"] : ["sum"], c = Math.min(120, (w - 70) / 3), x = (w - 56 - c * 3) / 2 + 56; return <>{cs.map((t, i) => <Label key={t} x={x + c * ((inside ? i : 2) + 0.5)} y={20} bold>{`${t}()`}</Label>)}{MM.map(([p, mn, mx, s], r) => { const a = +mn >= 1000, b = +mx <= 10000, ok = a && b, y = 32 + r * 37, cell = (i, v, good) => <g key={i}><rect x={x + i * c + 2} y={y} width={c - 4} height={32} rx={3} fill={good === null ? "#1d2733" : good ? "url(#g-total)" : "#43191b"} stroke={good === null ? "#3a4654" : good ? C.ok : C.bad} strokeOpacity={0.7} /><text x={x + (i + 0.5) * c} y={y + 21} textAnchor="middle" fontSize={13.5} fontWeight={600} fill="#fff">{v}</text></g>; return (inside || ok) && <g key={p} opacity={ok ? 1 : 0.62}><Label x={x - 10} y={y + 21} anchor="end" bold={ok} color={ok ? "#fff" : "#aab4c1"}>{p}</Label>{inside && cell(0, mn, a)}{inside && cell(1, mx, b)}{cell(2, s, null)}</g>; })}</>; }}</Scene>
      <Console {...PSQL} lines={[{ ask: HQ }, reply(HQ)]} min={13} />
      <Say>{inside ? "Per decidere, il server calcola `min` e `max` di ogni gruppo. `BUS` cade sul minimo, che è 0. `SBL` cade sul massimo. `CHK` su tutti e due." : "Nel risultato ci sono solo il prodotto e la somma. Il minimo e il massimo sono serviti a scegliere, e poi sono stati buttati."}</Say>
    </>
  );
}

export const scenes = { una: One, due: Two, anni: ByYear, bordi: Rollup, setacci: Sieves, nascoste: Hidden };
export const checks = [
  { name: "libro, p. 151: sei totali per prodotto", got: () => byOne("product_cd").map((r) => r.slice(0, 2).join(":")).join(" "), want: "BUS:9345.55 CD:19500.00 CHK:73008.01 MM:17045.14 SAV:1855.76 SBL:50000.00" },
  { name: "gruppi per colonna", got: () => Object.keys(BY).map((c) => byOne(c).length), want: [6, 4, 4, 13] },
  { name: "libro, p. 151: quattordici coppie", got: () => [twoRows("p"), twoRows("b"), twoRows("pb"), cellOf("CHK", "4"), cellOf("BUS", "4"), cellOf("BUS", "1")], want: [6, 4, 14, "67852.33", "0.00", null] },
  { name: "libro, p. 152: assunzioni per anno", got: years, want: "2004:2 2005:3 2006:8 2007:3 2008:2" },
  { name: "libro, pp. 153-154: 21 e 25 righe, e i totali", got: () => [rollRows("rollup"), rollRows("cube"), total.b("1").toFixed(2), total.b("4").toFixed(2), total.all().toFixed(2)], want: [21, 25, "27882.57", "68240.32", "170754.46"] },
  { name: "libro, p. 155: quattro prodotti sopra i diecimila", got: () => sieved("no", "diecimila"), want: "CD CHK MM SBL" },
  { name: "con il filtro sulle righe SAV sparisce", got: () => [sieved("mille", "no"), sieved("mille", "diecimila"), ACC.filter((r) => +r[1] < 1000).length], want: ["BUS CD CHK MM SBL", "CD CHK MM SBL", 8] },
  { name: "libro, p. 156: CD e MM", got: hidden, want: "CD MM" },
];

const P2 = "Quali gruppi", P3 = "Filtrare i gruppi";
export const lessons = [
  {
    id: "unacolonna", n: "8", part: P2, title: "Un gruppo per ogni valore", subtitle: "Raggruppare per una colonna", pages: "150–151",
    open: `Quasi nessuno vuole guardare le righe una per una. Le domande vere sono: quanto vende **ogni paese**, chi è il venditore migliore, quanti conti nuovi ha **ogni filiale**. Sotto parole diverse c'è sempre la stessa mossa: scegliere una colonna e fare un mucchio per ogni valore.`,
    blocks: [
      { type: "text", ref: "gruppi", title: "Tre domande tipiche", body: `L'autore ne elenca tre: i **totali** per zona, i casi che **spiccano**, le **frequenze**. In tutte e tre la parola da cercare è «per ogni», o «di ogni». Quello che viene dopo va in \`group by\`.` },
      { type: "text", ref: "una", title: "Il caso più semplice", body: `«Il saldo totale di ogni prodotto»: si raggruppa per \`product_cd\` e si somma \`avail_balance\`. Una colonna sola, ed è il modo più usato.` },
      { type: "scene", id: "una", title: "Le stesse 24 righe, divise in quattro modi", intro: "Cambia la colonna.", caption: "Il primo è l'esempio del libro. Ogni rettangolino è un conto." },
      { type: "check", id: "c-una", q: "«Quanti clienti abbiamo in ogni città?» Che cosa va in `group by`?", answer: 2, options: [
        ["Il cliente", "Faresti un gruppo per cliente, tutti da uno."],
        ["Tutti e due", "Un gruppo per ogni coppia: di nuovo tutti da uno."],
        ["La città", "Viene dopo «ogni». Il cliente è quello che conti."]] },
    ],
    recap: ["Quello che viene dopo «per ogni» va in `group by`."],
    words: [["Frequenza", "Quante volte compare ogni valore."]],
  },
  {
    id: "piucolonne", n: "9", part: P2, title: "Una casella per ogni coppia", subtitle: "Raggruppare per più colonne", pages: "151–152",
    open: `Sai quanto c'è sui conti correnti, 73.008 dollari. Ma sono tutti in una filiale o divisi fra quattro? Raggruppare per prodotto non lo dice, raggruppare per filiale nemmeno. Ti servono **le due cose insieme**: quanto c'è sui conti correnti *di Woburn*?`,
    blocks: [
      { type: "text", ref: "piu", title: "Un gruppo è una combinazione", body: `Con due colonne in \`group by\`, due righe stanno nello stesso gruppo solo se hanno uguali **tutte e due**. Esce una riga per ogni combinazione che esiste nei dati.

La colonna nuova va scritta in due posti: nella \`select\`, per vederla, e in \`group by\`, perché non viene da una funzione.` },
      { type: "scene", id: "due", title: "Prodotto per filiale", intro: "Una colonna, l'altra, tutte e due.", caption: "I numeri sono quelli del libro, arrotondati al dollaro. In alto le filiali: 1 sede, 2 Woburn, 3 Quincy, 4 So. NH." },
      { type: "work", body: "Le caselle vuote sono un tranello nei report: se a Quincy nessuno ha un `CD`, quella riga **non esce**, e chi legge non sa se è zero o se è stata dimenticata. Per averle servono un cross join e un outer join, che arrivano nel capitolo 10." },
      { type: "check", id: "c-due", q: "Cambi l'ordine: `GROUP BY open_branch_id, product_cd`. Che cosa cambia?", answer: 0, options: [
        ["Niente nelle righe, al massimo l'ordine in cui escono", "Una coppia è la stessa da qualunque parte la leggi."],
        ["Prima si fanno le filiali, quindi i gruppi sono quattro", "I gruppi sono le coppie: sempre quattordici."],
        ["Le somme, perché si parte da un'altra colonna", "In ogni casella ci sono gli stessi conti di prima."]] },
    ],
    recap: ["Con più colonne, un gruppo per ogni combinazione che esiste.", "Le combinazioni senza righe non escono."],
  },
  {
    id: "perespressioni", n: "10", part: P2, title: "Un mucchio per anno", subtitle: "Raggruppare per un'espressione", pages: "152",
    open: `Quante persone ha assunto la banca **ogni anno**? In \`employee\` c'è \`start_date\`, che è un giorno preciso. Se raggruppi per quella ottieni un gruppo per ogni giorno, e una colonna con l'anno non c'è. Bisogna ricavarla al volo, riga per riga.`,
    blocks: [
      { type: "text", ref: "con", title: "Il valore si può calcolare", body: `In \`group by\` può stare anche un'espressione: il server la calcola per ogni riga, e mette insieme quelle con lo stesso risultato. Per prendere l'anno da una data c'è \`extract\`:

\`EXTRACT(YEAR FROM start_date)\`` },
      { type: "scene", id: "anni", title: "Diciotto assunzioni", intro: "Per giorno, poi per anno.", caption: "Le date di `employee`. La seconda è la query del libro." },
      { type: "work", body: "In PostgreSQL per i mesi c'è di meglio: `date_trunc('month', start_date)` tiene insieme anno e mese. Con `EXTRACT(MONTH FROM …)` gennaio 2005 e gennaio 2006 finirebbero nello stesso mucchio." },
      { type: "check", id: "c-anni", q: "Vuoi raggruppare i saldi in fasce da mille: 0–999, 1000–1999, e così via. Che cosa metti in `group by`?", answer: 1, options: [
        ["`avail_balance`", "Un gruppo per ogni saldo diverso: quasi uno per conto."],
        ["`FLOOR(avail_balance / 1000)`", "2.258 e 2.237 danno tutti e due 2. L'espressione fa da etichetta della fascia."],
        ["`avail_balance < 1000`", "Dà vero o falso: due gruppi soli."]] },
    ],
    recap: ["Si può raggruppare per un'espressione, come l'anno di una data."],
    words: [["extract", "La funzione che prende un pezzo di una data: anno, mese, giorno."]],
  },
  {
    id: "rollup", n: "11", part: P2, title: "I totali ai bordi della tavola", subtitle: "rollup e cube", pages: "152–154",
    open: `Porti in riunione la tavola con i quattordici saldi, e la prima domanda è: «E **in tutto** i conti correnti?». Hai i pezzi e ti manca il totale. Potresti fare un'altra query, o finire il lavoro in un foglio di calcolo. Oppure lo chiedi al server insieme al resto.`,
    blocks: [
      { type: "text", ref: "rollup", title: "Una parola in più in group by", body: `Il MySQL del libro scrive \`GROUP BY product_cd, open_branch_id WITH ROLLUP\`. Escono le righe di prima, più **un totale per ogni prodotto** e **uno generale**.

Nelle righe dei totali, al posto della colonna che è stata sommata c'è \`null\`: \`CHK, null, 73008.01\` vuol dire «conti correnti, tutte le filiali». La riga \`null, null\` è il totale di tutto.` },
      { type: "scene", id: "bordi", title: "Tre modi di chiudere la tavola", intro: "Aggiungi i totali.", caption: "Nel risultato vero sono righe, una sotto l'altra. Qui i totali stanno dove li metteresti su un foglio." },
      { type: "text", title: "Rollup e cube", body: `\`rollup\` segue l'ordine delle colonne: riassume l'ultima, poi la penultima. Per questo dà i totali dei prodotti e **non** quelli delle filiali.

\`with cube\` fa tutte le combinazioni, e ha quattro righe in più, una per filiale. Il MySQL del libro non ce l'aveva; SQL Server e Oracle sì.

Oracle scrive in un altro modo, \`GROUP BY ROLLUP(product_cd, open_branch_id)\`. Così si può anche riassumere solo una parte: \`GROUP BY a, ROLLUP(b, c)\`.` },
      { type: "today", body: `La forma di Oracle è quella dello standard, e PostgreSQL usa [solo questa](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-GROUPING-SETS), con \`rollup\`, \`cube\` e \`grouping sets\`. Il [manuale di MySQL](https://dev.mysql.com/doc/refman/26.10/en/group-by-modifiers.html) adesso mostra tutte e due le scritture di \`rollup\`.` },
      { type: "work", body: "Se la colonna può contenere un null vero, la riga del totale e quella dei «senza filiale» sembrano uguali. La funzione `GROUPING(open_branch_id)` le distingue: dà 1 quando il null è di un totale." },
      { type: "check", id: "c-bordi", q: "`GROUP BY ROLLUP(open_branch_id, product_cd)`, con le colonne scambiate. Quali totali escono?", answer: 2, options: [
        ["Gli stessi di prima", "L'ordine in `rollup` conta, al contrario che in un `group by` normale."],
        ["Per filiale e per prodotto", "Tutti e due li dà solo `cube`."],
        ["Uno per filiale, più quello generale", "Si riassume l'ultima colonna, che adesso è il prodotto. Quattro totali al posto di sei."]] },
    ],
    recap: ["`rollup` aggiunge i totali della prima colonna e quello generale, `cube` tutti.", "Nelle righe dei totali, `null` vuol dire «tutti»."],
    words: [["Rollup", "Le righe di totale aggiunte ai gruppi, seguendo l'ordine delle colonne."], ["Cube", "Le righe di totale per ogni combinazione delle colonne."]],
  },
  {
    id: "having", n: "12", part: P3, title: "Due setacci, uno prima e uno dopo", subtitle: "where e having insieme", pages: "155",
    open: `«I prodotti con **almeno 10.000 dollari** in tutto, contando solo **i conti attivi**.» Sono due condizioni nella stessa frase. Una riguarda ogni conto, l'altra il mucchio intero. Se le metti tutte e due nello stesso posto, una delle due non funziona.`,
    blocks: [
      { type: "text", ref: "filtri", title: "Chiediti che cosa stai guardando", body: `• Lo stato è scritto **su ogni conto**: va in \`where\`.
• Il totale esiste solo **quando il gruppo è fatto**: va in \`having\`.

La query del libro ha \`WHERE status = 'ACTIVE'\` e poi \`HAVING SUM(avail_balance) >= 10000\`. Con tutte e due in \`where\` torna l'errore della [seconda lezione](#primadopo).` },
      { type: "scene", id: "setacci", title: "Prima le righe, poi i gruppi", intro: "Prova le quattro combinazioni.", caption: "Nel libro il filtro sulle righe è `status = 'ACTIVE'`, che qui lascia passare tutti. Quello sul saldo è nostro, per far vedere che cosa cambia." },
      { type: "work", body: "Se una condizione può stare in tutti e due i posti, come `product_cd = 'CHK'`, mettila in `where`. Il risultato è lo stesso, e il server fa mucchi più piccoli." },
      { type: "check", id: "c-setacci", q: "«Gli impiegati che hanno aperto almeno due conti con più di 5.000 dollari.» Come la scrivi?", answer: 1, options: [
        ["`HAVING COUNT(*) >= 2 AND avail_balance > 5000`", "Il saldo è di un conto, e dentro il gruppo ce ne sono tanti: errore."],
        ["`WHERE avail_balance > 5000 … HAVING COUNT(*) >= 2`", "Prima restano solo i conti ricchi, poi si contano quelli."],
        ["`HAVING COUNT(*) >= 2 AND MIN(avail_balance) > 5000`", "Parte, ma vuole che **tutti** i conti dell'impiegato siano ricchi."]] },
    ],
    recap: ["Condizione su una riga: `where`. Condizione sul gruppo: `having`."],
  },
  {
    id: "nascoste", n: "13", part: P3, title: "Decidere con numeri che non mostri", subtitle: "Funzioni solo in having", pages: "155–156",
    open: `Vuoi il totale dei prodotti in cui **nessun** conto è sotto i 1.000 dollari e **nessuno** è sopra i 10.000. Nel report va solo il totale: il minimo e il massimo a chi legge non interessano. Devi mostrarli lo stesso, per poterli usare?`,
    blocks: [
      { type: "text", ref: "filtri", title: "Non serve che siano nella select", body: `No. Nella \`having\` puoi usare funzioni di aggregazione che nella \`select\` **non compaiono**. Il server le calcola per ogni gruppo, decide, e non le stampa.` },
      { type: "scene", id: "nascoste", title: "Sei gruppi, due condizioni", intro: "Prima quello che vede il server, poi quello che vedi tu.", caption: "La query del libro. In verde le condizioni vere, in rosso quelle false." },
      { type: "text", title: "Nessuno sotto, nessuno sopra", body: `È anche un modo per dire **«tutti»** o **«nessuno»**. Se il minimo è almeno 1.000, tutti sono almeno 1.000. Con una \`where\` non ci riusciresti: toglierebbe i conti piccoli e terrebbe il prodotto.` },
      { type: "check", id: "c-nascoste", q: "`WHERE avail_balance BETWEEN 1000 AND 10000` al posto della `having`. Quali prodotti escono?", answer: 0, options: [
        ["`BUS`, `CD`, `CHK` e `MM`", "Ogni prodotto che ha **almeno un** conto in quella fascia. E la somma di `CHK` è sbagliata: i conti fuori fascia sono spariti."],
        ["Gli stessi due, `CD` e `MM`", "`CHK` ha conti da 1.057 e da 2.258, che passano."],
        ["Nessuno", "I conti in quella fascia ci sono, e quelli bastano a fare un gruppo."]] },
    ],
    recap: ["In `having` puoi usare funzioni che nella `select` non ci sono.", "`min` e `max` in `having` sanno dire «tutti» e «nessuno»."],
  },
];
