// Difendi: un numero giusto che risponde a un'altra domanda
export const exercises = [
  {
    id: "negozio-migliore", part: "Difendi", title: "«Bergamo è il negozio migliore»", minutes: 9, trains: ["null", "funzioni", "espressioni"],
    fresh: "Gli esercizi prima avevano una riga giusta da trovare. Qui la query è corretta, il numero pure, e bisogna spiegare perché la conclusione non regge.",
    open: `Un collega ha confrontato i negozi:

\`SELECT shop_id, AVG(paid) FROM rental GROUP BY shop_id\`

Bergamo dà **95 euro**, Lecco 41, Como 38. «Bergamo rende più del doppio. Chiudiamo Como e spostiamo lì le bici.» Sai che i noleggi non ancora pagati hanno \`paid\` null, e che Bergamo ha aperto da due settimane.`,
    ask: `Rispondigli in poche righe: che cosa dice davvero quel numero, che cosa può nascondere, e quali colonne aggiungeresti alla query.`,
    work: {
      type: "why",
      model: "Quel numero è la media di quanto si paga per noleggio, fra i noleggi già pagati. Non dice quanto incassa il negozio: se Bergamo ha fatto quattro noleggi e Como duecento, Como incassa molto di più anche con una media più bassa. Con così pochi noleggi, poi, basta uno da 300 euro per portare la media a 95. E avg salta i null: se a Bergamo metà delle bici sono ancora fuori, quelle non sono contate, e la query non lo dice. Aggiungerei count(*), count(paid) e sum(paid), così si vede quanti sono, quanti hanno pagato e quanto è entrato in tutto, e anche min e max, per capire se la media la fa un noleggio solo. E prima di chiudere un negozio confronterei lo stesso periodo per tutti e tre.",
      points: [
        { say: "La media è per noleggio: non dice quanto incassa il negozio in tutto. Per quello serve `sum`.", from: "funzioni" },
        { say: "Con pochi noleggi basta uno molto caro per alzare la media: serve sapere quanti sono, con `count`.", from: "funzioni" },
        { say: "`avg` salta i null: i noleggi non ancora pagati non ci sono, e il risultato non lo segnala.", from: "null" },
        { say: "`count(*)` accanto a `count(paid)` fa vedere quanti ne mancano.", from: "null" },
        { say: "`min` e `max` mostrano se la media la fa un caso solo.", from: "funzioni", bonus: true },
        { say: "Bergamo è aperto da due settimane: si confronta lo stesso periodo, con una condizione sulla data in `where`.", from: "having", bonus: true },
      ],
    },
    path: [
      { from: "case", text: "Inventa tre noleggi per Bergamo che diano 95 di media. Quanto è facile?" },
      { from: "null", quote: "saltano i null", text: "I noleggi ancora fuori: dove sono, in quel 95?" },
      { from: "funzioni", quote: "il gruppo è lo stesso, e ognuna lo legge a modo suo", text: "Quali altre funzioni, sullo stesso gruppo, farebbero cambiare idea a te?" },
      { from: "so", text: "«Il negozio migliore»: per quale domanda? Quanto entra, quanto vale un noleggio, o quanto rende una bici?" },
    ],
    solution: { text: `Una media è il riassunto più comodo, e quello che nasconde di più: **quanti** erano, **chi** mancava, **quanto** erano diversi fra loro.

Tre colonne in più, \`count(*)\`, \`count(paid)\` e \`sum(paid)\`, non costano niente al server. E tolgono al collega la frase «rende più del doppio», prima ancora di discuterne.` },
    twin: {
      trains: ["impliciti", "piucolonne"],
      open: `Un'altra collega ha un metodo: «Quando esce l'errore \`must appear in the GROUP BY clause\`, copio la colonna in \`group by\` e riprovo, finché parte. Funziona sempre».`,
      ask: `Che cosa le risponderesti?`,
      work: { type: "why", model: "La query parte sempre, sì, ma cambia domanda. Ogni colonna aggiunta a group by fa caselle più piccole: se voglio i noleggi per negozio e aggiungo la data solo per vederla, ottengo i noleggi per negozio e giorno, e i totali che cercavo non ci sono più. Se poi la colonna è una chiave, come il numero del noleggio, ogni gruppo ha una riga sola e non sto raggruppando niente. L'errore in realtà fa una domanda: per questo gruppo, quale valore vuoi? Le risposte possibili sono tre. Se voglio davvero una riga per ogni valore, la colonna va in group by. Se ne voglio uno, per esempio la data più recente, va dentro una funzione come max. Se non mi serve, la tolgo dalla select. Prima di correggere direi a voce una riga per che cosa, e poi conterei le righe che escono.",
        points: [
          { say: "Ogni colonna in più in `group by` cambia i gruppi: la query parte, ma risponde a un'altra domanda.", from: "piucolonne" },
          { say: "Con una colonna quasi sempre diversa, come una data o una chiave, i gruppi diventano da una riga.", from: "mucchi" },
          { say: "Le strade sono tre: in `group by`, dentro una funzione, oppure via dalla `select`.", from: "impliciti" },
          { say: "Prima si decide «una riga per che cosa», poi si scrive.", from: "unacolonna" },
          { say: "Una colonna che dentro il gruppo è sempre uguale, come il cognome accanto alla chiave, si può aggiungere senza danni.", from: "piucolonne", bonus: true },
        ] },
      solution: "«Finché parte» è il segnale. Un errore del server è l'unico momento in cui ti avvisa: se lo fai tacere, il prossimo ad accorgersene sarà chi legge il report.",
    },
  },
];
