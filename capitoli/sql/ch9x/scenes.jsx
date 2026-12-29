// Le figure dei casi e delle soluzioni. I risultati li calcola il motore
import { useState } from "react";
import { C, Inline, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { run, show } from "sql";
import { CHIEFS, GUESTS, LASTS, MEAN, PRICES, STAFF, TUCKER } from "./data.js";
import { Note, Receipt, Store, Table, Trestle, tableW } from "./draw.jsx";

const Under = ({ children, h = "3.4em" }) => <p style={{ margin: "14px 0 0", minHeight: h }} aria-live="polite"><Inline text={children} /></p>;
const last = (db, sql) => { const o = run(db, sql); if (o.error) throw new Error(`${o.error.message}\n${sql}`); return o.results; };
export const rows = (db, sql) => last(db, sql).at(-1).rows.map((r) => r.map((v) => (v === null ? null : show(v))));
export const one = (db, sql) => +rows(db, sql)[0][0];
export const touched = (db, sql) => +last(db, sql).at(-1).text.match(/\d+$/)[0];

// ---- la prima pagina: più cari della media, di quale media? -----------------------------------------------------------------------------------------
const M = rows(MEAN, "SELECT rental_id, shop_id, paid FROM rental ORDER BY rental_id").map((r) => [r[0], r[1], +r[2]]), CITY = { 1: "Lecco", 2: "Como" };
const ALL = one(MEAN, "SELECT AVG(paid) FROM rental"), OWN = Object.fromEntries(rows(MEAN, "SELECT shop_id, AVG(paid) FROM rental GROUP BY shop_id").map(([s, v]) => [s, +v]));
export const above = (k) => M.filter(([, s, p]) => p > (k === "tutti" ? ALL : OWN[s])).map((r) => r[0]).join(" ");
function Means() {
  const [k, setK] = useState("tutti"), all = k === "tutti", hit = above(k).split(" ");
  return (
    <>
      <Toggle label="Più cari della media" value={k} onChange={setK} options={[["tutti", "di tutti"], ["suo", "del loro negozio"]]} />
      <Scene h={(w) => (w < 560 ? 478 : 262)} label={`${hit.length} noleggi sopra la media`}>{(w) => ["1", "2"].map((s, i) => { const tall = w < 560, cx = tall ? w / 2 : w * (0.26 + i * 0.48), y = tall ? i * 226 : 0, l = M.filter((r) => r[1] === s); return <g key={s}><Store x={cx - 66} y={y + 116} w={128} h={74} name={CITY[s]} /><Note x={cx + 30} y={y + 72} w={88} rows={[(all ? ALL : OWN[s]).toFixed(0) + " €"]} on /><Label x={cx + 74} y={y + 62}>{all ? "media di tutti" : "la sua media"}</Label>{l.map((r, j) => <Receipt key={r[0]} x={cx - 27 + (j - 1) * 68} y={y + 136} w={54} h={62} day={`n. ${r[0]}`} text={String(r[2])} tone={hit.includes(r[0]) ? C.ok : "#64748b"} />)}<Label x={cx} y={y + 220} bold color="#fff">{`${l.filter((r) => hit.includes(r[0])).length} sopra`}</Label></g>; })}</Scene>
      <Under>{all ? "Un foglietto solo, **29 euro**, per tutti e sei gli scontrini. Passano due noleggi, e sono tutti e due di Lecco." : "Due foglietti: 39 a Lecco, 19 a Como. Adesso Como ha due noleggi sopra la sua media, e quello da 35 euro a Lecco non passa più."}</Under>
    </>
  );
}

// ---- le previsioni -----------------------------------------------------------------------------------------------------------------------------------------
const Pair = ({ list, label }) => <Scene h={(w) => { const wide = list.reduce((s, t) => s + tableW(t.cols), 0) + 40 <= w; const hs = list.map((t) => 66 + t.data.length * 24); return (wide ? Math.max(...hs) : hs.reduce((a, b) => a + b, 0) + 18) + 6; }} label={label}>{(w) => { const ws = list.map((t) => tableW(t.cols)), tot = ws.reduce((a, b) => a + b, 0) + 40, wide = tot <= w; let x = (w - tot + 40 * (list.length === 1 ? 1 : 0)) / 2, y = 8; return list.map((t, i) => { const at = wide ? [x, 8] : [(w - ws[i]) / 2, y]; x += ws[i] + 40; y += 66 + t.data.length * 24 + 18; return <Table key={t.title} x={at[0]} y={at[1]} title={t.title} tone={t.tone} cols={t.cols} rows={t.data} tint={t.tint} />; }); }}</Scene>;
const RID = rows(GUESTS, "SELECT rider_id, lname FROM rider ORDER BY rider_id"), REN = rows(GUESTS, "SELECT rental_id, rider_id, day FROM rental ORDER BY rental_id"), hue = (id) => ({ 1: C.client, 3: C.ok })[id] ?? null;
export const Guests = ({ ran }) => <><Pair label="Clienti e noleggi" list={[{ title: "rider", tone: "#58a6ff", cols: [["rider_id", 8], ["lname", 6]], data: RID, tint: ran ? (i) => hue(RID[i][0]) : undefined }, { title: "rental", tone: "#f59e0b", cols: [["rental_id", 9], ["rider_id", 8], ["day", 10]], data: REN, tint: ran ? (i) => (REN[i][1] === null ? C.bad : hue(REN[i][1])) : undefined }]} />{ran && <Under h="0">In blu e in verde chi ha noleggiato. In rosso il noleggio senza cliente: è lui a svuotare `not in`.</Under>}</>;
const EMP = rows(CHIEFS, "SELECT emp_id, lname, superior_emp_id FROM employee ORDER BY emp_id"), BOSS = new Set(EMP.map((r) => r[2]));
export const Chiefs = ({ ran }) => <><Pair label="Gli impiegati" list={[{ title: "employee", tone: "#58a6ff", cols: [["emp_id", 6], ["lname", 9], ["superior_id", 11]], data: EMP, tint: ran ? (i) => (BOSS.has(EMP[i][0]) ? C.ok : null) : undefined }]} />{ran && <Under h="0">In verde chi compare almeno una volta nella terza colonna.</Under>}</>;
const BIK = rows(PRICES, "SELECT model, kind, price FROM bike ORDER BY price, bike_id"), KIND = { city: C.client, mtb: C.cache, ebike: C.ok };
export const Prices = ({ ran }) => <><Pair label="Le bici, dalla meno cara" list={[{ title: "bike", tone: "#34d399", cols: [["model", 9], ["kind", 6], ["price", 6]], data: BIK, tint: ran ? (i) => KIND[BIK[i][1]] : undefined }]} />{ran && <Under h="0">Un colore per tipo. Le mtb vanno da 15 a 25, le elettriche da 35 a 40.</Under>}</>;
const TUC = rows(TUCKER, "SELECT account_id, cust_id, avail_balance FROM account ORDER BY avail_balance, account_id");
export const Balances = ({ ran }) => <><Pair label="Sei conti, dal più povero" list={[{ title: "account", tone: "#a78bfa", cols: [["account_id", 10], ["cust_id", 7], ["balance", 8]], data: TUC, tint: ran ? (i) => (TUC[i][1] === "3" ? C.cache : null) : undefined }]} />{ran && <Under h="0">In giallo i due conti del cliente 3: 500 e 2500.</Under>}</>;
export const UP = { no: "UPDATE bike b SET last_rent = (SELECT MAX(t.day) FROM rental t WHERE t.bike_id = b.bike_id)" }; UP.si = `${UP.no} WHERE EXISTS (SELECT 1 FROM rental t WHERE t.bike_id = b.bike_id)`;
export const empties = (k) => one(LASTS, `${UP[k]}; SELECT COUNT(*) FROM bike WHERE last_rent IS NULL`);
const LB = "SELECT bike_id, model, last_rent FROM bike ORDER BY bike_id", LR = rows(LASTS, "SELECT rental_id, bike_id, day FROM rental ORDER BY rental_id");
export function Lasts({ ran }) {
  const [k, setK] = useState("prima"), data = rows(LASTS, k === "prima" ? LB : `${UP[k]}; ${LB}`), old = rows(LASTS, LB);
  return <>{ran && <Toggle label="La tabella bike" value={k} onChange={setK} options={[["prima", "prima"], ["no", "dopo la A"], ["si", "dopo la B"]]} />}<Pair label="Bici e noleggi" list={[{ title: "bike", tone: "#34d399", cols: [["bike_id", 7], ["model", 8], ["last_rent", 10]], data, tint: (i) => (k === "prima" ? null : data[i][2] === null ? C.bad : data[i][2] !== old[i][2] ? C.ok : null) }, { title: "rental", tone: "#f59e0b", cols: [["rental_id", 9], ["bike_id", 7], ["day", 10]], data: LR }]} />{ran && <Under h="3.4em">{{ prima: "Volta è nuova: non ha ancora una data.", no: "In verde le date aggiornate, in rosso quelle **perse**: Bernina e Grigna quest'anno non sono uscite.", si: "Solo due righe toccate. Bernina e Grigna tengono la data dell'anno scorso." }[k]}</Under>}</>;
}

// ---- due tavoli, poi il join ----------------------------------------------------------------------------------------------------------------------------------
const FLAT = "SELECT a.open_branch_id, SUM(a.avail_balance) FROM account a INNER JOIN employee e ON e.assigned_branch_id = a.open_branch_id GROUP BY a.open_branch_id ORDER BY 1", TOT = "SELECT open_branch_id, SUM(avail_balance) FROM account GROUP BY open_branch_id ORDER BY 1", NUM = "SELECT assigned_branch_id, COUNT(*) FROM employee GROUP BY assigned_branch_id ORDER BY 1";
export const both = () => [rows(STAFF, FLAT).map((r) => +r[1]), rows(STAFF, TOT).map((r) => +r[1])];
function TwoTables() {
  const [k, setK] = useState("due"), two = k === "due", a = rows(STAFF, two ? TOT : FLAT), e = rows(STAFF, NUM);
  return (
    <>
      <Toggle label="Quando si conta" value={k} onChange={setK} options={[["due", "Prima del join"], ["uno", "Dopo il join"]]} />
      <Scene h={(w) => (w < 560 ? 372 : 196)} label={two ? "Due tavoli" : "Un tavolo solo"}>{(w) => { const tall = w < 560, W = Math.min(300, tall ? w - 12 : w / 2 - 24), T = ({ x, y, name, list, bad }) => { const s = W / 3; return <g><Trestle x={x} y={y} w={W} name={name} />{list.map((t, i) => <Note key={i} x={x + s * (i + 0.5) - (s - 8) / 2} y={y - 54} w={s - 8} rows={[`fil. ${i + 1}`, t]} bad={bad?.(i)} />)}</g>; }; const ys = tall ? [90, 268] : [104, 104], xs = tall ? [(w - W) / 2, (w - W) / 2] : [w / 2 - W - 12, w / 2 + 12]; return two ? <><T x={xs[0]} y={ys[0]} name="soldi" list={a.map((r) => (+r[1]).toFixed(2))} /><T x={xs[1]} y={ys[1]} name="persone" list={e.map((r) => r[1])} /></> : <T x={(w - W) / 2} y={104} name="tutto insieme" list={a.map((r) => (+r[1]).toFixed(2))} bad={(i) => +e[i][1] > 1} />; }}</Scene>
      <Stats items={[[a.reduce((s, r) => s + +r[1], 0).toFixed(2), "soldi in tutto", two ? C.ok : C.bad]]} />
      <Under>{two ? "Ogni tavolo ha **una riga per filiale**. Unirli non può moltiplicare niente." : "La filiale 2 ha tre impiegati: ogni suo conto entra nella somma **tre volte**. Solo la 3, con un impiegato, è giusta."}</Under>
    </>
  );
}

export const SCENES = { medie: Means, tavoli: TwoTables };
export const CHECKS = [
  { name: "le due medie", got: () => [ALL, OWN[1], OWN[2], above("tutti"), above("suo")], want: [29, 39, 19, "1 3", "1 4 5"] },
  { name: "bici senza data dopo l'update", got: () => [empties("no"), empties("si"), touched(LASTS, UP.no), touched(LASTS, UP.si)], want: [2, 0, 4, 2] },
  { name: "la somma gonfiata", got: both, want: [[1068.24, 13120.56, 1057.75], [534.12, 4373.52, 1057.75]] },
];
