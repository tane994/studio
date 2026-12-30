// Correggi: un traceroute letto male, e un preventivo
const TRACE = "1  router-studio    2 ms   1 ms   2 ms\n2  10.20.0.1        9 ms   8 ms   9 ms\n3  mi-core.rete    12 ms  11 ms  60 ms\n4  par-edge.rete   26 ms  25 ms  26 ms\n5  80.231.7.14    171 ms 168 ms 174 ms\n6  ny-1.rete       98 ms  97 ms  98 ms\n7  ny-2.rete       99 ms  98 ms 117 ms\n8  archivio        99 ms  98 ms  99 ms";
export const exercises = [
  {
    id: "la-traccia", part: "Correggi", title: "La traccia letta da Davide", minutes: 9, trains: ["1.4.3b", "1.4.2", "1.4.1d"],
    fresh: "La teoria legge una traccia del libro riga per riga. Qui la traccia è un'altra, la legge qualcuno che si fida del suo istinto, e gli errori riguardano che cosa un tempo può dimostrare.",
    open: `L'archivio di Radio Molo sta a New York. Davide ha misurato la strada da Genova, e manda la traccia con i suoi commenti. Alcuni nomi cominciano con la sigla della città: \`mi\` è Milano, \`par\` Parigi, \`ny\` New York.`,
    ask: `Segna i commenti che non reggono, e di' che cosa è vero.`,
    work: {
      type: "spot", by: "Davide, con la traccia in allegato",
      parts: [
        { code: TRACE, text: "Dalla riga 6 in poi non si scende più sotto i 97 ms. In mezzo c'è l'oceano.", say: "Un salto che resta fino in fondo è distanza: tutti i pacchetti dopo l'hanno pagata." },
        { text: "La riga 5 fa paura, ma la lascio stare: chi passa di lì arriva comunque in 98 ms.", say: "Quel router è lento a rispondere alle sonde, non a inoltrare." },
        { text: "Da Parigi a New York il salto è di 72 ms. Quindi un bit ci mette 72 ms ad attraversare l'Atlantico.", wrong: true, say: "I tempi di traceroute sono di andata e ritorno.", fix: { answer: 1, options: [["Ci mette 98 ms, cioè tutta la riga 6", "98 è il viaggio da Genova, andata e ritorno. Il pezzo di oceano è solo la differenza."], ["Ci mette circa 36 ms: il salto conta l'andata e il ritorno", "72 diviso due: a 200 km al millisecondo sono circa 7.000 km di cavo, una misura plausibile."], ["Non si può dire niente, perché manca la velocità della linea", "La velocità della linea conta per la trasmissione, che qui non si nota. Il viaggio dipende dalla distanza."]] } },
        { text: "Alla riga 3 due tentativi fanno 12 e il terzo 60. Lì un pacchetto può aver trovato coda.", say: "Stessa strada, stessa macchina, tempi diversi: è la parte che cambia da un pacchetto all'altro." },
        { text: "La riga 2 risponde in 8 ms, quindi quel router sta a 800 km da qui.", wrong: true, say: "Il tempo dà un limite, non una distanza: dentro ci sono anche elaborazione, coda e trasmissione.", fix: { answer: 2, options: [["Sta a 1.600 km: 8 ms per 200", "Così conti il viaggio due volte: 8 ms comprendono andata e ritorno."], ["Sta ad almeno 800 km", "È il contrario. Una parte degli 8 ms non è viaggio, quindi la strada può solo essere più corta."], ["Sta al massimo a 800 km, e forse molto più vicino", "Il viaggio non può prendersi più di 4 ms per tratta. Il resto potrebbe essere lavoro e attesa."]] } },
        { text: "Tre numeri per riga: ha provato tre volte ogni router.", say: "Tre tentativi, tre tempi." },
        { text: "Se passiamo da 1 a 10 Gbps, la riga 8 scende sotto i 20 ms.", wrong: true, say: "La porta decide quanto in fretta i bit partono. Qui il tempo è fatto di strada.", fix: { answer: 0, options: [["Resta intorno ai 98 ms: è quasi tutto viaggio", "Un pacchetto da 1.500 byte passa da 12 a 1,2 microsecondi. Sullo schermo non si vede."], ["Scende a 50 ms: la trasmissione è metà del tempo", "A 1 Gbps la trasmissione di un pacchetto dura 12 microsecondi, non 49 millisecondi."], ["Sale, perché le code si riempiono prima", "Una porta più veloce svuota le code prima. Ma qui la coda non c'entra: i tempi sono quasi fermi."]] } },
      ],
    },
    path: [
      { from: "1.4.3b", quote: "Quindi sono tempi di **andata e ritorno**", text: "I tempi di traceroute sono di andata e ritorno." },
      { from: "1.4.3b", quote: "Il tempo mette un limite alla distanza", text: "Il tempo mette un limite alla distanza: più lontano di così non può stare." },
      { from: "1.4.1d", quote: "Lontano comanda la propagazione, su una porta lenta la trasmissione", text: "Lontano comanda la propagazione, su una porta lenta la trasmissione." },
      { from: "so", text: "Per ogni commento chiediti due cose: quel numero contiene un viaggio solo o due? E contiene solo il viaggio, o anche altro?" },
    ],
    solution: { text: `Un tempo di traceroute è una somma: strada, code, lavoro dei router, tutto all'andata e al ritorno. Per questo può dire «**non più lontano di così**», ma non «sta esattamente lì».

Le due letture giuste di Davide valgono come metodo. Conta il salto che resta fino in fondo. Una riga alta seguita da righe basse non dice niente sulla strada.` },
    traps: [
      { try: { on: { 1: true } }, shown: "Segnato il punto 2: «174 ms sono un guasto».", say: "Se la strada fosse intasata lì, ci passerebbero anche i pacchetti delle righe 6, 7 e 8. E loro arrivano in 98." },
      { try: { on: { 2: true, 4: true, 6: true }, fix: { 2: 1, 4: 1, 6: 0 } }, shown: "«Almeno 800 km.»", say: "Togliendo code e lavoro dal conto, al viaggio resta meno tempo. Meno tempo, meno strada." },
    ],
    twin: {
      open: "Il giorno dopo, un'altra traccia: dallo studio al sito del Comune, che oggi sembra lento.",
      ask: "Quali commenti non reggono?",
      work: {
        type: "spot", by: "Davide",
        parts: [
          { code: "3  mi-core.rete    12 ms  11 ms  12 ms\n4  *               *      *\n5  ge-edge.rete    19 ms  18 ms  19 ms\n6  comune          17 ms  17 ms  18 ms", text: "Il router 4 non risponde: tre asterischi. I pacchetti si perdono lì, per questo il sito è lento.", wrong: true, say: "Le righe 5 e 6 rispondono, e per arrivarci si passa dal 4.", fix: { answer: 1, options: [["Il router 4 è spento", "Se fosse spento, chi sta dopo non risponderebbe."], ["Il router 4 inoltra, ma non risponde alle sonde", "Passare i pacchetti degli altri è il suo lavoro. Rispondere a traceroute no."], ["La riga 4 non esiste: il programma ha saltato un numero", "Il programma non salta. Ha mandato i pacchetti segnati 4, e nessuno ha scritto."]] } },
          { text: "La riga 6 è più veloce della 5. Può succedere.", say: "Ogni tempo ha dentro la coda e il lavoro di quel momento." },
          { text: "Il Comune risponde in 17 ms: se la pagina ci mette cinque secondi, la colpa va cercata altrove.", say: "La rete fino a lì sta bene. Restano il server, e quello che la pagina gli chiede." },
          { text: "Dalla riga 3 alla 5 sono 7 ms in più: fra Milano e Genova ci sono 1.400 km.", wrong: true, say: "Sette millisecondi, andata e ritorno, e non tutti di viaggio.", fix: { answer: 0, options: [["Al massimo 700, e in realtà meno: nei 7 ms c'è anche altro", "3,5 ms per tratta, a 200 km l'uno. È un tetto."], ["Esattamente 700 km", "Sarebbe così se nei 7 ms ci fosse solo il viaggio."], ["Dai tempi non si può dire niente sulla distanza", "Un tetto si può sempre dire: più veloce della luce nel vetro non si va."]] } },
        ],
      },
      solution: "Quando l'ultima riga sta bene, la rete ha finito di essere sospettata. È il controllo più utile che si possa fare in dieci secondi.",
    },
  },
  {
    id: "il-preventivo", part: "Correggi", title: "Il preventivo", minutes: 8, trains: ["1.4.1c", "1.4.1d", "1.4.4b", "1.4.4"],
    fresh: "La teoria dice che cosa cambia una porta più veloce, e che passa il tubo più stretto. Qui le due cose arrivano mescolate da un venditore, insieme a conti giusti.",
    open: `Un operatore propone a Radio Molo di passare **da 1 a 10 Gbps**. In redazione i portatili sono in Wi-Fi, a 300 Mbps. Il server delle registrazioni è collegato con un cavo, e il cloud dove le copia sta a Francoforte, a 700 km di fibra.`,
    ask: `Il preventivo spiega che cosa cambierà. Segna quello che non regge.`,
    work: {
      type: "spot", by: "L'operatore, nel preventivo",
      parts: [
        { text: "Oggi un pacchetto da 1.500 byte esce dalla vostra porta in 12 microsecondi. Domani in poco più di uno.", say: "12.000 bit diviso un miliardo, poi diviso dieci miliardi. Il conto è giusto." },
        { text: "Di conseguenza Francoforte, che oggi è a 3,5 millisecondi, passerà a 0,35.", wrong: true, say: "Quei 3,5 ms sono 700 km di fibra. La porta non li accorcia.", fix: { answer: 2, options: [["Passerà a circa 1,7: si dimezza solo l'andata", "Né l'andata né il ritorno: i chilometri restano 700."], ["Aumenterà, perché i pacchetti saranno di più", "La propagazione non dipende da quanti pacchetti passano."], ["Resterà di 3,5: è il viaggio, e la strada è la stessa", "Si risparmiano 11 microsecondi su 3.500."]] } },
        { text: "Il server delle registrazioni esce a 10 Gbps, e il cloud li regge. Le copie notturne andranno più veloci.", say: "Qui il tubo più stretto era proprio la porta. Allargarla serve." },
        { text: "Anche i portatili della redazione scaricheranno dieci volte più in fretta.", wrong: true, say: "I portatili prendono 300 Mbps dal Wi-Fi, e la linea ne portava già più del triplo.", fix: { answer: 0, options: [["Scaricheranno come prima: per loro il più stretto è il Wi-Fi", "Una linea che ne porta 1.000 o 10.000 dà lo stesso risultato, se poi ne passano 300."], ["Scaricheranno a circa 5 Gbps, la media fra le due velocità", "Due tubi in fila non si mescolano: quello largo si adatta a quello stretto."], ["Scaricheranno tre volte più in fretta", "Tre volte è il rapporto fra la vecchia linea e il Wi-Fi. Ma il Wi-Fi resta quello."]] } },
        { text: "Una copia da 8 GB, se la strada è libera, scenderà da poco più di un minuto a meno di dieci secondi.", say: "64 Gbit: 64 secondi a 1 Gbps, 6,4 a 10." },
        { text: "E i nostri nuovi router leggono le intestazioni nella metà del tempo: nelle interviste a distanza si sentirà.", wrong: true, say: "L'elaborazione dura microsecondi. La metà di quasi niente non la sente nessuno.", fix: { answer: 1, options: [["Si sentirà solo con Francoforte, che è lontana", "Più è lontana, più a comandare è il viaggio."], ["Non si sentirà: sono microsecondi, contro millisecondi di viaggio", "Fra i quattro ritardi l'elaborazione è quasi sempre trascurabile. Conta per quanti pacchetti passano al secondo."], ["Si sentirà, perché l'elaborazione è il ritardo più grande", "È quasi sempre il più piccolo."]] } },
      ],
    },
    path: [
      { from: "1.4.1c", quote: "Una porta più veloce accorcia solo il primo, un server più vicino solo il secondo", text: "Una porta più veloce accorcia solo la trasmissione, un server più vicino solo la propagazione." },
      { from: "1.4.4b", quote: "Allargare un tubo che non è il più stretto non cambia niente", text: "Allargare un tubo che non è il più stretto non cambia niente." },
      { from: "1.4.1d", quote: "L'elaborazione costa pochissimo a ogni pacchetto", text: "L'elaborazione costa pochissimo a ogni pacchetto." },
      { from: "so", text: "Per ogni promessa: parla di **quando** arriva un pacchetto, o di **quanti dati al secondo** passano? E su quella strada, il pezzo che cambia è quello che comanda?" },
    ],
    solution: { text: `Il preventivo non mente sui conti: mente sui «di conseguenza». La linea nuova serve davvero a **una** cosa, le copie notturne, perché lì il punto stretto era la porta.

Per la redazione la spesa giusta costa molto meno: qualche cavo, o un Wi-Fi migliore. Per le interviste non c'è niente da comprare: bisogna essere più vicini.` },
    traps: [
      { try: { on: { 2: true } }, shown: "Segnato il punto 3: «una linea più veloce non serve a niente».", say: "Dipende da chi la usa. Per il server con il cavo il punto stretto era proprio la porta da 1 Gbps." },
      { try: { on: { 1: true, 3: true, 5: true }, fix: { 1: 2, 3: 1, 5: 1 } }, shown: "«Con 10 da una parte e 0,3 dall'altra farà 5.»", say: "Un tubo stretto dopo uno largo lascia passare quello che riesce a passare lui." },
    ],
    twin: {
      open: "Per una diretta da un rifugio in montagna, un altro venditore propone un collegamento via satellite.",
      ask: "Che cosa non regge?",
      work: {
        type: "spot", by: "Il venditore",
        parts: [
          { text: "Con il satellite geostazionario, a 36.000 km, fra andare su e tornare giù passano almeno 240 millisecondi.", say: "72.000 km a 300.000 km al secondo. In aria e nel vuoto il segnale corre più che nella fibra." },
          { text: "Ma comprimiamo l'audio della metà, e il ritardo si dimezza.", wrong: true, say: "Comprimere accorcia la trasmissione. I 240 ms sono viaggio.", fix: { answer: 0, options: [["Resta di 240 ms e più: comprimere non accorcia la strada", "Meno bit, stessa distanza."], ["Raddoppia, perché comprimere richiede tempo", "Un po' di tempo lo richiede, ma non così tanto. Il punto è che il viaggio resta uguale."], ["Scende di un quarto", "Per scendere dovrebbe avvicinarsi il satellite."]] } },
          { text: "Con quelli in orbita bassa, a 500 km, lo stesso su e giù dura pochi millisecondi.", say: "Mille chilometri invece di settantaduemila." },
          { text: "Il satellite regge 100 Mbps e la vostra antenna 20: in tutto ne avrete 60.", wrong: true, say: "Sono due tubi in fila.", fix: { answer: 2, options: [["Ne avrete 120, la somma", "La somma varrebbe per due strade diverse, usate insieme. Questa è una strada sola."], ["Ne avrete 100, conta il satellite", "Quello che l'antenna non riesce a mandare, il satellite non lo vede."], ["Ne avrete 20", "Passa il minimo."]] } },
        ],
      },
      solution: "Distanza e larghezza sono due numeri diversi anche nel cielo: un satellite basso guarisce il ritardo, un'antenna più grande il throughput.",
    },
  },
];
