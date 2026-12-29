// Leggi: quale elenco è completo, quante righe tornano, che cosa conta count
import { C } from "base";
import { AllAll, OneWhole, PairsOnly } from "./draw.jsx";
import { Bosses, Desks, Four, Have, Outs, Rides, one, rows } from "./scenes.jsx";
import { BOSS, DESK, HAVE, OUT, RIDES, TWINS } from "./data.js";

const KIND = [
  { id: "coppie", name: "solo le coppie", tone: C.client, draw: () => <PairsOnly /> },
  { id: "intero", name: "un elenco intero", tone: C.ok, draw: () => <OneWhole /> },
  { id: "tutte", name: "tutte le combinazioni", tone: C.cache, draw: () => <AllAll /> },
];
const n = (db, sql) => rows(db, sql).length;
const ride = (how) => n(RIDES, `SELECT b.bike_id FROM bike b ${how} JOIN rental t ON t.bike_id = b.bike_id`), boss = (how) => n(BOSS, `SELECT e.emp_id FROM employee e ${how} JOIN employee m ON e.superior_emp_id = m.emp_id`);
const AUG = (tail) => `SELECT b.bike_id FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id ${tail}`;
const MMK = (tail) => `SELECT c.cust_id FROM customer c LEFT JOIN account a ON a.cust_id = c.cust_id ${tail}`;
const nat = (db, a, b) => n(db, `SELECT 1 FROM ${a} NATURAL JOIN ${b}`);
export const exercises = [
  {
    id: "quale-intero", part: "Leggi", title: "Chi deve esserci per forza", minutes: 5, trains: ["quadro", "resta", "incrocio"],
    fresh: "La tabella della teoria va dalla domanda al join. Qui le domande sono quelle di Marta, che la parola join non la dice mai.",
    open: `Marta chiede elenchi, e non dice mai da quale tabella partire. Prima di scrivere, decidi **chi deve comparire anche se dall'altra parte non trova niente**. A volte nessuno, a volte un elenco intero. A volte deve comparire ogni coppia, anche quelle che non sono mai esistite.`,
    ask: `Che cosa deve esserci nel risultato?`,
    work: { type: "sort", groups: KIND, cases: [
      { id: "modello", text: "«I noleggi di luglio, ⟦con il modello della bici⟧.» Ogni noleggio ha la sua bici.", in: "coppie", no: { intero: "Funzionerebbe, ma non c'è nessun buco da tenere: la bici c'è sempre." }, say: "Ogni noleggio trova la sua bici, quindi nessuno si perde." },
      { id: "ultimo", text: "«Ogni bici, con l'ultimo cliente, ⟦se ne ha avuto uno⟧.»", in: "intero", say: "«Se» vuol dire che può mancare, e la bici va mostrata lo stesso." },
      { id: "griglia", text: "«Un foglio con ⟦ogni bici in ogni giorno⟧ di agosto, per segnare le prenotazioni.»", in: "tutte", no: { intero: "Le prenotazioni ancora non esistono: non c'è niente a cui attaccarsi." }, say: "Bici per giorni. Le caselle servono prima dei dati." },
      { id: "maiuscite", text: "«Le bici ⟦che non sono mai uscite⟧.»", in: "intero", no: { coppie: "Le bici mai uscite sono proprio quelle che una coppia non ce l'hanno." }, say: "Si tengono tutte le bici, poi si guarda chi è rimasto senza compagno." },
      { id: "elettrica", text: "«I clienti ⟦che hanno provato⟧ un'elettrica.»", in: "coppie", say: "Chi non l'ha provata non interessa." },
      { id: "zero", text: "«Quante volte è stata riparata ogni bici, ⟦anche zero⟧.»", in: "intero", say: "Lo zero viene da una bici senza riparazioni, e quella bici deve restare." },
      { id: "listino", text: "«Il listino nuovo: ⟦un prezzo per ogni tipo e per ogni stagione⟧.»", in: "tutte", say: "Tipi per stagioni, anche dove il prezzo è ancora da decidere." },
    ] },
    path: [
      { from: "quadro", quote: "quale elenco deve essere completo?", text: "Per ogni frase, cerca la parola che dice chi non può mancare." },
      { from: "case", text: "Immagina una bici appena comprata, che non è mai uscita. Marta si aspetta di vederla in quell'elenco?" },
      { from: "so", text: "Se vuole vedere coppie che nessuno ha ancora fatto, i dati che ci sono non bastano. Da dove vengono, allora?" },
    ],
    solution: { text: `«Se c'è», «anche zero», «mai»: tre parole che annunciano un **outer join**. «Ogni A con ogni B» annuncia un **cross join**. Se nessuna delle due compare, bastano le coppie.

«Mai uscite» inganna, perché in elenco finiscono solo alcune bici. Ma per trovarle bisogna prima **tenerle tutte**.` },
    traps: [
      { try: { maiuscite: "coppie" }, shown: "«Mai uscite»: solo le coppie", say: "Un inner join butta via proprio le righe che stai cercando." },
      { try: { zero: "coppie" }, shown: "«Anche zero»: solo le coppie", say: "Il numero più basso che un inner join può contare è uno." },
    ],
    twin: {
      open: `Stesse tre possibilità, in banca.`, ask: `Che cosa deve esserci nel risultato?`,
      work: { type: "sort", groups: KIND, cases: [
        { id: "capo", text: "«Tutti gli impiegati, con il nome del capo ⟦se ce l'hanno⟧.»", in: "intero", say: "Il presidente non ha un capo, e nell'elenco ci va." },
        { id: "filiale", text: "«I conti con ⟦il nome della filiale⟧.» Ogni conto è aperto in una filiale.", in: "coppie", say: "La filiale c'è sempre." },
        { id: "obiettivi", text: "«Una tabella degli obiettivi: ⟦ogni filiale, ogni prodotto⟧.»", in: "tutte", say: "Anche il mutuo nella filiale che non ne ha mai fatti." },
        { id: "deserti", text: "«I prodotti ⟦che nessuno ha comprato⟧.»", in: "intero", no: { coppie: "Quei prodotti non sono in coppia con nessun conto." }, say: "Prima tutti i prodotti, poi quelli rimasti soli." },
        { id: "aperti", text: "«I clienti ⟦che hanno aperto un conto nel 2004⟧.»", in: "coppie", say: "Chi non l'ha aperto non serve." },
        { id: "giorni", text: "«Quanti conti aperti al giorno in gennaio, ⟦anche nei giorni a zero⟧.»", in: "intero", say: "L'elenco intero è quello dei giorni. Prima bisogna fabbricarlo." },
      ] },
      solution: "«Tutti» e «ogni» sembrano chiedere sempre un elenco intero. Da sole non bastano: conta se l'altra parte può mancare, o se deve comparire sempre.",
    },
  },
  {
    id: "quante-tornano", part: "Leggi", title: "Quattro join, quattro numeri", minutes: 6, trains: ["mancano", "resta", "verso"],
    fresh: "Nella teoria solo una delle due tabelle ha righe che non trovano compagno. Qui ce l'hanno tutte e due.",
    open: `Quattro bici e cinque noleggi. Due bici non sono mai uscite. E il noleggio 3 è solo un casco: \`bike_id\` è **null**. La condizione è sempre \`ON t.bike_id = b.bike_id\`.`,
    ask: `Quante righe dà ogni join?`,
    work: { type: "forecast", view: Rides, asks: [
      { id: "inner", q: "`FROM bike b INNER JOIN rental t`", unit: "righe", got: () => ride("INNER"), slips: [{ got: () => 5, say: "Il noleggio del casco non trova nessuna bici." }, { got: () => 2, say: "Due sono le bici che escono. Ma Volta ha tre noleggi, e fa tre righe." }], say: "I quattro noleggi che hanno una bici." },
      { id: "left", q: "`FROM bike b LEFT JOIN rental t`", unit: "righe", got: () => ride("LEFT"), slips: [{ got: () => 4, say: "`LEFT` non vuol dire una riga per bici. Volta ne ha sempre tre, e due bici si aggiungono." }, { got: () => 7, say: "Il casco sta in `rental`, che qui non comanda." }], say: "Quattro, più Bernina e Grigna." },
      { id: "right", q: "`FROM bike b RIGHT JOIN rental t`", unit: "righe", got: () => ride("RIGHT"), slips: [{ got: () => 6, say: "Adesso comanda `rental`: le bici ferme non servono, il casco sì." }, { got: () => 4, say: "Manca il casco." }], say: "Tutti e cinque i noleggi, una riga ciascuno." },
      { id: "full", q: "`FROM bike b FULL OUTER JOIN rental t`", unit: "righe", got: () => ride("FULL OUTER"), slips: [{ got: () => 9, say: "Quattro più cinque conta due volte le coppie." }, { got: () => 11, say: "Sei più cinque conta due volte le quattro coppie." }], say: "Quattro coppie, due bici sole, un noleggio solo." },
    ] },
    path: [
      { from: "mancano", quote: "è il numero delle coppie che combaciano", text: "Comincia dall'inner: passa i noleggi, uno per uno." },
      { from: "verso", quote: "la tabella **a sinistra** decide quante righe ci sono", text: "Per gli altri, aggiungi a quel numero chi è rimasto solo **dalla parte che comanda**." },
      { from: "so", text: "Per il `FULL`, chi resta solo? Contali da tutte e due le parti." },
    ],
    solution: { text: `4, 6, 5, 7. C'è un modo solo di contarli: **le coppie, più i soli** della tabella che comanda.

• inner: 4
• left: 4 + 2 bici sole
• right: 4 + 1 noleggio solo
• full: 4 + 2 + 1

Funziona sempre, e in un colloquio si può fare a voce.` },
    traps: [
      { try: { left: "4" }, shown: "LEFT JOIN: 4", say: "Quattro sono le bici, e la coincidenza con l'inner join inganna. Un `LEFT JOIN` non ha un massimo: solo un minimo." },
      { try: { right: "4" }, shown: "RIGHT JOIN: 4", say: "Il noleggio senza bici va tenuto: a destra c'è lui." },
    ],
    twin: {
      trains: ["capo", "contrario"],
      open: `Sei impiegati, uniti a se stessi: \`ON e.superior_emp_id = m.emp_id\`. A sinistra \`e\`, l'impiegato. A destra \`m\`, il capo.`, ask: `Quante righe dà ogni join?`,
      work: { type: "forecast", view: Bosses, asks: [
        { id: "i", q: "`FROM employee e INNER JOIN employee m`", unit: "righe", got: () => boss("INNER"), slips: [{ got: () => 6, say: "Smith non ha un capo." }], say: "Cinque hanno un capo." },
        { id: "l", q: "`FROM employee e LEFT JOIN employee m`", unit: "righe", got: () => boss("LEFT"), slips: [{ got: () => 5, say: "Adesso Smith resta." }], say: "Uno per impiegato." },
        { id: "r", q: "`FROM employee e RIGHT JOIN employee m`", unit: "righe", got: () => boss("RIGHT"), slips: [{ got: () => 6, say: "Smith e Hawthorne sono capi due volte." }, { got: () => 5, say: "Mancano quelli che non comandano nessuno." }], say: "Cinque coppie, più i tre che non sono capi di nessuno." },
      ] },
      solution: "Coppie più soli. A sinistra l'unico solo è Smith: 5 + 1. A destra sono Barker, Gooding e Fleming: 5 + 3.",
    },
  },
  {
    id: "agosto", part: "Leggi", title: "Una riga non è un noleggio", minutes: 6, trains: ["zeri", "filtro"],
    fresh: "La teoria separa la condizione fuori posto e il conteggio sbagliato. Qui sono sulla stessa domanda, e si contano righe e valori insieme.",
    open: `Quante volte è uscita ogni bici ad **agosto**? Tutte le query partono da \`FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id\`. Cambia che cosa viene dopo, e che cosa si conta. Grigna, la bici 5, non è mai uscita.`,
    ask: `Prevedi i numeri.`,
    work: { type: "forecast", view: Outs, asks: [
      { id: "on", q: "In `ON` si aggiunge `AND t.day >= '2026-08-01'`. Quante righe?", unit: "righe", got: () => n(OUT, AUG("AND t.day >= '2026-08-01'")), slips: [{ got: () => 2, say: "Due sono i noleggi di agosto. Le altre due bici restano, con il posto vuoto." }, { got: () => 7, say: "La condizione conta: un noleggio di luglio non può fare da compagno." }], say: "Lario e Volta con il loro noleggio, Bernina e Grigna sole." },
      { id: "where", q: "Invece, dopo, `WHERE t.day >= '2026-08-01'`. Quante righe?", unit: "righe", got: () => n(OUT, AUG("WHERE t.day >= '2026-08-01'")), slips: [{ got: () => 4, say: "`WHERE` lavora sulle righe già fatte, e toglie quelle con il giorno vuoto." }, { got: () => 3, say: "Anche Grigna va via: il suo giorno è `null`." }], say: "Solo i due noleggi di agosto." },
      { id: "star", q: "Con la condizione in `ON` e `GROUP BY b.bike_id`: quanto fa `COUNT(*)` per Grigna?", unit: "", got: () => one(OUT, `SELECT COUNT(*) FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id AND t.day >= '2026-08-01' WHERE b.bike_id = 5 GROUP BY b.bike_id`), slips: [{ got: () => 0, say: "Zero noleggi, sì. Ma `COUNT(*)` conta le righe, e la riga di Grigna c'è." }], say: "Una riga, quella con il posto vuoto." },
      { id: "col", q: "E `COUNT(t.rental_id)`, sempre per Grigna?", unit: "", got: () => one(OUT, `SELECT COUNT(t.rental_id) FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id AND t.day >= '2026-08-01' WHERE b.bike_id = 5 GROUP BY b.bike_id`), slips: [{ got: () => 1, say: "In quella riga `t.rental_id` è `null`, e `COUNT` di una colonna i `null` non li conta." }], say: "Nessun valore da contare." },
    ] },
    path: [
      { from: "filtro", quote: "Il server prima accoppia, guardando on", text: "Per la prima, segna quali noleggi possono fare da compagno. Poi passa le quattro bici." },
      { from: "case", text: "Per la seconda, scrivi `t.day` accanto a ognuna delle righe del left join semplice. Quali superano la prova?" },
      { from: "so", text: "Per le ultime due, scrivi per intero la riga di Grigna: quante righe sono, e quanti valori?" },
    ],
    solution: { text: `4, 2, 1, 0. Le uniche combinazioni che rispondono a Marta sono la condizione in \`ON\` **e** \`COUNT(t.rental_id)\`.

Con \`WHERE\` il problema del conteggio non si vede: le bici a zero non ci sono proprio. Se poi correggi solo il filtro, compaiono tutte con un bell'1. Due errori che si coprono a vicenda.` },
    traps: [
      { try: { on: "2" }, shown: "Condizione in ON: 2 righe", say: "Così sarebbe un inner join. Il `LEFT` tiene ogni bici, anche quando la condizione in più non riesce." },
      { try: { star: "0" }, shown: "COUNT(*): 0", say: "Con un outer join un gruppo non è mai vuoto: per esistere deve avere almeno una riga." },
    ],
    twin: {
      open: `Quattro clienti della banca. Vuoi sapere chi ha un *money market*, \`MM\`. Si parte da \`FROM customer c LEFT JOIN account a ON a.cust_id = c.cust_id\`.`, ask: `Quante righe?`,
      work: { type: "forecast", view: Have, asks: [
        { id: "a", q: "In `ON`: `AND a.product_cd = 'MM'`", unit: "righe", got: () => n(HAVE, MMK("AND a.product_cd = 'MM'")), slips: [{ got: () => 2, say: "I clienti senza `MM` restano." }, { got: () => 6, say: "Il cliente 1 ha due conti, ma nessuno dei due può fare da compagno: una riga sola." }], say: "Uno per cliente." },
        { id: "b", q: "Dopo: `WHERE a.product_cd = 'MM'`", unit: "righe", got: () => n(HAVE, MMK("WHERE a.product_cd = 'MM'")), slips: [{ got: () => 4, say: "Qui i `null` vengono tolti." }], say: "I clienti 3 e 4." },
        { id: "c", q: "Dopo: `WHERE a.account_id IS NULL`, senza condizione sul prodotto", unit: "righe", got: () => n(HAVE, MMK("WHERE a.account_id IS NULL")), slips: [{ got: () => 2, say: "Il cliente 1 dei conti ne ha, solo non `MM`. Qui il prodotto non si guarda." }], say: "Solo il cliente 9, che non ha nessun conto." },
        { id: "d", q: "Tutte e due: `AND a.product_cd = 'MM'` in `ON`, e poi `WHERE a.account_id IS NULL`", unit: "righe", got: () => n(HAVE, MMK("AND a.product_cd = 'MM' WHERE a.account_id IS NULL")), slips: [{ got: () => 1, say: "Anche il cliente 1 resta senza compagno: i suoi conti non sono `MM`." }], say: "I clienti 1 e 9." },
      ] },
      solution: "Le ultime due sembrano la stessa domanda: «chi non ha conti» e «chi non ha un `MM`». La differenza sta tutta in che cosa può fare da compagno.",
    },
  },
  {
    id: "stesso-nome", part: "Leggi", title: "Il server legge le etichette", minutes: 5, trains: ["naturale", "incrocio"],
    fresh: "Nella teoria il numero dei nomi uguali lo dice la lente. Qui li trovi tu, leggendo quattro tabelle.",
    open: `Le quattro tabelle di Marta. Un apprendista ha scoperto \`NATURAL JOIN\` e lo usa dappertutto: «Tanto le colonne le trova da solo». Prima di dargli ragione, prova tu a fare il lavoro del server.`,
    ask: `Quante righe dà ogni join?`,
    work: { type: "forecast", view: Four, asks: [
      { id: "rb", q: "`rental NATURAL JOIN bike`", unit: "righe", got: () => nat(TWINS, "rental", "bike"), slips: [{ got: () => 4, say: "Quattro sono le bici. Le righe seguono i noleggi." }], say: "In comune c'è solo `bike_id`: una riga per noleggio." },
      { id: "sb", q: "`shop NATURAL JOIN bike`", unit: "righe", got: () => nat(TWINS, "shop", "bike"), slips: [{ got: () => 0, say: "Nessun nome in comune non vuol dire nessuna riga: vuol dire nessuna condizione." }, { got: () => 4, say: "Senza condizione, ogni bici va con ogni negozio." }], say: "Nessun nome in comune: 2 negozi per 4 bici." },
      { id: "tr", q: "`rental NATURAL JOIN repair`", unit: "righe", got: () => nat(TWINS, "rental", "repair"), slips: [{ got: () => 5, say: "Così sarebbe guardando solo `bike_id`. Ma anche `day` si chiama uguale." }, { got: () => 3, say: "Anche con tre riparazioni, devono coincidere bici **e** giorno." }], say: "Una sola: la bici 3 il 18 luglio." },
    ] },
    path: [
      { from: "naturale", quote: "prende tutte le colonne che hanno lo stesso nome", text: "Per ogni coppia di tabelle, cerchia i nomi che compaiono in tutte e due." },
      { from: "so", text: "Se i nomi cerchiati sono due, la condizione ha due pezzi. Come sono uniti?" },
      { from: "case", text: "E se non ce n'è nessuno? Quante coppie si possono fare con 2 e 4 righe?" },
    ],
    solution: { text: `5, 8, 1. Il primo è giusto, e basta a convincere l'apprendista. Gli altri due sbagliano in direzioni opposte: uno inventa righe, l'altro le perde.

\`day\` è il nome più pericoloso, insieme a \`name\`, \`price\` e \`note\`: ogni tabella ne ha uno, e **non parla mai della stessa cosa**.` },
    traps: [
      { try: { sb: "0" }, shown: "shop con bike: 0", say: "Un join che non sa su che cosa unire non si ferma: unisce tutto." },
      { try: { tr: "5" }, shown: "rental con repair: 5", say: "Quella è la risposta di `USING (bike_id)`, dove il nome lo scegli tu." },
    ],
    twin: {
      open: `Tre tabelle della banca, ridotte.`, ask: `Quante righe dà ogni join?`,
      work: { type: "forecast", view: Desks, asks: [
        { id: "ed", q: "`employee NATURAL JOIN department`", unit: "righe", got: () => nat(DESK, "employee", "department"), slips: [{ got: () => 0, say: "`lname` e `name` non sono lo stesso nome." }], say: "Solo `dept_id`: una riga per impiegato." },
        { id: "db", q: "`department NATURAL JOIN branch`", unit: "righe", got: () => nat(DESK, "department", "branch"), slips: [{ got: () => 6, say: "Un nome in comune c'è: `name`." }], say: "Nessun reparto si chiama come una filiale." },
        { id: "eb", q: "`employee NATURAL JOIN branch`", unit: "righe", got: () => nat(DESK, "employee", "branch"), slips: [{ got: () => 0, say: "Nessun nome in comune, quindi nessuna condizione." }], say: "4 impiegati per 2 filiali." },
      ] },
      solution: "`department` e `branch` non hanno niente a che fare, eppure il server trova una condizione. `employee` e `branch` nella banca vera un legame ce l'hanno: qui la colonna non c'è, e lui non lo dice.",
    },
  },
];
