// «Using Subqueries As Tables», «Using the Same Table Twice», «Self-Joins», «Equi-Joins Versus Non-Equi-Joins», «Join Conditions Versus Filter Conditions»
import { useState } from "react";
import { About, C, Code, Console, Slider, Stats, Story, Tick, Toggle, clamp } from "base";
import { Label, Pin as Peg, Scene } from "kit";
import { Cord, Cross, Pin, Sheet, lay } from "objects";
import { Clip, Grid, INK, Limit, NameTag, Pass, Pawn, Plaque, Ruler, Say, Trays, grid, traysH } from "./draw.jsx";
import { BANK, PSQL, ask, reply, sheet } from "./bank.js";
import { run } from "./sql.js";

// ---- due subquery al posto di due tabelle ----------------------------------------------------------------------------------------------------
const SE = "SELECT emp_id, assigned_branch_id\n   FROM employee\n   WHERE start_date < '2007-01-01'\n     AND (title = 'Teller' OR title = 'Head Teller')", SB = "SELECT branch_id\n   FROM branch\n   WHERE name = 'Woburn Branch'";
export const NEST = `SELECT a.account_id, a.cust_id, a.open_date, a.product_cd\nFROM account a INNER JOIN\n  (${SE}) e\n  ON a.open_emp_id = e.emp_id\n  INNER JOIN\n  (${SB}) b\n  ON e.assigned_branch_id = b.branch_id;`;
const MID = `SELECT a.account_id, e.emp_id, e.assigned_branch_id FROM account a INNER JOIN (${SE}) e ON a.open_emp_id = e.emp_id ORDER BY a.account_id`, FIN = ask(NEST.replace(";", " ORDER BY a.account_id"));
const e9 = ask(SE + " ORDER BY emp_id"), m16 = ask(MID), b1 = ask(SB);
const STEPS = [
  ["Due cartelline, `e` e `b`, al posto di `employee` e `branch`. Per ora sono vuote.", [1]],
  [`Si esegue la prima subquery: i **cassieri esperti**, con la loro filiale. ${e9.rows.length} righe, due colonne.`, [2, 3, 4, 5]],
  [`\`account\` si unisce a \`e\`. Restano i conti aperti da uno di loro: **${m16.rows.length}**. Ognuno adesso sa in che filiale lavora chi l'ha aperto.`, [1, 6]],
  ["La seconda subquery dà una riga con una colonna sola: il numero di **Woburn**.", [8, 9, 10]],
  ["L'ultimo join tiene i conti in cui quel numero è 2. Sono gli stessi **sette** di prima.", [7, 11]],
];
function Folders() {
  return (
    <Story ms={900} frames={STEPS.map((x) => x[0])}>
      {(t, i) => (
        <>
          <Code lang="sql" text={NEST} on={STEPS[i][1]} label="La query con due subquery" />
          <Scene h={332} label={`Passo ${i}`}>{(w, n) => {
            const wide = w > 700, pad = n ? 4 : 8, eAt = lay({ name: undefined, cols: [{ name: "emp_id" }, { name: "assigned_branch_id" }], rows: e9.rows, x: 0, y: 44, pad }), bAt = lay({ cols: [{ name: "branch_id" }], rows: b1.rows, x: 0, y: 44, pad }), at = (a, x) => lay({ ...a, x, y: a.y, pad });
            const ex = wide ? 26 : (w - eAt.w) / 2, bx = wide ? w - bAt.w - 60 : (w - bAt.w) / 2, mid0 = { name: i === 4 ? "risultato" : "risultato intermedio", pad, cols: (i === 4 ? [{ name: "account_id" }, { name: "cust_id" }, { name: "open_date" }, { name: "product_cd" }] : [{ name: "account_id" }, { name: "emp_id" }, { name: "assigned_branch_id" }]).map((c) => (n && i === 4 ? { name: c.name.replace("product_cd", "cd").replace("account_id", "id") } : c)), rows: i === 4 ? FIN.rows : m16.rows.slice(0, 9) }, mw = lay(mid0).w, m = lay({ ...mid0, x: wide ? (ex + eAt.w + bx) / 2 - mw / 2 + 2 : (w - mw) / 2, y: 30 });
            const clip = (a, x, full, tag, small) => { const p = at(a, x); return <><Clip at={p}><rect x={p.x} y={p.y} width={p.w} height={p.h} fill="#8a6a42" opacity={0.35} />{full && <Sheet at={p} color={C.server} />}</Clip><NameTag x={p.x + p.w - (small ? 2 : 34)} y={20} text={tag} color={C.server} /></>; };
            return <>{(wide || i === 1 || i === 0) && clip(eAt, wide ? ex : i ? ex : 22, i >= 1, "e")}{(wide || i === 3 || i === 0) && (wide || i === 3 ? clip(bAt, bx, i >= 3, "b", true) : null)}{(i === 2 || i === 4 || (wide && i === 3)) && <><Sheet at={m} color={INK.account} col={i === 4 ? undefined : 2} />{i !== 4 && <Label x={m.x + m.w / 2} y={m.end + 20}>{`le prime 9 righe di ${m16.rows.length}`}</Label>}</>}</>;
          }}</Scene>
        </>
      )}
    </Story>
  );
}

// ---- la filiale del conto e la filiale di chi l'ha aperto --------------------------------------------------------------------------------------------
const TW = "SELECT a.account_id, e.emp_id,\n  b_a.name open_branch, b_e.name emp_branch\nFROM account a INNER JOIN branch b_a\n  ON a.open_branch_id = b_a.branch_id\n  INNER JOIN employee e\n  ON a.open_emp_id = e.emp_id\n  INNER JOIN branch b_e\n  ON e.assigned_branch_id = b_e.branch_id\nWHERE a.product_cd = 'CHK'";
const MOVED = run(BANK, "UPDATE employee SET assigned_branch_id = 2 WHERE emp_id = 16").db, BR = ask("SELECT branch_id, name FROM branch ORDER BY branch_id").rows;
export const both = (db, id) => ask(`SELECT a.open_branch_id, e.assigned_branch_id, e.lname, e.emp_id FROM account a INNER JOIN employee e ON a.open_emp_id = e.emp_id WHERE a.account_id = ${id}`, db).rows[0];
function Twice() {
  const [id, setId] = useState("24"), [mv, setMv] = useState(true), db = mv ? MOVED : BANK, [ob, ab, who, emp] = both(db, id);
  return (
    <>
      <Toggle label="Il conto corrente" value={id} onChange={setId} options={["1", "7", "10", "24"].map((x) => [x, `conto ${x}`])} />
      <Tick checked={mv} onChange={setMv}>Theresa Markham si è trasferita a Woburn</Tick>
      <Scene h={(w) => (w < 740 ? 366 : 190)} label={`Conto aperto in filiale ${ob}, da ${who}, che lavora nella filiale ${ab}`}>{(w) => {
        const n = w < 740, bw = lay({ cols: [{ name: "branch_id", key: "pk" }, { name: "name" }], rows: BR, pad: n ? 3 : 6 }).w, half = n ? w : w / 2, pair = (x0, y0, text, sub, v, tag, color) => { const b = lay({ name: "branch", cols: [{ name: "branch_id", key: "pk" }, { name: "name" }], rows: BR, pad: n ? 3 : 6, x: x0 + half - bw - 8, y: y0 }), pw = n ? 122 : 148, r = +v - 1; return <g key={tag}><Cord a={[x0 + pw + 4, y0 + 84]} b={[b.x + 2, b.row(r)[1]]} color={color} on sag={10} /><Pass x={x0 + pw / 2 + 4} y={y0 + 84} w={pw} h={44} text={text} sub={sub} color={color} on /><Sheet at={b} color={INK.branch} row={(q) => q === r && color} /><NameTag x={b.x + bw - 62} y={y0 + 10} text={tag} color={color} /></g>; };
        return <>{pair(0, 14, `conto ${id}`, `open: ${ob}`, ob, "b_a", INK.account)}{pair(n ? 0 : half, n ? 192 : 14, who, `assigned: ${ab}`, ab, "b_e", INK.employee)}</>;
      }}</Scene>
      <Code lang="sql" text={TW + ";"} on={[2, 3, 6, 7]} label="La query del libro" />
      <Say>{`Conto ${id}: aperto in **${BR[ob - 1][1]}** da ${who}, che oggi lavora in **${BR[ab - 1][1]}**. ${ob === ab ? "Le due filiali coincidono, ma sono due ricerche separate." : "Le due filiali sono diverse: con un solo `branch` non potresti mostrarle tutte e due."}`}</Say>
    </>
  );
}

// ---- l'organigramma: chi è il capo di chi -------------------------------------------------------------------------------------------------------------------
const STAFF = ask("SELECT emp_id, fname, lname, superior_emp_id, dept_id FROM employee ORDER BY emp_id").rows.map(([id, fname, lname, boss, dept]) => ({ id, fname, lname, boss, dept })), byId = Object.fromEntries(STAFF.map((e) => [e.id, e])), kids = (id) => STAFF.filter((e) => e.boss === id);
const SELF = "SELECT e.fname, e.lname,\n  e_mgr.fname mgr_fname, e_mgr.lname mgr_lname\nFROM employee e INNER JOIN employee e_mgr\n  ON e.superior_emp_id = e_mgr.emp_id";
function Bosses() {
  const [id, setId] = useState("8"), e = byId[id], m = byId[e.boss];
  return (
    <>
      <Scene h={394} label={m ? `Il capo di ${e.lname} è ${m.lname}` : `${e.lname} non ha un capo`}>{(w) => {
        const pos = {}, five = kids("4"), cw = Math.min(150, w / 5), x0 = (w - 5 * cw) / 2, pw = Math.min(100, cw - 4); pos["1"] = [w / 2, 22]; pos["2"] = [w / 2 - cw * 1.1, 74]; pos["3"] = [w / 2 + cw * 0.9, 74]; pos["4"] = [w / 2, 126]; five.forEach((k, i) => { pos[k.id] = [x0 + (i + 0.5) * cw, 182]; kids(k.id).forEach((q, j) => { pos[q.id] = [x0 + (i + 0.5) * cw + 4, 228 + j * 38, x0 + i * cw + (cw - pw) / 2 + 1]; }); });
        const tone = (q) => (q.id === id ? C.client : m && q.id === m.id ? C.cache : undefined);
        return <>{STAFF.filter((q) => q.boss).map((q) => { const [a, b] = [pos[q.boss], pos[q.id]], hot = q.id === id, d = b[2] !== undefined ? `M${b[2]} ${a[1]}V${b[1]}H${b[0]}` : `M${a[0]} ${a[1]}V${b[1] - 26}H${b[0]}V${b[1]}`; return <path key={q.id} d={d} fill="none" stroke={hot ? C.cache : "#4b5665"} strokeWidth={hot ? 4 : 2} />; })}{[...STAFF].sort((a, b) => !!tone(a) - !!tone(b)).map((q) => <Plaque key={q.id} x={pos[q.id][0]} y={pos[q.id][1]} w={q.id === "4" ? 88 : pos[q.id][2] !== undefined ? pw - 5 : pw} text={q.lname} tone={tone(q)} choose={() => setId(q.id)} />)}{(() => { const y = 362, half = Math.min(w / 2 - 14, 230); return <><Pass x={w / 2 - half / 2 - 10} y={y} w={half} h={44} text={e.lname} sub={`superior ${e.boss || "null"}`} color={C.client} on />{m ? <Pass x={w / 2 + half / 2 + 10} y={y} w={half} h={44} text={m.lname} sub={`emp_id ${m.id}`} color={C.cache} on /> : <g><rect x={w / 2 + 10} y={y - 22} width={half} height={44} rx={4} fill="none" stroke={C.bad} strokeWidth={2} strokeDasharray="6 5" /><Label x={w / 2 + 10 + half / 2} y={y + 5} color="#f8a5a0">nessuno</Label></g>}<NameTag x={w / 2 - 34} y={y - 24} text="e" color={C.client} />{m && <NameTag x={w / 2 + half - 64} y={y - 24} text="e_mgr" color={C.cache} />}</>; })()}</>;
      }}</Scene>
      <Toggle label="Il dipendente" value={id} onChange={setId} options={["1", "4", "8", "17"].map((x) => [x, byId[x].lname])} />
      <Say>{m ? `${e.fname} ${e.lname} ha \`superior_emp_id\` **${e.boss}**. Nella seconda copia, \`e_mgr\`, il ${m.id} è **${m.fname} ${m.lname}**.` : "Michael Smith è il presidente: `superior_emp_id` è null, e null non è uguale a nessun `emp_id`. **La sua riga non entra nel risultato.**"}</Say>
      <Stats items={[[STAFF.length, "dipendenti", C.client], [ask(SELF).rows.length, "righe nel risultato", C.ok]]} />
    </>
  );
}

// ---- un join su un intervallo di date --------------------------------------------------------------------------------------------------------------------------
const M0 = 2004 * 12, mon = (d) => { const [y, m, g] = d.split("-").map(Number); return y * 12 + m - 1 + (g - 1) / 31 - M0; }, iso = (m) => `${2004 + Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, "0")}-01`;
const HIRED = ask("SELECT lname, start_date FROM employee ORDER BY start_date").rows.map(([lname, d]) => ({ lname, d, m: mon(d) })), OFFER = (a, b) => `SELECT e.emp_id, e.fname, e.lname, e.start_date\nFROM employee e INNER JOIN product p\n  ON e.start_date >= p.date_offered\n  AND e.start_date <= p.date_retired\nWHERE p.name = 'no-fee checking'`;
export const during = (a, b) => HIRED.filter((e) => e.d >= iso(a) && e.d <= iso(b));
export const offerDb = (a, b) => run(BANK, `INSERT INTO product VALUES ('NFC', 'no-fee checking', 'ACCOUNT', '${iso(a)}', ${b === null ? "NULL" : `'${iso(b)}'`})`).db;
function Offer() {
  const [a, setA] = useState(24), [b, setB] = useState(36), hit = during(a, b);
  return (
    <>
      <Slider label="Offerto dal" value={a} show={iso(a)} min={0} max={59} onChange={(v) => { setA(v); if (v > b) setB(v); }} />
      <Slider label="Ritirato il" value={b} show={iso(b)} min={0} max={59} onChange={(v) => { setB(v); if (v < a) setA(v); }} />
      <Scene h={214} label={`${hit.length} dipendenti assunti mentre il prodotto era offerto`}>{(w, n) => { const x0 = 26, x1 = w - 34, X = (m) => x0 + ((x1 - x0) * m) / 60, seen = []; return <><rect x={X(a)} y={34} width={X(b) - X(a)} height={126} fill={C.ok} opacity={0.13} /><Ruler x0={x0} x1={x1} y={160} marks={Array.from({ length: 6 }, (_, i) => [X(i * 12), n && i % 2 ? "" : String(2004 + i)])} />{HIRED.map((e) => { const x = X(e.m), k = seen.filter((v) => Math.abs(v - x) < 11).length; seen.push(x); const ok = hit.includes(e); return <g key={e.lname} opacity={ok ? 1 : 0.4}><Pin x={x} y={146 - k * 17} r={7} color={ok ? C.ok : "#7d8896"} /></g>; })}<Limit x={X(a)} y={160} h={122} closed text="" /><Limit x={X(b)} y={160} h={122} side={-1} closed color={C.cache} text="" /></>; }}</Scene>
      <Code lang="sql" text={OFFER() + ";"} on={[2, 3]} label="La query del libro" />
      <Say>{hit.length ? `**${hit.length}** su 18: ${hit.map((e) => e.lname).join(", ")}.` : "Nessuno è stato assunto in quel periodo."}</Say>
    </>
  );
}

// ---- il torneo: ogni cassiere contro ogni cassiere --------------------------------------------------------------------------------------------------------------
const TEL = ask("SELECT emp_id, lname FROM employee WHERE title = 'Teller' ORDER BY emp_id").rows;
const RULE = { tutti: ["nessuna", () => true, "Ognuno contro tutti, anche **contro sé stesso**: la diagonale è piena."], "!=": ["!=", (a, b) => a !== b, "Via la diagonale. Ma Parker contro Tucker e Tucker contro Parker sono **la stessa partita**, scritta due volte."], "<": ["<", (a, b) => a < b, "Di ogni partita doppia resta quella in cui il primo ha il numero più basso. **Trentasei**, una per coppia."], ">": [">", (a, b) => a > b, "L'altra metà della tavola: le stesse trentasei partite, con i nomi scambiati."] };
export const games = (k) => TEL.flatMap((a, i) => TEL.map((b, j) => RULE[k][1](i, j))).filter(Boolean).length;
const chess = (op) => `SELECT e1.fname, e1.lname, 'VS' vs, e2.fname, e2.lname\nFROM employee e1 INNER JOIN employee e2\n  ON e1.emp_id ${op} e2.emp_id\nWHERE e1.title = 'Teller' AND e2.title = 'Teller'`;
function Chess() {
  const [k, setK] = useState("!="), [hot, setHot] = useState([1, 0]), [, f, text] = RULE[k], [r, c] = hot, on = f(r, c), rev = f(c, r);
  return (
    <>
      <Toggle label="La condizione fra gli emp_id" value={k} onChange={setK} options={Object.entries(RULE).map(([x, v]) => [x, v[0]])} />
      <Scene h={380} label={`${games(k)} partite`}>{(w, n) => { const cw = Math.min(46, (w - 96) / 9), left = 78, g = grid({ x: (w - left - cw * 9) / 2, y: 6, cw, ch: 38, left, rows: TEL.map((e) => e[1]), cols: TEL.map((e) => e[0]) }); return <Grid at={g} on={f} hot={hot} choose={(a, b) => setHot([a, b])} mark={(x, y, a) => <Pawn x={x} y={y + 12} h={25} dark={a % 2 === 1} />} />; }}</Scene>
      <Stats items={[[games(k), "righe", k === "<" || k === ">" ? C.ok : C.bad], [36, "partite vere", C.ok]]} />
      <About title={r === c ? `${TEL[r][1]} contro sé stesso` : `${TEL[r][1]} contro ${TEL[c][1]}`} text={`${on ? "**C'è.**" : "**Non c'è.**"} ${r === c ? (on ? "Nessuno gioca contro sé stesso: questa riga va tolta." : "Il numero non è diverso da sé stesso.") : rev && on ? "E c'è anche la partita al contrario, dall'altra parte della diagonale." : on ? "La partita al contrario è stata scartata." : "C'è la stessa partita con i nomi al contrario."} ${text}`} h={84} />
      <Code lang="sql" text={k === "tutti" ? chess("!=").replace(" INNER JOIN", " CROSS JOIN").replace("\n  ON e1.emp_id != e2.emp_id", "") + ";" : chess(k) + ";"} label="La query" />
    </>
  );
}

// ---- ognuna al suo posto ------------------------------------------------------------------------------------------------------------------------------------------------
const JC = ["join", "a.cust_id = c.cust_id"], FC = ["filtro", "c.cust_type_cd = 'B'"], HEAD = "SELECT a.account_id, a.product_cd, c.fed_id\nFROM account a INNER JOIN customer c\n";
const PUT = {
  giusto: ["Ognuna al suo posto", [["on", [JC]], ["where", [FC]]], HEAD + "  ON a.cust_id = c.cust_id\nWHERE c.cust_type_cd = 'B'", "Chi legge vede subito com'è fatto il legame, e che cosa viene scartato."],
  on: ["Tutte in on", [["on", [JC, FC]], ["where", []]], HEAD + "  ON a.cust_id = c.cust_id\n    AND c.cust_type_cd = 'B'", "Le stesse cinque righe. Ma sembra che le due tabelle si uniscano per **due** motivi, e uno non c'entra."],
  where: ["Tutte in where", [["on", []], ["where", [JC, FC]]], HEAD + "WHERE a.cust_id = c.cust_id\n  AND c.cust_type_cd = 'B'", "Nel MySQL del libro dà le stesse cinque righe. PostgreSQL non la accetta: un `INNER JOIN` vuole la sua `ON`."],
};
function Places() {
  const [k, setK] = useState("on"), [, trays, sql, text] = PUT[k];
  return (
    <>
      <Toggle label="Dove le metti" value={k} onChange={setK} options={Object.entries(PUT).map(([x, v]) => [x, v[0]])} />
      <Scene h={218} label={`${PUT[k][0]}: on ${trays[0][1].length}, where ${trays[1][1].length}`}>{(w) => { const tw = Math.min(w - 12, 420); return <Trays x={(w - tw) / 2} y={(218 - traysH(trays)) / 2 + 6} w={tw} trays={trays} />; }}</Scene>
      <Console {...PSQL} lines={[{ ask: sql + ";" }, reply(sql)]} min={12} />
      <Say>{text}</Say>
    </>
  );
}

export const scenes = { cartelline: Folders, filiali: Twice, capi: Bosses, offerta: Offer, torneo: Chess, posto: Places };
export const checks = [
  { name: "libro, p. 91: nove cassieri esperti, filiale 2", got: () => [e9.rows.map((r) => r.join(":")).join(" "), b1.rows[0][0]], want: ["8:1 9:1 10:2 11:2 13:3 14:3 16:4 17:4 18:4", "2"] },
  { name: "con le subquery, gli stessi sette conti", got: () => FIN.rows.map((r) => r[0]).join(" "), want: "1 2 3 4 5 17 27" },
  { name: "libro, p. 92: dieci conti correnti, filiali uguali", got: () => { const a = ask(TW); return [a.rows.length, a.rows.every((r) => r[2] === r[3])]; }, want: [10, true] },
  { name: "dopo il trasferimento di Markham quattro sono diverse", got: () => ask(TW, MOVED).rows.filter((r) => r[2] !== r[3]).length, want: 4 },
  { name: "libro, p. 93: 17 righe", got: () => ask(SELF).rows.length, want: STAFF.filter((e) => e.boss).length },
  { name: "l'intervallo: modello e motore", got: () => [[24, 36], [0, 59], [30, 31]].map(([a, b]) => ask(OFFER(), offerDb(a, b)).rows.map((r) => r[2]).sort().join() === during(a, b).map((e) => e.lname).sort().join()), want: [true, true, true] },
  { name: "prodotto mai ritirato: zero righe", got: () => ask(OFFER(), offerDb(0, null)).rows.length, want: 0 },
  { name: "libro, pp. 94-96: 72 e 36 partite", got: () => ["!=", "<", ">"].map((k) => [ask(chess(k)).rows.length, games(k)].join()), want: ["72,72", "36,36", "36,36"] },
  { name: "libro, pp. 96-97: cinque righe in tutti e due i modi", got: () => ["giusto", "on"].map((k) => ask(PUT[k][2]).rows.map((r) => r[0]).sort().join(" ")), want: ["24 25 27 28 29", "24 25 27 28 29"] },
];

const T3 = "Tre tabelle o più", EQ = "Equi-join e non-equi-join";
export const lessons = [
  {
    id: "subquery", n: "9", part: T3, title: "Due cartelline al posto di due tabelle", subtitle: "Le subquery usate come tabelle", pages: "90–92",
    open: `Torniamo ai sette conti di Woburn. La query li trova, ma mescola due discorsi: **chi sono i cassieri esperti**, e **quali conti hanno aperto**. Si possono separare. Dal capitolo 3 sai che in \`from\` può starci anche una query fra parentesi, e niente vieta di unirla ad altre tabelle.`,
    blocks: [
      { type: "text", ref: "subq", title: "Prima si prepara, poi si unisce", body: `Al posto di \`employee\` mettiamo una **subquery** che dà già solo i cassieri esperti, e al posto di \`branch\` una che dà già solo Woburn. Ognuna ha il suo alias, \`e\` e \`b\`, e si unisce con \`on\` come una tabella qualsiasi.` },
      { type: "scene", id: "cartelline", title: "Che cosa c'è in ogni cartellina", intro: "Segui i passi: è il modo migliore per capire una query così.", caption: "La query del libro. Ordine e numeri sono quelli della definizione: il server può fare un altro giro." },
      { type: "text", title: "Dov'è finita la where?", body: `Nella query principale non c'è. I filtri riguardavano solo i dipendenti e le filiali, quindi stanno tutti **dentro le subquery**. Fuori restano soltanto i join.

L'autore ci tiene a dire che non c'è niente di sconvolgente: ci vuole solo un minuto per capire che cosa succede. Il trucco è eseguire le subquery **da sole**, una per volta, e guardare che cosa producono.` },
      { type: "work", body: "È anche il modo di leggere le query lunghe degli altri: seleziona la parentesi più interna, eseguila, guarda le righe. Poi quella intorno. Oggi molti scrivono le subquery in cima, con `WITH e AS (…)`: stessa idea, più facile da seguire." },
      { type: "check", id: "c-cartelline", q: "Nella query principale vuoi mostrare anche `e.lname`. Che cosa devi cambiare?", answer: 1, options: [
        ["Niente, `lname` è una colonna di `employee`", "Ma `e` qui è la cartellina, e dentro ci sono due colonne sole: `emp_id` e `assigned_branch_id`."],
        ["Aggiungere `lname` nella `select` della subquery", "Quello che la subquery non dà, fuori non esiste."],
        ["Aggiungere un altro join con `employee`", "Funzionerebbe, ma leggeresti due volte la stessa tabella per una colonna che puoi avere subito."]] },
    ],
    recap: ["Una subquery in `from` si unisce alle altre tabelle come se fosse una tabella.", "Per capire una query così, esegui le subquery una alla volta."],
    words: [["Subquery in from", "Una query fra parentesi, con un alias, usata al posto di una tabella."]],
  },
  {
    id: "duevolte", n: "10", part: "La stessa tabella due volte", title: "Due filiali, una tabella", subtitle: "Unire due volte la stessa tabella", pages: "92–93",
    open: `Un conto viene aperto **in una filiale**. Il dipendente che l'ha aperto lavora **in una filiale**. Di solito è la stessa, ma le persone si trasferiscono, e i conti no. Se vuoi vedere tutti e due i nomi sulla stessa riga hai un problema strano: ti serve \`branch\` due volte.`,
    blocks: [
      { type: "text", ref: "twice", title: "Due chiavi verso lo stesso posto", body: `Verso \`branch\` partono due chiavi esterne: \`open_branch_id\` da \`account\`, e \`assigned_branch_id\` da \`employee\`. Sono due ricerche diverse nella stessa tabella.

Si risolve mettendo \`branch\` in \`from\` **due volte**, con due **alias** diversi: \`b_a\` per la filiale del conto, \`b_e\` per quella dell'impiegato. Per il server sono due tabelle.` },
      { type: "scene", id: "filiali", title: "Due fogli della stessa tabella", intro: "Scegli un conto. Poi togli la spunta, e guarda i dati veri del libro.", caption: "Nei dati del libro le due filiali coincidono in tutte e dieci le righe. Il trasferimento l'abbiamo inventato noi, per vedere la differenza." },
      { type: "text", title: "Qui l'alias non è una comodità", body: `Finora gli alias servivano a scrivere meno. Adesso sono **obbligatori**: senza, \`branch.name\` potrebbe essere l'una o l'altra. PostgreSQL non prova nemmeno: \`table name "branch" specified more than once\`.` },
      { type: "check", id: "c-filiali", q: "Una tabella `partita` ha `casa_id` e `ospite_id`, e tutti e due puntano a `squadra`. Per stampare «Lecco contro Como» quante volte serve `squadra`?", answer: 2, options: [
        ["Una: è una tabella sola", "Con un join solo trovi un nome solo. La riga di Lecco e quella di Como sono due righe diverse."],
        ["Una, con `ON casa_id = id AND ospite_id = id`", "Cercheresti una squadra che gioca contro sé stessa: zero righe."],
        ["Due, con due alias", "Uno per chi gioca in casa e uno per chi è ospite. È il caso delle filiali."]] },
    ],
    recap: ["La stessa tabella può stare in `from` più volte, con alias diversi.", "Serve quando due colonne puntano alla stessa tabella."],
    words: [["Alias", "Qui obbligatorio: distingue le due copie della stessa tabella."]],
  },
  {
    id: "capi", n: "11", part: "Self-join", title: "Il capo è un dipendente", subtitle: "Una tabella unita a sé stessa", pages: "93–94",
    open: `«Fammi l'elenco dei dipendenti, ognuno **con il nome del suo capo**.» Il capo di Sarah Parker è il numero 6, c'è scritto nella sua riga. E dove si cerca il 6? Non in un'altra tabella: i capi sono dipendenti anche loro. Stanno nella **stessa** tabella, qualche riga più su.`,
    blocks: [
      { type: "text", ref: "self", title: "Una chiave che torna a casa", body: `\`employee\` ha una colonna, \`superior_emp_id\`, che punta alla chiave primaria di… \`employee\`. È una **chiave esterna verso la sua stessa tabella** (*self-referencing*).

Per seguirla si unisce la tabella a sé stessa: è un **self-join**. Come prima servono due alias. In \`e\` cerchi il dipendente, in \`e_mgr\` il suo capo.` },
      { type: "scene", id: "capi", title: "Dal dipendente al capo", intro: "Tocca una persona. Prova anche Smith, in cima.", caption: "L'organigramma è ricavato dai dati del libro." },
      { type: "text", title: "Diciotto persone, diciassette righe", body: `Manca Michael Smith, il presidente. Non ha un capo, la sua \`superior_emp_id\` è null, e il join per lui fallisce: è un inner join, e chi non trova compagno resta fuori. Per averlo nell'elenco serve un outer join, nel capitolo 10.` },
      { type: "work", body: "Lo stesso disegno è ovunque: le risposte ai commenti (`parent_id`), le cartelle dentro le cartelle, le categorie di un negozio. Un self-join sale di **un livello solo**. Per risalire fino in cima ci vuole una query ricorsiva, `WITH RECURSIVE`." },
      { type: "check", id: "c-capi", q: "Scambi i lati per sbaglio: `ON e.emp_id = e_mgr.superior_emp_id`. Che cosa trovi, accanto a ogni `e`?", answer: 0, options: [
        ["I suoi sottoposti", "Cerchi le righe di `e_mgr` che hanno `e` come capo. Hawthorne esce cinque volte, Parker nessuna."],
        ["Il suo capo, come prima", "I due alias non sono intercambiabili: conta quale dei due porta `superior_emp_id`."],
        ["Un errore", "La condizione è valida. Risponde a un'altra domanda, e sono ancora 17 righe: il numero non ti avvisa."]] },
    ],
    recap: ["In un self-join la stessa tabella compare due volte, e una copia fa da elenco dei capi.", "Il presidente non ha un capo, e con un inner join sparisce."],
    words: [["Self-join", "Un join fra una tabella e sé stessa."], ["Chiave esterna verso la sua stessa tabella (self-referencing foreign key)", "Una colonna che punta alla chiave primaria della stessa tabella."]],
  },
  {
    id: "intervallo", n: "12", part: EQ, title: "Legare senza un uguale", subtitle: "Un join su un intervallo", pages: "94",
    open: `In tutte le query fin qui, dopo \`on\` c'era un **uguale**. È così comune che sembra far parte della sintassi. Non lo è: dopo \`on\` ci va una condizione, e una condizione può essere quello che vuoi. Per esempio «è stato assunto **mentre** quel prodotto era in vendita».`,
    blocks: [
      { type: "text", ref: "equi", title: "Due famiglie di join", body: `Se le due righe vanno insieme perché hanno **lo stesso valore**, è un **equi-join**. Sono la grande maggioranza.

Se invece la condizione è un'altra, per esempio un intervallo, si chiama **non-equi-join**. Nell'esempio del libro la banca ha offerto per un certo periodo il conto *No-Fee Checking*, senza spese, e si vuole sapere chi è stato assunto in quel periodo. Fra \`employee\` e \`product\` non c'è **nessuna chiave esterna**, eppure si possono unire.` },
      { type: "scene", id: "offerta", title: "Assunti mentre c'era l'offerta", intro: "Sposta le due date. Ogni puntina è un dipendente.", caption: "La query è quella del libro, che non ne stampa il risultato. Le date del prodotto sono nostre, le assunzioni no." },
      { type: "work", body: "Se il prodotto è ancora in vendita, `date_retired` è vuota, e `e.start_date <= null` non è mai vero: **zero righe**, proprio per i prodotti attivi. Succede con i prezzi, i turni, gli abbonamenti. Si aggiunge `OR p.date_retired IS NULL`, fra parentesi." },
      { type: "check", id: "c-intervallo", q: "Una tabella `sconto` ha `min_spesa`, `max_spesa` e `percento`. Come colleghi ogni ordine al suo sconto?", answer: 1, options: [
        ["`ON o.totale = s.min_spesa`", "Troverebbe solo chi ha speso esattamente il minimo di una fascia."],
        ["`ON o.totale >= s.min_spesa AND o.totale < s.max_spesa`", "Un non-equi-join. Il limite in alto è escluso, così un ordine non cade in due fasce."],
        ["Non si può: manca la chiave esterna", "La chiave esterna protegge i dati. Per unire bastano due tabelle e una condizione."]] },
    ],
    recap: ["Un equi-join confronta con l'uguale. Un non-equi-join usa un'altra condizione, spesso un intervallo.", "Per unire due tabelle non serve una chiave esterna."],
    words: [["Equi-join", "Un join in cui i valori devono essere uguali."], ["Non-equi-join", "Un join con un'altra condizione, per esempio un intervallo."]],
  },
  {
    id: "scacchi", n: "13", part: EQ, title: "Un torneo fra cassieri", subtitle: "Il self-join senza uguale", pages: "94–96",
    open: `Il direttore operativo organizza un torneo di scacchi fra i **nove cassieri**, e ti chiede l'elenco delle partite. Ognuno gioca una volta con ciascuno degli altri. I nomi stanno in una tabella sola, e le coppie le deve formare la query. Quante saranno? Prova a dirlo prima di guardare.`,
    blocks: [
      { type: "text", ref: "equi", title: "La stessa tabella, senza uguale", body: `Servono due copie dei cassieri, quindi un self-join. E la condizione non è un uguale: è un **self-non-equi-join**.

Il primo tentativo dell'autore è \`ON e1.emp_id != e2.emp_id\`: nessuno gioca contro sé stesso. Sembra tutto quello che serve.` },
      { type: "scene", id: "torneo", title: "Una casella per ogni partita", intro: "Prova le condizioni, e tocca una casella.", caption: "A sinistra il primo giocatore, in alto l'`emp_id` del secondo. Il giocatore più in alto a sinistra è Tucker, il numero 7." },
      { type: "text", title: "Settantadue sono il doppio", body: `Con \`!=\` ogni partita esce **due volte**, una per verso. Serve una regola che ne scelga una, e basta confrontare i numeri: \`e1.emp_id < e2.emp_id\`. Di ogni coppia resta solo quella in cui il primo ha il numero più basso. Anche \`>\` va bene.

Trentasei è il numero giusto per nove giocatori: 9 × 8, diviso due.` },
      { type: "work", body: "È la query per cercare i **doppioni**: `ON a.email = b.email AND a.id < b.id` elenca ogni coppia di clienti con la stessa mail, una volta sola." },
      { type: "check", id: "c-scacchi", q: "Arriva un decimo cassiere. Con `<`, quante righe si aggiungono?", answer: 2, options: [
        ["Una", "Il decimo deve giocare con tutti, non con uno solo."],
        ["Diciotto", "Sarebbe con `!=`, che conta ogni partita due volte."],
        ["Nove, una per ognuno degli altri", "36 + 9 = 45, che è anche 10 × 9 diviso due."]] },
    ],
    recap: ["Per tutte le coppie di righe di una tabella: self-join con `<` sulla chiave.", "Con `!=` ogni coppia esce due volte."],
    words: [["Self-non-equi-join", "Una tabella unita a sé stessa con una condizione diversa dall'uguale."]],
  },
  {
    id: "dove", n: "14", part: "On o where", title: "Ognuna al suo posto", subtitle: "Condizioni di join e condizioni di filtro", pages: "96–97",
    open: `La regola la conosci: le condizioni di join in \`on\`, i filtri in \`where\`. Ma è **una regola o una buona abitudine**? Se per distrazione metti un filtro in \`on\`, il server se ne accorge? Proviamo con i conti delle aziende, spostando la stessa condizione da una parte all'altra.`,
    blocks: [
      { type: "text", ref: "cond", title: "SQL non controlla", body: `Una **condizione di join** dice quali righe vanno insieme. Una **condizione di filtro** dice quali righe ti interessano. SQL però è flessibile su dove le scrivi, e tocca a te fare attenzione.` },
      { type: "scene", id: "posto", title: "Due condizioni, due vaschette", intro: "Sposta le condizioni, e guarda il risultato.", caption: "Le tre query del libro." },
      { type: "text", title: "Allora perché preoccuparsi", body: `Perché la query la leggerà qualcuno. L'autore lo dice così: sta a te mettere le condizioni al posto giusto, in modo che si capiscano e si possano correggere.

C'è anche un motivo più concreto, che arriverà nel capitolo 10. Con un **inner** join, spostare un filtro non cambia niente. Con un outer join cambia **le righe**.` },
      { type: "check", id: "c-dove", q: "`FROM account a INNER JOIN customer c ON a.cust_id = c.cust_id AND a.avail_balance > 1000`. Quale parte sposteresti?", answer: 1, options: [
        ["Nessuna: sono tutte e due in `on`, è ordinato", "Funziona, ma chi cerca i filtri li cerca in `where`, e lì non trova niente."],
        ["`a.avail_balance > 1000`, in `where`", "Parla di un conto solo, non di come conti e clienti si uniscono. È un filtro."],
        ["`a.cust_id = c.cust_id`, in `where`", "Quella è proprio la condizione di join: è al suo posto."]] },
    ],
    recap: ["Con un inner join, un filtro in `on` o in `where` dà le stesse righe.", "Mettilo in `where` lo stesso: chi legge deve capire che cosa lega e che cosa scarta."],
    words: [["Condizione di filtro (filter condition)", "Decide quali righe restano, non come si uniscono le tabelle."]],
  },
];
