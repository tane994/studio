// Scrivi: dalla domanda al join
import { AUGUST, AUGUST_B, BOSS, BOSS_B, CLIENTS, CLIENTS_B, FIXES, FIXES_B, GOODS, GOODS_B, GRID, GRID_B, INK, NAMES, NAMES_B, OPENED, OPENED_B, PLACES, PLACES_B, facing } from "./data.js";
const needs = (re, say) => ({ ok: (p, out, sql) => re.test(sql), say });
const TEN = "SELECT 0 num UNION ALL SELECT 1 UNION ALL\n   SELECT 2 UNION ALL SELECT 3 UNION ALL\n   SELECT 4 UNION ALL SELECT 5 UNION ALL\n   SELECT 6 UNION ALL SELECT 7 UNION ALL\n   SELECT 8 UNION ALL SELECT 9";
export const exercises = [
  {
    id: "tutti-i-prodotti", part: "Scrivi", title: "I primi due esercizi del libro", minutes: 6, trains: ["resta", "verso"],
    fresh: "L'autore chiede lo stesso elenco con i due outer join. Il secondo è il gemello.",
    open: `Tutti i prodotti della banca, ognuno con i suoi conti. Il prestito per l'auto, \`AUT\`, non l'ha ancora chiesto nessuno: nell'elenco deve esserci lo stesso, con il numero del conto vuoto.`,
    ask: `Scrivi la query: \`product_cd\`, \`account_id\`, \`cust_id\`, \`avail_balance\`.`,
    work: { type: "sql", db: GOODS, others: [GOODS_B], tones: INK, show: ["product", "account"], rows: 6, start: ``, rules: [facing("25", "10", "`account_id` e `cust_id` sono tutti e due numeri: metti prima il conto, poi il cliente.")], want: `SELECT p.product_cd, a.account_id, a.cust_id, a.avail_balance\nFROM product p LEFT JOIN account a\n  ON a.product_cd = p.product_cd;` },
    path: [
      { from: "resta", quote: "prende tutte le righe di una tabella", text: "Quale delle due deve restare intera? Scrivila per prima." },
      { from: "case", text: "Nella riga di `AUT`, quali colonne sono vuote? Da quale tabella vengono?" },
      { from: "so", text: "`product_cd` c'è in tutte e due. Da quale va preso, se per `AUT` una delle due è vuota?" },
    ],
    solution: { text: `Il codice va preso da \`product\`. Con \`a.product_cd\` le righe di \`AUT\` e \`MRT\` ci sarebbero, ma **senza nome**: un posto vuoto dall'inizio alla fine.

È una regola che vale sempre: la chiave si prende dalla tabella che comanda.` },
    traps: [
      { try: `SELECT a.product_cd, a.account_id, a.cust_id, a.avail_balance FROM product p LEFT JOIN account a ON a.product_cd = p.product_cd;`, shown: "SELECT a.product_cd", say: "Sette righe, giusto. Ma in due non si sa di quale prodotto si parla." },
      { try: `SELECT p.product_cd, a.account_id, a.cust_id, a.avail_balance FROM account a LEFT JOIN product p ON a.product_cd = p.product_cd;`, shown: "account a LEFT JOIN product p", say: "Comandano i conti, e ogni conto ha il suo prodotto: `AUT` non compare." },
      { try: `SELECT p.product_cd, a.cust_id, a.account_id, a.avail_balance FROM product p LEFT JOIN account a ON a.product_cd = p.product_cd;`, shown: "Prima cust_id, poi account_id", say: "Le righe sono giuste, due colonne sono scambiate." },
    ],
    twin: {
      open: `Lo stesso risultato, con l'altro outer join.`, ask: `Scrivi la query con \`RIGHT JOIN\`. Stesse colonne.`,
      work: { type: "sql", db: GOODS, others: [GOODS_B], tones: INK, show: ["product", "account"], rows: 6, start: ``, rules: [needs(/\bright\b/i, "Il risultato è giusto. Adesso riscrivila con `RIGHT JOIN`.")], want: `SELECT p.product_cd, a.account_id, a.cust_id, a.avail_balance\nFROM account a RIGHT JOIN product p\n  ON a.product_cd = p.product_cd;` },
      traps: [
        { try: `SELECT p.product_cd, a.account_id, a.cust_id, a.avail_balance FROM product p RIGHT JOIN account a ON a.product_cd = p.product_cd;`, shown: "Cambiata solo la parola", say: "Così comanda `account`: bisogna scambiare anche le tabelle." },
        { try: `SELECT p.product_cd, a.account_id, a.cust_id, a.avail_balance FROM product p LEFT JOIN account a ON a.product_cd = p.product_cd;`, shown: "Di nuovo LEFT", say: "Giusta, ma è quella di prima." },
      ],
      solution: "Due scambi che si annullano: la parola e l'ordine delle tabelle. Se ne fai uno solo, è un'altra domanda.",
    },
  },
  {
    id: "un-nome-solo", part: "Scrivi", title: "Persona o azienda", minutes: 6, trains: ["tre"],
    fresh: "È il terzo esercizio del libro, e nel gemello arriva un cliente che non è né l'uno né l'altro.",
    open: `Un elenco con **una riga per conto**, e accanto il titolare: nome e cognome se è una persona, nome dell'azienda se è un'azienda. I nomi stanno in due tabelle diverse.`,
    ask: `Scrivi la query: \`account_id\`, \`product_cd\`, \`fname\`, \`lname\`, \`name\`.`,
    work: { type: "sql", db: NAMES, others: [NAMES_B], tones: INK, show: ["account", "individual", "business"], rows: 7, start: ``, rules: [facing("James", "Hadley", "Prima il nome, poi il cognome.")], want: `SELECT a.account_id, a.product_cd, i.fname, i.lname, b.name\nFROM account a LEFT JOIN individual i\n  ON i.cust_id = a.cust_id\n  LEFT JOIN business b\n  ON b.cust_id = a.cust_id;` },
    path: [
      { from: "tre", quote: "comanda in tutti e due", text: "Quale tabella deve avere una riga sola per ogni riga del risultato? Mettila per prima." },
      { from: "so", text: "Le due condizioni guardano la stessa colonna di `account`. Che cosa succederebbe se la seconda guardasse `i.cust_id`?" },
      { from: "case", text: "Il conto 24 è di un'azienda. Dopo il primo join, com'è la sua riga?" },
    ],
    solution: { text: `Sei conti, sei righe. Frank Tucker è in \`individual\` ma qui non ha conti: comanda \`account\`, quindi non compare.

L'ordine dei due outer join non cambia niente: si attaccano tutti e due ad \`account\`, e nessuno dei due toglie righe.` },
    traps: [
      { try: `SELECT a.account_id, a.product_cd, i.fname, i.lname, b.name FROM account a INNER JOIN individual i ON i.cust_id = a.cust_id INNER JOIN business b ON b.cust_id = a.cust_id;`, shown: "Due INNER JOIN", say: "Nessuna riga: servirebbe un cliente che è insieme una persona e un'azienda." },
      { try: `SELECT a.account_id, a.product_cd, i.fname, i.lname, b.name FROM individual i LEFT JOIN account a ON i.cust_id = a.cust_id LEFT JOIN business b ON b.cust_id = a.cust_id;`, shown: "FROM individual", say: "Comandano le persone: mancano i conti delle aziende, e compare Tucker, che di conti non ne ha." },
      { try: `SELECT a.account_id, a.product_cd, i.lname, i.fname, b.name FROM account a LEFT JOIN individual i ON i.cust_id = a.cust_id LEFT JOIN business b ON b.cust_id = a.cust_id;`, shown: "Prima lname, poi fname", say: "Cognome e nome sono scambiati di posto." },
    ],
    twin: {
      open: `Anche Marta ha due tipi di clienti: le persone in \`rider\`, alberghi e scuole in \`firm\`. In più, un noleggio è di qualcuno che non si è registrato.`, ask: `Scrivi la query: \`rental_id\`, \`lname\`, \`name\`. Tutti i noleggi.`,
      work: { type: "sql", db: CLIENTS, others: [CLIENTS_B], tones: INK, show: ["rental", "rider", "firm"], rows: 7, start: ``, want: `SELECT t.rental_id, r.lname, f.name\nFROM rental t LEFT JOIN rider r\n  ON r.rider_id = t.rider_id\n  LEFT JOIN firm f\n  ON f.rider_id = t.rider_id;` },
      solution: "Il noleggio 6 ha tutte e due le caselle vuote, ed è giusto così. Un elenco di sei noleggi con una riga in bianco è una notizia. Un elenco di cinque, no.",
    },
  },
  {
    id: "mai-in-officina", part: "Scrivi", title: "Chi non è mai passato di qui", minutes: 6, trains: ["filtro", "resta"],
    fresh: "La teoria usa `is null` insieme a un'altra condizione. Qui lo costruisci da zero, senza `exists`.",
    open: `Prima dell'inverno Marta vuole portare in officina le bici **mai riparate**. In \`repair\` ci sono solo quelle riparate, quindi la risposta è fatta di righe che non esistono. Con una subquery sai già farlo. Stavolta usa un join.`,
    ask: `Scrivi la query con un join: \`bike_id\` e \`model\`.`,
    work: { type: "sql", db: FIXES, others: [FIXES_B], tones: INK, show: ["bike", "repair"], rows: 6, start: ``, rules: [needs(/\bjoin\b/i, "Il risultato è giusto. Prova a ottenerlo con un join, senza subquery.")], want: `SELECT b.bike_id, b.model\nFROM bike b LEFT JOIN repair r\n  ON r.bike_id = b.bike_id\nWHERE r.repair_id IS NULL;` },
    path: [
      { from: "resta", quote: "l'ha messo il join", text: "Fai un left join e guarda le righe. Da che cosa riconosci una bici mai riparata?" },
      { from: "so", text: "Quel segno si può usare in una `WHERE`. Su quale colonna, per essere sicuro che non sia vuota per altri motivi?" },
      { from: "case", text: "Con `= NULL` non esce niente. Perché?" },
    ],
    solution: { text: `Si tengono tutte le bici, poi si buttano quelle che un compagno l'hanno trovato. La colonna da guardare è la **chiave primaria** di \`repair\`: se è vuota, la riga non c'era. La colonna \`work\`, invece, potrebbe essere vuota anche in una riparazione vera.

\`NOT EXISTS\` dà lo stesso risultato. Scegli quello che ti sembra più chiaro.` },
    traps: [
      { try: `SELECT b.bike_id, b.model FROM bike b INNER JOIN repair r ON r.bike_id <> b.bike_id;`, shown: "INNER JOIN … ON <>", say: "Ogni bici trova una riparazione di un'**altra** bici, e molte volte." },
      { try: `SELECT b.bike_id, b.model FROM bike b LEFT JOIN repair r ON r.bike_id = b.bike_id WHERE r.repair_id = NULL;`, shown: "WHERE r.repair_id = NULL", say: "Un confronto con `null` non è mai vero, nemmeno quando il valore è `null`." },
      { try: `SELECT b.bike_id, b.model FROM bike b LEFT JOIN repair r ON r.bike_id = b.bike_id AND r.repair_id IS NULL;`, shown: "IS NULL dentro ON", say: "In `ON` sceglie i compagni, e una riparazione senza numero non esiste: nessuna bici trova niente, e restano tutte." },
      { try: `SELECT bike_id, model FROM bike b WHERE NOT EXISTS (SELECT 1 FROM repair r WHERE r.bike_id = b.bike_id);`, shown: "Con NOT EXISTS", say: "Giusta. L'esercizio però chiede il join." },
    ],
    twin: {
      open: `I prodotti che nessuno ha ancora scelto. Sempre con un join.`, ask: `Scrivi la query: \`product_cd\` e \`name\`.`,
      work: { type: "sql", db: GOODS, others: [GOODS_B], tones: INK, show: ["product", "account"], rows: 6, start: ``, want: `SELECT p.product_cd, p.name\nFROM product p LEFT JOIN account a\n  ON a.product_cd = p.product_cd\nWHERE a.account_id IS NULL;` },
      solution: "Attento al conto 25: ha il saldo a zero, ma esiste, e `BUS` non esce. Zero e niente sono due cose diverse.",
    },
  },
  {
    id: "quanti-comanda", part: "Scrivi", title: "Ognuno, e quanti ne comanda", minutes: 7, trains: ["contrario", "capo"],
    fresh: "La teoria mostra le 28 righe. Qui le riduci a una per persona, e devi capire quale copia contare.",
    open: `La direttrice vuole tutti gli impiegati, e accanto **quante persone dirige** ciascuno. Chi non dirige nessuno deve avere zero. La tabella è una sola, e devi usarla due volte: una copia per i capi, una per le loro squadre.`,
    ask: `Scrivi la query: \`emp_id\`, \`lname\`, quante persone dirige.`,
    work: { type: "sql", db: BOSS, others: [BOSS_B], tones: INK, show: ["employee"], rows: 7, start: ``, rules: [facing("4", "2", "Prima il numero dell'impiegato, poi quante persone dirige.")], want: `SELECT m.emp_id, m.lname, COUNT(e.emp_id) num\nFROM employee m LEFT JOIN employee e\n  ON e.superior_emp_id = m.emp_id\nGROUP BY m.emp_id, m.lname;` },
    path: [
      { from: "contrario", quote: "un capo per ogni persona che comanda", text: "Chi deve comparire per forza: la persona come capo, o la persona come impiegato?" },
      { from: "so", text: "Chiama `m` la copia che comanda ed `e` quella della squadra. Scrivi la condizione, e leggila ad alta voce." },
      { from: "case", text: "Barker non dirige nessuno. Quale colonna, nella sua riga, è vuota? È quella da contare." },
    ],
    solution: { text: `La copia \`m\` comanda, e ogni gruppo è una persona vista come capo. Si conta una colonna di \`e\`, che per Barker, Gooding e Fleming è vuota: zero.

Il controllo è veloce: la somma dei conteggi fa 5, cioè tutti tranne il presidente. Se fa 6 o più, hai contato le righe.` },
    traps: [
      { try: `SELECT m.emp_id, m.lname, COUNT(*) num FROM employee m LEFT JOIN employee e ON e.superior_emp_id = m.emp_id GROUP BY m.emp_id, m.lname;`, shown: "COUNT(*)", say: "Chi non dirige nessuno risulta dirigere una persona." },
      { try: `SELECT m.emp_id, m.lname, COUNT(e.emp_id) num FROM employee m LEFT JOIN employee e ON m.superior_emp_id = e.emp_id GROUP BY m.emp_id, m.lname;`, shown: "ON m.superior_emp_id = e.emp_id", say: "La condizione è girata: hai contato quanti capi ha ognuno. Uno a testa, zero il presidente." },
      { try: `SELECT superior_emp_id, COUNT(*) num FROM employee GROUP BY superior_emp_id;`, shown: "GROUP BY superior_emp_id", say: "Conta le squadre che esistono. Chi non ne ha una non è un gruppo, e in più c'è un gruppo per `null`." },
      { try: `SELECT COUNT(e.emp_id) num, m.lname, m.emp_id FROM employee m LEFT JOIN employee e ON e.superior_emp_id = m.emp_id GROUP BY m.emp_id, m.lname;`, shown: "Prima il conteggio", say: "I numeri sono giusti, le due colonne scambiate." },
    ],
    twin: {
      trains: ["capo"],
      open: `L'elenco da appendere in bacheca: ogni impiegato con il **cognome del suo capo**. Il presidente compreso, con la casella vuota.`, ask: `Scrivi la query: cognome dell'impiegato, cognome del capo.`,
      work: { type: "sql", db: BOSS, others: [BOSS_B], tones: INK, show: ["employee"], rows: 6, start: ``, want: `SELECT e.lname, m.lname mgr_lname\nFROM employee e LEFT JOIN employee m\n  ON e.superior_emp_id = m.emp_id;` },
      traps: [
        { try: `SELECT m.lname, e.lname mgr_lname FROM employee e LEFT JOIN employee m ON e.superior_emp_id = m.emp_id;`, shown: "Prima il capo", say: "Righe giuste, colonne scambiate: Smith diventa impiegato di Barker." },
        { try: `SELECT e.lname, m.lname mgr_lname FROM employee e RIGHT JOIN employee m ON e.superior_emp_id = m.emp_id;`, shown: "RIGHT JOIN", say: "Otto righe: comandano i capi, e chi non dirige nessuno compare con l'impiegato vuoto." },
      ],
      solution: "Qui comanda la copia degli impiegati. Stessa tabella, stessa condizione dell'esercizio, e la copia che deve restare intera è l'altra.",
    },
  },
  {
    id: "griglia", part: "Scrivi", title: "Prima la griglia, poi i dati", minutes: 8, trains: ["incrocio", "quadro", "zeri"],
    fresh: "Nella teoria il cross join serve a fabbricare numeri. Qui incrocia due tabelle vere, e un left join ci attacca una terza.",
    open: `Per ogni negozio e per ogni **tipo** di bici, quante ce ne sono? A Marta interessano gli zeri: dicono dove manca qualcosa. Como ha una sola bici, da città, e che non abbia elettriche non è scritto in nessuna riga.`,
    ask: `Scrivi la query: nome del negozio, tipo, quante bici. Tutte le combinazioni.`,
    work: { type: "sql", db: GRID, others: [GRID_B], tones: INK, show: ["shop", "kind", "bike"], rows: 8, start: ``, want: `SELECT s.name, k.kind, COUNT(b.bike_id) num\nFROM shop s CROSS JOIN kind k\n  LEFT JOIN bike b\n  ON b.shop_id = s.shop_id\n  AND b.kind = k.kind\nGROUP BY s.name, k.kind;` },
    path: [
      { from: "incrocio", quote: "Prima si fa la griglia completa", text: "Senza guardare le bici: quante righe deve avere il risultato? Scrivi la query che le fa." },
      { from: "so", text: "Una bici va in una casella sola. Quante cose devono combaciare, perché sia quella giusta?" },
      { from: "zeri", quote: "conta una colonna della tabella che può mancare", text: "La casella di Como con le elettriche ha una riga. Quanti valori ci sono da contare?" },
    ],
    solution: { scene: "griglia", title: "Sei caselle", caption: "I negozi e le bici dell'esercizio.", text: `Tre passi, sempre uguali: \`CROSS JOIN\` per la griglia, \`LEFT JOIN\` per i dati, \`COUNT\` di una colonna dei dati.

Le due condizioni in \`ON\` servono tutte e due. Sono loro a dire **in quale casella** cade una bici.` },
    traps: [
      { try: `SELECT s.name, b.kind, COUNT(b.bike_id) num FROM shop s LEFT JOIN bike b ON b.shop_id = s.shop_id GROUP BY s.name, b.kind;`, shown: "shop LEFT JOIN bike", say: "I negozi ci sono tutti. Le combinazioni no: solo i tipi che ognuno ha già." },
      { try: `SELECT s.name, k.kind, COUNT(b.bike_id) num FROM shop s CROSS JOIN kind k LEFT JOIN bike b ON b.shop_id = s.shop_id GROUP BY s.name, k.kind;`, shown: "Manca AND b.kind = k.kind", say: "Ogni bici entra in tutte le caselle del suo negozio, di qualunque tipo sia." },
      { try: `SELECT s.name, k.kind, COUNT(*) num FROM shop s CROSS JOIN kind k LEFT JOIN bike b ON b.shop_id = s.shop_id AND b.kind = k.kind GROUP BY s.name, k.kind;`, shown: "COUNT(*)", say: "Gli zeri diventano uno, ed erano proprio quelli che Marta cercava." },
    ],
    twin: {
      open: `In banca: per ogni filiale e per ogni prodotto, quanti conti sono stati aperti.`, ask: `Scrivi la query: nome della filiale, \`product_cd\`, quanti conti.`,
      work: { type: "sql", db: PLACES, others: [PLACES_B], tones: INK, show: ["branch", "product", "account"], rows: 8, start: ``, want: `SELECT b.name, p.product_cd, COUNT(a.account_id) num\nFROM branch b CROSS JOIN product p\n  LEFT JOIN account a\n  ON a.open_branch_id = b.branch_id\n  AND a.product_cd = p.product_cd\nGROUP BY b.name, p.product_cd;` },
      solution: "Cambiano i nomi, i tre passi no. Attento a `open_branch_id`: è di nuovo una chiave esterna che non si chiama come la chiave primaria.",
    },
  },
  {
    id: "da-uno-a-cento", part: "Scrivi", title: "Da 1 a 100", minutes: 5, trains: ["cifre"],
    fresh: "È l'esercizio più difficile del libro, quello facoltativo. L'elenco delle unità è già scritto: il resto è tuo.",
    open: `Nessuna tabella. Vuoi i numeri **da 1 a 100**, uno per riga, senza buchi e senza doppioni. Con cento \`select\` ci riesci di sicuro. Con venti, se li incroci nel modo giusto.`,
    ask: `Completa la query.`,
    work: { type: "gaps", db: AUGUST, others: [AUGUST_B], tones: INK, show: [], text: `SELECT ones.num + tens.num ⟦+ 1⟧ num\nFROM\n  (${TEN}) ones\n  ⟦CROSS JOIN⟧\n  (SELECT 0 num UNION ALL SELECT 10 UNION ALL\n   SELECT 20 UNION ALL SELECT 30 UNION ALL\n   SELECT 40 UNION ALL SELECT 50 UNION ALL\n   SELECT 60 UNION ALL SELECT 70 UNION ALL\n   SELECT 80 UNION ALL SELECT ⟦90⟧) tens;` },
    path: [
      { from: "cifre", quote: "Quello che scrivi si somma, quello che esce si moltiplica", text: "Dieci righe e dieci righe: quale join ne fa cento?" },
      { from: "so", text: "Con le cifre da 0 a 9 e le decine da 0 a 90, qual è il numero più piccolo? E il più grande?" },
      { from: "case", text: "Vanno spostati tutti di uno. Dove lo scrivi, per farlo una volta sola?" },
    ],
    solution: { text: `Incrociando vengono i numeri da 0 a 99, e il \`+ 1\` li sposta. Si può anche far partire le unità da 1 e arrivare a 10: il risultato è lo stesso.

Un \`WHERE\` che toglie lo zero, invece, lascia 99 numeri: il cento non c'era.` },
    traps: [
      { try: ["", "CROSS JOIN", "90"], shown: "Senza + 1", say: "Da 0 a 99: cento righe, ma non quelle." },
      { try: ["+ 1", "CROSS JOIN", "100"], shown: "L'ultima decina è 100", say: "Mancano i numeri da 91 a 100, e al loro posto ci sono quelli da 101 a 110." },
      { try: ["+ 1", "UNION ALL", "90"], shown: "UNION ALL al posto di CROSS JOIN", say: "Quello mette le righe una sotto l'altra. Qui servono le combinazioni." },
    ],
    twin: {
      open: `L'orologio del negozio: i minuti **da 0 a 59**. Le unità sono sempre dieci. Le decine?`, ask: `Completa la query.`,
      work: { type: "gaps", db: AUGUST, others: [AUGUST_B], tones: INK, show: [], text: `SELECT ones.num + ⟦tens.num⟧ num\nFROM\n  (${TEN}) ones\n  CROSS JOIN\n  (SELECT 0 num UNION ALL SELECT 10 UNION ALL\n   SELECT 20 UNION ALL SELECT 30 UNION ALL\n   ⟦SELECT 40 UNION ALL SELECT 50⟧) tens;` },
      solution: "Sei decine per dieci unità: 60 righe scritte con 16 `select`. Il secondo elenco non deve per forza avere dieci righe.",
    },
  },
  {
    id: "due-settimane", part: "Scrivi", title: "Quattordici giorni d'agosto", minutes: 8, trains: ["anno", "zeri"],
    fresh: "Mette insieme le ultime tre lezioni sul cross join, su un mese che comincia in un altro giorno e finisce prima.",
    open: `Marta vuole un grafico dei noleggi dal **1° al 14 agosto 2026**, un punto per giorno. Quasi tutti i giorni sono fermi, e il programma dei grafici non lo sa: se il giorno non c'è, tira una riga dritta fra due punti lontani.`,
    ask: `Completa la query: ogni giorno, con il numero di noleggi.`,
    work: { type: "gaps", db: AUGUST, others: [AUGUST_B], tones: INK, show: ["rental"], text: `SELECT days.dt, COUNT(⟦t.rental_id⟧) num\nFROM\n  (SELECT DATE '2026-08-01' + ones.num + tens.num dt\n   FROM\n   (${TEN}) ones\n   CROSS JOIN\n   (SELECT 0 num UNION ALL SELECT 10) tens\n   WHERE ones.num + tens.num ⟦< 14⟧) days\n  ⟦LEFT JOIN⟧ rental t\n  ON t.day = ⟦days.dt⟧\nGROUP BY days.dt;` },
    path: [
      { from: "anno", quote: "Per farli diventare giorni si sommano a una data di partenza", text: "Al primo agosto si aggiunge 0. Quanto si aggiunge al 14?" },
      { from: "zeri", quote: "ha un giorno per riga, e comanda", text: "Da che parte di `join` è scritta `days`?" },
      { from: "so", text: "Il 2 agosto ha una riga e nessun noleggio. Che cosa bisogna contare, perché faccia zero?" },
    ],
    solution: { text: `Quattordici righe. I giorni con un noleggio sono tre, l'1, il 5 e il 14: gli altri **undici** hanno zero.

Il noleggio del 20 agosto non trova il suo giorno e resta fuori, perché comanda \`days\`. È quello che vuoi: il periodo l'hai scelto tu.` },
    traps: [
      { try: ["*", "< 14", "LEFT JOIN", "days.dt"], shown: "COUNT(*)", say: "Undici giorni fermi diventano undici noleggi inventati." },
      { try: ["t.rental_id", "<= 14", "LEFT JOIN", "days.dt"], shown: "<= 14", say: "Si parte da zero: con 14 si arriva al 15 agosto." },
      { try: ["t.rental_id", "< 14", "INNER JOIN", "days.dt"], shown: "INNER JOIN", say: "Tornano solo i giorni con un noleggio: tutto il lavoro sui giorni non è servito a niente." },
      { try: ["t.rental_id", "< 14", "RIGHT JOIN", "days.dt"], shown: "RIGHT JOIN", say: "Comanda `rental`: i giorni fermi spariscono, e il noleggio del 20 compare senza data." },
    ],
    twin: {
      open: `In banca: quanti conti sono stati aperti in ogni giorno di **gennaio 2004**.`, ask: `Completa la query. Gennaio ha 31 giorni.`,
      work: { type: "gaps", db: OPENED, others: [OPENED_B], tones: INK, show: ["account"], text: `SELECT days.dt, COUNT(a.account_id) num\nFROM account a ⟦RIGHT JOIN⟧\n  (SELECT DATE '2004-01-01' + ones.num + tens.num dt\n   FROM\n   (${TEN}) ones\n   CROSS JOIN\n   (SELECT 0 num UNION ALL SELECT 10 UNION ALL\n    SELECT 20 UNION ALL SELECT ⟦30⟧) tens\n   WHERE DATE '2004-01-01' + ones.num + tens.num\n     < ⟦'2004-02-01'⟧) days\n  ON a.open_date = days.dt\nGROUP BY days.dt;` },
      solution: "Qui `days` è a destra, come nel libro, quindi `RIGHT`. Confrontare con il primo febbraio è più sicuro che contare: funziona con ogni mese, basta cambiare le due date.",
    },
  },
];
