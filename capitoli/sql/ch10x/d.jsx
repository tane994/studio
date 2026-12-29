// Difendi: una regola comoda, e un grafico che mente
export const exercises = [
  {
    id: "sempre-left", part: "Difendi", title: "«Usiamo sempre left join»", minutes: 9, trains: ["quadro", "verso", "filtro", "mancano"],
    fresh: "Negli esercizi di prima il left join era il rimedio. Qui qualcuno lo vuole dappertutto, e devi dire che cosa si perde.",
    open: `Dopo la storia di Grigna, un collega propone una regola: «Da oggi **solo \`LEFT JOIN\`**, in tutte le query. Male che vada c'è qualche \`null\`. Almeno non si perde più niente».`,
    ask: `Rispondigli in poche righe: ha ragione che così non si perde niente? E quale regola proporresti al posto della sua?`,
    work: {
      type: "why",
      model: "Capisco da dove viene, ma left join da solo non basta. Tiene tutte le righe di una tabella sola, quella a sinistra: se le tabelle sono scritte nell'ordine sbagliato si perde lo stesso, e sembra di essere al sicuro. E basta un filtro in where sulla tabella di destra, o un inner join più avanti, per buttare via le righe che aveva salvato. Poi c'è l'altro lato. Un left join dice a chi legge che il compagno può mancare. Se ogni noleggio ha per forza la sua bici, scrivere left fa cercare un caso che non esiste. E se un giorno un compagno manca davvero, perché un dato è rotto, il null passa in mezzo agli altri: in un count con l'asterisco diventa un uno. La regola che proporrei è di chiedersi prima quale elenco deve essere completo, metterlo a sinistra, e controllare che il numero di righe sia quello che ci si aspetta. Se nessun elenco deve essere completo, inner join.",
      points: [
        { say: "`LEFT` tiene intera una tabella sola: se l'ordine è sbagliato si perdono righe lo stesso.", from: "verso" },
        { say: "Un filtro in `WHERE` sulla tabella di destra, o un `INNER JOIN` dopo, lo annulla.", from: "filtro" },
        { say: "`LEFT` dice a chi legge che il compagno può mancare. Dove non può, confonde.", from: "quadro" },
        { say: "La regola giusta è una domanda: quale elenco deve essere completo?", from: "quadro" },
        { say: "I `null` in più non sono innocui: `COUNT(*)` li conta come righe vere.", from: "zeri", bonus: true },
        { say: "Il controllo da fare è contare le righe e confrontarle con la tabella di partenza.", from: "mancano", bonus: true },
      ],
    },
    path: [
      { from: "verso", quote: "la tabella a sinistra decide quante righe ci sono", text: "Prendi la query dei conti per prodotto, con `account` scritta per prima. Il `LEFT` basta?" },
      { from: "case", text: "Nell'esercizio delle bici di agosto il `LEFT JOIN` c'era già. Eppure?" },
      { from: "so", text: "Immagina di leggere una query scritta da un altro. Che cosa ti fa pensare la parola `LEFT`?" },
    ],
    solution: { text: `Un join non è una precauzione, è una **risposta**: dice che cosa succede a chi non trova compagno. Se scrivi sempre la stessa parola, quella risposta non l'hai data.

La sua paura però è giusta. Il rimedio è contare le righe.` },
    twin: {
      trains: ["zeri", "anno", "quadro"],
      open: `Un grafico dei noleggi al giorno mostra una linea che scende piano dal 5 al 14 agosto. Marta conclude che «gli affari calano un po' alla volta». In mezzo, il negozio è stato **chiuso per otto giorni**. La query è un \`GROUP BY day\` sulla tabella \`rental\`.`,
      ask: `Spiegale che cosa mostra davvero il grafico, da dove viene il problema, e come si sistema.`,
      work: { type: "why", model: "Fra il 5 e il 14 la linea non mostra dei dati: li unisce. La query raggruppa la tabella dei noleggi, quindi un giorno senza noleggi non è zero, è un giorno che non c'è. Il programma dei grafici riceve due punti lontani e ci tira una riga in mezzo, e la discesa lenta l'ha disegnata lui. Non è colpa del grafico, e non basta cambiarlo: manca l'elenco dei giorni. Va costruito prima, con una tabella calendario o fabbricando le date, e poi si attaccano i noleggi con un left join, partendo dai giorni. Bisogna contare una colonna dei noleggi e non le righe, altrimenti ogni giorno chiuso risulta con un noleggio. A quel punto si vedono otto zeri di fila, e la domanda da farsi cambia: non perché gli affari calano, ma perché eravamo chiusi.",
        points: [
          { say: "Fra i due punti non ci sono dati: la linea la inventa il programma dei grafici.", from: "zeri" },
          { say: "Un `GROUP BY` su `rental` non può dare un giorno senza noleggi: il gruppo non nasce.", from: "zeri" },
          { say: "Serve un elenco di tutti i giorni, e un `LEFT JOIN` che parta da lì.", from: "anno" },
          { say: "Va contata una colonna di `rental`, non `COUNT(*)`, altrimenti gli zeri diventano uno.", from: "zeri" },
          { say: "Zero noleggi e negozio chiuso sono due cose diverse: il calendario può dire anche quello.", from: "quadro", bonus: true },
        ] },
      solution: "Chi guarda un grafico non può sapere che mancano dei punti. Lo può sapere solo chi ha scritto la query.",
    },
  },
];
