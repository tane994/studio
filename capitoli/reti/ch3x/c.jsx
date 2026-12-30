// Prevedi: prima dici un numero, poi guardi il modello
import { closes, done, firstAfter, flows, guess, leaves, least, run, timeout, total } from "./models.js";
import { Calls, Rows, Timer, Upload, Weave } from "./views.jsx";

const FIVE = { first: 4000, size: 800, n: 5, lost: 2 }, SEVEN = { first: 10000, size: 1200, n: 7, lost: 1 };
const RADIO = { est: 120, sample: 200, dev: 25 }, LODGE = { est: 48, sample: 80, dev: 13 };
const FOTO = { net: 800, read: 300, buf: 500, file: 3600 }, FAST = { net: 400, read: 1000, buf: 500, file: 3600 };
const moves = (c) => [{ ...c, net: c.net * 2 }, { ...c, buf: c.buf * 2 }, { ...c, read: c.read * 2 }], ends = (c) => moves(c).map(done);
const EIGHT = { n: 8, rtt: 40, open: 1 }, FOUR = { n: 4, rtt: 200, open: 2 };
const THREE = { files: 3, each: 4, tick: 10, lost: 3, back: 160 }, ONE = { files: 1, each: 12, tick: 10, lost: 3, back: 160 };

export const exercises = [
  {
    id: "cinque-segmenti", part: "Prevedi", title: "Cinque segmenti, uno di meno", minutes: 9, trains: ["3.5.4b", "3.5.2b", "3.5.4"],
    fresh: "Nella teoria la raffica di duplicati arriva sempre a tre. Qui bisogna contarli, perché il file è corto e forse non bastano.",
    open: `La stazione meteo del Rifugio Alba manda alla valle un file di **4.000 byte**, in cinque segmenti da **800**, uno dietro l'altro. Il primo comincia dal byte **4.000**. Il **terzo si perde** sul ponte radio, gli altri arrivano in ordine. La valle risponde a ogni segmento che arriva, e tiene da parte quelli in anticipo. Dopo questi cinque, il rifugio non ha altro da spedire.`,
    ask: `Prevedi i riscontri, e come se ne accorge il rifugio.`,
    work: {
      type: "forecast", view: Rows, c: FIVE,
      asks: [
        { id: "quarto", q: "Quando arriva il quarto segmento, che numero di riscontro manda la valle?", unit: "", tol: 0, got: () => run(FIVE).before, say: "Il terzo comincia da 5.600, ed è il primo byte che manca.", slips: [{ got: () => 7200, say: "Vorrebbe dire «ho tutto fino al 7.199». Il terzo segmento manca ancora." }, { got: () => 6400, say: "È il numero del segmento appena arrivato. Il riscontro dice che cosa si aspetta, e al buco non ci è ancora arrivata." }, { got: () => 5599, say: "È l'ultimo byte che ha in ordine. Il riscontro indica il prossimo." }] },
        { id: "come", q: "Che cosa fa ripartire il terzo segmento?", got: () => (run(FIVE).fast === null ? 1 : 0), options: [["Tre riscontri duplicati", "Dopo il buco arrivano solo il quarto e il quinto: due duplicati. Ne servono tre."], ["Il timer che scade", "Due duplicati non bastano, e non arriva altro che possa provocare il terzo. Resta il timer."], ["La valle, che lo richiede", "TCP non ha un modo per chiedere un pezzo. Può solo ripetere il numero che aspetta."]] },
        { id: "dopo", q: "Arrivata la copia del terzo, che numero di riscontro manda la valle?", unit: "", tol: 0, got: () => run(FIVE).after, say: "Il buco è pieno, e il quarto e il quinto erano già lì: tutto fino al 7.999.", slips: [{ got: () => 6400, say: "Varrebbe se il quarto e il quinto fossero stati buttati. La valle li ha tenuti da parte." }, { got: () => 7999, say: "È l'ultimo byte del file. Il riscontro indica il prossimo." }] },
      ],
    },
    path: [
      { from: "3.5.2b", quote: "TCP conferma solo **fino al primo buco**", text: "TCP conferma solo fino al primo buco." },
      { from: "3.5.4b", quote: "**al terzo duplicato** considera perso il segmento", text: "Al terzo duplicato chi spedisce considera perso il segmento, e lo rispedisce senza aspettare il timer." },
      { from: "case", text: "Scrivi il primo byte di ognuno dei cinque segmenti. Poi conta quanti ne arrivano **dopo** il buco." },
      { from: "so", text: "Ogni segmento che arriva dopo il buco produce un duplicato. Il riscontro normale, quello che precede il buco, conta come duplicato?" },
    ],
    solution: { text: `Il riscontro 5.600 arriva tre volte, ma la prima è una conferma vera. I **duplicati** sono due, e la ritrasmissione rapida non scatta.

È un difetto dei trasferimenti corti: se la perdita capita verso la fine, dopo non passa abbastanza traffico per accorgersene. Una risposta piccola può restare ferma per tutto il timeout per colpa di un segmento solo.` },
    traps: [
      { try: { come: 0 }, shown: "«5.600 arriva tre volte, quindi scatta.»", say: "La prima volta 5.600 conferma il secondo segmento: è una notizia nuova. Si contano solo le ripetizioni." },
      { try: { dopo: "6400" }, shown: "«Il terzo finisce a 6.399, quindi 6.400.»", say: "Il riscontro salta fino al prossimo buco, e buchi non ce ne sono più." },
    ],
    twin: {
      open: "Un file più lungo: **sette segmenti da 1.200 byte**, a partire dal byte **10.000**. Questa volta si perde **il secondo**.",
      ask: "Quando se ne accorge, adesso?",
      work: {
        type: "forecast", view: Rows, c: SEVEN,
        asks: [
          { id: "scatta", q: "L'arrivo di quale segmento fa scattare la copia? Scrivi il suo numero di sequenza.", unit: "", tol: 0, got: () => SEVEN.first + run(SEVEN).fast * SEVEN.size, say: "Il terzo, il quarto e il quinto provocano un duplicato ciascuno. Il quinto comincia da 14.800.", slips: [{ got: () => 13600, say: "È il quarto segmento, che provoca il secondo duplicato. Il primo 11.200 non si conta." }, { got: () => 11200, say: "Questo è il segmento che riparte. La domanda era quale arrivo lo fa ripartire." }] },
          { id: "fine", q: "E alla fine, arrivato tutto, che numero di riscontro si legge?", unit: "", tol: 0, got: () => run(SEVEN).after, say: "Sette volte 1.200 fa 8.400, a partire da 10.000.", slips: [{ got: () => 12400, say: "Così confermerebbe solo la copia. Quelli dopo erano già arrivati." }, { got: () => 8400, say: "Questi sono i byte del file. Il riscontro è una posizione, e si parte da 10.000." }] },
        ],
      },
      solution: "Stessa rete, stessa perdita. Con due segmenti in più dietro al buco non si aspetta nessun timer.",
    },
  },
  {
    id: "quanto-aspettare", part: "Prevedi", title: "Il ponte che non risponde", minutes: 9, trains: ["3.5.3", "3.5.4b"],
    fresh: "La teoria mostra la formula su un grafico, e il raddoppio in un'altra lezione. Qui si passa dall'una all'altro con carta e penna: prima si calcola il timeout, poi lo si subisce.",
    open: `Fra il rifugio e la valle TCP stima un giro di **120 ms**. Arriva una misura nuova: **200 ms**. Con questa misura anche DevRTT è stato aggiornato, e adesso vale **25 ms**. Subito dopo il ponte radio si guasta. Il rifugio spedisce un segmento, e **non risponde più nessuno**.`,
    ask: `Prevedi quanto aspetta, e quando insiste.`,
    work: {
      type: "forecast", view: Timer, c: RADIO, copies: 4, end: 2000, tick: 200, near: 250, small: 50,
      asks: [
        { id: "stima", q: "Dopo la nuova misura, quanto vale EstimatedRTT?", unit: "ms", tol: 1, got: () => guess(RADIO), say: "Sette ottavi di 120 fanno 105, un ottavo di 200 fa 25.", slips: [{ got: () => 160, say: "È la media fra 120 e 200. Ma l'ultima misura pesa solo un ottavo." }, { got: () => 190, say: "Hai scambiato i pesi: è la stima vecchia che pesa sette ottavi." }] },
        { id: "timeout", q: "E quanto vale il timeout?", unit: "ms", tol: 2, got: () => timeout(RADIO), say: "130 più quattro volte 25.", slips: [{ got: () => 155, say: "Il margine è quattro volte DevRTT, non una." }, { got: () => 130, say: "Questa è la stima. Senza margine metà dei segmenti ripartirebbe per niente." }] },
        { id: "terza", q: "Il segmento parte all'istante zero. Dopo quanti ms parte per la terza volta?", unit: "ms", tol: 5, got: () => leaves(timeout(RADIO), 3)[2], say: "La seconda partenza è a 230. Poi l'attesa raddoppia: altri 460.", slips: [{ got: () => 460, say: "Così l'attesa resta di 230. Dopo ogni timeout raddoppia." }, { got: () => 1610, say: "Questa è la quarta. La prima è a zero." }] },
      ],
    },
    path: [
      { from: "3.5.3", quote: "la nuova stima è per sette ottavi quella vecchia e per un ottavo l'ultima misura", text: "La nuova stima è per sette ottavi quella vecchia e per un ottavo l'ultima misura." },
      { from: "3.5.3", quote: "Il timeout è la stima più un margine", text: "Il timeout è la stima più quattro volte DevRTT." },
      { from: "3.5.4b", quote: "**raddoppia quello precedente**", text: "Quando il timer scade, il prossimo intervallo è il doppio del precedente." },
      { from: "so", text: "La terza partenza viene dopo due attese. Quanto dura ognuna, e quanto fanno insieme?" },
    ],
    solution: { text: `Una misura di 200 sposta la stima di soli 10 ms: una media prudente non si spaventa per un valore strano. A reagire è il margine, che qui pesa quasi quanto la stima.

Poi le partenze si allontanano: 0, 230, 690, 1.610. Chi insiste sempre meno lascia alla rete il tempo di riprendersi.` },
    traps: [
      { try: { stima: "160" }, shown: "«La media fra 120 e 200.»", say: "Con metà del peso all'ultima misura, un singolo ritardo sposterebbe tutto." },
      { try: { terza: "460" }, shown: "«230 e poi altri 230.»", say: "Sarebbe insistere sempre allo stesso ritmo, proprio mentre la rete non ce la fa." },
    ],
    twin: {
      open: "Dalla valle al rifugio più vicino. Stima **48 ms**, misura nuova **80 ms**, DevRTT aggiornato **13 ms**. Il ponte si guasta e torna **dopo 2 secondi esatti** dalla prima partenza.",
      ask: "Quanto tempo si perde?",
      work: {
        type: "forecast", view: Timer, c: LODGE, copies: 6, end: 4000, tick: 500, near: 120, small: 20, fixed: 2000,
        asks: [
          { id: "timeout", q: "Quanto vale il timeout, con la stima aggiornata?", unit: "ms", tol: 1, got: () => timeout(LODGE), say: "La stima sale a 52, più quattro volte 13.", slips: [{ got: () => 100, say: "Hai usato la stima di prima. La misura nuova la porta a 52." }, { got: () => 65, say: "Il margine è quattro volte DevRTT." }] },
          { id: "passa", q: "Dopo quanti ms dall'inizio parte la prima copia che riesce a passare?", unit: "ms", tol: 20, got: () => firstAfter(timeout(LODGE), 2000), say: "Le partenze sono a 0, 104, 312, 728, 1.560 e 3.224. L'ultima trova il ponte.", slips: [{ got: () => 2000, say: "Il ponte è tornato, ma nessuno lo dice al rifugio. Se ne accorge solo quando riprova." }, { got: () => 1560, say: "A 1.560 il ponte è ancora guasto." }, { got: () => 2080, say: "Così riprova sempre ogni 104 ms. L'attesa invece raddoppia." }] },
        ],
      },
      solution: "Il guasto dura 2 secondi, l'attesa più di 3. È il prezzo della prudenza: dopo un guasto lungo, il ritorno si scopre in ritardo.",
    },
  },
  {
    id: "la-foto-lenta", part: "Prevedi", title: "La foto che non va più forte", minutes: 9, trains: ["3.5.5"],
    fresh: "La teoria lascia muovere un cursore e guardare il buffer. Qui si fanno i conti prima, e si scopre quale spesa non serve a niente.",
    open: `Il rifugio manda una foto da **3.600 KB**. La rete ne porta **800 KB al secondo**. Il programma in valle ne legge **300 al secondo**, perché scrive su un disco lento. Il suo buffer di ricezione è di **500 KB**, vuoto all'inizio. Ritardi e perdite non contano.`,
    ask: `Prevedi quando il controllo di flusso si fa sentire, e che cosa conviene cambiare.`,
    work: {
      type: "forecast", view: Upload, plans: [{ name: "Niente", c: FOTO }, { name: "Rete a 1.600", c: moves(FOTO)[0] }, { name: "Buffer da 1.000", c: moves(FOTO)[1] }, { name: "Lettura a 600", c: moves(FOTO)[2] }], end: 14, tick: 2, top: 1000,
      asks: [
        { id: "chiude", q: "Dopo quanti secondi la finestra arriva a zero?", unit: "s", tol: 0.05, digits: 1, got: () => closes(FOTO), say: "Ogni secondo ne entrano 800 e ne escono 300: il buffer cresce di 500.", slips: [{ got: () => 0.625, say: "Così il buffer si riempie e basta. Intanto però il programma legge." }, { got: () => 500 / 300, say: "Hai diviso per la lettura. Conta la differenza fra quello che entra e quello che esce." }] },
        { id: "fine", q: "Dopo quanti secondi il programma ha letto tutta la foto?", unit: "s", tol: 0.3, digits: 1, got: () => done(FOTO), say: "3.600 a 300 al secondo: legge senza fermarsi mai, dal primo istante.", slips: [{ got: () => 4.5, say: "È il tempo che basterebbe alla rete. Ma i byte vanno anche letti." }, { got: () => 13, say: "Legge già durante il primo secondo, mentre il buffer si riempie." }] },
        { id: "mossa", q: "Una sola di queste spese lo fa finire prima. Quale?", got: () => least(ends(FOTO)), options: [["Una rete due volte più veloce", "Il buffer si riempie prima, e poi si aspetta come adesso."], ["Un buffer due volte più grande", "Si aspetta più tardi, ma chi legge va sempre a 300."], ["Un disco due volte più veloce", "Legge a 600: finisce in 6 secondi invece di 12."]] },
      ],
    },
    path: [
      { from: "3.5.5", quote: "fa andare chi spedisce alla velocità di chi legge", text: "Il controllo di flusso fa andare chi spedisce alla velocità di chi legge." },
      { from: "3.5.5", quote: "`rwnd = RcvBuffer − (LastByteRcvd − LastByteRead)`", text: "La finestra è il buffer meno quello che è arrivato e non è ancora stato letto." },
      { from: "case", text: "Ogni secondo: quanto entra nel buffer, quanto esce? Quanto resta?" },
      { from: "so", text: "Quando il buffer è pieno, a che velocità può arrivare altra roba? E chi ha il ritmo più lento, dall'inizio alla fine?" },
    ],
    solution: { text: `La finestra si chiude dopo un secondo, e da lì la foto viaggia a 300. Per la rete è **vuota per più di metà**, e un test di velocità direbbe che va tutto bene.

Un buffer più grande è la spesa che inganna: la copia parte più a lungo in quarta, ma finisce allo stesso secondo. Serve a coprire le pause di chi legge, non a renderlo più veloce.` },
    traps: [
      { try: { mossa: 1 }, shown: "«Se il buffer non si riempie, non si frena.»", say: "Si riempie dopo due secondi invece di uno. Il programma legge a 300 in tutti e due i casi." },
      { try: { fine: "4.5" }, shown: "«3.600 diviso 800.»", say: "In 4,5 secondi la rete potrebbe portarla tutta. Ma in valle non ci sarebbe posto dove metterla." },
    ],
    twin: {
      open: "Lo stesso file va a un altro server: il disco è velocissimo e legge **1.000 KB al secondo**. Però il ponte radio oggi ne porta **400**. Buffer sempre da 500.",
      ask: "E adesso?",
      work: {
        type: "forecast", view: Upload, plans: [{ name: "Niente", c: FAST }, { name: "Rete a 800", c: moves(FAST)[0] }, { name: "Buffer da 1.000", c: moves(FAST)[1] }, { name: "Lettura a 2.000", c: moves(FAST)[2] }], end: 10, tick: 2, top: 1000,
        asks: [
          { id: "fine", q: "Dopo quanti secondi il programma ha letto tutta la foto?", unit: "s", tol: 0.2, digits: 1, got: () => done(FAST), say: "Legge appena arriva, e ne arrivano 400 al secondo.", slips: [{ got: () => 3.6, say: "Potrebbe leggerne 1.000, ma ne arrivano 400." }] },
          { id: "mossa", q: "Quale spesa la fa finire prima?", got: () => least(ends(FAST)), options: [["Una rete due volte più veloce", "Adesso è lei la più lenta: 4,5 secondi invece di 9."], ["Un buffer due volte più grande", "Quello che c'è resta sempre vuoto."], ["Un disco due volte più veloce", "Aspetta già adesso."]] },
        ],
      },
      solution: "Per sapere quale dei due casi hai davanti basta guardare la finestra: a zero nel primo, sempre larga nel secondo.",
    },
  },
  {
    id: "otto-chiamate", part: "Prevedi", title: "Otto chiamate al servizio", minutes: 9, trains: ["3.5.6", "3.5.1", "3.3", "3.8b"],
    fresh: "La teoria dice che riusare le connessioni conviene. Qui si calcola quanto, in millisecondi e in porte, e si vede quando il conto diventa un guasto.",
    open: `Per comporre una pagina, il sito del rifugio chiama **otto volte** il servizio delle prenotazioni, **una chiamata dopo l'altra**. Fra i due server un giro dura **40 ms**. Si usa TCP, senza cifratura. La risposta è pronta subito, e la richiesta parte insieme al terzo segmento dell'handshake. Oggi ogni chiamata apre una connessione nuova, e poi **il sito la chiude per primo**.`,
    ask: `Prevedi quanto si risparmia tenendola aperta, e fin dove si può andare avanti così.`,
    work: {
      type: "forecast", view: Calls, plans: [{ name: "Una nuova ogni volta", c: EIGHT }, { name: "Sempre la stessa", c: { ...EIGHT, reuse: true } }], end: 700, tick: 100,
      asks: [
        { id: "nuove", q: "Quanti ms servono per le otto chiamate, con una connessione nuova ogni volta?", unit: "ms", tol: 5, got: () => total(EIGHT), say: "Un giro per aprire e uno per chiedere: 80 ms, otto volte.", slips: [{ got: () => 320, say: "Hai contato solo le richieste. Prima di ognuna c'è un handshake." }, { got: () => 960, say: "Hai contato tre giri. Il terzo segmento parte insieme alla richiesta, quindi sono due." }] },
        { id: "riuso", q: "E con una connessione sola, tenuta aperta?", unit: "ms", tol: 5, got: () => total({ ...EIGHT, reuse: true }), say: "Un handshake solo, poi otto giri.", slips: [{ got: () => 320, say: "Almeno una volta va aperta." }] },
        { id: "porte", q: "Il sito ha 30.000 porte libere, e TIME_WAIT dura 60 secondi. Quante chiamate al secondo regge, con connessioni nuove?", unit: "al secondo", tol: 5, got: () => 30000 / 60, say: "Ogni porta torna libera dopo un minuto: se ne possono consumare 30.000 al minuto.", slips: [{ got: () => 30000, say: "Reggerebbe per un secondo solo. Le porte usate restano occupate per un minuto." }, { got: () => 62.5, say: "Hai diviso ancora per otto: quelle sarebbero le pagine. La domanda è sulle chiamate." }] },
      ],
    },
    path: [
      { from: "3.5.6", quote: "ogni connessione nuova fa aspettare un giro completo prima del primo byte utile", text: "Ogni connessione nuova fa aspettare un giro completo prima del primo byte utile." },
      { from: "3.5.6", quote: "ogni volta lascia una porta occupata in TIME_WAIT", text: "Chi chiude per primo lascia ogni volta una porta occupata in TIME_WAIT." },
      { from: "case", text: "Disegna una chiamata: SYN, SYNACK, poi ACK con la richiesta, poi la risposta. Quanti giri sono?" },
      { from: "so", text: "Con la connessione aperta, quali di quei giri spariscono, e da quale chiamata? E in un minuto, quante porte si possono usare prima che la prima torni libera?" },
    ],
    solution: { text: `Da 640 a 360 ms, senza toccare né la rete né il servizio. Con chiamate così brevi l'handshake costa quanto il lavoro.

Il limite delle porte è più subdolo: a 490 chiamate al secondo va tutto bene, a 510 dopo un minuto cominciano gli errori, e la macchina è quasi ferma. È un classico dei backend: il rimedio si chiama **connection pool**.` },
    traps: [
      { try: { nuove: "320" }, shown: "«Otto chiamate, otto giri.»", say: "La richiesta non può essere nel primo segmento: prima bisogna presentarsi." },
      { try: { porte: "30000" }, shown: "«30.000 porte, 30.000 chiamate.»", say: "Quelle del secondo dopo troverebbero tutte le porte ancora in TIME_WAIT." },
    ],
    twin: {
      open: "Un'escursionista dal Nepal usa il sito del rifugio: **quattro richieste**, una dopo l'altra, con un giro da **200 ms**. Il sito è in HTTPS: aprire TCP prende un giro, e TLS 1.3 ne prende un altro. Con QUIC i due handshake sono uno solo.",
      ask: "Quanto aspetta in tutto?",
      work: {
        type: "forecast", view: Calls, plans: [{ name: "Una nuova ogni volta", c: FOUR }, { name: "Sempre la stessa", c: { ...FOUR, reuse: true } }, { name: "QUIC, sempre la stessa", c: { ...FOUR, open: 1, reuse: true } }], end: 2500, tick: 500,
        asks: [
          { id: "nuove", q: "Con una connessione TCP e TLS nuova per ogni richiesta?", unit: "ms", tol: 20, got: () => total(FOUR), say: "Tre giri per richiesta, quattro richieste: dodici giri.", slips: [{ got: () => 1600, say: "Manca il giro di TLS." }] },
          { id: "riuso", q: "E con una connessione sola, sempre TCP e TLS?", unit: "ms", tol: 20, got: () => total({ ...FOUR, reuse: true }), say: "Due giri per aprire, quattro per chiedere.", slips: [{ got: () => 1000, say: "Un giro solo per aprire è QUIC. Qui sono due." }] },
          { id: "quic", q: "E con QUIC, una connessione sola?", unit: "ms", tol: 20, got: () => total({ ...FOUR, open: 1, reuse: true }), say: "Un giro per aprire, quattro per chiedere.", slips: [{ got: () => 800, say: "Un giro per presentarsi serve ancora." }] },
        ],
      },
      solution: "Riusare la connessione toglie sei giri, passare a QUIC ne toglie uno. Il secondo si fa notare di più nei comunicati, il primo in Nepal.",
    },
  },
  {
    id: "tre-foto", part: "Prevedi", title: "Tre foto e un disturbo", minutes: 9, trains: ["3.8b", "3.5.2b"],
    fresh: "La teoria mostra quali foto si fermano. Qui si chiede quando arrivano, in millisecondi, e poi si toglie il caso favorevole: una foto sola.",
    open: `La pagina del rifugio ha **tre foto**, ognuna divisa in **quattro pezzi**. I pezzi partono a turno: foto 1, foto 2, foto 3, e da capo. Ne arriva **uno ogni 10 ms**, il primo a 10 ms, il dodicesimo a 120. Il **quarto si perde**, e la sua copia arriva a **160 ms**. Una foto compare quando il browser ha in mano tutti i suoi pezzi.`,
    ask: `Prevedi quando compaiono le foto, con una connessione TCP e poi con QUIC.`,
    work: {
      type: "forecast", view: Weave, c: THREE, name: "foto", end: 180, tick: 20,
      asks: [
        { id: "tcp", q: "Con TCP, a che istante è completa la foto 3?", unit: "ms", tol: 2, got: () => flows(THREE, false).ends[2], say: "Nessun suo pezzo si è perso. Ma stanno tutti in una fila sola, dietro al buco.", slips: [{ got: () => 120, say: "A 120 i suoi pezzi sono arrivati tutti. TCP però non può consegnarli finché manca il quarto." }] },
        { id: "quic", q: "Con QUIC, uno stream per foto, a che istante è completa la foto 3?", unit: "ms", tol: 2, got: () => flows(THREE, true).ends[2], say: "Il suo ultimo pezzo è il dodicesimo.", slips: [{ got: () => 160, say: "Il pezzo perso è della foto 1. Lo stream 3 non ha buchi." }] },
        { id: "uguale", q: "A quale foto non cambia niente, passando da TCP a QUIC?", got: () => { const a = flows(THREE, false).ends, b = flows(THREE, true).ends; return a.findIndex((x, i) => x === b[i]); }, options: [["Alla foto 1", "Il pezzo perso è suo: deve aspettare la copia in ogni caso."], ["Alla foto 2", "Passa da 160 a 110."], ["Alla foto 3", "Passa da 160 a 120."]] },
      ],
    },
    path: [
      { from: "3.8b", quote: "TCP garantisce *un solo* flusso di byte in ordine", text: "TCP garantisce un solo flusso di byte in ordine." },
      { from: "3.8b", quote: "ferma soltanto gli stream di cui portava i dati", text: "Con QUIC un segmento perso ferma soltanto gli stream di cui portava i dati." },
      { from: "case", text: "Scrivi i dodici pezzi in fila, con il numero della foto. Di chi è il quarto? E quali vengono dopo?" },
      { from: "so", text: "Per TCP chiediti: a 120 ms, che cosa può consegnare al browser? Per QUIC fai la stessa domanda, ma una foto per volta." },
    ],
    solution: { text: `Fra 40 e 160 ms TCP riceve otto pezzi buoni e non ne consegna nessuno. QUIC consegna quelli delle foto 2 e 3 appena arrivano.

La foto 1 aspetta comunque: QUIC non recupera più in fretta, evita solo che **gli altri paghino** per una perdita che non è loro.` },
    traps: [
      { try: { tcp: "120" }, shown: "«La foto 3 non ha perso niente.»", say: "È vero, ma TCP non sa che esistono le foto. Vede dodici pezzi di un flusso, e il quarto manca." },
      { try: { quic: "160" }, shown: "«Una perdita è una perdita, tutti aspettano.»", say: "In QUIC l'ordine si conserva dentro ogni stream, non fra uno e l'altro." },
    ],
    twin: {
      open: "Al posto delle tre foto c'è **una sola mappa**, in **dodici pezzi**. Stessi tempi: uno ogni 10 ms, il quarto si perde, la copia arriva a 160.",
      ask: "QUIC aiuta ancora?",
      work: {
        type: "forecast", view: Weave, c: ONE, name: "mappa", end: 180, tick: 20,
        asks: [
          { id: "quic", q: "Con QUIC, a che istante la mappa è completa?", unit: "ms", tol: 2, got: () => flows(ONE, true).ends[0], say: "Un file, uno stream, un buco: come con TCP.", slips: [{ got: () => 120, say: "I pezzi dopo il buco sono arrivati, ma lo stream è uno solo e va in ordine." }] },
          { id: "pezzi", q: "A 100 ms, quanti pezzi ha già potuto leggere il browser?", unit: "pezzi", tol: 0, got: () => flows(ONE, true).pieces.filter((p) => p.up <= 100).length, say: "I primi tre. Dal quinto in poi sono arrivati, ma aspettano il quarto.", slips: [{ got: () => 9, say: "Nove sono arrivati. Dal quinto in poi però aspettano il quarto." }] },
        ],
      },
      solution: "Per un file solo, con le perdite, QUIC non ha niente da separare. Il vantaggio arriva quando le cose da scaricare sono tante e indipendenti.",
    },
  },
];
