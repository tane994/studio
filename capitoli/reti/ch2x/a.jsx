// Segui i passi, e riconosci: chi parla con chi, chi ha risposto, chi può tenere una copia, da dove parte un contenuto
import { C } from "base";
import { journey, mini } from "./net.jsx";

const ToPhoto = journey({
  label: "Il portatile, il DNS locale, il DNS di Palco, il DNS della CDN e una sede della CDN", last: "html",
  actors: [{ id: "lap", kind: "laptop", name: "portatile", color: C.client, tone: "#9ecbff" }, { id: "loc", kind: "rack", name: "DNS locale", color: C.ok, tone: "#6ee7b7" }, { id: "aut", kind: "rack", name: "DNS di Palco", color: C.server, tone: "#c4b1fd" }, { id: "cdn", kind: "rack", name: "DNS della CDN", color: C.cache, tone: "#fcd34d" }, { id: "sede", kind: "rack", name: "sede CDN", color: C.cache, tone: "#fcd34d" }],
  moves: { chiede: [["lap", "loc"]], alias: [["loc", "aut"], ["aut", "loc"]], sceglie: [["loc", "cdn"], ["cdn", "loc"]], torna: [["loc", "lap"]], get: [["lap", "sede"], ["sede", "lap"], ["lap", "sede"]], html: [["sede", "lap"]], foto: [["lap", "sede"]], router: [["lap", "sede"]] },
  facts: { alias: ["loc", "www è un alias di `palco.cdn.example`".replace(/`/g, "")], sceglie: ["loc", "palco.cdn.example = 198.51.100.24"], torna: ["lap", "www = 198.51.100.24"], html: ["lap", "ha l'HTML, con dentro il nome della locandina"], get: ["sede", "vogliono /concerti/estate"], foto: ["sede", "vogliono la locandina"] },
});
const Stale = journey({
  label: "Il portatile, la cache dell'ufficio e il server di origine", last: "manda",
  actors: [{ id: "lap", kind: "laptop", name: "portatile", color: C.client, tone: "#9ecbff" }, { id: "cache", kind: "cache", name: "cache", color: C.cache, tone: "#fcd34d" }, { id: "org", kind: "rack", name: "origine", color: C.server, tone: "#c4b1fd" }],
  moves: { chiede: [["lap", "cache"]], trova: [["cache", "cache"]], domanda: [["cache", "org"]], uguale: [["org", "cache"]], manda: [["cache", "lap"]], rimanda: [["org", "cache"]] },
  facts: { trova: ["cache", "ha una copia, con la data di martedì"], uguale: ["cache", "la copia di martedì va ancora bene"], manda: ["lap", "ha la locandina"], domanda: ["org", "vogliono sapere se è cambiata dopo martedì"] },
});

const WHO = [{ id: "nome", name: "Il nome non si traduce", tone: C.client, draw: mini.Name }, { id: "porta", name: "Dietro la porta non c'è nessuno", tone: C.bad, draw: mini.Closed }, { id: "risposta", name: "Il server ha risposto", tone: C.ok, draw: mini.Reply }, { id: "copia", name: "Ha risposto una copia", tone: C.cache, draw: mini.Copy }];
const KEEP = [{ id: "tieni", name: "Tieni la copia, senza chiedere", tone: C.cache, draw: mini.Keep }, { id: "chiedi", name: "Tienila, ma chiedi se è cambiata", tone: C.client, draw: mini.Ask }, { id: "niente", name: "Nessuna copia in comune", tone: C.bad, draw: mini.None }];
const FROM = [{ id: "utenti", name: "Dai computer degli utenti", tone: C.ok, draw: mini.Peers }, { id: "sede", name: "Da una sede sola", tone: C.server, draw: mini.One }, { id: "pull", name: "Da tante sedi, copie a richiesta", tone: C.cache, draw: mini.Many }, { id: "push", name: "Da tante sedi, copie in anticipo", tone: C.client, draw: () => <mini.Many tone={C.client} moon /> }];

export const exercises = [
  {
    id: "fino-alla-locandina", part: "Segui i passi", title: "Fino alla locandina", minutes: 9, trains: ["2.1", "2.4.1", "2.4.2", "2.4.2b", "2.6.3b", "2.2.1", "2.2.2"],
    fresh: "La teoria racconta il DNS, la CDN e la connessione in tre lezioni diverse, e gli oggetti della pagina in una quarta. Qui stanno nella stessa mezza occhiata, e nessuno dice che cosa viene prima.",
    open: `**Palco** vende biglietti per i concerti, e ha affidato il suo sito a una CDN. Una cliente scrive \`www.palco.example/concerti/estate\` e aspetta la locandina. Il suo server DNS locale sa già qual è il DNS di Palco: l'ha chiesto ieri. Tutto il resto deve ancora succedere.`,
    ask: `Metti in fila i passi, dal nome scritto nella barra fino alla richiesta della locandina. **Ce n'è uno che non succede mai.**`,
    work: {
      type: "order", view: ToPhoto,
      steps: [
        { id: "chiede", text: "Il portatile chiede al DNS locale l'indirizzo di `www.palco.example`." },
        { id: "alias", text: "Il DNS di Palco risponde: «è un alias di `palco.cdn.example`».", needs: { chiede: "Nessuno ha ancora fatto la domanda. Un server DNS risponde, non comincia lui." } },
        { id: "sceglie", text: "Il DNS della CDN sceglie una sede, e dà l'indirizzo di un suo server.", needs: { alias: "Il nome `palco.cdn.example` non l'ha ancora detto nessuno. Come ci si è arrivati, al DNS della CDN?" } },
        { id: "torna", text: "Il DNS locale consegna un indirizzo al portatile.", needs: { sceglie: "Per ora ha in mano solo un altro nome, e il portatile gli ha chiesto un indirizzo." } },
        { id: "get", text: "Il portatile apre una connessione TCP con la sede, e manda `GET /concerti/estate`.", needs: { torna: "Con chi la apre? Il portatile non ha ancora nessun indirizzo." } },
        { id: "html", text: "Dalla sede arriva il file HTML della pagina.", needs: { get: "Il server non manda niente finché non gli arriva una richiesta." } },
        { id: "foto", text: "Il browser chiede `locandina.jpg`.", needs: { html: "Il browser non sa che c'è una locandina. Dove sta scritto il suo nome?" } },
        { id: "router", text: "Un router lungo la strada legge la `GET`, e la gira alla sede più vicina.", extra: "Non succede mai. Un router arriva al livello di rete: vede un indirizzo e inoltra, la `GET` non la legge. La sede è già stata scelta prima, dal DNS." },
      ],
    },
    path: [
      { from: "case", text: "Per aprire una connessione serve un indirizzo. All'inizio il portatile che cosa ha in mano?" },
      { from: "2.6.3b", quote: "non risponde con un indirizzo ma con **un altro nome**", text: "Il DNS di un sito affidato a una CDN non risponde con un indirizzo ma con **un altro nome**, che appartiene alla CDN." },
      { from: "2.2.1", quote: "**file HTML di base** che cita gli altri", text: "Gli altri oggetti di una pagina sono scritti dentro il file HTML di base." },
      { from: "2.1", quote: "gli host li hanno tutti, i router solo i tre più bassi", text: "I cinque livelli li hanno tutti gli host. I router si fermano al terzo." },
      { from: "so", text: "Adesso chiediti, per ogni passo, che cosa deve già esserci: un nome, un indirizzo, una connessione, un file. E chi, lungo la strada, è in grado di leggere una `GET`?" },
    ],
    solution: {
      text: `La fila si tiene da sola, perché ogni passo consegna al successivo la cosa che gli manca: un nome, poi un indirizzo, poi una connessione, poi un file con dentro altri nomi. **La sede viene scelta prima che parta la prima richiesta HTTP**, quando il DNS della CDN decide quale indirizzo dare.

Conta anche quante volte si aspetta: DNS, connessione, HTML, e solo allora la locandina. Quando una pagina è lenta, la domanda utile è in quale di queste quattro attese si perde il tempo.`,
    },
    traps: [
      { try: ["chiede", "alias", "torna", "sceglie", "get", "html", "foto"], shown: "«Il DNS di Palco ha risposto, quindi il portatile ha la risposta.»", say: "Ha risposto con un nome. Una connessione si apre verso un indirizzo, e quello lo sa solo la CDN." },
      { try: ["chiede", "alias", "sceglie", "torna", "get", "router", "html", "foto"], shown: "«A portarmi alla sede vicina è la rete.»", say: "La rete porta all'indirizzo scritto sul pacchetto. A sceglierlo è stato il DNS della CDN." },
      { try: ["chiede", "alias", "sceglie", "torna", "get", "foto", "html"], shown: "«Chiede la pagina e la locandina insieme.»", say: "La seconda richiesta contiene il nome di un file. Il browser lo legge nell'HTML, che non è ancora arrivato." },
    ],
    twin: {
      open: "In un ufficio c'è una cache, e il browser manda a lei tutte le sue richieste. La locandina l'ha già scaricata qualcuno **martedì**. Oggi la chiede un'altra persona, e sul server la foto è sempre quella.",
      ask: "Metti in fila che cosa succede, se la cache vuole essere sicura di non dare una foto vecchia. Un passo non succede.",
      work: {
        type: "order", view: Stale,
        steps: [
          { id: "chiede", text: "Il browser chiede la locandina alla cache." },
          { id: "trova", text: "La cache trova la copia di martedì, con la data che il server ci aveva scritto.", needs: { chiede: "Nessuno le ha ancora chiesto niente: che cosa sta cercando?" } },
          { id: "domanda", text: "La cache chiede al server di origine: «è cambiata dopo quella data?».", needs: { trova: "Quale data? Sta insieme alla copia, e la copia non l'ha ancora trovata." } },
          { id: "uguale", text: "Il server risponde `304 Not Modified`.", needs: { domanda: "È la risposta a una domanda che non è ancora arrivata." } },
          { id: "manda", text: "La cache manda la foto al browser.", needs: { uguale: "La copia ce l'ha, ma non sa ancora se è quella buona." } },
          { id: "rimanda", text: "Il server di origine rimanda la foto alla cache.", extra: "Un 304 ha il corpo vuoto. La foto non è cambiata: rispedirla sarebbe lo spreco che si voleva evitare." },
        ],
      },
      solution: "La foto ha fatto solo l'ultimo pezzo di strada, dentro l'ufficio. Fino al server sono andate e tornate poche righe: si è risparmiata la trasmissione, non il viaggio.",
      traps: [{ try: ["chiede", "domanda", "trova", "uguale", "manda"], say: "La domanda contiene la data della copia." }],
    },
  },
  {
    id: "chi-ha-risposto", part: "Riconosci", title: "Chi ti ha risposto?", minutes: 8, trains: ["2.1.2", "2.2.3", "2.2.5", "2.4.3"],
    fresh: "La teoria spiega nomi, porte, codici e copie uno per volta. Qui arriva solo il sintomo, e bisogna capire fin dove è arrivata la richiesta.",
    open: `«Il sito non va» può voler dire quattro cose molto diverse. Prima di cercare il guasto conviene chiedersi **fin dove è arrivata la richiesta**: al nome, alla porta, al server, o a una copia fatta prima. Ecco una settimana di segnalazioni a Palco.`,
    ask: `Per ognuna decidi che cosa è successo. Le parole tecniche possono ingannare: conta chi ha dato la risposta.`,
    work: {
      type: "sort", groups: WHO,
      cases: [
        { id: "ip", text: "Un sito nuovo di zecca. ⟦Con l'indirizzo IP si apre, con il nome il browser dice che non esiste⟧.", in: "nome", no: { porta: "Con l'indirizzo si apre: dietro la porta qualcuno c'è." }, say: "La macchina è a posto. Manca il pezzo prima, dal nome all'indirizzo." },
        { id: "refused", text: "`connect ECONNREFUSED 203.0.113.9:5432`: ⟦l'indirizzo c'è, la macchina è accesa, e su quel numero non ascolta nessuno⟧.", in: "porta", no: { nome: "L'indirizzo è già scritto nel messaggio: la traduzione non c'entra.", risposta: "Ha risposto la macchina. Il processo che cercavi non c'è." }, say: "Host giusto, processo assente: è spento, o ascolta su un'altra porta." },
        { id: "404", text: "Una pagina quasi bianca con scritto `404 Not Found`. ⟦Quel numero è arrivato nella prima riga di un messaggio⟧.", in: "risposta", no: { porta: "Se non ci fosse nessuno, chi avrebbe scritto 404?", nome: "Per ricevere quel numero, il nome è già stato tradotto." }, say: "Nome, connessione e server funzionano. È quel documento che non c'è." },
        { id: "ufficio", text: "Hai corretto un prezzo sul server. Dal telefono si vede quello giusto, dall'ufficio ancora quello di ieri. ⟦Nei registri del server la richiesta dell'ufficio non compare⟧.", in: "copia", no: { risposta: "Al server quella richiesta non è mai arrivata." }, say: "In ufficio qualcuno ha risposto al posto del server, con quello che aveva da ieri." },
        { id: "dig", text: "Il sito ha cambiato macchina stamattina. Chiedi l'indirizzo dal portatile, ⟦e il DNS ti dà ancora quello di ieri. Dal telefono, quello nuovo⟧.", in: "copia", no: { nome: "Il nome si traduce benissimo. Di quando è quella traduzione?" }, say: "Il DNS funziona, e ha risposto. Solo che la risposta era conservata." },
        { id: "mx", text: "Il sito funziona. Le mail per `info@palco.example` tornano indietro: ⟦per quel dominio nessuno ha scritto un record MX⟧.", in: "nome", no: { porta: "Per provare una porta serve sapere su quale macchina. Qui non si sa." }, say: "Lo stesso nome si traduce in modi diversi secondo il tipo. Per la posta manca la riga." },
        { id: "400", text: "Il modulo per il rimborso non parte. ⟦In 40 millisecondi torna `400 Bad Request`⟧.", in: "risposta", no: { porta: "Qualcuno ha letto la richiesta, e ha detto che non l'ha capita." }, say: "Il server l'ha letta e non l'ha capita. Si guarda che cosa c'era scritto dentro." },
      ],
    },
    path: [
      { from: "2.4.3", quote: "Il **TTL** (*time to live*) dice per quanto tempo una cache lo può tenere", text: "Anche una traduzione del DNS può essere una copia: il TTL dice per quanto tempo qualcuno la può tenere." },
      { from: "2.1.2", quote: "dice a quale processo di quell'host è destinato il messaggio", text: "L'indirizzo porta alla macchina, la porta al processo. Può esserci la prima e mancare il secondo." },
      { from: "2.2.3", quote: "Il codice nella prima riga dice com'è andata", text: "Un codice di stato sta nella prima riga di una risposta. Quindi una risposta c'è stata." },
      { from: "so", text: "Per ogni caso chiediti: chi ha scritto quello che vedo? E quando l'ha scritto?" },
    ],
    solution: { text: `L'errore che si fa di più è leggere un **404 o un 400 come «il server è giù»**. È il contrario: qualcuno ha ricevuto la richiesta, l'ha letta e ha risposto.

L'altro è dare la colpa al DNS quando il DNS ha risposto con una copia. La traduzione c'è, è solo di ieri. I rimedi sono diversi: nel primo caso manca un record da scrivere, nel secondo c'è una scadenza da aspettare.` },
    traps: [
      { try: { dig: "nome" }, shown: "«È il DNS, quindi è il nome.»", say: "Il nome si traduce. È la risposta che è vecchia: rispondeva una copia." },
      { try: { 404: "porta" }, shown: "«404: il server non c'è.»", say: "Non c'è il documento. Il server ha risposto, ed è lui a dirlo." },
    ],
    twin: {
      open: "Altre cinque segnalazioni, un'altra settimana.",
      ask: "Fin dove è arrivata la richiesta?",
      work: {
        type: "sort", groups: WHO,
        cases: [
          { id: "avvio", text: "Hai riavviato il computer. `localhost:3000` non risponde: ⟦il programma non l'hai ancora fatto ripartire⟧.", in: "porta", say: "La macchina c'è, il processo no." },
          { id: "301", text: "Il vecchio link porta su un altro indirizzo. ⟦La prima risposta conteneva una riga `Location`⟧.", in: "risposta", no: { copia: "`Location` la scrive il server, nella risposta: dice dov'è finito l'oggetto." }, say: "È un 301, scritto dal server." },
          { id: "registrato", text: "Un dominio comprato dieci minuti fa. ⟦Nei server del TLD non c'è ancora il record NS⟧.", in: "nome", say: "Nessuno sa a chi chiedere, quindi la domanda si ferma prima." },
          { id: "roma", text: "Un concerto annullato. ⟦Da Milano la pagina è aggiornata. Da Roma si vede ancora la vecchia, e arriva dal cluster di Roma⟧.", in: "copia", no: { risposta: "Il server di origine ha la pagina nuova." }, say: "Il cluster di Roma aveva la sua copia." },
          { id: "505", text: "Un vecchio totem in biglietteria riceve ⟦`505 HTTP Version Not Supported`⟧.", in: "risposta", say: "Il server l'ha letta: è la versione del protocollo che non parla." },
        ],
      },
      solution: "Un codice di stato, qualunque sia, vuol dire che il viaggio è riuscito. Da lì in poi si parla del messaggio.",
    },
  },
  {
    id: "chi-puo-tenerla", part: "Riconosci", title: "Chi può tenere una copia?", minutes: 7, trains: ["2.2.4", "2.2.5", "2.2.5b"],
    fresh: "La teoria mostra una foto che si copia e si ricontrolla. Qui ci sono risposte vere di un sito, e per alcune la copia è un errore grave.",
    open: `Davanti al sito di Palco c'è una cache che serve **tutti i clienti**. Per ogni indirizzo bisogna decidere che cosa ne può fare: tenerlo e non chiedere più niente, tenerlo ma controllare ogni volta, oppure non tenerlo affatto.`,
    ask: `Dove va ognuna di queste risposte?`,
    work: {
      type: "sort", groups: KEEP,
      cases: [
        { id: "foto", text: "`foto-8f3a1c.jpg`. ⟦Il nome si calcola dal contenuto: se cambia la foto, cambia anche il nome⟧.", in: "tieni", no: { chiedi: "Sotto quel nome ci sarà sempre la stessa foto. Che cosa vuoi chiedere?" }, say: "Un contenuto diverso avrà un indirizzo diverso: questa copia non può diventare vecchia." },
        { id: "scheda", text: "La pagina di un concerto. ⟦Cambia due o tre volte a settimana, e quando cambia lo devono vedere tutti subito⟧.", in: "chiedi", no: { tieni: "Fra una modifica e la scadenza, qualcuno leggerebbe l'orario sbagliato.", niente: "Quasi sempre non è cambiata: rispedirla intera sarebbe uno spreco." }, say: "Quasi sempre risponderanno 304. La volta che cambia, si vede subito." },
        { id: "carrello", text: "`GET /carrello`. ⟦L'indirizzo è uguale per tutti, il contenuto dipende dal numero nel cookie⟧.", in: "niente", no: { tieni: "La prossima persona che apre il carrello troverebbe il tuo.", chiedi: "Cambiato per chi? La copia in cache è il carrello di un altro." }, say: "Una cache guarda l'indirizzo. Qui lo stesso indirizzo vuol dire cose diverse per ogni persona." },
        { id: "listino", text: "`listino.pdf`, 8 MB. ⟦Si chiama sempre così, e lo rifanno quando capita⟧.", in: "chiedi", no: { tieni: "Il nome resta uguale anche quando il contenuto cambia, e nessuno sa quando." }, say: "Più il file pesa, più conviene: la domanda costa poche righe, il file 8 MB." },
        { id: "posti", text: "I posti rimasti per un concerto quasi esaurito. ⟦Sono uguali per tutti, e cambiano più volte al secondo⟧.", in: "niente", no: { chiedi: "Ogni volta la risposta sarebbe «sì, è cambiato», con tutto il contenuto. A che cosa è servita la copia?", tieni: "Venderesti posti che non ci sono più." }, say: "Una copia che non è mai buona non fa risparmiare niente." },
        { id: "font", text: "Il carattere tipografico del sito. ⟦È lo stesso da tre anni, e ogni versione nuova esce con un indirizzo suo⟧.", in: "tieni", say: "Come la foto: a quell'indirizzo non cambierà più." },
        { id: "biglietti", text: "«I miei biglietti». ⟦Ci sono nome, posti e codici di chi ha fatto l'accesso⟧.", in: "niente", no: { chiedi: "Controllare se è cambiata non dice di chi è." }, say: "È una pagina personale: in una cache di tutti non deve entrare." },
      ],
    },
    path: [
      { from: "2.2.5", quote: "tiene copie degli oggetti chiesti di recente", text: "Una cache tiene copie degli oggetti, e le dà a chiunque chieda lo stesso indirizzo." },
      { from: "2.2.5b", quote: "chiedere soltanto *«è cambiato?»*", text: "Fra tenere e buttare c'è una via di mezzo: tenere la copia, e chiedere soltanto «è cambiato?»." },
      { from: "2.2.4", quote: "una riga `Cookie` nelle **richieste** del browser", text: "Il numero che dice chi sei sta in una riga della richiesta, non nell'indirizzo." },
      { from: "so", text: "Due domande bastano. A quell'indirizzo c'è la stessa cosa per tutti? E se sì, quanto spesso cambia, rispetto a quanto spesso la chiedono?" },
    ],
    solution: { text: `La prima domanda è **«è uguale per tutti?»**, e viene prima di «quanto spesso cambia?». Il carrello di un altro è un incidente, una pagina vecchia di un'ora di solito è solo una pagina vecchia.

Il trucco del nome che cambia con il contenuto merita di essere ricordato: trasforma qualunque file in uno che non invecchia. È quello che fanno gli strumenti di build con gli script e gli stili di un frontend.` },
    traps: [
      { try: { carrello: "chiedi" }, shown: "«Il carrello cambia, quindi si controlla ogni volta.»", say: "Il problema non è quanto spesso cambia. È che a quell'indirizzo ognuno deve trovare il suo." },
      { try: { posti: "chiedi" }, shown: "«Uguali per tutti: copia, e poi controllo.»", say: "Fra una domanda e l'altra sono già cambiati. Ogni volta arriva tutto daccapo." },
    ],
    twin: {
      open: "Un'università mette online le sue lezioni, e davanti al sito c'è una cache per tutti.",
      ask: "Che cosa ne fa di queste risposte?",
      work: {
        type: "sort", groups: KEEP,
        cases: [
          { id: "pezzo", text: "Il pezzo 214 della registrazione di ieri. ⟦Una lezione pubblicata non si modifica più⟧.", in: "tieni", say: "Non cambierà, ed è uguale per tutti." },
          { id: "orario", text: "`orario.html`, l'orario delle aule. ⟦Lo aggiorna la segreteria, senza avvisare⟧.", in: "chiedi", no: { tieni: "E se l'aula è cambiata stamattina?" }, say: "Uguale per tutti, cambia di rado, e nessuno sa quando." },
          { id: "libretto", text: "`/libretto`. ⟦Ogni studente ci trova i propri voti⟧.", in: "niente", no: { chiedi: "La copia sarebbe quella dell'ultimo studente passato." }, say: "Stesso indirizzo, contenuto diverso per ognuno." },
          { id: "iscritti", text: "«I miei esami prenotati». ⟦L'indirizzo è lo stesso per tutti, l'elenco dipende da chi ha fatto l'accesso⟧.", in: "niente", no: { tieni: "Il prossimo che apre la pagina vedrebbe i tuoi." }, say: "Come il libretto: dipende da chi guarda." },
          { id: "dispensa", text: "`dispensa.pdf`, 30 MB. ⟦Il professore la corregge ogni tanto, e la ricarica con lo stesso nome⟧.", in: "chiedi", no: { tieni: "Chi ha la copia di settembre studierebbe con gli errori." }, say: "Pesa molto e cambia poco: la domanda costa quasi niente." },
          { id: "logo", text: "`logo-c41d.svg`. ⟦Se lo ridisegnano, il codice nel nome cambia⟧.", in: "tieni", say: "Sotto quel nome resterà sempre quel disegno." },
        ],
      },
      solution: "Libretto ed esami prenotati non devono entrare, e non perché cambiano: perché a quell'indirizzo ognuno deve trovare una cosa diversa.",
    },
  },
  {
    id: "da-dove-parte", part: "Riconosci", title: "Da dove lo fai partire?", minutes: 7, trains: ["2.1.1", "2.6.3", "2.6.4"],
    fresh: "La teoria confronta Netflix e YouTube, e a parte racconta il P2P. Qui le quattro strade stanno insieme, e in un caso la CDN sarebbe uno spreco.",
    open: `Spedire qualcosa a molte persone si può fare in quattro modi. Nessuno è il migliore: dipende da **chi lo vuole, dove si trova, e se lo sai prima**.`,
    ask: `Scegli la strada più adatta per ognuno.`,
    work: {
      type: "sort", groups: FROM,
      cases: [
        { id: "officina", text: "Il gestionale di un'officina. ⟦Lo usano in otto, tutti nello stesso edificio⟧.", in: "sede", no: { pull: "Copie vicine a chi? Sono tutti nello stesso posto." }, say: "Una CDN accorcia strade lunghe e risparmia ripetizioni. Qui non c'è né l'una né l'altra cosa." },
        { id: "serie", text: "L'ultima stagione di una serie. ⟦Si sa da un mese che venerdì sera la guarderanno milioni di persone, in dieci paesi⟧.", in: "push", no: { pull: "Funzionerebbe. Ma le copie viaggerebbero proprio venerdì sera, quando la rete è più piena." }, say: "Che cosa, dove e quando: sai già tutto. Conviene copiarla prima, con la rete scarica." },
        { id: "clip", text: "I video caricati dagli utenti. ⟦Ne arrivano migliaia all'ora, da ogni parte, e quasi tutti li vedranno in tre⟧.", in: "pull", no: { push: "Copieresti ovunque migliaia di video all'ora, quasi tutti per nessuno." }, say: "Troppi per copiarli ovunque, e nessuno sa quali serviranno." },
        { id: "libero", text: "Un sistema operativo gratuito, 5 GB. ⟦Chi lo scarica lascia volentieri acceso il programma e lo passa ad altri. Soldi per i server non ce ne sono⟧.", in: "utenti", no: { push: "Tante sedi piene di copie costano, e qui non c'è chi paga." }, say: "Ogni persona in più porta anche banda in più, e il controllo che si perde qui pesa poco." },
        { id: "patch", text: "L'aggiornamento di un gioco, 40 GB. ⟦Esce martedì alle 18 in tutto il mondo, e i contratti vietano di usare la rete dei giocatori⟧.", in: "push", no: { utenti: "Sarebbe adatto, ma i contratti lo vietano.", pull: "Alle 18 lo vogliono tutti insieme: è il momento peggiore per far partire le copie." }, say: "Data nota, contenuto noto: le copie possono arrivare la notte prima." },
        { id: "catalogo", text: "Le foto di un negozio con due milioni di articoli. ⟦Si vende in tutta Europa, e quali verranno aperti oggi non lo sa nessuno⟧.", in: "pull", no: { sede: "Chi compra dall'altra parte d'Europa farebbe tutta la strada per ogni foto.", push: "Due milioni di foto in ogni sede, per usarne poche." }, say: "Le più guardate finiscono da sole vicino a chi le guarda. Le altre restano al centro." },
      ],
    },
    path: [
      { from: "2.6.4", quote: "Il motivo di fondo è il catalogo", text: "Fra copie in anticipo e copie a richiesta decide il **catalogo**: piccolo e prevedibile, oppure enorme e imprevedibile." },
      { from: "2.1.1", quote: "ogni peer che arriva porta lavoro", text: "Quando si servono fra loro, gli utenti portano lavoro ma anche capacità. In cambio perdi il controllo." },
      { from: "2.6.3", quote: "**La strada è lunga.**", text: "Un data center solo ha tre problemi: strada lunga, stessi byte ripetuti, un solo punto di rottura." },
      { from: "so", text: "Per ogni caso controlla prima se quei problemi ci sono davvero. Poi: sai già che cosa verrà chiesto, e quando?" },
    ],
    solution: { text: `La domanda che separa le copie in anticipo da quelle a richiesta è **«lo sai prima?»**. La serie e la patch hanno una data, il catalogo e le clip no.

L'officina ricorda l'altra metà: una CDN risolve la distanza e la ripetizione. Se tutti gli utenti sono nello stesso edificio, aggiunge un pezzo da gestire e non toglie niente. In un colloquio dire quando una cosa **non** serve vale quanto saperla proporre.` },
    traps: [
      { try: { patch: "pull" }, shown: "«A richiesta va sempre bene: la prima volta si copia, poi è lì.»", say: "Alle 18 la prima volta è di tutti. Ogni sede andrebbe a prendere 40 GB nello stesso momento." },
      { try: { officina: "pull" }, shown: "«Una CDN non fa mai male.»", say: "Otto persone nello stesso edificio: non c'è una strada da accorciare." },
    ],
    twin: {
      open: "Altri quattro casi.",
      ask: "Da dove partono?",
      work: {
        type: "sort", groups: FROM,
        cases: [
          { id: "esame", text: "I video della prova nazionale. ⟦Mercoledì alle 8:30 li aprono 3.000 scuole, e si sa quali sono⟧.", in: "push", say: "Contenuto e ora sono noti: si copiano prima." },
          { id: "podcast", text: "L'archivio di una radio, ⟦quarant'anni di puntate. Ognuna la cerca qualcuno, prima o poi, da qualche parte del mondo⟧.", in: "pull", no: { push: "Quarant'anni di puntate in ogni sede, quasi tutte mai aperte." }, say: "Catalogo grande, richieste imprevedibili." },
          { id: "turni", text: "I turni di un ospedale. ⟦Li guardano gli infermieri, dai computer del reparto⟧.", in: "sede", say: "Un posto solo, poche persone: basta un server." },
          { id: "dati", text: "Un archivio scientifico da 2 TB. ⟦Le università che lo scaricano sono d'accordo a tenerlo acceso per le altre⟧.", in: "utenti", say: "Chi lo riceve lo ridà: la capacità cresce con chi scarica." },
        ],
      },
      solution: "La radio e la prova nazionale sono tutte e due video per molte persone. Cambia una cosa sola: se sai prima che cosa verrà chiesto.",
    },
  },
];
