// Le figure dei casi e delle soluzioni. I risultati li calcola il motore
import { useState } from "react";
import { C, Inline, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { run, show } from "sql";
import { BOSS, DESK, GRID, HAVE, OUT, RIDES, TWINS } from "./data.js";
import { Bike, Blank, Receipt, Store, Table, tableW } from "./draw.jsx";

const Under = ({ children, h = "3.4em" }) => <p style={{ margin: "14px 0 0", minHeight: h }} aria-live="polite"><Inline text={children} /></p>;
export const rows = (db, sql) => { const o = run(db, sql); if (o.error) throw new Error(`${o.error.message}\n${sql}`); return o.results.at(-1).rows.map((r) => r.map((v) => (v === null ? null : show(v)))); };
export const one = (db, sql) => +rows(db, sql)[0][0];

// ---- la prima pagina: la vetrina ------------------------------------------------------------------------------------------------------------------------
const WIN = (how, cnt = "t.rental_id") => `SELECT b.bike_id, COUNT(${cnt}) FROM bike b ${how} JOIN rental t ON t.bike_id = b.bike_id GROUP BY b.bike_id ORDER BY b.bike_id`;
const BK = rows(OUT, "SELECT bike_id, model, kind FROM bike ORDER BY bike_id");
export const shown = (how) => rows(OUT, WIN(how)).map((r) => r.join(":")).join(" ");
function Window_() {
  const [k, setK] = useState("INNER"), got = Object.fromEntries(rows(OUT, WIN(k)));
  return (
    <>
      <Toggle label="Quante volte è uscita ogni bici?" value={k} onChange={setK} options={[["INNER", "inner join"], ["LEFT", "left join"]]} />
      <Scene h={(w) => (w < 560 ? 420 : 216)} label={`${Object.keys(got).length} bici nell'elenco`}>{(w) => BK.map(([id, m, kind], i) => { const per = w < 560 ? 2 : 4, s = w / per, x = s * (i % per + 0.5), y = Math.floor(i / per) * 206, n = got[id], out = n === undefined; return <g key={id}><g opacity={out ? 0.16 : 1}><Bike x={x} y={y + 92} w={94} kind={kind} /></g><Label x={x} y={y + 114} bold color={out ? "#8d98a7" : "#fff"}>{m}</Label>{out ? <Label x={x} y={y + 160} color="#ff9d96">non c'è</Label> : +n ? Array.from({ length: +n }, (_, j) => <Receipt key={j} x={x - 18 + (j - (+n - 1) / 2) * 42} y={y + 126} w={36} h={44} day={String(j + 1)} tone={C.ok} />) : <Blank x={x - 26} y={y + 134} w={52} h={28} text="0" hot />}<Label x={x} y={y + 194}>{out ? "" : n === "1" ? "1 noleggio" : `${n} noleggi`}</Label></g>; })}</Scene>
      <Under>{k === "INNER" ? "Tre bici. L'elenco è giusto riga per riga, e **manca proprio quella** che Marta dovrebbe vedere." : "Quattro bici. Grigna non è mai uscita, e adesso c'è scritto."}</Under>
    </>
  );
}

// ---- le previsioni: le tabelle, una accanto all'altra finché ci stanno ----------------------------------------------------------------------------------------------
const flow = (list, w) => { const out = []; let line = [], x = 0, y = 8; const close = () => { if (!line.length) return; const dx = (w - (x - 32)) / 2; line.forEach((l) => out.push({ ...l, x: l.x + dx, y })); y += Math.max(...line.map((l) => 66 + l.t.data.length * 24)) + 12; line = []; x = 0; }; for (const t of list) { const tw = tableW(t.cols); if (x + tw > w && line.length) close(); line.push({ t, x }); x += tw + 32; } close(); return [out, y]; };
const Tables = ({ list, label }) => <Scene h={(w) => flow(list, w)[1]} label={label}>{(w) => flow(list, w)[0].map(({ t, x, y }) => <Table key={t.title} x={x} y={y} title={t.title} tone={t.tone} cols={t.cols} rows={t.data} tint={t.tint} />)}</Scene>;
const all = (db, t, cols) => rows(db, `SELECT ${cols} FROM ${t} ORDER BY 1`);
const HUE = { 1: C.client, 2: C.cache, 3: C.ok };
const RB = all(RIDES, "bike", "bike_id, model"), RR = all(RIDES, "rental", "rental_id, bike_id, day");
export const Rides = ({ ran }) => <><Tables label="Bici e noleggi" list={[{ title: "bike", tone: "#34d399", cols: [["bike_id", 7], ["model", 8]], data: RB, tint: ran ? (i) => HUE[RB[i][0]] : undefined }, { title: "rental", tone: "#f59e0b", cols: [["rental_id", 9], ["bike_id", 7], ["day", 10]], data: RR, tint: ran ? (i) => (RR[i][1] ? HUE[RR[i][1]] : C.bad) : undefined }]} />{ran && <Under h="0">Le bici 1 e 3 trovano dei compagni. Bernina e Grigna no, e nemmeno il noleggio in rosso.</Under>}</>;
const OB = all(OUT, "bike", "bike_id, model"), OR = all(OUT, "rental", "rental_id, bike_id, day");
export const Outs = ({ ran }) => <><Tables label="Bici e noleggi" list={[{ title: "bike", tone: "#34d399", cols: [["bike_id", 7], ["model", 8]], data: OB, tint: ran ? (i) => (OB[i][0] === "5" ? C.bad : null) : undefined }, { title: "rental", tone: "#f59e0b", cols: [["rental_id", 9], ["bike_id", 7], ["day", 10]], data: OR, tint: ran ? (i) => (OR[i][2] >= "2026-08" ? C.ok : null) : undefined }]} />{ran && <Under h="0">In verde i noleggi di agosto. In rosso Grigna, che non ne ha nessuno.</Under>}</>;
const EM = all(BOSS, "employee", "emp_id, lname, superior_emp_id"), CH = new Set(EM.map((r) => r[2]));
export const Bosses = ({ ran }) => <><Tables label="Gli impiegati" list={[{ title: "employee", tone: "#58a6ff", cols: [["emp_id", 6], ["lname", 9], ["superior_id", 11]], data: EM, tint: ran ? (i) => (CH.has(EM[i][0]) ? C.ok : null) : undefined }]} />{ran && <Under h="0">In verde chi è il capo di qualcuno: 1, 3 e 4.</Under>}</>;
const HC = all(HAVE, "customer", "cust_id, city"), HA = all(HAVE, "account", "account_id, product_cd, cust_id");
export const Have = ({ ran }) => <><Tables label="Clienti e conti" list={[{ title: "customer", tone: "#34d399", cols: [["cust_id", 7], ["city", 9]], data: HC }, { title: "account", tone: "#a78bfa", cols: [["account_id", 10], ["product_cd", 10], ["cust_id", 7]], data: HA, tint: ran ? (i) => (HA[i][1] === "MM" ? C.ok : null) : undefined }]} />{ran && <Under h="0">In verde i due money market. Il cliente 9 non ha nessun conto.</Under>}</>;
const T4 = [["shop", "#f472b6", [["shop_id", 7], ["name", 6]]], ["bike", "#34d399", [["bike_id", 7], ["model", 8], ["kind", 6]]], ["rental", "#f59e0b", [["rental_id", 9], ["bike_id", 7], ["day", 10]]], ["repair", "#a78bfa", [["repair_id", 9], ["bike_id", 7], ["day", 10]]]].map(([title, tone, cols]) => ({ title, tone, cols, data: all(TWINS, title, cols.map((c) => c[0]).join(", ")) }));
export const Four = ({ ran }) => <><Tables label="Quattro tabelle" list={T4.map((t) => ({ ...t, tint: ran && t.title === "rental" ? (i) => (t.data[i][0] === "3" ? C.ok : null) : ran && t.title === "repair" ? (i) => (t.data[i][0] === "1" ? C.ok : null) : undefined }))} />{ran && <Under h="0">In verde l'unica coppia con la stessa bici **e** lo stesso giorno.</Under>}</>;
const T3 = [["employee", "#58a6ff", [["emp_id", 6], ["lname", 8], ["dept_id", 7]]], ["department", "#f59e0b", [["dept_id", 7], ["name", 14]]], ["branch", "#f472b6", [["branch_id", 9], ["name", 13]]]].map(([title, tone, cols]) => ({ title, tone, cols, data: all(DESK, title, cols.map((c) => c[0]).join(", ")) }));
export const Desks = () => <Tables label="Tre tabelle della banca" list={T3} />;

// ---- la griglia, prima dei dati ----------------------------------------------------------------------------------------------------------------------------------
const KD = ["city", "mtb", "ebike"], CELL = "SELECT s.name, k.kind, COUNT(b.bike_id) FROM shop s CROSS JOIN kind k LEFT JOIN bike b ON b.shop_id = s.shop_id AND b.kind = k.kind GROUP BY s.name, k.kind", FLAT = "SELECT s.name, b.kind, COUNT(*) FROM shop s INNER JOIN bike b ON b.shop_id = s.shop_id GROUP BY s.name, b.kind";
export const cells = (k) => rows(GRID, k === "si" ? CELL : FLAT).length;
function Grid() {
  const [k, setK] = useState("si"), at = Object.fromEntries(rows(GRID, k === "si" ? CELL : FLAT).map(([s, t, n]) => [s + t, n]));
  return (
    <>
      <Toggle label="Il join" value={k} onChange={setK} options={[["si", "prima la griglia"], ["no", "solo inner join"]]} />
      <Scene h={284} label={`${cells(k)} caselle`}>{(w) => { const L = Math.min(120, w * 0.29), s = Math.min(150, (w - L - 4) / 3), x = (w - L - 3 * s) / 2; return <>{KD.map((t, j) => <Label key={t} x={x + L + s * (j + 0.5)} y={18} bold color="#fff">{t}</Label>)}
        {["Lecco", "Como"].map((n, i) => { const y = 30 + i * 126; return <g key={n}><Store x={x + L / 2 - 6} y={y + 94} w={L - 20} h={70} name={n} />{KD.map((t, j) => { const v = at[n + t], X = x + L + j * s; return <g key={t}><rect x={X + 3} y={y} width={s - 6} height={116} rx={6} fill={v === undefined ? "none" : "#131b25"} stroke={v === undefined ? C.bad : v === "0" ? C.cache : "#33404e"} strokeDasharray={v === undefined ? "5 5" : undefined} strokeWidth={1.6} />{v === undefined ? <Label x={X + s / 2} y={y + 62} color="#ff9d96">manca</Label> : <>{+v ? <Bike x={X + s / 2} y={y + 72} w={s < 90 ? 60 : 78} kind={t} /> : null}<text x={X + s / 2} y={y + (+v ? 102 : 68)} textAnchor="middle" fontSize={24} fontWeight={700} fill={v === "0" ? "#ffd98a" : "#7ee787"}>{v}</text></>}</g>; })}</g>; })}</>; }}</Scene>
      <Stats items={[[cells(k), "righe", k === "si" ? C.ok : C.bad]]} />
      <Under>{k === "si" ? "Due negozi per tre tipi: sei caselle, esistono tutte **prima** di guardare le bici. I due zeri di Como sono la risposta che Marta cercava." : "Senza la griglia le combinazioni vuote non nascono. Di Como si sa solo che ha una bici da città."}</Under>
    </>
  );
}

export const SCENES = { vetrina: Window_, griglia: Grid };
export const CHECKS = [
  { name: "la vetrina, inner e left", got: () => [shown("INNER"), shown("LEFT")], want: ["1:2 2:1 3:3", "1:2 2:1 3:3 5:0"] },
  { name: "la griglia", got: () => [cells("si"), cells("no")], want: [6, 4] },
];
