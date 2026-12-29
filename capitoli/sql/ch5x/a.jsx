// Leggi: che legame serve, e quante righe escono davvero da un join
import { C } from "base";
import { ByKey, ByRange, BySelf, ByTwice } from "./draw.jsx";
import { EMPTY, INK, LOST, STAFF, TODAY } from "./data.js";

const LINKS = [
  { id: "key", name: "due tabelle, stesso valore", tone: C.ok, draw: () => <ByKey /> },
  { id: "twice", name: "la stessa tabella, due volte", tone: C.server, draw: () => <ByTwice /> },
  { id: "self", name: "una tabella con sé stessa", tone: C.client, draw: () => <BySelf /> },
  { id: "range", name: "un intervallo", tone: C.cache, draw: () => <ByRange /> },
];
export const exercises = [
  {
    id: "che-legame", part: "Leggi", title: "Che legame serve?", minutes: 5, trains: ["ponte", "duevolte", "capi", "intervallo"],
    fresh: "Nella teoria ogni tipo di join ha la sua lezione. Qui arrivano mescolati, detti da chi non sa che cosa sia un join.",
    open: `Adesso Marta ha tre negozi: Lecco, Como e Bergamo. Una bici presa in uno si può riportare in un altro, e i clienti nuovi di solito li porta un amico. Le sue richieste sono diventate più complicate.`,
    ask: `Per ogni richiesta: che legame deve costruire la query?`,
    work: {
      type: "sort", groups: LINKS,
      cases: [
        { id: "chi", text: "«I noleggi, con ⟦il cognome del cliente⟧.»", in: "key", say: "`rental.rider_id` rimanda a una riga di `rider`: il caso più comune." },
        { id: "giro", text: "«Di ogni noleggio, ⟦il negozio di partenza e quello di arrivo⟧.»", in: "twice", no: { key: "Il legame è quello, ma i negozi da trovare sono due. Con un join solo che nome stampi?", self: "Nessun negozio rimanda a un altro negozio. Sono i noleggi a puntare due volte a `shop`." }, say: "`shop` serve due volte: una per la partenza, una per l'arrivo." },
        { id: "amico", text: "«Ogni cliente, con ⟦il cliente che l'ha portato⟧.»", in: "self", no: { key: "La seconda tabella qual è? L'amico è un cliente anche lui.", twice: "Qui è la riga di `rider` che punta a un'altra riga di `rider`. Non c'è una terza tabella in mezzo." }, say: "`invited_by` rimanda alla stessa tabella: un self-join." },
        { id: "sconto", text: "«La tariffa di ogni noleggio, ⟦secondo quanti giorni è durato⟧.»", in: "range", no: { key: "In `rental` non c'è scritta la tariffa. C'è un numero di giorni, che cade in una fascia." }, say: "Da un minimo a un massimo di giorni: non c'è un uguale." },
        { id: "casa", text: "«Ogni bici, con ⟦il suo negozio⟧.»", in: "key", no: { twice: "Il negozio di casa è uno solo." }, say: "Una chiave esterna, un join." },
        { id: "fiera", text: "«I noleggi cominciati ⟦mentre c'era una fiera⟧, e quale.»", in: "range", no: { key: "I noleggi non sanno niente delle fiere. Hanno solo una data." }, say: "La data del noleggio sta fra l'inizio e la fine della fiera." },
        { id: "coppie", text: "«Tutte ⟦le coppie di clienti⟧ della stessa città.»", in: "self", no: { range: "La città è uguale. Quello che manca è la seconda persona, e sta nella stessa tabella." }, say: "Due copie di `rider`, una per persona." },
      ],
    },
    path: [
      { from: "ponte", quote: "la prima cosa da cercare sono le chiavi esterne", text: "Parti dalle chiavi esterne: chi rimanda a chi? E quante volte?" },
      { from: "duevolte", quote: "Sono due ricerche diverse nella stessa tabella", text: "Se ti servono due nomi presi dalla stessa tabella, le ricerche sono due." },
      { from: "capi", quote: "chiave esterna verso la sua stessa tabella", text: "Se una riga rimanda a un'altra riga della sua stessa tabella, non c'è nessuno in mezzo." },
      { from: "so", text: "Restano le richieste in cui nessuna colonna contiene il numero che cerchi. Che cosa hanno, al posto del numero?" },
    ],
    solution: { text: `Le due che si confondono sono **partenza e arrivo** e **l'amico**. In tutte e due la stessa tabella compare due volte in \`from\`, con due alias.

La differenza è chi punta. Nel primo caso una terza tabella, \`rental\`, punta due volte a \`shop\`. Nel secondo è \`rider\` che punta a sé stessa.` },
    traps: [
      { try: { giro: "key" }, shown: "«rental ha la chiave di shop, un join basta.»", say: "Ne ha due, `out_shop_id` e `back_shop_id`. Un join solo ne segue una." },
      { try: { amico: "twice" }, shown: "«rider compare due volte, quindi è come i due negozi.»", say: "Nella query sì. Ma il legame parte dalla tabella stessa, e si chiama self-join." },
    ],
    twin: {
      open: `Anche la banca ha le sue richieste.`, ask: `Che legame serve?`,
      work: { type: "sort", groups: LINKS, cases: [
        { id: "capo", text: "«Ogni dipendente ⟦con il suo capo⟧.»", in: "self", say: "`superior_emp_id` rimanda a `employee`." },
        { id: "filiali", text: "«Ogni conto, con ⟦la filiale in cui è nato e quella di chi l'ha aperto⟧.»", in: "twice", no: { key: "Le filiali da stampare sono due." }, say: "`branch` due volte: una dal conto, una dall'impiegato." },
        { id: "prodotto", text: "«Ogni conto, con ⟦il nome del prodotto⟧.»", in: "key", say: "`product_cd` è uguale nelle due tabelle." },
        { id: "offerta", text: "«Chi è stato assunto ⟦mentre il mutuo era in vendita⟧.»", in: "range", no: { key: "Fra `employee` e `product` non c'è nessuna chiave." }, say: "Una data fra altre due." },
        { id: "torneo", text: "«Le partite di un torneo ⟦fra i cassieri⟧.»", in: "self", no: { twice: "Chi è la terza tabella?" }, say: "Un self-join, e senza uguale." },
      ] },
      solution: "Un trucco: di' a voce «di questa riga voglio sapere…». Se quello che manca è scritto in un'altra riga della stessa tabella, è un self-join.",
    },
  },
  {
    id: "quante-copie", part: "Leggi", title: "Quante volte compare ognuno", minutes: 6, trains: ["on", "esclusi", "valanga"],
    fresh: "La teoria toglie una riga da una tabella, e aggiunge un doppione in un quiz. Qui i join sono due, e ognuno può moltiplicare un cliente o farlo sparire.",
    open: `Marta vuole vedere quali bici ha provato ogni cliente. Due noleggi hanno \`bike_id\` vuoto: riguardano una bici **rubata**, e quando l'hanno tolta dall'elenco nessuno ha saputo che numero metterci.`,
    ask: `Prima di eseguire: quante righe del risultato avrà ogni cliente?`,
    work: {
      type: "predict", db: LOST, tones: INK, show: ["rider", "rental", "bike"], table: "rider", max: 9,
      sql: `SELECT c.lname, b.model\nFROM rider c INNER JOIN rental t\n  ON c.rider_id = t.rider_id\n  INNER JOIN bike b\n  ON t.bike_id = b.bike_id;`,
      then: { q: "Nel risultato ci sono tre cognomi diversi. Che cosa ha contato Marta?", answer: 2, options: [
        ["I suoi clienti", "Sono cinque. Due non hanno trovato compagno, in due punti diversi della query."],
        ["I clienti che hanno noleggiato almeno una volta", "Weber ha noleggiato. Il suo noleggio si è perso al secondo join."],
        ["I clienti con almeno un noleggio di una bici che c'è ancora", "Per arrivare in fondo bisogna trovare compagno a **tutti** i join."],
      ] },
    },
    path: [
      { from: "on", quote: "tiene tutte le coppie per cui la condizione è vera", text: "Il primo join: per ogni cliente, quante righe di `rental` hanno il suo numero? Tante coppie quante sono." },
      { from: "esclusi", quote: "per quella riga il join fallisce, e la riga non entra nel risultato", text: "Chi non ne ha nessuna è già fuori." },
      { from: "valanga", quote: "si unisce a quello che è uscito dal primo join", text: "Il secondo join lavora sulle righe **rimaste**, una alla volta. Un `bike_id` vuoto che cosa trova?" },
      { from: "so", text: "Per ogni cliente, quindi: conta i suoi noleggi, e togli quelli con la bici rubata." },
    ],
    solution: { text: `Rossi 3, Moretti 1, Colombo 1. **Conti** sparisce al primo join, perché non ha noleggi. **Weber** sparisce al secondo, perché l'unico che ha è della bici rubata. Colombo ne perde uno su due, ed è il caso che si nota di meno: il cognome c'è ancora.

Un join può moltiplicare le righe e può perderle, e due join possono fare tutte e due le cose nella stessa query. Per questo contare le righe del risultato dice poco, se non sai da dove vengono.` },
    traps: [
      { try: { 0: 3, 1: 0, 2: 1, 3: 1, 4: 2, then: 1 }, shown: "Rossi 3, Weber 1, Moretti 1, Colombo 2", say: "Sono i noleggi di ognuno. Manca ancora il secondo join, che non trova la bici rubata." },
      { try: { 0: 1, 1: 0, 2: 0, 3: 1, 4: 1, then: 2 }, shown: "Una riga a testa", say: "Rossi ha tre noleggi, quindi tre coppie valide: il join le tiene tutte." },
    ],
    twin: {
      open: `La banca ha aperto il reparto Marketing, per ora vuoto. E ha assunto Rossi, che un reparto non ce l'ha ancora.`, ask: `Quante righe avrà ogni reparto?`,
      work: { type: "predict", db: EMPTY, tones: INK, show: ["department", "employee"], table: "department", max: 9, sql: `SELECT d.name, e.lname\nFROM department d INNER JOIN employee e\n  ON d.dept_id = e.dept_id;`,
        then: { q: "E Rossi?", answer: 0, options: [["Non compare: `null` non è uguale a nessun `dept_id`", "Manca il reparto, manca la coppia."], ["Compare con il reparto vuoto", "Lo farebbe un outer join, che è nel capitolo 10."], ["Compare accanto a Marketing, che è libero", "Il join guarda i valori. «Libero» per lui non vuol dire niente."]] } },
      solution: "Operations 2, Loans 1, Administration 2, Marketing 0. Le cinque righe sembrano un elenco completo, e mancano un reparto e una persona.",
    },
  },
  {
    id: "elettriche-triple", part: "Leggi", title: "Un'elettrica in tre negozi", minutes: 6, trains: ["cartesiano", "virgola"],
    fresh: "Nella teoria il prodotto cartesiano riguarda tutta la query. Qui due tabelle su tre sono legate bene, e le righe sembrano quasi giuste.",
    open: `Il collega ha scritto con le virgole la query per i noleggi delle elettriche di oggi. Marta la stampa e chiede: «Perché la stessa bici è in tre città?».`,
    ask: `Quante volte compare ogni noleggio?`,
    work: {
      type: "predict", db: TODAY, tones: INK, show: ["rental", "bike", "shop"], table: "rental", max: 9,
      sql: `SELECT t.rental_id, s.city\nFROM rental t, bike b, shop s\nWHERE t.bike_id = b.bike_id\n  AND b.kind = 'ebike';`,
      then: { q: "Marta voleva il negozio di casa di ogni bici. Che cosa manca nella `where`?", answer: 1, options: [
        ["`AND t.rental_id = s.shop_id`", "Un numero di noleggio e un numero di negozio non indicano la stessa cosa, anche se qualche volta coincidono."],
        ["`AND b.home_shop_id = s.shop_id`", "Tre tabelle, due legami: mancava il secondo."],
        ["Un `DISTINCT` dopo `SELECT`", "Le righe sono già tutte diverse: cambia la città."],
      ] },
    },
    path: [
      { from: "virgola", quote: "Ogni tabella dopo la prima va legata a quelle che ci sono già", text: "Tre tabelle: quanti legami dovrebbero esserci, e quanti ne trovi nella `where`?" },
      { from: "cartesiano", quote: "ha unito ogni riga della prima con ogni riga della seconda", text: "Quello che non è legato si combina con tutto." },
      { from: "so", text: "Prima fai lavorare il filtro: quali noleggi restano? Poi ognuno di quelli incontra quanti negozi?" },
    ],
    solution: { text: `Tre noleggi di elettriche, per tre negozi: **nove righe**. Gli altri due noleggi non passano il filtro e restano a zero.

È il prodotto cartesiano che si vede di meno: non un milione di righe, solo tre volte il giusto. Con \`INNER JOIN\` il server avrebbe chiesto la sua \`on\`, e la query non sarebbe partita.` },
    traps: [
      { try: { 0: 1, 1: 0, 2: 1, 3: 0, 4: 1, then: 1 }, shown: "Una volta ciascuno", say: "Sarebbe così con tutti e due i legami. Qui `shop` non è legata a niente." },
      { try: { 0: 3, 1: 3, 2: 3, 3: 3, 4: 3, then: 1 }, shown: "Tre volte tutti", say: "Il 2 è una city e il 4 una mountain bike: il filtro li toglie." },
    ],
    twin: {
      open: `Alla banca: nome, reparto e filiale di ogni dipendente. Le virgole, di nuovo.`, ask: `Quante volte compare ogni dipendente?`,
      work: { type: "predict", db: STAFF, tones: INK, show: ["employee", "department", "branch"], table: "employee", max: 9, sql: `SELECT e.lname, d.name, b.name\nFROM employee e, department d, branch b\nWHERE e.dept_id = d.dept_id;`,
        then: { q: "Le righe adesso sono 24. Se la banca apre una quinta filiale?", answer: 2, options: [["Restano 24", "La filiale nuova si combina con tutti, come le altre."], ["25", "Si aggiunge una riga per ogni dipendente, non una in tutto."], ["30", "Sei dipendenti per cinque filiali. Una query giusta non cambierebbe, perché nella filiale nuova non lavora ancora nessuno."]] } },
      solution: "Quattro volte ciascuno, una per filiale. Se un report cresce ogni volta che apre una filiale, manca un legame con `branch`.",
    },
  },
];
