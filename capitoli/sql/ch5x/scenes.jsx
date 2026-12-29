// Le figure dei casi e delle soluzioni. I risultati li calcola il motore
import { useState } from "react";
import { C, Code, Inline, Toggle } from "base";
import { Label, Scene } from "kit";
import { Pin } from "objects";
import { run } from "sql";
import { BANDS, FRIENDS, TRIPS } from "./data.js";
import { Bike, Store } from "./draw.jsx";
import { Grid, Limit, NameTag, Ruler, grid } from "../ch5/draw.jsx";

const Under = ({ children, h = "3.4em" }) => <p style={{ margin: "14px 0 0", minHeight: h }} aria-live="polite"><Inline text={children} /></p>;
const rows = (db, sql) => run(db, sql).results[0].rows;

// ---- la prima pagina: tre negozi, e le bici che partono da uno e tornano in un altro -------------------------------------------------------------
const WAY = `SELECT t.rental_id, o.city, b.city\nFROM rental t INNER JOIN shop o\n  ON t.out_shop_id = o.shop_id\n  INNER JOIN shop b\n  ON t.back_shop_id = b.shop_id\nWHERE t.rental_id = `;
export const way = (n) => rows(TRIPS, WAY + n)[0];
function Shops() {
  const [n, setN] = useState(1), [, from, to] = way(n), city = TRIPS.shop.rows.map((r) => r[1]), i = city.indexOf(from), j = city.indexOf(to), same = i === j;
  return (
    <>
      <Toggle label="Il noleggio" value={n} onChange={setN} options={[1, 2, 3, 5].map((v) => [v, `n. ${v}`])} />
      <Scene h={(w) => (w < 620 ? 396 : 268)} label={`Il noleggio ${n} parte da ${from} e torna a ${to}`}>
        {(w, _, H) => { const s = w < 620, X = (k) => (s ? [w * 0.25, w * 0.75, w * 0.5][k] : w * (0.18 + 0.32 * k)), Y = (k) => (s ? [150, 150, 360][k] : 176), sw = s ? 128 : 160; const [ax, ay, bx, by] = [X(i), Y(i), X(j), Y(j)], flat = ay === by, d = same ? "" : flat ? `M${ax} ${ay + 12}C${ax} ${ay + 52} ${bx} ${by + 52} ${bx} ${by + 16}` : `M${ax} ${ay + (ay < by ? 10 : -124)}L${bx} ${by + (ay < by ? -126 : 16)}`;
          return <><rect y={s ? 0 : 176} width={w} height={H} fill="url(#k-floor)" opacity={s ? 0 : 1} />
            {city.map((c, k) => <g key={c}><Store x={X(k)} y={Y(k)} w={sw} name={c} mark={k === i ? C.ok : k === j ? C.client : null} on={k === i || k === j} /></g>)}
            {!same && <><path d={d} stroke="#0b0f16" strokeWidth={8} fill="none" /><path key={n} d={d} stroke={C.ok} strokeWidth={3} strokeDasharray="8 6" fill="none" /></>}
            <Bike x={same ? ax + 4 : flat ? (ax + bx) / 2 : (ax + bx) / 2 + (s ? (bx > ax ? -78 : 78) : 0)} y={same ? ay + (s ? 34 : 58) : flat ? ay + (s ? 72 : 76) : (ay + by) / 2 - (s ? 26 : 0)} w={s ? 74 : 92} kind="ebike" color="#34a37a" />
            <NameTag x={ax - sw / 2 + 6} y={ay - 128} text="o" color={C.ok} /><NameTag x={bx + sw / 2 - 40} y={by - 128} text="b" color={C.client} /></>; }}
      </Scene>
      <Under>{same ? `Parte da **${from}** e torna a **${from}**. I due nomi sono uguali, ma sono due ricerche: una con \`out_shop_id\`, una con \`back_shop_id\`.` : `Parte da **${from}** e torna a **${to}**. Due negozi sulla stessa riga, e una tabella \`shop\` sola: ne parla [Lecco, Lecco](#due-negozi).`}</Under>
    </>
  );
}

// ---- la tariffa: ogni noleggio cade in una fascia, l'ultima non ha una fine ---------------------------------------------------------------------------
const TAR = { due: ["Con between", "t.days BETWEEN f.min_days AND f.max_days"], tre: ["Con il null previsto", "t.days >= f.min_days\n  AND (t.days <= f.max_days OR f.max_days IS NULL)"] };
export const inBand = (k) => rows(BANDS, `SELECT t.rental_id, f.name FROM rental t INNER JOIN tariff f ON ${TAR[k][1]} ORDER BY t.rental_id`);
function Bands() {
  const [k, setK] = useState("due"), got = Object.fromEntries(inBand(k)), tone = { breve: C.client, media: C.server, lunga: C.cache }, days = BANDS.rental.rows.map((r) => [r[0], r[1]]);
  return (
    <>
      <Toggle label="La condizione" value={k} onChange={setK} options={Object.entries(TAR).map(([x, v]) => [x, v[0]])} />
      <Scene h={206} label={`${Object.keys(got).length} noleggi su 6 hanno una tariffa`}>{(w) => { const x0 = 32, x1 = w - 34, X = (d) => x0 + ((x1 - x0) * (d - 0.5)) / 11, open = k === "tre"; return <>
        {BANDS.tariff.rows.map(([name, a, b]) => { const l = X(a) - 9, r = b === null ? x1 + 10 : X(b) + 9, live = b !== null || open; return <g key={name}><rect x={l} y={48} width={r - l} height={108} fill={tone[name]} opacity={live ? 0.17 : 0.05} /><Limit x={l} y={156} h={108} closed color={live ? tone[name] : "#59636f"} />{b !== null && <Limit x={r} y={156} h={108} side={-1} closed color={tone[name]} />}<Label x={(l + r) / 2} y={26} bold color={live ? "#fff" : "#7d8896"}>{name}</Label>{b === null && <Label x={(l + r) / 2} y={76} color={live ? "#fff" : "#f8a5a0"}>{live ? "senza fine" : "fine: null"}</Label>}</g>; })}
        <Ruler x0={x0} x1={x1} y={156} marks={Array.from({ length: 11 }, (_, i) => [X(i + 1), String(i + 1)])} />
        {days.map(([id, d]) => <g key={id}><Pin x={X(d)} y={142} r={8} color={got[id] ? tone[got[id]] : C.bad} /></g>)}</>; }}</Scene>
      <Code lang="sql" text={`FROM rental t INNER JOIN tariff f\n  ON ${TAR[k][1]}`} label="La condizione" />
      <Under>{k === "due" ? "Il 7 e il 10 sono rossi: `days <= null` non è mai vero, e un inner join quelle righe **le butta via in silenzio**." : "Sei noleggi, sei tariffe. Il null adesso vuol dire quello che voleva dire chi l'ha scritto: **nessun limite**."}</Under>
    </>
  );
}

// ---- le coppie della stessa città ---------------------------------------------------------------------------------------------------------------------
const PAIR = { citta: ["Solo la città", "a.city = b.city"], diversi: ["E numeri diversi", "a.city = b.city\n  AND a.rider_id <> b.rider_id"], minore: ["E il primo minore", "a.city = b.city\n  AND a.rider_id < b.rider_id"] };
export const pairs = (k) => rows(FRIENDS, `SELECT a.rider_id, b.rider_id FROM rider a INNER JOIN rider b ON ${PAIR[k][1]}`).map((r) => r.join("-"));
function Pairs() {
  const [k, setK] = useState("citta"), all = FRIENDS.rider.rows, got = pairs(k), on = (r, c) => got.includes(`${all[r][0]}-${all[c][0]}`);
  return (
    <>
      <Toggle label="La condizione" value={k} onChange={setK} options={Object.entries(PAIR).map(([x, v]) => [x, v[0]])} />
      <Scene h={262} label={`${got.length} righe`}>{(w) => { const left = 78, cw = Math.min(62, (w - left - 16) / 6); return <Grid at={grid({ x: (w - left - cw * 6) / 2, y: 8, cw, ch: 36, left, rows: all.map((r) => r[1]), cols: all.map((r) => r[0]) })} on={on} color={k === "minore" ? C.ok : C.cache} />; }}</Scene>
      <Code lang="sql" text={`FROM rider a INNER JOIN rider b\n  ON ${PAIR[k][1]}`} label="La condizione" />
      <Under>{{ citta: `**${got.length} righe.** Ognuno abita nella stessa città di sé stesso: la diagonale è piena.`, diversi: `**${got.length} righe.** La diagonale è vuota, ma Rossi con Moretti c'è due volte, una per verso.`, minore: `**${got.length} righe**, una per coppia. Weber è l'unico di Vienna, e resta da solo.` }[k]}</Under>
    </>
  );
}

export const SCENES = { negozi: Shops, fasce: Bands, coppie: Pairs };
export const CHECKS = [
  { name: "i giri dei noleggi", got: () => [1, 2, 3, 5].map((n) => way(n).slice(1).join(">")), want: ["Lecco>Como", "Como>Como", "Bergamo>Lecco", "Lecco>Bergamo"] },
  { name: "le fasce: quattro, poi sei", got: () => [inBand("due").length, inBand("tre").length], want: [4, 6] },
  { name: "le coppie: 14, 8, 4", got: () => ["citta", "diversi", "minore"].map((k) => pairs(k).length), want: [14, 8, 4] },
];
