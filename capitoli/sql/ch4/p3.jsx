// «Matching Conditions», «Null: That Four-Letter Word»
import { useState } from "react";
import { About, C, Code, Console, Story, Toggle, clamp } from "base";
import { Label, Scene } from "kit";
import { Check, Cross, Sheet, lay } from "objects";
import { Crate, INK, Pass, Plate, Say, Tile, Verdict } from "./draw.jsx";
import { PSQL, ask, reply } from "./bank.js";
import { STAFF, like, or3, test } from "./model.js";

// ---- una funzione che taglia qualche lettera ------------------------------------------------------------------------------------------------
const CUTS = { "LEFT(lname, 1) = 'T'": [1, 1], "LEFT(lname, 2) = 'Tu'": [1, 2], "RIGHT(lname, 3) = 'man'": [-1, 3] };
export const cut = (k) => { const [side, n] = CUTS[k], want = k.match(/'(.*)'/)[1]; return STAFF.filter((e) => (side > 0 ? e.lname.slice(0, n) : e.lname.slice(-n)) === want); };
function Cut() {
  const [k, setK] = useState("LEFT(lname, 1) = 'T'"), [side, n] = CUTS[k], hit = cut(k);
  return (
    <>
      <Toggle label="La condizione" value={k} onChange={setK} options={Object.keys(CUTS).map((x) => [x, x])} />
      <Scene h={(w, nar) => (nar ? 486 : 250)} label={`${hit.length} cognomi superano la condizione`}>{(w, nar) => STAFF.map((e, i) => {
        const cols = nar ? 2 : 3, per = 18 / cols, cw = w / cols, z = Math.min(26, (cw - 24) / 9), x = 10 + Math.floor(i / per) * cw, y = 10 + (i % per) * (nar ? 52 : 39), ok = hit.includes(e);
        return <g key={e.id}>{[...e.lname].map((c, j) => { const taken = side > 0 ? j < n : j >= e.lname.length - n; return <Tile key={j} x={x + j * z} y={y} s={z} ch={c} mood={taken ? (ok ? "on" : "no") : undefined} dim={!taken && !ok} />; })}</g>;
      })}</Scene>
      <Code lang="sql" text={`SELECT emp_id, fname, lname\nFROM employee\nWHERE ${k};`} label="La query" />
      <Say>{`La funzione guarda solo i tasselli colorati. **${hit.length} su 18**: ${hit.map((e) => e.lname).join(", ")}.`}</Say>
    </>
  );
}

// ---- lo stampino: quali lettere prende ogni pezzo ---------------------------------------------------------------------------------------------------
const PATS = {
  "F%": [["Fowler", "Fleming", "Clifford", "F"], "Comincia per `F`. Dopo può esserci qualsiasi cosa, anche **niente**: la `F` da sola va bene."],
  "%t": [["Robert", "Scott", "Tucker", "t"], "Finisce per `t`. Il pezzo elastico sta davanti, e la `t` è inchiodata in fondo."],
  "%bas%": [["database", "basilica", "bacio", "bas"], "Contiene `bas`, in qualunque punto. Tutti e due i soffietti possono restare vuoti."],
  "__t_": [["Beth", "auto", "gatto", "otto"], "**Quattro** caratteri esatti, con una `t` al terzo posto. *gatto* ne ha cinque, e resta fuori anche se la `t` è al posto giusto."],
  "_a%e%": [["Hawthorne", "Parker", "Mason", "Blake"], "Una `a` al secondo posto, poi una `e` **in un punto qualsiasi dopo**, anche in fondo. È l'esempio del libro."],
};
function Stencil() {
  const [p, setP] = useState("_a%e%"), [i, setI] = useState(0), [words, text] = PATS[p], word = words[i], parts = like(p, word);
  return (
    <>
      <Toggle label="L'espressione di ricerca" value={p} onChange={(v) => { setP(v); setI(0); }} options={Object.keys(PATS).map((x) => [x, x])} />
      <Toggle label="La parola" value={i} onChange={setI} options={words.map((x, j) => [j, x])} />
      <Scene h={206} label={parts ? `${word} corrisponde a ${p}` : `${word} non corrisponde a ${p}`}>{(w, n) => {
        const z = Math.min(46, (w - 30) / Math.max(word.length + [...p].filter((c, j) => c === "%" && parts && !parts[j]).length * 0.7, 9.5)), wide = [...p].map((c, j) => (parts ? (parts[j].length ? parts[j].length * z : z * 0.7) : c === "%" ? z * 1.5 : z)), tot = wide.reduce((a, b) => a + b, 0), l = (w - tot) / 2, wl = parts ? l : (w - word.length * z) / 2;
        let at = l;
        return (
          <>
            {[...p].map((c, j) => { const x = at; at += wide[j]; return <g key={`${p}-${j}`}><Plate x={x} y={24} w={wide[j]} h={46} ch={c} mood={parts ? "on" : undefined} />{parts && [...parts[j]].map((ch, q) => <Tile key={q} x={x + q * z} y={98} s={z} ch={ch} mood={c === "%" || c === "_" ? undefined : "on"} />)}{parts && !parts[j].length && <Label x={x + wide[j] / 2} y={98 + z * 0.62} color="#c4b5fd">vuoto</Label>}</g>; })}
            {!parts && [...word].map((ch, q) => <Tile key={q} x={wl + q * z} y={98} s={z} ch={ch} mood="no" />)}
            {parts ? <Check x={w / 2 - 52} y={184} /> : <Cross x={w / 2 - 72} y={184} />}<Label x={w / 2 + 10} y={189} bold color={parts ? "#6ee7b7" : "#fca5a5"}>{parts ? "corrisponde" : "non corrisponde"}</Label>
          </>
        );
      }}</Scene>
      <About title={`LIKE '${p}'`} text={text} h={60} />
    </>
  );
}

// ---- il formato: undici caratteri con i trattini al posto giusto ---------------------------------------------------------------------------------------
const FED = ask("SELECT cust_id, fed_id, cust_type_cd FROM customer ORDER BY cust_id").rows, SHAPES = { "___-__-____": "Undici caratteri, con i trattini al quarto e al settimo posto. Sono i codici delle **persone**.", "__-_______": "Dieci caratteri, un trattino al terzo posto. Sono i codici delle **aziende**.", "%-%": "Basta un trattino da qualche parte. Lo hanno tutti: troppo larga per distinguere qualcosa." };
function Shape() {
  const [p, setP] = useState("___-__-____"), hit = FED.map((r) => !!like(p, r[1])), n = hit.filter(Boolean).length;
  return (
    <>
      <Toggle label="Il formato" value={p} onChange={setP} options={Object.keys(SHAPES).map((x) => [x, x])} />
      <Scene h={(w, nar) => (nar ? 446 : 372)} label={`${n} codici su 13 hanno questa forma`}>{(w, nar) => {
        const s = { name: "customer", cols: [{ name: "cust_id", key: "pk" }, { name: "fed_id" }, { name: nar ? "type" : "cust_type_cd" }], rows: FED, rh: 22, pad: nar ? 6 : 10 }, a0 = lay(s), a = lay({ ...s, x: nar ? (w - a0.w) / 2 : 8, y: nar ? 76 : 8 }), l = nar ? 6 : a.x + a.w + 40, room = w - l - 6, z = Math.min(40, room / p.length), px = l + (room - z * p.length) / 2;
        return <><Sheet at={a} color={INK.customer} row={(r) => hit[r] && C.ok} off={(r) => !hit[r]} />{[...p].map((c, i) => <Plate key={`${p}${i}`} x={px + i * z} y={nar ? 12 : 120} w={z} h={nar ? 38 : 48} ch={c} mood="on" />)}{!nar && <Label x={l + room / 2} y={210} color="#c9d1d9">{p.includes("%") ? "pezzi elastici: lunghezza qualunque" : `${p.length} caratteri, né uno di più né uno di meno`}</Label>}</>;
      }}</Scene>
      <Code lang="sql" text={`SELECT cust_id, fed_id\nFROM customer\nWHERE fed_id LIKE '${p}';`} label="La query" />
      <Say>{`**${n} su 13.** ${SHAPES[p]}`}</Say>
    </>
  );
}

// ---- le espressioni regolari: pezzi più ricchi, e quattro dialetti ----------------------------------------------------------------------------------------------
const REG = {
  "^[FG]": [[["^", "comincia con"], ["[FG]", "una fra F e G"]], "LIKE 'F%' OR lname LIKE 'G%'", "`^` fissa l'inizio, le parentesi quadre dicono «uno di questi caratteri». Due condizioni con `like` diventano una."],
  "man$": [[["man", "le lettere man"], ["$", "e poi finisce"]], "LIKE '%man'", "`$` fissa la fine. Qui `like` se la cava altrettanto bene, e si legge meglio."],
  "^.a.*e": [[["^", "comincia con"], [".", "un carattere"], ["a", "una a"], [".*", "quanti ne vuoi"], ["e", "una e"]], "LIKE '_a%e%'", "Il punto fa il lavoro di `_`, e `.*` quello di `%`."],
  "s$|r$": [[["s$", "finisce per s"], ["|", "oppure"], ["r$", "finisce per r"]], "LIKE '%s' OR lname LIKE '%r'", "La barra vuol dire «oppure», dentro la stessa espressione."],
};
const DB = { mysql: ["MySQL", (r) => `WHERE lname REGEXP '${r}'`], pg: ["PostgreSQL", (r) => `WHERE lname ~ '${r}'`], ora: ["Oracle", (r) => `WHERE REGEXP_LIKE(lname, '${r}')`], ms: ["SQL Server", (r) => (r === "^[FG]" ? "WHERE lname LIKE '[FG]%'" : `WHERE REGEXP_LIKE(lname, '${r}')    -- dal 2025`)] };
export const regex = (r) => STAFF.filter((e) => new RegExp(r).test(e.lname));
function Regular() {
  const [r, setR] = useState("^[FG]"), [d, setD] = useState("mysql"), [pieces, lk, text] = REG[r], hit = regex(r);
  return (
    <>
      <Toggle label="L'espressione regolare" value={r} onChange={setR} options={Object.keys(REG).map((x) => [x, x])} />
      <Scene h={(w, n) => (n ? 400 : 270)} label={`${hit.length} cognomi corrispondono a ${r}`}>{(w, n) => {
        const cw = Math.min(n ? 74 : 150, (w - 12) / pieces.length), l = (w - cw * pieces.length) / 2, per = n ? 3 : 6, pw = (w - 8) / per;
        return <>{pieces.map(([c, t], i) => <g key={i}><Plate x={l + i * cw} y={10} w={cw} h={44} ch={c} mood="on" />{n ? <Label x={l + (i + 0.5) * cw} y={74 + (i % 2) * 19} color="#c9d1d9">{t}</Label> : <Label x={l + (i + 0.5) * cw} y={76} color="#c9d1d9">{t}</Label>}</g>)}{STAFF.map((e, i) => <Pass key={e.id} x={4 + pw * ((i % per) + 0.5)} y={(n ? 128 : 124) + Math.floor(i / per) * (n ? 46 : 52)} w={Math.min(pw - 8, 112)} h={30} text={e.lname} color={hit.includes(e) ? C.ok : C.idle} on={hit.includes(e)} dim={!hit.includes(e)} />)}</>;
      }}</Scene>
      <Toggle label="Il server" value={d} onChange={setD} options={Object.entries(DB).map(([k, v]) => [k, v[0]])} />
      <Code lang="sql" text={`${DB[d][1](r)}\n\n-- con i caratteri jolly\nWHERE lname ${lk}`} label="La condizione" />
      <Say>{`**${hit.length} su 18.** ${text}`}</Say>
    </>
  );
}

// ---- le scatole: un valore, zero, una stringa vuota, niente --------------------------------------------------------------------------------------------------------
const BOX = {
  valore: ["un valore", "'2008-03-31'", "2008-03-31", "La data c'è: questa persona ha lasciato la banca il 31 marzo."], zero: ["zero", "0", "0", "Zero è un numero. Un saldo di `0.00` dice una cosa precisa: il conto esiste, e non ha soldi."],
  vuota: ["stringa vuota", "''", "''", "Una stringa lunga zero caratteri. È come una busta senza lettera: **la busta c'è**. In Oracle però `''` e null sono la stessa cosa."], niente: ["null", "NULL", null, "Nella scatola non c'è nulla: né zero, né testo vuoto. Il valore **manca**."],
};
const WHY = [["Non applicabile", "emp_id", "Il numero dell'impiegato, per un'operazione fatta a uno **sportello automatico**. Nessun impiegato c'entra, e non c'entrerà mai."], ["Non ancora noto", "fed_id", "Il codice fiscale, quando il cliente viene registrato e non l'ha ancora comunicato. Il valore esiste, **tu non ce l'hai**."], ["Non definito", "product_cd", "Il prodotto di un conto aperto per qualcosa che **non è ancora nel database**."]];
function Boxes() {
  const [k, setK] = useState("niente"), [, , , text] = BOX[k];
  return (
    <>
      <Toggle label="La scatola" value={k} onChange={setK} options={Object.entries(BOX).map(([x, v]) => [x, v[0]])} />
      <Scene h={(w, n) => (n ? 300 : 170)} floor={undefined} label={`Quattro scatole. Scelta: ${BOX[k][0]}`}>{(w, n) => Object.entries(BOX).map(([x, v], i) => { const cols = n ? 2 : 4, cw = w / cols; return <g key={x} onClick={() => setK(x)} style={{ cursor: "pointer" }}><Crate x={cw * ((i % cols) + 0.5)} y={140 + Math.floor(i / cols) * 140} w={Math.min(112, cw - 50)} name={v[0].split(" ").pop()} value={v[2]} on={x === k} /></g>; })}</Scene>
      <About title={BOX[k][0]} text={text} h={60} />
    </>
  );
}
function Reasons() {
  const [i, setI] = useState(0);
  return (
    <>
      <Toggle label="Perché è vuota" value={i} onChange={setI} options={WHY.map((x, j) => [j, x[0]])} />
      <Scene h={184} label={`Una colonna senza valore: ${WHY[i][0]}`}>{(w, n) => WHY.map((x, j) => (n && j !== i ? null : <g key={j} opacity={i === j ? 1 : 0.4}><Crate x={n ? w / 2 : w * ((j + 0.5) / 3)} y={154} w={124} h={70} name={x[1]} value={null} on={i === j} /><Label x={n ? w / 2 : w * ((j + 0.5) / 3)} y={40} bold={i === j} color="#fff">{x[0]}</Label></g>))}</Scene>
      <About title={WHY[i][0]} text={WHY[i][2]} h={60} />
    </>
  );
}

// ---- tre risposte, non due --------------------------------------------------------------------------------------------------------------------------------------------
const VAL = { sei: 6, quattro: 4, niente: null }, show = (v) => (v === null ? "null" : String(v));
function Third() {
  const [a, setA] = useState("niente"), [op, setOp] = useState("="), [b, setB] = useState("niente"), un = op.startsWith("is"), v = test(VAL[a], op, VAL[b]), txt = `${show(VAL[a])} ${op}${un ? "" : " " + show(VAL[b])}`;
  return (
    <>
      <Toggle label="A sinistra: superior_emp_id" value={a} onChange={setA} options={Object.entries(VAL).map(([k, x]) => [k, show(x)])} />
      <Toggle label="L'operatore" value={op} onChange={setOp} options={["=", "!=", "is null", "is not null"].map((x) => [x, x])} />
      {!un && <Toggle label="A destra" value={b} onChange={setB} options={[["sei", "6"], ["niente", "null"]]} />}
      <Scene h={(w, n) => (n ? 300 : 178)} label={`${txt}: ${v === null ? "null" : v ? "vero" : "falso"}`}>{(w, n) => { const x = n ? w / 2 : w * 0.27; return <><Crate x={un ? x : x - 74} y={142} w={92} name="capo" value={VAL[a]} />{<Label x={un ? x : x} y={un ? 166 : 114} bold mono size={17} color="#fff">{op}</Label>}{!un && <Crate x={x + 74} y={142} w={92} name="cercato" value={VAL[b]} />}<Verdict x={n ? w / 2 : w * 0.74} y={n ? 238 : 96} v={v} /></>; }}</Scene>
      <Say>{v === null ? `\`${txt}\` non è vero e non è falso: è **null**. Per \`where\` non basta, e la riga è **scartata**.` : v ? `\`${txt}\` è vero: la riga **resta**.` : `\`${txt}\` è falso: la riga è scartata.`}</Say>
    </>
  );
}

// ---- l'albero dei capi ------------------------------------------------------------------------------------------------------------------------------------------------------
const TREE = (() => { const out = [], go = (id, d) => { const e = STAFF.find((x) => x.id === id); out.push({ ...e, d }); STAFF.filter((x) => x.boss === id).forEach((x) => go(x.id, d + 1)); }; go(STAFF.find((e) => e.boss === null).id, 0); return out; })();
function Bosses({ on, color = C.ok }) {
  const pos = (n) => (i) => { const e = TREE[i]; return n ? [10 + e.d * 27, 22 + i * 32] : null; };
  return (
    <Scene h={(w, n) => (n ? 590 : 330)} label={`${TREE.filter(on).length} dipendenti su 18 restano`}>{(w, n) => {
      const leaves = TREE.filter((e) => !STAFF.some((x) => x.boss === e.id)), P = {};
      if (n) TREE.forEach((e, i) => { P[e.id] = pos(true)(i); });
      else { const cw = 108, gap = (w - 20) / 5; const place = { 1: [0.5, 0], 2: [0.86, 1], 3: [0.5, 1], 4: [0.5, 2] }; Object.entries(place).forEach(([id, [x, r]]) => { P[id] = [w * x - cw / 2, 20 + r * 46]; }); [6, 10, 13, 16, 5].forEach((id, k) => { P[id] = [10 + gap * (k + 0.5) - cw / 2, 172]; STAFF.filter((e) => e.boss === id).forEach((e, q) => { P[e.id] = [10 + gap * (k + 0.5) - cw / 2 + 12, 216 + q * 36]; }); }); }
      void leaves;
      return <>{TREE.filter((e) => e.boss !== null).map((e) => { const [x, y] = P[e.id], [px, py] = P[e.boss], d = n || e.d > 3 ? `M${px + (n ? 12 : 4)} ${py + 13}V${y}H${x}` : `M${px + 54} ${py + 13}V${(py + y) / 2 + 4}H${x + 54}V${y - 13}`; return <path key={e.id} d={d} fill="none" stroke="#59636f" strokeWidth={1.6} />; })}{TREE.map((e) => { const [x, y] = P[e.id], ok = on(e); return <Pass key={e.id} x={x + (n ? 72 : 54)} y={y} w={n ? 144 : 114} text={e.lname} sub={e.boss === null ? "null" : String(e.boss)} color={ok ? color : C.idle} on={ok} dim={!ok} />; })}</>;
    }}</Scene>
  );
}
const TOP = {
  "IS NULL": ["superior_emp_id IS NULL", (e) => test(e.boss, "is null"), "Una riga: **Michael Smith**, che non ha un capo."],
  "= NULL": ["superior_emp_id = NULL", (e) => test(e.boss, "=", null) === true, "**Zero righe, e nessun errore.** Nemmeno Smith: null non è uguale a niente, neanche a un altro null."],
  "IS NOT NULL": ["superior_emp_id IS NOT NULL", (e) => test(e.boss, "is not null"), "Gli altri **17**: la colonna ha un valore, qualunque sia."],
};
const pickSql = (w) => `SELECT emp_id, fname, lname, superior_emp_id\nFROM employee\nWHERE ${w}`;
function WhoIsBoss() {
  const [k, setK] = useState("IS NULL"), [w, f, text] = TOP[k], short = k === "IS NOT NULL";
  return (
    <>
      <Toggle label="La condizione" value={k} onChange={setK} options={Object.keys(TOP).map((x) => [x, x])} />
      <Bosses on={f} />
      <Say>{text}</Say>
      <Console {...PSQL} lines={[{ ask: pickSql(w) + ";" }, short ? { out: "…\n(17 rows)" } : reply(pickSql(w))]} min={7} />
    </>
  );
}
const HELEN = {
  "!= 6": ["superior_emp_id != 6", (e) => test(e.boss, "!=", 6) === true, "**14 righe.** I tre di Helen Fleming (6) sono fuori, ed è giusto. Ma guarda in cima: manca anche **Michael Smith**, che non lavora per lei."],
  "!= 6 OR IS NULL": ["superior_emp_id != 6 OR superior_emp_id IS NULL", (e) => or3(test(e.boss, "!=", 6), test(e.boss, "is null")) === true, "**15 righe.** La seconda condizione recupera chi non ha nessun capo."],
};
function Slips() {
  const [k, setK] = useState("!= 6"), [w, f, text] = HELEN[k];
  return (
    <>
      <Toggle label="La condizione" value={k} onChange={setK} options={Object.keys(HELEN).map((x) => [x, x])} />
      <Bosses on={f} />
      <Code lang="sql" text={pickSql(w).replace(" OR ", "\n   OR ") + ";"} label="La query" />
      <Say>{text}</Say>
    </>
  );
}

export const scenes = { taglia: Cut, stampino: Stencil, forma: Shape, regolari: Regular, scatole: Boxes, motivi: Reasons, risposte: Third, capi: WhoIsBoss, helen: Slips };
const T = "Testi", N = "Null", list = (sql) => ask(sql).rows.map((r) => r[0]);
export const checks = [
  { name: "left: Tyler, Tucker, Tulman", got: () => cut("LEFT(lname, 1) = 'T'").map((e) => e.lname), want: ["Tyler", "Tucker", "Tulman"] },
  { name: "tre tagli uguali al motore", got: () => Object.keys(CUTS).map((k) => list(`SELECT lname FROM employee WHERE ${k}`).length), want: Object.keys(CUTS).map((k) => cut(k).length) },
  { name: "libro: '_a%e%'", got: () => STAFF.filter((e) => like("_a%e%", e.lname)).map((e) => e.lname), want: ["Barker", "Hawthorne", "Parker", "Jameson"] },
  { name: "like uguale al motore", got: () => Object.keys(PATS).map((p) => list(`SELECT lname FROM employee WHERE lname LIKE '${p}'`).length), want: Object.keys(PATS).map((p) => STAFF.filter((e) => like(p, e.lname)).length) },
  { name: "libro: nove codici di persone", got: () => FED.filter((r) => like("___-__-____", r[1])).map((r) => +r[0]), want: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
  { name: "libro: '^[FG]'", got: () => regex("^[FG]").map((e) => e.id), want: [5, 6, 9, 17] },
  { name: "espressioni regolari e jolly danno lo stesso", got: () => Object.keys(REG).map((r) => regex(r).length), want: Object.values(REG).map((v) => list(`SELECT lname FROM employee WHERE lname ${v[1]}`).length) },
  { name: "libro: 1, 0, 17 righe", got: () => Object.values(TOP).map((v) => STAFF.filter(v[1]).length), want: Object.values(TOP).map((v) => ask(pickSql(v[0])).rows.length) },
  { name: "libro: 14 e 15 righe", got: () => Object.values(HELEN).map((v) => STAFF.filter(v[1]).length), want: [14, 15] },
];

export const lessons = [
  {
    id: "lettere", n: "17", part: T, title: "Solo l'inizio della parola", subtitle: "Condizioni di corrispondenza", pages: "73",
    open: `Finora il testo andava scritto **tutto e giusto**. Nella vita capita il contrario: ti ricordi che il cognome comincia per T, e basta. L'ultimo tipo di condizione del capitolo serve a questo: trovare una stringa conoscendone **un pezzo**.`,
    blocks: [
      { type: "text", ref: "match", title: "Una funzione che taglia", body: `Un primo modo lo sai già fare. Una funzione pronta, \`left\`, prende le prime lettere di una stringa. Poi le confronti con un'uguaglianza:

\`WHERE LEFT(lname, 1) = 'T'\`` },
      { type: "scene", id: "taglia", title: "Il cognome a pezzi", intro: "Prova due lettere invece di una, poi le ultime tre.", caption: "La prima query è del libro. `right` prende le lettere dalla fine." },
      { type: "text", title: "Funziona, ma è rigida", body: `\`left\` sa guardare solo l'inizio. Se cerchi una \`e\` **da qualche parte** dopo la terza lettera, non ti aiuta. Per questo esistono i caratteri jolly.` },
      { type: "check", id: "c-lettere", q: "`WHERE LEFT(lname, 2) = 'T'`: quante righe?", answer: 0, options: [
        ["Zero", "`left` restituisce due lettere, `'Ty'` o `'Tu'`. Nessuna è uguale a una stringa di una lettera sola."],
        ["Tre, come prima", "Con 1 al posto di 2 sarebbero tre. Qui confronti due lettere con una."],
        ["Un errore", "La query è scritta bene. È solo una condizione che non può essere vera per questi cognomi."]] },
    ],
    recap: ["Una corrispondenza parziale cerca un pezzo di una stringa.", "`left` prende le prime lettere: basta per i casi semplici."],
    words: [["Condizione di corrispondenza (matching condition)", "Cerca un testo conoscendone solo una parte."], ["Left", "La funzione che restituisce i primi caratteri di una stringa."]],
  },
  {
    id: "jolly", n: "18", part: T, title: "Lo stampino", subtitle: "I caratteri jolly", pages: "73–74",
    open: `Nelle carte il jolly prende il posto di qualunque altra carta. Qui ce ne sono **due**, e sono diversi: uno vale esattamente un carattere, l'altro ne vale quanti servono. Con questi due e qualche lettera fissa costruisci uno **stampino**, e tieni le parole che ci entrano.`,
    blocks: [
      { type: "text", ref: "wild", title: "Due jolly", body: `| Carattere jolly | Prende il posto di |
| \`_\` | **esattamente un** carattere |
| \`%\` | **un numero qualsiasi** di caratteri, anche zero |

Uniti alle lettere fisse formano un'**espressione di ricerca**. L'operatore che la usa è \`like\`:

\`WHERE lname LIKE '_a%e%'\`

Con i jolly puoi cercare le stringhe che cominciano o finiscono in un certo modo, quelle che **contengono** un pezzo in qualunque punto, e quelle che hanno una certa **forma**.` },
      { type: "scene", id: "stampino", fig: ["T4-4", "T4-5"], title: "Che cosa entra in ogni pezzo", intro: "Scegli un'espressione e una parola. Le finestre sono `_`, i soffietti `%`.", caption: "Le cinque espressioni sono del libro, le parole le abbiamo scelte noi." },
      { type: "text", title: "Il risultato del libro", body: `Fra i 18 dipendenti, \`'_a%e%'\` trova *Barker*, *Hawthorne*, *Parker* e *Jameson*. *Mason* ha la \`a\` al posto giusto ma nessuna \`e\` dopo. *Blake* ha la \`a\` una lettera più in là.` },
      { type: "today", body: "Maiuscole e minuscole: in MySQL `like` di solito **non le distingue**, perché segue la [collation della colonna](https://dev.mysql.com/doc/refman/8.4/en/case-sensitivity.html). PostgreSQL le distingue, e per ignorarle ha [`ILIKE`](https://www.postgresql.org/docs/current/functions-matching.html): `'t%'` con `LIKE` lì non trova nessuno, con `ILIKE` trova Tyler, Tucker e Tulman." },
      { type: "check", id: "c-jolly", q: "Cerchi i file che si chiamano `foto_1.png`, `foto_2.png`… Ma `LIKE 'foto_%'` trova anche `fotografia.png`. Perché?", answer: 1, options: [
        ["`%` prende anche il trattino basso", "Vero, ma non è il motivo: il problema è un pezzo prima."],
        ["`_` nello stampino è un jolly: vale una lettera qualunque, qui la `g`", "Se lo vuoi alla lettera va protetto: `LIKE 'foto\\_%'` in MySQL e in PostgreSQL."],
        ["`like` ignora i simboli", "Non ignora niente. È che due simboli, `_` e `%`, hanno un significato speciale."]] },
    ],
    recap: ["`_` vale un carattere, `%` ne vale quanti ne servono, anche zero.", "`like` confronta una stringa con un'espressione di ricerca."],
    words: [["Caratteri jolly (wildcard characters)", "`_` e `%`: stanno al posto di altri caratteri."], ["Espressione di ricerca (search expression)", "Lo stampino: lettere fisse e jolly."], ["Like", "L'operatore che confronta una stringa con un'espressione di ricerca."]],
  },
  {
    id: "forma", n: "19", part: T, title: "Riconoscere una forma", subtitle: "Un formato, e più espressioni insieme", pages: "74–75",
    open: `Nella tabella \`customer\` la colonna \`fed_id\` contiene **due cose diverse**: i codici delle persone e quelli delle aziende. Hanno un numero di caratteri diverso, e i trattini in posti diversi. Puoi separarli senza sapere nemmeno un codice, guardando solo com'è fatto.`,
    blocks: [
      { type: "text", ref: "wild", title: "Undici finestre", body: `Uno stampino di soli \`_\` e trattini descrive un **formato**. Quello dei codici delle persone ha undici caratteri, con i trattini al quarto e al settimo posto: tre finestre, trattino, due, trattino, quattro.` },
      { type: "scene", id: "forma", title: "Tredici codici, due forme", intro: "Prova lo stampino delle persone, quello delle aziende, e quello troppo largo.", caption: "Il primo è del libro. Gli altri due li abbiamo aggiunti noi." },
      { type: "text", title: "Una forma non è un controllo", body: `\`_\` accetta qualunque carattere, non solo cifre: anche \`abc-de-fghi\` entra nello stampino. Per dire «qui ci va una cifra» servono le espressioni regolari.

Se uno stampino non basta, puoi usarne **più di uno**, uniti da \`or\`. Questa trova i cognomi che cominciano per F o per G:

\`WHERE lname LIKE 'F%' OR lname LIKE 'G%'\`

Sono quattro: Gooding, Fleming, Grossman e Fowler.` },
      { type: "check", id: "c-forma", q: "Qualcuno scrive `WHERE lname LIKE 'F%' OR 'G%'`. In PostgreSQL?", answer: 2, options: [
        ["Funziona: la colonna è sottintesa", "Non c'è niente di sottinteso. Ogni condizione va scritta per intero."],
        ["Trova solo quelli con la F", "Non arriva a cercare: si ferma prima."],
        ["Errore: `'G%'` da solo non è una condizione", "A destra di `or` deve esserci qualcosa che sia vero o falso, e una stringa non lo è."]] },
    ],
    recap: ["Uno stampino di `_` descrive il formato di una stringa.", "Più espressioni di ricerca si uniscono con `or`."],
    words: [["Fed_id", "Il codice fiscale: undici caratteri per una persona, dieci per un'azienda."]],
  },
  {
    id: "regex", n: "20", part: T, title: "Quando lo stampino non basta", subtitle: "Le espressioni regolari", pages: "75–76",
    open: `Due jolly sono pochi. Non sai dire «una cifra», né «una fra F e G», né «una o più volte». Se programmi, conosci già uno strumento che lo fa, in JavaScript, in Python, nell'editor. I database lo hanno preso in prestito, **ognuno a modo suo**.`,
    blocks: [
      { type: "text", ref: "regex", title: "Uno stampino più potente", body: `Un'**espressione regolare** è un'espressione di ricerca con molti più pezzi. L'argomento è enorme: l'autore ne mostra una, e per il resto rimanda a un libro intero.

In MySQL l'operatore è \`regexp\`. A sinistra la colonna, a destra l'espressione:

\`WHERE lname REGEXP '^[FG]'\`

È **una** condizione sola, al posto delle due con \`like\`.` },
      { type: "scene", id: "regolari", title: "Quattro espressioni, quattro server", intro: "Guarda i pezzi, poi cambia server: l'espressione resta, l'operatore no.", caption: "La prima espressione è del libro, le altre sono nostre. Sotto c'è sempre la versione con i jolly." },
      { type: "today", body: "Il libro cita l'operatore di MySQL, la funzione `regexp_like` di Oracle e il `like` di SQL Server, che accetta le parentesi quadre. PostgreSQL usa [`~`](https://www.postgresql.org/docs/current/functions-matching.html), e `~*` per ignorare le maiuscole. Dalla versione 2025 anche SQL Server ha [`REGEXP_LIKE`](https://learn.microsoft.com/en-us/sql/t-sql/functions/regexp-like-transact-sql)." },
      { type: "check", id: "c-regex", q: "In PostgreSQL, `lname ~ 'man'` trova Markham?", answer: 1, options: [
        ["Sì: ha la m, la a e la n", "Le tre lettere devono stare in fila. *Markham* finisce per `ham`."],
        ["No, ma trova Grossman, Tulman e Portman", "Senza `^` e `$` l'espressione cerca il pezzo **in qualunque punto**. Sarebbe `LIKE '%man%'`."],
        ["No, perché manca il `%`", "Nelle espressioni regolari `%` non è un jolly. Qui non serve niente intorno."]] },
    ],
    recap: ["Le espressioni regolari descrivono forme che i jolly non sanno dire.", "Ogni server ha il suo operatore: `regexp`, `~`, `regexp_like`."],
    words: [["Espressione regolare (regular expression)", "Una descrizione compatta di una forma di testo."], ["Regexp", "L'operatore di MySQL per le espressioni regolari."]],
  },
  {
    id: "null", n: "21", part: N, title: "Una scatola senza niente dentro", subtitle: "Che cos'è null", pages: "76",
    open: `L'autore ammette di averlo rimandato finché ha potuto. **Null** fa paura a molti, e per un buon motivo: non è un valore strano, è **l'assenza di un valore**. La data di fine di chi lavora ancora qui, per esempio. Che cosa ci scrivi? Niente, perché niente avrebbe senso.`,
    blocks: [
      { type: "text", ref: "null", title: "L'assenza di un valore", body: `Finché una persona non lascia la banca, la sua \`end_date\` è null. Non è zero, non è una stringa vuota, non è una data finta come \`9999-12-31\`.` },
      { type: "scene", id: "scatole", title: "Vuota non vuol dire zero", intro: "Tocca le quattro scatole.", caption: "Zero e stringa vuota sono valori. Null no." },
      { type: "text", title: "Tre motivi diversi", body: `La scatola può essere vuota per ragioni diverse. SQL ha **un solo null** per tutte. Qualche teorico ne vorrebbe uno per ogni caso, ma chi ci lavora pensa che sarebbe solo più confuso.` },
      { type: "scene", id: "motivi", title: "Perché manca", intro: "I tre casi del libro.", caption: "Guardando la tabella non sai quale dei tre è." },
      { type: "check", id: "c-null", q: "Un saldo è null invece che `0.00`. Che cosa ti sta dicendo il database?", answer: 1, options: [
        ["Che il conto è vuoto", "Quello lo dice `0.00`, che è un numero vero."],
        ["Che il saldo non si conosce", "Può essere zero, o un milione. È l'unica cosa che sai."],
        ["Che c'è un errore nei dati", "Può darsi, ma null è permesso ovunque la colonna non sia dichiarata `not null`."]] },
    ],
    recap: ["Null è l'assenza di un valore: non è zero, e non è una stringa vuota.", "Può voler dire non applicabile, non ancora noto, o non definito."],
    words: [["Null", "L'assenza di un valore in una colonna."]],
  },
  {
    id: "isnull", n: "22", part: N, title: "Uguale a niente", subtitle: "Is null e is not null", pages: "76–77",
    open: `Chi, in banca, **non ha un capo**? La colonna è \`superior_emp_id\`, e per quella persona è vuota. La mano va da sola a scrivere \`= NULL\`. Il server accetta, esegue, e risponde: nessuna riga. È uno degli errori più comuni di chi comincia, e **nessuno ti avvisa**.`,
    blocks: [
      { type: "text", ref: "null", title: "Due regole", body: `• Un'espressione può **essere** null, ma non può mai essere **uguale** a null.
• Due null non sono **mai uguali** fra loro.

Sembra un gioco di parole, ma fila. Hai due buste chiuse, e non sai che cosa c'è dentro. Contengono la stessa cosa? L'unica risposta onesta è «non lo so».` },
      { type: "scene", id: "risposte", title: "Tre luci, non due", intro: "Confronta null con qualcosa, poi prova `is null`.", caption: "La terza risposta il libro non la nomina: è il modo in cui il database arriva a zero righe. Una `where` tiene solo le righe con la luce verde." },
      { type: "text", title: "La domanda giusta", body: `Per sapere se manca un valore c'è un operatore apposta: \`is null\`. Per sapere se c'è, \`is not null\`.` },
      { type: "scene", id: "capi", title: "Chi non ha un capo", intro: "Prova le tre condizioni. Accanto al cognome c'è `superior_emp_id`, il numero del capo.", caption: "Le tre query del libro: una riga, nessuna, diciassette." },
      { type: "check", id: "c-isnull", q: "In JavaScript hai `const capo = null` e costruisci la query con `superior_emp_id = $1`. Che cosa trovi?", answer: 2, options: [
        ["Michael Smith", "Lo troverebbe `IS NULL`. Il parametro diventa `= NULL`, che non è mai vero."],
        ["Un errore, perché null non è un numero", "Null è ammesso per qualunque tipo. La query funziona, ed è questo il guaio."],
        ["Niente, senza nessun errore", "In PostgreSQL per un caso così si usa `IS NOT DISTINCT FROM $1`, che tratta due null come uguali."]] },
    ],
    recap: ["`= NULL` non è mai vero: restituisce zero righe e nessun errore.", "Per cercare un valore che manca si usa `is null`, per uno che c'è `is not null`."],
    words: [["Is null", "Vera quando il valore manca."], ["Is not null", "Vera quando un valore c'è, qualunque sia."]],
  },
  {
    id: "sfugge", n: "23", part: N, title: "La riga che scappa", subtitle: "Null dentro una disuguaglianza", pages: "77–79",
    open: `Ultima trappola, e la più silenziosa. Ti chiedono tutti i dipendenti che **non** lavorano per Helen Fleming, che ha il numero 6. Scrivi \`!= 6\`, arrivano 14 righe, le scorri e sembrano giuste. **Ne manca una**, e non lo dice nessuno.`,
    blocks: [
      { type: "text", ref: "null", title: "Diverso da 6, o sconosciuto", body: `Le 14 persone trovate non lavorano per Helen, è vero. Ma c'è qualcun altro che non lavora per lei: Michael Smith, il capo di tutti. Il suo \`superior_emp_id\` è null, e «null è diverso da 6?» ha la solita risposta: non lo so. Quindi resta fuori.` },
      { type: "scene", id: "helen", title: "Chi non lavora per Helen", intro: "Con la prima condizione cerca Smith, in cima. Poi aggiungi la seconda.", caption: "Le due query sono del libro." },
      { type: "text", title: "Prima di fidarti di una colonna", body: `Quando lavori con un database che non conosci, guarda quali colonne **ammettono null**. Lo vedi nella struttura della tabella: \`DESC employee\` in MySQL, \`\\d employee\` in psql. Per ognuna decidi che fine devono fare le righe senza valore, e scrivilo nella condizione.` },
      { type: "work", body: "La stessa trappola, più cattiva, è in `not in`. `superior_emp_id NOT IN (1, NULL)` restituisce **zero righe**, sempre: per ogni persona resta il dubbio se il suo capo sia quel null. Succede davvero quando la lista arriva da una subquery con dentro un null. Rimedio: `WHERE … IS NOT NULL` nella subquery." },
      { type: "today", body: "PostgreSQL ha un «diverso da» che tratta null come un valore qualsiasi: [`superior_emp_id IS DISTINCT FROM 6`](https://www.postgresql.org/docs/current/functions-comparison.html) restituisce tutte e 15 le righe, Smith compreso." },
      { type: "check", id: "c-sfugge", q: "Un sito conta gli utenti con `paese = 'IT'` e quelli con `paese <> 'IT'`. La somma è più bassa del totale. Dove sono gli altri?", answer: 1, options: [
        ["Sono stati cancellati", "Il totale li conta, quindi nella tabella ci sono."],
        ["Hanno `paese` a null", "Non sono in nessuna delle due metà. È la domanda che era rimasta aperta nella lezione sulle disuguaglianze."],
        ["Hanno scritto `it` minuscolo", "Quelli finirebbero nel secondo gruppo: `'it' <> 'IT'` è vero, almeno in PostgreSQL."]] },
    ],
    recap: ["Una disuguaglianza scarta anche le righe con null.", "Se devono restare, aggiungi `OR colonna IS NULL`."],
    words: [["Is distinct from", "In PostgreSQL, un «diverso da» che considera anche null."]],
  },
];
