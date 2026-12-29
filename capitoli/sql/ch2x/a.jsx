// Crea: dal progetto alla tabella, e poi le righe che arrivano a metterla alla prova
import { BOOK, GYM_OPEN, GYM_OPEN_B, BOOK_B, INK, NOTHING } from "./data.js";

export const exercises = [
  {
    id: "animali", part: "Crea", title: "Gli animali di William", minutes: 6, trains: ["crea", "vincolo", "inizio"],
    fresh: "Il libro fa person e favorite_food. Questa tabella non c'è, e nessuno dice quale tipo o quale vincolo ferma ognuna delle righe sbagliate.",
    open: `Dopo le persone e i loro cibi, l'autore potrebbe voler sapere anche dei loro animali. Il progetto sulla carta è questo:

| Colonna | Che cosa contiene | Valori ammessi |
| --- | --- | --- |
| pet_id | un numero, rende unica ogni riga | |
| name | un nome, fino a 20 caratteri | |
| species | una lettera | C cane, G gatto |
| birth_date | il giorno di nascita, se si sa | |`,
    ask: `Completa l'istruzione. Poi arrivano sei righe, alcune sbagliate: la tua tabella deve far entrare quelle giuste e fermare le altre.`,
    work: {
      type: "gaps", db: NOTHING, tones: INK, show: ["pet"],
      text: `CREATE TABLE pet
 (pet_id SMALLINT,
  name ⟦VARCHAR(20)⟧,
  species ⟦CHAR(1)⟧ CHECK (⟦species IN ('C','G')⟧),
  birth_date ⟦DATE⟧,
  CONSTRAINT pk_pet PRIMARY KEY (⟦pet_id⟧)
 );`,
      tries: [
        { sql: "INSERT INTO pet (pet_id, name, species, birth_date)\nVALUES (1, 'Argo', 'C', '2019-04-02');", ok: true },
        { sql: "INSERT INTO pet (pet_id, name, species)\nVALUES (2, 'Argo', 'G');", ok: true },
        { sql: "INSERT INTO pet (pet_id, name, species)\nVALUES (3, 'Nemo', 'P');", ok: false, say: "È entrato un pesce: il progetto ammette solo C e G." },
        { sql: "INSERT INTO pet (pet_id, name, species)\nVALUES (4, 'Principessa Sissi di Boston', 'G');", ok: false, say: "È entrato un nome di 27 caratteri." },
        { sql: "INSERT INTO pet (pet_id, name, species, birth_date)\nVALUES (5, 'Zoe', 'C', '2021-02-30');", ok: false, say: "È entrato il 30 febbraio." },
        { sql: "INSERT INTO pet (pet_id, name, species)\nVALUES (1, 'Luna', 'G');", ok: false, say: "Adesso ci sono due animali con il numero 1." },
      ],
    },
    path: [
      { from: "crea", quote: "Fra le parentesi ci sono le colonne, separate da virgole: nome e tipo", text: "`CREATE TABLE` ripete il progetto: per ogni colonna, il nome e il tipo." },
      { from: "inizio", quote: "è il motivo per non usare il testo quando esiste un tipo più preciso", text: "Fra due tipi che accettano il valore, scegli il più preciso: è quello che ferma anche gli errori." },
      { from: "vincolo", quote: "Dentro le parentesi c'è una condizione come quelle di WHERE", text: "Dentro `CHECK` va una condizione intera, con il nome della colonna, come faresti dopo `WHERE`." },
      { from: "so", text: "Guarda le sei righe che arrivano. Due animali si chiamano Argo e devono entrare tutti e due: quale colonna, allora, non può essere la chiave?" },
    ],
    solution: {
      text: `Ogni riga sbagliata è stata fermata da una parte diversa dell'istruzione: il pesce dal check, il nome lungo dalla misura di \`varchar\`, il 30 febbraio dal tipo \`date\`, il secondo numero 1 dalla chiave primaria. **Nessuna delle quattro fa il lavoro delle altre.**

Un buon modo di rileggere una \`CREATE TABLE\` è questo: per ogni colonna, chiediti quale riga assurda passerebbe ancora.`,
    },
    traps: [
      { try: ["VARCHAR(20)", "CHAR(1)", "species IN ('C','G')", "VARCHAR(10)", "pet_id"], shown: "birth_date VARCHAR(10)", say: "Dieci caratteri bastano per scrivere una data. Anche per scrivere il 30 febbraio." },
      { try: ["VARCHAR(20)", "CHAR(1)", "species IN ('C','G')", "DATE", "name"], shown: "PRIMARY KEY (name)", say: "Il cane di William e il gatto di Susan possono chiamarsi tutti e due Argo." },
      { try: ["VARCHAR(20)", "CHAR(1)", "'C','G'", "DATE", "pet_id"], shown: "CHECK ('C','G')", say: "È un elenco, non una condizione. Manca chi deve stare in quell'elenco." },
    ],
    twin: {
      open: `Una palestra tiene traccia dei suoi istruttori. Il contratto può essere \`D\`, dipendente, o \`E\`, esterno.`,
      ask: `Completa la tabella: il nome ha fino a 20 caratteri, il contratto è una lettera, e il primo giorno di lavoro è una data vera.`,
      work: {
        type: "gaps", db: NOTHING, tones: INK, show: ["trainer"],
        text: `CREATE TABLE trainer
 (trainer_id SMALLINT,
  fname ⟦VARCHAR(20)⟧,
  contract CHAR(1) ⟦CHECK (contract IN ('D','E'))⟧,
  hired_on ⟦DATE⟧,
  CONSTRAINT pk_trainer ⟦PRIMARY KEY (trainer_id)⟧
 );`,
        tries: [
          { sql: "INSERT INTO trainer (trainer_id, fname, contract, hired_on)\nVALUES (1, 'Giulia', 'D', '2024-09-01');", ok: true },
          { sql: "INSERT INTO trainer (trainer_id, fname, contract, hired_on)\nVALUES (2, 'Giulia', 'E', '2025-01-15');", ok: true },
          { sql: "INSERT INTO trainer (trainer_id, fname, contract)\nVALUES (3, 'Omar', 'X');", ok: false, say: "È entrato un contratto che non esiste." },
          { sql: "INSERT INTO trainer (trainer_id, fname, hired_on)\nVALUES (4, 'Omar', '2025-06-31');", ok: false, say: "È entrato il 31 giugno." },
          { sql: "INSERT INTO trainer (trainer_id, fname, contract)\nVALUES (2, 'Omar', 'D');", ok: false, say: "Adesso due istruttori hanno il numero 2." },
        ],
      },
      solution: "Stavolta il check era da scrivere per intero, parola `CHECK` compresa. Due istruttrici si chiamano Giulia: la chiave è il numero.",
    },
  },
  {
    id: "iscritti", part: "Crea", title: "Una tabella da zero", minutes: 10, trains: ["crea", "vincolo", "null"],
    fresh: "La teoria aggiunge un vincolo alla volta. Qui l'istruzione è vuota, e le note del progetto vanno tradotte tutte insieme: una colonna ne vuole due.",
    open: `La palestra vuole una tabella degli iscritti. Qualcuno ha già fatto il lavoro sulla carta. Nell'ultima colonna ci sono le note, e lo sai: una nota sul progetto **non ferma nessuno**.

| Colonna | Tipo | Note |
| --- | --- | --- |
| member_id | smallint | chiave primaria |
| fname | varchar(20) | obbligatorio |
| lname | varchar(20) | obbligatorio |
| plan | char(1) | M mensile o A annuale, obbligatorio |
| weekly_visits | smallint | quante volte viene, almeno 1. Si può lasciare vuoto |`,
    ask: `Scrivi la \`CREATE TABLE\` di \`member\`, con tutte le note trasformate in regole. Dopo arrivano sette righe a provarla.`,
    work: {
      type: "sql", db: NOTHING, tones: INK, show: ["member"], rows: 9,
      start: `CREATE TABLE member
 (member_id SMALLINT,

 );`,
      want: `CREATE TABLE member
 (member_id SMALLINT,
  fname VARCHAR(20) NOT NULL,
  lname VARCHAR(20) NOT NULL,
  plan CHAR(1) NOT NULL CHECK (plan IN ('M','A')),
  weekly_visits SMALLINT CHECK (weekly_visits >= 1),
  CONSTRAINT pk_member PRIMARY KEY (member_id)
 );`,
      tries: [
        { sql: "INSERT INTO member (member_id, fname, lname, plan, weekly_visits)\nVALUES (1, 'Anna', 'Rossi', 'M', 1);", ok: true },
        { sql: "INSERT INTO member (member_id, fname, lname, plan)\nVALUES (2, 'Marco', 'Riva', 'A');", ok: true },
        { sql: "INSERT INTO member (member_id, fname, lname, plan)\nVALUES (3, 'Elena', 'Conti', 'S');", ok: false, say: "È entrato un abbonamento S, che non esiste." },
        { sql: "INSERT INTO member (member_id, fname, lname)\nVALUES (4, 'Luca', 'Moser');", ok: false, say: "Luca è entrato **senza abbonamento**: la colonna è rimasta null." },
        { sql: "INSERT INTO member (member_id, fname, lname, plan, weekly_visits)\nVALUES (5, 'Sara', 'Galli', 'M', 0);", ok: false, say: "Sara viene zero volte alla settimana, e la tabella l'ha accettata." },
        { sql: "INSERT INTO member (member_id, fname, plan)\nVALUES (6, 'Paola', 'A');", ok: false, say: "Paola è entrata senza cognome." },
        { sql: "INSERT INTO member (member_id, fname, lname, plan)\nVALUES (1, 'Dario', 'Neri', 'M');", ok: false, say: "Adesso due iscritti hanno il numero 1." },
      ],
    },
    path: [
      { from: "crea", quote: "In fondo c'è un vincolo", text: "Comincia dalle colonne: nome e tipo, separati da virgole. In fondo, dopo l'ultima virgola, il vincolo della chiave primaria." },
      { from: "vincolo", quote: "Si può attaccare alla riga della colonna", text: "Una regola su una colonna sola si può scrivere subito dopo il suo tipo, sulla stessa riga." },
      { from: "null", quote: "Per vietarlo si scrive NOT NULL dopo il tipo", text: "«Obbligatorio» in SQL si dice `NOT NULL`, dopo il tipo." },
      { from: "vincolo", quote: "Il check rifiuta solo quando la condizione è falsa di sicuro", text: "Un check rifiuta solo quando la condizione è falsa di sicuro. Un valore che manca non è né vero né falso." },
      { from: "so", text: "Allora quante regole servono su `plan`? E su `weekly_visits`, che può restare vuota?" },
    ],
    solution: {
      text: `\`plan\` e \`weekly_visits\` hanno tutte e due un check, ma si comportano in modo diverso con un valore che manca. Su \`plan\` è un errore, e serve anche \`NOT NULL\`. Su \`weekly_visits\` va bene, e il check da solo lo lascia passare: **è proprio quello che volevi**.

Quando rileggi una migrazione cerca le colonne con un \`CHECK\` e senza \`NOT NULL\`. A volte è una scelta, più spesso una dimenticanza.`,
    },
    traps: [
      { try: `CREATE TABLE member
 (member_id SMALLINT,
  fname VARCHAR(20) NOT NULL,
  lname VARCHAR(20) NOT NULL,
  plan CHAR(1) CHECK (plan IN ('M','A')),
  weekly_visits SMALLINT CHECK (weekly_visits >= 1),
  CONSTRAINT pk_member PRIMARY KEY (member_id));`, shown: "plan CHAR(1) CHECK (plan IN ('M','A'))", say: "«Se è solo M o A, vuoto non può essere.» Invece sì: il check non sa giudicare un valore che non c'è." },
      { try: `CREATE TABLE member
 (member_id SMALLINT,
  fname VARCHAR(20) NOT NULL,
  lname VARCHAR(20) NOT NULL,
  plan CHAR(1) NOT NULL CHECK (plan IN ('M','A')),
  weekly_visits SMALLINT NOT NULL CHECK (weekly_visits >= 1),
  CONSTRAINT pk_member PRIMARY KEY (member_id));`, shown: "weekly_visits SMALLINT NOT NULL …", say: "Troppo severa: Marco non ha detto quante volte viene, e il progetto glielo permette." },
      { try: `CREATE TABLE member
 (member_id SMALLINT,
  fname VARCHAR(20) NOT NULL,
  lname VARCHAR(20) NOT NULL,
  plan CHAR(1) NOT NULL CHECK (plan IN ('M','A')),
  weekly_visits SMALLINT CHECK (weekly_visits >= 1));`, shown: "Nessuna PRIMARY KEY", say: "Il nome `member_id` dice che è un identificativo, ma per il server è una colonna come le altre." },
    ],
    twin: {
      open: `Adesso i corsi. \`course\` ha quattro colonne: \`course_id\`, la chiave; \`title\`, fino a 20 caratteri, obbligatorio; \`seats\`, i posti, obbligatori e almeno 5; \`level\`, una lettera fra \`B\` (base) e \`I\` (intermedio), che può mancare quando il corso è per tutti.`,
      ask: `Scrivi la \`CREATE TABLE\` di \`course\`.`,
      work: {
        type: "sql", db: NOTHING, tones: INK, show: ["course"], rows: 8, start: `CREATE TABLE course
 (

 );`,
        want: `CREATE TABLE course
 (course_id SMALLINT,
  title VARCHAR(20) NOT NULL,
  seats SMALLINT NOT NULL CHECK (seats >= 5),
  level CHAR(1) CHECK (level IN ('B','I')),
  CONSTRAINT pk_course PRIMARY KEY (course_id)
 );`,
        tries: [
          { sql: "INSERT INTO course (course_id, title, seats, level)\nVALUES (1, 'Yoga', 12, 'B');", ok: true },
          { sql: "INSERT INTO course (course_id, title, seats)\nVALUES (2, 'Stretching', 5);", ok: true },
          { sql: "INSERT INTO course (course_id, title, seats)\nVALUES (3, 'Boxe', 4);", ok: false, say: "È entrato un corso da quattro posti." },
          { sql: "INSERT INTO course (course_id, title)\nVALUES (4, 'Nuoto');", ok: false, say: "È entrato un corso senza il numero dei posti." },
          { sql: "INSERT INTO course (course_id, title, seats, level)\nVALUES (5, 'Boxe', 10, 'X');", ok: false, say: "È entrato un livello X." },
          { sql: "INSERT INTO course (course_id, seats)\nVALUES (6, 10);", ok: false, say: "È entrato un corso senza titolo." },
          { sql: "INSERT INTO course (course_id, title, seats)\nVALUES (1, 'Pilates', 10);", ok: false, say: "Adesso due corsi hanno il numero 1." },
        ],
      },
      solution: "Due check, e uno solo ha bisogno di `NOT NULL`: è `seats`, perché i posti devono esserci sempre. `level` può mancare.",
    },
  },
  {
    id: "chi-fa-cosa", part: "Crea", title: "Chi fa quale corso", minutes: 9, trains: ["figlia", "crea", "doppia"],
    fresh: "favorite_food ha una madre sola, e il cibo è un testo. Qui le madri sono due, e una terza colonna tenta di entrare nella chiave.",
    open: `Iscritti e corsi ci sono, e sono due tabelle separate. Manca la cosa più importante: **chi si è iscritto a che cosa**. Una persona può fare più corsi e un corso ha più persone, ma nessuno si iscrive due volte allo stesso corso. La direttrice vuole anche sapere il giorno dell'iscrizione.`,
    ask: `Crea la tabella \`enrollment\`, con le colonne \`member_id\`, \`course_id\` e \`enrolled_on\`, che è una data. Non deve accettare iscritti o corsi che non esistono, né la stessa iscrizione due volte.`,
    work: {
      type: "sql", db: GYM_OPEN, others: [GYM_OPEN_B], tones: INK, show: ["member", "course", "enrollment"], rows: 10,
      start: `CREATE TABLE enrollment
 (member_id SMALLINT,

 );`,
      want: `CREATE TABLE enrollment
 (member_id SMALLINT,
  course_id SMALLINT,
  enrolled_on DATE,
  CONSTRAINT pk_enrollment PRIMARY KEY (member_id, course_id),
  CONSTRAINT fk_enrollment_member_id FOREIGN KEY (member_id)
    REFERENCES member (member_id),
  CONSTRAINT fk_enrollment_course_id FOREIGN KEY (course_id)
    REFERENCES course (course_id)
 );`,
      tries: [
        { sql: "INSERT INTO enrollment (member_id, course_id, enrolled_on)\nVALUES (1, 1, '2026-09-01');", ok: true },
        { sql: "INSERT INTO enrollment (member_id, course_id, enrolled_on)\nVALUES (1, 2, '2026-09-01');", ok: true },
        { sql: "INSERT INTO enrollment (member_id, course_id, enrolled_on)\nVALUES (2, 1, '2026-09-03');", ok: true },
        { sql: "INSERT INTO enrollment (member_id, course_id, enrolled_on)\nVALUES (1, 1, '2026-10-05');", ok: false, say: "Anna si è iscritta due volte allo stesso corso, in due giorni diversi." },
        { sql: "INSERT INTO enrollment (member_id, course_id, enrolled_on)\nVALUES (99, 1, '2026-09-04');", ok: false, say: "È entrata l'iscrizione della persona 99, che non esiste." },
        { sql: "INSERT INTO enrollment (member_id, course_id, enrolled_on)\nVALUES (2, 55, '2026-09-04');", ok: false, say: "È entrata un'iscrizione al corso 55, che non esiste." },
      ],
    },
    path: [
      { from: "figlia", quote: "Se una colonna non basta a rendere unica una riga, la chiave primaria ne usa due", text: "Prendi le colonne una alla volta. `member_id` si ripete quando qualcuno fa due corsi, `course_id` quando un corso ha due persone. Se una non basta, la chiave ne usa di più." },
      { from: "figlia", quote: "deve comparire fra i person_id di person", text: "Una chiave esterna dice: questo valore deve comparire in quell'altra tabella. Ognuna riguarda una tabella madre." },
      { from: "case", text: "Due colonne di `enrollment` parlano di altre tabelle. Quali? E `enrolled_on`, di che cosa parla?" },
      { from: "so", text: "Se mettessi anche la data nella chiave, Anna a settembre e Anna a ottobre sarebbero due righe diverse. La richiesta lo permette?" },
    ],
    solution: {
      text: `È \`favorite_food\` con **due madri**: ogni colonna della chiave è anche una chiave esterna, verso una tabella diversa. Questa forma si chiama spesso *tabella di collegamento*, e la incontri ogni volta che due cose stanno in un rapporto di molti con molti: studenti e corsi, attori e film, utenti e gruppi.

La data resta fuori dalla chiave, perché non serve a distinguere due iscrizioni: è solo un'informazione **su** quell'iscrizione.`,
    },
    traps: [
      { try: `CREATE TABLE enrollment
 (member_id SMALLINT,
  course_id SMALLINT,
  enrolled_on DATE,
  CONSTRAINT pk_enrollment PRIMARY KEY (member_id, course_id, enrolled_on),
  CONSTRAINT fk1 FOREIGN KEY (member_id) REFERENCES member (member_id),
  CONSTRAINT fk2 FOREIGN KEY (course_id) REFERENCES course (course_id));`, shown: "PRIMARY KEY (member_id, course_id, enrolled_on)", say: "«Più colonne ci sono, più è unica.» È il contrario: ogni colonna in più lascia entrare righe che prima erano doppioni." },
      { try: `CREATE TABLE enrollment
 (enrollment_id SMALLINT PRIMARY KEY,
  member_id SMALLINT,
  course_id SMALLINT,
  enrolled_on DATE,
  CONSTRAINT fk1 FOREIGN KEY (member_id) REFERENCES member (member_id),
  CONSTRAINT fk2 FOREIGN KEY (course_id) REFERENCES course (course_id));`, shown: "enrollment_id SMALLINT PRIMARY KEY", say: "Un numero inventato rende unica la riga, non l'iscrizione. E qui nessuno gli dà un valore, quindi non entra niente." },
      { try: `CREATE TABLE enrollment
 (member_id SMALLINT,
  course_id SMALLINT,
  enrolled_on DATE,
  CONSTRAINT pk_enrollment PRIMARY KEY (member_id, course_id),
  CONSTRAINT fk1 FOREIGN KEY (member_id) REFERENCES member (member_id));`, shown: "Una sola FOREIGN KEY", say: "Ricopiando `favorite_food` ne viene una. Lì però il cibo non puntava a niente, il corso sì." },
    ],
    twin: {
      open: `Torniamo a William e Susan. Vuoi registrare i loro viaggi: \`trip\`, con \`person_id\`, \`city\` e \`arrived_on\`. Chi ama una città ci torna, quindi la stessa persona può andare nella stessa città **più volte**. Quello che non deve entrare è lo stesso arrivo scritto due volte.`,
      ask: `Crea \`trip\`. La città è un testo fino a 20 caratteri, l'arrivo una data. Una persona che non esiste non viaggia.`,
      work: {
        type: "sql", db: BOOK, others: [BOOK_B], tones: INK, show: ["person", "trip"], rows: 8, start: `CREATE TABLE trip
 (

 );`,
        want: `CREATE TABLE trip
 (person_id SMALLINT,
  city VARCHAR(20),
  arrived_on DATE,
  CONSTRAINT pk_trip PRIMARY KEY (person_id, city, arrived_on),
  CONSTRAINT fk_trip_person_id FOREIGN KEY (person_id)
    REFERENCES person (person_id)
 );`,
        tries: [
          { sql: "INSERT INTO trip (person_id, city, arrived_on)\nVALUES (1, 'Vienna', '2026-05-01');", ok: true },
          { sql: "INSERT INTO trip (person_id, city, arrived_on)\nVALUES (1, 'Vienna', '2026-12-20');", ok: true },
          { sql: "INSERT INTO trip (person_id, city, arrived_on)\nVALUES (1, 'Lisbon', '2026-08-10');", ok: true },
          { sql: "INSERT INTO trip (person_id, city, arrived_on)\nVALUES (1, 'Vienna', '2026-05-01');", ok: false, say: "Lo stesso arrivo è scritto due volte." },
          { sql: "INSERT INTO trip (person_id, city, arrived_on)\nVALUES (99, 'Vienna', '2026-05-01');", ok: false, say: "È partita la persona 99, che non esiste." },
        ],
      },
      traps: [{ try: `CREATE TABLE trip (person_id SMALLINT REFERENCES person (person_id), city VARCHAR(20), arrived_on DATE, PRIMARY KEY (person_id, city));`, shown: "PRIMARY KEY (person_id, city)", say: "Così a Vienna si va una volta sola nella vita." }],
      solution: "Stavolta la data **entra** nella chiave, perché è lei a distinguere due viaggi. La domanda è sempre la stessa: quando due righe sono la stessa cosa, scritta due volte?",
    },
  },
  {
    id: "leggi-la-tabella", part: "Crea", title: "Una tabella che non hai fatto tu", minutes: 7, trains: ["descrivi", "vincolo", "doppia", "delete"],
    fresh: "La teoria spiega le colonne di \\d. Qui qualcuno ne ricava delle promesse sui dati, e tre non sono vere.",
    open: `Primo giorno su un progetto già avviato. La palestra ha una tabella \`member\` creata da qualcun altro, e tu chiedi al server com'è fatta. Un collega guarda lo stesso schermo e ti dice **che cosa ci puoi trovare dentro**. Non tutto quello che dice è scritto lì.`,
    scene: { id: "descrizione", title: "La risposta di \\d member", caption: "Prodotta con `psql` su un PostgreSQL vero." },
    ask: `Tocca le frasi che secondo te non reggono, poi controlla. Sotto ognuna dovrai dire che cosa è vero.`,
    work: {
      type: "spot", by: "Davide, seduto accanto a te",
      parts: [
        { text: "Quando inserisci un iscritto puoi non dare il `member_id`: lo mette il server.", say: "`generated by default as identity`: se non dai un numero, ci pensa lui." },
        { text: "Di ogni iscritto sappiamo che abbonamento ha: c'è un check che ammette solo M e A.", wrong: true, say: "Il check c'è, ma in `plan` la colonna Nullable è vuota.",
          fix: { answer: 2, options: [["Il check vale solo per le righe nuove, quelle vecchie possono avere altro", "Un check aggiunto alla tabella guarda anche le righe che ci sono già. Il problema è un altro."], ["Il check accetta anche altre lettere", "`ARRAY['M', 'A']` è l'elenco completo."], ["Può esserci M, A, oppure niente", "Null passa dal check. Per averlo sempre servirebbe `not null`."]] } },
        { text: "Un cognome di venticinque lettere viene rifiutato.", say: "`character varying(20)` è il nome lungo di `varchar(20)`." },
        { text: "Due iscritti con la stessa email non ci possono essere, perché la tabella ha una chiave primaria.", wrong: true, say: "La chiave primaria è su `member_id`, e l'email non è nominata da nessuna regola.",
          fix: { answer: 0, options: [["Possono esserci: basta che abbiano due `member_id` diversi", "La chiave rende uniche le righe, non le persone. Servirebbe `UNIQUE (email)`."], ["Possono esserci solo se l'email è scritta in modo diverso", "Anche identica: nessuno la confronta."], ["Non possono, perché email è un testo", "Il tipo dice che forma ha il valore, non quante volte compare."]] } },
        { text: "Se inserisci qualcuno dando solo nome e cognome, la riga entra.", say: "Le altre colonne `not null` sono solo `member_id`, che si riempie da sola. Il resto rimane null." },
        { text: "Se cancelli un iscritto che segue un corso, le sue iscrizioni in `enrollment` spariscono insieme a lui.", wrong: true, say: "L'ultima riga dice che `enrollment` punta qui, e una riga a cui altre puntano non si toglie.",
          fix: { answer: 1, options: [["Restano lì, e puntano a un numero che non c'è più", "È proprio quello che la chiave esterna impedisce."], ["Il server rifiuta, finché quelle iscrizioni ci sono", "Prima si tolgono le figlie, poi la madre. Lo hai visto con William."], ["Sparisce l'iscritto, e le iscrizioni passano a null", "Nessuno gliel'ha chiesto. E `member_id` in `enrollment` sta nella chiave primaria, che non può mancare."]] } },
      ],
    },
    path: [
      { from: "descrivi", quote: "Vuota vuol dire che manca not null", text: "Nella colonna Nullable, vuoto vuol dire che manca `not null`: il valore può non esserci." },
      { from: "doppia", quote: "La chiave primaria rende uniche le righe, non le persone", text: "La chiave primaria promette una cosa sola: non ci sono due righe con la stessa chiave." },
      { from: "delete", quote: "Una riga a cui altre puntano non si può togliere", text: "`Referenced by` elenca chi punta a questa tabella. E una riga a cui altre puntano non si può togliere." },
      { from: "so", text: "Per ogni frase cerca la riga dello schermo che la garantisce. Se quella riga non c'è, la frase è una speranza." },
    ],
    solution: { text: `Le tre frasi sbagliate hanno la stessa forma: c'è una regola, e il collega le fa promettere **più di quello che dice**. Un check non promette che il valore ci sia. Una chiave primaria non promette niente sulle altre colonne. Una chiave esterna non cancella al posto tuo.

È anche il modo di leggere la tabella di un progetto nuovo, prima di scrivere codice: ogni promessa che non trovi qui, la deve mantenere il tuo programma.` },
    traps: [
      { try: { on: { 4: true } }, shown: "«Senza abbonamento la riga non può entrare.»", say: "Le colonne obbligatorie sono scritte sullo schermo, e `plan` non è fra quelle." },
      { try: { on: { 1: true, 3: true } }, shown: "Trovare le prime due, e lasciar passare la cancellazione.", say: "Sembra comodo che sparisca tutto insieme. Ma nel dubbio il server non cancella niente." },
      { try: { on: { 1: true, 3: true, 5: true }, fix: { 1: 2, 3: 0, 5: 0 } }, shown: "«Le iscrizioni restano lì.»", say: "Sarebbero righe orfane. Impedirle è tutto il lavoro di una chiave esterna." },
    ],
  },
];
