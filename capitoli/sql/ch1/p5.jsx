// «SQL: A Nonprocedural Language»: chi decide la strada, e SQL dentro un programma
import { useState } from "react";
import { C, Slider, Stats, Stepper, Story, Tick, Toggle, Trace, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Glow, Label, Laptop, Letter, Scene } from "kit";
import { Defs, INK, OpenTower, Sheet, lay, mono, pick } from "./draw.jsx";
import { Adapter, Catalog, Signpost, Wall } from "./draw2.jsx";
import { Console, Sql } from "./ui.jsx";
import { ACCOUNT, CUSTOMER, TXN, only } from "./bank.js";

// ---- come, oppure che cosa ---------------------------------------------------------------------------------------------------------
const LOOPS = `const trovati = [];
for (const c of customer)
  if (c.fname === 'George' && c.lname === 'Blake')
    for (const a of account)
      if (a.cust_id === c.cust_id && a.product_cd === 'CHK')
        for (const t of transaction)
          if (t.account_id === a.account_id)
            trovati.push(t);`;
const QUERY = `SELECT t.txn_id, t.amount
FROM customer c
  INNER JOIN account a ON a.cust_id = c.cust_id
  INNER JOIN transaction t ON t.account_id = a.account_id
WHERE c.fname = 'George' AND c.lname = 'Blake'
  AND a.product_cd = 'CHK';`;
// Il programma a cicli, eseguito davvero: ogni riga guardata è un passo
export const trace = () => {
  const out = [], found = [];
  CUSTOMER.rows.forEach((c, i) => { const ok = c[1] === "George" && c[2] === "Blake"; out.push({ line: 2, at: ["c", i], ok, found: [...found] }); if (!ok) return;
    ACCOUNT.rows.forEach((a, j) => { const hit = a[2] === c[0] && a[1] === "CHK"; out.push({ line: 4, at: ["a", j], ok: hit, found: [...found] }); if (!hit) return;
      TXN.rows.forEach((t, k) => { const yes = t[2] === a[0]; if (yes) found.push(k); out.push({ line: yes ? 7 : 6, at: ["t", k], ok: yes, found: [...found] }); }); }); });
  return out;
};
function HowWhat() {
  const [how, setHow] = useState(true), steps = trace(), s = useStepper(steps.length, { ms: 420, from: 10 }), k = s.step, now = how ? steps[k - 1] : null, seen = new Set(how ? steps.slice(0, k).map((x) => x.at.join("")) : []), found = how ? now?.found || [] : [0, 1];
  return (
    <>
      <Toggle value={how} onChange={setHow} options={[[true, "Procedurale", "TypeScript: come trovarli"], [false, "Non procedurale", "SQL: che cosa trovare"]]} />
      <Sql text={how ? LOOPS : QUERY} on={now ? [now.line] : []} label={how ? "Un programma con tre cicli" : "Una query"} />
      <Scene h={(w) => (w < 660 ? 416 : 246)} label={how ? `Il programma ha guardato ${k} righe` : "La query dice solo quali righe servono"}>
        {(w) => {
          const s = w < 660, o = { bare: true, pad: 5 }, T1 = { ...only(CUSTOMER, s ? ["cust_id", "lname"] : ["cust_id", "fname", "lname"]) }, T2 = only(ACCOUNT, ["account_id", "product_cd", "cust_id"]), T3 = only(TXN, s ? ["txn_id", "account_id"] : ["txn_id", "account_id", "amount"]);
          const gap = s ? 0 : (w - 171 - 241 - 207) / 4, a = lay({ ...T2, x: s ? (w - 241) / 2 : gap * 2 + 171, y: s ? 6 : 14, ...o }), c = lay({ ...T1, x: s ? 14 : gap, y: s ? 188 : 14, ...o }), t = lay({ ...T3, x: s ? w - 168 : gap * 3 + 412, y: s ? 188 : 14, ...o });
          const paint = (id) => (r) => (!how ? (id === "t" ? r < 2 && INK.transaction : null) : now && now.at[0] === id && now.at[1] === r ? "#facc15" : id === "t" && found.includes(r) ? INK.transaction : id !== "t" && seen.has(id + r) && r === 0 ? { c: INK.customer, a: INK.account }[id] : null), off = (id) => (r) => (how ? !seen.has(id + r) && k > 0 : id !== "t" || r > 1);
          return <><Sheet at={c} color={INK.customer} row={paint("c")} off={off("c")} /><Sheet at={a} color={INK.account} row={paint("a")} off={off("a")} /><Sheet at={t} color={INK.transaction} row={paint("t")} off={off("t")} /></>;
        }}
      </Scene>
      {how ? <Stepper s={s} /> : null}
      <Stats items={how ? [[num(k), "righe guardate", "#facc15"], [num(found.length), "movimenti trovati", INK.transaction]] : [["?", "righe guardate: lo decide il server"], ["2", "movimenti trovati", INK.transaction]]} />
    </>
  );
}

// ---- il bivio dell'ottimizzatore -----------------------------------------------------------------------------------------------------------
// Misure vere: PostgreSQL 19, un milione di movimenti su 100.000 conti, in ordine sparso. Costi stimati da EXPLAIN, pagine contate da EXPLAIN (ANALYZE, BUFFERS)
export const ROADS = { pages: 6370, seq: 18870, asks: [1, 10, 100, 1000, 10000, 25000, 75000, 100000], cost: [43.44, 355.01, 2582.75, 6918, 8850.84, 12567.21, 25020.76, 31244.42], read: [13, 102, 929, 5052, 6487, 6660, 7235, 7522], rows: [10, 96, 953, 9524, 99576, 249125, 749745, 1000000] };
export const choose = (i, index) => (index && ROADS.cost[i] < ROADS.seq ? "indice" : "tutta");
const SCATTER = Array.from({ length: 637 }, (_, i) => i).sort((a, b) => pick(a * 3 + 1, 9973) - pick(b * 3 + 1, 9973)), PLACE = SCATTER.reduce((m, v, i) => { m[v] = i; return m; }, []);
function Roads() {
  const [i, setI] = useState(0), [index, setIndex] = useState(true), way = choose(i, index), n = ROADS.asks[i], idx = way === "indice", read = idx ? ROADS.read[i] : ROADS.pages, cells = Math.min(637, Math.max(1, Math.round(read / 10)));
  const cond = n === 1 ? "account_id = 103" : `account_id <= ${n}`;
  return (
    <>
      <Slider label="Di quanti conti vuoi i movimenti" min={0} max={7} value={i} show={num(n)} onChange={setI} />
      <Tick checked={index} onChange={setIndex}>C'è un indice su <code>account_id</code></Tick>
      <Sql text={`SELECT * FROM transaction\nWHERE ${cond};`} label="La query" />
      <Scene h={(w) => (w < 760 ? 478 : 298)} label={`L'ottimizzatore sceglie ${idx ? "l'indice" : "di leggere tutta la tabella"}: ${read} pagine lette`}>
        {(w, nr, H) => {
          const s = w < 760, G = H - (s ? 14 : 28), cols = s ? 34 : Math.max(40, Math.min(49, Math.floor((w * 0.5) / 9.4))), p = s ? Math.min(9.4, (w - 30) / 34) : 9.4, ww = cols * p, wx = s ? (w - ww) / 2 : w - ww - 24, rows = Math.ceil(637 / cols), wy = G - rows * p - (s ? 28 : 26), sx = s ? w * 0.36 : w * 0.155;
          return (
            <>
              <rect x={0} y={s ? 206 : G} width={w} height={s ? 12 : H - G} fill="url(#k-floor)" /><line x1={0} x2={w} y1={s ? 206 : G} y2={s ? 206 : G} stroke="#ffffff14" />
              <Signpost x={sx} y={s ? 206 : G} h={s ? 188 : 244} w={s ? 196 : 206} pick={idx ? 1 : 0} signs={[{ name: "tutta la tabella", cost: `costo ${num(ROADS.seq)}` }, { name: "con l'indice", cost: index ? `costo ${num(ROADS.cost[i])}` : "non c'è", none: !index }]} />
              <Catalog x={s ? w - 66 : w * 0.375} y={s ? 206 : G} w={s ? 100 : 118} h={s ? 104 : 124} on={idx} missing={!index} /><Label x={s ? w - 66 : w * 0.375} y={(s ? 206 - 104 : G - 124) - 18} color={idx ? "#6ee7b7" : "#8b949e"}>{index ? "l'indice" : "nessun indice"}</Label>
              <Wall x={wx} y={wy} cols={cols} n={637} pitch={p} lit={(j) => (idx ? PLACE[j] < cells : true)} color={idx ? C.ok : C.cache} />
              <Label x={wx + ww / 2} y={wy - 14}>la tabella sul disco: 6.370 pagine</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[num(read), idx ? "pagine lette, indice compreso" : "pagine lette: tutte", idx ? C.ok : C.cache], [num(n * 10), "righe trovate, su un milione"]]} />
      <Trace>{idx ? `Bitmap Heap Scan on transaction  (cost=…${ROADS.cost[i].toFixed(2)} rows=${ROADS.rows[i]})\n  ->  Bitmap Index Scan on transaction_account` : `Seq Scan on transaction  (cost=0.00..18870.00 rows=${ROADS.rows[i]})`}</Trace>
    </>
  );
}

// ---- dal codice al database, e ritorno ---------------------------------------------------------------------------------------------------------
const CODE = `const { rows } = await pool.query(
  'SELECT fname, lname FROM customer WHERE cust_id = $1',
  [1]
);
rows[0].fname   // 'George'`;
const DRIVER = [
  "A sinistra la tua API, che parla TypeScript. A destra il server, che parla SQL. In mezzo una libreria: il toolkit, o *driver*.",
  "Il codice chiama il toolkit e gli passa due cose: un **testo SQL** e un valore. Per TypeScript quel testo è una stringa come un'altra.",
  "Il toolkit la spedisce al server, con il valore a parte. Lì la stringa diventa un comando.",
  "Il server esegue, e rimanda un result set: righe e colonne.",
  "Il toolkit lo traduce in un array di oggetti. `rows[0].fname` funziona perché la traduzione l'ha fatta lui.",
];
function Driver() {
  return (
    <Story frames={DRIVER} ms={1300}>
      {(t, i) => (
        <>
          <Scene h={(w) => (w < 760 ? 520 : 300)} label="L'API, il toolkit come adattatore e il server di database">
            {(w, n, H) => {
              const s = w < 760, G = H - 30, L = s ? [w * 0.36, 138] : [w * 0.155, G], A = s ? [w * 0.36, 236] : [w * 0.5, G - 74], D = s ? [w * 0.36, H - 26] : [w * 0.845, G], lw = s ? 168 : 240, tw = s ? 176 : 226, th = s ? 168 : 206, p0 = s ? [L[0], L[1] - 6] : [L[0] + lw / 2 - 8, A[1]], p1 = s ? [A[0], A[1] - 56] : [A[0] - 78, A[1]], p2 = s ? [A[0], A[1] + 56] : [A[0] + 78, A[1]], p3 = s ? [D[0], D[1] - th] : [D[0] - tw / 2, A[1]];
              const f = clamp(t - i + 1), go = (a, b) => [lerp(a[0], b[0], ease(f)), lerp(a[1], b[1], ease(f))], half = [(p2[0] + p3[0]) / 2, (p2[1] + p3[1]) / 2], move = i === 1 ? go(p0, p1) : i === 2 ? go(p2, p3) : i === 3 ? go(p3, half) : i === 4 ? go(p1, p0) : null, res = lay({ cols: [{ name: "fname" }, { name: "lname" }], rows: [["George", "Blake"]], pad: 6, x: 0, y: 0 });
              return (
                <>
                  {!s && <><rect x={0} y={G} width={w} height={H - G} fill="url(#k-floor)" /><line x1={0} x2={w} y1={G} y2={G} stroke="#ffffff14" /></>}
                  <Cable points={[p0, p1]} w={6} color={i === 1 || i === 4 ? C.client : "#4b5665"} /><Cable points={[p2, p3]} w={6} color={i === 2 || i === 3 ? C.server : "#4b5665"} />
                  {(i === 1 || i === 4) && <Glow x={L[0]} y={L[1] - lw * 0.35} r={lw * 0.7} color={C.client} opacity={0.35} />}
                  <Laptop x={L[0]} y={L[1]} w={lw}>{(a, b) => <g>{[[0.1, 0.16, 0.2, "#c792ea"], [0.34, 0.16, 0.42, "#c9d1d9"], [0.16, 0.3, 0.68, "#7ee787"], [0.16, 0.44, 0.1, "#f0b76a"], [0.1, 0.58, 0.06, "#c9d1d9"], [0.1, 0.74, 0.34, "#c9d1d9"], [0.48, 0.74, 0.24, "#8b949e"]].map(([x, y, l, c], j) => <rect key={j} x={a * x} y={b * y} width={a * l} height={b * 0.06} rx={1} fill={c} />)}</g>}</Laptop>
                  <Adapter x={A[0]} y={A[1]} left="TS" right="SQL" on={i === 1 || i === 3 ? f >= 1 : i === 2 || i === 4 ? f < 0.3 : false} down={s} w={s ? 104 : 126} h={s ? 84 : 92} />
                  <OpenTower x={D[0]} y={D[1]} w={tw} h={th} on={i === 3 && f < 0.5 ? "disco" : i === 2 && f >= 1 ? "programma" : undefined} />
                  {move && (i < 3 ? <Letter x={move[0]} y={move[1] - (s ? 0 : 1)} w={40} color={i === 1 ? C.client : C.server} /> : i === 3 ? <g transform={`translate(${move[0] - res.w / 2} ${move[1] - res.h / 2})`}><Sheet at={res} color={INK.customer} /></g> : <g><rect x={move[0] - 72} y={move[1] - 17} width={144} height={34} rx={7} fill="#10202f" stroke={C.client} strokeWidth={2} /><text x={move[0]} y={move[1] + 5} textAnchor="middle" fontSize={13} fill="#cfe4ff" style={mono}>{"{ fname, lname }"}</text></g>)}
                  <Label x={s ? L[0] + lw / 2 + 10 : L[0]} y={s ? L[1] - 40 : H - 9} anchor={s ? "start" : "middle"}>la tua API</Label><Label x={s ? A[0] + 66 : A[0]} y={s ? A[1] + 5 : A[1] + 78} anchor={s ? "start" : "middle"} bold>il toolkit</Label><Label x={s ? D[0] + tw / 2 + 24 : D[0]} y={s ? D[1] - 60 : H - 9} anchor={s ? "start" : "middle"}>il server</Label>
                </>
              );
            }}
          </Scene>
          <Sql text={CODE} on={i === 1 || i === 2 ? [0, 1, 2, 3] : i >= 4 ? [4] : []} label="Il codice" />
        </>
      )}
    </Story>
  );
}

// ---- due modi di provare una query -----------------------------------------------------------------------------------------------------------------
const TRY = "SELECT fname, lname\nFROM customer;";
function Tools() {
  const [gui, setGui] = useState(false);
  return (
    <>
      <Toggle value={gui} onChange={setGui} options={[[false, "Riga di comando", "psql, mysql"], [true, "Programma grafico", "due riquadri"]]} />
      {gui ? <div className="gui"><p>Editor</p><Sql text={TRY} label="Il riquadro con la query" /><p>Risultato</p><table><tbody><tr><th /><th>fname</th><th>lname</th></tr>{CUSTOMER.rows.map((r, i) => <tr key={i}><td>{i + 1}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table></div>
        : <Console lines={[{ ask: TRY }, { out: " fname  | lname\n--------+-------\n George | Blake\n Sue    | Smith\n(2 rows)" }]} min={9} />}
    </>
  );
}

const W = (F) => () => <><Defs /><F /></>;
export const scenes = { ciclo: W(HowWhat), strade: W(Roads), toolkit: W(Driver), finestre: W(Tools) };
export const checks = [
  { name: "il programma a cicli guarda 14 righe e trova 978 e 979", got: () => [trace().length, trace().at(-1).found.map((k) => TXN.rows[k][0])], want: [14, ["978", "979"]] },
  { name: "PostgreSQL 19: con l'indice fino a 25.000 conti, poi legge tutto", got: () => ROADS.asks.map((_, i) => choose(i, true)), want: ["indice", "indice", "indice", "indice", "indice", "indice", "tutta", "tutta"] },
  { name: "senza indice c'è una strada sola", got: () => ROADS.asks.every((_, i) => choose(i, false) === "tutta"), want: true },
  { name: "il costo di leggere tutto: 6.370 pagine da 1, più 0,0125 per ogni riga", got: () => ROADS.pages + 1e6 * 0.0125, want: 18870 },
  { name: "per un conto solo: 13 pagine contro 6.370, quasi 500 volte meno", got: () => Math.round(ROADS.pages / ROADS.read[0]), want: 490 },
];
export const style = `.tut .gui{border:1px solid var(--line2);border-radius:10px;overflow:hidden;background:#0a0e14}.tut .gui p{max-width:none;margin:0;padding:7px 14px;background:#1b222b;font-size:13px;color:var(--dim)}.tut .gui .trace{margin:0;border:0;border-radius:0}.tut .gui table{width:100%;border-collapse:collapse;font:14px "JetBrains Mono",monospace}.tut .gui th,.tut .gui td{padding:7px 14px;border-top:1px solid var(--line);text-align:left}.tut .gui td:first-child{width:44px;color:var(--dim)}`;

const P = "SQL: A Nonprocedural Language";
export const lessons = [
  {
    id: "ottimizzatore", n: "15", part: P, title: "Tu dici che cosa, lui decide come", subtitle: "Linguaggi procedurali, non procedurali, e l'ottimizzatore", pages: "9",
    open: `Quando scrivi un programma decidi tutto tu: le variabili, i cicli, l'ordine. Il compilatore traduce e il computer esegue. Con SQL bisogna rinunciare a un pezzo di quel controllo, e all'inizio dà fastidio. Dici quali dati vuoi, **e non come trovarli**. La strada la sceglie qualcun altro. Vediamo chi, e perché di solito sceglie meglio di noi.`,
    blocks: [
      { type: "text", ref: "nonproc", title: "Il risultato, e il modo per arrivarci", body: `Un linguaggio **procedurale** definisce il risultato che vuoi **e** i passi per produrlo. TypeScript, Java, C#: cicli, condizioni, funzioni.

Un linguaggio **non procedurale** definisce solo il risultato. I passi li decide un agente esterno. SQL è così. Oggi si dice più spesso *dichiarativo*.` },
      { type: "scene", id: "ciclo", title: "I movimenti di George, in due lingue", intro: "Premi Avvia e segui la riga accesa. Poi passa a SQL." },
      { type: "text", title: "L'ottimizzatore", body: `Nella versione a cicli hai scelto tu di partire dai clienti. Con due clienti va bene. Con dieci milioni, forse conveniva partire da un'altra parte, e dovresti riscrivere il programma.

In SQL la scelta tocca a un pezzo del server, l'**ottimizzatore** (*optimizer*). Legge la query, guarda come sono fatte le tabelle e quali indici ci sono, e sceglie la strada più conveniente, l'*execution path*. O almeno quella che gli sembra tale: il libro aggiunge subito che non è sempre la migliore.` },
      { type: "scene", id: "strade", title: "La stessa query, due strade", intro: "Allarga la domanda finché cambia strada. Poi torna a un conto solo e togli l'indice.", caption: "Numeri veri, misurati su PostgreSQL 19 con una tabella fatta apposta: un milione di movimenti in ordine sparso. Ogni quadratino sono dieci pagine. Il costo è una stima in unità sue: 1 è leggere una pagina in fila, 4 saltare a una pagina qualsiasi." },
      { type: "text", title: "Perché a volte ignora l'indice", body: `Per un conto solo l'indice è imbattibile: 13 pagine invece di 6.370. Per i movimenti di tre conti su quattro no. A quel punto le righe sono dappertutto, bisogna aprire comunque tutte le pagine, e passare dall'indice è lavoro in più. Conviene leggere la tabella in fila, come faceva il [nastro](#nastri).

La query non è cambiata di una virgola. È cambiata la risposta alla domanda «qual è la strada più corta?», e l'ottimizzatore se la rifà ogni volta.` },
      { type: "text", title: "Si può insistere", body: `Quasi tutti i server permettono di influenzarlo con gli **hint**, suggerimenti scritti nella query, per esempio di usare un certo indice. Il consiglio del libro è di lasciarli agli specialisti. C'è una ragione: un hint è giusto per i dati di oggi, e resta scritto lì quando i dati sono cambiati.` },
      { type: "today", body: `PostgreSQL gli hint li ha rifiutati per vent'anni. La versione 19, [uscita il 19 novembre 2026](https://www.postgresql.org/docs/19/release-19.html), ha un modulo, \`pg_plan_advice\`, che serve a fissare le scelte dell'ottimizzatore. Sta fuori dal testo della query. Per vedere che strada ha scelto, invece, basta scrivere \`EXPLAIN\` davanti: le righe verdi sotto la figura vengono da lì.` },
      { type: "check", id: "c-indice2", q: "Hai creato un indice su `status`, una colonna di `orders`. Il 95% degli ordini è `'completed'`. Cerchi proprio quelli, e PostgreSQL legge tutta la tabella. Che cosa pensi?", answer: 1, options: [
        ["L'indice è rotto, o va ricreato", "Prova con uno stato raro, per esempio `'refunded'`: vedrai che lo usa."],
        ["Ha ragione lui", "Il 95% delle righe sta in quasi tutte le pagine. Passare dall'indice vorrebbe dire aprirle tutte comunque, e in più leggere l'indice."],
        ["Devo forzarlo con un hint", "Lo costringeresti a fare più lavoro. Prima di insistere guarda con `EXPLAIN` quanto costa l'altra strada."]] },
    ],
    recap: ["Un linguaggio procedurale dice come. Uno non procedurale dice che cosa.", "L'ottimizzatore sceglie la strada guardando tabelle, indici e quanti dati servono.", "Un indice conviene quando servono poche righe. Se servono quasi tutte, si legge la tabella intera."],
    words: [["Linguaggio procedurale", "Definisce il risultato e i passi per ottenerlo."], ["Linguaggio non procedurale", "Definisce solo il risultato. Oggi si dice dichiarativo."], ["Ottimizzatore (optimizer)", "La parte del server che sceglie come eseguire una query."], ["Hint", "Un suggerimento all'ottimizzatore."]],
  },
  {
    id: "programmi", n: "16", part: P, title: "SQL dentro il tuo programma", subtitle: "Toolkit, linguaggi dei fornitori, terminale", pages: "9–10",
    open: `Rinunciare al controllo ha una conseguenza: **con il solo SQL non si scrive un'applicazione**. Un piccolo script che sistema dei dati sì. Ma non c'è un modo per dire «mostra questa pagina» o «se la carta è scaduta manda un'email», e per quello serve il tuo linguaggio di sempre. Quindi i due devono parlarsi, e il modo in cui lo fanno decide metà del codice di un backend.`,
    blocks: [
      { type: "text", ref: "nonproc", title: "Due modi di metterli insieme", body: `Il primo è un linguaggio costruito intorno a SQL da chi vende il database: **PL/SQL** per Oracle, **Transact-SQL** per Microsoft, il linguaggio delle **stored procedure** di MySQL. Le istruzioni SQL fanno parte della grammatica, accanto a cicli e condizioni, e il programma gira dentro il server.

Il secondo è quello che usi tu. Il programma sta fuori, in un linguaggio che di SQL non sa niente, e passa da un **toolkit**: una libreria che porta le istruzioni al server e riporta indietro i risultati.` },
      { type: "scene", id: "toolkit", title: "Andata e ritorno di una query", intro: "Vai avanti un passo alla volta.", caption: "Il codice usa node-postgres. Il valore viaggia separato dal testo, al posto di `$1`: è anche la difesa contro la SQL injection." },
      { type: "text", title: "Un toolkit per ogni lingua", body: `Alcuni li fornisce chi vende il database, altri aziende terze o progetti open source. La lista del libro è di un'altra epoca, ma l'idea è identica.

| Linguaggio | Nel libro | Oggi |
| Java | JDBC | JDBC, spesso sotto Hibernate o jOOQ |
| C#, Visual Basic | ADO.NET | ADO.NET, spesso sotto Entity Framework |
| Python | Python DB | la stessa interfaccia: per PostgreSQL, psycopg |
| C, C++ | Pro*C, MySQL C API, SourcePro DB | libpq per PostgreSQL |
| Perl | Perl DBI | Perl DBI |
| TypeScript | non esisteva | node-postgres, spesso sotto Prisma o Drizzle |` },
      { type: "work", body: "Prisma e Drizzle non prendono il posto di SQL: lo scrivono per te, e poi lo passano a un toolkit come questo. Il giorno che una pagina è lenta, la prima cosa da fare è farsi mostrare la query che hanno generato. Se la sai leggere, il problema è mezzo risolto. È una delle ragioni per cui stai studiando questo libro." },
      { type: "text", title: "Per provare basta un terminale", body: `Se vuoi solo eseguire una query a mano, ogni server ha almeno un programma a **riga di comando**: \`mysql\` per MySQL, che il libro usa in tutti gli esempi, e \`psql\` per PostgreSQL. Quasi tutti hanno anche un programma grafico, con un riquadro per scrivere e uno per i risultati.` },
      { type: "scene", id: "finestre", title: "La stessa query in due programmi" },
      { type: "check", id: "c-toolkit", q: "Scrivi per sbaglio `SELCT` dentro la stringa di `pool.query(...)`. Chi se ne accorge, e quando?", answer: 2, options: [
        ["TypeScript, mentre scrivi", "Per TypeScript è una stringa, e una stringa può contenere qualunque cosa. È il motivo per cui esistono strumenti che controllano le query a parte."],
        ["Il toolkit, prima di spedire", "Il toolkit di solito non legge l'SQL: lo consegna."],
        ["Il server, quando la query viene eseguita", "È il primo che prova a capirla. L'errore torna indietro attraverso il toolkit, e lo vedi solo se quel codice gira davvero: un buon motivo per avere dei test."]] },
    ],
    recap: ["Con il solo SQL non si scrive un'applicazione: serve un linguaggio procedurale accanto.", "PL/SQL e Transact-SQL mettono SQL dentro il linguaggio. Tutti gli altri passano da un toolkit.", "Un toolkit porta il testo SQL al server e trasforma le righe in oggetti."],
    words: [["Toolkit (driver, API)", "La libreria che fa parlare un linguaggio con il server di database."], ["Stored procedure", "Un programma scritto nel linguaggio del server, che gira dentro il server."], ["Riga di comando (command-line tool)", "Il programma da terminale per eseguire query a mano: `psql`, `mysql`."]],
  },
];
