// Scrivi: dalla richiesta al from
import { facing, BANDS, BANDS_B, BOSS, BOSS_B, DESKS, DESKS_B, FRIENDS, FRIENDS_B, HOME, HOME_B, INK, MOVED, MOVED_B, OFFERS, OFFERS_B, OUT, OUT_B, PRIVATE, PRIVATE_B, STAFF, STAFF_B } from "./data.js";
const NC = { ...INK };
export const exercises = [
  {
    id: "spazi-vuoti", part: "Scrivi", title: "Riempi gli spazi", minutes: 5, trains: ["on", "scrivere", "valanga"],
    fresh: "Il primo esercizio del libro ha due spazi e due tabelle. Qui le tabelle sono tre, e un alias va scelto guardando come viene usato.",
    open: `L'autore chiude il capitolo con una query a cui mancano dei pezzi. Questa è la stessa, con un reparto in più: per ogni dipendente, **la filiale e il reparto**.`,
    ask: `Completa la query.`,
    work: { type: "gaps", db: STAFF, others: [STAFF_B], tones: NC, show: ["employee", "branch", "department"],
      text: `SELECT e.emp_id, e.lname, b.name, d.name\nFROM employee e INNER JOIN ⟦branch b⟧\n  ON e.assigned_branch_id = ⟦b.branch_id⟧\n  INNER JOIN department ⟦d⟧\n  ON ⟦e.dept_id = d.dept_id⟧;` },
    path: [
      { from: "case", text: "Leggi prima la `select`: quali alias usa, e di quali tabelle sono?" },
      { from: "valanga", quote: "ogni tabella nuova arriva con il suo tipo di join e la sua on", text: "Due tabelle nuove, due `on`. La prima comincia già dalla parte di `employee`." },
      { from: "so", text: "L'ultima `on` lega il reparto a chi? A `branch`, che è appena sopra, o a una colonna di `employee`?" },
    ],
    solution: { text: `L'ultima \`on\` salta \`branch\` e torna a \`employee\`: il reparto è del dipendente, non della filiale. Una tabella nuova può agganciarsi a **qualunque** tabella già presente.

Le due colonne \`name\` nella \`select\` devono avere l'alias davanti: senza, il server non sa quale vuoi.` },
    traps: [
      { try: ["branch b", "b.branch_id", "d", "b.branch_id = d.dept_id"], shown: "ON b.branch_id = d.dept_id", say: "Due numeri che non indicano la stessa cosa. Chi lavora nella filiale 4 sparisce, e gli altri prendono un reparto a caso." },
      { try: ["branch", "b.branch_id", "d", "e.dept_id = d.dept_id"], shown: "branch, senza alias", say: "La query usa `b.` in due punti, e nessuno ha detto chi è `b`." },
    ],
    twin: {
      open: `Al noleggio: i noleggi con il modello della bici e **il negozio di casa** della bici.`, ask: `Completa la query.`,
      work: { type: "gaps", db: OUT, others: [OUT_B], tones: NC, show: ["rental", "bike", "shop"], text: `SELECT t.rental_id, b.model, s.city\nFROM rental t INNER JOIN bike b\n  USING (⟦bike_id⟧)\n  INNER JOIN shop s\n  ON ⟦b.home_shop_id = s.shop_id⟧;` },
      solution: "`using` vuole il nome della colonna e basta, senza alias, perché è lo stesso nelle due tabelle. Per il negozio non si può: di qua `home_shop_id`, di là `shop_id`.",
    },
  },
  {
    id: "clienti-privati", part: "Scrivi", title: "I conti dei privati", minutes: 7, trains: ["ponte", "valanga", "dove", "scrivere"],
    fresh: "È il secondo esercizio del libro, con meno righe. Nessuna delle due tabelle da cui prendi i nomi rimanda all'altra.",
    open: `La banca vuole i conti dei clienti **privati** (\`cust_type_cd\` uguale a \`'I'\`, le aziende hanno \`'B'\`). Per ogni conto servono il codice fiscale del cliente e il **nome** del prodotto, non la sigla.`,
    ask: `Scrivi la query: \`account_id\`, \`fed_id\`, nome del prodotto.`,
    work: { type: "sql", db: PRIVATE, others: [PRIVATE_B], tones: INK, show: ["account", "customer", "product"], rows: 6, start: ``, want: `SELECT a.account_id, c.fed_id, p.name\nFROM account a INNER JOIN customer c\n  ON a.cust_id = c.cust_id\n  INNER JOIN product p\n  ON a.product_cd = p.product_cd\nWHERE c.cust_type_cd = 'I';` },
    path: [
      { from: "ponte", quote: "la prima cosa da cercare sono le chiavi esterne", text: "`customer` e `product` non si conoscono. Quale tabella le conosce tutte e due?" },
      { from: "valanga", quote: "ogni tabella nuova arriva con il suo tipo di join e la sua on", text: "Parti da quella, e aggiungi le altre una per volta. Esegui dopo ogni aggiunta." },
      { from: "dove", quote: "Una condizione di filtro dice quali righe ti interessano", text: "«Privati» non unisce niente: dice quali righe tenere." },
      { from: "so", text: "Prima di chiudere, conta: i conti sono sei, quelli dei privati quanti?" },
    ],
    solution: { text: `\`account\` sta in mezzo: ha la chiave del cliente e quella del prodotto. Succede quasi sempre che la tabella dei **fatti** (conti, noleggi, ordini) tenga insieme quelle delle persone e delle cose.

Se cominci \`FROM customer c INNER JOIN product p\`, alla prima \`ON\` non sai che cosa scrivere. È il segnale che manca la tabella di mezzo.` },
    traps: [
      { try: `SELECT a.account_id, c.fed_id, a.product_cd FROM account a INNER JOIN customer c ON a.cust_id = c.cust_id WHERE c.cust_type_cd = 'I';`, shown: "Due tabelle, con la sigla", say: "`CHK` è la sigla. Il nome sta in `product`." },
      { try: `SELECT a.account_id, c.fed_id, p.name FROM account a INNER JOIN customer c ON a.cust_id = c.cust_id INNER JOIN product p ON a.product_cd = p.product_cd;`, shown: "Senza filtro", say: "Ci sono anche le aziende: si riconoscono dal codice con un trattino solo." },
      { try: `SELECT a.account_id, c.fed_id, p.name FROM account a INNER JOIN customer c ON a.cust_id = c.cust_id CROSS JOIN product p WHERE c.cust_type_cd = 'I';`, shown: "product senza legame", say: "Ogni conto con tutti i prodotti." },
    ],
    twin: {
      open: `Marta vuole i noleggi **partiti da un negozio diverso** da quello di casa della bici. Per ognuno il modello e la città da cui è partita.`, ask: `Scrivi la query: \`rental_id\`, \`model\`, \`city\`.`,
      work: { type: "sql", db: OUT, others: [OUT_B], tones: INK, show: ["rental", "bike", "shop"], rows: 6, start: ``, want: `SELECT t.rental_id, b.model, s.city\nFROM rental t INNER JOIN bike b\n  ON t.bike_id = b.bike_id\n  INNER JOIN shop s\n  ON t.out_shop_id = s.shop_id\nWHERE t.out_shop_id <> b.home_shop_id;` },
      solution: "`t.out_shop_id <> b.home_shop_id` nomina due tabelle, eppure è un filtro: non serve a trovare la bici del noleggio, serve a scartare quelle che erano a casa loro.",
    },
  },
  {
    id: "capo-altrove", part: "Scrivi", title: "Il capo sta in un'altra filiale", minutes: 7, trains: ["capi", "dove"],
    fresh: "Il terzo esercizio del libro confronta i reparti e mostra solo il dipendente. Qui si confrontano le filiali e servono i due nomi, quindi scambiare gli alias si vede.",
    open: `Le riunioni a distanza costano. La banca vuole sapere chi ha **il capo in un'altra filiale**. Il capo di ognuno è in \`superior_emp_id\`, la filiale in \`assigned_branch_id\`.`,
    ask: `Scrivi la query: cognome del dipendente, cognome del capo.`,
    work: { type: "sql", db: BOSS, others: [BOSS_B], tones: INK, show: ["employee"], rows: 6, start: ``, want: `SELECT e.lname, mgr.lname\nFROM employee e INNER JOIN employee mgr\n  ON e.superior_emp_id = mgr.emp_id\nWHERE e.assigned_branch_id <> mgr.assigned_branch_id;`, rules: [facing("Roberts", "Hawthorne", "I nomi sono quelli, ma scambiati: prima il dipendente, poi il capo. Hawthorne è il capo di Roberts.")] },
    path: [
      { from: "capi", quote: "In e cerchi il dipendente, in e_mgr il suo capo", text: "Due copie di `employee`: una fa il dipendente, l'altra il capo. Dai due alias che non puoi confondere." },
      { from: "capi", quote: "conta quale dei due porta superior_emp_id", text: "Prima fai uscire tutte le coppie dipendente e capo. Quale delle due copie porta il numero del capo?" },
      { from: "so", text: "Adesso sulla stessa riga hai le due filiali. Che cosa devono essere, una rispetto all'altra?" },
    ],
    solution: { text: `Roberts e Blake lavorano a Woburn e a Quincy, il loro capo è Hawthorne, in sede.

È un self-join con una condizione in più, e le due hanno mestieri diversi: \`ON\` trova il capo, \`WHERE\` tiene solo le coppie che interessano. Smith non c'è perché non ha un capo, e per questa domanda va bene così.` },
    traps: [
      { try: `SELECT e.lname, mgr.lname FROM employee e INNER JOIN employee mgr ON e.emp_id = mgr.superior_emp_id WHERE e.assigned_branch_id <> mgr.assigned_branch_id;`, shown: "ON e.emp_id = mgr.superior_emp_id", say: "Il legame è al contrario: a sinistra c'è il capo." },
      { try: `SELECT e.lname, mgr.lname FROM employee e INNER JOIN employee mgr ON e.assigned_branch_id <> mgr.assigned_branch_id;`, shown: "Solo ON e.assigned_branch_id <> mgr…", say: "Ognuno con tutti quelli di un'altra filiale. Del capo non parla nessuno." },
      { try: `SELECT e.lname, mgr.lname FROM employee e INNER JOIN employee mgr ON e.superior_emp_id = mgr.emp_id WHERE e.dept_id <> mgr.dept_id;`, shown: "dept_id al posto della filiale", say: "È la domanda del libro: il capo in un altro **reparto**." },
    ],
    twin: {
      open: `Al noleggio c'è un premio per chi ha portato un cliente **di un'altra città**.`, ask: `Scrivi la query: cognome del nuovo cliente, cognome di chi l'ha portato.`,
      work: { type: "sql", db: FRIENDS, others: [FRIENDS_B], tones: INK, show: ["rider"], rows: 6, start: ``, want: `SELECT c.lname, f.lname\nFROM rider c INNER JOIN rider f\n  ON c.invited_by = f.rider_id\nWHERE c.city <> f.city;`, rules: [facing("Conti", "Rossi", "Conti è arrivato grazie a Rossi, non il contrario: prima il cliente nuovo, poi chi l'ha portato.")] },
      traps: [{ try: `SELECT f.lname, c.lname FROM rider c INNER JOIN rider f ON c.invited_by = f.rider_id WHERE c.city <> f.city;`, shown: "f.lname prima di c.lname", say: "Così il premio va a chi è stato portato." }],
      solution: "La stessa query con altri nomi: `invited_by` fa quello che faceva `superior_emp_id`. Quando una tabella punta a sé stessa, la forma è sempre questa.",
    },
  },
  {
    id: "uscite-in-due", part: "Scrivi", title: "Uscite in due", minutes: 7, trains: ["scacchi", "cartesiano"],
    fresh: "Nel torneo giocano tutti contro tutti. Qui le coppie valgono solo dentro la stessa città, quindi le condizioni sono due, e la seconda si dimentica.",
    open: `Marta organizza gite della domenica: vuole proporre ai clienti **della stessa città** di uscire insieme. Le serve l'elenco delle coppie, **ognuna una volta sola**. «Rossi con Moretti» e «Moretti con Rossi» sono la stessa telefonata.`,
    ask: `Scrivi la query: i due cognomi, prima quello con il numero più basso.`,
    work: { type: "sql", db: FRIENDS, others: [FRIENDS_B], tones: INK, show: ["rider"], rows: 6, start: ``, want: `SELECT a.lname, b.lname\nFROM rider a INNER JOIN rider b\n  ON a.city = b.city\n  AND a.rider_id < b.rider_id;` },
    path: [
      { from: "scacchi", quote: "Servono due copie", text: "Due persone, una tabella: ti servono due copie di `rider`." },
      { from: "so", text: "Parti dalla condizione più facile, la stessa città, ed esegui. Chi compare che non dovrebbe?" },
      { from: "scacchi", quote: "Di ogni coppia resta solo quella in cui il primo ha il numero più basso", text: "Ti serve una regola che tolga le persone con sé stesse e tenga un verso solo. Una condizione le fa tutte e due." },
    ],
    solution: { text: `Quattro coppie: tre fra i lecchesi, una fra i comaschi. Weber, l'unico di Vienna, resta da solo.

\`a.rider_id < b.rider_id\` fa due lavori insieme: nessuno è minore di sé stesso, e di ogni coppia resta un verso. Va fatto **sulla chiave**: due clienti possono chiamarsi tutti e due Riva, e confrontando i cognomi quella coppia si perderebbe.`, scene: "coppie", title: "Dalla tavola piena alle coppie vere", caption: "Le righe sono il primo cliente, le colonne il numero del secondo." },
    traps: [
      { try: `SELECT a.lname, b.lname FROM rider a INNER JOIN rider b ON a.city = b.city;`, shown: "ON a.city = b.city", say: "Ognuno abita nella stessa città di sé stesso: Marta proporrebbe a Weber un'uscita con Weber." },
      { try: `SELECT a.lname, b.lname FROM rider a INNER JOIN rider b ON a.city = b.city AND a.rider_id <> b.rider_id;`, shown: "… AND a.rider_id <> b.rider_id", say: "Ogni coppia esce due volte." },
      { try: `SELECT a.lname, b.lname FROM rider a INNER JOIN rider b ON a.city = b.city AND a.lname < b.lname;`, shown: "… AND a.lname < b.lname", say: "Il primo dev'essere quello con il numero più basso, non il primo in ordine alfabetico. E due persone con lo stesso cognome non farebbero mai coppia." },
      { try: `SELECT a.lname, b.lname FROM rider a INNER JOIN rider b ON a.rider_id < b.rider_id;`, shown: "ON a.rider_id < b.rider_id", say: "È il torneo: tutti con tutti. Le città dove sono?" },
    ],
    twin: {
      open: `Alla banca: due **cassieri** (\`Teller\`) di **filiali diverse** possono scambiarsi il posto per un giorno. Servono tutti gli scambi possibili, una volta ciascuno.`, ask: `Scrivi la query: i due cognomi, prima quello con il numero più basso.`,
      work: { type: "sql", db: DESKS, others: [DESKS_B], tones: INK, show: ["employee"], rows: 7, start: ``, want: `SELECT e1.lname, e2.lname\nFROM employee e1 INNER JOIN employee e2\n  ON e1.emp_id < e2.emp_id\nWHERE e1.title = 'Teller'\n  AND e2.title = 'Teller'\n  AND e1.assigned_branch_id <> e2.assigned_branch_id;` },
      traps: [{ try: `SELECT e1.lname, e2.lname FROM employee e1 INNER JOIN employee e2 ON e1.emp_id < e2.emp_id WHERE e1.title = 'Teller' AND e1.assigned_branch_id <> e2.assigned_branch_id;`, shown: "title controllato una volta sola", say: "Il secondo può essere chiunque, e infatti compare Roberts, che è capo cassa." }],
      solution: "`Teller` va chiesto a tutte e due le copie: sono due tabelle, ognuna con le sue righe.",
    },
  },
  {
    id: "fasce", part: "Scrivi", title: "La tariffa giusta", minutes: 8, trains: ["intervallo", "esclusi"],
    fresh: "Il libro unisce su un intervallo che ha un inizio e una fine. Qui l'ultima fascia una fine non ce l'ha, e un inner join non te lo dice.",
    open: `Le tariffe vanno a giorni: *breve* da 1 a 2, *media* da 3 a 6, *lunga* **da 7 in su**. I due limiti sono compresi. Per l'ultima, chi ha riempito la tabella non sapeva che massimo mettere, e l'ha lasciato vuoto.`,
    ask: `Scrivi la query: per ogni noleggio il numero, i giorni e il nome della tariffa. I noleggi sono sei, e devono esserci tutti.`,
    work: { type: "sql", db: BANDS, others: [BANDS_B], tones: INK, show: ["rental", "tariff"], rows: 6, start: ``, want: `SELECT t.rental_id, t.days, f.name\nFROM rental t INNER JOIN tariff f\n  ON t.days >= f.min_days\n  AND (t.days <= f.max_days OR f.max_days IS NULL);` },
    path: [
      { from: "intervallo", quote: "eppure si possono unire", text: "Non c'è nessuna colonna uguale. C'è un numero di giorni che cade fra due numeri." },
      { from: "case", text: "Esegui la versione più semplice e conta le righe. Quali noleggi mancano?" },
      { from: "intervallo", quote: "zero righe, proprio per i prodotti attivi", text: "Con il massimo vuoto, `days <= max_days` non è mai vero." },
      { from: "so", text: "Che cosa deve valere per il limite in alto? «Non lo supera, **oppure** il limite non c'è.» E le parentesi?" },
    ],
    solution: { text: `La versione con \`BETWEEN\` dà quattro righe giuste. Mancano i noleggi più lunghi, cioè **quelli che rendono di più**, e nessun messaggio lo dice.

Le parentesi servono: senza, \`OR f.max_days IS NULL\` varrebbe da solo, e la tariffa lunga si attaccherebbe a tutti.`, scene: "fasce", title: "L'ultima fascia non ha un bordo", caption: "Ogni spillo è un noleggio. Rosso: nessuna tariffa l'ha preso." },
    traps: [
      { try: `SELECT t.rental_id, t.days, f.name FROM rental t INNER JOIN tariff f ON t.days BETWEEN f.min_days AND f.max_days;`, shown: "BETWEEN f.min_days AND f.max_days", say: "I noleggi da 7 e da 10 giorni non ci sono." },
      { try: `SELECT t.rental_id, t.days, f.name FROM rental t INNER JOIN tariff f ON t.days >= f.min_days AND t.days <= f.max_days OR f.max_days IS NULL;`, shown: "Senza parentesi", say: "La tariffa lunga prende tutti, anche chi ha tenuto la bici un giorno." },
      { try: `SELECT t.rental_id, t.days, f.name FROM rental t INNER JOIN tariff f ON t.days >= f.min_days;`, shown: "ON t.days >= f.min_days", say: "Dieci giorni superano il minimo di tutte e tre: quel noleggio esce tre volte." },
    ],
    twin: {
      open: `La banca vuole sapere quali prodotti erano **in vendita** il giorno in cui è arrivato ogni dipendente. Le date di offerta e di ritiro sono comprese. Se la data di ritiro è vuota, il prodotto si vende ancora.`, ask: `Scrivi la query: cognome e nome del prodotto.`,
      work: { type: "sql", db: OFFERS, others: [OFFERS_B], tones: INK, show: ["employee", "product"], rows: 7, start: ``, want: `SELECT e.lname, p.name\nFROM employee e INNER JOIN product p\n  ON e.start_date >= p.date_offered\n  AND (e.start_date <= p.date_retired OR p.date_retired IS NULL);` },
      solution: "Portman non c'è: ad aprile 2007 non si vendeva niente di questi tre. E Gooding compare solo grazie a `IS NULL`.",
    },
  },
  {
    id: "riportale-a-casa", part: "Scrivi", title: "Riportale a casa", minutes: 11, trains: ["duevolte", "valanga", "dove", "ponte"],
    fresh: "Tutto il capitolo in una richiesta: quattro tabelle in from, una due volte, e le due chiavi verso shop partono da tabelle diverse.",
    open: `La sera, dopo la chiusura, un furgone gira i tre negozi. Una bici riportata nel negozio sbagliato va caricata e consegnata **a casa sua**. L'autista ha bisogno di un foglio: quale bici, dove caricarla, dove portarla.

I noleggi della tabella sono quelli di oggi, tutti già rientrati.`,
    ask: `Scrivi la query: modello, città in cui si trova, città di casa. Solo le bici da spostare, in ordine di modello.`,
    work: { type: "sql", db: HOME, others: [HOME_B], tones: INK, show: ["rental", "bike", "shop"], rows: 5, ordered: true, start: ``, want: `SELECT b.model, qui.city, casa.city\nFROM rental t INNER JOIN bike b\n  ON t.bike_id = b.bike_id\n  INNER JOIN shop qui\n  ON t.back_shop_id = qui.shop_id\n  INNER JOIN shop casa\n  ON b.home_shop_id = casa.shop_id\nWHERE t.back_shop_id <> b.home_shop_id\nORDER BY b.model;`, rules: [facing("Bergamo", "Como", "Le bici sono quelle, il viaggio è al contrario: Resegone è a Bergamo e deve andare a Como.")] },
    path: [
      { from: "ponte", quote: "la prima cosa da cercare sono le chiavi esterne", text: "Dove è scritto in che negozio si trova la bici? E dove, qual è la sua casa?" },
      { from: "valanga", quote: "Le prime due tabelle mettono in moto la palla", text: "Comincia da `rental` e `bike`, ed esegui. Poi attacca un negozio alla volta." },
      { from: "duevolte", quote: "con due alias diversi", text: "I negozi sono due: due copie di `shop`, con due nomi che si capiscano." },
      { from: "so", text: "Quali bici **non** vanno sul foglio? Scrivi la condizione che le toglie." },
    ],
    solution: { text: `Tre bici sul furgone: Grigna da Lecco a Bergamo, Resegone da Bergamo a Como, Volta da Como a Lecco.

Le due copie di \`shop\` si agganciano a tabelle diverse, una a \`rental\` e una a \`bike\`: è lo schema delle filiali del libro. E alias come \`qui\` e \`casa\` valgono più di \`s1\` e \`s2\`, soprattutto quando qualcuno deve controllare di non aver scambiato le due città.` },
    traps: [
      { try: `SELECT b.model, qui.city, casa.city FROM rental t INNER JOIN bike b ON t.bike_id = b.bike_id INNER JOIN shop qui ON t.back_shop_id = qui.shop_id INNER JOIN shop casa ON b.home_shop_id = casa.shop_id ORDER BY b.model;`, shown: "Senza where", say: "Lario è già a Lecco, che è casa sua. L'autista la caricherebbe per scaricarla." },
      { try: `SELECT b.model, qui.city, casa.city FROM rental t INNER JOIN bike b ON t.bike_id = b.bike_id INNER JOIN shop qui ON b.home_shop_id = qui.shop_id INNER JOIN shop casa ON t.back_shop_id = casa.shop_id WHERE t.back_shop_id <> b.home_shop_id ORDER BY b.model;`, shown: "I due negozi scambiati", say: "Le bici sono quelle giuste, il viaggio è al contrario." },
      { try: `SELECT b.model, qui.city, casa.city FROM rental t INNER JOIN bike b ON t.bike_id = b.bike_id INNER JOIN shop qui ON t.back_shop_id = qui.shop_id INNER JOIN shop casa ON b.home_shop_id <> casa.shop_id ORDER BY b.model, casa.city;`, shown: "ON b.home_shop_id <> casa.shop_id", say: "Il «diverso» è finito nel legame: `casa` adesso è ogni negozio che **non** è casa sua." },
    ],
    twin: {
      open: `Alla banca: i conti il cui impiegato oggi lavora in una filiale **diversa** da quella in cui il conto è nato. Vanno affidati a qualcun altro.`, ask: `Scrivi la query: \`account_id\`, cognome dell'impiegato, filiale del conto, filiale in cui lavora adesso. In ordine di conto.`,
      work: { type: "sql", db: MOVED, others: [MOVED_B], tones: INK, show: ["account", "employee", "branch"], rows: 5, ordered: true, start: ``, want: `SELECT a.account_id, e.lname, b_a.name, b_e.name\nFROM account a INNER JOIN employee e\n  ON a.open_emp_id = e.emp_id\n  INNER JOIN branch b_a\n  ON a.open_branch_id = b_a.branch_id\n  INNER JOIN branch b_e\n  ON e.assigned_branch_id = b_e.branch_id\nWHERE a.open_branch_id <> e.assigned_branch_id\nORDER BY a.account_id;`, rules: [facing("So. NH Branch", "Woburn Branch", "Prima la filiale del conto, poi quella in cui lavora adesso l'impiegato: qui sono scambiate.")] },
      traps: [{ try: `SELECT a.account_id, e.lname, b_e.name, b_a.name FROM account a INNER JOIN employee e ON a.open_emp_id = e.emp_id INNER JOIN branch b_a ON a.open_branch_id = b_a.branch_id INNER JOIN branch b_e ON e.assigned_branch_id = b_e.branch_id WHERE a.open_branch_id <> e.assigned_branch_id ORDER BY a.account_id;`, shown: "Le due filiali scambiate", say: "Il conto sembrerebbe nato a Woburn." }],
      solution: "I due conti di Markham. Nella `where` si possono confrontare i numeri delle filiali, senza passare dai nomi: due filiali con lo stesso nome sarebbero comunque due filiali.",
    },
  },
];
