// Le figure dei casi e delle soluzioni. I risultati li calcola il motore; i totali di rollup e cube li somma la pagina
import { useState } from "react";
import { C, Inline, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { run, show } from "sql";
import { ACC, JOINED, OPEN, PERDAY, RENTS, VALS } from "./data.js";
import { Bike, Receipt, Store, Table, tableW } from "./draw.jsx";
import { Leaf, Matrix, board } from "../ch8/draw.jsx";

const Under = ({ children, h = "3.4em" }) => <p style={{ margin: "14px 0 0", minHeight: h }} aria-live="polite"><Inline text={children} /></p>;
export const rows = (db, sql) => { const o = run(db, sql); if (o.error) throw new Error(`${o.error.message}\n${sql}`); return o.results[0].rows.map((r) => r.map((v) => (v === null ? null : show(v)))); };
export const one = (db, sql) => +rows(db, sql)[0][0];
const TONES = [C.client, C.cache, C.ok, C.server, "#f472b6", "#94a3b8", "#facc15"], day = (d) => `${+d.slice(8)} ${{ "07": "lug", "08": "ago" }[d.slice(5, 7)]}`;

// ---- la prima pagina: gli stessi otto scontrini, divisi in tre modi --------------------------------------------------------------------------------
const R = rows(RENTS, "SELECT rental_id, bike_id, shop_id, day, paid FROM rental ORDER BY rental_id"), BIKES = { 1: ["Lario", "city", "#58a6ff"], 2: ["Bernina", "mtb", "#f59e0b"], 3: ["Volta", "ebike", "#34d399"], 5: ["Grigna", "ebike", "#f472b6"] }, CITY = { 1: "Lecco", 2: "Como", 3: "Bergamo" };
const HOW = { bici: ["bici", (r) => r[1]], negozio: ["negozio", (r) => r[2]], mese: ["mese", (r) => r[3].slice(0, 7)] };
export const piles = (k) => { const m = new Map(); for (const r of R) { const v = HOW[k][1](r); m.set(v, [...(m.get(v) || []), r]); } return [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)); };
function Till() {
  const [k, setK] = useState("bici"), g = piles(k), sum = (l) => l.reduce((s, r) => s + +r[4], 0);
  return (
    <>
      <Toggle label="Un mucchio per ogni" value={k} onChange={setK} options={Object.entries(HOW).map(([x, v]) => [x, v[0]])} />
      <Scene h={(w) => (w < 620 ? 500 : 290)} label={`${g.length} mucchi`}>{(w) => { const per = w < 620 ? 2 : g.length, cw = w / per; return g.map(([v, l], i) => { const last = g.length % per && i === g.length - 1 && per === 2, x = last ? w / 2 : cw * ((i % per) + 0.5), y = 104 + Math.floor(i / per) * 246, n = l.length, st = Math.min(51, (cw - 4) / n), rw = Math.min(48, st - 1); return <g key={v}>{k === "bici" && <Bike x={x} y={y} w={108} kind={BIKES[v][1]} color={BIKES[v][2]} />}{k === "negozio" && <Store x={x} y={y} w={140} h={78} name={CITY[v]} />}{k === "mese" && <Leaf x={x - 40} y={y - 78} w={80} h={76} year={v.slice(0, 4)}><text x={x} y={y - 20} textAnchor="middle" fontSize={20} fontWeight={800} fill="#1b2028">{{ "07": "lug", "08": "ago" }[v.slice(5)]}</text></Leaf>}
        {l.map((r, j) => <Receipt key={r[0]} x={x - rw / 2 + (j - (n - 1) / 2) * st} y={y + 18} w={rw} day={day(r[3])} text={String(+r[4])} tone={BIKES[r[1]][2]} />)}<Label x={x} y={y + 116} bold color="#fff">{`${k === "bici" ? BIKES[v][0] + ": " : ""}${n} ${n > 1 ? "noleggi" : "noleggio"}, ${sum(l)} €`}</Label></g>; }); }}</Scene>
      <Under>{{ bici: "Quattro bici, quattro mucchi. Il colore dello scontrino è quello della bici.", negozio: "Tre mucchi. Il totale è sempre 506 euro: cambia solo chi se lo divide.", mese: "Tre mucchi anche qui: agosto 2025 e agosto 2026 sono due mesi diversi." }[k]}</Under>
    </>
  );
}

// ---- le previsioni: la tabella, e dopo la risposta i gruppi colorati -------------------------------------------------------------------------------------
const Paper = ({ title, tone, cols, data, tint }) => <Scene h={66 + data.length * 24 + 4} label={`La tabella ${title}`}>{(w) => <Table x={(w - tableW(cols)) / 2} y={8} title={title} tone={tone} cols={cols} rows={data} tint={tint} />}</Scene>;
const colour = (keys) => { const u = [...new Set(keys)]; return (i) => TONES[u.indexOf(keys[i]) % TONES.length]; };
function Tinted({ ran, how, data, ...p }) {
  const [k, setK] = useState(Object.keys(how)[0]), keys = data.map(how[k][1]);
  return <>{ran && <Toggle label="Colora i gruppi di" value={k} onChange={setK} options={Object.entries(how).map(([x, v]) => [x, v[0]])} />}<Paper {...p} data={data} tint={ran ? colour(keys) : undefined} />{ran && <Under h="0">{`**${new Set(keys).size}** ${new Set(keys).size > 1 ? "gruppi" : "gruppo"}.`}</Under>}</>;
}
export const Rentals = ({ ran }) => <Tinted ran={ran} title="rental" tone="#f59e0b" data={R.map((r) => r.slice(0, 4))} cols={[["rental_id", 9], ["bike_id", 7], ["shop_id", 7], ["day", 10]]} how={{ n: ["shop_id", (r) => r[2]], c: ["shop_id, bike_id", (r) => r[2] + r[1]], m: ["mese", (r) => r[3].slice(5, 7)], t: ["niente", () => 0] }} />;
export const Accounts = ({ ran }) => <Tinted ran={ran} title="account" tone="#a78bfa" data={rows(ACC, "SELECT account_id, product_cd, cust_id, open_branch_id FROM account ORDER BY account_id")} cols={[["id", 3], ["product_cd", 10], ["cust_id", 7], ["branch_id", 9]]} how={{ p: ["prodotto", (r) => r[1]], c: ["prodotto e filiale", (r) => r[1] + r[3]], k: ["cliente", (r) => r[2]] }} />;
const O = rows(OPEN, "SELECT rental_id, rider_id, paid FROM rental ORDER BY rental_id"), V = [["2"], [null], ["2"], ["8"], [null]];
export const Weekend = ({ ran }) => <><Paper title="rental" tone="#f59e0b" data={O} cols={[["rental_id", 9], ["rider_id", 8], ["paid", 6]]} tint={ran ? (i) => (O[i][2] === null ? null : C.ok) : undefined} />{ran && <Under h="0">In verde le quattro righe che `sum`, `avg` e `count(paid)` vedono. Lo zero è fra quelle.</Under>}</>;
export const Vals = ({ ran }) => <><Paper title="answer" tone="#f59e0b" data={V} cols={[["val", 10]]} tint={ran ? (i) => (V[i][0] === null ? null : C.ok) : undefined} />{ran && <Under h="0">In verde i valori. I valori diversi sono due: 2 e 8.</Under>}</>;

// ---- rollup e cube: la tavola --------------------------------------------------------------------------------------------------------------------------------------
const SHOP = { rows: ["Lecco", "Como", "Bergamo"], cols: ["city", "ebike", "mtb", "tandem"], v: [[120, 300, null, null], [80, 200, 60, 40], [null, 240, null, null]] }, BANK = { rows: ["1", "2"], cols: ["CD", "CHK", "MM"], v: [[11500, 782, 14833], [8000, 3316, null]] };
const pairs = (t) => t.v.flat().filter((v) => v !== null).length;
export const count = (t, how) => ({ rollup: pairs(t) + t.rows.length + 1, swap: pairs(t) + t.cols.length + 1, cube: pairs(t) + t.rows.length + t.cols.length + 1, part: pairs(t) + t.rows.length })[how];
export const shopCount = (how) => count(SHOP, how), bankCount = (how) => count(BANK, how), como = () => SHOP.v[1].reduce((a, b) => a + b, 0);
function Totals({ ran, t, left, modes }) {
  const [k, setK] = useState(modes[0][0]), sum = (l) => l.reduce((a, b) => a + (b || 0), 0);
  return <>{ran && <Toggle label="Quali totali" value={k} onChange={setK} options={modes} />}<Scene h={46 + (t.rows.length + 1) * 38} label="La tavola">{(w) => { const cw = Math.min(88, (w - left - 6) / (t.cols.length + 1)); return <Matrix at={board({ x: (w - left - cw * (t.cols.length + 1)) / 2, y: 6, cw, ch: 38, rows: t.rows, cols: t.cols, left })} text={(r, c) => t.v[r][c]} right={(r) => (ran && k !== "swap" ? sum(t.v[r]) : null)} below={(c) => (ran && (k === "cube" || k === "swap") ? sum(t.v.map((r) => r[c])) : null)} corner={ran && k !== "part" ? sum(t.v.flat()) : null} />; }}</Scene>{ran && <Under h="0">{`**${count(t, k)} righe**: una per ogni casella con un numero.`}</Under>}</>;
}
export const ShopTotals = ({ ran }) => <Totals ran={ran} t={SHOP} left={68} modes={[["rollup", "rollup(shop, kind)"], ["swap", "rollup(kind, shop)"], ["cube", "cube"]]} />;
export const BankTotals = ({ ran }) => <Totals ran={ran} t={BANK} left={36} modes={[["rollup", "rollup di tutte e due"], ["part", "solo il prodotto"], ["cube", "cube"]]} />;

// ---- il join che moltiplica gli scontrini -----------------------------------------------------------------------------------------------------------------------------
const B3 = ["Lario", "Bernina", "Volta"], JO = { no: "FROM bike b INNER JOIN rental t ON t.bike_id = b.bike_id", si: "FROM bike b INNER JOIN rental t ON t.bike_id = b.bike_id INNER JOIN repair r ON r.bike_id = b.bike_id" };
export const slips = (k, m) => rows(JOINED, `SELECT t.rental_id, t.paid ${JO[k]} WHERE b.model = '${m}' ORDER BY t.rental_id`);
function Inflated() {
  const [k, setK] = useState("si");
  return (
    <>
      <Toggle label="La query" value={k} onChange={setK} options={[["no", "bike e rental"], ["si", "Con anche repair"]]} />
      <Scene h={274} label={k === "si" ? "Gli scontrini di Volta sono sei" : "Gli scontrini di Volta sono due"}>{(w) => B3.map((m, i) => { const l = slips(k, m), x = w * (i === 2 ? 0.76 : i ? 0.4 : 0.14), per = i === 2 ? 3 : 2, tone = ["#58a6ff", "#f59e0b", "#34d399"][i], bw = Math.min(100, w * 0.21), rw = Math.min(44, w * 0.115), st = rw + (w < 500 ? 3 : 8); return <g key={m}><Bike x={x} y={72} w={bw} color={tone} kind={["city", "mtb", "ebike"][i]} />{l.map((r, j) => <Receipt key={j} x={x - rw / 2 + ((j % per) - (Math.min(per, l.length) - 1) / 2) * st} y={88 + Math.floor(j / per) * 74} w={rw} h={60} day={`n. ${r[0]}`} text={String(+r[1])} tone={k === "si" && l.findIndex((q) => q[0] === r[0]) !== j ? C.bad : tone} />)}<Label x={x} y={258} bold color={l.length ? "#fff" : "#ffb4ae"}>{l.length ? `${l.reduce((s, r) => s + +r[1], 0)} €` : "sparita"}</Label></g>; })}</Scene>
      <Under>{k === "si" ? "Volta ha tre riparazioni, quindi ogni suo noleggio esce **tre volte**: con il bordo rosso le copie. Bernina, che non si è mai rotta, è sparita." : "Ogni noleggio una volta. Le riparazioni non c'entravano niente con l'incasso."}</Under>
    </>
  );
}

// ---- incasso al giorno: due conti diversi -----------------------------------------------------------------------------------------------------------------------------------
const P3 = rows(PERDAY, "SELECT days, paid FROM rental WHERE bike_id = 3 ORDER BY rental_id").map((r) => r.map(Number));
export const perDay = (k) => (k === "tot" ? P3.reduce((s, r) => s + r[1], 0) / P3.reduce((s, r) => s + r[0], 0) : P3.reduce((s, [d, p]) => s + p / d, 0) / P3.length);
function PerDay() {
  const [k, setK] = useState("tot"), tot = k === "tot";
  return (
    <>
      <Toggle label="Il conto" value={k} onChange={setK} options={[["tot", "sum(paid) / sum(days)"], ["med", "avg(paid / days)"]]} />
      <Scene h={236} label={`${perDay(k).toFixed(2)} euro al giorno`}>{(w) => { const s = Math.min(30, (w - 150) / 10); return P3.map(([d, p], i) => { const y = 10 + i * 75; return <g key={i}><Receipt x={14} y={y} w={52} h={60} day={`${d} g`} text={String(p)} tone={C.cache} />{Array.from({ length: d }, (_, j) => <rect key={j} x={82 + j * s} y={y + 17} width={s - 4} height={26} rx={3} fill={C.ok} fillOpacity={0.75} stroke="#0b0f16" />)}<Label x={92 + d * s} y={y + 35} anchor="start" bold color={tot ? "#aab4c1" : "#f6d98a"}>{`${p / d} €`}</Label></g>; }); }}</Scene>
      <Stats items={[[perDay("tot").toFixed(2), "270 diviso 12 giorni", tot ? C.ok : C.idle], [perDay("med").toFixed(2), "media di 35, 20 e 35", tot ? C.idle : C.cache]]} />
      <Under>{tot ? "Ogni **giorno** conta uno. Dieci giorni su dodici sono stati pagati 20 euro, e il risultato sta lì vicino." : "Ogni **noleggio** conta uno: quello da dieci giorni pesa come quelli da uno."}</Under>
    </>
  );
}

export const SCENES = { scontrini: Till, gonfiato: Inflated, giorni: PerDay };
export const CHECKS = [
  { name: "otto noleggi: 4, 3, 3 mucchi", got: () => Object.keys(HOW).map((k) => piles(k).length), want: [4, 3, 3] },
  { name: "l'incasso totale", got: () => one(RENTS, "SELECT SUM(paid) FROM rental"), want: 506 },
  { name: "il weekend: 6, 4, 4, 30", got: () => rows(OPEN, "SELECT COUNT(*), COUNT(paid), COUNT(DISTINCT rider_id), AVG(paid) FROM rental")[0].map(Number), want: [6, 4, 4, 30] },
  { name: "i valori: 5, 3, 2, 4", got: () => rows(VALS, "SELECT COUNT(*), COUNT(val), COUNT(DISTINCT val), AVG(val) FROM answer")[0].map(Number), want: [5, 3, 2, 4] },
  { name: "la tavola dei negozi", got: () => [...["rollup", "swap", "cube"].map(shopCount), como()], want: [11, 12, 15, 380] },
  { name: "la tavola della banca", got: () => ["rollup", "part", "cube"].map(bankCount), want: [8, 7, 11] },
  { name: "copie del join", got: () => B3.map((m) => [slips("no", m).length, slips("si", m).length].join()), want: ["2,2", "1,0", "2,6"] },
  { name: "al giorno", got: () => [perDay("tot"), perDay("med")], want: [22.5, 30] },
];
