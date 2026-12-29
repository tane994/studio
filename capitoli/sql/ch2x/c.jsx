// Cambia e cancella: le righe giuste, e nell'ordine giusto
import { GYM_ONLY, GYM_ONLY_B, GYM_WAIT, HOMES, HOMES_B, INK, PETS, PETS_B } from "./data.js";

export const exercises = [
  {
    id: "trasloco", part: "Cambia e cancella", title: "Susan ha traslocato", minutes: 7, trains: ["update", "inizio", "william"],
    fresh: "La teoria cambia una colonna con condizioni già pronte. Qui le colonne sono quattro, ci sono due Susan Smith, e un codice postale perde lo zero senza che nessuno protesti.",
    open: `Nel libro è William a dare l'indirizzo in ritardo. Adesso tocca a Susan, la persona **2**: ha cambiato casa, e scrive su una cartolina. Nel frattempo è arrivata un'altra Susan Smith, la 3, che non si è mossa.`,
    scene: { id: "cartolina" },
    ask: `Completa l'istruzione con il nuovo indirizzo: via, città, stato e codice postale, scritti come sulla cartolina. Deve cambiare solo la Susan giusta.`,
    work: {
      type: "sql", db: HOMES, others: [HOMES_B], tones: INK, show: ["person"], rows: 7,
      start: `UPDATE person
SET street = '14 Elm St.'
WHERE lname = 'Smith';`,
      want: `UPDATE person
SET street = '14 Elm St.',
  city = 'Salem',
  state = 'MA',
  postal_code = '01970'
WHERE person_id = 2;`,
    },
    path: [
      { from: "case", text: "Esegui com'è. Quante righe si accendono? Ne volevi cambiare una." },
      { from: "update", quote: "Con una condizione sulla chiave primaria ti aspetti 1 e 1", text: "Nome e cognome qui non bastano. Una condizione sulla chiave primaria tocca una riga sola." },
      { from: "update", quote: "dice le colonne e i nuovi valori, separati da virgole", text: "Le altre tre colonne vanno nello stesso `SET`, separate da virgole." },
      { from: "inizio", quote: "ha senso sommarlo? Se no, di solito è testo", text: "Un codice postale è fatto di cifre, ma non è una quantità: nella tabella è un testo." },
      { from: "so", text: "Quindi come va scritto `01970`? Se lo scrivi come un numero, quale cifra non conta niente?" },
    ],
    solution: {
      text: `\`postal_code = 01970\`, senza apici, non dà nessun errore: PostgreSQL legge il numero 1970 e lo trasforma in testo. Lo zero è perso, e te ne accorgi quando una busta torna indietro. **I dati fatti di cifre che non si sommano vanno fra apici**: codici postali, telefoni, codici fiscali, IBAN.

E tutte e quattro le colonne stanno in una sola istruzione. Con quattro update separati, se ci si ferma a metà resta un indirizzo mezzo vecchio e mezzo nuovo.`,
    },
    traps: [
      { try: `UPDATE person SET street = '14 Elm St.', city = 'Salem', state = 'MA', postal_code = 01970 WHERE person_id = 2;`, shown: "postal_code = 01970", say: "«È un numero, gli apici non servono.» È entrato, ma guarda la casella: è rimasto 1970." },
      { try: `UPDATE person SET street = '14 Elm St.', city = 'Salem', state = 'MA', postal_code = '01970' WHERE fname = 'Susan' AND lname = 'Smith';`, shown: "WHERE fname = 'Susan' AND lname = 'Smith'", say: "Ha traslocato anche l'altra Susan Smith, che non lo sapeva." },
      { try: `UPDATE person SET street = '14 Elm St.' AND city = 'Salem' AND state = 'MA' AND postal_code = '01970' WHERE person_id = 2;`, shown: "SET street = '14 Elm St.' AND city = 'Salem' …", say: "`AND` unisce due condizioni. Qui stai elencando delle colonne, e l'elenco vuole le virgole." },
    ],
    twin: {
      open: `Luca Moser, l'iscritto 4, passa all'abbonamento annuale. E la segreteria si accorge che il suo cognome è scritto male: è **Mosér**, con l'accento. L'istruzione pronta è questa, e per fortuna chiedono a te.`,
      ask: `Correggila: per Luca, e solo per lui, il piano diventa \`A\` e il cognome \`Mosér\`.`,
      work: {
        type: "sql", db: GYM_ONLY, others: [GYM_ONLY_B], tones: INK, show: ["member"], rows: 4,
        start: `UPDATE member
SET plan = 'A'
WHERE plan = 'M';`,
        want: `UPDATE member
SET plan = 'A', lname = 'Mosér'
WHERE member_id = 4;`,
      },
      solution: "La condizione di partenza diceva «tutti quelli con il mensile», e insieme a Luca passava all'annuale anche Anna.",
    },
  },
  {
    id: "due-figlie", part: "Cambia e cancella", title: "Susan se ne va davvero", minutes: 7, trains: ["delete", "orfana", "banca"],
    fresh: "Nella teoria la figlia è una. Qui sono due, e il messaggio di errore ne nomina una alla volta: dopo la prima correzione ne arriva un altro.",
    open: `Nel libro basta una riga: \`DELETE FROM person WHERE person_id = 2;\`. Lì però Susan non aveva scritto nessun cibo. Adesso ha i suoi cibi e anche una gatta, ognuno nella sua tabella. La stessa istruzione viene rifiutata.`,
    ask: `Togli Susan, la persona 2, e tutto quello che la riguarda. Gli altri non devono perdere niente. Puoi scrivere più istruzioni, ognuna con il suo punto e virgola.`,
    work: {
      type: "sql", db: PETS, others: [PETS_B], tones: INK, show: ["person", "favorite_food", "pet"], rows: 8,
      start: `DELETE FROM person
WHERE person_id = 2;`,
      want: `DELETE FROM favorite_food
WHERE person_id = 2;

DELETE FROM pet
WHERE person_id = 2;

DELETE FROM person
WHERE person_id = 2;`,
    },
    path: [
      { from: "case", text: "Esegui. Alla fine del `DETAIL` c'è il nome della tabella che punta ancora a Susan." },
      { from: "delete", quote: "Prima vanno tolte quelle", text: "Una riga a cui altre puntano non si può togliere. Prima vanno tolte quelle." },
      { from: "so", text: "Tolti i cibi, riprova. Il messaggio è quasi uguale, ma è cambiata una parola. Il server si ferma al primo ostacolo, e non ti dice quanti sono." },
      { from: "so", text: "Nelle tabelle figlie, quale colonna dice «è roba di Susan»? È la stessa in tutte e due, e le righe possono essere quante vogliono." },
    ],
    solution: {
      text: `Fra le due figlie l'ordine non conta: nessuna punta all'altra. Conta solo che la madre sia l'ultima.

Per sapere **in anticipo** quante sono le figlie non serve sbattere contro gli errori uno per uno. Sono elencate in fondo a \`\\d person\`, sotto \`Referenced by\`, oppure sono le linee che toccano quel rettangolo in un diagramma ER.`,
    },
    traps: [
      { try: `DELETE FROM favorite_food WHERE person_id = 2; DELETE FROM person WHERE person_id = 2;`, shown: "Solo i cibi, poi la persona", say: "L'errore di prima è sparito, e ne è arrivato un altro. Stavolta è la gatta." },
      { try: `DELETE FROM favorite_food WHERE person_id = 2; DELETE FROM pet WHERE pet_id = 2; DELETE FROM person WHERE person_id = 2;`, shown: "DELETE FROM pet WHERE pet_id = 2;", say: "Funziona per caso: la gatta di Susan è l'animale 2. Con altri dati quel numero è di qualcun altro." },
      { try: `DELETE FROM favorite_food; DELETE FROM pet; DELETE FROM person WHERE person_id = 2;`, shown: "DELETE FROM favorite_food;", say: "Senza `WHERE` nessuno si lamenta più. Nemmeno William, che ha appena perso due animali e una pizza." },
    ],
    twin: {
      open: `La palestra di prova ha finito il suo lavoro, e le quattro tabelle vanno tolte **intere**, con tutto quello che c'è dentro. Chi ci ha provato ha cominciato da \`member\`.`,
      ask: `Togli tutte e quattro le tabelle.`,
      work: {
        type: "sql", db: GYM_WAIT, others: [GYM_WAIT], tones: INK, show: ["member", "course", "enrollment", "waitlist"], rows: 5,
        start: `DROP TABLE member;`,
        want: `DROP TABLE enrollment;
DROP TABLE waitlist;
DROP TABLE member;
DROP TABLE course;`,
      },
      traps: [{ try: `DELETE FROM enrollment; DELETE FROM waitlist; DELETE FROM member; DELETE FROM course;`, shown: "DELETE", say: "Le tabelle sono vuote, ma ci sono ancora." }],
      solution: "Vale la stessa regola, una tabella per volta invece di una riga per volta: prima le due che puntano, poi le due a cui puntano.",
    },
  },
];
