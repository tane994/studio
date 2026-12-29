// Leggi: dove va una condizione, e quante righe escono
import { C } from "base";
import { AtGroup, AtHaving, AtWhere } from "./draw.jsx";
import { Accounts, BankTotals, Rentals, ShopTotals, Vals, Weekend, bankCount, como, one, rows, shopCount } from "./scenes.jsx";
import { ACC, OPEN, RENTS, VALS } from "./data.js";

const PLACES = [
  { id: "where", name: "where", tone: C.client, draw: () => <AtWhere /> },
  { id: "group", name: "group by", tone: C.cache, draw: () => <AtGroup /> },
  { id: "having", name: "having", tone: C.ok, draw: () => <AtHaving /> },
];
const r = (sql) => rows(RENTS, sql).length, a = (sql) => rows(ACC, sql).length;
export const exercises = [
  {
    id: "tre-posti", part: "Leggi", title: "Tre posti per una frase", minutes: 5, trains: ["primadopo", "having", "unacolonna"],
    fresh: "La teoria mostra una condizione alla volta, già in SQL. Qui sono pezzi di frasi, e bisogna capire se parlano di uno scontrino o di un mucchio.",
    open: `Marta detta i report a voce. In ogni frase c'è un pezzo che decide **quali righe entrano**, uno che decide **come dividerle**, o uno che decide **quali mucchi tenere**. Chi traduce la frase in SQL deve metterlo nel posto giusto, altrimenti il server si ferma. O, peggio, non si ferma.`,
    ask: `Il pezzo evidenziato, in quale clausola finisce?`,
    work: {
      type: "sort", groups: PLACES,
      cases: [
        { id: "ogni", text: "«Quanti noleggi ha fatto ⟦ogni negozio⟧.»", in: "group", say: "«Ogni» fa i mucchi." },
        { id: "cinquanta", text: "«I negozi ⟦con più di 50 noleggi⟧.»", in: "having", no: { where: "Su uno scontrino non c'è scritto quanti noleggi ha fatto il negozio." }, say: "Bisogna contare il mucchio, quindi averlo già fatto." },
        { id: "luglio", text: "«L'incasso di ogni negozio, ⟦solo per luglio⟧.»", in: "where", no: { having: "Dentro il mucchio di un negozio ci sono tanti mesi. Quale guarderebbe?" }, say: "La data è su ogni scontrino: quelli degli altri mesi non entrano." },
        { id: "ricchi", text: "«I noleggi ⟦da più di 40 euro⟧, contati per negozio.»", in: "where", no: { having: "I 40 euro sono di un noleggio, non del negozio." }, say: "Prima si scelgono gli scontrini, poi si contano." },
        { id: "incassato", text: "«I negozi ⟦che hanno incassato più di 400 euro⟧.»", in: "having", no: { where: "Nessuno scontrino arriva a 400 euro. È la somma." }, say: "Quasi le stesse parole di prima, ma qui i soldi sono del mucchio." },
        { id: "mese", text: "«L'incasso ⟦mese per mese⟧.»", in: "group", no: { where: "Non scarta niente: tutti i mesi ci sono." }, say: "Un altro modo di dire «per ogni mese»." },
        { id: "elettriche", text: "«Quante bici ⟦elettriche⟧ ha ogni negozio.»", in: "where", no: { group: "Così avresti una riga anche per le altre bici." }, say: "Il tipo è scritto su ogni bici." },
        { id: "media", text: "«I clienti ⟦che spendono in media più di 40 euro⟧.»", in: "having", say: "Una media esiste solo per un gruppo." },
      ],
    },
    path: [
      { from: "unacolonna", quote: "la parola da cercare è «per ogni», o «di ogni»", text: "Cerca prima i pezzi che dividono e non scartano niente." },
      { from: "having", quote: "esiste solo", text: "Per gli altri, prendi in mano **uno scontrino**. Riesci a rispondere sì o no guardando solo quello?" },
      { from: "so", text: "«Da più di 40 euro» compare due volte in forme simili. Di chi sono quei soldi, ogni volta?" },
    ],
    solution: { text: `La prova è sempre quella: **una riga in mano, e la domanda**. «Sei di luglio?» si può chiedere a uno scontrino, e va in \`where\`. «Sei più di 50?» no, e va in \`having\`.

Le parole non aiutano: «i noleggi da più di 40 euro» e «i clienti che spendono in media più di 40 euro» hanno lo stesso numero dentro.` },
    traps: [
      { try: { luglio: "having" }, shown: "«Solo per luglio» in having", say: "«Riguarda l'incasso, che è una somma, quindi having.» Ma la condizione è sulla data, e la data è di ogni scontrino." },
      { try: { incassato: "where" }, shown: "«Più di 400 euro» in where", say: "`WHERE paid > 400` cercherebbe un noleggio solo da 400 euro. Parte, e non trova niente." },
    ],
    twin: {
      open: `La direttrice della banca, davanti alla tabella \`account\`: una riga per conto, con prodotto, cliente, filiale e saldo.`, ask: `In quale clausola finisce il pezzo evidenziato?`,
      work: { type: "sort", groups: PLACES, cases: [
        { id: "due", text: "«I clienti ⟦con almeno due conti⟧.»", in: "having", say: "Si contano le righe del cliente." },
        { id: "corrente", text: "«Quanti conti ⟦correnti⟧ ha ogni filiale.»", in: "where", no: { having: "Il prodotto è scritto su ogni conto." }, say: "Prima si tolgono gli altri prodotti." },
        { id: "filiale", text: "«Il saldo totale, ⟦filiale per filiale⟧.»", in: "group", say: "Una riga per filiale." },
        { id: "vuoti", text: "«Per ogni prodotto, quanti conti ⟦sono a zero⟧.»", in: "where", no: { having: "`HAVING SUM(avail_balance) = 0` cercherebbe i prodotti a zero in tutto." }, say: "Lo zero è di un conto." },
        { id: "povere", text: "«Le filiali ⟦dove il conto più ricco è sotto i 5.000⟧.»", in: "having", no: { where: "Così toglieresti i conti ricchi, e le filiali resterebbero tutte." }, say: "«Il più ricco» è un massimo, quindi del gruppo." },
      ] },
      solution: "L'ultima è la più infida: con `where avail_balance < 5000` la query parte, e dà anche le filiali che hanno conti da un milione.",
    },
  },
  {
    id: "quante-righe", part: "Leggi", title: "Quante righe usciranno", minutes: 6, trains: ["mucchi", "piucolonne", "impliciti", "perespressioni"],
    fresh: "La teoria mostra i mucchi già fatti. Qui li devi fare a occhio, prima di vedere il risultato.",
    open: `Questi sono otto noleggi. Guarda bene le date: uno è dell'**anno scorso**. Saper dire quante righe escono, prima di premere Invio, è il controllo che costa meno: se il numero non torna, la query sta rispondendo a un'altra domanda.`,
    ask: `Quante righe dà ogni query su \`rental\`?`,
    work: {
      type: "forecast", view: Rentals,
      asks: [
        { id: "shop", q: "`SELECT shop_id, COUNT(*)` … `GROUP BY shop_id`", unit: "righe", got: () => r("SELECT shop_id, COUNT(*) FROM rental GROUP BY shop_id"), slips: [{ got: () => 8, say: "Otto sono i noleggi. Escono i gruppi." }], say: "I negozi 1, 2 e 3." },
        { id: "pair", q: "… `GROUP BY shop_id, bike_id`", unit: "righe", got: () => r("SELECT shop_id, bike_id, COUNT(*) FROM rental GROUP BY shop_id, bike_id"), slips: [{ got: () => 7, say: "Tre negozi più quattro bici. Ma i gruppi sono le coppie." }, { got: () => 12, say: "Tre per quattro: tutte le coppie possibili. Escono solo quelle che ci sono." }], say: "Le coppie che esistono: 1-3, 1-1, 3-5, 2-2, 2-1, 2-3." },
        { id: "month", q: "… `GROUP BY EXTRACT(MONTH FROM day)`", unit: "righe", got: () => r("SELECT EXTRACT(MONTH FROM day), COUNT(*) FROM rental GROUP BY EXTRACT(MONTH FROM day)"), slips: [{ got: () => 3, say: "Agosto 2025 e agosto 2026 sono due mesi per te. Per la query sono tutti e due 8." }, { got: () => 6, say: "Quelli sono i giorni diversi." }], say: "Solo 7 e 8." },
        { id: "none", q: "`SELECT COUNT(*) FROM rental`, senza `GROUP BY`", unit: "righe", got: () => r("SELECT COUNT(*) FROM rental"), slips: [{ got: () => 8, say: "Otto è il numero **scritto** nella riga. La riga è una." }], say: "Un gruppo implicito, una riga. Dentro c'è scritto 8." },
      ],
    },
    path: [
      { from: "mucchi", quote: "una riga per ogni valore diverso", text: "Per la prima, passa il dito sulla colonna `shop_id` e conta i valori diversi." },
      { from: "piucolonne", quote: "Esce una riga per ogni combinazione che esiste nei dati", text: "Per la seconda scrivi le coppie, una per riga, e cancella quelle ripetute." },
      { from: "perespressioni", quote: "mette insieme quelle con lo stesso risultato", text: "Per la terza, scrivi accanto a ogni riga che cosa dà `EXTRACT(MONTH …)`. Solo quello." },
      { from: "so", text: "L'ultima non ha `GROUP BY`. Quanti mucchi fa chi non divide niente?" },
    ],
    solution: { text: `La terza è quella pericolosa. Il risultato ha due righe, luglio e agosto, e sembra perfetto: finché non ti accorgi che ad agosto c'è dentro anche l'anno scorso.

Sulla seconda c'è un controllo comodo: le coppie sono **almeno** quante i valori della colonna che ne ha di più (qui 4), e **al massimo** quante le righe (8).` },
    traps: [
      { try: { pair: "12" }, shown: "shop_id, bike_id: 12", say: "È la tavola intera. Le caselle vuote non danno righe." },
      { try: { none: "8" }, shown: "Senza GROUP BY: 8", say: "Hai risposto con il valore, e la domanda era quante righe." },
    ],
    twin: {
      trains: ["having"],
      open: `Otto conti della banca. Il gemello ha una condizione in più: nell'ultima query i gruppi si fanno tutti, e poi se ne buttano via alcuni.`, ask: `Quante righe escono?`,
      work: { type: "forecast", view: Accounts, asks: [
        { id: "p", q: "… `GROUP BY product_cd`", unit: "righe", got: () => a("SELECT product_cd, COUNT(*) FROM account GROUP BY product_cd"), slips: [{ got: () => 8, say: "I conti sono otto, i prodotti di meno." }], say: "CHK, SAV, CD, MM." },
        { id: "pb", q: "… `GROUP BY product_cd, open_branch_id`", unit: "righe", got: () => a("SELECT product_cd, open_branch_id, COUNT(*) FROM account GROUP BY product_cd, open_branch_id"), slips: [{ got: () => 8, say: "Una coppia è ripetuta: due conti correnti nella filiale 2." }], say: "Otto conti, e una coppia ripetuta." },
        { id: "h", q: "… `GROUP BY cust_id HAVING COUNT(*) > 1`", unit: "righe", got: () => a("SELECT cust_id, COUNT(*) FROM account GROUP BY cust_id HAVING COUNT(*) > 1"), slips: [{ got: () => 4, say: "Quattro sono i clienti. Due hanno un conto solo." }, { got: () => 6, say: "I conti nei gruppi rimasti sono sei. I gruppi sono due." }], say: "I clienti 1 e 4, con tre conti ciascuno." },
      ] },
      solution: "La prima e la terza partono tutte e due da quattro gruppi: i prodotti sono quattro, i clienti anche. Poi `having` ne toglie due.",
    },
  },
  {
    id: "chi-manca", part: "Leggi", title: "Due non hanno ancora pagato", minutes: 5, trains: ["null", "distinti", "funzioni"],
    fresh: "Il libro prova con 1, 3, 5 e un null. Qui c'è anche uno **zero**, che sembra un null e non lo è.",
    open: `Domenica sera. I noleggi del fine settimana sono sei. Due bici non sono ancora tornate, quindi \`paid\` è **null**. Il noleggio 6 invece è un buono regalo: è tornato, e ha pagato **zero**.`,
    ask: `Che cosa dà ogni funzione?`,
    work: {
      type: "forecast", view: Weekend,
      asks: [
        { id: "all", q: "`COUNT(*)`", unit: "", got: () => one(OPEN, "SELECT COUNT(*) FROM rental"), slips: [{ got: () => 4, say: "Quello è `COUNT(paid)`. L'asterisco conta le righe." }], say: "Tutte le righe." },
        { id: "paid", q: "`COUNT(paid)`", unit: "", got: () => one(OPEN, "SELECT COUNT(paid) FROM rental"), slips: [{ got: () => 3, say: "Lo zero è un valore: conta." }, { got: () => 6, say: "I due null non hanno un valore." }], say: "70, 20, 30 e 0." },
        { id: "who", q: "`COUNT(DISTINCT rider_id)`", unit: "", got: () => one(OPEN, "SELECT COUNT(DISTINCT rider_id) FROM rental"), slips: [{ got: () => 6, say: "I clienti 1 e 3 compaiono due volte." }], say: "I clienti 1, 3, 4 e 5." },
        { id: "avg", q: "`AVG(paid)`", unit: "€", got: () => one(OPEN, "SELECT AVG(paid) FROM rental"), slips: [{ got: () => 40, say: "Hai lasciato fuori anche lo zero. Quello è un pagamento, solo piccolo." }, { got: () => 20, say: "Hai diviso per sei. I due null non entrano nella divisione." }], say: "120 diviso 4." },
      ],
    },
    path: [
      { from: "null", quote: "è l'unica che li conta", text: "Prima di fare i conti, copri con un dito le righe che le funzioni non vedono." },
      { from: "distinti", quote: "conta le righe in cui quella colonna ha un valore", text: "Lo zero è un valore, o è un posto vuoto?" },
      { from: "so", text: "Per la media: la somma la sai fare. Per quanti dividi?" },
    ],
    solution: { text: `La media è 30, e nessuna delle tre risposte possibili (20, 30, 40) è assurda. Dipende da che cosa vuoi sapere: «in media quanto si paga **quando si paga**» è 30, buono regalo compreso.

Se i due null fossero stati scritti come zero, la media sarebbe scesa a 20 senza che nessuno se ne accorgesse. È il motivo per cui un valore che non si sa ancora va lasciato null.` },
    traps: [
      { try: { avg: "20" }, shown: "AVG(paid): 20", say: "120 diviso 6. È quello che viene con `SUM(paid) / COUNT(*)`, un'altra domanda." },
      { try: { paid: "3" }, shown: "COUNT(paid): 3", say: "Zero euro sono un pagamento registrato. Il null è un pagamento che manca." },
    ],
    twin: {
      open: `Un sondaggio di cinque persone, con una colonna sola: \`val\`. Due non hanno risposto.`, ask: `Che cosa dà ogni funzione?`,
      work: { type: "forecast", view: Vals, asks: [
        { id: "v", q: "`COUNT(val)`", unit: "", got: () => one(VALS, "SELECT COUNT(val) FROM answer"), slips: [{ got: () => 5, say: "Quello è `COUNT(*)`." }], say: "2, 2 e 8." },
        { id: "d", q: "`COUNT(DISTINCT val)`", unit: "", got: () => one(VALS, "SELECT COUNT(DISTINCT val) FROM answer"), slips: [{ got: () => 3, say: "Hai contato null come un valore diverso. Non è un valore." }], say: "2 e 8. Il null non conta nemmeno qui." },
        { id: "a", q: "`AVG(val)`", unit: "", got: () => one(VALS, "SELECT AVG(val) FROM answer"), slips: [{ got: () => 5, say: "È la media dei valori diversi. `AVG` conta tutti e due i 2." }], say: "12 diviso 3." },
      ] },
      solution: "`count(distinct val)` è 2 e `select distinct val` dà **tre** righe, perché lì il null si vede. Due modi diversi di trattare la stessa assenza.",
    },
  },
  {
    id: "righe-di-totale", part: "Leggi", title: "Quante righe di totale", minutes: 6, trains: ["rollup"],
    fresh: "Nella teoria i totali si vedono comparire. Qui vanno contati prima, e una delle tre query ha le colonne scambiate.",
    open: `L'incasso di luglio per negozio (\`shop\`) e tipo di bici (\`kind\`). Le caselle vuote non hanno noleggi. Marta vuole anche i totali, e c'è chi le propone \`rollup\`, chi \`cube\`.`,
    ask: `Quante righe escono da ogni query? E quanto vale quella con \`Como\` e \`null\`?`,
    work: {
      type: "forecast", view: ShopTotals,
      asks: [
        { id: "ab", q: "`GROUP BY ROLLUP(shop, kind)`", unit: "righe", got: () => shopCount("rollup"), slips: [{ got: () => 7, say: "Le coppie sono 7, e poi arrivano i totali." }, { got: () => 10, say: "Manca il totale generale." }, { got: () => 15, say: "Hai contato anche i totali per tipo. Quelli li dà `cube`." }], say: "7 coppie, 3 negozi, 1 generale." },
        { id: "ba", q: "`GROUP BY ROLLUP(kind, shop)`", unit: "righe", got: () => shopCount("swap"), slips: [{ got: () => 11, say: "Con le colonne scambiate i totali sono per tipo, e i tipi sono quattro." }], say: "7 coppie, 4 tipi, 1 generale." },
        { id: "cu", q: "`GROUP BY CUBE(shop, kind)`", unit: "righe", got: () => shopCount("cube"), slips: [{ got: () => 14, say: "Manca quello generale." }, { got: () => 20, say: "Le caselle vuote non danno righe: le coppie sono 7." }], say: "7 coppie, 3 negozi, 4 tipi, 1 generale." },
        { id: "como", q: "Nella prima, la riga `Como`, `null`", unit: "€", got: () => como(), slips: [{ got: () => 0, say: "Il null non dice che manca l'incasso. Dice «tutti i tipi»." }], say: "80 + 200 + 60 + 40." },
      ],
    },
    path: [
      { from: "case", text: "Conta prima le caselle piene. Quelle ci sono sempre." },
      { from: "rollup", quote: "segue l'ordine delle colonne: riassume l'ultima, poi la penultima", text: "Nella prima query l'ultima colonna è `kind`. Se la riassumi, che cosa resta?" },
      { from: "so", text: "`null` nella riga di Como sta nella colonna del tipo. È un tipo che non si conosce?" },
    ],
    solution: { text: `Con due colonne, \`rollup\` aggiunge i totali della **prima** e quello generale. \`cube\` aggiunge quelli di tutte e due.

Per scegliere, guarda la tavola: i totali che vuoi stanno sul bordo destro, su quello in basso, o su tutti e due?` },
    traps: [
      { try: { ba: "11" }, shown: "ROLLUP(kind, shop): 11", say: "«È un rollup sulle stesse colonne.» L'ordine qui conta: i totali sono per tipo." },
      { try: { cu: "20" }, shown: "CUBE: 20", say: "Hai contato tutta la tavola, 5 per 4. Cinque caselle sono vuote." },
    ],
    twin: {
      open: `I saldi della banca, per filiale e prodotto. La seconda query riassume **solo una** delle due colonne.`, ask: `Quante righe escono?`,
      work: { type: "forecast", view: BankTotals, asks: [
        { id: "x", q: "`GROUP BY ROLLUP(branch, product)`", unit: "righe", got: () => bankCount("rollup"), slips: [{ got: () => 7, say: "C'è anche il totale generale." }], say: "5 coppie, 2 filiali, 1 generale." },
        { id: "y", q: "`GROUP BY branch, ROLLUP(product)`", unit: "righe", got: () => bankCount("part"), slips: [{ got: () => 8, say: "`branch` è fuori dal rollup: nessuna riga la riassume, quindi niente totale generale." }], say: "5 coppie e 2 filiali." },
        { id: "z", q: "`GROUP BY CUBE(branch, product)`", unit: "righe", got: () => bankCount("cube"), slips: [{ got: () => 12, say: "La casella vuota non dà righe." }], say: "5 coppie, 2 filiali, 3 prodotti, 1 generale." },
      ] },
      solution: "Una colonna fuori da `rollup` non diventa mai null. Serve quando il totale generale non ha senso, per esempio con importi in valute diverse.",
    },
  },
];
