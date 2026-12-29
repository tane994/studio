// Scrivi: dall'elenco semplice alla query completa
import { BANK, BANK_B, INK, RECENT, RENTALS, RENTALS_B, SHOP, SHOP_B, STAFF, STAFF_B } from "./data.js";

const names = (...want) => (p, out) => { const c = out.results.at(-1).columns.map((x) => x.name); return want.every((n) => c.includes(n)); };
export const exercises = [
  {
    id: "anzianita", part: "Scrivi", title: "Il premio di anzianità", minutes: 6, trains: ["where", "clausole", "ordine", "verso", "select"],
    fresh: "Le condizioni non sono nominate: «prima del 2006» e «chi è lì da più tempo» vanno tradotti in un confronto fra date e in un verso, e il verso è quello che non ci si aspetta.",
    open: `La banca dà un premio ai **capi cassa** assunti prima del 2006. La direttrice vuole l'elenco da leggere ad alta voce, cominciando da chi è lì da più tempo.`,
    ask: `Scrivi la query: numero, cognome e data di assunzione.`,
    work: {
      type: "sql", db: STAFF, others: [STAFF_B], tones: INK, show: ["employee"], rows: 6, ordered: true,
      start: ``, want: `SELECT emp_id, lname, start_date\nFROM employee\nWHERE title = 'Head Teller'\n  AND start_date < '2006-01-01'\nORDER BY start_date;`,
    },
    path: [
      { from: "clausole", quote: "Prima le tabelle, poi le righe, poi le colonne, e per ultimo l'ordine", text: "Comincia da `from`: da quale tabella? Poi le righe, poi le colonne, poi la fila." },
      { from: "where", quote: "Con and devono essere vere tutte", text: "Un premiato è capo cassa **e** assunto prima del 2006: tutte e due le cose, sulla stessa riga." },
      { from: "verso", quote: "asc (ascendente, dal più piccolo) o desc (discendente, dal più grande)", text: "Il verso: dal più piccolo o dal più grande." },
      { from: "so", text: "Chi è in banca da più tempo ha una data più piccola o più grande?" },
    ],
    solution: { text: `«Da più tempo» fa pensare a un numero grande, e la mano va a \`DESC\`. Ma la colonna non contiene gli anni di servizio: contiene **una data**, e la data di chi è arrivato per primo è la più piccola.

Quando ordini, traduci la richiesta nei valori che ci sono davvero nella colonna.` },
    traps: [
      { try: `SELECT emp_id, lname, start_date FROM employee WHERE title = 'Head Teller' AND start_date < '2006-01-01' ORDER BY start_date DESC;`, shown: "ORDER BY start_date DESC", say: "Il primo della lista è l'ultimo arrivato fra i premiati." },
      { try: `SELECT emp_id, lname, start_date FROM employee WHERE title = 'Head Teller' AND start_date <= '2006-01-01' ORDER BY start_date;`, shown: "start_date <= '2006-01-01'", say: "Chi è stato assunto il primo gennaio 2006 non è arrivato prima del 2006. Con i dati di qui non si vede." },
      { try: `SELECT emp_id, lname, start_date FROM employee WHERE start_date < '2006-01-01' ORDER BY start_date;`, shown: "Senza il ruolo", say: "Un cassiere e il presidente si prendono il premio." },
    ],
    twin: {
      open: `Al noleggio: Marta vuole richiamare chi ha un noleggio **ancora aperto, di almeno due giorni**, partendo da quello iniziato per ultimo.`,
      ask: `Scrivi la query: numero del noleggio, data di inizio e giorni. A pari data, prima il numero di noleggio più basso.`,
      work: {
        type: "sql", db: RENTALS, others: [RENTALS_B], tones: INK, show: ["rental"], rows: 6, ordered: true, start: ``,
        want: `SELECT rental_id, start_date, days\nFROM rental\nWHERE status = 'open'\n  AND days >= 2\nORDER BY start_date DESC, rental_id;`,
      },
      solution: "«Iniziato per ultimo» è la data più grande: qui `DESC` ci vuole, ma solo sulla prima delle due colonne.",
    },
  },
  {
    id: "bici-per-sabato", part: "Scrivi", title: "Le bici per sabato", minutes: 9, trains: ["parentesi", "where"],
    fresh: "La teoria corregge una condizione già scritta, con due gruppi. Qui la condizione nasce da una frase, e le regole sono di due tipi: due alternative, e una che vale per tutte.",
    open: `Sabato arriva un gruppo di dodici persone. Marta detta: «Vanno bene le **elettriche sotto i 40 euro** al giorno, e le **city** a qualunque prezzo. E naturalmente niente che sia in riparazione». Nella colonna \`status\` una bici pronta è \`ok\`.`,
    ask: `Scrivi la query: modello, tipo e prezzo delle bici che vanno bene. L'ordine non importa.`,
    work: {
      type: "sql", db: SHOP, others: [SHOP_B], tones: INK, show: ["bike"], rows: 7,
      start: `SELECT model, kind, daily_price\nFROM bike\nWHERE ;`,
      want: `SELECT model, kind, daily_price\nFROM bike\nWHERE status = 'ok'\n  AND (kind = 'city'\n    OR (kind = 'ebike' AND daily_price < 40));`,
    },
    path: [
      { from: "where", quote: "Aggiungerla con or può solo farne entrare altre", text: "Conta le regole di Marta: sono quattro condizioni. Quali fanno entrare delle bici, e quali le mandano via?" },
      { from: "parentesi", quote: "Le parentesi tengono insieme le condizioni che vanno valutate insieme", text: "Le parentesi tengono insieme quello che va valutato insieme. Il prezzo a quale tipo si riferisce?" },
      { from: "so", text: "«Naturalmente niente in riparazione» vale per le elettriche, per le city, o per tutte? Dove va messa, perché valga per tutte?" },
      { from: "case", text: "Poi provala su Volta e su Adda: una elettrica e una city, tutte e due in riparazione." },
    ],
    solution: { text: `Le parole di Marta hanno una struttura: **(una cosa, oppure un'altra), e in ogni caso una terza**. Le parentesi scrivono quella struttura.

Va bene anche ripetere \`status = 'ok'\` in tutti e due i gruppi: il risultato è lo stesso. Costa di più il giorno in cui le condizioni «per tutti» diventano tre.` },
    traps: [
      { try: `SELECT model, kind, daily_price FROM bike WHERE kind = 'ebike' AND daily_price < 40 OR kind = 'city' AND status = 'ok';`, shown: "WHERE kind = 'ebike' AND daily_price < 40\n  OR kind = 'city' AND status = 'ok'", say: "La riparazione è stata chiesta solo alle city: Volta è elettrica, costa 35, ed è dal meccanico." },
      { try: `SELECT model, kind, daily_price FROM bike WHERE (kind = 'ebike' OR kind = 'city') AND daily_price < 40 AND status = 'ok';`, shown: "(kind = 'ebike' OR kind = 'city') AND daily_price < 40", say: "Il limite di prezzo adesso vale anche per le city, e Brianza sparisce." },
      { try: `SELECT model, kind, daily_price FROM bike WHERE kind = 'ebike' AND daily_price < 40 AND kind = 'city' AND status = 'ok';`, shown: "kind = 'ebike' AND … AND kind = 'city'", say: "«Le elettriche **e** le city» sono due gruppi di bici. Nessuna bici è tutte e due le cose." },
    ],
    twin: {
      open: `Alla banca c'è una promozione. Riguarda i conti correnti (\`CHK\`) con più di 1000 dollari e i conti di risparmio (\`SAV\`) di qualunque importo. Ma non vale per il **cliente 1**, che è un parente del direttore. «Diverso» in SQL si scrive \`<>\`.`,
      ask: `Scrivi la query: numero del conto, cliente e saldo.`,
      work: {
        type: "sql", db: BANK, others: [BANK_B], tones: INK, show: ["account"], rows: 7, start: `SELECT account_id, cust_id, avail_balance\nFROM account\nWHERE ;`,
        want: `SELECT account_id, cust_id, avail_balance\nFROM account\nWHERE cust_id <> 1\n  AND (product_cd = 'SAV'\n    OR (product_cd = 'CHK' AND avail_balance > 1000));`,
      },
      solution: "Stessa struttura: due alternative fra parentesi, e fuori la regola che vale per tutte.",
    },
  },
  {
    id: "etichette-prezzo", part: "Scrivi", title: "Il cartellino con la settimana", minutes: 8, trains: ["pezzi", "etichette"],
    fresh: "Nella teoria l'espressione è già scritta e i nomi li sceglie l'autore. Qui il conto va costruito, e i nomi li pretende un programma che altrimenti non trova niente.",
    open: `Una stampante fa i cartellini delle bici. Legge il risultato di una query e cerca tre campi, con questi nomi precisi: \`model\`, \`week_price\` e \`kind_label\`. Il prezzo della settimana è quello di **sette giorni, meno il 10%**. Il tipo va in maiuscolo.`,
    ask: `Scrivi la query per tutte le bici pronte, cioè con \`status\` uguale a \`ok\`.`,
    work: {
      type: "sql", db: SHOP, others: [SHOP_B], tones: INK, show: ["bike"], rows: 7, start: ``,
      want: `SELECT model,\n  daily_price * 7 * 0.9 AS week_price,\n  UPPER(kind) AS kind_label\nFROM bike\nWHERE status = 'ok';`,
      rules: [{ ok: names("model", "week_price", "kind_label"), say: "I valori sono giusti, ma la stampante cerca `model`, `week_price` e `kind_label`, e con questi nomi non li trova. Guarda i titoli delle colonne nel tuo risultato." }],
    },
    path: [
      { from: "pezzi", quote: "Oltre alle colonne, in una select puoi mettere", text: "Oltre alle colonne, nella `select` possono stare espressioni e funzioni. Quale campo è quale?" },
      { from: "etichette", quote: "un nome che scrivi subito dopo un pezzo della select", text: "Senza un nome scritto da te, il server ne inventa uno. Il nome si scrive subito dopo il pezzo." },
      { from: "so", text: "Meno il 10% vuol dire che si paga il 90%. Quale numero moltiplica i sette giorni?" },
    ],
    solution: { text: `Il prezzo della settimana non è salvato da nessuna parte, e **non deve esserlo**: se domani cambia \`daily_price\`, il cartellino è già giusto.

Gli zeri in fondo dipendono dal conto: con un decimale in più nel moltiplicatore, il risultato ne ha uno in più. Arrotondare è un lavoro da \`ROUND(…, 2)\`.` },
    traps: [
      { try: `SELECT model, daily_price * 7 * 0.9, UPPER(kind) FROM bike WHERE status = 'ok';`, shown: "Senza alias", say: "I numeri ci sono, sotto titoli che ha inventato il server. La stampante non li trova." },
      { try: `SELECT model, daily_price * 7 - 0.1 AS week_price, UPPER(kind) AS kind_label FROM bike WHERE status = 'ok';`, shown: "daily_price * 7 - 0.1", say: "Così togli dieci centesimi, non il dieci per cento." },
      { try: `SELECT model, daily_price * 7 * 0.9 AS week_price, 'KIND' AS kind_label FROM bike WHERE status = 'ok';`, shown: "'KIND' AS kind_label", say: "Fra apici è un testo fisso: lo stesso su ogni cartellino." },
    ],
    twin: {
      open: `La banca regala a ogni conto lo 0,5% del saldo. Il programma che stampa le lettere cerca i campi \`account_id\`, \`gift\` e \`reason\`. In \`reason\` va sempre lo stesso testo: \`grazie\`.`,
      ask: `Scrivi la query, soltanto per i conti di risparmio (\`SAV\`).`,
      work: {
        type: "sql", db: BANK, others: [BANK_B], tones: INK, show: ["account"], rows: 7, start: ``,
        want: `SELECT account_id,\n  avail_balance * 0.005 AS gift,\n  'grazie' AS reason\nFROM account\nWHERE product_cd = 'SAV';`,
        rules: [{ ok: names("account_id", "gift", "reason"), say: "I valori vanno bene. Il programma però cerca `account_id`, `gift` e `reason`." }],
      },
      traps: [{ try: `SELECT account_id, avail_balance * 0.005, 'grazie' FROM account WHERE product_cd = 'SAV';`, shown: "Senza alias", say: "I titoli li ha inventati il server." }],
      solution: "Lo 0,5% è `0.005`, e il ringraziamento è un letterale: non viene da nessuna tabella, e senza alias non avrebbe un nome.",
    },
  },
  {
    id: "quanto-rende", part: "Scrivi", title: "Quale noleggio ha reso di più?", minutes: 8, trains: ["calcolo", "verso", "ordine"],
    fresh: "La teoria ordina per un pezzo di testo. Qui l'espressione è un conto fra due colonne, il risultato non deve mostrarlo, e c'è un pareggio da decidere.",
    open: `Il noleggio più caro non è per forza il migliore: sei giorni a 90 euro rendono meno di uno a 20. Marta vuole la classifica per **quanto ha reso ogni giorno**. Sul foglio però vuole solo il numero del noleggio e i due valori che conosce, giorni e pagato: il conto lo sa fare lei.`,
    ask: `Scrivi la query: \`rental_id\`, \`days\`, \`paid\`, dal noleggio che ha reso di più al giorno. A parità, prima il numero più basso.`,
    work: {
      type: "sql", db: RENTALS, others: [RENTALS_B], tones: INK, show: ["rental"], rows: 6, ordered: true, start: ``,
      want: `SELECT rental_id, days, paid\nFROM rental\nORDER BY paid / days DESC, rental_id;`,
    },
    path: [
      { from: "calcolo", quote: "Se puoi calcolarlo, puoi usarlo per ordinare, anche se poi nel risultato non lo mostri", text: "Il criterio non è una colonna, ma si può calcolare da due colonne. E per ordinare non serve mostrarlo." },
      { from: "verso", quote: "Vale per la colonna che ha subito prima", text: "`desc` vale per quello che ha subito prima, anche se è un conto." },
      { from: "so", text: "I noleggi 1 e 4 rendono uguale. Quale regola li mette in fila, e in che verso?" },
    ],
    solution: { text: `Il 7 è in cima, con 32 euro al giorno, e il 5, che ha incassato più del doppio dell'1, finisce quasi in fondo.

Senza \`rental_id\` alla fine la query sembra andare bene lo stesso: 1 e 4 di solito escono così. **Di solito.** Quando due righe sono pari il server può metterle come vuole, e un giorno lo farà.`, scene: "resa", title: "Incasso, o incasso al giorno", caption: "Cambia il criterio, e segui il noleggio 6." },
    traps: [
      { try: `SELECT rental_id, days, paid FROM rental ORDER BY paid DESC, rental_id;`, shown: "ORDER BY paid DESC", say: "È la classifica dell'incasso totale: vincono i noleggi lunghi." },
      { try: `SELECT rental_id, days, paid FROM rental ORDER BY paid DESC, days, rental_id;`, shown: "ORDER BY paid DESC, days, rental_id", say: "Due colonne non fanno una divisione: i giorni decidono solo quando il pagato è pari." },
      { try: `SELECT rental_id, days, paid, paid / days FROM rental ORDER BY paid / days DESC, rental_id;`, shown: "SELECT …, paid / days", say: "L'ordine è giusto. Il conto però Marta non lo voleva sul foglio." },
    ],
    twin: {
      open: `La banca vuole l'elenco dei dipendenti **dal cognome più corto**, per provare i nuovi cartellini. A pari lunghezza, in ordine alfabetico. La funzione che conta le lettere è \`LENGTH\`.`,
      ask: `Scrivi la query: solo il cognome e il nome.`,
      work: {
        type: "sql", db: STAFF, others: [STAFF_B], tones: INK, show: ["employee"], rows: 6, ordered: true, start: ``,
        want: `SELECT lname, fname\nFROM employee\nORDER BY LENGTH(lname), lname;`,
      },
      solution: "`ORDER BY LENGTH(lname), lname`: prima il conto, poi la colonna stessa per i pareggi. Nessuna delle due deve per forza stare nella `select`.",
    },
  },
  {
    id: "tutto-insieme", part: "Scrivi", title: "La lettera ai clienti buoni", minutes: 10, trains: ["clausole", "pezzi", "etichette", "where", "parentesi", "ordine", "verso"],
    fresh: "Cinque richieste in una frase, nessuna detta con le parole di SQL. Vanno assegnate alle clausole, e una delle colonne del filtro non deve comparire.",
    open: `Il direttore della banca, al telefono: «Mi serve l'elenco dei conti a cui scrivere. Solo **correnti e di risparmio**, e solo se hanno **almeno 1000 dollari**. Per ognuno il numero del conto, il cliente, il saldo, e quanto gli daremmo con un interesse del **2%**. Prima i clienti, in ordine di numero. Per ogni cliente, prima il conto più ricco». I codici sono \`CHK\` e \`SAV\`.`,
    ask: `Scrivi la query. L'interesse si deve chiamare \`interest\`.`,
    work: {
      type: "sql", db: BANK, others: [BANK_B], tones: INK, show: ["account"], rows: 9, ordered: true, start: ``,
      want: `SELECT account_id, cust_id, avail_balance,\n  avail_balance * 0.02 AS interest\nFROM account\nWHERE (product_cd = 'CHK' OR product_cd = 'SAV')\n  AND avail_balance >= 1000\nORDER BY cust_id, avail_balance DESC;`,
      rules: [{ ok: names("interest"), say: "I valori sono giusti, ma nessuna colonna si chiama `interest`." }],
    },
    path: [
      { from: "clausole", quote: "Decide quali colonne ci sono nel risultato", text: "Dividi la telefonata in quattro: da dove, quali righe, quali colonne, in che fila. Quale frase va dove?" },
      { from: "parentesi", quote: "metti le parentesi", text: "Nelle righe ci sono un `or` e un `and`. I 1000 dollari valgono per tutti e due i tipi di conto?" },
      { from: "etichette", quote: "Lo vorrai quasi sempre per espressioni e funzioni", text: "Una delle quattro colonne non esiste nella tabella. Va calcolata, e le va dato un nome." },
      { from: "so", text: "Il codice del prodotto serve per scegliere i conti. Il direttore ha chiesto di vederlo?" },
    ],
    solution: { text: `La telefonata era in disordine, la query no: \`from\`, \`where\`, \`select\`, \`order by\`. **Assegnare ogni frase a una clausola prima di scrivere** è metà del lavoro, ed è anche quello che si guarda in un colloquio.

L'altra trappola è «correnti **e** di risparmio», che in SQL è un \`or\`.` },
    traps: [
      { try: `SELECT account_id, cust_id, avail_balance, avail_balance * 0.02 FROM account WHERE (product_cd = 'CHK' OR product_cd = 'SAV') AND avail_balance >= 1000 ORDER BY cust_id, avail_balance DESC;`, shown: "avail_balance * 0.02, senza alias", say: "Il conto c'è, il nome no." },
      { try: `SELECT account_id, cust_id, avail_balance, avail_balance * 0.02 AS interest FROM account WHERE product_cd = 'CHK' OR product_cd = 'SAV' AND avail_balance >= 1000 ORDER BY cust_id, avail_balance DESC;`, shown: "WHERE product_cd = 'CHK' OR product_cd = 'SAV' AND …", say: "I 1000 dollari sono stati chiesti solo ai conti di risparmio: il 10, con 534.12, riceve la lettera." },
      { try: `SELECT account_id, cust_id, avail_balance, avail_balance * 0.02 AS interest FROM account WHERE (product_cd = 'CHK' OR product_cd = 'SAV') AND avail_balance > 1000 ORDER BY cust_id, avail_balance DESC;`, shown: "avail_balance > 1000", say: "«Almeno 1000» comprende chi ha 1000 tondi. Con i conti di qui non si vede." },
      { try: `SELECT account_id, cust_id, avail_balance, avail_balance * 0.02 AS interest FROM account WHERE (product_cd = 'CHK' OR product_cd = 'SAV') AND avail_balance >= 1000 ORDER BY avail_balance DESC, cust_id;`, shown: "ORDER BY avail_balance DESC, cust_id", say: "Comanda la prima colonna: così l'elenco è per saldo, e il cliente non conta quasi mai." },
    ],
    twin: {
      open: `Marta, al telefono: «Mandami i noleggi **aperti o lunghi**, dove lunghi vuol dire almeno cinque giorni. Quelli sotto i 40 euro lasciali stare. Voglio il numero, i giorni, e **quanto si è pagato al giorno**. In cima quelli da più giorni, e a pari giorni prima chi ha pagato di più in tutto».`,
      ask: `Scrivi la query. La colonna calcolata si deve chiamare \`per_day\`.`,
      work: {
        type: "sql", db: RECENT, others: [RENTALS_B], tones: INK, show: ["rental"], rows: 9, ordered: true, start: ``,
        want: `SELECT rental_id, days, paid / days AS per_day\nFROM rental\nWHERE (status = 'open' OR days >= 5)\n  AND paid >= 40\nORDER BY days DESC, paid DESC;`,
        rules: [{ ok: names("per_day"), say: "I valori sono giusti, ma nessuna colonna si chiama `per_day`." }],
      },
      traps: [{ try: `SELECT rental_id, days, paid / days FROM rental WHERE (status = 'open' OR days >= 5) AND paid >= 40 ORDER BY days DESC, paid DESC;`, shown: "senza alias", say: "Manca il nome." }],
      solution: "«Sotto i 40 lasciali stare» tiene chi ha pagato 40 tondi: `paid >= 40`. E `paid` serve due volte, nel filtro e nella fila, senza comparire da sola nel risultato.",
    },
  },
];
