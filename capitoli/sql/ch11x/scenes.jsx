// Le figure dei casi e delle soluzioni. I risultati li calcola il motore
import { useState } from "react";
import { C, Inline, Stats, Toggle } from "base";
import { Label, Scene } from "kit";
import { run, show } from "sql";
import { BRANCHES, FLEET, MIXED, SALDI, STARS } from "./data.js";
import { Abacus, Bike, Blank, PriceTag, Table, tableW } from "./draw.jsx";

const Under = ({ children, h = "3.4em" }) => <p style={{ margin: "14px 0 0", minHeight: h }} aria-live="polite"><Inline text={children} /></p>;
export const rows = (db, sql) => { const o = run(db, sql); if (o.error) throw new Error(`${o.error.message}\n${sql}`); return o.results.at(-1).rows.map((r) => r.map((v) => (v === null ? null : show(v)))); };
export const one = (db, sql) => +rows(db, sql)[0][0];

// ---- la prima pagina: i cartellini -------------------------------------------------------------------------------------------------------------------------
const TAGS = "SELECT model, kind, price, CASE WHEN price IS NULL THEN 'chiedi' WHEN price >= 30 THEN 'alta' WHEN price >= 15 THEN 'media' ELSE 'bassa' END FROM bike ORDER BY bike_id";
export const tags = () => rows(FLEET, TAGS).map((r) => r[3]).join(" ");
const TN = { chiedi: C.bad, alta: C.server, media: C.client, bassa: C.ok };
function Window_() {
  const [k, setK] = useState("price"), R = rows(FLEET, TAGS);
  return (
    <>
      <Toggle label="Sul cartellino" value={k} onChange={setK} options={[["price", "la colonna price"], ["case", "un case"]]} />
      <Scene h={(w) => (w < 560 ? 470 : 176)} label={k === "price" ? "Quattro prezzi e un vuoto" : tags()}>{(w) => { const per = w < 560 ? 2 : 5, s = w / per; return R.map(([m, kind, p, t], i) => { const y = Math.floor(i / per) * 158, x = i === 4 && per === 2 ? w / 2 : s * (i % per + 0.5); return <g key={m}><Bike x={x} y={y + 78} w={94} kind={kind} /><Label x={x} y={y + 98} bold color="#fff">{m}</Label>{k === "price" && p === null ? <Blank x={x - 30} y={y + 116} w={60} h={28} hot /> : <PriceTag x={x} y={y + 118} w={76} text={k === "price" ? p : t} tone={k === "price" ? "#8b98a8" : TN[t]} />}</g>; }); }}</Scene>
      <Under>{k === "price" ? "Quello che c'è nella tabella: quattro numeri, e **un buco** su Grigna." : "La stessa tabella, con una parola al posto del numero. E Grigna ha qualcosa da dire."}</Under>
    </>
  );
}

// ---- le previsioni -----------------------------------------------------------------------------------------------------------------------------------------
const T1 = ({ t, label }) => <Scene h={74 + t.data.length * 24} label={label}>{(w) => <Table x={(w - tableW(t.cols)) / 2} y={8} title={t.title} tone={t.tone} cols={t.cols} rows={t.data} tint={t.tint} />}</Scene>;
const all = (db, t, cols) => rows(db, `SELECT ${cols} FROM ${t} ORDER BY 1`);
const FL = all(FLEET, "bike", "bike_id, model, kind, price");
export const Fleet = ({ ran }) => <><T1 label="Le bici" t={{ title: "bike", tone: "#34d399", cols: [["bike_id", 7], ["model", 8], ["kind", 5], ["price", 6]], data: FL, tint: ran ? (i) => (FL[i][3] === null ? C.bad : null) : undefined }} />{ran && <Under h="0">In rosso Grigna: con un prezzo `null` nessun confronto è vero.</Under>}</>;
const ST = all(STARS, "rental", "rental_id, kind, stars");
export const Stars = ({ ran }) => <><T1 label="I voti dei clienti" t={{ title: "rental", tone: "#f59e0b", cols: [["rental_id", 9], ["kind", 5], ["stars", 5]], data: ST, tint: ran ? (i) => (ST[i][1] === "ebike" ? C.ok : null) : undefined }} />{ran && <Under h="0">In verde le elettriche: tre noleggi, due voti.</Under>}</>;
const SA = all(SALDI, "account", "account_id, product_cd, avail_balance");
export const Saldi = ({ ran }) => <><T1 label="I conti" t={{ title: "account", tone: "#a78bfa", cols: [["account_id", 10], ["product_cd", 10], ["avail_balance", 13]], data: SA, tint: ran ? (i) => (SA[i][2] === null ? C.bad : null) : undefined }} />{ran && <Under h="0">In rosso il conto 30, aperto e mai usato.</Under>}</>;
const MX = all(MIXED, "account", "account_id, product_cd, avail_balance");
export const Mixed = ({ ran }) => <><T1 label="I conti" t={{ title: "account", tone: "#a78bfa", cols: [["account_id", 10], ["product_cd", 10], ["avail_balance", 13]], data: MX, tint: ran ? (i) => (MX[i][1] === "CHK" ? C.ok : null) : undefined }} />{ran && <Under h="0">In verde i conti `CHK`: tre conti, due saldi.</Under>}</>;

// ---- quattro fili -----------------------------------------------------------------------------------------------------------------------------------------------
const WIRES = (f) => `SELECT ${[1, 2, 3, 4].map((b) => `${f}(CASE WHEN open_branch_id = ${b} THEN 1 ELSE 0 END)`).join(", ")} FROM account`;
export const wires = (f) => rows(BRANCHES, WIRES(f))[0].map(Number);
function Wires() {
  const [f, setF] = useState("SUM"), n = wires(f);
  return (
    <>
      <Toggle label="Sette conti, quattro somme" value={f} onChange={setF} options={[["SUM", "sum, else 0"], ["COUNT", "count, else 0"]]} />
      <Scene h={226} label={n.join(", ")}>{(w) => { const W = Math.min(380, w - 30); return <Abacus x={(w - W) / 2} y={6} w={W} items={n.map((v, i) => [`branch_${i + 1}`, v])} />; }}</Scene>
      <Stats items={[[n.reduce((a, b) => a + b, 0), "palline in tutto", f === "SUM" ? C.ok : C.bad], [7, "conti", C.client]]} />
      <Under>{f === "SUM" ? "Ogni conto lascia una pallina sola, sul filo della sua filiale." : "`COUNT` mette una pallina anche per gli zeri: ogni conto finisce **su tutti i fili**."}</Under>
    </>
  );
}

export const SCENES = { cartellini: Window_, fili: Wires };
export const CHECKS = [
  { name: "i cartellini", got: tags, want: "bassa media alta chiedi media" },
  { name: "i fili, sum e count", got: () => [wires("SUM").join(" "), wires("COUNT").join(" ")], want: ["2 4 1 0", "7 7 7 7"] },
];
