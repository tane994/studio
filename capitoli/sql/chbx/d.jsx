// Scrivi, seconda parte: upsert e cancellazioni. E una discussione
import { BIKES, BIKES_B, INK, LATE, LATE_B, LATE_C, LOGS, LOGS_B, MAIL, MAIL_B, USAGE, USAGE_B, USAGE_C } from "./data.js";
const once = { ok: (p, out, sql) => /\bon\s+conflict\b/i.test(sql), say: "La tabella è giusta. Prova a farlo con un'istruzione sola, che funzioni sia se la riga c'è sia se non c'è." };
export const exercises = [
  {
    id: "visita-di-lunedi", part: "Scrivi", title: "Frasier torna lunedì", minutes: 8, trains: ["seconda", "upsert"],
    fresh: "È l'upsert del libro, scritto per PostgreSQL e con il contatore. La teoria te lo fa leggere, qui lo scrivi.",
    open: `Il cliente **5** entra nella filiale **1** il **9 marzo 2009**. In \`branch_usage\` va segnata la data, e \`visits\` deve crescere di uno. L'istruzione deve andare bene anche per chi in quella filiale non c'è **mai stato**: allora la riga è nuova, e le visite sono 1.`,
    ask: `Scrivi una sola istruzione.`,
    work: { type: "sql", db: USAGE, others: [USAGE_B, USAGE_C], tones: INK, show: ["branch_usage"], rows: 7, want: `INSERT INTO branch_usage\n  (branch_id, cust_id, last_visited_on)\nVALUES (1, 5, '2009-03-09')\nON CONFLICT (branch_id, cust_id)\nDO UPDATE SET\n  last_visited_on = excluded.last_visited_on,\n  visits = branch_usage.visits + 1;`, rules: [once] },
    path: [
      { from: "seconda", quote: "la stessa coppia c'è una volta sola", text: "Comincia dal semplice `insert`. Eseguilo: quale chiave protesta?" },
      { from: "upsert", quote: "Le colonne vanno dette", text: "Quali colonne metti fra parentesi dopo `ON CONFLICT`?" },
      { from: "so", text: "Nella coda servono la data nuova e il contatore vecchio. Da quale delle due righe viene ognuno?" },
    ],
    solution: { text: `La data viene da \`excluded\`, la riga respinta. Il contatore viene da \`branch_usage\`, la riga che c'era.

Per una coppia nuova la coda non serve: \`visits\` non è nominata nell'\`insert\`, e prende 1, il suo valore di partenza.` },
    traps: [
      { try: `INSERT INTO branch_usage (branch_id, cust_id, last_visited_on) VALUES (1, 5, '2009-03-09');`, shown: "Solo insert", say: "La coppia (1, 5) c'è già." },
      { try: `UPDATE branch_usage SET last_visited_on = '2009-03-09', visits = visits + 1 WHERE branch_id = 1 AND cust_id = 5;`, shown: "Solo update", say: "Oggi va bene. In una tabella dove Frasier non è mai venuto non cambia niente, e la visita si perde." },
      { try: `INSERT INTO branch_usage (branch_id, cust_id, last_visited_on) VALUES (1, 5, '2009-03-09') ON CONFLICT (branch_id, cust_id) DO UPDATE SET last_visited_on = excluded.last_visited_on, visits = excluded.visits + 1;`, shown: "visits = excluded.visits + 1", say: "Nella riga respinta le visite sono 1. Così il contatore vale sempre 2." },
      { try: `INSERT INTO branch_usage (branch_id, cust_id, last_visited_on) VALUES (1, 5, '2009-03-09') ON CONFLICT (cust_id) DO UPDATE SET last_visited_on = excluded.last_visited_on, visits = branch_usage.visits + 1;`, shown: "ON CONFLICT (cust_id)", say: "Su `cust_id` da solo non c'è un vincolo: lo stesso cliente può stare in più filiali." },
    ],
    twin: {
      open: `La lista della newsletter: \`email\` è la chiave, \`since\` il giorno dell'iscrizione. Si iscrivono \`weber@example.com\` e \`tosi@example.com\`, il 10 agosto 2026. Chi c'è già **deve tenere la sua data**, e non ci deve essere nessun errore.`, ask: `Scrivi una sola istruzione, per tutti e due.`,
      work: { type: "sql", db: MAIL, others: [MAIL_B], tones: INK, show: ["subscriber"], rows: 5, want: `INSERT INTO subscriber (email, since)\nVALUES ('weber@example.com', '2026-08-10'),\n       ('tosi@example.com', '2026-08-10')\nON CONFLICT (email) DO NOTHING;`, rules: [once] },
      traps: [{ try: `INSERT INTO subscriber (email, since) VALUES ('weber@example.com', '2026-08-10'), ('tosi@example.com', '2026-08-10') ON CONFLICT (email) DO UPDATE SET since = excluded.since;`, shown: "DO UPDATE SET since", say: "Weber era nella lista da settembre 2025, e adesso risulta appena iscritto." }, { try: `DELETE FROM subscriber WHERE email = 'tosi@example.com'; INSERT INTO subscriber (email, since) SELECT 'tosi@example.com', DATE '2026-08-10'; INSERT INTO subscriber (email, since) SELECT 'weber@example.com', DATE '2026-08-10' WHERE NOT EXISTS (SELECT 1 FROM subscriber WHERE email = 'weber@example.com');`, shown: "Controllare prima, con not exists", say: "Il risultato è giusto, ma sono tre istruzioni, e fra il controllo e la scrittura può passare qualcun altro." }],
      solution: "`DO NOTHING` salta la riga che dà fastidio e tiene le altre. Un `insert` normale si sarebbe fermato su Weber, e non sarebbe entrato nemmeno Tosi.",
    },
  },
  {
    id: "visite-in-ritardo", part: "Scrivi", title: "Una visita arrivata in ritardo", minutes: 9, trains: ["upsert"],
    fresh: "Finora la riga nuova vinceva sempre. Qui può essere più vecchia di quella che c'è.",
    open: `Una filiale è rimasta senza rete per due giorni, e le visite segnate su carta arrivano adesso, in \`queue\`. In \`branch_usage\` ci deve essere **l'ultima** visita di ogni coppia. Frasier però nella filiale 1 è passato anche il 6 marzo, e in coda c'è il 4: **la data non deve tornare indietro**. Il contatore stavolta non si tocca.`,
    ask: `Scrivi una sola istruzione che versa \`queue\` in \`branch_usage\`.`,
    work: { type: "sql", db: LATE, others: [LATE_B, LATE_C], tones: INK, show: ["branch_usage", "queue"], rows: 8, want: `INSERT INTO branch_usage\n  (branch_id, cust_id, last_visited_on)\nSELECT branch_id, cust_id, day\nFROM queue\nON CONFLICT (branch_id, cust_id)\nDO UPDATE SET last_visited_on = excluded.last_visited_on\nWHERE excluded.last_visited_on > branch_usage.last_visited_on;` },
    path: [
      { from: "upsert", quote: "è un insert con una coda", text: "Le righe non le scrivi a mano: al posto di `VALUES`, da dove vengono?" },
      { from: "case", text: "Segui le tre righe della coda. Quale deve cambiare una data, quale entrare, quale non fare niente?" },
      { from: "so", text: "L'aggiornamento può avere una sua `WHERE`, in fondo. Quali due date confronta?" },
    ],
    solution: { text: `Una riga nuova, una data che avanza, una lasciata com'era. La \`WHERE\` in fondo decide **se** aggiornare, quando il conflitto c'è già stato.

Si può anche scrivere \`SET last_visited_on = GREATEST(excluded.last_visited_on, branch_usage.last_visited_on)\`: si aggiorna sempre, ma con la più recente delle due.` },
    traps: [
      { try: `INSERT INTO branch_usage (branch_id, cust_id, last_visited_on) SELECT branch_id, cust_id, day FROM queue ON CONFLICT (branch_id, cust_id) DO UPDATE SET last_visited_on = excluded.last_visited_on;`, shown: "Senza WHERE", say: "La visita del 6 marzo è diventata del 4: ha vinto l'ultima **arrivata**, non l'ultima avvenuta." },
      { try: `INSERT INTO branch_usage (branch_id, cust_id, last_visited_on) SELECT branch_id, cust_id, day FROM queue ON CONFLICT (branch_id, cust_id) DO NOTHING;`, shown: "DO NOTHING", say: "La filiale 2 è rimasta al 10 febbraio, e Frasier ci è tornato il 5 marzo." },
      { try: `INSERT INTO branch_usage (branch_id, cust_id, last_visited_on) SELECT branch_id, cust_id, day FROM queue WHERE day > '2009-03-04' ON CONFLICT (branch_id, cust_id) DO UPDATE SET last_visited_on = excluded.last_visited_on;`, shown: "WHERE day > '2009-03-04' nella select", say: "Con questa coda funziona, perché hai guardato le date. La prossima ne avrà altre." },
    ],
    twin: {
      open: `La newsletter, al contrario: arriva un elenco vecchio, dove \`weber@example.com\` risulta iscritto dal **1° marzo 2024** e \`rossi@example.com\` dal **1° maggio 2026**. In tabella deve restare, per ognuno, **la data più vecchia**.`, ask: `Scrivi una sola istruzione, per tutti e due.`,
      work: { type: "sql", db: MAIL, others: [MAIL_B], tones: INK, show: ["subscriber"], rows: 6, want: `INSERT INTO subscriber (email, since)\nVALUES ('weber@example.com', '2024-03-01'),\n       ('rossi@example.com', '2026-05-01')\nON CONFLICT (email)\nDO UPDATE SET since = excluded.since\nWHERE excluded.since < subscriber.since;` },
      solution: "Weber torna indietro al 2024, Rossi tiene il 2025. Cambia solo il verso del confronto.",
    },
  },
  {
    id: "sfoltire", part: "Scrivi", title: "Via i tre più vecchi", minutes: 7, trains: ["vecchi"],
    fresh: "In MySQL sono tre righe. Qui risponde PostgreSQL, e la chiave ha due colonne.",
    open: `\`login_history\` va sfoltita: via i **tre accessi più vecchi**, tutti gli altri restano. Il cliente 4 compare due volte, a gennaio e a marzo, e quello di marzo **non** deve sparire. In questa tabella le date sono tutte diverse.`,
    ask: `Scrivi l'istruzione, per PostgreSQL.`,
    work: { type: "sql", db: LOGS, others: [LOGS_B], tones: INK, show: ["login_history"], rows: 7, want: `DELETE FROM login_history\nWHERE (cust_id, login_date) IN\n  (SELECT cust_id, login_date\n   FROM login_history\n   ORDER BY login_date\n   LIMIT 3);` },
    path: [
      { from: "vecchi", quote: "Prima di una delete con limit", text: "Scrivi prima la `select` che mostra i tre più vecchi. Sono quelli giusti?" },
      { from: "vecchi", quote: "una subquery trova le chiavi, e la delete le usa", text: "Quale chiave identifica **un accesso**, e non un cliente?" },
      { from: "so", text: "Se confronti solo `cust_id`, che cosa succede all'accesso di marzo del cliente 4?" },
    ],
    solution: { text: `La subquery è la classifica, la \`delete\` usa le sue chiavi. La chiave è la coppia, quindi si confronta la coppia.

Con date tutte diverse basta anche \`WHERE login_date IN (…)\`. Con due accessi nello stesso giorno ne cancellerebbe uno di troppo.` },
    traps: [
      { try: `DELETE FROM login_history ORDER BY login_date LIMIT 3;`, shown: "DELETE … ORDER BY … LIMIT 3", say: "È la forma di MySQL. PostgreSQL non la accetta." },
      { try: `DELETE FROM login_history WHERE cust_id IN (SELECT cust_id FROM login_history ORDER BY login_date LIMIT 3);`, shown: "Solo cust_id", say: "Hai cancellato **tutti** gli accessi di tre clienti, anche quelli di marzo." },
      { try: `DELETE FROM login_history WHERE (cust_id, login_date) IN (SELECT cust_id, login_date FROM login_history ORDER BY login_date DESC LIMIT 3);`, shown: "ORDER BY login_date DESC", say: "Sono spariti i tre più recenti." },
      { try: `DELETE FROM login_history WHERE login_date <= '2009-02-02';`, shown: "WHERE login_date <= '2009-02-02'", say: "Oggi sono tre. In un'altra tabella, con quella data, possono essere tutti." },
    ],
    twin: {
      open: `Marta alza di **2 euro** il prezzo delle **due bici più economiche**. Una bici senza prezzo non è economica: resta com'è.`, ask: `Scrivi l'istruzione, per PostgreSQL.`,
      work: { type: "sql", db: BIKES, others: [BIKES_B], tones: INK, show: ["bike"], rows: 7, want: `UPDATE bike\nSET price = price + 2\nWHERE bike_id IN\n  (SELECT bike_id\n   FROM bike\n   ORDER BY price\n   LIMIT 2);` },
      traps: [{ try: `UPDATE bike SET price = price + 2 WHERE bike_id IN (SELECT bike_id FROM bike ORDER BY price DESC LIMIT 2);`, shown: "ORDER BY price DESC", say: "Hai alzato la più cara. E Grigna, senza prezzo, ha occupato l'altro posto." }],
      solution: "In PostgreSQL, salendo, i `null` vanno in fondo, e qui non danno fastidio. In MySQL salendo vengono per primi: per stare tranquilli si aggiunge `WHERE price IS NOT NULL`.",
    },
  },
  {
    id: "controllo-prima", part: "Difendi", title: "«Io controllo prima»", minutes: 9, trains: ["corsa", "seconda", "upsert"],
    fresh: "Nella teoria la storia ha due sportelli. Qui qualcuno vuole togliere proprio la difesa che li ha salvati.",
    open: `Nel programma delle iscrizioni il codice fa una \`select\` per vedere se l'email c'è, e poi un \`insert\` se non c'è. Ogni tanto, la sera, compare un errore di chiave duplicata. Un collega propone: «Il controllo lo facciamo già noi. **Togliamo la chiave primaria**, e l'errore non torna più».`,
    ask: `Rispondigli in poche righe: da dove viene l'errore, che cosa succederebbe con la sua idea, e come lo sistemeresti.`,
    work: {
      type: "why",
      model: "L'errore non è un difetto della chiave: è la chiave che fa il suo lavoro. Fra la select e l'insert passa un attimo, e in quell'attimo può arrivare la stessa email da un'altra richiesta, per esempio da un doppio clic. Tutte e due vedono che non c'è, tutte e due inseriscono, e la seconda viene fermata. Senza chiave il controllo sbaglierebbe allo stesso modo, solo che nessuno lo direbbe: due righe con la stessa email, due newsletter alla stessa persona. La chiave va tenuta. Quello che si può togliere è la select: un insert con on conflict do nothing fa il controllo e la scrittura in un'istruzione sola, e chi c'è già resta com'è.",
      points: [
        { say: "Fra il controllo e la scrittura passa del tempo, e un'altra richiesta può infilarsi in mezzo.", from: "corsa" },
        { say: "L'errore lo dà il vincolo, e sta proteggendo i dati.", from: "corsa" },
        { say: "Senza la chiave ci sarebbero due righe uguali, e nessun avviso.", from: "seconda" },
        { say: "Il rimedio è un'istruzione sola: `ON CONFLICT … DO NOTHING`, o `DO UPDATE`.", from: "upsert" },
        { say: "`ON CONFLICT (email)` ha bisogno proprio di quel vincolo: senza, non funziona.", from: "upsert", bonus: true },
        { say: "In prova non si vede quasi mai, perché chi prova è da solo.", from: "corsa", bonus: true },
      ],
    },
    path: [
      { from: "corsa", quote: "In quel momento un altro può fare la stessa domanda", text: "Immagina un doppio clic su «Iscriviti». Che cosa vedono le due richieste?" },
      { from: "case", text: "Adesso togli la chiave, e rifai la stessa scena. Che cosa c'è nella tabella?" },
      { from: "so", text: "Delle due cose, il controllo e il vincolo, quale puoi buttare via senza rischi?" },
    ],
    solution: { text: `Ha invertito i ruoli: il controllo con la \`select\` è **una cortesia**, il vincolo è **la garanzia**. Si può togliere la cortesia, non la garanzia.` },
    twin: {
      trains: ["parimerito", "pagine", "quali"],
      open: `Un elenco di prodotti mostra 20 righe per pagina, con \`ORDER BY price LIMIT 20 OFFSET …\`. Un cliente scrive: «Lo stesso casco è a pagina 2 e a pagina 3, e uno che avevo visto ieri **non c'è più da nessuna parte**». Nessuno ha toccato i dati. Un centinaio di prodotti costa 19,90.`,
      ask: `Spiega che cosa succede e come si sistema.`,
      work: { type: "why", model: "Ogni pagina è una query a sé, e l'ordine deve essere lo stesso in tutte. Qui non lo è: cento prodotti hanno lo stesso prezzo, e fra loro order by price non decide niente. Il server li può mettere in un ordine per la pagina 2 e in un altro per la pagina 3, quindi qualcuno compare due volte e qualcuno mai. Si sistema con un secondo criterio che renda ogni riga diversa, per esempio order by price, product_id. Così l'ordine è uno solo. Se poi i prodotti cambiano mentre la gente sfoglia, conviene anche smettere di saltare con offset, e chiedere quelli che vengono dopo l'ultimo visto.",
        points: [
          { say: "Ogni pagina è una query separata, e l'ordine deve essere sempre lo stesso.", from: "pagine" },
          { say: "Con cento prezzi uguali `ORDER BY price` non decide l'ordine fra loro.", from: "parimerito" },
          { say: "Quindi una riga può uscire in due pagine, e un'altra in nessuna.", from: "pagine" },
          { say: "Serve un secondo criterio unico: `ORDER BY price, product_id`.", from: "parimerito" },
          { say: "Se i dati cambiano, meglio «dopo l'ultimo che ho visto» che `OFFSET`.", from: "pagine", bonus: true },
        ] },
      solution: "È uno degli errori più comuni nei siti veri. Con pochi prodotti non succede quasi mai, e quindi nelle prove non si vede.",
    },
  },
];
