// Le figure dei casi e delle soluzioni. I risultati li calcola il motore, non sono scritti a mano
import { useState } from "react";
import { C, Console, Inline, Toggle } from "base";
import { Glow, Label, Scene } from "kit";
import { Counter, Page, Person } from "objects";
import { database, run } from "sql";
import { Paper, headed } from "kinds";
import { INK, NOTHING, RULES_FOOD } from "./data.js";
import { CourseBoard, Food, Kettlebell, Leaf, Notebook, Postcard, WeightRack } from "./draw.jsx";
import { D_MEMBER } from "./psql.js";

const Ground = ({ w, H, y }) => <><rect x={0} y={y} width={w} height={H - y} fill="url(#k-floor)" /><line x1={0} x2={w} y1={y} y2={y} stroke="#ffffff14" /></>;

// ---- la prima pagina ---------------------------------------------------------------------------------------------------------
const PLACE = {
  libro: ["Le tabelle del libro", "William, Susan, Charles, e i loro cibi. Si aggiungono [i loro animali](#animali), qualcuno [trasloca](#trasloco), qualcuno [se ne va](#due-figlie), e [un'importazione](#importazione) si ferma a metà."],
  palestra: ["Una palestra", "Iscritti, corsi, e chi fa quale corso. Qui le tabelle non ci sono ancora: [la prima](#iscritti) la scrivi da zero, e poi [quella che le collega](#chi-fa-cosa)."],
};
function Places() {
  const [on, setOn] = useState("libro");
  return (
    <>
      <Scene h={(w) => (w < 740 ? 430 : 270)} label={`William e Susan a tavola con i loro cibi, e una palestra con i pesi e la lavagna dei corsi. In evidenza: ${PLACE[on][0]}`}>
        {(w, _, H) => {
          const s = w < 740, G1 = s ? 196 : H - 24, G2 = H - 24, W = s ? w : w / 2, ox = s ? 0 : w / 2, a = W / 2, b = ox + W / 2, dim = (id) => (on === id ? 1 : 0.42);
          return (
            <>
              {s && <Ground w={w} H={G1 + 24} y={G1} />}<Ground w={w} H={H} y={G2} />
              {on === "libro" ? <Glow x={a} y={G1 - 90} r={210} color={C.client} opacity={0.34} /> : <Glow x={b} y={G2 - 90} r={210} color={C.server} opacity={0.34} />}
              <g opacity={dim("libro")}>
                <Person x={a - 62} y={G1 - 22} h={138} half shirt="#3f7fbf" armL={26} armR={30} /><Person x={a + 62} y={G1 - 22} h={132} half long hair="#8a4b21" shirt="#c2577a" armL={30} armR={26} />
                <Counter x={a} y={G1} w={Math.min(270, W - 30)} h={66} />{["pizza", "cookies", "nachos", "nachos"].map((f, i) => <Food key={i} name={f} x={a - 88 + i * 58} y={G1 - 76} r={16} />)}
              </g>
              <g opacity={dim("palestra")}>
                <WeightRack x={b - W * 0.27} y={G2} w={s ? 112 : 142} /><Kettlebell x={b - W * 0.05} y={G2} /><Person x={b + W * 0.07} y={G2} h={140} long hair="#2f2019" shirt="#2f8f6b" armL={20} armR={40} /><CourseBoard x={b + W * 0.31} y={G2 - 166} w={s ? 104 : 128} rows={["Yoga", "Boxe"]} />
              </g>
              <rect width={W} height={s ? G1 + 20 : H} fill="#fff" fillOpacity={0} style={{ cursor: "pointer" }} onClick={() => setOn("libro")} /><rect x={ox} y={s ? G1 + 20 : 0} width={W} height={H} fill="#fff" fillOpacity={0} style={{ cursor: "pointer" }} onClick={() => setOn("palestra")} />
            </>
          );
        }}
      </Scene>
      <div className="controls" style={{ margin: "14px 0" }} role="group" aria-label="Quale mondo guardare">{Object.entries(PLACE).map(([id, [name]]) => <button key={id} className="btn" aria-pressed={on === id} onClick={() => setOn(id)}>{name}</button>)}</div>
      <p style={{ minHeight: "4.9em", margin: 0 }} aria-live="polite"><Inline text={PLACE[on][1]} /></p>
    </>
  );
}

const Describe = () => <Console title="psql, PostgreSQL" prompt="palestra=#" lang="sql" lines={[{ ask: "\\d member" }, { out: D_MEMBER }]} />;
const Card = () => <Scene h={(w) => (w < 480 ? 226 : 244)} label="Una cartolina di Susan: ho cambiato casa, scrivetemi qui. 14 Elm St., Salem, MA, 01970">{(w, _, H) => <Postcard x={w / 2} y={H / 2} w={Math.min(440, w - 26)} h={H - 40} small={w < 480} />}</Scene>;
const State = () => <div className="tables">{Object.keys(RULES_FOOD).map((t) => <Paper key={t} name={t} tone={INK[t]} cols={headed(RULES_FOOD[t])} rows={RULES_FOOD[t].rows} />)}</div>;

// ---- due moduli, e due modi di leggere ------------------------------------------------------------------------------------------
const Forms = () => (
  <Scene h={(w) => (w < 560 ? 260 : 150)} label="Due moduli. Roma, Elena Conti, nata il 05/09/1988, prima il giorno. Boston, Paul Adams, nato il 05/09/1988, prima il mese">
    {(w, _, H) => { const s = w < 560, at = s ? [[w / 2, 68], [w / 2, 190]] : [[w * 0.28, 74], [w * 0.72, 74]]; return at.map(([x, y], i) => <Page key={i} x={x} y={y} w={Math.min(290, s ? w - 40 : w * 0.4)} h={98} color={i ? C.cache : C.client} head={["Modulo di Roma", "Modulo di Boston"][i]} size={15} lines={i ? ["Paul Adams", "nato: 05/09/1988", "(mese/giorno/anno)"] : ["Elena Conti", "nata: 05/09/1988", "(giorno/mese/anno)"]} tones={{ 1: "#b91c1c" }} />); }}
  </Scene>
);
const MONTHS = "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split(" ");
export const readAs = (format) => run(NOTHING, `SELECT to_date('05/09/1988', '${format}') AS d`).results[0].rows[0][0];
function Calendars() {
  const [f, setF] = useState("DD/MM/YYYY"), iso = String(readAs(f)), [y, m, d] = iso.split("-");
  return (
    <>
      <Toggle label="Il formato" value={f} onChange={setF} options={[["DD/MM/YYYY", "DD/MM/YYYY", "Roma"], ["MM/DD/YYYY", "MM/DD/YYYY", "Boston"]]} />
      <Scene h={(w) => (w < 480 ? 262 : 180)} label={`Il testo 05/09/1988 letto con ${f}: ${+d} ${MONTHS[m - 1]} ${y}`}>
        {(w, _, H) => { const s = w < 480, a = s ? [w / 2, 48] : [w * 0.3, H / 2], b = s ? [w / 2, 184] : [w * 0.72, H / 2]; return <><Page x={a[0]} y={a[1]} w={168} h={56} head="il testo" size={17} lines={["05/09/1988"]} color={C.cache} /><path d={s ? `M${w / 2} 82V112` : `M${a[0] + 98} ${H / 2}H${b[0] - 80}`} stroke={C.cache} strokeWidth={4} strokeLinecap="round" /><path d={s ? `M${w / 2 - 8} 106l8 9l8 -9` : `M${b[0] - 88} ${H / 2 - 8}l9 8l-9 8`} stroke={C.cache} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /><Leaf x={b[0]} y={b[1]} w={112} month={MONTHS[m - 1]} day={String(+d)} year={y} />{!s && <Label x={(a[0] + b[0]) / 2 + 9} y={H / 2 - 18} mono>{f}</Label>}</>; }}
      </Scene>
      <p style={{ margin: "14px 0 0" }} aria-live="polite"><Inline text={`Nella tabella finisce \`${iso}\`.`} /></p>
    </>
  );
}

// ---- le ricette, prima e dopo -----------------------------------------------------------------------------------------------------
const Recipes = () => <Scene h={(w) => (w < 560 ? 300 : 200)} label="Il quaderno. Pancakes, 20 minuti: farina, uova, latte. Omelette, 10 minuti: uova, burro">{(w, _, H) => <Notebook x={w / 2 + 4} y={H / 2 - 2} w={Math.min(580, w - 30)} small={w < 560} rows={[["Pancakes", "20", "farina, uova, latte"], ["Omelette", "10", "uova, burro"]]} />}</Scene>;
const COOK = database({ recipe: ["recipe_id smallint primary key, title varchar(30), minutes smallint", [[1, "Pancakes", 20], [2, "Omelette", 10]]], recipe_ingredient: ["recipe_id smallint references recipe, ingredient varchar(30), primary key (recipe_id, ingredient)", [[1, "farina"], [1, "uova"], [1, "latte"], [2, "uova"], [2, "burro"]]] });
export const whichUse = (x) => run(COOK, `SELECT recipe_id FROM recipe_ingredient WHERE ingredient = '${x}'`).results[0].rows.map((r) => r[0]);
function Split() {
  const [x, setX] = useState("uova"), ids = whichUse(x), sort = (rows, hit) => ({ on: new Set([...rows.keys()].filter((i) => hit(rows[i]))), off: new Set([...rows.keys()].filter((i) => !hit(rows[i]))) });
  return (
    <>
      <Toggle label="L'ingrediente" value={x} onChange={setX} options={["farina", "uova", "latte", "burro"].map((o) => [o, o])} />
      <div className="tables">
        <Paper name="recipe" tone={INK.recipe} cols={headed(COOK.recipe)} rows={COOK.recipe.rows} marks={sort(COOK.recipe.rows, (r) => ids.includes(r[0]))} />
        <Paper name="recipe_ingredient" tone={INK.recipe_ingredient} cols={headed(COOK.recipe_ingredient)} rows={COOK.recipe_ingredient.rows} marks={sort(COOK.recipe_ingredient.rows, (r) => r[1] === x)} />
      </div>
    </>
  );
}

export const SCENES = { posti: Places, descrizione: Describe, cartolina: Card, stato: State, moduli: Forms, calendari: Calendars, quaderno: Recipes, ricette: Split };

const code = (sql) => run(RULES_FOOD, sql).error?.code ?? "entra";
export const CHECKS = [
  { name: "05/09/1988 a Roma è il 5 settembre", got: () => String(readAs("DD/MM/YYYY")), want: "1988-09-05" },
  { name: "05/09/1988 a Boston è il 9 maggio", got: () => String(readAs("MM/DD/YYYY")), want: "1988-05-09" },
  { name: "le uova sono in tutte e due le ricette", got: () => whichUse("uova"), want: [1, 2] },
  ...[["(2, 'pizza')", "entra"], ["(1, 'pizza')", "23505"], ["(3, 'pizza')", "23503"]].map(([v, want]) => ({ name: `otto righe: favorite_food ${v}`, got: () => code(`INSERT INTO favorite_food (person_id, food) VALUES ${v}`), want })),
  ...[["(3, 'William', 'Turner', 'M', '1972-05-27')", "entra"], ["(2, 'Charles', 'Fulton', 'M', '1968-01-15')", "23505"], ["(4, 'Sarah', 'Blake', 'f', '1971-08-30')", "23514"], ["(5, 'Frank', 'Lowell', null, '1966-07-19')", "entra"]].map(([v, want]) => ({ name: `otto righe: person ${v}`, got: () => code(`INSERT INTO person (person_id, fname, lname, gender, birth_date) VALUES ${v}`), want })),
  { name: "otto righe: l'update verso la persona 9", got: () => code("UPDATE favorite_food SET person_id = 9 WHERE food = 'pizza'"), want: "23503" },
];
