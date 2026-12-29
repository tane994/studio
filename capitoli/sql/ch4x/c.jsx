// Scrivi: dalla frase alla condizione
import { BANK, BANK_B, DESKS, DESKS_B, SHOP, SHOP_B, DESK, DESK_B, FED, FED_B, INK, LINKED, LINKED_B, RENTALS, RENTALS_B, RIDERS, RIDERS_B } from "./data.js";
export const exercises = [
  {
    id: "aperti-nel-2002", part: "Scrivi", title: "I conti del 2002", minutes: 7, trains: ["intervallo", "in", "and"],
    fresh: "Il libro chiede tutti i conti aperti nel 2002. Qui c'è anche una seconda richiesta, e bisogna scegliere come scrivere tutte e due.",
    open: `L'autore chiude il capitolo chiedendo i conti aperti nel 2002. Alla banca lo vogliono un po' più preciso: aperti **nel 2002**, e solo conti **correnti o di risparmio**. I codici sono \`CHK\` e \`SAV\`.`,
    ask: `Scrivi la query: numero del conto, prodotto e data di apertura.`,
    work: { type: "sql", db: BANK, others: [BANK_B], tones: INK, show: ["account"], rows: 6, start: ``, want: `SELECT account_id, product_cd, open_date\nFROM account\nWHERE open_date >= '2002-01-01'\n  AND open_date < '2003-01-01'\n  AND product_cd IN ('CHK', 'SAV');` },
    path: [
      { from: "intervallo", quote: "Compreso di qua, escluso di là", text: "Un anno è un tratto. Qual è il primo giorno che entra, e il primo che non entra più?" },
      { from: "in", quote: "Sostituisce una fila di or sulla stessa colonna", text: "Correnti o di risparmio: due valori della stessa colonna." },
      { from: "and", quote: "Il numero di condizioni non cambia la regola", text: "Le due richieste devono valere insieme, sullo stesso conto." },
      { from: "so", text: "Se invece di `in` hai scritto due uguaglianze con `or`: chi si lega prima, l'`and` o l'`or`?" },
    ],
    solution: { text: `Con \`in\` non servono parentesi, ed è un motivo in più per usarlo: se scrivi \`product_cd = 'CHK' OR product_cd = 'SAV'\` accanto a un \`and\`, le parentesi diventano obbligatorie.

Per l'anno va bene anche \`BETWEEN '2002-01-01' AND '2002-12-31'\`, come nella soluzione del libro: la colonna è una data senza ora.` },
    traps: [
      { try: `SELECT account_id, product_cd, open_date FROM account WHERE open_date >= '2002-01-01' AND open_date < '2003-01-01' AND product_cd = 'CHK' OR product_cd = 'SAV';`, shown: "… AND product_cd = 'CHK' OR product_cd = 'SAV'", say: "Il 5 e l'11 sono conti di risparmio aperti in altri anni: sono entrati dal ramo di `or`." },
      { try: `SELECT account_id, product_cd, open_date FROM account WHERE open_date BETWEEN '2002-01-01' AND '2003-01-01' AND product_cd IN ('CHK', 'SAV');`, shown: "BETWEEN '2002-01-01' AND '2003-01-01'", say: "Il limite in alto è compreso: entra anche chi ha aperto il primo gennaio 2003." },
      { try: `SELECT account_id, product_cd, open_date FROM account WHERE open_date > '2002-01-01' AND open_date < '2003-01-01' AND product_cd IN ('CHK', 'SAV');`, shown: "open_date > '2002-01-01'", say: "Il primo gennaio 2002 è nel 2002." },
    ],
    twin: {
      open: `Marta cerca i noleggi cominciati **a maggio 2026** con le bici **1, 3 o 4**.`, ask: `Scrivi la query: numero del noleggio, bici e data di inizio.`,
      work: { type: "sql", db: RENTALS, others: [RENTALS_B], tones: INK, show: ["rental"], rows: 6, start: ``, want: `SELECT rental_id, bike_id, start_date\nFROM rental\nWHERE start_date >= '2026-05-01'\n  AND start_date < '2026-06-01'\n  AND bike_id IN (1, 3, 4);` },
      solution: "`< '2026-06-01'` ti evita di ricordare se maggio ha trenta o trentun giorni.",
    },
  },
  {
    id: "senza-not", part: "Scrivi", title: "Togli il not", minutes: 6, trains: ["not", "stringhe", "or"],
    fresh: "La teoria rovescia condizioni su date e testi uguali. Qui la condizione è un intervallo di cognomi, e rovesciandola i bordi si spostano.",
    open: `Le telefonate ai colleghi sono divise per cognome. A Sarah tocca la parte **dalla M alla S**, e la query funziona. Però chi la legge deve fermarsi ogni volta a pensare: dice chi **non** chiamare, e poi lo nega.`,
    ask: `Riscrivila senza \`NOT\`, in modo che dica chi chiamare. Le righe devono restare le stesse.`,
    work: { type: "sql", db: DESKS, others: [DESKS_B], tones: INK, show: ["employee"], rows: 6, start: `SELECT emp_id, lname\nFROM employee\nWHERE NOT (lname < 'M' OR lname >= 'T');`, want: `SELECT emp_id, lname\nFROM employee\nWHERE lname >= 'M'\n  AND lname < 'T';`,
      rules: [{ ok: (p, out, sql) => !/\bnot\b/i.test(sql), say: "Le righe sono giuste, ma `NOT` è ancora lì. Rovescia le due condizioni una alla volta." }] },
    path: [
      { from: "not", quote: "Prima si valuta la parentesi, poi not scambia vero e falso", text: "Per passare, la parentesi deve essere falsa. Quando è falso un `or`?" },
      { from: "so", text: "Devono essere false tutte e due. Qual è il contrario esatto di «prima di M»? *M* stessa, da che parte sta?" },
      { from: "stringhe", quote: "Quella più corta viene prima", text: "Controlla il bordo in alto con un nome: `Smith` viene prima di `T`? E prima di `S`?" },
    ],
    solution: { text: `Rovesciando, \`<\` diventa \`>=\`, \`>=\` diventa \`<\`, e \`or\` diventa \`and\`. **Tre cambi, non uno.**

Il risultato è la solita forma compreso-escluso, e adesso si legge da sola: dalla M compresa, fino a prima della T. L'autore lo dice così: un \`not\` va benissimo per il server, è per le persone che è faticoso.` },
    traps: [
      { try: `SELECT emp_id, lname FROM employee WHERE NOT (lname < 'M' OR lname >= 'T');`, shown: "La query di partenza", say: "Funzionava già. La richiesta era di dirlo in positivo." },
      { try: `SELECT emp_id, lname FROM employee WHERE lname >= 'M' OR lname < 'T';`, shown: "lname >= 'M' OR lname < 'T'", say: "Tutti: ogni cognome viene dopo la M o prima della T." },
      { try: `SELECT emp_id, lname FROM employee WHERE lname > 'M' AND lname <= 'S';`, shown: "> 'M' AND <= 'S'", say: "Smith viene dopo `S`, che è una lettera sola. E chi si chiamasse soltanto M resterebbe fuori." },
    ],
    twin: {
      open: `Stessa cosa al noleggio. La query cerca le bici da proporre a chi vuole spendere poco e non vuole una mountain bike.`, ask: `Riscrivila senza \`NOT\`.`,
      work: { type: "sql", db: SHOP, others: [SHOP_B], tones: INK, show: ["bike"], rows: 6, start: `SELECT model, kind, daily_price\nFROM bike\nWHERE NOT (kind = 'mtb' OR daily_price > 35);`, want: `SELECT model, kind, daily_price\nFROM bike\nWHERE kind <> 'mtb'\n  AND daily_price <= 35;`, rules: [{ ok: (p, out, sql) => !/\bnot\b/i.test(sql), say: "`NOT` è ancora lì." }] },
      traps: [{ try: `SELECT model, kind, daily_price FROM bike WHERE NOT (kind = 'mtb' OR daily_price > 35);`, shown: "La query di partenza", say: "Va detta in positivo." }],
      solution: "Il contrario di `> 35` è `<= 35`: Volta, che costa 35 giusti, resta.",
    },
  },
  {
    id: "firma", part: "Scrivi", title: "La firma illeggibile", minutes: 7, trains: ["jolly", "forma", "and"],
    fresh: "Lo stampino del libro ha un indizio al posto giusto. Qui gli indizi sono su due colonne, e uno parla dell'inizio, l'altro della fine.",
    open: `Qualcuno ha dimenticato una giacca. Sulla ricevuta la firma si legge male: il cognome ha una **\`o\` come seconda lettera** e **finisce per \`i\`**. Del telefono si leggono solo le ultime due cifre, **77**.`,
    ask: `Scrivi la query che trova il cliente: numero e cognome.`,
    work: { type: "sql", db: RIDERS, others: [RIDERS_B], tones: INK, show: ["rider"], rows: 5, start: ``, want: `SELECT rider_id, lname\nFROM rider\nWHERE lname LIKE '_o%i'\n  AND phone LIKE '%77';` },
    path: [
      { from: "jolly", quote: "esattamente un carattere", text: "«Seconda lettera»: che cosa c'è prima, e quanti caratteri sono?" },
      { from: "jolly", quote: "un numero qualsiasi di caratteri, anche zero", text: "Fra la `o` e la `i` finale possono esserci tre lettere, o nessuna." },
      { from: "forma", quote: "Una forma non è un controllo", text: "Il telefono: conosci solo la fine. Da che parte va messo il pezzo elastico?" },
      { from: "so", text: "Prova prima una condizione alla volta: sul cognome quanti ne restano? E sul telefono?" },
    ],
    solution: { text: `Il cognome da solo lascia quattro candidati, il telefono altri quattro. Insieme ne restano **due**, Rossi e Moretti: la query ha fatto la sua parte, adesso si chiama.

\`'_o%i'\` non ha un \`%\` in fondo: se lo aggiungi, la \`i\` può stare in qualunque punto.` },
    traps: [
      { try: `SELECT rider_id, lname FROM rider WHERE lname LIKE '%o%i' AND phone LIKE '%77';`, shown: "LIKE '%o%i'", say: "La `o` così può stare ovunque, anche al primo posto. Con i clienti di qui non si vede." , },
      { try: `SELECT rider_id, lname FROM rider WHERE lname LIKE '_o%i' AND phone LIKE '%77%';`, shown: "phone LIKE '%77%'", say: "Il 77 può stare anche in mezzo: entra Poli, con `0341 7712`." },
      { try: `SELECT rider_id, lname FROM rider WHERE lname = '_o%i' AND phone = '%77';`, shown: "lname = '_o%i'", say: "Con `=` i jolly sono caratteri normali: cerchi un cliente che si chiama davvero `_o%i`." },
    ],
    twin: {
      open: `La banca vuole i clienti che sono **aziende** e stanno a **Salem**. Il tipo di cliente non c'è in questa tabella, ma il codice fiscale delle aziende si riconosce: due cifre, un trattino, sette cifre.`, ask: `Scrivi la query: numero e codice fiscale.`,
      work: { type: "sql", db: FED, others: [FED_B], tones: INK, show: ["customer"], rows: 5, start: ``, want: `SELECT cust_id, fed_id\nFROM customer\nWHERE fed_id LIKE '__-_______'\n  AND city = 'Salem';` },
      traps: [{ try: `SELECT cust_id, fed_id FROM customer WHERE fed_id LIKE '04%' AND city = 'Salem';`, shown: "LIKE '04%'", say: "Qui cominciano tutte per 04, ma è un caso: la forma è un'altra." }],
      solution: "Nove finestre e un trattino. `'__-%'` è più corto, e lascia passare anche i codici scritti male.",
    },
  },
  {
    id: "incassi-elettriche", part: "Scrivi", title: "Quanto portano le elettriche", minutes: 8, trains: ["insubquery", "in"],
    fresh: "Nel libro la subquery e la query parlano della stessa colonna con lo stesso nome, in un esempio già scritto. Qui la lista la devi inventare tu.",
    open: `Marta vuole i noleggi fatti con le bici **elettriche**. In \`rental\` c'è solo il numero della bici: il tipo sta in \`bike\`. Le elettriche oggi sono la 3 e la 5, ma la settimana prossima ne arrivano altre due, e la query finisce in un programma.`,
    ask: `Scrivi la query: numero del noleggio e quanto è stato pagato. La lista delle bici non scriverla a mano.`,
    work: { type: "sql", db: DESK, others: [DESK_B], tones: INK, show: ["bike", "rental"], rows: 6, start: `SELECT rental_id, paid\nFROM rental\nWHERE bike_id IN ( );`, want: `SELECT rental_id, paid\nFROM rental\nWHERE bike_id IN (SELECT bike_id FROM bike\n                  WHERE kind = 'ebike');` },
    path: [
      { from: "insubquery", quote: "Il server la esegue, prende i valori che restituisce, e la query principale controlla", text: "Fra le parentesi di `in` può stare una query. Prima scrivila da sola: quali sono i numeri delle bici elettriche?" },
      { from: "insubquery", quote: "La subquery deve restituire una colonna", text: "Una colonna sola: quella da confrontare con `bike_id`." },
      { from: "so", text: "Adesso mettila fra le parentesi. Il punto e virgola resta soltanto in fondo a tutto." },
    ],
    solution: { text: `Si scrive in due tempi: **prima la lista**, eseguita da sola per vedere che sia giusta, poi la query che la usa.

Lo stesso risultato si ottiene con un join, e se hai fatto così va bene. Qui da \`bike\` ti serve solo sapere chi è elettrica, non vedere una sua colonna: \`in\` lo dice meglio.` },
    traps: [
      { try: `SELECT rental_id, paid FROM rental WHERE bike_id IN (3, 5);`, shown: "IN (3, 5)", say: "Giusta oggi. Con altre bici, i noleggi sono quelli sbagliati." },
      { try: `SELECT rental_id, paid FROM rental WHERE bike_id = (SELECT bike_id FROM bike WHERE kind = 'ebike');`, shown: "= (SELECT …)", say: "Le elettriche sono due, e `=` vuole un valore solo." },
      { try: `SELECT rental_id, paid FROM rental WHERE bike_id IN (SELECT rental_id FROM bike WHERE kind = 'ebike');`, shown: "IN (SELECT rental_id FROM bike …)", say: "In `bike` quella colonna non c'è, e il server non dà errore: prende il `rental_id` della riga esterna. Esegui sempre la subquery da sola, e lo scopri subito." },
    ],
    twin: {
      open: `Alla banca servono i conti che **non sono prestiti**. Il tipo sta in \`product\`: \`ACCOUNT\`, \`LOAN\`, e forse un giorno altri.`, ask: `Scrivi la query: numero del conto, prodotto e saldo. Niente liste a mano.`,
      work: { type: "sql", db: LINKED, others: [LINKED_B], tones: INK, show: ["product", "account"], rows: 6, start: ``, want: `SELECT account_id, product_cd, avail_balance\nFROM account\nWHERE product_cd NOT IN (SELECT product_cd FROM product\n                         WHERE product_type_cd = 'LOAN');` },
      traps: [{ try: `SELECT account_id, product_cd, avail_balance FROM account WHERE product_cd IN (SELECT product_cd FROM product WHERE product_type_cd = 'ACCOUNT');`, shown: "IN (… = 'ACCOUNT')", say: "Non è un prestito anche un'assicurazione. La richiesta era «tutto tranne»." }],
      solution: "«Non sono prestiti» e «sono conti» coincidono finché i tipi sono due. Scrivi la condizione che ti hanno chiesto, non quella che oggi le somiglia.",
    },
  },
  {
    id: "lunedi-mattina", part: "Scrivi", title: "Il giro di telefonate", minutes: 11, trains: ["parentesi", "isnull", "notin", "uguale", "or"],
    fresh: "Tutto il capitolo in una richiesta: una lista di esclusi, un valore che manca, uno che c'è, e due gruppi da tenere separati.",
    open: `Lunedì mattina Marta telefona. A chi? «A chi ha una bici **ancora fuori**, se l'ha presa **prima di giugno**. E a chi l'ha **riportata senza pagare niente**. Ma le bici 4 e 7 lasciale stare, quelle le uso io».

Quando una bici è fuori, \`end_date\` è vuota.`,
    ask: `Scrivi la query: \`rental_id\`, \`bike_id\` e \`start_date\`, dal noleggio più vecchio. Siamo nel 2026.`,
    work: { type: "sql", db: RENTALS, others: [RENTALS_B], tones: INK, show: ["rental"], rows: 9, ordered: true, start: ``, want: `SELECT rental_id, bike_id, start_date\nFROM rental\nWHERE bike_id NOT IN (4, 7)\n  AND ((end_date IS NULL AND start_date < '2026-06-01')\n    OR (end_date IS NOT NULL AND paid = 0))\nORDER BY start_date;` },
    path: [
      { from: "parentesi", quote: "Servono a due lettori", text: "Disegna prima la forma: due gruppi di clienti, e una regola che vale per tutti e due. Quale sta fuori dalle parentesi?" },
      { from: "isnull", quote: "Per sapere se manca un valore c'è un operatore apposta", text: "«Ancora fuori» e «riportata» sono la stessa colonna: in un caso manca, nell'altro c'è." },
      { from: "notin", quote: "è vera quando il valore non è uguale a nessuno di quelli della lista", text: "«Lasciale stare»: due valori da escludere." },
      { from: "so", text: "Poi controlla il 6: è fuori, non ha pagato, ma è di giugno. Marta lo vuole?" },
    ],
    solution: { text: `Restano 7, 2 e 5. La richiesta aveva la forma **«A oppure B, e in ogni caso non C»**: la stessa di tante richieste vere, dove C arriva per ultima, detta di fretta.

Il 6 è il controllo migliore. Se nel secondo gruppo dimentichi \`IS NOT NULL\`, entra: non ha pagato, ma la bici è ancora in giro ed è di giugno. Pagherà quando torna.` },
    traps: [
      { try: `SELECT rental_id, bike_id, start_date FROM rental WHERE bike_id NOT IN (4, 7) AND ((end_date IS NULL AND start_date < '2026-06-01') OR paid = 0) ORDER BY start_date;`, shown: "… OR paid = 0", say: "Manca «riportata»: entra il 6, che ha la bici ancora fuori da pochi giorni." },
      { try: `SELECT rental_id, bike_id, start_date FROM rental WHERE bike_id NOT IN (4, 7) AND end_date IS NULL AND start_date < '2026-06-01' OR end_date IS NOT NULL AND paid = 0 ORDER BY start_date;`, shown: "Senza parentesi", say: "«Lasciale stare» vale solo per il primo gruppo, e la bici 7 torna nella lista." },
      { try: `SELECT rental_id, bike_id, start_date FROM rental WHERE bike_id NOT IN (4, 7) AND (end_date IS NULL AND start_date < '2026-06-01' OR end_date <> NULL AND paid = 0) ORDER BY start_date;`, shown: "end_date <> NULL", say: "Non è mai vero: il secondo gruppo è sparito." },
      { try: `SELECT rental_id, bike_id, start_date FROM rental WHERE bike_id <> 4 OR bike_id <> 7 AND end_date IS NULL ORDER BY start_date;`, shown: "bike_id <> 4 OR bike_id <> 7", say: "Ogni bici è diversa dalla 4 o dalla 7. Con gli esclusi ci vuole `and`, oppure `not in`." },
    ],
    twin: {
      open: `La banca fa un controllo sui conti: quelli **vuoti**, cioè con saldo zero, e quelli **con almeno 10.000 dollari aperti dal 2003 in poi**. I conti dei clienti 1 e 2 sono già stati controllati.`, ask: `Scrivi la query: \`account_id\` e \`avail_balance\`, dal saldo più alto.`,
      work: { type: "sql", db: BANK, others: [BANK_B], tones: INK, show: ["account"], rows: 8, ordered: true, start: ``, want: `SELECT account_id, avail_balance\nFROM account\nWHERE cust_id NOT IN (1, 2)\n  AND (avail_balance = 0\n    OR (avail_balance >= 10000 AND open_date >= '2003-01-01'))\nORDER BY avail_balance DESC;` },
      solution: "Il conto 24 ha più di 23.000 dollari, ma è del 2002. «Vuoto» qui è `= 0`, non `IS NULL`: il saldo c'è, e vale zero.",
    },
  },
];
