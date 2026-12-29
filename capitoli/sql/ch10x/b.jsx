// Sistema: quattro query che partono, e a cui manca o avanza qualcosa
import { CHAIN, CHAIN_B, GOODS, GOODS_B, HAVE, HAVE_B, HOMES, HOMES_B, INK, NAMES, NAMES_B, OUT, OUT_B, PRICED, PRICED_B } from "./data.js";
export const exercises = [
  {
    id: "tre-bici", part: "Sistema", title: "Tre bici invece di quattro", minutes: 5, trains: ["mancano", "resta", "zeri"],
    fresh: "Nella teoria il conteggio è già dentro la query dei giorni. Qui parti da un join semplice, e le cose da cambiare sono due.",
    open: `È la query della prima pagina: quante volte è uscita ogni bici. Marta la usa per decidere **quale vendere**. Ha venduto Bernina, che con un noleggio era l'ultima dell'elenco. Grigna è ancora lì che prende polvere, e nessuno l'ha vista.`,
    ask: `Correggi la query: tutte le bici, con il numero di noleggi. Zero compreso.`,
    work: { type: "sql", db: OUT, others: [OUT_B], tones: INK, show: ["bike", "rental"], rows: 6, start: `SELECT b.bike_id, b.model, COUNT(*) num\nFROM bike b INNER JOIN rental t\n  ON t.bike_id = b.bike_id\nGROUP BY b.bike_id, b.model;`, want: `SELECT b.bike_id, b.model, COUNT(t.rental_id) num\nFROM bike b LEFT JOIN rental t\n  ON t.bike_id = b.bike_id\nGROUP BY b.bike_id, b.model;` },
    path: [
      { from: "mancano", quote: "confronta il numero di righe con quello della tabella da cui sei partito", text: "Quante bici ci sono in `bike`? E nel risultato?" },
      { from: "so", text: "Decidi quale delle due tabelle deve restare intera, e da che parte di `join` è scritta." },
      { from: "zeri", quote: "conta una colonna della tabella che può mancare", text: "Adesso Grigna compare. Che numero ha accanto?" },
    ],
    solution: { text: `Due cambi, e servono tutti e due: \`LEFT\` riporta Grigna, \`COUNT(t.rental_id)\` le dà zero.

Con il solo \`LEFT\` la query è quasi peggio di prima: Grigna risulta uscita **una volta**, come Bernina, e l'errore non si vede più.` },
    traps: [
      { try: `SELECT b.bike_id, b.model, COUNT(*) num FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id GROUP BY b.bike_id, b.model;`, shown: "LEFT JOIN, ma COUNT(*)", say: "Le bici sono quattro. Però a Grigna dà un noleggio che non esiste." },
      { try: `SELECT b.bike_id, b.model, COUNT(t.rental_id) num FROM bike b RIGHT JOIN rental t ON t.bike_id = b.bike_id GROUP BY b.bike_id, b.model;`, shown: "RIGHT JOIN", say: "Così comanda `rental`. È la parola giusta solo se scambi anche le tabelle." },
      { try: `SELECT b.bike_id, b.model, COUNT(b.bike_id) num FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id GROUP BY b.bike_id, b.model;`, shown: "COUNT(b.bike_id)", say: "Quella colonna viene dalla tabella che comanda, e non è mai vuota: conta come l'asterisco." },
    ],
    twin: {
      open: `In banca: quanti conti ha ogni prodotto. Mancano i prestiti che nessuno ha chiesto.`, ask: `Correggi la query: codice del prodotto e numero di conti, tutti i prodotti.`,
      work: { type: "sql", db: GOODS, others: [GOODS_B], tones: INK, show: ["product", "account"], rows: 6, start: `SELECT p.product_cd, COUNT(*) num\nFROM account a INNER JOIN product p\n  ON p.product_cd = a.product_cd\nGROUP BY p.product_cd;`, want: `SELECT p.product_cd, COUNT(a.account_id) num\nFROM account a RIGHT JOIN product p\n  ON p.product_cd = a.product_cd\nGROUP BY p.product_cd;` },
      traps: [{ try: `SELECT a.product_cd, COUNT(a.account_id) num FROM account a RIGHT JOIN product p ON p.product_cd = a.product_cd GROUP BY a.product_cd;`, shown: "GROUP BY a.product_cd", say: "Il codice va preso da `product`. In `a` i prodotti senza conti sono tutti `null`, e finiscono in un gruppo solo, senza nome." }],
      solution: "Qui `product` è a destra, quindi basta `RIGHT`. Oppure scambi le tabelle e scrivi `LEFT`. Anche la colonna del gruppo deve venire dalla tabella che comanda.",
    },
  },
  {
    id: "solo-agosto", part: "Sistema", title: "Il left join che non serve più", minutes: 7, trains: ["filtro"],
    fresh: "La teoria mostra le due posizioni della condizione. Qui c'è anche il rimedio che viene in mente a tutti, e che con questi dati sbaglia.",
    open: `«Tutte le bici, e per ognuna i noleggi **di agosto**. Se ad agosto è rimasta ferma voglio vederla lo stesso.» Qualcuno ha scritto \`LEFT JOIN\`, quindi sembra a posto. Escono due righe, e le bici sono quattro.`,
    ask: `Correggi la query: \`bike_id\`, \`model\`, \`day\`.`,
    work: { type: "sql", db: OUT, others: [OUT_B], tones: INK, show: ["bike", "rental"], rows: 6, start: `SELECT b.bike_id, b.model, t.day\nFROM bike b LEFT JOIN rental t\n  ON t.bike_id = b.bike_id\nWHERE t.day >= '2026-08-01';`, want: `SELECT b.bike_id, b.model, t.day\nFROM bike b LEFT JOIN rental t\n  ON t.bike_id = b.bike_id\n  AND t.day >= '2026-08-01';` },
    path: [
      { from: "case", text: "Segui Bernina: è uscita solo il 18 luglio. Che riga ha dopo il join? E dopo la `WHERE`?" },
      { from: "filtro", quote: "Solo alla fine passa where", text: "La data serve a scegliere **i noleggi**, non le bici. Dove si scelgono i compagni?" },
      { from: "so", text: "Se pensi a `OR t.day IS NULL`, prova con Bernina prima che con Grigna." },
    ],
    solution: { text: `La condizione va in \`ON\`: un noleggio di luglio non può fare da compagno, e Bernina resta con il posto vuoto.

\`WHERE t.day >= '2026-08-01' OR t.day IS NULL\` salva solo Grigna. Bernina un compagno l'aveva, di luglio: la sua data **non è nulla**, è sbagliata, e la riga va via.` },
    traps: [
      { try: `SELECT b.bike_id, b.model, t.day FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id WHERE t.day >= '2026-08-01' OR t.day IS NULL;`, shown: "WHERE … OR t.day IS NULL", say: "Salva chi non è **mai** uscito. Chi è uscito solo a luglio sparisce ancora." },
      { try: `SELECT b.bike_id, b.model, t.day FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id;`, shown: "Senza la condizione", say: "Adesso ci sono anche i noleggi di luglio." },
      { try: `SELECT b.bike_id, b.model, t.day FROM bike b LEFT JOIN rental t ON t.day >= '2026-08-01';`, shown: "ON con la sola data", say: "Hai tolto il legame con la bici: ogni bici si prende tutti i noleggi di agosto." },
    ],
    twin: {
      open: `Ogni cliente, con il suo *money market* se ce l'ha.`, ask: `Correggi la query: \`cust_id\`, \`city\`, \`avail_balance\` del conto \`MM\`.`,
      work: { type: "sql", db: HAVE, others: [HAVE_B], tones: INK, show: ["customer", "account"], rows: 6, start: `SELECT c.cust_id, c.city, a.avail_balance\nFROM customer c LEFT JOIN account a\n  ON a.cust_id = c.cust_id\nWHERE a.product_cd = 'MM'\n  OR a.product_cd IS NULL;`, want: `SELECT c.cust_id, c.city, a.avail_balance\nFROM customer c LEFT JOIN account a\n  ON a.cust_id = c.cust_id\n  AND a.product_cd = 'MM';` },
      solution: "Il cliente 1 ha un conto corrente e un libretto: nessuna riga vuota, nessun `MM`, quindi con la `WHERE` di partenza spariva. Il rimedio con `IS NULL` qui era già scritto, ed era lui l'errore.",
    },
  },
  {
    id: "anello-debole", part: "Sistema", title: "L'ultimo anello della catena", minutes: 6, trains: ["tre"],
    fresh: "Nella teoria il secondo join guarda la prima tabella. Qui guarda quella di mezzo, che può essere vuota.",
    open: `Marta vuole **tutte le bici**, con i loro noleggi e il nome del cliente. Il primo join è un \`LEFT\`, e fin lì va bene. Poi qualcuno ha aggiunto il cliente. Da allora mancano due bici, e anche un noleggio fatto da chi non si era registrato.`,
    ask: `Correggi la query: \`model\`, \`day\`, \`lname\`.`,
    work: { type: "sql", db: CHAIN, others: [CHAIN_B], tones: INK, show: ["bike", "rental", "rider"], rows: 7, start: `SELECT b.model, t.day, r.lname\nFROM bike b LEFT JOIN rental t\n  ON t.bike_id = b.bike_id\n  INNER JOIN rider r\n  ON r.rider_id = t.rider_id;`, want: `SELECT b.model, t.day, r.lname\nFROM bike b LEFT JOIN rental t\n  ON t.bike_id = b.bike_id\n  LEFT JOIN rider r\n  ON r.rider_id = t.rider_id;` },
    path: [
      { from: "tre", quote: "Il secondo lavora sul risultato del primo", text: "Scrivi le righe che escono dal primo join. Quante sono?" },
      { from: "case", text: "Nella riga di Bernina, quanto vale `t.rider_id`? Che cosa ne fa un inner join?" },
      { from: "so", text: "Quali righe del primo join devono arrivare in fondo?" },
    ],
    solution: { text: `Anche il secondo deve essere \`LEFT\`. Il \`null\` di \`t.rider_id\` ha due origini diverse. Per Bernina l'ha messo il primo join. Per il noleggio del 18 luglio è scritto nella tabella. Per il secondo join sono uguali: nessun compagno.

In una catena, **dopo il primo \`LEFT\` di solito sono \`LEFT\` anche gli altri**.` },
    traps: [
      { try: `SELECT b.model, t.day, r.lname FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id RIGHT JOIN rider r ON r.rider_id = t.rider_id;`, shown: "RIGHT JOIN rider", say: "Adesso comandano i clienti: compare Weber, che non ha mai noleggiato, e le bici ferme restano fuori." },
      { try: `SELECT b.model, t.day, r.lname FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id LEFT JOIN rider r ON r.rider_id = b.bike_id;`, shown: "ON r.rider_id = b.bike_id", say: "Due numeri che si somigliano: hai dato a ogni bici il cliente con il suo stesso numero." },
    ],
    twin: {
      open: `I conti della banca con il nome del titolare: persona o azienda. Ne escono solo alcuni.`, ask: `Correggi la query: \`account_id\`, \`lname\`, \`name\`. Una riga per conto.`,
      work: { type: "sql", db: NAMES, others: [NAMES_B], tones: INK, show: ["account", "individual", "business"], rows: 7, start: `SELECT a.account_id, i.lname, b.name\nFROM account a LEFT JOIN individual i\n  ON i.cust_id = a.cust_id\n  LEFT JOIN business b\n  ON b.cust_id = i.cust_id;`, want: `SELECT a.account_id, i.lname, b.name\nFROM account a LEFT JOIN individual i\n  ON i.cust_id = a.cust_id\n  LEFT JOIN business b\n  ON b.cust_id = a.cust_id;` },
      solution: "Qui i join sono già tutti `LEFT`, e le righe ci sono tutte. L'errore è la condizione: il secondo confronta con `i.cust_id`, che per le aziende è vuoto. Va confrontato con la tabella che comanda.",
    },
  },
  {
    id: "colonna-nuova", part: "Sistema", title: "Nessuno ha toccato la query", minutes: 5, trains: ["naturale"],
    fresh: "La teoria avverte che può succedere. Qui è successo stamattina, e la causa va trovata nelle tabelle.",
    open: `L'elenco dei noleggi con il modello funzionava da mesi. Ieri Marta ha aggiunto a \`rental\` la colonna \`price\`, per segnare il prezzo quando fa uno sconto. Stamattina l'elenco ha **una riga sola**. La query è la stessa di sempre.`,
    ask: `Correggi la query: \`rental_id\` e \`model\` di tutti i noleggi.`,
    work: { type: "sql", db: PRICED, others: [PRICED_B], tones: INK, show: ["bike", "rental"], rows: 6, start: `SELECT t.rental_id, b.model\nFROM rental t NATURAL JOIN bike b;`, want: `SELECT t.rental_id, b.model\nFROM rental t INNER JOIN bike b\n  ON b.bike_id = t.bike_id;` },
    path: [
      { from: "naturale", quote: "prende tutte le colonne che hanno lo stesso nome nelle due tabelle", text: "Quali nomi ci sono in tutte e due? Quanti erano l'altro ieri?" },
      { from: "case", text: "L'unica riga che esce è il noleggio 3. Che cos'ha di speciale il suo prezzo?" },
      { from: "so", text: "Scrivi tu la condizione che vuoi, e basta." },
    ],
    solution: { text: `Con \`price\` in comune la condizione era diventata \`bike_id\` **e** \`price\` uguali. Restava solo il noleggio a prezzo pieno.

Anche \`JOIN bike b USING (bike_id)\` va bene: il nome lo scegli tu, e una colonna in più non cambia niente. Rinominare la colonna farebbe ripartire la query, fino alla prossima volta.` },
    traps: [
      { try: `SELECT t.rental_id, b.model FROM rental t NATURAL LEFT JOIN bike b;`, shown: "NATURAL LEFT JOIN", say: "Le righe tornano quattro, ma il modello c'è solo in una: la condizione è ancora quella sbagliata." },
      { try: `SELECT t.rental_id, b.model FROM rental t CROSS JOIN bike b;`, shown: "CROSS JOIN", say: "Ogni noleggio con ogni bici: dodici righe." },
    ],
    twin: {
      open: `L'elenco delle bici con il nome del loro negozio ne dà nove. Le bici sono tre.`, ask: `Correggi la query: \`model\` e nome del negozio.`,
      work: { type: "sql", db: HOMES, others: [HOMES_B], tones: INK, show: ["shop", "bike"], rows: 6, start: `SELECT b.model, s.name\nFROM bike b NATURAL JOIN shop s;`, want: `SELECT b.model, s.name\nFROM bike b INNER JOIN shop s\n  ON s.shop_id = b.home_shop;` },
      solution: "Il difetto opposto: `home_shop` e `shop_id` sono la stessa cosa con due nomi, e il server non lo può sapere. Tre bici per tre negozi, nove righe. `USING` qui non si può usare, serve `ON`.",
    },
  },
];
