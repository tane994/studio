// Sistema: quattro istruzioni che sembrano giuste
import { BILLS, BILLS_B, FLEET, FLEET_B, INK, PAID, PAID_B, SALDI, SALDI_B, SEEN, SEEN_B, WAGES, WAGES_B } from "./data.js";
export const exercises = [
  {
    id: "cartellini-giusti", part: "Sistema", title: "I cartellini da ristampare", minutes: 6, trains: ["ordine", "null", "nessuno"],
    fresh: "Prima hai previsto l'errore. Qui lo correggi, e il caso senza prezzo ha bisogno di una porta sua.",
    open: `Le fasce di Marta sono: \`bassa\` **sotto i 15** euro, \`media\` **da 15 a meno di 30**, \`alta\` **da 30 in su**. Dove il prezzo non c'è, sul cartellino va scritto \`chiedi\`. Quello che esce adesso è un'altra cosa: Lario da 12 euro è media, e Grigna è alta.`,
    ask: `Correggi la query: \`bike_id\`, \`model\` e la fascia.`,
    work: { type: "sql", db: FLEET, others: [FLEET_B], tones: INK, show: ["bike"], rows: 6, start: `SELECT bike_id, model,\n  CASE\n    WHEN price < 30 THEN 'media'\n    WHEN price < 15 THEN 'bassa'\n    ELSE 'alta'\n  END fascia\nFROM bike;`, want: `SELECT bike_id, model,\n  CASE\n    WHEN price IS NULL THEN 'chiedi'\n    WHEN price < 15 THEN 'bassa'\n    WHEN price < 30 THEN 'media'\n    ELSE 'alta'\n  END fascia\nFROM bike;` },
    path: [
      { from: "ordine", quote: "Le condizioni più strette prima", text: "Fra `< 30` e `< 15`, quale delle due contiene l'altra?" },
      { from: "case", text: "Grigna finisce in `alta` senza che nessuno l'abbia deciso. Quale condizione può essere vera per lei?" },
      { from: "so", text: "Se il confronto con `null` non riesce mai, quella porta può stare in un punto qualsiasi, purché prima di `else`." },
    ],
    solution: { text: `Due cambi: \`< 15\` prima di \`< 30\`, e una porta per il \`null\`. In \`ELSE\` resta solo quello che hai deciso tu.

Si può anche lasciare l'ordine com'è e scrivere condizioni complete, \`price >= 15 AND price < 30\`. È più lungo, ma chi sposta una riga non rompe niente.` },
    traps: [
      { try: `SELECT bike_id, model, CASE WHEN price < 15 THEN 'bassa' WHEN price < 30 THEN 'media' ELSE 'alta' END fascia FROM bike;`, shown: "Solo l'ordine corretto", say: "Le fasce adesso tornano, ma Grigna è ancora `alta`." },
      { try: `SELECT bike_id, model, CASE WHEN price = NULL THEN 'chiedi' WHEN price < 15 THEN 'bassa' WHEN price < 30 THEN 'media' ELSE 'alta' END fascia FROM bike;`, shown: "WHEN price = NULL", say: "`= NULL` non è mai vero, nemmeno per Grigna. Si scrive `IS NULL`." },
      { try: `SELECT bike_id, model, CASE WHEN price < 15 THEN 'bassa' WHEN price < 30 THEN 'media' WHEN price > 30 THEN 'alta' ELSE 'chiedi' END fascia FROM bike;`, shown: "WHEN price > 30", say: "Con queste cinque bici funziona. Una da 30 euro tondi risulterebbe senza prezzo." },
    ],
    twin: {
      open: `I conti della banca: \`piccolo\` sotto i 1000, \`medio\` da 1000 a meno di 10.000, \`grande\` da 10.000 in su, \`mai usato\` se il saldo non c'è.`, ask: `Correggi la query: \`account_id\` e la fascia.`,
      work: { type: "sql", db: SALDI, others: [SALDI_B], tones: INK, show: ["account"], rows: 6, start: `SELECT account_id,\n  CASE\n    WHEN avail_balance >= 1000 THEN 'medio'\n    WHEN avail_balance >= 10000 THEN 'grande'\n    ELSE 'piccolo'\n  END fascia\nFROM account;`, want: `SELECT account_id,\n  CASE\n    WHEN avail_balance >= 10000 THEN 'grande'\n    WHEN avail_balance >= 1000 THEN 'medio'\n    WHEN avail_balance IS NULL THEN 'mai usato'\n    ELSE 'piccolo'\n  END fascia\nFROM account;` },
      solution: "Con `>=` la condizione stretta è quella con il numero più **alto**. Con `<` è quella con il numero più basso. Non c'è un ordine da imparare a memoria: conta quale contiene l'altra.",
    },
  },
  {
    id: "ricevute", part: "Sistema", title: "Due ricevute senza totale", minutes: 6, trains: ["breve", "null"],
    fresh: "Il punto cieco della forma breve e il buco nel conto, insieme, in una query sola.",
    open: `La stampa delle ricevute. Se il cliente non è registrato deve uscire \`non registrato\`. Il totale è il prezzo **meno lo sconto**, e quasi nessuno ha uno sconto. Chi ha scritto la query ai \`null\` ci aveva pensato, eppure due nomi e due totali restano vuoti.`,
    ask: `Correggi la query: \`rental_id\`, il cliente, il totale da pagare.`,
    work: { type: "sql", db: BILLS, others: [BILLS_B], tones: INK, show: ["rental"], rows: 5, start: `SELECT rental_id,\n  CASE rider\n    WHEN NULL THEN 'non registrato'\n    ELSE rider\n  END cliente,\n  price - discount totale\nFROM rental;`, want: `SELECT rental_id,\n  CASE\n    WHEN rider IS NULL THEN 'non registrato'\n    ELSE rider\n  END cliente,\n  price - CASE WHEN discount IS NULL THEN 0 ELSE discount END totale\nFROM rental;` },
    path: [
      { from: "breve", quote: "Le condizioni le costruisce il server, e sono tutte uguaglianze", text: "Scrivi per esteso la condizione che il server costruisce da `CASE rider WHEN NULL`." },
      { from: "null", quote: "0 se stai sommando", text: "Che cosa significa uno sconto vuoto? E quale numero lo rappresenta?" },
      { from: "so", text: "La sostituzione va fatta prima della sottrazione. Se la fai dopo, che cosa sostituisci?" },
    ],
    solution: { text: `La forma breve diventa \`rider = NULL\`, che non è mai vero. Serve una condizione scritta da te. Nel totale il buco va chiuso **prima** della sottrazione.

Oggi tutto questo sta in due parole: \`COALESCE(rider, 'non registrato')\` e \`price - COALESCE(discount, 0)\`.` },
    traps: [
      { try: `SELECT rental_id, COALESCE(rider, 'non registrato') cliente, COALESCE(price - discount, 0) totale FROM rental;`, shown: "COALESCE(price - discount, 0)", say: "Chi non ha lo sconto adesso non paga niente. Hai sostituito il risultato, non lo sconto." },
      { try: `SELECT rental_id, CASE rider WHEN NULL THEN 'non registrato' ELSE rider END cliente, price - COALESCE(discount, 0) totale FROM rental;`, shown: "Solo il totale corretto", say: "I totali ci sono. I nomi vuoti sono ancora vuoti." },
      { try: `SELECT rental_id, COALESCE(rider, 'non registrato') cliente, price - COALESCE(discount, 1) totale FROM rental;`, shown: "COALESCE(discount, 1)", say: "1 va bene in una moltiplicazione. Qui toglie un euro a chi non aveva sconti." },
    ],
    twin: {
      open: `Gli stipendi dell'anno prossimo: quello di oggi **per** l'aumento, dove 1.05 vuol dire cinque per cento in più. Chi non ha un aumento resta com'è. Chi non ha un titolo deve comparire come \`Unknown\`.`, ask: `Correggi la query: \`lname\`, il titolo, lo stipendio nuovo.`,
      work: { type: "sql", db: WAGES, others: [WAGES_B], tones: INK, show: ["employee"], rows: 5, start: `SELECT lname,\n  CASE title WHEN NULL THEN 'Unknown' ELSE title END title,\n  salary * COALESCE(raise, 0) salary\nFROM employee;`, want: `SELECT lname,\n  CASE WHEN title IS NULL THEN 'Unknown' ELSE title END title,\n  salary * COALESCE(raise, 1) salary\nFROM employee;` },
      solution: "In una moltiplicazione il numero che non disturba è 1. Con lo zero chi non ha un aumento lavorerebbe gratis.",
    },
  },
  {
    id: "listino-vuoto", part: "Sistema", title: "Il listino che si svuota", minutes: 7, trains: ["aggiorna"],
    fresh: "La teoria avvisa in una riga di quell'else. Qui l'update è già scritto, e devi vedere chi ci rimette.",
    open: `Promozione d'autunno: le \`ebike\` calano del **10 per cento**, le \`mtb\` di **2 euro**, tutte le altre restano come sono. L'\`update\` è pronto, e per fortuna qualcuno ha chiesto di guardarlo prima di lanciarlo sul listino vero.`,
    ask: `Correggi l'istruzione. Alla fine deve cambiare solo quello che dice la promozione.`,
    work: { type: "sql", db: FLEET, others: [FLEET_B], tones: INK, show: ["bike"], rows: 6, start: `UPDATE bike\nSET price = CASE kind\n    WHEN 'ebike' THEN price * 0.9\n    WHEN 'mtb' THEN price - 2\n  END;`, want: `UPDATE bike\nSET price = CASE kind\n    WHEN 'ebike' THEN price * 0.9\n    WHEN 'mtb' THEN price - 2\n    ELSE price\n  END;` },
    path: [
      { from: "case", text: "Un `update` senza `WHERE` passa da **ogni** riga. Che valore scrive su Lario, che è una `city`?" },
      { from: "aggiorna", quote: "Per lasciare le cose come stanno si dà un valore che non cambia niente", text: "Qui non c'è una somma. Quale valore lascia il prezzo com'è?" },
      { from: "so", text: "C'è anche un'altra strada: non passare affatto dalle righe che non c'entrano." },
    ],
    solution: { text: `\`ELSE price\`: la colonna riscritta con sé stessa. Va bene anche \`WHERE kind IN ('ebike', 'mtb')\`, che le altre righe non le tocca proprio. In un caso vero conviene metterli **tutti e due**: il \`WHERE\` per il lavoro, l'\`else\` per chi domani aggiunge un tipo.

Grigna resta \`null\` in ogni caso: il 90 per cento di un prezzo che non c'è, non c'è.` },
    traps: [
      { try: `UPDATE bike SET price = CASE kind WHEN 'ebike' THEN price * 0.9 WHEN 'mtb' THEN price - 2 ELSE 0 END;`, shown: "ELSE 0", say: "Adesso le bici da città sono gratis. Zero non cambia niente solo quando si somma." },
      { try: `UPDATE bike SET price = price * 0.9 WHERE kind = 'ebike'; UPDATE bike SET price = price - 2;`, shown: "Due update, il secondo senza WHERE", say: "Il secondo toglie due euro a tutte, elettriche comprese." },
      { try: `UPDATE bike SET price = CASE WHEN kind = 'ebike' THEN price * 0.9 ELSE price - 2 END;`, shown: "ELSE price - 2", say: "«Tutto il resto» non sono solo le `mtb`. Lario non doveva calare." },
    ],
    twin: {
      open: `Fine mese in banca: ai \`CHK\` si tolgono **5** di spese, ai \`SAV\` si aggiunge il **2 per cento**, gli altri conti non si muovono.`, ask: `Correggi l'istruzione.`,
      work: { type: "sql", db: SALDI, others: [SALDI_B], tones: INK, show: ["account"], rows: 6, start: `UPDATE account\nSET avail_balance = avail_balance + CASE product_cd\n    WHEN 'CHK' THEN -5\n    WHEN 'SAV' THEN avail_balance * 0.02\n  END;`, want: `UPDATE account\nSET avail_balance = avail_balance + CASE product_cd\n    WHEN 'CHK' THEN -5\n    WHEN 'SAV' THEN avail_balance * 0.02\n    ELSE 0\n  END;` },
      traps: [{ try: `UPDATE account SET avail_balance = avail_balance + CASE product_cd WHEN 'CHK' THEN -5 WHEN 'SAV' THEN avail_balance * 0.02 ELSE avail_balance END;`, shown: "ELSE avail_balance", say: "Qui il `case` viene **sommato** al saldo: così gli altri conti raddoppiano." }],
      solution: "Il valore che non cambia niente dipende da dove sta il `case`. Dopo `=` è la colonna stessa, dopo un `+` è zero.",
    },
  },
  {
    id: "quota", part: "Sistema", title: "Il report che stamattina non si apre", minutes: 7, trains: ["zero"],
    fresh: "Nella teoria al posto dello zero si mette 1. Qui la richiesta è diversa: dove il totale non c'è, si deve vedere che non c'è.",
    open: `La quota di ogni conto sul totale del suo prodotto, come nel libro. Ieri funzionava. Oggi i due prestiti \`BUS\` sono stati saldati, e la query si ferma con un errore: **nessuno** vede niente, nemmeno chi ha un \`CD\`. La direttrice vuole che per i prodotti a totale zero la quota resti vuota.`,
    ask: `Correggi la query: \`account_id\`, \`product_cd\`, la quota (\`null\` se il totale è zero).`,
    work: { type: "sql", db: PAID, others: [PAID_B], tones: INK, show: ["account"], rows: 6, start: `SELECT a.account_id, a.product_cd,\n  a.avail_balance /\n    (SELECT SUM(b.avail_balance) FROM account b\n     WHERE b.product_cd = a.product_cd) quota\nFROM account a;`, want: `SELECT a.account_id, a.product_cd,\n  a.avail_balance / NULLIF(\n    (SELECT SUM(b.avail_balance) FROM account b\n     WHERE b.product_cd = a.product_cd), 0) quota\nFROM account a;` },
    path: [
      { from: "zero", quote: "se il totale è zero diventa", text: "Quale parte della formula è il totale? È quella da avvolgere." },
      { from: "so", text: "Con un `case` si può fare lo stesso. Che cosa si scrive in `else` quando il totale è zero?" },
      { from: "case", text: "Prova con i `CD`, 3000, 1000 e 0: la quota deve restare quella di ieri." },
    ],
    solution: { text: `\`NULLIF(totale, 0)\` cambia solo lo zero. Tutti gli altri totali passano come sono, e i \`CD\` valgono ancora 0.75, 0.25 e 0.

Il libro mette 1, e la quota diventa **0**: «questo conto è lo zero per cento del totale». Con \`null\` dici «di che totale parliamo?». Sono due risposte sensate a due domande diverse, e qui la direttrice ha scelto la seconda.` },
    traps: [
      { try: `SELECT a.account_id, a.product_cd, a.avail_balance / CASE WHEN (SELECT SUM(b.avail_balance) FROM account b WHERE b.product_cd = a.product_cd) = 0 THEN 1 ELSE (SELECT SUM(b.avail_balance) FROM account b WHERE b.product_cd = a.product_cd) END quota FROM account a;`, shown: "1 al posto dello zero", say: "Non si ferma più, ma scrive 0. La direttrice vuole una casella vuota." },
      { try: `SELECT a.account_id, a.product_cd, a.avail_balance / (SELECT SUM(b.avail_balance) FROM account b WHERE b.product_cd = a.product_cd) quota FROM account a WHERE a.avail_balance <> 0;`, shown: "WHERE a.avail_balance <> 0", say: "L'errore sparisce, e con lui i conti `BUS`. Dovevano esserci, con la quota vuota." },
      { try: `SELECT a.account_id, a.product_cd, NULLIF(a.avail_balance, 0) / (SELECT SUM(b.avail_balance) FROM account b WHERE b.product_cd = a.product_cd) quota FROM account a;`, shown: "NULLIF sul saldo", say: "I `BUS` tornano, perché `null` diviso zero fa `null`. Ma il conto 6 è vuoto in un prodotto che un totale ce l'ha: la sua quota è 0, non un buco." },
    ],
    twin: {
      open: `Quante riparazioni per ogni noleggio, bici per bici. Grigna non è mai uscita, e il conto si ferma lì. Il \`1.0\` serve a non perdere i decimali.`, ask: `Correggi la query: \`model\` e il rapporto, vuoto per chi non è mai uscita.`,
      work: { type: "sql", db: SEEN, others: [SEEN_B], tones: INK, show: ["bike", "rental", "repair"], rows: 6, start: `SELECT b.model,\n  1.0 * (SELECT COUNT(*) FROM repair r\n         WHERE r.bike_id = b.bike_id)\n  / (SELECT COUNT(*) FROM rental t\n     WHERE t.bike_id = b.bike_id) rapporto\nFROM bike b;`, want: `SELECT b.model,\n  1.0 * (SELECT COUNT(*) FROM repair r\n         WHERE r.bike_id = b.bike_id)\n  / NULLIF((SELECT COUNT(*) FROM rental t\n     WHERE t.bike_id = b.bike_id), 0) rapporto\nFROM bike b;` },
      solution: "Lario è uscita due volte e non si è mai rotta: il suo rapporto è 0, ed è una buona notizia. Grigna ha un vuoto, perché su di lei non si può dire niente. Con 1 al denominatore sarebbero uguali.",
    },
  },
];
