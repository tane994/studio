// Errori e date: prevedere chi ferma una riga, sbloccare un'importazione, leggere una data
import { C } from "base";
import { Enters, KeyTwice, Orphan, Refused } from "./draw.jsx";
import { INK, RULES, RULES_B } from "./data.js";

const DOORS = [
  { id: "entra", name: "Entra", tone: C.ok, draw: Enters },
  { id: "chiave", name: "La ferma la chiave primaria", tone: C.client, draw: KeyTwice },
  { id: "madre", name: "La ferma la chiave esterna", tone: C.cache, draw: Orphan },
  { id: "valore", name: "La ferma un'altra regola", tone: C.server, draw: Refused },
];
const RDATE = "person (person_id, fname, lname, gender, birth_date)";
export const exercises = [
  {
    id: "otto-righe", part: "Errori e date", title: "Otto righe in arrivo", minutes: 8, trains: ["valori", "doppia", "orfana", "vincolo"],
    fresh: "La teoria prova un errore alla volta, sapendo già quale sarà. Qui sono mescolati, e tre righe sembrano sbagliate ed entrano lo stesso.",
    open: `Le due tabelle del libro, con tutte le loro regole: \`gender\` ha un check su M e F, \`fname\` e \`lname\` sono obbligatori, la chiave di \`favorite_food\` è la coppia. Arrivano otto istruzioni. Ognuna trova le tabelle **come sono qui sotto**: quelle prima non contano.`,
    scene: { id: "stato" },
    ask: `Prima di eseguirle, di' che cosa succede a ognuna: entra, o chi la ferma?`,
    work: {
      type: "sort", groups: DOORS,
      cases: [
        { id: "pizza-susan", text: "In `favorite_food`, la riga ⟦`(2, 'pizza')`⟧.", in: "entra", no: { chiave: "La pizza c'è già, è vero. Ma di chi? La chiave è fatta di due colonne." }, say: "La coppia 2 e pizza non c'è ancora." },
        { id: "pizza-william", text: "In `favorite_food`, la riga ⟦`(1, 'pizza')`⟧.", in: "chiave", say: "Questa coppia c'è già: codice 23505." },
        { id: "pizza-tre", text: "In `favorite_food`, la riga ⟦`(3, 'pizza')`⟧.", in: "madre", no: { entra: "Il cibo va bene, il numero è un numero. Chi è la persona 3?" }, say: "La persona 3 non esiste: codice 23503." },
        { id: "sosia", text: "In `person`, la riga ⟦`(3, 'William', 'Turner', 'M', '1972-05-27')`⟧.", in: "entra", no: { chiave: "Il nome, il genere e la data ci sono già. E il numero?" }, say: "Un secondo William identico al primo, con un numero nuovo. Nessuna regola parla di persone uguali." },
        { id: "charles", text: "In `person`, la riga ⟦`(2, 'Charles', 'Fulton', 'M', '1968-01-15')`⟧.", in: "chiave", say: "Il 2 è di Susan: codice 23505." },
        { id: "minuscola", text: "In `person`, la riga ⟦`(4, 'Sarah', 'Blake', 'f', '1971-08-30')`⟧.", in: "valore", no: { entra: "Per il check `'f'` e `'F'` sono lo stesso testo?" }, say: "La minuscola è un altro carattere, e non è nell'elenco: codice 23514." },
        { id: "vuoto", text: "In `person`, la riga ⟦`(5, 'Frank', 'Lowell', null, '1966-07-19')`⟧.", in: "entra", no: { valore: "Quale regola lo vieta? Il check rifiuta solo una condizione falsa di sicuro." }, say: "`gender` può mancare: il check lo lascia passare, e `NOT NULL` lì non c'è." },
        { id: "cambio", text: "Non un insert, un update: ⟦`UPDATE favorite_food SET person_id = 9 WHERE food = 'pizza'`⟧.", in: "madre", no: { entra: "La riga esiste già, sì. Ma dopo il cambio, a chi punterebbe?" }, say: "La chiave esterna si controlla a ogni scrittura, anche quando si cambia una riga: codice 23503." },
      ],
    },
    path: [
      { from: "doppia", quote: "La chiave primaria rende uniche le righe, non le persone", text: "Per la chiave primaria guarda **solo** le colonne della chiave. Il resto della riga può essere identico." },
      { from: "orfana", quote: "Punta soltanto verso qualcuno che non c'è", text: "Per la chiave esterna: il `person_id` scritto lì c'è, in `person`?" },
      { from: "vincolo", quote: "Null passa da un check", text: "Un check giudica i valori. Null non è un valore, e passa." },
      { from: "so", text: "Per ogni riga fai le tre domande nell'ordine, e fermati alla prima che risponde no. Se rispondono tutte sì la riga entra, anche se ti sembra sbagliata." },
    ],
    solution: {
      text: `Le tre che entrano sono le più utili da ricordare. Il sosia di William e il genere vuoto sono probabilmente **due errori veri**, e il database li ha accettati perché nessuno gli ha dato una regola per fermarli.

I codici sono gli stessi della teoria: 23505 per una chiave doppia, 23503 per una madre che manca, 23514 per un check. Nel tuo programma sono tre risposte diverse da dare all'utente.`,
    },
    traps: [
      { try: { sosia: "chiave" }, shown: "«William c'è già.»", say: "C'è una persona con quel nome. Ma il numero 3 è nuovo, e la chiave guarda solo quello." },
      { try: { vuoto: "valore" }, shown: "«Il check ammette solo M e F.»", say: "Fra i valori, sì. Qui il valore non c'è." },
      { try: { cambio: "entra" }, shown: "«È un update, la riga c'è già.»", say: "Dopo il cambio la riga punterebbe alla persona 9. Il controllo è sul risultato, non sul tipo di istruzione." },
    ],
    twin: {
      open: `La palestra. Gli iscritti sono 1 Anna (piano M), 2 Marco (A), 3 Elena (nessun piano). I corsi sono 1 Yoga e 2 Boxe. In \`enrollment\`, che ha per chiave la coppia iscritto e corso, ci sono \`(1, 1)\` e \`(2, 1)\`. Il piano ha un check su M e A, il cognome è obbligatorio.`,
      ask: `Entra, o chi la ferma?`,
      work: {
        type: "sort", groups: DOORS,
        cases: [
          { id: "marco-boxe", text: "In `enrollment`: ⟦`(2, 2)`⟧.", in: "entra", say: "Marco fa yoga, e adesso anche boxe." },
          { id: "corso-tre", text: "In `enrollment`: ⟦`(3, 3)`⟧.", in: "madre", no: { entra: "Elena c'è. E il corso 3?" }, say: "Le madri sono due, e devono esserci tutte e due." },
          { id: "anna-yoga", text: "In `enrollment`: ⟦`(1, 1)`⟧.", in: "chiave", say: "Anna è già iscritta a yoga." },
          { id: "senza-cognome", text: "In `member`: ⟦`(4, 'Paola', null, 'M')`⟧.", in: "valore", no: { entra: "Null passa da un check. Ma sul cognome la regola è un'altra." }, say: "Lì c'è `NOT NULL`: codice 23502." },
          { id: "altra-anna", text: "In `member`: ⟦`(5, 'Anna', 'Rossi', 'M')`⟧.", in: "entra", no: { chiave: "Il numero 5 c'è già?" }, say: "Un'altra Anna Rossi, o la stessa iscritta due volte. La tabella non può saperlo." },
          { id: "semestrale", text: "In `member`: ⟦`(6, 'Omar', 'Sala', 'S')`⟧.", in: "valore", say: "S non è nell'elenco del check." },
          { id: "togli-corso", text: "Una cancellazione: ⟦`DELETE FROM course WHERE course_id = 1`⟧.", in: "madre", no: { entra: "Chi punta al corso 1?" }, say: "Due iscrizioni puntano lì. La chiave esterna vale in tutte e due le direzioni." },
        ],
      },
      solution: "La chiave esterna può fermare tre istruzioni diverse: l'insert di una figlia, l'update di una figlia e il delete di una madre.",
    },
  },
  {
    id: "importazione", part: "Errori e date", title: "L'importazione che si ferma", minutes: 9, trains: ["valori", "william", "doppia"],
    fresh: "La teoria smonta un errore già isolato. Qui gli errori sono quattro, di quattro tipi, e ognuno nasconde il successivo.",
    open: `Quattro schede di carta sono state battute al computer di fretta. Lo script si ferma alla prima istruzione, e di errori ce n'è più di uno. A ogni prova le tabelle tornano com'erano, quindi puoi rieseguire quanto vuoi. Le schede sono queste, e **le schede sono giuste**:

| Numero | Nome | Genere | Data di nascita |
| --- | --- | --- | --- |
| 3 | Charles Fulton | M | 15 gennaio 1968 |
| 4 | Sarah Blake | F | 30 agosto 1971 |
| 5 | Frank Lowell | M | 28 febbraio 1975 |
| 6 | Rita Moss | F | 4 aprile 1990 |`,
    ask: `Correggi lo script finché passa per intero, e quello che entra è uguale alle schede.`,
    work: {
      type: "sql", db: RULES, others: [RULES_B], tones: INK, show: ["person"], rows: 12,
      start: `INSERT INTO ${RDATE}
VALUES (2, 'Charles', 'Fulton', 'M', '1968-01-15');

INSERT INTO ${RDATE}
VALUES (4, 'Sarah', 'Blake', 'f', '1971-08-30');

INSERT INTO ${RDATE}
VALUES (5, 'Frank', 'Lowell', 'M', '1975-02-29');

INSERT INTO ${RDATE}
VALUES (6, 'Rita', 'Moss', '1990-04-04');`,
      want: `INSERT INTO ${RDATE}
VALUES (3, 'Charles', 'Fulton', 'M', '1968-01-15');

INSERT INTO ${RDATE}
VALUES (4, 'Sarah', 'Blake', 'F', '1971-08-30');

INSERT INTO ${RDATE}
VALUES (5, 'Frank', 'Lowell', 'M', '1975-02-28');

INSERT INTO ${RDATE}
VALUES (6, 'Rita', 'Moss', 'F', '1990-04-04');`,
    },
    path: [
      { from: "valori", quote: "Un messaggio di errore non si legge come una frase, si legge a pezzi", text: "Leggi l'errore a pezzi. Per primo cerca il nome del vincolo o della colonna, poi il valore fra parentesi nel `DETAIL`." },
      { from: "case", text: "Quel valore ti dice in quale delle quattro istruzioni sei. Confrontala con la sua scheda." },
      { from: "william", quote: "Devono corrispondere in numero e in tipo", text: "Un errore non parla di vincoli, parla di colonne ed espressioni: i nomi e i valori devono corrispondere anche in numero." },
      { from: "so", text: "Corretto uno, riesegui. Se il messaggio è cambiato non hai peggiorato le cose: sei andato **più avanti** di prima." },
    ],
    solution: {
      text: `Quattro righe, quattro controlli diversi: la chiave primaria, il check, il tipo \`date\`, che sa che il 1975 non era bisestile, e il conto fra nomi e valori.

Il metodo è sempre lo stesso: un errore, una correzione, si riesegue. Attento solo a non «far passare» una riga cambiando il dato. Mettere null al posto di \`'f'\` toglie l'errore, e perde un'informazione che sulla scheda c'era.`,
    },
    traps: [
      { try: `INSERT INTO ${RDATE} VALUES (3, 'Charles', 'Fulton', 'M', '1968-01-15');
INSERT INTO ${RDATE} VALUES (4, 'Sarah', 'Blake', null, '1971-08-30');
INSERT INTO ${RDATE} VALUES (5, 'Frank', 'Lowell', 'M', '1975-02-28');
INSERT INTO ${RDATE} VALUES (6, 'Rita', 'Moss', 'F', '1990-04-04');`, shown: "VALUES (4, 'Sarah', 'Blake', null, …)", say: "Null passa dal check, e lo script arriva in fondo. Ma sulla scheda c'è scritto F." },
      { try: `INSERT INTO ${RDATE} VALUES (3, 'Charles', 'Fulton', 'M', '1968-01-15');
INSERT INTO ${RDATE} VALUES (4, 'Sarah', 'Blake', 'F', '1971-08-30');
INSERT INTO ${RDATE} VALUES (5, 'Frank', 'Lowell', 'M', '1975-03-01');
INSERT INTO ${RDATE} VALUES (6, 'Rita', 'Moss', 'F', '1990-04-04');`, shown: "'1975-03-01'", say: "«Il 29 febbraio non c'è, quindi è il giorno dopo.» La scheda dice 28: davanti a un dato impossibile si torna alla fonte." },
    ],
    twin: {
      open: `Altre due schede: la **7, Paul Adams, M, nato il 12 dicembre 1961**, e la **8, Nina Hale, F, nata il 30 giugno 1983**. Anche qui qualcosa non va, in tutte e due le istruzioni.`,
      ask: `Fai entrare le due persone, uguali alle loro schede.`,
      work: {
        type: "sql", db: RULES, others: [RULES], tones: INK, show: ["person"], rows: 6,
        start: `INSERT INTO ${RDATE}
VALUES (7, 'Paul', null, 'M', '1961-12-12');

INSERT INTO ${RDATE}
VALUES (8, 'Nina', 'Hale', 'F', '1983-06-31');`,
        want: `INSERT INTO ${RDATE}
VALUES (7, 'Paul', 'Adams', 'M', '1961-12-12');

INSERT INTO ${RDATE}
VALUES (8, 'Nina', 'Hale', 'F', '1983-06-30');`,
      },
      solution: "Un `NOT NULL` e un giorno che non esiste. Tutti e due i messaggi nominavano la colonna o il valore: bastava andare a guardare lì.",
    },
  },
  {
    id: "due-moduli", part: "Errori e date", title: "Due moduli, la stessa data", minutes: 7, trains: ["date", "william"],
    fresh: "La teoria mostra una data letta in due modi. Qui le due letture servono tutte e due, nello stesso script, e nessun errore avverte che una è sbagliata.",
    open: `Due persone compilano un modulo, una a Roma e una a Boston, e tutte e due scrivono \`05/09/1988\`. Elena scrive prima il giorno, come si fa in Italia. Paul scrive prima il mese, come si fa negli Stati Uniti. Lo script passa senza errori. **Uno dei due compleanni è sbagliato.**`,
    scene: { id: "moduli" },
    ask: `Correggi lo script, in modo che nella tabella ognuno abbia il suo vero giorno di nascita.`,
    work: {
      type: "sql", db: RULES, others: [RULES_B], tones: INK, show: ["person"], rows: 7,
      start: `INSERT INTO person (person_id, fname, lname, birth_date)
VALUES (3, 'Elena', 'Conti', '05/09/1988');

INSERT INTO person (person_id, fname, lname, birth_date)
VALUES (4, 'Paul', 'Adams', '05/09/1988');`,
      want: `INSERT INTO person (person_id, fname, lname, birth_date)
VALUES (3, 'Elena', 'Conti', to_date('05/09/1988', 'DD/MM/YYYY'));

INSERT INTO person (person_id, fname, lname, birth_date)
VALUES (4, 'Paul', 'Adams', to_date('05/09/1988', 'MM/DD/YYYY'));`,
    },
    path: [
      { from: "case", text: "Esegui, e leggi le due date nella tabella: lì sono scritte anno, mese, giorno. PostgreSQL ha letto i due testi nello stesso modo." },
      { from: "case", text: "Adesso torna ai moduli. In che mese è nata Elena? E Paul?" },
      { from: "date", quote: "In PostgreSQL la funzione è to_date", text: "In PostgreSQL un testo diventa una data con `to_date`: prima il testo, poi il formato con cui leggerlo." },
      { from: "so", text: "Il testo è uguale, quindi a cambiare dev'essere il formato. Quale pezzo viene per primo, in ognuno dei due moduli?" },
    ],
    solution: {
      text: `Paul era già a posto: PostgreSQL, se non gli dici niente, mette il mese per primo. Andava bene **per caso**, e conviene dichiarare il formato anche lì. Basta un'altra impostazione del server, e quel caso cambia.

Andava bene anche scrivere \`'1988-09-05'\` e \`'1988-05-09'\`, perché anno, mese e giorno non si prestano a dubbi. Se però i moduli sono diecimila non li riscrivi a mano: dichiari il formato, uno per ogni provenienza.`,
      scene: "calendari", title: "Un testo, due giorni", caption: "Cambia il formato: il testo resta fermo, il giorno no.",
    },
    traps: [
      { try: `INSERT INTO person (person_id, fname, lname, birth_date) VALUES (3, 'Elena', 'Conti', to_date('05/09/1988', 'DD/MM/YYYY'));
INSERT INTO person (person_id, fname, lname, birth_date) VALUES (4, 'Paul', 'Adams', to_date('05/09/1988', 'DD/MM/YYYY'));`, shown: "Lo stesso formato per tutti e due", say: "Elena adesso è giusta, e hai spostato Paul da maggio a settembre." },
      { try: `INSERT INTO person (person_id, fname, lname, birth_date) VALUES (3, 'Elena', 'Conti', '05-09-1988');
INSERT INTO person (person_id, fname, lname, birth_date) VALUES (4, 'Paul', 'Adams', '05/09/1988');`, shown: "'05-09-1988'", say: "«Con i trattini è il formato giusto.» Contano le posizioni, non il segno in mezzo: si legge ancora mese, giorno, anno." },
    ],
    twin: {
      open: `Altri due moduli. Quello di Nina Hale, da Boston, dice \`NOV-03-1990\`. Quello di Marco Riva, da Roma, \`11/03/1990\`. Per il nome corto del mese, in PostgreSQL il segno è \`MON\`.`,
      ask: `Inserisci Nina con il numero 3 e Marco con il 4, ognuno con il suo giorno.`,
      work: {
        type: "sql", db: RULES, others: [RULES_B], tones: INK, show: ["person"], rows: 6,
        start: `INSERT INTO person (person_id, fname, lname, birth_date)
VALUES (3, 'Nina', 'Hale', to_date('NOV-03-1990', 'MM-DD-YYYY'));

INSERT INTO person (person_id, fname, lname, birth_date)
VALUES (4, 'Marco', 'Riva', to_date('11/03/1990', 'MM/DD/YYYY'));`,
        want: `INSERT INTO person (person_id, fname, lname, birth_date)
VALUES (3, 'Nina', 'Hale', to_date('NOV-03-1990', 'MON-DD-YYYY'));

INSERT INTO person (person_id, fname, lname, birth_date)
VALUES (4, 'Marco', 'Riva', to_date('11/03/1990', 'DD/MM/YYYY'));`,
      },
      solution: "Il primo errore si vede, perché `NOV` non è un numero. Il secondo no: senza correzione Marco nasceva il 3 novembre, lo stesso giorno di Nina, invece dell'11 marzo.",
    },
  },
];
