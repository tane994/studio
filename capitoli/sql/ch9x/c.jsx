// Scrivi: dalla domanda alla subquery
import { ABOVE, ABOVE_B, AVG, AVG_B, BANDS, BANDS_B, HIRED, HIRED_B, INK, LATEST, LATEST_B, LOANS, LOANS_B, NAMES, NAMES_B, NEW, NEW_B, OPENING, OPENING_B, PLACED, PLACED_B, RICHEST, RICHEST_B, TIED, TIED_B, TOP, TOP_B, facing } from "./data.js";
const noJoin = { ok: (p, out, sql) => !/\bjoin\b/i.test(sql) && !/\bfrom\s+\w+(\s+(as\s+)?\w+)?\s*,/i.test(sql), say: "Il risultato è giusto, ma ci sei arrivato con un join. Qui serve la strada delle subquery." };
const needs = (word, say) => ({ ok: (p, out, sql) => new RegExp(`\\b${word}\\b`, "i").test(sql), say });
export const exercises = [
  {
    id: "conti-di-prestito", part: "Scrivi", title: "I primi due esercizi del libro", minutes: 6, trains: ["lista", "campanello"],
    fresh: "L'autore chiede lo stesso elenco due volte: prima con una subquery che lavora da sola, poi con una correlata. La seconda è il gemello.",
    open: `Tutti i conti che sono **prestiti**. In \`account\` c'è solo il codice del prodotto. Che un prodotto sia un prestito lo dice \`product_type_cd = 'LOAN'\`, in \`product\`. Qui niente join: serve una subquery **non correlata**.`,
    ask: `Scrivi la query: \`account_id\`, \`product_cd\`, \`cust_id\`, \`avail_balance\`.`,
    work: { type: "sql", db: LOANS, others: [LOANS_B], tones: INK, show: ["product", "account"], rows: 7, start: ``, rules: [noJoin], want: `SELECT account_id, product_cd, cust_id, avail_balance\nFROM account\nWHERE product_cd IN (SELECT product_cd\n  FROM product\n  WHERE product_type_cd = 'LOAN');` },
    path: [
      { from: "so", text: "Scrivi prima la subquery, da sola: i codici dei prodotti di tipo `LOAN`. Che forma ha il risultato?" },
      { from: "lista", quote: "la domanda è solo se c'è", text: "Una colonna, più righe. Quale operatore va davanti?" },
      { from: "case", text: "Guarda la colonna che restituisce la subquery, e quella che le metti a sinistra: parlano della stessa cosa?" },
    ],
    solution: { text: `La subquery dà due codici, \`BUS\` e \`SBL\`. Il conto 25 ha il saldo a zero, ed è un prestito lo stesso.

Le due colonne collegate da \`IN\` devono **voler dire la stessa cosa**. Il server controlla solo che i tipi vadano d'accordo, e quello lo fanno anche il nome di un prodotto e un codice.` },
    traps: [
      { try: `SELECT account_id, product_cd, cust_id, avail_balance FROM account WHERE product_cd = (SELECT product_cd FROM product WHERE product_type_cd = 'LOAN');`, shown: "= invece di IN", say: "I prodotti di tipo prestito sono due, e il server si ferma." },
      { try: `SELECT account_id, product_cd, cust_id, avail_balance FROM account WHERE product_cd IN (SELECT name FROM product WHERE product_type_cd = 'LOAN');`, shown: "IN (SELECT name …)", say: "Nessun errore e nessuna riga: `BUS` non è uguale a «business line of credit»." },
      { try: `SELECT a.account_id, a.product_cd, a.cust_id, a.avail_balance FROM account a INNER JOIN product p ON p.product_cd = a.product_cd WHERE p.product_type_cd = 'LOAN';`, shown: "Con un INNER JOIN", say: "Le righe sono giuste. L'esercizio però vuole la subquery." },
    ],
    twin: {
      open: `Lo stesso elenco con una subquery **correlata**: per ogni conto, esiste un prodotto con quel codice che sia un prestito?`, ask: `Scrivi la query con \`EXISTS\`. Stesse quattro colonne.`,
      work: { type: "sql", db: LOANS, others: [LOANS_B], tones: INK, show: ["product", "account"], rows: 7, start: ``, rules: [needs("exists", "Il risultato è giusto. Adesso prova a scriverla con `EXISTS`.")], want: `SELECT a.account_id, a.product_cd, a.cust_id, a.avail_balance\nFROM account a\nWHERE EXISTS (SELECT 1\n  FROM product p\n  WHERE p.product_cd = a.product_cd\n    AND p.product_type_cd = 'LOAN');` },
      traps: [
        { try: `SELECT a.account_id, a.product_cd, a.cust_id, a.avail_balance FROM account a WHERE EXISTS (SELECT 1 FROM product p WHERE p.product_type_cd = 'LOAN');`, shown: "Senza p.product_cd = a.product_cd", say: "Di prestiti in `product` ce ne sono, quindi il campanello suona per ogni conto." },
        { try: `SELECT account_id, product_cd, cust_id, avail_balance FROM account WHERE product_cd IN (SELECT product_cd FROM product WHERE product_type_cd = 'LOAN');`, shown: "Di nuovo con IN", say: "Giusta, ma è quella di prima." },
      ],
      solution: "Due condizioni nella subquery, con due mestieri: la prima lega il prodotto **a questo conto**, la seconda dice che cosa cerchi. Se manca la prima, non è più correlata.",
    },
  },
  {
    id: "sopra-la-sua-media", part: "Scrivi", title: "Cari per il loro negozio", minutes: 7, trains: ["correlata", "quadro"],
    fresh: "Il libro usa una subquery correlata per contare. Qui la stessa tabella compare due volte, e l'alias diventa indispensabile.",
    open: `Marta vuole i noleggi che hanno incassato **più della media del loro negozio**. A Como 40 euro sono tanti; a Lecco sono pochi. Una media sola per tutti farebbe sparire Como.`,
    ask: `Scrivi la query: \`rental_id\`, \`shop_id\`, \`paid\`.`,
    work: { type: "sql", db: ABOVE, others: [ABOVE_B], tones: INK, show: ["rental"], rows: 7, start: ``, want: `SELECT t.rental_id, t.shop_id, t.paid\nFROM rental t\nWHERE t.paid > (SELECT AVG(x.paid)\n  FROM rental x\n  WHERE x.shop_id = t.shop_id);` },
    path: [
      { from: "case", text: "Fai a mano il noleggio 6: quale media ti serve, e quali righe ci entrano?" },
      { from: "correlata", quote: "Lavora una volta per ogni riga candidata", text: "Scrivi la subquery come se il negozio fosse sempre il 2. Poi sostituisci il 2 con la colonna di fuori." },
      { from: "so", text: "Dentro e fuori c'è `rental`. Come fai a dire **quale** dei due `shop_id`?" },
    ],
    solution: { text: `Due copie della stessa tabella: \`t\` è il noleggio che stai giudicando, \`x\` sono i noleggi del suo negozio.

Il noleggio 7 è l'unico del negozio 3. La sua media è lui stesso, e nessuno è più caro di sé: non esce. Se la domanda fosse «almeno quanto», uscirebbe.` },
    traps: [
      { try: `SELECT rental_id, shop_id, paid FROM rental WHERE paid > (SELECT AVG(paid) FROM rental);`, shown: "La media di tutti", say: "Escono solo noleggi di Lecco. Non è un errore del server: è un'altra domanda." },
      { try: `SELECT t.rental_id, t.shop_id, t.paid FROM rental t WHERE t.paid > (SELECT AVG(paid) FROM rental WHERE shop_id = shop_id);`, shown: "WHERE shop_id = shop_id", say: "Senza alias tutti e due sono quelli **di dentro**. Ogni riga è uguale a se stessa, e la media torna quella di tutti." },
      { try: `SELECT t.rental_id, t.shop_id, t.paid FROM rental t WHERE t.paid >= (SELECT AVG(x.paid) FROM rental x WHERE x.shop_id = t.shop_id);`, shown: ">=", say: "Passa anche chi è uguale alla media, come l'unico noleggio del negozio 3." },
    ],
    twin: {
      open: `In banca: i conti con un saldo più alto della media **del loro prodotto**.`, ask: `Scrivi la query: \`account_id\`, \`product_cd\`, \`avail_balance\`.`,
      work: { type: "sql", db: AVG, others: [AVG_B], tones: INK, show: ["account"], rows: 7, start: ``, want: `SELECT a.account_id, a.product_cd, a.avail_balance\nFROM account a\nWHERE a.avail_balance > (SELECT AVG(x.avail_balance)\n  FROM account x\n  WHERE x.product_cd = a.product_cd);` },
      solution: "Il prestito da 50.000 è il conto più ricco, e non esce: è l'unico del suo tipo. Il conto corrente da 2.258 esce, perché fra i correnti è alto.",
    },
  },
  {
    id: "ultimo-noleggio", part: "Scrivi", title: "L'ultima volta di ogni bici", minutes: 7, trains: ["coppie"],
    fresh: "Il libro confronta filiale e impiegato. La stessa forma risolve una domanda che nei colloqui torna spesso: l'ultima riga di ogni gruppo.",
    open: `Di ogni bici Marta vuole **l'ultimo noleggio**, con il cliente: è lui che deve chiamare se manca qualcosa. Con \`max(day)\` e \`group by\` la data si trova. Il cliente no, perché sta su una riga precisa.`,
    ask: `Scrivi la query: \`bike_id\`, \`day\`, \`rider_id\`.`,
    work: { type: "sql", db: LATEST, others: [LATEST_B], tones: INK, show: ["rental"], rows: 8, start: ``, rules: [facing("2", "5", "`bike_id` e `rider_id` sono tutti e due numeri: metti prima la bici, poi il cliente.")], want: `SELECT bike_id, day, rider_id\nFROM rental\nWHERE (bike_id, day) IN (SELECT bike_id, MAX(day)\n  FROM rental\n  GROUP BY bike_id);` },
    path: [
      { from: "so", text: "Comincia dalla subquery: una riga per bici, con la sua ultima data. Quante colonne ha?" },
      { from: "coppie", quote: "La riga esce se la coppia intera è nella lista", text: "Guarda il 18 luglio: due bici diverse, stesso giorno. Per una è l'ultima data, per l'altra no." },
      { from: "coppie", quote: "nello stesso ordine", text: "Due colonne a sinistra, fra parentesi. In che ordine le dà la subquery?" },
    ],
    solution: { text: `La data da sola non basta: il 18 luglio è l'ultimo giorno di **una** bici, non di tutte quelle uscite quel giorno. La coppia tiene insieme bici e data.

Con una subquery correlata è \`WHERE t.day = (SELECT MAX(x.day) FROM rental x WHERE x.bike_id = t.bike_id)\`, e dà lo stesso. Se una bici uscisse due volte nell'ultimo giorno, con tutte e due vedresti due righe.` },
    traps: [
      { try: `SELECT bike_id, day, rider_id FROM rental WHERE day IN (SELECT MAX(day) FROM rental GROUP BY bike_id);`, shown: "day IN (SELECT MAX(day) …)", say: "Basta che la data sia l'ultima di **qualche** bici. Il 18 luglio lo è per la 2, ed entra anche il noleggio della 1." },
      { try: `SELECT bike_id, MAX(day) AS day, MAX(rider_id) rider_id FROM rental GROUP BY bike_id;`, shown: "MAX(day), MAX(rider_id)", say: "Parte, e mette insieme la data di un noleggio e il cliente di un altro." },
      { try: `SELECT bike_id, day, rider_id FROM rental WHERE day = (SELECT MAX(day) FROM rental);`, shown: "L'ultima data di tutte", say: "Un giorno solo, quindi una bici sola." },
      { try: `SELECT rider_id, day, bike_id FROM rental WHERE (bike_id, day) IN (SELECT bike_id, MAX(day) FROM rental GROUP BY bike_id);`, shown: "Prima il cliente, poi la bici", say: "Le righe sono giuste, le colonne scambiate." },
    ],
    twin: {
      open: `Di ogni filiale, il **conto con il saldo più alto**.`, ask: `Scrivi la query: \`open_branch_id\`, \`account_id\`, \`avail_balance\`.`,
      work: { type: "sql", db: RICHEST, others: [RICHEST_B], tones: INK, show: ["account"], rows: 8, start: ``, rules: [facing("3", "29", "Prima la filiale, poi il conto.")], want: `SELECT open_branch_id, account_id, avail_balance\nFROM account\nWHERE (open_branch_id, avail_balance) IN\n  (SELECT open_branch_id, MAX(avail_balance)\n   FROM account\n   GROUP BY open_branch_id);` },
      traps: [
        { try: `SELECT open_branch_id, account_id, avail_balance FROM account WHERE avail_balance IN (SELECT MAX(avail_balance) FROM account GROUP BY open_branch_id);`, shown: "Solo il saldo", say: "Il conto 8 ha 3.000 come il più ricco della filiale 2, ma è nella 3." },
        { try: `SELECT account_id, open_branch_id, avail_balance FROM account WHERE (open_branch_id, avail_balance) IN (SELECT open_branch_id, MAX(avail_balance) FROM account GROUP BY open_branch_id);`, shown: "Prima il conto, poi la filiale", say: "Due numeri scambiati: chi legge penserà che il conto 2 stia nella filiale 3." },
      ],
      solution: "«Il massimo di ogni gruppo, con tutta la riga»: subquery con chiave del gruppo e massimo, poi il confronto a coppie. Cambiano solo i nomi.",
    },
  },
  {
    id: "anzianita", part: "Scrivi", title: "Una tabella che non c'è", minutes: 7, trains: ["salvadanai"],
    fresh: "È il terzo esercizio del libro, con altre fasce. Nel gemello la tabella la fabbrichi tutta tu.",
    open: `Gli impiegati vanno divisi in tre livelli secondo l'anno di assunzione: \`mentore\` fino al 2005, \`esperto\` nel 2006, \`nuovo\` dal 2007 al 2008. Nel database i livelli non ci sono, e nessuno vuole creare una tabella per un elenco che serve una volta.`,
    ask: `Completa la query.`,
    work: { type: "gaps", db: HIRED, others: [HIRED_B], tones: INK, show: ["employee"], text: `SELECT e.emp_id, e.lname, levels.name\nFROM employee e INNER JOIN\n  (SELECT 'mentore' name,\n     DATE '2004-01-01' start_dt, DATE '2005-12-31' end_dt\n   ⟦UNION ALL⟧\n   SELECT 'esperto', DATE '2006-01-01', DATE '⟦2006-12-31⟧'\n   ⟦UNION ALL⟧\n   SELECT 'nuovo', DATE '2007-01-01', DATE '2008-12-31'\n  ) ⟦levels⟧\n  ON e.start_date ⟦BETWEEN⟧ levels.start_dt AND levels.end_dt;` },
    path: [
      { from: "salvadanai", quote: "danno tre righe", text: "Tre `SELECT` senza `FROM`, una per livello. Che cosa le mette una sotto l'altra?" },
      { from: "case", text: "Barker è stata assunta il 12 settembre 2006. Fra quali due date deve cadere?" },
      { from: "so", text: "La tabella fabbricata ha bisogno di un nome. Quale usano già la prima e l'ultima riga della query?" },
    ],
    solution: { text: `Il join non ha un uguale: la data cade **in mezzo** a due altre. Le fasce non lasciano buchi, da 31 dicembre a 1 gennaio, quindi ogni impiegato ne trova una e una sola.

\`DATE '2006-01-01'\` dice a PostgreSQL che quel testo è una data. Nel libro non c'è, perché MySQL converte da solo.` },
    traps: [
      { try: ["UNION ALL", "2006-06-30", "UNION ALL", "levels", "BETWEEN"], shown: "Esperto fino al 30 giugno", say: "Chi è stato assunto fra luglio e dicembre 2006 cade nel buco, e **sparisce** dall'elenco." },
      { try: ["UNION ALL", "2007-12-31", "UNION ALL", "levels", "BETWEEN"], shown: "Esperto fino al 2007", say: "Due fasce si sovrappongono: Gooding esce due volte, con due livelli." },
      { try: ["UNION ALL", "2006-12-31", "UNION ALL", "livelli", "BETWEEN"], shown: ") livelli", say: "La tabella ha un nome, e la query ne usa un altro." },
    ],
    twin: {
      open: `Marta vuole contare i noleggi per fascia di incasso: \`piccolo\` da 0 a 19.99, \`medio\` da 20 a 99.99, \`grande\` da 100 in su. Fabbrica la tabella, uniscila a \`rental\`, conta.`, ask: `Scrivi la query: nome della fascia, quanti noleggi.`,
      work: { type: "sql", db: BANDS, others: [BANDS_B], tones: INK, show: ["rental"], rows: 11, start: ``, want: `SELECT f.name, COUNT(*) num\nFROM rental t INNER JOIN\n  (SELECT 'piccolo' name, 0 low, 19.99 high\n   UNION ALL\n   SELECT 'medio', 20, 99.99\n   UNION ALL\n   SELECT 'grande', 100, 99999.99) f\n  ON t.paid BETWEEN f.low AND f.high\nGROUP BY f.name;` },
      traps: [
        { try: `SELECT f.name, COUNT(*) num FROM rental t INNER JOIN (SELECT 'piccolo' name, 0 low, 19 high UNION ALL SELECT 'medio', 20, 99 UNION ALL SELECT 'grande', 100, 99999) f ON t.paid BETWEEN f.low AND f.high GROUP BY f.name;`, shown: "Fasce 0-19, 20-99", say: "19.90 è più di 19 e meno di 20: quel noleggio non è in nessuna fascia." },
        { try: `SELECT f.name, COUNT(*) num FROM rental t INNER JOIN (SELECT 'piccolo' name, 0 low, 20 high UNION ALL SELECT 'medio', 20, 100 UNION ALL SELECT 'grande', 100, 99999) f ON t.paid BETWEEN f.low AND f.high GROUP BY f.name;`, shown: "Fasce 0-20, 20-100", say: "`BETWEEN` comprende i confini: chi ha pagato 20 euro viene contato due volte." },
      ],
      solution: "Un modo senza centesimi: `ON t.paid >= f.low AND t.paid < f.high`, con i confini 20 e 100 scritti in tutte e due le fasce. Nessun buco, nessun doppione.",
    },
  },
  {
    id: "senza-join", part: "Scrivi", title: "Due nomi, nessun join", minutes: 7, trains: ["colonna", "ordine"],
    fresh: "È il quarto esercizio del libro, che vieta i join. In più qui c'è un ordine da rispettare.",
    open: `Per ogni impiegato: il cognome, il nome del **reparto** e quello della **filiale**. In \`employee\` ci sono solo i numeri. L'autore aggiunge: *senza unire nessuna tabella*. L'elenco va in ordine di nome della filiale, poi di cognome.`,
    ask: `Scrivi la query senza join: \`lname\`, reparto, filiale.`,
    work: { type: "sql", db: PLACED, others: [PLACED_B], tones: INK, ordered: true, show: ["employee", "department", "branch"], rows: 9, start: ``, rules: [noJoin, facing("Loans", "Headquarters", "Reparto e filiale sono scambiati: prima il reparto.")], want: `SELECT e.lname,\n  (SELECT d.name FROM department d\n   WHERE d.dept_id = e.dept_id) dept_name,\n  (SELECT b.name FROM branch b\n   WHERE b.branch_id = e.assigned_branch_id) branch_name\nFROM employee e\nORDER BY branch_name, e.lname;` },
    path: [
      { from: "colonna", quote: "stanno in ogni posto dove va un'espressione", text: "Scrivi prima il reparto di **un** impiegato, con il numero a mano. Poi togli il numero e metti la colonna di fuori." },
      { from: "so", text: "Quante righe può dare quella subquery? Guarda se cerchi per chiave primaria." },
      { from: "ordine", quote: "Dopo order by può stare un'espressione", text: "In ordine di nome della filiale, non di numero. Quel nome l'hai già calcolato: come si chiama?" },
    ],
    solution: { text: `Due subquery correlate, una per nome. \`ORDER BY\` lavora per ultimo, quindi può usare l'alias della colonna. Se la filiale non fosse nell'elenco, metteresti la subquery direttamente in \`ORDER BY\`.

Con due join sarebbe altrettanto corta, e di solito è quello che si scrive. La differenza si vede con un impiegato **senza reparto**: qui resta, con il nome vuoto. Con un \`INNER JOIN\` sparisce.` },
    traps: [
      { try: `SELECT e.lname, d.name dept_name, b.name branch_name FROM employee e INNER JOIN department d ON d.dept_id = e.dept_id INNER JOIN branch b ON b.branch_id = e.assigned_branch_id ORDER BY branch_name, e.lname;`, shown: "Con due INNER JOIN", say: "Giusta, e in ufficio andrebbe benissimo. L'esercizio la vieta apposta." },
      { try: `SELECT e.lname, (SELECT d.name FROM department d WHERE d.dept_id = e.dept_id) dept_name, (SELECT b.name FROM branch b WHERE b.branch_id = e.assigned_branch_id) branch_name FROM employee e ORDER BY e.assigned_branch_id, e.lname;`, shown: "ORDER BY assigned_branch_id", say: "È l'ordine dei numeri. La filiale 2 è Woburn, che in ordine alfabetico viene dopo Quincy." },
      { try: `SELECT e.lname, (SELECT b.name FROM branch b WHERE b.branch_id = e.assigned_branch_id) branch_name, (SELECT d.name FROM department d WHERE d.dept_id = e.dept_id) dept_name FROM employee e ORDER BY branch_name, e.lname;`, shown: "Prima la filiale, poi il reparto", say: "Tutto giusto, tranne il posto delle due colonne." },
      { try: `SELECT e.lname, (SELECT d.name FROM department d) dept_name, (SELECT b.name FROM branch b) branch_name FROM employee e ORDER BY branch_name, e.lname;`, shown: "Senza le due WHERE", say: "Ogni subquery dà tutti i nomi, e in una casella ce ne sta uno." },
    ],
    twin: {
      open: `I noleggi di Marta con il **modello** della bici, in ordine di **cognome del cliente**. Il cognome però nell'elenco non lo vuole: è attaccato in vetrina.`, ask: `Scrivi la query senza join: \`rental_id\`, modello. A parità di cognome, per numero di noleggio.`,
      work: { type: "sql", db: NAMES, others: [NAMES_B], tones: INK, ordered: true, show: ["rental", "bike", "rider"], rows: 9, start: ``, rules: [noJoin], want: `SELECT t.rental_id,\n  (SELECT b.model FROM bike b\n   WHERE b.bike_id = t.bike_id) model\nFROM rental t\nORDER BY (SELECT r.lname FROM rider r\n  WHERE r.rider_id = t.rider_id), t.rental_id;` },
      traps: [
        { try: `SELECT t.rental_id, b.model FROM rental t INNER JOIN bike b ON b.bike_id = t.bike_id INNER JOIN rider r ON r.rider_id = t.rider_id ORDER BY r.lname, t.rental_id;`, shown: "Con due INNER JOIN", say: "Giusta, ma con i join." },
        { try: `SELECT t.rental_id, (SELECT b.model FROM bike b WHERE b.bike_id = t.bike_id) model FROM rental t ORDER BY t.rider_id, t.rental_id;`, shown: "ORDER BY t.rider_id", say: "In ordine di numero: Rossi, che è il cliente 1, passa davanti a Conti." },
      ],
      solution: "La subquery in `order by` calcola un valore che nessuno vedrà. Marta può attaccare l'elenco in vetrina, ed è lo stesso in ordine di cliente.",
    },
  },
  {
    id: "a-pari-merito", part: "Scrivi", title: "Due negozi in testa", minutes: 7, trains: ["bambole"],
    fresh: "Nel libro il primo è uno solo. Qui i primi sono due, e la query più corta ne perde uno.",
    open: `Quale negozio ha fatto **più noleggi**? Marta ha promesso una cena ai ragazzi del negozio vincente. Se sono pari, la cena è per tutti e due, quindi l'elenco deve avere **tutti** i primi.`,
    ask: `Scrivi la query: \`shop_id\`, quanti noleggi.`,
    work: { type: "sql", db: TIED, others: [TIED_B], tones: INK, show: ["rental"], rows: 9, start: ``, want: `SELECT shop_id, COUNT(*) num\nFROM rental\nGROUP BY shop_id\nHAVING COUNT(*) = (SELECT MAX(x.num)\n  FROM (SELECT COUNT(*) num\n    FROM rental\n    GROUP BY shop_id) x);` },
    path: [
      { from: "so", text: "Comincia dal centro: quanti noleggi per negozio. Una colonna, tre righe." },
      { from: "so", text: "Metti quella query in `FROM`, con un nome, e prendi il massimo. Adesso hai un numero." },
      { from: "bambole", quote: "dammi tutti quelli che ne hanno quanti il massimo", text: "Rifai i gruppi e tieni quelli uguali a quel numero. In quale clausola va la condizione?" },
    ],
    solution: { text: `Escono il negozio 1 e il 3, con tre noleggi ciascuno. \`ORDER BY num DESC LIMIT 1\` ne avrebbe dato uno, senza dire che era pari.

La versione corta è \`HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM rental GROUP BY shop_id)\`: almeno quanto ogni altro.` },
    traps: [
      { try: `SELECT shop_id, COUNT(*) num FROM rental GROUP BY shop_id ORDER BY num DESC, shop_id LIMIT 1;`, shown: "ORDER BY … LIMIT 1", say: "Un negozio resta senza cena, e quale dipende dal server." },
      { try: `SELECT shop_id, COUNT(*) num FROM rental GROUP BY shop_id HAVING COUNT(*) = MAX(COUNT(*));`, shown: "MAX(COUNT(*))", say: "Una funzione di aggregazione dentro l'altra non si può: ogni gruppo vede solo se stesso." },
      { try: `SELECT shop_id, COUNT(*) num FROM rental GROUP BY shop_id HAVING COUNT(*) > ALL (SELECT COUNT(*) FROM rental GROUP BY shop_id);`, shown: "> ALL", say: "Nella lista c'è anche il suo conteggio, e nessuno è maggiore di se stesso. Serve `>=`." },
    ],
    twin: {
      open: `Il cliente, o i clienti, con **più soldi in tutto**, sommando i loro conti.`, ask: `Scrivi la query: \`cust_id\`, totale.`,
      work: { type: "sql", db: TOP, others: [TOP_B], tones: INK, show: ["account"], rows: 9, start: ``, want: `SELECT cust_id, SUM(avail_balance) total\nFROM account\nGROUP BY cust_id\nHAVING SUM(avail_balance) = (SELECT MAX(x.total)\n  FROM (SELECT SUM(avail_balance) total\n    FROM account\n    GROUP BY cust_id) x);` },
      traps: [{ try: `SELECT cust_id, SUM(avail_balance) total FROM account GROUP BY cust_id HAVING SUM(avail_balance) = (SELECT MAX(avail_balance) FROM account);`, shown: "Il massimo dei conti, non dei clienti", say: "5.000 è il conto più alto, e per caso anche il totale più alto. Con altri dati esce il cliente sbagliato, o nessuno." }],
      solution: "I primi sono due, con 5.000 ciascuno: uno li ha in un conto solo, l'altro in due. Il massimo va preso **dei totali**, e per averli serve la bambola più interna.",
    },
  },
  {
    id: "riga-nuova", part: "Scrivi", title: "Un noleggio dal bancone", minutes: 6, trains: ["modulo"],
    fresh: "Il libro compila il conto di Frank Portman. Qui due clienti si chiamano uguale, e bisogna scegliere con che cosa cercarli.",
    open: `Marta al telefono: «Segna il noleggio 9. Bici **Volta**, negozio di **Lecco**, 9 agosto 2026. Il cliente è Rossi, quello con il telefono **347-4444**». Di Rossi ce ne sono due. I numeri non li sai, e non devi scriverli tu: li trova la query.`,
    ask: `Completa l'istruzione.`,
    work: { type: "gaps", db: NEW, others: [NEW_B], tones: INK, show: ["bike", "rider", "shop"], text: `INSERT INTO rental\n  (rental_id, bike_id, rider_id, shop_id, day)\nVALUES (9,\n  ⟦(SELECT bike_id FROM bike WHERE model = 'Volta')⟧,\n  (SELECT rider_id FROM rider WHERE ⟦phone = '347-4444'⟧),\n  (SELECT ⟦shop_id⟧ FROM shop WHERE name = 'Lecco'),\n  '2026-08-09');` },
    path: [
      { from: "modulo", quote: "al posto di un codice scrivi una subquery scalare che lo trova", text: "Nella prima casella va un numero. Scrivi la domanda che lo trova, fra parentesi." },
      { from: "so", text: "Cognome o telefono: quale dei due dà di sicuro una riga sola?" },
      { from: "case", text: "Nella terza conosci il nome e vuoi il numero. Quale colonna va dopo `SELECT`?" },
    ],
    solution: { text: `Tre subquery non correlate, una per chiave. Il telefono identifica il cliente, il cognome no.

Resta il difetto del capitolo: se sbagli a scrivere \`'Lecco'\` e la colonna accetta i null, la riga entra **senza negozio**. Dopo un inserimento così, una \`SELECT\` sulla riga nuova costa due secondi.` },
    traps: [
      { try: ["(SELECT bike_id FROM bike WHERE model = 'Volta')", "lname = 'Rossi'", "shop_id"], shown: "WHERE lname = 'Rossi'", say: "I Rossi sono due: il server si ferma, e non inserisce niente. Meglio così." },
      { try: ["3", "phone = '347-4444'", "shop_id"], shown: "3 al posto della prima subquery", say: "In questa tabella Volta è la 3. In un'altra il 3 è un'altra bici, o nessuna." },
      { try: ["(SELECT bike_id FROM bike WHERE model = 'volta')", "phone = '347-4444'", "shop_id"], shown: "model = 'volta', minuscolo", say: "Non trova niente, e la riga entra con `bike_id` null. Nessun errore." },
    ],
    twin: {
      open: `In banca si apre il conto 30: un **savings account** per il cliente con codice fiscale **555-55-5555**, aperto da **Portman**.`, ask: `Scrivi l'istruzione: \`account_id\`, \`product_cd\`, \`cust_id\`, \`open_emp_id\`.`,
      work: { type: "sql", db: OPENING, others: [OPENING_B], tones: INK, show: ["product", "customer", "employee"], rows: 8, start: `INSERT INTO account\n  (account_id, product_cd, cust_id, open_emp_id)\nVALUES (30,\n  `, want: `INSERT INTO account\n  (account_id, product_cd, cust_id, open_emp_id)\nVALUES (30,\n  (SELECT product_cd FROM product\n   WHERE name = 'savings account'),\n  (SELECT cust_id FROM customer\n   WHERE fed_id = '555-55-5555'),\n  (SELECT emp_id FROM employee\n   WHERE lname = 'Portman'));` },
      traps: [{ try: `INSERT INTO account (account_id, product_cd, cust_id, open_emp_id) VALUES (30, 'SAV', 5, 15);`, shown: "VALUES (30, 'SAV', 5, 15)", say: "Giusta su questi dati, perché i codici li hai letti tu. Su altri inserisce il conto di un altro cliente." }],
      solution: "Una query sola, e nessun codice copiato a mano. È anche più facile da rileggere: chi controlla vede «savings account», non `SAV`.",
    },
  },
];
