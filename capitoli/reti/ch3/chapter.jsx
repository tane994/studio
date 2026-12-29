// Capitolo 3, Transport Layer. Le sezioni stanno una per file, nell'ordine del libro.
import * as a from "./p31.jsx";
import * as b from "./p33.jsx";
import * as c from "./p35a.jsx";
import * as d from "./p35b.jsx";
import * as e from "./p38.jsx";

const PARTS = [a, b, c, d, e];
export const META = {
  id: "kurose-3", lang: "it", book: "Reti di calcolatori, capitolo 3", title: "Il livello di trasporto",
  search: "Tutorial interattivo sul capitolo 3 di Computer Networking: A Top-Down Approach: il livello di trasporto, UDP, TCP e QUIC.",
  credit: "Segue le sezioni 3.1, 3.3, 3.5 e 3.8 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Testi e disegni sono originali. Coste e confini: Natural Earth.",
  series: [],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = PARTS.map((p) => p.style || "").join("\n");
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in quindici frasi, nell'ordine del libro",
    items: [
      { text: "La rete porta i datagrammi da un host all'altro. Il trasporto porta i messaggi da un processo all'altro, e lavora solo negli host.", to: "3.1" },
      { text: "IP non promette niente. Il trasporto può aggiungere affidabilità, ma non tempi o banda che la rete non garantisce.", to: "3.1.1" },
      { text: "Un socket UDP si trova con due numeri, una connessione TCP con quattro.", to: "3.1.2" },
      { text: "UDP aggiunge a IP solo le porte e un checksum. Si sceglie per decidere i tempi da soli, e per non avere connessioni.", to: "3.3" },
      { text: "Il checksum scopre quasi tutti gli errori, ma non ne ripara nessuno.", to: "3.3.2" },
      { text: "Una connessione TCP esiste solo nella memoria dei due host: buffer e variabili.", to: "3.5.1" },
      { text: "I numeri di sequenza contano i byte. Il riscontro è il numero del prossimo byte che si aspetta.", to: "3.5.2b" },
      { text: "Il timeout è la stima dell'RTT più quattro volte la sua variabilità.", to: "3.5.3" },
      { text: "TCP ha un timer solo, e quando scade rispedisce un segmento solo: il più vecchio.", to: "3.5.4" },
      { text: "A ogni timeout l'attesa raddoppia. Con tre ACK duplicati non si aspetta nemmeno il timer.", to: "3.5.4b" },
      { text: "Chi riceve dice quanto posto ha, chi spedisce non lo supera. È controllo di flusso, non di congestione.", to: "3.5.5" },
      { text: "Tre segmenti per aprire, quattro per chiudere. Chi chiude per primo aspetta in TIME_WAIT.", to: "3.5.6" },
      { text: "SYNACK vuol dire aperta, RST chiusa, il silenzio di solito firewall. I SYN cookies fermano un SYN flood perché non ricordano niente.", to: "3.5.6b" },
      { text: "Di TCP ce ne sono tanti. Hanno in comune il formato del segmento e il dovere di dividersi la rete.", to: "3.8" },
      { text: "QUIC rifà TCP e TLS sopra UDP: un handshake solo, stream indipendenti, una connessione che ti segue.", to: "3.8b" },
    ],
    challenge: {
      q: "Il tuo backend sta a Milano e chiama un'API in Virginia, aprendo una connessione nuova ogni volta. Vedi tre cose strane. Qualche chiamata dura un secondo esatto più delle altre. Qualcuna fallisce subito con ECONNREFUSED. Qualcuna resta appesa a lungo e finisce in ETIMEDOUT. Che cosa succede in ognuno dei tre casi, e che cosa cambieresti?",
      hint: "3.5.3",
      solution: `1. **Un secondo in più.** Si è perso il SYN. La connessione è nuova, quindi non c'è ancora nessuna misura dell'RTT, e il timeout di partenza è [1 secondo](#3.5.3). Scaduto quello, il SYN riparte e tutto funziona.
2. **ECONNREFUSED.** È un [RST](#3.5.6b): la macchina c'è, ma in quel momento nessuno ascolta sulla porta. Forse il servizio si sta riavviando. Ha senso riprovare dopo poco.
3. **ETIMEDOUT.** È [silenzio](#3.5.6b): i SYN spariscono, per un firewall o un guasto lungo la strada. Il sistema operativo insiste [raddoppiando l'attesa](#3.5.4b) ogni volta, e può andare avanti per decine di secondi.

**Che cosa cambiare.** Prima di tutto tieni un gruppo di connessioni già aperte e riusale: risparmi un giro di circa 100 ms a ogni chiamata, molti SYN che si possono perdere, e le porte bloccate in [TIME_WAIT](#3.5.6). Poi metti un timeout tuo, più corto di quello del sistema. Infine riprova con un'attesa che raddoppia e un po' di caso, e solo per le chiamate che si possono ripetere senza danni.`,
    },
    leftOut: [
      "**3.2** Multiplexing e demultiplexing, **3.4** Principi del trasferimento affidabile, **3.6** e **3.7** Controllo di congestione: sezioni che avevi escluso. Il minimo che serviva per seguire le altre è spiegato dove serve.",
      "**3.9** e gli esercizi, i laboratori Wireshark e i riferimenti di fine capitolo.",
      "Se un giorno vuoi recuperarne una, la più utile per chi progetta sistemi è la 3.7.",
    ],
  },
];
