// Sistema: due query che non partono, e due che danno un numero falso
import { ACC, ACC_B, FLEET, FLEET_B, INK, JOINED, JOINED_B, JULY, JULY_B, PEOPLE, PEOPLE_B, STAFF, STAFF_B, SUMS, SUMS_B } from "./data.js";
export const exercises = [
  {
    id: "manca-il-tipo", part: "Sistema", title: "Quale tipo, per il negozio 1?", minutes: 5, trains: ["impliciti", "piucolonne"],
    fresh: "Nella teoria manca tutto il `group by`. Qui c'è, ma con una colonna sola, e la correzione più veloce dà una risposta sbagliata.",
    open: `Marta vuole sapere quante bici ha ogni negozio, **tipo per tipo**. La query non parte: \`column "bike.kind" must appear in the GROUP BY clause or be used in an aggregate function\`. Il messaggio propone due rimedi, e solo uno è quello che serve.`,
    ask: `Correggi la query: negozio, tipo, quante bici.`,
    work: { type: "sql", db: FLEET, others: [FLEET_B], tones: INK, show: ["bike"], rows: 6, start: `SELECT shop_id, kind, COUNT(*) num\nFROM bike\nGROUP BY shop_id;`, want: `SELECT shop_id, kind, COUNT(*) num\nFROM bike\nGROUP BY shop_id, kind;` },
    path: [
      { from: "case", text: "Metti in una casella le bici del negozio 1. Di che tipo sono?" },
      { from: "impliciti", quote: "che dentro il gruppo ha un valore solo", text: "`kind` in quella casella ha un valore solo?" },
      { from: "so", text: "Marta vuole una riga per negozio, o una per negozio **e** tipo?" },
    ],
    solution: { text: `Il messaggio dice «o in \`GROUP BY\`, o in una funzione». Con \`MAX(kind)\` la query parte, e per il negozio 1 scrive \`ebike, 3\`: tre bici elettriche, quando ce n'è una.

Quando vedi questo errore non cercare come farlo sparire. Chiediti **una riga per che cosa**, e scrivi quello in \`GROUP BY\`.` },
    traps: [
      { try: `SELECT shop_id, MAX(kind) kind, COUNT(*) num FROM bike GROUP BY shop_id;`, shown: "MAX(kind)", say: "Parte, ed è peggio dell'errore: il conteggio è di tutte le bici, accanto al nome di un tipo solo." },
      { try: `SELECT shop_id, kind, COUNT(*) num FROM bike GROUP BY kind;`, shown: "GROUP BY kind", say: "Stesso errore, sull'altra colonna: adesso è `shop_id` ad avere più valori." },
      { try: `SELECT shop_id, COUNT(*) num FROM bike GROUP BY shop_id;`, shown: "Senza kind", say: "L'errore è sparito insieme alla domanda." },
    ],
    twin: {
      open: `In banca: il saldo totale di ogni prodotto in ogni filiale. L'errore adesso è su \`product_cd\`.`, ask: `Correggi la query.`,
      work: { type: "sql", db: SUMS, others: [SUMS_B], tones: INK, show: ["account"], rows: 6, start: `SELECT product_cd, open_branch_id,\n  SUM(avail_balance) total\nFROM account\nGROUP BY open_branch_id;`, want: `SELECT product_cd, open_branch_id,\n  SUM(avail_balance) total\nFROM account\nGROUP BY product_cd, open_branch_id;` },
      solution: "Un modo svelto di controllare: tutte le colonne della `select` che non sono dentro una funzione, copiate in `group by`. Funziona, purché quelle colonne le volessi davvero.",
    },
  },
  {
    id: "luglio-in-having", part: "Sistema", title: "Luglio nel posto sbagliato", minutes: 6, trains: ["having", "primadopo"],
    fresh: "La teoria sbaglia mettendo il conteggio in `where`. Qui è il contrario: la data è finita in `having`.",
    open: `«I negozi con almeno due noleggi **a luglio**.» Qualcuno ha imparato che con i gruppi si usa \`having\`, e ci ha messo tutto. Il server si lamenta di \`day\`.`,
    ask: `Correggi la query: negozio, e quanti noleggi a luglio.`,
    work: { type: "sql", db: JULY, others: [JULY_B], tones: INK, show: ["rental"], rows: 7, start: `SELECT shop_id, COUNT(*) num\nFROM rental\nGROUP BY shop_id\nHAVING COUNT(*) >= 2\n  AND day >= '2026-07-01'\n  AND day < '2026-08-01';`, want: `SELECT shop_id, COUNT(*) num\nFROM rental\nWHERE day >= '2026-07-01'\n  AND day < '2026-08-01'\nGROUP BY shop_id\nHAVING COUNT(*) >= 2;` },
    path: [
      { from: "having", quote: "Il totale esiste solo", text: "Due condizioni, una sulla data e una sul conteggio. Quale delle due si può controllare su una riga sola?" },
      { from: "case", text: "Fallo a mano per il negozio 2: quanti noleggi ha in tutto, e quanti a luglio?" },
      { from: "so", text: "Se conti prima di togliere agosto, il negozio 2 passa. Dovrebbe?" },
    ],
    solution: { text: `Restano il negozio 1 e il 3. Il 2 ha tre noleggi, ma uno solo a luglio: per escluderlo bisogna togliere agosto **prima** di contare.

L'ordine in cui scrivi le clausole è anche quello in cui lavorano: \`WHERE\`, \`GROUP BY\`, \`HAVING\`.` },
    traps: [
      { try: `SELECT shop_id, COUNT(*) num FROM rental GROUP BY shop_id, day HAVING COUNT(*) >= 2 AND day >= '2026-07-01' AND day < '2026-08-01';`, shown: "GROUP BY shop_id, day", say: "Hai seguito il messaggio d'errore. Adesso i gruppi sono i **giorni**, e chiedi due noleggi nello stesso giorno." },
      { try: `SELECT shop_id, COUNT(*) num FROM rental WHERE COUNT(*) >= 2 AND day >= '2026-07-01' AND day < '2026-08-01' GROUP BY shop_id;`, shown: "Tutto in WHERE", say: "L'errore opposto: il conteggio prima dei gruppi." },
      { try: `SELECT shop_id, COUNT(*) num FROM rental GROUP BY shop_id HAVING COUNT(*) >= 2 AND MIN(day) >= '2026-07-01' AND MAX(day) < '2026-08-01';`, shown: "HAVING MIN(day) … MAX(day) …", say: "Parte, e tiene solo i negozi che hanno lavorato **soltanto** a luglio." },
    ],
    twin: {
      open: `Le filiali con più di 10.000 dollari in tutto, **certificati di deposito esclusi** (\`CD\`). Il server risponde \`aggregate functions are not allowed in WHERE\`.`, ask: `Correggi la query.`,
      work: { type: "sql", db: SUMS, others: [SUMS_B], tones: INK, show: ["account"], rows: 6, start: `SELECT open_branch_id, SUM(avail_balance) total\nFROM account\nWHERE product_cd <> 'CD'\n  AND SUM(avail_balance) > 10000\nGROUP BY open_branch_id;`, want: `SELECT open_branch_id, SUM(avail_balance) total\nFROM account\nWHERE product_cd <> 'CD'\nGROUP BY open_branch_id\nHAVING SUM(avail_balance) > 10000;` },
      traps: [{ try: `SELECT open_branch_id, SUM(avail_balance) total FROM account WHERE product_cd <> 'CD' AND avail_balance > 10000 GROUP BY open_branch_id;`, shown: "WHERE … AND avail_balance > 10000", say: "Hai tolto `SUM` e l'errore è andato via. Ma adesso cerchi un **conto** da 10.000." }],
      solution: "La filiale 1 con i `CD` supererebbe i 10.000, senza no. Il filtro sul prodotto deve lavorare prima della somma, ed era già al suo posto.",
    },
  },
  {
    id: "quattro-clienti", part: "Sistema", title: "Lecco ha quattro clienti. O due?", minutes: 5, trains: ["distinti"],
    fresh: "La teoria conta gli impiegati di tutta la banca. Qui il conteggio si ripete dentro ogni gruppo, e la query di partenza non ha niente che sembri sbagliato.",
    open: `Marta deve ordinare le tessere nuove, una per cliente, negozio per negozio. La query dice che a Lecco (il negozio 1) i clienti sono quattro. Ma al bancone le facce sono sempre **due**.`,
    ask: `Correggi la query: per ogni negozio, quante persone diverse.`,
    work: { type: "sql", db: PEOPLE, others: [PEOPLE_B], tones: INK, show: ["rental"], rows: 5, start: `SELECT shop_id, COUNT(rider_id) riders\nFROM rental\nGROUP BY shop_id;`, want: `SELECT shop_id, COUNT(DISTINCT rider_id) riders\nFROM rental\nGROUP BY shop_id;` },
    path: [
      { from: "case", text: "Prendi le righe del negozio 1 e leggi la colonna `rider_id` ad alta voce." },
      { from: "distinti", quote: "Che il valore sia sempre lo stesso non gli interessa", text: "`COUNT(rider_id)` che cosa sta contando davvero?" },
      { from: "so", text: "`DISTINCT` si può scrivere in due posti. Quale toglie i doppioni **dentro** il gruppo?" },
    ],
    solution: { text: `Il negozio 1 ha quattro noleggi e due persone. \`COUNT(rider_id)\` si legge «conta i clienti», e invece conta le righe che hanno un cliente.

Nota anche che le persone **non si possono sommare**: 2 + 2 + 1 fa 5, ma il cliente 1 va in due negozi, e in tutto sono 4.` },
    traps: [
      { try: `SELECT DISTINCT shop_id, COUNT(rider_id) riders FROM rental GROUP BY shop_id;`, shown: "SELECT DISTINCT …", say: "Toglie le righe uguali del **risultato**, che dopo un `GROUP BY` sono già tutte diverse. Non cambia niente." },
      { try: `SELECT shop_id, COUNT(*) riders FROM rental GROUP BY shop_id, rider_id;`, shown: "GROUP BY shop_id, rider_id", say: "Adesso c'è una riga per persona, con quanti noleggi ha fatto." },
    ],
    twin: {
      open: `La banca: per ogni prodotto, quanti **clienti diversi** ce l'hanno. Qualcuno ha contato i conti.`, ask: `Correggi la query.`,
      work: { type: "sql", db: ACC, others: [ACC_B], tones: INK, show: ["account"], rows: 5, start: `SELECT open_branch_id, COUNT(cust_id) customers\nFROM account\nGROUP BY open_branch_id;`, want: `SELECT product_cd, COUNT(DISTINCT cust_id) customers\nFROM account\nGROUP BY product_cd;` },
      solution: "Qui le cose da sistemare erano due: anche la colonna di `group by`, che era la filiale. Sul primo gruppo di dati `count(cust_id)` per prodotto darebbe gli stessi numeri, perché nessuno ha due conti uguali. Sul secondo no.",
    },
  },
  {
    id: "incasso-gonfiato", part: "Sistema", title: "Volta ha incassato il triplo", minutes: 7, trains: ["funzioni", "mucchi"],
    fresh: "Il capitolo raggruppa sempre una tabella sola. Qui c'è un join di troppo, e le righe si moltiplicano prima della somma.",
    open: `L'incasso di ogni bici. Volta ha fatto due noleggi, 70 e 35 euro. Il report dice **315**, e Bernina non c'è proprio. La query l'ha presa qualcuno da un altro report, dove servivano anche le riparazioni.`,
    ask: `Correggi la query: modello e incasso, per ogni bici noleggiata.`,
    work: { type: "sql", db: JOINED, others: [JOINED_B], tones: INK, show: ["bike", "rental", "repair"], rows: 8, start: `SELECT b.model, SUM(t.paid) total\nFROM bike b INNER JOIN rental t\n  ON t.bike_id = b.bike_id\nINNER JOIN repair r\n  ON r.bike_id = b.bike_id\nGROUP BY b.model;`, want: `SELECT b.model, SUM(t.paid) total\nFROM bike b INNER JOIN rental t\n  ON t.bike_id = b.bike_id\nGROUP BY b.model;` },
    path: [
      { from: "case", text: "105 euro sono diventati 315. Per quanto è stato moltiplicato? E quante riparazioni ha Volta?" },
      { from: "case", text: "Togli `GROUP BY` e `SUM`, e lascia `SELECT b.model, t.rental_id, t.paid`. Quante volte esce il noleggio 1?" },
      { from: "mucchi", quote: "Le cedole ci sono ancora", text: "Dopo il `group by` le righe doppie non si vedono più. Vanno cercate **prima**." },
      { from: "so", text: "Nel risultato c'è qualcosa che viene da `repair`?" },
    ],
    solution: { text: `Ogni noleggio di Volta incontra tre riparazioni, ed esce tre volte. Bernina non ne ha nessuna, e l'inner join la perde. La tabella non serviva: si toglie.

È l'errore più caro di questo capitolo, perché il numero sembra solo un po' alto. Prima di ogni \`SUM\` su un join, chiediti: **la riga che sto sommando può uscire più di una volta?**`, scene: "gonfiato", title: "Gli scontrini fotocopiati", caption: "Sotto ogni bici, gli scontrini che arrivano a `sum`. Il numero in alto è `rental_id`." },
    traps: [
      { try: `SELECT b.model, SUM(DISTINCT t.paid) total FROM bike b INNER JOIN rental t ON t.bike_id = b.bike_id INNER JOIN repair r ON r.bike_id = b.bike_id GROUP BY b.model;`, shown: "SUM(DISTINCT t.paid)", say: "Volta torna a 105. Ma Bernina manca ancora, e due noleggi veri dello stesso importo diventerebbero uno." },
      { try: `SELECT b.model, SUM(t.paid) / 3 total FROM bike b INNER JOIN rental t ON t.bike_id = b.bike_id INNER JOIN repair r ON r.bike_id = b.bike_id GROUP BY b.model;`, shown: "SUM(t.paid) / 3", say: "Giusto per Volta, che ha tre riparazioni. Per le altre bici no." },
    ],
    twin: {
      open: `Il saldo di ogni filiale. Woburn (la 2) ha due conti, 1.057 e 2.258 dollari, e il report ne mostra quasi **diecimila**.`, ask: `Correggi la query.`,
      work: { type: "sql", db: STAFF, others: [STAFF_B], tones: INK, show: ["account", "employee"], rows: 7, start: `SELECT a.open_branch_id, SUM(a.avail_balance) total\nFROM account a INNER JOIN employee e\n  ON e.assigned_branch_id = a.open_branch_id\nGROUP BY a.open_branch_id;`, want: `SELECT open_branch_id, SUM(avail_balance) total\nFROM account\nGROUP BY open_branch_id;` },
      solution: "Woburn ha tre dipendenti: ogni conto usciva tre volte. E se servissero davvero il saldo **e** il numero di dipendenti? Con quello che sai finora servono due query. Nel capitolo 9 le metterai una dentro l'altra.",
    },
  },
];
