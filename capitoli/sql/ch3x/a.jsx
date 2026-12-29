// Leggi: il viaggio di una query, dove si ferma, quale clausola tocca, che cosa lascia passare una condizione
import { C } from "base";
import { ByOrder, BySelect, ByWhere, Ran, Refused, Unplugged } from "./draw.jsx";
import { DATED, INK, PAID } from "./data.js";

const STOPS = [
  { id: "cavo", name: "Non c'è connessione", tone: C.bad, draw: () => <Unplugged /> },
  { id: "controlli", name: "Fermata dai controlli", tone: C.cache, draw: () => <Refused /> },
  { id: "eseguita", name: "È partita", tone: C.ok, draw: () => <Ran /> },
];
const PARTS = [
  { id: "select", name: "select", tone: C.server, draw: () => <BySelect /> },
  { id: "where", name: "where", tone: C.bad, draw: () => <ByWhere /> },
  { id: "order", name: "order by", tone: C.client, draw: () => <ByOrder /> },
];
export const exercises = [
  {
    id: "viaggio", part: "Leggi", title: "Da Invio alla risposta", minutes: 5, trains: ["connessione", "controlli", "clausole", "risposta"],
    fresh: "La teoria racconta il viaggio in quattro lezioni separate. Qui è uno solo, e un passo non succede mai.",
    open: `Un programma si collega alla banca e lancia una query, la prima della giornata:

\`SELECT account_id, avail_balance FROM account WHERE product_cd = 'CHK' ORDER BY avail_balance;\``,
    ask: `Metti in fila quello che succede. Per le clausole segui l'ordine logico, quello della teoria. Un cartello non serve.`,
    work: {
      type: "order",
      steps: [
        { id: "nome", text: "Il server riconosce nome utente e password, e dà al programma un cavo con un numero." },
        { id: "esame", text: "Il server guarda se l'utente può leggere `account`, e se la frase è scritta bene.", needs: { nome: "La query non ha ancora un cavo su cui viaggiare, e il server non sa di chi sono i permessi da guardare." } },
        { id: "strada", text: "Qualcuno guarda gli indici che esistono e decide come arrivare ai conti.", needs: { esame: "Sta scegliendo la strada per una query che forse verrà rifiutata." } },
        { id: "tavolo", text: "Sul tavolo ci sono i conti, tutti e con tutte le colonne.", needs: { strada: "Nessuno ha ancora deciso come andarli a prendere." } },
        { id: "chk", text: "Restano solo i conti `CHK`.", needs: { tavolo: "Non c'è ancora nessuna riga da scartare." } },
        { id: "due", text: "Di ogni conto rimangono due valori.", needs: { chk: "Con due valori soli, `account_id` e `avail_balance`, non si vede più quali conti sono `CHK`." } },
        { id: "fila", text: "Le righe si dispongono dal saldo più basso.", needs: { due: "`order by` mette in fila le righe finali: prima vanno preparate." } },
        { id: "salva", text: "Il risultato viene scritto sul disco, in una tabella nuova.", extra: "Non succede mai: un risultato ha righe e colonne come una tabella, ma nessuno lo conserva. Vive nel programma che l'ha chiesto." },
      ],
    },
    path: [
      { from: "connessione", quote: "Prima di qualsiasi query succede una cosa sola", text: "Prima di qualsiasi query succede una cosa sola, e riguarda chi sei." },
      { from: "controlli", quote: "Prima qualcuno guarda se puoi farla e se è scritta bene, poi qualcun altro decide come farla", text: "Poi due persone diverse: una dice se si può, l'altra decide come." },
      { from: "clausole", quote: "Prima le tabelle, poi le righe, poi le colonne, e per ultimo l'ordine", text: "Le clausole hanno il loro ordine: tabelle, righe, colonne, e la fila per ultima." },
      { from: "so", text: "Guarda che cosa chiede `where`: il prodotto. Se le colonne fossero già ridotte a due, il prodotto si vedrebbe ancora?" },
    ],
    solution: { text: `Il punto dove si sbaglia più spesso è in mezzo: **prima le righe, poi le colonne**. \`product_cd\` non è fra le colonne scelte, eppure serve per scegliere i conti. Quindi deve essere ancora sul tavolo quando lavora \`where\`.

Quando una query ti dà un errore strano su una colonna, rifai questa fila. Chiediti: in quel momento, quella colonna c'era?` },
    traps: [
      { try: ["nome", "esame", "strada", "tavolo", "due", "chk", "fila"], shown: "«Prima select, è scritta per prima.»", say: "Con due colonne soltanto, `where` non trova più `product_cd`." },
      { try: ["nome", "strada", "esame", "tavolo", "chk", "due", "fila"], shown: "«Prima scelgo la strada, poi guardo se posso.»", say: "Scegliere la strada costa lavoro. Non si fa per una query che non può partire." },
      { try: ["nome", "esame", "strada", "tavolo", "chk", "due", "fila", "salva"], shown: "«Il risultato è una tabella, quindi viene salvato.»", say: "Ha la forma di una tabella, ma non è una tabella permanente." },
    ],
    twin: {
      open: `Una pagina del noleggio cerca il cliente con una certa email, poi i suoi noleggi. Il programma si collega una volta sola, e stamattina quella email **non è di nessuno**.`,
      ask: `Metti in fila quello che succede. Anche qui un cartello non serve.`,
      work: {
        type: "order",
        steps: [
          { id: "cavo", text: "Il programma riceve una connessione." },
          { id: "prima", text: "Il server controlla la query sull'email.", needs: { cavo: "Non c'è ancora un cavo su cui mandarla." } },
          { id: "zero", text: "Tornano le colonne del cliente, e zero righe.", needs: { prima: "La query non è ancora stata controllata: non può essere già finita." } },
          { id: "decide", text: "Il programma vede che la riga non c'è, e lascia perdere i noleggi.", needs: { zero: "Non lo può sapere, finché la risposta non torna." } },
          { id: "chiude", text: "Il programma lascia andare la connessione.", needs: { decide: "Se nella pagina ci fossero dei noleggi da cercare, il cavo servirebbe ancora." } },
          { id: "errore", text: "Il server segnala un errore, perché l'email non esiste.", extra: "Zero righe non sono un errore: la domanda era giusta, e la risposta è «nessuno»." },
        ],
      },
      solution: "Il cartello da scartare è l'errore. Il server ha fatto il suo lavoro: è il **programma** che deve sapere che cosa fare quando la riga non c'è.",
    },
  },
  {
    id: "dove-si-ferma", part: "Leggi", title: "Sette segnalazioni", minutes: 6, trains: ["controlli", "connessione", "risposta"],
    fresh: "La teoria mostra tre messaggi e dice da dove vengono. Qui arrivano come li scrivono le persone, e alcune chiamano «errore» quello che non lo è.",
    open: `Sei di turno, e il noleggio ha un problema al giorno. Sai già che una query passa da tre momenti: ottenere una connessione, superare i controlli, essere eseguita. Il primo favore che puoi farti è capire **fin dove è arrivata**.`,
    ask: `Per ogni segnalazione: fin dove è arrivata la richiesta?`,
    work: {
      type: "sort", groups: STOPS,
      cases: [
        { id: "form", text: "«Ho cambiato una parola nella query e adesso leggo ⟦`syntax error at or near \"FORM\"`⟧.»", in: "controlli", say: "Il server ha letto la frase e non l'ha capita: `FORM` al posto di `FROM`." },
        { id: "lunedi", text: "«Lunedì alle nove il sito dà errore a tutti: ⟦`too many clients already`⟧. Le query sono quelle di venerdì.»", in: "cavo", no: { controlli: "Se le query sono le stesse, chi avrebbe dovuto rifiutarle?" }, say: "Le prese sono finite. Nessuna query è nemmeno arrivata a farsi controllare." },
        { id: "vuoto", text: "«La ricerca è rotta! Scrivo «Rossi» e ⟦non esce nessuno, solo `(0 rows)`⟧.»", in: "eseguita", no: { controlli: "Un controllo che non passa lascia un messaggio. Qui c'è una risposta." }, say: "Ha funzionato: la risposta è «nessuno». Forse Rossi è scritto in un altro modo." },
        { id: "stipendi", text: "«Con l'utente del sito provo a leggere gli stipendi: ⟦`permission denied for table salary`⟧.»", in: "controlli", no: { cavo: "Il server sa chi sei, e che cosa puoi leggere. Come farebbe, senza connessione?" }, say: "Sei collegato, con un utente che quella tabella non può vederla." },
        { id: "caffe", text: "«Il report ⟦gira da venti minuti⟧. Nessun messaggio.»", in: "eseguita", no: { controlli: "I controlli l'hanno lasciata passare. Venti minuti per fare che cosa?" }, say: "È in esecuzione. Qui si guarda il piano, non la sintassi." },
        { id: "password", text: "«Dal computer nuovo non parte niente: ⟦`password authentication failed`⟧.»", in: "cavo", no: { controlli: "Il permesso mancante non è su una tabella. È all'ingresso." }, say: "Nome o password non vanno: niente connessione." },
        { id: "doppi", text: "«La lista dei clienti ⟦ne mostra alcuni tre volte⟧.»", in: "eseguita", say: "Ha risposto alla domanda che le hanno fatto. La domanda era un'altra." },
      ],
    },
    path: [
      { from: "connessione", quote: "Se nome e password sono giusti, il server crea una connessione", text: "Senza nome, password e una presa libera non c'è connessione. In quel caso la query non è mai partita." },
      { from: "controlli", quote: "I messaggi sono distinti, perché vengono da controlli diversi", text: "Chi si ferma ai controlli lascia un messaggio, e il messaggio dice quale controllo." },
      { from: "risposta", quote: "Zero righe sono una risposta", text: "Zero righe sono una risposta." },
      { from: "so", text: "Allora chiediti: in questa segnalazione c'è un messaggio del server, o c'è un risultato che non piace a qualcuno?" },
    ],
    solution: { text: `Quando dicono «è rotto» possono essere tre lavori diversi. Senza connessione guardi la password, la rete, o chi tiene occupate le prese. Ai controlli leggi il messaggio, che di solito basta. Se la query è partita, **il server non ha niente da dirti**: devi guardare la query, o i dati.

Le segnalazioni più difficili sono quelle dell'ultimo gruppo, proprio perché nessun messaggio ti aiuta.` },
    traps: [
      { try: { vuoto: "controlli" }, shown: "«Non esce niente, quindi si è fermata.»", say: "È uscito un risultato, con zero righe." },
      { try: { lunedi: "controlli" }, shown: "«È un errore, quindi è la query.»", say: "Venerdì le stesse query andavano. Mancano le prese." },
    ],
    twin: {
      open: `Un'altra settimana, un'altra applicazione: la palestra. Stessa domanda.`,
      ask: `Fin dove è arrivata la richiesta?`,
      work: {
        type: "sort", groups: STOPS,
        cases: [
          { id: "media", text: "«La media degli abbonamenti ⟦è sbagliata⟧, me ne sono accorto rifacendo il conto a mano.»", in: "eseguita", say: "Nessuno si è lamentato, tranne te." },
          { id: "virgola", text: "«⟦`syntax error at or near \"lname\"`⟧. Eppure `lname` è una colonna che esiste.»", in: "controlli", no: { eseguita: "Se fosse stata eseguita avresti delle righe." }, say: "Il problema è la frase attorno a `lname`: forse manca una virgola prima." },
          { id: "spento", text: "«⟦Il server è stato spento⟧ per la manutenzione, e la finestra aperta ieri non risponde.»", in: "cavo", say: "La connessione finisce quando il programma la lascia o il server la chiude." },
          { id: "vista", text: "«La direttrice ⟦legge la vista dei corsi ma non la tabella⟧ `trainer`: `permission denied`.»", in: "controlli", say: "È collegata, e per la vista il permesso ce l'ha." },
          { id: "nessun-corso", text: "«Sulla pagina di agosto c'è scritto ⟦«nessun corso»⟧.»", in: "eseguita", no: { controlli: "Chi ha scritto quella frase? Il server, o il programma che ha ricevuto zero righe?" }, say: "Zero righe, gestite bene da chi ha scritto la pagina." },
        ],
      },
      solution: "La più insidiosa è la media sbagliata: nessun errore, nessuna riga che manca. Le query che arrivano in fondo sono le uniche che possono **mentire**.",
    },
  },
  {
    id: "quale-clausola", part: "Leggi", title: "Sì, ma cambiala così", minutes: 5, trains: ["clausole", "select", "doppioni", "verso"],
    fresh: "La teoria va dalla clausola al suo compito. Qui si parte da una richiesta detta a voce, e bisogna sapere dove mettere le mani prima ancora di scrivere.",
    open: `Hai mostrato a Marta, che gestisce il noleggio, l'elenco delle bici: \`SELECT model, kind, daily_price FROM bike WHERE status = 'ok' ORDER BY model;\`. Le piace. Però.`,
    ask: `Ogni richiesta cambia **una** clausola. Quale?`,
    work: {
      type: "sort", groups: PARTS,
      cases: [
        { id: "care", text: "«⟦Per prime le più care⟧, sono quelle che voglio dare via.»", in: "order", no: { where: "Vuole che le altre spariscano?" }, say: "Le righe sono le stesse. Cambia la fila." },
        { id: "tipo", text: "«La colonna del tipo ⟦non serve⟧, si capisce dal modello.»", in: "select", no: { where: "Le bici restano tutte. È una colonna che se ne va." }, say: "Una colonna in meno, le stesse righe." },
        { id: "venti", text: "«⟦Quelle sotto i 20 euro lasciale fuori⟧.»", in: "where", no: { order: "In fondo all'elenco ci sarebbero ancora." }, say: "Righe che non interessano." },
        { id: "sconto", text: "«Accanto al prezzo fammi vedere ⟦anche quello con lo sconto⟧.»", in: "select", no: { where: "Quale bici dovrebbe sparire?" }, say: "Un'espressione in più. Non c'è in nessuna tabella, e non serve che ci sia." },
        { id: "titolo", text: "«⟦In testa scrivi «prezzo»⟧, `daily_price` non lo capisce nessuno.»", in: "select", say: "Un alias di colonna." },
        { id: "riparazione", text: "«⟦Metti anche quelle in riparazione⟧.»", in: "where", no: { select: "`select` decide che cosa vedi di ogni bici. E queste bici, adesso, dove si perdono?" }, say: "Per far **entrare** delle righe si cambia la condizione che le tiene fuori." },
        { id: "tipi", text: "«Anzi, lascia stare le bici: dimmi solo ⟦quali tipi abbiamo, ognuno una volta⟧.»", in: "select", no: { where: "Quale condizione su una riga può sapere se il suo tipo è già uscito?" }, say: "`SELECT DISTINCT kind`. È l'unico caso in cui `select` cambia il numero delle righe." },
      ],
    },
    path: [
      { from: "select", quote: "Le righe le decidono from e where. select decide la larghezza del risultato, non l'altezza", text: "`where` cambia l'altezza del risultato, `select` la larghezza." },
      { from: "clausole", quote: "Mette in ordine le righe del risultato finale", text: "`order by` non aggiunge e non toglie niente." },
      { from: "doppioni", quote: "Se vuoi un numero per ogni cliente, scrivi DISTINCT subito dopo SELECT", text: "C'è una parola che toglie righe e non sta in `where`. Dove si scrive?" },
      { from: "so", text: "Per ogni richiesta immagina il foglio prima e dopo: è cambiata l'altezza, la larghezza, o soltanto la fila?" },
    ],
    solution: { text: `Prima di toccare una query che funziona, chiediti che forma ha la richiesta: più stretta, più corta, o in un altro ordine. Dopo sai già su quale riga mettere il cursore, e soprattutto **quali righe non toccare**.

«Metti anche quelle in riparazione» inganna perché suona come un'aggiunta. Ma le bici c'erano già: era \`where\` a mandarle via.` },
    traps: [
      { try: { riparazione: "select" }, shown: "«Devo aggiungere, quindi select.»", say: "`select` aggiunge colonne. Qui mancano delle bici." },
      { try: { tipi: "where" }, shown: "«Tolgo delle righe, quindi where.»", say: "`where` guarda una riga alla volta. Non sa se quel tipo è già passato." },
    ],
    twin: {
      open: `Il direttore della banca ha davanti \`SELECT lname, title, start_date FROM employee WHERE title = 'Teller' ORDER BY lname;\`.`,
      ask: `Quale clausola cambia?`,
      work: {
        type: "sort", groups: PARTS,
        cases: [
          { id: "capi", text: "«⟦Voglio vedere anche i capi cassa⟧.»", in: "where", no: { select: "Nell'elenco entrano persone nuove, o informazioni nuove?" }, say: "`OR title = 'Head Teller'`: più righe." },
          { id: "anzianita", text: "«⟦Dal più vecchio all'ultimo arrivato⟧.»", in: "order", say: "Per data." },
          { id: "maiuscolo", text: "«I cognomi ⟦tutti in maiuscolo⟧, come sui cartellini.»", in: "select", say: "`UPPER(lname)`: si calcola per ogni riga." },
          { id: "nuovi", text: "«⟦Chi è arrivato prima del 2006 lo conosco già⟧, non serve.»", in: "where", no: { order: "In fondo o in cima, li vedrebbe ancora." }, say: "Righe da scartare." },
          { id: "ruolo", text: "«⟦Il ruolo toglilo⟧, sono tutti cassieri.»", in: "select", no: { where: "Se togli la condizione tornano tutti gli altri." }, say: "Sparisce dalla `select`, e resta nella `where`." },
        ],
      },
      solution: "L'ultima richiesta vale tutto l'esercizio: `title` esce da `select` e **rimane in `where`**. Una colonna può servire a scegliere le righe senza farsi vedere.",
    },
  },
  {
    id: "che-cosa-passa", part: "Leggi", title: "I noleggi da controllare", minutes: 7, trains: ["parentesi", "where"],
    fresh: "La teoria mostra il guaio sui cassieri, con le due risposte affiancate. Qui c'è solo la query, le righe vanno giudicate una per una, e dopo bisogna dire che cosa voleva chi l'ha scritta.",
    open: `Marta vuole ricontrollare alcuni noleggi: «quelli ancora aperti e quelli lunghi, da cinque giorni in su. Ma **solo sopra i 100 euro**, gli altri non valgono il mio tempo». Un collega ha scritto la query così, su due righe. Prima di eseguirla, leggila come la legge il server.`,
    ask: `Quali noleggi escono dalla query del collega?`,
    work: {
      type: "predict", db: PAID, tones: INK, table: "rental", max: 1,
      sql: `SELECT rental_id, days, paid, status\nFROM rental\nWHERE status = 'open' OR days >= 5\n  AND paid > 100;`,
      then: { q: "Marta voleva altro. Che cosa riceve in più?", answer: 0, options: [
        ["Noleggi aperti da pochi euro", "Sì: a quelli aperti nessuno ha chiesto quanto hanno pagato. Per tutti e due i gruppi serviva `(status = 'open' OR days >= 5) AND paid > 100`."],
        ["Noleggi lunghi da pochi euro", "Il 5 dura sei giorni e costa 90, e infatti non è uscito. Su quel gruppo la condizione sul prezzo ha lavorato."],
        ["Niente: la query è giusta", "Il 3 è costato 12 euro, ed è nell'elenco."],
      ] },
    },
    path: [
      { from: "case", text: "`WHERE` occupa due righe, e andare a capo fa sembrare che la seconda valga per tutta la prima. Per il server gli a capo non contano." },
      { from: "parentesi", quote: "senza parentesi, and viene prima di or", text: "Senza parentesi, `and` viene prima di `or`." },
      { from: "where", quote: "Con or ne basta una", text: "Con `or` basta una delle due parti." },
      { from: "so", text: "Allora le due parti sono: aperto, oppure (lungo e sopra i 100). Un noleggio aperto da 12 euro ha bisogno della seconda?" },
    ],
    solution: { text: `Escono 2, 3, 4 e 6. Di questi, Marta voleva solo il 2 e il 6.

La query del collega dà quattro righe credibili, senza errori. **Il modo in cui è scritta su due righe nasconde il problema**: l'occhio legge «(aperti o lunghi), e sopra i 100». Con le parentesi quello che leggi tu e quello che legge il server tornano a essere la stessa cosa.`, scene: "gruppi", title: "Dove stanno le parentesi", caption: "Cambia la versione. Le righe accese vengono dalla query, eseguita sui noleggi dell'esercizio." },
    traps: [
      { try: { 0: 0, 1: 1, 2: 0, 3: 0, 4: 0, 5: 1, 6: 0, then: 0 }, shown: "Solo il 2 e il 6", say: "È quello che Marta voleva, ed è come si legge a prima vista. La query dice altro." },
      { try: { 0: 0, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 0, then: 0 }, shown: "Anche il 5", say: "Dura sei giorni, ma è costato 90: la condizione sul prezzo per lui vale." },
    ],
    twin: {
      open: `Il collega ci riprova con un'altra richiesta: «i noleggi del 5 giugno, sia i chiusi sia quelli da due giorni».`,
      ask: `Quali noleggi escono?`,
      work: {
        type: "predict", db: DATED, tones: INK, table: "rental", max: 1,
        sql: `SELECT rental_id, start_date, days, status\nFROM rental\nWHERE start_date = '2026-06-05'\n  AND status = 'closed' OR days = 2;`,
        then: { q: "Per quali righe la data non è stata guardata?", answer: 1, options: [
          ["Per quelle chiuse", "La data è legata proprio a loro, con `and`."],
          ["Per quelle da due giorni", "Sì. Oggi sono tutte e due del 5 giugno per caso: una del 9 uscirebbe lo stesso."],
          ["Per nessuna: la data è scritta per prima", "L'ordine in cui scrivi le condizioni non decide a chi si applicano."],
        ] },
      },
      solution: "Escono 1, 2 e 4, ed è **esattamente** quello che era stato chiesto. La query è sbagliata e oggi dà il risultato giusto: le peggiori sono queste.",
    },
  },
];
