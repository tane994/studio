// «Range Conditions», «Membership Conditions»
import { useState } from "react";
import { About, C, Code, Console, Slider, Stats, Stepper, Story, Tick, Toggle, clamp, num, useStepper } from "base";
import { Glow, Label, Scene } from "kit";
import { Cord, Sheet, Tag, lay } from "objects";
import { Coins, INK, Limit, Nook, Pass, Roll, Ruler, Say, Tile } from "./draw.jsx";
import { PSQL, ask, reply } from "./bank.js";
import { ACCOUNTS, STAFF, compare } from "./model.js";

// ---- le assunzioni sul righello del tempo --------------------------------------------------------------------------------------------------
const M0 = 2004 * 12, months = (d) => { const [y, m, g] = d.split("-").map(Number); return y * 12 + m - 1 + (g - 1) / 31; }, iso = (m) => `${Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, "0")}-01`;
const BY = [...STAFF].sort((a, b) => (a.start < b.start ? -1 : 1));
export const hired = (lo, hi) => STAFF.filter((e) => (!lo || e.start >= lo) && e.start < hi);
function Years() {
  const [low, setLow] = useState(true), [a, setA] = useState(2005 * 12), [b, setB] = useState(2007 * 12), lo = low ? iso(a) : null, hi = iso(b), res = hired(lo, hi), on = (e) => res.includes(e);
  return (
    <>
      <Tick checked={low} onChange={setLow}>Anche un limite in basso</Tick>
      {low && <Slider label="Dal" min={M0} max={M0 + 60} step={1} value={a} show={iso(a)} onChange={setA} />}
      <Slider label="Prima del" min={M0} max={M0 + 60} step={1} value={b} show={iso(b)} onChange={setB} />
      <Scene h={300} label={`Assunti ${lo ? `dal ${lo} e ` : ""}prima del ${hi}: ${res.length}`}>{(w, n) => {
        const x0 = 30, x1 = w - 34, X = (m) => x0 + ((m - M0) / 60) * (x1 - x0), y = 236, L = low ? X(a) : x0 - 20, R = X(b);
        return (
          <>
            {R > L && <rect x={L} y={70} width={R - L} height={y - 70} fill={C.ok} opacity={0.12} />}
            <Ruler x0={x0} x1={x1} y={y} marks={Array.from({ length: 21 }, (_, i) => [X(M0 + i * 3), i % 4 ? "" : String(2004 + i / 4)])} />
            {BY.map((e, i) => { const x = X(months(e.start)), lane = i % (n ? 6 : 7), cy = 88 + lane * 21, ok = on(e); return <g key={e.id}><path d={`M${x} ${cy}V${y}`} stroke={ok ? C.ok : "#4b5665"} strokeWidth={1.2} opacity={0.6} /><circle cx={x} cy={cy} r={6} fill={ok ? C.ok : "#4b5665"} stroke="#0b0f16" strokeWidth={1.5} />{!n && <Label x={x + 10} y={cy + 4.6} anchor="start" color={ok ? "#fff" : "#7d8896"}>{e.lname}</Label>}</g>; })}
            {low && <Limit x={L} y={y} h={176} closed />}<Limit x={R} y={y} h={176} side={-1} color={C.cache} />
            {low && <Label x={L} y={44} bold mono color="#6ee7b7">{">="}</Label>}<Label x={R} y={44} bold mono color="#fcd34d">{"<"}</Label>
          </>
        );
      }}</Scene>
      <Code lang="sql" text={`SELECT emp_id, fname, lname, start_date\nFROM employee\nWHERE start_date < '${hi}'${lo ? `\n  AND start_date >= '${lo}'` : ""};`} label="La query" />
      <Say>{`**${res.length} dipendenti su 18.** ${res.length ? res.map((e) => e.lname).join(", ") + "." : "Fra i due limiti non c'è nessuno."}`}</Say>
    </>
  );
}

// ---- between: due frecce, e l'ordine dei limiti --------------------------------------------------------------------------------------------------
function Arrows() {
  const [rev, setRev] = useState(false), [a, b] = rev ? ["2007-01-01", "2005-01-01"] : ["2005-01-01", "2007-01-01"], n = +ask(`SELECT count(*) FROM employee WHERE start_date BETWEEN '${a}' AND '${b}'`).rows[0][0];
  return (
    <>
      <Toggle label="I limiti" value={rev} onChange={setRev} options={[[false, "Prima il più basso"], [true, "Al contrario"]]} />
      <Scene h={222} label={rev ? "Le due frecce si allontanano: nessuna data sta in tutte e due" : "Le due frecce si incontrano fra il 2005 e il 2007"}>{(w, nar) => {
        const x0 = 30, x1 = w - 34, X = (y) => x0 + ((y - 2004) / 5) * (x1 - x0), y = 168, ya = +a.slice(0, 4), yb = +b.slice(0, 4), bar = (l, r, cy, c, dir, text) => <g><rect x={l} y={cy - 13} width={r - l} height={26} rx={4} fill={c} opacity={0.35} /><path d={dir > 0 ? `M${r - 2} ${cy - 13}l15 13l-15 13z` : `M${l + 2} ${cy - 13}l-15 13l15 13z`} fill={c} opacity={0.7} /><circle cx={dir > 0 ? l : r} cy={cy} r={7} fill={c} stroke="#0b0f16" strokeWidth={2} /><Label x={(l + r) / 2} y={cy + 5} bold mono color="#fff">{text}</Label></g>;
        return <>{!rev && <rect x={X(2005)} y={22} width={X(2007) - X(2005)} height={y - 22} fill={C.ok} opacity={0.16} />}<Ruler x0={x0} x1={x1} y={y} marks={[0, 1, 2, 3, 4, 5].map((i) => [X(2004 + i), String(2004 + i)])} />{bar(X(ya), x1, 54, C.client, 1, nar ? ">= " + ya : `>= '${a}'`)}{bar(x0, X(yb), 104, C.cache, -1, nar ? "<= " + yb : `<= '${b}'`)}{rev && <Label x={(X(2005) + X(2007)) / 2} y={148} bold color="#fca5a5">qui non c'è nessuna delle due</Label>}</>;
      }}</Scene>
      <Code lang="sql" text={`WHERE start_date BETWEEN '${a}' AND '${b}'\n\n-- il server la legge così\nWHERE start_date >= '${a}'\n  AND start_date <= '${b}'`} label="Between e le due condizioni" />
      <Say>{rev ? `**${n} righe.** Una data dopo il primo gennaio 2007 **e** prima del primo gennaio 2005 non esiste. Nessun errore, solo un risultato vuoto.` : `**${n} righe.** Le due frecce si sovrappongono fra il 2005 e il primo giorno del 2007, **estremi compresi**.`}</Say>
    </>
  );
}

// ---- un intervallo di numeri: le pile di monete --------------------------------------------------------------------------------------------------------
const PILES = ACCOUNTS.filter((a) => a.bal >= 1000 && a.bal <= 10000).sort((p, q) => p.bal - q.bal), eur = (v) => num(v, v % 1 ? 2 : 0);
function Money() {
  const [lo, setLo] = useState(3000), [hi, setHi] = useState(5000), [inc, setInc] = useState(true), on = (a) => (inc ? a.bal >= lo && a.bal <= hi : a.bal > lo && a.bal < hi), sql = `SELECT account_id, product_cd, cust_id, avail_balance\nFROM account\nWHERE avail_balance ${inc ? `BETWEEN ${lo} AND ${hi}` : `> ${lo} AND avail_balance < ${hi}`}`;
  return (
    <>
      <Slider label="Il limite più basso" min={1000} max={10000} step={500} value={lo} show={num(lo)} onChange={setLo} />
      <Slider label="Il limite più alto" min={1000} max={10000} step={500} value={hi} show={num(hi)} onChange={setHi} />
      <Toggle label="La condizione" value={inc} onChange={setInc} options={[[true, "between"], [false, "> e <"]]} />
      <Scene h={262} label={`${PILES.filter(on).length} conti nell'intervallo`}>{(w, n) => {
        const step = (w - 16) / PILES.length, Y = (v) => 212 - v * 0.0172, top = Y(hi), bot = Y(lo);
        return <>{hi >= lo && <rect x={4} y={top} width={w - 8} height={Math.max(2, bot - top)} fill={C.ok} opacity={0.13} />}{[[lo, C.ok], [hi, C.cache]].map(([v, c], i) => <g key={i}><path d={`M4 ${Y(v)}H${w - 4}`} stroke={c} strokeWidth={2} strokeDasharray={inc ? undefined : "6 5"} /></g>)}{PILES.map((a, i) => { const x = 8 + step * (i + 0.5), ok = on(a); return <g key={a.id}><Coins x={x} y={212} w={Math.min(30, step - 6)} h={a.bal * 0.0172} dim={!ok} on={ok} />{(!n || i % 2 === 0 || ok) && <Label x={x} y={n && i % 2 ? 250 : 234} color={ok ? "#fff" : "#7d8896"} bold={ok} mono>{a.id}</Label>}</g>; })}</>;
      }}</Scene>
      <Say>{`Sotto le pile, il numero del conto. Restano: ${PILES.filter(on).map((a) => `**${a.id}** (${eur(a.bal)})`).join(", ") || "nessuno"}.`}</Say>
      <Console {...PSQL} lines={[{ ask: sql + ";" }, reply(sql)]} min={9} />
    </>
  );
}

// ---- due stringhe, un carattere alla volta --------------------------------------------------------------------------------------------------------------------
const PAIRS = {
  ssn: ["555-55-5555", "500-00-0000", "Il primo carattere è uguale. Al secondo, `5` viene dopo `0`: la decisione è presa, e gli altri nove caratteri **non si guardano**. Quindi `555-55-5555` sta dopo il limite più basso."],
  ditta: ["04-1111111", "500-00-0000", "Si decide subito: `0` viene prima di `5`. Il codice delle aziende resta fuori dall'intervallo, anche se ha quasi lo stesso numero di cifre."],
  numeri: ["1000", "999", "Come numeri, 1000 è più grande. Come **stringhe**, `1` viene prima di `9`, e la gara finisce lì: `'1000' < '999'` è vero."],
  corta: ["Tuck", "Tucker", "Le prime quattro lettere sono uguali, poi una delle due finisce. Quella **più corta** viene prima, come sul dizionario."],
  maiuscole: ["Zara", "anna", "Nella tabella dei codici le maiuscole stanno **tutte prima** delle minuscole: `Z` è 90, `a` è 97. Con le regole di una lingua, invece, *anna* viene prima di *Zara*. Dipende dalla collation."],
};
function Letters() {
  const [k, setK] = useState("ssn"), [a, b, text] = PAIRS[k], r = compare(a, b), len = Math.max(a.length, b.length), s = useStepper(Math.min(r.at + 1, len), { ms: 700 }), done = s.step >= Math.min(r.at + 1, len);
  return (
    <>
      <Toggle label="La coppia" value={k} onChange={(v) => { setK(v); s.seek(0); }} options={Object.entries(PAIRS).map(([x, p]) => [x, `${p[0]} e ${p[1]}`])} />
      <Scene h={176} label={done ? `${a} viene ${r.sign < 0 ? "prima" : "dopo"} di ${b}` : "Confronto in corso"}>{(w) => {
        const z = Math.min(44, (w - 16) / 11), l = (w - z * len) / 2;
        return <>{[a, b].map((str, q) => [...str].map((ch, i) => <Tile key={`${q}-${i}`} x={l + i * z} y={26 + q * 68} s={z} ch={ch} mood={i < s.step ? (i === r.at ? "no" : "on") : undefined} dim={done && i > r.at} />))}{!done && <Glow x={l + s.step * z + z / 2} y={82} r={40} color={C.client} />}{done && <Label x={w / 2} y={168} bold color="#fff">{`${a} viene ${r.sign < 0 ? "prima" : "dopo"}`}</Label>}</>;
      }}</Scene>
      <Stepper s={s} />
      <About title={done ? `Deciso al carattere ${r.at + 1}` : "Un carattere alla volta, da sinistra"} text={text} h={84} />
    </>
  );
}

// ---- i 24 conti, e la lista dei codici ammessi ---------------------------------------------------------------------------------------------------------------------
const CODES = ["CHK", "SAV", "CD", "MM", "BUS", "SBL"], lit = (l) => l.map((c) => `'${c}'`).join(",");
function Chips({ w, n, x = 6, y = 8, on, list = ACCOUNTS }) { const per = n ? 3 : 4, cw = w / per; return list.map((a, i) => <Pass key={a.id} x={x + cw * ((i % per) + 0.5)} y={y + 14 + Math.floor(i / per) * 33} w={cw - 9} text={a.cd} sub={String(a.id)} color={on(a) ? C.ok : C.idle} on={on(a)} dim={!on(a)} />); }
function Members() {
  const [set, setSet] = useState(["CHK", "SAV", "CD", "MM"]), [form, setForm] = useState("in"), flip = (c) => setSet(CODES.filter((x) => (x === c ? !set.includes(c) : set.includes(x)))), on = (a) => set.includes(a.cd), n = ACCOUNTS.filter(on).length;
  const cond = !set.length ? "-- la lista vuota non si può scrivere: IN () è un errore" : form === "in" ? `WHERE product_cd IN (${lit(set)})` : "WHERE " + set.map((c) => `product_cd = '${c}'`).reduce((s, c, i) => s + (i ? (i % 2 ? " OR " : "\n   OR ") : "") + c, "");
  return (
    <>
      <div className="controls" style={{ gap: 20 }}>{CODES.map((c) => <Tick key={c} checked={set.includes(c)} onChange={() => flip(c)}>{c}</Tick>)}</div>
      <Toggle label="Scritta come" value={form} onChange={setForm} options={[["or", "Una fila di or"], ["in", "in"]]} />
      <Scene h={(w, nar) => (nar ? 510 : 232)} label={`${n} conti su 24 hanno un codice della lista`}>{(w, nar) => <><Roll x={nar ? (w - 132) / 2 : 8} y={14} title="ammessi" rh={24} items={CODES.map((c) => [c, set.includes(c)])} /><Chips w={nar ? w - 12 : w - 168} n={nar} x={nar ? 6 : 158} y={nar ? 226 : 14} on={on} /></>}</Scene>
      <Code lang="sql" text={`SELECT account_id, product_cd, cust_id, avail_balance\nFROM account\n${cond}`} label="La query" />
      <Say>{`**${n} conti su 24.** ${form === "or" ? `${set.length} ${set.length === 1 ? "condizione" : "condizioni"}, e bisogna ripetere ogni volta il nome della colonna.` : "Una condizione sola, qualunque sia la lunghezza della lista."}`}</Say>
    </>
  );
}

// ---- la lista che si scrive da sola ---------------------------------------------------------------------------------------------------------------------------------------
const PRODS = ask("SELECT product_cd, product_type_cd FROM product ORDER BY product_type_cd, product_cd").rows;
const TELL = [
  "La query esterna ha bisogno di una lista, ma tu non l'hai scritta. Al suo posto c'è una **subquery** su `product`.",
  "Il server esegue la subquery: cerca i prodotti con `product_type_cd = 'ACCOUNT'`. Ne trova **quattro**.",
  "I quattro codici diventano la lista. Da qui in poi è un `in` come gli altri: **21 conti su 24**.",
  "Un mese dopo la banca lancia un prodotto nuovo, `IRA`, di tipo `ACCOUNT`. La query con la subquery **lo trova da sola**. Quella scritta a mano no: va corretta in ogni punto del codice dove compare.",
];
const FULL = "SELECT account_id, product_cd, cust_id, avail_balance\nFROM account\nWHERE product_cd IN (SELECT product_cd FROM product\n                     WHERE product_type_cd = 'ACCOUNT')";
function Written() {
  return (
    <Story frames={TELL} ms={1100}>
      {(t, i) => {
        const more = i === 3 && t > 2.3, rows = more ? [...PRODS.slice(0, 2), ["IRA", "ACCOUNT"], ...PRODS.slice(2)] : PRODS, sel = t > 0.5, out = t > 1.4, codes = rows.filter((r) => r[1] === "ACCOUNT").map((r) => r[0]);
        return (
          <>
            <Scene h={(w, n) => (n ? 540 : 286)} label={out ? `La subquery ha scritto la lista: ${codes.join(", ")}` : "La lista è ancora vuota"}>{(w, n) => {
              const spec = { name: "product", cols: [{ name: n ? "cd" : "product_cd", key: "pk" }, { name: "product_type_cd" }], rows, rh: 22, pad: n ? 7 : 8 }, a = lay({ ...spec, x: n ? (w - lay(spec).w) / 2 : 8, y: 8 }), lx = n ? 14 : a.x + a.w + 74, ly = n ? 292 : 40;
              return <><Sheet at={a} color={INK.product} row={(r) => sel && rows[r][1] === "ACCOUNT" && (rows[r][0] === "IRA" ? C.cache : C.ok)} off={(r) => sel && rows[r][1] !== "ACCOUNT"} />{out && !n && <Cord a={[a.x + a.w, 118]} b={[lx + 4, 118]} color={C.ok} on />}<Roll x={lx} y={ly} w={n ? 146 : 146} title="subquery" color={C.ok} items={out ? codes.map((c) => [c, true, c === "IRA"]) : []} />{i === 3 && <Roll x={n ? w - 160 : lx + 186} y={ly} w={146} title="a mano" color={C.bad} items={["CD", "CHK", "MM", "SAV"].map((c) => [c, true])} />}{!out && <Label x={lx + 73} y={ly + 100} color="#9aa5b1">ancora vuota</Label>}</>;
            }}</Scene>
            <Code lang="sql" text={FULL + ";"} on={i === 1 ? [2, 3] : i === 2 ? [0, 1, 2] : []} label="La query del libro" />
          </>
        );
      }}
    </Story>
  );
}

// ---- dentro e fuori ------------------------------------------------------------------------------------------------------------------------------------------------------------
function Outside() {
  const [not, setNot] = useState(true), set = ["CHK", "SAV", "CD", "MM"], ins = ACCOUNTS.filter((a) => set.includes(a.cd)), out = ACCOUNTS.filter((a) => !set.includes(a.cd)), sql = `SELECT account_id, product_cd, cust_id, avail_balance\nFROM account\nWHERE product_cd ${not ? "NOT " : ""}IN (${lit(set)})`;
  return (
    <>
      <Toggle label="L'operatore" value={not} onChange={setNot} options={[[false, "in"], [true, "not in"]]} />
      <Scene h={(w, n) => (n ? 440 : 262)} label={not ? "Restano i tre conti fuori dalla lista" : "Restano i 21 conti nella lista"}>{(w, n) => { const iw = n ? w - 16 : w * 0.68, ow = n ? w - 16 : w - iw - 34; return <><Nook x={8} y={10} w={iw} h={n ? 288 : 240} on={!not} title="nella lista" count={not ? "21 no" : "21 sì"}><g>{ins.map((a, i) => { const per = n ? 3 : 4, cw = (iw - 20) / per; return <Pass key={a.id} x={18 + cw * ((i % per) + 0.5)} y={58 + Math.floor(i / per) * (n ? 34 : 33)} w={cw - 9} text={a.cd} sub={String(a.id)} color={not ? C.idle : C.ok} on={!not} dim={not} />; })}</g></Nook><Nook x={n ? 8 : iw + 24} y={n ? 316 : 10} w={ow} h={n ? 112 : 240} on={not} title="fuori" count={not ? "3 sì" : "3 no"}>{out.map((a, i) => { const x = n ? 18 + ((ow - 20) / 3) * (i + 0.5) : iw + 24 + ow / 2; return <Pass key={a.id} x={x} y={n ? 382 : 78 + i * 44} w={n ? (ow - 20) / 3 - 9 : Math.min(ow - 30, 120)} text={a.cd} sub={String(a.id)} color={not ? C.ok : C.idle} on={not} dim={!not} />; })}</Nook></>; }}</Scene>
      <Console {...PSQL} lines={[{ ask: sql + ";" }, not ? reply(sql) : { out: `…\n(${ins.length} rows)` }]} min={9} />
    </>
  );
}

export const scenes = { anni: Years, frecce: Arrows, monete: Money, caratteri: Letters, lista: Members, scritta: Written, fuori: Outside };
const R = "Intervalli", M = "Insiemi", cnt = (w, t = "account") => +ask(`SELECT count(*) FROM ${t} WHERE ${w}`).rows[0][0];
export const checks = [
  { name: "libro: prima del 2007 sono 13", got: () => hired(null, "2007-01-01").length, want: 13 },
  { name: "libro: 2005 o 2006 sono 11", got: () => [hired("2005-01-01", "2007-01-01").length, cnt("start_date BETWEEN '2005-01-01' AND '2007-01-01'", "employee")], want: [11, 11] },
  { name: "between al contrario: zero", got: () => cnt("start_date BETWEEN '2007-01-01' AND '2005-01-01'", "employee"), want: 0 },
  { name: "fra 3000 e 5000: conti 3, 17, 18", got: () => PILES.filter((a) => a.bal >= 3000 && a.bal <= 5000).map((a) => a.id).sort((a, b) => a - b), want: [3, 17, 18] },
  { name: "codici fiscali fra 500 e 999", got: () => ask("SELECT cust_id FROM customer WHERE cust_type_cd = 'I' AND fed_id BETWEEN '500-00-0000' AND '999-99-9999' ORDER BY cust_id").rows.map((r) => +r[0]), want: [5, 6, 7, 8, 9] },
  { name: "confronto fra stringhe", got: () => [compare("1000", "999").sign, compare("Tuck", "Tucker").sign, compare("555-55-5555", "500-00-0000").at], want: [-1, -1, 1] },
  { name: "in, or e subquery danno 21", got: () => [cnt("product_cd IN ('CHK','SAV','CD','MM')"), cnt("product_cd = 'CHK' OR product_cd = 'SAV' OR product_cd = 'CD' OR product_cd = 'MM'"), ask(FULL).rows.length], want: [21, 21, 21] },
  { name: "not in: 25, 27, 29", got: () => ask("SELECT account_id FROM account WHERE product_cd NOT IN ('CHK','SAV','CD','MM') ORDER BY 1").rows.map((r) => +r[0]), want: [25, 27, 29] },
];

const SSN = "SELECT cust_id, fed_id\nFROM customer\nWHERE cust_type_cd = 'I'\n  AND fed_id BETWEEN '500-00-0000' AND '999-99-9999'";
export const lessons = [
  {
    id: "intervallo", n: "10", part: R, title: "Da qui a lì", subtitle: "Condizioni di intervallo", pages: "68–69",
    open: `«Chi è stato assunto **prima** del 2007?» «Quali ordini di **marzo**?» «Che cosa costa **fra** 50 e 100?» Con date e numeri si cerca di rado un valore esatto. Si cerca un tratto, e un tratto ha un inizio, una fine, o tutti e due.`,
    blocks: [
      { type: "text", ref: "range", title: "Un limite, poi due", body: `Una condizione di **intervallo** controlla se un'espressione cade fra due estremi. Con un limite solo basta un confronto:

\`WHERE start_date < '2007-01-01'\`

Se ne serve anche uno in basso, le condizioni diventano due, unite da \`and\`. Così restano gli assunti del 2005 e del 2006.` },
      { type: "scene", id: "anni", title: "Diciotto assunzioni su un righello", intro: "Sposta i due limiti. Togli quello in basso per tornare alla prima query del libro.", caption: "Il cerchio pieno vuol dire «compreso», quello vuoto «escluso»." },
      { type: "text", title: "Compreso di qua, escluso di là", body: `Guarda i due segni: \`>=\` in basso, \`<\` in alto. Il primo gennaio 2005 **entra**, il primo gennaio 2007 **no**. Così «2005 e 2006» è detto con precisione, senza chiederti se dicembre ha 30 o 31 giorni.` },
      { type: "check", id: "c-intervallo", q: "Thomas Ziegler è stato assunto il 23 ottobre 2004. Con quale query lo trovi?", answer: 0, options: [
        ["Solo con quella che ha un limite", "È prima del 2007, e nella prima query basta. La seconda chiede anche che sia dal 2005 in poi."],
        ["Con tutte e due", "La seconda lo scarta: ottobre 2004 viene prima del suo limite in basso."],
        ["Con nessuna", "La prima lo tiene: è uno dei due che la seconda perde, insieme a John Blake."]] },
    ],
    recap: ["Un intervallo si scrive con uno o due confronti uniti da `and`.", "`>=` in basso e `<` in alto descrivono bene un periodo."],
    words: [["Condizione di intervallo (range condition)", "Controlla se un valore cade fra due limiti."]],
  },
  {
    id: "between", n: "11", part: R, title: "Between, e le sue due trappole", subtitle: "Un operatore al posto di due condizioni", pages: "69–70",
    open: `Due condizioni sulla stessa colonna si possono fondere in una: \`BETWEEN … AND …\`. È comoda e si legge come una frase. Proprio per questo ci si fida, e le due regole che nasconde **non danno mai errore** quando le sbagli.`,
    blocks: [
      { type: "text", ref: "between", title: "Prima trappola: l'ordine", body: `Dopo \`between\` va il limite **più basso**, dopo \`and\` quello **più alto**. Il server infatti traduce la tua condizione in due, con \`>=\` e \`<=\`. Se scambi i limiti, chiedi una cosa impossibile.` },
      { type: "scene", id: "frecce", title: "Le frecce si incontrano, o no", intro: "Rovescia i limiti e guarda dove finisce la zona in comune.", caption: "Le due query sono del libro: undici righe la prima, nessuna la seconda." },
      { type: "text", title: "Seconda trappola: gli estremi sono compresi", body: `I limiti di \`between\` sono **compresi**. Se vuoi il 2005 e il 2006, e scrivi \`'2007-01-01'\` come limite in alto, hai incluso anche Capodanno del 2007. Il limite giusto è \`'2006-12-31'\`.

Qui il risultato non cambia, perché nessuno è stato assunto a Capodanno. L'autore però insiste: scrivi **esattamente** quello che vuoi, anche quando per ora non fa differenza.` },
      { type: "work", body: "Se la colonna contiene anche **l'ora**, `BETWEEN '2006-12-01' AND '2006-12-31'` perde quasi tutto il 31: il limite vale la mezzanotte con cui il giorno **comincia**. Gli ordini delle nove di mattina restano fuori. Per date e ore usa `>= '2006-12-01' AND < '2007-01-01'`." },
      { type: "check", id: "c-between", q: "La variabile `min` arriva da un modulo web e vale 100, `max` vale 50. La query usa `BETWEEN min AND max`. Che cosa vede l'utente?", answer: 1, options: [
        ["I prodotti fra 50 e 100: il server riordina i limiti", "Non li riordina: traduce in `>= 100` e `<= 50`. In PostgreSQL esiste `BETWEEN SYMMETRIC`, che lo fa, ma va scritto."],
        ["Nessun prodotto, e nessun messaggio", "Il risultato è vuoto. Il controllo va fatto prima, nel codice o nel modulo."],
        ["Un errore", "Per il server è una richiesta legittima, solo impossibile da soddisfare."]] },
    ],
    recap: ["`between` vuole prima il limite più basso, poi il più alto.", "I due limiti sono compresi."],
    words: [["Between", "Vera se il valore sta fra due limiti, compresi."], ["Compresi (inclusive)", "I limiti fanno parte dell'intervallo."]],
  },
  {
    id: "numeri", n: "12", part: R, title: "Fra tremila e cinquemila", subtitle: "Intervalli di numeri", pages: "70",
    open: `Con i numeri le regole sono le stesse, e si vedono meglio: basta mettere i saldi uno accanto all'altro. Due conti stanno **proprio sul bordo**, uno a 3000 e uno a 5000. Il modo in cui scrivi la condizione decide se li vedi o no.`,
    blocks: [
      { type: "text", ref: "between", title: "I saldi in un intervallo", body: `\`WHERE avail_balance BETWEEN 3000 AND 5000\`

Restano tutti i conti con un saldo disponibile fra 3.000 e 5.000 dollari. Anche qui, prima il più basso.` },
      { type: "scene", id: "monete", title: "Pile di monete fra due linee", intro: "Confronta `between` con i due confronti stretti. Poi muovi i limiti.", caption: "Nella figura ci sono i tredici conti fra 1.000 e 10.000 dollari. La query lavora su tutti e 24." },
      { type: "check", id: "c-numeri", q: "Quanti conti restano con `avail_balance > 3000 AND avail_balance < 5000`?", answer: 0, options: [
        ["Uno", "Resta il 18, con 3.487,19. Il conto 3 vale esattamente 3.000 e il 17 esattamente 5.000: i confronti stretti li escludono."],
        ["Tre", "Sono tre con `between`, che comprende i bordi."],
        ["Due", "O si perdono tutti e due i bordi, o nessuno: qui i segni sono stretti da entrambe le parti."]] },
    ],
    recap: ["Con i numeri `between` funziona allo stesso modo: bordi compresi, il più basso per primo."],
    words: [["Avail_balance", "Il saldo disponibile di un conto, nella banca del libro."]],
  },
  {
    id: "stringhe", n: "13", part: R, title: "Anche le parole hanno un ordine", subtitle: "Intervalli di stringhe", pages: "70–71",
    open: `Fra 3000 e 5000 sai che cosa c'è. Ma che cosa c'è **fra due stringhe**? È meno facile da immaginare. Eppure lo usi da sempre: «dalla G alla M», sulla targhetta di uno sportello, è un intervallo di stringhe. Serve solo sapere chi viene prima.`,
    blocks: [
      { type: "text", ref: "strings", title: "Un esempio con i codici fiscali", body: `Il codice fiscale americano ha la forma \`XXX-XX-XXXX\`, dove ogni X è una cifra. Sembra un numero, ma nella tabella è una **stringa**. Vuoi i clienti con il codice fra \`500-00-0000\` e \`999-99-9999\`. Sono cinque, dal cliente 5 al 9:

\`WHERE cust_type_cd = 'I' AND fed_id BETWEEN '500-00-0000' AND '999-99-9999'\`` },
      { type: "scene", id: "caratteri", title: "Un carattere alla volta", intro: "Premi play. Poi prova le altre coppie: la terza sorprende quasi tutti.", caption: "L'ordine usato qui è quello dei codici dei caratteri." },
      { type: "text", title: "L'ordine lo decide la collation", body: `Per ragionare su un intervallo di stringhe devi sapere in che ordine stanno i caratteri del tuo **set di caratteri**. Quell'ordine si chiama **collation**. Decide se le maiuscole vengono prima, dove finisce la \`é\`, e se \`a\` e \`A\` contano come uguali.` },
      { type: "work", body: "È il motivo per cui una colonna `versione` di tipo testo mette `10` prima di `9`, e un prezzo salvato come testo non si ordina. Se una cosa si confronta come un numero, salvala come numero." },
      { type: "check", id: "c-stringhe", q: "`WHERE lname BETWEEN 'F' AND 'G'` trova Helen Fleming. Trova anche John Gooding?", answer: 2, options: [
        ["Sì, comincia per G e i limiti sono compresi", "È compresa la stringa `'G'`, lunga una lettera. `'Gooding'` è più lunga, quindi viene **dopo**."],
        ["Dipende dalla lunghezza della colonna", "La lunghezza massima non entra nel confronto."],
        ["No", "`'G'` è più corta di `'Gooding'`, e viene prima. Il limite in alto taglia fuori tutte le G. Servirebbe `>= 'F' AND < 'H'`."]] },
    ],
    recap: ["Le stringhe si confrontano da sinistra, un carattere alla volta: decide la prima differenza.", "L'ordine dei caratteri si chiama collation."],
    words: [["Set di caratteri (character set)", "L'insieme dei caratteri che una colonna può contenere."], ["Collation", "L'ordine in cui si mettono i caratteri di un set."]],
  },
  {
    id: "in", n: "14", part: M, title: "La lista all'ingresso", subtitle: "Condizioni di appartenenza", pages: "71–72",
    open: `A volte i valori buoni non stanno in fila uno dopo l'altro. Sono **alcuni**, sparsi: conto corrente, risparmio, certificato di deposito, *money market*. Un intervallo non li descrive. Quello che ti serve è una lista, e qualcuno alla porta che la controlla.`,
    blocks: [
      { type: "text", ref: "member", title: "Da or a in", body: `Con quello che sai già puoi scrivere quattro condizioni unite da \`or\`. Funziona. Prova però a immaginarla con dieci valori, o con venti.

L'operatore \`in\` fa la stessa cosa con **una condizione sola**: è vera se il valore è uguale a uno di quelli della lista.` },
      { type: "scene", id: "lista", title: "Chi ha un codice della lista", intro: "Aggiungi e togli codici, e confronta le due scritture.", caption: "I 24 conti della banca, con il codice del prodotto e il numero del conto." },
      { type: "check", id: "c-in", q: "La lista è `('CHK','SAV','CHK')`: un codice c'è due volte. I conti correnti compaiono due volte nel risultato?", answer: 2, options: [
        ["Sì, una per ogni volta che il codice è nella lista", "`in` non aggiunge righe: decide solo se tenere quelle che ci sono."],
        ["No, perché il server dà errore", "Un doppione nella lista è inutile ma permesso."],
        ["No: ogni riga viene provata una volta, e passa o non passa", "La domanda è «sei nella lista?», non «quante volte ci sei?»."]] },
    ],
    recap: ["`in` è vera se il valore è uguale a uno di quelli della lista.", "Sostituisce una fila di `or` sulla stessa colonna."],
    words: [["In", "Controlla se un valore appartiene a un insieme."]],
  },
  {
    id: "insubquery", n: "15", part: M, title: "La lista che si scrive da sola", subtitle: "In con una subquery", pages: "72",
    open: `Guarda da vicino i quattro codici di prima. Non li hai scelti a caso: sono **tutti** i prodotti di tipo \`ACCOUNT\`. Quindi la lista è già scritta da qualche parte, nella tabella \`product\`. Ricopiarla a mano vuol dire averne due, e una delle due invecchierà.`,
    blocks: [
      { type: "text", ref: "sub", title: "Una subquery al posto della lista", body: `Fra le parentesi di \`in\` puoi mettere una **subquery**. Il server la esegue, prende i valori che restituisce, e la query principale controlla se \`product_cd\` è fra quelli.` },
      { type: "scene", id: "scritta", title: "Chi compila la lista", intro: "Vai avanti un passo alla volta. Nell'ultimo arriva un prodotto nuovo.", caption: "Il prodotto `IRA` lo abbiamo aggiunto noi. Il resto è l'esempio del libro." },
      { type: "text", title: "Una colonna sola", body: `La subquery deve restituire **una colonna**, perché ogni suo valore si confronta con \`product_cd\`. Le righe possono essere quante vuoi: quattro, duecento, anche zero. Alle subquery è dedicato tutto il capitolo 9.` },
      { type: "check", id: "c-insub", q: "Con `=` al posto di `in`, la stessa query…", answer: 0, options: [
        ["dà errore, perché la subquery restituisce quattro righe", "`=` vuole un valore solo. Con una riga funzionerebbero tutte e due."],
        ["dà lo stesso risultato", "Sarebbe così solo se la subquery restituisse un'unica riga."],
        ["dà i conti del primo prodotto", "Il server non sceglie al posto tuo: si ferma."]] },
    ],
    recap: ["La lista di `in` può arrivare da una subquery, che la ricalcola ogni volta.", "La subquery deve restituire una colonna sola."],
    words: [["Subquery", "Una query dentro un'altra: qui produce la lista dei valori."]],
  },
  {
    id: "notin", n: "16", part: M, title: "Chi non è nella lista", subtitle: "Not in", pages: "72–73",
    open: `La stessa lista risponde anche alla domanda opposta. Invece di «questi li voglio» puoi dire «**tutti tranne questi**»: conti che non sono correnti, né di risparmio, né depositi, né *money market*. Non sai che cosa resta, ed è proprio quello che vuoi scoprire.`,
    blocks: [
      { type: "text", ref: "notin", title: "In, al contrario", body: `\`not in\` è vera quando il valore **non** è uguale a nessuno di quelli della lista.` },
      { type: "scene", id: "fuori", title: "Ventuno dentro, tre fuori", intro: "Passa da `in` a `not in`.", caption: "Restano due fidi per aziende (`BUS`) e un prestito a una piccola impresa (`SBL`)." },
      { type: "check", id: "c-notin", q: "`product_cd NOT IN ('CHK','SAV')` con i soli confronti diventa:", answer: 0, options: [
        ["`product_cd <> 'CHK' AND product_cd <> 'SAV'`", "Dev'essere diverso da tutti. È la stessa regola che hai visto togliendo `not`: rovesci le condizioni, e `or` diventa `and`."],
        ["`product_cd <> 'CHK' OR product_cd <> 'SAV'`", "È vera **sempre**: un conto `CHK` è diverso da `SAV`, e viceversa."],
        ["`product_cd = 'CHK' AND product_cd = 'SAV'`", "Nessun conto ha due codici insieme: zero righe."]] },
    ],
    recap: ["`not in` tiene le righe con un valore che non è nella lista."],
    words: [["Not in", "Vera se il valore non è uguale a nessuno di quelli dell'insieme."]],
  },
];
