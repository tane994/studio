// Riconosci quello che il capitolo mostra soltanto, e difendi una scelta
export const exercises = [
  {
    id: "ricerca-spiegata", part: "Riconosci", title: "La ricerca, riga per riga", minutes: 8, trains: ["regex", "lettere", "uguale", "isnull", "jolly"],
    fresh: "La teoria presenta un operatore per volta. Qui sono tutti nella stessa query, spiegati da chi l'ha scritta, con tre errori credibili.",
    open: `Nel codice del noleggio trovi la query della ricerca clienti, in PostgreSQL. Le espressioni regolari non devi saperle scrivere, ma leggerne una corta sì. Chi l'ha scritta te la spiega.`,
    ask: `Tocca le frasi che non reggono, poi controlla. Sotto ognuna dovrai dire che cosa è vero.`,
    work: {
      type: "spot", by: "Giulia, che l'ha scritta a marzo",
      parts: [
        { code: "SELECT r.lname, t.start_date\nFROM rider r INNER JOIN rental t\n  ON r.rider_id = t.rider_id", text: "Questo primo uguale non filtra: dice quale noleggio va con quale cliente.", say: "È una condizione di join. Quelle di filtro stanno in `where`." },
        { code: "WHERE r.lname ~ '^[RS]'", text: "Cognomi che cominciano per R o per S.", say: "`^` fissa l'inizio, le quadre dicono «uno di questi caratteri»." },
        { text: "Se passiamo a MySQL questa riga resta com'è: le espressioni regolari sono uguali dappertutto.", wrong: true, say: "L'espressione può restare, l'operatore no.",
          fix: { answer: 1, options: [["Le espressioni regolari esistono solo in PostgreSQL", "Ce le hanno tutti i database più usati."], ["Va cambiato l'operatore: lì si scrive `REGEXP`", "`'^[RS]'` va bene lo stesso. Ogni server ha il suo modo di chiamarla."], ["Va riscritta con `LIKE '[RS]%'`", "Quella è la forma di SQL Server. In MySQL le quadre, dentro `like`, sono caratteri normali."]] } },
        { code: "  AND LEFT(r.phone, 4) = '0341'", text: "Le prime quattro cifre del telefono. Si poteva scrivere anche `LIKE '0341%'`.", say: "Per l'inizio di una stringa dicono la stessa cosa." },
        { text: "Chi non ha lasciato il telefono passa, perché lì non c'è niente da confrontare.", wrong: true, say: "Se non c'è niente da confrontare, la condizione non è vera.",
          fix: { answer: 2, options: [["Passa solo se il telefono è una stringa vuota", "Le prime quattro lettere di una stringa vuota sono una stringa vuota, diversa da `0341`."], ["La query si ferma con un errore", "Null è permesso ovunque: nessun errore, e nemmeno un avviso."], ["Resta fuori: `left` di null è null, e null non è uguale a niente", "Il risultato è «non lo so», e `where` tiene solo i sì."]] } },
        { code: "  AND r.lname NOT LIKE '%i'", text: "Fuori i cognomi che finiscono per i.", say: "`%` davanti, quindi conta solo la fine." },
        { text: "Rossini però resta: ha una i in mezzo, e lo stampino guarda la prima che trova.", wrong: true, say: "Il soffietto si allunga quanto serve per arrivare in fondo.",
          fix: { answer: 0, options: [["È escluso: basta che ci sia un modo di far entrare la parola nello stampino", "`%` prende `Rossin`, e la `i` è l'ultima."], ["Resta, ma solo in PostgreSQL", "`%` lavora allo stesso modo ovunque."], ["È escluso perché ha due i", "Ne basterebbe una, purché fosse in fondo."]] } },
      ],
    },
    path: [
      { from: "uguale", quote: "dice quali righe delle due tabelle vanno insieme", text: "Prima separa gli uguali: quale lega e quale filtra?" },
      { from: "regex", quote: "Ogni server ha il suo operatore", text: "Le espressioni regolari i database le hanno prese in prestito, ognuno a modo suo." },
      { from: "isnull", quote: "Un'espressione può essere null, ma non può mai essere uguale a null", text: "Per il telefono: che cosa risponde `left`, se non c'è niente da tagliare?" },
      { from: "so", text: "Per lo stampino prova a farci entrare Rossini, tu, un pezzo alla volta. C'è un modo?" },
    ],
    solution: { text: `Le tre frasi sbagliate hanno la stessa causa: raccontano quello che **sembra ragionevole**, non quello che fa il server. Per lui conta se la condizione è vera. Niente telefono, niente vero.

La seconda si trova in quasi ogni ricerca scritta di fretta: i clienti senza telefono non si trovano più, e nessuno sa perché.` },
    traps: [{ try: ["1"], shown: "«Rossi con R o S, un'espressione troppo semplice per essere giusta»", say: "`'^[RS]'` fa proprio quello che dice." }],
    twin: {
      open: `La settimana dopo tocca alla query dei conti.`, ask: `Che cosa non regge?`,
      work: { type: "spot", by: "Davide, che ha fretta",
        parts: [
          { code: "WHERE a.product_cd IN ('CHK', 'SAV', 'CHK')", text: "`CHK` c'è due volte per sbaglio, ma non cambia niente.", say: "Ogni riga viene provata una volta." },
          { code: "  AND a.avail_balance BETWEEN 1000 AND 5000", text: "Mille compreso, cinquemila escluso.", wrong: true, say: "`between` comprende tutti e due i bordi.",
            fix: { answer: 0, options: [["Sono compresi tutti e due", "È come scrivere `>=` e `<=`."], ["Sono esclusi tutti e due", "Quello è `>` e `<`."], ["Dipende dal tipo della colonna", "La regola è la stessa per numeri, date e stringhe."]] } },
          { code: "  AND a.close_date IS NULL", text: "Solo i conti ancora aperti: la data di chiusura non c'è.", say: "È la forma giusta." },
          { text: "Si può scrivere anche `close_date = NULL`, è solo più lento.", wrong: true, say: "Non è più lento: non è mai vero.",
            fix: { answer: 2, options: [["È uguale, ma solo in MySQL", "Nemmeno lì."], ["Dà un errore", "Sarebbe meglio, almeno te ne accorgeresti."], ["Non è mai vero, e la query restituirebbe zero righe", "Basta una condizione non vera in una fila di `and`."]] } },
        ] },
      solution: "Una condizione sbagliata unita con `and` svuota tutto, e si nota. La stessa, unita con `or`, sparisce nel mucchio.",
    },
  },
  {
    id: "report-vuoto", part: "Difendi", title: "Il report che si è svuotato", minutes: 8, trains: ["notin", "sfugge", "isnull", "insubquery"],
    fresh: "La teoria lo dice in un riquadro di quattro righe. Qui va spiegato a qualcuno che vede solo un report vuoto, e che ha già dato la colpa ad altro.",
    open: `Il report «clienti mai tornati» usa questa condizione:

\`WHERE rider_id NOT IN (SELECT rider_id FROM rental WHERE start_date >= '2026-01-01')\`

Per un anno ha funzionato. Ieri qualcuno ha registrato un noleggio **senza cliente**, con \`rider_id\` vuoto, e da allora il report ha zero righe. Il collega: «Ho riavviato il server e non cambia, sarà un problema di permessi».`,
    ask: `Rispondigli in poche righe: perché il report è vuoto, perché non c'è nessun errore, e come si sistema.`,
    work: {
      type: "why",
      model: "Non sono i permessi: con un permesso mancante avresti un errore, qui la query viene eseguita e risponde zero righe. La lista della subquery da ieri contiene un null. Per ogni cliente il server deve poter dire che è diverso da tutti i valori della lista, e per quel null la risposta è «non lo so». Quindi per nessun cliente la condizione è vera. Si sistema nella subquery, aggiungendo `AND rider_id IS NOT NULL`. Poi va deciso se un noleggio senza cliente è permesso: se no, la colonna va dichiarata `not null`, e il problema non torna.",
      points: [
        { say: "Nella lista che produce la subquery adesso c'è un null.", from: "sfugge" },
        { say: "`not in` chiede di essere diverso da **tutti** i valori, e «diverso da null» non è mai vero.", from: "notin" },
        { say: "Non è un errore: la query funziona, e la sua risposta è zero righe. Un problema di permessi darebbe un messaggio.", from: "isnull" },
        { say: "Rimedio: togliere i null dalla lista, con `rider_id IS NOT NULL` nella subquery.", from: "sfugge" },
        { say: "Rimedio che dura: decidere se la colonna può essere vuota, e altrimenti dichiararla `not null`.", from: "sfugge", bonus: true },
      ],
    },
    path: [
      { from: "case", text: "Che cosa è cambiato ieri? Una riga sola, in `rental`. Che cosa aggiunge alla lista?" },
      { from: "notin", quote: "Dev'essere diverso da tutti", text: "Srotola il `not in` in tanti confronti: diverso dal primo, **e** diverso dal secondo, **e** così via." },
      { from: "isnull", quote: "Un'espressione può essere null, ma non può mai essere uguale a null", text: "Uno di quei confronti è con null. Che risposta dà?" },
      { from: "so", text: "In una fila di `and`, quante condizioni non vere bastano perché non passi nessuno? E perché con `in`, che usa `or`, non succede?" },
    ],
    solution: { text: `\`rider_id NOT IN (3, 5, NULL)\` vuol dire: diverso da 3, **e** diverso da 5, **e** diverso da null. L'ultima non è mai vera, quindi non passa nessuno.

Con \`in\` il null non fa danni, perché lì i confronti sono uniti da \`or\` e ne basta uno. È per questo che il guaio sta nascosto: la stessa subquery, in un'altra query, continua a funzionare.` },
    twin: {
      open: `Un'altra persona propone di scrivere, al posto di null, un valore finto: \`rider_id = 0\` per i noleggi senza cliente, e \`end_date = '9999-12-31'\` per quelli aperti. «Così null non ci dà più fastidio».`,
      ask: `Che cosa risponderesti?`,
      work: { type: "why", model: "Il fastidio cambia posto. Con una data finta la durata media dei noleggi diventa di migliaia di anni, e un filtro come `end_date > '2026-01-01'` prende anche quelli ancora aperti: ogni query deve ricordarsi di escludere quel valore, e chi arriva dopo non lo sa. Con null almeno il database sa che il valore manca. Preferisco tenere null, dichiarare `not null` le colonne che devono esserci sempre, e nelle condizioni scrivere che fine fanno le righe senza valore.",
        points: [
          { say: "Un valore finto è un valore: entra nei confronti, nei calcoli e nelle liste come gli altri.", from: "null" },
          { say: "Bisogna ricordarsi di escluderlo in ogni query, e niente lo segnala.", from: "sfugge" },
          { say: "Null dice la verità: il valore non c'è, e c'è un operatore per chiederlo.", from: "isnull" },
          { say: "Dove il valore è obbligatorio, la soluzione è `not null`.", from: "null", bonus: true },
        ] },
      solution: "Un segnaposto inventato sembra comodo a chi lo scrive. Lo paga chi, due anni dopo, calcola una media.",
    },
  },
];
