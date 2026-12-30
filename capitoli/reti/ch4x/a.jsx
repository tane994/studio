// Riconosci: chi lavora, che indirizzo è, chi ferma l'attacco. E la risposta che torna attraverso il tunnel
import { C } from "base";
import { Laptop, Letter, Lock, Rack, Router } from "kit";
import { Cross } from "objects";
import { journey } from "./net.jsx";

const Arrow = ({ d, color = "#8b949e", w = 3 }) => <path d={d} stroke={color} strokeWidth={w} fill="none" />;
const Fwd = () => <g><Arrow d="M10 52H52" color={C.client} /><Router x={84} y={76} h={50} seed={3} /><Arrow d="M116 52H156m-8 -7 8 7-8 7" color={C.client} /></g>;
const Plan = () => <g>{[[30, 26], [84, 68], [138, 26]].map(([x, y], i, P) => <g key={x}><path d={`M${x} ${y}L${P[(i + 1) % 3]}`} stroke={C.server} strokeWidth={2.4} strokeDasharray="4 5" /></g>)}{[[30, 26], [84, 68], [138, 26]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={14} fill="#1c1533" stroke={C.server} strokeWidth={2.4} /><path d={`M${x - 6} ${y}h12m-4 -4 4 4-4 4`} stroke="#c4b1fd" strokeWidth={2} fill="none" /></g>)}</g>;
const Edge = () => <g>{[34, 134].map((x) => <g key={x}><rect x={x - 22} y={24} width={44} height={30} rx={3} fill="#10202f" stroke="#9aa7b5" strokeWidth={2.4} /><rect x={x - 28} y={56} width={56} height={5} rx={2} fill="#9aa7b5" /></g>)}<path d="M66 42H102" stroke="#59636f" strokeWidth={3} strokeDasharray="3 6" /></g>;
const House = ({ x, k = 1, tone }) => <path d={`M${x - 22 * k} 74V${74 - 26 * k}L${x} ${74 - 46 * k}L${x + 22 * k} ${74 - 26 * k}V74z`} fill="#141b26" stroke={tone} strokeWidth={2.6} />;
const Many = () => <g>{[34, 84, 134].map((x) => <g key={x}><House x={x} tone={C.cache} /><text x={x} y={66} textAnchor="middle" fontSize={15} fontWeight={700} fill="#fcd34d">.5</text></g>)}</g>;
const World = () => <g><circle cx={84} cy={46} r={32} fill="#10202f" stroke={C.client} strokeWidth={2.6} /><path d="M52 46H116M84 14c-18 18-18 46 0 64M84 14c18 18 18 46 0 64" stroke={C.client} strokeWidth={1.6} fill="none" /><circle cx={98} cy={34} r={6} fill="#facc15" /></g>;
const Crowd = () => <g><Letter x={30} y={46} w={34} color={C.ok} />{[18, 46, 74].map((y) => <g key={y}><Arrow d={`M54 46L112 ${y}`} color={C.ok} w={2.4} /><circle cx={128} cy={y} r={10} fill="#0f2a20" stroke={C.ok} strokeWidth={2.4} /></g>)}</g>;
const Gate = () => <g>{[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={62 + c * 22 - (r % 2) * 8} y={14 + r * 16} width={20} height={14} rx={1.5} fill="#8a5546" stroke="#4a2d14" />))}<Letter x={26} y={46} w={32} color={C.client} /></g>;
const Ray = () => <g><rect x={48} y={16} width={72} height={58} rx={6} fill="#0f2430" stroke="#22d3ee" strokeWidth={2.6} /><rect x={60} y={30} width={48} height={30} rx={3} fill="none" stroke="#67e8f9" strokeWidth={2} strokeDasharray="4 3" /><circle cx={84} cy={45} r={8} fill={C.bad} /><path d="M84 6V16M84 74V86" stroke="#22d3ee" strokeWidth={3} /></g>;
const Pass = () => <g><rect x={62} y={14} width={8} height={64} fill="#8a5546" /><rect x={98} y={14} width={8} height={64} fill="#8a5546" /><Arrow d="M14 46H152m-9 -7 9 7-9 7" color={C.bad} w={4} /></g>;

const WHO = [{ id: "inoltro", name: "Inoltro", tone: C.client, draw: Fwd }, { id: "strade", name: "Instradamento", tone: C.server, draw: Plan }, { id: "host", name: "I due host", tone: "#9aa7b5", draw: Edge }];
const ADDR = [{ id: "priv", name: "Privato: lo stesso in mille reti", tone: C.cache, draw: Many }, { id: "pub", name: "Pubblico: una macchina al mondo", tone: C.client, draw: World }, { id: "tanti", name: "Portato da più macchine", tone: C.ok, draw: Crowd }];
const STOP = [{ id: "fw", name: "Lo ferma il firewall", tone: C.cache, draw: Gate }, { id: "ips", name: "Lo ferma solo l'IPS", tone: "#22d3ee", draw: Ray }, { id: "passa", name: "Arriva in fondo", tone: C.bad, draw: Pass }];

const Back = journey({
  label: "Il telefono, i router e il sito in IPv6", last: "arriva",
  actors: [{ id: "tel", kind: "phone", name: "telefono", color: C.client, tone: "#9ecbff" }, { id: "b", kind: "router", name: "B", tone: "#c9d1d9" }, { id: "c", kind: "router", name: "C, solo IPv4", tone: "#fcd34d" }, { id: "e", kind: "router", name: "E", tone: "#c9d1d9" }, { id: "f", kind: "rack", name: "sito", color: C.server, tone: "#c4b1fd" }],
  moves: { parte: [["f", "e"]], passa: [["e", "c"]], apre: [["c", "b"]], arriva: [["b", "tel"]], legge: [["c", "b"]], avuto: [["b", "e"]] },
  facts: { parte: ["e", "IPv6, per il telefono"], chiude: ["e", "busta IPv4 per B, protocollo 41"], passa: ["c", "vista una busta IPv4 per B"], apre: ["b", "dentro c'è un IPv6"], arriva: ["tel", "ha la risposta"] },
  wrong: { chiude: "e", passa: "c", apre: "b", arriva: "b", legge: "c", avuto: "b" },
});

export const exercises = [
  {
    id: "chi-lavora", part: "Riconosci", title: "Chi se ne occupa?", minutes: 7, trains: ["inizio", "4.3.1", "4.3.1b"],
    fresh: "La teoria separa inoltro e instradamento con un viaggio in macchina. Qui ci sono fatti di una rete vera, e un terzo gruppo: quello che i router non fanno mai.",
    open: `Il **Campeggio Riva** ha tre router: uno alla reception, uno al bar, uno in spiaggia. Carla, che tiene in piedi la rete, scrive su un quaderno tutto quello che succede in una giornata. Le cose sono mescolate.`,
    ask: `Per ogni riga del quaderno, di' di chi è il lavoro.`,
    work: {
      type: "sort", groups: WHO,
      cases: [
        { id: "ruspa", text: "Una ruspa taglia un cavo. ⟦Dopo qualche secondo le tabelle dei tre router sono diverse⟧.", in: "strade", no: { inoltro: "L'inoltro legge la tabella. Qui qualcuno l'ha riscritta." }, say: "Cambiare i cartelli è instradamento, e richiede secondi." },
        { id: "uscita", text: "Un datagramma entra dalla spiaggia. Il router guarda la destinazione ed ⟦esce dal cavo numero 3⟧.", in: "inoltro", no: { strade: "La strada era già decisa. Qui un router legge una riga e sceglie un cavo." }, say: "Un router, un datagramma, un'uscita." },
        { id: "manca", text: "Un pezzo della foto non è arrivato, e ⟦qualcuno lo spedisce di nuovo⟧.", in: "host", no: { inoltro: "Un router non tiene copie. Quello che ha buttato, per lui non esiste più." }, say: "IP non promette niente: a rimediare è TCP, nei due computer." },
        { id: "conto", text: "Il TTL passa da 58 a 57, e ⟦il checksum dell'header viene riscritto⟧.", in: "inoltro", no: { host: "Lo fa ogni router a ogni tappa. Gli host scrivono solo i valori di partenza." }, say: "Un ritocco alla busta, fatto da ogni router che la tocca." },
        { id: "messaggi", text: "I router ⟦si raccontano quali reti sanno raggiungere⟧.", in: "strade", no: { inoltro: "Nessun datagramma di utenti è coinvolto: parlano fra loro." }, say: "È così che le tabelle si riempiono." },
        { id: "pezzi", text: "Un datagramma IPv4 è stato diviso lungo la strada. ⟦I pezzi tornano insieme⟧.", in: "host", no: { inoltro: "Un router può dividerlo, ma non lo ricompone: ogni pezzo può passare da un'altra strada." }, say: "Li rimonta solo la destinazione." },
        { id: "nessuna", text: "La tabella ⟦non ha una riga che vada bene⟧. Il datagramma viene buttato.", in: "inoltro", no: { strade: "Trovare la strada mancante sarebbe instradamento. Buttare quello che non ha un'uscita tocca a chi legge la tabella." }, say: "Letta la tabella, nessuna uscita: si butta." },
      ],
    },
    path: [
      { from: "inizio", quote: "l'instradamento la scrive, l'inoltro la legge", text: "La tabella di inoltro sta in mezzo: l'instradamento la scrive, l'inoltro la legge." },
      { from: "inizio", quote: "Non garantisce che il datagramma arrivi", text: "IP non garantisce che un datagramma arrivi. A rimediare è chi sta sopra, cioè negli host." },
      { from: "case", text: "Per ogni riga guarda quante macchine sono coinvolte e quanto ci mette: un router con un datagramma, o tutti i router insieme?" },
      { from: "so", text: "La tabella viene letta, cambiata, o non c'entra? Le tre risposte sono i tre gruppi." },
    ],
    solution: { text: `La tabella divide quasi tutto. Chi la **legge** inoltra, chi la **scrive** instrada, e quello che non la riguarda succede nei due computer alle estremità.

Serve anche a cercare un guasto: se una destinazione non si raggiunge da nessuna parte del campeggio, guarda chi ha scritto le tabelle. Se manca un pezzo di file, i router non c'entrano.` },
    traps: [
      { try: { pezzi: "inoltro" }, shown: "«Lo ha diviso un router, lo ricompone un router.»", say: "Quale? I pezzi possono prendere strade diverse. L'unico posto dove passano tutti è la destinazione." },
      { try: { ruspa: "inoltro" }, shown: "«Il router manda i pacchetti da un'altra parte.»", say: "Dopo sì. Prima però qualcuno ha dovuto calcolare quale, e cambiare la tabella." },
    ],
    twin: {
      open: "Un'altra pagina dello stesso quaderno.",
      ask: "Di chi è il lavoro?",
      work: {
        type: "sort", groups: WHO,
        cases: [
          { id: "nuovo", text: "Carla accende un quarto router. ⟦In mezzo minuto gli altri tre hanno una riga in più⟧.", in: "strade", say: "Si sono parlati, e hanno riscritto i cartelli." },
          { id: "zero", text: "Un datagramma arriva con TTL 1, e ⟦non va oltre⟧.", in: "inoltro", no: { host: "La destinazione non l'ha mai visto: l'ha buttato un router per strada." }, say: "Tolto l'ultimo punto, il router lo butta." },
          { id: "ordine", text: "Due datagrammi arrivano scambiati, e ⟦vengono rimessi nell'ordine giusto⟧.", in: "host", no: { inoltro: "IP non promette l'ordine. Un router non sa nemmeno che c'era." }, say: "Ci pensa TCP all'arrivo." },
          { id: "coda", text: "Alle 21 la coda del cavo verso Internet è piena. ⟦Un datagramma ci arriva e viene buttato⟧.", in: "inoltro", no: { host: "Gli host lo scopriranno più tardi, quando mancherà la conferma." }, say: "Best effort: niente posto, niente avviso." },
          { id: "indirizzo", text: "Il DNS ha risposto. ⟦Sulla busta viene scritto l'indirizzo del sito⟧.", in: "host", no: { inoltro: "Quando il primo router vede la busta, l'indirizzo c'è già." }, say: "Lo scrive chi crea il datagramma." },
        ],
      },
      solution: "Buttare un datagramma è un lavoro dei router, accorgersene è un lavoro degli host. Per questo una rete che perde pacchetti si vede meglio dai computer che dai router.",
    },
  },
  {
    id: "che-indirizzo", part: "Riconosci", title: "Che indirizzo è?", minutes: 7, trains: ["4.3.3", "4.3.2b", "4.3.2c", "4.3.4b"],
    fresh: "La teoria elenca i tre gruppi di indirizzi privati. Qui gli indirizzi sono scelti sul confine, e per uno dei gruppi bisogna guardare i bit.",
    open: `Carla apre un registro pieno di indirizzi e vuole capire a colpo d'occhio di chi sono. Alcuni valgono solo dentro una rete, altri in tutto il mondo. Qualcuno, poi, non appartiene a una macchina sola.`,
    ask: `Metti ogni indirizzo al suo posto. Attenzione a quelli che si somigliano.`,
    work: {
      type: "sort", groups: ADDR,
      cases: [
        { id: "spiaggia", text: "⟦172.20.0.1⟧, il router della spiaggia visto dai telefoni.", in: "priv", no: { pub: "172.16.0.0/12 fissa i primi quattro bit del secondo numero, 0001: va da 16 a 31. Il 20 è dentro." }, say: "20 sta fra 16 e 31." },
        { id: "vicino", text: "⟦172.32.10.4⟧, un visitatore del sito.", in: "pub", no: { priv: "32 è 0010 0000: i primi quattro bit non sono 0001. Il blocco privato finisce a 172.31." }, say: "Un numero oltre la fine del blocco." },
        { id: "quasi", text: "⟦192.169.1.8⟧, un altro visitatore.", in: "pub", no: { priv: "Il blocco è 192.168.0.0/16: i primi due numeri devono essere esattamente quelli." }, say: "169 non è 168." },
        { id: "stampante", text: "⟦10.255.0.3⟧, la stampante della reception.", in: "priv", no: { pub: "10.0.0.0/8 fissa solo il primo numero. Dopo il 10 va bene tutto." }, say: "Basta il 10 davanti." },
        { id: "grido", text: "⟦255.255.255.255⟧, dove scrive un telefono appena arrivato.", in: "tanti", no: { pub: "Non è di nessuno in particolare: lo ascoltano tutti quelli della subnet." }, say: "Broadcast: lo ricevono tutti quelli della subnet." },
        { id: "dns", text: "⟦1.1.1.1⟧. Dal campeggio risponde una macchina a Milano, da Tokyo una a Tokyo.", in: "tanti", no: { pub: "L'indirizzo è pubblico, ma le macchine sono tante: ognuno trova la più vicina." }, say: "Anycast: lo stesso indirizzo in molti posti, ne risponde uno." },
        { id: "wan", text: "⟦203.0.113.40⟧, il lato Internet del router della reception.", in: "pub", no: { tanti: "Dietro ci sono molti telefoni, ma l'indirizzo è di un'interfaccia sola: quella del router." }, say: "L'unico indirizzo che i siti vedono." },
      ],
    },
    path: [
      { from: "4.3.3", quote: "10.0.0.0/8, 172.16.0.0/12 e 192.168.0.0/16", text: "I gruppi privati sono tre: 10.0.0.0/8, 172.16.0.0/12 e 192.168.0.0/16." },
      { from: "4.3.2b", quote: "la x dice quanti bit, da sinistra, formano la prima parte", text: "La x dice quanti **bit** sono fissi. In un /12 sono il primo numero intero e metà del secondo." },
      { from: "case", text: "16 in bit è 0001 0000. Quali numeri cominciano con 0001?" },
      { from: "so", text: "Prima guarda se rispondono in tanti. Se no, confronta con i tre blocchi, contando i bit e non i puntini." },
    ],
    solution: { text: `Il blocco che inganna è il /12: va da **172.16 a 172.31**. Chi impara solo «172 è privato» scambia un visitatore per un apparecchio di casa, e nelle regole di un firewall è un errore che si paga.

L'ultimo gruppo ha due modi opposti di essere in tanti. Con il **broadcast** ricevono tutti, con l'**anycast** riceve uno qualsiasi.` },
    traps: [
      { try: { vicino: "priv" }, shown: "«Comincia con 172, quindi è privato.»", say: "Solo una parte dei 172: sedici valori su 256." },
      { try: { wan: "tanti" }, shown: "«Lo usano tutti i telefoni del campeggio.»", say: "Lo usa il router al posto loro. L'indirizzo sta su una macchina sola." },
    ],
    twin: {
      open: "Il giorno dopo, altre sei righe.",
      ask: "Dove va ognuno?",
      work: {
        type: "sort", groups: ADDR,
        cases: [
          { id: "alto", text: "⟦172.31.255.1⟧", in: "priv", no: { pub: "31 è 0001 1111: è l'ultimo che comincia con 0001." }, say: "L'ultimo gradino del blocco." },
          { id: "sotto", text: "⟦172.15.0.9⟧", in: "pub", no: { priv: "15 è 0000 1111. Il blocco comincia da 16." }, say: "Un gradino prima dell'inizio." },
          { id: "casa", text: "⟦192.168.200.1⟧", in: "priv", say: "I primi due numeri bastano." },
          { id: "undici", text: "⟦11.0.0.7⟧", in: "pub", no: { priv: "Il /8 fissa tutto il primo numero, e dev'essere 10." }, say: "10 sì, 11 no." },
          { id: "google", text: "⟦8.8.8.8⟧, che risponde da un centro diverso in ogni Paese", in: "tanti", say: "Un altro anycast." },
          { id: "dieci", text: "⟦10.0.0.200⟧", in: "priv", say: "Il più comune di tutti." },
        ],
      },
      solution: "Da 172.16 a 172.31, e basta. È l'unico dei tre blocchi che non finisce su un punto.",
    },
  },
  {
    id: "chi-lo-ferma", part: "Riconosci", title: "Chi lo ferma?", minutes: 7, trains: ["4.3.3b"],
    fresh: "La teoria dice che cosa legge ognuno. Qui c'è l'attacco, e bisogna dire in quale parte del pacchetto si vede: fuori, dentro, o da nessuna parte.",
    open: `Fra il campeggio e Internet ci sono, in fila, un **firewall** che ricorda le connessioni e un **IPS** con il catalogo delle firme aggiornato a ieri. Il firewall lascia entrare solo le porte che servono: 80 e 443 per il sito, 25 per la posta.`,
    ask: `Per ogni tentativo, di' chi lo ferma per primo. O se arriva fino in fondo.`,
    work: {
      type: "sort", groups: STOP,
      cases: [
        { id: "porte", text: "Qualcuno prova sul server ⟦tutte le porte da 1 a 10.000⟧.", in: "fw", no: { ips: "Alla seconda guardia non arriva: le porte chiuse le ferma già la prima." }, say: "La porta è scritta nell'header del segmento." },
        { id: "allegato", text: "Una mail non cifrata, sulla porta giusta. ⟦Nell'allegato c'è un programma dannoso visto mille volte⟧.", in: "ips", no: { fw: "Indirizzi e porte sono in ordine. Il guaio è nel contenuto, e il firewall non lo legge." }, say: "Fuori è una mail come le altre. La firma riconosce quello che c'è dentro." },
        { id: "finto", text: "Un pacchetto TCP dice di far parte di una conversazione già aperta. ⟦Quella conversazione non è mai cominciata⟧.", in: "fw", no: { ips: "Per scoprirlo basta ricordare le connessioni, ed è quello che fa questo firewall." }, say: "Nessuna connessione approvata corrisponde: fuori." },
        { id: "nuovo", text: "Una richiesta in chiaro sfrutta ⟦un difetto scoperto stamattina⟧.", in: "passa", no: { ips: "Il catalogo è di ieri. Una firma per questo attacco non esiste ancora." }, say: "Buste regolari, contenuto mai visto." },
        { id: "chiuso", text: "Lo stesso programma dannoso dell'allegato, ⟦scaricato in HTTPS⟧.", in: "passa", no: { ips: "La firma ce l'avrebbe. Ma sul confine il contenuto è cifrato, e non c'è niente da confrontare." }, say: "I raggi X vedono una busta chiusa." },
        { id: "ping", text: "Un programma manda ⟦un ping a ogni indirizzo del campeggio⟧. Il ping, da fuori, non è fra le cose permesse.", in: "fw", say: "Che sia un ping si legge nelle intestazioni." },
        { id: "query", text: "Una richiesta HTTP in chiaro, porta 80, con dentro ⟦un pezzo di SQL che è nel catalogo da anni⟧.", in: "ips", no: { fw: "La porta 80 è aperta per tutti. Dalle intestazioni è un visitatore qualunque." }, say: "Testo leggibile, firma conosciuta: bloccata." },
      ],
    },
    path: [
      { from: "4.3.3b", quote: "Guarda **le intestazioni** del datagramma e del segmento e applica delle regole", text: "Il firewall guarda le intestazioni. Può anche ricordarsi le connessioni TCP." },
      { from: "4.3.3b", quote: "legge anche il **contenuto**, fino ai dati dell'applicazione", text: "IDS e IPS leggono anche il contenuto, e lo confrontano con le firme degli attacchi già visti." },
      { from: "case", text: "Per ogni tentativo chiediti dove si vede: nell'indirizzo, nella porta, nel contenuto?" },
      { from: "so", text: "Se si vede solo nel contenuto servono due cose insieme. Il contenuto dev'essere leggibile, e la firma deve…" },
    ],
    solution: { text: `Il firewall ferma quello che è sbagliato **fuori**. L'IPS quello che è sbagliato **dentro**, a due condizioni: poterlo leggere e averlo già visto.

Un attacco che passa le due guardie non è una loro colpa: è il motivo per cui il server deve sapersi difendere da solo, con gli aggiornamenti e con query scritte bene.` },
    traps: [
      { try: { chiuso: "ips" }, shown: "«La firma c'è, quindi lo riconosce.»", say: "La firma è fatta di byte. In HTTPS quei byte, sul confine, non si vedono." },
      { try: { nuovo: "ips" }, shown: "«L'IPS guarda dentro, quindi lo trova.»", say: "Guarda dentro e confronta con un elenco. Se nell'elenco non c'è, è una richiesta come le altre." },
    ],
    twin: {
      open: "La settimana dopo. Il firewall è lo stesso, il catalogo è aggiornato, e sono arrivati altri tentativi.",
      ask: "Chi li ferma per primo?",
      work: {
        type: "sort", groups: STOP,
        cases: [
          { id: "database", text: "Una connessione da fuori ⟦alla porta 5432 del database⟧.", in: "fw", no: { ips: "Non è una delle tre porte aperte: non arriva alla seconda guardia." }, say: "Porta chiusa." },
          { id: "stamattina", text: "L'attacco della settimana scorsa, in chiaro. ⟦Da due giorni è nel catalogo⟧.", in: "ips", no: { passa: "Passava quando era nuovo. Adesso la firma c'è." }, say: "Lo stesso attacco, un catalogo diverso." },
          { id: "password", text: "Qualcuno prova password sul sito, ⟦una ogni tanto, in HTTPS⟧.", in: "passa", no: { fw: "Porta 443, connessioni regolari: niente da obiettare." }, say: "Fuori è tutto in ordine, dentro non si legge." },
          { id: "lista", text: "Una richiesta dall'indirizzo ⟦198.51.100.66, che Carla ha messo fra quelli vietati⟧.", in: "fw", say: "L'indirizzo di origine è scritto sulla busta." },
          { id: "verme", text: "Un vecchio virus dentro una ⟦mail non cifrata⟧.", in: "ips", no: { fw: "La porta 25 è aperta: la mail può entrare." }, say: "Contenuto leggibile e firma nota." },
        ],
      },
      solution: "Lo stesso attacco prima passa e poi viene fermato, senza che nessuno abbia toccato le regole. È cambiato il catalogo.",
    },
  },
  {
    id: "il-ritorno", part: "Segui i passi", title: "La risposta che torna", minutes: 7, trains: ["4.3.4c", "4.3.1b", "4.3.4b"],
    fresh: "La teoria accompagna il datagramma nel tunnel all'andata. Qui torna la risposta: chi chiudeva la busta adesso la apre, e viceversa.",
    open: `Un telefono in spiaggia ha chiesto una pagina a un sito, tutto in **IPv6**. Fra il router del campeggio, **B**, e quello vicino al sito, **E**, c'è un tratto dove il router **C** capisce solo **IPv4**. La domanda è arrivata, passando da un tunnel. Adesso tocca alla risposta.`,
    ask: `Metti in fila il viaggio di ritorno. Due passi non succedono mai.`,
    work: {
      type: "order", view: Back,
      steps: [
        { id: "parte", text: "Il sito spedisce un datagramma IPv6, con la destinazione del telefono." },
        { id: "chiude", text: "E lo mette intero in una busta IPv4 per B, e scrive 41 nel campo protocollo.", needs: { parte: "Non c'è ancora niente da mettere nella busta." } },
        { id: "passa", text: "C inoltra la busta, leggendo la destinazione IPv4.", needs: { chiude: "C si trova davanti un datagramma IPv6, e non sa che cosa farsene." } },
        { id: "apre", text: "B legge 41, capisce che cosa c'è dentro e tira fuori il datagramma.", needs: { passa: "La busta è ancora dall'altra parte del tunnel." } },
        { id: "arriva", text: "B legge la destinazione IPv6, e consegna al telefono.", needs: { apre: "B ha in mano una busta IPv4 indirizzata a lui. Il nome del telefono è dentro." } },
        { id: "legge", text: "C guarda la destinazione IPv6, per scegliere la strada più corta.", extra: "C non apre la busta, e non saprebbe leggere quello che c'è dentro. Per lui è un datagramma IPv4 per B." },
        { id: "avuto", text: "B conferma a E che la busta è arrivata.", extra: "IP non conferma niente, nemmeno dentro un tunnel. Se la busta si perde se ne accorge TCP, nel telefono o nel sito." },
      ],
    },
    path: [
      { from: "4.3.4c", quote: "lo mette fra i dati di un datagramma IPv4", text: "All'ingresso del tunnel il datagramma IPv6 finisce, intero, fra i dati di un datagramma IPv4." },
      { from: "4.3.4c", quote: "vede che il numero di protocollo è **41**, e capisce", text: "Chi sta all'uscita lo riconosce dal numero di protocollo, 41." },
      { from: "case", text: "All'andata l'ingresso era B e l'uscita E. E adesso, da che parte si entra?" },
      { from: "so", text: "Per ogni passo chiediti quale busta ha in mano quella macchina, e che cosa ci legge sopra." },
    ],
    solution: { text: `Il tunnel non ha un verso: ognuno dei due capi sa chiudere e sa aprire. La destinazione della busta esterna è sempre **l'altro capo**, mai il telefono.

Nessuno tiene il conto delle buste. Un tunnel è IP dentro IP: fa quello che può, come sempre.` },
    traps: [
      { try: ["parte", "chiude", "legge", "passa", "apre", "arriva"], shown: "«C guarda dentro, così fa prima.»", say: "Un router legge la busta che capisce, la prima. Tutto il resto per lui sono dati." },
      { try: ["parte", "passa", "chiude", "apre", "arriva"], shown: "«C inoltra, poi E imbusta.»", say: "Venendo dal sito si incontra prima E. E poi C, senza busta IPv4, si fermerebbe." },
    ],
    twin: {
      open: "Stessa idea, altro scopo. La webcam del campeggio, 10.20.3.8, manda le immagini alla sede, **10.0.0.5**, attraverso una **VPN**. In mezzo c'è Internet.",
      ask: "Metti in fila il viaggio. Anche qui c'è un passo che non succede.",
      work: {
        type: "order",
        steps: [
          { id: "cam", text: "La webcam spedisce un datagramma per 10.0.0.5." },
          { id: "cifra", text: "Il router del campeggio lo cifra, e lo chiude in una busta per l'indirizzo pubblico della sede.", needs: { cam: "Non c'è ancora niente da chiudere." } },
          { id: "rete", text: "I router di Internet portano la busta fino alla sede.", needs: { cifra: "Su Internet 10.0.0.5 non significa niente: senza la busta esterna il datagramma non va da nessuna parte." } },
          { id: "apri", text: "Il router della sede apre la busta e decifra il contenuto.", needs: { rete: "La busta non è ancora arrivata." } },
          { id: "dentro", text: "Il datagramma arriva a 10.0.0.5, con la webcam come mittente.", needs: { apri: "Finché è cifrato e imbustato, nessuno può leggere 10.0.0.5." } },
          { id: "spia", text: "Un router di Internet legge 10.0.0.5 e sceglie la strada.", extra: "Quell'indirizzo è nella busta interna, ed è pure cifrato. Fuori si legge solo l'indirizzo pubblico della sede." },
        ],
      },
      solution: "Una VPN è un tunnel con il lucchetto. La busta esterna serve a viaggiare dove gli indirizzi privati non valgono, la cifratura a non farsi leggere.",
    },
  },
];
