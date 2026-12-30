// Riconosci, e segui i passi: quale trasporto, chi frena, che cosa vuol dire un silenzio
import { C } from "base";
import { Clock, Pipe, Bin, Tank } from "objects";
import { Letter, Lock, Rack, Router } from "kit";
import { Cross } from "objects";
import { journey } from "./net.jsx";

const Arrow = ({ d, color = "#8b949e" }) => <path d={d} stroke={color} strokeWidth={3} fill="none" />;
const Sure = () => <g><Letter x={34} y={34} w={36} color={C.client} /><Arrow d="M58 34H138m-9 -7 9 7-9 7" color={C.client} /><Arrow d="M138 64H40m9 -7-9 7 9 7" color={C.ok} /><path d="M150 40l6 7 11 -15" stroke={C.ok} strokeWidth={4} fill="none" /></g>;
const Bare = () => <g>{[20, 44, 68].map((y, i) => <g key={y}><Letter x={30 + i * 12} y={y} w={24} color={C.cache} /><Arrow d={`M${50 + i * 12} ${y}H${i === 1 ? 104 : 146}`} color={C.cache} /></g>)}<Cross x={114} y={44} r={7} /></g>;
const Own = () => <g><rect x={24} y={14} width={120} height={36} rx={5} fill="#14273a" stroke={C.server} strokeWidth={2} />{[0, 1, 2].map((i) => <text key={i} x={46 + i * 38} y={38} textAnchor="middle" fontSize={16} fontWeight={700} fill="#c4b1fd">{i + 1}</text>)}<rect x={24} y={56} width={120} height={22} rx={4} fill="#3a2c0d" stroke={C.cache} /><text x={84} y={72} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fcd34d">UDP</text></g>;
const Full = () => <g><Tank x={84} y={82} w={74} h={64} f={0.94} /><Arrow d="M84 4V14" color={C.client} /></g>;
const Net = () => <g><Router x={84} y={78} h={56} seed={3} />{[12, 30, 48].map((x) => <Letter key={x} x={x} y={52} w={20} color={C.bad} />)}</g>;
const Idle = () => <g><rect x={26} y={22} width={64} height={42} rx={4} fill="#10202f" stroke="#9aa7b5" strokeWidth={3} /><rect x={16} y={66} width={84} height={6} rx={2} fill="#9aa7b5" /><Clock x={130} y={46} r={22} f={0.4} color={C.cache} /></g>;
const Refused = () => <g><g transform="translate(116 86) scale(.62)"><Rack x={0} y={0} h={112} color={C.bad} seed={3} /></g><Arrow d="M14 34H78m-8 -7 8 7-8 7" color={C.client} /><Arrow d="M78 60H14m8 -7-8 7 8 7" color={C.bad} /></g>;
const Mute = () => <g><Arrow d="M14 46H72m-8 -7 8 7-8 7" color={C.client} />{[0, 1, 2, 3].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={84 + c * 22 - (r % 2) * 8} y={14 + r * 16} width={20} height={14} rx={1.5} fill="#8a5546" stroke="#4a2d14" />))}<text x={148} y={54} textAnchor="middle" fontSize={24} fontWeight={700} fill="#8b949e">?</text></g>;
const Opened = () => <g><g transform="translate(130 86) scale(.62)"><Rack x={0} y={0} h={112} color={C.ok} seed={5} /></g>{[[26, C.client], [44, C.ok], [62, C.client]].map(([y, c], i) => <Arrow key={y} d={i === 1 ? `M96 ${y}H14m8 -7-8 7 8 7` : `M14 ${y}H96m-8 -7 8 7-8 7`} color={c} />)}</g>;

const WAY = [{ id: "tcp", name: "TCP", tone: C.client, draw: Sure }, { id: "udp", name: "UDP, e basta", tone: C.cache, draw: Bare }, { id: "sopra", name: "UDP, con attrezzi suoi", tone: C.server, draw: Own }];
const BRAKE = [{ id: "riceve", name: "Chi riceve", tone: C.cache, draw: Full }, { id: "rete", name: "La rete in mezzo", tone: C.bad, draw: Net }, { id: "parte", name: "Chi spedisce non ha altro", tone: C.client, draw: Idle }];
const SYN = [{ id: "rst", name: "Torna un RST", tone: C.bad, draw: Refused }, { id: "zitto", name: "Non torna niente", tone: "#8b949e", draw: Mute }, { id: "apre", name: "La connessione si apre", tone: C.ok, draw: Opened }];

const Visit = journey({
  label: "Il telefono di un ospite e il server delle prenotazioni", last: "chiude",
  actors: [{ id: "tel", kind: "phone", name: "telefono", color: C.client, tone: "#9ecbff" }, { id: "r", kind: "router", name: "router", color: C.idle }, { id: "srv", kind: "rack", name: "server", color: C.server, tone: "#c4b1fd" }],
  moves: { syn: [["tel", "r"], ["r", "srv"]], synack: [["srv", "r"], ["r", "tel"]], chiede: [["tel", "r"], ["r", "srv"]], risponde: [["srv", "r"], ["r", "tel"]], fin: [["srv", "r"], ["r", "tel"]], fintel: [["tel", "r"], ["r", "srv"]], chiude: [["srv", "r"], ["r", "tel"]], router: [["r", "srv"]] },
  facts: { syn: ["tel", "SYN spedito"], synack: ["srv", "memoria riservata"], chiede: ["tel", "connesso, richiesta partita"], risponde: ["tel", "ha la pagina"], fin: ["srv", "non spedisce più dati"], fintel: ["tel", "ha chiuso anche lui"], chiude: ["srv", "in TIME_WAIT"] },
  wrong: { router: "r", synack: "srv", risponde: "srv", fin: "srv", chiude: "srv" },
});
const Window = journey({
  label: "Il computer del rifugio e il server in valle", last: "riparte",
  actors: [{ id: "a", kind: "laptop", name: "rifugio", color: C.client, tone: "#9ecbff" }, { id: "b", kind: "rack", name: "valle", color: C.server, tone: "#c4b1fd" }],
  moves: { pieno: [["a", "b"]], zero: [["b", "a"]], sonda: [["a", "b"]], riapre: [["b", "a"]], riparte: [["a", "b"]], avvisa: [["b", "a"]] },
  facts: { pieno: ["b", "buffer pieno"], zero: ["a", "finestra a zero: fermo"], falso: ["a", "write() dice false"], legge: ["b", "si è liberato posto"], sonda: ["b", "arrivato un byte: deve rispondere"], riapre: ["a", "la finestra è riaperta"], riparte: ["a", "spedisce di nuovo"] },
  wrong: { legge: "b", falso: "a", zero: "b", riapre: "b", avvisa: "b" },
});

export const exercises = [
  {
    id: "che-trasporto", part: "Riconosci", title: "Su che cosa viaggia?", minutes: 8, trains: ["3.3", "3.3b", "3.1.2", "3.8b"],
    fresh: "La teoria ha una tabella di applicazioni famose. Qui sono programmi mai visti, e c'è un terzo gruppo: chi parte da UDP e si costruisce quello che manca.",
    open: `Il **Rifugio Alba** sta a 2.600 metri. Un ponte radio lo collega al server in valle, e ogni tanto perde qualche pacchetto. Chi scrive i programmi del rifugio deve scegliere, per ognuno, che trasporto usare.`,
    ask: `Decidi su che cosa conviene farlo viaggiare. Guarda che cosa succede se un messaggio si perde.`,
    work: {
      type: "sort", groups: WAY,
      cases: [
        { id: "temperatura", text: "Il termometro manda la temperatura ogni dieci secondi, per un grafico. ⟦Se ne manca una, la curva non cambia⟧.", in: "udp", no: { tcp: "Rispedire una temperatura di dieci secondi fa, quando ce n'è già una nuova, non serve a nessuno.", sopra: "Gli attrezzi servono a recuperare quello che si perde. Qui non c'è niente da recuperare." }, say: "Un messaggio perso costa meno di un'attesa." },
        { id: "letto", text: "Un ospite prenota un letto e paga. ⟦Deve arrivare tutto, una volta sola⟧, e mezzo secondo in più non lo nota nessuno.", in: "tcp", no: { udp: "Se si perde il pagamento, o arriva doppio, non basta aspettare il prossimo.", sopra: "Si potrebbe, ma rifaresti a mano quello che TCP fa già bene. Che cosa ci guadagni?" }, say: "Niente fretta, niente perdite: è il suo mestiere." },
        { id: "valanga", text: "Il sensore delle valanghe manda venti byte. ⟦Se entro mezzo secondo non riceve conferma, li rimanda⟧, con lo stesso numero. Non vuole aprire niente, prima.", in: "sopra", no: { udp: "UDP da solo non si accorge che la conferma manca. Qui qualcuno conta il tempo e rispedisce.", tcp: "TCP comincia con un handshake, e il sensore non vuole aprire niente prima." }, say: "Conferma, timer e numero: gli attrezzi li mette l'applicazione." },
        { id: "gps", text: "La guida in quota manda la sua posizione ogni secondo. ⟦Una posizione vecchia non vale più niente⟧.", in: "udp", no: { tcp: "Con TCP una posizione persa tiene ferme tutte quelle dopo, che sono più fresche." }, say: "Un dato che scade non si rispedisce." },
        { id: "archivio", text: "Di notte le foto della giornata scendono in valle. ⟦A un file con dei buchi non si può rimediare⟧, e c'è tempo fino al mattino.", in: "tcp", no: { udp: "Una foto senza un pezzo non si apre." }, say: "File interi, senza fretta." },
        { id: "h3", text: "Gli ospiti aprono il sito del rifugio. Nel browser, alla colonna Protocol, c'è scritto ⟦`h3`⟧.", in: "sopra", no: { tcp: "`h2` e `http/1.1` stanno su TCP. `h3` no.", udp: "UDP c'è, ma la pagina arriva intera: qualcuno sopra rimette in ordine e rispedisce." }, say: "È HTTP/3: QUIC, cioè affidabilità costruita sopra UDP." },
        { id: "diretta", text: "La webcam in diretta usa un protocollo suo. ⟦Numera i pezzi, richiede solo quelli importanti⟧, e quando la rete si riempie manda immagini più piccole.", in: "sopra", no: { udp: "UDP non numera, non richiede e non rallenta. Questo programma fa tutte e tre le cose.", tcp: "TCP rispedirebbe tutto, anche i pezzi che ormai non servono." }, say: "Recupera quello che conta, lascia andare il resto, e frena da solo." },
      ],
    },
    path: [
      { from: "3.3b", quote: "usa UDP se un messaggio perso **costa meno** di un'attesa", text: "Il criterio: usa UDP se un messaggio perso costa meno di un'attesa." },
      { from: "3.3", quote: "Quello che serve in più, se serve, se lo costruiscono da sole", text: "Chi sceglie UDP, quello che gli serve in più se lo costruisce da solo." },
      { from: "case", text: "Per ogni programma, fai sparire un messaggio. Chi se ne accorge? Qualcuno fa qualcosa?" },
      { from: "so", text: "Se non succede niente di grave, basta UDP. Se deve ripartire, la domanda è chi lo fa ripartire: TCP, oppure il programma?" },
    ],
    solution: { text: `La domanda «mi serve affidabile?» divide in due. Ne serve una seconda: **chi rispedisce, e che cosa?** TCP rispedisce tutto, in ordine, finché non arriva. Chi parte da UDP può decidere caso per caso.

Il terzo gruppo costa caro, però: numeri, conferme, timer e freno vanno scritti e provati. Per questo quasi tutti lo prendono già fatto, e si chiama QUIC.` },
    traps: [
      { try: { gps: "tcp" }, shown: "«La posizione della guida è importante, quindi TCP.»", say: "Importante sì, ma solo l'ultima. Con TCP l'ultima aspetta in coda dietro a quella persa." },
      { try: { h3: "tcp" }, shown: "«È il Web, quindi TCP.»", say: "Lo era fino a HTTP/2." },
    ],
    twin: {
      open: "Il Rifugio Alba apre un campo di gara, con cronometri, tabelloni e pubblico.",
      ask: "Su che cosa viaggia?",
      work: {
        type: "sort", groups: WAY,
        cases: [
          { id: "classifica", text: "La classifica finale, firmata dal giudice, va alla federazione. ⟦Non può mancare un nome⟧.", in: "tcp", say: "Tutto, in ordine, e con calma." },
          { id: "tabellone", text: "Il tabellone mostra il tempo che scorre, ⟦venti aggiornamenti al secondo⟧.", in: "udp", no: { tcp: "Un aggiornamento perso fermerebbe quelli dopo. Il cronometro si bloccherebbe, e poi salterebbe." }, say: "Fra cinquanta millesimi ne arriva un altro." },
          { id: "traguardo", text: "Il cronometro del traguardo manda ogni arrivo ⟦finché il tabellone non risponde «avuto»⟧. Fa tutto il suo programma, senza handshake.", in: "sopra", no: { tcp: "Senza handshake non può essere TCP: chi rispedisce è il programma.", udp: "UDP non aspetta nessun «avuto»." }, say: "Conferme e ritrasmissioni scritte nell'applicazione." },
          { id: "radio", text: "Le voci dei soccorritori. ⟦Una sillaba persa si capisce lo stesso, un ritardo no⟧.", in: "udp", no: { tcp: "Per recuperare la sillaba TCP farebbe aspettare tutta la frase." }, say: "Meglio un buco che un'attesa." },
          { id: "regolamento", text: "Il pubblico scarica il ⟦PDF del regolamento⟧ da un vecchio server che parla HTTP/1.1.", in: "tcp", no: { sopra: "Quello è HTTP/3. HTTP/1.1 sta su TCP." }, say: "Un file intero, e un protocollo che TCP lo usa da sempre." },
        ],
      },
      solution: "Il cronometro del traguardo e quello del tabellone mandano lo stesso genere di dato: un tempo. Uno è definitivo, l'altro vale cinquanta millesimi. Il trasporto dipende da quanto vive il dato, non da che cosa contiene.",
    },
  },
  {
    id: "chi-frena", part: "Riconosci", title: "Chi sta frenando?", minutes: 8, trains: ["3.5.5", "3.1.2", "3.5.4b"],
    fresh: "La teoria distingue controllo di flusso e di congestione con una definizione. Qui ci sono solo sintomi, e una terza possibilità che nessuna delle due spiega.",
    open: `«La copia va piano.» Al Rifugio Alba lo dicono spesso, e ogni volta la causa è un'altra. Nora, che segue il server in valle, prende appunti su quello che vede.`,
    ask: `Per ogni appunto, di' chi sta tenendo bassa la velocità.`,
    work: {
      type: "sort", groups: BRAKE,
      cases: [
        { id: "scende", text: "Nei riscontri che partono dalla valle ⟦la finestra scende: 60.000, 20.000, 0⟧.", in: "riceve", no: { rete: "Quel numero lo scrive il server in valle, e parla del suo buffer. La rete non c'entra." }, say: "La finestra è lo spazio libero nel buffer di chi riceve." },
        { id: "sera", text: "Alle 18 tutti gli ospiti guardano un film. ⟦I segmenti della copia cominciano a perdersi⟧, e lei rallenta.", in: "rete", no: { riceve: "Il server in valle è libero come prima. È la strada che si è riempita." }, say: "TCP legge le perdite come un segnale di rete intasata." },
        { id: "minuto", text: "La webcam fa una foto al minuto. In cattura ⟦sette secondi di segmenti, poi cinquantatré di niente⟧.", in: "parte", no: { rete: "Se fosse intasata si vedrebbero perdite e ritrasmissioni, non un silenzio così regolare.", riceve: "La finestra è rimasta larga tutto il tempo." }, say: "TCP spedisce quello che gli danno. In mezzo nessuno gli dà niente." },
        { id: "bloccato", text: "In valle il programma aspetta una risposta dal database, e intanto ⟦non legge più dal socket⟧.", in: "riceve", no: { parte: "Il rifugio avrebbe altro da mandare. È dall'altra parte che nessuno ritira." }, say: "I byte restano nel buffer, e la finestra si chiude." },
        { id: "timer", text: "La finestra è larga. ⟦Però i timer scadono uno dopo l'altro⟧, e ogni volta l'attesa raddoppia.", in: "rete", no: { riceve: "La finestra larga dice che chi riceve ha posto." }, say: "Un timer che scade vuol dire quasi sempre troppi pacchetti in coda da qualche parte." },
        { id: "falso", text: "Al rifugio `write()` restituisce `false`. Linea libera, nessuna perdita. ⟦Il disco in valle è al 100%⟧.", in: "riceve", no: { rete: "Linea libera e nessuna perdita: la strada va bene.", parte: "Il rifugio i dati li ha, e prova a scriverli. È il suo buffer di invio che non si svuota più." }, say: "Il disco è lento, il programma legge piano, la finestra si stringe: la frenata risale fino a `write()`." },
        { id: "miniature", text: "Prima di ogni foto il programma del rifugio ⟦calcola una miniatura per otto secondi⟧. Poi la foto parte in uno.", in: "parte", no: { rete: "Quando la foto parte, passa in un secondo. La strada è veloce." }, say: "La rete aspetta il programma, non il contrario." },
      ],
    },
    path: [
      { from: "3.5.5", quote: "**Controllo di flusso**: non ce la fa *chi riceve*", text: "Controllo di flusso: non ce la fa chi riceve. Controllo di congestione: non ce la fa la rete." },
      { from: "3.5.5", quote: "TCP spedisce un segmento solo se ha dati da mandare o riscontri da dare", text: "TCP spedisce un segmento solo se ha dati da mandare o riscontri da dare." },
      { from: "3.5.4b", quote: "un timer che scade vuol dire quasi sempre **congestione**", text: "Un timer che scade vuol dire quasi sempre congestione." },
      { from: "so", text: "Due domande bastano. La finestra è stretta? Allora è chi riceve. Ci sono perdite o timer scaduti? Allora è la rete. E se la finestra è larga e non si perde niente?" },
    ],
    solution: { text: `Nora guarda due cose: la **finestra** e le **perdite**. Finestra stretta: chi riceve. Perdite: la rete. Se va tutto bene e la copia resta lenta, TCP sta aspettando il programma che spedisce.

Il caso di \`write()\` è quello che inganna. Il sintomo compare al rifugio, la causa sta su un disco in valle: il controllo di flusso porta la frenata dall'altra parte della connessione.` },
    traps: [
      { try: { falso: "parte" }, shown: "«Il `false` esce al rifugio, quindi il problema è lì.»", say: "Al rifugio esce il messaggio. Il buffer di invio è pieno perché dall'altra parte la finestra è chiusa." },
      { try: { minuto: "rete" }, shown: "«Ci sono dei vuoti: la linea cade.»", say: "Vuoti sempre uguali, senza una perdita. È l'orologio della webcam." },
    ],
    twin: {
      open: "Nora passa un pomeriggio con i colleghi di un altro rifugio, e guarda le loro copie.",
      ask: "Chi tiene bassa la velocità?",
      work: {
        type: "sort", groups: BRAKE,
        cases: [
          { id: "vecchio", text: "Il vecchio portatile in valle ⟦annuncia sempre una finestra di 4.000 byte⟧, anche quando non fa niente.", in: "riceve", no: { rete: "Quattromila byte li dichiara lui: è tutto il posto che ha." }, say: "Buffer piccolo, finestra piccola: più di 4.000 byte in viaggio non ci stanno." },
          { id: "seggiovia", text: "Quando gira la seggiovia ⟦si perde un segmento su venti⟧.", in: "rete", say: "Per TCP una perdita è una perdita: rallenta, anche se la colpa è di un disturbo." },
          { id: "domande", text: "Il programma manda una riga, ⟦aspetta la risposta, poi manda la seconda⟧. Mille righe, mille attese.", in: "parte", no: { rete: "Ogni riga passa subito. È chi spedisce che ne ha sempre una sola pronta." }, say: "TCP potrebbe tenerne molte in viaggio, ma il programma gliene dà una per volta." },
          { id: "pausa", text: "Il computer della valle ⟦va in sospensione, e i programmi si fermano⟧. La sua scheda di rete risponde ancora: finestra 0.", in: "riceve", no: { rete: "La rete porta i riscontri senza problemi. È il programma che non legge." }, say: "Nessuno svuota il buffer." },
          { id: "tromba", text: "Con il temporale ⟦gli stessi segmenti partono due, tre volte⟧, a intervalli sempre più lunghi.", in: "rete", no: { parte: "Partono, eccome. È che non tornano i riscontri." }, say: "Timer che scadono e attese che raddoppiano." },
          { id: "stampa", text: "La valle stampa ogni foto appena la legge. ⟦Finché la stampante va, i riscontri dicono 0⟧.", in: "riceve", say: "Uno zero nella finestra: aspetta, non ho posto." },
        ],
      },
      solution: "Il programma che aspetta a ogni riga è il più comune di tutti, e nessuna linea più veloce lo cura. Si risolve mandando le righe insieme.",
    },
  },
  {
    id: "il-syn", part: "Riconosci", title: "Che fine ha fatto il SYN?", minutes: 7, trains: ["3.5.6b", "3.5.6"],
    fresh: "La teoria parte dalla risposta e dice che cosa significa. Qui si parte dalla causa, o da un sintomo, e bisogna dire che cosa è tornato indietro.",
    open: `Il telefono di un ospite prova a collegarsi al server delle prenotazioni: parte un **SYN**. Qualcosa va storto, ogni giorno in modo diverso, e sul telefono si legge soltanto «non funziona». Nora vuole sapere da dove cominciare a cercare.`,
    ask: `Che cosa è tornato indietro, in risposta a quel SYN?`,
    work: {
      type: "sort", groups: SYN,
      cases: [
        { id: "riavvio", text: "La macchina è stata riavviata, ma ⟦il programma delle prenotazioni non è ripartito⟧.", in: "rst", no: { zitto: "La macchina è accesa e il suo TCP lavora. È lui a dire che dietro quella porta non c'è nessuno." }, say: "L'host c'è, il socket no." },
        { id: "filtro", text: "Il nuovo filtro della rete ⟦scarta quello che non conosce, senza dire niente⟧.", in: "zitto", no: { rst: "Per rifiutare qualcuno deve rispondere. Il filtro butta e tace." }, say: "Il SYN non arriva, e nessuno lo racconta." },
        { id: "errore", text: "Sul telefono compare una pagina: ⟦«503, riprova più tardi»⟧.", in: "apre", no: { rst: "Una pagina d'errore è una risposta HTTP. Per riceverla la connessione doveva essere aperta." }, say: "Se il server ti parla, la connessione c'è. Il guaio è più in alto." },
        { id: "porta", text: "Il programma ascolta sulla porta 8080. ⟦Il telefono bussa alla 80⟧, dove non c'è nessuno.", in: "rst", no: { zitto: "La macchina riceve il SYN benissimo. Quella porta però non ha un socket." }, say: "Macchina giusta, porta sbagliata." },
        { id: "indirizzo", text: "Il server ha cambiato indirizzo. ⟦A quello vecchio non risponde più nessuna macchina⟧.", in: "zitto", no: { rst: "Chi lo manderebbe? Il RST lo scrive il TCP di un host acceso." }, say: "Nemmeno un «qui non c'è nessuno»: non c'è proprio nessuno." },
        { id: "lento", text: "La pagina resta bianca. Sul server `ss` mostra quella connessione in stato ⟦ESTABLISHED⟧, e il programma è fermo su una query.", in: "apre", no: { zitto: "Aperta è aperta: lo dice lo stato. È la risposta HTTP che si fa aspettare." }, say: "I tre segmenti sono passati. Manca il resto." },
        { id: "valanga", text: "Un attacco ha riempito la memoria di connessioni a metà. ⟦Per il SYN dell'ospite non c'è posto⟧, e viene lasciato cadere.", in: "zitto", no: { rst: "Il programma è in ascolto, quindi nessun rifiuto. Il SYN si perde e basta.", apre: "Per aprirla servirebbe la memoria che è finita." }, say: "Da fuori sembra un firewall. Per questo un SYN flood si scopre guardando il server." },
      ],
    },
    path: [
      { from: "3.5.6b", quote: "non ho un socket per questo segmento, non rimandarlo", text: "Il RST vuol dire: «non ho un socket per questo segmento, non rimandarlo»." },
      { from: "3.5.6b", quote: "la macchina c'è, ma il servizio è spento o ascolta su un'altra porta", text: "Se torna un RST la macchina c'è." },
      { from: "case", text: "Segui il SYN lungo la strada. Arriva a una macchina accesa? E su quella porta, qualcuno ascolta?" },
      { from: "so", text: "Se il SYN non arriva, chi potrebbe rispondere? E se sullo schermo compare un errore scritto dal server, che cosa dev'essere già successo?" },
    ],
    solution: { text: `Il RST arriva subito, il silenzio fa aspettare fino al timeout. Quindi **il tempo che passa prima dell'errore** dice già molto, anche a chi non ha una cattura davanti.

E un errore HTTP, per quanto brutto, è una buona notizia: rete, indirizzo, porta e handshake funzionano tutti.` },
    traps: [
      { try: { porta: "zitto" }, shown: "«Sulla 80 non c'è niente, quindi non risponde niente.»", say: "Il programma non c'è, ma il sistema operativo sì. È lui che manda il RST." },
      { try: { valanga: "rst" }, shown: "«È pieno, quindi rifiuta.»", say: "Un rifiuto dice «nessuno ascolta». Qui qualcuno ascolta, e non ha più posto per ricordare un nuovo arrivato." },
    ],
    twin: {
      open: "La settimana dopo. Stavolta è il server del rifugio che chiama il servizio dei pagamenti, e nel suo registro resta una riga per ogni guaio.",
      ask: "Che cosa era tornato indietro, in risposta al SYN?",
      work: {
        type: "sort", groups: SYN,
        cases: [
          { id: "subito", text: "«Connessione fallita ⟦dopo 9 ms⟧». Un giro fino al servizio ne dura 8.", in: "rst", no: { zitto: "Con il silenzio si aspetta fino al timeout. Qui la risposta è tornata in un giro." }, say: "Un giro esatto: qualcuno ha risposto, e ha detto no." },
          { id: "minuto", text: "«Connessione fallita ⟦dopo 75 secondi⟧».", in: "zitto", no: { rst: "Un rifiuto arriva in un giro, non in un minuto." }, say: "Ha riprovato finché ha perso la pazienza." },
          { id: "chiave", text: "«⟦401: chiave non valida⟧».", in: "apre", say: "Il servizio ha letto la richiesta. Tutto quello che sta sotto funziona." },
          { id: "gruppo", text: "Le regole del cloud ⟦lasciano entrare solo la porta 443⟧. Il server prova la 8443, e non riceve nemmeno un rifiuto.", in: "zitto", no: { rst: "La regola non rifiuta: lascia cadere." }, say: "Un filtro in mezzo, e nessuna risposta." },
          { id: "aggiorna", text: "Durante l'aggiornamento il programma dei pagamenti ⟦resta spento per venti secondi⟧. La macchina no.", in: "rst", say: "Host acceso, porta senza nessuno dietro." },
          { id: "meta", text: "«Risposta interrotta: ⟦ricevuti 2.000 byte su 5.000⟧».", in: "apre", no: { rst: "Duemila byte sono arrivati: prima la connessione c'era." }, say: "Quello che è successo dopo è un'altra storia. Il SYN aveva avuto la sua risposta." },
        ],
      },
      solution: "Nove millisecondi e settantacinque secondi: due errori con lo stesso testo e due cause opposte. Quando scrivi un registro, metti anche il tempo.",
    },
  },
  {
    id: "una-visita", part: "Segui i passi", title: "Una visita breve", minutes: 7, trains: ["3.5.6", "3.5.1"],
    fresh: "La teoria apre in una figura, chiude in un'altra, e a chiudere è il client. Qui è una visita intera, e chiude per primo il server: cambia chi resta ad aspettare.",
    open: `Un ospite apre la pagina del meteo sul telefono. Il server del rifugio è impostato così: **appena ha spedito la pagina, chiude lui**. In mezzo c'è un router.`,
    ask: `Metti in fila la visita, dal primo segmento all'ultimo. **Un passo non succede mai.**`,
    work: {
      type: "order", view: Visit,
      steps: [
        { id: "syn", text: "Il telefono manda un SYN con il suo numero iniziale." },
        { id: "synack", text: "Il server riserva buffer e variabili, e risponde SYNACK.", needs: { syn: "Il server non sa ancora che qualcuno vuole parlargli." } },
        { id: "chiede", text: "Il telefono conferma, e nello stesso segmento mette la richiesta.", needs: { synack: "Non ha ancora il numero del server: che cosa confermerebbe?" } },
        { id: "risponde", text: "Il server spedisce la pagina.", needs: { chiede: "Quale pagina? La richiesta non è ancora arrivata." } },
        { id: "fin", text: "Il server manda il suo FIN.", needs: { risponde: "Il FIN dice «non ho altro da spedire», e la pagina è ancora da spedire." } },
        { id: "fintel", text: "Il telefono conferma quel FIN, e manda il suo.", needs: { fin: "Qui è il server a chiudere per primo." } },
        { id: "chiude", text: "Il server conferma, e resta in TIME_WAIT.", needs: { fintel: "Che cosa confermerebbe? Il FIN del telefono non è ancora arrivato." } },
        { id: "router", text: "Il router segna la connessione fra quelle aperte.", extra: "I router non tengono traccia delle connessioni TCP: vedono passare datagrammi, e li inoltrano." },
      ],
    },
    path: [
      { from: "3.5.1", quote: "I primi due non portano dati dell'applicazione, il terzo può farlo", text: "I primi due segmenti dell'handshake non portano dati dell'applicazione. Il terzo può farlo." },
      { from: "3.5.6", quote: "Uno qualsiasi dei due processi può chiudere", text: "A chiudere può essere uno qualsiasi dei due." },
      { from: "3.5.6", quote: "Chi chiude per primo resta per un po' in **TIME_WAIT**", text: "Chi chiude per primo resta per un po' in TIME_WAIT." },
      { from: "so", text: "Ogni segmento risponde a qualcosa: a che cosa? E l'attesa finale, questa volta, da che parte sta?" },
    ],
    solution: { text: `Sette passi, e la pagina ne occupa uno. Il resto serve ad aprire e a chiudere.

L'attesa finale tocca al **server**, perché ha chiuso lui. Con mille visite al minuto si ritroverebbe con circa mille connessioni in TIME_WAIT. Non è un guasto. Ma se le visite si ripetono, conviene tenere aperta la connessione.` },
    traps: [
      { try: ["syn", "synack", "chiede", "fin", "risponde", "fintel", "chiude"], shown: "«Il server saluta, e intanto manda la pagina.»", say: "Dopo il FIN da quella parte non parte più niente. Prima la pagina, poi il saluto." },
      { try: ["syn", "router", "synack", "chiede", "risponde", "fin", "fintel", "chiude"], shown: "«Il router deve sapere dove mandare le risposte.»", say: "Gli basta l'indirizzo scritto su ogni datagramma. La connessione sta solo nei due host." },
    ],
  },
  {
    id: "finestra-chiusa", part: "Segui i passi", title: "Tutto fermo, poi riparte", minutes: 8, trains: ["3.5.5"],
    fresh: "La teoria spiega la finestra, la sonda e `write()` in tre punti diversi. Qui sono una storia sola, dal disco lento fino al programma che scrive, e ritorno.",
    open: `Il rifugio spedisce le foto del giorno. In valle parte un antivirus, e il programma che le riceve **smette di leggere per un minuto intero**. È abbastanza perché tutto si fermi, fino al programma del rifugio.`,
    ask: `Metti in fila quello che succede, da quando il programma in valle non legge più. **Un passo non succede.**`,
    work: {
      type: "order", view: Window,
      steps: [
        { id: "pieno", text: "Il buffer di ricezione in valle si riempie." },
        { id: "zero", text: "La valle scrive in un riscontro: finestra 0.", needs: { pieno: "Finché c'è posto la finestra non è zero." } },
        { id: "falso", text: "Al rifugio si riempie il buffer di invio, e `write()` restituisce `false`.", needs: { zero: "Finché la finestra è aperta i dati partono, e il buffer di invio si svuota." } },
        { id: "legge", text: "L'antivirus finisce, il programma in valle legge, e si libera posto.", needs: { falso: "Un minuto è lungo: prima che finisca, il blocco arriva fino al programma del rifugio." } },
        { id: "sonda", text: "Un segmento da un byte arriva in valle, e stavolta trova posto.", needs: { legge: "Il buffer è ancora pieno: anche questo byte resterebbe fuori." } },
        { id: "riapre", text: "La valle risponde, con una finestra diversa da zero.", needs: { sonda: "La valle non ha dati da mandare né riscontri da dare. Senza un segmento a cui rispondere, tace." } },
        { id: "riparte", text: "Il rifugio spedisce di nuovo, e il programma riceve `drain`.", needs: { riapre: "Il rifugio crede ancora che la finestra sia zero." } },
        { id: "avvisa", text: "Appena c'è posto, la valle avvisa il rifugio di sua iniziativa.", extra: "TCP spedisce solo se ha dati da mandare o riscontri da dare, e la valle non ha né gli uni né gli altri. È il motivo per cui esiste la sonda." },
      ],
    },
    path: [
      { from: "3.5.5", quote: "Quando la finestra arriva a zero, A si ferma", text: "Quando la finestra arriva a zero, chi spedisce si ferma." },
      { from: "3.5.5", quote: "la finestra si chiude, il buffer di invio si riempie, e `socket.write()` comincia a restituire `false`", text: "La finestra si chiude, il buffer di invio si riempie, e `write()` comincia a restituire `false`." },
      { from: "3.5.5", quote: "quando la finestra è zero, A continua a mandare segmenti con **un solo byte di dati**", text: "Con la finestra a zero, chi spedisce continua a mandare segmenti con un solo byte." },
      { from: "so", text: "All'andata il blocco risale: da chi legge, al buffer, alla finestra, a chi scrive. Al ritorno, chi deve parlare per primo perché l'altro abbia qualcosa a cui rispondere?" },
    ],
    solution: { text: `Il blocco risale la connessione un pezzo per volta, e arriva dove nessuno se lo aspetta: in una \`write()\` del rifugio, per colpa di un antivirus in valle.

A sbloccare tutto è **un byte**. Chi riceve ha la notizia, ma non può darla se nessuno gli chiede niente.` },
    traps: [
      { try: ["pieno", "zero", "falso", "legge", "avvisa", "riparte"], shown: "«Quando c'è posto, la valle lo dice.»", say: "È quello che ci si aspetterebbe, ma TCP non ha un messaggio per farlo." },
      { try: ["pieno", "falso", "zero", "legge", "sonda", "riapre", "riparte"], shown: "«Prima si ferma il programma, poi la finestra si chiude.»", say: "Al rifugio non c'è ancora motivo di fermarsi. Il blocco arriva dalla valle, scritto nella finestra." },
    ],
  },
];
