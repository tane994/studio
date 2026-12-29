// Difendi: un errore zittito, e una regola troppo comoda
export const exercises = [
  {
    id: "limit-uno", part: "Difendi", title: "«Ho messo limit 1 e adesso va»", minutes: 9, trains: ["scalare", "dentro"],
    fresh: "Negli esercizi prima correggevi la query. Qui l'ha già corretta un altro, l'errore è sparito, e bisogna spiegare perché è peggio.",
    open: `Il report del lunedì si è fermato: \`more than one row returned by a subquery used as an expression\`. La query cercava i conti aperti dal capo cassiere di Woburn:

\`WHERE open_emp_id = (SELECT emp_id FROM employee WHERE title = 'Head Teller' AND assigned_branch_id = 2)\`

Un collega ha aggiunto \`LIMIT 1\` nella subquery. «Adesso va. A Woburn hanno assunto un secondo capo cassiere, ma non c'entra.»`,
    ask: `Rispondigli in poche righe: che cosa diceva l'errore, che cosa fa adesso il report, e che cosa proporresti.`,
    work: {
      type: "why",
      model: "L'errore non era un guasto: diceva che la query si basava su una supposizione, cioè che a Woburn il capo cassiere fosse uno solo, e che quella supposizione non è più vera. Con LIMIT 1 il server prende uno dei due, e senza un order by non è nemmeno detto quale. Il report quindi parte, ma mancano tutti i conti aperti dall'altro, e nessuno lo vede, perché il risultato ha l'aspetto di sempre. Prima di toccare la query chiederei a chi lo legge che cosa vuole adesso. Se vuole i conti di tutti e due, basta mettere IN al posto di uguale. Se ne vuole uno preciso, bisogna cercarlo con qualcosa che identifica una persona sola, come il suo numero di impiegato. E guarderei se ci sono altre query con un uguale davanti a una subquery che cerca per titolo o per nome.",
      points: [
        { say: "L'errore segnalava una supposizione caduta: che ci fosse un solo capo cassiere.", from: "scalare" },
        { say: "Con `limit 1` se ne prende uno, e senza `order by` non si sa quale.", from: "scalare" },
        { say: "Il report adesso parte ma è incompleto, e niente lo fa notare.", from: "scalare" },
        { say: "Se servono tutti e due si scrive `in`. Se ne serve uno si cerca per chiave.", from: "lista" },
        { say: "La subquery eseguita da sola avrebbe mostrato le due righe, cioè la causa.", from: "dentro", bonus: true },
        { say: "Bisogna chiedere a chi legge il report che cosa vuole ora che i capi cassieri sono due.", from: "quadro", bonus: true },
      ],
    },
    path: [
      { from: "scalare", quote: "Il giorno in cui ne assumono un secondo", text: "Il collega dice che la nuova assunzione non c'entra. Che cosa risponderesti?" },
      { from: "case", text: "Immagina che i due abbiano aperto 7 e 5 conti. Quante righe aveva il report lunedì scorso, e quante ne avrà il prossimo?" },
      { from: "so", text: "Un report che si ferma e uno che dà metà dei conti: di quale ti accorgi prima?" },
    ],
    solution: { text: `Un errore è una domanda del server: «Me ne hai promesso uno, ne ho trovati due. Che faccio?» \`LIMIT 1\` risponde «prendine uno a caso», al posto di chi legge il report.

Il rimedio è una parola, \`IN\`, ma viene dopo la domanda giusta: **i conti di chi, adesso?**` },
    twin: {
      trains: ["correlata", "campanello", "quadro"],
      open: `Un'altra collega ha letto che le subquery correlate sono lente, «perché ripartono per ogni riga». Propone una regola per tutti: **niente subquery correlate, solo join**. Porta come esempio i clienti con almeno un noleggio.`,
      ask: `Che cosa le risponderesti?`,
      work: { type: "why", model: "Che una subquery correlata riparta per ogni riga è il modo giusto per capire il risultato, ma non è detto che il server lavori così: spesso la riscrive da solo come un join, e con exists si ferma al primo compagno che trova. Quindi la velocità si misura, guardando il piano con explain su dati veri, non si decide con una regola. Poi c'è il risultato, che viene prima della velocità. Nel suo esempio il join dà una riga per ogni noleggio, quindi un cliente venuto tre volte esce tre volte, e per rimediare bisogna aggiungere un distinct, che ha un costo anche lui. Exists dice proprio quello che si vuole sapere, se c'è almeno un noleggio. Per i clienti senza noleggi un inner join non basta nemmeno, mentre not exists sì. Terrei una regola diversa: join quando servono colonne di tutte e due le tabelle, exists quando serve solo un sì o un no.",
        points: [
          { say: "«Una volta per riga» spiega il risultato, non sempre il lavoro vero: il server può riscriverla come un join.", from: "correlata" },
          { say: "La velocità si controlla con `explain` sui dati veri, caso per caso.", from: "correlata" },
          { say: "Il join dà una riga per ogni noleggio: i clienti si ripetono. `exists` no.", from: "campanello" },
          { say: "Join se servono colonne da tutte e due le tabelle, `exists` se basta un sì o un no.", from: "quadro" },
          { say: "Per chi **non** ha noleggi l'`inner join` non può rispondere, `not exists` sì.", from: "campanello", bonus: true },
        ] },
      solution: "Le regole che cominciano con «mai» fanno comodo, perché evitano di guardare. Qui bastano due domande: il risultato è quello giusto? E il piano, che cosa dice?",
    },
  },
];
