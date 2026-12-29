// Riconosci quello che si racconta di un join, e difendi una diagnosi
export const exercises = [
  {
    id: "racconto", part: "Riconosci", title: "La query raccontata da Davide", minutes: 7, trains: ["ordine", "valanga", "scrivere", "dove"],
    fresh: "La teoria dice le regole una alla volta. Qui le racconta qualcuno che la query l'ha scritta giusta, e la spiega con tre idee sbagliate.",
    open: `Davide ha scritto una query che funziona. In riunione la spiega a una persona appena arrivata, che prende appunti. Tu ascolti dal fondo della sala, e più di una volta alzeresti la mano.`,
    ask: `Tocca le frasi che non reggono, poi controlla. Sotto ognuna dovrai dire che cosa è vero.`,
    work: {
      type: "spot", by: "Davide, in riunione",
      parts: [
        { code: "SELECT t.rental_id, r.lname, b.model\nFROM rental t INNER JOIN rider r USING (rider_id)\n  INNER JOIN bike b USING (bike_id)", text: "Ho usato `using`, perché le colonne si chiamano allo stesso modo nelle due tabelle.", say: "È proprio il caso in cui si può." },
        { text: "Volendo il negozio di partenza basterebbe un'altra riga: `INNER JOIN shop s USING (shop_id)`.", wrong: true, say: "In `rental` una colonna `shop_id` non c'è.",
          fix: { answer: 2, options: [["Si può, ma solo se si toglie `INNER`", "Il tipo di join non c'entra con i nomi delle colonne."], ["Si può, ma darebbe il negozio di arrivo", "Non dà niente: il server si ferma."], ["Serve `ON t.out_shop_id = s.shop_id`: i nomi sono diversi", "La scorciatoia vale solo per nomi identici."]] } },
        { text: "`bike` si unisce a `rider`, che è la tabella scritta subito prima.", wrong: true, say: "`rider` non ha nessun numero di bici.",
          fix: { answer: 0, options: [["Si unisce al risultato del primo join, usando il `bike_id` che viene da `rental`", "La palla di neve: dentro ci sono già le colonne di tutte e due."], ["Si unisce a `rental`, e `rider` si aggiunge alla fine", "Il risultato è lo stesso, ma `rider` è già dentro quando arriva `bike`."], ["Si unisce a tutte e due, e il server sceglie", "Le colonne con cui unire le hai scritte tu."]] } },
        { text: "Se tolgo la parola `INNER`, le righe non cambiano.", say: "È il tipo predefinito. Scriverlo serve a chi legge." },
        { text: "Ho messo `rental` per prima, così il server parte da lì e la query va più veloce.", wrong: true, say: "L'ordine lo decide lui.",
          fix: { answer: 1, options: [["Andrebbe messa per prima la tabella più piccola", "Nemmeno quello cambia qualcosa."], ["L'ordine in cui le scrivi non conta: la tabella di partenza la sceglie il server", "Guarda le statistiche e decide. Per imporglielo servono comandi apposta, come `STRAIGHT_JOIN` in MySQL."], ["Parte sempre dall'ultima", "Non c'è una posizione fissa."]] } },
        { code: "WHERE b.kind = 'ebike'", text: "Questo filtro potrei metterlo nell'ultima `on`, al posto di `using`, e le righe sarebbero le stesse. Lo lascio qui perché si capisce meglio.", say: "Con un inner join è vero, e il motivo per lasciarlo è quello giusto." },
      ],
    },
    path: [
      { from: "scrivere", quote: "si chiama allo stesso modo nelle due tabelle", text: "Per ogni `using`: la colonna c'è, con quel nome, da tutte e due le parti?" },
      { from: "valanga", quote: "si unisce a quello che è uscito dal primo join", text: "La terza tabella: a che cosa si attacca?" },
      { from: "ordine", quote: "SQL è un linguaggio non procedurale", text: "Davide racconta l'ordine come se fossero istruzioni. Chi decide i passi?" },
      { from: "so", text: "Rimangono due frasi che sembrano sospette e parlano di cose che non cambiano il risultato. Provale nella testa: le righe sarebbero diverse?" },
    ],
    solution: { text: `La query è giusta e il racconto no. Succede spesso, e sembra innocuo finché qualcuno non ci costruisce sopra: la persona nuova domani scriverà \`USING (shop_id)\`, e passerà un pomeriggio a riordinare tabelle.` },
    traps: [{ try: ["3"], shown: "«Senza INNER diventa un'altra cosa»", say: "`JOIN` da solo è già un inner join." }],
    twin: {
      open: `La stessa riunione, un'altra query: l'elenco dei dipendenti con il loro capo.`, ask: `Che cosa non regge?`,
      work: { type: "spot", by: "Davide, venti minuti dopo",
        parts: [
          { code: "SELECT e.lname, mgr.lname\nFROM employee e INNER JOIN employee mgr\n  ON e.superior_emp_id = mgr.emp_id", text: "I due alias sono obbligatori: la tabella è la stessa.", say: "Senza, `lname` potrebbe essere dell'uno o dell'altro." },
          { text: "Il server fa una copia di `employee`, quindi con una tabella grande si riempie il disco.", wrong: true, say: "Non copia niente.",
            fix: { answer: 1, options: [["Fa una copia, ma la cancella subito", "Non la fa proprio."], ["Legge la stessa tabella due volte, con due nomi", "L'alias è un nome, non una copia."], ["Fa una copia solo delle colonne usate", "Neanche quella."]] } },
          { text: "Il presidente non esce, perché non ha un capo.", say: "Per lui il join fallisce." },
          { text: "Con diciotto dipendenti mi aspetto diciotto righe.", wrong: true, say: "Una persona è già fuori.",
            fix: { answer: 2, options: [["Trentasei, perché la tabella è letta due volte", "Ogni dipendente ha un capo solo, quindi una coppia sola."], ["Diciotto, con una riga mezza vuota", "Lo farebbe un outer join."], ["Diciassette: chi non ha un capo non ha una coppia", "È il numero che stampa il libro."]] } },
        ] },
      solution: "La terza e la quarta frase si contraddicono: se il presidente non esce, le righe non possono essere diciotto. Quando una spiegazione è lunga, controlla che stia in piedi con sé stessa.",
    },
  },
  {
    id: "di-piu-e-di-meno", part: "Difendi", title: "Quaranta righe in più, dodici clienti in meno", minutes: 9, trains: ["on", "esclusi", "cartesiano"],
    fresh: "La teoria mostra una riga che si perde e una che si raddoppia, separate. Qui succedono insieme, e il totale nasconde tutte e due.",
    open: `L'elenco dei clienti aveva 500 righe, una per cliente. Ieri hanno spostato i numeri di telefono in una tabella a parte, \`phone\`, perché qualcuno ne ha due. La query adesso è questa:

\`SELECT r.lname, p.number FROM rider r INNER JOIN phone p ON r.rider_id = p.rider_id\`

Le righe sono 540, e **dodici clienti non ci sono più**. Un collega: «Manca una condizione, è un prodotto cartesiano. Metti \`DISTINCT\` e passa».`,
    ask: `Rispondigli in poche righe: da dove vengono le righe in più, dove sono finiti i dodici, e perché \`DISTINCT\` non aiuta.`,
    work: {
      type: "why",
      model: "Non è un prodotto cartesiano: la condizione c'è, e con 500 clienti e altrettanti telefoni le righe sarebbero centinaia di migliaia. Le righe in più sono i clienti con due o tre numeri: il join tiene tutte le coppie valide, quindi escono una volta per telefono. I dodici sono quelli che un telefono non l'hanno lasciato: in `phone` non hanno nessuna riga, e un inner join tiene solo chi trova un compagno. `DISTINCT` non toglie le righe in più, perché il numero è diverso, e soprattutto non può far tornare chi manca. Bisogna decidere che cosa deve essere una riga del report, un cliente o un telefono. Per avere tutti i clienti serve un outer join.",
      points: [
        { say: "Le righe in più sono i clienti con più di un telefono: una riga per ogni coppia valida.", from: "on" },
        { say: "I dodici non hanno righe in `phone`, e un inner join lascia fuori chi non trova compagno.", from: "esclusi" },
        { say: "Non è un prodotto cartesiano: la condizione c'è, e le righe sarebbero 500 per il numero dei telefoni.", from: "cartesiano" },
        { say: "`DISTINCT` toglie righe uguali. Queste sono diverse, e quelle che mancano non le può inventare.", from: "on" },
        { say: "Va deciso che cos'è una riga del report: un cliente, o un telefono.", from: "on", bonus: true },
        { say: "Per tenere anche chi non ha un telefono serve un outer join, che è nel capitolo 10.", from: "esclusi", bonus: true },
      ],
    },
    path: [
      { from: "case", text: "Fai il conto: 500 meno 12, e poi quante righe in più ci vogliono per arrivare a 540?" },
      { from: "on", quote: "Un join può anche moltiplicare le righe", text: "Da dove può venire una riga in più, se la condizione è giusta?" },
      { from: "esclusi", quote: "Niente coppia, niente riga", text: "E una riga in meno?" },
      { from: "so", text: "Un prodotto cartesiano vero, con queste due tabelle, quante righe darebbe?" },
    ],
    solution: { text: `Il conto: 488 clienti hanno almeno un telefono, e le altre 52 righe sono i numeri in più. La differenza che si vede è 40, ma sono **due cose diverse che si sommano**: una aggiunge, l'altra toglie.

Se i clienti senza telefono fossero stati 52, le righe sarebbero rimaste 500, e non se ne sarebbe accorto nessuno. Contare le righe serve, ma conta anche i clienti.` },
    twin: {
      open: `Un'altra persona propone: «Per non rischiare più, non dividiamo le tabelle. Mettiamo \`phone1\` e \`phone2\` dentro \`rider\`, così non serve nessun join».`,
      ask: `Che cosa risponderesti?`,
      work: { type: "why", model: "Il join sparisce da questa query e il problema passa nelle altre: per cercare di chi è un numero devi guardare due colonne, il terzo telefono non ha posto, e chi ne ha uno solo lascia una colonna vuota. La tabella a parte è la divisione giusta, e i join sono il modo di rimettere insieme i pezzi quando servono. Quello che va imparato è chiedersi, prima di ogni join, quanti compagni può trovare una riga: nessuno, uno o tanti.",
        points: [
          { say: "Due colonne non bastano al terzo telefono, e ogni ricerca deve guardarle tutte e due.", from: "ponte" },
          { say: "Dividere è giusto per salvare i dati: il join serve a tornare indietro quando vuoi vederli insieme.", from: "ponte" },
          { say: "Prima di un join chiediti quanti compagni può avere una riga: zero, uno, tanti.", from: "on" },
          { say: "Il rischio non sparisce: chi non ha telefono avrebbe due null, che nelle condizioni si perdono lo stesso.", from: "esclusi", bonus: true },
        ] },
      solution: "È il ragionamento del capitolo 2, visto dall'altra parte: là si divideva `person` da `favorite_food`, qui si paga il conto. È un conto piccolo, se sai quante righe aspettarti.",
    },
  },
];
