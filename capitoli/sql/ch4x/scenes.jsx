// Le figure dei casi e delle soluzioni. I risultati li calcola il motore
import { useState } from "react";
import { C, Code, Inline, Toggle } from "base";
import { Glow, Label, Scene } from "kit";
import { run } from "sql";
import { LOCKERS, RIDERS, SHOP } from "./data.js";
import { Bike, Locker, Rack } from "./draw.jsx";
import { Pass, Verdict } from "../ch4/draw.jsx";

const Ground = ({ w, H, y }) => <><rect x={0} y={y} width={w} height={H - y} fill="url(#k-floor)" /><line x1={0} x2={w} y1={y} y2={y} stroke="#ffffff14" /></>;
const Under = ({ children, h = "3.4em" }) => <p style={{ margin: "14px 0 0", minHeight: h }} aria-live="polite"><Inline text={children} /></p>;
const ids = (db, sql) => run(db, sql).results[0].rows.map((r) => r[0]);

// ---- la prima pagina: sette bici, quattro modi di sceglierle ---------------------------------------------------------------------------------
const PICK = {
  intervallo: ["Un intervallo", "daily_price BETWEEN 20 AND 35", "Fra due prezzi. Sembra la più facile, e ha due modi di sbagliare: li trovi in [una fascia di prezzo vuota](#fascia-di-prezzo)."],
  lista: ["Una lista", "kind IN ('city', 'mtb')", "Certi tipi e basta. La lista può anche [scriverla un'altra tabella](#incassi-elettriche)."],
  forma: ["Una forma", "model LIKE 'B%'", "Solo un pezzo del nome. Serve quando [la firma non si legge](#firma)."],
  manca: ["Un valore che manca", "serviced_on IS NULL", "Le bici mai revisionate. È il gruppo da cui arrivano [più guai](#revisione), e tutti silenziosi."],
};
const TINT = { city: "#3f9bd8", mtb: "#d9643a", ebike: "#34a37a" };
export const picked = (k) => ids(SHOP, `SELECT bike_id FROM bike WHERE ${PICK[k][1]} ORDER BY bike_id`);
function Shop() {
  const [k, setK] = useState("lista"), on = picked(k), all = SHOP.bike.rows;
  return (
    <>
      <Toggle label="Come scegli" value={k} onChange={setK} options={Object.entries(PICK).map(([x, v]) => [x, v[0]])} />
      <Scene h={(w) => (w < 740 ? 340 : 250)} label={`Sette biciclette. Restano: ${all.filter((r) => on.includes(r[0])).map((r) => r[1]).join(", ")}`}>
        {(w, _, H) => { const s = w < 740, rowsN = s ? [4, 3] : [7], floor = (r) => (s ? 132 + r * 154 : H - 60); let i = -1; return <>{rowsN.map((n, r) => <g key={r}><Ground w={w} H={floor(r) + 44} y={floor(r)} /><Rack x={w / 2} y={floor(r)} w={w - 16} />{Array.from({ length: n }, (_, c) => { i++; const b = all[i], x = (w / n) * (c + 0.5), ok = on.includes(b[0]); return <g key={b[0]}>{ok && <Glow x={x} y={floor(r) - 34} r={60} color={C.ok} opacity={0.45} />}<Bike x={x} y={floor(r)} w={Math.min(118, w / n - 8)} kind={b[2]} color={TINT[b[2]]} dim={!ok} /><Label x={x} y={floor(r) + 24} bold={ok} color={ok ? "#fff" : "#7d8896"}>{b[1]}</Label></g>; })}</g>)}</>; }}
      </Scene>
      <Code lang="sql" text={`WHERE ${PICK[k][1]}`} label="La condizione" />
      <Under>{PICK[k][2]}</Under>
    </>
  );
}

// ---- gli armadietti in fila, come testi e come numeri ---------------------------------------------------------------------------------------------
export const inRow = (as) => { const l = LOCKERS.locker.rows.map((r) => r[0]); return [...l].sort((a, b) => (as === "testo" ? (a < b ? -1 : 1) : parseInt(a) - parseInt(b) || (a < b ? -1 : 1))); };
function Lockers() {
  const [as, setAs] = useState("testo"), list = inRow(as), on = (c) => (as === "testo" ? c >= "10" && c <= "20" : /^\d+$/.test(c) && +c >= 10 && +c <= 20), n = list.filter(on).length;
  return (
    <>
      <Toggle label="In fila come" value={as} onChange={setAs} options={[["testo", "Testi", "come li vede il server"], ["numero", "Numeri", "come li vede Marta"]]} />
      <Scene h={(w) => (w < 560 ? 262 : 150)} label={`Fra 10 e 20: ${list.filter(on).join(", ")}`}>{(w) => { const per = w < 560 ? 4 : 8, gap = w / per; return list.map((c, i) => <Locker key={c} x={gap * ((i % per) + 0.5)} y={124 + Math.floor(i / per) * 118} w={Math.min(62, gap - 12)} code={c} on={on(c)} dim={!on(c)} />); }}</Scene>
      <Under>{as === "testo" ? `**${n} armadietti.** Il 2 e il 100 stanno davvero fra «10» e «20», come *casa* sta fra *ba* e *da*. Il 9 invece comincia con un carattere più alto.` : `**${n} armadietti.** Questa è la fila che voleva Marta. Il 20b non è un numero: se un giorno la colonna diventa numerica, bisogna decidere che fare con lui.`}</Under>
    </>
  );
}

// ---- i clienti e la città che manca ------------------------------------------------------------------------------------------------------------------
const TOWN = { solo: ["Solo <>", "city <> 'Lecco'"], anche: ["Anche chi non l'ha scritta", "city <> 'Lecco' OR city IS NULL"] };
export const invited = (k) => ids(RIDERS, `SELECT lname FROM rider WHERE ${TOWN[k][1]} ORDER BY rider_id`);
function Towns() {
  const [k, setK] = useState("solo"), [who, setWho] = useState(3), all = RIDERS.rider.rows, got = invited(k), r = all[who], v = r[2] === null ? (k === "solo" ? null : true) : r[2] !== "Lecco";
  return (
    <>
      <Toggle label="La condizione" value={k} onChange={setK} options={Object.entries(TOWN).map(([x, t]) => [x, t[0]])} />
      <Scene h={(w) => (w < 620 ? 330 : 176)} label={`${got.length} clienti ricevono il volantino`}>{(w) => { const s = w < 620, per = s ? 2 : 4, area = s ? w : w - 300, gap = area / per; return <>{all.map((x, i) => { const ok = got.includes(x[1]); return <g key={x[0]}>{i === who && <rect x={gap * ((i % per) + 0.5) - Math.min(75, gap / 2 - 5) - 4} y={14 + Math.floor(i / per) * 54} width={Math.min(150, gap - 10) + 8} height={48} rx={7} fill="none" stroke={C.cache} strokeWidth={2} />}<Pass x={gap * ((i % per) + 0.5)} y={38 + Math.floor(i / per) * 54} w={Math.min(150, gap - 10)} h={40} text={x[1]} sub={x[2] ?? "null"} color={ok ? C.ok : C.idle} on={ok} dim={!ok && i !== who} choose={() => setWho(i)} /></g>; })}<Verdict x={s ? w / 2 : w - 142} y={s ? 280 : 88} w={260} v={v} /></>; }}</Scene>
      <Toggle label="Il cliente" value={who} onChange={setWho} options={all.map((x, i) => [i, x[1]])} />
      <Under>{r[2] === null ? (k === "solo" ? `**${r[1]}** non ha scritto la città. Null è diverso da Lecco? Non si sa, quindi resta fuori.` : `**${r[1]}** non ha scritto la città. La prima condizione non lo sa, ma la seconda è vera, e con \`or\` ne basta una.`) : r[2] === "Lecco" ? `**${r[1]}** è di Lecco: escluso, come deve essere.` : `**${r[1]}** è di ${r[2]}: passa.`}</Under>
    </>
  );
}

export const SCENES = { rastrelliera: Shop, armadietti: Lockers, citta: Towns };
export const CHECKS = [
  { name: "le bici della prima pagina", got: () => Object.keys(PICK).map((k) => picked(k).length), want: [3, 4, 3, 2] },
  { name: "armadietti fra 10 e 20, come testi", got: () => ids(LOCKERS, "SELECT code FROM locker WHERE code BETWEEN '10' AND '20'").length, want: inRow("testo").filter((c) => c >= "10" && c <= "20").length },
  { name: "volantini: due, poi quattro", got: () => [invited("solo").length, invited("anche").length], want: [2, 4] },
];
