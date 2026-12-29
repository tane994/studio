// Capitolo 2, Application Layer. Le sezioni stanno una per file, nell'ordine del libro.
import * as a from "./p21.jsx";
import * as b from "./p22.jsx";
import * as d from "./p24.jsx";
import * as f from "./p26.jsx";

const PARTS = [a, b, d, f];
export const META = {
  id: "kurose-2",
  lang: "it",
  book: "Reti di calcolatori, capitolo 2",
  title: "Il livello applicativo",
  search: "Tutorial interattivo sul capitolo 2 di Computer Networking: A Top-Down Approach: principi, Web e HTTP, DNS, streaming video e CDN.",
  credit: "Segue le sezioni 2.1, 2.2, 2.4 e 2.6 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Testi e disegni sono originali. Coste e confini: Natural Earth.",
  series: [],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = PARTS.map((p) => p.style || "").join("\n");
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in quattordici frasi, nell'ordine del libro",
    items: [
      { text: "Le applicazioni girano solo sugli host. In mezzo si inoltrano pacchetti.", to: "2.1" },
      { text: "Client-server ha la capacità che compri; nel P2P cresce con gli utenti.", to: "2.1.1" },
      { text: "Comunicano i processi, attraverso i socket. Per trovarne uno servono indirizzo IP e numero di porta.", to: "2.1.2" },
      { text: "TCP garantisce che tutto arrivi e in ordine, UDP niente. TLS aggiunge la sicurezza. Banda e ritardo non li garantisce nessuno.", to: "2.1.4" },
      { text: "Una pagina è fatta di oggetti, e ogni oggetto è una richiesta HTTP. Il server non ricorda le precedenti.", to: "2.2.1" },
      { text: "Un oggetto su una connessione nuova costa 2 RTT più la trasmissione. Tenere aperta la connessione ne risparmia uno ogni volta.", to: "2.2.2" },
      { text: "I cookie danno memoria a un protocollo che non ne ha: un numero nel browser, i dati nel database.", to: "2.2.4" },
      { text: "Una cache con hit rate 0,4 batte un collegamento sette volte più veloce. Il GET condizionale dice se la copia è ancora buona.", to: "2.2.5" },
      { text: "HTTP/2 alterna i frame su una connessione sola: le cose piccole non aspettano più quelle grandi.", to: "2.2.6" },
      { text: "Il DNS è un database distribuito in tre livelli: root, TLD, autoritativi. Quasi sempre risponde una cache.", to: "2.4.2" },
      { text: "A, NS, CNAME, MX: quattro tipi di record, ognuno con un TTL che dice quanto può durare una copia.", to: "2.4.3" },
      { text: "Un video si vede bene se il throughput medio è almeno pari al bitrate. Con DASH è il client a scegliere la qualità, pezzo per pezzo.", to: "2.6.2" },
      { text: "Una CDN mette le copie vicino agli utenti, e usa il DNS per mandarli alla sede giusta.", to: "2.6.3" },
      { text: "Netflix copia in anticipo perché sa che cosa si guarderà. YouTube copia a richiesta perché non lo può sapere.", to: "2.6.4" },
    ],
    challenge: {
      q: "Il tuo sito sta in Virginia. Un'utente a Milano lo apre per la prima volta, e aspetta due secondi prima di vedere qualcosa. Senza spostare il server, elenca in ordine quello che succede e che cosa puoi accorciare.",
      hint: "2.2.2",
      solution: `1. **DNS** ([2.4.2](#2.4.2b)). Il nome diventa un indirizzo. Con le cache vuote sono 8 messaggi, e uno di quei viaggi arriva fino al tuo server autoritativo. Un TTL ragionevole lo fa pagare a pochi.
2. **Connessione TCP** ([2.2.2](#2.2.2)). 1 RTT, cioè circa 100 ms, prima di poter chiedere qualcosa. Con HTTPS ne serve almeno un altro.
3. **Il file HTML**. 1 RTT, più il tempo che ci mette il tuo backend.
4. **Tutti gli altri oggetti**. È la parte che pesa di più se ognuno apre una connessione o aspetta in fila: connessioni persistenti e [HTTP/2](#2.2.6) riducono i giri a uno o due.
5. **La trasmissione dei byte**. Si accorcia mandando meno roba, e la volta dopo con la cache del browser e il [GET condizionale](#2.2.5b).

La mossa che le tocca quasi tutte è una [CDN](#2.6.3): l'RTT dei passi 2, 3 e 4 diventa quello verso Milano, pochi millisecondi. In Virginia ci va solo quello che la CDN non ha.`,
    },
    leftOut: ["**2.3** Posta elettronica, **2.5** Distribuzione di file peer-to-peer, **2.7** Programmazione dei socket: sezioni che avevi escluso.", "**2.8** e gli esercizi, i laboratori Wireshark e i riferimenti di fine capitolo."],
  },
];
