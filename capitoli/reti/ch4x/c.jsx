// Prevedi: quante isole, quale riga, quanti giri, quanto è stretta la strada
import { Isles, Narrow, Ring, Table } from "./views.jsx";
import { faces, isles, pick, ring, road } from "./models.js";

export const NET = { routers: [{ name: "A", lans: [{ name: "Reception", pcs: 3 }, { name: "Tende", wifi: true, pcs: 4 }] }, { name: "B", lans: [{ name: "Bar", two: true, pcs: 4 }] }, { name: "C", lans: [{ name: "Spiaggia", wifi: true, pcs: 3 }, { name: "Webcam", pcs: 2 }] }], links: [[0, 1], [1, 2]] };
export const FARM = { routers: [{ name: "A", lans: [{ name: "Uffici", two: true, pcs: 4 }] }, { name: "B", lans: [{ name: "Cucina", pcs: 2 }] }, { name: "C", lans: [] }, { name: "D", lans: [{ name: "Stalla", wifi: true, pcs: 3 }] }], links: [[0, 1], [1, 2], [2, 3]] };
const all = (c) => c.routers.reduce((n, _, i) => n + faces(c, i), 0);
export const ROWS = [["0.0.0.0/0", "il provider"], ["10.0.0.0/8", "la sede"], ["10.20.0.0/16", "la reception"], ["10.20.64.0/18", "la spiaggia"]];
export const CLOUD = [["0.0.0.0/0", "Internet"], ["172.16.0.0/12", "l'ufficio"], ["172.31.0.0/16", "la rete interna"], ["172.31.96.0/20", "il database"]];
const won = (rows, ip, cut) => { const left = rows.filter((_, i) => i !== cut); return rows.indexOf(left[pick(left, ip)]); };
export const LAKE = [1500, 1480, 1400], HILL = [1500, 1300, 1450, 1280];

export const exercises = [
  {
    id: "quante-isole", part: "Prevedi", title: "Quante subnet ha il campeggio?", minutes: 7, trains: ["4.3.2"],
    fresh: "La teoria conta le subnet di una rete a triangolo, con uno switch per sede. Qui ci sono access point, due switch in fila e un router senza niente di regolare.",
    open: `Carla disegna la rete del Campeggio Riva prima di dare gli indirizzi. Tre router, **A**, **B** e **C**, uniti da due cavi. Alla reception c'è uno switch, alle tende e in spiaggia un access point Wi-Fi. Al bar gli apparecchi sono troppi per uno switch solo, e ce ne sono **due collegati fra loro**. Il cavo verso il provider lasciamolo fuori.`,
    ask: `Conta, poi guarda la rete spezzarsi in isole.`,
    work: {
      type: "forecast", view: Isles, c: NET,
      asks: [
        { id: "isole", q: "Quante subnet ci sono?", unit: "subnet", tol: 0, got: () => isles(NET), say: "Reception, tende, bar, spiaggia, webcam, e i due cavi fra i router.", slips: [{ got: () => 5, say: "Mancano i due cavi fra i router: ognuno è un'isola con due interfacce." }, { got: () => 8, say: "Hai contato due volte il bar. Fra i due switch non c'è un router: è un'isola sola." }, { got: () => 6, say: "Ne manca una. Controlla i cavi: quello fra A e B, e quello fra B e C." }] },
        { id: "router", q: "Quanti indirizzi servono ai tre router, in tutto?", unit: "indirizzi", tol: 0, got: () => all(NET), say: "Tre a testa: A e C hanno due reti e un cavo, B una rete e due cavi.", slips: [{ got: () => 3, say: "L'indirizzo non è del router, è di ogni sua interfaccia." }, { got: () => 5, say: "Così conti solo le reti con i computer. Anche i capi dei cavi fra i router hanno un indirizzo." }, { got: () => 7, say: "Quelle sono le subnet. Un cavo fra due router è una subnet sola, ma usa due indirizzi." }] },
        { id: "cavo", q: "Carla tira un cavo anche fra A e C. Che cosa serve in più?", got: () => 1, options: [["Niente, usa gli indirizzi che ha già", "Un'interfaccia nuova vuole un indirizzo suo, su tutti e due i router."], ["Una subnet, con due indirizzi", "Un'isola nuova con due sole interfacce: i due capi del cavo."], ["Due subnet, una per router", "I due capi si raggiungono senza router in mezzo: stanno nella stessa."]] },
      ],
    },
    path: [
      { from: "4.3.2", quote: "**stacca ogni interfaccia dalla sua macchina**", text: "La ricetta: stacca ogni interfaccia dalla sua macchina. Ogni isola che resta è una subnet." },
      { from: "4.3.2", quote: "Quelli non contano, perché non sono router", text: "Switch e access point non contano: non sono router." },
      { from: "case", text: "Segna un punto dove ogni cavo tocca un router. Quanti punti hai segnato? E quante isole restano?" },
      { from: "so", text: "Due switch uniti da un cavo: per andare dall'uno all'altro si passa da un router? E fra il router A e il B?" },
    ],
    solution: { text: `Sette subnet: cinque con apparecchi e due fatte solo di un cavo. A fare confine sono **soltanto i router**. Due switch in fila allungano l'isola, non ne creano un'altra.

I cavi fra router sono quelli che si dimenticano sempre nei piani di indirizzi. Servono pochi numeri, due a testa, ma servono.` },
    traps: [
      { try: { isole: "5" }, shown: "«Cinque posti con dei computer, cinque subnet.»", say: "Una subnet non ha bisogno di computer: le bastano due interfacce." },
      { try: { cavo: 2 }, shown: "«Una da A e una da C.»", say: "Un cavo è un posto solo, con due estremità." },
    ],
    twin: {
      open: "L'agriturismo di fronte ha quattro router in fila, A, B, C e D. Il router **C** sta a metà strada, su un palo: non ha nessun apparecchio attaccato. Negli uffici gli switch sono due, uno dietro l'altro.",
      ask: "Stesse domande.",
      work: {
        type: "forecast", view: Isles, c: FARM,
        asks: [
          { id: "isole", q: "Quante subnet ci sono?", unit: "subnet", tol: 0, got: () => isles(FARM), say: "Uffici, cucina, stalla, e tre cavi.", slips: [{ got: () => 3, say: "Hai contato solo i posti con apparecchi. Ci sono anche i tre cavi." }, { got: () => 7, say: "Due switch in fila fanno una subnet sola." }] },
          { id: "palo", q: "Quanti indirizzi ha il router C?", unit: "indirizzi", tol: 0, got: () => faces(FARM, 2), say: "Uno per ogni cavo che lo tocca.", slips: [{ got: () => 0, say: "Non ha computer, ma ha due interfacce: senza indirizzi gli altri router non lo troverebbero." }, { got: () => 1, say: "Uno per interfaccia, e i cavi sono due." }] },
        ],
      },
      solution: "Il router sul palo non serve nessuno, eppure usa due indirizzi e sta in due subnet.",
    },
  },
  {
    id: "quale-riga", part: "Prevedi", title: "Quale riga vince?", minutes: 8, trains: ["4.3.2c", "4.3.2b"],
    fresh: "La teoria usa prefissi che finiscono su un punto. Qui uno finisce a metà di un numero, e a un certo punto una riga sparisce.",
    open: `Il router della reception ha quattro righe nella tabella. La spiaggia usa il blocco **10.20.64.0/18**, il resto del campeggio 10.20.0.0/16. Tutto il 10 appartiene alla sede, che si raggiunge con una VPN.`,
    ask: `Di' da dove esce ogni datagramma. Poi premi «Vediamo» e guarda quali righe corrispondono.`,
    work: {
      type: "forecast", view: Table, rows: ROWS, to: [{ ip: "10.20.70.5" }, { ip: "10.20.130.9" }, { ip: "10.20.70.5", cut: 3, name: "10.20.70.5, senza l'ultima riga" }],
      asks: [
        { id: "settanta", q: "Un datagramma per 10.20.70.5", got: () => won(ROWS, "10.20.70.5"), options: [["Verso il provider", "Il /0 corrisponde a tutto, ma vince solo se non c'è altro."], ["Verso la sede", "Corrisponde, ma ci sono righe più precise."], ["Verso la reception", "Corrisponde il /16. Ma guarda i bit del 70: anche il /18 va bene, ed è più lungo."], ["Verso la spiaggia", "64 è 01 seguito da sei bit liberi, quindi da 64 a 127. Il 70 c'è."]] },
        { id: "centotrenta", q: "Un datagramma per 10.20.130.9", got: () => won(ROWS, "10.20.130.9"), options: [["Verso il provider", "Ci sono righe che corrispondono meglio."], ["Verso la sede", "Il /8 corrisponde, ma il /16 è più lungo."], ["Verso la reception", "130 comincia con 10, non con 01: il /18 non corrisponde. Fra le altre vince il /16."], ["Verso la spiaggia", "È la riga più lunga, ma prima deve corrispondere. Il blocco finisce a 10.20.127.255."]] },
        { id: "sparita", q: "Il cavo della spiaggia si rompe e l'ultima riga sparisce. Dove va adesso un datagramma per 10.20.70.5?", got: () => won(ROWS, "10.20.70.5", 3), options: [["Verso il provider", "Il /0 è l'ultima scelta, e ce ne sono altre due buone."], ["Verso la sede", "Corrisponde, ma resta una riga più lunga."], ["Verso la reception", "Fra quelle rimaste vince il /16. Il datagramma parte lo stesso, verso un posto dove quel telefono non c'è."], ["Da nessuna parte: si butta subito", "Si butta solo se nessuna riga corrisponde. Qui ne corrispondono ancora tre."]] },
      ],
    },
    path: [
      { from: "4.3.2c", quote: "vince quella con il prefisso più lungo, cioè **la più precisa**", text: "Fra le righe che corrispondono vince quella con il prefisso più lungo." },
      { from: "4.3.2b", quote: "la x dice quanti bit, da sinistra, formano la prima parte", text: "Un /18 fissa i primi due numeri e altri due **bit** del terzo." },
      { from: "case", text: "64 si scrive 01 e poi sei zeri. Quali numeri cominciano con 01? Il 70? Il 130?" },
      { from: "so", text: "Prima elimina le righe che non corrispondono, poi scegli la più lunga. Se una riga sparisce, rifai lo stesso giro con quelle rimaste." },
    ],
    solution: { text: `I passi sono due, e l'ordine conta: **prima corrispondere, poi essere la più lunga**.

L'ultima domanda è un guasto vero. Quando sparisce una riga precisa il traffico non si ferma: segue quella più generica, e finisce nel posto sbagliato. Da fuori sembra che «la spiaggia non risponda», e la tabella sembra a posto.` },
    traps: [
      { try: { settanta: 2 }, shown: "«70 non è 64, quindi niente spiaggia.»", say: "Il 64 è dove il blocco comincia. Con due bit fissi e sei liberi ne contiene 64 di fila." },
      { try: { centotrenta: 3 }, shown: "«Il /18 è il più lungo.»", say: "Lo è, ma non corrisponde: 130 sta oltre la fine del blocco." },
    ],
    twin: {
      open: "Il sito del campeggio sta nel cloud. La tabella della sua rete privata ha quattro righe, e il blocco del database è un **/20**.",
      ask: "Da dove escono questi due?",
      work: {
        type: "forecast", view: Table, rows: CLOUD, to: [{ ip: "172.31.112.4" }, { ip: "172.24.0.9" }],
        asks: [
          { id: "centododici", q: "Un datagramma per 172.31.112.4", got: () => won(CLOUD, "172.31.112.4"), options: [["Verso Internet", "Vince solo se non c'è altro."], ["Verso l'ufficio", "Il /12 corrisponde, ma c'è di meglio."], ["Verso la rete interna", "96 è 0110 e 112 è 0111: i quattro bit fissi del /20 non coincidono. Vince il /16."], ["Verso il database", "Quel /20 va da 96 a 111. Il 112 è il primo fuori."]] },
          { id: "ventiquattro", q: "Un datagramma per 172.24.0.9", got: () => won(CLOUD, "172.24.0.9"), options: [["Verso Internet", "Una riga più lunga corrisponde: il /12 va da 172.16 a 172.31."], ["Verso l'ufficio", "24 comincia con 0001, come 16. È l'unica riga buona oltre al /0."], ["Verso la rete interna", "Il /16 vuole esattamente 31."], ["Verso il database", "Non corrisponde già al secondo numero."]] },
        ],
      },
      solution: "Un /20 tiene sedici valori del terzo numero: da 96 a 111. Quando un indirizzo cade appena fuori, la riga più larga lo raccoglie in silenzio.",
    },
  },
  {
    id: "in-tondo", part: "Prevedi", title: "Tre router e una riga sbagliata", minutes: 8, trains: ["4.3.1b", "inizio"],
    fresh: "La teoria mostra un anello e dice che il TTL lo ferma. Qui si conta: dove si ferma, e quanto traffico inutile produce prima.",
    open: `Carla sbaglia una riga. Per una certa destinazione adesso il router **A** manda a **B**, B manda a **C**, e C rimanda ad **A**. Dalla spiaggia parte un datagramma per quella destinazione. Entra da A, e quando ci arriva ha **TTL 20**.`,
    ask: `Segui il datagramma con carta e penna. Poi guardalo girare.`,
    work: {
      type: "forecast", view: Ring, n: 3, ttl: 20,
      asks: [
        { id: "dove", q: "Quale router lo butta?", got: () => ring(3, 20).dies, options: [["A", "A lo riceve per primo, poi alla quarta, alla settima… fino alla diciannovesima. A quel punto resta ancora un punto."], ["B", "Il ventesimo router toglie l'ultimo punto. Sei giri interi fanno 18, poi A, poi B."], ["C", "C chiude ogni giro: terzo, sesto, diciottesimo. A quel punto restano due punti."]] },
        { id: "volte", q: "Quante volte passa sul cavo che va da A a B?", unit: "volte", tol: 0, got: () => ring(3, 20).first, say: "Una per ognuna delle sette volte in cui A lo riceve e lo rimanda.", slips: [{ got: () => 6, say: "Sei sono i giri completi. Il settimo comincia, e il cavo da A a B lo fa ancora." }, { got: () => 20, say: "Venti sono i router che lo toccano. Quel cavo è uno su tre." }, { got: () => 1, say: "Passerebbe una volta sola se non ci fosse l'anello." }] },
        { id: "carico", q: "Per quella destinazione arrivano 50 datagrammi al secondo, tutti con TTL 20. Quanti ne passano al secondo sul cavo da A a B?", unit: "al secondo", tol: 5, got: () => 50 * ring(3, 20).first, say: "Ognuno ci passa sette volte.", slips: [{ got: () => 50, say: "Ognuno ci passa più di una volta." }, { got: () => 1000, say: "Hai moltiplicato per 20, cioè per tutti i cavi insieme." }, { got: () => 300, say: "I passaggi sono sette, non sei." }] },
      ],
    },
    path: [
      { from: "4.3.1b", quote: "Ogni router che lo attraversa **toglie 1**", text: "Ogni router che attraversa toglie 1. Quando arriva a 0, il router deve buttarlo." },
      { from: "case", text: "Scrivi la fila: A, B, C, A, B, C… e accanto i punti che restano: 19, 18, 17…" },
      { from: "so", text: "Quanti giri interi stanno in 20? E chi arriva dopo l'ultimo giro intero?" },
      { from: "so", text: "Ogni volta che A lo riceve, e non lo butta, lo rimanda a B. Quante volte lo riceve?" },
    ],
    solution: { text: `Sei giri fanno 18 router, il diciannovesimo è A, il ventesimo è B: lì il TTL arriva a zero.

Il numero che conta è il **sette**. Un anello trasforma ogni datagramma in sette passaggi sullo stesso cavo, e con il TTL 64 dei sistemi veri sarebbero più di venti. Per questo una riga sbagliata per una destinazione sola può rallentare anche tutte le altre.` },
    traps: [
      { try: { dove: 0 }, shown: "«Diciannove, A: restano zero punti.»", say: "Al diciannovesimo router resta un punto: 20 meno 19. Lo toglie il prossimo." },
      { try: { volte: "6" }, shown: "«Venti diviso tre, sei giri.»", say: "Più due passi del settimo giro. Il primo di quei passi è proprio da A a B." },
    ],
    twin: {
      open: "Un anello più grande, in un'azienda vicina: **quattro router**, A, B, C e D. Il datagramma arriva ad A con **TTL 64**.",
      ask: "Dove si ferma, e quanto pesa?",
      work: {
        type: "forecast", view: Ring, n: 4, ttl: 64,
        asks: [
          { id: "dove", q: "Quale router lo butta?", got: () => ring(4, 64).dies, options: [["A", "A è il sessantunesimo: restano tre punti."], ["B", "B è il sessantaduesimo: ne restano due."], ["C", "C è il sessantatreesimo: ne resta uno."], ["D", "Sedici giri giusti, e il giro finisce su D."]] },
          { id: "volte", q: "Quante volte passa sul cavo da A a B?", unit: "volte", tol: 0, got: () => ring(4, 64).first, say: "Una per giro, sedici giri.", slips: [{ got: () => 64, say: "Quelli sono tutti i router. Il cavo da A a B è uno su quattro." }, { got: () => 15, say: "I giri interi sono 64 diviso 4." }] },
        ],
      },
      solution: "Sedici volte lo stesso datagramma sullo stesso cavo. Senza il TTL, il numero non avrebbe fine.",
    },
  },
  {
    id: "strada-stretta", part: "Prevedi", title: "La foto non passa", minutes: 9, trains: ["4.3.4b", "4.3.4c", "4.3.1b"],
    fresh: "La teoria mostra una galleria sola. Qui i tratti stretti sono due, e la misura di uno bisogna ricavarla: è un tunnel.",
    open: `La webcam manda le foto alla sede in **IPv6**. Comincia con datagrammi da **1.500 byte**, il massimo del suo cavo. Il secondo tratto è un **tunnel dentro IPv4**: il cavo sotto porta 1.500 byte, busta esterna compresa, e quella busta ha un header IPv4 senza opzioni. Il terzo tratto è un vecchio collegamento da **1.400**.`,
    ask: `Prevedi che cosa succede al primo datagramma, e a quelli dopo.`,
    work: {
      type: "forecast", view: Narrow, links: LAKE, hide: [1],
      asks: [
        { id: "tunnel", q: "Quanto può essere grande, al massimo, un datagramma IPv6 che entra nel tunnel?", unit: "byte", tol: 0, got: () => LAKE[1], say: "1.500 meno i 20 della busta esterna.", slips: [{ got: () => 1500, say: "Nel cavo sotto deve starci anche la busta IPv4." }, { got: () => 1460, say: "Quaranta è l'header di IPv6, che fa già parte del datagramma. La busta in più è IPv4, e ne pesa 20." }] },
        { id: "partenze", q: "Contando la prima, quante volte parte prima che uno arrivi in fondo?", unit: "partenze", tol: 0, got: () => road(LAKE).length, say: "Da 1.500 si ferma al tunnel, da 1.480 al terzo tratto, da 1.400 arriva.", slips: [{ got: () => 2, say: "Il primo avviso parla solo del tunnel. Il terzo tratto nessuno l'ha ancora visto." }, { got: () => 1, say: "Con IPv6 nessun router lo divide: se non ci sta, torna un avviso e si riparte." }] },
        { id: "dati", q: "Quando passa, quanti byte di foto porta? Dentro c'è TCP, senza opzioni.", unit: "byte", tol: 0, got: () => 1400 - 40 - 20, say: "1.400 meno 40 di IPv6, meno 20 di TCP.", slips: [{ got: () => 1360, say: "Hai tolto 40 in tutto: è il conto di IPv4. L'header di IPv6 da solo ne pesa 40." }, { got: () => 1320, say: "La busta del tunnel non conta più: al terzo tratto è già stata tolta." }, { got: () => 1400, say: "Quella è la misura del datagramma, header compresi." }] },
      ],
    },
    path: [
      { from: "4.3.4b", quote: "manda al mittente un messaggio ICMP, *Packet Too Big*", text: "Il router butta quello che non ci sta e avvisa il mittente. Il mittente rispedisce più piccolo." },
      { from: "4.3.4c", quote: "prende il datagramma IPv6 **intero** e lo mette fra i dati di un datagramma IPv4", text: "Nel tunnel il datagramma IPv6 viaggia intero fra i dati di uno IPv4." },
      { from: "4.3.4b", quote: "un header di **40 byte**, né uno di più né uno di meno", text: "L'header di IPv6 è di 40 byte. Quello di IPv4 senza opzioni è di 20." },
      { from: "case", text: "Metti in fila i tre tratti con la loro misura. Chi è il primo router che si trova davanti un datagramma troppo grande?" },
      { from: "so", text: "Quel router conosce solo il tratto che ha davanti. Che cosa sa il mittente dopo il primo avviso, e che cosa non sa ancora?" },
    ],
    solution: { text: `Ogni router conosce solo il **prossimo** tratto, quindi la strada si scopre un ostacolo per volta. Due avvisi, tre partenze, e poi tutti i datagrammi successivi partono già della misura giusta.

È anche il motivo per cui un firewall che butta gli ICMP fa danni strani. Senza avvisi il mittente non rimpicciolisce mai: le richieste corte passano, le foto spariscono.` },
    traps: [
      { try: { partenze: "2" }, shown: "«Il tratto più stretto è uno: un avviso basta.»", say: "Il primo a protestare non è il più stretto, è il primo che si incontra." },
      { try: { dati: "1360" }, shown: "«1.400 meno i soliti 40.»", say: "I soliti 40 sono 20 di IPv4 e 20 di TCP. Qui il datagramma è IPv6." },
    ],
    twin: {
      open: "Un'altra strada IPv6, senza tunnel: quattro tratti da **1.500**, **1.300**, **1.450** e **1.280** byte.",
      ask: "Il mittente comincia ancora da 1.500.",
      work: {
        type: "forecast", view: Narrow, links: HILL,
        asks: [
          { id: "partenze", q: "Quante partenze servono?", unit: "partenze", tol: 0, got: () => road(HILL).length, say: "1.500, 1.300, 1.280. Il tratto da 1.450 non protesta mai.", slips: [{ got: () => 4, say: "Quando arriva al tratto da 1.450 il datagramma è già di 1.300: ci passa." }, { got: () => 2, say: "Dopo il primo avviso il mittente sa del 1.300, non del 1.280." }] },
          { id: "dati", q: "E quanti byte di dati porta quello che arriva, con dentro UDP?", unit: "byte", tol: 0, got: () => 1280 - 40 - 8, say: "1.280 meno 40, meno 8.", slips: [{ got: () => 1220, say: "Venti è l'header di TCP. Quello di UDP ne ha 8." }, { got: () => 1252, say: "Venti è l'header di IPv4. Quello di IPv6 ne ha 40." }] },
        ],
      },
      solution: "Protesta solo un tratto più stretto di tutti quelli prima. Qui sono due, quindi due avvisi e tre partenze.",
    },
  },
];
