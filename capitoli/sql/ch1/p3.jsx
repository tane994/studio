// «The Relational Model», seconda metà: che cosa si può ripetere, la ricerca a mano. E «Some Terminology»
import { useState } from "react";
import { C, Stats, Story, Toggle, clamp, ease, lerp } from "base";
import { Glow, Label, Scene } from "kit";
import { Bubble, Cross, Defs, Dimm, Disk, INK, Person, Sheet, Tag, lay } from "./draw.jsx";
import { About, Choose, Sql } from "./ui.jsx";
import { ACCOUNT, CUSTOMER, PRODUCT, TXN, txnsOf } from "./bank.js";
import { four } from "./p2.jsx";

// ---- lo stesso nome in quattro posti, o in uno --------------------------------------------------------------------------------
const TWICE = {
  copia: ["Il nome di Sue è scritto in quattro posti: nella sua riga, e in quella di ognuno dei suoi tre conti.", "Sue si sposa e diventa **Sue Hall**. Allo sportello lo cambiano in `customer`.", "Un programma sistema anche i conti. Ma è stato scritto prima che la banca offrisse linee di credito, e una riga gli sfugge.", "Come si chiama la cliente 2? Il database dà **due risposte**, e niente dice quale sia quella buona. Da qui in poi non ti puoi più fidare."],
  solo: ["Il nome di Sue è scritto in un posto solo. I suoi conti dicono soltanto: cliente 2.", "Sue si sposa e diventa **Sue Hall**. Si cambia una riga.", "Nei conti non c'è niente da fare: era la cliente 2 e lo è ancora.", "Come si chiama la cliente 2? **Una risposta sola.** Non perché qualcuno è stato attento, ma perché non c'era modo di sbagliare."],
};
// I cognomi che si leggono per la cliente 2, passo dopo passo
export const names = (design, step) => { const c = step >= 1 ? "Hall" : "Smith"; return design === "solo" ? [c] : [c, ...["105", "106", "107"].map((a) => (step >= 2 && a !== "107" ? "Hall" : "Smith"))]; };
function Twice() {
  const [design, setDesign] = useState("copia"), copy = design === "copia";
  return (
    <>
      <Toggle label="Com'è fatta la tabella dei conti" value={design} onChange={setDesign} options={[["copia", "Con il cognome dentro", "così si evita un join"], ["solo", "Solo con il numero", "come nel libro"]]} />
      <Story frames={TWICE[design]} reset={design} ms={900}>
        {(t, i) => (
          <Scene h={(w) => (w < 720 ? 424 : 316)} label={`Sue cambia cognome: ${copy ? "va corretto in quattro righe" : "va corretto in una riga"}`}>
            {(w, n, H) => {
              const s = w < 720, k = Math.floor(t + 1e-6), read = names(design, k), last = ["Blake", "Blake", ...(copy ? read.slice(1) : ["", "", ""])], G = s ? 150 : H - 30, px = s ? w - 46 : w * 0.085;
              const cus = lay({ ...CUSTOMER, rows: [CUSTOMER.rows[0], ["2", "Sue", read[0]]], x: s ? 6 : w * 0.18, y: s ? 34 : 40, bare: s, pad: s ? 8 : 8 });
              const acc = lay({ name: "account", cols: [ACCOUNT.cols[0], ACCOUNT.cols[1], ACCOUNT.cols[2], copy ? { name: "lname" } : ACCOUNT.cols[3]], rows: ACCOUNT.rows.map((r, j) => [r[0], r[1], r[2], copy ? last[j] : r[3]]), x: s ? Math.max(4, (w - (copy ? 290 : 306)) / 2) : w * 0.93 - 381, y: s ? 176 : 40, bare: s, pad: s ? 5 : 8, w: s ? 0 : 381 });
              const tone = (v) => (k === 0 ? INK.customer : v === "Hall" ? C.ok : C.bad), kinds = [...new Set(read)], y = s ? H - 34 : 262, x0 = s ? 8 : w * 0.18;
              return (
                <>
                  {!s && <><rect x={0} y={G} width={w} height={H - G} fill="url(#k-floor)" /><line x1={0} x2={w} y1={G} y2={G} stroke="#ffffff14" /></>}
                  <Person x={px} y={G} h={s ? 104 : 150} long hair="#6b3d1f" shirt="#c2577a" />{i === 1 && <Bubble x={px + (s ? -6 : 14)} y={G - (s ? 104 : 150)} lines={s ? "Sono Hall" : ["Adesso mi", "chiamo Hall"]} side={s ? -1 : 1} gap={s ? -46 : -34} size={13} />}
                  <Sheet at={cus} color={INK.customer} cell={(r, c) => r === 1 && c === 2 && tone(read[0])} />
                  <Sheet at={acc} color={INK.account} cell={(r, c) => (r > 1 && copy && c === 3 ? tone(last[r]) : r > 1 && !copy && c === 2 ? INK.customer : null)} off={(r) => r < 2} />
                  {k >= 3 && <><Label x={x0} y={y + 5} anchor="start" bold color="#e6edf3">{s ? "La cliente 2 è" : "La cliente 2 si chiama"}</Label>{kinds.map((v, j) => <Tag key={v} x={x0 + (s ? 128 : 184) + j * 82} y={y} text={v} color={kinds.length > 1 ? C.bad : C.ok} />)}{kinds.length > 1 && <Cross x={x0 + (s ? 278 : 338)} y={y} r={7} />}</>}
                </>
              );
            }}
          </Scene>
        )}
      </Story>
    </>
  );
}

// ---- una colonna sola per l'indirizzo, o quattro --------------------------------------------------------------------------------------
export const HOMES = [["1", "12 Salem St", "Woburn", "MA", "01801"], ["2", "3 Main St", "Salem", "NH", "03079"], ["3", "9 Elm St", "Salem", "MA", "01970"], ["4", "40 Pine St", "Waltham", "MA", "02451"]];
export const inSalem = (as) => HOMES.filter((r) => (as === "una" ? `${r[1]}, ${r[2]}, ${r[3]} ${r[4]}`.includes("Salem") : r[2] === "Salem")).map((r) => r[0]);
const ASK = { una: "SELECT cust_id\nFROM customer\nWHERE address LIKE '%Salem%';", quattro: "SELECT cust_id\nFROM customer\nWHERE city = 'Salem';" };
function Address() {
  const [as, setAs] = useState("una"), one = as === "una", got = inSalem(as);
  return (
    <>
      <Toggle label="L'indirizzo sta in" value={as} onChange={setAs} options={[["una", "Una colonna", "tutto in fila"], ["quattro", "Quattro colonne", "un'informazione ciascuna"]]} />
      <Sql text={ASK[as]} on={[2]} label="La domanda: chi abita a Salem?" />
      <Scene h={176} label={`Chi abita a Salem? Trovate ${got.length} righe, ${got.includes("1") ? "di cui una sbagliata" : "tutte giuste"}`}>
        {(w, n) => {
          const cols = one ? [{ name: "cust_id", key: "pk" }, { name: "address" }] : [{ name: "cust_id", key: "pk" }, { name: "street" }, { name: "city" }, { name: "state" }, { name: "zip" }], rows = HOMES.map((r) => (one ? [r[0], `${r[1]}, ${r[2]}, ${r[3]} ${r[4]}`] : r));
          const size = lay({ cols, rows, bare: n, pad: n ? 4 : 10 }).w, at = lay({ name: "customer", cols, rows, x: Math.max(3, (w - size) / 2 - (n ? 0 : 30)), y: 10, bare: n, pad: n ? 4 : 10 }), hit = (r) => got.includes(HOMES[r][0]), wrong = (r) => hit(r) && HOMES[r][2] !== "Salem";
          return <><Sheet at={at} color={INK.customer} row={(r) => hit(r) && (wrong(r) ? C.bad : C.ok)} off={(r) => !hit(r)} cell={(r, c) => hit(r) && !one && c === 2 && C.ok} />{HOMES.map((_, r) => wrong(r) && <Cross key={r} x={Math.min(w - 12, at.x + at.w + 18)} y={at.row(r)[1]} r={6} />)}</>;
        }}
      </Scene>
      <Stats items={[[String(got.length), "righe trovate"], [String(got.filter((x) => x !== "1").length), "abitano davvero a Salem", C.ok]]} />
    </>
  );
}

// ---- la ricerca a mano, sulle quattro tabelle ------------------------------------------------------------------------------------------------
const HAND = [
  "Vogliamo tutti i movimenti sul **conto corrente di George Blake**. Per ora sappiamo il nome, il cognome, e che il prodotto si chiama Checking.",
  "In `customer` cerchi George Blake. Il suo numero è **1**.",
  "In `product` cerchi Checking. Il suo codice è **CHK**.",
  "In `account` cerchi la riga che ha `cust_id` uguale a 1 **e** `product_cd` uguale a CHK. È il conto **103**.",
  "In `transaction` cerchi le righe con `account_id` uguale a 103. Sono due, e hai finito.",
];
export const byHand = () => { const c = CUSTOMER.rows.find((r) => r[1] === "George" && r[2] === "Blake")[0], p = PRODUCT.rows.find((r) => r[1] === "Checking")[0], a = ACCOUNT.rows.find((r) => r[2] === c && r[1] === p)[0]; return { c, p, a, t: txnsOf(a).map((r) => r[0]) }; };
function ByHand() {
  return (
    <Story frames={HAND} ms={1100}>
      {(t, i) => (
        <Scene h={(w) => four(w).H} label="Le quattro tabelle: il valore trovato in una si porta nella successiva">
          {(w) => {
            const { c, a, p, t: x, link } = four(w), f = (k) => ease(clamp((t - k) * 1.2)), go = (from, to, e) => [lerp(from[0], to[0], e), lerp(from[1], to[1], e)], on = (k) => t >= k - 0.05, arrive = (k) => t >= k - 0.16;
            const m1 = go(c.cell(0, 0), a.cell(0, 2), f(2)), m2 = go(p.cell(0, 0), a.cell(0, 1), f(2)), m3 = [0, 1].map((r) => go(a.cell(0, 0), x.cell(r, link.acc), f(3)));
            return (
              <>
                <Sheet at={c} color={INK.customer} row={(r) => i >= 1 && r === 0 && INK.customer} cell={(r, k) => i >= 1 && r === 0 && (k === 0 ? INK.customer : "#cfe4ff")} off={(r) => i >= 1 && r !== 0} />
                <Sheet at={p} color={INK.product} row={(r) => i >= 2 && r === 0 && INK.product} cell={(r, k) => i >= 2 && r === 0 && (k === 0 ? INK.product : "#e3dafd")} off={(r) => i >= 2 && r !== 0} />
                <Sheet at={a} color={INK.account} row={(r) => arrive(3) && r === 0 && INK.account} cell={(r, k) => arrive(3) && r === 0 && (k === 2 ? INK.customer : k === 1 ? INK.product : k === 0 ? INK.account : null)} off={(r) => arrive(3) && r !== 0} />
                <Sheet at={x} color={INK.transaction} row={(r) => arrive(4) && r < 2 && INK.transaction} cell={(r, k) => arrive(4) && r < 2 && k === link.acc && INK.account} off={(r) => arrive(4) && r > 1} />
                {i === 3 && !on(3) && <><Tag x={m1[0]} y={m1[1]} text="1" color={INK.customer} /><Tag x={m2[0]} y={m2[1]} text="CHK" color={INK.product} /></>}
                {i === 4 && !on(4) && m3.map((m, r) => <Tag key={r} x={m[0]} y={m[1]} text="103" color={INK.account} />)}
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- le parole, sulla tabella vera ----------------------------------------------------------------------------------------------------------------
const WORDS = {
  entita: ["Entità", "Entità (entity)", "Qualcosa che interessa a chi usa il database: clienti, conti, pezzi di ricambio, luoghi. È la cosa di cui si parla, prima ancora di decidere come scriverla. Di solito diventa una tabella: qui sono due, clienti e conti."],
  colonna: ["Colonna", "Colonna (column)", "Un singolo pezzo di informazione, lo stesso per tutte le righe. Qui il saldo."],
  riga: ["Riga", "Riga (row), o record", "Un insieme di valori che, presi insieme, descrivono una cosa per intero. Oppure un fatto successo a quella cosa: un movimento non è un conto, è quello che è capitato a un conto."],
  tabella: ["Tabella", "Tabella (table)", "Un insieme di righe. Può stare sul disco, e allora è **persistente**: spegni la macchina e la ritrovi. Oppure solo in memoria, ed è **non persistente**."],
  result: ["Result set", "Result set", "Un altro nome per una tabella non persistente: di solito, quello che torna da una query. Ha righe e colonne come le altre, e sparisce appena l'hai usato. Questo è il risultato di «i conti con più di 100 dollari»."],
  pk: ["Chiave primaria", "Chiave primaria (primary key)", "Una o più colonne che identificano ogni riga della tabella in cui stanno."],
  fk: ["Chiave esterna", "Chiave esterna (foreign key)", "Una o più colonne che, insieme, identificano una riga di un'**altra** tabella. `product_cd` porta a `product`, che qui non si vede."],
};
export const RICH = ACCOUNT.rows.filter((r) => +r[3] > 100).map((r) => [r[0], r[3]]);
function Vocabulary() {
  const [on, setOn] = useState("riga"), Frame = ({ at, color }) => <rect x={at.x - 6} y={at.y - 6} width={at.w + 12} height={at.h + 12} rx={8} fill="none" stroke={color} strokeWidth={3} />;
  return (
    <>
      <Scene h={(w) => (w < 720 ? 546 : 398)} label={`Tabelle della banca sul disco e un risultato in memoria: in evidenza ${WORDS[on][0]}`}>
        {(w) => {
          const s = w < 720, a = lay({ ...ACCOUNT, x: s ? (w - 306) / 2 : w * 0.06, y: s ? 12 : 20, bare: s, pad: s ? 5 : 8 }), c = lay({ ...CUSTOMER, x: s ? 10 : w * 0.06, y: s ? 204 : 240, bare: s, pad: s ? 6 : 8 }), r = lay({ name: "result set", cols: [{ name: "account_id" }, { name: "balance" }], rows: RICH, x: s ? 14 : w * 0.66, y: s ? 366 : 46, pad: s ? 9 : 14 });
          const dx = s ? w - 72 : w * 0.445, dy = s ? 306 : 352, mx = s ? w - 78 : w * 0.66 + r.w / 2, my = s ? 466 : 270, disk = on === "tabella", ram = on === "result", dim = (x) => (on === "result" ? x === "r" : on === "tabella" ? x === "a" : x !== "r") ? 1 : 0.38;
          return (
            <>
              <g opacity={disk || !ram ? 1 : 0.4}><Disk x={dx} y={dy} w={s ? 122 : 172} at={0.4} lit={disk} color={INK.account} /></g><Label x={dx} y={dy + 22} color={disk ? "#fcd34d" : "#8b949e"} bold={disk}>{s ? "disco: resta" : "sul disco: resta"}</Label>
              <Sheet at={a} color={INK.account} opacity={dim("a")} col={on === "colonna" ? 3 : on === "pk" ? 0 : undefined} row={(i) => on === "riga" && i === 2 && INK.account} cell={(i, j) => on === "fk" && (j === 1 ? INK.product : j === 2 ? INK.customer : null)} off={(i) => on === "riga" && i !== 2} />
              <Sheet at={c} color={INK.customer} opacity={on === "tabella" || on === "riga" || on === "colonna" ? 0.38 : dim("c")} col={on === "pk" ? 0 : undefined} cell={(i, j) => on === "fk" && j === 0 && INK.customer} />
              {ram && <Glow x={r.x + r.w / 2} y={r.y + r.h / 2} r={150} color={C.ok} opacity={0.35} />}<Sheet at={r} color="#cbd5e1" opacity={ram ? 1 : dim("r")} />
              <g opacity={ram ? 1 : 0.4}><Dimm x={mx} y={my} w={s ? 132 : 230} h={s ? 48 : 58} cells={Array.from({ length: s ? 3 : 5 }, (_, i) => (i < 2 ? { text: "", color: ram ? C.ok : "#5b6a7a" } : null))} /></g><Label x={mx} y={my + 22} color={ram ? "#6ee7b7" : "#8b949e"} bold={ram}>{s ? "memoria: sparisce" : "in memoria: sparisce"}</Label>
              {on === "entita" && <><Frame at={a} color={INK.account} /><Frame at={c} color={INK.customer} /></>}{disk && <Frame at={a} color={INK.account} />}{ram && <Frame at={r} color={C.ok} />}
            </>
          );
        }}
      </Scene>
      <Choose items={Object.entries(WORDS).map(([id, [name]]) => [id, name])} on={on} set={setOn} label="La parola" />
      <About title={WORDS[on][1]} text={WORDS[on][2]} />
    </>
  );
}

const W = (F) => () => <><Defs /><F /></>;
export const scenes = { doppione: W(Twice), indirizzo: W(Address), mano: W(ByHand), vocabolario: W(Vocabulary) };
export const checks = [
  { name: "con la copia alla fine ci sono due cognomi, senza uno solo", got: () => [[...new Set(names("copia", 3))], [...new Set(names("solo", 3))]], want: [["Hall", "Smith"], ["Hall"]] },
  { name: "chi abita a Salem: tre righe con una colonna sola, due con quattro", got: () => [inSalem("una"), inSalem("quattro")], want: [["1", "2", "3"], ["2", "3"]] },
  { name: "libro, p. 6: i movimenti sul conto corrente di George sono 978 e 979", got: byHand, want: { c: "1", p: "CHK", a: "103", t: ["978", "979"] } },
  { name: "i conti con più di 100 dollari sono tre", got: () => RICH.map((r) => r[0]), want: ["104", "105", "106"] },
];

const P = "The Relational Model", P2 = "Some Terminology";
export const lessons = [
  {
    id: "ripetere", n: "8", part: P, title: "Che cosa si può ripetere, e che cosa no", subtitle: "Ridondanza e normalizzazione", pages: "6",
    open: `Abbiamo appena visto che ripetere un dato va bene: il numero di George sta in \`customer\`, e di nuovo in \`account\`. Allora perché non ripetere anche il nome, così si evita il join? È una tentazione vera, e nel lavoro torna ogni mese. Il modello relazionale dà una risposta netta: **le chiavi sì, il resto no**. Guardiamo che cosa succede a chi non ascolta.`,
    blocks: [
      { type: "text", ref: "relational", title: "Un'informazione, un posto", body: `Mettere in \`account\` il numero del cliente è giusto. Metterci anche nome e cognome no. Il posto del nome è \`customer\`, e le altre tabelle tengono solo \`cust_id\`. Sembra pignoleria, finché un cognome non cambia.` },
      { type: "scene", id: "doppione", title: "Sue cambia cognome", intro: "Vai avanti un passo alla volta, poi cambia tabella e rifallo." },
      { type: "text", title: "Una colonna, un'informazione", body: `Vale anche nell'altro verso: una colonna non deve contenere più informazioni insieme. Un \`name\` con nome e cognome, o un \`address\` con via, città, stato e codice postale in fila, sembra comodo finché non ti serve un pezzo solo.` },
      { type: "scene", id: "indirizzo", title: "Chi abita a Salem?", caption: "`LIKE '%Salem%'` vuol dire «contiene Salem». Con una colonna sola è tutto quello che si può chiedere, e Salem è anche il nome di una via." },
      { type: "text", title: "Si chiama normalizzazione", body: `Rifinire il progetto finché ogni informazione indipendente sta in un posto solo, chiavi esterne a parte, si chiama **normalizzazione** (*normalization*). La ridondanza che resta è quella che serve a collegare le tabelle, e niente di più.` },
      { type: "rule", body: "Le chiavi si ripetono. Tutto il resto sta in un posto solo." },
      { type: "work", body: "In un colloquio la domanda dopo è quasi sempre: «e quando denormalizzeresti?». Quando una lettura è troppo lenta, **l'hai misurata**, e un indice non è bastato. Allora ripeti un dato apposta. Da quel giorno tenere uguali le copie è compito tuo, e il database non ti avvisa se te ne dimentichi una." },
      { type: "check", id: "c-prezzo", q: "In un negozio la tabella `order_items` ha `product_id`, e in più una colonna con il prezzo pagato. Ma il prezzo sta già in `products`. È un errore di normalizzazione?", answer: 2, options: [
        ["Sì: con il join il prezzo si trova in `products`", "Si trova quello di oggi. Il giorno che lo aumenti, cambierebbero anche i totali degli ordini dell'anno scorso."],
        ["Sì, ma lo si accetta per avere letture più veloci", "Non è un compromesso sulla velocità. Senza quella colonna il dato si perde proprio."],
        ["No: sono due informazioni diverse", "Una è quanto costa il prodotto adesso, l'altra quanto è stato pagato quel giorno. Possono essere uguali per caso, ma cambiano per motivi diversi."]] },
    ],
    recap: ["Una chiave esterna è un dato ripetuto apposta. Nomi, prezzi e indirizzi stanno in un posto solo.", "Due copie dello stesso dato prima o poi dicono cose diverse.", "Una colonna contiene un'informazione sola. Tutto questo insieme è la normalizzazione."],
    words: [["Ridondanza (redundant data)", "Lo stesso dato scritto in più posti."], ["Normalizzazione (normalization)", "Sistemare le tabelle finché ogni informazione indipendente sta in un posto solo."]],
  },
  {
    id: "strada", n: "9", part: P, title: "I movimenti di George, a mano", subtitle: "La ricerca di prima, questa volta sulle tabelle", pages: "6",
    open: `Mettiamo insieme i pezzi. Con i fili, i movimenti di un conto si trovavano in [quattro passi](#rete). Rifacciamolo con le tabelle: vogliamo **i movimenti sul conto corrente di George Blake**. Lo faremo con le dita sulle righe, una volta sola. Più avanti basterà un comando, ma sotto quel comando succede esattamente questo.`,
    blocks: [
      { type: "text", ref: "relational", title: "Che cosa sappiamo, che cosa manca", body: `Si parte da quello che una persona direbbe a voce: George, Blake, conto corrente. Niente numeri. I numeri si scoprono strada facendo, e ognuno apre la tabella successiva.` },
      { type: "scene", id: "mano", title: "Tre valori da trovare", intro: "Vai avanti un passo alla volta." },
      { type: "text", title: "Che cosa è cambiato rispetto ai fili", body: `I passi sono sempre quattro, e a mano sono noiosi uguale. Eppure c'è una differenza. In ogni passo hai detto **quale riga cercavi**, non da dove passare. E l'ordine non era obbligato: potevi cominciare da \`product\`, o guardare prima tutti i conti correnti e poi scartare quelli degli altri.

Se la strada non è scritta nella domanda, a sceglierla può essere qualcun altro. Per questo la stessa ricerca sta in un comando solo, ed è il lavoro di SQL.` },
      { type: "check", id: "c-risparmio", q: "Adesso George vuole i movimenti del conto di **risparmio**. Quale valore si porta nella tabella `transaction`?", answer: 1, options: [
        ["`SAV`, il codice del prodotto", "Serve prima, per trovare la riga giusta in `account`. In `transaction` una colonna `product_cd` non c'è."],
        ["`104`, il numero del conto", "Da `account` esce il 104, ed è `account_id` che lega un movimento al suo conto. Troverai un addebito di 250 dollari."],
        ["`1`, il numero di George", "Nemmeno `cust_id` è in `transaction`. Un movimento sa di quale conto è, e il conto sa di chi è."]] },
    ],
    recap: ["Si parte da quello che si sa, e ogni tabella dà il valore per la successiva.", "Si dice quale riga si cerca, non la strada per arrivarci.", "Per questo la ricerca può stare in un comando solo."],
    words: [["Join a mano", "Trovare un valore in una tabella e usarlo per cercare nella prossima."]],
  },
  {
    id: "parole", n: "10", part: P2, title: "Le parole, sulla tabella vera", subtitle: "Sette definizioni da qui alla fine del libro", pages: "6–7",
    open: `Nelle ultime pagine sono passate parecchie parole nuove. Il libro a questo punto si ferma e le mette in fila, e facciamo lo stesso, ma indicandole sull'oggetto. Quasi tutte le hai già incontrate. Due meritano un po' di attenzione: **riga**, che è più di una fila di valori, e **result set**, una tabella che esiste solo per un momento.`,
    blocks: [
      { type: "scene", ref: "terms", id: "vocabolario", fig: "T1-1", title: "Sette parole", intro: "Scegli una parola e guarda dove sta." },
      { type: "text", title: "Un insieme non ha un ordine", body: `Nella definizione di tabella c'è una parola da prendere sul serio: **insieme**. Le righe non hanno un primo e un ultimo posto. Quelle che vedi per prime sono solo quelle che il server ha trovato per prime, e domani potrebbe trovarne altre.

Se ti serve un ordine lo devi chiedere, e c'è un'istruzione apposta (\`ORDER BY\`, nel capitolo 3). È una delle sorprese più comuni in produzione: una lista che per mesi esce in ordine, e un giorno no.` },
      { type: "check", id: "c-ordine", q: "Un test controlla che la prima riga di `SELECT * FROM account` sia il conto 103. Passa per un anno, poi fallisce. I dati sono giusti e nessuno ha toccato la query. Che cos'è successo?", answer: 0, options: [
        ["Niente di strano: quell'ordine non era promesso", "Una tabella è un insieme. Finché non chiedi un ordine, il server restituisce le righe come gli viene comodo. È il test che chiedeva troppo."],
        ["Il server ha un errore", "Le righe ci sono tutte, e sono giuste. L'ordine non faceva parte della domanda."],
        ["La chiave primaria si è rovinata", "La chiave primaria identifica le righe, non le mette in fila."]] },
    ],
    recap: ["Entità è la cosa, riga è la sua descrizione, colonna è un pezzo della descrizione.", "Una tabella è un insieme di righe, e un insieme non ha ordine.", "Il result set è una tabella che vive solo in memoria."],
    words: [["Entità (entity)", "Qualcosa che interessa a chi usa il database."], ["Colonna (column)", "Un singolo pezzo di informazione di una tabella."], ["Riga (row, record)", "Un insieme di valori che descrive una cosa per intero, o un fatto che la riguarda."], ["Tabella (table)", "Un insieme di righe: persistente sul disco, non persistente in memoria."], ["Result set", "Una tabella non persistente, di solito il risultato di una query."], ["Chiave primaria (primary key)", "Una o più colonne che identificano ogni riga della tabella."], ["Chiave esterna (foreign key)", "Una o più colonne che, insieme, identificano una riga di un'altra tabella."]],
  },
];
