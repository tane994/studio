// Riconosci: quale numero, a che passo, dove metterlo, quale idea
import { C } from "base";
import { Laptop, Letter, Rack, Router } from "kit";
import { Clock, Cross } from "objects";

const Arrow = ({ d, color = "#8b949e", w = 3 }) => <path d={d} stroke={color} strokeWidth={w} fill="none" />;
const Tag = ({ tone, a, b }) => <g><rect x={28} y={16} width={112} height={58} rx={6} fill="#101823" stroke={tone} strokeWidth={2.6} /><text x={84} y={41} textAnchor="middle" fontSize={15} fontWeight={700} fill={tone} style={{ fontFamily: '"JetBrains Mono",monospace' }}>{a}</text><text x={84} y={62} textAnchor="middle" fontSize={15} fontWeight={700} fill="#c9d1d9" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{b}</text></g>;
const Mac = () => <Tag tone={C.cache} a="00:16:D3" b="23:68:8A" />, Ip = () => <Tag tone={C.client} a="68.85." b="2.101" />, Port = () => <Tag tone={C.server} a=":443" b=":53  :25" />;
const Near = () => <g><rect x={20} y={34} width={46} height={30} rx={3} fill="#10202f" stroke="#9aa7b5" strokeWidth={2.4} /><rect x={14} y={66} width={58} height={5} rx={2} fill="#9aa7b5" /><Arrow d="M76 52H108" color={C.cache} w={4} /><Router x={134} y={74} h={46} seed={3} /></g>;
const Name = () => <g><rect x={14} y={28} width={62} height={36} rx={4} fill="url(#o-paper)" /><text x={45} y={51} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1b2430">www</text><Arrow d="M84 46H112m-8 -7 8 7-8 7" /><text x={136} y={56} textAnchor="middle" fontSize={30} fontWeight={700} fill={C.server}>?</text></g>;
const Way = () => <g>{[24, 84, 144].map((x, i) => <g key={x}>{i < 2 && <Arrow d={`M${x} 46H${x + 60}`} color={i ? C.bad : C.client} />}<circle cx={x} cy={46} r={13} fill="#10202f" stroke={C.client} strokeWidth={2.6} /></g>)}<Cross x={114} y={46} r={8} /></g>;
const Serv = () => <g><g transform="translate(112 84) scale(.62)"><Rack x={0} y={0} h={112} color={C.ok} seed={3} /></g><Letter x={42} y={46} w={40} color={C.ok} /></g>;
const Racks = ({ on }) => <g>{[36, 84, 132].map((x, i) => <g key={x} opacity={on.includes(i) ? 1 : 0.25}><rect x={x - 17} y={14} width={34} height={64} rx={3} fill="url(#k-steel)" stroke="#59636f" />{[0, 1, 2, 3, 4].map((j) => <rect key={j} x={x - 13} y={19 + j * 11} width={26} height={8} rx={1.5} fill={on.length === 1 && (j === 1 || j === 3) ? C.ok : on.length > 1 && j === 2 ? C.ok : "#1b222b"} />)}</g>)}</g>;
const Zone = () => <g>{[44, 124].map((x) => <g key={x}><rect x={x - 28} y={26} width={56} height={48} fill="#1d2a3a" stroke={C.client} strokeWidth={2.4} />{[0, 1, 2].map((j) => <rect key={j} x={x - 20 + j * 15} y={36} width={9} height={9} fill="#fde68a" />)}<rect x={x - 6} y={56} width={12} height={18} fill="#0b0f16" /></g>)}<Arrow d="M72 50H96" color={C.ok} w={4} /></g>;
const Region = () => <g><circle cx={84} cy={46} r={34} fill="#10202f" stroke={C.server} strokeWidth={2.6} /><path d="M50 46H118M84 12c-18 18-18 50 0 68M84 12c18 18 18 50 0 68" stroke={C.server} strokeWidth={1.5} fill="none" /><circle cx={66} cy={34} r={6} fill={C.ok} /><circle cx={106} cy={58} r={6} fill={C.ok} /><path d="M66 34Q90 28 106 58" stroke={C.ok} strokeWidth={2.4} strokeDasharray="4 4" fill="none" /></g>;
const Warn = () => <g><path d="M84 12L122 76H46z" fill="#3a2c0d" stroke={C.cache} strokeWidth={3} /><path d="M84 34v20" stroke={C.cache} strokeWidth={5} /><circle cx={84} cy={65} r={3.5} fill={C.cache} /></g>;
const Skip = () => <g>{[28, 84, 140].map((x, i) => <circle key={x} cx={x} cy={58} r={13} fill="#10202f" stroke={i === 1 ? "#59636f" : C.ok} strokeWidth={2.6} strokeDasharray={i === 1 ? "4 4" : undefined} />)}<path d="M30 42Q84 -2 138 42m-10 -4 10 4 1 -11" stroke={C.ok} strokeWidth={3.4} fill="none" /></g>;
const First = () => <g>{[[24, 46], [60, 46], [96, 46]].map(([x, y]) => <rect key={x} x={x - 14} y={y - 2} width={28} height={28} rx={3} fill="#1b2a3c" stroke="#4b5866" strokeWidth={2} />)}<circle cx={24} cy={24} r={8} fill={C.client} /><path d="M36 24H140m-9 -7 9 7-9 7" stroke={C.client} strokeWidth={3.4} fill="none" /></g>;

const KEY = [{ id: "mac", name: "Il MAC", tone: C.cache, draw: Mac }, { id: "ip", name: "L'indirizzo IP", tone: C.client, draw: Ip }, { id: "porta", name: "Il numero di porta", tone: C.server, draw: Port }];
const STAGE = [{ id: "locale", name: "Nella rete locale", tone: C.cache, draw: Near }, { id: "nome", name: "Al nome", tone: C.server, draw: Name }, { id: "strada", name: "Lungo la strada", tone: C.client, draw: Way }, { id: "server", name: "Al server", tone: C.ok, draw: Serv }];
const SPOT = [{ id: "rack", name: "Stesso rack", tone: C.cache, draw: () => <Racks on={[0]} /> }, { id: "altro", name: "Un altro rack, stesso edificio", tone: "#9aa7b5", draw: () => <Racks on={[0, 2]} /> }, { id: "zona", name: "Un'altra zona", tone: C.client, draw: Zone }, { id: "regione", name: "Un'altra regione", tone: C.server, draw: Region }];
const IDEA = [{ id: "avvisa", name: "Avvisare prima", tone: C.cache, draw: Warn }, { id: "toglie", name: "Togliere un passaggio", tone: C.ok, draw: Skip }, { id: "avanti", name: "Far passare avanti", tone: C.client, draw: First }];

export const exercises = [
  {
    id: "quale-numero", part: "Riconosci", title: "Quale numero guarda?", minutes: 7, trains: ["inizio", "inizio-b", "6.7.1", "6.6.1b"],
    fresh: "La teoria presenta MAC, IP e porte in lezioni diverse. Qui c'è solo una macchina che deve decidere, e bisogna dire quale dei tre numeri le serve.",
    open: `Il **Teatro Aurora** vende i biglietti in due modi: alle casse, in piazza, e su un sito che gira in un data center. Irene segue tutte e due le reti. Fra casse, router e server ogni macchina deve prendere una decisione, e per ognuna guarda **un numero solo**.`,
    ask: `Quale numero decide?`,
    work: {
      type: "sort", groups: KEY,
      cases: [
        { id: "switch", text: "Lo switch dietro le casse riceve una trama. ⟦Da quale presa la fa uscire?⟧", in: "mac", no: { ip: "Lo switch la busta non la apre. Per lui l'IP è dentro, e non lo vede." }, say: "Legge i MAC, e basta." },
        { id: "francoforte", text: "Un router a Francoforte ha in mano un datagramma per il sito. ⟦A chi lo passa?⟧", in: "ip", no: { mac: "Il MAC sulla trama è il suo: dice che è arrivato lì, non dove deve andare." }, say: "La meta è scritta sul datagramma." },
        { id: "programma", text: "Un segmento è arrivato al computer della cassa. ⟦È per il browser o per la posta?⟧", in: "porta", no: { ip: "L'indirizzo ha già fatto il suo lavoro: il computer è quello giusto." }, say: "Dentro una macchina si smista con le porte." },
        { id: "trasloco", text: "Irene porta il portatile dal teatro al data center, e lo collega. ⟦Che cosa deve cambiare?⟧", in: "ip", no: { mac: "Quello è della scheda di rete, e la scheda è la stessa." }, say: "Dice dove sei, e adesso sei altrove." },
        { id: "bilancia", text: "Un load balancer di livello 4 riceve due richieste per lo stesso indirizzo, ⟦una per il sito e una per la posta⟧.", in: "porta", no: { ip: "È lo stesso per tutte e due. Serve qualcosa che le distingua." }, say: "Stesso indirizzo, porte diverse." },
        { id: "tratto", text: "Un datagramma va dalla cassa al sito, senza NAT. ⟦Che cosa cambia a ogni tratto?⟧", in: "mac", no: { ip: "Quello resta fino in fondo, altrimenti nessuno saprebbe più dove andare." }, say: "Un tratto, una trama, due MAC nuovi." },
        { id: "fuori", text: "La cassa deve spedire qualcosa. ⟦Consegna da sola, o passa dal router?⟧", in: "ip", no: { mac: "Il MAC lo cerca dopo, quando ha deciso di chi le serve." }, say: "Confronta i primi bit dell'indirizzo con i suoi: stessa subnet, o no." },
      ],
    },
    path: [
      { from: "inizio", quote: "Il MAC dice chi è il prossimo vicino", text: "L'IP dice dov'è la meta. Il MAC dice chi è il prossimo vicino." },
      { from: "6.7.1", quote: "**Ognuno apre solo il suo involucro.**", text: "Ognuno apre solo il suo involucro: lo switch la trama, il router il datagramma, il computer d'arrivo anche il segmento." },
      { from: "case", text: "Chi sta decidendo? E che cosa sceglie: una presa, una strada, o un programma?" },
      { from: "so", text: "Una presa vicina, un posto nel mondo, un programma dentro una macchina. A ogni scelta corrisponde un numero." },
    ],
    solution: { text: `Tre numeri per tre domande. **Chi, qui vicino?** Il MAC. **Dove, nel mondo?** L'IP. **Quale programma?** La porta.

L'ultima riga è quella che si sbaglia di più. Prima di cercare un MAC la cassa deve sapere **di chi**: glielo dice il confronto fra gli indirizzi IP.` },
    traps: [
      { try: { francoforte: "mac" }, shown: "«Le macchine vicine si trovano con il MAC.»", say: "Il MAC lo scriverà dopo, sulla trama nuova. Prima deve scegliere il vicino, e per quello guarda la meta." },
      { try: { bilancia: "ip" }, shown: "«Il load balancer smista gli indirizzi.»", say: "Li riscrive. Ma qui l'indirizzo pubblico è uno solo, e non basta a distinguere le due richieste." },
    ],
    twin: {
      open: "Qualche giorno dopo, Irene guarda altre macchine al lavoro.",
      ask: "Quale numero decide?",
      work: {
        type: "sort", groups: KEY,
        cases: [
          { id: "scarta", text: "La seconda cassa riceve per sbaglio una trama. ⟦Come capisce, senza aprirla, che non è per lei?⟧", in: "mac", no: { ip: "Per leggere l'IP dovrebbe aprire la trama." }, say: "Il MAC di destinazione non è il suo." },
          { id: "dhcp", text: "Nel router girano un server DHCP e una pagina di configurazione. ⟦Chi dei due riceve il messaggio?⟧", in: "porta", no: { ip: "La macchina è una, e l'indirizzo pure." }, say: "Due programmi, due porte." },
          { id: "blocco", text: "Una riga nella tabella di un router vale per ⟦tutto il blocco del data center⟧.", in: "ip", no: { mac: "I MAC sono dati in fabbrica: quelli di uno stesso palazzo non si somigliano." }, say: "Solo gli indirizzi IP sono raggruppati per posto." },
          { id: "impara", text: "Lo switch si segna ⟦dove sta chi ha appena parlato⟧.", in: "mac", say: "Il mittente della trama." },
          { id: "dns", text: "Il DNS risponde con ⟦quello che serve per raggiungere il sito da qualunque posto⟧.", in: "ip", no: { mac: "Fuori dalla propria rete un MAC non serve a niente." }, say: "Un nome in cambio di un indirizzo IP." },
        ],
      },
      solution: "Una tabella di routing con i MAC avrebbe una riga per ogni scheda del mondo. Con gli IP basta una riga per palazzo.",
    },
  },
  {
    id: "a-che-passo", part: "Riconosci", title: "A che punto si è fermato?", minutes: 8, trains: ["6.7.1", "6.7.2", "6.7.3", "6.7.4"],
    fresh: "La teoria racconta i ventiquattro passi quando va tutto bene. Qui va storto, ogni volta in un punto diverso, e il sintomo è tutto quello che si ha.",
    open: `«Il sito non va.» Irene riceve sette segnalazioni con le stesse parole. Prima di toccare qualcosa vuole sapere **fin dove è arrivata** la richiesta: è uscita dalla stanza? Ha trovato il nome? Ha raggiunto il server?`,
    ask: `Per ogni segnalazione, di' dove si è fermata.`,
    work: {
      type: "sort", groups: STAGE,
      cases: [
        { id: "inventato", text: "La cassa 2 ha l'indirizzo ⟦169.254.12.7⟧.", in: "locale", no: { nome: "Al DNS non ci è nemmeno arrivata: non sa chi sia." }, say: "Nessun server DHCP ha risposto. È ferma prima del passo 7." },
        { id: "numero", text: "Con il nome il sito non si apre. ⟦Scrivendo l'indirizzo IP, sì⟧.", in: "nome", no: { strada: "La strada funziona: con l'indirizzo ci si arriva." }, say: "Tutto il resto è a posto. Manca la traduzione." },
        { id: "scritta", text: "La pagina dice ⟦«500, errore interno»⟧.", in: "server", no: { strada: "Per ricevere un errore 500 bisogna aver già fatto tutta la strada, avanti e indietro." }, say: "Il server ha risposto. Male, ma ha risposto." },
        { id: "gateway", text: "In `arp -a` ⟦manca la riga del router⟧, e nessuno esce più dall'ufficio.", in: "locale", no: { strada: "La strada comincia dal router, e il router non si trova." }, say: "Senza il MAC del gateway la prima trama non parte." },
        { id: "milano", text: "Il nome si traduce. ⟦Traceroute arriva a un router di Milano, e oltre non risponde più nessuno⟧. Da un'altra rete il sito si apre.", in: "strada", no: { server: "Da un'altra rete si apre: il server sta bene.", locale: "Dalla stanza è uscita, e ha fatto parecchi salti." }, say: "Fuori dall'ufficio, prima del server." },
        { id: "rifiuto", text: "Il nome si traduce, i router rispondono tutti. ⟦Al SYN il server risponde con un RST⟧.", in: "server", no: { strada: "Il RST lo manda la macchina d'arrivo: la strada è completa." }, say: "La macchina c'è, il programma sulla porta 443 no." },
        { id: "resolve", text: "Il programma dei biglietti scrive ⟦«Could not resolve host»⟧. Le altre macchine navigano.", in: "nome", no: { server: "Non sa ancora a quale server parlare." }, say: "Dal DNS non è arrivato nessun indirizzo." },
      ],
    },
    path: [
      { from: "6.7.2", quote: "I messaggi di errore dicono a che passo ti sei fermato", text: "Ogni messaggio di errore dice a che passo ci si è fermati." },
      { from: "6.7.4", quote: "Il portatile ha un indirizzo, un'uscita, e sa dove andare", text: "L'ordine è sempre quello: indirizzo e uscita, poi il nome, poi la strada, poi la connessione e la pagina." },
      { from: "case", text: "Per ogni segnalazione cerca l'ultima cosa che **ha funzionato**." },
      { from: "so", text: "Se quella ha funzionato, tutto quello che viene prima è a posto. Qual è il passo dopo?" },
    ],
    solution: { text: `Conviene ragionare al contrario: non «che cosa è rotto?», ma **«qual è l'ultima cosa che ha funzionato?»**. Un errore 500 dimostra che DHCP, ARP, DNS, routing e TCP vanno tutti bene.

Con due prove si taglia l'elenco a metà: aprire il sito con l'indirizzo invece del nome, e aprirlo da un'altra rete.` },
    traps: [
      { try: { scritta: "strada" }, shown: "«Errore, quindi non ci arriva.»", say: "L'errore è una pagina, scritta dal server e consegnata fin lì." },
      { try: { milano: "server" }, shown: "«L'ultimo pezzo non risponde: è il server.»", say: "Da un'altra rete lo stesso server risponde. Si interrompe qualcosa in mezzo." },
    ],
    twin: {
      open: "Il mese dopo. Stesse parole, «il sito non va», altri indizi.",
      ask: "Dove si è fermata la richiesta?",
      work: {
        type: "sort", groups: STAGE,
        cases: [
          { id: "vlan", text: "Una presa è finita ⟦nella VLAN sbagliata⟧. La cassa attaccata lì non riceve nessun indirizzo.", in: "locale", say: "Il suo grido resta in una rete dove non c'è un server DHCP." },
          { id: "bgp", text: "Il data center ⟦ha smesso di annunciare il proprio blocco⟧. I server sono accesi, il DNS è di un altro fornitore e risponde.", in: "strada", no: { server: "Sono accesi, ma nessuno sa come raggiungerli.", nome: "Il DNS risponde. È l'indirizzo che non porta più da nessuna parte." }, say: "Nelle tabelle dei router non c'è più una riga." },
          { id: "lento", text: "La connessione si apre subito. ⟦La prima riga della pagina arriva dopo nove secondi⟧.", in: "server", no: { strada: "Se fosse la strada, sarebbe lenta anche l'apertura." }, say: "I viaggi sono veloci. È il server che ci pensa su." },
          { id: "scaduto", text: "Il dominio non è stato rinnovato. ⟦Nessuno sa più dire a quale indirizzo corrisponde⟧.", in: "nome", say: "Il server è lì, ma il cartello con il nome è stato tolto." },
          { id: "cavo", text: "La lucina della scheda di rete ⟦è spenta⟧.", in: "locale", say: "Il passo zero." },
        ],
      },
      solution: "Nel caso del blocco non annunciato da dentro il data center sembra tutto perfetto. Per questo il controllo di un sito va fatto **da fuori**.",
    },
  },
  {
    id: "dove-lo-metti", part: "Riconosci", title: "Vicino o lontano?", minutes: 8, trains: ["6.6.1", "6.6.1d", "6.6.2e"],
    fresh: "La teoria spiega il rack in una lezione e le zone in un'altra. Qui si sceglie fra quattro distanze, e ogni richiesta ne esclude qualcuna.",
    open: `Irene deve sistemare le macchine del Teatro Aurora nel data center. Per ognuna può scegliere quanto metterla lontana dalla **prima**: più è vicina, più sono veloci fra loro. Più è lontana, più è difficile che si rompano insieme.`,
    ask: `Scegli il posto più vicino che soddisfa la richiesta.`,
    work: {
      type: "sort", groups: SPOT,
      cases: [
        { id: "calcolo", text: "Otto macchine preparano le statistiche. ⟦Si scambiano dati di continuo, a piena velocità⟧. Se si ferma tutto, si ricomincia.", in: "rack", no: { altro: "Fra rack diversi si passa dal cavo in alto, e lo si divide con tutti." }, say: "Conta solo la velocità: lo stesso switch, e nessun cavo in comune con altri." },
        { id: "switch", text: "Due copie del sito. Devono reggere ⟦la rottura di uno switch TOR⟧, e niente di più.", in: "altro", no: { rack: "Con il TOR sparisce il rack intero, e tutte e due le copie.", zona: "Reggerebbe, ma più lontano di quello che serve." }, say: "Un altro armadio, un altro TOR." },
        { id: "incendio", text: "La copia del database dei biglietti. Ogni vendita si conferma ⟦solo quando è scritta in due posti⟧, e deve reggere un incendio.", in: "zona", no: { altro: "L'incendio prende tutto l'edificio.", regione: "Ogni vendita aspetterebbe un viaggio di centinaia di chilometri." }, say: "Un altro edificio, a pochi chilometri." },
        { id: "alluvione", text: "Una copia di riserva che regga ⟦un disastro su tutta la zona intorno a Milano⟧. Può mancarle l'ultimo secondo di vendite.", in: "regione", no: { zona: "Le zone di una regione sono vicine: lo stesso disastro può prenderle tutte." }, say: "Lontano, e quindi con una copia che arriva un attimo dopo." },
        { id: "cache", text: "Una cache che il sito interroga ⟦duecento volte per ogni pagina⟧. Se si perde, si riempie da sola.", in: "rack", no: { zona: "Duecento viaggi fra due edifici si sommano, e si sentono." }, say: "Tanti viaggi piccoli: più corti sono, meglio è." },
        { id: "corrente", text: "Due macchine che ricevono i pagamenti. Il requisito è ⟦reggere un guasto all'alimentazione di un armadio⟧, a pochi microsecondi l'una dall'altra.", in: "altro", no: { rack: "Un armadio ha la sua alimentazione, e se si guasta si spengono tutte e due.", zona: "Fra due edifici i microsecondi diventano centinaia." }, say: "Un altro armadio nella stessa sala." },
        { id: "singapore", text: "Il teatro va in tournée in Asia. Le pagine del programma, quasi sempre uguali, vanno ⟦servite da vicino a chi compra a Singapore⟧.", in: "regione", no: { zona: "Un altro edificio vicino a Milano è lontano da Singapore quanto il primo." }, say: "Qui la distanza dalla prima macchina non conta: conta quella dai clienti." },
      ],
    },
    path: [
      { from: "6.6.1", quote: "quando si guasta **sparisce intero**", text: "Un rack ha la sua alimentazione e il suo switch: quando si guasta sparisce intero." },
      { from: "6.6.1d", quote: "vicine per andare veloci, lontane per non rompersi insieme", text: "Vicine per andare veloci, lontane per non rompersi insieme." },
      { from: "6.6.2e", quote: "Ogni scrittura paga un viaggio di andata e ritorno", text: "Se la copia dev'essere identica, ogni scrittura paga un viaggio di andata e ritorno." },
      { from: "case", text: "In ogni richiesta sottolinea il guasto da reggere. Quanto è grande?" },
      { from: "so", text: "Scarta i posti che quel guasto si porta via insieme al primo. Fra quelli che restano prendi il più vicino." },
    ],
    solution: { text: `Il ragionamento ha sempre due tempi. Il **guasto** da reggere dà la distanza minima, le **attese** danno quella massima. Se le due non si incontrano, bisogna rinunciare a qualcosa: di solito alla copia identica.

Singapore è l'eccezione che chiarisce: lì non si scappa da un guasto, ci si avvicina a un cliente.` },
    traps: [
      { try: { incendio: "regione" }, shown: "«Più è lontano, più è sicuro.»", say: "Più sicuro, sì. Ma ogni vendita aspetterebbe la conferma da laggiù, e il requisito è scrivere in due posti." },
      { try: { switch: "rack" }, shown: "«Sono due copie: se una si rompe c'è l'altra.»", say: "Il TOR non rompe una copia, ne isola quaranta insieme." },
    ],
    twin: {
      open: "Un museo vicino chiede a Irene di fare lo stesso per il suo sito.",
      ask: "Dove va la seconda macchina?",
      work: {
        type: "sort", groups: SPOT,
        cases: [
          { id: "palazzo", text: "Deve subentrare senza perdere niente ⟦se il palazzo resta senza corrente per un giorno⟧.", in: "zona", no: { altro: "Senza corrente resta tutto il palazzo.", regione: "Senza perdere niente vuol dire copia sincrona: troppo lontano." }, say: "Un altro edificio, abbastanza vicino da restare identico." },
          { id: "video", text: "Quattro macchine convertono insieme un video enorme, ⟦passandosi i pezzi⟧. Dura un'ora, e si può rifare.", in: "rack", say: "Solo velocità." },
          { id: "terremoto", text: "L'archivio delle opere deve sopravvivere ⟦a un terremoto che colpisce tutta la provincia⟧. Si aggiorna una volta al giorno.", in: "regione", no: { zona: "Pochi chilometri di distanza, stesso terremoto." }, say: "Una volta al giorno: la distanza non disturba." },
          { id: "armadio", text: "Le due macchine del sito stanno nello stesso armadio. Vuole reggere ⟦un guasto del TOR⟧, spendendo il meno possibile.", in: "altro", say: "Basta cambiare armadio." },
          { id: "tokyo", text: "Le visite virtuali sono seguite ⟦soprattutto da Tokyo⟧, e i video ci mettono troppo a partire.", in: "regione", say: "Vicino a chi guarda." },
        ],
      },
      solution: "Chiedi sempre «quale guasto?» prima di «quante copie?». Dieci copie nello stesso armadio reggono meno di due in edifici diversi.",
    },
  },
  {
    id: "quale-idea", part: "Riconosci", title: "Tre idee, fuori dal data center", minutes: 6, trains: ["6.6.2d"],
    fresh: "La teoria lega ogni idea a una tecnica di rete. Qui le stesse idee sono in un teatro: bisogna riconoscerle senza il nome.",
    open: `La sera della prima il Teatro Aurora si intasa: file, telefonate, porte. Il direttore e Irene si raccontano come hanno rimediato, ognuno nel suo mestiere. Lei nota che sono sempre **le stesse tre idee** dei data center.`,
    ask: `Quale idea c'è dietro ogni rimedio?`,
    work: {
      type: "sort", groups: IDEA,
      cases: [
        { id: "ritiro", text: "Chi deve solo ritirare un biglietto già pagato ⟦ha uno sportello suo, e non fa la fila con chi deve scegliere⟧.", in: "avanti", no: { toglie: "Il passaggio allo sportello c'è ancora. È cambiato l'ordine." }, say: "Lavori brevi davanti ai lunghi." },
        { id: "guardaroba", text: "Quando il guardaroba è pieno ⟦a tre quarti⟧, un cartello all'ingresso invita a tenere le giacche leggere.", in: "avvisa", no: { avanti: "Nessuno passa davanti a nessuno. Arriva meno roba." }, say: "Il segnale parte prima che sia pieno." },
        { id: "regista", text: "Le luci le comandava il regista, a voce, al tecnico. Adesso ⟦il regista muove i fari dal suo tavolo⟧.", in: "toglie", say: "Un passaggio in meno fra chi decide e la macchina." },
        { id: "coda", text: "Il programma che manda le mail, ⟦con mille messaggi in coda su duemila, comincia a dire «rallenta»⟧.", in: "avvisa", no: { toglie: "La coda resta. Però parla prima di riempirsi." }, say: "A metà capienza, non quando trabocca." },
        { id: "locandine", text: "Le locandine il sito le leggeva dallo storage e poi le girava. ⟦Adesso il browser le prende direttamente da lì⟧.", in: "toglie", no: { avanti: "Non è una questione di turno: il server non le tocca più." }, say: "Il server non fa più da corriere." },
        { id: "report", text: "Il report dell'anno e la conferma di acquisto usano lo stesso database. ⟦La conferma ha un numero di urgenza più alto⟧.", in: "avanti", say: "Un numero sul lavoro, e chi serve guarda il numero." },
        { id: "parcheggio", text: "Il parcheggio non chiude quando è pieno. ⟦A cento posti liberi comincia a far entrare un'auto ogni tanto⟧.", in: "avvisa", no: { avanti: "Entrano tutti in ordine, solo più piano." }, say: "Frenare un poco, prima, invece di bloccare tutto dopo." },
      ],
    },
    path: [
      { from: "6.6.2d", quote: "**avvisare prima** che sia tardi, **togliere un intermediario**, **far passare avanti** chi ha poco da fare", text: "Le tre idee: avvisare prima che sia tardi, togliere un intermediario, far passare avanti chi ha poco da fare." },
      { from: "case", text: "In ogni rimedio guarda che cosa è cambiato: quanta roba arriva, quante mani la toccano, o in che ordine viene servita?" },
      { from: "so", text: "Quanta, quante mani, in che ordine: ogni domanda porta a una delle tre idee." },
    ],
    solution: { text: `**DCTCP** è il cartello del guardaroba, **RDMA** è il regista che muove i fari, le **precedenze** sono lo sportello dei ritiri.

Nessuno dei tre rimedi aggiunge capacità: gli sportelli, i posti e i cavi sono quelli di prima. Conviene provarli prima di comprare qualcosa.` },
    traps: [
      { try: { ritiro: "toglie" }, shown: "«Hanno tolto la fila.»", say: "A chi ritira, sì. Ma il lavoro si fa ancora allo sportello: chi è svelto passa prima." },
    ],
    twin: {
      open: "Il giorno dopo ne trovano altri cinque.",
      ask: "Quale idea?",
      work: {
        type: "sort", groups: IDEA,
        cases: [
          { id: "ambulanza", text: "In piazza, davanti all'ingresso, ⟦l'ambulanza supera la fila delle auto⟧.", in: "avanti", say: "Precedenza scritta sul veicolo." },
          { id: "stampa", text: "Prima il biglietto si stampava, si consegnava e si controllava. ⟦Adesso il telefono lo mostra direttamente al lettore⟧.", in: "toglie", say: "Due passaggi in meno." },
          { id: "memoria", text: "Il server avvisa Irene ⟦quando la memoria è al 70 per cento⟧, non quando finisce.", in: "avvisa", say: "C'è ancora tempo per fare qualcosa." },
          { id: "corti", text: "Allo sportello delle informazioni ⟦chi ha una domanda sola passa davanti⟧ a chi vuole organizzare una gita.", in: "avanti", say: "Chi ha poco da fare finisce subito, e l'altro quasi non se ne accorge." },
          { id: "platea", text: "La maschera all'ingresso della platea ⟦fa entrare la gente più piano appena vede le corsie riempirsi⟧.", in: "avvisa", no: { avanti: "L'ordine non cambia. Cambia il ritmo." }, say: "Un freno leggero e anticipato." },
        ],
      },
      solution: "Quando un sistema si intasa, prova le tre domande in fila: può arrivare meno roba? Può toccarla qualcuno in meno? Si può servire in un altro ordine?",
    },
  },
];
