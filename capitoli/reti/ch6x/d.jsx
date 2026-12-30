// Difendi: un blocco sbagliato, e la domanda da colloquio
export const exercises = [
  {
    id: "indirizzo-bloccato", part: "Difendi", title: "Il cliente con mille richieste", minutes: 8, trains: ["6.6.1b"],
    fresh: "La teoria dice in una riga quale indirizzo compare nei log. Qui qualcuno non lo sa, ha bloccato quell'indirizzo, e bisogna spiegargli che cosa ha fatto.",
    open: `Alle 21 il sito del Teatro Aurora sparisce, **per tutti**. Lo stagista racconta: «Nei log del server ho visto un indirizzo che faceva mille richieste al minuto, 10.0.0.7. Era un attacco, e **l'ho bloccato**». Davanti ai server c'è un load balancer di livello 7.`,
    ask: `Spiegagli chi era 10.0.0.7, perché è sparito il sito, e come doveva cercare il cliente vero.`,
    work: {
      type: "why",
      model: "10.0.0.7 è il load balancer. A livello 7 fa da proxy: chiude la connessione con il cliente, e ne apre un'altra, sua, verso il server. Quindi per il server tutte le richieste arrivano da lui, quelle dei clienti buoni e quelle di chi attacca. Bloccandolo hai chiuso l'unica porta da cui entrava la gente. Mille richieste al minuto erano semplicemente tutti i visitatori della serata. L'indirizzo del cliente c'è, ma sta dentro la richiesta HTTP, nell'header X-Forwarded-For: vanno contate le richieste per quell'indirizzo. E il blocco conviene metterlo sul load balancer, che il cliente lo vede davvero.",
      points: [
        { say: "10.0.0.7 è il load balancer, non un cliente.", from: "6.6.1b" },
        { say: "A livello 7 ci sono due connessioni: una fra cliente e load balancer, una fra load balancer e server.", from: "6.6.1b" },
        { say: "Tutte le richieste arrivano da lì, quindi il blocco ha fermato tutti.", from: "6.6.1b" },
        { say: "L'indirizzo del cliente si legge nell'header X-Forwarded-For.", from: "6.6.1b" },
        { say: "Il blocco va messo sul load balancer, dove il cliente si vede direttamente.", from: "6.6.1b", bonus: true },
      ],
    },
    path: [
      { from: "6.6.1b", quote: "con una connessione TCP verso il cliente e un'altra verso il tuo server", text: "Un load balancer di livello 7 è un proxy: ha una connessione verso il cliente e un'altra verso il tuo server." },
      { from: "6.6.1b", quote: "i clienti **non parlano mai direttamente con gli host**", text: "I clienti non parlano mai direttamente con gli host." },
      { from: "case", text: "10.0.0.7 è un indirizzo privato. Può essere quello di un cliente che arriva da Internet?" },
      { from: "so", text: "Se tutte le richieste arrivano al server dalla stessa macchina, quante ne vedi con quell'indirizzo? E dove può essere scritto quello vero?" },
    ],
  },
  {
    id: "la-domanda", part: "Difendi", title: "La domanda del colloquio", minutes: 12, trains: ["6.7", "6.7.1", "6.7.2", "6.7.3", "6.7.4", "6.7.4b"],
    fresh: "La teoria risponde per Bob, con un cavo e senza cifratura, in ventiquattro passi. Qui bisogna farlo in due minuti, a voce, per una casa di oggi.",
    open: `Sei a un colloquio. «Sei a casa, con il **Wi-Fi** e un router del provider. Riaccendi il portatile, scrivi \`https://teatroaurora.it\` e premi Invio. **Che cosa succede?** Hai due minuti. Poi ti fermo e ti chiedo di approfondire un punto.»`,
    ask: `Rispondi come se parlassi. Non serve ogni passo: servono quelli senza cui il successivo non può partire.`,
    work: {
      type: "why",
      model: "Prima il portatile entra nella rete: si aggancia al Wi-Fi, e con DHCP riceve un indirizzo, il gateway e il server DNS. L'indirizzo è privato. Poi serve l'IP del sito, e lo chiede al DNS. Per spedire la domanda, e qualunque cosa vada fuori, deve consegnarla al router: con ARP ne trova il MAC. Il router di casa fa il NAT, mette il suo indirizzo pubblico al posto di quello del portatile, e si segna la porta per la risposta. Da lì i router si passano il datagramma leggendo l'IP, ognuno in una trama nuova. Le loro tabelle le riempiono OSPF dentro una rete e BGP fra una rete e l'altra. Arrivata la risposta del DNS, il browser apre una connessione TCP sulla porta 443, poi concorda la cifratura con TLS, e solo allora manda la GET. Il server risponde con la pagina. In tutto sono tre viaggi fino al sito più il DNS. Se riapro la pagina subito dopo ne resta uno.",
      points: [
        { say: "Entrare nella rete: DHCP dà indirizzo, gateway e DNS.", from: "6.7.1" },
        { say: "Trovare il vicino: ARP dà il MAC del router, il prossimo tratto.", from: "6.7.2" },
        { say: "Trovare la meta: il DNS dà l'indirizzo IP del sito.", from: "6.7.2" },
        { say: "Fare la strada: ogni router legge l'IP e la sua tabella, e chiude una trama nuova.", from: "6.7.3" },
        { say: "Parlare con il server: TCP, poi TLS, poi la richiesta HTTP e la risposta.", from: "6.7.4" },
        { say: "Il router di casa fa il NAT: Bob, nel libro, non lo aveva.", from: "6.7.4b", bonus: true },
        { say: "Il conto: tre viaggi fino al sito alla prima visita, uno alla seconda.", from: "6.7.4b", bonus: true },
      ],
    },
    path: [
      { from: "6.7.4b", quote: "parti da quattro parole, **indirizzo, vicino, nome, connessione**", text: "Parti da quattro parole: indirizzo, vicino, nome, connessione." },
      { from: "6.7.4b", quote: "Il **NAT**. Oggi una scuola avrebbe indirizzi privati", text: "Il racconto del libro salta il NAT, il Wi-Fi e la cifratura. In una casa di oggi ci sono tutti e tre." },
      { from: "case", text: "Il portatile è appena stato riacceso. Che cosa **non** sa ancora? Fai l'elenco: ogni cosa che manca è un passo." },
      { from: "so", text: "Metti l'elenco in ordine: che cosa serve per poter chiedere la prossima? Poi collega i pezzi con «per questo gli serve…»." },
    ],
  },
];
