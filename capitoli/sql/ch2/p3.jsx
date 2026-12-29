// «Populating and Modifying Tables»: insert, le chiavi numeriche, il riquadro su XML, update, delete
import { useState } from "react";
import { About, Anatomy, C, Code, Console, Stats, Stepper, Story, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Glow, Label, Scene } from "kit";
import { Bubble, Cord, Cross, Counter, Dispenser, Page, Person, Sheet, Tag, lay } from "objects";
import { Food, INK, Parcel, Pencil, Shredder } from "./draw.jsx";
import { ADDRESS, BOOK, EATS, MYSQL, PSQL, SUSAN, WILLIAM, eats, people } from "./data.js";

const table = (names, rows) => { const w = names.map((n, i) => Math.max(n.length, ...rows.map((r) => String(r[i] ?? "").length))), num = names.map((n) => n === "person_id"); return [names.map((n, i) => { const p = w[i] - n.length, l = Math.floor(p / 2); return ` ${" ".repeat(l)}${n}${" ".repeat(p - l)} `; }).join("|").trimEnd(), w.map((k) => "-".repeat(k + 2)).join("+"), ...rows.map((r) => r.map((v, i) => ` ${num[i] ? String(v).padStart(w[i]) : String(v).padEnd(w[i])} `).join("|").trimEnd()), `(${rows.length} ${rows.length === 1 ? "row" : "rows"})`].join("\n"); };

// ---- le tre parti ------------------------------------------------------------------------------------------------------------------
const Parts = () => (
  <Anatomy caption="Un'istruzione insert, divisa in parti" lines={[["INSERT INTO ", ["customer_order", "a"]], [" ", ["(order_id, order_date)", "b"]], ["VALUES ", ["(1, '2026-11-02')", "c"], ";"]].map((l) => l.map((x) => (typeof x === "string" ? [x] : x)))} about={{
    a: ["1. Il nome della tabella", "Dove vanno i dati. Una sola tabella per istruzione."],
    b: ["2. I nomi delle colonne", "Quali caselle stai per riempire. **Non devono esserci tutte**: qui manca `ship_date`. Bisogna dare per forza solo le colonne `NOT NULL` che non hanno un valore predefinito."],
    c: ["3. I valori", "Uno per ogni colonna nominata, **nello stesso ordine**. Il primo valore va nella prima colonna dell'elenco, il secondo nella seconda."],
  }} />
);
const LIFE = [
  ["Arrivano due ordini. La data di spedizione non si sa, quindi l'insert non la nomina.", "INSERT INTO customer_order (order_id, order_date)\nVALUES (1, '2026-11-02');", "INSERT 0 1"],
  ["Il giorno dopo l'ordine 1 parte. Adesso la data c'è, e la scrive un **update**.", "UPDATE customer_order SET ship_date = '2026-11-03'\nWHERE order_id = 1;", "UPDATE 1"],
  ["L'ordine 2 viene annullato prima di partire. Nessuno scriverà mai la sua data di spedizione, ed è giusto che resti null.", "SELECT order_id, ship_date FROM customer_order;", " order_id | ship_date\n----------+------------\n        1 | 2026-11-03\n        2 |\n(2 rows)"],
];
const Life = () => (
  <Story frames={LIFE.map((x) => x[0])} ms={1000}>
    {(t, i) => <><Scene h={184} floor={140} label={`Passo ${i}: ordine 1 ${i ? "spedito" : "senza data"}, ordine 2 ${i > 1 ? "annullato" : "senza data"}`}>{(w, n) => { const go = i === 1 ? ease(t) : i ? 1 : 0; return <><Parcel x={lerp(w * 0.27, w * 0.27 + (n ? 16 : 70), go)} y={134} w={n ? 100 : 122} tag={i ? "3 nov" : null} /><Label x={w * 0.27 + (n ? 8 : 0)} y={168}>ordine 1</Label><Parcel x={w * 0.73} y={134} w={n ? 100 : 122} tag={null} gone={i > 1} /><Label x={w * 0.73} y={168}>{`ordine 2${i > 1 ? ", annullato" : ""}`}</Label></>; }}</Scene><Console {...PSQL} lines={[{ ask: LIFE[i][1] }, { out: LIFE[i][2] }]} min={7} /></>}
  </Story>
);

// ---- due sessioni che inseriscono nello stesso momento -------------------------------------------------------------------------------
const DOES = { max: [["legge", 0], ["legge", 1], ["scrive", 0], ["scrive", 1]], server: [["scrive", 0], ["scrive", 1]] };
export function race(kind, upto = Infinity) {
  let rows = [1, 2], mine = [null, null], next = 3, fail = null;
  DOES[kind].slice(0, upto).forEach(([a, who]) => { if (a === "legge") mine[who] = Math.max(...rows) + 1; else { const id = kind === "max" ? mine[who] : next++; mine[who] = id; if (rows.includes(id)) fail = who; else rows = [...rows, id]; } });
  return { rows, mine, next, fail };
}
const WHO = ["Anna", "Bruno"];
const SAY = {
  max: ["Nella tabella ci sono due persone, con i numeri 1 e 2. Anna e Bruno stanno per aggiungerne una a testa.", "Anna guarda il numero più alto: 2. Il suo sarà il **3**.", "Bruno guarda nello stesso momento. Anna non ha ancora scritto, quindi il più alto è sempre 2, e anche il suo sarà il **3**.", "Anna scrive la sua riga con il numero 3. Tutto bene.", "Bruno scrive la sua, sempre con il 3. **Chiave doppia, errore.** Il suo lavoro è perso, e lui non ha sbagliato niente."],
  server: ["Stessa scena. Questa volta nessuno guarda la tabella: il numero lo stacca il server.", "Anna scrive la riga **senza dire il numero**. Il server le dà il 3.", "Bruno fa lo stesso, anche nello stesso istante. Il 3 è già uscito, quindi per lui c'è il **4**."],
};
function Race() {
  const [k, setK] = useState("max");
  return (
    <>
      <Toggle label="Chi decide il numero" value={k} onChange={setK} options={[["max", "Il più alto più uno"], ["server", "Il server"]]} />
      <Story key={k} frames={SAY[k]} ms={900}>
        {(t, i) => { const r = race(k, i), act = i ? DOES[k][i - 1] : null; return (
          <Scene h={(w) => (w < 600 ? 330 : 256)} label={`Righe: ${r.rows.join(", ")}. ${WHO.map((n, j) => `${n}: ${r.mine[j] ?? "niente numero"}`).join(", ")}`}>
            {(w) => { const n = w < 600, y = n ? 306 : 230, xs = [n ? 44 : 110, w - (n ? 44 : 110)], sh = lay({ name: "person", cols: [{ name: "person_id", key: "pk" }], rows: [0, 1, 2, 3].map((j) => [r.rows[j] ? String(r.rows[j]) : ""]), x: w / 2 - 62 - (k === "server" ? (n ? 0 : 60) : 0), y: n ? 10 : 48, w: 124 }); return (
              <>
                <Sheet at={sh} color={INK.person} row={(q) => i > 0 && act[0] === "scrive" && r.fail === null && q === r.rows.length - 1 && C.ok} />
                {k === "server" && <Dispenser x={n ? w / 2 : w / 2 + 70} y={y} h={n ? 128 : 150} next={r.next} />}
                {xs.map((x, j) => { const on = act && act[1] === j, bad = r.fail === j; return <g key={j}>{on && <Glow x={x} y={y - 60} r={70} color={bad ? C.bad : C.client} opacity={0.5} />}<Person x={x} y={y} h={n ? 104 : 128} shirt={j ? "#d97757" : "#3f7fc4"} hair={j ? "#1f1a17" : "#7a4a24"} long={!j} flip={j ? -1 : 1} />{r.mine[j] && <Tag x={x + (j ? -1 : 1) * (n ? 36 : 58)} y={y - (n ? 58 : 70)} text={String(r.mine[j])} color={bad ? C.bad : C.cache} />}{bad && <Cross x={x - (n ? 36 : 58)} y={y - (n ? 30 : 38)} r={8} />}<Label x={x} y={y - (n ? 112 : 138)} bold>{WHO[j]}</Label></g>; })}
              </>
            ); }}
          </Scene>
        ); }}
      </Story>
    </>
  );
}
const TURN = {
  libro: [BOOK, "ALTER TABLE person MODIFY person_id\nSMALLINT UNSIGNED AUTO_INCREMENT;", "Query OK, 0 rows affected", null, "MODIFY riscrive da capo la definizione della colonna, e in più dice AUTO_INCREMENT. Dopo, nella colonna Extra di `DESC` compare `auto_increment`, e Default passa da 0 a `NULL`. L'autore non mostra la risposta: questa è quella che dà MySQL quando nessuna chiave esterna è di mezzo."],
  mysql: [MYSQL, "ALTER TABLE person MODIFY person_id\nSMALLINT UNSIGNED AUTO_INCREMENT;", null, "ERROR 1833 (HY000): Cannot change column 'person_id': used in a foreign key\n        constraint 'fk_fav_food_person_id' of table 'bank.favorite_food'", "La stessa istruzione oggi **si ferma**: `favorite_food` punta a quella colonna, e MySQL non la lascia toccare. Conviene scrivere `AUTO_INCREMENT` subito, dentro `CREATE TABLE`. Se la tabella c'è già, si spegne per un momento il controllo con `SET foreign_key_checks = 0`."],
  pg: [PSQL, "ALTER TABLE person ALTER COLUMN person_id\nADD GENERATED BY DEFAULT AS IDENTITY;", "ALTER TABLE", null, "PostgreSQL la chiama **identity**. La chiave esterna non dà fastidio. `BY DEFAULT` vuol dire: se non ti do un numero, mettilo tu. Con `ALWAYS` il server rifiuterebbe anche i numeri scritti a mano."],
};
function Turn() {
  const [k, setK] = useState("pg"), [con, ask, out, err, text] = TURN[k];
  return <><Toggle label="Il server" value={k} onChange={setK} options={[["libro", "MySQL", "come nel libro"], ["mysql", "MySQL 8", "provata oggi"], ["pg", "PostgreSQL 19"]]} /><Console {...con} lines={[{ ask }, err ? { err } : { out }]} min={5} /><About title={err ? "Rifiutata" : "Fatto"} text={text} h={110} /></>;
}

// ---- nomi e valori, uno di fronte all'altro ----------------------------------------------------------------------------------------------
const NAMES = ["fname", "lname", "gender", "birth_date"], GOOD = ["William", "Turner", "M", "1972-05-27"];
const TRY = {
  giusta: ["Giusta", GOOD], manca: ["Manca un valore", ["William", "Turner", "M"]], data: ["Cognome e data scambiati", ["William", "1972-05-27", "M", "Turner"]], nome: ["Nome e cognome scambiati", ["Turner", "William", "M", "1972-05-27"]],
};
const WIDE = { fname: 20, lname: 20, gender: 1 }, isDate = (v) => /^\d{4}-\d\d-\d\d$/.test(v), fits = (n, v) => (n === "birth_date" ? isDate(v) : v.length <= WIDE[n]);
export function insert(vals) {
  if (vals.length < NAMES.length) return { err: "ERROR:  INSERT has more target columns than expressions" };
  const bad = NAMES.findIndex((n, i) => !fits(n, vals[i]));
  return bad < 0 ? { row: vals } : { err: `ERROR:  invalid input syntax for type date: "${vals[bad]}"`, bad };
}
const RESULT = { giusta: "Quattro nomi, quattro valori, ogni tipo al suo posto. L'indirizzo non è stato nominato e resta null.", manca: "I nomi sono quattro e i valori tre. Il server non prova a indovinare quale manca, e non inserisce niente.", data: "«Turner» non si può trasformare in una data. Il tipo della colonna ha fatto da rete.", nome: "**Nessun errore.** Sono due testi, e per il server un cognome vale l'altro. La riga è sbagliata e nessuno te lo dice." };
function Cords() {
  const [k, setK] = useState("giusta"), v = TRY[k][1], r = insert(v);
  return (
    <>
      <Toggle label="L'istruzione" value={k} onChange={setK} options={Object.entries(TRY).map(([id, a]) => [id, a[0]])} />
      <Scene h={(w) => (w < 600 ? 236 : 196)} label={NAMES.map((n, i) => `${n}: ${v[i] ?? "manca"}`).join(", ")}>
        {(w) => {
          const n = w < 600, x = (i) => (n ? 0 : (w * (i + 0.5)) / 4), y = (i) => 32 + i * 54, col = (i) => (v[i] === undefined || r.bad === i ? C.bad : k === "nome" && i < 2 ? C.cache : C.ok);
          if (!n) return <><Label x={12} y={22} anchor="start" color="#9aa5b1">colonne</Label><Label x={12} y={184} anchor="start" color="#9aa5b1">valori</Label>{NAMES.map((m, i) => <g key={i}><Cord a={[x(i), 60]} b={[x(i), 138]} sag={0} side={8} color={col(i)} on={col(i) !== C.ok} dim={v[i] === undefined} /><Tag x={x(i)} y={48} text={m} color={C.client} />{v[i] === undefined ? <><rect x={x(i) - 46} y={138} width={92} height={24} rx={5} fill="none" stroke={C.bad} strokeDasharray="5 4" strokeWidth={1.8} /><Cross x={x(i)} y={150} r={6} /></> : <Tag x={x(i)} y={150} text={v[i]} color={col(i)} />}</g>)}</>;
          return <>{NAMES.map((m, i) => <g key={i}><Cord a={[104, y(i)]} b={[w - 116, y(i)]} sag={8} color={col(i)} on={col(i) !== C.ok} dim={v[i] === undefined} /><Tag x={56} y={y(i)} text={m} color={C.client} />{v[i] === undefined ? <><rect x={w - 112} y={y(i) - 12} width={92} height={24} rx={5} fill="none" stroke={C.bad} strokeDasharray="5 4" strokeWidth={1.8} /><Cross x={w - 66} y={y(i)} r={6} /></> : <Tag x={w - 66} y={y(i)} text={v[i]} color={col(i)} />}</g>)}</>;
        }}
      </Scene>
      <Console {...PSQL} lines={[{ ask: `INSERT INTO person (fname, lname, gender, birth_date)\nVALUES (${v.map((q) => `'${q}'`).join(", ")});` }, r.err ? { err: r.err } : { out: "INSERT 0 1" }]} min={4} />
      <About title={r.err ? "Rifiutata" : k === "nome" ? "Accettata, purtroppo" : "Accettata"} text={RESULT[k]} h={58} />
    </>
  );
}
const SHOW = ["person_id", "fname", "lname", "birth_date"], cut = (r) => people([r], SHOW).rows[0];
const WHERE = {
  niente: ["Senza where", "", () => true, "Tutte le righe. L'autore può permetterselo perché ce n'è una sola: con due persone vedresti tutte e due."],
  id: ["Per chiave", "\nWHERE person_id = 1", (r) => r[0] === "1", "Al massimo una riga, sempre: la chiave primaria è unica."],
  nome: ["Per cognome", "\nWHERE lname = 'Turner'", (r) => r[2] === "Turner", "Puoi cercare con **qualsiasi colonna**. Qui torna solo William, ma se arrivasse un altro Turner le righe sarebbero due."],
};
export const query = (k, rows = [WILLIAM, SUSAN]) => rows.filter(WHERE[k][2]).map((r) => r[0]);
function Look() {
  const [k, setK] = useState("id"), [susan, setSusan] = useState(false), rows = susan ? [WILLIAM, SUSAN] : [WILLIAM], hit = query(k, rows);
  return (
    <>
      <Toggle label="Quali righe" value={k} onChange={setK} options={Object.entries(WHERE).map(([id, a]) => [id, a[0]])} />
      <Toggle label="Nella tabella" value={susan} onChange={setSusan} options={[[false, "Solo William"], [true, "William e Susan"]]} />
      <Scene h={116} min={390} label={`${hit.length} righe trovate su ${rows.length}`}>{(w) => <Sheet at={lay({ ...people(rows, SHOW), x: Math.max(6, (w - 440) / 2), y: 10, w: Math.min(w - 14, 440) })} color={INK.person} row={(i) => hit.includes(rows[i][0]) && C.ok} off={(i) => !hit.includes(rows[i][0])} />}</Scene>
      <Console {...PSQL} lines={[{ ask: `SELECT person_id, fname, lname, birth_date\nFROM person${WHERE[k][1]};` }, { out: table(SHOW, rows.filter((r) => hit.includes(r[0])).map(cut)) }]} min={8} />
      <About title={WHERE[k][0]} text={WHERE[k][3]} h={58} />
    </>
  );
}

// ---- in che ordine tornano i cibi ----------------------------------------------------------------------------------------------------------
export const back = (order, server) => { const f = EATS.map((r) => r[1]); return order || server === "mysql" ? [...f].sort() : f; };
function Foods() {
  const [order, setOrder] = useState(false), [server, setServer] = useState("pg"), list = back(order, server), con = server === "pg" ? PSQL : MYSQL;
  return (
    <>
      <Toggle label="La query" value={order} onChange={setOrder} options={[[false, "Senza order by"], [true, "Con order by"]]} />
      <Toggle label="Il server" value={server} onChange={setServer} options={[["pg", "PostgreSQL 19"], ["mysql", "MySQL 8"]]} />
      <Scene h={150} floor={104} label={`I cibi tornano così: ${list.join(", ")}`}>{(w) => <><Counter x={w / 2} y={150} w={w - 24} h={56} />{list.map((f, i) => { const x = (w * (i + 0.5)) / 3; return <g key={i}><Food name={f} x={x} y={52} r={27} /><Label x={x} y={112} bold color="#fff">{`${i + 1}. ${f}`}</Label></g>; })}</>}</Scene>
      <Console {...con} lines={[{ ask: `SELECT food FROM favorite_food\nWHERE person_id = 1${order ? "\nORDER BY food" : ""};` }, { out: server === "pg" ? table(["food"], list.map((f) => [f])) : `+---------+\n| food    |\n+---------+\n${list.map((f) => `| ${f.padEnd(7)} |`).join("\n")}\n+---------+\n3 rows in set (0.00 sec)` }]} min={11} />
      <About title={order ? "L'ordine l'hai chiesto tu" : "L'ordine è un caso"} text={order ? "Alfabetico, su tutti e due i server, oggi e domani." : server === "pg" ? "Qui le righe tornano come sono state inserite. Basta un update su una di loro perché l'ordine cambi." : "Qui le righe tornano **già** in ordine alfabetico, perché MySQL le conserva secondo la chiave primaria. Sembra che funzioni, ed è il caso più insidioso."} h={58} />
    </>
  );
}

// ---- la stessa risposta in tre forme ----------------------------------------------------------------------------------------------------------
const FORM = {
  xml: ["XML", "query_to_xml('SELECT * FROM favorite_food', true, false, '')", ['<table xmlns:xsi="…">', ...["cookies", "nachos", "pizza"].flatMap((f) => ["<row>", "  <person_id>1</person_id>", `  <food>${f}</food>`, "</row>"]), "</table>"], "Ogni valore sta fra due etichette con il nome della colonna. È lungo, ma lo legge qualsiasi programma."],
  json: ["JSON", "json_agg(f ORDER BY food) FROM favorite_food f", ["[", ...["cookies", "nachos", "pizza"].map((f, i) => `  {"person_id":1, "food":"${f}"}${i < 2 ? "," : ""}`), "]"], "Le stesse tre righe come le vorrebbe un'app web di oggi."],
};
function Forms() {
  const [k, setK] = useState("xml"), [, sql, lines, text] = FORM[k];
  return (
    <>
      <Toggle label="La forma" value={k} onChange={setK} options={[["xml", "XML"], ["json", "JSON"]]} />
      <Scene h={(w) => (w < 700 ? 450 : 296)} label={`Tre righe di favorite_food, e le stesse in ${FORM[k][0]}`}>
        {(w) => { const n = w < 700, s = lay({ ...eats([...EATS].sort((a, b) => (a[1] < b[1] ? -1 : 1))), x: n ? 6 : 14, y: n ? 8 : 82, w: 210 }), pw = n ? w - 14 : 420; return <><Sheet at={s} color={INK.food} /><Page x={n ? w / 2 : w - pw / 2 - 16} y={n ? 304 : 148} w={pw} lines={lines} head={FORM[k][0]} h={k === "xml" ? 286 : 134} color={C.cache} /><path d={n ? "M260 60h36v84" : `M${s.x + s.w + 24} 148h${w - pw - 90 - s.w}`} stroke="#8b98a8" strokeWidth={3} fill="none" strokeDasharray="7 5" /><path d={n ? "M289 142h14l-7 10z" : `M${w - pw - 50} 140v16l12 -8z`} fill="#8b98a8" /></>; }}
      </Scene>
      <Code lang="sql" text={`SELECT ${sql};`} label="PostgreSQL 19" />
      <About title={FORM[k][0]} text={text} h={34} />
    </>
  );
}

// ---- update ------------------------------------------------------------------------------------------------------------------------------------
const LIMIT = { uno: ["person_id = 1", (id) => id === 1], dieci: ["person_id < 10", (id) => id < 10], tutti: [null, () => true], nessuno: ["person_id = 99", (id) => id === 99] };
export function update(k, state) { const next = { ...state }; let matched = 0, changed = 0; [1, 2].forEach((id) => { if (!LIMIT[k][1](id)) return; matched++; if (next[id] !== "Boston") { changed++; next[id] = "Boston"; } }); return { next, matched, changed }; }
const START = { 1: "", 2: "Arlington" };
const TELL = { uno: "Una riga, quella che volevi: la condizione è sulla chiave primaria.", dieci: "Il numero di William e quello di Susan sono tutti e due minori di 10. **Anche Susan adesso abita a Boston.**", tutti: "Nessuna condizione, quindi tutte le righe della tabella. Qui sono due. In una tabella vera sono tutti i tuoi clienti.", nessuno: "Zero righe, e **nessun errore**. L'istruzione è corretta, semplicemente non ha trovato nessuno." };
function Update() {
  const [k, setK] = useState("uno"), [st, setSt] = useState(START), [res, setRes] = useState(null), reset = () => { setSt(START); setRes(null); }, run = () => { const r = update(k, st); setSt(r.next); setRes(r); }, hit = [1, 2].filter(LIMIT[k][1]);
  const sql = `UPDATE person\nSET city = 'Boston'${LIMIT[k][0] ? `\nWHERE ${LIMIT[k][0]}` : ""};`;
  return (
    <>
      <Toggle label="La clausola where" value={k} onChange={(v) => { setK(v); reset(); }} options={[["uno", "person_id = 1"], ["dieci", "person_id < 10"], ["tutti", "senza where"], ["nessuno", "person_id = 99"]]} />
      <Scene h={150} label={`Città: William ${st[1] || "null"}, Susan ${st[2]}. ${hit.length} righe corrispondono`}>{(w, n) => { const at = lay({ name: "person", cols: [{ name: "person_id", key: "pk" }, { name: "fname" }, { name: "city" }], rows: [["1", "William", st[1]], ["2", "Susan", st[2]]], x: n ? 6 : (w - 420) / 2, y: 26, w: n ? w - 40 : 420, pad: n ? 5 : 8 }); return <><Sheet at={at} color={INK.person} row={(i) => hit.includes(i + 1) && C.cache} cell={(i, j) => res && j === 2 && hit.includes(i + 1) && (i ? C.bad : C.ok)} />{hit.map((id) => { const [x, y] = at.cell(id - 1, 2); return <Pencil key={id} x={x + (n ? 38 : 56)} y={y} s={0.8} />; })}</>; }}</Scene>
      <div className="controls"><button className="btn primary" onClick={run}>{res ? "Esegui un'altra volta" : "Esegui"}</button><button className="btn" onClick={reset} disabled={!res}>Rimetti com'era</button></div>
      <Console {...MYSQL} lines={[{ ask: sql }, ...(res ? [{ out: `Query OK, ${res.changed} ${res.changed === 1 ? "row" : "rows"} affected (0.00 sec)\nRows matched: ${res.matched}  Changed: ${res.changed}  Warnings: 0` }] : [])]} min={6} />
      <Stats items={[[num(res ? res.matched : 0), "Rows matched: trovate dal where", C.cache], [num(res ? res.changed : 0), "Changed: cambiate davvero", C.ok]]} />
      <About title={!res ? `${hit.length} ${hit.length === 1 ? "riga accesa" : "righe accese"}` : res.matched && !res.changed ? "Trovate, ma non cambiate" : `${res.changed} ${res.changed === 1 ? "cambiata" : "cambiate"}`} text={res && res.matched && !res.changed ? "La città era già Boston. MySQL se ne accorge e non riscrive. PostgreSQL invece riscrive lo stesso, e risponde ancora `UPDATE " + res.matched + "`." : res ? TELL[k] : "Le righe accese sono quelle che corrispondono alla condizione. Guardale prima di premere Esegui."} h={84} />
    </>
  );
}

// ---- delete --------------------------------------------------------------------------------------------------------------------------------------
const STILL = `ERROR:  update or delete on table "person" violates foreign key constraint\n        "fk_fav_food_person_id" on table "favorite_food"\nDETAIL:  Key (person_id)=(1) is still referenced from table "favorite_food".`;
const KILL = { susan: ["Susan", "DELETE FROM person\nWHERE person_id = 2;"], william: ["William", "DELETE FROM person\nWHERE person_id = 1;"], tutti: ["Senza where", "DELETE FROM person;"], cibi: ["I cibi di William", "DELETE FROM favorite_food\nWHERE person_id = 1;"] };
export function remove(k, s) {
  if (k === "cibi") return { next: { ...s, food: 0 }, n: s.food };
  const go = s.people.filter((id) => k === "tutti" || id === (k === "susan" ? 2 : 1));
  if (go.includes(1) && s.food) return { next: s, err: true, n: 0 };
  return { next: { ...s, people: s.people.filter((id) => !go.includes(id)) }, n: go.length };
}
const FULL = { people: [1, 2], food: 3 };
const WHY = { susan: "Una riga in meno. Susan non ha cibi, quindi nessuno punta a lei.", william: "Tre cibi appartengono alla persona 1. Senza di lei non saprebbero più di chi sono, e il server si rifiuta.", tutti: "Senza `where` vuol dire tutte. Susan si potrebbe togliere, ma William no, e un'istruzione riesce **per intero o per niente**: non sparisce nessuno.", cibi: "Prima le righe che puntano, poi quella puntata. Adesso prova di nuovo con William." };
function Delete() {
  const [s, setS] = useState(FULL), [last, setLast] = useState(null), run = (k) => { const r = remove(k, s); setS(r.next); setLast({ k, ...r }); }, gone = 2 - s.people.length + (3 - s.food);
  return (
    <>
      <div className="controls" role="group" aria-label="Che cosa cancellare">{Object.entries(KILL).map(([k, [n]]) => <button key={k} className="btn" onClick={() => run(k)}>{n}</button>)}<button className="btn" onClick={() => { setS(FULL); setLast(null); }} disabled={!last}>Rimetti com'era</button></div>
      <Scene h={(w) => (w < 640 ? 340 : 206)} label={`Persone rimaste: ${s.people.length}. Cibi rimasti: ${s.food}`}>
        {(w) => { const n = w < 640, p = lay({ name: "person", cols: [{ name: "person_id", key: "pk" }, { name: "fname" }], rows: [WILLIAM, SUSAN].map((r) => (s.people.includes(+r[0]) ? r.slice(0, 2) : ["", ""])), x: n ? 6 : 10, y: 14, w: 190 }), f = lay({ ...eats(EATS.map((r) => (s.food ? r : ["", ""])), "fk"), x: n ? 6 : 250, y: n ? 134 : 14, w: 200 }); return <><Sheet at={p} color={INK.person} row={(i) => last?.err && !i && C.bad} /><Sheet at={f} color={INK.food} row={() => last?.err && C.bad} /><Shredder x={n ? w - 66 : w - 130} y={n ? 326 : 184} w={n ? 98 : 130} h={n ? 104 : 124} strips={gone / 5} on={!!last?.n} />{last?.err && !n && <path d={`M248 ${f.row(1)[1]}H226V${p.row(0)[1]}H${p.x + p.w + 4}`} stroke={C.bad} strokeWidth={3} strokeDasharray="6 4" />}</>; }}
      </Scene>
      <Console {...PSQL} lines={last ? [{ ask: KILL[last.k][1] }, last.err ? { err: STILL } : { out: `DELETE ${last.n}` }] : [{ ask: "" }]} min={6} />
      <About title={!last ? "Scegli chi togliere" : last.err ? "Rifiutata" : `${last.n} ${last.n === 1 ? "riga cancellata" : "righe cancellate"}`} text={!last ? "Comincia da Susan, come nel libro. Poi prova con William." : !last.n && !last.err ? "Zero righe: non c'era più niente da togliere. Non è un errore." : last.k === "william" && !last.err ? "I suoi cibi non ci sono più, quindi nessuno punta a lui e la riga si può togliere." : last.k === "tutti" && !last.err ? "Nessun cibo punta più a qualcuno, quindi il server esegue. **La tabella è vuota**, e nessuno ha chiesto conferma." : WHY[last.k]} h={84} />
    </>
  );
}

export const scenes = { parti: Parts, ordine: Life, gara: Race, accendi: Turn, cavi: Cords, leggi: Look, cibi: Foods, forme: Forms, aggiorna: Update, elimina: Delete };
export const checks = [
  { name: "libro, p. 31: con il più alto più uno due utenti prendono lo stesso numero", got: () => [race("max").mine, race("max").fail], want: [[3, 3], 1] },
  { name: "il server dà due numeri diversi", got: () => [race("server").mine, race("server").fail], want: [[3, 4], null] },
  { name: "libro, p. 33: nomi e valori corrispondono in numero e tipo", got: () => Object.values(TRY).map((x) => !insert(x[1]).err), want: [true, false, false, true] },
  { name: "libro, p. 32 e 33: le due where trovano William", got: () => [query("id"), query("nome")], want: [["1"], ["1"]] },
  { name: "libro, p. 33: cookies, nachos, pizza", got: () => back(true, "pg"), want: ["cookies", "nachos", "pizza"] },
  { name: "libro, p. 35: una trovata, una cambiata; con < 10 due", got: () => ["uno", "dieci", "tutti", "nessuno"].map((k) => { const r = update(k, START); return [r.matched, r.changed]; }), want: [[1, 1], [2, 2], [2, 2], [0, 0]] },
  { name: "MySQL 8: la seconda volta trova ma non cambia", got: () => { const r = update("uno", update("uno", START).next); return [r.matched, r.changed]; }, want: [1, 0] },
  { name: "PostgreSQL 19: Susan sì, William no, tutti no, William dopo i cibi", got: () => [remove("susan", FULL).n, remove("william", FULL).err, remove("tutti", FULL).next.people.length, remove("william", { people: [1], food: 0 }).n], want: [1, true, 2, 1] },
];

const P = "Populating and Modifying Tables", IDY = "https://www.postgresql.org/docs/current/ddl-identity-columns.html";
export const lessons = [
  {
    id: "insert", n: "9", part: P, title: "Mettere la prima riga", subtitle: "Le quattro istruzioni sui dati, e le tre parti di insert", pages: "30–31",
    open: `Le due tabelle ci sono, e sono vuote. Finora hai scritto istruzioni di schema, quelle che danno la forma. Da qui cominciano le **quattro istruzioni sui dati**: \`INSERT\`, \`UPDATE\`, \`DELETE\` e \`SELECT\`. Aggiungere, cambiare, togliere, leggere. Ogni applicazione che hai usato, sotto, fa quasi solo queste quattro cose.`,
    blocks: [
      { type: "text", ref: "populate", title: "Si comincia dall'unica possibile", body: `In una tabella vuota non c'è niente da leggere, da cambiare o da togliere. Si parte da \`INSERT\`, e la persona da inserire è William, quello del modulo di carta.` },
      { type: "text", ref: "insertdata", title: "Dove, quali caselle, che cosa", body: `Un insert ha tre parti. Toccale. L'esempio è l'ordine del capitolo su null, perché mostra bene che **non serve riempire tutto**.` },
      { type: "scene", id: "parti", title: "Le tre parti", caption: "Si può scrivere anche senza l'elenco delle colonne. Però poi i valori devono seguire l'ordine della tabella, e la prima colonna aggiunta rompe tutto." },
      { type: "scene", id: "ordine", title: "E la casella saltata?", intro: "Segui i due ordini.", caption: "Alcune caselle verranno riempite più tardi, altre mai." },
      { type: "check", id: "c-insert", q: "In una tabella `email` è `NOT NULL` e non ha un valore predefinito. Fai un insert che non la nomina. Che cosa succede?", answer: 2, options: [
        ["La riga entra con email null", "È quello che `NOT NULL` vieta."],
        ["La riga entra con una stringa vuota", "Il MySQL dei tempi del libro in certi casi lo faceva. PostgreSQL non l'ha mai fatto, e il MySQL di oggi, con le impostazioni di partenza, dà errore."],
        ["Errore, la riga non entra", "Saltare una colonna vuol dire lasciarla null, e qui null non è ammesso."]] },
    ],
    recap: ["Le istruzioni sui dati sono quattro: `INSERT`, `UPDATE`, `DELETE`, `SELECT`.", "Un insert dice la tabella, le colonne e i valori.", "Le colonne non nominate restano null, se il null è permesso."],
    words: [["Insert", "L'istruzione che aggiunge righe a una tabella."]],
  },
  {
    id: "numeri", n: "10", part: P, title: "Chi sceglie il numero", subtitle: "Generare le chiavi numeriche", pages: "31–32",
    open: `Per inserire William serve il suo \`person_id\`. Quale numero gli diamo? Uno a caso no. Il più alto che c'è, più uno, sembra perfetto: lo fai a mente, funziona sempre. Funziona sempre **finché sei da solo**. Un database però lo usano in tanti nello stesso momento.`,
    blocks: [
      { type: "text", ref: "keys", title: "Due strade", body: `Puoi guardare il valore più alto e aggiungere uno. Oppure puoi lasciare che il numero lo dia il server. Guardale tutte e due con due persone che lavorano insieme.` },
      { type: "scene", id: "gara", title: "Due persone, un numero", intro: "Prova prima «Il più alto più uno», fino in fondo.", caption: "Bastano pochi millisecondi. E i due non sono per forza persone: possono essere due richieste alla stessa API." },
      { type: "text", title: "Come si accende", body: `Ogni server ha il suo modo, e tutti sono sicuri. Oracle usa una **sequence**, un oggetto a parte dello schema che fa solo questo: dare il prossimo numero. MySQL ha una proprietà della colonna, **auto-increment**, che parte da 1.

Di solito si scrive quando si crea la tabella. L'autore lo fa adesso, così ha un motivo per mostrare \`ALTER TABLE\`.` },
      { type: "scene", id: "accendi", title: "Accenderlo su una tabella che c'è già", intro: "Cambia server.", caption: "Le ho eseguite su MySQL 8.0 e PostgreSQL 19, con `favorite_food` già creata." },
      { type: "today", body: `In PostgreSQL trovi ancora molto codice con \`serial\`. Oggi si usa una [colonna identity](${IDY}), che fa parte dello standard SQL. Sotto c'è comunque una sequence. Nelle istruzioni non cambia nulla: salti la colonna, e il numero arriva.` },
      { type: "work", body: "I numeri possono avere **buchi**. Se un insert fallisce, il suo numero è andato: ho visto uscire 1 e poi 3. Va benissimo per una chiave, che deve essere solo unica. Non va bene per i numeri delle fatture, che di solito devono essere progressivi: quelli vanno gestiti a parte." },
      { type: "check", id: "c-numeri", q: "Dopo un insert, la tua API deve restituire l'id appena creato. Un collega propone `SELECT max(person_id) FROM person`. Che cosa rispondi?", answer: 0, options: [
        ["Può restituire l'id di un altro", "È la stessa gara di prima, letta al contrario: fra il tuo insert e la tua select può essersi infilato qualcuno. In PostgreSQL si scrive `INSERT … RETURNING person_id`, e il numero torna insieme alla riga."],
        ["Va bene, l'ultimo inserito ha sempre il numero più alto", "Il più alto sì, ma non è detto che sia il tuo."],
        ["È giusto ma lento", "Con l'indice della chiave primaria è velocissimo. Il problema è che può essere sbagliato."]] },
    ],
    recap: ["«Il più alto più uno» dà lo stesso numero a due utenti contemporanei.", "Il numero lo dà il server: una sequence, l'auto-increment, una colonna identity.", "I numeri sono unici, ma possono avere buchi."],
    words: [["Sequence", "Un oggetto dello schema che dà numeri sempre nuovi."], ["Auto-increment", "In MySQL, la colonna che si riempie da sola con il numero successivo."]],
  },
  {
    id: "william", n: "11", part: P, title: "Arriva William", subtitle: "Insert e select, sul serio", pages: "32–33",
    open: `Adesso ci sono tutti i pezzi. William Turner, nato il 27 maggio 1972, sta per diventare la prima riga della tabella. L'istruzione è corta. Ma ha una trappola: mette i nomi da una parte e i valori dall'altra, e **a tenerli insieme è soltanto la posizione**.`,
    blocks: [
      { type: "text", ref: "insert", title: "Nomi e valori vanno a coppie", body: `Devono corrispondere **in numero e in tipo**. Cinque nomi, cinque valori. E ogni valore deve potersi trasformare nel tipo della sua colonna. La data, per esempio, la scrivi come testo, \`'1972-05-27'\`, e il server la converte. Basta che il formato sia quello giusto: anno, mese, giorno.` },
      { type: "scene", id: "cavi", title: "Quattro modi di scriverla", intro: "Prova le quattro istruzioni. Una è sbagliata e passa lo stesso.", caption: "Risposte di PostgreSQL 19. Il numero non c'è fra le colonne: lo mette il server." },
      { type: "today", body: "Nel libro l'insert nomina anche `person_id` e gli dà `null`. In MySQL vuol dire «mettilo tu». In PostgreSQL no: una colonna identity è `NOT NULL`, e quell'istruzione dà errore. Saltare la colonna funziona su tutti e due." },
      { type: "text", title: "Controllare con una select", body: `Il server risponde \`INSERT 0 1\`: una riga aggiunta. (Lo zero è un resto del passato, non ha più significato.) Per vedere la riga serve \`SELECT\`. E per dire **quale** riga, la clausola \`WHERE\`.` },
      { type: "scene", id: "leggi", title: "Trovare William", intro: "Cambia la condizione, poi aggiungi Susan alla tabella.", caption: "Il numero 1 non l'ha scelto nessuno di noi." },
      { type: "check", id: "c-william", q: "Un insert non nomina `street`, `city` e gli altri campi dell'indirizzo. Perché con William va bene?", answer: 1, options: [
        ["Perché sono colonne di testo", "Il tipo non c'entra. Conta se la colonna accetta null."],
        ["Perché quelle colonne ammettono null", "Era il YES nella colonna Null della descrizione. L'indirizzo arriverà dopo, con un update."],
        ["Perché il server le riempie con uno spazio", "Non inventa valori. Lascia la casella senza niente dentro."]] },
    ],
    recap: ["Nomi e valori si corrispondono per posizione, in numero e in tipo.", "Due testi scambiati non danno errore: rileggi l'ordine.", "Una data si scrive come testo, e il server la converte se il formato è giusto.", "`WHERE` può usare qualsiasi colonna, non solo la chiave."],
    words: [["Select", "L'istruzione che legge righe da una tabella."], ["Where", "La clausola che dice quali righe ti interessano."]],
  },
  {
    id: "ordine", n: "12", part: P, title: "Tre cibi, e una vicina", subtitle: "Order by, e la seconda persona", pages: "33–34",
    open: `William ha scritto tre cibi: pizza, biscotti, nachos. Ognuno è una riga di \`favorite_food\`, con dentro il numero di William. Tre insert e il lavoro è fatto. Poi li rileggi. **In che ordine tornano?** Verrebbe da dire «quello in cui li ho messi». Prova.`,
    blocks: [
      { type: "text", ref: "insert", title: "Un insert per cibo", body: `\`INSERT INTO favorite_food (person_id, food) VALUES (1, 'pizza');\` e altri due uguali, con \`'cookies'\` e \`'nachos'\`. L'1 è il \`person_id\` di William: qui il numero lo scrivi tu, perché stai **indicando** una persona che esiste, non ne stai creando una.` },
      { type: "scene", id: "cibi", title: "Gli stessi tre cibi, due server", intro: "Lascia `ORDER BY` spento e cambia server. Poi accendilo.", caption: "Le righe sono le stesse, inserite nello stesso ordine: pizza, cookies, nachos." },
      { type: "rule", body: "Senza `ORDER BY` nessuno ti garantisce un ordine. Nemmeno se oggi sembra quello giusto." },
      { type: "text", title: "E adesso Susan", body: `Perché William non resti solo, l'autore aggiunge Susan Smith. Lei l'indirizzo l'ha dato, quindi il suo insert nomina cinque colonne in più: via, città, stato, paese, codice postale.

| person_id | fname | lname | birth_date | city |
|---|---|---|---|---|
| 1 | William | Turner | 1972-05-27 | |
| 2 | Susan | Smith | 1975-11-02 | Arlington |

Due insert con colonne diverse, nella stessa tabella. E il server ha dato a Susan il numero 2.` },
      { type: "check", id: "c-ordine", q: "Una pagina mostra «gli ultimi 10 ordini» con una query senza `ORDER BY`. Nei test è sempre giusta. Che cosa farà in produzione?", answer: 2, options: [
        ["Sarà sempre giusta, i dati sono salvati in ordine di arrivo", "Una tabella non ha un ordine. Nei test le righe sono poche e nuove, e per caso tornano così."],
        ["Darà errore quando gli ordini saranno più di 10", "`LIMIT` senza `ORDER BY` è permesso. Sceglie dieci righe qualsiasi, senza dirtelo."],
        ["Prima o poi mostrerà ordini a caso", "Basta un update, o un piano diverso scelto dall'ottimizzatore. Serve `ORDER BY` sulla data, e poi `LIMIT 10`."]] },
    ],
    recap: ["Ogni cibo è una riga, collegata alla persona dal suo numero.", "`ORDER BY` è l'unico modo per avere un ordine.", "Due insert nella stessa tabella possono nominare colonne diverse."],
    words: [["Order by", "La clausola che ordina le righe del risultato."]],
  },
  {
    id: "xml", n: "13", part: P, title: "La stessa risposta, in un'altra forma", subtitle: "XML, e oggi JSON", pages: "34–35",
    open: `Il risultato di una query è una tabella, comoda da guardare in un terminale. Ma se deve leggerla **un altro programma**? Nel 2009 la risposta era una parola che allora stava dappertutto: XML. Un testo in cui ogni valore è chiuso fra due etichette che dicono che cos'è.`,
    blocks: [
      { type: "text", ref: "xml", title: "Lo fa il server", body: `Molti server sanno dare il risultato direttamente in **XML**. In MySQL si avvia il terminale con l'opzione \`--xml\`, e da lì in poi tutte le risposte escono così. In SQL Server si aggiunge una clausola in fondo alla query: \`FOR XML AUTO, ELEMENTS\`. PostgreSQL ha una funzione, \`query_to_xml\`.` },
      { type: "scene", id: "forme", title: "I cibi di William, impacchettati", intro: "Passa da XML a JSON.", caption: "Prodotti da PostgreSQL 19. Ho solo aggiunto gli a capo. MySQL scrive le etichette in modo un po' diverso." },
      { type: "work", body: "Oggi per questo si usa quasi sempre JSON. E di solito non lo chiedi al database: il driver trasforma le righe in oggetti, e la tua API li spedisce. Sapere che lo sa fare anche il server torna utile quando vuoi un utente **con dentro** la lista dei suoi cibi, in una query sola." },
      { type: "check", id: "c-xml", q: "Chiedi lo stesso risultato come tabella e come XML. Che cosa cambia nel database?", answer: 0, options: [
        ["Niente, cambia solo come viene scritta la risposta", "I dati restano righe e colonne. XML e JSON sono la busta con cui partono."],
        ["Le righe vengono salvate una seconda volta in XML", "Non viene salvato niente: la conversione si fa al volo, sul risultato."],
        ["La tabella diventa una colonna di testo", "La tabella non se ne accorge nemmeno."]] },
    ],
    recap: ["Un server può dare il risultato di una query già in XML o in JSON.", "Cambia la forma della risposta, non quella dei dati."],
    words: [["XML", "Un formato di testo in cui ogni valore sta fra due etichette."]],
  },
  {
    id: "update", n: "14", part: P, title: "La matita", subtitle: "Update, e quello che ti risponde", pages: "35",
    open: `L'indirizzo di William è rimasto vuoto. Adesso lo sappiamo: Tremont Street, Boston. La riga esiste già, quindi non si aggiunge niente: si corregge. \`UPDATE\` è una matita che scrive **su tutte le righe che le indichi**. Se non gliene indichi nessuna, scrive su tutte.`,
    blocks: [
      { type: "text", ref: "update", title: "Che cosa, e a chi", body: `\`SET\` dice le colonne e i nuovi valori, separati da virgole: una sola istruzione può cambiarne quante ne vuoi. \`WHERE\` dice le righe. Per William l'autore ne cambia cinque insieme:

| Colonna | Nuovo valore |
|---|---|
${Object.entries(ADDRESS).map(([k, v]) => `| \`${k}\` | '${v}' |`).join("\n")}

E poi: \`WHERE person_id = 1\`. Nella figura ne cambiamo una sola, per vedere meglio chi viene toccato.` },
      { type: "scene", id: "aggiorna", title: "Una condizione alla volta", intro: "Scegli il where, guarda le righe accese, esegui. Poi esegui un'altra volta.", caption: "Risposte di MySQL 8.0, che conta in due modi. PostgreSQL dà un numero solo: `UPDATE 1`." },
      { type: "text", title: "Due numeri da leggere", body: `\`Rows matched\` conta le righe trovate dalla condizione. \`Changed\` quelle modificate davvero. Con una condizione sulla chiave primaria ti aspetti 1 e 1. **Se vedi un altro numero, fermati e guarda.**` },
      { type: "work", body: "Leggi quel numero anche nel codice. Con `pg` si chiama [`rowCount`](https://node-postgres.com/apis/result). Se una `PATCH /users/99` aggiorna zero righe, l'utente non esiste e l'API deve rispondere 404. Senza quel controllo risponde «tutto bene» e non ha fatto niente." },
      { type: "check", id: "c-update", q: "Devi correggere a mano un dato in produzione. Qual è il primo passo?", answer: 1, options: [
        ["Scrivere l'update e controllare dopo", "Dopo è tardi: i valori vecchi non ci sono più."],
        ["Una `SELECT` con lo stesso `WHERE`", "Vedi prima le righe che toccherai. Se sono quelle giuste, cambi solo l'inizio dell'istruzione. Dentro una transazione hai anche una seconda possibilità."],
        ["Copiare la tabella intera", "Un backup deve esserci già. Per una riga basta guardare prima quella."]] },
    ],
    recap: ["`SET` dice che cosa scrivere, `WHERE` su quali righe.", "Senza `WHERE` cambiano tutte.", "Zero righe trovate non è un errore: tocca a te accorgertene."],
    words: [["Update", "L'istruzione che cambia valori nelle righe che esistono già."], ["Set", "La parte di update che elenca colonne e nuovi valori."]],
  },
  {
    id: "delete", n: "15", part: P, title: "Il tritacarte", subtitle: "Delete, e chi non si può togliere", pages: "35–36",
    open: `William e Susan non vanno d'accordo, racconta l'autore, e uno dei due se ne deve andare. William c'era prima, quindi tocca a Susan. L'istruzione è la più corta di tutte, perché non c'è niente da scrivere: basta dire **quali righe spariscono**. Però qualcuno, qui, non se ne può andare.`,
    blocks: [
      { type: "text", ref: "delete", title: "Come update, senza set", body: `\`DELETE FROM person WHERE person_id = 2;\` Anche qui la chiave primaria isola una riga sola. E anche qui vale la stessa regola: una condizione più larga toglie più righe, e **senza \`WHERE\` le toglie tutte**. Il libro si ferma a Susan. Noi proviamo anche con William.` },
      { type: "scene", id: "elimina", title: "Chi se ne va", intro: "Togli Susan. Poi William. Poi trova il modo giusto per togliere William.", caption: "Messaggi di PostgreSQL 19. MySQL si rifiuta allo stesso modo, con l'errore 1451." },
      { type: "work", body: "Molte app non cancellano mai davvero: hanno una colonna `deleted_at`, e «cancellare» è un update. Si può tornare indietro e la storia resta. Il prezzo è che ogni query deve ricordarsi di escludere quelle righe. E se una persona chiede che i suoi dati spariscano, nascondere la riga non basta." },
      { type: "check", id: "c-delete", q: "Dopo aver tolto Susan, che era la 2, inserisci Charles senza dare un numero. Quale riceve?", answer: 2, options: [
        ["2, il posto è libero", "Sarebbe pericoloso: un vecchio foglio con scritto «persona 2» adesso indicherebbe Charles."],
        ["Null, finché non lo scegli", "La chiave primaria non può mancare, e il numero lo dà il server."],
        ["3, i numeri usciti non tornano", "Provato: Charles riceve il 3. Il distributore va solo avanti."]] },
    ],
    recap: ["`DELETE` toglie righe intere, quelle scelte dal `WHERE`.", "Senza `WHERE` svuota la tabella.", "Una riga a cui altre puntano non si può togliere. Prima vanno tolte quelle."],
    words: [["Delete", "L'istruzione che toglie righe da una tabella."]],
  },
];
