// Completa e sistema: alias, letterali, distinct di troppo, posizioni
import { BANK, BANK_B, DESK, DESK_B, INK, RECENT, RENTALS, RENTALS_B, SHOP, SHOP_B, STAFF, STAFF_B } from "./data.js";

const byName = (p, out, sql) => !/order by[^;]*(^|[\s,])\d+\s*(asc|desc)?\s*(,|$)/i.test(sql.replace(/;/g, ""));
const named = (...names) => (p, out) => { const c = out.results.at(-1).columns.map((x) => x.name); return names.every((n) => c.includes(n)); };
export const exercises = [
  {
    id: "chi-l-ha-aperto", part: "Completa", title: "Chi ha aperto quel conto", minutes: 7, trains: ["nomignoli", "legame", "ordine", "verso", "inizio"],
    fresh: "È la forma dell'esercizio 3-4 del libro, ma il legame va trovato: le due colonne che si toccano hanno nomi diversi, e una terza colonna sembra quella giusta.",
    open: `In \`account\` c'è il numero dell'impiegato che ha aperto ogni conto. La direzione vuole vedere **il cognome**, soltanto per i conti correnti, che hanno il codice \`CHK\`.`,
    ask: `Riempi i buchi. Le righe vanno in ordine di cognome, e per lo stesso cognome dal saldo più alto.`,
    work: {
      type: "gaps", db: BANK, others: [BANK_B], tones: INK, show: ["employee", "account"], ordered: true,
      text: `SELECT a.account_id, ⟦e.lname⟧, a.avail_balance
FROM account ⟦a⟧ INNER JOIN employee ⟦e⟧
  ON ⟦a.open_emp_id = e.emp_id⟧
WHERE a.product_cd = 'CHK'
ORDER BY ⟦e.lname⟧, ⟦a.avail_balance DESC⟧;`,
    },
    path: [
      { from: "nomignoli", quote: "un nomignolo che le dai in from e usi in tutta la query", text: "La query usa già `a.` in tre punti. Un nomignolo si dà in `from`, e poi vale dappertutto." },
      { from: "inizio", quote: "un numero che rimanda a una riga di un'altra tabella", text: "Per passare dal conto alla persona serve la colonna di `account` che rimanda a `employee`." },
      { from: "so", text: "In `account` ci sono tre numeri: del conto, del cliente, dell'impiegato. Quale risponde a «chi l'ha aperto»?" },
      { from: "ordine", quote: "la seconda decide solo quando la prima è pari", text: "Nell'ordine, la seconda colonna decide solo quando la prima è pari." },
      { from: "verso", quote: "asc è il comportamento normale", text: "E il verso normale è dal più piccolo." },
    ],
    solution: { text: `Le due colonne del legame si chiamano in modo diverso, \`open_emp_id\` e \`emp_id\`, ed è normale: una dice **che ruolo ha** quella persona per il conto, l'altra chi è.

\`DESC\` sta dopo \`avail_balance\` e vale solo per lei. I cognomi restano dalla A alla Z.` },
    traps: [
      { try: ["e.lname", "a", "e", "a.account_id = e.emp_id", "e.lname", "a.avail_balance DESC"], shown: "ON a.account_id = e.emp_id", say: "Collega il conto 1 all'impiegato 1 solo perché hanno lo stesso numero. Non dà errore, e dice il falso." },
      { try: ["e.lname", "a", "e", "a.open_emp_id = e.emp_id", "e.lname", "a.avail_balance"], shown: "ORDER BY e.lname, a.avail_balance", say: "I conti di Roberts escono dal più povero." },
      { try: ["employee.lname", "a", "e", "a.open_emp_id = e.emp_id", "e.lname", "a.avail_balance DESC"], shown: "SELECT … employee.lname", say: "Da quando la tabella ha un cartellino, il suo nome intero non si può più usare in quella query." },
    ],
    twin: {
      open: `Al noleggio: per ogni noleggio serve il cognome del cliente.`,
      ask: `Riempi i buchi. Prima i noleggi più lunghi, e a pari giorni per numero di noleggio.`,
      work: {
        type: "gaps", db: DESK, others: [DESK_B], tones: INK, show: ["rider", "rental"], ordered: true,
        text: `SELECT t.rental_id, ⟦c.lname⟧, t.days
FROM rental ⟦t⟧ INNER JOIN rider ⟦c⟧
  ON ⟦t.rider_id = c.rider_id⟧
ORDER BY ⟦t.days DESC⟧, ⟦t.rental_id⟧;`,
      },
      solution: "Qui le due colonne hanno lo stesso nome, quindi senza cartellino sarebbero ambigue. Gli alias possono essere lettere qualsiasi, purché siano quelle che la query usa.",
    },
  },
  {
    id: "due-errori", part: "Completa", title: "Due errori, uno dopo l'altro", minutes: 6, trains: ["controlli", "clausole", "pezzi"],
    fresh: "La teoria spiega gli errori uno per volta. Qui il primo nasconde il secondo, e il secondo parla di una colonna che nessuno ha mai nominato.",
    open: `Un collega vuole l'elenco delle bici elettriche dalla più economica. Il server risponde con un errore, lui ne sistema uno, e ne esce un altro. Te la passa.`,
    ask: `Falla funzionare: modello e prezzo delle bici \`ebike\`, dalla meno cara.`,
    work: {
      type: "sql", db: SHOP, others: [SHOP_B], tones: INK, show: ["bike"], rows: 5, ordered: true,
      start: `SELECT model, daily_price\nFROM bike\nORDER BY daily_price\nWHERE kind = ebike;`,
      want: `SELECT model, daily_price\nFROM bike\nWHERE kind = 'ebike'\nORDER BY daily_price;`,
    },
    path: [
      { from: "case", text: "Esegui, e guarda **dove** punta il messaggio: è la parola in cui il server si è arreso." },
      { from: "clausole", quote: "È sempre l'ultima a passare", text: "Fra le clausole ce n'è una che è sempre l'ultima, sia quando la scrivi sia quando lavora." },
      { from: "pezzi", quote: "Con gli apici è un testo. Senza, il server cercherebbe davvero una colonna con quel nome", text: "Dopo, il messaggio parla di una colonna. Che differenza fa un paio di apici?" },
      { from: "so", text: "Quella colonna in `bike` non c'è, e non deve esserci. Allora che cosa voleva scrivere il collega?" },
    ],
    solution: { text: `Il primo è un errore di **sintassi**: le clausole hanno un ordine fisso, e \`ORDER BY\` chiude. Il secondo arriva solo quando la frase è scritta bene, perché soltanto allora il server va a cercare i nomi.

Per questo quando ne sistemi uno e ne esce un altro **non stai peggiorando**: la query è arrivata un passo più avanti.` },
    traps: [
      { try: `SELECT model, daily_price FROM bike WHERE kind = ebike ORDER BY daily_price;`, shown: "WHERE kind = ebike", say: "Senza apici `ebike` è il nome di una colonna, e quella colonna non c'è." },
      { try: `SELECT model, daily_price FROM bike WHERE kind = 'Ebike' ORDER BY daily_price;`, shown: "WHERE kind = 'Ebike'", say: "Zero righe e nessun errore: nel dato la E è minuscola, e un testo si confronta lettera per lettera." },
    ],
    twin: {
      open: `Alla banca: cognome e data dei capi cassa, dal primo assunto. Anche questa non parte.`,
      ask: `Falla funzionare.`,
      work: {
        type: "sql", db: STAFF, others: [STAFF_B], tones: INK, show: ["employee"], rows: 5, ordered: true,
        start: `SELECT lname, start_date\nWHERE title = Head Teller\nFROM employee\nORDER BY start_date;`,
        want: `SELECT lname, start_date\nFROM employee\nWHERE title = 'Head Teller'\nORDER BY start_date;`,
      },
      solution: "`FROM` viene prima di `WHERE`, sulla carta e nel lavoro del server. E `Head Teller` senza apici sono due parole sole in mezzo alla frase: qui il messaggio è addirittura di sintassi.",
    },
  },
  {
    id: "incasso", part: "Sistema", title: "Mancano quaranta euro", minutes: 6, trains: ["doppioni", "select"],
    fresh: "La teoria dice che distinct di troppo fa lavorare il server per niente. Qui fa peggio: toglie una riga vera, e nessuno se ne accorge.",
    open: `La sera Marta stampa l'incasso, una riga per noleggio con la data e quanto è stato pagato, e somma a mano. Le mancano **40 euro**. In tabella i soldi ci sono tutti. La query è di un collega, che ha aggiunto \`DISTINCT\` «per sicurezza».`,
    ask: `Correggi la query. Marta vuole le stesse due colonne, e una riga per ogni noleggio.`,
    work: {
      type: "sql", db: RENTALS, others: [RENTALS_B], tones: INK, show: ["rental"], rows: 4,
      start: `SELECT DISTINCT start_date, paid\nFROM rental;`,
      want: `SELECT start_date, paid\nFROM rental;`,
    },
    path: [
      { from: "case", text: "Conta: i noleggi in tabella sono sette. Le righe stampate?" },
      { from: "doppioni", quote: "Il doppione è una riga uguale in tutte le colonne", text: "Per `distinct` un doppione è una riga uguale in tutte le colonne **che hai scelto**." },
      { from: "so", text: "Cerca due noleggi diversi che, visti da quelle due colonne soltanto, sembrano lo stesso. Chi l'ha detto che lo sono?" },
    ],
    solution: { text: `I noleggi 1 e 4 sono di due clienti diversi, partiti lo stesso giorno e pagati uguale. Con le colonne \`start_date\` e \`paid\` diventano identici, e \`DISTINCT\` ne tiene uno.

Due righe uguali **nel risultato** non sono due righe uguali nella tabella. Prima di togliere un doppione chiediti se è la stessa cosa scritta due volte, o due cose che si somigliano.`, scene: "scontrini", title: "Due scontrini uguali", caption: "Aggiungi il numero del noleggio, e guarda che cosa succede ai due scontrini da 40 euro." },
    traps: [
      { try: `SELECT DISTINCT rental_id, start_date, paid FROM rental;`, shown: "SELECT DISTINCT rental_id, start_date, paid", say: "Adesso i soldi tornano: con la chiave dentro, nessuna riga può essere uguale a un'altra. Ma allora `DISTINCT` non fa niente, e Marta ha una colonna che non voleva." },
      { try: `SELECT DISTINCT paid, start_date FROM rental;`, shown: "SELECT DISTINCT paid, start_date", say: "`distinct` guarda la riga intera. L'ordine delle colonne non cambia niente." },
    ],
    twin: {
      open: `La newsletter parte una volta per città, quindi serve l'elenco delle città dei clienti, **ognuna una volta**. Anche qui c'è un \`DISTINCT\`, eppure Lecco e Vienna compaiono due volte.`,
      ask: `Correggi la query.`,
      work: {
        type: "sql", db: DESK, others: [DESK_B], tones: INK, show: ["rider"], rows: 4,
        start: `SELECT DISTINCT fname, city\nFROM rider;`, want: `SELECT DISTINCT city\nFROM rider;`,
      },
      solution: "Anna di Lecco e Luca di Lecco sono righe diverse. Stavolta `DISTINCT` serviva, ed era il nome a tenerle separate: per avere una riga per città, nella `select` ci deve stare solo la città.",
    },
  },
  {
    id: "colonna-nuova", part: "Sistema", title: "Da ieri l'ordine è strano", minutes: 6, trains: ["posizione", "ordine", "verso"],
    fresh: "La teoria mostra la colonna aggiunta mentre succede. Qui è già successo, l'ordine di prima non è scritto da nessuna parte, e va ricostruito.",
    open: `Il tabellone dei noleggi mostrava per primi i più recenti, e a pari data quelli costati di più. Ieri un collega ha aggiunto \`status\` in seconda posizione. Nessun errore, ma da allora in cima ci sono gli aperti. Prima del cambiamento la select cominciava così: \`SELECT rental_id, start_date, paid\`.`,
    ask: `Rimetti l'ordine di prima, tenendo la colonna nuova. E fai in modo che la prossima colonna non lo rompa.`,
    work: {
      type: "sql", db: RECENT, others: [RENTALS_B], tones: INK, show: ["rental"], rows: 5, ordered: true,
      start: `SELECT rental_id, status, start_date, paid\nFROM rental\nORDER BY 2 DESC, 3 DESC;`,
      want: `SELECT rental_id, status, start_date, paid\nFROM rental\nORDER BY start_date DESC, paid DESC;`,
      rules: [{ ok: byName, say: "L'ordine è quello giusto, oggi. Ma la prossima colonna aggiunta in mezzo lo rompe di nuovo." }],
    },
    path: [
      { from: "posizione", quote: "per la seconda colonna della select, e poi per la quinta", text: "Un numero in `order by` è un posto nella `select`. Conta: adesso qual è la seconda colonna? E la terza?" },
      { from: "case", text: "La vecchia `select` è nel testo. Conta anche quella." },
      { from: "so", text: "Allora `2 DESC, 3 DESC` che cosa voleva dire, prima? E qual è il modo di dirlo che non dipende dal posto?" },
    ],
    solution: { text: `\`2 DESC, 3 DESC\` voleva dire \`start_date DESC, paid DESC\`. Con \`status\` in mezzo i numeri hanno cominciato a indicare altre colonne, **senza che nessuno toccasse quella riga**.

Scrivere \`3 DESC, 4 DESC\` sistema oggi. I nomi sistemano anche domani.` },
    traps: [
      { try: `SELECT rental_id, status, start_date, paid FROM rental ORDER BY 3 DESC, 4 DESC;`, shown: "ORDER BY 3 DESC, 4 DESC", say: "Giusto fino alla prossima colonna." },
      { try: `SELECT rental_id, status, start_date, paid FROM rental ORDER BY start_date, paid DESC;`, shown: "ORDER BY start_date, paid DESC", say: "`DESC` vale solo per la colonna che ha subito prima. Le date sono tornate a salire." },
    ],
    twin: {
      open: `Alla banca l'elenco dei conti era ordinato per cliente e, per ogni cliente, dal saldo più alto. Era \`SELECT cust_id, avail_balance, product_cd\`, con \`ORDER BY 1, 2 DESC\`. Poi qualcuno ha rimesso le colonne in un ordine più leggibile.`,
      ask: `Sistema \`order by\`, senza numeri.`,
      work: {
        type: "sql", db: BANK, others: [BANK_B], tones: INK, show: ["account"], rows: 5, ordered: true,
        start: `SELECT product_cd, cust_id, avail_balance\nFROM account\nORDER BY 1, 2 DESC;`,
        want: `SELECT product_cd, cust_id, avail_balance\nFROM account\nORDER BY cust_id, avail_balance DESC;`,
        rules: [{ ok: byName, say: "L'ordine è giusto, ma dipende ancora dal posto delle colonne." }],
      },
      traps: [{ try: `SELECT product_cd, cust_id, avail_balance FROM account ORDER BY 2, 3 DESC;`, shown: "ORDER BY 2, 3 DESC", say: "Ancora posizioni." }],
      solution: "Non serve nemmeno aggiungere una colonna: basta spostarne una.",
    },
  },
];
