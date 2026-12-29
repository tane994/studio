// Riempi e leggi: insert, numeri dati dal server, order by, null
import { BOOK, BOOK_B, GYM, GYM_B, GYM_ONLY, GYM_ONLY_B, GYM_SELF, GYM_SELF_B, INK, SERVED, SERVED_B, TOWNS, TOWNS_B } from "./data.js";

// Scrivere la colonna va bene solo con DEFAULT, che è un altro modo di lasciar fare al server
const chosen = (table, id) => (p, out, sql) => !new RegExp(`insert into ${table}\\s*\\([^)]*\\b${id}\\b`, "i").test(sql) || /\bdefault\b/i.test(sql);
export const exercises = [
  {
    id: "arriva-charles", part: "Riempi e leggi", title: "Arriva Charles", minutes: 7, trains: ["william", "orfana", "ordine"],
    fresh: "La teoria mostra i due guai separati, uno con errore e uno senza. Qui stanno nello stesso script: il primo si vede, il secondo compare solo guardando la tabella.",
    open: `Nel libro Charles Fulton prova a entrare con il numero di William, e viene respinto. Stavolta ha un numero suo, il 3. È nato il **15 gennaio 1968**, e gli piacciono la lasagna e i nachos. Un collega ha preparato le tre istruzioni. La prima si ferma subito.`,
    ask: `Sistema lo script, in modo che alla fine Charles sia in \`person\` con i suoi due cibi in \`favorite_food\`. Prima di dire che è a posto, guarda le tabelle.`,
    work: {
      type: "sql", db: BOOK, others: [BOOK_B], tones: INK, show: ["person", "favorite_food"], rows: 9,
      start: `INSERT INTO favorite_food (person_id, food)
VALUES (3, 'lasagna');

INSERT INTO person (person_id, fname, lname, birth_date)
VALUES (3, 'Fulton', 'Charles', '1968-01-15');

INSERT INTO favorite_food (person_id, food)
VALUES (3, 'nachos');`,
      want: `INSERT INTO person (person_id, fname, lname, birth_date)
VALUES (3, 'Charles', 'Fulton', '1968-01-15');

INSERT INTO favorite_food (person_id, food)
VALUES (3, 'lasagna');

INSERT INTO favorite_food (person_id, food)
VALUES (3, 'nachos');`,
    },
    path: [
      { from: "case", text: "Esegui e leggi il `DETAIL`: dice quale valore manca, e in quale tabella." },
      { from: "orfana", quote: "la riga madre viene prima", text: "Quando si inserisce in tutte e due le tabelle, la riga madre viene prima." },
      { from: "william", quote: "a tenerli insieme è soltanto la posizione", text: "Adesso gli errori sono finiti. Ma i nomi delle colonne stanno da una parte e i valori dall'altra, e a tenerli insieme è solo la posizione." },
      { from: "so", text: "Leggi la riga nuova di `person` come se la leggesse qualcun altro. Come si chiama, quel signore?" },
    ],
    solution: {
      text: `I due sbagli sono molto diversi. L'ordine l'ha scoperto il server, e la correzione era scritta nel messaggio. Il nome al posto del cognome no: tutti e due sono testi corti, e per la tabella va benissimo.

**Quando un errore sparisce, il lavoro è a metà.** Guarda sempre la riga che è entrata, almeno la prima volta.`,
    },
    traps: [
      { try: `INSERT INTO person (person_id, fname, lname, birth_date) VALUES (3, 'Fulton', 'Charles', '1968-01-15');
INSERT INTO favorite_food (person_id, food) VALUES (3, 'lasagna');
INSERT INTO favorite_food (person_id, food) VALUES (3, 'nachos');`, shown: "VALUES (3, 'Fulton', 'Charles', …)", say: "L'ordine è giusto e nessuno protesta più. Però in `person` c'è un signor Charles di nome Fulton." },
      { try: `INSERT INTO favorite_food (person_id, food) VALUES (1, 'lasagna');
INSERT INTO person (person_id, fname, lname, birth_date) VALUES (3, 'Charles', 'Fulton', '1968-01-15');
INSERT INTO favorite_food (person_id, food) VALUES (3, 'nachos');`, shown: "VALUES (1, 'lasagna')", say: "Con una persona che esiste l'errore va via. E la lasagna adesso piace a William." },
    ],
    twin: {
      open: `In palestra apre un corso nuovo, il **3, Spinning**. Si iscrivono subito Anna, che è l'iscritta 1, ed Elena, la 3. Lo script di un collega si ferma alla prima istruzione.`,
      ask: `Sistemalo: alla fine devono esserci il corso e le due iscrizioni, ognuna della persona giusta.`,
      work: {
        type: "sql", db: GYM, others: [GYM_B], tones: INK, show: ["member", "course", "enrollment"], rows: 8,
        start: `INSERT INTO enrollment (member_id, course_id)
VALUES (1, 3);

INSERT INTO enrollment (course_id, member_id)
VALUES (1, 3);

INSERT INTO course (course_id, title)
VALUES (3, 'Spinning');`,
        want: `INSERT INTO course (course_id, title)
VALUES (3, 'Spinning');

INSERT INTO enrollment (member_id, course_id)
VALUES (1, 3);

INSERT INTO enrollment (member_id, course_id)
VALUES (3, 3);`,
      },
      solution: "La seconda istruzione nomina le colonne al contrario: `(1, 3)` lì voleva dire corso 1, iscritta 3, cioè Elena a yoga. Due numeri si scambiano ancora più facilmente di due nomi, e se esistono tutti e due nemmeno la chiave esterna se ne accorge.",
    },
  },
  {
    id: "numero-tre", part: "Riempi e leggi", title: "Il numero era già preso", minutes: 6, trains: ["numeri", "william", "insert"],
    fresh: "La teoria racconta la gara fra due persone. Qui c'è quello che ne resta: un insert fallito in un programma, da correggere in modo che non succeda più.",
    open: `Un vecchio programma legge il numero più alto di \`person\`, aggiunge uno e inserisce. Stamattina ha letto 2, e ha preparato l'istruzione per Sarah Blake con il **3**. Nel frattempo qualcuno ha inserito Charles. La colonna \`person_id\` è \`GENERATED BY DEFAULT AS IDENTITY\`: il server saprebbe già dare i numeri da solo.`,
    ask: `Fai entrare Sarah con un'istruzione che funzioni **sempre**, qualunque numero sia già uscito.`,
    work: {
      type: "sql", db: SERVED, others: [SERVED_B], tones: INK, show: ["person"], rows: 4,
      start: `INSERT INTO person (person_id, fname, lname, birth_date)
VALUES (3, 'Sarah', 'Blake', '1971-08-30');`,
      want: `INSERT INTO person (fname, lname, birth_date)
VALUES ('Sarah', 'Blake', '1971-08-30');`,
      rules: [{ ok: chosen("person", "person_id"), say: "Sarah è entrata con il numero giusto, ma lo stai ancora scegliendo tu. Se in quel momento qualcun altro fa lo stesso conto, siete da capo." }],
    },
    path: [
      { from: "case", text: "Esegui. Il messaggio dice quale numero è già preso, e da quale vincolo." },
      { from: "numeri", quote: "puoi lasciare che il numero lo dia il server", text: "Le strade sono due: scegliere il numero, o lasciare che lo dia il server. Solo la seconda regge quando si scrive in tanti." },
      { from: "insert", quote: "Non devono esserci tutte", text: "In un insert non serve nominare tutte le colonne della tabella." },
      { from: "so", text: "Se il numero non lo vuoi scegliere, che cosa deve sparire dall'istruzione? Attento: i nomi e i valori vanno a coppie." },
    ],
    solution: {
      text: `Scrivere 4 al posto di 3 avrebbe funzionato, oggi. Dopodomani lo stesso errore, e un'altra correzione a mano.

La colonna da non nominare è proprio quella che sembrava la più importante. Così Sarah riceve il primo numero libero **nel momento in cui entra**, e nessuno può arrivare prima.`,
    },
    traps: [
      { try: `INSERT INTO person (person_id, fname, lname, birth_date) VALUES (4, 'Sarah', 'Blake', '1971-08-30');`, shown: "VALUES (4, 'Sarah', …)", say: "Va bene finché il 4 è libero. Con gli altri dati non lo è più." },
      { try: `INSERT INTO person (person_id, fname, lname, birth_date) VALUES (null, 'Sarah', 'Blake', '1971-08-30');`, shown: "VALUES (null, 'Sarah', …)", say: "È quello che fa il libro, e in MySQL funziona. In PostgreSQL null vuol dire null, e una chiave non può mancare." },
      { try: `INSERT INTO person (person_id, fname, lname, birth_date) VALUES ((SELECT max(person_id) + 1 FROM person), 'Sarah', 'Blake', '1971-08-30');`, shown: "VALUES ((SELECT max(person_id) + 1 FROM person), …)", say: "È la stessa gara, spostata dentro l'istruzione. Due persone che lo eseguono insieme leggono ancora lo stesso massimo." },
    ],
    twin: {
      open: `Due iscrizioni nuove in palestra: Elena Conti e Luca Moser. Anche qui il numero lo dà il server. Questo script viene dal libro, ed è scritto per MySQL.`,
      ask: `Fallo funzionare in PostgreSQL. Elena deve entrare prima di Luca.`,
      work: {
        type: "sql", db: GYM_SELF, others: [GYM_SELF_B], tones: INK, show: ["member"], rows: 5,
        start: `INSERT INTO member (member_id, fname, lname)
VALUES (null, 'Elena', 'Conti');

INSERT INTO member (member_id, fname, lname)
VALUES (null, 'Luca', 'Moser');`,
        want: `INSERT INTO member (fname, lname)
VALUES ('Elena', 'Conti');

INSERT INTO member (fname, lname)
VALUES ('Luca', 'Moser');`,
        rules: [{ ok: chosen("member", "member_id"), say: "I numeri sono giusti, ma li scegli ancora tu." }],
      },
      traps: [{ try: `INSERT INTO member (member_id, fname, lname) VALUES ((SELECT max(member_id) + 1 FROM member), 'Elena', 'Conti'); INSERT INTO member (member_id, fname, lname) VALUES ((SELECT max(member_id) + 1 FROM member), 'Luca', 'Moser');`, shown: "max + 1", say: "La solita gara." }],
      solution: "Via la colonna, via il suo valore. Saltare la colonna funziona in tutti e due i server, quindi conviene scriverlo sempre così.",
    },
  },
  {
    id: "invito", part: "Riempi e leggi", title: "Charles non è stato invitato", minutes: 7, trains: ["null", "ordine", "william"],
    fresh: "La teoria mostra che = NULL non trova niente. Qui null non è scritto da nessuna parte nella query: a sparire è una riga, senza un errore, per colpa di un <>.",
    open: `A Boston si fa una cena, e a chi **non risulta** abitare lì va mandato un invito con l'indirizzo. Qualcuno ha scritto questa query. Nessun errore, due nomi, l'ordine giusto. Ma Charles telefona: non ha ricevuto niente.`,
    ask: `Correggi la query. Devono uscire nome e cognome di tutti quelli per cui in \`city\` non c'è scritto Boston, compreso chi la città non l'ha data. In ordine di cognome.`,
    work: {
      type: "sql", db: TOWNS, others: [TOWNS_B], tones: INK, show: ["person"], rows: 5, ordered: true,
      start: `SELECT fname, lname
FROM person
WHERE city <> 'Boston'
ORDER BY lname;`,
      want: `SELECT fname, lname
FROM person
WHERE city <> 'Boston' OR city IS NULL
ORDER BY lname;`,
    },
    path: [
      { from: "case", text: "Esegui, e guarda la riga di Charles. Che cosa c'è nella sua casella `city`?" },
      { from: "null", quote: "Null non è un valore. Non si confronta con =", text: "Null non è un valore: con `=` non si confronta, il risultato non è né vero né falso." },
      { from: "so", text: "Vale anche al contrario. «La città di Charles è diversa da Boston?» Il server non lo sa. E `WHERE` lascia passare solo quello che è vero." },
      { from: "null", quote: "si chiede con IS NULL", text: "Per chiedere se un valore manca c'è una sola forma, e non usa né `=` né `<>`." },
    ],
    solution: {
      text: `\`city <> 'Boston'\` sembra voler dire «tutti gli altri». Vuol dire invece «quelli di cui **so** che la città è un'altra». Chi non l'ha scritta non sta né fra quelli di Boston né fra gli altri.

È uno degli errori più comuni nei report: conti quelli di Boston, conti quelli non di Boston, e la somma non fa il totale. Ogni volta che scrivi \`<>\` su una colonna che può mancare, decidi che cosa vuoi fare dei null.`,
    },
    traps: [
      { try: `SELECT fname, lname FROM person WHERE city <> 'Boston' OR city = NULL ORDER BY lname;`, shown: "OR city = NULL", say: "L'idea è giusta. Ma `= NULL` non è mai vero, quindi non aggiunge nessuno." },
      { try: `SELECT fname, lname FROM person WHERE city IS NULL ORDER BY lname;`, shown: "WHERE city IS NULL", say: "Adesso c'è solo Charles. Susan e Sarah avevano dato una città, e non era Boston." },
      { try: `SELECT fname, lname FROM person WHERE city <> 'Boston' OR city IS NULL;`, shown: "Senza ORDER BY", say: "Le persone sono quelle. L'ordine però è un caso, e la richiesta ne voleva uno." },
    ],
    twin: {
      open: `La palestra fa uno sconto a chi **non ha** un abbonamento annuale. La query qui sotto dovrebbe trovarli tutti, compreso chi non ha ancora scelto. Elena non ha ancora scelto, e non c'è.`,
      ask: `Fai uscire nome e cognome, in ordine di cognome, di tutti quelli che non hanno il piano A.`,
      work: {
        type: "sql", db: GYM_ONLY, others: [GYM_ONLY_B], tones: INK, show: ["member"], rows: 4, ordered: true,
        start: `SELECT fname, lname
FROM member
WHERE plan = 'M';`,
        want: `SELECT fname, lname
FROM member
WHERE plan = 'M' OR plan IS NULL
ORDER BY lname;`,
      },
      solution: "Va bene anche `plan <> 'A' OR plan IS NULL`. In tutti e due i casi i null vanno nominati, perché nessun confronto li trova.",
    },
  },
];
