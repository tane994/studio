// Correggi: la lettura di un header, e una nota su IPv6
const HEAD = "              prima dopo\nversione      4     4\nlungh. header 5     5\nlungh. totale 1500  1500\nTTL           64    63\nprotocollo    17    17\nchecksum      b1e6  b2e6\ndest. 198.51.100.7, uguale";
const HEAD2 = "versione       4\nlungh. header  6\nlungh. totale  124\nTTL            1\nprotocollo     6\ndestinazione   203.0.113.40";
export const exercises = [
  {
    id: "due-letture", part: "Correggi", title: "Lo stesso pacchetto, due volte", minutes: 9, trains: ["4.3.1", "4.3.1b"],
    fresh: "La teoria spiega i campi uno per volta. Qui lo stesso datagramma è fotografato prima e dopo un router, e bisogna dire quali differenze sono normali.",
    open: `Carla cattura un datagramma mentre esce dalla spiaggia, e **lo stesso** un attimo dopo, oltre il primo router. Nel mezzo non c'è un NAT. Un tirocinante mette a confronto le due colonne, prima e dopo il router, e scrive le sue conclusioni.`,
    ask: `Segna le conclusioni sbagliate, e scegli quella giusta.`,
    work: {
      type: "spot", by: "Appunti del tirocinante",
      parts: [
        { code: HEAD, text: "Lunghezza dell'header 5: sono 20 byte, quindi nessuna opzione.", say: "Il campo conta righe da 4 byte, e cinque righe sono la parte fissa." },
        { text: "Protocollo 17: dentro c'è **un segmento TCP**.", wrong: true, say: "17 non è TCP.", fix: { answer: 1, options: [["Dentro c'è un altro datagramma IP", "Quello sarebbe 41, e solo per un IPv6 nel tunnel."], ["Dentro c'è un segmento UDP", "6 è TCP, 17 è UDP."], ["Il 17 è la porta di destinazione", "La porta sta più dentro, nell'header del trasporto. Questo numero dice quale trasporto."]] } },
        { text: "Tolti l'header di IP e quello del trasporto, restano 1.472 byte di dati.", say: "1.500 meno 20 di IP, meno 8 di UDP." },
        { text: "Il checksum è cambiato: **il pacchetto si è rovinato nel router**.", wrong: true, say: "Doveva cambiare.", fix: { answer: 0, options: [["Il router l'ha ricalcolato, perché ha cambiato il TTL", "Un header diverso ha un checksum diverso. Se fosse rimasto uguale, sarebbe sbagliato."], ["Il router l'ha ricalcolato, perché ha letto i dati", "I dati non li ha letti. E questo checksum copre solo l'header."], ["Sì, e il prossimo router lo correggerà", "Un checksum non corregge. Il prossimo router lo controlla, e se non torna butta il datagramma."]] } },
        { text: "La destinazione è uguale nelle due colonne: **il router ha dimenticato di scriverci la prossima tappa**.", wrong: true, say: "Sulla busta c'è la meta, non la tappa.", fix: { answer: 2, options: [["La scriverà il prossimo router", "Nessuno la scrive mai sulla busta."], ["È uguale perché i due router sono vicini", "Resta uguale anche dopo dieci router."], ["È giusto così: la destinazione è quella finale per tutto il viaggio", "La prossima tappa ogni router la trova nella sua tabella."]] } },
        { text: "Da qui può attraversare al massimo altri 62 router.", say: "Il sessantatreesimo toglierebbe l'ultimo punto, e lo butterebbe." },
      ],
    },
    path: [
      { from: "4.3.1b", quote: "**6** vuol dire TCP, **17** UDP", text: "Nel campo protocollo, 6 vuol dire TCP e 17 UDP." },
      { from: "4.3.1b", quote: "Il router ha appena cambiato il TTL", text: "Ogni router cambia il TTL, e quindi deve riscrivere il checksum." },
      { from: "4.3.1b", quote: "Sulla busta c'è scritta la meta, mai la prossima tappa", text: "Sulla busta c'è scritta la meta, mai la prossima tappa." },
      { from: "case", text: "Confronta le due colonne riga per riga. Sono cambiate solo due cose. Sono legate fra loro?" },
      { from: "so", text: "Per ogni conclusione chiediti: quel campo lo deve cambiare il router, o lo deve lasciare stare?" },
    ],
    solution: { text: `Dopo un router onesto cambiano **due campi**: il TTL e il checksum che lo comprende. Se vedi cambiare un indirizzo o una porta, in mezzo c'è un NAT. Se cambia la lunghezza, qualcuno ha aggiunto una busta o ha diviso il datagramma.

È il modo più rapido di capire che cosa fa una macchina sconosciuta sulla strada: catturare prima, catturare dopo, guardare le differenze.` },
    traps: [
      { try: { on: { 5: true } }, shown: "Segnato l'ultimo punto: «63 punti, 63 router».", say: "Il sessantatreesimo toglie 1, arriva a zero e deve buttarlo. Ne attraversa uno in meno." },
      { try: { on: { 1: true, 3: true, 4: true }, fix: { 1: 1, 3: 1, 4: 2 } }, shown: "«Ricalcolato, perché ha letto i dati.»", say: "Il checksum di IP protegge solo l'header. Dei dati si occupa quello di UDP o di TCP." },
    ],
    twin: {
      open: "Un altro datagramma, catturato una volta sola, appena prima di un router. La destinazione è due router più in là.",
      ask: "Quali conclusioni non reggono?",
      work: {
        type: "spot", by: "Appunti del tirocinante",
        parts: [
          { code: HEAD2, text: "L'header è di 24 byte: ci sono 4 byte di opzioni.", say: "Sei righe da 4, una più del solito." },
          { text: "La destinazione 203.0.113.40 resterà scritta così fino all'arrivo, a meno di un NAT.", say: "La meta non cambia lungo la strada. Solo un NAT la riscrive." },
          { text: "Protocollo 6: è un datagramma **IPv6**.", wrong: true, say: "La versione sta in un altro campo, e dice 4.", fix: { answer: 0, options: [["Porta un segmento TCP", "Nel campo protocollo 6 è TCP."], ["Porta sei segmenti", "È un codice, non una quantità."], ["Ha ancora sei router da attraversare", "Quello lo dice il TTL."]] } },
          { text: "I dati dell'applicazione sono **84 byte**: 124 meno i soliti 40.", wrong: true, say: "Qui l'header di IP non è quello solito.", fix: { answer: 2, options: [["Sono 100 byte", "Hai tolto solo l'header di IP. Dentro c'è anche quello di TCP."], ["Sono 118 byte", "La lunghezza dell'header si conta in righe da 4 byte: 6 vuol dire 24."], ["Sono 80 byte", "124 meno 24 di IP, meno 20 di TCP."]] } },
          { text: "La casella della versione dice 4: gli indirizzi sono di 32 bit.", say: "La versione sta per prima proprio perché decide come leggere il resto." },
          { text: "Il prossimo router lo inoltra con **TTL 0**, e l'altro lo consegna.", wrong: true, say: "A zero ci si ferma.", fix: { answer: 1, options: [["Lo inoltra, e lo butta quello dopo", "Lo zero si raggiunge già qui."], ["Lo butta, e di solito avvisa il mittente", "Toglie 1, trova 0. È lo stesso messaggio su cui vive traceroute."], ["Rimette il TTL a 64 e lo inoltra", "Nessun router ricarica il TTL: un anello non finirebbe mai."]] } },
        ],
      },
      solution: "Due volte lo stesso tranello: il numero 6 è una versione, un protocollo e una lunghezza, a seconda della casella. In un header conta la posizione.",
    },
  },
  {
    id: "nota-ipv6", part: "Correggi", title: "La nota sul passaggio a IPv6", minutes: 9, trains: ["4.3.4b", "4.3.4c", "4.3.4"],
    fresh: "La teoria racconta IPv6 dalla parte di chi lo ha progettato. Qui qualcuno deve accenderlo in un campeggio, e una nota mescola cose vere e scorciatoie.",
    open: `Il provider offre finalmente **IPv6** anche al Campeggio Riva. Il titolare ne ha parlato con tre persone diverse, e adesso scrive una nota per i soci: che cosa cambia, che cosa si compra, che cosa si spegne. Prima di mandarla chiede a te di rileggerla.`,
    ask: `Trova i punti che non reggono, e correggili.`,
    work: {
      type: "spot", by: "Nota ai soci, bozza",
      parts: [
        { text: "Gli indirizzi passano da 32 a 128 bit: ne avremo **quattro volte tanti**.", wrong: true, say: "Quattro volte i bit, non gli indirizzi.", fix: { answer: 2, options: [["Ne avremo 96 volte tanti", "96 sono i bit in più. Ognuno di loro raddoppia."], ["Ne avremo il doppio", "Il doppio si avrebbe con un bit solo in più."], ["Ne avremo 2⁹⁶ volte tanti", "Ogni bit in più raddoppia, e i bit in più sono novantasei."]] } },
        { text: "L'header pesa il doppio, 40 byte invece di 20. I router però lavorano meno: è sempre lungo uguale, e non c'è un checksum da rifare.", say: "Più grande e più semplice." },
        { text: "Se un datagramma è troppo grande per il cavo verso il lago, **il nostro router lo divide in due**.", wrong: true, say: "Con IPv6 i router non dividono più.", fix: { answer: 1, options: [["Lo divide, ma solo se il mittente lo permette", "In IPv6 un router non divide mai, nemmeno su richiesta."], ["Lo butta, e avvisa chi l'ha spedito di farli più piccoli", "Il lavoro si è spostato ai due computer interessati."], ["Lo tiene in coda finché il cavo si libera", "Il cavo non è occupato, è stretto. Aspettando non cambia."]] } },
        { text: "Al sito aggiungiamo un record AAAA e lasciamo il record A. Chi ha solo IPv4 continua a trovarci.", say: "I due protocolli accesi insieme: è il dual stack." },
        { text: "A fine stagione **spegniamo IPv4**: ormai tutti i clienti hanno IPv6.", wrong: true, say: "Tutti no.", fix: { answer: 0, options: [["Lo teniamo acceso: circa metà dei visitatori arriva ancora con IPv4", "La metà superata nel 2026 è una media. In certi Paesi si è molto più indietro."], ["Lo spegniamo, e chi ha IPv4 passerà da solo a IPv6", "Un apparecchio che conosce solo IPv4 davanti a IPv6 non sa che cosa farsene."], ["Lo spegniamo quando il NAT non serve più", "Il NAT riguarda i nostri indirizzi. Qui il problema sono quelli degli altri."]] } },
        { text: "`2001:db8:40::5` e `2001:db8:40:0:0:0:0:5` sono lo stesso indirizzo, scritto in due modi.", say: "I due punti doppi stanno per i quattro gruppi a zero." },
      ],
    },
    path: [
      { from: "4.3.4b", quote: "Ogni bit in più li **raddoppia**", text: "Ogni bit in più raddoppia gli indirizzi." },
      { from: "4.3.4b", quote: "Un router IPv6 non divide mai un datagramma", text: "Un router IPv6 non divide mai un datagramma." },
      { from: "4.3.4c", quote: "Uno già installato, che conosce solo IPv4", text: "Un sistema che conosce solo IPv4, davanti a un datagramma IPv6, non sa che cosa farsene." },
      { from: "case", text: "In ogni punto cerca chi deve fare il lavoro: il router, chi spedisce, o i clienti a casa loro?" },
      { from: "so", text: "Per la data di fine stagione: quanti sono quelli che resterebbero fuori, e chi può cambiarlo?" },
    ],
    solution: { text: `Accendere IPv6 è facile, spegnere IPv4 no, perché la seconda decisione non è tua: dipende da tutti quelli che devono raggiungerti.

Il punto sul router è quello che torna nei guasti veri. Con IPv6 il router **avvisa**: se un firewall butta quegli avvisi, il mittente non saprà mai perché i datagrammi grandi spariscono.` },
    traps: [
      { try: { on: { 5: true } }, shown: "Segnato l'ultimo punto: «ce n'è uno più corto».", say: "Una sola volta per indirizzo si può scrivere :: al posto di una fila di zeri. Quanti siano si ricava: otto gruppi in tutto, meno quelli scritti." },
      { try: { on: { 0: true, 2: true, 4: true }, fix: { 0: 0, 2: 1, 4: 0 } }, shown: "«96 volte tanti.»", say: "Con un bit in più sarebbero il doppio, con due il quadruplo. Con novantasei…" },
    ],
    twin: {
      open: "La seconda bozza la scrive il figlio, che ha appena provato la rete nuova.",
      ask: "E qui, che cosa non regge?",
      work: {
        type: "spot", by: "Nota ai soci, seconda bozza",
        parts: [
          { text: "La stampante avrà l'indirizzo `2001:db8::7::1`.", wrong: true, say: "I due punti doppi compaiono due volte.", fix: { answer: 0, options: [["`2001:db8::7:0:0:1`: la scorciatoia si usa una volta sola", "Con due scorciatoie non si saprebbe quanti zeri mettere in ognuna."], ["`2001:db8:7:1`: gli zeri si possono togliere tutti", "Così i gruppi sono quattro, e non si sa dove siano gli altri."], ["`2001.db8.7.1`", "I punti sono di IPv4. In IPv6 i gruppi si separano con i due punti."]] } },
          { text: "Next header 17 vuol dire che dentro c'è UDP, come in IPv4.", say: "Il campo ha cambiato nome, i numeri no." },
          { text: "Hop limit 30: il datagramma **scade dopo 30 secondi**.", wrong: true, say: "È il vecchio TTL, e conta i router.", fix: { answer: 2, options: [["Scade dopo 30 millisecondi", "Non misura il tempo, in nessuna unità."], ["Può essere diviso al massimo in 30 pezzi", "I pezzi non c'entrano."], ["Al trentesimo router viene buttato", "Ognuno toglie 1."]] } },
          { text: "Il router del tunnel manda datagrammi IPv6 dentro buste IPv4. Per questo in quel tratto ci stanno **meno dati**.", say: "Venti byte li prende la busta in più." },
        ],
      },
      solution: "TTL, hop limit, protocollo, next header: in IPv6 molti campi hanno solo cambiato targhetta.",
    },
  },
];
