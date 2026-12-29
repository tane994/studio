// Scrivi, prima parte: i due esercizi del libro (il primo con un impiegato in più) e i fogli larghi
import { BRANCHES, BRANCHES_B, DESKS, DESKS_B, INK, KINDS, KINDS_B, OWNERS, OWNERS_B, SHOPS, SHOPS_B, SIZES, SIZES_B, STAFF, STAFF_B, inLine } from "./data.js";
const whens = (n) => ({ ok: (p, out, sql) => (sql.match(/\bwhen\b/gi) || []).length <= n, say: `Il risultato è giusto. Adesso accorcia: bastano ${n === 2 ? "due" : n} \`when\`.` });
const long = { ok: (p, out, sql) => /\bcase\s+when\b/i.test(sql), say: "Il risultato è giusto, ma questa è ancora la forma breve. Dopo `case` deve venire subito `when`." };
const PIV = (col, vals, f = "SUM", rest = " ELSE 0") => vals.map((v) => `${f}(CASE WHEN ${col} = ${v} THEN 1${rest} END)`).join(", ");
export const exercises = [
  {
    id: "meno-when", part: "Scrivi", title: "Sette when diventano due", minutes: 8, trains: ["breve", "ordine", "bivio"],
    fresh: "È l'esercizio 11-1 del libro. In più c'è Moss, con un titolo che nessuno aveva previsto.",
    open: `La direzione divide gli impiegati in due gruppi, e per farlo qualcuno ha scritto **un \`when\` per ogni titolo**. Funziona, ma è lungo, e due parole tornano di continuo: *President* e *Teller*. La forma breve sa fare solo uguaglianze. Quella con le condizioni sa fare molto di più.`,
    ask: `Riscrivi la query con le condizioni dopo \`when\`, e con **due** \`when\` soli. Il risultato non deve cambiare.`,
    work: { type: "sql", db: STAFF, others: [STAFF_B], tones: INK, show: ["employee"], rows: 8, start: `SELECT emp_id,\n  CASE title\n    WHEN 'President' THEN 'Management'\n    WHEN 'Vice President' THEN 'Management'\n    WHEN 'Treasurer' THEN 'Management'\n    WHEN 'Loan Manager' THEN 'Management'\n    WHEN 'Operations Manager' THEN 'Operations'\n    WHEN 'Head Teller' THEN 'Operations'\n    WHEN 'Teller' THEN 'Operations'\n    ELSE 'Unknown'\n  END gruppo\nFROM employee;`, want: `SELECT emp_id,\n  CASE\n    WHEN title LIKE '%President'\n      OR title IN ('Treasurer', 'Loan Manager')\n      THEN 'Management'\n    WHEN title LIKE '%Teller'\n      OR title = 'Operations Manager'\n      THEN 'Operations'\n    ELSE 'Unknown'\n  END gruppo\nFROM employee;`, rules: [long, whens(2)] },
    path: [
      { from: "breve", quote: "Con la forma breve non puoi scrivere", text: "Quali di quelle cose ti servono per dire «finisce con *President*»?" },
      { from: "so", text: "Parti dai valori: `'Management'` e `'Operations'` sono due. Un `when` per ognuno, con tutte le sue condizioni unite da `OR`." },
      { from: "case", text: "Attenzione ai due *Manager*: finiscono nello stesso modo, ma non nello stesso gruppo." },
    ],
    solution: { text: `Un \`when\` per ogni **risposta**, non per ogni titolo. \`LIKE '%President'\` prende il presidente e la vice, \`LIKE '%Teller'\` i due tipi di cassiere.

Accorciare ha un prezzo. Se domani arriva un *Night Teller* finisce in Operations da solo: comodo, se è quello che vuoi. Con l'elenco esplicito sarebbe uscito \`Unknown\`, e te ne saresti accorto.` },
    traps: [
      { try: `SELECT emp_id, CASE WHEN title LIKE '%President' OR title LIKE '%Manager' OR title = 'Treasurer' THEN 'Management' WHEN title LIKE '%Teller' THEN 'Operations' ELSE 'Unknown' END gruppo FROM employee;`, shown: "LIKE '%Manager'", say: "Hawthorne è *Operations Manager*, e adesso risulta fra i dirigenti." },
      { try: `SELECT emp_id, CASE WHEN title LIKE '%President' OR title IN ('Treasurer', 'Loan Manager') THEN 'Management' ELSE 'Operations' END gruppo FROM employee;`, shown: "Un when solo, il resto Operations", say: "Più corto ancora, ma Moss è un *Auditor*. Doveva uscire `Unknown`." },
      { try: `SELECT emp_id, CASE WHEN title LIKE '%President' THEN 'Management' WHEN title = 'Treasurer' THEN 'Management' WHEN title = 'Loan Manager' THEN 'Management' WHEN title LIKE '%Teller' THEN 'Operations' WHEN title = 'Operations Manager' THEN 'Operations' ELSE 'Unknown' END gruppo FROM employee;`, shown: "Cinque when", say: "Il risultato è giusto. I `when` che danno lo stesso valore si possono ancora unire con `OR`." },
      { try: `SELECT emp_id, CASE title WHEN 'President' THEN 'Management' WHEN 'Vice President' THEN 'Management' WHEN 'Treasurer' THEN 'Management' WHEN 'Loan Manager' THEN 'Management' WHEN 'Operations Manager' THEN 'Operations' WHEN 'Head Teller' THEN 'Operations' WHEN 'Teller' THEN 'Operations' ELSE 'Unknown' END gruppo FROM employee;`, shown: "La query di partenza", say: "È quella che c'era. Dopo `case` non ci va più `title`." },
    ],
    twin: {
      open: `Le bici di Marta per terreno. Anche qui un \`when\` per tipo.`, ask: `Riscrivi la query con le condizioni dopo \`when\`, e con due \`when\` soli.`,
      work: { type: "sql", db: KINDS, others: [KINDS_B], tones: INK, show: ["bike"], rows: 7, start: `SELECT model,\n  CASE kind\n    WHEN 'city' THEN 'asfalto'\n    WHEN 'road' THEN 'asfalto'\n    WHEN 'tandem' THEN 'asfalto'\n    WHEN 'mtb' THEN 'sterrato'\n    WHEN 'enduro' THEN 'sterrato'\n    ELSE 'dipende'\n  END terreno\nFROM bike;`, want: `SELECT model,\n  CASE\n    WHEN kind IN ('city', 'road', 'tandem') THEN 'asfalto'\n    WHEN kind IN ('mtb', 'enduro') THEN 'sterrato'\n    ELSE 'dipende'\n  END terreno\nFROM bike;`, rules: [long, whens(2)] },
      traps: [
        { try: `SELECT model, CASE WHEN kind = 'city' THEN 'asfalto' WHEN kind = 'road' THEN 'asfalto' WHEN kind = 'tandem' THEN 'asfalto' WHEN kind IN ('mtb', 'enduro') THEN 'sterrato' ELSE 'dipende' END terreno FROM bike;`, shown: "Quattro when", say: "Tre danno `'asfalto'`: diventano uno con `IN`." },
        { try: `SELECT model, CASE kind WHEN 'city' THEN 'asfalto' WHEN 'road' THEN 'asfalto' WHEN 'tandem' THEN 'asfalto' WHEN 'mtb' THEN 'sterrato' WHEN 'enduro' THEN 'sterrato' ELSE 'dipende' END terreno FROM bike;`, shown: "La forma breve", say: "Quella di partenza. `IN` funziona solo dentro una condizione." },
      ],
      solution: "Qui non c'è un pezzo di parola in comune, e `LIKE` non aiuta. `IN` sì.",
    },
  },
  {
    id: "quattro-filiali", part: "Scrivi", title: "Quattro righe da mettere in fila", minutes: 7, trains: ["colonne", "contare"],
    fresh: "È l'esercizio 11-2 del libro, su sette conti: qui la filiale 4 non ne ha nessuno, e deve vedersi.",
    open: `Con \`GROUP BY open_branch_id\` escono tre righe: filiale 1, filiale 2, filiale 3. La direttrice vuole **una riga sola con quattro colonne**: \`branch_1\`, \`branch_2\`, \`branch_3\`, \`branch_4\`. In quel momento la 4 non ha conti, e nel foglio ci deve essere lo stesso.`,
    ask: `Scrivi la query: una riga, quattro colonne nell'ordine delle filiali.`,
    work: { type: "sql", db: BRANCHES, others: [BRANCHES_B], tones: INK, show: ["account"], rows: 7, start: `SELECT open_branch_id, COUNT(*)\nFROM account\nGROUP BY open_branch_id;`, want: `SELECT\n  SUM(CASE WHEN open_branch_id = 1 THEN 1 ELSE 0 END) branch_1,\n  SUM(CASE WHEN open_branch_id = 2 THEN 1 ELSE 0 END) branch_2,\n  SUM(CASE WHEN open_branch_id = 3 THEN 1 ELSE 0 END) branch_3,\n  SUM(CASE WHEN open_branch_id = 4 THEN 1 ELSE 0 END) branch_4\nFROM account;`, rules: [inLine(["2 4 1 0"], "I numeri sono giusti, ma non nell'ordine delle filiali: prima la 1, poi la 2, la 3 e la 4.")] },
    path: [
      { from: "colonne", quote: "Sommare degli uno è un modo di contare", text: "Scrivi una colonna sola, quella della filiale 1. Che valore dà il conto 1, che è della filiale 2?" },
      { from: "so", text: "Le altre tre sono la stessa riga con un numero diverso. E il `GROUP BY`, serve ancora?" },
      { from: "case", text: "Controlla la filiale 4. Se esce un vuoto invece di zero, guarda che cosa sommi." },
    ],
    solution: { text: `2, 4, 1, 0. Senza \`GROUP BY\`, perché la riga è una. La filiale 4 compare perché **la colonna l'hai scritta tu**, non perché ci siano dei dati.

Con tutti i 24 conti del libro la stessa query dà 8, 7, 3 e 6.`, scene: "fili", title: "Un filo per filiale", caption: "Cambia la funzione e guarda che cosa succede se con `count` lasci `else 0`." },
    traps: [
      { try: `SELECT ${PIV("open_branch_id", [1, 2, 3, 4], "COUNT")} FROM account;`, shown: "COUNT(CASE … ELSE 0 END)", say: "7, 7, 7, 7. Per `count` uno zero è un valore come un altro." },
      { try: `SELECT ${PIV("open_branch_id", [1, 2, 3, 4], "SUM", "")} FROM account;`, shown: "SUM senza ELSE", say: "Quasi. La filiale 4 è vuota invece di zero: tutti `null`, e la somma di niente è `null`." },
      { try: `SELECT ${PIV("open_branch_id", [1, 2, 3, 4])} FROM account GROUP BY open_branch_id;`, shown: "Con il GROUP BY rimasto", say: "Tre righe piene di zeri: ogni gruppo ha contato solo sé stesso." },
      { try: `SELECT ${PIV("open_branch_id", [2, 1, 3, 4])} FROM account;`, shown: "Prima la filiale 2", say: "La prima colonna deve essere la filiale 1." },
    ],
    twin: {
      open: `Marta: quante bici per ogni taglia, su una riga. Le colonne sono \`S\`, \`M\`, \`L\`, \`XL\`, in quest'ordine.`, ask: `Scrivi la query: una riga, quattro colonne.`,
      work: { type: "sql", db: SIZES, others: [SIZES_B], tones: INK, show: ["bike"], rows: 6, want: `SELECT\n  COUNT(CASE WHEN size = 'S' THEN 1 END) s,\n  COUNT(CASE WHEN size = 'M' THEN 1 END) m,\n  COUNT(CASE WHEN size = 'L' THEN 1 END) l,\n  COUNT(CASE WHEN size = 'XL' THEN 1 END) xl\nFROM bike;`, rules: [inLine(["2 2 1 1"], "L'ordine delle colonne è `S`, `M`, `L`, `XL`.")] },
      traps: [{ try: `SELECT ${PIV("size", ["'XL'", "'L'", "'M'", "'S'"])} FROM bike;`, shown: "Dalla XL alla S", say: "I numeri ci sono tutti, al contrario." }],
      solution: "La versione con `COUNT` senza `else` ha un vantaggio: dove non c'è niente dà zero, non `null`.",
    },
  },
  {
    id: "negozi-tipi", part: "Scrivi", title: "Righe per negozio, colonne per tipo", minutes: 7, trains: ["colonne"],
    fresh: "La teoria lo accenna in due righe, senza mostrarlo: group by e case insieme.",
    open: `Marta deve spostare qualche bici da un negozio all'altro, e vuole una tabellina da tenere in mano: **una riga per negozio**, e tre colonne con il numero di bici \`city\`, \`mtb\` ed \`ebike\`. A Como di elettriche non ce n'è nemmeno una, ed è proprio quello che vuole vedere.`,
    ask: `Scrivi la query: \`shop\`, poi \`city\`, \`mtb\`, \`ebike\`, in quest'ordine.`,
    work: { type: "sql", db: SHOPS, others: [SHOPS_B], tones: INK, show: ["bike"], rows: 8, want: `SELECT shop,\n  SUM(CASE WHEN kind = 'city' THEN 1 ELSE 0 END) city,\n  SUM(CASE WHEN kind = 'mtb' THEN 1 ELSE 0 END) mtb,\n  SUM(CASE WHEN kind = 'ebike' THEN 1 ELSE 0 END) ebike\nFROM bike\nGROUP BY shop;`, rules: [inLine(["Lecco 1 2 3"], "Le colonne vanno in quest'ordine: `city`, `mtb`, `ebike`.")] },
    path: [
      { from: "colonne", quote: "Il group by decide le righe, i case le colonne", text: "Quante righe vuole Marta? Che cosa scrivi in `GROUP BY`?" },
      { from: "case", text: "Se aggiungi `kind` al `GROUP BY`, quante righe escono per Lecco?" },
      { from: "so", text: "Ogni colonna guarda tutte le bici del negozio, e dice sì solo alle sue. Scrivine una e copiala." },
    ],
    solution: { text: `Il negozio è nel \`GROUP BY\`, il tipo è nei \`case\`. Lo stesso conteggio con \`GROUP BY shop, kind\` dà una riga per coppia: i numeri sono gli stessi, ma lo zero di Como **non c'è**, perché quella coppia non esiste.` },
    traps: [
      { try: `SELECT shop, ${PIV("kind", ["'city'", "'mtb'", "'ebike'"])} FROM bike GROUP BY shop, kind;`, shown: "GROUP BY shop, kind", say: "Una riga per ogni coppia, quasi tutta zeri. Il tipo ormai è nelle colonne: nel `GROUP BY` non ci va." },
      { try: `SELECT shop, kind, COUNT(*) FROM bike GROUP BY shop, kind;`, shown: "Senza case", say: "I numeri ci sono, uno sotto l'altro. E di Como non si vede che le elettriche mancano." },
      { try: `SELECT shop, ${PIV("kind", ["'ebike'", "'mtb'", "'city'"])} FROM bike GROUP BY shop;`, shown: "Prima ebike", say: "Le colonne sono al contrario." },
    ],
    twin: {
      open: `In banca: per ogni filiale quanti \`CHK\` e quanti \`SAV\`.`, ask: `Scrivi la query: \`open_branch_id\`, numero di \`CHK\`, numero di \`SAV\`.`,
      work: { type: "sql", db: BRANCHES, others: [BRANCHES_B], tones: INK, show: ["account"], rows: 7, want: `SELECT open_branch_id,\n  SUM(CASE WHEN product_cd = 'CHK' THEN 1 ELSE 0 END) chk,\n  SUM(CASE WHEN product_cd = 'SAV' THEN 1 ELSE 0 END) sav\nFROM account\nGROUP BY open_branch_id;`, rules: [inLine(["2 3 1"], "Prima la filiale, poi i `CHK`, poi i `SAV`.")] },
      traps: [{ try: `SELECT open_branch_id, ${PIV("product_cd", ["'SAV'", "'CHK'"])} FROM account GROUP BY open_branch_id;`, shown: "Prima i SAV", say: "I due conteggi sono scambiati." }],
      solution: "Per il terzo prodotto basta una riga in più nella `SELECT`. Il `GROUP BY` non si tocca.",
    },
  },
  {
    id: "un-nome-solo", part: "Scrivi", title: "Persone e associazioni, un nome solo", minutes: 8, trains: ["bivio", "cassetti", "nessuno"],
    fresh: "Nella teoria ogni cliente è di un tipo o dell'altro. Qui ce n'è uno di un tipo che non esiste.",
    open: `Marta noleggia a persone, \`P\`, e ad associazioni, \`A\`. I cognomi stanno in \`rider\`, i nomi in \`firm\`. Poi c'è il cliente 4: tipo \`X\`, un errore di qualche anno fa che nessuno ha mai sistemato. **Deve comparire**, con scritto \`da controllare\`.`,
    ask: `Scrivi la query: \`client_id\` e il nome, una riga per cliente.`,
    work: { type: "sql", db: DESKS, others: [DESKS_B], tones: INK, show: ["client", "rider", "firm"], rows: 6, want: `SELECT c.client_id,\n  CASE c.type_cd\n    WHEN 'P' THEN\n      (SELECT r.lname FROM rider r\n       WHERE r.client_id = c.client_id)\n    WHEN 'A' THEN\n      (SELECT f.name FROM firm f\n       WHERE f.client_id = c.client_id)\n    ELSE 'da controllare'\n  END name\nFROM client c;` },
    path: [
      { from: "bivio", quote: "Sceglie che cosa scrivere", text: "Decidi quale colonna guarda il `case`, e quali sono le tre risposte." },
      { from: "cassetti", quote: "Dopo then però può esserci qualsiasi espressione", text: "Per una persona: quale subquery ti dà il suo cognome, e solo il suo?" },
      { from: "so", text: "Vanno bene anche due join, se nessun cliente si perde. Con `INNER JOIN` chi resterebbe?" },
    ],
    solution: { text: `Il \`case\` sceglie il cassetto, la subquery prende il foglio. L'\`else\` raccoglie il cliente 4.

Con due \`LEFT JOIN\` viene lo stesso, e su tabelle grandi può essere anche più veloce. L'importante è che \`client\` resti intera.` },
    traps: [
      { try: `SELECT c.client_id, CASE c.type_cd WHEN 'P' THEN r.lname WHEN 'A' THEN f.name ELSE 'da controllare' END name FROM client c INNER JOIN rider r ON r.client_id = c.client_id INNER JOIN firm f ON f.client_id = c.client_id;`, shown: "Due INNER JOIN", say: "Zero righe: nessuno è insieme persona e associazione." },
      { try: `SELECT c.client_id, CASE WHEN c.type_cd = 'P' THEN (SELECT r.lname FROM rider r WHERE r.client_id = c.client_id) ELSE (SELECT f.name FROM firm f WHERE f.client_id = c.client_id) END name FROM client c;`, shown: "ELSE per le associazioni", say: "Il cliente 4 è finito fra le associazioni, che non lo conoscono: casella vuota." },
      { try: `SELECT r.client_id, r.lname FROM rider r UNION ALL SELECT f.client_id, f.name FROM firm f;`, shown: "UNION ALL delle due tabelle", say: "I nomi ci sono, ma il cliente 4 non sta in nessuna delle due tabelle." },
    ],
    twin: {
      open: `La stessa cosa in banca: \`I\` per le persone, \`B\` per le aziende. Qui però il tipo sbagliato non c'è, e la query deve reggere **anche se domani arrivasse**.`, ask: `Scrivi la query: \`cust_id\` e il nome. Per un tipo sconosciuto, \`Unknown\`.`,
      work: { type: "sql", db: OWNERS, others: [OWNERS_B], tones: INK, show: ["customer", "individual", "business"], rows: 5, want: `SELECT c.cust_id,\n  CASE\n    WHEN c.cust_type_cd = 'I' THEN i.lname\n    WHEN c.cust_type_cd = 'B' THEN b.name\n    ELSE 'Unknown'\n  END name\nFROM customer c\n  LEFT JOIN individual i ON i.cust_id = c.cust_id\n  LEFT JOIN business b ON b.cust_id = c.cust_id;` },
      solution: "Sui dati di oggi l'`else` non serve a nessuno, e infatti la dimenticanza non si vede. Il giudice ha provato la tua query con un cliente di tipo `X`.",
    },
  },
];
