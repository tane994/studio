// Sistema: una query che si ferma, una che non dà niente, due che danno righe o numeri di troppo
import { CHIEFS, CHIEFS_B, ELECTRIC, ELECTRIC_B, FIXED, FIXED_B, IDLE, IDLE_B, INK, STAFF, STAFF_B, TELLERS, TELLERS_B, TWOVOLTA, TWOVOLTA_B, WORKSHOP, WORKSHOP_B } from "./data.js";
export const exercises = [
  {
    id: "seconda-volta", part: "Sistema", title: "Marta ha comprato un'altra Volta", minutes: 5, trains: ["scalare", "lista", "dentro"],
    fresh: "Nella teoria l'errore nasce cambiando la query. Qui la query è la stessa di ieri: sono cambiati i dati.",
    open: `Questa query dava i noleggi della bici Volta, e funzionava da due anni. Stamattina: \`more than one row returned by a subquery used as an expression\`. Nessuno l'ha toccata. Ieri però Marta ha registrato una bici nuova.`,
    ask: `Correggi la query: tutti i noleggi del modello Volta, con numero, giorno e incasso.`,
    work: { type: "sql", db: TWOVOLTA, others: [TWOVOLTA_B], tones: INK, show: ["bike", "rental"], rows: 6, start: `SELECT rental_id, day, paid\nFROM rental\nWHERE bike_id = (SELECT bike_id\n  FROM bike\n  WHERE model = 'Volta');`, want: `SELECT rental_id, day, paid\nFROM rental\nWHERE bike_id IN (SELECT bike_id\n  FROM bike\n  WHERE model = 'Volta');` },
    path: [
      { from: "dentro", quote: "eseguila da sola", text: "Prendi la parte fra parentesi e lanciala. Quante righe dà?" },
      { from: "scalare", quote: "solo se sei sicuro che torna una riga", text: "Il modello identifica una bici?" },
      { from: "so", text: "Hai una lista. Qual è l'operatore che chiede «ci sei, là dentro?»" },
    ],
    solution: { text: `Basta \`IN\` al posto di \`=\`. Se di Volta ce n'è una, dà quello che dava prima; se ce ne sono tre, le prende tutte.

La query era fragile dal primo giorno: \`model\` non è una chiave. **Dopo \`=\`** va bene una subquery che cerca per chiave, o che calcola un \`MAX\` o un \`COUNT\`. In tutti gli altri casi aspetta solo la seconda riga.` },
    traps: [
      { try: `SELECT rental_id, day, paid FROM rental WHERE bike_id = (SELECT bike_id FROM bike WHERE model = 'Volta' LIMIT 1);`, shown: "= (… LIMIT 1)", say: "L'errore sparisce, e con lui i noleggi della seconda Volta. Era meglio l'errore." },
      { try: `SELECT rental_id, day, paid FROM rental WHERE bike_id = (SELECT MAX(bike_id) FROM bike WHERE model = 'Volta');`, shown: "= (SELECT MAX(bike_id) …)", say: "Adesso guarda solo la bici più nuova." },
      { try: `SELECT rental_id, day, paid FROM rental WHERE bike_id = 3 OR bike_id = 9;`, shown: "bike_id = 3 OR bike_id = 9", say: "Oggi è giusta. Con altri dati, o con la terza Volta, no." },
    ],
    twin: {
      open: `La query del libro sui conti **non** aperti dal capo cassiere di Woburn, adattata ai cassieri. A Woburn, che è la filiale 2, ce ne sono due.`, ask: `Correggi la query: i conti non aperti da un cassiere (\`Teller\`) della filiale 2.`,
      work: { type: "sql", db: TELLERS, others: [TELLERS_B], tones: INK, show: ["employee", "account"], rows: 7, start: `SELECT account_id, open_emp_id\nFROM account\nWHERE open_emp_id <> (SELECT emp_id\n  FROM employee\n  WHERE title = 'Teller'\n    AND assigned_branch_id = 2);`, want: `SELECT account_id, open_emp_id\nFROM account\nWHERE open_emp_id NOT IN (SELECT emp_id\n  FROM employee\n  WHERE title = 'Teller'\n    AND assigned_branch_id = 2);` },
      traps: [{ try: `SELECT account_id, open_emp_id FROM account WHERE open_emp_id <> ANY (SELECT emp_id FROM employee WHERE title = 'Teller' AND assigned_branch_id = 2);`, shown: "<> ANY", say: "Diverso da **almeno uno** dei due: lo sono tutti, anche i cassieri stessi." }],
      solution: "`<> all` andava bene lo stesso. Un null qui non può arrivare: `emp_id` è la chiave primaria di `employee`.",
    },
  },
  {
    id: "nessuna-ferma", part: "Sistema", title: "«Nessuna bici è rimasta ferma»", minutes: 6, trains: ["null", "campanello", "dentro"],
    fresh: "La teoria mette il null in una lista scritta a mano. Qui bisogna sospettarlo, perché la query non dà nessun errore.",
    open: `Marta vuole vendere le bici **mai noleggiate**. La query non trova niente, e lei è contenta: «Quest'anno sono uscite tutte». Però la Grigna in vetrina ha ancora il cartellino del prezzo attaccato alla sella.`,
    ask: `Correggi la query: \`bike_id\` e \`model\` delle bici senza noleggi.`,
    work: { type: "sql", db: IDLE, others: [IDLE_B], tones: INK, show: ["bike", "rental"], rows: 7, start: `SELECT bike_id, model\nFROM bike\nWHERE bike_id NOT IN (SELECT bike_id\n  FROM rental);`, want: `SELECT b.bike_id, b.model\nFROM bike b\nWHERE NOT EXISTS (SELECT 1\n  FROM rental t\n  WHERE t.bike_id = b.bike_id);` },
    path: [
      { from: "dentro", quote: "eseguila da sola", text: "Guarda la lista che esce dalla subquery, riga per riga." },
      { from: "null", quote: "guarda se quella colonna può essere null", text: "Il noleggio 3 è solo un casco: nessuna bici. Che cosa c'è scritto?" },
      { from: "so", text: "Due rimedi: pulire la lista, oppure fare una domanda che del null non si accorge." },
    ],
    solution: { text: `\`NOT EXISTS\` cerca, per ogni bici, un noleggio con quel numero. Quello del casco non ha nessun numero, quindi non lo trova mai, e non disturba.

Va bene anche \`WHERE bike_id IS NOT NULL\` dentro la subquery. È più facile da dimenticare: funziona finché qualcuno non scrive la query da capo.` },
    traps: [
      { try: `SELECT DISTINCT b.bike_id, b.model FROM bike b INNER JOIN rental t ON t.bike_id <> b.bike_id;`, shown: "INNER JOIN … ON t.bike_id <> b.bike_id", say: "Per ogni bici c'è almeno un noleggio di un'**altra** bici: escono tutte." },
      { try: `SELECT b.bike_id, b.model FROM bike b WHERE NOT EXISTS (SELECT 1 FROM rental t);`, shown: "NOT EXISTS (SELECT 1 FROM rental t)", say: "Manca il legame con la bici. La domanda è diventata «non esiste nessun noleggio?»." },
      { try: `SELECT b.bike_id, b.model FROM bike b WHERE EXISTS (SELECT 1 FROM rental t WHERE t.bike_id = b.bike_id);`, shown: "EXISTS, senza NOT", say: "Queste sono quelle noleggiate." },
    ],
    twin: {
      open: `In banca: gli impiegati che **non sono il capo di nessuno**. Anche questa non dà niente.`, ask: `Correggi la query: numero e cognome.`,
      work: { type: "sql", db: CHIEFS, others: [CHIEFS_B], tones: INK, show: ["employee"], rows: 7, start: `SELECT emp_id, lname\nFROM employee\nWHERE emp_id NOT IN (SELECT superior_emp_id\n  FROM employee);`, want: `SELECT e.emp_id, e.lname\nFROM employee e\nWHERE NOT EXISTS (SELECT 1\n  FROM employee s\n  WHERE s.superior_emp_id = e.emp_id);` },
      traps: [{ try: `SELECT e.emp_id, e.lname FROM employee e WHERE NOT EXISTS (SELECT 1 FROM employee s WHERE s.emp_id = e.superior_emp_id);`, shown: "s.emp_id = e.superior_emp_id", say: "Colonne scambiate: hai cercato chi **non ha** un capo. Esce il presidente." }],
      solution: "La stessa tabella due volte, con due alias. Il null è quello del presidente, e c'è in ogni azienda: `not in` su questa colonna non può funzionare mai.",
    },
  },
  {
    id: "somma-gonfiata", part: "Sistema", title: "Soldi e persone, per filiale", minutes: 8, trains: ["cavalletti", "compiti"],
    fresh: "Negli esercizi del capitolo 8 questo problema restava senza una buona soluzione. Adesso ce l'hai.",
    open: `Per ogni filiale la direttrice vuole il **totale dei saldi** e il **numero di impiegati**. La query parte, e dà alla filiale 2 più di 13.000 dollari. Nei suoi tre conti ce ne sono 4.373,52. Mettere un \`distinct\` nella somma non basta: due conti hanno lo stesso saldo.`,
    ask: `Correggi la query: filiale, totale, numero di impiegati.`,
    work: { type: "sql", db: STAFF, others: [STAFF_B], tones: INK, show: ["account", "employee"], rows: 11, start: `SELECT a.open_branch_id,\n  SUM(a.avail_balance) total,\n  COUNT(DISTINCT e.emp_id) num\nFROM account a INNER JOIN employee e\n  ON e.assigned_branch_id = a.open_branch_id\nGROUP BY a.open_branch_id;`, want: `SELECT a.open_branch_id, a.total, e.num\nFROM\n  (SELECT open_branch_id, SUM(avail_balance) total\n   FROM account\n   GROUP BY open_branch_id) a\n  INNER JOIN\n  (SELECT assigned_branch_id, COUNT(*) num\n   FROM employee\n   GROUP BY assigned_branch_id) e\n  ON e.assigned_branch_id = a.open_branch_id;` },
    path: [
      { from: "case", text: "Scrivi le righe del join per la filiale 2: tre conti, tre impiegati. Quante sono?" },
      { from: "compiti", quote: "una subquery fa i totali", text: "I due totali vengono da due tabelle che fra loro non c'entrano. Quando conviene calcolarli?" },
      { from: "cavalletti", quote: "quindi può stare lì anche lei", text: "Costruisci una tabella con una riga per filiale e i soldi. Poi un'altra, con le persone." },
      { from: "so", text: "Se ognuna ha **una riga per filiale**, il join quante ne può dare?" },
    ],
    solution: { scene: "tavoli", title: "Un tavolo, o due", caption: "Gli stessi conti e gli stessi impiegati.", text: `Prima si conta, poi si unisce. Ogni subquery ha una riga per filiale, quindi il join non può moltiplicare niente.

Un'altra strada sono due subquery in \`SELECT\`, una per i soldi e una per le persone. Qui danno lo stesso risultato. Con quella strada una filiale senza impiegati uscirebbe con 0; con questo join sparirebbe.` },
    traps: [
      { try: `SELECT a.open_branch_id, SUM(DISTINCT a.avail_balance) total, COUNT(DISTINCT e.emp_id) num FROM account a INNER JOIN employee e ON e.assigned_branch_id = a.open_branch_id GROUP BY a.open_branch_id;`, shown: "SUM(DISTINCT avail_balance)", say: "Toglie le copie, ma anche il conto 5, che ha lo stesso saldo del conto 1. I saldi non sono conti." },
      { try: `SELECT a.open_branch_id, a.total, COUNT(*) num FROM (SELECT open_branch_id, SUM(avail_balance) total FROM account GROUP BY open_branch_id) a INNER JOIN employee e ON e.assigned_branch_id = a.open_branch_id GROUP BY a.open_branch_id;`, shown: "Una subquery sola, senza total in GROUP BY", say: "L'idea è giusta. Ma nella query esterna `total` è una colonna come le altre: se raggruppi, deve stare in `GROUP BY` anche lei." },
      { try: `SELECT a.open_branch_id, a.total, e.num FROM (SELECT open_branch_id, SUM(avail_balance) total FROM account GROUP BY open_branch_id) a INNER JOIN (SELECT assigned_branch_id, COUNT(*) num FROM employee GROUP BY assigned_branch_id) e ON e.num = a.open_branch_id;`, shown: "ON e.num = a.open_branch_id", say: "Due numeri si confrontano sempre, anche quando non c'entrano. Il join va fatto sulla filiale." },
    ],
    twin: {
      open: `Al noleggio: per ogni bici, quanto ha incassato e quante volte è stata riparata.`, ask: `Correggi la query: \`bike_id\`, incasso, riparazioni.`,
      work: { type: "sql", db: WORKSHOP, others: [WORKSHOP_B], tones: INK, show: ["rental", "repair"], rows: 11, start: `SELECT t.bike_id,\n  SUM(t.paid) total,\n  COUNT(*) repairs\nFROM rental t INNER JOIN repair r\n  ON r.bike_id = t.bike_id\nGROUP BY t.bike_id;`, want: `SELECT t.bike_id, t.total, r.repairs\nFROM\n  (SELECT bike_id, SUM(paid) total\n   FROM rental\n   GROUP BY bike_id) t\n  INNER JOIN\n  (SELECT bike_id, COUNT(*) repairs\n   FROM repair\n   GROUP BY bike_id) r\n  ON r.bike_id = t.bike_id;` },
      solution: "La Volta, bici 3, ha 105 euro e tre riparazioni. Prima ne aveva 315 e sei: sbagliati tutti e due i numeri, non solo la somma.",
    },
  },
  {
    id: "righe-senza-nome", part: "Sistema", title: "Righe senza nome", minutes: 7, trains: ["colonna"],
    fresh: "Il libro toglie le righe vuote avvolgendo la query. Qui puoi scegliere la strada, e una scorciatoia molto naturale non parte.",
    open: `Marta vuole l'incasso di ogni bici **elettrica**, con il nome del modello. Nel report compaiono anche due righe senza nome, con dei soldi accanto. Il filtro sul tipo c'è: è scritto nella query, e tutti lo vedono.`,
    ask: `Correggi la query: modello e incasso, solo delle elettriche.`,
    work: { type: "sql", db: ELECTRIC, others: [ELECTRIC_B], tones: INK, show: ["bike", "rental"], rows: 8, start: `SELECT\n  (SELECT b.model FROM bike b\n   WHERE b.bike_id = t.bike_id\n     AND b.kind = 'ebike') model,\n  SUM(t.paid) total\nFROM rental t\nGROUP BY t.bike_id;`, want: `SELECT b.model, SUM(t.paid) total\nFROM rental t INNER JOIN bike b\n  ON b.bike_id = t.bike_id\nWHERE b.kind = 'ebike'\nGROUP BY b.bike_id, b.model;` },
    path: [
      { from: "colonna", quote: "può solo lasciare vuoto il nome", text: "Che cosa succede a una bici da città in questa query, passo per passo?" },
      { from: "case", text: "La riga esiste perché c'è un gruppo di noleggi. Chi può toglierla?" },
      { from: "so", text: "Due strade: far entrare solo i noleggi giusti, oppure avvolgere tutto e togliere le righe vuote da fuori." },
    ],
    solution: { text: `Il filtro va dove si decidono **le righe**: nella \`WHERE\` della query esterna. Con il join il tipo della bici diventa una colonna che si può filtrare.

La strada del libro va altrettanto bene: \`SELECT model, total FROM (… la query di prima …) x WHERE model IS NOT NULL\`. Oppure, senza join, \`WHERE t.bike_id IN (SELECT bike_id FROM bike WHERE kind = 'ebike')\`.` },
    traps: [
      { try: `SELECT (SELECT b.model FROM bike b WHERE b.bike_id = t.bike_id AND b.kind = 'ebike') model, SUM(t.paid) total FROM rental t WHERE model IS NOT NULL GROUP BY t.bike_id;`, shown: "WHERE model IS NOT NULL", say: "La `WHERE` lavora prima della `SELECT`: il nome `model` non esiste ancora." },
      { try: `SELECT (SELECT b.model FROM bike b WHERE b.bike_id = t.bike_id) model, SUM(t.paid) total FROM rental t GROUP BY t.bike_id;`, shown: "Tolto il filtro", say: "Le righe adesso hanno un nome, ma ci sono anche le bici da città." },
    ],
    twin: {
      open: `Quante riparazioni ha avuto ogni bici elettrica. Stesso difetto.`, ask: `Correggi la query: modello e numero di riparazioni.`,
      work: { type: "sql", db: FIXED, others: [FIXED_B], tones: INK, show: ["bike", "repair"], rows: 8, start: `SELECT\n  (SELECT b.model FROM bike b\n   WHERE b.bike_id = r.bike_id\n     AND b.kind = 'ebike') model,\n  COUNT(*) num\nFROM repair r\nGROUP BY r.bike_id;`, want: `SELECT b.model, COUNT(*) num\nFROM repair r INNER JOIN bike b\n  ON b.bike_id = r.bike_id\nWHERE b.kind = 'ebike'\nGROUP BY b.bike_id, b.model;` },
      solution: "Quando in un report compare una riga con il nome vuoto, cerca una subquery nella `select` con dentro un filtro. Quasi sempre qualcuno pensava che togliesse la riga.",
    },
  },
];
