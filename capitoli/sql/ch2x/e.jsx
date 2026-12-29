// Il giro completo, la banca, e una scelta da difendere
import { C } from "base";
import { BankCard, Hops } from "./draw.jsx";
import { INK, NOTHING } from "./data.js";

const TABLES = [
  { id: "customer", name: "customer", tone: C.client, draw: () => <BankCard kind="customer" /> },
  { id: "account", name: "account", tone: C.cache, draw: () => <BankCard kind="account" /> },
  { id: "product", name: "product", tone: C.server, draw: () => <BankCard kind="product" /> },
  { id: "transaction", name: "transaction", tone: C.ok, draw: () => <BankCard kind="transaction" /> },
];
const LINES = [
  { id: "una", name: "Una linea", tone: C.ok, draw: () => <Hops n={1} /> },
  { id: "due", name: "Due linee", tone: C.cache, draw: () => <Hops n={2} /> },
  { id: "tre", name: "Tre linee", tone: C.server, draw: () => <Hops n={3} /> },
];
export const exercises = [
  {
    id: "ricettario", part: "Il giro completo", title: "Dal quaderno alle tabelle", minutes: 20, trains: ["stesura", "rifinire", "crea", "figlia", "vincolo", "william"],
    fresh: "È tutto il percorso del capitolo in una volta, su un quaderno di ricette: disegno, due create, i dati. Nessun pezzo è già scritto.",
    open: `William tiene le ricette su un quaderno. Una riga per ricetta: titolo, minuti, e l'elenco degli ingredienti separati da virgole. Vuole sapere in un attimo **in quali ricette ci sono le uova**. Sai già che così non funziona, e sai che cosa fare. Le tabelle sono \`recipe\`, con \`recipe_id\`, \`title\` e \`minutes\`, e \`recipe_ingredient\`, con \`recipe_id\` e \`ingredient\`.`,
    scene: { id: "quaderno" },
    ask: `Crea le due tabelle, con le colonne in quest'ordine, e riempile con le due ricette: Pancakes è la 1, Omelette la 2. Testi fino a 30 caratteri. Il titolo è obbligatorio, i minuti possono mancare ma se ci sono sono più di zero, e una ricetta non ripete un ingrediente.`,
    work: {
      type: "sql", db: NOTHING, tones: INK, show: ["recipe", "recipe_ingredient"], rows: 16,
      start: `-- 1. la tabella madre

-- 2. la tabella figlia

-- 3. le ricette, e poi i loro ingredienti
`,
      want: `CREATE TABLE recipe
 (recipe_id SMALLINT,
  title VARCHAR(30) NOT NULL,
  minutes SMALLINT CHECK (minutes > 0),
  CONSTRAINT pk_recipe PRIMARY KEY (recipe_id)
 );

CREATE TABLE recipe_ingredient
 (recipe_id SMALLINT,
  ingredient VARCHAR(30),
  CONSTRAINT pk_recipe_ingredient PRIMARY KEY (recipe_id, ingredient),
  CONSTRAINT fk_recipe_ingredient_recipe_id FOREIGN KEY (recipe_id)
    REFERENCES recipe (recipe_id)
 );

INSERT INTO recipe (recipe_id, title, minutes) VALUES (1, 'Pancakes', 20);
INSERT INTO recipe (recipe_id, title, minutes) VALUES (2, 'Omelette', 10);

INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (1, 'farina');
INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (1, 'uova');
INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (1, 'latte');
INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (2, 'uova');
INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (2, 'burro');`,
      tries: [
        { sql: "INSERT INTO recipe (recipe_id, title)\nVALUES (3, 'Caponata');", ok: true },
        { sql: "INSERT INTO recipe_ingredient (recipe_id, ingredient)\nVALUES (2, 'latte');", ok: true },
        { sql: "INSERT INTO recipe (recipe_id, title, minutes)\nVALUES (4, 'Aria fritta', 0);", ok: false, say: "È entrata una ricetta che si fa in zero minuti." },
        { sql: "INSERT INTO recipe (recipe_id, minutes)\nVALUES (5, 15);", ok: false, say: "È entrata una ricetta senza titolo." },
        { sql: "INSERT INTO recipe (recipe_id, title)\nVALUES (1, 'Tiramisù');", ok: false, say: "Adesso due ricette hanno il numero 1." },
        { sql: "INSERT INTO recipe_ingredient (recipe_id, ingredient)\nVALUES (1, 'uova');", ok: false, say: "Le uova dei pancake sono scritte due volte." },
        { sql: "INSERT INTO recipe_ingredient (recipe_id, ingredient)\nVALUES (99, 'sale');", ok: false, say: "È entrato un ingrediente della ricetta 99, che non esiste." },
      ],
    },
    path: [
      { from: "rifinire", quote: "una riga per ogni cibo", text: "Un elenco esce dalla tabella e si allunga verso il basso: una riga per ogni ingrediente. Quante righe fanno le due ricette?" },
      { from: "crea", quote: "ripete il progetto riga per riga", text: "Scrivi prima `recipe`, che non dipende da nessuno. Una riga per colonna, la chiave in fondo." },
      { from: "figlia", quote: "due colonne insieme", text: "In `recipe_ingredient` «uova» compare due volte e la ricetta 1 tre volte. La chiave è fatta delle due colonne insieme." },
      { from: "vincolo", quote: "quindi puoi scrivere anche CHECK (price > 0)", text: "«Più di zero, ma può mancare» è un check da solo. «Obbligatorio» è l'altra regola." },
      { from: "so", text: "L'ordine di tutto il resto viene da una domanda sola: chi punta a chi? Vale per le due create, e vale per gli insert." },
    ],
    solution: {
      text: `Adesso la domanda di William è una condizione semplice: \`SELECT recipe_id FROM recipe_ingredient WHERE ingredient = 'uova'\`. Sul quaderno bisognava leggere dentro un testo.

Se vuoi rifare il giro senza aiuti, in fondo al capitolo di teoria c'è la sfida della *watchlist*: è lo stesso percorso, con una tabella in più.`,
      scene: "ricette", title: "Le stesse ricette, divise", caption: "Scegli un ingrediente. Le righe accese vengono dalla query qui sopra, eseguita sulle due tabelle.",
    },
    traps: [
      { try: `CREATE TABLE recipe (recipe_id SMALLINT PRIMARY KEY, title VARCHAR(30) NOT NULL, minutes SMALLINT CHECK (minutes > 0));
CREATE TABLE recipe_ingredient (recipe_id SMALLINT REFERENCES recipe (recipe_id), ingredient VARCHAR(60), PRIMARY KEY (recipe_id));
INSERT INTO recipe (recipe_id, title, minutes) VALUES (1, 'Pancakes', 20);
INSERT INTO recipe (recipe_id, title, minutes) VALUES (2, 'Omelette', 10);
INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (1, 'farina, uova, latte');
INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (2, 'uova, burro');`, shown: "VALUES (1, 'farina, uova, latte')", say: "La tabella nuova c'è, ma l'elenco è ancora un elenco. Hai cambiato stanza al problema." },
      { try: `CREATE TABLE recipe (recipe_id SMALLINT PRIMARY KEY, title VARCHAR(30) NOT NULL, minutes SMALLINT CHECK (minutes > 0));
CREATE TABLE recipe_ingredient (recipe_id SMALLINT, ingredient VARCHAR(30), PRIMARY KEY (recipe_id, ingredient));
INSERT INTO recipe (recipe_id, title, minutes) VALUES (1, 'Pancakes', 20);
INSERT INTO recipe (recipe_id, title, minutes) VALUES (2, 'Omelette', 10);
INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (1, 'farina');
INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (1, 'uova');
INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (1, 'latte');
INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (2, 'uova');
INSERT INTO recipe_ingredient (recipe_id, ingredient) VALUES (2, 'burro');`, shown: "Nessuna FOREIGN KEY", say: "I dati di oggi sono giusti, quindi sembra tutto a posto. La chiave esterna serve per quelli di domani." },
      { try: `CREATE TABLE recipe_ingredient (recipe_id SMALLINT REFERENCES recipe (recipe_id), ingredient VARCHAR(30), PRIMARY KEY (recipe_id, ingredient));
CREATE TABLE recipe (recipe_id SMALLINT PRIMARY KEY, title VARCHAR(30) NOT NULL, minutes SMALLINT CHECK (minutes > 0));`, shown: "CREATE TABLE recipe_ingredient …, poi recipe", say: "La figlia nomina una tabella che non esiste ancora. Anche con `CREATE TABLE` la madre viene prima." },
    ],
  },
  {
    id: "banca", part: "La banca", title: "Una giornata allo sportello", minutes: 6, trains: ["banca", "mappa"],
    fresh: "La teoria descrive le undici tabelle e fa una domanda su un secondo conto. Qui arrivano persone con richieste, e la parola che usano porta spesso alla tabella sbagliata.",
    open: `Lo schema della banca ti accompagna fino alla fine del libro, quindi conviene averlo in mano. Una mattina in filiale: succedono sei cose, e ognuna fa nascere **una riga nuova** in una di queste quattro tabelle. Altre tabelle possono riceverne una, ma qui guardiamo solo queste.`,
    ask: `Per ogni fatto, in quale delle quattro tabelle nasce la riga?`,
    work: {
      type: "sort", groups: TABLES,
      cases: [
        { id: "prestito", text: "Paolo, che è già cliente, ⟦ottiene un prestito per l'auto⟧. La banca li fa da anni.", in: "account", no: { product: "Il prestito per l'auto esiste già fra le cose che la banca offre. Che cosa c'è di nuovo oggi?" }, say: "Il prodotto c'era. Nuovo è il prestito **di Paolo**, cioè quel servizio aperto da qualcuno." },
        { id: "azienda", text: "Un'azienda ⟦si registra per la prima volta⟧. Il conto lo aprirà la settimana prossima.", in: "customer", no: { account: "Il conto arriva la settimana prossima." }, say: "Un cliente può non avere ancora nessun conto. Nasce anche una riga in `business`, il suo sottotipo." },
        { id: "interessi", text: "Di notte, senza che nessuno faccia niente, sul conto di Maria ⟦vengono accreditati gli interessi⟧.", in: "transaction", no: { account: "Il conto di Maria c'era già. È successo qualcosa **a** quel conto." }, say: "Un movimento, anche se nessuno era allo sportello. Il cassiere resterà null." },
        { id: "giovani", text: "La direzione annuncia un ⟦conto nuovo per chi ha meno di 26 anni⟧. Da domani si può aprire.", in: "product", no: { account: "Quanti ne sono già stati aperti?" }, say: "È un'offerta. Finché non lo apre qualcuno, in `account` non c'è niente." },
        { id: "figlio", text: "Maria porta il figlio, che ⟦non è mai stato cliente⟧, e lo fa registrare.", in: "customer", say: "È un cliente nuovo, anche se la madre c'è già." },
        { id: "prelievo", text: "Lo stesso figlio, più tardi, ⟦preleva 20 euro⟧ dal conto che gli hanno aperto.", in: "transaction", say: "Un altro movimento." },
      ],
    },
    path: [
      { from: "banca", quote: "product è un servizio della banca, e account è quel servizio aperto da qualcuno", text: "`product` è un servizio della banca. `account` è quel servizio aperto da qualcuno." },
      { from: "mappa", quote: "il cliente ha dei conti, i conti hanno dei movimenti", text: "Sul diagramma: il cliente ha dei conti, i conti hanno dei movimenti." },
      { from: "case", text: "Molte frasi nominano un conto, ma il conto in quasi tutte c'era già, o non c'è ancora." },
      { from: "so", text: "Chiediti che cosa **ieri non c'era**: una persona, un'offerta, un'offerta aperta da una persona, o un fatto capitato a un conto?" },
    ],
    solution: { text: `La coppia che inganna è \`product\` e \`account\`, perché nella lingua di tutti i giorni si chiamano nello stesso modo: «un conto». Uno è la voce sul listino, l'altro è quello che hai aperto tu.

La stessa coppia torna in quasi ogni progetto: un corso e la tua iscrizione, un piano e il tuo abbonamento, un titolo e la tua posizione.` },
    traps: [
      { try: { giovani: "account" }, shown: "«È un conto, quindi va in account.»", say: "È un tipo di conto. Finché nessuno lo apre, è solo una riga del listino." },
      { try: { interessi: "account" }, shown: "«Cambia il conto di Maria.»", say: "Il saldo cambia, ma una riga nuova nasce dove si scrive che cosa è successo." },
    ],
    twin: {
      open: `Adesso il contrario: le righe ci sono, e vuoi sapere qualcosa. Riapri il diagramma della teoria, che trovi qui accanto fra le lezioni, e conta **quante linee** devi percorrere per la strada più corta.`,
      ask: `Una, due o tre linee?`,
      work: {
        type: "sort", groups: LINES,
        cases: [
          { id: "nome-prodotto", text: "⟦Da un conto al nome del suo prodotto⟧.", in: "una", say: "`account` e `product` sono collegate da `product_cd`." },
          { id: "tipo", text: "⟦Da un conto al nome del tipo di prodotto⟧: prestiti, risparmio e così via.", in: "due", no: { una: "In `account` c'è il codice del prodotto. E il tipo dove sta scritto?" }, say: "Passando da `product`." },
          { id: "cassiere", text: "⟦Da un movimento al cognome del cassiere⟧ che l'ha fatto.", in: "una", no: { due: "Il conto qui non serve: guarda le chiavi esterne di `transaction`." }, say: "`teller_emp_id` porta dritto a `employee`." },
          { id: "tipo-movimento", text: "⟦Da un movimento al nome del tipo di prodotto⟧ del suo conto.", in: "tre", say: "`transaction`, `account`, `product`, `product_type`." },
          { id: "reparto", text: "⟦Da un movimento al nome del reparto⟧ del cassiere.", in: "due", say: "Prima `employee`, poi `department`." },
          { id: "filiale", text: "⟦Da un conto al nome della filiale⟧ dove è stato aperto.", in: "una", no: { due: "Non serve passare dall'impiegato: `account` ha una linea sua verso `branch`." }, say: "`open_branch_id`." },
        ],
      },
      solution: "Ogni linea che hai percorso sarà un join. Nel capitolo 5 scriverai proprio queste, e la strada la sai già.",
    },
  },
  {
    id: "disdetta", part: "Difendi", title: "Perché se ne vanno?", minutes: 8, trains: ["quanto", "vincolo", "rifinire"],
    fresh: "La teoria mette in scena la scelta fra testo libero ed elenco, e la lascia aperta. Qui le due parti hanno tutte e due ragione, e bisogna uscirne con una tabella.",
    open: `Quando qualcuno disdice, la palestra vuole registrare il motivo. La direttrice chiede: «Ogni mese voglio sapere **quanti** se ne vanno per il prezzo». Chi sta al banco risponde: «Se mettete un menu, tutti sceglieranno *altro*. Le cose utili le dicono **a parole loro**». Propongono una colonna sola, \`reason varchar(200)\`.`,
    ask: `Come la progetti, e come lo spieghi a tutti e due? Due o tre frasi, come in un colloquio.`,
    work: {
      type: "why",
      model: "Sono due domande diverse, quindi due colonne. Per contare serve un elenco chiuso: `reason_id`, chiave esterna verso una tabella dei motivi e obbligatoria. Con il testo libero «prezzo», «troppo caro» e «costa molto» sarebbero tre motivi diversi. Accanto metto `note`, un testo che può restare vuoto, per quello che la persona racconta davvero. Quando nelle note torna sempre la stessa cosa, diventa una voce nuova dell'elenco.",
      points: [
        { say: "Per contare serve un elenco da cui scegliere: scritto a mano, lo stesso motivo diventa tanti testi diversi.", from: "quanto" },
        { say: "Con il solo elenco si perde quello che la persona voleva dire.", from: "quanto" },
        { say: "Quindi due colonne, perché sono due informazioni: il motivo scelto e la nota.", from: "rifinire" },
        { say: "Il motivo è controllato dal database, con una tabella e una chiave esterna o con un check. La nota può mancare.", from: "vincolo" },
        { say: "Una tabella dei motivi batte un check quando l'elenco cambia: una voce nuova è una riga, non una modifica alla tabella.", from: "quanto", bonus: true },
      ],
    },
    path: [
      { from: "quanto", quote: "le persone non devono scrivere: devono scegliere da un elenco", text: "Per contare in modo affidabile le persone devono scegliere da un elenco, non scrivere." },
      { from: "quanto", quote: "hai la voce dell'elenco, non quello che la persona voleva dire", text: "Con l'elenco però resta la voce scelta, non quello che la persona voleva dire." },
      { from: "case", text: "La direttrice vuole un numero. Chi sta al banco vuole leggere. Stanno chiedendo la stessa informazione?" },
      { from: "so", text: "Se le informazioni sono due, chi ha detto che la colonna dev'essere una?" },
    ],
    solution: {},
  },
];
