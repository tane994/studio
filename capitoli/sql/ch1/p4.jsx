// «What Is SQL?» e «SQL Statement Classes»
import { useState } from "react";
import { Anatomy, C, Hint, Story, Tick, Toggle, clamp, ease, lerp } from "base";
import { Glow, Label, Scene } from "kit";
import { Defs, Disk, INK, Sheet, lay, mono } from "./draw.jsx";
import { Article, Crt, Mill, Shelf, Volume } from "./draw2.jsx";
import { About, Console, Sql } from "./ui.jsx";
import { ACCOUNT, only } from "./bank.js";

// ---- la stessa domanda in quattro lingue ---------------------------------------------------------------------------------------
// Forme prese dagli articoli originali (Codd 1971, Boyce e Chamberlin 1973 e 1974), con le tabelle della banca
const LANGS = {
  alpha: { name: "DSL/Alpha", who: "Codd, 1971", miss: "∃  ∧", why: "non sono sulla tastiera", lines: ["RANGE account a", "GET w (customer.lname):", " ∃a((a.cust_id = customer.cust_id)", "  ∧ (a.product_cd = 'CHK'))"], text: "Precisa, ma è logica matematica. ∃ si legge «esiste»: per dire «ha un conto corrente» bisogna scrivere «esiste una riga di `account` tale che…»." },
  square: { name: "SQUARE", who: "Boyce e Chamberlin, 1973", miss: "a  ∘", why: "i pedici non si battono", text: "IBM incarica un gruppo di costruire un prototipo sulle idee di Codd, e il gruppo semplifica la lingua. Niente più «esiste»: si parte da una tabella e si passa all'altra. Ma le colonne vanno scritte come **pedici**, e su una tastiera i pedici non ci sono." },
  sequel: { name: "SEQUEL", who: "Chamberlin e Boyce, 1974", lines: ["SELECT LNAME", "FROM CUSTOMER", "WHERE CUST_ID =", "  SELECT CUST_ID", "  FROM ACCOUNT", "  WHERE PRODUCT_CD = 'CHK'"], text: "Le stesse idee in parole inglesi, una dopo l'altra. Si può battere a macchina, e la legge anche chi non sa di matematica. Il nome vuol dire *Structured English Query Language*." },
  sql: { name: "SQL", who: "dal 1977 a oggi", lines: ["SELECT lname", "FROM customer", "WHERE cust_id IN", "  (SELECT cust_id", "   FROM account", "   WHERE product_cd = 'CHK');"], text: "Cambia soprattutto il nome: SEQUEL era già un marchio registrato. Questa versione gira oggi su PostgreSQL, e risponde Blake e Smith." },
};
const Square = ({ x, y, big, gap }) => { const S = (s, k) => <tspan key={k} dy={6} fontSize={13}>{s}</tspan>, B = (s, k) => <tspan key={k} dy={-6} fontSize={big} fontWeight={700}>{s}</tspan>; return <g fill="#1b2028" style={mono}><text x={x} y={y} style={mono}>{S("LNAME", 0)}{B("CUSTOMER", 1)}{S("CUST_ID", 2)}</text><text x={x} y={y + gap} style={mono}><tspan fontSize={big} fontWeight={700}>∘ </tspan>{S("CUST_ID", 0)}{B("ACCOUNT", 1)}{S("PRODUCT_CD", 2)}{B("('CHK')", 3)}</text></g>; };
function Languages() {
  const [id, setId] = useState("alpha"), L = LANGS[id];
  return (
    <>
      <Toggle label="Chi ha un conto corrente? In" value={id} onChange={setId} options={Object.entries(LANGS).map(([k, v]) => [k, v.name, v.who.split(", ").at(-1)])} />
      <Scene h={(w) => (w < 760 ? 470 : 306)} floor={undefined} label={`La domanda «chi ha un conto corrente?» scritta in ${L.name}, su un articolo e su un terminale`}>
        {(w, n, H) => {
          const s = w < 760, pw = s ? Math.min(w - 16, 380) : w * 0.45, ph = s ? 176 : 214, px = s ? (w - pw) / 2 - 3 : w * 0.035, py = s ? 10 : 36, cw = s ? Math.min(w - 40, 330) : Math.min(380, w * 0.41), G = H - (s ? 16 : 26);
          return (
            <>
              <rect x={0} y={G} width={w} height={H - G} fill="url(#k-floor)" />{!s && <line x1={0} x2={w} y1={G} y2={G} stroke="#ffffff14" />}
              <Article x={px} y={py} w={pw} h={ph} who={L.who} />
              {id === "square" ? <Square x={px + 18} y={py + (s ? 72 : 86)} big={s ? 16 : 20} gap={s ? 40 : 46} /> : L.lines.map((l, i) => <text key={i} x={px + 18} y={py + (s ? 56 : 62) + i * (L.lines.length > 4 ? (s ? 16 : 19) : 24)} fontSize={s || L.lines.length > 4 ? 13 : 14} fontWeight={600} fill="#1b2028" style={{ ...mono, whiteSpace: "pre" }}>{l}</text>)}
              <Crt x={s ? w / 2 - 6 : w * 0.755} y={G} w={cw} h={s ? 236 : 262}>
                {(l, t, sw, sh) => L.miss ? <g><Glow x={l + sw / 2} y={t + sh * 0.4} r={62} color={C.bad} opacity={0.5} />{id === "square" ? <text x={l + sw / 2} y={t + sh * 0.45} textAnchor="middle" fontSize={34} fontWeight={700} fill="#fca5a5" style={mono}>A<tspan dy={10} fontSize={18}>B</tspan><tspan dy={-10}>  ∘</tspan></text> : <text x={l + sw / 2} y={t + sh * 0.45} textAnchor="middle" fontSize={34} fontWeight={700} fill="#fca5a5" style={{ ...mono, whiteSpace: "pre" }}>{L.miss}</text>}<text x={l + sw / 2} y={t + sh * 0.76} textAnchor="middle" fontSize={14} fill="#fca5a5" style={mono}>{L.why}</text></g>
                  : <g>{L.lines.map((x, i) => <text key={i} x={l} y={t + 13 + i * (s ? 17 : 20)} fontSize={13} fill="#7ef0a8" style={{ ...mono, whiteSpace: "pre" }}>{x}</text>)}<rect x={l + L.lines.at(-1).length * 7.8 + 3} y={t + 3 + 5 * (s ? 17 : 20)} width={8} height={13} fill="#7ef0a8" /></g>}
              </Crt>
            </>
          );
        }}
      </Scene>
      <About title={L.name} text={L.text} h={72} />
    </>
  );
}

// ---- lo standard, un volume alla volta -------------------------------------------------------------------------------------------------
const EDITIONS = {
  1986: ["#3d6ea8", "SQL-86", "Il primo: `SELECT`, `INSERT`, `UPDATE`, `DELETE`, e la definizione delle tabelle. Sta in 120 pagine."],
  1989: ["#3d6ea8", "SQL-89", "Si possono dichiarare le chiavi primarie e quelle esterne, e il server le fa rispettare."],
  1992: ["#7a4fb0", "SQL-92", "La revisione grossa, 579 pagine: `JOIN … ON`, `CASE`, `CAST`, i livelli di isolamento. È l'SQL che si impara ancora oggi per primo, e quasi tutto questo libro."],
  1999: ["#7a4fb0", "SQL:1999", "Più di 2.000 pagine. `WITH RECURSIVE` per percorrere gli alberi, `ROLLUP`, i trigger, e idee prese dalla programmazione a oggetti."],
  2003: ["#7a4fb0", "SQL:2003", "Le **window function**, con `OVER`. Il libro non le ha: su MySQL non c'erano ancora. Le prenderemo da un altro libro, perché ai colloqui le chiedono."],
  2006: ["#a8743d", "SQL:2006", "Solo la parte su XML: come metterlo nel database, e come interrogarlo con **XQuery**. È l'edizione più recente fra quelle che il libro nomina."],
  libro: ["#8f3b34", "Learning SQL, 2ª edizione", "Il libro che stiamo seguendo, dell'aprile 2009. Quello che sta alla sua destra non poteva saperlo."],
  2008: ["#a8743d", "SQL:2008", "`FETCH FIRST` per prendere solo le prime righe, `TRUNCATE` per svuotare una tabella. Era appena uscita, e il libro non la nomina."],
  2011: ["#2f7d5d", "SQL:2011", "Tabelle che ricordano com'erano: i dati temporali."],
  2016: ["#2f7d5d", "SQL:2016", "JSON entra nello standard, con le funzioni per leggerlo e costruirlo."],
  2023: ["#2f7d5d", "SQL:2023", "Un vero tipo `JSON`, e interrogazioni a grafo sulle tabelle: gli alberi e le reti di prima, chiesti in SQL."],
};
function Standards() {
  const [y, setY] = useState("2003"), all = Object.keys(EDITIONS).sort((a, b) => (a === "libro" ? 2009 : +a) - (b === "libro" ? 2009 : +b));
  return (
    <>
      <Scene h={(w) => (w < 640 ? 408 : 226)} label={`Uno scaffale con le edizioni dello standard SQL: scelta ${EDITIONS[y][1]}`}>
        {(w) => {
          const s = w < 640, per = s ? 6 : 11, vw = Math.min(62, (w - 32) / per - 8), step = vw + 8;
          return <>{[0, 1].slice(0, s ? 2 : 1).map((r) => <Shelf key={r} x={10} y={196 + r * 186} w={w - 20} />)}{all.map((k, i) => { const row = Math.floor(i / per), x0 = (w - per * step + 8) / 2, book = k === "libro"; return <g key={k} onClick={() => setY(k)} style={{ cursor: "pointer" }}><Volume x={x0 + (i % per) * step} y={196 + row * 186} w={vw} h={book ? 118 : 140 + ((i * 7) % 3) * 7} color={EDITIONS[k][0]} text={book ? "2009" : k} sub={book ? "libro" : undefined} on={k === y} /></g>; })}</>;
        }}
      </Scene>
      <div className="controls" role="group" aria-label="L'edizione" style={{ marginTop: 14 }}>{all.map((k) => <button key={k} className="btn" aria-pressed={k === y} onClick={() => setY(k)}>{k === "libro" ? "il libro" : k}</button>)}</div>
      <About title={EDITIONS[y][1]} text={EDITIONS[y][2]} h={72} />
    </>
  );
}

// ---- entra una tabella, esce una tabella ---------------------------------------------------------------------------------------------------
const CHAIN = [
  ["La tabella `account`, che sta sul disco. A destra, due query in attesa.", "-- ancora nessuna query"],
  ["Prima query: i conti con più di 100 dollari. **Entra una tabella, ne esce un'altra**: un result set di tre righe.", "SELECT account_id, cust_id, balance\nFROM account\nWHERE balance > 100;"],
  ["E una tabella si può dare a un'altra query. Fra quei tre conti, quelli della cliente 2.", "SELECT account_id, balance\nFROM (SELECT account_id, cust_id, balance\n      FROM account\n      WHERE balance > 100) AS con_soldi\nWHERE cust_id = 2;"],
  ["Oppure il risultato si **conserva**: basta dargli un nome, e diventa una tabella permanente come le altre.", "CREATE TABLE con_soldi AS\nSELECT account_id, cust_id, balance\nFROM account\nWHERE balance > 100;"],
];
export const rich = () => only(ACCOUNT, ["account_id", "cust_id", "balance"]).rows.filter((r) => +r[2] > 100);
export const richSue = () => rich().filter((r) => r[1] === "2").map((r) => [r[0], r[2]]);
function Chain() {
  return (
    <Story frames={CHAIN.map((x) => x[0])} ms={1500}>
      {(t, i) => (
        <>
          <Scene h={(w) => (w < 860 ? 646 : 300)} label="La tabella account attraversa una query, ne esce un result set, che entra in una seconda query">
            {(w) => {
              const s = w < 860, small = only(ACCOUNT, ["account_id", "cust_id", "balance"]), opt = { bare: true, pad: 5 };
              const A = lay({ ...small, name: "account", x: 0, y: 0, ...opt }), x0 = s ? (w - A.w) / 2 : Math.max(6, (w - 3 * A.w - 2 * 104 - 4 * 14) / 2), a = lay({ ...small, name: "account", x: x0, y: s ? 6 : 30, ...opt }), r1 = lay({ name: i >= 3 ? "con_soldi" : "result set", cols: small.cols, rows: rich(), x: s ? x0 : x0 + A.w + 132, y: s ? 284 : 52, ...opt }), r2 = lay({ name: "result set", cols: [small.cols[0], small.cols[2]], rows: richSue(), x: s ? x0 + 30 : x0 + 2 * (A.w + 132), y: s ? 520 : 64, ...opt });
              const m1 = s ? [w / 2, 230] : [x0 + A.w + 66, 122], m2 = s ? [w / 2, 464] : [x0 + 2 * A.w + 198, 122], f1 = clamp(t), f2 = clamp(t - 1), f3 = clamp(t - 2), pass = (f) => f > 0 && f < 1;
              const slide = (at, f, from) => { const e = ease(clamp((f - 0.45) / 0.55)); return s ? `translate(0 ${(1 - e) * -(at.y - from[1])})` : `translate(${(1 - e) * -(at.x - from[0] + 20)} 0)`; }, feed = (f, at, to) => { const e = ease(clamp(f / 0.5)); return s ? [at.x, lerp(at.y, to[1] - 60, e)] : [lerp(at.x, to[0] - at.w * 0.6, e), at.y]; };
              const ghost = (f, at, to, color) => f > 0 && f < 0.5 && (() => { const [gx, gy] = feed(f, at, to); return <Sheet at={lay({ name: at.name, cols: at.cols, rows: at.rows, x: gx, y: gy, ...opt })} color={color} opacity={0.75 * (1 - f)} />; })();
              return (
                <>
                  {ghost(f1, a, m1, INK.account)}{ghost(f2, r1, m2, "#cbd5e1")}
                  <Sheet at={a} color={INK.account} off={(r) => t >= 1 && +a.rows[r][2] <= 100} />
                  {f1 > 0.45 && <g transform={slide(r1, f1, m1)} opacity={clamp((f1 - 0.45) / 0.3)}>{f3 > 0 && <Glow x={r1.x + r1.w / 2} y={r1.y + r1.h / 2} r={130} color={C.cache} opacity={0.4 * f3} />}<Sheet at={r1} color={f3 > 0.5 ? INK.account : "#cbd5e1"} off={(r) => t >= 2 && i === 2 && r1.rows[r][1] !== "2"} /></g>}
                  {f2 > 0.45 && <g transform={slide(r2, f2, m2)} opacity={clamp((f2 - 0.45) / 0.3) * (i >= 3 ? 1 - f3 * 0.65 : 1)}><Sheet at={r2} color="#cbd5e1" /></g>}
                  <Mill x={m1[0]} y={m1[1]} w={s ? 190 : 104} h={s ? 56 : 88} down={s} lines={s ? ["balance > 100"] : ["balance", "> 100"]} on={pass(f1) || i === 1 || i === 3} spin={t * 200} /><Mill x={m2[0]} y={m2[1]} w={s ? 190 : 104} h={s ? 56 : 88} down={s} lines={s ? ["cust_id = 2"] : ["cust_id", "= 2"]} on={pass(f2) || i === 2} spin={f2 * 200} />
                  {!s && <><Disk x={a.x + a.w / 2 - 34} y={284} w={104} at={0.4} lit={i === 1 && pass(f1)} color={C.cache} /><Label x={a.x + a.w / 2 + 28} y={254} anchor="start" color="#8b949e">sul disco</Label></>}
                  {i >= 3 && <><g opacity={f3}><Disk x={s ? w - 31 : r1.x + r1.w / 2 - 34} y={s ? 372 : 284} w={s ? 56 : 104} at={0.4} lit color={C.cache} /></g></>}
                  {i >= 3 && !s && <Label x={r1.x + r1.w / 2 + 28} y={254} anchor="start" color="#fcd34d" bold>anche lei</Label>}
                </>
              );
            }}
          </Scene>
          <Sql text={CHAIN[i][1]} label="La query di questo passo" />
        </>
      )}
    </Story>
  );
}

// ---- costruire, riempire, chiedere --------------------------------------------------------------------------------------------------------------
const ACME = [
  ["Un database appena nato. Di tabelle nostre non ce n'è nessuna, e nemmeno il dizionario dei dati ne conosce.", null, null],
  ["Un'**istruzione di schema**, `CREATE TABLE`. Nasce `corporation`: vuota, con due colonne e una chiave primaria. E il dizionario dei dati se la annota.", "CREATE TABLE corporation\n (corp_id SMALLINT,\n  name VARCHAR(30),\n  CONSTRAINT pk_corporation\n    PRIMARY KEY (corp_id)\n );", "CREATE TABLE"],
  ["Un'**istruzione sui dati**, `INSERT`. Entra una riga. La forma della tabella non cambia, quindi il dizionario resta com'era.", "INSERT INTO corporation\n  (corp_id, name)\nVALUES\n  (27, 'Acme Paper Corporation');", "INSERT 0 1"],
  ["Un'altra **istruzione sui dati**, `SELECT`. Chiede il nome dell'azienda numero 27, e torna un result set di una riga.", "SELECT name\nFROM corporation\nWHERE corp_id = 27;", "          name\n------------------------\n Acme Paper Corporation\n(1 row)"],
];
function Acme() {
  return (
    <Story frames={ACME.map((x) => x[0])} ms={700}>
      {(t, i) => (
        <>
          <Scene h={(w) => (w < 700 ? 306 : 176)} label="La tabella corporation e, accanto, il dizionario dei dati che la descrive">
            {(w) => {
              const s = w < 700, d = [["corporation", "corp_id"], ["corporation", "name"]], T = lay({ name: "corporation", cols: [{ name: "corp_id", key: "pk" }, { name: "name" }], rows: [i >= 2 ? ["27", "Acme Paper Corporation"] : ["", "                      "]], x: s ? Math.max(4, (w - 300) / 2) : w * 0.07, y: s ? 20 : 34, pad: s ? 9 : 12 }), D = lay({ name: "dizionario dei dati", cols: [{ name: "table_name" }, { name: "column_name" }], rows: i >= 1 ? d : [["", ""], ["", ""]], x: s ? Math.max(4, (w - 220) / 2) : w * 0.58, y: s ? 158 : 22, pad: 14 }), f = clamp(t);
              return <>{f === 0 && <><rect x={T.x} y={T.top} width={T.w} height={T.end - T.top} rx={6} fill="none" stroke="#4b5665" strokeWidth={2} strokeDasharray="7 7" /><Label x={T.x + T.w / 2} y={(T.top + T.end) / 2 + 5} color="#8b949e">niente</Label></>}{f > 0 && <Sheet at={T} color={INK.customer} opacity={f} row={() => i >= 2 && (i === 2 ? C.ok : INK.customer)} cell={(r, c) => i === 3 && c === 1 && "#a9cffb"} />}<Sheet at={D} color="#94a3b8" row={() => i === 1 && C.ok} opacity={f === 0 ? 0.6 : 1} /></>;
            }}
          </Scene>
          <Console lines={ACME[i][1] ? [{ ask: ACME[i][1] }, { out: ACME[i][2] }] : [{ ask: "" }]} min={8} />
        </>
      )}
    </Story>
  );
}
const Create = () => <Anatomy caption="L'istruzione CREATE TABLE" start="pk" lines={[[["CREATE TABLE", "cmd"], [" "], ["corporation", "nome"]], [[" ("], ["corp_id", "col"], [" "], ["SMALLINT", "int"], [","]], [["  name "], ["VARCHAR(30)", "text"], [","]], [["  "], ["CONSTRAINT pk_corporation", "con"]], [["    "], ["PRIMARY KEY (corp_id)", "pk"]], [[" );"]]]} about={{
  cmd: ["Il comando", "Crea una tabella nuova. Se una con quel nome c'è già, il server si rifiuta."], nome: ["Il nome della tabella", "Al singolare, come in tutto il libro: ogni riga è *una* azienda."], col: ["Una colonna", "Il nome, poi il tipo di dati che può contenere. Le colonne sono separate da virgole."], int: ["Il tipo: un numero intero piccolo", "`SMALLINT` va da −32.768 a 32.767. Dichiarare il tipo è già un controllo: qui una lettera non entra."], text: ["Il tipo: un testo", "Al massimo 30 caratteri. `VARCHAR` occupa lo spazio che serve, non sempre 30."], con: ["Un vincolo, con un nome", "Un vincolo è una regola che il server fa rispettare. Il nome lo scegli tu, e lo ritroverai nel messaggio d'errore il giorno che qualcuno prova a violarla."], pk: ["La chiave primaria", "La regola: `corp_id` identifica la riga. Due righe con lo stesso valore non possono esistere, e nemmeno una riga senza."] }} />;

// ---- il rapporto e il dizionario ----------------------------------------------------------------------------------------------------------------------
export const columns = ({ add, rename }) => ["account_id", "product_cd", "cust_id", rename ? "avail_balance" : "balance", ...(add ? ["open_date"] : [])];
export const written = (c) => ({ ok: ["account_id", "balance"].every((x) => columns(c).includes(x)), cols: ["account_id", "balance"] });
const BODY = { account_id: ["105", "106", "107"], product_cd: ["CHK", "MM", "LOC"], cust_id: ["2", "2", "2"], balance: ["783.64", "500.00", "0.00"], avail_balance: ["783.64", "500.00", "0.00"], open_date: ["2004-01-12", "2004-01-12", "2004-02-23"] };
function Report() {
  const [add, setAdd] = useState(false), [rename, setRename] = useState(false), cols = columns({ add, rename }), a = written({ add, rename }), rows = (list) => [0, 1, 2].map((i) => list.map((c) => BODY[c][i]));
  return (
    <>
      <Tick checked={add} onChange={setAdd}><span>Qualcuno aggiunge la colonna <code>open_date</code></span></Tick>
      <Tick checked={rename} onChange={setRename}><span>Qualcuno rinomina <code>balance</code> in <code>avail_balance</code></span></Tick>
      <Scene h={(w) => (w < 800 ? 548 : 362)} label="A sinistra il dizionario dei dati, a destra i due rapporti: quello con le colonne scritte nel codice e quello che le legge dal dizionario">
        {(w) => {
          const s = w < 800, D = lay({ name: "dizionario: account", cols: [{ name: "column_name" }], rows: cols.map((c) => [c]), x: s ? (w - 190) / 2 : w * 0.05, y: s ? 8 : 84, pad: 14, w: 190 }), list = s ? cols.filter((c) => !["product_cd", "cust_id"].includes(c)) : cols;
          const A = lay({ name: "rapporto A", cols: a.cols.map((n) => ({ name: n })), rows: a.ok ? rows(a.cols) : [["", ""], ["", ""], ["", ""]], x: s ? 10 : w * 0.37, y: s ? 218 : 26, pad: s ? 6 : 10, w: s ? 200 : 250 }), B = lay({ name: "rapporto B", cols: list.map((n) => ({ name: n })), rows: rows(list), x: s ? Math.max(4, (w - 312) / 2) : w * 0.37, y: s ? 384 : 194, pad: s ? 5 : 8 });
          return (
            <>
              <Sheet at={D} color="#94a3b8" row={(r) => (cols[r] === "open_date" || cols[r] === "avail_balance") && C.ok} />
              {!s && <path d={`M${D.x + D.w + 14} ${B.y + 74}H${B.x - 16}m-9 -7l9 7l-9 7`} stroke={C.ok} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              <Sheet at={A} color={a.ok ? INK.customer : C.bad} opacity={a.ok ? 1 : 0.45} />{!a.ok && <g transform={`rotate(-5 ${A.x + A.w / 2} ${A.y + 78})`}><rect x={A.x + A.w / 2 - 62} y={A.y + 60} width={124} height={36} rx={5} fill="#0b0f16" stroke={C.bad} strokeWidth={3} /><text x={A.x + A.w / 2} y={A.y + 84} textAnchor="middle" fontSize={17} fontWeight={700} fill="#fca5a5">ERRORE</text></g>}
              <Sheet at={B} color={INK.customer} col={list.indexOf("open_date") >= 0 ? list.indexOf("open_date") : undefined} />
              <Label x={s ? A.x : A.x + A.w + 18} y={s ? A.end + 20 : A.y + 64} anchor="start" color="#8b949e">{s ? "A: colonne scritte nel codice" : "colonne scritte"}</Label>{!s && <Label x={A.x + A.w + 18} y={A.y + 82} anchor="start" color="#8b949e">nel codice</Label>}
              <Label x={B.x} y={B.end + 22} anchor="start" color="#8b949e">{s ? "B: colonne lette dal dizionario" : "colonne lette dal dizionario, ogni volta"}</Label>
            </>
          );
        }}
      </Scene>
      <Console title="che cosa risponde il server al rapporto A" lines={[{ ask: "SELECT account_id, balance\nFROM account;" }, a.ok ? { out: " account_id | balance\n------------+---------\n …" } : { err: "ERROR:  column \"balance\" does not exist" }]} min={5} />
    </>
  );
}

const W = (F) => () => <><Defs /><F /></>;
export const scenes = { lingue: W(Languages), scaffale: W(Standards), catena: W(Chain), acme: W(Acme), crea: Create, rapporto: W(Report) };
export const checks = [
  { name: "conti con più di 100 dollari: tre. Di questi, della cliente 2: due", got: () => [rich().map((r) => r[0]), richSue()], want: [["104", "105", "106"], [["105", "783.64"], ["106", "500.00"]]] },
  { name: "aggiungere una colonna non rompe il rapporto A, rinominarla sì", got: () => [written({ add: true }).ok, written({ rename: true }).ok], want: [true, false] },
  { name: "le quattro lingue: solo le prime due non si battono", got: () => Object.values(LANGS).map((l) => Boolean(l.miss)), want: [true, true, false, false] },
];

const P = "What Is SQL?", P2 = "SQL Statement Classes";
const HISTORY = "https://ieeexplore.ieee.org/document/6359709/", STANDARDS = "https://learnsql.com/blog/history-of-sql-standards/";
export const lessons = [
  {
    id: "sql", n: "11", part: P, title: "La lingua delle tabelle", subtitle: "Da dove viene, e chi la tiene in ordine", pages: "7",
    open: `Le tabelle ci sono. Manca un modo per chiedere. Codd lo sapeva, e insieme al modello propose anche una lingua per interrogarlo. Era precisa, e restò quasi solo sulla carta. Quella che usiamo oggi le somiglia nelle idee e per niente nell'aspetto, e **il motivo è più banale di quanto sembri**: una tastiera, e un nome che era già di qualcun altro.`,
    blocks: [
      { type: "text", ref: "sql", title: "Quattro nomi in sei anni", body: `La lingua di Codd si chiamava **DSL/Alpha**. IBM affidò a un gruppo un prototipo basato sulle sue idee, e il gruppo ne fece una versione più semplice, **SQUARE**. Rifinita, diventò **SEQUEL**. E SEQUEL alla fine fu ribattezzata **SQL**.` },
      { type: "scene", id: "lingue", title: "La stessa domanda in quattro lingue", intro: "Scegli una lingua. A sinistra come si leggeva sull'articolo, a destra che cosa se ne poteva scrivere davvero.", caption: `Le forme vengono dagli articoli dell'epoca, le tabelle sono quelle della banca. La storia la racconta [Chamberlin](${HISTORY}), uno dei due autori.` },
      { type: "text", title: "Uno standard, molte edizioni", body: `Se ogni azienda ne facesse una versione sua, una query scritta per un server non andrebbe bene per un altro. Perciò a metà degli anni Ottanta l'**ANSI**, l'ente americano per gli standard, cominciò a lavorarci. La prima edizione è del 1986. Il libro arriva alla quinta revisione, **SQL:2006**.` },
      { type: "scene", id: "scaffale", title: "Quarant'anni di edizioni", intro: "Tocca un volume.", caption: `Fino al 2016 le pagine e le novità vengono da [questa storia dello standard](${STANDARDS}).` },
      { type: "today", body: `L'edizione in vigore è [SQL:2023](https://www.iso.org/standard/76583.html). Nessun server la segue tutta. PostgreSQL dichiara di rispettare [almeno 170 delle 177 funzioni obbligatorie](https://www.postgresql.org/docs/current/features.html). E una precisazione sul libro: XQuery non è definito da SQL:2006, che lo usa e basta. È una lingua [del W3C](https://www.w3.org/TR/xquery-31/), l'ente che cura gli standard del web.` },
      { type: "check", id: "c-nome", q: "Trovi una query che usa `OVER`, e un collega dice: «non è SQL standard, è una cosa di PostgreSQL». Ha ragione?", answer: 1, options: [
        ["Sì: nel libro non c'è", "Il libro usa MySQL, che nel 2009 non l'aveva. Non prova niente sullo standard."],
        ["No: è nello standard dal 2003", "Sono le window function, e oggi le hanno tutti i server principali. MySQL le ha dal 2018, con la versione 8."],
        ["Sì: lo standard descrive solo `SELECT`, `INSERT`, `UPDATE` e `DELETE`", "Quello era quasi vero nel 1986. Da allora l'hanno rivisto nove volte."]] },
    ],
    recap: ["DSL/Alpha, SQUARE, SEQUEL, SQL: la stessa idea resa via via più facile da scrivere.", "Lo standard nasce nel 1986 e si aggiorna ancora: l'ultima edizione è del 2023.", "I server lo seguono quasi tutto, ognuno con qualche differenza."],
    words: [["DSL/Alpha, SQUARE, SEQUEL", "Le tre lingue da cui viene SQL."], ["ANSI", "L'ente americano per gli standard, che pubblicò la prima edizione."], ["XQuery", "Una lingua per interrogare documenti XML."]],
  },
  {
    id: "chiusura", n: "12", part: P, title: "Entra una tabella, esce una tabella", subtitle: "La proprietà che rende SQL componibile", pages: "7",
    open: `Hai mai pensato a che cosa restituisce una query? Non una lista di valori, non un testo: **una tabella**, con le sue righe e le sue colonne. Sembra un dettaglio. È invece la proprietà che ti permette di costruire una domanda complicata mettendo insieme domande semplici, come in React costruisci una pagina mettendo insieme componenti.`,
    blocks: [
      { type: "text", ref: "sql", title: "Il risultato è una tabella", body: `SQL e il modello relazionale vanno a braccetto per questo motivo: il risultato di una query è a sua volta una tabella. In questo contesto si chiama **result set**. Se è una tabella, vale per lei tutto quello che vale per le altre.` },
      { type: "scene", id: "catena", title: "Due query in fila", intro: "Vai avanti un passo alla volta." },
      { type: "text", title: "Che cosa ci guadagni", body: `Due cose, e il libro le dice in due righe:

• il risultato di una query si può **conservare**, e nasce una tabella permanente;
• una query può prendere i dati **sia da tabelle permanenti, sia dai risultati di altre query**. Sono le sottoquery, e hanno un capitolo tutto loro, il 9.

In matematica questa proprietà si chiama chiusura: le operazioni su tabelle danno tabelle, come le somme di numeri danno numeri.` },
      { type: "text", title: "Come si pronuncia", body: `Un'ultima cosa. Molti ti diranno che SQL sta per *Structured Query Language*. Il libro è secco: **non è la sigla di niente**. È quello che resta di SEQUEL tolte le vocali. Per questo vanno bene tutte e due le pronunce, le tre lettere una per una oppure la parola inglese *sequel*.` },
      { type: "check", id: "c-chiusura", q: "Una query ti dà il totale speso da ogni cliente. Adesso vuoi solo i clienti che hanno speso più della media. Perché puoi farlo senza creare tabelle nuove?", answer: 2, options: [
        ["Perché il server ricorda l'ultimo risultato", "Finita la query il result set sparisce. Non resta lì ad aspettarti."],
        ["Perché SQL ha un comando apposta per i «sopra la media»", "Non c'è, e non serve: si combinano pezzi che conosci già."],
        ["Perché il risultato della prima è una tabella, e può stare nel `from` della seconda", "La prima query diventa l'ingresso della seconda. Lo farai davvero nel capitolo 9."]] },
    ],
    recap: ["Il risultato di una query è una tabella: il result set.", "Quindi si può salvare come tabella, o usare dentro un'altra query.", "SQL non è una sigla. Si dice S-Q-L, oppure *sequel*."],
    words: [["Result set", "La tabella, non persistente, che una query restituisce."], ["Sottoquery (subquery)", "Una query usata dentro un'altra."]],
  },
  {
    id: "classi", n: "13", part: P2, title: "Costruire, riempire, chiedere", subtitle: "Le tre famiglie di istruzioni", pages: "7–8",
    open: `Finora abbiamo guardato tabelle già pronte. Qualcuno però le ha create, e qualcuno le ha riempite. SQL copre tutto il lavoro, e le sue istruzioni si dividono in **tre famiglie** a seconda di che cosa toccano: la forma dei dati, i dati, o il modo in cui più modifiche stanno insieme. Vediamole all'opera su una tabella minuscola.`,
    blocks: [
      { type: "text", ref: "classes", title: "Tre famiglie", body: `| Famiglia | Che cosa fa | Per esempio |
| istruzioni di schema (*SQL schema statements*) | definiscono le strutture: tabelle, colonne, vincoli | \`create table\` |
| istruzioni sui dati (*SQL data statements*) | lavorano dentro quelle strutture | \`select\` \`insert\` \`update\` \`delete\` |
| istruzioni di transazione (*SQL transaction statements*) | aprono, chiudono o annullano una transazione | \`begin\` \`commit\` \`rollback\` |

In giro, e ai colloqui, le prime due si chiamano spesso **DDL** e **DML**.` },
      { type: "scene", id: "acme", title: "Una tabella dal niente", intro: "Vai avanti un passo alla volta, e tieni d'occhio il foglio a destra.", caption: "Le risposte sono quelle di PostgreSQL. In `INSERT 0 1` conta il secondo numero: le righe inserite." },
      { type: "scene", id: "crea", title: "L'istruzione di schema, pezzo per pezzo", intro: "Tocca un pezzo. I tipi di dati e i vincoli tornano per esteso nel capitolo 2." },
      { type: "text", title: "E le transazioni", body: `Spostare 50 dollari da un conto a un altro sono due \`update\`: uno toglie, uno aggiunge. Se la corrente salta fra i due, i soldi spariscono. Una **transazione** tiene insieme più istruzioni, così o riescono tutte o è come se non fosse successo niente. Il libro ne parla nel capitolo 12. Noi le studieremo più a fondo su un altro libro.

Il resto del volume è quasi tutto sulle istruzioni sui dati. Sono solo quattro, ma ci si può studiare sopra per mesi. Di quelle di schema, invece, c'è da imparare poco più che la sintassi.` },
      { type: "check", id: "c-famiglia", q: "Devi aggiungere a `account` la colonna con la data di apertura, e poi scriverci la data giusta per i conti che ci sono già. Che istruzioni ti servono?", answer: 0, options: [
        ["Una di schema, poi una sui dati", "`alter table` cambia la forma, `update` riempie la colonna nuova. È quello che fa una *migration* fatta bene: due passi, in quest'ordine."],
        ["Due istruzioni sui dati", "La colonna non esiste ancora, e un'istruzione sui dati lavora solo dentro le strutture che ci sono."],
        ["Una di schema basta", "Aggiunge la colonna, ma nelle righe vecchie resta vuota finché non ci scrivi qualcosa."]] },
    ],
    recap: ["Le istruzioni di schema danno la forma, quelle sui dati lavorano dentro la forma, quelle di transazione tengono insieme più modifiche.", "`create table` dichiara nomi, tipi e vincoli.", "Le istruzioni sui dati sono quattro: `select`, `insert`, `update`, `delete`."],
    words: [["Istruzioni di schema (DDL)", "Definiscono le strutture del database."], ["Istruzioni sui dati (DML)", "Leggono e modificano i dati."], ["Istruzioni di transazione", "Cominciano, confermano o annullano una transazione."], ["Vincolo (constraint)", "Una regola che il server fa rispettare."]],
  },
  {
    id: "dizionario", n: "14", part: P2, title: "Il database che descrive sé stesso", subtitle: "Il dizionario dei dati", pages: "8",
    open: `Quando hai creato \`corporation\`, su un altro foglio sono comparse due righe. Non le hai scritte tu. Ogni database tiene **un registro di sé stesso**: quali tabelle ci sono, con quali colonne, di che tipo. E la parte bella è dove lo tiene: in tabelle, come tutto il resto.`,
    blocks: [
      { type: "text", ref: "classes", title: "Dati sui dati", body: `Tutto quello che crei con le istruzioni di schema viene annotato in un gruppo di tabelle speciali, il **dizionario dei dati** (*data dictionary*). Sono **metadati** (*metadata*): dati che parlano di dati.

Si leggono con un \`select\` normale. Quindi un programma può scoprire com'è fatta una tabella **mentre gira**, senza che nessuno glielo abbia scritto dentro.` },
      { type: "scene", id: "rapporto", title: "Due rapporti sui nuovi conti", intro: "Il rapporto A ha i nomi delle colonne scritti nel codice. Il B li chiede al dizionario ogni volta. Adesso qualcuno cambia la tabella.", caption: "Sul telefono il rapporto B mostra solo una parte delle colonne." },
      { type: "text", title: "Quale scegliere", body: `Il B sembra vincere sempre, e non è così. Se domani aggiungono una colonna con un dato riservato, il B la stampa senza chiedere a nessuno. Se una colonna sparisce, il B continua zitto con un buco, mentre l'A si ferma e te lo dice.

Il dizionario serve a chi scrive **strumenti che devono andare bene per qualunque tabella**. Un rapporto che legge una persona di solito deve dire quali colonne vuole.` },
      { type: "work", body: "Il dizionario lo usi già tutti i giorni senza vederlo. L'editor che ti completa i nomi delle colonne lo ha letto. E lo leggono gli strumenti che generano i tipi TypeScript partendo dal database, come quelli di Supabase e di Prisma. In PostgreSQL si comincia da qui: `select column_name, data_type from information_schema.columns where table_name = 'account'`." },
      { type: "check", id: "c-diz", q: "Un `insert` aggiunge mille righe a `account`. Che cosa cambia nell'elenco delle colonne del dizionario dei dati?", answer: 1, options: [
        ["Compaiono mille righe anche lì", "Nel dizionario c'è una riga per ogni colonna della tabella, non per ogni conto."],
        ["Niente", "Il dizionario descrive la forma, e la forma non è cambiata. Per cambiarla serve un'istruzione di schema."],
        ["Si aggiorna il tipo delle colonne", "Il tipo si decide quando si crea la tabella. I dati ci si devono adattare, non il contrario."]] },
    ],
    recap: ["Il dizionario dei dati è un gruppo di tabelle che descrive tutte le altre.", "Si interroga con `select`, anche mentre il programma gira.", "È la base degli strumenti generici: editor, ORM, generatori di tipi."],
    words: [["Dizionario dei dati (data dictionary)", "Le tabelle in cui il server annota che cosa contiene il database."], ["Metadati (metadata)", "Dati che descrivono altri dati."]],
  },
];
