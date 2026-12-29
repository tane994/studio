// Le figure dei casi e delle soluzioni. I risultati li calcola il motore, non sono scritti a mano
import { useState } from "react";
import { C, Code, Inline, Toggle } from "base";
import { Glow, Label, Scene } from "kit";
import { Counter, Person } from "objects";
import { run } from "sql";
import { Paper, headed } from "kinds";
const Tick = ({ checked, onChange, children }) => <label className="tick"><input type="checkbox" checked={checked} onChange={onChange} />{children}</label>;
import { INK, PAID, RENTALS } from "./data.js";
import { Bike, HireSign, Pile, Rack, Receipt } from "./draw.jsx";

const Ground = ({ w, H, y }) => <><rect x={0} y={y} width={w} height={H - y} fill="url(#k-floor)" /><line x1={0} x2={w} y1={y} y2={y} stroke="#ffffff14" /></>;
const rows = (sql) => run(RENTALS, sql).results[0].rows;

// ---- la prima pagina ---------------------------------------------------------------------------------------------------------
const PLACE = {
  banca: ["La banca del libro", "Un pezzo delle tabelle che conosci, con gli stessi valori. Si [premia chi è lì da più tempo](#anzianita), si cerca [chi ha aperto un conto](#chi-l-ha-aperto), e si scrive [ai clienti buoni](#tutto-insieme)."],
  bici: ["Un noleggio di biciclette", "Marta ha sette bici, tante richieste e un collega che scrive query di fretta. C'è [un incasso che non torna](#incasso), un ordine che [da ieri è strano](#colonna-nuova), e [un gruppo in arrivo sabato](#bici-per-sabato)."],
};
function Places() {
  const [on, setOn] = useState("bici");
  return (
    <>
      <Scene h={(w) => (w < 740 ? 420 : 262)} label={`Lo sportello di una banca, e un noleggio con tre biciclette. In evidenza: ${PLACE[on][0]}`}>
        {(w, _, H) => {
          const s = w < 740, G1 = s ? 186 : H - 24, G2 = H - 24, W = s ? w : w / 2, ox = s ? 0 : w / 2, a = W / 2, b = ox + W / 2, dim = (id) => (on === id ? 1 : 0.42), bw = s ? 104 : 124;
          return (
            <>
              {s && <Ground w={w} H={G1 + 24} y={G1} />}<Ground w={w} H={H} y={G2} />
              {on === "banca" ? <Glow x={a} y={G1 - 90} r={210} color={C.server} opacity={0.34} /> : <Glow x={b} y={G2 - 80} r={210} color={C.ok} opacity={0.3} />}
              <g opacity={dim("banca")}><Person x={a - 58} y={G1 - 22} h={134} half shirt="#7c5cc4" armL={26} armR={30} /><Person x={a + 58} y={G1 - 22} h={128} half long hair="#8a4b21" shirt="#3f7fbf" armL={30} armR={26} /><Counter x={a} y={G1} w={Math.min(270, W - 30)} h={66} />{[5, 11, 3].map((n, i) => <Pile key={i} x={a - 40 + i * 40} y={G1 - 68} n={n} w={26} />)}</g>
              <g opacity={dim("bici")}><Rack x={b + 26} y={G2} w={Math.min(W - 110, 380)} /><HireSign x={ox + (s ? 62 : 74)} y={G2} h={s ? 170 : 176} /><Bike x={b - (s ? 46 : 62)} y={G2} w={bw} color="#3f9bd8" kind="city" /><Bike x={b + (s ? 50 : 62)} y={G2} w={bw} color="#d9643a" kind="mtb" />{W > 480 && <Bike x={b + 186} y={G2} w={bw} color="#34a37a" kind="ebike" />}</g>
              <rect width={W} height={s ? G1 + 20 : H} fill="#fff" fillOpacity={0} style={{ cursor: "pointer" }} onClick={() => setOn("banca")} /><rect x={ox} y={s ? G1 + 20 : 0} width={W} height={H} fill="#fff" fillOpacity={0} style={{ cursor: "pointer" }} onClick={() => setOn("bici")} />
            </>
          );
        }}
      </Scene>
      <div className="controls" style={{ margin: "14px 0" }} role="group" aria-label="Quale mondo guardare">{Object.entries(PLACE).map(([id, [name]]) => <button key={id} className="btn" aria-pressed={on === id} onClick={() => setOn(id)}>{name}</button>)}</div>
      <p style={{ minHeight: "4.9em", margin: 0 }} aria-live="polite"><Inline text={PLACE[on][1]} /></p>
    </>
  );
}

// ---- le stesse condizioni, raggruppate in due modi -----------------------------------------------------------------------------
const VERS = {
  server: ["Come la legge il server", "status = 'open'\n  OR (days >= 5 AND paid > 100)", "Le parentesi qui sono quelle che il server ci mette da solo. Il 3 e il 4 passano perché sono aperti: nessuno guarda quanto è stato pagato."],
  marta: ["Come la voleva Marta", "(status = 'open' OR days >= 5)\n  AND paid > 100", "Il prezzo sta fuori dalle parentesi, quindi vale per tutti."],
};
export const passing = (v) => rows(`SELECT rental_id FROM rental WHERE ${VERS[v][1]} ORDER BY rental_id`).map((r) => r[0]);
function Groups() {
  const [v, setV] = useState("server"), ids = passing(v), all = PAID.rental.rows, idx = [...all.keys()];
  return (
    <>
      <Toggle label="La versione" value={v} onChange={setV} options={Object.entries(VERS).map(([k, [name]]) => [k, name])} />
      <Code lang="sql" text={`SELECT rental_id, days, paid, status\nFROM rental\nWHERE ${VERS[v][1]};`} on={[2, 3]} label="La condizione" />
      <div className="tables"><Paper name="rental" tone={INK.rental} cols={headed(PAID.rental)} rows={all} marks={{ on: new Set(idx.filter((i) => ids.includes(all[i][0]))), off: new Set(idx.filter((i) => !ids.includes(all[i][0]))) }} /></div>
      <p style={{ margin: "14px 0 0", minHeight: "3.4em" }} aria-live="polite"><Inline text={VERS[v][2]} /></p>
    </>
  );
}

// ---- gli scontrini che distinct confonde ------------------------------------------------------------------------------------------
const num = (v) => (typeof v === "object" ? Number(v.n) / 10 ** v.s : Number(v));
const euro = (n) => n.toFixed(2);
export const till = (withId, distinct = true) => rows(`SELECT ${distinct ? "DISTINCT " : ""}${withId ? "rental_id, " : ""}start_date, paid FROM rental`);
export const total = (withId, distinct) => euro(till(withId, distinct).reduce((a, r) => a + num(r.at(-1)), 0));
function Receipts() {
  const [dist, setDist] = useState(true), [id, setId] = useState(false), all = RENTALS.rental.rows, left = till(id, dist).length;
  const seen = new Set(), items = all.map((r) => { const k = `${r[2]}|${num(r[4])}`, twin = seen.has(k); seen.add(k); return { n: r[0], d: `${+String(r[2]).slice(8)} giugno`, p: euro(num(r[4])), pair: r[0] === 1 || r[0] === 4, gone: dist && !id && twin }; });
  return (
    <>
      <div className="controls"><Tick checked={dist} onChange={() => setDist(!dist)}>DISTINCT</Tick><Tick checked={id} onChange={() => setId(!id)}>Mostra anche rental_id</Tick></div>
      <Scene h={(w) => (w < 480 ? 304 : w < 760 ? 214 : 122)} label={`${left} scontrini su ${all.length}, per ${total(id, dist)} euro`}>
        {(w) => { const per = w < 480 ? 3 : w < 760 ? 4 : 7, gap = w / per; return items.map((r, i) => { const x = gap * ((i % per) + 0.5), y = 54 + Math.floor(i / per) * 94; return <Receipt key={i} x={x} y={y} w={Math.min(96, gap - 14)} h={id ? 74 : 54} head={id ? `n. ${r.n}` : null} lines={[r.d, r.p]} hot={r.pair && !r.gone} gone={r.gone} />; }); }}
      </Scene>
      <p style={{ margin: "14px 0 0", minHeight: "3.4em" }} aria-live="polite"><Inline text={`**${left} righe, ${total(id, dist)} euro.** ${dist ? (id ? "Con la chiave dentro nessuna riga è uguale a un'altra: `DISTINCT` non toglie niente." : "Il noleggio 4 sembra il noleggio 1 scritto due volte, e sparisce con i suoi 40 euro.") : "Ogni noleggio ha la sua riga."}`} /></p>
    </>
  );
}

// ---- incasso, o incasso al giorno ----------------------------------------------------------------------------------------------------
export const ranking = (by) => rows(`SELECT rental_id, days, paid, paid / days FROM rental ORDER BY ${by} DESC, rental_id`).map((r) => ({ id: r[0], days: r[1], paid: num(r[2]), day: num(r[3]) }));
function Yield() {
  const [by, setBy] = useState("paid / days"), list = ranking(by), day = by !== "paid", top = Math.max(...list.map((r) => (day ? r.day : r.paid)));
  return (
    <>
      <Toggle label="In fila per" value={by} onChange={setBy} options={[["paid", "paid", "l'incasso"], ["paid / days", "paid / days", "al giorno"]]} />
      <Scene h={218} label={`Dal primo: ${list.map((r) => `noleggio ${r.id}, ${day ? r.day : r.paid} euro`).join("; ")}`}>
        {(w, _, H) => { const gap = w / list.length, y = H - 50; return <><Ground w={w} H={H} y={y} />{list.map((r, i) => { const x = gap * (i + 0.5), v = day ? r.day : r.paid, n = Math.max(1, (v / top) * 25), hot = r.id === 6; return <g key={r.id}><Pile x={x} y={y} n={n} w={Math.min(38, gap - 10)} hot={hot} /><Label x={x} y={y - n * 5 - 16} bold mono color="#fff">{v}</Label><Label x={x} y={y + 21} mono bold={hot} color={hot ? C.cache : undefined}>{r.id}</Label></g>; })}<Label x={w / 2} y={H - 7} color="#9aa5b1">il numero del noleggio</Label></>; }}
      </Scene>
      <p style={{ margin: "14px 0 0" }} aria-live="polite"><Inline text={day ? "Il 6 ha incassato 126 euro in sette giorni, cioè 18 al giorno: è quinto." : "Il 6 è secondo, con 126 euro. Non si vede che ci ha messo sette giorni."} /></p>
    </>
  );
}

export const SCENES = { posti: Places, gruppi: Groups, scontrini: Receipts, resa: Yield };
export const CHECKS = [
  { name: "la query del collega: 2, 3, 4, 6", got: () => passing("server"), want: [2, 3, 4, 6] },
  { name: "quella di Marta: 2 e 6", got: () => passing("marta"), want: [2, 6] },
  { name: "distinct perde 40 euro", got: () => Number(total(false, false)) - Number(total(false, true)), want: 40 },
  { name: "la resa: 7, 2, 1, 4, 6, 5, 3", got: () => ranking("paid / days").map((r) => r.id), want: [7, 2, 1, 4, 6, 5, 3] },
  { name: "l'incasso: il 6 è secondo", got: () => ranking("paid").map((r) => r.id).indexOf(6), want: 1 },
];
