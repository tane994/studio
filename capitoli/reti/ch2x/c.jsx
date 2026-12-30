// Prevedi: prima dici un numero, poi guardi il modello
import { APP, HOME, asksFor, best, hitFor, lastOld, least, load01, nearMean, need, olds, stopsAt, total } from "./models.js";
import { Cascade, Copies, Office, Tunnel } from "./views.jsx";

const TRAIN = { stock: 30, band: 0.5, dark: 50, rates: [4, 2, 1, 0.5] }, METRO = { stock: 12, band: 1, dark: 40, rates: [5, 3, 1.4, 0.8] };
const FACULTY = { asks: 25, mbit: 1, link: 20, goal: 0.7 }, AGENCY = { asks: 40, mbit: 2, link: 50, goal: 0.8 };
const DAY = { ttl: 24 }, LOW = 1 / 12, SEAT = { n: 40, ttl: 8, low: LOW, since: -2 };
const inlined = HOME.map((o) => (o.name === "titoli.woff2" ? { ...o, from: 0 } : o));
const joined = APP.filter((o) => o.name !== "/api/ordini"), packed = APP.filter((o) => !/icona-[23]/.test(o.name)).map((o) => (o.name === "/api/ordini" ? { ...o, from: 4 } : o));

export const exercises = [
  {
    id: "la-cascata", part: "Prevedi", title: "Dieci file, quanti viaggi", minutes: 10, trains: ["2.2.2", "2.2.6"],
    fresh: "Nella teoria tutti gli oggetti sono scritti nell'HTML. Qui uno è scritto dentro un altro oggetto, e nessun numero di connessioni lo fa arrivare prima.",
    open: `La pagina di Palco è fatta di **dieci file**, tutti sullo stesso server. Fra la cliente e il server ci sono **100 ms** di andata e ritorno. Il browser può chiedere un file solo quando sa che esiste: accanto a ognuno c'è scritto dove sta il suo nome. I file sono piccoli, quindi il tempo di trasmissione non conta.`,
    ask: `Prevedi quanto ci vuole perché arrivi tutto, dall'apertura della prima connessione. Poi guarda le barre.`,
    work: {
      type: "forecast", view: Cascade, page: HOME, rtt: 100, modes: ["uno", "sei", "h2"], first: "h2", tick: 200,
      asks: [
        { id: "uno", q: "Connessioni **non persistenti**, un file alla volta. Quanti millisecondi?", unit: "ms", tol: 20, got: () => total(HOME, "uno", 100), say: "Dieci file, 2 RTT ciascuno: uno per aprire, uno per chiedere e ricevere.", slips: [{ got: () => 1000, say: "Così conti una domanda per file. Ma ogni file, qui, apre anche la sua connessione." }, { got: () => 1100, say: "È il conto con una connessione che resta aperta: un'apertura sola, e dieci domande." }] },
        { id: "h2", q: "Con **HTTP/2**: una connessione sola, e tutte le richieste già note partono insieme. Quanti millisecondi?", unit: "ms", tol: 10, got: () => total(HOME, "h2", 100), say: "Aprire, poi l'HTML, poi gli otto file scritti lì dentro, poi il carattere scritto nel CSS: quattro viaggi in fila.", slips: [{ got: () => 300, say: "Hai fatto partire tutto dopo l'HTML. Il nome del carattere, però, dove sta scritto?" }, { got: () => 200, say: "Aprire e chiedere tutto insieme: ma all'inizio il browser conosce un file solo." }, { got: () => 1100, say: "Così le richieste vanno una dopo l'altra. Con HTTP/2 quelle già note partono insieme." }] },
        { id: "meglio", q: "HTTP/2 è attivo. Che cosa accorcia di più l'attesa?", got: () => least([total(HOME, "h2", 100), total(inlined, "h2", 100), total(HOME, "h2", 50)]), options: [["Raddoppiare la banda", "I file sono piccoli: l'attesa è fatta di viaggi, e la banda non li accorcia."], ["Scrivere il nome del carattere anche nell'HTML", "Toglie un viaggio su quattro: da 400 a 300 ms. È una buona mossa, ma non la più forte."], ["Servire la pagina da una sede a 50 ms", "Dimezza tutti e quattro i viaggi: da 400 a 200 ms. È quello che fa una CDN."]] },
      ],
    },
    path: [
      { from: "2.2.2", quote: "Ogni file su una connessione nuova costa 2 RTT più la trasmissione", text: "Un file su una connessione nuova costa 2 RTT: uno per aprire, uno per chiedere e ricevere." },
      { from: "2.2.6", quote: "li **alterna** sulla stessa connessione", text: "HTTP/2 alterna tanti messaggi sulla stessa connessione: chi è già noto non aspetta il suo turno." },
      { from: "case", text: "Guarda l'elenco. Quali file conosce il browser prima di aver letto l'HTML? E dopo averlo letto? Ce n'è uno che manca ancora." },
      { from: "so", text: "Quindi non contare i file. Conta quanti viaggi devono per forza stare **uno dopo l'altro**, perché il secondo ha bisogno di quello che porta il primo." },
    ],
    solution: { text: `Con le connessioni usa e getta conta **quanti sono** i file. Con HTTP/2 conta quanto è lunga la **catena**: HTML, poi CSS, poi carattere. Togliere tre foto non cambierebbe niente, togliere un anello toglie 100 ms.

È la cosa da cercare nella scheda Network quando una pagina è lenta e i file sono pochi: le barre che cominciano dove ne finisce un'altra. Un'applicazione che scarica lo script, poi chiede l'utente, poi i suoi ordini, fa una catena da sola.` },
    traps: [
      { try: { h2: "300" }, shown: "«Aprire, HTML, e poi tutto insieme: 300.»", say: "Tutto quello che è scritto nell'HTML. Il carattere è scritto nel CSS, che arriva proprio in quel momento." },
      { try: { meglio: 0 }, shown: "«Più banda, più veloce.»", say: "La banda accorcia la trasmissione, che qui non pesa. Un viaggio dura uguale." },
    ],
    twin: {
      open: "Un'applicazione React, 60 ms di andata e ritorno, HTTP/2. L'HTML è quasi vuoto. Lo script chiede l'utente, e **quando sa chi è** chiede i suoi ordini.",
      ask: "Stesso ragionamento, altra catena.",
      work: {
        type: "forecast", view: Cascade, page: APP, rtt: 60, modes: ["sei", "h2"], first: "h2", tick: 60,
        asks: [
          { id: "tutto", q: "Dopo quanti millisecondi arrivano gli ordini?", unit: "ms", tol: 5, got: () => total(APP, "h2", 60), say: "Aprire, HTML, script, utente, ordini: cinque viaggi in fila.", slips: [{ got: () => 240, say: "Manca un anello. Gli ordini si chiedono solo quando si sa chi è l'utente." }, { got: () => 540, say: "Otto file e un'apertura: così però vanno tutti in fila, e alcuni possono partire insieme." }] },
          { id: "mossa", q: "Che cosa accorcia l'attesa?", got: () => least([total(packed, "h2", 60), total(joined, "h2", 60), total(APP, "h2", 60)]), options: [["Unire le tre icone in un file solo", "Le icone partono insieme allo stesso viaggio: averne una o tre non cambia niente."], ["Un indirizzo solo che dà utente e ordini insieme", "Toglie un anello alla catena: da 300 a 240 ms."], ["Aprire più connessioni", "Una connessione in più non aiuta chi aspetta un'informazione."]] },
        ],
      },
      solution: "Si accorcia la catena, non l'elenco. Fare la seconda domanda dal server, che è accanto al database, è uno dei motivi per cui certe pagine si preparano prima di spedirle.",
    },
  },
  {
    id: "cambio-di-indirizzo", part: "Prevedi", title: "Il trasloco di venerdì", minutes: 9, trains: ["2.4.3", "2.4.2b"],
    fresh: "La teoria dice di abbassare il TTL prima di un trasloco. Qui qualcuno lo abbassa nel momento sbagliato, e bisogna dire chi se ne accorge e fino a quando.",
    open: `Venerdì alle 10 l'indirizzo di \`api.palco.example\` cambia. Il record ha un TTL di **24 ore**. In giro ci sono **100 server DNS locali** che lo usano di continuo, e ognuno ha preso la sua copia in un momento diverso della giornata. Quando una copia scade, il server ne prende subito un'altra.`,
    ask: `Prevedi chi manderà ancora i clienti sulla macchina vecchia.`,
    work: {
      type: "forecast", view: Copies, n: 100, last: 26, plans: [{ name: "Mai", plan: DAY }, { name: "Venerdì alle 10", plan: { ...DAY, low: LOW } }, { name: "Giovedì alle 10", plan: { ...DAY, low: LOW, since: -24 } }],
      asks: [
        { id: "sei", q: "Sei ore dopo il cambio, quanti server su 100 danno ancora l'indirizzo vecchio?", unit: "server", tol: 3, got: () => olds({ n: 100, ...DAY }, 6), say: "In sei ore scade un quarto delle copie, quelle prese prima. Le altre 75 sono ancora valide.", slips: [{ got: () => 25, say: "Questi sono quelli che hanno già l'indirizzo nuovo. La domanda era sugli altri." }, { got: () => 100, say: "Qualcuno la sua copia l'aveva presa ieri a mezzogiorno: alle 16 di oggi è scaduta." }, { got: () => 0, say: "Nessuno avvisa le copie. Restano dove sono finché non scadono." }] },
        { id: "insieme", q: "Un collega propone: «alle 10 cambio l'indirizzo e, insieme, abbasso il TTL a 5 minuti». Quando smettono **tutti** di usare quello vecchio?", got: () => (lastOld({ n: 100, ...DAY, low: LOW }) < 1 ? 0 : 1), options: [["Dopo 5 minuti", "Cinque minuti è scritto sulle copie nuove. Su quelle già in giro c'è scritto ancora 24 ore."], ["Dopo quasi 24 ore", "Chi ha preso la copia un attimo prima delle 10 la tiene per un giorno: il TTL nuovo non l'ha mai visto."], ["Mai, finché qualcuno non svuota le copie a mano", "Le copie scadono da sole, tutte. Bisogna solo aspettare la più giovane."]] },
        { id: "prima", q: "Qual è l'ultimo momento buono per abbassare il TTL, se il trasloco deve finire in 5 minuti?", got: () => (lastOld({ n: 100, ...DAY, low: LOW, since: -1 }) < 0.2 ? 0 : lastOld({ n: 100, ...DAY, low: LOW, since: -24 }) < 0.2 ? 1 : 2), options: [["Venerdì alle 9", "Alle 10 quasi tutti hanno ancora in mano una copia di giovedì, che dura 24 ore."], ["Giovedì alle 10", "Venerdì alle 10 l'ultima copia da 24 ore è appena scaduta: in giro ci sono solo copie da 5 minuti."], ["Due giorni prima, mercoledì alle 10", "Funziona, ma è più presto del necessario: conta quanto dura la copia più lunga in giro."]] },
      ],
    },
    path: [
      { from: "2.4.3", quote: "Il **TTL** (*time to live*) dice per quanto tempo una cache lo può tenere", text: "Il TTL viaggia insieme al record, e dice per quanto si può tenere **quella** copia." },
      { from: "2.4.2b", quote: "risponde subito, **anche se non è autoritativo**", text: "Chi ha una copia valida risponde da solo, senza chiedere niente al server autoritativo." },
      { from: "case", text: "Le copie sono state prese in momenti diversi, sparsi su tutta la giornata. In sei ore, che parte di loro arriva alla fine delle sue 24?" },
      { from: "so", text: "Se una copia è già in mano a qualcuno, che cosa c'è scritto sopra? E chi potrebbe andare a cambiarlo?" },
    ],
    solution: { text: `Il TTL è scritto **sulla copia**, non sul server. Abbassarlo vale da quella volta in poi, per chi viene a chiedere. Per questo il tempo da aspettare prima del trasloco è il TTL vecchio, tutto intero.

La stessa trappola torna con ogni cache che ha una scadenza: una volta risposto «vale un anno», non si può più ripensarci. Quando una cosa potrebbe dover cambiare in fretta, la scadenza lunga si paga proprio quel giorno.` },
    traps: [
      { try: { sei: "25" }, shown: "«Sei ore su ventiquattro: 25.»", say: "Il quarto è giusto, ma sono le copie scadute. Quelle vecchie ancora in uso sono le altre." },
      { try: { insieme: 0 }, shown: "«Il TTL ora è 5 minuti, quindi 5 minuti.»", say: "Lo sa chi chiede adesso. Gli altri hanno in mano un foglio con scritto 24 ore, e non chiedono." },
    ],
    twin: {
      open: "Un altro record, TTL di **8 ore**, usato da **40 server** con copie di età sparse. Il TTL viene abbassato a 5 minuti **due ore prima** del cambio: meglio di niente.",
      ask: "Quanto aiuta?",
      work: {
        type: "forecast", view: Copies, n: 40, last: 9, plans: [{ name: "Due ore prima", plan: { ttl: 8, low: LOW, since: -2 } }],
        asks: [
          { id: "ultimo", q: "Dopo quante ore dal cambio sparisce l'ultima copia vecchia?", unit: "ore", tol: 0.3, digits: 0, got: () => lastOld(SEAT), say: "La copia più fresca con il TTL vecchio è di due ore prima del cambio, e ne dura otto.", slips: [{ got: () => 8, say: "Otto ore da quando? L'ultima copia con quel TTL è stata presa due ore prima del cambio." }, { got: () => 2, say: "Due ore sono quelle già passate. Quante ne restano?" }] },
          { id: "unora", q: "Un'ora dopo il cambio, quanti dei 40 danno ancora l'indirizzo vecchio?", unit: "server", tol: 2, got: () => olds(SEAT, 1), say: "Delle otto ore, tre sono passate da quando il TTL è cambiato: restano cinque ottavi delle copie.", slips: [{ got: () => 35, say: "Così conti solo l'ora dopo il cambio. Le copie hanno cominciato a scadere anche nelle due ore prima." }, { got: () => 15, say: "Questi sono quelli già passati al nuovo." }] },
        ],
      },
      solution: "Due ore di anticipo su otto tolgono due ore di disagio: né più né meno. L'attesa si può spostare prima del trasloco, non cancellare.",
    },
  },
  {
    id: "la-galleria", part: "Prevedi", title: "La lezione in treno", minutes: 9, trains: ["2.6.1", "2.6.2"],
    fresh: "Nella teoria il treno attraversa la galleria e si guarda che cosa sceglie il client. Qui bisogna dire prima quando il video si ferma, e quanta scorta sarebbe bastata.",
    open: `Una studentessa segue in treno la registrazione di una lezione. Nel buffer ha **30 secondi** di video già arrivati. Entra in una galleria di **50 secondi**, e dentro la rete porta solo **0,5 Mbps**. La lezione esiste in quattro versioni: 4, 2, 1 e 0,5 Mbps. Il client divide il video in pezzi molto corti, quindi può cambiare versione all'istante.`,
    ask: `Prevedi che cosa succede dentro la galleria.`,
    work: {
      type: "forecast", view: Tunnel, trip: TRAIN, rate: 2,
      asks: [
        { id: "ferma", q: "Il client continua a chiedere la versione da **2 Mbps**. Dopo quanti secondi il video si ferma?", unit: "s", tol: 1, got: () => stopsAt(TRAIN, 2), say: "Ogni secondo se ne consuma uno e ne arriva un quarto: la scorta scende di 0,75 al secondo.", slips: [{ got: () => 30, say: "Sarebbe così se dentro non arrivasse niente. Mezzo megabit al secondo continua ad arrivare." }, { got: () => 50, say: "Quella è la galleria. La scorta finisce prima." }] },
        { id: "scorta", q: "Quanti secondi di scorta servivano per uscire senza fermarsi, sempre a 2 Mbps?", unit: "s", tol: 1, got: () => need(TRAIN, 2), say: "0,75 secondi di scorta per ogni secondo di buio, per 50 secondi.", slips: [{ got: () => 50, say: "Con 50 si passa di sicuro. Ma una parte del video arriva anche in galleria." }, { got: () => 12.5, say: "Questi sono i secondi di video che arrivano dentro. Servono gli altri." }] },
        { id: "versione", q: "Appena entra, il client può cambiare. Qual è la versione **più bella** che arriva in fondo senza fermarsi?", got: () => best(TRAIN), options: [["4 Mbps", "Ne arriva un ottavo: la scorta finisce dopo 34 secondi."], ["2 Mbps", "Si ferma a 40 secondi, e la galleria ne dura 50."], ["1 Mbps", "La scorta scende di mezzo secondo al secondo: durerebbe 60 secondi, e ne bastano 50."], ["0,5 Mbps", "Qui la scorta non scende proprio. Ma si poteva fare meglio: i 30 secondi in tasca servono a questo."]] },
      ],
    },
    path: [
      { from: "2.6.2", quote: "La rete la riempie, lo schermo la svuota", text: "La scorta è una vasca: la rete la riempie mentre lo schermo la svuota." },
      { from: "2.6.1", quote: "cioè al numero di bit per ogni secondo di video", text: "Il bitrate dice quanti bit servono per **un secondo** di video." },
      { from: "case", text: "In un secondo arrivano 0,5 megabit. Se un secondo di video ne pesa 2, quanti secondi di video sono arrivati?" },
      { from: "so", text: "Quindi quanto scende la scorta ogni secondo? E con una versione da 1 Mbps, quanto scenderebbe?" },
    ],
    solution: { text: `Il conto è sempre lo stesso: in un secondo ne esce uno di video, e ne entra **banda diviso bitrate**. La differenza è la velocità con cui la scorta scende.

La versione giusta non è quella che la banda regge da sola. Con mezzo megabit la prudenza direbbe 0,5, ma la scorta permette di prenderne una più bella e consumarla fino all'uscita. Per questo il client guarda **due** numeri, la banda e il buffer, e per questo decide lui: il server la scorta non la vede.` },
    traps: [
      { try: { ferma: "30" }, shown: "«Trenta secondi di scorta, trenta secondi di video.»", say: "La vasca si svuota, ma il rubinetto è ancora un po' aperto." },
      { try: { versione: 3 }, shown: "«La rete porta 0,5, quindi 0,5.»", say: "Non si ferma, ma la scorta esce dalla galleria piena com'era entrata. Non è servita a niente." },
    ],
    twin: {
      open: "In metropolitana: **12 secondi** di scorta, **40 secondi** fra due stazioni, dentro arriva **1 Mbps**. Le versioni sono 5, 3, 1,4 e 0,8 Mbps.",
      ask: "Stesse domande, altri numeri.",
      work: {
        type: "forecast", view: Tunnel, trip: METRO, rate: 3,
        asks: [
          { id: "ferma", q: "Alla versione da 3 Mbps, dopo quanti secondi si ferma?", unit: "s", tol: 1, got: () => stopsAt(METRO, 3), say: "Arriva un terzo di quello che serve: la scorta scende di due terzi di secondo al secondo.", slips: [{ got: () => 12, say: "Qualcosa continua ad arrivare: un terzo di quello che serve." }] },
          { id: "versione", q: "La più bella che arriva alla stazione dopo?", got: () => best(METRO), options: [["5 Mbps", "Dura 15 secondi."], ["3 Mbps", "Dura 18 secondi."], ["1,4 Mbps", "Scende di 0,29 al secondo: durerebbe 42 secondi, e ne bastano 40. Per un soffio."], ["0,8 Mbps", "Arriva, ma la scorta non è servita."]] },
        ],
      },
      solution: "1,4 Mbps è più di quello che la rete porta, eppure ce la fa: la differenza la mette la scorta.",
    },
  },
  {
    id: "quanta-cache", part: "Prevedi", title: "Quanta cache basta?", minutes: 9, trains: ["2.2.5"],
    fresh: "Nella teoria l'hit rate è dato e si calcola il tempo medio. Qui si parte dal risultato che si vuole, e poi si scopre che la media non descrive nessuno.",
    open: `Il collegamento di una facoltà verso Internet porta **20 Mbps**. Nelle ore di punta partono **25 richieste al secondo**, e ogni oggetto pesa **1 Mbit**. La coda è infinita. Il tecnico vuole mettere una cache, e scendere a un'intensità di **0,7**: sotto quella soglia il collegamento scorre e il suo ritardo non si nota. Una risposta dalla cache arriva in 10 ms, una da Internet in circa 2 secondi.`,
    ask: `Aiutalo a decidere, prima di comprare.`,
    work: {
      type: "forecast", view: Office, net: FACULTY,
      asks: [
        { id: "hit", q: "Quante richieste su cento deve trovare la cache, almeno, per arrivare a 0,7?", unit: "su 100", tol: 1.5, digits: 0, got: () => hitFor(FACULTY), say: "Sul collegamento possono passare 14 Mbit al secondo, e ne vengono chiesti 25: gli altri 11 li deve dare la cache.", slips: [{ got: () => 56, say: "Queste sono quelle che possono **uscire**. La cache deve trovare le altre." }, { got: () => 30, say: "Da 1 a 0,7 sarebbe il 30%. Ma qui si parte da 1,25." }, { got: () => 70, say: "0,7 è quanto resta occupato il collegamento, non quanto trova la cache." }] },
        { id: "media", q: "Con quella cache il tempo medio scende a circa 1,1 secondi. Quante persone aspettano **più o meno** 1,1 secondi?", got: () => (nearMean(hitFor(FACULTY) / 100) ? 1 : 2), options: [["Quasi tutte, qualcuna un po' di più", "La media fa pensare a questo. Ma da dove potrebbe arrivare una risposta in 1,1 secondi?"], ["Circa la metà", "La metà aspetta di più, e l'altra quasi niente. In mezzo non c'è nessuno."], ["Nessuna", "O la copia c'è, e sono 10 millisecondi, o non c'è, e sono 2 secondi."]] },
        { id: "crescita", q: "Mettiamo che la cache arrivi a trovarne la metà. Quante richieste al secondo si possono reggere, restando a 0,7?", unit: "al secondo", tol: 1, got: () => asksFor(FACULTY, 0.5), say: "Sul collegamento ne passano 14 al secondo. Se ne esce una su due, se ne possono fare 28.", slips: [{ got: () => 14, say: "Quattordici è quante ne può portare il collegamento. Ma metà non ci passa nemmeno." }, { got: () => 40, say: "Con 40 l'intensità sarebbe 1: collegamento pieno." }] },
      ],
    },
    path: [
      { from: "2.2.5", quote: "**intensità di traffico**, cioè quanta della capacità è occupata", text: "L'intensità è quanta della capacità è occupata: i bit chiesti al secondo, divisi per quelli che il collegamento porta." },
      { from: "2.2.5", quote: "Ogni richiesta soddisfatta dalla cache è una richiesta che non esce", text: "Una richiesta che trova la copia non esce: sul collegamento non pesa." },
      { from: "case", text: "0,7 di 20 Mbps quanti sono? Quante delle 25 richieste ci stanno?" },
      { from: "so", text: "Quelle che non ci stanno le deve trovare la cache. E per il tempo: quali sono i soli due modi in cui può andare una richiesta?" },
    ],
    solution: { text: `Si parte da quello che il collegamento può portare, 14 richieste al secondo, e il resto tocca alla cache: 11 su 25, il **44%**.

La seconda domanda serve ogni volta che qualcuno mostra un tempo medio. Qui la media è 1,1 secondi e **non c'è nessuno che aspetti 1,1 secondi**: ci sono 44 persone contente e 56 che ne aspettano due. Per questo chi misura i sistemi guarda come si distribuiscono le attese, e quanto tocca a chi sta peggio.` },
    traps: [
      { try: { hit: "56" }, shown: "«14 su 25 fa 56.»", say: "Il conto è giusto, ma quelle sono le richieste che escono." },
      { try: { media: 0 }, shown: "«In media 1,1 secondi: più o meno tutti lì.»", say: "Una media fra 10 millisecondi e 2 secondi cade dove non c'è nessuno." },
    ],
    twin: {
      open: "Uno studio di architetti: **50 Mbps**, **40 richieste al secondo**, oggetti da **2 Mbit**. Vogliono stare a **0,8**.",
      ask: "Quanta cache serve, e che cosa ci guadagnano?",
      work: {
        type: "forecast", view: Office, net: AGENCY,
        asks: [
          { id: "hit", q: "Quante su cento deve trovarne la cache?", unit: "su 100", tol: 1.5, digits: 0, got: () => hitFor(AGENCY), say: "Ne chiedono 80 Mbit al secondo, ne possono passare 40: l'altra metà la dà la cache.", slips: [{ got: () => 20, say: "Hai dimenticato quanto pesa un oggetto: 40 richieste da 2 Mbit fanno 80 Mbit al secondo." }, { got: () => 0, say: "40 richieste al secondo non sono 40 Mbps: ogni oggetto pesa 2 Mbit." }] },
          { id: "meta", q: "Con quell'hit rate, le richieste al secondo raddoppiano. Che intensità si raggiunge?", unit: "", tol: 0.05, digits: 1, got: () => load01({ ...AGENCY, asks: 80 }, hitFor(AGENCY) / 100), say: "Il doppio delle richieste, la stessa parte che esce: il doppio dell'intensità. La coda torna infinita.", slips: [{ got: () => 0.8, say: "La cache trova la stessa parte, ma di un numero doppio. Quelle che escono raddoppiano." }] },
        ],
      },
      solution: "Una cache toglie una parte del traffico, non una quantità fissa. Se le richieste raddoppiano, raddoppia anche quello che esce.",
    },
  },
];
