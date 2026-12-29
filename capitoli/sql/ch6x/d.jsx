// Difendi: un controllo che dice sempre di sì
export const exercises = [
  {
    id: "zero-differenze", part: "Difendi", title: "«Zero differenze, cancello tutto»", minutes: 9, trains: ["except", "exceptall", "mistero"],
    fresh: "Gli esercizi prima di questo chiedono di scrivere il controllo. Qui il controllo c'è già, dà la risposta che tutti speravano, e va smontato a parole.",
    open: `Un collega ha copiato i movimenti di cassa nel sistema nuovo. La tabella non ha un numero di riga: solo \`day\` e \`amount\`. Per controllare ha eseguito:

\`SELECT day, amount FROM old_till EXCEPT SELECT day, amount FROM new_till\`

**Zero righe.** «La copia è perfetta. Cancello la vecchia.»`,
    ask: `Rispondigli in poche righe: che cosa ha dimostrato, che cosa può essere andato storto lo stesso, e come lo controlleresti tu.`,
    work: {
      type: "why",
      model: "Ha dimostrato solo che ogni riga vecchia compare almeno una volta nella nuova. Non sa quante volte: se il 4 luglio c'erano tre incassi da 25 euro e ne è arrivato uno, except dà zero righe lo stesso, perché cancella tutte le copie. E ha guardato in una direzione sola: se nella nuova ci sono righe in più, per esempio perché l'importazione è partita due volte, questa query non le vede. Io userei except all, nei due versi: vecchia meno nuova e nuova meno vecchia. Se tutte e due danno zero righe, le due tabelle hanno le stesse righe, lo stesso numero di volte. Prima di cancellare confronterei anche il numero di righe, che costa poco, e terrei la vecchia ancora per qualche tempo.",
      points: [
        { say: "Zero righe vuol dire che ogni riga vecchia c'è almeno una volta nella nuova, e niente di più.", from: "except" },
        { say: "`except` non conta le copie: due incassi uguali su tre possono mancare senza che si veda.", from: "exceptall" },
        { say: "Il controllo guarda in una direzione sola: le righe in più nella nuova non escono.", from: "mistero" },
        { say: "Serve `except all`, nei due versi.", from: "exceptall" },
        { say: "Contare le righe delle due tabelle è un primo controllo che costa poco.", from: "unionall", bonus: true },
        { say: "Cancellare non si annulla: la vecchia si tiene finché la nuova non ha lavorato per un po'.", from: "except", bonus: true },
      ],
    },
    path: [
      { from: "case", text: "Prova a immaginare una copia rovinata che passa il controllo. Bastano tre righe." },
      { from: "exceptall", quote: "Se c'è, spariscono tutte le sue copie", text: "Prova con gli incassi del 4 luglio: tre da 25 nella vecchia, uno nella nuova. Quante righe stampa la query?" },
      { from: "except", quote: "è l'unica in cui l'ordine conta", text: "E se la nuova ha una riga che nella vecchia non c'è?" },
      { from: "so", text: "Che cosa dovrebbe dare zero, perché tu cancellassi la tabella tranquillamente?" },
    ],
    solution: { text: `Il collega ha preso un controllo che **può solo trovare certi errori**, e ha letto il silenzio come una prova.

Vale per tutti i controlli: prima di fidarti di uno zero, chiediti quale errore lo farebbe diventare uno. Se l'errore che temi non è in quella lista, il controllo non serve.` },
    twin: {
      trains: ["union", "precedenza"],
      open: `Un altro collega vuole una regola per tutti: «Da oggi scriviamo sempre \`union\` e mai \`union all\`. Così i doppioni non ci sono più, e nessuno deve pensarci».`,
      ask: `Che cosa gli risponderesti?`,
      work: { type: "why", model: "I doppioni non sono sempre un errore. Se le righe sono fatti, come incassi, movimenti o visite, due righe uguali sono due fatti, e union ne butta via uno senza dire niente: i totali diventano più bassi. Poi union deve confrontare tutte le righe, e su tabelle grandi è lavoro sprecato quando si sa già che doppioni non ce ne sono. E non basta nemmeno a garantire che non ci siano: dipende dalle colonne scelte e dalla posizione, perché union pulisce solo quello che è già arrivato. La regola che proporrei è l'opposto: union all di base, e union quando qualcuno sa dire quali doppioni vuole togliere.",
        points: [
          { say: "Due righe uguali possono essere due fatti: con `union` i totali si abbassano in silenzio.", from: "union" },
          { say: "`union` confronta tutte le righe, un lavoro inutile se doppioni non ce ne possono essere.", from: "union" },
          { say: "Meglio la regola opposta: `union all` di base, `union` quando sai quali doppioni togliere.", from: "unionall" },
          { say: "`union` toglie solo righe uguali in tutte le colonne scelte: una colonna in più e il doppione resta.", from: "composta", bonus: true },
          { say: "Con più query conta anche dove sta: pulisce solo quello che è già arrivato.", from: "precedenza", bonus: true },
        ] },
      solution: "«Così nessuno deve pensarci» è il segnale. Fra i due operatori c'è una domanda, «due righe uguali sono la stessa cosa?», e una regola fissa non la toglie: la nasconde.",
    },
  },
];
