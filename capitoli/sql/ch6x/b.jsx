// Sistema: query composte che partono, e danno righe sbagliate. Tranne una, che non parte
import { CITY, CITY_B, CUST, CUST_B, INK, NEVER, NEVER_B, OPENERS, OPENERS_B, SORTED, SORTED_B, TILLS, TILLS_B, WITHDRAW, WITHDRAW_B } from "./data.js";
export const exercises = [
  {
    id: "incasso-basso", part: "Sistema", title: "L'incasso non torna", minutes: 5, trains: ["union", "unionall"],
    fresh: "Nella teoria i doppioni sono persone, e toglierli è giusto. Qui sono soldi, e nessuno si accorge di averli tolti.",
    open: `Marta incassa in contanti (\`till\`) e con il bancomat (\`bank\`). A fine giornata mette insieme le due liste e somma. Nel cassetto ci sono **50 euro in più** di quelli che dice il report.`,
    ask: `Correggi la query: devono esserci tutti gli incassi.`,
    work: { type: "sql", db: TILLS, others: [TILLS_B], tones: INK, show: ["till", "bank"], rows: 6, start: `SELECT day, amount\nFROM till\nUNION\nSELECT day, amount\nFROM bank;`, want: `SELECT day, amount\nFROM till\nUNION ALL\nSELECT day, amount\nFROM bank;` },
    path: [
      { from: "case", text: "Conta le righe delle due tabelle, poi quelle del risultato. Quali mancano?" },
      { from: "union", quote: "per trovare i doppioni bisogna confrontare le righe fra loro", text: "Due incassi dello stesso giorno e dello stesso importo: il server come fa a sapere che sono due?" },
      { from: "so", text: "Non lo può sapere, perché le righe sono identiche. Quindi chi gli deve dire di non guardare?" },
    ],
    solution: { text: `Il 4 luglio ci sono tre incassi da 25 euro, due in contanti e uno con il bancomat. \`UNION\` ne teneva uno.

Nota che due erano **nella stessa tabella**: aggiungere una colonna con scritto «contanti» o «bancomat» non sarebbe bastato. Per le righe che sono fatti (incassi, movimenti, visite) si usa \`UNION ALL\`, sempre.` },
    traps: [
      { try: `SELECT DISTINCT day, amount FROM till UNION ALL SELECT day, amount FROM bank;`, shown: "SELECT DISTINCT … UNION ALL …", say: "I due contanti da 25 tornano a essere uno: `DISTINCT` fa quello che faceva `UNION`, su una tabella sola." },
      { try: `SELECT day, amount FROM till UNION SELECT day, amount + 0 FROM bank;`, shown: "Un ritocco all'importo", say: "`25 + 0` è sempre 25: le righe restano uguali." },
    ],
    twin: {
      open: `Due sportelli bancomat della banca. Il cliente 1 dice di aver prelevato **tre volte** 50 dollari il 4 luglio, il report ne mostra uno.`, ask: `Correggi la query.`,
      work: { type: "sql", db: WITHDRAW, others: [WITHDRAW_B], tones: INK, show: ["atm_a", "atm_b"], rows: 5, start: `SELECT account_id, day, amount\nFROM atm_a\nUNION\nSELECT account_id, day, amount\nFROM atm_b;`, want: `SELECT account_id, day, amount\nFROM atm_a\nUNION ALL\nSELECT account_id, day, amount\nFROM atm_b;` },
      solution: "Il cliente ha ragione. Una tabella di movimenti senza un numero di movimento è già un problema: due righe uguali non si possono distinguere, e qualcuno prima o poi ne toglie una.",
    },
  },
  {
    id: "colonne-storte", part: "Sistema", title: "Il signor Como di Conti", minutes: 5, trains: ["colonne"],
    fresh: "La teoria lo chiede in una domanda. Qui le colonne scambiate non si vedono nella query, perché c'è un asterisco.",
    open: `L'elenco unico dei clienti stampa un certo **Como**, che abita a **Conti**. I due quaderni hanno le stesse tre colonne. Però li hanno creati due persone diverse, in due giorni diversi.`,
    ask: `Correggi la query: prima il nome, poi la città, per tutti i clienti.`,
    work: { type: "sql", db: CITY, others: [CITY_B], tones: INK, show: ["lecco", "como"], rows: 6, start: `SELECT *\nFROM lecco\nUNION ALL\nSELECT *\nFROM como;`, want: `SELECT name, city\nFROM lecco\nUNION ALL\nSELECT name, city\nFROM como;` },
    path: [
      { from: "case", text: "Guarda le intestazioni delle due tabelle, da sinistra a destra." },
      { from: "colonne", quote: "Le colonne si accoppiano per posizione", text: "L'asterisco dà le colonne nell'ordine in cui sono state create. È lo stesso nelle due tabelle?" },
      { from: "so", text: "Se scrivi i nomi delle colonne, l'ordine chi lo decide?" },
    ],
    solution: { text: `Nome e città sono due testi, quindi per il server si incastrano benissimo. **Nessun errore**, e nella colonna \`name\` finisce una città.

Per questo in una query composta l'asterisco non si usa. Anche quando oggi funziona: basta che qualcuno aggiunga una colonna a una delle due tabelle.` },
    traps: [
      { try: `SELECT name, city FROM lecco UNION ALL SELECT city, name FROM como;`, shown: "SELECT city, name FROM como", say: "Hai seguito l'ordine della tabella. Conta quello che scrivi tu, e deve essere uguale nelle due query." },
      { try: `SELECT card_id, name, city FROM lecco UNION ALL SELECT card_id, name, city FROM como;`, shown: "Anche card_id", say: "Le righe adesso sono giuste, ma la colonna in più non è stata chiesta. E il numero 1 è di due persone diverse." },
      { try: `SELECT name, city FROM lecco UNION ALL SELECT name FROM como;`, shown: "SELECT name FROM como", say: "Il server si ferma: `each UNION query must have the same number of columns`." },
    ],
    twin: {
      open: `L'elenco dei clienti della banca non parte: \`each UNION query must have the same number of columns\`. Servono solo il numero e **un** nome: il cognome per le persone, la ragione sociale per le aziende.`, ask: `Correggi la query.`,
      work: { type: "sql", db: CUST, others: [CUST_B], tones: INK, show: ["individual", "business"], rows: 6, start: `SELECT cust_id, fname, lname\nFROM individual\nUNION ALL\nSELECT cust_id, name\nFROM business;`, want: `SELECT cust_id, lname\nFROM individual\nUNION ALL\nSELECT cust_id, name\nFROM business;` },
      solution: "Se invece aggiungi `state_id` alla seconda, le colonne diventano tre e la query parte. Con il numero di registrazione dell'azienda al posto del cognome.",
    },
  },
  {
    id: "ordine-in-mezzo", part: "Sistema", title: "Mezzo elenco in ordine", minutes: 5, trains: ["ordinare", "union"],
    fresh: "La teoria sbaglia il nome della colonna. Qui il nome è giusto, e sbagliato è il posto.",
    open: `L'elenco dei clienti dei due negozi va appeso al muro, **in ordine alfabetico** e con ogni nome una volta. Qualcuno ha pensato di ordinare il quaderno di Lecco prima di attaccarci quello di Como. Il server risponde \`syntax error at or near "UNION"\`.`,
    ask: `Correggi la query.`,
    work: { type: "sql", db: SORTED, others: [SORTED_B], tones: INK, show: ["lecco", "como"], rows: 6, ordered: true, start: `SELECT name\nFROM lecco\nORDER BY name\nUNION\nSELECT name\nFROM como;`, want: `SELECT name\nFROM lecco\nUNION\nSELECT name\nFROM como\nORDER BY name;` },
    path: [
      { from: "ordinare", quote: "dopo l'ultima query, e vale per tutto il risultato", text: "Quante volte si ordina, e quando?" },
      { from: "case", text: "Prova a mano: ordina i tre nomi di Lecco, poi attaccaci sotto i tre di Como così come sono." },
      { from: "so", text: "Se anche il server accettasse di ordinare Lecco da solo, i nomi di Como dove andrebbero?" },
    ],
    solution: { text: `Ordinare una metà non serve: dopo ci si attaccano altre righe, e \`UNION\` le può rimescolare tutte.

Con le parentesi il server lo accetterebbe, \`(SELECT … ORDER BY name) UNION SELECT …\`, ma il risultato finale non avrebbe nessun ordine promesso. L'ultima cosa che si fa a un elenco è metterlo in fila.` },
    traps: [
      { try: `SELECT name FROM lecco ORDER BY name UNION SELECT name FROM como ORDER BY name;`, shown: "ORDER BY name, due volte", say: "Lo stesso errore: prima di `UNION` l'`ORDER BY` non può stare, nemmeno se ce n'è un altro in fondo." },
      { try: `SELECT name FROM lecco UNION ALL SELECT name FROM como ORDER BY name;`, shown: "UNION ALL … ORDER BY name", say: "In ordine, ma Conti c'è due volte." },
    ],
    twin: {
      open: `I clienti della banca, persone e aziende, in ordine alfabetico. Questa query parte, ma li ordina per numero. Qualcuno ha già provato con \`ORDER BY name\`, e il server gli ha risposto che la colonna \`name\` non esiste.`, ask: `Correggi la query.`,
      work: { type: "sql", db: CUST, others: [CUST_B], tones: INK, show: ["individual", "business"], rows: 6, ordered: true, start: `SELECT cust_id, lname\nFROM individual\nUNION ALL\nSELECT cust_id, name\nFROM business\nORDER BY cust_id;`, want: `SELECT cust_id, lname\nFROM individual\nUNION ALL\nSELECT cust_id, name\nFROM business\nORDER BY lname;` },
      solution: "`ORDER BY lname` funziona, ma chi legge pensa che si ordinino solo le persone. Meglio un alias in tutte e due, `lname nome` e `name nome`, e poi `ORDER BY nome`.",
    },
  },
  {
    id: "mai-visti", part: "Sistema", title: "Mai visti a Lecco", minutes: 6, trains: ["composta", "except"],
    fresh: "Nella teoria il numero in comune trova coincidenze false. Qui fa il contrario: nasconde le coincidenze vere.",
    open: `Marta offre uno sconto ai clienti di Como che a Lecco **non sono mai stati**. La query le dà quattro nomi su quattro. Ma Conti e Rossi a Lecco ci vanno ogni domenica.`,
    ask: `Correggi la query: servono solo i nomi.`,
    work: { type: "sql", db: NEVER, others: [NEVER_B], tones: INK, show: ["como", "lecco"], rows: 5, start: `SELECT card_id, name\nFROM como\nEXCEPT\nSELECT card_id, name\nFROM lecco;`, want: `SELECT name\nFROM como\nEXCEPT\nSELECT name\nFROM lecco;` },
    path: [
      { from: "case", text: "Cerca Conti nei due quaderni, e leggi tutta la riga." },
      { from: "composta", quote: "ogni coppia di colonne contiene lo stesso valore", text: "La riga di Como e quella di Lecco sono uguali in tutte le colonne che la query confronta?" },
      { from: "so", text: "Quale delle due colonne dice chi è la persona, e quale dice solo in che ordine è arrivata in quel negozio?" },
    ],
    solution: { text: `Conti ha la tessera 1 a Como e la 2 a Lecco: due righe diverse, quindi nessuno viene tolto.

Ogni colonna in più rende due righe **più difficili da far coincidere**. In \`EXCEPT\` si mettono solo le colonne che dicono chi è. Se il numero della tessera ti serve, trova prima i nomi e poi torna a prenderlo.` },
    traps: [
      { try: `SELECT name FROM lecco EXCEPT SELECT name FROM como;`, shown: "Prima Lecco, poi Como", say: "Così trovi chi va a Lecco e mai a Como: Weber e Moretti." },
      { try: `SELECT card_id FROM como EXCEPT SELECT card_id FROM lecco;`, shown: "Solo card_id", say: "Le tessere vanno da 1 a 4 in tutti e due: zero righe, e nessuno prende lo sconto." },
      { try: `SELECT name FROM como INTERSECT SELECT name FROM lecco;`, shown: "INTERSECT", say: "Questi sono quelli che a Lecco ci vanno." },
    ],
    twin: {
      open: `La banca cerca i dipendenti che **non hanno mai aperto un conto**. La query dà zero righe, e la direttrice è contentissima. Ma Ziegler, il numero 11, non ne ha mai aperto uno.`, ask: `Correggi la query: servono i numeri dei dipendenti.`,
      work: { type: "sql", db: OPENERS, others: [OPENERS_B], tones: INK, show: ["employee", "account"], rows: 5, start: `SELECT open_emp_id\nFROM account\nEXCEPT\nSELECT emp_id\nFROM employee;`, want: `SELECT emp_id\nFROM employee\nEXCEPT\nSELECT open_emp_id\nFROM account;` },
      solution: "La query di partenza chiedeva quali conti sono stati aperti da qualcuno che non è un dipendente. Zero è una buona notizia, ma è la risposta a un'altra domanda.",
    },
  },
];
