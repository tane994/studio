// «Set Theory Primer», «Set Theory in Practice», «The union Operator»
import { useState } from "react";
import { C, Code, Console, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { A, B, Card, Hoops, Joint, Merger, Peg, Say, Token, Tray, hoops } from "./draw.jsx";
import { PSQL, ask, reply } from "./bank.js";

// ---- due circoli, e chi è iscritto a tutti e due ------------------------------------------------------------------------------------------------
const CLUB = { a: ["Ada", "Bea"], ab: ["Ivo", "Ugo"], b: ["Lia", "Teo"] };
export const zoneOf = (op) => ({ union: ["a", "ab", "b"], intersect: ["ab"], except: ["a"], mistero: ["a", "b"] })[op];
export const members = (op) => zoneOf(op).flatMap((z) => CLUB[z]);
const Club = ({ g, lit, names = ["Scacchi", "Ciclismo"] }) => <><Hoops g={g} lit={lit} a={names[0]} b={names[1]} />{Object.entries(CLUB).flatMap(([z, l]) => l.map((n, i) => <Token key={n} x={g.at[z][0]} y={g.at[z][1] + (i ? 26 : -26)} text={n} dim={!lit.includes(z)} />))}</>;
const OPS = { union: ["A union B", "Tutti quelli che trovi in almeno uno dei due cerchi. **Ivo e Ugo una volta sola**, anche se sono iscritti a tutti e due."], intersect: ["A intersect B", "Solo la parte in comune: chi sta **in tutti e due**."], except: ["A except B", "Il primo cerchio, **meno** quello che c'è anche nel secondo. Ivo e Ugo giocano a scacchi, ma vanno anche in bici."] };
function Circles() {
  const [k, setK] = useState("union"), lit = zoneOf(k);
  return (
    <>
      <Toggle label="L'operazione" value={k} onChange={setK} options={Object.entries(OPS).map(([x, v]) => [x, v[0]])} />
      <Scene h={(w) => (w < 560 ? 270 : 300)} label={`${OPS[k][0]}: ${members(k).join(", ")}`}>{(w) => <Club g={hoops(w, w < 560 ? 148 : 162, w < 560 ? Math.min(98, w * 0.29) : 116)} lit={lit} />}</Scene>
      <Say>{`${OPS[k][1]} Risultato: ${members(k).join(", ")}.`}</Say>
    </>
  );
}

// ---- l'insieme misterioso, per due strade --------------------------------------------------------------------------------------------------------
const WAY = {
  via: ["Tutto, meno il mezzo", "(A union B) except (A intersect B)", [[["a", "ab", "b"], "Prima `A union B`: tutti e sei."], [["ab"], "Poi `A intersect B`: i due di mezzo. È il gruppo da togliere."], [["a", "b"], "Infine `except`: i sei, meno i due. Restano Ada, Bea, Lia e Teo."]]],
  pezzi: ["I due bordi, poi insieme", "(A except B) union (B except A)", [[["a"], "Prima `A except B`: solo scacchi."], [["b"], "Poi `B except A`: solo ciclismo. Attenzione, i cerchi sono **scambiati**."], [["a", "b"], "Infine `union`: i due pezzi, uno accanto all'altro. Lo stesso risultato di prima."]]],
};
export const wayEnd = (k) => WAY[k][2][2][0].join();
function Mystery() {
  const [k, setK] = useState("via"), [s, setS] = useState(0), [lit, text] = WAY[k][2][s];
  return (
    <>
      <Toggle label="La strada" value={k} onChange={(v) => { setK(v); setS(0); }} options={Object.entries(WAY).map(([x, v]) => [x, v[0]])} />
      <Toggle label="Il passo" value={s} onChange={setS} options={[[0, "1"], [1, "2"], [2, "3"]]} />
      <Scene h={(w) => (w < 560 ? 270 : 300)} label={text}>{(w) => <Club g={hoops(w, w < 560 ? 148 : 162, w < 560 ? Math.min(98, w * 0.29) : 116)} lit={lit} />}</Scene>
      <Code text={WAY[k][1]} label="Scritto per intero" />
      <Say>{text}</Say>
    </>
  );
}

// ---- gli incastri: numero e tipo delle colonne --------------------------------------------------------------------------------------------------------
const N = "numero", T = "testo", D = "data";
const FIT = {
  tutto: ["Tutte le colonne", "SELECT * FROM product\nUNION\nSELECT * FROM customer", [["product_cd", T], ["name", T], ["product_type_cd", T], ["date_offered", D], ["date_retired", D]], [["cust_id", N], ["fed_id", T], ["cust_type_cd", T], ["address", T], ["city", T], ["state", T], ["postal_code", T]], "ERROR:  each UNION query must have the same number of columns", "Cinque colonne contro sette. Il server si ferma qui, prima ancora di guardare i tipi."],
  due: ["Le prime due", "SELECT product_cd, name FROM product\nUNION\nSELECT cust_id, fed_id FROM customer", [["product_cd", T], ["name", T]], [["cust_id", N], ["fed_id", T]], "ERROR:  UNION types character varying and integer cannot be matched", "Adesso il numero torna. Ma un testo e un numero non si incastrano: che cosa vorrebbe dire mettere `CHK` e `10` nella stessa colonna?"],
  giuste: ["Tre colonne scelte bene", "SELECT 'IND' type_cd, cust_id, lname name FROM individual\nUNION\nSELECT 'BUS' type_cd, cust_id, name FROM business", [["type_cd", T], ["cust_id", N], ["name", T]], [["type_cd", T], ["cust_id", N], ["name", T]], null, "Stesso numero, stessi tipi, e soprattutto **lo stesso significato**. Le tabelle erano diverse: le ha rese uguali la `select`."],
};
export const fits = (k) => FIT[k][2].length === FIT[k][3].length && FIT[k][2].every((a, i) => a[1] === FIT[k][3][i][1]);
function Fit() {
  const [k, setK] = useState("tutto"), [, sql, a, b, err, text] = FIT[k], n = Math.max(a.length, b.length);
  return (
    <>
      <Toggle label="Che cosa si unisce" value={k} onChange={setK} options={Object.entries(FIT).map(([x, v]) => [x, v[0]])} />
      <Scene h={384} label={fits(k) ? "Tutte le colonne si incastrano" : "Alcune colonne non si incastrano"}>{(w) => { const W = Math.min(w - 8, 560), x = (w - W) / 2, y0 = 34 + ((7 - n) * 45) / 2; return <><Label x={x + W * 0.24} y={y0 - 14} bold color="#a9cdfb">prima query</Label><Label x={x + W * 0.76} y={y0 - 14} bold color="#f7cf85">seconda query</Label>{[["numero", "numero"], ["testo", "testo"], ["data", "data"]].map(([d, t], i) => <g key={d}><Peg x={w / 2 - 134 + i * 100} y={366} kind={d} /><Label x={w / 2 - 112 + i * 100} y={371} anchor="start">{t}</Label></g>)}{Array.from({ length: n }, (_, i) => <Joint key={i} x={x} y={y0 + i * 45} w={W} a={a[i]} b={b[i]} />)}</>; }}</Scene>
      <Console {...PSQL} lines={[{ ask: sql + ";" }, err ? { err } : { out: ask(sql + " ORDER BY cust_id LIMIT 3").text.replace("(3 rows)", " …\n(13 rows)") }]} min={11} />
      <Say>{text}</Say>
    </>
  );
}

// ---- quando due righe sono la stessa riga ----------------------------------------------------------------------------------------------------------------
const SAME = {
  fname: ["Il nome", "fname", "fname"], lname: ["Il cognome", "lname", "lname"], due: ["Nome e cognome", "fname, lname", "fname, lname"], id: ["Solo il numero", "cust_id", "emp_id"],
};
const count = (sql) => ask(sql).rows.length;
export const overlap = (k) => { const [, c, e] = SAME[k], x = `SELECT ${c} FROM individual`, y = `SELECT ${e} FROM employee`; return { a: count(`${x} EXCEPT ${y}`), ab: ask(`${x} INTERSECT ${y} ORDER BY 1`).rows.map((r) => r.join(" ")), b: count(`${y} EXCEPT ${x}`) }; };
function Same() {
  const [k, setK] = useState("lname"), o = overlap(k), text = { fname: `**${o.ab.join(", ")}**: tre nomi comuni. Per una query che guarda solo \`fname\`, il Frank cliente e il Frank dipendente sono la stessa riga.`, lname: `**${o.ab.join(" e ")}**. Louis Blake è un cliente, John Blake un capo cassa: il server vede due volte *Blake*, e non può sapere altro.`, due: "Nessuno. Basta una colonna diversa perché le righe siano diverse.", id: "Nove, ma non vuol dire niente: il cliente 1 è James Hadley, il dipendente 1 è Michael Smith. Il server confronta valori, **non significati**." }[k];
  return (
    <>
      <Toggle label="Che cosa si confronta" value={k} onChange={setK} options={Object.entries(SAME).map(([x, v]) => [x, v[0]])} />
      <Scene h={(w) => (w < 560 ? 262 : 290)} label={`In comune: ${o.ab.length}`}>{(w) => { const r = w < 560 ? Math.min(94, w * 0.28) : 110, g = hoops(w, w < 560 ? 144 : 158, r), big = (z, n) => <text x={g.at[z][0]} y={g.at[z][1] + 11} textAnchor="middle" fontSize={32} fontWeight={800} fill={z === "ab" ? "#fff" : "#9aa5b1"}>{n}</text>; return <><Hoops g={g} lit={["ab"]} a="Clienti" b="Dipendenti" />{big("a", o.a)}{big("ab", o.ab.length)}{big("b", o.b)}</>; }}</Scene>
      <Code lang="sql" text={`SELECT ${SAME[k][1]} FROM individual\nINTERSECT\nSELECT ${SAME[k][2]} FROM employee;`} label="La query che trova la parte in comune" />
      <Say>{text}</Say>
    </>
  );
}

// ---- union all: tutte le righe, contate ---------------------------------------------------------------------------------------------------------------------
const IND = "SELECT 'IND' type_cd, cust_id, lname name\nFROM individual", BUS = "SELECT 'BUS' type_cd, cust_id, name\nFROM business", ALL = { due: ["Due query", [IND, BUS]], tre: ["La seconda ripetuta", [IND, BUS, BUS]] };
export const allRows = (k) => ALL[k][1].flatMap((q) => ask(q + " ORDER BY cust_id").rows);
function Every() {
  const [k, setK] = useState("due"), parts = ALL[k][1].map((q) => ask(q + " ORDER BY cust_id").rows), all = parts.flatMap((p, i) => p.map((r) => [r, i]));
  return (
    <>
      <Toggle label="La query composta" value={k} onChange={setK} options={Object.entries(ALL).map(([x, v]) => [x, v[0]])} />
      <Scene h={(w) => (w < 560 ? 236 : 176)} label={`${all.length} righe`}>{(w) => { const per = w < 560 ? 6 : 9, cw = Math.min(56, (w - 60) / per - 7), W = per * (cw + 7) + 29, x = (w - W) / 2; return <><Tray x={x} y={22} w={W} h={w < 560 ? 190 : 126} name="risultato" />{all.map(([r, i], j) => <Card key={j} x={x + 18 + (j % per) * (cw + 7)} y={48 + Math.floor(j / per) * 44} w={cw} h={34} text={r[1]} tone={i ? B : A} />)}</>; }}</Scene>
      <Stats items={parts.map((p, i) => [p.length, `righe dalla ${i + 1}ª query`, i ? B : A]).concat([[all.length, "in tutto", C.ok]])} />
      <Code lang="sql" text={ALL[k][1].join("\nUNION ALL\n") + ";"} label="La query del libro" />
      <Say>{k === "due" ? "I numeri sono i `cust_id`. Azzurro: le persone. Arancione: le aziende. Ogni riga che entra, esce." : "Le quattro aziende ci sono **due volte**. `UNION ALL` non se ne accorge, perché non guarda."}</Say>
    </>
  );
}

// ---- union: la macchina che confronta -------------------------------------------------------------------------------------------------------------------------
const W1 = "SELECT emp_id\nFROM employee\nWHERE assigned_branch_id = 2\n  AND (title = 'Teller' OR title = 'Head Teller')", W2 = "SELECT DISTINCT open_emp_id\nFROM account\nWHERE open_branch_id = 2";
export const woburn = (op) => ask(`${W1}\n${op}\n${W2} ORDER BY emp_id`).rows.map((r) => r[0]);
const one = ask(W1 + " ORDER BY emp_id").rows.map((r) => r[0]), two = ask(W2).rows.map((r) => r[0]);
function Dedupe() {
  const [k, setK] = useState("UNION ALL"), out = k === "UNION" ? woburn(k) : [...one, ...two], check = k === "UNION";
  return (
    <>
      <Toggle label="L'operatore" value={k} onChange={setK} options={[["UNION ALL", "union all"], ["UNION", "solo union"]]} />
      <Scene h={352} label={`Escono ${out.length} righe`}>{(w) => { const m = w / 2, mw = Math.min(210, w * 0.56), mx = m - mw / 2, l = mx + mw * 0.25, r = mx + mw * 0.75, row = (list, x, y, t) => list.map((v, i) => <Card key={i} x={x - (list.length * 46 - 6) / 2 + i * 46} y={y} text={v} tone={t} />), lx = Math.min(l - 20, m - 78), rx = Math.max(r + 20, m + 78); return <>
        <Label x={lx} y={20} color="#a9cdfb">cassieri di Woburn</Label><Label x={rx} y={20} color="#f7cf85">chi vi apre conti</Label>{row(one, lx, 32, A)}{row(two, rx, 32, B)}
        <path d={`M${lx} 70L${l} 100M${rx} 70L${r} 100`} stroke="#7d8896" strokeWidth={2} strokeDasharray="4 5" /><Merger x={mx} y={118} w={mw} name={k} check={check} out={check ? 1 : 0} />
        {check && <><Card x={mx + mw + 2} y={194} text="10" tone={B} dim /><Label x={mx + mw + 22} y={246} color="#f8a5a0">doppione</Label></>}
        <Tray x={m - 112} y={258} w={224} h={72} name="risultato" />{out.map((v, i) => <Card key={i} x={m - (out.length * 47 - 7) / 2 + i * 47} y={286} text={v} tone={i < 3 ? A : B} />)}</>; }}</Scene>
      <Code lang="sql" text={`${W1}\n${k}\n${W2};`} on={[4]} label="La query del libro" />
      <Say>{check ? "**Tre righe.** Il 10 era in tutte e due le query. Per scoprirlo, il server ha dovuto confrontare ogni riga con le altre." : "**Quattro righe.** Il 10 esce due volte: lavora a Woburn, e a Woburn ha aperto dei conti. Nessuno ha controllato."}</Say>
    </>
  );
}

export const scenes = { cerchi: Circles, mistero: Mystery, incastri: Fit, uguali: Same, tutte: Every, doppioni: Dedupe };
export const checks = [
  { name: "le due strade portano allo stesso posto", got: () => [wayEnd("via"), wayEnd("pezzi")], want: ["a,b", "a,b"] },
  { name: "colonne: solo l'ultima coppia si incastra, e il motore è d'accordo", got: () => Object.keys(FIT).map((k) => [fits(k), !ask(FIT[k][1]).error].join()), want: ["false,false", "false,false", "true,true"] },
  { name: "in comune: nomi, cognomi, tutti e due, numeri", got: () => Object.keys(SAME).map((k) => overlap(k).ab.length), want: [3, 2, 0, 9] },
  { name: "libro, p. 104: 13 e 17 righe", got: () => [allRows("due").length, allRows("tre").length], want: [13, 17] },
  { name: "libro, p. 105: quattro righe, poi tre", got: () => [woburn("UNION ALL").join(" "), woburn("UNION").join(" ")], want: ["10 10 11 12", "10 11 12"] },
];

const P0 = "Gli insiemi, con i cerchi", P1 = "Gli insiemi, con le righe", P2 = "Gli operatori";
export const lessons = [
  {
    id: "cerchi", n: "1", part: P0, title: "Due cerchi per terra", subtitle: "Unione, intersezione, differenza", pages: "99–101",
    open: `Con i join hai messo due tabelle **una di fianco all'altra**: le righe diventavano più larghe. A volte però vuoi metterle **una sotto l'altra**: i clienti privati e poi le aziende, in un elenco solo. E lì nascono altre domande. Chi c'è in tutti e due? Chi c'è solo nel primo?`,
    blocks: [
      { type: "text", ref: "primer", title: "Te lo ricordi dalla scuola", body: `Un database relazionale lavora sempre su **insiemi** di righe. E per gli insiemi c'è un disegno che in tanti paesi si fa già alle elementari: due cerchi che si sovrappongono.

Posa due cerchi di legno per terra. Dentro il primo metti gli iscritti al circolo di scacchi, dentro il secondo quelli del ciclismo. Chi è iscritto a tutti e due sta nel mezzo.` },
      { type: "scene", id: "cerchi", title: "Tre domande, tre zone", intro: "Cambia l'operazione, e guarda quale parte si accende.", caption: "I nomi e i circoli sono nostri. Le tre operazioni sono quelle delle figure 6-1, 6-2 e 6-3 del libro." },
      { type: "text", title: "I tre nomi", body: `• **unione**, \`union\`: quello che c'è in uno o nell'altro. La parte in comune conta una volta sola.
• **intersezione**, \`intersect\`: solo la parte in comune.
• **\`except\`**: il primo, tolto quello che c'è anche nel secondo.

E se i due cerchi non si toccano? L'intersezione è l'**insieme vuoto**, e \`A except B\` è tutto \`A\`: non c'era niente da togliere.` },
      { type: "check", id: "c-cerchi", q: "Scambi i due cerchi. Quale delle tre operazioni cambia risultato?", answer: 2, options: [
        ["`union`", "Chi sta in uno o nell'altro resta lo stesso, in qualunque ordine li nomini."],
        ["`intersect`", "La parte in comune è una sola."],
        ["`except`", "`B except A` sono Lia e Teo, non Ada e Bea. È l'unica in cui conta chi viene per primo."]] },
    ],
    recap: ["`union` tiene tutto, `intersect` la parte in comune, `except` il primo meno il secondo.", "Solo in `except` conta l'ordine."],
    words: [["Unione", "Tutti gli elementi di due insiemi, quelli in comune una volta sola."], ["Intersezione", "Gli elementi che stanno in tutti e due gli insiemi."], ["Insieme vuoto", "Un insieme senza elementi. In SQL: zero righe."]],
  },
  {
    id: "mistero", n: "2", part: P0, title: "Chi è iscritto a uno solo", subtitle: "Combinare più operazioni", pages: "101",
    open: `Il comune regala una maglietta a chi è iscritto a **un circolo solo**. Quelli di mezzo ne hanno già due. Nel disegno sono le due mezzelune, senza la parte centrale. Prova a chiederle con una delle tre operazioni: non si può. Però ne puoi usare **più di una**.`,
    blocks: [
      { type: "text", ref: "primer", title: "Un pezzo alla volta", body: `Ogni operazione prende due insiemi e ne dà uno. Quindi il risultato di una può entrare in un'altra, come i risultati di un calcolo fra parentesi.` },
      { type: "scene", id: "mistero", title: "Due strade per le mezzelune", intro: "Segui i tre passi, poi prova l'altra strada.", caption: "È la figura 6-4 del libro, con le due formule che dà l'autore." },
      { type: "text", title: "Quale scegliere", body: `Danno lo stesso risultato, e l'autore non ha preferenze: di solito c'è più di un modo per arrivarci. La prima si legge come la diresti a voce, «tutti tranne quelli in mezzo». La seconda va bene quando i due pezzi ti servono anche separati.` },
      { type: "work", body: "Questa forma ha un nome, *differenza simmetrica*, e serve per confrontare due versioni degli stessi dati: le righe del backup e quelle di oggi. Se il risultato è vuoto, le due tabelle sono identiche." },
      { type: "check", id: "c-mistero", q: "Tre circoli: A, B e C. Vuoi chi è in A ma in nessuno degli altri due. Quale va bene?", answer: 0, options: [
        ["`A except (B union C)`", "Prima metti insieme tutti quelli da escludere, poi li togli."],
        ["`A except (B intersect C)`", "Così togli solo chi è in B **e** in C. Chi è in A e in B resta."],
        ["`(A union B) except C`", "Restano anche quelli che sono solo in B."]] },
    ],
    recap: ["Le operazioni si combinano: il risultato di una entra nell'altra."],
    words: [["Differenza simmetrica", "Quello che sta in uno solo dei due insiemi."]],
  },
  {
    id: "colonne", n: "3", part: P1, title: "Le colonne si devono incastrare", subtitle: "Che cosa si può mettere insieme", pages: "101–102",
    open: `I cerchi non dicono di che cosa sono fatti gli elementi. Con i gettoni va bene. Ma prova a immaginare **l'unione fra i prodotti e i clienti** della banca: il codice del prodotto finirebbe nella stessa colonna del numero del cliente, e la data di offerta sotto l'indirizzo. Che foglio ne verrebbe fuori?`,
    blocks: [
      { type: "text", ref: "practice", title: "Due regole", body: `Per mettere due gruppi di righe uno sotto l'altro:

1. devono avere **lo stesso numero di colonne**;
2. le colonne che finiscono una sotto l'altra devono avere **lo stesso tipo**, o due tipi che il server sa convertire uno nell'altro.

Le colonne si accoppiano **per posizione**: la prima con la prima, la seconda con la seconda. I nomi non contano.` },
      { type: "scene", id: "incastri", title: "Prodotti e clienti", intro: "Prova le tre coppie. La forma dell'incastro è il tipo della colonna.", caption: "`product` e `customer` sono le due tabelle dell'esempio del libro. Tondo: numero. Quadrato: testo. A punta: data." },
      { type: "today", body: `Il MySQL del libro converte volentieri, e un numero sopra un testo spesso diventa testo senza avvisare. PostgreSQL è più severo: [cerca un tipo comune](https://www.postgresql.org/docs/current/typeconv-union-case.html), e se non lo trova si ferma.` },
      { type: "check", id: "c-incastri", q: "`SELECT lname, fname FROM individual UNION SELECT fname, lname FROM employee`. Che cosa succede?", answer: 1, options: [
        ["Un errore: le colonne sono in ordine diverso", "Il server guarda la posizione e il tipo. Sono testi tutte e quattro."],
        ["Funziona, e mescola nomi e cognomi", "Nella prima colonna ci sono i cognomi dei clienti e i **nomi** dei dipendenti. Nessun messaggio."],
        ["Il server le riordina guardando i nomi", "I nomi delle colonne per lui non contano."]] },
    ],
    recap: ["Stesso numero di colonne, tipi compatibili.", "Le colonne si accoppiano per posizione, non per nome."],
    words: [["Tipi compatibili", "Uguali, o tali che il server sappia convertire uno nell'altro."]],
  },
  {
    id: "composta", n: "4", part: P1, title: "Due select, un risultato", subtitle: "La query composta, e che cosa vuol dire «uguale»", pages: "102–103",
    open: `Nel disegno la parte in mezzo si vede. Fra due tabelle no: qualcuno deve decidere quando una riga di qua e una riga di là sono **la stessa riga**. Un cliente e un dipendente che si chiamano tutti e due Blake, per esempio. Sono in comune o no?`,
    blocks: [
      { type: "text", ref: "practice", title: "L'operatore sta in mezzo", body: `Si scrive un **operatore** fra due \`select\`, e basta:

\`SELECT 1 num, 'abc' str UNION SELECT 9 num, 'xyz' str;\`

Il risultato ha due righe, \`1 abc\` e \`9 xyz\`. Una query fatta così si chiama **query composta**, perché contiene più query che da sole funzionerebbero lo stesso. Possono essere anche tre, quattro, o di più.` },
      { type: "scene", id: "uguali", title: "Chi c'è in tutti e due?", intro: "Cambia le colonne da confrontare: cambia anche la parte in comune.", caption: "Nove clienti privati e diciotto dipendenti della banca. I conti li fa la pagina sui dati del libro." },
      { type: "text", title: "Tutte le colonne", body: `Due righe sono la stessa riga quando **ogni coppia di colonne** contiene lo stesso valore. Decidi tu, quindi, scegliendo che cosa mettere nella \`select\`: con una colonna in meno le righe si somigliano di più.` },
      { type: "check", id: "c-uguali", q: "Vuoi sapere se qualche cliente lavora anche in banca. Quale confronto è il più affidabile?", answer: 2, options: [
        ["`cust_id` con `emp_id`", "Sono due numerazioni separate. Il 3 di qua e il 3 di là sono due persone."],
        ["`lname` con `lname`", "Troveresti Tucker e Blake, che sono solo omonimi."],
        ["Una colonna che identifica la persona, come il codice fiscale", "Se `employee` ce l'avesse. Con nome e cognome ci vai vicino, ma restano gli omonimi veri."]] },
    ],
    recap: ["Una query composta è fatta di due o più `select` con un operatore in mezzo.", "Due righe sono uguali se sono uguali in tutte le colonne scelte."],
    words: [["Query composta", "Più query indipendenti unite da operatori sugli insiemi, che danno un solo risultato."]],
  },
  {
    id: "unionall", n: "5", part: P2, title: "Uno sotto l'altro, e basta", subtitle: "union all", pages: "103–105",
    open: `La banca tiene i clienti privati in \`individual\` e le aziende in \`business\`. Per gli auguri di Natale serve **un elenco solo**. Con un join non si può: nessun cliente sta in tutte e due, e uscirebbero zero righe. Qui le righe vanno messe in fila, prima le une e poi le altre.`,
    blocks: [
      { type: "text", ref: "union", title: "Prende tutto", body: `\`union all\` mette le righe della seconda query sotto quelle della prima, senza guardarle. Quindi il conto torna sempre: le righe finali sono **la somma** delle righe di partenza.

\`individual\` ha due colonne per il nome, \`business\` una sola. L'autore se la cava scegliendo soltanto il cognome. E aggiunge una colonna inventata, \`'IND'\` o \`'BUS'\`, per sapere da dove viene ogni riga.` },
      { type: "scene", id: "tutte", title: "Tredici clienti nel vassoio", intro: "Poi ripeti la seconda query, e conta di nuovo.", caption: "Le due query sono quelle del libro." },
      { type: "work", body: "La colonna fissa con il nome della provenienza è un'abitudine da prendere. Quando un elenco viene da tre tabelle e una riga è sbagliata, è l'unico modo per sapere dove andare a correggerla." },
      { type: "check", id: "c-tutte", q: "Volevi nome **e** cognome delle persone. `business` ha solo `name`. Che cosa scrivi nella seconda `select`, per fare tre colonne?", answer: 0, options: [
        ["`cust_id, NULL, name`", "Un posto vuoto al posto del nome: le colonne tornano a essere tre, e nella terza ci sono cognomi e ragioni sociali."],
        ["`cust_id, name`", "Due colonne sotto tre: il server si ferma."],
        ["`cust_id, name, name`", "Funziona, ma scrive due volte il nome dell'azienda, e chi legge si chiede perché."]] },
    ],
    recap: ["`union all` non confronta niente: le righe si sommano."],
    words: [["union all", "Mette le righe di due query una sotto l'altra, doppioni compresi."]],
  },
  {
    id: "union", n: "6", part: P2, title: "Uno sotto l'altro, senza doppioni", subtitle: "union", pages: "105",
    open: `Chi conosce la filiale di Woburn? I cassieri che **ci lavorano**, e quelli che **ci hanno aperto dei conti**. Qualcuno fa tutte e due le cose, e se deve ricevere un invito a cena ne basta uno. Con \`union all\` ne riceverebbe due.`,
    blocks: [
      { type: "text", ref: "union", title: "Una parola in meno, un lavoro in più", body: `\`union\`, senza \`all\`, toglie i doppioni. È l'unione dei cerchi: chi sta nel mezzo conta una volta.

Sembra la forma normale, e invece è quella **che lavora di più**: per trovare i doppioni bisogna confrontare le righe fra loro. Con \`union all\` non c'è niente da controllare, ed è l'operazione più semplice che il server possa fare.` },
      { type: "scene", id: "doppioni", title: "La stessa coppia di query, due macchine", intro: "Cambia l'operatore.", caption: "La query del libro. Nel vassoio le righe sono messe in ordine per leggerle meglio." },
      { type: "today", body: `Il libro dice che \`union\` ordina le righe per togliere i doppioni. Era un modo per farlo, non una promessa: oggi PostgreSQL di solito usa una tabella di hash, e con questa query sulla nostra banca risponde 11, 10, 12. Se l'ordine ti serve, chiedilo con \`order by\`.` },
      { type: "check", id: "c-doppioni", q: "La prima query, da sola, restituisce due volte la riga `10`. La seconda non ne ha. Quante volte esce `10` con `union`?", answer: 1, options: [
        ["Due: `union` toglie solo i doppioni fra una query e l'altra", "Il controllo si fa su tutto il risultato, da qualunque parte vengano le righe."],
        ["Una", "`union` toglie **tutti** i doppioni, anche quelli che c'erano già dentro una query."],
        ["Zero", "Sparirebbe con `except`. Qui una copia resta."]] },
    ],
    recap: ["`union` toglie i doppioni, anche quelli di una sola query, e per farlo deve confrontare.", "Se sai che doppioni non ce ne sono, usa `union all`."],
    words: [["union", "Come `union all`, ma alla fine ogni riga compare una volta sola."]],
  },
];
