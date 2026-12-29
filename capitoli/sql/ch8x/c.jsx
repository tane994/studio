// Scrivi: dalla domanda al group by
import { DESK, DESK_B, GRID, GRID_B, HIRED, HIRED_B, HOLD, HOLD_B, INK, KINDS, KINDS_B, MONTHS, MONTHS_B, NEVERLESS, NEVERLESS_B, PENDING, PENDING_B, PERDAY, PERDAY_B, SAMENAME, SAMENAME_B, TICKETS, TICKETS_B, TWICE, TWICE_B } from "./data.js";
export const exercises = [
  {
    id: "conti-per-cliente", part: "Scrivi", title: "Quanti conti, e quanti soldi", minutes: 4, trains: ["mucchi", "funzioni"],
    fresh: "È il secondo esercizio del libro, con due cose in più: anche il totale dei saldi, e l'ordine.",
    open: `L'autore chiede quanti conti ha ogni cliente. Qui la direttrice vuole una riga per cliente con **quanti conti** e **quanto c'è dentro in tutto**, e in cima chi ne ha di più. A parità di conti si va per numero di cliente.`,
    ask: `Completa la query.`,
    work: { type: "gaps", db: HOLD, others: [HOLD_B], tones: INK, ordered: true, show: ["account"], text: `SELECT cust_id,\n  ⟦COUNT(*)⟧ num_accounts,\n  ⟦SUM(avail_balance)⟧ total\nFROM account\nGROUP BY ⟦cust_id⟧\nORDER BY ⟦num_accounts DESC⟧, cust_id;` },
    path: [
      { from: "mucchi", quote: "conta tutto quello che c'è nella casella", text: "«Quanti» e «quanto in tutto» sono due funzioni diverse sullo stesso gruppo." },
      { from: "so", text: "Una riga per cliente: quale colonna deve essere uguale dentro ogni mucchio?" },
      { from: "so", text: "`ORDER BY` lavora per ultimo, quando i nomi delle colonne nuove ci sono già. Che verso serve per avere in cima chi ne ha di più?" },
    ],
    solution: { text: `Due funzioni nella stessa \`select\` guardano lo stesso mucchio, ognuna per conto suo.

In \`ORDER BY\` va bene \`num_accounts\`, \`COUNT(*)\` o anche \`2\`. In \`HAVING\` invece PostgreSQL non accetta l'alias, perché lì la \`select\` non è ancora arrivata.` },
    traps: [
      { try: ["COUNT(DISTINCT cust_id)", "SUM(avail_balance)", "cust_id", "num_accounts DESC"], shown: "COUNT(DISTINCT cust_id)", say: "Dentro la casella di un cliente c'è un cliente solo: esce sempre 1. Vanno contati i conti." },
      { try: ["COUNT(*)", "avail_balance", "cust_id", "num_accounts DESC"], shown: "avail_balance senza SUM", say: "Il cliente 1 ha tre saldi, e la riga è una. Il server non sa quale scrivere." },
      { try: ["COUNT(*)", "SUM(avail_balance)", "cust_id", "num_accounts"], shown: "ORDER BY num_accounts", say: "Senza `DESC` in cima c'è chi ha meno conti." },
    ],
    twin: {
      open: `Al noleggio: per ogni cliente, quante volte è venuto e per quanti giorni in tutto. In cima chi ha fatto più **giorni**.`, ask: `Completa la query.`,
      work: { type: "gaps", db: TICKETS, others: [TICKETS_B], tones: INK, ordered: true, show: ["rental"], text: `SELECT ⟦rider_id⟧,\n  COUNT(*) rentals,\n  ⟦SUM(days)⟧ total_days\nFROM rental\nGROUP BY ⟦rider_id⟧\nORDER BY ⟦total_days DESC⟧;` },
      solution: "Il cliente 1 è venuto più volte di tutti, ed è ultimo per giorni. Contare e sommare rispondono a due domande diverse: meglio averle tutte e due.",
    },
  },
  {
    id: "almeno-due", part: "Scrivi", title: "Due clienti di nome Tucker", minutes: 6, trains: ["having", "piucolonne"],
    fresh: "Il terzo esercizio del libro vuole i clienti con almeno due conti. Qui serve anche il cognome, e due persone hanno lo stesso.",
    open: `La direttrice scrive a chi ha **almeno due conti**, e vuole vedere anche il cognome. Frank Tucker ha un conto, e Margaret Tucker ne ha un altro. Nessuno dei due deve ricevere la lettera.`,
    ask: `Scrivi la query: \`cust_id\`, \`lname\`, quanti conti.`,
    work: { type: "sql", db: TWICE, others: [TWICE_B], tones: INK, show: ["customer", "account"], rows: 8, start: ``, want: `SELECT c.cust_id, c.lname, COUNT(*) num\nFROM customer c INNER JOIN account a\n  ON a.cust_id = c.cust_id\nGROUP BY c.cust_id, c.lname\nHAVING COUNT(*) >= 2;` },
    path: [
      { from: "case", text: "Comincia dal join, senza gruppi: una riga per conto, con il cognome accanto." },
      { from: "piucolonne", quote: "solo se hanno uguali", text: "Se raggruppi solo per cognome, i conti dei due Tucker in quale casella finiscono?" },
      { from: "having", quote: "esiste solo", text: "«Almeno due» riguarda il conto o il cliente?" },
      { from: "so", text: "Il cognome serve nella `select`. Quindi dove deve comparire anche lui?" },
    ],
    solution: { text: `Raggruppare per \`cust_id\` basta a separare i clienti. \`lname\` ci va perché lo stampi: dentro ogni gruppo è sempre lo stesso, e non crea caselle in più. PostgreSQL accetta anche il solo \`GROUP BY c.cust_id\`, perché è la chiave primaria; non tutti i server lo fanno.

Un nome non identifica una persona. Se raggruppi, **la chiave deve esserci sempre**, anche quando nel report non si vede.` },
    traps: [
      { try: `SELECT MIN(c.cust_id) cust_id, c.lname, COUNT(*) num FROM customer c INNER JOIN account a ON a.cust_id = c.cust_id GROUP BY c.lname HAVING COUNT(*) >= 2;`, shown: "GROUP BY c.lname", say: "I due Tucker sono diventati una persona con due conti, e riceve la lettera." },
      { try: `SELECT c.cust_id, c.lname, COUNT(*) num FROM customer c INNER JOIN account a ON a.cust_id = c.cust_id GROUP BY c.cust_id, c.lname HAVING COUNT(*) > 2;`, shown: "HAVING COUNT(*) > 2", say: "«Almeno due» comprende due." },
      { try: `SELECT c.cust_id, c.lname, COUNT(*) num FROM customer c INNER JOIN account a ON a.cust_id = c.cust_id WHERE COUNT(*) >= 2 GROUP BY c.cust_id, c.lname;`, shown: "WHERE COUNT(*) >= 2", say: "Il server si ferma: i gruppi non ci sono ancora." },
    ],
    twin: {
      open: `Marta regala una borraccia a chi ha noleggiato **almeno due volte**. Di Rossi ce ne sono due, e sono fratelli.`, ask: `Scrivi la query: \`rider_id\`, \`lname\`, quanti noleggi.`,
      work: { type: "sql", db: SAMENAME, others: [SAMENAME_B], tones: INK, show: ["rider", "rental"], rows: 8, start: ``, want: `SELECT r.rider_id, r.lname, COUNT(*) num\nFROM rider r INNER JOIN rental t\n  ON t.rider_id = r.rider_id\nGROUP BY r.rider_id, r.lname\nHAVING COUNT(*) >= 2;` },
      solution: "I Rossi hanno un noleggio a testa, e restano senza borraccia. Raggruppando per cognome Marta ne avrebbe comprata una in più, senza sapere a chi darla.",
    },
  },
  {
    id: "prodotto-e-filiale", part: "Scrivi", title: "Il quarto esercizio del libro", minutes: 6, trains: ["piucolonne", "nascoste"],
    fresh: "È l'esercizio «extra» dell'autore. La condizione usa un conteggio che nel risultato non si deve vedere.",
    open: `Il **saldo totale per prodotto e filiale**, ma solo dove i conti sono più di uno. In cima il totale più alto. Il numero di conti serve per decidere, e chi legge non lo vuole.`,
    ask: `Scrivi la query: prodotto, filiale, totale.`,
    work: { type: "sql", db: GRID, others: [GRID_B], tones: INK, ordered: true, show: ["account"], rows: 7, start: ``, want: `SELECT product_cd, open_branch_id,\n  SUM(avail_balance) total\nFROM account\nGROUP BY product_cd, open_branch_id\nHAVING COUNT(*) > 1\nORDER BY total DESC;` },
    path: [
      { from: "piucolonne", quote: "Esce una riga per ogni combinazione che esiste nei dati", text: "Una riga per prodotto e filiale. Scrivi prima questa parte, e guarda quante righe dà." },
      { from: "nascoste", quote: "puoi usare funzioni di aggregazione che nella", text: "Il conteggio va in un posto solo, e non è la `select`." },
      { from: "so", text: "Il prestito da 50.000 è il saldo più alto di tutti. Deve uscire?" },
    ],
    solution: { text: `Quattro righe. Il prestito non c'è: 50.000 dollari, ma un conto solo.

Il libro scrive \`ORDER BY 3 DESC\`, perché il MySQL di allora non accettava \`ORDER BY SUM(avail_balance)\`. In PostgreSQL vanno bene tutti i modi, e l'alias è il più leggibile.` },
    traps: [
      { try: `SELECT product_cd, open_branch_id, SUM(avail_balance) total, COUNT(*) num FROM account GROUP BY product_cd, open_branch_id HAVING COUNT(*) > 1 ORDER BY total DESC;`, shown: "Anche COUNT(*) nella select", say: "Le righe sono giuste, ma c'è una colonna che nessuno ha chiesto. `HAVING` la calcola lo stesso." },
      { try: `SELECT product_cd, open_branch_id, SUM(avail_balance) total FROM account GROUP BY product_cd, open_branch_id ORDER BY total DESC;`, shown: "Senza HAVING", say: "In cima c'è il prestito, che è un conto solo." },
      { try: `SELECT product_cd, open_branch_id, SUM(avail_balance) total FROM account GROUP BY product_cd, open_branch_id HAVING COUNT(*) > 1 ORDER BY total;`, shown: "ORDER BY total", say: "Dal più basso al più alto: manca `DESC`." },
    ],
    twin: {
      open: `L'incasso per **tipo di bici e negozio**, dove i noleggi sono almeno due. Il tipo è in \`bike\`, il resto in \`rental\`.`, ask: `Scrivi la query: tipo, negozio, incasso. In cima l'incasso più alto.`,
      work: { type: "sql", db: KINDS, others: [KINDS_B], tones: INK, ordered: true, show: ["bike", "rental"], rows: 9, start: ``, want: `SELECT b.kind, t.shop_id, SUM(t.paid) total\nFROM bike b INNER JOIN rental t\n  ON t.bike_id = b.bike_id\nGROUP BY b.kind, t.shop_id\nHAVING COUNT(*) >= 2\nORDER BY total DESC;` },
      traps: [{ try: `SELECT b.kind, t.shop_id, SUM(t.paid) total FROM bike b INNER JOIN rental t ON t.bike_id = b.bike_id GROUP BY b.kind, t.shop_id, t.bike_id HAVING COUNT(*) >= 2 ORDER BY total DESC;`, shown: "Anche bike_id in GROUP BY", say: "Le caselle sono diventate una per bici: due elettriche diverse a Lecco non stanno più insieme." }],
      solution: "Qui il join non gonfia niente: ogni noleggio ha una bici sola. Il pericolo c'è quando dall'altra parte le righe possono essere più di una.",
    },
  },
  {
    id: "mese-per-mese", part: "Scrivi", title: "Luglio non è tornato", minutes: 6, trains: ["perespressioni"],
    fresh: "Il libro raggruppa per anno. Qui serve il mese, e il mese da solo mescola due estati.",
    open: `Marta vuole l'incasso **mese per mese**. In \`rental\` ci sono i noleggi di due estati. Se luglio 2025 e luglio 2026 finiscono nella stessa riga, il confronto che le interessa è proprio quello che sparisce.`,
    ask: `Scrivi la query: anno, mese, incasso.`,
    work: { type: "sql", db: MONTHS, others: [MONTHS_B], tones: INK, show: ["rental"], rows: 7, start: ``, want: `SELECT EXTRACT(YEAR FROM day) yr,\n  EXTRACT(MONTH FROM day) mth,\n  SUM(paid) total\nFROM rental\nGROUP BY EXTRACT(YEAR FROM day),\n  EXTRACT(MONTH FROM day);` },
    path: [
      { from: "perespressioni", quote: "In group by può stare anche un'espressione", text: "Anno e mese sono due pezzi della stessa data: due `EXTRACT`." },
      { from: "case", text: "Scrivi accanto a ogni riga il suo anno e il suo mese. Quante coppie diverse vedi?" },
      { from: "so", text: "Quello che scrivi nella `select` senza funzione di aggregazione, dove deve comparire uguale?" },
    ],
    solution: { text: `Quattro righe: luglio e agosto, per due anni. Con il solo mese sarebbero due, e il luglio di quest'anno sembrerebbe ricchissimo.

In PostgreSQL c'è una strada più corta, \`date_trunc('month', day)\`, che dà una colonna sola con il primo giorno del mese.` },
    traps: [
      { try: `SELECT EXTRACT(MONTH FROM day) mth, SUM(paid) total FROM rental GROUP BY EXTRACT(MONTH FROM day);`, shown: "Solo il mese", say: "Due righe, con due estati sommate." },
      { try: `SELECT EXTRACT(YEAR FROM day) yr, EXTRACT(MONTH FROM day) mth, SUM(paid) total FROM rental GROUP BY day;`, shown: "GROUP BY day", say: "Parte, perché anno e mese si ricavano dal giorno. Ma i gruppi sono i giorni: una riga per ognuno." },
      { try: `SELECT EXTRACT(YEAR FROM day) yr, EXTRACT(MONTH FROM day) mth, SUM(paid) total FROM rental GROUP BY EXTRACT(MONTH FROM day);`, shown: "L'anno solo nella select", say: "Nel gruppo «luglio» ci sono due anni: il server si ferma." },
    ],
    twin: {
      open: `La banca vuole gli anni in cui ha assunto **almeno due persone**, e quante.`, ask: `Scrivi la query: anno, quante persone.`,
      work: { type: "sql", db: HIRED, others: [HIRED_B], tones: INK, show: ["employee"], rows: 6, start: ``, want: `SELECT EXTRACT(YEAR FROM start_date) yr, COUNT(*) how_many\nFROM employee\nGROUP BY EXTRACT(YEAR FROM start_date)\nHAVING COUNT(*) >= 2;` },
      solution: "Il 2007, con una persona sola, non c'è. E nemmeno un anno senza assunzioni ci sarebbe, nemmeno senza `having`: `group by` conosce solo i valori che trova.",
    },
  },
  {
    id: "mai-sotto-venti", part: "Scrivi", title: "Mai sotto i venti euro", minutes: 6, trains: ["nascoste"],
    fresh: "La teoria usa minimo e massimo insieme. Qui la frase dice «mai», e la strada che viene in mente per prima dà le bici sbagliate.",
    open: `Marta cerca le bici che **non sono mai uscite per meno di 20 euro**: quelle da mettere in vetrina. Di ognuna vuole il numero e l'incasso totale. Grigna, la 5, una volta ha incassato 160 euro. Ma un'altra volta 18.`,
    ask: `Scrivi la query: \`bike_id\` e incasso totale.`,
    work: { type: "sql", db: NEVERLESS, others: [NEVERLESS_B], tones: INK, show: ["rental"], rows: 6, start: ``, want: `SELECT bike_id, SUM(paid) total\nFROM rental\nGROUP BY bike_id\nHAVING MIN(paid) >= 20;` },
    path: [
      { from: "case", text: "Per ogni bici scrivi il noleggio più basso. Quali bici passano?" },
      { from: "nascoste", quote: "Se il minimo è almeno 1.000, tutti sono almeno 1.000", text: "«Mai sotto» vuol dire che anche il più basso è abbastanza alto." },
      { from: "so", text: "Con `WHERE paid >= 20` la bici 5 sparisce, o perde solo uno scontrino?" },
    ],
    solution: { text: `Restano la 2 e la 3. \`WHERE paid >= 20\` toglie gli **scontrini** bassi, non le bici che li hanno: la 5 resterebbe, con 160 euro, e l'incasso sarebbe pure sbagliato.

«Mai», «sempre», «tutti» e «nessuno» parlano del gruppo intero, quindi vanno in \`HAVING\`. Quasi sempre con \`MIN\` o \`MAX\`.` },
    traps: [
      { try: `SELECT bike_id, SUM(paid) total FROM rental WHERE paid >= 20 GROUP BY bike_id;`, shown: "WHERE paid >= 20", say: "Escono tutte le bici con almeno un noleggio da 20 euro, e con l'incasso ridotto." },
      { try: `SELECT bike_id, SUM(paid) total FROM rental GROUP BY bike_id HAVING SUM(paid) >= 20;`, shown: "HAVING SUM(paid) >= 20", say: "Basta un noleggio buono, e la somma passa." },
      { try: `SELECT bike_id, SUM(paid) total FROM rental GROUP BY bike_id HAVING AVG(paid) >= 20;`, shown: "HAVING AVG(paid) >= 20", say: "La media nasconde proprio gli scontrini bassi che cerchi." },
    ],
    twin: {
      open: `La banca cerca gli impiegati che hanno aperto conti **in una filiale sola**. Chi ne ha usate due o più resta fuori.`, ask: `Scrivi la query: \`open_emp_id\` e quanti conti ha aperto.`,
      work: { type: "sql", db: DESK, others: [DESK_B], tones: INK, show: ["account"], rows: 6, start: ``, want: `SELECT open_emp_id, COUNT(*) num\nFROM account\nGROUP BY open_emp_id\nHAVING COUNT(DISTINCT open_branch_id) = 1;` },
      traps: [{ try: `SELECT open_emp_id, COUNT(*) num FROM account GROUP BY open_emp_id, open_branch_id;`, shown: "GROUP BY open_emp_id, open_branch_id", say: "Una riga per coppia: chi ha usato due filiali esce due volte, invece di sparire." }],
      solution: "Va bene anche `HAVING MIN(open_branch_id) = MAX(open_branch_id)`: se il più piccolo e il più grande sono uguali, ce n'è uno solo.",
    },
  },
  {
    id: "al-giorno", part: "Scrivi", title: "Quanto rende un giorno", minutes: 7, trains: ["espressioni", "funzioni"],
    fresh: "Nella teoria il calcolo va dentro la funzione. Qui deve stare fuori, e le due formule danno tutte e due un numero ragionevole.",
    open: `Marta vuole sapere quanto rende ogni bici **per ogni giorno in cui è fuori**. Volta, la 3, ha fatto due noleggi da un giorno a 35 euro, e uno da **dieci giorni** a 200 euro.`,
    ask: `Scrivi la query: \`bike_id\`, e l'incasso totale diviso per i giorni totali, con \`ROUND(…, 2)\`.`,
    work: { type: "sql", db: PERDAY, others: [PERDAY_B], tones: INK, show: ["rental"], rows: 5, start: ``, want: `SELECT bike_id, ROUND(SUM(paid) / SUM(days), 2) per_day\nFROM rental\nGROUP BY bike_id;` },
    path: [
      { from: "case", text: "Fallo a mano per la bici 3: quanti euro in tutto, e quanti giorni in tutto?" },
      { from: "espressioni", quote: "Il server la calcola per ogni riga e poi cerca il massimo", text: "Se metti la divisione dentro `AVG`, che cosa viene calcolato per primo?" },
      { from: "so", text: "Con `AVG(paid / days)` quanto pesa il noleggio da dieci giorni, rispetto a quelli da uno?" },
    ],
    solution: { text: `270 euro in 12 giorni: **22,50** al giorno. \`AVG(paid / days)\` dà 30, perché fa la media di tre noleggi, e quello lungo conta come gli altri.

Non è che 30 sia sbagliato: risponde a «in media, a che tariffa giornaliera noleggio?». Quando in una divisione ci sono due somme, chiediti sempre **che cosa deve pesare uguale**: i giorni, o i noleggi.`, scene: "giorni", title: "Dodici giorni, tre noleggi", caption: "I noleggi della bici 3. Ogni quadretto è un giorno." },
    traps: [
      { try: `SELECT bike_id, ROUND(AVG(paid / days), 2) per_day FROM rental GROUP BY bike_id;`, shown: "AVG(paid / days)", say: "La media delle tariffe: 30 per la bici 3. Il noleggio lungo e scontato quasi non si sente." },
      { try: `SELECT bike_id, ROUND(SUM(paid / days), 2) per_day FROM rental GROUP BY bike_id;`, shown: "SUM(paid / days)", say: "Somma tre tariffe: 90 euro al giorno. Con più noleggi crescerebbe all'infinito." },
      { try: `SELECT bike_id, ROUND(SUM(paid) / COUNT(*), 2) per_day FROM rental GROUP BY bike_id;`, shown: "SUM(paid) / COUNT(*)", say: "È l'incasso per **noleggio**, cioè `AVG(paid)`." },
    ],
    twin: {
      open: `In banca il calcolo va dall'altra parte. Per ogni filiale serve **la differenza più grande** fra saldo atteso e saldo disponibile, conto per conto.`, ask: `Scrivi la query: \`open_branch_id\` e la differenza.`,
      work: { type: "sql", db: PENDING, others: [PENDING_B], tones: INK, show: ["account"], rows: 5, start: ``, want: `SELECT open_branch_id, MAX(pending_balance - avail_balance) max_uncleared\nFROM account\nGROUP BY open_branch_id;` },
      traps: [{ try: `SELECT open_branch_id, MAX(pending_balance) - MAX(avail_balance) max_uncleared FROM account GROUP BY open_branch_id;`, shown: "MAX(pending) - MAX(avail)", say: "I due massimi possono essere di due conti diversi. Per la filiale 1 esce zero." }],
      solution: "Dentro o fuori non è una questione di stile. «La differenza più grande»: prima la differenza, poi il più grande. L'ordine delle parole è già la formula.",
    },
  },
];
