// Leggi: una risposta per tutti o una per riga, e quante righe escono
import { C } from "base";
import { NoneAtAll, OneForAll, OnePerRow } from "./draw.jsx";
import { Balances, Chiefs, Guests, Lasts, Prices, UP, empties, one, rows, touched } from "./scenes.jsx";
import { CHIEFS, GUESTS, LASTS, PRICES, TUCKER } from "./data.js";

const KIND = [
  { id: "una", name: "una per tutti", tone: C.cache, draw: () => <OneForAll /> },
  { id: "riga", name: "una per ogni riga", tone: C.ok, draw: () => <OnePerRow /> },
  { id: "no", name: "nessuna subquery", tone: C.idle, draw: () => <NoneAtAll /> },
];
const g = (sql) => rows(GUESTS, sql).length, h = (sql) => rows(CHIEFS, sql).length, p = (c) => rows(PRICES, `SELECT bike_id FROM bike WHERE price ${c}`).length, t = (c) => rows(TUCKER, `SELECT account_id FROM account WHERE avail_balance ${c}`).length;
const gone = (w) => touched(GUESTS, `DELETE FROM rider r WHERE ${w}`);
export const exercises = [
  {
    id: "quante-risposte", part: "Leggi", title: "Una risposta sola, o tante", minutes: 5, trains: ["tipi", "correlata", "quadro"],
    fresh: "La teoria parte dalla query e dice se è correlata. Qui c'è solo la frase di Marta, e la query va immaginata.",
    open: `Marta chiede, e tu devi decidere **prima di scrivere**. Per rispondere serve un numero che vale per tutti? Ne serve uno diverso per ogni riga? O la risposta è già scritta sulla riga, e la subquery non serve?`,
    ask: `Quante risposte deve dare la subquery?`,
    work: { type: "sort", groups: KIND, cases: [
      { id: "tutti", text: "«I noleggi più cari ⟦della media di tutti⟧.»", in: "una", say: "La media di tutti è un numero solo, uguale per ogni noleggio." },
      { id: "loro", text: "«I noleggi più cari della media ⟦del loro negozio⟧.»", in: "riga", no: { una: "Con una media sola confronteresti Como con i prezzi di Lecco." }, say: "La media cambia con il negozio scritto sulla riga." },
      { id: "luglio", text: "«I noleggi ⟦di luglio⟧, dal più caro.»", in: "no", no: { una: "Quale valore dovresti cercare? Le date di luglio le sai già." }, say: "La data è sulla riga, i confini di luglio li scrivi tu." },
      { id: "vecchia", text: "«La bici comprata ⟦prima di tutte le altre⟧.»", in: "una", say: "La data più vecchia è una. La cerchi, poi la confronti." },
      { id: "vecchie", text: "«Di ogni negozio, la bici comprata ⟦prima delle altre sue⟧.»", in: "riga", no: { una: "Una data sola andrebbe bene per un negozio solo." }, say: "Ogni negozio ha la sua data più vecchia." },
      { id: "terzo", text: "«I clienti che hanno speso più ⟦di quanto ha speso il cliente 3⟧.»", in: "una", no: { riga: "Il cliente 3 è sempre lo stesso, qualunque riga guardi." }, say: "Il numero è uno, anche se per trovarlo serve una somma." },
      { id: "officina", text: "«Le bici riparate ⟦più volte di quante sono uscite⟧.»", in: "riga", say: "Le uscite vanno contate bici per bici." },
      { id: "quaranta", text: "«I noleggi ⟦da più di 40 euro⟧.»", in: "no", say: "40 l'ha detto Marta. Non c'è niente da cercare." },
    ] },
    path: [
      { from: "tipi", quote: "le manca un pezzo", text: "Prova a rispondere alla parte evidenziata **senza** avere in mano nessuna riga. Ci riesci?" },
      { from: "case", text: "Prendi due noleggi di negozi diversi. Il numero con cui li confronti è lo stesso?" },
      { from: "so", text: "«Suo», «loro», «delle altre sue»: a chi si riferiscono?" },
    ],
    solution: { text: `Se la parte evidenziata si può calcolare con gli occhi chiusi, la subquery è **non correlata**: una risposta, buona per tutti. Se per calcolarla devi prima chiedere «di chi?», è **correlata**.

Le parole che la tradiscono sono piccole: *suo*, *loro*, *di ogni*. Se le perdi, la query parte lo stesso, e confronta tutti con lo stesso numero.` },
    traps: [
      { try: { loro: "una" }, shown: "«Del loro negozio»: una per tutti", say: "È l'errore più comune, e non dà nessun avviso: Lecco, che costa di più, si prende quasi tutte le righe." },
      { try: { terzo: "riga" }, shown: "«Il cliente 3»: una per riga", say: "C'è un confronto fra clienti, ma il termine di paragone non si muove." },
    ],
    twin: {
      open: `La direttrice della banca, davanti a conti e impiegati.`, ask: `Quante risposte deve dare la subquery?`,
      work: { type: "sort", groups: KIND, cases: [
        { id: "media", text: "«I conti sopra la media ⟦del loro prodotto⟧.»", in: "riga", say: "Un libretto si confronta con i libretti." },
        { id: "ultimo", text: "«Il conto ⟦aperto per ultimo⟧.»", in: "una", say: "La data più recente è una." },
        { id: "due", text: "«I conti ⟦della filiale 2⟧.»", in: "no", say: "Il numero della filiale è sul conto." },
        { id: "capo", text: "«Gli impiegati assunti ⟦prima del loro capo⟧.»", in: "riga", no: { una: "Ognuno ha il suo capo, con la sua data." }, say: "La data da confrontare è quella di una persona diversa ogni volta." },
        { id: "smith", text: "«Gli impiegati assunti ⟦prima di Smith⟧.»", in: "una", no: { no: "La data di Smith non la sai: va cercata." }, say: "Smith è uno, la sua data anche." },
      ] },
      solution: "«Prima del loro capo» e «prima di Smith» si somigliano, e per chi ha Smith come capo danno la stessa risposta. Per tutti gli altri no.",
    },
  },
  {
    id: "chi-e-venuto", part: "Leggi", title: "Chi è venuto, e chi mai", minutes: 6, trains: ["lista", "null", "campanello"],
    fresh: "La teoria prova `not in`, `exists` e il join in lezioni diverse. Qui lavorano sugli stessi dati, e tre danno numeri diversi.",
    open: `Quattro clienti e cinque noleggi. Il noleggio 4 l'ha fatto un turista di passaggio, che non si è registrato: \`rider_id\` è **null**. Marta vuole sapere chi è venuto e chi non è mai venuto.`,
    ask: `Quante righe dà ogni query?`,
    work: { type: "forecast", view: Guests, asks: [
      { id: "in", q: "`FROM rider WHERE rider_id IN (SELECT rider_id FROM rental)`", unit: "righe", got: () => g("SELECT rider_id FROM rider WHERE rider_id IN (SELECT rider_id FROM rental)"), slips: [{ got: () => 4, say: "Hai contato i noleggi con un cliente. Weber compare tre volte nella lista, ma è una riga di `rider`." }, { got: () => 0, say: "Con `IN` il null non fa danni: basta un sì." }], say: "Rossi e Weber." },
      { id: "join", q: "`FROM rider r INNER JOIN rental t ON t.rider_id = r.rider_id`", unit: "righe", got: () => g("SELECT r.rider_id FROM rider r INNER JOIN rental t ON t.rider_id = r.rider_id"), slips: [{ got: () => 2, say: "Il join fa una riga per coppia: Weber esce una volta per ogni suo noleggio." }, { got: () => 5, say: "Il noleggio senza cliente non trova compagno." }], say: "Rossi una volta, Weber tre." },
      { id: "notin", q: "`FROM rider WHERE rider_id NOT IN (SELECT rider_id FROM rental)`", unit: "righe", got: () => g("SELECT rider_id FROM rider WHERE rider_id NOT IN (SELECT rider_id FROM rental)"), slips: [{ got: () => 2, say: "Conti e Riva, sarebbe giusto. Ma nella lista c'è un null, e nessuno può dire di essere diverso da lui." }], say: "Nessuna. Il turista ha svuotato la risposta." },
      { id: "notex", q: "`FROM rider r WHERE NOT EXISTS (SELECT 1 FROM rental t WHERE t.rider_id = r.rider_id)`", unit: "righe", got: () => g("SELECT rider_id FROM rider r WHERE NOT EXISTS (SELECT 1 FROM rental t WHERE t.rider_id = r.rider_id)"), slips: [{ got: () => 0, say: "Per Conti la subquery non trova nessuna riga, null o non null. Quindi `NOT EXISTS` è vero." }], say: "Conti e Riva." },
    ] },
    path: [
      { from: "lista", quote: "la domanda è solo se c'è", text: "Per la prima, passa i quattro clienti uno per uno, non i noleggi." },
      { from: "null", quote: "Con not in serve il contrario: tutti sì", text: "Per la terza, scrivi la lista per intero e prova con Conti, il cliente 2." },
      { from: "so", text: "Per l'ultima: con `rider_id = 2`, quante righe trova la subquery?" },
    ],
    solution: { text: `2, 4, 0, 2. La prima e l'ultima dovrebbero dividersi i quattro clienti, e lo fanno: due e due. La terza dice di fare lo stesso lavoro dell'ultima, e dà zero.

È un controllo che non costa niente: **chi è venuto più chi non è venuto deve fare tutti**. Se 2 più 0 non fa 4, c'è un null.` },
    traps: [
      { try: { notin: "2" }, shown: "NOT IN: 2", say: "È la risposta che ci si aspetta. In un report nessuno controllerebbe, e «zero clienti mai venuti» sembra anche una bella notizia." },
      { try: { join: "2" }, shown: "INNER JOIN: 2", say: "Il join non si chiede se il compagno c'è: li prende tutti." },
    ],
    twin: {
      open: `Sei impiegati della banca, e il numero del loro capo. Il presidente non ne ha.`, ask: `Quante righe dà ogni query?`,
      work: { type: "forecast", view: Chiefs, asks: [
        { id: "b", q: "`WHERE emp_id IN (SELECT superior_emp_id FROM employee)`", unit: "righe", got: () => h("SELECT emp_id FROM employee WHERE emp_id IN (SELECT superior_emp_id FROM employee)"), slips: [{ got: () => 5, say: "Cinque sono gli impiegati **con** un capo. Qui si cercano i capi." }], say: "1, 3 e 4." },
        { id: "nb", q: "`WHERE emp_id NOT IN (SELECT superior_emp_id FROM employee)`", unit: "righe", got: () => h("SELECT emp_id FROM employee WHERE emp_id NOT IN (SELECT superior_emp_id FROM employee)"), slips: [{ got: () => 3, say: "Senza il null del presidente sarebbero tre." }], say: "Il null è quello del presidente." },
        { id: "nf", q: "La stessa, con `WHERE superior_emp_id IS NOT NULL` nella subquery", unit: "righe", got: () => h("SELECT emp_id FROM employee WHERE emp_id NOT IN (SELECT superior_emp_id FROM employee WHERE superior_emp_id IS NOT NULL)"), slips: [{ got: () => 0, say: "Il null adesso è fuori dalla lista." }], say: "2, 5 e 6." },
      ] },
      solution: "Tre capi e tre che non lo sono: sei, cioè tutti. Il controllo torna solo quando il null è fuori dalla lista.",
    },
  },
  {
    id: "tutti-o-uno", part: "Leggi", title: "Più cara di tutte, o di una", minutes: 6, trains: ["all", "any"],
    fresh: "Nella teoria la lista ha due valori. Qui ne ha tre, due bici costano uguale, e una delle liste è vuota.",
    open: `Il listino di Marta, in ordine di prezzo. Ogni condizione confronta il prezzo di **ogni** bici con i prezzi di un tipo. Attento a chi costa **uguale**, e all'ultima: di tandem Marta non ne ha.`,
    ask: `Quante bici restano?`,
    work: { type: "forecast", view: Prices, asks: [
      { id: "ga", q: "`price > ALL` (i prezzi delle mtb)", unit: "bici", got: () => p("> ALL (SELECT price FROM bike WHERE kind = 'mtb')"), slips: [{ got: () => 4, say: "Quello è `> ANY`. Qui bisogna superare anche la più cara." }, { got: () => 3, say: "La mtb da 25 non è più cara di se stessa." }], say: "Le due elettriche, sopra 25." },
      { id: "gy", q: "`price > ANY` (i prezzi delle mtb)", unit: "bici", got: () => p("> ANY (SELECT price FROM bike WHERE kind = 'mtb')"), slips: [{ got: () => 2, say: "Quello è `> ALL`. Con `ANY` basta superarne una, la meno cara." }, { got: () => 6, say: "Chi costa 15 non supera nessuna mtb: la più economica è a 15." }], say: "Tutte quelle sopra 15." },
      { id: "ly", q: "`price < ANY` (i prezzi delle elettriche)", unit: "bici", got: () => p("< ANY (SELECT price FROM bike WHERE kind = 'ebike')"), slips: [{ got: () => 5, say: "Quello è sotto la meno cara, cioè `< ALL`. Volta, a 35, sta sotto Grigna." }], say: "Tutte quelle sotto 40, Volta compresa." },
      { id: "em", q: "`price > ALL` (i prezzi dei tandem)", unit: "bici", got: () => p("> ALL (SELECT price FROM bike WHERE kind = 'tandem')"), slips: [{ got: () => 0, say: "Quale tandem ha detto di no? Nessuno: non ce ne sono." }], say: "Nessun tandem può smentirla, quindi è vero per tutte." },
    ] },
    path: [
      { from: "all", quote: "solo se il confronto riesce con ogni valore", text: "Prima di contare, trova la mtb con cui è più difficile vincere." },
      { from: "any", quote: "la condizione è vera appena un confronto riesce", text: "E quella con cui è più facile." },
      { from: "so", text: "Per l'ultima, cerca un tandem che faccia fallire il confronto." },
    ],
    solution: { text: `\`> ALL\` è sopra il massimo, \`> ANY\` sopra il minimo, \`< ANY\` sotto il massimo.

La lista vuota è il caso da ricordare. Se scrivi male \`'tandm'\`, \`> ALL\` non ti dice che non c'è: ti dà **tutte** le bici. Con \`> (SELECT MAX(price) …)\` ne avresti avute zero.` },
    traps: [
      { try: { gy: "2" }, shown: "> ANY: 2", say: "In italiano «più cara di qualunque mtb» vuol dire di tutte. In SQL `ANY` vuol dire almeno una." },
      { try: { em: "0" }, shown: "> ALL su niente: 0", say: "Sembra logico: niente da confrontare, niente righe. Ma `ALL` cerca un no, e non lo trova." },
    ],
    twin: {
      open: `Sei conti. La lista sono i due saldi del cliente 3.`, ask: `Quanti conti restano?`,
      work: { type: "forecast", view: Balances, asks: [
        { id: "a", q: "`< ALL` (i saldi del cliente 3)", unit: "conti", got: () => t("< ALL (SELECT avail_balance FROM account WHERE cust_id = 3)"), slips: [{ got: () => 4, say: "Quelli sono sotto 2500. Bisogna stare sotto tutti e due." }], say: "Solo quello da 100." },
        { id: "b", q: "`= ANY` (i saldi del cliente 3)", unit: "conti", got: () => t("= ANY (SELECT avail_balance FROM account WHERE cust_id = 3)"), slips: [{ got: () => 0, say: "Uguale ad almeno uno: i due conti del cliente 3 lo sono." }], say: "È `IN`: i suoi due conti." },
        { id: "c", q: "`<> ANY` (i saldi del cliente 3)", unit: "conti", got: () => t("<> ANY (SELECT avail_balance FROM account WHERE cust_id = 3)"), slips: [{ got: () => 4, say: "Quello è `NOT IN`, cioè `<> ALL`. Qui basta essere diversi da **uno** dei due." }], say: "Nessuno è uguale a 500 e a 2500 insieme, quindi passano tutti." },
      ] },
      solution: "`<> any` non filtra quasi mai niente. Se lo trovi in una query, chi l'ha scritta voleva `not in`.",
    },
  },
  {
    id: "date-perse", part: "Leggi", title: "Le date dell'anno scorso", minutes: 6, trains: ["modificare"],
    fresh: "La teoria mostra tre conti e il risultato. Qui le righe toccate e quelle perse le conti tu, prima.",
    open: `A fine stagione \`bike.last_rent\` va aggiornata con l'ultimo noleggio. La tabella \`rental\` è stata svuotata a gennaio, quindi ci sono solo quelli **di quest'anno**. Due versioni:

**A.** \`UPDATE bike b SET last_rent = (SELECT MAX(t.day) FROM rental t WHERE t.bike_id = b.bike_id)\`

**B.** La stessa, con in fondo \`WHERE EXISTS (SELECT 1 FROM rental t WHERE t.bike_id = b.bike_id)\``,
    ask: `Che cosa succede alla tabella \`bike\`?`,
    work: { type: "forecast", view: Lasts, asks: [
      { id: "an", q: "**A**: quante righe modifica?", unit: "righe", got: () => touched(LASTS, UP.no), slips: [{ got: () => 2, say: "Due sono le bici con un noleggio. Ma senza `WHERE` l'`UPDATE` passa su tutte." }, { got: () => 3, say: "I noleggi sono tre. Si modificano le bici." }], say: "Tutte e quattro." },
      { id: "a0", q: "**A**: quante bici restano con `last_rent` null?", unit: "bici", got: () => empties("no"), slips: [{ got: () => 0, say: "Per Bernina e Grigna la subquery non trova noleggi." }, { got: () => 1, say: "Volta adesso ha una data. Guarda le altre." }], say: "Bernina e Grigna. Prima una data ce l'avevano." },
      { id: "bn", q: "**B**: quante righe modifica?", unit: "righe", got: () => touched(LASTS, UP.si), slips: [{ got: () => 4, say: "La `WHERE` ne lascia fuori alcune." }, { got: () => 3, say: "Per `EXISTS` due noleggi della stessa bici contano uno." }], say: "Lario e Volta." },
      { id: "b0", q: "**B**: quante bici restano con `last_rent` null?", unit: "bici", got: () => empties("si"), slips: [{ got: () => 2, say: "Bernina e Grigna non vengono toccate: tengono la data vecchia." }, { got: () => 1, say: "Volta era null, ma quest'anno è uscita." }], say: "Nessuna." },
    ] },
    path: [
      { from: "modificare", quote: "passa su tutte le righe della tabella", text: "Per la A, fai una riga alla volta: quali noleggi trova la subquery per la bici 2?" },
      { from: "case", text: "Quanto fa `MAX` di nessuna riga?" },
      { from: "so", text: "Volta parte da null. Nella B, `EXISTS` per lei è vero o falso?" },
    ],
    solution: { text: `Le due versioni danno lo stesso valore alle bici che sono uscite. Cambia che cosa succede **alle altre**: la A ci scrive sopra \`null\`, la B non le tocca.

Il numero che il server ti risponde è già un segnale. \`UPDATE 4\`, quando sai che quest'anno sono uscite due bici, vuol dire che ne hai modificate due di troppo.` },
    traps: [
      { try: { a0: "0" }, shown: "A, null: 0", say: "«Se non trova niente, lascia com'era.» Non è così: `SET` scrive quello che la subquery dà, anche se è niente." },
      { try: { b0: "1" }, shown: "B, null: 1", say: "Volta è nuova, ma ha un noleggio di luglio." },
    ],
    twin: {
      open: `Marta fa pulizia fra i clienti che non sono mai venuti. La tabella è quella di prima, con il noleggio del turista.`, ask: `Quante righe cancella \`DELETE FROM rider r WHERE …\`?`,
      work: { type: "forecast", view: Guests, asks: [
        { id: "a", q: "`NOT EXISTS (SELECT 1 FROM rental t WHERE t.rider_id = r.rider_id)`", unit: "righe", got: () => gone("NOT EXISTS (SELECT 1 FROM rental t WHERE t.rider_id = r.rider_id)"), slips: [{ got: () => 0, say: "Per Conti e Riva la subquery non trova niente." }], say: "Conti e Riva." },
        { id: "b", q: "`NOT EXISTS (SELECT 1 FROM rental t)`", unit: "righe", got: () => gone("NOT EXISTS (SELECT 1 FROM rental t)"), slips: [{ got: () => 2, say: "Manca il legame con `r`: la subquery è la stessa per tutti." }, { got: () => 4, say: "Di noleggi ce ne sono, quindi `NOT EXISTS` è falso per tutti." }], say: "Nessuna: qualche noleggio c'è sempre." },
        { id: "c", q: "`r.rider_id NOT IN (SELECT rider_id FROM rental)`", unit: "righe", got: () => gone("r.rider_id NOT IN (SELECT rider_id FROM rental)"), slips: [{ got: () => 2, say: "Il turista, di nuovo: nella lista c'è un null." }], say: "Nessuna, per colpa del null." },
      ] },
      solution: "Due modi di sbagliare, e tutti e due non cancellano niente. Con una `delete` è l'errore fortunato: l'altro, `exists` senza `not`, avrebbe tolto i clienti buoni.",
    },
  },
];
