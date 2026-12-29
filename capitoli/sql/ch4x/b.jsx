// Sistema: condizioni che non danno errore, e danno le righe sbagliate
import { ATTIC, ATTIC_B, INK, RIDERS, RIDERS_B, SHOP, SHOP_B, STAFF, STAFF_B } from "./data.js";
export const exercises = [
  {
    id: "fascia-di-prezzo", part: "Sistema", title: "La fascia senza biciclette", minutes: 6, trains: ["between", "intervallo", "numeri"],
    fresh: "La teoria mostra le due trappole di between una alla volta. Qui ci sono insieme, e la seconda si vede solo dopo aver corretto la prima.",
    open: `Sul sito del noleggio i prezzi sono divisi in fasce: **sotto i 20**, **da 20 a 40**, **da 40 in su**. Una bici da 20 sta nella seconda, una da 40 nella terza: ogni bici in **una fascia sola**. La seconda fascia è sempre vuota.`,
    ask: `Correggi la query della seconda fascia.`,
    work: { type: "sql", db: SHOP, others: [SHOP_B], tones: INK, show: ["bike"], rows: 5, start: `SELECT model, daily_price\nFROM bike\nWHERE daily_price BETWEEN 40 AND 20;`, want: `SELECT model, daily_price\nFROM bike\nWHERE daily_price >= 20\n  AND daily_price < 40;` },
    path: [
      { from: "between", quote: "Se scambi i limiti, chiedi una cosa impossibile", text: "Prima il vuoto: che cosa chiede il server, se dopo `between` c'è il limite più alto?" },
      { from: "between", quote: "I limiti di between sono compresi", text: "Adesso le bici ci sono, con tutti e due i limiti compresi." },
      { from: "so", text: "Una delle bici in tabella costa 40 tondi. In quale fascia deve stare, e in quante sta adesso?" },
      { from: "intervallo", quote: ">= in basso, < in alto", text: "C'è un modo di scrivere un intervallo che comprende un bordo e non l'altro." },
    ],
    solution: { text: `\`BETWEEN 20 AND 40\` riempie la pagina e sembra la fine del lavoro. Ma Grigna, che costa 40, compare **in due fasce**.

Quando gli intervalli sono uno accanto all'altro (fasce di prezzo, mesi, turni) la forma giusta è sempre **compreso in basso, escluso in alto**: ogni valore cade in un tratto solo, senza buchi e senza doppioni.` },
    traps: [
      { try: `SELECT model, daily_price FROM bike WHERE daily_price BETWEEN 20 AND 40;`, shown: "BETWEEN 20 AND 40", say: "Una bici da 40 è anche nella terza fascia." },
      { try: `SELECT model, daily_price FROM bike WHERE daily_price BETWEEN 20 AND 39;`, shown: "BETWEEN 20 AND 39", say: "Con i dati di qui funziona. Una bici da 39,99 non sta in nessuna fascia." },
      { try: `SELECT model, daily_price FROM bike WHERE daily_price > 20 AND daily_price < 40;`, shown: "> 20 AND < 40", say: "Bernina costa 20, e non è nemmeno nella prima fascia." },
    ],
    twin: {
      open: `La banca festeggia chi è stato assunto **nel 2006**. Nell'elenco, l'anno scorso, è finito anche uno assunto a Capodanno del 2007.`, ask: `Correggi la query.`,
      work: { type: "sql", db: STAFF, others: [STAFF_B], tones: INK, show: ["employee"], rows: 5, start: `SELECT lname, start_date\nFROM employee\nWHERE start_date BETWEEN '2006-01-01' AND '2007-01-01';`, want: `SELECT lname, start_date\nFROM employee\nWHERE start_date >= '2006-01-01'\n  AND start_date < '2007-01-01';` },
      traps: [{ try: `SELECT lname, start_date FROM employee WHERE start_date > '2006-01-01' AND start_date < '2007-01-01';`, shown: "> '2006-01-01'", say: "Chi è stato assunto a Capodanno del 2006 ha diritto alla festa." }],
      solution: "Va bene anche `BETWEEN '2006-01-01' AND '2006-12-31'`, perché la colonna contiene solo il giorno. Con date e ore perderebbe il 31 dicembre.",
    },
  },
  {
    id: "volantini", part: "Sistema", title: "Due volantini mai spediti", minutes: 6, trains: ["sfugge", "diverso", "isnull"],
    fresh: "Nella teoria la riga che manca è una, in cima all'albero, e te la indicano. Qui nessuno sa che manca qualcuno.",
    open: `Marta manda un volantino a chi **non è di Lecco**: a quelli di Lecco lo dà a mano, e la città la sa. La settimana dopo due clienti si lamentano: il volantino non l'hanno ricevuto, né a mano né per posta. Nella scheda non avevano scritto la città.`,
    ask: `Correggi la query, così il volantino arriva a tutti quelli che non risultano di Lecco.`,
    work: { type: "sql", db: RIDERS, others: [RIDERS_B], tones: INK, show: ["rider"], rows: 5, start: `SELECT lname, city\nFROM rider\nWHERE city <> 'Lecco';`, want: `SELECT lname, city\nFROM rider\nWHERE city <> 'Lecco'\n   OR city IS NULL;` },
    path: [
      { from: "case", text: "Guarda la tabella: quanti clienti sono, quanti escono, quanti sono di Lecco? Il conto non torna." },
      { from: "sfugge", quote: "Una disuguaglianza scarta anche le righe con null", text: "Una disuguaglianza scarta anche le righe in cui il valore manca." },
      { from: "isnull", quote: "Per sapere se manca un valore c'è un operatore apposta", text: "C'è un operatore che chiede proprio se il valore manca." },
      { from: "so", text: "Le due condizioni non possono essere vere insieme per lo stesso cliente. Con quale parola le unisci?" },
    ],
    solution: { text: `Una riga con la città vuota non è di Lecco e non è «diversa da Lecco»: per il server la risposta è **non lo so**, e \`where\` tiene solo i sì.

Ogni volta che scrivi \`<>\` su una colonna che può essere vuota, decidi che cosa fare dei null. Non farlo è già una decisione, e di solito è quella sbagliata.`, scene: "citta", title: "Chi riceve il volantino", caption: "Tocca un cliente e guarda quale luce si accende." },
    traps: [
      { try: `SELECT lname, city FROM rider WHERE city <> 'Lecco' OR city = NULL;`, shown: "OR city = NULL", say: "`= NULL` non è mai vero: hai aggiunto una condizione che non fa entrare nessuno." },
      { try: `SELECT lname, city FROM rider WHERE city <> 'Lecco' AND city IS NULL;`, shown: "AND city IS NULL", say: "Se la città manca, la prima condizione non è vera. Insieme non lo sono mai: zero righe." },
      { try: `SELECT lname, city FROM rider;`, shown: "Senza where", say: "Adesso ci sono anche quelli di Lecco." },
    ],
    twin: {
      open: `Alla banca: «L'elenco di chi **non risponde a Susan Hawthorne**», che ha il numero 4. Il presidente si è offeso, perché non c'era.`, ask: `Correggi la query.`,
      work: { type: "sql", db: STAFF, others: [STAFF_B], tones: INK, show: ["employee"], rows: 5, start: `SELECT emp_id, lname\nFROM employee\nWHERE NOT (superior_emp_id = 4);`, want: `SELECT emp_id, lname\nFROM employee\nWHERE superior_emp_id <> 4\n   OR superior_emp_id IS NULL;` },
      solution: "`NOT` davanti a un «non lo so» dà ancora «non lo so». Non è un modo per recuperare i null: serve sempre `IS NULL`.",
    },
  },
  {
    id: "revisione", part: "Sistema", title: "Mai revisionate", minutes: 6, trains: ["isnull", "null", "or"],
    fresh: "La teoria mostra che = NULL dà zero righe. Qui di righe ne escono, e quindi l'errore non si nota.",
    open: `Prima dell'estate vanno in officina le bici **mai revisionate** e quelle con l'ultima revisione **prima del 2026**. Il meccanico riceve la lista, le sistema tutte e chiude. Sabato, a un cliente, si rompe un freno su Brianza. Nella lista non c'era.`,
    ask: `Correggi la query.`,
    work: { type: "sql", db: SHOP, others: [SHOP_B], tones: INK, show: ["bike"], rows: 5, start: `SELECT model, serviced_on\nFROM bike\nWHERE serviced_on = NULL\n   OR serviced_on < '2026-01-01';`, want: `SELECT model, serviced_on\nFROM bike\nWHERE serviced_on IS NULL\n   OR serviced_on < '2026-01-01';` },
    path: [
      { from: "case", text: "Togli una condizione alla volta ed esegui. Quante righe porta ognuna, da sola?" },
      { from: "isnull", quote: "non può mai essere uguale a null", text: "Una delle due non è mai vera, per nessuna bici." },
      { from: "so", text: "Con quale operatore si chiede se una casella è vuota?" },
    ],
    solution: { text: `Con \`or\` una condizione morta **non si vede**: l'altra porta righe, la lista sembra piena, e nessuno controlla.

Le bici senza revisione sono anche le più pericolose. Succede spesso: il null non è un caso strano da sistemare dopo, è il caso che ti interessa di più.` },
    traps: [
      { try: `SELECT model, serviced_on FROM bike WHERE serviced_on < '2026-01-01';`, shown: "Solo la data", say: "Una data che non c'è non viene prima di nessuna data." },
      { try: `SELECT model, serviced_on FROM bike WHERE serviced_on IS NULL AND serviced_on < '2026-01-01';`, shown: "IS NULL AND …", say: "La stessa bici dovrebbe non avere una data, e averla vecchia." },
      { try: `SELECT model, serviced_on FROM bike WHERE serviced_on IS NULL OR serviced_on <= '2026-01-01';`, shown: "<= '2026-01-01'", say: "Resegone è stata revisionata il primo gennaio 2026: non è prima del 2026." },
    ],
    twin: {
      open: `Marta vuole mandare un messaggio a chi **ha lasciato un telefono**. Il collega ha scritto la condizione al contrario di \`= NULL\`, e la lista è vuota.`, ask: `Correggi la query.`,
      work: { type: "sql", db: RIDERS, others: [RIDERS_B], tones: INK, show: ["rider"], rows: 4, start: `SELECT lname, phone\nFROM rider\nWHERE phone <> NULL;`, want: `SELECT lname, phone\nFROM rider\nWHERE phone IS NOT NULL;` },
      solution: "`<> NULL` è «non lo so» per tutti, come `= NULL`: anche chi il telefono ce l'ha resta fuori.",
    },
  },
  {
    id: "soffitta", part: "Sistema", title: "Prima di cancellare", minutes: 7, trains: ["cancellare", "alcune"],
    fresh: "La teoria sbaglia il numero delle condizioni. Qui la condizione è una sola, è scritta bene, e guarda la colonna sbagliata.",
    open: `Si svuota la soffitta: via i noleggi **finiti prima del 2025**. Il collega ha preparato la \`DELETE\` e chiede se può premere Invio. Tu, prima, provi la stessa \`where\` con una \`SELECT\`. La tabella qui è piccola apposta: guarda chi se ne andrebbe.`,
    ask: `Correggi l'istruzione, così cancella solo i noleggi finiti prima del 2025.`,
    work: { type: "sql", db: ATTIC, others: [ATTIC_B], tones: INK, show: ["rental"], rows: 4, start: `DELETE FROM rental\nWHERE start_date < '2025-01-01';`, want: `DELETE FROM rental\nWHERE end_date < '2025-01-01';` },
    path: [
      { from: "cancellare", quote: "esegui una select con la stessa where", text: "Prima di toccare niente: `SELECT * FROM rental WHERE …` con la condizione del collega. Quante righe?" },
      { from: "case", text: "Guarda il 12 e il 13. Quando sono finiti?" },
      { from: "so", text: "Il 13 non è mai finito: la bici è ancora in giro. Se la condizione guarda la data di fine, che cosa succede a una riga che non ce l'ha?" },
    ],
    solution: { text: `La condizione del collega toglieva anche il 12, finito a gennaio 2025, e il 13, **ancora aperto**: la traccia di una bici che nessuno ha riportato.

Qui il null lavora per te. \`end_date < '2025-01-01'\` non è vero per chi non ha una data di fine, quindi il noleggio aperto resta. Però te ne accorgi solo se ci hai pensato: scrivere anche \`end_date IS NOT NULL\` non cambia niente, e lo dice a chi legge.` },
    traps: [
      { try: `DELETE FROM rental WHERE start_date < '2025-01-01' AND end_date < '2026-01-01';`, shown: "start_date < '2025-01-01' AND end_date < '2026-01-01'", say: "Il 12 è cominciato nel 2024 ma è finito nel 2025." },
      { try: `DELETE FROM rental WHERE end_date < '2025-01-01' OR end_date IS NULL;`, shown: "… OR end_date IS NULL", say: "Così sparisce proprio il noleggio che non è finito." },
      { try: `DELETE FROM rental WHERE end_date <= '2025-01-01';`, shown: "end_date <= '2025-01-01'", say: "Un noleggio finito il primo gennaio 2025 non è finito prima del 2025. Con i dati di qui non si vede." },
    ],
    twin: {
      open: `Le **elettriche** costano 2 euro in più al giorno, da domani. Il collega ha scritto l'aumento, e ha scritto solo quello.`, ask: `Completa l'istruzione.`,
      work: { type: "sql", db: SHOP, others: [SHOP_B], tones: INK, show: ["bike"], rows: 4, start: `UPDATE bike\nSET daily_price = daily_price + 2;`, want: `UPDATE bike\nSET daily_price = daily_price + 2\nWHERE kind = 'ebike';` },
      solution: "Senza `where` l'aumento lo pagano anche le city. E se la correggi rieseguendola, le elettriche salgono di 4: una `update` che somma non si può lanciare due volte.",
    },
  },
];
