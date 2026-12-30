// Difendi: due scelte da spiegare a voce
export const exercises = [
  {
    id: "fatto-in-casa", part: "Difendi", title: "«TCP è lento, usiamo UDP»", minutes: 9, trains: ["3.3b", "3.5.4b", "inizio", "3.8b"],
    fresh: "La teoria dice che l'affidabilità si può costruire sopra UDP. Qui qualcuno l'ha progettata, in dieci righe, e bisogna trovare che cosa manca e che danno farebbe.",
    open: `Un collega vuole riscrivere le prenotazioni del rifugio. **«TCP è lento, usiamo UDP. Se non arriva la conferma entro 50 ms rimandiamo, e continuiamo a rimandare ogni 50 ms finché non arriva. Dieci righe di codice.»** Il ponte radio è lo stesso per sessanta ospiti, e nelle sere piene un giro dura anche 300 ms.`,
    ask: `Che cosa succede in una sera piena? E che cosa gli proponi al posto delle dieci righe?`,
    work: {
      type: "why",
      model: "In una sera piena il giro dura 300 ms, quindi ogni prenotazione parte sei volte prima che la conferma possa tornare. Tutti i telefoni fanno lo stesso, e il ponte si riempie di copie inutili: più è intasato, più copie partono. Le connessioni TCP degli altri vedono le perdite e si fanno da parte. In più il server riceve la stessa prenotazione sei volte, e senza un numero che la distingua può registrare sei letti. Per farlo bene servirebbero numeri, un'attesa misurata, il raddoppio dopo ogni timeout e un freno: è riscrivere TCP. Se il problema è l'attesa iniziale, terrei aperta la connessione, oppure userei HTTP/3, che queste cose le ha già.",
      points: [
        { say: "Cinquanta millisecondi sono meno di un giro: si rimanda roba che stava arrivando.", from: "inizio" },
        { say: "Nessuno frena: più la rete è intasata, più copie partono, e chi usa TCP si fa da parte.", from: "3.3b" },
        { say: "Serve un numero per riconoscere i doppioni, altrimenti una prenotazione vale sei.", from: "inizio" },
        { say: "Un'alternativa già pronta: tenere aperta la connessione, oppure QUIC con HTTP/3.", from: "3.8b" },
        { say: "Dopo ogni tentativo fallito l'attesa va raddoppiata.", from: "3.5.4b", bonus: true },
      ],
    },
    path: [
      { from: "3.3b", quote: "**i maleducati si fanno del male da soli, e gli educati restano fuori**", text: "Se nessuno frena, i maleducati si fanno del male da soli, e gli educati restano fuori." },
      { from: "3.5.4b", quote: "Se tutti insistessero allo stesso ritmo, le code non si svuoterebbero mai", text: "Se tutti insistessero allo stesso ritmo, le code non si svuoterebbero mai." },
      { from: "inizio", quote: "rendono innocua una spedizione di troppo", text: "I numeri di sequenza rendono innocua una spedizione di troppo." },
      { from: "case", text: "Un giro dura 300 ms e si rimanda ogni 50. Quante copie partono prima che possa tornare la prima conferma? E per sessanta telefoni?" },
      { from: "so", text: "Che cosa vede il server quando arrivano tutte? E se aggiungi alle dieci righe quello che manca, che cosa hai scritto?" },
    ],
  },
  {
    id: "impossibile", part: "Difendi", title: "«Impossibile, controlliamo tutto»", minutes: 8, trains: ["3.3.2", "3.1.2", "3.5.1"],
    fresh: "La teoria porta l'errore dentro un router. Qui ogni tratto è controllato, TCP compreso, e il file è rovinato lo stesso: il controllo va spostato ancora più ai bordi.",
    open: `Una foto su centomila arriva in archivio rovinata. Le foto escono dalla webcam, passano da un disco del rifugio, viaggiano su **TCP** fino al server in valle, e da lì vengono copiate in archivio. Il responsabile della rete risponde: **«Impossibile. Ogni collegamento controlla gli errori, e TCP ha il suo checksum»**.`,
    ask: `Spiega come può succedere lo stesso, e quale controllo aggiungeresti.`,
    work: {
      type: "why",
      model: "I controlli dei collegamenti coprono un cavo per volta, e il checksum di TCP copre il tratto fra i due host. Tutto quello che succede prima e dopo resta scoperto: il disco del rifugio, la memoria dei programmi, la copia dal server all'archivio. Se la foto era già rovinata quando il programma l'ha scritta nel socket, TCP la consegna perfettamente, rovinata. Conta solo il controllo fatto da un estremo all'altro: la webcam calcola un'impronta della foto appena scattata, l'impronta viaggia con lei, e si ricalcola quando il file è in archivio. Se non torna, si rifà la copia partendo dall'originale.",
      points: [
        { say: "Il controllo di un collegamento garantisce solo quel collegamento.", from: "3.3.2" },
        { say: "Il checksum di TCP copre il viaggio fra i due host: prima e dopo ci sono dischi, memorie e copie.", from: "3.3.2" },
        { say: "Il rimedio è end-to-end: un'impronta calcolata alla partenza e ricontrollata all'arrivo, in archivio.", from: "3.3.2" },
        { say: "Scoprire non basta: se non torna, bisogna rifare la copia. Quindi l'originale non si cancella prima.", from: "3.3.2", bonus: true },
      ],
    },
    path: [
      { from: "3.3.2", quote: "L'unico controllo che vede tutti gli errori è quello fatto **da un estremo all'altro**", text: "L'unico controllo che vede tutti gli errori è quello fatto da un estremo all'altro." },
      { from: "3.5.1", quote: "Quando il client scrive nel socket, i dati finiscono nel **buffer di invio**", text: "TCP prende in carico i dati quando il programma li scrive nel socket. Prima non li ha mai visti." },
      { from: "case", text: "Elenca i posti dove la foto si ferma, dalla webcam all'archivio. Accanto a ognuno scrivi quale controllo lo copre." },
      { from: "so", text: "Dove cominciano e dove finiscono, davvero, i due estremi di questa storia? Sono gli stessi di TCP?" },
    ],
  },
];
