// Prevedi: chi riceve, quanto resta a testa, quale strada, quanto si aspetta
import { Burst, Click, Lanes, Learn } from "./views.jsx";
import { burst, carried, copies, copyTime, learn, share, sum, waves } from "./models.js";

const pc = (name, kind = "pc") => ({ name, kind });
export const OFFICE = [pc("cassa 1"), pc("cassa 2"), pc("bar"), pc("server", "rack"), pc("router", "router")], TALK = [[0, 3], [3, 0], [2, 3], [0, 1], [1, 0]];
export const SMALL = [pc("cassa"), pc("bar"), pc("server", "rack"), pc("router", "router")], TALK2 = [[0, null], [3, 0], [0, 3], [2, null], [0, 2]];
const one = (cap, n) => [{ cap, n }];
export const TOP = { cap: 100, n: 25, want: 10 };
export const HASH = [{ cap: 100, n: 2 }, { cap: 100, n: 0 }, { cap: 100, n: 3 }, { cap: 100, n: 0 }], HASH2 = [{ cap: 25, n: 1 }, { cap: 25, n: 4 }, { cap: 25, n: 0 }, { cap: 25, n: 1 }];
export const HOME = { n: 30, size: 20, buf: 400, gbps: 10, rtt: 0.1, timer: 200 }, FEED = { n: 48, size: 25, buf: 600, gbps: 10, rtt: 0.1, timer: 200 };
export const VISIT = { dns: 10, rtt: 80, server: 30, tls: true }, OLD = { dns: 10, rtt: 40, server: 100, tls: false };

export const exercises = [
  {
    id: "chi-la-riceve", part: "Prevedi", title: "Cinque trame, uno switch appena acceso", minutes: 7, trains: ["inizio-b", "6.7.1"],
    fresh: "La teoria fa guardare lo switch che impara. Qui si deve sapere prima a chi va ogni trama, e una riga in tabella nasce da un messaggio che non c'entra.",
    open: `Irene accende uno switch nuovo dietro le casse. Attaccati ci sono cinque apparecchi, e la tabella è **vuota**. Nei primi secondi passano cinque trame, nell'ordine scritto sotto la figura.`,
    ask: `Prevedi quante copie escono. Poi guarda lo switch imparare.`,
    work: {
      type: "forecast", view: Learn, ports: OFFICE, frames: TALK,
      asks: [
        { id: "terza", q: "La terza trama va dal bar al server. Da quante prese esce?", unit: "", tol: 0, got: () => learn(5, TALK)[2].outs.length, say: "Il server ha già parlato, nella seconda trama: lo switch sa dov'è.", slips: [{ got: () => 4, say: "Uscirebbe da tutte se il server non avesse mai parlato. Ma la seconda trama l'ha spedita lui." }, { got: () => 5, say: "Da quella da cui è entrata non esce mai. E il server ha già parlato." }] },
        { id: "tutte", q: "Quante copie escono in tutto, sommando le cinque trame?", unit: "copie", tol: 0, got: () => copies(5, TALK), say: "4, 1, 1, 4, 1.", slips: [{ got: () => 5, say: "Così ogni trama andrebbe a uno solo. La prima e la quarta cercano qualcuno che non ha ancora parlato." }, { got: () => 8, say: "Manca qualcosa. La quarta trama è per la cassa 2, che fino a lì è stata zitta." }, { got: () => 14, say: "La terza non va a tutti: il server lo switch lo conosce già." }, { got: () => 13, say: "Una trama non torna mai indietro dalla presa da cui è entrata: le copie per tutti sono quattro, non cinque." }] },
        { id: "manca", q: "Dopo le cinque trame, chi manca ancora in tabella?", got: () => 3, options: [["La cassa 2", "Ha parlato nell'ultima trama."], ["Il bar", "Ha parlato nella terza."], ["Il server", "Ha parlato nella seconda."], ["Il router", "Ha ricevuto due trame non sue, ma non ha mai spedito niente. Si impara solo da chi parla."]] },
      ],
    },
    path: [
      { from: "inizio-b", quote: "Lo switch impara guardando chi parla", text: "Lo switch impara guardando **chi spedisce**." },
      { from: "inizio-b", quote: "manda **una copia a tutti gli altri**", text: "Se non sa dove sia il destinatario, manda una copia a tutti gli altri." },
      { from: "case", text: "Scrivi la tabella accanto a ogni trama. Prima aggiungi il mittente, poi cerca il destinatario." },
      { from: "so", text: "Per ogni trama la domanda è una: il destinatario ha già spedito qualcosa, prima di adesso?" },
    ],
    solution: { text: `La riga del server è nata mentre rispondeva alla cassa 1, e serve subito al bar, che con quella conversazione non c'entra.

Vale anche il contrario: chi non parla resta sconosciuto, per quante trame riceva. Una stampante silenziosa può far uscire copie da tutte le prese finché non dice qualcosa.` },
    traps: [
      { try: { terza: "4" }, shown: "«Il bar non ha mai parlato con il server.»", say: "Allo switch non importa chi ha parlato con chi. Gli basta aver sentito il server una volta." },
      { try: { manca: 0 }, shown: "«La cassa 2 ha solo ricevuto.»", say: "Poi ha risposto, ed è entrata in tabella." },
    ],
    twin: {
      open: "Un altro switch appena acceso, al bar del teatro, con quattro apparecchi. Stavolta due trame sono domande ARP, **per tutti**.",
      ask: "Stesse domande.",
      work: {
        type: "forecast", view: Learn, ports: SMALL, frames: TALK2,
        asks: [
          { id: "quinta", q: "La quinta trama va dalla cassa al server. Da quante prese esce?", unit: "", tol: 0, got: () => learn(4, TALK2)[4].outs.length, say: "Il server ha appena gridato: anche un broadcast ha un mittente.", slips: [{ got: () => 3, say: "Il server ha parlato nella quarta trama. Era per tutti, ma il mittente era lui." }] },
          { id: "tutte", q: "Quante copie escono in tutto?", unit: "copie", tol: 0, got: () => copies(4, TALK2), say: "3, 1, 1, 3, 1.", slips: [{ got: () => 11, say: "La quinta esce da una presa sola: il server è già in tabella." }, { got: () => 5, say: "Una trama per tutti esce da tutte le altre prese." }] },
        ],
      },
      solution: "Una domanda ARP disturba tutti, ma insegna anche allo switch dove sta chi l'ha fatta.",
    },
  },
  {
    id: "quanto-a-testa", part: "Prevedi", title: "Venticinque copie, un cavo", minutes: 8, trains: ["6.6.1d", "6.6.1e"],
    fresh: "La teoria fa il conto con quaranta flussi. Qui i flussi sono altri, bisogna arrivare fino ai secondi, e scegliere dove spendere.",
    open: `Ogni notte **25 server** copiano i dati del giorno in un'altra ala del data center. Ognuno ha una scheda da **10 Gbps** e copia **100 GB**. Tutti passano dallo stesso cavo in alto, da **100 Gbps**. Il direttore ha i soldi per un solo miglioramento.`,
    ask: `Prevedi quanto va veloce ogni copia, quanto dura, e quale spesa serve.`,
    work: {
      type: "forecast", view: Lanes, plans: [{ name: "Com'è adesso", lanes: one(100, 25), want: 10 }, { name: "Schede da 25", lanes: one(100, 25), want: 25 }, { name: "Quattro cavi", lanes: [7, 6, 6, 6].map((n) => ({ cap: 100, n })), want: 10 }],
      asks: [
        { id: "testa", q: "A che velocità va ogni copia?", unit: "Gbps", tol: 0.05, got: () => share(100, 25, 10), say: "100 diviso 25.", slips: [{ got: () => 10, say: "È la velocità della scheda. Per tutti insieme ne servirebbero 250, e il cavo ne ha 100." }, { got: () => 100, say: "Quella è di tutto il cavo, da dividere." }] },
        { id: "secondi", q: "Quanti secondi dura una copia da 100 GB?", unit: "s", tol: 2, got: () => copyTime(100, 4), say: "100 GB sono 800 gigabit, a 4 al secondo.", slips: [{ got: () => 25, say: "I cavi si misurano in bit, i file in byte: 100 GB sono 800 gigabit." }, { got: () => 80, say: "Sarebbe a 10 Gbps, la velocità della scheda." }] },
        { id: "spesa", q: "Quale spesa accorcia davvero le copie?", got: () => 1, options: [["Schede da 25 Gbps nei server", "Il cavo in alto resta quello, e la parte di ognuno pure: 4 Gbps."], ["Altri tre cavi in alto, in parallelo", "Con sei o sette copie per cavo il limite torna la scheda: 10 Gbps, e 80 secondi."], ["TOR più veloci negli armadi", "Dentro l'armadio andava già bene. La coda si fa più in alto."]] },
      ],
    },
    path: [
      { from: "6.6.1d", quote: "Nello stesso rack il limite è la scheda di rete, fra rack diversi è il cavo in alto", text: "Nello stesso rack il limite è la scheda, fra rack diversi è il cavo in alto." },
      { from: "6.6.1d", quote: "Non un cavo più grosso, ma tanti cavi in parallelo", text: "Un rimedio: tanti cavi in parallelo." },
      { from: "case", text: "Quanto chiedono tutti insieme? E quanto ne porta il cavo?" },
      { from: "so", text: "Una spesa serve solo se tocca il punto dove si fa la coda. Per i secondi ricorda che un byte sono otto bit." },
    ],
    solution: { text: `Chiedono 250 e il cavo ne porta 100: 4 Gbps a testa, 200 secondi. Con quattro cavi il collo di bottiglia si sposta: adesso è la scheda, e la copia dura **80 secondi**.

Quando togli un collo di bottiglia ne trovi un altro. Vale la pena di chiedersi quale, prima di comprare: con le schede da 25 in più dei quattro cavi si scenderebbe ancora, con quelle da sole non cambia niente.` },
    traps: [
      { try: { spesa: 0 }, shown: "«Le copie sono lente, quindi schede più veloci.»", say: "Le schede sono già ferme per più di metà del tempo." },
      { try: { secondi: "25" }, shown: "«100 diviso 4.»", say: "Cento gigabyte e quattro gigabit: manca un fattore otto." },
    ],
    twin: {
      open: "Un'altra sala. **16 server** con schede da **10 Gbps** passano da un cavo da **40 Gbps**. Irene riesce a spostare **8 di loro** accanto ai server con cui parlano, nello stesso rack.",
      ask: "Quanto ci guadagna chi resta?",
      work: {
        type: "forecast", view: Lanes, plans: [{ name: "Prima", lanes: one(40, 16), want: 10 }, { name: "Dopo lo spostamento", lanes: one(40, 8), want: 10 }],
        asks: [
          { id: "prima", q: "Prima, a che velocità va ogni server?", unit: "Gbps", tol: 0.05, got: () => share(40, 16, 10), say: "40 diviso 16.", slips: [{ got: () => 10, say: "In tutto ne chiederebbero 160." }] },
          { id: "dopo", q: "Dopo, a che velocità va chi passa ancora dal cavo?", unit: "Gbps", tol: 0.05, got: () => share(40, 8, 10), say: "Metà dei flussi, il doppio a testa.", slips: [{ got: () => 10, say: "Ce ne sono ancora otto: chiedono 80, e il cavo ne porta 40." }, { got: () => 2.5, say: "Quella era la velocità di prima. Adesso il cavo si divide per otto." }] },
        ],
      },
      solution: "Gli otto spostati vanno a 10, la loro scheda. Quelli rimasti raddoppiano senza che nessuno li abbia toccati.",
    },
  },
  {
    id: "strade-a-caso", part: "Prevedi", title: "Quattro strade, due vuote", minutes: 8, trains: ["6.6.1e"],
    fresh: "La teoria mostra che il caso non è equo. Qui il sorteggio è già uscito, e si calcola quanto costa.",
    open: `Fra due switch ci sono **quattro strade** da **100 Gbps**. Partono **cinque copie**, ognuna con una connessione sola e una scheda che arriva a **40 Gbps**. In tutto chiedono 200, le strade ne portano 400. L'hash di ECMP ha deciso: **due copie sulla prima strada, tre sulla terza**.`,
    ask: `Prevedi come vanno, e che cosa converrebbe cambiare.`,
    work: {
      type: "forecast", view: Lanes, lane: "strada", plans: [{ name: "Com'è uscito", lanes: HASH, want: 40 }, { name: "Otto connessioni per copia", lanes: [10, 10, 10, 10].map((n) => ({ cap: 100, n })), want: 5, hue: (i) => Math.floor(i / 2) }],
      asks: [
        { id: "terza", q: "A che velocità va una copia sulla terza strada?", unit: "Gbps", tol: 0.5, got: () => share(100, 3, 40), say: "In tre su un cavo da 100: 33 a testa.", slips: [{ got: () => 40, say: "Tre per 40 fa 120, e la strada ne porta 100." }, { got: () => 80, say: "Quattro strade vuote a metà non aiutano: una connessione resta sulla sua." }] },
        { id: "totale", q: "Quanti Gbps passano in tutto?", unit: "Gbps", tol: 1, got: () => carried(HASH, 40), say: "80 sulla prima, 100 sulla terza. Ne mancano 20 all'appello, con due strade vuote.", slips: [{ got: () => 200, say: "È quello che chiedono. Sulla terza strada però non ci stanno." }, { got: () => 400, say: "È quello che le strade potrebbero portare." }] },
        { id: "rimedio", q: "Che cosa aiuta di più, senza comprare niente?", got: () => 2, options: [["Aspettare: l'hash prima o poi cambia strada", "Indirizzi e porte restano gli stessi, e il risultato pure."], ["Limitare tutte le copie a 20 Gbps", "Sulla terza strada ci starebbero, ma andrebbero tutte più piano di adesso."], ["Dividere ogni copia in molte connessioni piccole", "Quaranta sorteggi invece di cinque: le strade si riempiono in modo più uguale. Nella figura vedi il caso migliore."]] },
      ],
    },
    path: [
      { from: "6.6.1e", quote: "i pacchetti di una stessa connessione prendono sempre la stessa strada", text: "I pacchetti di una stessa connessione prendono sempre la stessa strada." },
      { from: "6.6.1e", quote: "Due flussi grossi possono finire sulla stessa strada mentre quella accanto è vuota", text: "Due flussi grossi possono finire sulla stessa strada mentre quella accanto è vuota." },
      { from: "case", text: "Guarda una strada per volta: quanto le chiedono, e quanto porta?" },
      { from: "so", text: "Una copia prende il minore fra due numeri: quello che può la sua scheda, e la sua parte di strada." },
    ],
    solution: { text: `Con metà della rete vuota, tre copie vanno più piano di quanto potrebbero. Dai grafici del traffico totale non si vedrebbe niente: 180 su 400 sembra una rete scarica.

Tante connessioni piccole non rendono il caso più intelligente, gli danno più tentativi. È come dividere cinque sassi o un secchio di sabbia in quattro scatole.` },
    traps: [
      { try: { terza: "40" }, shown: "«La rete è mezza vuota: vanno a tutta velocità.»", say: "È vuota altrove. Queste tre sono sulla stessa strada, e lì restano." },
      { try: { rimedio: 0 }, shown: "«È a caso, quindi cambierà.»", say: "È un caso che si ripete sempre uguale: l'hash dello stesso testo dà lo stesso numero." },
    ],
    twin: {
      open: "Una rete più piccola: quattro strade da **25 Gbps**, sei copie da **10 Gbps** l'una. L'hash ne ha messe **quattro sulla seconda strada**, una sulla prima e una sulla quarta.",
      ask: "Come vanno?",
      work: {
        type: "forecast", view: Lanes, lane: "strada", plans: [{ name: "Com'è uscito", lanes: HASH2, want: 10 }],
        asks: [
          { id: "seconda", q: "A che velocità va una copia sulla seconda strada?", unit: "Gbps", tol: 0.1, got: () => share(25, 4, 10), say: "25 diviso 4.", slips: [{ got: () => 10, say: "Quattro per 10 fa 40: la strada ne porta 25." }] },
          { id: "totale", q: "Quanti Gbps passano in tutto?", unit: "Gbps", tol: 0.5, got: () => carried(HASH2, 10), say: "10, 25 e 10.", slips: [{ got: () => 60, say: "È quello che chiedono." }, { got: () => 37.5, say: "Hai dato 6,25 a tutte e sei. Quelle sole sulla loro strada vanno a 10." }] },
        ],
      },
      solution: "Quattro copie a 6,25 e due a 10: la stessa operazione, sulla stessa rete, con tempi molto diversi. Se le copie fatte in serie hanno durate strane, guarda le strade.",
    },
  },
  {
    id: "trenta-pezzi", part: "Prevedi", title: "La pagina in trenta pezzi", minutes: 9, trains: ["6.6.2c"],
    fresh: "La teoria fa scoprire il punto in cui la coda trabocca. Qui lo si calcola prima, con altri numeri, e si prova un rimedio.",
    open: `La home del Teatro Aurora si compone chiedendo un pezzo a **30 server**, tutti insieme. Ogni risposta pesa **20 KB**, e arrivano nello stesso istante alla stessa porta, che ha una coda da **400 KB**. Trasmetterne una prende 0,016 ms. Chi perde la risposta aspetta il timer di TCP: **200 ms**.`,
    ask: `Prevedi quante risposte si perdono, e quando la pagina è pronta.`,
    work: {
      type: "forecast", view: Burst, c: HOME, waves: 2,
      asks: [
        { id: "perse", q: "Quante risposte non trovano posto nella coda?", unit: "risposte", tol: 0, got: () => burst(HOME).lost, say: "In 400 KB ne stanno 20. Per semplicità contiamo intere quelle che arrivano nello stesso istante.", slips: [{ got: () => 20, say: "Venti sono quelle che ci stanno." }, { got: () => 0, say: "Trenta per 20 KB fa 600, e la coda ne tiene 400." }] },
        { id: "pronta", q: "Quando è pronta la pagina, più o meno?", got: () => { const t = burst(HOME).all; return t < 5 ? 0 : t < 100 ? 1 : 2; }, options: [["Dopo mezzo millisecondo", "È il tempo di trasmettere tutto, se nessuno si perdesse. Ma dieci pezzi mancano."], ["Dopo una ventina di millisecondi", "Le venti risposte entrate arrivano molto prima, le altre dieci molto dopo."], ["Dopo duecento millisecondi", "La pagina aspetta l'ultimo pezzo, e l'ultimo pezzo aspetta il timer."]] },
        { id: "ondate", q: "Irene chiede i pezzi in **due ondate** da 15, la seconda quando è arrivata la prima. Che cosa succede?", got: () => (waves(HOME, 2) < 5 ? 1 : 0), options: [["Ci mette il doppio: circa 400 ms", "Raddoppierebbe se si perdesse qualcosa in ogni ondata. Quindici risposte sono 300 KB, e ci stanno."], ["È pronta in meno di un millisecondo", "Nessuno perde niente, nessun timer parte. Due giri cortissimi battono un giro solo con un'attesa."], ["Non cambia: i pezzi sono sempre trenta", "I pezzi sì. Ma non arrivano più tutti nello stesso istante."]] },
      ],
    },
    path: [
      { from: "6.6.2c", quote: "la pagina è pronta quando arriva **l'ultimo pezzo**", text: "La pagina è pronta quando arriva l'ultimo pezzo." },
      { from: "6.6.2c", quote: "Se la perdita blocca tutto, chi ha spedito aspetta che scada un timer", text: "Chi perde la risposta aspetta che scada un timer: di solito 200 ms." },
      { from: "case", text: "Quanti KB arrivano insieme, e quanti ne tiene la coda?" },
      { from: "so", text: "Confronta due tempi: trasmettere trenta risposte, e aspettare un timer. Chi dei due decide quando la pagina è pronta?" },
    ],
    solution: { text: `Chiedere **meno alla volta** è quasi trecento volte più veloce. Con due ondate da 15 la coda non si riempie mai, e la pagina è pronta in circa 0,7 ms.

Nel codice si scrive con un limite alle chiamate in volo. Il numero giusto non è «il più alto possibile»: è quello che la coda dall'altra parte riesce a tenere.` },
    traps: [
      { try: { ondate: 0 }, shown: "«Due giri invece di uno: il doppio.»", say: "Il doppio di mezzo millisecondo, non di duecento. Senza perdite il timer non entra mai in gioco." },
      { try: { pronta: 0 }, shown: "«La rete è velocissima.»", say: "Lo è. Per 199 millisecondi su 200, però, non sta facendo niente." },
    ],
    twin: {
      open: "Il sito di un giornale chiede pezzi a **48 server**. Ogni risposta pesa **25 KB**, la coda ne tiene **600**, il timer è sempre di 200 ms.",
      ask: "Quante se ne perdono, e quante ondate servono?",
      work: {
        type: "forecast", view: Burst, c: FEED, waves: 2,
        asks: [
          { id: "perse", q: "Chiedendo tutto insieme, quante risposte si perdono?", unit: "risposte", tol: 0, got: () => burst(FEED).lost, say: "600 diviso 25 fa 24 posti, per 48 risposte.", slips: [{ got: () => 0, say: "48 per 25 fa 1.200 KB, il doppio della coda." }] },
          { id: "quante", q: "Qual è il numero minimo di ondate perché non si perda niente?", unit: "ondate", tol: 0, got: () => Math.ceil(FEED.n / 24), say: "Due da 24, giuste giuste.", slips: [{ got: () => 3, say: "Con tre va bene, ma ne bastano due: 24 risposte sono esattamente 600 KB." }, { got: () => 1, say: "Tutte insieme non ci stanno." }] },
        ],
      },
      solution: "Due ondate giuste giuste reggono finché nessun altro usa quella porta. Nella realtà si sta un po' sotto: tre da 16 lasciano spazio agli imprevisti.",
    },
  },
  {
    id: "conto-del-clic", part: "Prevedi", title: "Il conto di un clic, tre volte", minutes: 8, trains: ["6.7.4b", "6.7.4", "6.7.3"],
    fresh: "La teoria fa il conto della prima visita. Qui i numeri sono altri, e dopo il primo clic ne arriva un secondo.",
    open: `Una spettatrice di Lisbona apre il sito del Teatro Aurora, in **HTTPS**, per la prima volta. Il server del suo provider risponde al DNS in **10 ms**. Fino al sito un viaggio di andata e ritorno dura **80 ms**, e il server ne impiega **30** a preparare la pagina. Il protocollo è TLS 1.3, e ARP non lo contiamo.`,
    ask: `Conta i viaggi, e prevedi i tempi.`,
    work: {
      type: "forecast", view: Click, plans: [{ name: "Prima visita", c: VISIT }, { name: "Secondo clic", c: { ...VISIT, warm: true } }, { name: "Con una copia vicina", c: { ...VISIT, rtt: 10 } }], end: 300, tick: 50,
      asks: [
        { id: "prima", q: "Quanto dura la prima visita?", unit: "ms", tol: 2, got: () => sum(VISIT), say: "10 di DNS, tre viaggi da 80, 30 di server.", slips: [{ got: () => 200, say: "Manca un viaggio: TLS 1.3 ne aggiunge uno dopo l'apertura di TCP." }, { got: () => 120, say: "Hai contato un viaggio solo fino al sito. Prima bisogna aprire la connessione, e poi cifrarla." }, { got: () => 360, say: "Un viaggio di troppo: TCP, TLS, richiesta. Sono tre." }] },
        { id: "seconda", q: "Subito dopo clicca su un altro spettacolo dello stesso sito. Quanto dura?", unit: "ms", tol: 2, got: () => sum({ ...VISIT, warm: true }), say: "Nome e connessione ci sono già: un viaggio, più il server.", slips: [{ got: () => 280, say: "Il nome è in cache e la connessione è ancora aperta: quei passi non si rifanno." }, { got: () => 80, say: "Il server deve preparare anche questa pagina: altri 30." }, { got: () => 190, say: "La connessione è già aperta e già cifrata." }] },
        { id: "vicina", q: "Una copia del sito a Lisbona, a 10 ms, che prepara la pagina negli stessi 30. Quanto dura la prima visita?", unit: "ms", tol: 2, got: () => sum({ ...VISIT, rtt: 10 }), say: "10 di DNS, tre viaggi da 10, 30 di server.", slips: [{ got: () => 210, say: "Tutti e tre i viaggi si accorciano, non uno solo: vanno tutti alla copia vicina." }, { got: () => 50, say: "I viaggi restano tre, anche se corti." }] },
      ],
    },
    path: [
      { from: "6.7.4b", quote: "ogni volta che bisogna aspettare una risposta, si paga un viaggio", text: "Ogni volta che si aspetta una risposta si paga un viaggio di andata e ritorno." },
      { from: "6.7.4b", quote: "Aggiunge un RTT all'apertura della connessione", text: "TLS 1.3 aggiunge un viaggio all'apertura della connessione." },
      { from: "case", text: "Elenca le risposte che il browser deve aspettare, una sotto l'altra. Quali vengono dal sito?" },
      { from: "so", text: "Per il secondo clic scorri lo stesso elenco: quali risposte ha già in mano?" },
    ],
    solution: { text: `280, 110 e 70 ms. La copia vicina batte tutto alla **prima** visita, perché accorcia tre viaggi insieme. Dal secondo clic in poi i viaggi sono uno solo, e comincia a contare anche il server.

Per questo si misurano separatamente le due cose: chi arriva da una ricerca paga il conto intero, chi naviga paga l'ultima riga.` },
    traps: [
      { try: { prima: "120" }, shown: "«DNS, un viaggio, server.»", say: "La richiesta non può essere la prima cosa che arriva al sito. Prima c'è un SYN, poi la cifratura." },
      { try: { vicina: "210" }, shown: "«Si risparmia un viaggio.»", say: "La copia risponde a tutto: apertura, cifratura e pagina." },
    ],
    twin: {
      open: "Il vecchio gestionale del teatro usa ancora **HTTP**, senza cifratura. DNS **10 ms**, viaggio **40 ms**, e il server ne impiega **100** a preparare la pagina. C'è un solo miglioramento da scegliere.",
      ask: "Quanto dura la prima visita, e come cambia?",
      work: {
        type: "forecast", view: Click, plans: [{ name: "Adesso", c: OLD }, { name: "Server due volte più veloce", c: { ...OLD, server: 50 } }, { name: "Copia a 4 ms", c: { ...OLD, rtt: 4 } }], end: 200, tick: 50,
        asks: [
          { id: "adesso", q: "Adesso quanto dura?", unit: "ms", tol: 2, got: () => sum(OLD), say: "10, due viaggi da 40, 100.", slips: [{ got: () => 230, say: "Senza TLS i viaggi sono due." }, { got: () => 150, say: "Manca il viaggio per aprire la connessione." }] },
          { id: "meglio", q: "Quale dei due miglioramenti aiuta di più?", got: () => (sum({ ...OLD, server: 50 }) < sum({ ...OLD, rtt: 4 }) ? 0 : 1), options: [["Un server due volte più veloce", "Da 190 a 140. Toglie 50 ms."], ["Una copia a 4 ms dai clienti", "Da 190 a 118. Toglie 72 ms, perché accorcia due viaggi."], ["Sono uguali", "Uno toglie 50 ms, l'altro 72."]] },
        ],
      },
      solution: "Qui i due rimedi si somigliano molto più che a Lisbona: meno viaggi, server più lento. E dal secondo clic in poi vince il server veloce, 90 contro 104. Il conto va rifatto ogni volta.",
    },
  },
];
