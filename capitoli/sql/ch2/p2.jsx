// «Step 3: Building SQL Schema Statements», con il riquadro «What Is Null?»
import { useState } from "react";
import { About, C, Code, Console, Stats, Stepper, Story, Toggle, Trace, clamp, ease, lerp, num, useStepper } from "base";
import { Glow, Label, Scene } from "kit";
import { Bin, Check, Cross, Sheet, Tag, lay } from "objects";
import { Barrier, Blueprint, Food, INK, Parcel, Press, plan } from "./draw.jsx";
import { BOOK, FOODS, MYSQL, PCOLS, PSQL, SECOND, eats, row } from "./data.js";

// ---- create table person, una riga alla volta ----------------------------------------------------------------------------------
const NAMES = SECOND.map((r) => ({ first_name: "fname", last_name: "lname" })[r[0]] || r[0]);
export const CREATE = ["CREATE TABLE person", ...SECOND.map((r, i) => `${i ? "  " : " ("}${NAMES[i]} ${r[1].toUpperCase()},`), "  CONSTRAINT pk_person PRIMARY KEY (person_id)", " );"];
const TELL = (i) => (i === 0 ? ["Che cosa, e come si chiama", "Due parole che dicono al server di fare una tabella nuova, e il suo nome."]
  : i === 11 ? ["L'unica riga che non è una colonna", "È un **vincolo**, una regola che vale per tutta la tabella. Dice che `person_id` è la chiave primaria. `pk_person` è il nome del vincolo: lo scegli tu, e lo ritroverai nei messaggi di errore."]
  : i === 12 ? ["Fine", "La parentesi chiude l'elenco, il punto e virgola chiude l'istruzione. Senza, il terminale aspetta che tu continui."]
  : i === 1 ? ["Una colonna: nome, tipo, virgola", "Il primo valore di ogni riga del progetto diventa il nome, il secondo il tipo. Nel libro il tipo qui è `SMALLINT UNSIGNED`."]
  : i === 5 ? ["Una data", "Solo giorno, mese e anno. `DATE` non vuole una lunghezza fra parentesi: le date sono tutte uguali."]
  : i === 4 ? ["Un carattere", "La nota «M, F» del progetto qui **non c'è ancora**. È il tema della prossima lezione."]
  : ["Una colonna di testo", `\`${NAMES[i - 1]}\`, al massimo ${/\d+/.exec(SECOND[i - 1][1])[0]} caratteri.${i < 4 ? " Nel progetto si chiamava `" + SECOND[i - 1][0] + "`: nell'istruzione l'autore accorcia il nome." : ""}`]);
function Create() {
  const [i, setI] = useState(11), s = useStepper(2, { ms: 700, from: "start" }), t = s.t, down = t < 1 ? ease(t) : 1 - ease(t - 1), made = t >= 1, pick = i > 0 && i < 11 ? i - 1 : i === 11 ? 0 : -1;
  return (
    <>
      <Code lang="sql" text={CREATE.join("\n")} on={[i]} choose={setI} label="L'istruzione, una riga alla volta" />
      <About title={TELL(i)[0]} text={TELL(i)[1]} h={58} />
      <Scene h={(w) => (w < 700 ? 580 : 342)} label={made ? "La pressa ha prodotto il foglio vuoto della tabella person" : "Il progetto sotto la pressa, il foglio non c'è ancora"}>
        {(w) => {
          const n = w < 700, a = plan({ x: n ? 6 : 10, y: 14, name: "person", rows: SECOND.map((r, k) => row([NAMES[k], ...r.slice(1)], { mark: k === pick && (i === 11 ? "#ffe08a" : C.cache) })), w: n ? w - 12 : 300 });
          const px = n ? 88 : 432, py = n ? 540 : 270, sh = lay({ name: "person", cols: [{ name: "person_id", key: "pk" }, { name: "fname" }, ...(n ? [] : [{ name: "lname" }]), { name: "…" }], rows: [["", "", "", ""], ["", "", "", ""], ["", "", "", ""]].map((r) => r.slice(0, n ? 3 : 4)), x: n ? w - 170 : 576, y: n ? 430 : 142, pad: n ? 5 : 11 }), out = clamp((t - 1) / 0.8);
          return <><Blueprint at={a} choose={(k) => setI(k + 1)} /><Press x={px} y={py} w={n ? 142 : 150} h={n ? 158 : 178} down={down} on={t > 0 && t < 2} />{!made && <g><rect x={px - 34} y={py - 9} width={68} height={8} fill="url(#s-blue)" stroke="#16365f" /></g>}{made && <g opacity={0.2 + 0.8 * out} transform={`translate(${lerp(n ? -60 : -150, 0, out)} 0)`}><Sheet at={sh} color={INK.person} /></g>}{!made && <><rect x={sh.x} y={sh.y + 25} width={sh.w} height={sh.h - 25} rx={3} fill="none" stroke="#566274" strokeDasharray="6 5" /><Label x={sh.x + sh.w / 2} y={sh.y + 82}>non c'è ancora</Label></>}</>;
        }}
      </Scene>
      <div className="controls"><button className="btn primary" onClick={() => (made ? s.seek(0) : s.to(2))}>{made ? "Ricomincia" : "Esegui"}</button></div>
      <Console {...PSQL} lines={made ? [{ ask: "CREATE TABLE person ( … );" }, { out: "CREATE TABLE" }] : [{ ask: "" }]} min={2} />
    </>
  );
}

// ---- la sbarra: chi fa rispettare «M, F» ------------------------------------------------------------------------------------------
const FAIL = `ERROR:  new row for relation "person" violates check constraint "person_gender_check"`;
export const RULES = {
  niente: ["Nessun vincolo", "gender CHAR(1),", () => true, PSQL, "La colonna controlla solo la lunghezza. Z è un carattere, quindi entra."],
  libro: ["CHECK in MySQL", "gender CHAR(1) CHECK (gender IN ('M','F')),", () => true, BOOK, "Il MySQL del libro accetta la riga senza protestare, e poi **la ignora**. La sbarra c'è, ma nessuno l'ha collegata."],
  check: ["CHECK in PostgreSQL", "gender CHAR(1) CHECK (gender IN ('M','F')),", (v) => v === null || "MF".includes(v), PSQL, "Il vincolo viene controllato a ogni scrittura. Funziona così in quasi tutti i server, e oggi anche in MySQL."],
  enum: ["ENUM in MySQL", "gender ENUM('M','F'),", (v) => v === null || "MF".includes(v), BOOK, "La soluzione del libro: un tipo che contiene già l'elenco dei valori ammessi. Vincolo e tipo diventano una cosa sola."],
};
export const gate = (rule, v) => RULES[rule][2](v);
const VAL = { M: "M", F: "F", Z: "Z", null: null };
function Gate() {
  const [rule, setRule] = useState("check"), [k, setK] = useState("Z"), v = VAL[k], s = useStepper(1, { ms: 1100 }), pass = gate(rule, v), [, line, , con] = RULES[rule], off = rule === "libro", none = rule === "niente";
  const set = (f) => (x) => { f(x); s.restart(); }, lit = v === null ? "NULL" : `'${v}'`, done = s.t >= 1;
  return (
    <>
      <Toggle label="La regola" value={rule} onChange={set(setRule)} options={Object.entries(RULES).map(([id, r]) => [id, r[0], id === "libro" || id === "enum" ? "quello del libro" : undefined])} />
      <Toggle label="Il valore che arriva" value={k} onChange={set(setK)} options={["M", "F", "Z", "null"].map((x) => [x, x])} />
      <Code lang="sql" text={line} label="La riga della colonna" />
      <Scene h={200} floor={150} label={`${lit} ${pass ? "entra" : "viene fermato"}`}>
        {(w, n) => {
          const gx = n ? w * 0.4 : w * 0.42, sh = lay({ name: "person", cols: [{ name: "gender" }], rows: [[done && pass ? (v ?? "") : ""]], x: w - (n ? 88 : 180), y: 60, w: n ? 82 : 120 }), x1 = pass ? sh.x + sh.w / 2 : gx + 26, x = lerp(30, x1, ease(s.t)), up = none ? 1 : off ? 1 : pass ? clamp((s.t - 0.2) * 4) : 0;
          return <><line x1={0} x2={w} y1={128} y2={128} stroke="#3a4552" strokeWidth={2} strokeDasharray="12 10" />{!none && <Barrier x={gx} y={148} h={84} w={n ? 84 : 118} up={up} off={off} color={pass ? C.ok : C.bad} />}<Sheet at={sh} color={INK.person} cell={() => done && pass && (v === "Z" ? C.bad : v === null ? "#cbd5e1" : C.ok)} />{!(done && pass) && <Tag x={x} y={128} text={k === "null" ? "null" : k} color={done && !pass ? C.bad : "#e6edf3"} />}{none && <Label x={gx} y={106}>nessuna sbarra</Label>}{off && <Label x={gx} y={176}>non collegata</Label>}{done && !pass && <Cross x={x + 30} y={128} r={7} />}</>;
        }}
      </Scene>
      <Console {...con} lines={[{ ask: `UPDATE person SET gender = ${lit} WHERE person_id = 1;` }, pass ? { out: con === PSQL ? "UPDATE 1" : "Query OK, 1 row affected (0.00 sec)" } : { err: con === PSQL ? FAIL : "ERROR 1265 (01000): Data truncated for column 'gender' at row 1" }]} min={4} />
      <About title={v === null && !none ? "E null passa" : pass && v === "Z" ? "Z è entrata" : pass ? "Entra" : "Fermata"} text={v === null && !off && !none ? "Per un `CHECK` un valore che manca non è un errore: la regola non sa dire se è violata, e nel dubbio lascia passare. Se il valore è obbligatorio, va scritto a parte: `NOT NULL`." : RULES[rule][4]} h={84} />
    </>
  );
}

// ---- describe -----------------------------------------------------------------------------------------------------------------------
const KINDS = ["smallint(5) unsigned", "varchar(20)", "varchar(20)", "enum('M','F')", "date", "varchar(30)", "varchar(20)", "varchar(20)", "varchar(20)", "varchar(20)"];
const DESC = { name: "DESC person", cols: ["Field", "Type", "Null", "Key", "Default", "Extra"].map((name) => ({ name })), rows: PCOLS.map((c, i) => [c, KINDS[i], i ? "YES" : "", i ? "" : "PRI", i ? "NULL" : "0", ""]) };
const COL = [
  ["Field", "Il nome della colonna."], ["Type", "Il suo tipo. `gender` porta con sé i due valori ammessi."],
  ["Null", "Se la colonna si può saltare quando inserisci una riga. YES su tutte tranne `person_id`: una chiave primaria non può mancare."],
  ["Key", "Se la colonna fa parte di una chiave, primaria o esterna. `PRI` vuol dire primaria."],
  ["Default", "Il **valore predefinito**: quello che il server mette se non ne dai uno. Nel libro `person_id` ha 0. Servirebbe una volta sola: la seconda riga con 0 sarebbe un doppione. Il MySQL di oggi mostra `NULL`."],
  ["Extra", "Tutto il resto. Adesso è vuota. Fra poche lezioni ci troverai `auto_increment`."],
];
const PD = `                        Table "public.person"
   Column    |         Type          | Collation | Nullable | Default
-------------+-----------------------+-----------+----------+---------
 person_id   | smallint              |           | not null |
 fname       | character varying(20) |           |          |
 lname       | character varying(20) |           |          |
 gender      | character(1)          |           |          |
 birth_date  | date                  |           |          |
 …
Indexes:
    "pk_person" PRIMARY KEY, btree (person_id)
Check constraints:
    "person_gender_check" CHECK (gender = ANY (ARRAY['M'::bpchar, 'F'::bpchar]))`;
function Describe() {
  const [i, setI] = useState(2);
  return (
    <>
      <div className="controls" role="group" aria-label="La colonna della descrizione">{COL.map(([n], k) => <button key={n} className="btn" aria-pressed={i === k} onClick={() => setI(k)}>{n}</button>)}</div>
      <Scene h={300} min={590} label={`La descrizione della tabella person, colonna ${COL[i][0]} in evidenza`}>{(w) => { const at = lay({ ...DESC, x: 8, y: 10, w: Math.min(w - 20, 760) }); return <Sheet at={{ ...at, x: at.x }} color={INK.person} col={i} />; }}</Scene>
      <About title={COL[i][0]} text={COL[i][1]} h={84} />
      <Console {...PSQL} lines={[{ ask: "\\d person" }, { out: PD }]} />
    </>
  );
}

// ---- null: il cartellino che manca -----------------------------------------------------------------------------------------------------
export const ORDERS = [["1", "2026-11-03"], ["2", null], ["3", null]];
const ASK = {
  valore: ["WHERE ship_date = '2026-11-03'", (d) => d === "2026-11-03", "Un confronto fra due valori: trova il pacco 1."],
  uguale: ["WHERE ship_date = NULL", () => false, "Zero righe, e **nessun errore**. Null non è un valore, quindi niente gli è uguale. Nemmeno un altro null."],
  is: ["WHERE ship_date IS NULL", (d) => d === null, "Non si confronta: si chiede se il valore manca. Trova i pacchi 2 e 3."],
};
export const found = (q) => ORDERS.filter((o) => ASK[q][1](o[1])).map((o) => o[0]);
const STATE = [["partito", "la data c'è"], ["in magazzino", "non si sa ancora"], ["annullato", "non ci sarà mai"]];
function Tags() {
  const [q, setQ] = useState("uguale"), hit = found(q);
  return (
    <>
      <Toggle label="La condizione" value={q} onChange={setQ} options={Object.entries(ASK).map(([id, a]) => [id, a[0].replace("WHERE ", "")])} />
      <Scene h={226} floor={150} label={`Tre pacchi. La condizione trova ${hit.length} righe`}>
        {(w, n) => ORDERS.map(([id, d], k) => { const x = (w * (k + 0.5)) / 3, on = hit.includes(id); return <g key={id}>{on && <Glow x={x} y={110} r={92} color={C.ok} opacity={0.55} />}<Parcel x={x - 6} y={144} w={n ? 88 : 116} tag={d && "3 nov"} gone={k === 2} /><Label x={x} y={32} bold color={on ? C.ok : "#e6edf3"}>{`ordine ${id}`}</Label><Label x={x} y={180}>{STATE[k][0]}</Label><Label x={x} y={202} color="#9aa5b1">{STATE[k][1]}</Label></g>; })}
      </Scene>
      <Console {...PSQL} lines={[{ ask: `SELECT count(*) FROM customer_order\n${ASK[q][0]};` }, { out: ` count\n-------\n     ${hit.length}\n(1 row)` }]} />
      <About title={`${hit.length} ${hit.length === 1 ? "riga" : "righe"}`} text={ASK[q][2]} h={58} />
    </>
  );
}

// ---- la chiave di due colonne --------------------------------------------------------------------------------------------------------------
const COME = [["1", "pizza"], ["1", "cookies"], ["2", "pizza"], ["1", "pizza"]];
const KEYS = { persona: ["person_id", (r) => r[0]], cibo: ["food", (r) => r[1]], tutte: ["person_id, food", (r) => r.join()] };
export const arrive = (k, n = COME.length) => COME.slice(0, n).reduce((s, r) => (s.in.some((x) => KEYS[k][1](x) === KEYS[k][1](r)) ? { ...s, out: [...s.out, r] } : { ...s, in: [...s.in, r] }), { in: [], out: [] });
const VERDICT = { persona: "Una riga per persona: William può avere un cibo solo. È proprio quello da cui stavamo scappando.", cibo: "Una riga per cibo: se la pizza piace a William, non può piacere a nessun altro.", tutte: "Ogni **coppia** è unica. William può avere più cibi, la pizza può piacere a più persone. Rifiuta solo il vero doppione." };
function Pair() {
  const [k, setK] = useState("tutte"), s = useStepper(4, { ms: 800 }), now = arrive(k, s.step), wrong = now.out.filter((r, i) => !(k === "tutte") && !(r === COME[3])).length;
  return (
    <>
      <Toggle label="PRIMARY KEY" value={k} onChange={(v) => { setK(v); s.restart(); }} options={Object.entries(KEYS).map(([id, [n]]) => [id, `(${n})`])} />
      <Code lang="sql" on={[3]} label="L'istruzione intera" text={`CREATE TABLE favorite_food\n (person_id SMALLINT,\n  food VARCHAR(20),\n  CONSTRAINT pk_favorite_food PRIMARY KEY (${KEYS[k][0]}),\n  CONSTRAINT fk_fav_food_person_id FOREIGN KEY (person_id)\n    REFERENCES person (person_id)\n );`} />
      <Scene h={(w) => (w < 600 ? 414 : 216)} label={`${now.in.length} righe accettate, ${now.out.length} rifiutate`}>
        {(w) => {
          const n = w < 600, m = s.step < 4 ? s.t - s.step : 0, nxt = COME[s.step], y0 = n ? 26 : 34, sh = lay({ ...eats(Array.from({ length: 4 }, (_, i) => now.in[i] || ["", ""])), x: n ? (w - 216) / 2 : w * 0.42, y: n ? 176 : 36, w: 216 });
          sh.cols = sh.cols.map((c) => ({ ...c, key: KEYS[k][0].includes(c.name) ? "pk" : undefined }));
          const bx = n ? w - 42 : w - 74, by = n ? 382 : 168, qx = (i) => (n ? 48 + i * ((w - 96) / 3) : 48 + (i % 2) * 118), qy = (i) => (n ? y0 + 34 : 52 + Math.floor(i / 2) * 82);
          return (
            <>
              {COME.map((r, i) => i >= s.step && <g key={i} opacity={i === s.step && m ? 1 - m * 0.6 : 1}><Food name={r[1]} x={qx(i)} y={qy(i)} r={18} /><Label x={qx(i)} y={qy(i) + 38} mono>{n ? r[0] : r.join(", ")}</Label></g>)}
              {n && s.step < 4 && <Label x={w / 2} y={128}>person_id sotto ogni cibo</Label>}
              <Sheet at={sh} color={INK.food} row={(r) => r === now.in.length - 1 && s.step > 0 && now.in.at(-1) === COME[s.step - 1] && C.ok} /><Bin x={bx} y={by} w={n ? 54 : 70} h={n ? 50 : 66} />{!n && now.out.map((r, i) => <Label key={i} x={bx} y={by - 82 - i * 20} color="#fca5a5" mono>{r.join(", ")}</Label>)}<Label x={bx} y={by + 20} color="#fca5a5">{`${now.out.length}`}</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[num(now.in.length), "righe accettate", C.ok], [num(now.out.length), "rifiutate", C.bad], [num(wrong), "rifiutate per sbaglio"]]} />
      <About title={`PRIMARY KEY (${KEYS[k][0]})`} text={VERDICT[k]} h={58} />
    </>
  );
}

// ---- la chiave esterna aggiunta dopo -------------------------------------------------------------------------------------------------------
const ADD = "ALTER TABLE favorite_food\nADD CONSTRAINT fk_fav_food_person_id\nFOREIGN KEY (person_id) REFERENCES person (person_id);", NO27 = `ERROR:  insert or update on table "favorite_food" violates foreign key constraint\n        "fk_fav_food_person_id"\nDETAIL:  Key (person_id)=(27) is not present in table "person".`, INS27 = "INSERT INTO favorite_food (person_id, food)\nVALUES (27, 'pizza');";
const LATER = [
  ["`person` è vuota, e qualcuno ha creato `favorite_food` **dimenticando la chiave esterna**.", null, null],
  ["Arriva «alla persona 27 piace la pizza». La persona 27 non esiste, ma nessuno controlla. La riga entra.", INS27, "INSERT 0 1"],
  ["Ci si accorge dell'errore e si aggiunge il vincolo con `ALTER TABLE`. Il server prima guarda le righe che ci sono già, e **si rifiuta**: una non è in regola.", ADD, NO27, 1],
  ["Si toglie la riga orfana.", "DELETE FROM favorite_food\nWHERE person_id = 27;", "DELETE 1"],
  ["Adesso il vincolo si può aggiungere: la sbarra è al suo posto.", ADD, "ALTER TABLE"],
  ["La stessa riga di prima, un'altra volta. **Questa volta viene fermata.**", INS27, NO27, 1],
];
function Later() {
  return (
    <Story frames={LATER.map((x) => x[0])} ms={900}>
      {(t, i) => {
        const has = i === 1 || i === 2 || (i === 3 && t < 2.6), on = i > 4 || (i === 4 && t > 3.4), [, ask, ans, bad] = LATER[i];
        return (
          <>
            <Scene h={186} floor={158} label={`Passo ${i}: ${has ? "la riga orfana è nella tabella" : "favorite_food è vuota"}${on ? ", con il vincolo" : ""}`}>
              {(w, n) => {
                const p = lay({ name: "person", cols: [{ name: "person_id", key: "pk" }], rows: [[""], [""]], x: n ? 6 : 40, y: 26, pad: n ? 4 : 8 }), f = lay({ ...eats([has ? ["27", "pizza"] : ["", ""], ["", ""]], "fk"), x: w - (n ? 172 : 260), y: 26, w: n ? 166 : 210, pad: n ? 4 : 8 }), bx = (p.x + p.w + f.x) / 2 - (n ? 14 : 44);
                return <><Sheet at={p} color={INK.person} /><Sheet at={f} color={INK.food} row={(r) => r === 0 && has && C.bad} />{on ? <Barrier x={bx} y={152} h={70} w={n ? 44 : 100} color={i === 5 ? C.bad : C.ok} /> : <Label x={bx + (n ? 14 : 44)} y={140} color="#9aa5b1">{n ? "?" : "nessun vincolo"}</Label>}{i === 5 && <Tag x={f.x + f.w / 2} y={138} text="27, pizza" color={C.bad} />}</>;
              }}
            </Scene>
            <Console {...PSQL} lines={ask ? [{ ask }, bad ? { err: ans } : { out: ans }] : [{ ask: "" }]} min={7} />
          </>
        );
      }}
    </Story>
  );
}

export const scenes = { pressa: Create, sbarra: Gate, descrizione: Describe, cartellini: Tags, coppia: Pair, dopo: Later };
export const checks = [
  { name: "libro, p. 27: dieci colonne e un vincolo", got: () => CREATE.length, want: 13 },
  { name: "libro, p. 28: il CHECK del vecchio MySQL non ferma Z, ENUM sì", got: () => [gate("libro", "Z"), gate("enum", "Z")], want: [true, false] },
  { name: "PostgreSQL 19: CHECK ferma Z, lascia M e null", got: () => ["Z", "M", null].map((v) => gate("check", v)), want: [false, true, true] },
  { name: "null: = trova zero, IS NULL due", got: () => [found("uguale").length, found("is").length, found("valore").length], want: [0, 2, 1] },
  { name: "libro, p. 30: serve la chiave di due colonne", got: () => ["persona", "cibo", "tutte"].map((k) => arrive(k).in.length), want: [2, 2, 3] },
];

const P = "Table Creation", CHK = "https://dev.mysql.com/blog-archive/mysql-8-0-16-introducing-check-constraint/";
export const lessons = [
  {
    id: "crea", n: "4", part: P, title: "Dal progetto alla tabella", subtitle: "Terzo passo: CREATE TABLE", pages: "27–28",
    open: `Il progetto è pronto, ma è ancora carta: il server non ne sa niente. Per farla diventare una tabella si scrive **un'istruzione di schema**, una di quelle che danno la forma e non toccano i dati. La buona notizia è che si legge quasi da sola, perché ripete il progetto riga per riga. Solo l'ultima riga è una cosa nuova.`,
    blocks: [
      { type: "text", ref: "build", title: "Una riga per colonna, più una regola", body: `Fra le parentesi ci sono le colonne, separate da virgole: nome e tipo. In fondo c'è un **vincolo** (*constraint*), cioè una regola che il server farà rispettare a ogni scrittura. Questo è un **vincolo di chiave primaria**: dice quale colonna rende unica ogni riga.` },
      { type: "scene", id: "pressa", title: "La stessa tabella, scritta", intro: "Tocca le righe una alla volta. Poi premi Esegui.", caption: "È l'istruzione del libro senza `UNSIGNED`, che PostgreSQL non ha. In MySQL la risposta è `Query OK, 0 rows affected`." },
      { type: "text", title: "Zero righe, ed è giusto così", body: `MySQL risponde «zero righe toccate», PostgreSQL ripete solo \`CREATE TABLE\`. Vuol dire che non c'erano errori di sintassi e la tabella esiste. Righe non ce ne sono: **hai fatto il foglio, non ci hai ancora scritto**.` },
      { type: "work", body: "In un progetto vero questa istruzione sta in un file di migrazione, scritto da te o generato da Prisma, Drizzle o TypeORM. Leggilo sempre prima di eseguirlo: è SQL come questo. E dai un nome ai vincoli: `pk_person` in un log si capisce subito, un nome inventato dal server un po' meno." },
      { type: "check", id: "c-crea", q: "Esegui due volte di seguito la stessa `CREATE TABLE person`. Che cosa succede la seconda volta?", answer: 1, options: [
        ["La tabella viene svuotata e rifatta", "Sarebbe pericoloso, e infatti non succede. Per ricominciare bisogna chiederlo, con `DROP TABLE`."],
        ["Un errore: una tabella con quel nome c'è già", "I nomi sono unici nello stesso schema. Per questo molte migrazioni scrivono `CREATE TABLE IF NOT EXISTS`."],
        ["Niente, il server si accorge che è uguale", "Il server non confronta le due definizioni. Vede solo un nome già preso."]] },
    ],
    recap: ["`CREATE TABLE` ripete il progetto: nome e tipo di ogni colonna.", "In fondo si dichiarano i vincoli, che riguardano la tabella intera.", "Creare una tabella non tocca nessuna riga."],
    words: [["Vincolo (constraint)", "Una regola sulla tabella che il server controlla a ogni scrittura."], ["Vincolo di chiave primaria (primary key constraint)", "Dice quali colonne rendono unica ogni riga."]],
  },
  {
    id: "vincolo", n: "5", part: P, title: "Una regola che nessuno controllava", subtitle: "Vincolo check ed enum", pages: "28",
    open: `Sul progetto, accanto a \`gender\`, c'era scritto «M, F». Nell'istruzione quella nota è sparita: è rimasto \`CHAR(1)\`, e quindi la Z entra. La nota va trasformata in una regola vera. Il modo per farlo c'è da sempre. Solo che il server usato dal libro aveva un difetto curioso: **ti lasciava scrivere la regola, e poi non la guardava**.`,
    blocks: [
      { type: "text", ref: "build", title: "Check: solo questi valori", body: `Un **vincolo check** (*check constraint*) limita i valori ammessi in una colonna. Si può attaccare alla riga della colonna: \`CHECK (gender IN ('M','F'))\`. Dentro le parentesi c'è una condizione come quelle di \`WHERE\`, quindi puoi scrivere anche \`CHECK (price > 0)\`.` },
      { type: "scene", id: "sbarra", title: "Quattro sbarre per lo stesso valore", intro: "Prova la Z con ognuna delle quattro regole. Poi prova null.", caption: "Risposte di PostgreSQL 19 e, per `ENUM`, di MySQL. Il messaggio sulla Z in MySQL parla di dati «troncati»: ne riparliamo fra gli errori." },
      { type: "text", title: "Enum: la regola dentro il tipo", body: `Siccome il suo MySQL ignora i check, l'autore passa a \`ENUM('M','F')\`: un tipo di dato che porta con sé l'elenco dei valori. Da qui in poi la tabella \`person\` del libro usa questo.

In PostgreSQL esiste una cosa simile, ma il tipo si crea prima, con un'istruzione sua: \`CREATE TYPE gender_type AS ENUM ('M','F')\`. Per la nostra tabella teniamo il check.` },
      { type: "today", body: `Dalla [versione 8.0.16](${CHK}), del 2019, MySQL controlla i check come tutti gli altri. L'ho provato su MySQL 8.0: la Z viene fermata. La frase del libro «MySQL li definisce ma non li applica» vale solo per i server vecchi.` },
      { type: "work", body: "Il controllo nel form serve a chi scrive, quello nell'API a rispondere bene. Il vincolo nel database è l'unico che vale per **tutti**: lo script lanciato a mano, il job di notte, la seconda applicazione che arriverà fra un anno." },
      { type: "check", id: "c-vincolo", q: "Vuoi che `price` ci sia sempre e sia maggiore di zero. Basta `CHECK (price > 0)`?", answer: 2, options: [
        ["Sì, null non è maggiore di zero", "È vero che non lo è, ma non è nemmeno il contrario. Il check rifiuta solo quando la condizione è falsa di sicuro."],
        ["No, `CHECK` funziona solo con un elenco di valori", "Accetta qualsiasi condizione sulla riga."],
        ["No, serve anche `NOT NULL`", "Un prezzo che manca passa il check, come il null della figura. Sono due regole diverse: deve esserci, e deve essere positivo."]] },
    ],
    recap: ["Un check trasforma una nota sul progetto in una regola del server.", "`ENUM` mette l'elenco dei valori dentro il tipo.", "Null passa da un check. Se il valore è obbligatorio serve `NOT NULL`."],
    words: [["Vincolo check (check constraint)", "Una condizione che ogni riga deve rispettare."], ["Enum", "Un tipo che ammette solo i valori di un elenco."]],
  },
  {
    id: "descrivi", n: "6", part: P, title: "Chiedere alla tabella com'è fatta", subtitle: "Describe, e le sue sei colonne", pages: "28–29",
    open: `Il server ha detto che la tabella c'è. Ma è venuta come la volevi? E fra sei mesi, quando il progetto sulla carta sarà perso, **chi si ricorderà che cosa c'è dentro?** La tabella stessa. Il database conserva la descrizione di tutto quello che contiene, e c'è un comando apposta per leggerla.`,
    blocks: [
      { type: "text", ref: "build", title: "Desc, oppure \\d", body: `In MySQL si scrive \`DESCRIBE person\`, o \`DESC\` in breve. Nel terminale di PostgreSQL il comando è \`\\d person\`. Tutti e due vanno a guardare nel dizionario dei dati, quello del capitolo 1, e ti mostrano una riga per ogni colonna.` },
      { type: "scene", id: "descrizione", title: "Sei informazioni su ogni colonna", intro: "Scegli una colonna della descrizione.", caption: "Sopra, la risposta di MySQL come nel libro. Sotto, quella di PostgreSQL 19, che elenca anche indici e vincoli con il loro nome." },
      { type: "check", id: "c-descrivi", q: "In una tabella che non conosci, `\\d` mostra per `email` la colonna Nullable vuota. Che cosa sai?", answer: 0, options: [
        ["Che nella tabella possono esserci utenti senza email", "Vuota vuol dire che manca `not null`. Il codice che legge deve mettere in conto che l'email non ci sia."],
        ["Che ci sono di sicuro utenti senza email", "È permesso, ma non è detto che sia successo. Per saperlo serve una query."],
        ["Che l'email è facoltativa nel modulo di iscrizione", "Il modulo può pretenderla lo stesso. La tabella dice solo che cosa accetta il database."]] },
    ],
    recap: ["`DESC` in MySQL e `\\d` in psql mostrano la struttura di una tabella.", "Dicono per ogni colonna il tipo, se può mancare, se è in una chiave e il valore predefinito."],
    words: [["Describe", "Il comando che mostra come è fatta una tabella."], ["Valore predefinito (default value)", "Quello che il server scrive se l'insert non dà un valore."]],
  },
  {
    id: "null", n: "7", part: P, title: "Il cartellino che manca", subtitle: "Che cos'è null", pages: "29",
    open: `Nella descrizione della tabella c'era una colonna, Null, con tanti YES. L'abbiamo letta come «si può saltare». Ma **che cosa c'è scritto in una casella saltata?** Non uno zero, e nemmeno un testo vuoto: quelli sono valori. Lì il valore non c'è, e SQL ha una parola solo per questo.`,
    blocks: [
      { type: "text", ref: "null", title: "L'assenza di un valore", body: `**Null** indica l'**assenza di un valore**. L'esempio del libro è un ordine appena arrivato: la data di spedizione non si può scrivere, perché non è ancora successo niente.

Si usa in casi diversi fra loro:

• **non si applica**: l'ordine è annullato, una data non ci sarà mai;
• **non si sa**: il pacco partirà, ma non si sa quando;
• **insieme vuoto**: hai chiesto qualcosa e non è tornato niente.

Fai caso alle parole. Il libro dice che una colonna *è* null, e mai che è *uguale a* null. Non è pignoleria.` },
      { type: "scene", id: "cartellini", title: "Tre ordini, un cartellino", intro: "Cambia la condizione e guarda quali pacchi trova.", caption: "Il tratteggio è il cartellino che non c'è. I pacchi 2 e 3 sono null per due motivi diversi, e il database non sa dirti quale." },
      { type: "text", title: "Not null", body: `Quando disegni una tabella decidi colonna per colonna. Se non dici niente, null è permesso. Per vietarlo si scrive \`NOT NULL\` dopo il tipo: \`order_date DATE NOT NULL\`. Un ordine senza data di spedizione ha senso, un ordine senza data dell'ordine no.

Null torna nel capitolo 4, dove si filtra sul serio.` },
      { type: "rule", body: "Null non è un valore. Non si confronta con `=`: si chiede con `IS NULL`." },
      { type: "check", id: "c-null", q: "Un utente non ha compilato il campo «secondo nome». Tu salvi una stringa vuota, `''`. Che differenza c'è con null?", answer: 2, options: [
        ["Nessuna, sono due modi di scrivere la stessa cosa", "In Oracle è davvero così, ma PostgreSQL e MySQL li distinguono: `IS NULL` non trova le stringhe vuote."],
        ["Null occupa più spazio", "Non è questione di spazio, è questione di che cosa stai affermando."],
        ["`''` dice «non ne ha uno», null dice «non lo so»", "La stringa vuota è un valore, un testo di zero lettere. Il guaio nasce quando nella stessa colonna ci sono tutti e due, e ogni ricerca deve ricordarsi di entrambi."]] },
    ],
    recap: ["Null vuol dire che il valore manca, non che vale zero o vuoto.", "Può mancare perché non si sa, o perché non ha senso.", "`= NULL` non trova mai niente. Si usa `IS NULL`.", "`NOT NULL` rende obbligatoria una colonna."],
    words: [["Null", "L'assenza di un valore."], ["NOT NULL", "Il vincolo che obbliga a dare un valore."]],
  },
  {
    id: "figlia", n: "8", part: P, title: "La tabella dei cibi, e il suo legame", subtitle: "Una chiave di due colonne, una chiave esterna", pages: "30",
    open: `\`person\` c'è. Manca la seconda tabella, \`favorite_food\`. Ha due colonne soltanto, e sembra il lavoro di un minuto. Eppure qui si prendono le due decisioni più importanti del capitolo: **che cosa rende unica una riga**, quando nessuna colonna basta da sola, e **chi garantisce che la persona esista davvero**.`,
    blocks: [
      { type: "text", ref: "build2", title: "Quale chiave?", body: `L'istruzione somiglia a quella di prima, con due differenze. La prima è la chiave: \`PRIMARY KEY (person_id, food)\`, **due colonne insieme**. Dopo, \`DESC\` le segna tutte e due con \`PRI\`. Prova a farne a meno.` },
      { type: "scene", id: "coppia", title: "Quattro righe in arrivo, tre chiavi possibili", intro: "Cambia la chiave primaria e guarda che cosa finisce nel cestino.", caption: "L'ultima riga ripete la prima: quella sì, va rifiutata." },
      { type: "text", title: "La chiave esterna", body: `La seconda differenza è un **vincolo di chiave esterna** (*foreign key constraint*):

\`CONSTRAINT fk_fav_food_person_id FOREIGN KEY (person_id) REFERENCES person (person_id)\`

Si legge: il \`person_id\` di questa tabella deve comparire fra i \`person_id\` di \`person\`. Se la persona 27 non c'è, non puoi scrivere che ama la pizza.

Se te ne dimentichi, la puoi aggiungere dopo con \`ALTER TABLE\`, l'istruzione che modifica una tabella esistente. C'è però una condizione che il libro non dice.` },
      { type: "scene", id: "dopo", title: "Aggiungerla dopo", intro: "Vai avanti un passo alla volta.", caption: "Messaggi di PostgreSQL 19. MySQL si comporta allo stesso modo." },
      { type: "work", body: "È il motivo per cui conviene mettere i vincoli **il primo giorno**. Dopo un anno di dati senza controllo, la migrazione che aggiunge una chiave esterna si ferma sulla prima riga orfana, e prima di andare avanti devi decidere che cosa farne di tutte." },
      { type: "check", id: "c-figlia", q: "In un'app gli utenti mettono «mi piace» ai post. Quale chiave primaria impedisce di farlo due volte allo stesso post?", answer: 0, options: [
        ["`(user_id, post_id)`", "È la coppia a essere unica, come persona e cibo. E non serve nessun controllo nel codice: il secondo tentativo viene rifiutato dal server."],
        ["`(user_id)`", "Ogni utente potrebbe mettere un solo «mi piace» in tutta la vita."],
        ["Un `like_id` numerico", "Lo stesso utente e lo stesso post potrebbero comparire due volte, con due numeri diversi. Ti servirebbe anche un vincolo sulla coppia."]] },
    ],
    recap: ["Se una colonna non basta a rendere unica una riga, la chiave primaria ne usa due.", "Il vincolo di chiave esterna ammette solo valori presenti nell'altra tabella.", "Si può aggiungere dopo con `ALTER TABLE`, ma solo se le righe che ci sono già lo rispettano."],
    words: [["Vincolo di chiave esterna (foreign key constraint)", "I valori di questa colonna devono esistere nella tabella a cui punta."], ["ALTER TABLE", "L'istruzione che modifica una tabella esistente."]],
  },
];
