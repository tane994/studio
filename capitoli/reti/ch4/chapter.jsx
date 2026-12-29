// Capitolo 4, Network Layer: Data Plane. Le sezioni stanno una per file, nell'ordine del libro.
import * as a from "./p41.jsx";
import * as b from "./p432a.jsx";
import * as c from "./p432b.jsx";
import * as d from "./p433.jsx";
import * as e from "./p434.jsx";

const PARTS = [a, b, c, d, e];
export const META = {
  id: "kurose-4", lang: "it", book: "Reti di calcolatori, capitolo 4", title: "IP e gli indirizzi",
  search: "Tutorial interattivo sul capitolo 4 di Computer Networking: A Top-Down Approach: il datagramma IPv4, gli indirizzi, DHCP, NAT e IPv6.",
  credit: "Segue la sezione 4.3 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Testi e disegni sono originali. Coste e confini: Natural Earth.",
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
      { text: "L'instradamento scrive le tabelle, l'inoltro le legge. Sulla busta c'è sempre la destinazione finale.", to: "inizio" },
      { text: "L'header IPv4 è di 20 byte. Con TCP dentro fanno 40, a ogni datagramma.", to: "4.3.1" },
      { text: "Ogni router toglie 1 al TTL e riscrive il checksum. A zero il datagramma si butta: gli anelli non durano per sempre.", to: "4.3.1b" },
      { text: "L'indirizzo è dell'interfaccia, non della macchina. Un router ne ha uno per ogni cavo.", to: "4.3.2" },
      { text: "Una subnet è un'isola: le interfacce che si raggiungono senza passare da un router.", to: "4.3.2" },
      { text: "a.b.c.d/x: fuori si guardano i primi x bit, dentro gli altri. Ogni bit in meno raddoppia il blocco.", to: "4.3.2b" },
      { text: "Blocchi vicini si annunciano insieme. Se corrispondono più righe, vince il prefisso più lungo.", to: "4.3.2c" },
      { text: "Gli indirizzi scendono a cascata: ICANN, registro regionale, provider, azienda.", to: "4.3.2d" },
      { text: "DHCP: discover, offer, request, ACK. L'indirizzo è un prestito, e cambia se cambi subnet.", to: "4.3.2e" },
      { text: "Il NAT nasconde una casa dietro un indirizzo solo, riscrivendo indirizzo e porta. Chi chiama da fuori non entra.", to: "4.3.3" },
      { text: "Il firewall legge la busta, l'IDS guarda dentro. L'IDS avvisa, l'IPS blocca.", to: "4.3.3b" },
      { text: "Gli indirizzi IPv4 centrali sono finiti nel febbraio 2011. Il NAT ha fatto guadagnare tempo.", to: "4.3.4" },
      { text: "IPv6 ha indirizzi da 128 bit e un header fisso di 40 byte: niente checksum, niente frammenti nei router.", to: "4.3.4b" },
      { text: "Con il tunneling un datagramma IPv6 attraversa una rete IPv4 chiuso dentro un altro datagramma.", to: "4.3.4c" },
      { text: "Cambiare il livello di rete è rifare le fondamenta: per questo ci vogliono decenni.", to: "4.3.4c" },
    ],
    challenge: {
      q: "Metti in rete un'app nuova su AWS: una VPC 172.17.0.0/16, un database in una subnet, l'API in un'altra. Succedono tre cose. Dal tuo container Docker sul portatile, collegato in VPN, il database non si raggiunge. Un cliente grande si lamenta che i suoi 300 impiegati ricevono di continuo errori 429, «troppe richieste». E la VPN apre la connessione, ma si blocca appena una risposta è grande. Che cosa c'è sotto, in ognuno dei tre casi?",
      hint: "4.3.2b",
      solution: `1. **Il database che non risponde.** 172.17.0.0/16 è anche il blocco che Docker usa di solito per la sua rete interna. Per il container, un indirizzo della VPC sembra [della sua stessa subnet](#4.3.2), quindi il datagramma non esce mai verso la VPN. Due reti con gli stessi indirizzi [non si possono collegare](#4.3.2b): scegli per la VPC un blocco che nessun altro usa.
2. **I 429.** I 300 impiegati escono da [un NAT solo](#4.3.3), e la tua API vede un unico indirizzo che fa 300 volte le richieste di una persona. Conta per utente o per chiave, non per IP.
3. **La VPN che si blocca.** La VPN è un [tunnel](#4.3.4c): mette ogni datagramma dentro un altro, e per i dati resta meno posto. I datagrammi grandi non ci stanno più, e se gli [avvisi ICMP](#4.3.1) sono bloccati da un firewall il mittente non lo scopre. Fai passare quei messaggi, oppure abbassa la dimensione massima sull'interfaccia della VPN.`,
    },
    leftOut: [
      "**4.1** e **4.2**, il livello di rete in generale e come è fatto un router dentro: sezioni che avevi escluso. Le quattro idee che servivano sono in apertura, e il prefisso più lungo è spiegato dove serve.",
      "**4.4** Inoltro generalizzato e SDN, **4.5** Middlebox, e il riassunto **4.6**.",
      "Gli esercizi, i laboratori Wireshark e l'intervista di fine capitolo.",
      "Se un giorno vuoi recuperarne una, per chi progetta sistemi la più utile è la 4.5: parla di NAT, firewall e load balancer come pezzi della rete, e di che cosa ci si guadagna e ci si perde.",
    ],
  },
];
