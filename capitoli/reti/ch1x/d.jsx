// Difendi: due scelte da spiegare a voce
export const exercises = [
  {
    id: "piu-memoria", part: "Difendi", title: "Dieci volte più memoria", minutes: 8, trains: ["1.4.2d", "1.4.2"],
    fresh: "La teoria confronta 10 posti e 20 su un router intasato. Qui c'è una promessa scritta, «zero perdite», e bisogna spiegare che cosa ci si porta a casa insieme.",
    open: `Da un mese, tutte le sere dalle 19 alle 23, il collegamento della radio perde pacchetti. In quelle ore entrano **110 Mbps** e la linea ne porta **100**. Un venditore ha la soluzione: un router con **dieci volte più memoria**. **«Non perderete più niente»**, dice. Il direttore ha già la penna in mano.`,
    ask: `Che cosa gli spieghi, prima che firmi? E che cosa proporresti?`,
    work: {
      type: "why",
      model: "Per quattro ore entra più di quello che esce: dieci megabit ogni secondo non hanno dove andare. Una memoria più grande si riempie lo stesso, solo qualche secondo o qualche minuto più tardi, e da quel momento si perde come prima. In più ogni pacchetto aspetta dietro a una fila dieci volte più lunga, e la diretta ne soffre più che delle perdite. La memoria serve per i picchi brevi, e questo non lo è. Bisogna portare l'intensità sotto 1: una linea più larga, oppure meno traffico in quelle ore, per esempio spostando le copie di notte.",
      points: [
        { say: "In quelle ore entra più di quanto esce, per ore: l'intensità è sopra 1.", from: "1.4.2" },
        { say: "Anche la coda lunga si riempie, e poi si perde quasi come prima.", from: "1.4.2d" },
        { say: "Intanto tutti aspettano di più, dietro a una fila più lunga: per voce e video è peggio.", from: "1.4.2d" },
        { say: "La cura è far entrare meno o far uscire di più: spostare traffico, oppure allargare la linea.", from: "1.4.2" },
        { say: "La memoria in più è giusta per i picchi brevi, che poi si smaltiscono.", from: "1.4.2d", bonus: true },
      ],
    },
    path: [
      { from: "1.4.2", quote: "Non si aggiusta da sola, e aspettare peggiora le cose", text: "Sopra intensità 1 la coda cresce senza fermarsi. Non si aggiusta da sola." },
      { from: "1.4.2d", quote: "Più memoria assorbe i picchi", text: "Più memoria assorbe i picchi. Un picco è una cosa che finisce." },
      { from: "case", text: "Dalle 19 alle 23: quanti megabit in eccesso si accumulano in un minuto? Qualunque memoria, quanto ci mette a riempirsi?" },
      { from: "so", text: "E una volta piena, che cosa è cambiato rispetto a oggi? Qualcosa è peggiorato?" },
    ],
  },
  {
    id: "la-media-del-dodici", part: "Difendi", title: "Occupata al 12%", minutes: 8, trains: ["1.4.2b", "1.4.2"],
    fresh: "La teoria calcola la coda di un'ondata. Qui l'ondata è nascosta dentro una media rassicurante, e bisogna farla vedere a chi guarda solo il grafico.",
    open: `Allo scoccare di ogni ora Radio Molo pubblica il notiziario, e migliaia di telefoni lo scaricano **da soli, nello stesso istante**. Chi ascolta scrive: «alle otto non parte mai». Il responsabile apre il cruscotto: **«la macchina è occupata al 12%. È quasi ferma: il problema è dei telefoni»**.`,
    ask: `Spiega come possono avere ragione tutti e due. Poi proponi un rimedio che non sia comprare macchine.`,
    work: {
      type: "why",
      model: "Il 12% è una media su tutta l'ora. Le richieste però non arrivano sparse: arrivano tutte nello stesso istante, come un'ondata. La prima passa subito, l'ultima aspetta tutte quelle davanti, e per qualche minuto c'è una fila lunghissima. Poi la macchina non fa più niente per cinquanta minuti, e la media torna bassa. Guarderei i tempi peggiori, il p99, minuto per minuto. E farei partire ogni telefono con un ritardo a caso, dentro i primi dieci minuti: stesso lavoro, senza ondata.",
      points: [
        { say: "Il 12% è una media: dice quanto lavoro c'è in un'ora, non quando arriva.", from: "1.4.2b" },
        { say: "Le richieste arrivano in un'ondata: chi è in fondo aspetta tutti quelli davanti, anche se la media è bassa.", from: "1.4.2b" },
        { say: "Il rimedio è sparpagliare gli arrivi, per esempio con un ritardo casuale su ogni telefono.", from: "1.4.2b" },
        { say: "Per vederlo serve un'altra misura: il p99, o la fila minuto per minuto.", from: "1.4.2", bonus: true },
      ],
    },
    path: [
      { from: "1.4.2b", quote: "La differenza non sta in quanti pacchetti arrivano, ma in **come** arrivano", text: "La differenza non sta in quanti arrivano, ma in **come** arrivano." },
      { from: "1.4.2", quote: "Un numero solo non basta", text: "Per descrivere una coda un numero solo non basta." },
      { from: "case", text: "Disegna un'ora: a che minuto arrivano le richieste? E negli altri, che cosa fa la macchina?" },
      { from: "so", text: "Che cosa c'è dentro la media del 12%? E se le stesse richieste arrivassero lungo dieci minuti, chi aspetterebbe?" },
    ],
  },
];
