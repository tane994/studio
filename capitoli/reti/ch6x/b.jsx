// Segui i passi, e correggi: un pacchetto che entra, una macchina che trasloca, una trama aperta, un progetto
import { C } from "base";
import { journey } from "./net.jsx";

const Enter = journey({
  label: "Il sito, il router del teatro, lo switch e la cassa", last: "apre",
  actors: [{ id: "sito", kind: "rack", name: "sito", color: C.server, tone: "#c4b1fd" }, { id: "r", kind: "router", name: "router", color: C.cache }, { id: "sw", kind: "router", name: "switch", color: C.idle }, { id: "cassa", kind: "laptop", name: "cassa 3", color: C.client, tone: "#9ecbff" }],
  moves: { legge: [["sito", "r"]], chiede: [["r", "sw"], ["sw", "cassa"]], risponde: [["cassa", "sw"], ["sw", "r"]], smista: [["r", "sw"], ["sw", "cassa"]], dns: [["r", "sito"]] },
  facts: { legge: ["r", "la meta è nella mia subnet"], chiede: ["r", "chi ha 192.168.40.23?"], risponde: ["r", "so il MAC della cassa 3"], chiude: ["r", "trama nuova pronta"], smista: ["sw", "uscita da una presa sola"], apre: ["cassa", "dentro c'è il mio IP"] },
  wrong: { legge: "r", chiede: "r", risponde: "cassa", chiude: "r", smista: "sw", apre: "cassa", dns: "r", ip: "sw" },
});
const Move = journey({
  label: "Un cliente, l'elenco degli switch, e due rack", last: "arriva",
  actors: [{ id: "cli", kind: "phone", name: "cliente", color: C.client, tone: "#9ecbff" }, { id: "el", kind: "db", name: "elenco", color: C.cache, tone: "#fcd34d" }, { id: "uno", kind: "rack", name: "rack 1", color: C.server, tone: "#c4b1fd" }, { id: "sette", kind: "rack", name: "rack 7", color: C.ok, tone: "#6ee7b7" }],
  moves: { copia: [["uno", "sette"]], riga: [["sette", "el"]], arriva: [["cli", "sette"]], riapre: [["cli", "sette"]] },
  facts: { copia: ["sette", "ha una copia, ferma"], passa: ["sette", "la VM lavora qui"], riga: ["el", "VM → switch del rack 7"], arriva: ["cli", "non si è accorto di niente"], toglie: ["uno", "posto libero"] },
  wrong: { passa: "sette", riga: "el", arriva: "sette", toglie: "uno", nuovo: "sette", riapre: "cli" },
});
const FRAME = "TRAMA\n a  00:00:5E:00:53:01\n da 00:00:5E:00:53:2C\nDATAGRAMMA\n da 192.168.40.21\n a  203.0.113.80\n protocollo 6\nSEGMENTO\n da 51820\n a  443";
const QUERY = "TRAMA\n a  FF:FF:FF:FF:FF:FF\n da 00:00:5E:00:53:2C\nARP\n chi ha 192.168.40.1?";
export const exercises = [
  {
    id: "entra-un-pacchetto", part: "Segui i passi", title: "Un pacchetto che entra", minutes: 7, trains: ["inizio", "inizio-b", "6.7.2"],
    fresh: "La teoria segue Bob che esce, e l'ARP lo fa il portatile. Qui il datagramma arriva da fuori: a non conoscere un MAC è il router.",
    open: `Il sito del Teatro Aurora manda alla **cassa 3** il conto della serata. Il datagramma ha attraversato Internet ed è arrivato al router del teatro. La cassa 3 è accesa, ma oggi non ha ancora parlato con nessuno: **il router non sa che scheda abbia**.`,
    ask: `Metti in fila quello che succede da qui. Due passi non succedono mai.`,
    work: {
      type: "order", view: Enter,
      steps: [
        { id: "legge", text: "Il router legge la destinazione: 192.168.40.23 sta nella sua subnet." },
        { id: "chiede", text: "Il router chiede a tutta la rete: «chi ha 192.168.40.23?»", needs: { legge: "Il router non sa ancora se la meta è lì vicino. ARP serve solo per i vicini." } },
        { id: "risponde", text: "La cassa 3 risponde al router, con il suo MAC.", needs: { chiede: "Nessuno le ha chiesto niente." } },
        { id: "chiude", text: "Il router chiude il datagramma in una trama nuova, per il MAC della cassa 3.", needs: { risponde: "Quale MAC ci scrive? Il router non lo conosce ancora." } },
        { id: "smista", text: "Lo switch fa uscire la trama da una presa sola.", needs: { chiude: "La trama con il conto non è ancora partita.", risponde: "Lo switch non ha mai sentito la cassa 3: la manderebbe a tutti." } },
        { id: "apre", text: "La cassa 3 apre la trama, e dentro trova un datagramma per lei.", needs: { smista: "La trama non è ancora arrivata." } },
        { id: "dns", text: "Il router chiede al DNS il MAC della cassa 3.", extra: "Il DNS traduce nomi in indirizzi IP. Dei MAC non sa niente, e comunque risponde per tutta Internet, non per una stanza." },
        { id: "ip", text: "Lo switch legge 192.168.40.23, per scegliere la presa.", extra: "Lo switch gli IP non li guarda. Gli basta il MAC sulla trama." },
      ],
    },
    path: [
      { from: "inizio", quote: "A ogni tratto la busta viene chiusa in una trama", text: "A ogni tratto la busta viene chiusa in una trama nuova. Serve il MAC del prossimo vicino." },
      { from: "inizio-b", quote: "La domanda parte infatti in **broadcast**. La risposta no", text: "ARP: la domanda va a tutti, la risposta solo a chi ha chiesto." },
      { from: "case", text: "Chi ha in mano il datagramma adesso? E chi è il suo prossimo vicino?" },
      { from: "so", text: "È lo stesso giro che faceva il portatile di Bob per trovare il router, con le parti scambiate." },
    ],
    solution: { text: `Nell'ultimo tratto il router fa quello che fa ogni macchina: vede che la meta è vicina, chiede il MAC, chiude una trama.

La risposta ad ARP fa anche un secondo lavoro, in silenzio. Passando dallo switch gli insegna **dove sta la cassa 3**, e per questo la trama dopo esce da una presa sola.` },
    traps: [
      { try: ["legge", "chiude", "chiede", "risponde", "smista", "apre"], shown: "«Prima prepara la trama, poi cerca a chi darla.»", say: "La prima cosa scritta su una trama è il MAC di chi la riceve. Senza, non si può chiudere." },
      { try: ["chiede", "legge", "risponde", "chiude", "smista", "apre"], shown: "«Chiede subito chi è.»", say: "Se la meta fosse fuori dalla subnet, a quella domanda non risponderebbe nessuno. Prima si guarda dov'è." },
    ],
    twin: {
      open: "Stessa rete. La cassa 3 deve stampare sulla **stampante**, 192.168.40.50, che non ha mai usato.",
      ask: "Metti in fila i passi. Uno non succede.",
      work: {
        type: "order",
        steps: [
          { id: "confronta", text: "La cassa confronta 192.168.40.50 con il suo indirizzo: stessa subnet." },
          { id: "grida", text: "La cassa chiede a tutti chi ha 192.168.40.50.", needs: { confronta: "Potrebbe dover cercare il router, invece della stampante. Prima deve capire se è fuori." } },
          { id: "rispo", text: "La stampante risponde con il suo MAC.", needs: { grida: "Nessuno ha ancora chiesto niente alla stampante." } },
          { id: "trama", text: "La cassa spedisce il foglio in una trama per quel MAC.", needs: { rispo: "Il MAC non lo conosce ancora." } },
          { id: "stampa", text: "La stampante apre la trama, e stampa.", needs: { trama: "Il foglio non è ancora partito." } },
          { id: "router", text: "Il router riceve il foglio e lo passa alla stampante.", extra: "Il router serve per uscire. Fra vicini basta lo switch." },
        ],
      },
      solution: "La prima decisione è sempre la stessa: vicino o fuori? Da quella dipende di chi chiedere il MAC.",
    },
  },
  {
    id: "trasloco-acceso", part: "Segui i passi", title: "Traslocare da accesi", minutes: 7, trains: ["6.6.2b"],
    fresh: "La teoria dice che basta aggiornare una riga dell'elenco. Qui bisogna dire quando: un passo troppo presto, e i pacchetti arrivano in una stanza vuota.",
    open: `Il server fisico che ospita la VM dei biglietti va riparato. Il provider la sposta dal **rack 1** al **rack 7** senza spegnerla, e intanto un cliente sta pagando. Il data center è una rete piatta: un **elenco** dice a quale switch è attaccata ogni macchina.`,
    ask: `Metti in fila il trasloco. Due passi non succedono mai.`,
    work: {
      type: "order", view: Move,
      steps: [
        { id: "copia", text: "La VM viene copiata nel rack 7, mentre nel rack 1 continua a lavorare." },
        { id: "passa", text: "La copia nel rack 7 prende il posto dell'originale.", needs: { copia: "Nel rack 7 non c'è ancora niente." } },
        { id: "riga", text: "Nell'elenco la riga della VM passa allo switch del rack 7.", needs: { passa: "Se cambi la riga adesso, i pacchetti arrivano al rack 7 prima che ci sia qualcuno a riceverli." } },
        { id: "arriva", text: "I pacchetti del cliente arrivano al rack 7, sempre con lo stesso IP.", needs: { riga: "L'elenco li manda ancora al rack 1." } },
        { id: "toglie", text: "L'originale nel rack 1 viene cancellato.", needs: { passa: "Sta ancora lavorando lui: cancellandolo, il pagamento si perde." } },
        { id: "nuovo", text: "La VM chiede un indirizzo IP nuovo, adatto al rack 7.", extra: "Con un indirizzo nuovo la connessione del cliente cadrebbe. La rete piatta serve proprio a tenersi quello di prima." },
        { id: "riapre", text: "Il telefono del cliente riapre la connessione.", extra: "I quattro numeri della connessione sono rimasti gli stessi. Il cliente non si accorge di niente." },
      ],
    },
    path: [
      { from: "6.6.2b", quote: "Se ne cambia uno, è un'altra connessione, e quella vecchia cade", text: "Una connessione TCP è fatta di quattro numeri. Se ne cambia uno, cade." },
      { from: "6.6.2b", quote: "Quando la VM trasloca si aggiorna una riga, e basta", text: "Quando la VM trasloca si aggiorna una riga dell'elenco, e basta." },
      { from: "case", text: "A ogni passo chiediti: se in questo istante arriva un pacchetto del cliente, dove va, e chi trova?" },
      { from: "so", text: "Ci dev'essere sempre una macchina sola che risponde, e l'elenco non deve mai indicare un posto vuoto." },
    ],
    solution: { text: `L'ordine protegge una sola cosa: in ogni istante **qualcuno deve rispondere** a quell'indirizzo. Prima si prepara il posto nuovo, poi ci si sposta, poi si cambia il cartello.

Cancellare l'originale può venire prima o dopo l'arrivo dei pacchetti: da quando lavora la copia, non serve più. È lo stesso schema di un deploy senza interruzioni.` },
    traps: [
      { try: ["copia", "riga", "passa", "arriva", "toglie"], shown: "«Prima il cartello, così i pacchetti si preparano.»", say: "I pacchetti non si preparano: arrivano. E trovano una copia ancora ferma." },
      { try: ["copia", "toglie", "passa", "riga", "arriva"], shown: "«La copia c'è, l'originale si può togliere.»", say: "La copia è ancora ferma. Chi sta rispondendo al cliente è l'originale." },
    ],
    twin: {
      open: "Con i **container** si è scelto il contrario: un pod non trasloca, se ne crea un altro. Il sito del teatro si raggiunge attraverso un *Service*, un indirizzo fisso con dietro un elenco di pod.",
      ask: "Metti in fila la sostituzione di un pod. Un passo non succede.",
      work: {
        type: "order",
        steps: [
          { id: "crea", text: "Parte un pod nuovo." },
          { id: "ip", text: "Il pod nuovo riceve un IP suo, diverso dal vecchio.", needs: { crea: "Il pod nuovo non esiste ancora, e non può ricevere niente." } },
          { id: "elenco", text: "L'elenco del Service aggiunge il nuovo e toglie il vecchio.", needs: { ip: "Con quale indirizzo lo aggiunge?" } },
          { id: "nuove", text: "Le richieste nuove arrivano al pod nuovo.", needs: { elenco: "Il Service manda ancora tutti al vecchio." } },
          { id: "cade", text: "Il pod vecchio si ferma, e chi era collegato riapre la connessione.", needs: { elenco: "Se si ferma adesso, il Service manda la gente a un pod che non c'è più." } },
          { id: "eredita", text: "Il pod nuovo prende l'IP di quello vecchio, così le connessioni restano aperte.", extra: "È quello che fa una VM. Un pod riceve sempre un IP nuovo, e le connessioni aperte cadono." },
        ],
      },
      solution: "La VM porta con sé l'indirizzo e salva le connessioni. Il pod cambia indirizzo e le perde, ma non c'è niente da copiare. In tutti e due i casi un elenco nasconde il cambio a chi arriva dopo.",
    },
  },
  {
    id: "trama-aperta", part: "Correggi", title: "Una trama, aperta sul tavolo", minutes: 8, trains: ["inizio", "inizio-b", "6.7.2", "6.7"],
    fresh: "La teoria apre i messaggi di Bob uno per uno, con la spiegazione accanto. Qui c'è solo il contenuto, e chi lo commenta confonde i livelli.",
    open: `Irene cattura una trama mentre esce dalla **cassa 1**, che ha l'indirizzo 192.168.40.21 in una rete **/24**. La cassa sta chiedendo una pagina al sito. Uno stagista prova a spiegarla.`,
    ask: `Segna le spiegazioni sbagliate, e scegli quella giusta.`,
    work: {
      type: "spot", by: "Spiegazione dello stagista",
      parts: [
        { code: FRAME, text: "192.168.40.21 e 203.0.113.80 non hanno gli stessi primi 24 bit: il sito è fuori dalla rete.", say: "Quindi ci pensa il router." },
        { text: "`00:00:5E:00:53:01` è **la scheda di rete del sito**.", wrong: true, say: "Un MAC vale per un tratto solo.", fix: { answer: 1, options: [["È la scheda dello switch", "Allo switch non scrive nessuno: le trame ci passano attraverso."], ["È la scheda del router del teatro", "È il prossimo vicino, quello che fa uscire dalla rete."], ["È la scheda della cassa 1", "La cassa è il mittente, quella che finisce per 2C."]] } },
        { text: "Lo switch ha scelto la presa leggendo **203.0.113.80**.", wrong: true, say: "Lo switch non apre la trama.", fix: { answer: 2, options: [["Ha letto la porta 443", "Quella è ancora più dentro."], ["Ha letto 192.168.40.21", "Un IP anche quello. Lo switch gli IP non li guarda."], ["Ha letto `00:00:5E:00:53:01`", "Il MAC di destinazione, e la sua tabella."]] } },
        { text: "Dentro c'è un segmento TCP, per un server HTTPS.", say: "Protocollo 6, porta 443." },
        { text: "Dopo il primo router questa trama non esisterà più. Il datagramma andrà avanti in una trama nuova.", say: "Un tratto, una trama." },
        { text: "Se la cassa avesse scritto alla stampante, 192.168.40.50, il MAC di destinazione **sarebbe stato lo stesso**.", wrong: true, say: "La stampante è vicina.", fix: { answer: 0, options: [["Sarebbe stato quello della stampante", "Stessa subnet: il prossimo vicino è lei."], ["Sarebbe stato FF:FF:FF:FF:FF:FF", "Così la domanda ARP. Il foglio va a una macchina precisa."], ["Non ci sarebbe stato nessun MAC", "Ogni trama ne ha due, anche fra vicini."]] } },
      ],
    },
    path: [
      { from: "6.7.2", quote: "Sulla trama c'è il prossimo vicino, sul datagramma la meta", text: "Sulla trama c'è il prossimo vicino, sul datagramma la meta." },
      { from: "inizio-b", quote: "Legge solo i MAC, gli IP non li guarda", text: "Lo switch legge solo i MAC." },
      { from: "case", text: "Accanto a ogni riga della cattura scrivi chi la legge: lo switch, il router, il sito." },
      { from: "so", text: "Per ogni spiegazione chiediti: quella macchina, quella riga, può vederla?" },
    ],
    solution: { text: `Sulla stessa trama ci sono due destinatari, il router e il sito, e tutti e due sono giusti: uno per il **prossimo tratto**, l'altro per **tutto il viaggio**.

La prova migliore è cambiare la meta. Con la stampante cambiano tutti e due, con un altro sito cambia solo l'IP: il MAC resta quello del router.` },
    traps: [
      { try: { on: { 4: true } }, shown: "Segnato il punto 5: «la trama arriva fino al sito».", say: "Fino al sito arriva il datagramma. La trama finisce al router, che ne fa un'altra adatta al tratto dopo." },
      { try: { on: { 1: true, 2: true, 5: true }, fix: { 1: 0, 2: 2, 5: 0 } }, shown: "«È la scheda dello switch.»", say: "Lo switch è trasparente: la cassa non sa nemmeno che c'è." },
    ],
    twin: {
      open: "Un attimo prima, la stessa cassa aveva spedito quest'altra trama.",
      ask: "Che cosa non regge?",
      work: {
        type: "spot", by: "Spiegazione dello stagista",
        parts: [
          { code: QUERY, text: "La ricevono tutte le macchine della rete del teatro.", say: "Sei coppie FF: per tutti." },
          { text: "Dentro c'è un **datagramma per 255.255.255.255**.", wrong: true, say: "Un datagramma qui non c'è.", fix: { answer: 0, options: [["Dentro c'è direttamente la domanda ARP", "ARP sta nella trama, senza un datagramma intorno."], ["Dentro c'è un datagramma per 192.168.40.1", "Per spedirlo servirebbe il MAC che si sta cercando."], ["Dentro c'è un segmento UDP", "Quello è DHCP. ARP non ha porte."]] } },
          { text: "Risponde solo chi ha 192.168.40.1, e risponde direttamente alla cassa.", say: "La domanda a tutti, la risposta a uno." },
          { text: "Se nessuno risponde, il router **la inoltra alla rete accanto**.", wrong: true, say: "ARP vale nella propria subnet.", fix: { answer: 2, options: [["La inoltra solo se la rete accanto è dello stesso proprietario", "Non dipende da chi è la rete."], ["La gira al DNS", "Il DNS non conosce i MAC."], ["Resta lì: un broadcast non esce dalla rete", "Se la meta fosse fuori, si chiederebbe il MAC del router."]] } },
        ],
      },
      solution: "La prima trama con un datagramma per il sito può partire solo dopo questa domanda. È il motivo per cui il primo pacchetto verso una macchina nuova ci mette un po' di più.",
    },
  },
  {
    id: "il-progetto", part: "Correggi", title: "Il progetto della sala nuova", minutes: 9, trains: ["6.6.1c", "6.6.1e", "6.6.2", "6.6.2c"],
    fresh: "La teoria spiega VLAN, strade multiple, SDN e code in quattro lezioni. Qui sono righe dello stesso progetto, e gli errori sembrano buon senso.",
    open: `Il provider del Teatro Aurora costruisce una sala nuova, con **100 rack** da 40 server. A Irene arriva il progetto da rileggere. Sopra i rack ci sono due livelli di switch: ogni TOR sale verso due di quelli sotto, e ognuno di loro verso quattro di quelli in cima.`,
    ask: `Trova i punti che non reggono, e correggili.`,
    work: {
      type: "spot", by: "Progetto della sala B, bozza",
      parts: [
        { text: "Se si rompe uno switch di secondo livello, i rack sotto restano collegati attraverso l'altro.", say: "È il motivo per cui ogni TOR ne ha due." },
        { text: "Mettiamo tutti i 4.000 server **in una VLAN sola**: così ARP trova subito chiunque.", wrong: true, say: "Lo trova, ma disturba tutti.", fix: { answer: 1, options: [["Una VLAN per ogni server", "Due macchine qualsiasi dovrebbero passare da un router per parlarsi."], ["VLAN da qualche centinaio di server", "Ogni domanda ARP interrompe solo il suo gruppo, invece di tutta la sala."], ["Una VLAN sola, ma senza ARP", "Senza ARP nessuno saprebbe quale MAC scrivere. A meno di avere un elenco al suo posto."]] } },
        { text: "Fra due switch di secondo livello ci sono quattro strade. Una copia fatta con una connessione sola **le userà tutte e quattro**.", wrong: true, say: "Con ECMP no.", fix: { answer: 0, options: [["Ne userà una: per usarne di più servono più connessioni", "L'hash di indirizzi e porte è sempre lo stesso, quindi anche la strada."], ["Ne userà una diversa per ogni pacchetto, a caso", "Il caso è un hash: stessa connessione, stesso risultato."], ["Ne userà due, una per andare e una per tornare", "Andata e ritorno possono dividersi, ma i dati della copia vanno in un verso solo."]] } },
        { text: "Le strade le calcola un controller centrale. Gli switch ricevono le tabelle, e smistano.", say: "Piano di controllo da una parte, piano dei dati dall'altra." },
        { text: "Se il controller si ferma, **si ferma tutta la sala** finché non riparte.", wrong: true, say: "Le tabelle restano negli switch.", fix: { answer: 2, options: [["Si ferma solo il traffico fra rack diversi", "Anche quello segue tabelle già scritte."], ["Gli switch si calcolano le strade da soli", "Sono semplici proprio perché quel lavoro non lo sanno più fare."], ["Il traffico continua, ma se si rompe un cavo nessuno trova una strada nuova", "Il danno è rimandato: finché niente cambia, le vecchie tabelle vanno bene."]] } },
        { text: "Negli switch mettiamo code piccole: un pacchetto non deve aspettare in fila più di quanto viaggia.", say: "Il viaggio dura microsecondi. Il prezzo è che si riempiono in un attimo." },
      ],
    },
    path: [
      { from: "6.6.1c", quote: "ogni domanda [ARP](#inizio-b) parte in broadcast, e la sentono tutti", text: "Ogni domanda ARP parte in broadcast, e la sentono tutti." },
      { from: "6.6.1e", quote: "i pacchetti di una stessa connessione prendono sempre la stessa strada", text: "Con ECMP i pacchetti di una stessa connessione prendono sempre la stessa strada." },
      { from: "6.6.2", quote: "resta a switch semplici ed economici", text: "Smistare resta agli switch. Decidere le strade passa a un programma." },
      { from: "case", text: "Per ogni promessa immagina il momento brutto: quattromila macchine che gridano, una copia sola, un controller fermo." },
      { from: "so", text: "In quel momento, chi ha già in mano quello che gli serve per continuare? E chi deve chiedere a qualcuno?" },
    ],
    solution: { text: `I tre errori hanno la stessa radice: trattano la rete come **un oggetto solo**. Una VLAN per tutti, una connessione che si divide da sé, un cervello senza il quale non si muove niente.

Una rete così grande funziona perché è divisa: gruppi piccoli per gridare, flussi separati per le strade, tabelle già scritte in ogni switch.` },
    traps: [
      { try: { on: { 5: true } }, shown: "Segnato l'ultimo punto: «più memoria è sempre meglio».", say: "Un pacchetto in coda sta fermo. Con una coda lunga se ne perdono meno, ma aspettano tutti di più." },
      { try: { on: { 1: true, 2: true, 4: true }, fix: { 1: 1, 2: 1, 4: 2 } }, shown: "«Una strada diversa per ogni pacchetto.»", say: "Certi progetti lo fanno, e poi devono rimettere in ordine i pacchetti. ECMP lavora per connessione." },
    ],
  },
];
