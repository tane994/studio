// Le figure dei casi e delle soluzioni. I risultati li calcola il motore
import { useState } from "react";
import { C, Inline, Slider, Toggle } from "base";
import { Scene } from "kit";
import { run, show } from "sql";
import { NOTES, RENT, STOCK } from "./data.js";
import { Ranking, Register, Table, boardH, regH, tableW } from "./draw.jsx";

const Under = ({ children, h = "3.4em" }) => <p style={{ margin: "14px 0 0", minHeight: h }} aria-live="polite"><Inline text={children} /></p>;
export const rows = (db, sql) => { const o = run(db, sql); if (o.error) throw new Error(`${o.error.message}\n${sql}`); return o.results.at(-1).rows.map((r) => r.map((v) => (v === null ? null : show(v)))); };
export const one = (db, sql) => +rows(db, sql)[0][0];

// ---- la prima pagina: la bici del mese ---------------------------------------------------------------------------------------------------------------------------
const BY = "SELECT bike, COUNT(*) num FROM rental GROUP BY bike ORDER BY num DESC";
export const top = (n, ties) => rows(RENT, ties ? `${BY} FETCH FIRST ${n} ROWS WITH TIES` : `${BY}, bike LIMIT ${n}`).length;
function Prize() {
  const [n, setN] = useState(3), [k, setK] = useState(false), all = rows(RENT, `${BY}, bike`), m = top(n, k), last = all[n - 1][1], risk = !k && all[n] && all[n][1] === last;
  return (
    <>
      <Slider label="Quante bici in vetrina" value={n} show={String(n)} min={1} max={5} onChange={setN} />
      <Toggle label="A pari merito" value={k} onChange={setK} options={[[false, "limit"], [true, "with ties"]]} />
      <Scene h={boardH(5) + 18} label={`${m} bici in vetrina`}>{(w) => { const W = Math.min(330, w - 20); return <Ranking x={(w - W) / 2} y={8} w={W} title="noleggi di agosto" rows={all.map(([b, q], i) => [i + 1, b, q, risk && q === last ? "pari" : i < m ? "si" : "dopo"])} cut={m} />; }}</Scene>
      <Under>{risk ? "Adda e Bernina hanno lo stesso numero di noleggi, e il posto è uno. **Chi decide?**" : k && m > n ? `Ne hai chieste ${n}, ne escono ${m}: chi è alla pari con l'ultima entra anche lei.` : "Qui il taglio cade fra due numeri diversi, e nessuno può protestare."}</Under>
    </>
  );
}

// ---- le previsioni -----------------------------------------------------------------------------------------------------------------------------------------------
const T1 = ({ t, label }) => <Scene h={74 + t.data.length * 24} label={label}>{(w) => <Table x={(w - tableW(t.cols)) / 2} y={8} title={t.title} tone={t.tone} cols={t.cols} rows={t.data} />}</Scene>;
const RN = rows(RENT, "SELECT rental_id, bike, shop, day FROM rental ORDER BY 1");
export const Rentals = ({ ran }) => <><T1 label="I noleggi" t={{ title: "rental", tone: "#f59e0b", cols: [["rental_id", 9], ["bike", 8], ["shop", 6], ["day", 10]], data: RN }} />{ran && <Under h="0">Volta 4, Lario 3, Bernina 2, Adda 2, Grigna 1.</Under>}</>;
const ST = rows(STOCK, "SELECT shop, model, qty FROM stock");
export const Stock = ({ ran }) => <><T1 label="Il magazzino" t={{ title: "stock", tone: "#a78bfa", cols: [["shop", 6], ["model", 8], ["qty", 4]], data: ST }} />{ran && <Under h="0">La chiave è la coppia `shop`, `model`.</Under>}</>;
const us = rows(NOTES, "SELECT branch_id, cust_id, last_visited_on, visits FROM branch_usage"), nt = rows(NOTES, "SELECT note_id, branch_id, cust_id, note FROM branch_note");
export const Noted = ({ ran }) => <><Scene h={(w) => (w < 700 ? 280 : 160)} label="Le visite e i biglietti">{(w) => { const A = [["branch", 6], ["cust", 4], ["last_visited_on", 15], ["visits", 6]], B = [["note_id", 7], ["branch", 6], ["cust", 4], ["note", 17]], small = w < 700, a = tableW(A), b = tableW(B); return <><Table x={small ? (w - a) / 2 : (w - a - b - 24) / 2} y={8} title="branch_usage" tone="#58a6ff" cols={A} rows={us} /><Table x={small ? (w - b) / 2 : (w - a - b - 24) / 2 + a + 24} y={small ? 140 : 8} title="branch_note" tone="#f472b6" cols={B} rows={nt} /></>; }}</Scene>{ran && <Under h="0">`branch_note` punta a `branch_usage`, con `ON DELETE CASCADE`.</Under>}</>;

// ---- tre arrivi, una coppia già presente --------------------------------------------------------------------------------------------------------------------------
export const DELIVER = "INSERT INTO stock (shop, model, qty)\nVALUES ('Lecco', 'Lario', 3), ('Como', 'Volta', 2)\nON CONFLICT (shop, model)\nDO UPDATE SET qty = stock.qty + excluded.qty;";
function Delivery() {
  const [k, setK] = useState("dopo"), l = rows(STOCK, k === "dopo" ? `${DELIVER} SELECT shop, model, qty FROM stock` : "SELECT shop, model, qty FROM stock");
  return (
    <>
      <Toggle label="La consegna" value={k} onChange={setK} options={[["prima", "prima"], ["dopo", "dopo"]]} />
      <Scene h={regH(4) + 26} label={`${l.length} righe`}>{(w) => { const W = Math.min(360, w - 20); return <Register x={(w - W) / 2} y={10} w={W} title="stock" cols={["shop", "model", "qty"]} n={4} rows={l.map((r, i) => [r, k === "dopo" ? (i === 0 ? "cambia" : i === 3 ? "nuova" : null) : null])} />; }}</Scene>
      <Under>{k === "dopo" ? "Due righe nella consegna: una ha trovato il suo posto e **si è sommata**, l'altra è entrata nuova." : "Tre righe. Per Lecco e Lario ce n'è già una."}</Under>
    </>
  );
}

export const SCENES = { vetrina: Prize, consegna: Delivery };
export const CHECKS = [
  { name: "tre bici, con e senza pari merito", got: () => [top(3, false), top(3, true), top(2, true)], want: [3, 4, 2] },
  { name: "la consegna", got: () => rows(STOCK, `${DELIVER} SELECT shop, model, qty FROM stock`).map((r) => r.join(" ")), want: ["Lecco Lario 7", "Como Lario 1", "Lecco Volta 2", "Como Volta 2"] },
];
