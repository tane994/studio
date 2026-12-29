// Scrivi, seconda parte: soldi, sì e no, fasce, ordine. E una regola da discutere
import { FLEET, FLEET_B, HAVES, HAVES_B, INK, LEDGER, LEDGER_B, SEEN, SEEN_B, SIZES, SIZES_B, TILL, TILL_B, TIMES, TIMES_B, inLine } from "./data.js";
const S = "CASE type_cd WHEN 'OUT' THEN -1 ELSE 1 END";
export const exercises = [
  {
    id: "due-casse", part: "Scrivi", title: "I soldi in cassa il 10 agosto", minutes: 9, trains: ["segno", "ordine"],
    fresh: "Come il conto del libro, ma con due negozi, e con un'uscita che deve ancora partire.",
    open: `La cassa dei due negozi. Gli importi sono tutti positivi: \`IN\` entra, \`OUT\` esce. \`avail_date\` è il giorno in cui i soldi si muovono davvero. Oggi è il **10 agosto 2026**, e Marta vuole due numeri: quanto c'è **contando tutto**, e quanto c'è **contando solo quello che si è già mosso**, oggi compreso.`,
    ask: `Scrivi la query: \`shop\`, il totale di tutto, il totale già mosso.`,
    work: { type: "sql", db: TILL, others: [TILL_B], tones: INK, show: ["movement"], rows: 6, want: `SELECT shop,\n  SUM(amount * CASE type_cd WHEN 'OUT' THEN -1 ELSE 1 END) tutto,\n  SUM(CASE\n        WHEN avail_date > DATE '2026-08-10' THEN 0\n        WHEN type_cd = 'OUT' THEN amount * -1\n        ELSE amount\n      END) mosso\nFROM movement\nGROUP BY shop;`, rules: [inLine(["Lecco 420 220"], "Prima il totale di tutto, poi quello già mosso.")] },
    path: [
      { from: "segno", quote: "Per il contabile basta girare il segno", text: "Scrivi il primo totale da solo, e controlla Lecco: 300 meno 80 più 200." },
      { from: "segno", quote: "se la data è nel futuro, zero", text: "Nel secondo totale, quali movimenti valgono zero il 10 agosto?" },
      { from: "so", text: "L'uscita di Como è del 14. Sono vere due condizioni insieme: quale deve essere scritta prima?" },
    ],
    solution: { text: `Lecco 420 e 220, Como 100 e 150. A Como i soldi già mossi sono **più** del totale: i 50 da pagare sono ancora lì. Marta li può contare oggi, ma non li può spendere.

La data va controllata per prima. Un movimento futuro vale zero, che sia un'entrata o un'uscita.` },
    traps: [
      { try: `SELECT shop, SUM(amount * ${S}) tutto, SUM(CASE WHEN type_cd = 'OUT' THEN amount * -1 WHEN avail_date > DATE '2026-08-10' THEN 0 ELSE amount END) mosso FROM movement GROUP BY shop;`, shown: "Prima OUT, poi la data", say: "L'uscita del 14 viene tolta subito, prima che qualcuno guardi la data. Como dà 100 invece di 150." },
      { try: `SELECT shop, SUM(amount * ${S}) tutto, SUM(CASE WHEN avail_date >= DATE '2026-08-10' THEN 0 ELSE amount * ${S} END) mosso FROM movement GROUP BY shop;`, shown: "avail_date >= '2026-08-10'", say: "Oggi è compreso: i 150 di Como sono arrivati proprio il 10." },
      { try: `SELECT shop, SUM(amount * ${S}) tutto, SUM(amount * ${S}) mosso FROM movement WHERE avail_date <= DATE '2026-08-10' GROUP BY shop;`, shown: "La data in WHERE", say: "Il filtro vale per tutta la query, e anche il primo totale ha perso i movimenti futuri." },
      { try: `SELECT shop, SUM(CASE WHEN avail_date > DATE '2026-08-10' THEN 0 ELSE amount * ${S} END) mosso, SUM(amount * ${S}) tutto FROM movement GROUP BY shop;`, shown: "Le colonne scambiate", say: "Prima il totale di tutto." },
    ],
    twin: {
      open: `La query del capitolo 9, finalmente intera. In \`txn\` ci sono i movimenti: \`CDT\` entra, \`DBT\` esce. Il saldo scritto in \`account\` dovrebbe essere la loro somma. **Per un conto non lo è.**`, ask: `Scrivi la query: \`account_id\` e \`avail_balance\` dei conti che non tornano.`,
      work: { type: "sql", db: LEDGER, others: [LEDGER_B], tones: INK, show: ["account", "txn"], rows: 5, want: `SELECT a.account_id, a.avail_balance\nFROM account a\nWHERE a.avail_balance <>\n  (SELECT SUM(t.amount *\n     CASE t.txn_type_cd WHEN 'DBT' THEN -1 ELSE 1 END)\n   FROM txn t\n   WHERE t.account_id = a.account_id);` },
      traps: [{ try: `SELECT a.account_id, a.avail_balance FROM account a WHERE a.avail_balance <> (SELECT SUM(t.amount) FROM txn t WHERE t.account_id = a.account_id);`, shown: "SUM(amount) senza segno", say: "Così le uscite si sommano alle entrate, e risulta sbagliato anche il conto 1." }],
      solution: "Il conto 2: 600 meno 50 fa 550, e nel saldo c'è scritto 500. Il `case` sta nella somma, la somma in una subquery, e la subquery in un confronto.",
    },
  },
  {
    id: "due-spie", part: "Scrivi", title: "Uscita ad agosto? Riparata?", minutes: 7, trains: ["esiste"],
    fresh: "Le due domande della teoria guardano la stessa tabella. Queste ne guardano due, e una ha anche una data.",
    open: `Prima di mettere via le bici per l'inverno Marta vuole un foglio con **tutte le bici** e due risposte: è uscita ad agosto, cioè **dal 1° al 31**? È mai stata riparata? Le basta \`Y\` o \`N\`. Volta è uscita due volte ad agosto ed è stata riparata due volte: sul foglio deve esserci una volta sola.`,
    ask: `Scrivi la query: \`model\`, uscita ad agosto (\`Y\`/\`N\`), riparata (\`Y\`/\`N\`).`,
    work: { type: "sql", db: SEEN, others: [SEEN_B], tones: INK, show: ["bike", "rental", "repair"], rows: 6, want: `SELECT b.model,\n  CASE WHEN EXISTS\n    (SELECT 1 FROM rental t WHERE t.bike_id = b.bike_id\n     AND t.day BETWEEN '2026-08-01' AND '2026-08-31')\n    THEN 'Y' ELSE 'N' END agosto,\n  CASE WHEN EXISTS\n    (SELECT 1 FROM repair r WHERE r.bike_id = b.bike_id)\n    THEN 'Y' ELSE 'N' END riparata\nFROM bike b;`, rules: [inLine(["Lario Y N", "Bernina N Y"], "Le due risposte sono scambiate: prima agosto, poi la riparazione.")] },
    path: [
      { from: "esiste", quote: "quindi può stare anche dopo", text: "Scrivi prima una domanda sola, quella sulle riparazioni." },
      { from: "case", text: "Bernina è uscita solo a luglio. Dove va scritta la data, perché la risposta sia `N` e la bici resti sul foglio?" },
      { from: "so", text: "La seconda domanda non ha bisogno della prima. Copia la colonna, e cambia la tabella." },
    ],
    solution: { text: `Due colonne indipendenti, ognuna con la sua subquery. La data sta **dentro** \`exists\`: sceglie i noleggi, non le bici.

Con due \`LEFT JOIN\` Volta uscirebbe più volte, perché ogni suo noleggio si combina con ogni sua riparazione.` },
    traps: [
      { try: `SELECT b.model, CASE WHEN EXISTS (SELECT 1 FROM rental t WHERE t.bike_id = b.bike_id) THEN 'Y' ELSE 'N' END, CASE WHEN EXISTS (SELECT 1 FROM repair r WHERE r.bike_id = b.bike_id) THEN 'Y' ELSE 'N' END FROM bike b;`, shown: "Senza la data", say: "Bernina è uscita, ma a luglio." },
      { try: `SELECT b.model, CASE WHEN EXISTS (SELECT 1 FROM rental t WHERE t.day >= '2026-08-01') THEN 'Y' ELSE 'N' END, CASE WHEN EXISTS (SELECT 1 FROM repair r WHERE r.bike_id = b.bike_id) THEN 'Y' ELSE 'N' END FROM bike b;`, shown: "Senza t.bike_id = b.bike_id", say: "Hai chiesto se ad agosto è uscita **una bici qualsiasi**. La risposta è `Y` per tutte, anche per Grigna." },
      { try: `SELECT b.model, CASE WHEN t.rental_id IS NULL THEN 'N' ELSE 'Y' END, CASE WHEN r.repair_id IS NULL THEN 'N' ELSE 'Y' END FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id AND t.day BETWEEN '2026-08-01' AND '2026-08-31' LEFT JOIN repair r ON r.bike_id = b.bike_id;`, shown: "Due LEFT JOIN", say: "Le risposte sono giuste, ma Volta c'è quattro volte: due noleggi per due riparazioni." },
      { try: `SELECT b.model, CASE WHEN EXISTS (SELECT 1 FROM repair r WHERE r.bike_id = b.bike_id) THEN 'Y' ELSE 'N' END, CASE WHEN EXISTS (SELECT 1 FROM rental t WHERE t.bike_id = b.bike_id AND t.day BETWEEN '2026-08-01' AND '2026-08-31') THEN 'Y' ELSE 'N' END FROM bike b;`, shown: "Prima la riparazione", say: "Le due colonne vanno scambiate." },
    ],
    twin: {
      open: `La stessa cosa in banca, come nel libro: ha un conto corrente, \`CHK\`? Ha un libretto, \`SAV\`?`, ask: `Scrivi la query: \`cust_id\`, ha un \`CHK\` (\`Y\`/\`N\`), ha un \`SAV\` (\`Y\`/\`N\`).`,
      work: { type: "sql", db: HAVES, others: [HAVES_B], tones: INK, show: ["customer", "account"], rows: 6, want: `SELECT c.cust_id,\n  CASE WHEN EXISTS\n    (SELECT 1 FROM account a WHERE a.cust_id = c.cust_id\n     AND a.product_cd = 'CHK')\n    THEN 'Y' ELSE 'N' END has_checking,\n  CASE WHEN EXISTS\n    (SELECT 1 FROM account a WHERE a.cust_id = c.cust_id\n     AND a.product_cd = 'SAV')\n    THEN 'Y' ELSE 'N' END has_savings\nFROM customer c;`, rules: [inLine(["3 Y N", "8 N Y"], "Prima il conto corrente, poi il libretto.")] },
      traps: [{ try: `SELECT c.cust_id, CASE WHEN EXISTS (SELECT 1 FROM account a WHERE a.cust_id = c.cust_id AND a.product_cd = 'SAV') THEN 'Y' ELSE 'N' END, CASE WHEN EXISTS (SELECT 1 FROM account a WHERE a.cust_id = c.cust_id AND a.product_cd = 'CHK') THEN 'Y' ELSE 'N' END FROM customer c;`, shown: "Prima SAV", say: "Le due risposte sono al contrario." }],
      solution: "Il cliente 1 ha due libretti e una `Y` sola. Il cliente 7 ha solo un `CD`: due `N`, ma sul foglio c'è.",
    },
  },
  {
    id: "quanto-esce", part: "Scrivi", title: "Mai, una, due, spesso", minutes: 7, trains: ["fino"],
    fresh: "Le quattro mensole della teoria, senza la query davanti. E l'ultima parola la scegli tu dove metterla.",
    open: `Marta decide quali bici tenere. Il numero esatto dei noleggi le interessa poco: vuole una parola per bici. **\`mai\`**, **\`una\`**, **\`due\`**, e **\`spesso\`** da tre in su, che siano tre o trecento.`,
    ask: `Scrivi la query: \`model\` e la parola, per tutte le bici.`,
    work: { type: "sql", db: TIMES, others: [TIMES_B], tones: INK, show: ["bike", "rental"], rows: 7, want: `SELECT b.model,\n  CASE (SELECT COUNT(*) FROM rental t\n        WHERE t.bike_id = b.bike_id)\n    WHEN 0 THEN 'mai'\n    WHEN 1 THEN 'una'\n    WHEN 2 THEN 'due'\n    ELSE 'spesso'\n  END uscite\nFROM bike b;` },
    path: [
      { from: "fino", quote: "Il valore in cima è una subquery", text: "Scrivi prima la subquery da sola: quanti noleggi ha una bici?" },
      { from: "so", text: "Dei quattro casi, quale non si può scrivere con un'uguaglianza? Quello va in `else`." },
      { from: "case", text: "Due bici non sono mai uscite. Ci sono, nel risultato?" },
    ],
    solution: { text: `La subquery è scritta una volta, in cima, e i \`when\` sono semplici numeri. \`else\` qui non vuol dire «non lo so»: vuol dire **da tre in su**, perché un conteggio non può essere né negativo né \`null\`.

Va bene anche un \`LEFT JOIN\` con \`GROUP BY\`, se conti \`t.rental_id\` e non \`*\`.` },
    traps: [
      { try: `SELECT b.model, CASE COUNT(*) WHEN 0 THEN 'mai' WHEN 1 THEN 'una' WHEN 2 THEN 'due' ELSE 'spesso' END uscite FROM bike b INNER JOIN rental t ON t.bike_id = b.bike_id GROUP BY b.bike_id, b.model;`, shown: "INNER JOIN e GROUP BY", say: "Nessuna bici risulta `mai`: quelle ferme non ci sono proprio." },
      { try: `SELECT b.model, CASE COUNT(*) WHEN 0 THEN 'mai' WHEN 1 THEN 'una' WHEN 2 THEN 'due' ELSE 'spesso' END uscite FROM bike b LEFT JOIN rental t ON t.bike_id = b.bike_id GROUP BY b.bike_id, b.model;`, shown: "LEFT JOIN con COUNT(*)", say: "Le bici ferme risultano uscite `una` volta. Va contata una colonna di `rental`." },
      { try: `SELECT b.model, CASE (SELECT COUNT(*) FROM rental t WHERE t.bike_id = b.bike_id) WHEN 0 THEN 'mai' WHEN 1 THEN 'una' WHEN 2 THEN 'due' WHEN 3 THEN 'spesso' END uscite FROM bike b;`, shown: "WHEN 3 invece di ELSE", say: "Volta è uscita quattro volte: nessuna uguaglianza è vera, e resta un vuoto." },
    ],
    twin: {
      open: `La banca cerca a chi proporre un secondo conto: \`none\`, \`one\`, oppure \`more\` da due in su.`, ask: `Scrivi la query: \`cust_id\` e la parola, per tutti i clienti.`,
      work: { type: "sql", db: HAVES, others: [HAVES_B], tones: INK, show: ["customer", "account"], rows: 6, want: `SELECT c.cust_id,\n  CASE (SELECT COUNT(*) FROM account a\n        WHERE a.cust_id = c.cust_id)\n    WHEN 0 THEN 'none'\n    WHEN 1 THEN 'one'\n    ELSE 'more'\n  END num\nFROM customer c;` },
      solution: "Oggi nessun cliente è senza conti, ma la query è stata provata anche con uno che non ne ha. Le categorie si scrivono per tutti i casi possibili, non per quelli che vedi.",
    },
  },
  {
    id: "taglie", part: "Scrivi", title: "S, M, L, XL", minutes: 6, trains: ["posto"],
    fresh: "La teoria ordina gli impiegati per importanza. Qui l'alfabeto sbaglia in un modo che si vede in ogni negozio.",
    open: `Le bici in ordine di taglia, **dalla più piccola**. \`ORDER BY size\` mette prima la L, poi la M, poi la S: è l'alfabeto, e l'alfabeto non sa niente di taglie. A parità di taglia, in ordine di \`model\`.`,
    ask: `Scrivi la query: \`model\` e \`size\`, nell'ordine giusto.`,
    work: { type: "sql", db: SIZES, others: [SIZES_B], ordered: true, tones: INK, show: ["bike"], rows: 6, start: `SELECT model, size\nFROM bike\nORDER BY size, model;`, want: `SELECT model, size\nFROM bike\nORDER BY CASE size\n    WHEN 'S' THEN 1\n    WHEN 'M' THEN 2\n    WHEN 'L' THEN 3\n    ELSE 4\n  END, model;` },
    path: [
      { from: "posto", quote: "dà un numero a ogni titolo", text: "Quali numeri dai alle quattro taglie?" },
      { from: "so", text: "Il `case` prende il posto di `size` nell'`ORDER BY`. Che cosa resta dopo la virgola?" },
      { from: "case", text: "Il numero serve solo a ordinare. Deve comparire anche nel risultato?" },
    ],
    solution: { text: `Il \`case\` traduce la taglia in un numero, e il server ordina i numeri. Nel risultato il numero non si vede, perché non è nella \`SELECT\`.

Se le taglie servono in dieci query, conviene una tabellina \`size\`, \`position\` da unire con un join.` },
    traps: [
      { try: `SELECT model, size FROM bike ORDER BY size DESC, model;`, shown: "ORDER BY size DESC", say: "L'alfabeto al contrario: la XL davanti a tutte." },
      { try: `SELECT model, size FROM bike ORDER BY CASE size WHEN 'S' THEN 1 WHEN 'M' THEN 2 WHEN 'L' THEN 3 ELSE 4 END, model DESC;`, shown: "model DESC", say: "Le taglie sono giuste. Dentro ogni taglia i modelli vanno dalla A alla Z." },
      { try: `SELECT model, size FROM bike ORDER BY CASE size WHEN 'S' THEN 1 WHEN 'M' THEN 2 WHEN 'XL' THEN 3 ELSE 4 END, model;`, shown: "La L in ELSE, dopo la XL", say: "Hai lasciato la L per ultima, e così esce dopo la XL." },
    ],
    twin: {
      open: `Lo stesso \`case\` in un altro posto. Quante bici ci sono in ogni fascia: \`fino a 25\`, \`oltre 25\`, \`da decidere\` se il prezzo non c'è.`, ask: `Scrivi la query: la fascia e il numero di bici.`,
      work: { type: "sql", db: FLEET, others: [FLEET_B], tones: INK, show: ["bike"], rows: 6, want: `SELECT\n  CASE\n    WHEN price IS NULL THEN 'da decidere'\n    WHEN price <= 25 THEN 'fino a 25'\n    ELSE 'oltre 25'\n  END fascia,\n  COUNT(*) num\nFROM bike\nGROUP BY\n  CASE\n    WHEN price IS NULL THEN 'da decidere'\n    WHEN price <= 25 THEN 'fino a 25'\n    ELSE 'oltre 25'\n  END;` },
      traps: [{ try: `SELECT CASE WHEN price IS NULL THEN 'da decidere' WHEN price <= 25 THEN 'fino a 25' ELSE 'oltre 25' END fascia, COUNT(*) num FROM bike GROUP BY CASE WHEN price IS NULL THEN 'da decidere' WHEN price <= 25 THEN 'fino a 25' ELSE 'oltre 25' END, price;`, shown: "price nel GROUP BY", say: "Con il prezzo fra i gruppi torna una riga per bici." }],
      solution: "In PostgreSQL e in MySQL basta `GROUP BY fascia`, che evita di scrivere il `case` due volte.",
    },
  },
  {
    id: "sempre-zero", part: "Difendi", title: "Mettiamo zero dappertutto", minutes: 9, trains: ["contare", "zero", "null", "aggiorna"],
    fresh: "Finora ogni esercizio aveva il suo else. Qui qualcuno ne vuole uno uguale per tutti.",
    open: `Il collega di Marta è stanco dei buchi nei report. Propone una regola: «**In ogni \`case\` scriviamo \`ELSE 0\`**, e quando si divide, se sotto c'è zero mettiamo 1. Così non esce più un \`null\`, e non si ferma più niente».`,
    ask: `Rispondigli in poche righe: dove ha ragione, dove la regola fa danni, e che cosa faresti al posto suo.`,
    work: {
      type: "why",
      model: "Sull'idea di scrivere sempre un else sono d'accordo: chi non lo scrive si ritrova un null senza averlo deciso. Però il valore giusto cambia da un posto all'altro. In una somma zero va bene, perché non cambia il totale. In una media no: ogni zero entra nel conto e la abbassa. In un count è anche peggio, perché zero viene contato come uno. In un update else 0 azzera tutte le righe che non c'entrano: lì ci va la colonna stessa. Con la divisione, mettere 1 fa sparire l'errore ma inventa un numero: se il totale non c'è, meglio nullif e una casella vuota. Un null in un report a volte è la risposta giusta: vuol dire che non lo sappiamo. Al posto della regola farei una domanda: se nessuna condizione è vera, che cosa voglio che si legga?",
      points: [
        { say: "Scrivere sempre un `else` è una buona abitudine: senza, il `null` arriva da solo.", from: "nessuno" },
        { say: "Zero è neutro in `sum`, ma abbassa `avg` e viene contato da `count`.", from: "contare" },
        { say: "In un `update` `ELSE 0` cancella i valori delle altre righe: serve la colonna stessa.", from: "aggiorna" },
        { say: "1 al denominatore evita l'errore e inventa un risultato. `NULLIF` dice che il dato manca.", from: "zero" },
        { say: "Un `null` può essere l'informazione giusta: «non si sa» è diverso da «zero».", from: "null", bonus: true },
        { say: "Dove il risultato è un testo, `ELSE 0` non può stare: i tipi devono andare d'accordo.", from: "nessuno", bonus: true },
      ],
    },
    path: [
      { from: "contare", quote: "conta quelli che non sono null", text: "Prova la regola su `sum`, su `avg` e su `count`. Dove cambia il risultato?" },
      { from: "aggiorna", quote: "è la parte più importante", text: "E sull'`update` del listino, che cosa farebbe `ELSE 0`?" },
      { from: "so", text: "Non serve bocciare tutto. Quale metà della sua idea terresti?" },
    ],
    solution: { text: `La regola confonde due cose: **decidere sempre** che cosa succede agli altri, che è giusto, e decidere **sempre la stessa cosa**, che non lo è.

L'\`else\` è una risposta. Dipende da chi la usa dopo: una somma, una media, una persona che legge.` },
    twin: {
      trains: ["fino", "nessuno", "ordine"],
      open: `Un report classifica i clienti: \`CASE WHEN num = 1 THEN 'nuovo' WHEN num <= 5 THEN 'abituale' ELSE 'fedele' END\`, dove \`num\` è il numero di noleggi, e viene da un \`LEFT JOIN\` con una tabella di totali. Chi non ha mai noleggiato lì non c'è, e quindi \`num\` è **null**. Marta manda un regalo ai \`fedele\`.`,
      ask: `Spiegale chi riceve il regalo, perché, e come si sistema.`,
      work: { type: "why", model: "Il regalo arriva a chi ha più di cinque noleggi, e anche a chi non ne ha fatto nessuno. Per loro num è null, e un confronto con null non è mai vero: le prime due condizioni non riescono, e la riga cade nell'else. L'else non vuol dire più di cinque, vuol dire tutto quello che non ho previsto. Si sistema aggiungendo una condizione davanti, num is null, con una parola sua, per esempio mai. Oppure si trasforma il null in zero prima, con coalesce, ma allora serve anche un caso per lo zero, altrimenti finisce fra gli abituali. Meglio ancora scrivere num > 5 per i fedeli, e lasciare l'else per gli imprevisti, con una parola che salti all'occhio.",
        points: [
          { say: "Lo ricevono anche i clienti che non hanno mai noleggiato.", from: "nessuno" },
          { say: "Con `num` a `null` nessun confronto è vero, e la riga arriva in `else`.", from: "ordine" },
          { say: "Serve una condizione per loro, `num IS NULL`, prima dell'`else`.", from: "nessuno" },
          { say: "Con `COALESCE(num, 0)` diventano `abituale`, se non aggiungi un caso per lo zero.", from: "fino" },
          { say: "Meglio scrivere `num > 5` e tenere l'`else` per gli imprevisti.", from: "nessuno", bonus: true },
        ] },
      solution: "Quando `else` porta una categoria importante, chiunque non rientri altrove ci finisce dentro. Con un conteggio vero, che non è mai `null`, il problema non c'era.",
    },
  },
];
