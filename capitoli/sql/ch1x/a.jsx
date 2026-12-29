// Riconosci: cose vere da mettere al loro posto. Correggi: una spiegazione dove non tutto regge
import { C } from "base";
import { Bundle, Rows, Same, Shape, Threads, Tree } from "./draw.jsx";

const LINKS = [
  { id: "albero", name: "Ad albero", tone: C.client, draw: Tree },
  { id: "fili", name: "Con dei fili", tone: C.cache, draw: Threads },
  { id: "valori", name: "Con un valore uguale", tone: C.ok, draw: Same },
];
const TOUCH = [
  { id: "forma", name: "Di schema", tone: C.server, draw: Shape },
  { id: "dati", name: "Sui dati", tone: C.client, draw: Rows },
  { id: "insieme", name: "Di transazione", tone: C.cache, draw: Bundle },
];

export const exercises = [
  {
    id: "sembra-un-albero", part: "Riconosci", title: "Sembra un albero", minutes: 6, trains: ["albero", "rete", "tabelle"],
    fresh: "La teoria mostra i tre modelli sulla stessa banca. Qui non c'è nessun database: sono cose di ogni giorno, e una si chiama albero ma non lo è.",
    open: `Albero, fili, valori ripetuti: quei tre modi non sono rimasti negli anni Settanta. Ogni volta che qualcuno lega delle informazioni fra loro ne sceglie uno, anche se non lo dice. Qui ci sono sette cose che incontri in una settimana di lavoro. Il nome può ingannare: conta **come si passa da un'informazione all'altra**.`,
    ask: `Per ognuna decidi com'è legata: come in un albero, con dei fili, o con un valore scritto uguale in due posti.`,
    work: {
      type: "sort", groups: LINKS,
      cases: [
        { id: "cartelle", text: "Le cartelle del tuo portatile. ⟦Ogni file sta in una cartella sola⟧, e ci arrivi scendendo.", in: "albero", say: "Un genitore solo, e si entra dall'alto." },
        { id: "commenti", text: "I commenti sotto un post. ⟦Ogni risposta sta sotto un commento solo⟧, anche dieci livelli più giù.", in: "albero", say: "Contano i genitori, non i livelli: qui ce n'è sempre uno." },
        { id: "genealogico", text: "L'albero genealogico di una famiglia. ⟦Ogni persona è legata a una madre e a un padre⟧.", in: "fili", no: { albero: "Si chiama albero. Ma quanti genitori ha ogni scheda?" }, say: "Due genitori. Il nome dice albero, la forma dice di no." },
        { id: "oggetti", text: "Gli oggetti nella memoria di un programma. `ordine.cliente` e `ordine.prodotti` ⟦puntano ad altri oggetti, e il codice li segue⟧ uno alla volta.", in: "fili", no: { valori: "Il programma non confronta niente: va dove il puntatore gli dice di andare.", albero: "Lo stesso cliente è puntato da tutti i suoi ordini, non da uno solo." }, say: "Sono puntatori. La strada è scritta nel codice, come nei database a rete." },
        { id: "wiki", text: "Le pagine di una wiki. ⟦Da ognuna partono collegamenti verso le altre⟧, e devi sapere quali cliccare.", in: "fili", no: { albero: "Una pagina può essere raggiunta da tante altre: chi è il suo genitore?" }, say: "Da ogni pagina ne partono quanti ne servono, e chi legge deve conoscere la strada." },
        { id: "csv", text: "Due file, i clienti e le fatture. ⟦In tutti e due c'è la partita IVA⟧, e per unirli guardi dove è uguale.", in: "valori", say: "Nessun file sa dove sta l'altro. Li lega un dato, scritto in tutti e due." },
        { id: "log", text: "I log di due servizi, su due server diversi. ⟦Ogni riga porta scritto un `request_id`⟧, e così ricostruisci che cosa è successo a una richiesta.", in: "valori", no: { fili: "Nessuna riga dice dove sta l'altra. C'è solo lo stesso codice, scritto in tutte e due." }, say: "I due servizi non si conoscono, e basta un valore uguale per rimettere insieme la storia." },
      ],
    },
    path: [
      { from: "albero", quote: "genitori ne ha uno, o nessuno", text: "In un albero ogni cosa ha **un genitore solo**, o nessuno se sta in cima. Il nome che le danno non conta." },
      { from: "rete", quote: "Da ogni scheda ne partono quanti ne servono", text: "Con i fili no: da ogni cosa ne partono quanti ne servono. E qualcuno deve sapere quali seguire." },
      { from: "tabelle", quote: "Confronta due valori", text: "Nelle tabelle non si segue niente. Lo stesso valore sta scritto in due posti, e si confronta." },
      { from: "so", text: "Quindi bastano due domande. C'è qualcosa da seguire, o solo un valore da confrontare? E se c'è da seguire, quanti genitori può avere una di quelle cose?" },
    ],
    solution: {
      text: `Il caso che inganna di più è l'albero genealogico: due genitori per ogni persona, quindi non è un albero. Se lo salvassi in un database gerarchico dovresti scegliere sotto chi mettere ogni figlio, oppure copiarlo.

L'altro da portarsi via sono i log. I due servizi non sanno l'uno dell'altro, girano su macchine diverse, eppure un codice scritto uguale basta a ricostruire tutto. È l'idea di Codd, e la usi anche dove di tabelle non ce ne sono.`,
      scene: "famiglia", title: "Dove metti Luca?", caption: "Lo stesso figlio, in un albero e con i fili.",
    },
    traps: [
      { try: { genealogico: "albero" }, shown: "«L'albero genealogico è un albero, lo dice il nome.»", say: "Un albero ha un genitore per ogni nodo. Qui ce ne sono due, e in un database gerarchico non ci starebbe." },
      { try: { log: "fili" }, shown: "«I log sono collegati, quindi c'è un collegamento.»", say: "Il collegamento lo fai tu, confrontando. Una riga non sa dov'è l'altra: è la differenza fra un filo e un valore ripetuto." },
    ],
    twin: {
      open: "Altre sei cose, e le stesse tre risposte.",
      ask: "Com'è legata ognuna?",
      work: {
        type: "sort", groups: LINKS,
        cases: [
          { id: "menu", text: "Il menu di un sito. ⟦Ogni voce sta sotto una voce sola⟧, e si apre dall'alto.", in: "albero", say: "Un genitore solo per ogni voce." },
          { id: "capi", text: "L'organigramma di un'azienda dove ⟦una persona può avere due responsabili⟧.", in: "fili", no: { albero: "Con un responsabile solo sarebbe un albero." }, say: "Due genitori: l'albero non basta più." },
          { id: "presenze", text: "Il registro delle presenze e le buste paga. ⟦In tutti e due c'è il numero del dipendente⟧.", in: "valori", say: "Due documenti separati, legati da un numero." },
          { id: "metro", text: "La mappa della metropolitana. ⟦Da ogni stazione partono più linee⟧, e devi sapere quale prendere.", in: "fili", say: "A una stazione si arriva da più parti, e la strada la scegli tu." },
          { id: "barre", text: "Una scatola alla cassa e il listino del negozio. ⟦Sulla scatola e nel listino c'è lo stesso codice⟧.", in: "valori", no: { fili: "La scatola non sa dove sta la sua riga nel listino. La cassa la cerca, confrontando." }, say: "La cassa legge un valore e lo cerca nel listino." },
          { id: "libro", text: "Un libro salvato in XML. ⟦Ogni paragrafo sta in un capitolo solo⟧, ogni capitolo nel libro.", in: "albero", say: "Ogni pezzo sta dentro uno e uno solo." },
        ],
      },
      solution: "L'organigramma e l'albero genealogico sono lo stesso caso: appena una cosa può averne due sopra, non è più un albero.",
    },
  },
  {
    id: "otto-richieste", part: "Riconosci", title: "Otto richieste, un lunedì", minutes: 6, trains: ["classi", "dizionario", "modifiche"],
    fresh: "La teoria presenta le tre famiglie con i loro comandi. Qui di comandi non ce n'è nessuno: ci sono persone che chiedono, e in tre casi quello di cui parlano non è quello che cambia.",
    open: `Una biblioteca comunale, lunedì mattina. Il gestionale lo segui tu, e nel canale del team ci sono già otto richieste. Nessuno parla di SQL: ognuno dice che cosa gli serve, a parole sue. Prima di scrivere un comando conviene sapere **che cosa stai per toccare**, perché da lì dipende che cosa può andare storto.`,
    ask: `Per ogni richiesta decidi che istruzioni ti servono: di **schema**, che danno la forma alle tabelle, sui **dati**, o di **transazione**.`,
    work: {
      type: "sort", groups: TOUCH,
      cases: [
        { id: "nascita", text: "Da oggi a chi si iscrive chiediamo anche quando è nato, e ⟦nella scheda del lettore manca il posto dove scriverlo⟧.", in: "forma", no: { dati: "In quale colonna lo scrivi? Un'istruzione sui dati lavora dentro le strutture che ci sono già." }, say: "Manca una colonna, e prima va aggiunta. Riempirla è il passo dopo, e quello sì è sui dati." },
        { id: "indirizzo", text: "La signora Bianchi ha traslocato. ⟦Va corretto il suo indirizzo⟧.", in: "dati", say: "Una riga che c'è già, con un valore diverso. Le colonne restano quelle." },
        { id: "colonne", text: "Chi ha cominciato oggi chiede un elenco: ⟦quali colonne ha la tabella dei prestiti, e di che tipo⟧.", in: "dati", no: { forma: "Parla della forma, è vero. Ma la vuole cambiare, o la vuole leggere? E dove sta scritta?" }, say: "È una domanda, e la risposta sta nel dizionario. Il dizionario è fatto di tabelle, quindi si legge con un `select`." },
        { id: "finti", text: "Via i prestiti finti dell'ultima prova. ⟦Stanno in mezzo a quelli veri, che devono restare⟧.", in: "dati", say: "Se ne vanno alcune righe, e la tabella resta com'era." },
        { id: "tabella", text: "⟦Elimina `loan_test`, tutta intera⟧: non la usa più nessuno da mesi.", in: "forma", no: { dati: "Se cancelli tutte le righe, resta una tabella vuota. Qui deve sparire anche quella." }, say: "Sparisce il contenitore, non solo quello che c'è dentro." },
        { id: "tessera", text: "⟦Due lettori non devono mai avere lo stesso numero di tessera⟧, nemmeno quelli che si iscriveranno fra un anno.", in: "forma", no: { dati: "Puoi controllare i lettori di oggi. E quelli che si iscrivono domani, da un altro programma?" }, say: "È un vincolo: una regola scritta nella tabella, che vale anche per le righe che non esistono ancora." },
        { id: "uscita", text: "Quando un libro esce si scrive il prestito, e si toglie una copia dallo scaffale. ⟦O si fanno tutte e due le cose, o nessuna⟧.", in: "insieme", no: { dati: "Una per una lo sono. Ma se la corrente salta dopo la prima?" }, say: "Due istruzioni sui dati che valgono solo insieme. A tenerle unite è la transazione." },
        { id: "ripensamento", text: "Hai corretto dodici schede, e prima di confermare ti accorgi che l'elenco era sbagliato. ⟦Vanno disfatte tutte e dodici, in un colpo⟧.", in: "insieme", no: { dati: "Potresti riscriverle una per una, se ricordi com'erano. Ma finché non hai confermato c'è una strada più corta." }, say: "Si annulla la transazione, ed è come se quelle dodici correzioni non ci fossero mai state." },
      ],
    },
    path: [
      { from: "classi", quote: "lavorano dentro quelle strutture", text: "Le istruzioni di schema definiscono le strutture: tabelle, colonne, vincoli. Quelle sui dati lavorano **dentro** strutture che ci sono già." },
      { from: "modifiche", quote: "Dice quali righe cambiare", text: "Quando si lavora sui dati si parla sempre di **righe**: quali leggere, aggiungere, cambiare, cancellare." },
      { from: "dizionario", quote: "Si leggono con un select normale", text: "Com'è fatta una tabella sta scritto in altre tabelle, quelle del dizionario. E una tabella si legge." },
      { from: "classi", quote: "così o riescono tutte o è come se non fosse successo niente", text: "Una transazione tiene insieme più istruzioni: o riescono tutte, o è come se non fosse successo niente." },
      { from: "so", text: "Quindi non guardare di che cosa parla la richiesta. Chiediti **che cosa sarà diverso dopo**: le colonne e le regole, qualche riga, o proprio niente?" },
    ],
    solution: {
      text: `Le due che ingannano lo fanno nello stesso modo. L'elenco delle colonne *parla* della forma, ma dopo averlo letto nel database non è cambiato niente. La tessera unica *parla* di numeri, ma è una regola per le righe di domani, e una regola così la può far rispettare solo la tabella.

Sul lavoro la differenza si paga. Un cambio di forma è una *migration*: tocca tutti i programmi che usano quella tabella, e va fatto **prima** di mettere in produzione il codice che ne ha bisogno. Un cambio sui dati tocca le righe che hai scelto, e basta.`,
    },
    traps: [
      { try: { colonne: "forma" }, shown: "«Chiede delle colonne, quindi è di schema.»", say: "La forma la vuole leggere, non cambiare. E com'è fatta una tabella sta scritto in un'altra tabella." },
      { try: { tessera: "dati" }, shown: "«I numeri di tessera li controllo io, prima di salvare.»", say: "E l'altro programma che scrive in quella tabella, e quel controllo non ce l'ha? Un vincolo vale per tutti." },
      { try: { uscita: "dati" }, shown: "«Sono due modifiche ai dati, una dopo l'altra.»", say: "Sì, e fra la prima e la seconda può succedere qualcosa. La richiesta è che non ne resti mai una sola." },
    ],
    twin: {
      open: "Una settimana dopo, alla reception di un hotel. Le richieste sono sei.",
      ask: "Di schema, sui dati o di transazione?",
      work: {
        type: "sort", groups: TOUCH,
        cases: [
          { id: "piano", text: "Le camere stanno su tre piani, ma ⟦nella tabella non c'è una colonna che dica quale⟧.", in: "forma", no: { dati: "Dove lo scrivi, se la colonna non c'è?" }, say: "Una colonna nuova. Poi si riempie." },
          { id: "quante", text: "⟦Quante tabelle abbiamo⟧, e come si chiamano?", in: "dati", no: { forma: "Dopo la risposta, sarà cambiato qualcosa?" }, say: "Un'altra domanda al dizionario." },
          { id: "prezzo", text: "⟦La suite da domani costa 250⟧, non più 240.", in: "dati", say: "Una riga, un valore." },
          { id: "cambio", text: "Chi cambia camera ne libera una e ne occupa un'altra. ⟦Non deve mai restare senza, né averne due⟧.", in: "insieme", no: { dati: "Se si ferma tutto a metà, il cliente dove dorme?" }, say: "Due modifiche, e nessuna delle due può restare da sola." },
          { id: "esiste", text: "⟦Nessuna prenotazione deve poter indicare una camera che non c'è⟧, da qualunque programma arrivi.", in: "forma", no: { dati: "Puoi controllare quelle di oggi. E quella che arriva stanotte dal sito?" }, say: "È una regola sulla tabella, e la conosci già: una chiave esterna." },
          { id: "vecchie", text: "⟦Le prenotazioni di dieci anni fa si possono buttare⟧, le altre no.", in: "dati", say: "Alcune righe, scelte con una condizione." },
        ],
      },
      solution: "Il numero delle tabelle è come l'elenco delle colonne: una domanda, e si legge. La camera che deve esistere è come la tessera unica: vale anche per domani, quindi sta nella tabella.",
    },
  },
  {
    id: "spiega-la-query", part: "Correggi", title: "Te la spiega un collega", minutes: 7, trains: ["query", "clausole", "strada", "ottimizzatore", "chiusura"],
    fresh: "La teoria spiega una query riga per riga. Qui la spiegazione è di un altro, è scritta con parole sicure, e non tutto quello che dice è vero.",
    open: `Sempre la biblioteca. Nel gestionale c'è una pagina con i prestiti lunghi di un lettore. Un collega ti spiega in chat la query che la riempie. **Non devi scrivere niente**: devi capire se quello che dice regge. Quasi tutto è giusto. Quasi.`,
    ask: `Tocca i punti che secondo te non reggono, poi controlla. Sotto ognuno dovrai dire che cosa è vero al suo posto.`,
    work: {
      type: "spot", by: "Davide, nella chat del team",
      parts: [
        { code: "SELECT l.start_date, l.days", text: "Qui ci sono le colonne che si vedranno: il giorno in cui è uscito il libro, e per quanti giorni.", say: "`select` decide solo che cosa si vede." },
        { code: "FROM reader r\n  INNER JOIN loan l\n  ON l.reader_id = r.reader_id", text: "Qui le due tabelle, e quando un lettore e un prestito vanno insieme: se il numero del lettore è lo stesso.", say: "È lo stesso confronto che faresti con il dito, da una tabella all'altra." },
        { text: "`reader` è scritta per prima, quindi il database parte sempre da lì: legge tutti i lettori, poi cerca i loro prestiti.", wrong: true, say: "La query dice quali dati vuoi. Da dove partire non c'è scritto.",
          fix: { answer: 1, options: [["Parte sempre dalla tabella con meno righe", "Spesso conviene, ma non è una regola: contano anche gli indici, e quante righe passano il filtro."], ["Parte da dove gli conviene, e può cambiare quando cambiano i dati", "La strada la sceglie l'ottimizzatore, e la risceglie ogni volta."], ["Parte dalla tabella nominata nel `WHERE`", "Le condizioni contano nella scelta. Ma nessuna parola della query dice da dove partire."]] } },
        { code: "WHERE r.lname = 'Bianchi'\n  AND l.days > 30;", text: "Restano solo i prestiti dei Bianchi più lunghi di trenta giorni. Il cognome nel risultato non si vede, e va bene così.", say: "Il filtro lavora sulle righe intere, prima che si scelgano le colonne." },
        { text: "Se la signora Bianchi ha tre prestiti lunghi, escono tre righe.", say: "Una riga per ogni prestito che passa il filtro." },
        { text: "Se nessuno si chiama Bianchi la query dà errore, e la pagina deve gestirlo.", wrong: true, say: "La query è giusta anche quando non trova nessuno.",
          fix: { answer: 0, options: [["Torna una tabella senza righe, e nessun errore", "Quello che esce è sempre una tabella. Può averne zero, di righe, e per il database va tutto bene."], ["Torna una riga con due valori vuoti", "Nessuno ha passato il filtro, quindi righe non ce ne sono. Un valore vuoto sta dentro una riga che esiste."], ["Non torna niente, e il programma resta ad aspettare", "La risposta arriva subito. Dice che le righe sono zero."]] } },
        { text: "Se un giorno la pagina diventa lenta si crea un indice sul cognome, e poi si cambia la query perché lo usi.", wrong: true, say: "La prima metà è giusta. La seconda no.",
          fix: { answer: 2, options: [["Si crea l'indice, e nella query si aggiunge un hint", "Quasi mai conviene. Domani i dati saranno altri, e quel consiglio scritto a mano ci sarà ancora."], ["Un indice non serve, perché c'è un join", "Serve eccome: aiuta a trovare subito i lettori che si chiamano Bianchi."], ["Si crea l'indice, e la query resta com'è", "L'ottimizzatore guarda quali indici ci sono. Se gli conviene lo usa, senza che nessuno glielo dica."]] } },
      ],
    },
    path: [
      { from: "strada", quote: "In ogni passo hai detto quale riga cercavi, non da dove passare", text: "Quando hai cercato a mano, in ogni passo dicevi **quale riga** volevi, e l'ordine non era obbligato. Una query fa lo stesso." },
      { from: "ottimizzatore", quote: "guarda come sono fatte le tabelle e quali indici ci sono", text: "A scegliere la strada è l'ottimizzatore, che guarda come sono fatte le tabelle e quali indici ci sono." },
      { from: "case", text: "Dividi i punti in due. Alcuni dicono che cosa esce. Altri dicono come lavorerà il database, o che cosa dovrai fare tu perché vada più veloce." },
      { from: "chiusura", quote: "il risultato di una query è a sua volta una tabella", text: "Quello che torna da una query è sempre una tabella, con le sue righe e le sue colonne." },
      { from: "so", text: "Se nessuna riga passa il filtro, quante righe ha quella tabella? E chi sceglie la strada, quando compare un indice nuovo, deve aspettare che qualcuno riscriva la domanda?" },
    ],
    solution: {
      text: `I primi due errori vengono dalla stessa abitudine: leggere la query come un programma, dall'alto in basso. Un programma si ferma quando non trova qualcosa, e fa i passi nell'ordine in cui sono scritti. Una query descrive un risultato. Se il risultato è vuoto è un risultato, e l'ordine dei passi lo decide qualcun altro.

Il terzo si sente spesso, perché è vero per metà. Da ricordare c'è la metà giusta: creare un indice non cambia una virgola delle query che lo useranno.`,
    },
    traps: [
      { try: { on: { 3: true } }, shown: "«Il cognome non è nel `SELECT`, quindi non si può filtrare.»", say: "Si può. Le righe si scelgono intere, le colonne si tagliano dopo." },
      { try: { on: { 2: true, 5: true } }, shown: "Trovare i primi due, e lasciar passare l'indice.", say: "È l'errore più comodo da credere, perché la prima metà della frase è giusta." },
      { try: { on: { 2: true, 5: true, 6: true }, fix: { 2: 0, 5: 0, 6: 2 } }, shown: "«Parte sempre dalla tabella più piccola.»", say: "Sarebbe un'altra regola fissa. L'ottimizzatore non ne ha: fa i conti ogni volta." },
    ],
    twin: {
      open: "Un'altra query, un'altra collega. Questa mostra i prestiti dei gialli: quale titolo, e da quando.",
      ask: "Che cosa non regge? E che cosa è vero al suo posto?",
      work: {
        type: "spot", by: "Marta, in un commento alla pull request",
        parts: [
          { code: "SELECT b.title, l.start_date", text: "Si vedono il titolo e il giorno. Il genere non si vede, anche se il filtro lo usa.", say: "Il filtro lavora sulla riga intera: `select` decide solo che cosa si vede." },
          { code: "FROM loan l\n  INNER JOIN book b\n  ON b.book_id = l.book_id", text: "Ho scritto `loan` per prima perché è la più grande: così la query va più veloce.", wrong: true, say: "L'ordine in cui le scrivi non è la strada che farà.",
            fix: { answer: 0, options: [["Scritte al contrario, la domanda sarebbe la stessa", "Per l'ottimizzatore è la stessa richiesta, e la strada la sceglie lui."], ["Bisogna scrivere per prima la più piccola", "Nemmeno. L'ordine nel testo non decide da dove si comincia."], ["L'ordine conta solo se c'è un indice", "Gli indici contano. L'ordine in cui scrivi le tabelle no."]] } },
          { code: "WHERE b.genre = 'giallo';", text: "Restano solo i prestiti di un giallo.", say: "`where` decide quali righe passano." },
          { text: "Quello che torna sono due liste separate, i titoli e i giorni.", wrong: true, say: "Se fossero due liste, non sapresti più quale giorno va con quale libro.",
            fix: { answer: 1, options: [["È un testo da leggere riga per riga", "Il terminale lo stampa così, ma quello che torna ha colonne e tipi."], ["È una tabella: in ogni riga un titolo e il suo giorno", "Per questo un'altra query può partire da lì."], ["È una copia di `loan` con meno righe", "Le colonne vengono da due tabelle, e sono solo quelle scelte nel `select`."]] } },
        ],
      },
      solution: "Tutti e due gli errori immaginano un database che esegue parola per parola quello che legge. Tu descrivi una tabella, e lui trova il modo di costruirla.",
    },
  },
];
