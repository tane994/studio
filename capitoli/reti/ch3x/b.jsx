// Correggi: un preventivo, una cattura, una scheda tecnica
const CAP = "1  rifugio > valle  SYN       seq 8.200\n2  valle > rifugio  SYN,ACK   seq 41.000  ack 8.201\n3  rifugio > valle  ACK       seq 8.201   ack 41.001\n4  rifugio > valle  500 byte  seq 8.201   ack 41.001\n5  rifugio > valle  500 byte  seq 8.701   ack 41.001\n6  valle > rifugio  0 byte    seq 41.001  ack 9.201\n7  valle > rifugio  300 byte  seq 41.001  ack 9.201\n8  rifugio > valle  0 byte    seq 9.201   ack 41.301\n9  rifugio > valle  FIN       seq 9.201   ack 41.301";
const CAP2 = "21  rifugio > valle  1.000 byte  seq 5.000\n22  rifugio > valle  1.000 byte  seq 6.000\n23  rifugio > valle  1.000 byte  seq 7.000\n24  valle > rifugio  0 byte      ack 6.000\n25  valle > rifugio  0 byte      ack 6.000\n26  rifugio > valle  1.000 byte  seq 6.000\n27  valle > rifugio  0 byte      ack 8.000";
export const exercises = [
  {
    id: "il-consulente", part: "Correggi", title: "La proposta del consulente", minutes: 8, trains: ["3.1", "3.1.1", "3.1.2", "3.8"],
    fresh: "La teoria dice chi fa che cosa. Qui le stesse idee sono dentro una proposta commerciale: promesse, macchine da cambiare, soldi. Bisogna sentire quale promessa nessuno può mantenere.",
    open: `Il Rifugio Alba vuole migliorare il collegamento con la valle. Dal rifugio partono le foto della webcam e gli allarmi, dalla valle arrivano le pagine per gli ospiti. Un consulente manda una proposta.`,
    ask: `Segna i punti che non reggono, e scegli la versione giusta.`,
    work: {
      type: "spot", by: "Proposta di miglioramento, pagina 2",
      parts: [
        { text: "I router lungo la strada non vanno toccati. Di TCP non sanno niente: aprono la busta esterna e inoltrano.", say: "Il trasporto lavora solo nei due host." },
        { text: "Le foto dal rifugio salgono di velocità con una versione più moderna di TCP. La installiamo **sul server in valle**.", wrong: true, say: "Le foto le spedisce il rifugio, e la velocità la decide chi spedisce.", fix: { answer: 0, options: [["Va installata sul computer del rifugio", "È lui che accelera e frena mentre spedisce le foto. Il server in valle non se ne accorge."], ["Va installata sui router del ponte radio", "I router non guardano dentro la busta. Accelerare e frenare è lavoro degli host."], ["Va installata da tutte e due le parti, altrimenti non si capiscono", "Il formato del segmento è lo stesso per tutte le versioni: si capiscono comunque."]] } },
        { text: "Con TCP gli allarmi arrivano **sempre entro un secondo**.", wrong: true, say: "Affidabile vuol dire che arrivano, non quando.", fix: { answer: 1, options: [["Con UDP arrivano sempre entro un secondo", "UDP parte subito, ma se la rete è lenta o perde il messaggio non può farci niente."], ["Con TCP arrivano, ma nessuno può garantire entro quanto", "La rete sotto non dà nessun limite di tempo, e dai due estremi non lo si può aggiungere."], ["Entro un secondo, se si usa una versione moderna di TCP", "Una versione può essere più svelta in media. Un limite certo non lo dà nessuna."]] } },
        { text: "Webcam, allarmi e prenotazioni passano dallo stesso cavo. A dividerli all'arrivo pensa il numero di porta.", say: "È il demultiplexing: IP arriva al computer, la porta dice a quale programma." },
        { text: "Se la linea si riempie, la copia su TCP rallenta da sola. Il termometro su UDP continua come prima.", say: "Solo TCP ha il controllo di congestione." },
        { text: "Per le temperature paghiamo un supplemento al provider, così **IP ne garantisce la consegna**.", wrong: true, say: "IP fa del suo meglio, e non garantisce niente a nessuno.", fix: { answer: 2, options: [["IP garantisce la consegna, ma non l'ordine", "Nessuna delle due. Best-effort vuol dire questo."], ["La garantisce UDP, che aggiunge il checksum", "Il checksum scopre un dato rovinato. Non riporta quelli persi."], ["Se serve la garanzia, va costruita nei due host: con TCP, o nel programma", "Conferme e ritrasmissioni si fanno agli estremi. La rete sotto resta quella che è."]] } },
      ],
    },
    path: [
      { from: "3.1", quote: "TCP e UDP stanno **negli host e non nei router**", text: "TCP e UDP stanno negli host e non nei router." },
      { from: "3.1.1", quote: "molti suoi limiti sono i limiti della rete che ha sotto", text: "Molti limiti del trasporto sono i limiti della rete che ha sotto. Alcuni si correggono dai due estremi, altri no." },
      { from: "3.8", quote: "A decidere la velocità è chi spedisce", text: "A decidere la velocità è chi spedisce." },
      { from: "case", text: "Per ogni promessa chiediti chi dovrebbe mantenerla: un router, il server in valle, il computer del rifugio?" },
      { from: "so", text: "Quella macchina ha davvero in mano la cosa che le si chiede? Attento anche al verso: chi spedisce le foto?" },
    ],
    solution: { text: `Le perdite si aggiustano dai due estremi, il **tempo** no. Chi promette un tempo massimo su Internet promette una cosa che la rete non gli ha dato.

L'errore sul verso è il più facile da non vedere. «Il server» di solito è chi spedisce di più, e viene naturale intervenire lì. Con una webcam che carica foto è il contrario.` },
    traps: [
      { try: { on: { 0: true } }, shown: "Segnato il punto 1: «anche i router vanno aggiornati».", say: "Se servisse aggiornare i router, nessuna versione nuova di TCP sarebbe mai partita." },
      { try: { on: { 1: true, 2: true, 5: true }, fix: { 1: 2, 2: 1, 5: 2 } }, shown: "«Da tutte e due le parti.»", say: "Il server in valle riceve e conferma: per quello va bene la versione che ha." },
    ],
  },
  {
    id: "la-cattura", part: "Correggi", title: "Nove righe di cattura", minutes: 10, trains: ["3.5.2b", "3.5.2", "3.5.6", "3.5.4"],
    fresh: "La teoria segue una lettera sola, con i numeri già spiegati. Qui la conversazione è completa, i numeri non partono da zero, e chi la commenta sa solo metà delle regole.",
    open: `Nora cattura una conversazione fra il rifugio e la valle, e la manda a un collega nuovo. Lui la commenta riga per riga. Accanto a ogni segmento ci sono i dati che porta, il numero di sequenza e il riscontro.`,
    ask: `Segna i commenti sbagliati, e di' che cosa è successo davvero.`,
    work: {
      type: "spot", by: "Commenti del collega nuovo",
      parts: [
        { code: CAP, text: "Righe 1, 2 e 3: la connessione si apre. Ognuno dei due parte da un numero suo.", say: "SYN, SYNACK, ACK. I numeri iniziali sono scelti a caso, uno per lato." },
        { text: "La riga 4 porta 500 byte da 8.201, quindi la riga 5 comincia da 8.701.", say: "I numeri contano i byte: 8.201 più 500." },
        { text: "Alla riga 6 c'è un riscontro solo per due segmenti: **uno dei due si è perso**.", wrong: true, say: "Il riscontro è cumulativo.", fix: { answer: 1, options: [["Si è perso il secondo: la conferma vale per il primo", "Per il solo primo direbbe 8.701."], ["Non si è perso niente: 9.201 conferma tutti i byte precedenti", "8.201 più 1.000: ci sono tutti e due."], ["Si è perso il riscontro del primo", "Può darsi, ma da qui non si vede. E non importa: 9.201 vale anche per lui."]] } },
        { text: "La riga 7 porta 300 byte, e intanto ripete ack 9.201. La conferma viaggia insieme ai dati.", say: "È il piggyback: il campo c'è in ogni segmento, tanto vale riempirlo." },
        { text: "Riga 8, ack 41.301: la valle ha già spedito **41.301 byte**.", wrong: true, say: "Il riscontro è una posizione, non un conteggio.", fix: { answer: 0, options: [["Ne ha spediti 300, da 41.001 a 41.300", "Il prossimo che il rifugio si aspetta è il 41.301."], ["Ne ha spediti 301", "41.301 è il prossimo atteso, non l'ultimo arrivato. E il SYN aveva già consumato il 41.000."], ["Non si può sapere", "Si sa: i dati cominciano da 41.001, la riga 3 lo dice."]] } },
        { text: "Le righe 4 e 5 partono una dopo l'altra, senza aspettare conferma della prima.", say: "Tenere più segmenti in viaggio insieme è il pipelining." },
        { text: "Con la riga 9 il rifugio chiude: **da qui la valle non può più spedire niente**.", wrong: true, say: "Il FIN chiude una direzione sola.", fix: { answer: 2, options: [["È vero, ma solo dopo che la valle ha confermato", "La conferma chiude il verso rifugio-valle. L'altro resta aperto."], ["Nessuno dei due può più spedire", "Quella è una chiusura brusca, con un RST. Un FIN riguarda chi lo manda."], ["È il rifugio che non ha altro da spedire. La valle può finire, e poi manda il suo FIN", "Ogni direzione si chiude per conto suo: per questo i segmenti sono quattro."]] } },
      ],
    },
    path: [
      { from: "3.5.2b", quote: "**il numero del prossimo byte che mi aspetto**", text: "Il riscontro è il numero del prossimo byte che mi aspetto." },
      { from: "3.5.4", quote: "y conferma *tutti* i byte prima di y", text: "Un riscontro y conferma tutti i byte prima di y." },
      { from: "3.5.6", quote: "ogni direzione si chiude per conto suo", text: "Ogni direzione si chiude per conto suo." },
      { from: "case", text: "Tieni due conti separati, uno per lato: da dove parte, quanti byte ha messo in fila." },
      { from: "so", text: "Per ogni numero chiediti: di chi sta contando i byte, e indica l'ultimo o il prossimo?" },
    ],
    solution: { text: `Ogni riga ha due numeri che parlano di **due nastri diversi**: \`seq\` è una posizione nel proprio, \`ack\` una posizione in quello dell'altro. Quasi tutti gli errori nascono dal mescolarli.

Per sapere quanti byte sono passati si fa una sottrazione: posizione finale meno posizione di partenza, dopo il SYN.` },
    traps: [
      { try: { on: { 3: true } }, shown: "Segnato il punto 4: «9.201 è ripetuto, quindi è un duplicato».", say: "Il numero è lo stesso, ma questo segmento porta dati. È una conferma che ha trovato un passaggio, non una richiesta di rispedire." },
      { try: { on: { 2: true, 4: true, 6: true }, fix: { 2: 1, 4: 1, 6: 2 } }, shown: "«301 byte.»", say: "Da 41.001 a 41.300, estremi compresi, sono 300. Il 41.301 deve ancora arrivare." },
    ],
    twin: {
      open: "Un'altra cattura, più in là nella stessa giornata. Il ponte radio disturba.",
      ask: "Quali commenti sono sbagliati?",
      work: {
        type: "spot", by: "Commenti del collega nuovo",
        parts: [
          { code: CAP2, text: "Righe 24 e 25: la valle ha tutto fino al byte 5.999, e aspetta il 6.000.", say: "Due volte lo stesso numero: c'è un buco proprio lì." },
          { text: "Alla riga 25 la valle dice 6.000, quindi il segmento 7.000 **non è arrivato**.", wrong: true, say: "È proprio il suo arrivo ad aver provocato la riga 25.", fix: { answer: 0, options: [["È arrivato, ma il riscontro si ferma al primo buco", "Se non fosse arrivato niente dopo il 5.000, la valle non avrebbe avuto motivo di ripetersi."], ["È arrivato rovinato, e la valle lo ha buttato", "Poteva succedere, ma la riga 27 dice 8.000: quei byte li aveva."], ["È ancora in viaggio", "La riga 27 lo conferma senza che nessuno lo rispedisca: era già lì."]] } },
          { text: "Con due riscontri uguali non è scattata la ritrasmissione rapida. La riga 26 è partita per il timer.", say: "Servono tre duplicati, qui ce n'è uno solo." },
          { text: "La riga 27 dice 8.000, quindi il rifugio **deve ancora rispedire il 7.000**.", wrong: true, say: "8.000 conferma tutto quello che viene prima.", fix: { answer: 1, options: [["Sì, ma può aspettare il prossimo timer", "Non c'è niente da aspettare: è già confermato."], ["No: era stato messo da parte, e adesso è confermato", "Riempito il buco, il riscontro salta in avanti di due segmenti."], ["No, perché 7.000 è minore di 6.000 più 1.000", "6.000 più 1.000 fa 7.000 giusto: è dove finisce il segmento rispedito. Il resto lo dice il numero 8.000."]] } },
        ],
      },
      solution: "Un solo segmento rispedito, e il riscontro avanza di due. È il segno che chi riceve aveva tenuto da parte quello arrivato in anticipo.",
    },
  },
  {
    id: "la-scheda", part: "Correggi", title: "La scheda dei sensori", minutes: 9, trains: ["3.3.1", "3.3.2", "3.5.1", "3.5.2", "3.3"],
    fresh: "La teoria spiega header, MSS e checksum in quattro lezioni. Qui servono tutti insieme, con numeri diversi, per giudicare una scheda tecnica.",
    open: `Chi ha montato i sensori lascia una scheda. Il termometro manda **12 byte** di misura in un segmento UDP. La webcam manda una foto da **14.600 byte** su TCP. Il primo tratto è un cavo Ethernet con MTU 1.500. Header di IP e TCP, senza opzioni: 40 byte in tutto.`,
    ask: `Trova i punti sbagliati della scheda, e correggili.`,
    work: {
      type: "spot", by: "Scheda tecnica, sensori del Rifugio Alba",
      parts: [
        { text: "Termometro: 12 byte di misura e 8 di header. Nel campo lunghezza del segmento UDP c'è scritto 20.", say: "La lunghezza conta tutto il segmento, header compreso." },
        { text: "La stessa misura in un segmento TCP occuperebbe 32 byte invece di 20.", say: "Venti di header invece di otto, con gli stessi 12 di dati." },
        { text: "Se un bit della misura si rovina per strada, il checksum lo scopre e **UDP se la fa rimandare**.", wrong: true, say: "UDP scopre, ma non rimedia.", fix: { answer: 2, options: [["Il checksum la corregge da solo", "Dice che qualcosa non torna. Non dice quale bit."], ["Se ne accorge il collegamento, UDP non controlla niente", "UDP controlla: è uno dei due servizi che offre."], ["La misura viene scartata, o passata con un avvertimento. Nessuno la rimanda", "Per farsela rimandare servirebbero conferme e timer, e UDP non li ha."]] } },
        { text: "Webcam: la foto da 14.600 byte parte in 10 segmenti.", say: "In 1.500 byte, tolti i 40 di header, ce ne stanno 1.460 di foto. Dieci volte." },
        { text: "Più avanti il ponte radio ha una MTU di 1.000. Lì ogni segmento può portare **1.000 byte di foto**.", wrong: true, say: "Nella MTU devono stare anche gli header.", fix: { answer: 1, options: [["Ne porta 1.460: l'MSS è quello di partenza", "Un segmento così, con i suoi header, fa 1.500 byte. Sul ponte non passa."], ["Ne porta 960", "1.000 meno 40. Per la foto servono 16 segmenti invece di 10."], ["Ne porta 992", "Hai tolto 8 byte: è l'header di UDP. Qui ci sono quelli di TCP e IP."]] } },
        { text: "Nel segmento che apre la connessione il campo «lunghezza dell'header» vale 6, quindi l'header è di **6 byte**.", wrong: true, say: "Quel campo conta parole da 4 byte.", fix: { answer: 0, options: [["È di 24 byte: 20 fissi e 4 di opzioni", "6 per 4. Con quattro byte di opzioni ci si accorda, per esempio, sull'MSS."], ["È di 26 byte: 20 fissi e 6 di opzioni", "Il campo dà la lunghezza di tutto l'header, non delle sole opzioni."], ["È di 48 byte", "Hai contato parole da 8 byte. Ogni riga dell'header è larga 32 bit, cioè 4 byte."]] } },
      ],
    },
    path: [
      { from: "3.5.1", quote: "l'MSS conta **solo i dati**, non il segmento intero", text: "L'MSS conta solo i dati. Nella MTU devono stare i dati più gli header di TCP e IP, di solito 40 byte." },
      { from: "3.3.1", quote: "La lunghezza comprende l'header", text: "In UDP la lunghezza comprende l'header." },
      { from: "3.5.2", quote: "conta parole da 32 bit, cioè da 4 byte", text: "In TCP la lunghezza dell'header si conta in parole da 4 byte." },
      { from: "3.3.2", quote: "UDP scopre gli errori ma non li corregge", text: "UDP scopre gli errori ma non li corregge." },
      { from: "so", text: "Per ogni numero chiediti che cosa ci sta dentro: solo i dati, anche l'header di trasporto, anche quello di IP? E in quale unità si conta?" },
    ],
    solution: { text: `Tre numeri con tre contenuti: la **lunghezza** di UDP comprende il suo header, l'**MSS** nessun header, la **MTU** tutti e due.

Il ponte a 1.000 fa salire i segmenti da 10 a 16. La foto è la stessa, ma gli header passano da 400 a 640 byte: i pacchetti piccoli costano.` },
    traps: [
      { try: { on: { 0: true } }, shown: "Segnato il punto 1: «12 byte di dati, quindi 12».", say: "La lunghezza dice dove finisce il segmento, contando dal suo primo byte: l'header c'è dentro." },
      { try: { on: { 2: true, 4: true, 5: true }, fix: { 2: 2, 4: 2, 5: 0 } }, shown: "«992 byte.»", say: "Otto è l'header di UDP. La webcam usa TCP, e sopra c'è anche quello di IP." },
    ],
    twin: {
      open: "Un altro rifugio, un'altra scheda. Il sensore del vento manda **30 byte** su UDP. Una mappa da **7.000 byte** viaggia su TCP, lungo una strada dove la MTU più piccola è **1.440**. Header di IP e TCP: 40 byte.",
      ask: "Che cosa c'è di sbagliato?",
      work: {
        type: "spot", by: "Scheda tecnica, Rifugio Vento",
        parts: [
          { text: "Il campo lunghezza del segmento del vento vale **30**.", wrong: true, say: "Manca l'header.", fix: { answer: 1, options: [["Vale 50", "Venti è l'header di TCP."], ["Vale 38", "30 di dati e 8 di header."], ["Vale 70", "Quaranta sono gli header di TCP e IP insieme."]] } },
          { text: "La mappa parte in 5 segmenti da 1.400 byte di dati.", say: "1.440 meno 40, per cinque: 7.000 giusti." },
          { text: "Il primo cavo ha MTU 1.500, quindi l'MSS giusto è 1.460, e i tratti più stretti **si arrangiano**.", wrong: true, say: "Conta il tratto più stretto di tutta la strada.", fix: { answer: 0, options: [["L'MSS giusto è 1.400: decide il collegamento più stretto", "È la path MTU, meno gli header."], ["L'MSS giusto è 1.440", "Quello è lo spazio per tutto il pacchetto. I dati sono quello che avanza."], ["L'MSS non dipende dalla strada", "Dipende eccome: un pacchetto troppo grande per un tratto lì non passa."]] } },
          { text: "Ogni tratto della strada controlla già gli errori. Il checksum resta utile per quelli che nascono nella memoria di un router.", say: "I controlli dei cavi non vedono quello che succede fra un cavo e l'altro." },
        ],
      },
      solution: "La path MTU è un collo di bottiglia come gli altri: si adegua chi parte, non chi sta in mezzo.",
    },
  },
];
