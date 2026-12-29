// Capitolo 6, The Link Layer and LANs: sezioni 6.6 e 6.7. Una parte per file, nell'ordine del libro.
import * as a from "./p60.jsx";
import * as b from "./p61a.jsx";
import * as c from "./p61b.jsx";
import * as d from "./p62a.jsx";
import * as e from "./p62b.jsx";
import * as f from "./p62c.jsx";
import * as g from "./p67a.jsx";
import * as h from "./p67b.jsx";
import * as i from "./p67c.jsx";

const PARTS = [a, b, c, d, e, f, g, h, i];
export const META = {
  id: "kurose-6", lang: "it", book: "Reti di calcolatori, capitolo 6", title: "Data center, e il viaggio di una richiesta",
  search: "Tutorial interattivo sul capitolo 6 di Computer Networking: A Top-Down Approach: le reti dei data center e una giornata nella vita di una richiesta web.",
  credit: "Segue le sezioni 6.6 e 6.7 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Testi e disegni sono originali. Coste e confini: Natural Earth e U.S. Census Bureau.",
  series: [
    { title: "Capitolo 2: il livello applicativo", url: "https://claude.ai/artifact/Q45pr5xF7bYTveo47J61YB" },
    { title: "Capitolo 3: UDP, TCP e QUIC", url: "https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH" },
    { title: "Capitolo 4: IP e gli indirizzi", url: "https://claude.ai/artifact/8782f6rVu1igAeG1fqMwvH" },
    { title: "Capitolo 6: data center, e il viaggio di una richiesta" },
  ],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = PARTS.map((p) => p.style || "").join("\n");
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in quindici frasi, nell'ordine del libro",
    items: [
      { text: "Con l'IP si attraversa il mondo, con il MAC si arriva al prossimo vicino. Il datagramma resta lo stesso, la trama cambia a ogni tratto.", to: "inizio" },
      { text: "Lo switch impara da solo chi sta su quale porta. ARP trova il MAC di chi ha un certo IP, chiedendo a tutti.", to: "inizio-b" },
      { text: "Un data center è fatto di armadi di server, ognuno con il suo switch in cima. Il traffico fra server supera di molto quello verso Internet.", to: "6.6.1" },
      { text: "Il load balancer divide le richieste fra tanti server, e nasconde com'è fatta la rete dentro.", to: "6.6.1b" },
      { text: "In un albero di switch i cavi in alto sono di tutti: quaranta flussi su uno da 100 Gbps fanno 2,5 Gbps a testa.", to: "6.6.1d" },
      { text: "Tante strade parallele battono una strada larga: più capacità, e meno danni quando qualcosa si rompe.", to: "6.6.1e" },
      { text: "Migliaia di switch piccoli fanno il lavoro di uno enorme, e un programma solo decide le strade per tutti.", to: "6.6.2" },
      { text: "Una macchina virtuale può traslocare da accesa, se un elenco dice a quale switch è attaccata adesso.", to: "6.6.2b" },
      { text: "Molti che rispondono insieme a uno solo sono un incast: la coda trabocca, e si aspetta un timer pensato per Internet.", to: "6.6.2c" },
      { text: "Tre modi per non perdere pacchetti: avvisare prima, togliere un intermediario, far passare avanti chi ha poco da finire.", to: "6.6.2d" },
      { text: "Due copie in edifici vicini restano identiche al costo di meno di un millisecondo a scrittura.", to: "6.6.2e" },
      { text: "Quando ti colleghi, DHCP ti dà quattro cose: indirizzo, subnet, gateway e server DNS.", to: "6.7.1" },
      { text: "Prima di uscire servono due indirizzi: l'IP della meta, dal DNS, e il MAC del gateway, da ARP.", to: "6.7.2" },
      { text: "OSPF trova le strade dentro una rete, BGP quelle fra una rete e l'altra.", to: "6.7.3" },
      { text: "Handshake, richiesta, risposta. Ogni attesa costa un viaggio di andata e ritorno: conta quanti ne fai, e fin dove.", to: "6.7.4b" },
    ],
    challenge: {
      q: "La tua API gira in Kubernetes, in un data center in Virginia. Arrivano tre segnalazioni. Da quando la home fa 60 chiamate insieme allo stesso servizio interno, una richiesta su cento dura 200 millisecondi di troppo. Dopo ogni deploy, per qualche secondo, ci sono errori di connessione verso un servizio che è in piedi. E dal Giappone la prima apertura del sito dura mezzo secondo, mentre la seconda è veloce. Che cosa c'è sotto, in ognuno dei tre casi?",
      hint: "6.6.2c",
      solution: `1. **I 200 millisecondi.** Sono il timer minimo di TCP, e quel numero tondo è un indizio. Sessanta risposte arrivano insieme alla stessa porta, la coda [trabocca](#6.6.2c), e chi ha perso la sua aspetta. Tieni in volo dieci o venti chiamate alla volta, oppure fanne una sola che restituisce tutto.
2. **Gli errori dopo il deploy.** I pod nuovi hanno [indirizzi nuovi](#6.6.2b), e le connessioni aperte verso quelli vecchi muoiono con loro. Collegati al Service e non al singolo pod, e fai in modo che il client riapra la connessione e riprovi.
3. **Il Giappone.** Alla prima visita i viaggi fino al server [sono tre](#6.7.4b): TCP, TLS e la richiesta. Con un RTT di 150 ms fanno 450. Alla seconda la connessione è già aperta, e ne resta uno. Serve qualcuno che risponda da vicino, cioè una CDN. Un server più veloce non cambierebbe quasi niente.`,
    },
    leftOut: [
      "Le sezioni dalla **6.1** alla **6.5**, che avevi escluso: come si scoprono gli errori su un collegamento, come ci si divide un canale, com'è fatta di preciso una trama Ethernet, le VLAN e MPLS nei dettagli. Le idee che servivano sono in apertura.",
      "Il capitolo **5**, citato ai passi 14, 15 e 19. OSPF, BGP e SDN qui ci sono solo come idea. Se vuoi recuperarne una parte sola, per chi progetta sistemi la più utile è la 5.4, su BGP.",
      "Il riassunto **6.8**, gli esercizi, il laboratorio Wireshark e l'intervista di fine capitolo.",
    ],
  },
];
