// Sistema: join che partono, e danno righe sbagliate. Tranne uno, che non parte
import { facing, INK, KINDS, KINDS_B, MOVED, MOVED_B, OLDSTYLE, OLDSTYLE_B, OPENED, OPENED_B, OUT, OUT_B, PLAIN, PLAIN_B, TELLERS, TELLERS_B, TRIPS, TRIPS_B } from "./data.js";
const joins = (n) => ({ ok: (p, out, sql) => (sql.match(/\bjoin\b/gi) || []).length >= n, say: "Le righe sono giuste, ma c'è ancora una virgola fra le tabelle. Ognuna, dopo la prima, vuole il suo `INNER JOIN` e la sua `ON`." });
const RIDE = { ok: (p, out) => { const r = out.results.at(-1).rows?.find((x) => x.some((v) => String(v) === "1")); return !r || !r.includes("Lecco") || r.indexOf("Lecco") < r.indexOf("Como"); }, say: "Le città ci sono tutte, ma il viaggio è al contrario: il noleggio 1 parte da Lecco e torna a Como." };
export const exercises = [
  {
    id: "via-le-virgole", part: "Sistema", title: "Via le virgole", minutes: 7, trains: ["virgola", "scrivere", "dove"],
    fresh: "La teoria mostra le due versioni già scritte. Qui la traduzione la fai tu, e mentre la fai devi accorgerti che un pezzo non c'è.",
    open: `Ecco un'altra query del collega: i noleggi delle bici elettriche, con il modello e **il negozio da cui sono partite** (\`out_shop_id\`). Le righe sono troppe. Invece di cercare l'errore, Marta ti chiede di riscriverla come si fa oggi.`,
    ask: `Riscrivila con \`INNER JOIN\` e \`ON\`, in modo che ogni noleggio esca una volta.`,
    work: { type: "sql", db: OUT, others: [OUT_B], tones: INK, show: ["rental", "bike", "shop"], rows: 5, start: `SELECT t.rental_id, b.model, s.city\nFROM rental t, bike b, shop s\nWHERE t.bike_id = b.bike_id\n  AND b.kind = 'ebike';`, want: `SELECT t.rental_id, b.model, s.city\nFROM rental t INNER JOIN bike b\n  ON t.bike_id = b.bike_id\n  INNER JOIN shop s\n  ON t.out_shop_id = s.shop_id\nWHERE b.kind = 'ebike';`, rules: [joins(2)] },
    path: [
      { from: "virgola", quote: "le condizioni di join stanno in on, i filtri in where", text: "Prima dividi le condizioni che ci sono: quale unisce due tabelle, e quale scarta righe?" },
      { from: "virgola", quote: "ogni coppia di tabelle ha la sua on", text: "Quando arrivi a `shop`, scrivi `INNER JOIN shop s ON` e fermati. Che cosa ci metti?" },
      { from: "so", text: "`shop.shop_id` si può confrontare con due colonne, una di `bike` e una di `rental`. Marta quale vuole?" },
    ],
    solution: { text: `La condizione che mancava salta fuori da sola: la nuova forma ti lascia con una \`ON\` in mano e niente da scriverci.

\`b.home_shop_id = s.shop_id\` sarebbe un legame corretto, e risponderebbe a un'altra domanda: dove **sta di casa** la bici, non da dove è partita. Quando due tabelle si possono unire in più modi, il server non ti avvisa.` },
    traps: [
      { try: `SELECT t.rental_id, b.model, s.city FROM rental t, bike b, shop s WHERE t.bike_id = b.bike_id AND t.out_shop_id = s.shop_id AND b.kind = 'ebike';`, shown: "La condizione aggiunta in where", say: "Le righe adesso sono giuste. La richiesta però era di riscriverla." },
      { try: `SELECT t.rental_id, b.model, s.city FROM rental t INNER JOIN bike b ON t.bike_id = b.bike_id INNER JOIN shop s ON b.home_shop_id = s.shop_id WHERE b.kind = 'ebike';`, shown: "ON b.home_shop_id = s.shop_id", say: "È il negozio di casa della bici. Il noleggio 5 è partito da Como con una bici di Lecco." },
      { try: `SELECT t.rental_id, b.model, s.city FROM rental t INNER JOIN bike b ON t.bike_id = b.bike_id INNER JOIN shop s ON t.out_shop_id = s.shop_id;`, shown: "Senza where", say: "Riscrivendo si è perso il filtro sulle elettriche." },
    ],
    twin: {
      open: `Questa viene dalla banca. Non manca niente e le righe sono giuste: è solo scritta come prima del 1992. Cerca i conti aperti dai cassieri, con la loro filiale.`, ask: `Riscrivila con \`INNER JOIN\`, senza cambiare le righe.`,
      work: { type: "sql", db: OLDSTYLE, others: [OLDSTYLE_B], tones: INK, show: ["account", "employee", "branch"], rows: 5, start: `SELECT a.account_id, e.lname, b.name\nFROM account a, branch b, employee e\nWHERE e.title = 'Teller'\n  AND a.open_emp_id = e.emp_id\n  AND e.assigned_branch_id = b.branch_id;`, want: `SELECT a.account_id, e.lname, b.name\nFROM account a INNER JOIN employee e\n  ON a.open_emp_id = e.emp_id\n  INNER JOIN branch b\n  ON e.assigned_branch_id = b.branch_id\nWHERE e.title = 'Teller';`, rules: [joins(2)] },
      traps: [{ try: `SELECT a.account_id, e.lname, b.name FROM account a, branch b, employee e WHERE e.title = 'Teller' AND a.open_emp_id = e.emp_id AND e.assigned_branch_id = b.branch_id;`, shown: "La query di partenza", say: "Funziona già. Va riscritta." }],
      solution: "Nell'ordine di partenza `branch` veniva subito dopo `account`, ma fra le due qui non c'è un legame. Con `on` conviene mettere prima `employee`: ogni tabella nuova deve potersi attaccare a una che c'è già.",
    },
  },
  {
    id: "numeri-uguali", part: "Sistema", title: "Numeri che coincidono", minutes: 5, trains: ["ponte", "on"],
    fresh: "Nella teoria una colonna sbagliata non regge il ponte, e si vede. Qui regge: le righe escono, con dentro nomi di bici veri.",
    open: `Un cliente telefona: «Sulla ricevuta del noleggio 1 c'è scritto *Lario*, ma io avevo *Volta*». La query delle ricevute dà cinque noleggi e cinque modelli. Nessun errore, nessuna riga in più.`,
    ask: `Correggi la query.`,
    work: { type: "sql", db: PLAIN, others: [PLAIN_B], tones: INK, show: ["rental", "bike"], rows: 5, start: `SELECT t.rental_id, b.model\nFROM rental t INNER JOIN bike b\n  ON t.rental_id = b.bike_id;`, want: `SELECT t.rental_id, b.model\nFROM rental t INNER JOIN bike b\n  ON t.bike_id = b.bike_id;` },
    path: [
      { from: "case", text: "Prendi il noleggio 1 e seguilo con il dito: quale numero di bici ha, e come si chiama quella bici?" },
      { from: "ponte", quote: "Il numero in account è stato scritto lì proprio per dire di chi è il conto", text: "Un ponte regge se le due colonne indicano la stessa cosa. Un numero di noleggio e un numero di bici?" },
      { from: "so", text: "Quale colonna di `rental` è stata scritta apposta per dire quale bici?" },
    ],
    solution: { text: `I noleggi vanno da 1 a 5, le bici pure: ogni numero trova un compagno, e il risultato è **pieno e falso**. Con meno bici che noleggi qualche riga sarebbe sparita, e qualcuno se ne sarebbe accorto prima.

Le chiavi sono quasi sempre numeri che partono da 1, quindi coincidono spesso. Il controllo che funziona è seguire **una riga** a mano, non contarle.` },
    traps: [
      { try: `SELECT t.rental_id, b.model FROM rental t INNER JOIN bike b ON t.rider_id = b.bike_id;`, shown: "ON t.rider_id = b.bike_id", say: "Il numero 1 adesso prende *Volta*, ed è un caso: quello è il numero del cliente. Il 5 sbaglia ancora." },
      { try: `SELECT t.rental_id, b.model FROM rental t CROSS JOIN bike b;`, shown: "Senza legame", say: "Ogni noleggio con tutte le bici." },
    ],
    twin: {
      open: `Alla banca il conto 5 risulta aperto da Barker. Barker è la vicepresidente, e non apre conti dal 2009.`, ask: `Correggi la query.`,
      work: { type: "sql", db: OPENED, others: [OPENED_B], tones: INK, show: ["account", "employee"], rows: 6, start: `SELECT a.account_id, e.lname\nFROM account a INNER JOIN employee e\n  ON a.cust_id = e.emp_id;`, want: `SELECT a.account_id, e.lname\nFROM account a INNER JOIN employee e\n  ON a.open_emp_id = e.emp_id;` },
      solution: "Il cliente numero 2 e l'impiegata numero 2 non c'entrano niente. `open_emp_id` dice nel nome tutte e due le cose: a che tabella rimanda, e che ruolo ha.",
    },
  },
  {
    id: "due-negozi", part: "Sistema", title: "Lecco, Lecco", minutes: 7, trains: ["duevolte"],
    fresh: "Il libro mette subito la tabella due volte. Qui qualcuno ha provato a cavarsela con una, e il risultato sembra sensato.",
    open: `Marta vuole sapere quali giri fanno le bici: per ogni noleggio, **da dove parte e dove torna**. Il collega ha messo tutte e due le condizioni nella stessa \`ON\`, come sembra logico. Escono due righe, e sono tutte e due bici riportate dov'erano.`,
    ask: `Correggi la query: numero del noleggio, città di partenza, città di arrivo.`,
    work: { type: "sql", db: TRIPS, others: [TRIPS_B], tones: INK, show: ["rental", "shop"], rows: 6, start: `SELECT t.rental_id, s.city, s.city\nFROM rental t INNER JOIN shop s\n  ON t.out_shop_id = s.shop_id\n  AND t.back_shop_id = s.shop_id;`, want: `SELECT t.rental_id, o.city, b.city\nFROM rental t INNER JOIN shop o\n  ON t.out_shop_id = o.shop_id\n  INNER JOIN shop b\n  ON t.back_shop_id = b.shop_id;`, rules: [RIDE] },
    path: [
      { from: "case", text: "Il noleggio 1 parte dal negozio 1 e torna al 2. Quale riga di `shop` ha il numero uguale a 1 **e** uguale a 2?" },
      { from: "duevolte", quote: "Verso branch partono due chiavi esterne", text: "È il caso delle filiali del libro: due chiavi verso la stessa tabella, due ricerche." },
      { from: "duevolte", quote: "Adesso sono obbligatori", text: "Servono due alias. Dagli nomi che dicono il ruolo: partenza e arrivo." },
      { from: "so", text: "Nella `select` da quale alias prendi la prima città, e da quale la seconda?" },
    ],
    solution: { text: `La query di partenza chiedeva un negozio che fosse insieme partenza e arrivo. Per questo restavano solo i giri che finiscono dov'erano cominciati.

Con due alias, \`shop\` viene letta due volte, e ogni copia segue la sua chiave. Se le due colonne hanno lo stesso nome nel risultato, aiuta dare un alias anche a loro: \`o.city partenza\`.` },
    traps: [
      { try: `SELECT t.rental_id, s.city, s.city FROM rental t INNER JOIN shop s ON t.out_shop_id = s.shop_id OR t.back_shop_id = s.shop_id;`, shown: "… OR …", say: "Trova tutti e due i negozi, ma su **due righe**: «Lecco, Lecco» e «Como, Como»." },
      { try: `SELECT t.rental_id, o.city, b.city FROM rental t INNER JOIN shop o ON t.back_shop_id = o.shop_id INNER JOIN shop b ON t.out_shop_id = b.shop_id;`, shown: "I due alias scambiati", say: "Le città ci sono, ma il viaggio è al contrario." },
      { try: `SELECT t.rental_id, shop.city, shop.city FROM rental t INNER JOIN shop ON t.out_shop_id = shop.shop_id INNER JOIN shop ON t.back_shop_id = shop.shop_id;`, shown: "shop due volte, senza alias", say: "PostgreSQL si ferma: `table name \"shop\" specified more than once`." },
    ],
    twin: {
      open: `Theresa Markham si è trasferita da So. NH a Woburn. La banca vuole i conti con la filiale in cui sono **nati** e quella in cui **lavora adesso** chi li ha aperti. I conti di Markham non escono.`, ask: `Correggi la query.`,
      work: { type: "sql", db: MOVED, others: [MOVED_B], tones: INK, show: ["account", "employee", "branch"], rows: 5, start: `SELECT a.account_id, b.name, b.name\nFROM account a INNER JOIN employee e\n  ON a.open_emp_id = e.emp_id\n  INNER JOIN branch b\n  ON a.open_branch_id = b.branch_id\n  AND e.assigned_branch_id = b.branch_id;`, want: `SELECT a.account_id, b_a.name, b_e.name\nFROM account a INNER JOIN employee e\n  ON a.open_emp_id = e.emp_id\n  INNER JOIN branch b_a\n  ON a.open_branch_id = b_a.branch_id\n  INNER JOIN branch b_e\n  ON e.assigned_branch_id = b_e.branch_id;`, rules: [facing("So. NH Branch", "Woburn Branch", "I conti di Markham sono nati a So. NH, e adesso si trova a Woburn: le due filiali sono scambiate.")] },
      traps: [{ try: `SELECT a.account_id, b_e.name, b_a.name FROM account a INNER JOIN employee e ON a.open_emp_id = e.emp_id INNER JOIN branch b_a ON a.open_branch_id = b_a.branch_id INNER JOIN branch b_e ON e.assigned_branch_id = b_e.branch_id;`, shown: "b_e.name prima di b_a.name", say: "Prima va la filiale in cui il conto è nato." }],
      solution: "Finché nessuno si trasferisce le due versioni danno le stesse righe. Il giorno in cui qualcuno cambia filiale, i suoi conti spariscono dal report.",
    },
  },
  {
    id: "cartellina-vuota", part: "Sistema", title: "Quello che non c'è nella cartellina", minutes: 5, trains: ["subquery"],
    fresh: "La teoria lo chiede in una domanda. Qui c'è l'errore vero del server, e la via più corta per farlo tacere porta righe sbagliate.",
    open: `Qualcuno ha preparato una «cartellina» con le sole bici elettriche, e l'ha unita ai noleggi. Il server risponde \`column b.model does not exist\`. «Ma se in \`bike\` c'è!», dice.`,
    ask: `Correggi la query.`,
    work: { type: "sql", db: KINDS, others: [KINDS_B], tones: INK, show: ["rental", "bike"], rows: 5, start: `SELECT t.rental_id, b.model, t.paid\nFROM rental t INNER JOIN\n  (SELECT bike_id\n   FROM bike\n   WHERE kind = 'ebike') b\n  ON t.bike_id = b.bike_id;`, want: `SELECT t.rental_id, b.model, t.paid\nFROM rental t INNER JOIN\n  (SELECT bike_id, model\n   FROM bike\n   WHERE kind = 'ebike') b\n  ON t.bike_id = b.bike_id;` },
    path: [
      { from: "subquery", quote: "eseguire le subquery da sole", text: "Copia solo quello che sta fra le parentesi, ed eseguilo. Che colonne vedi?" },
      { from: "subquery", quote: "Quello che la subquery non dà, fuori non esiste", text: "`b` è quel foglio, non la tabella `bike`." },
      { from: "so", text: "La colonna da mostrare va aggiunta. E `bike_id`, che non mostri a nessuno, serve ancora?" },
    ],
    solution: { text: `Dentro la cartellina servono **due tipi di colonne**: quelle da mostrare, e quelle con cui unirla. Se al posto di \`bike_id\` metti \`model\`, l'errore si sposta sulla \`ON\`.

Si può anche fare senza subquery, con un join e un filtro in \`where\`, e qui sarebbe più corto. La subquery conviene quando la preparazione è lunga e vuoi leggerla a parte.` },
    traps: [
      { try: `SELECT t.rental_id, b.model, t.paid FROM rental t INNER JOIN (SELECT model FROM bike WHERE kind = 'ebike') b ON t.bike_id = b.bike_id;`, shown: "SELECT model FROM bike …", say: "Adesso manca `bike_id`, e la `ON` non ha più niente a cui agganciarsi." },
      { try: `SELECT t.rental_id, b.model, t.paid FROM rental t INNER JOIN bike b ON t.bike_id = b.bike_id;`, shown: "Via la subquery, bike e basta", say: "L'errore sparisce, e con la subquery se n'è andato il filtro: ci sono anche city e mountain bike." },
    ],
    twin: {
      open: `I conti aperti dai cassieri semplici, con il cognome. Stavolta il server dice \`column e.title does not exist\`.`, ask: `Correggi la query. La subquery può restare.`,
      work: { type: "sql", db: TELLERS, others: [TELLERS_B], tones: INK, show: ["account", "employee"], rows: 5, start: `SELECT a.account_id, e.lname\nFROM account a INNER JOIN\n  (SELECT emp_id, lname\n   FROM employee) e\n  ON a.open_emp_id = e.emp_id\nWHERE e.title = 'Teller';`, want: `SELECT a.account_id, e.lname\nFROM account a INNER JOIN\n  (SELECT emp_id, lname\n   FROM employee\n   WHERE title = 'Teller') e\n  ON a.open_emp_id = e.emp_id;` },
      solution: "Due strade: portare `title` fuori, oppure portare il filtro dentro. La seconda è meglio, perché la cartellina arriva già pronta e la query principale non deve sapere come è stata fatta.",
    },
  },
];
