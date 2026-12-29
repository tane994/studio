// Segui e prevedi: che cosa succede dentro mezzo secondo, e quante pagine apre un indice
import { opened } from "./models.js";
import { ByHand, HalfSecond, Register } from "./views.jsx";

const LOST = 240;                                     // uno su cento, di 24.000
export const exercises = [
  {
    id: "mezzo-secondo", part: "Segui e prevedi", title: "Mezzo secondo", minutes: 8, trains: ["programmi", "dizionario", "ottimizzatore"],
    fresh: "La teoria racconta il toolkit, il dizionario e l'ottimizzatore in tre lezioni diverse. Qui lavorano nello stesso mezzo secondo, e bisogna capire quando può entrare il valore che viaggia a parte.",
    open: `Nell'app della biblioteca una lettrice tocca «I miei prestiti», e mezzo secondo dopo vede la lista. Il codice l'hai scritto tu: passa al toolkit la query, \`SELECT start_date, days FROM loan WHERE reader_id = $1\`, e a parte il numero della lettrice, il 3. Poi aspetta. Qui sotto c'è quello che succede mentre aspetta, in disordine. **E c'è un passo che non succede mai.**`,
    ask: `Metti in fila i passi, da quando la query parte a quando la lista compare. La fila viene seguita un passo alla volta, e si ferma dove manca qualcosa.`,
    work: {
      type: "order", view: HalfSecond, ms: 1500,
      steps: [
        { id: "manda", text: "Il toolkit porta al server il testo della query e, separato, il numero della lettrice." },
        { id: "capisce", text: "Il server legge il testo, e controlla nel dizionario dei dati che quella tabella e quelle colonne esistano.", needs: { manda: "Al server non è ancora arrivato niente. E prima del server quel testo non lo legge nessuno: per il tuo codice è una stringa come un'altra." } },
        { id: "valore", text: "Il numero della lettrice prende il posto di `$1`.", needs: { manda: "Il numero è ancora nel tuo codice. Il posto di `$1` è nel server.", capisce: "Se il valore entra prima, diventa testo anche lui, e il server lo legge come se fosse SQL. A chi scrive `3 OR 1=1` al posto del numero restituirebbe i prestiti di tutti." } },
        { id: "sceglie", text: "L'ottimizzatore sceglie da che parte passare.", needs: { manda: "Fra quali strade? Non c'è ancora nessuna domanda.", capisce: "Fra quali strade? Nessuno ha ancora guardato di quale tabella si parla, né che indici ha." } },
        { id: "legge", text: "Si aprono le pagine, dal disco o dalla memoria, e restano le righe giuste.", needs: { sceglie: "Da quale pagina comincia? Nella query non c'è scritto, e nessuno ha ancora scelto.", valore: "Le righe di chi? Al posto di `$1` non c'è ancora nessun numero." } },
        { id: "torna", text: "Il risultato fa la strada al contrario, e il toolkit lo trasforma in un array di oggetti.", needs: { legge: "Quale risultato? Non è ancora stata letta nemmeno una riga." } },
        { id: "lista", text: "Un ciclo passa su ogni riga, e costruisce la lista.", needs: { torna: "Il ciclo non ha righe su cui passare: sono ancora nel server." } },
        { id: "indice", text: "Il tuo codice indica al server quale indice usare.", extra: "Questo non succede. Il tuo codice dice quali righe vuole, e non come trovarle. Che cosa conviene lo decide l'ottimizzatore, dentro il server." },
      ],
    },
    path: [
      { from: "programmi", quote: "Il toolkit di solito non legge l'SQL: lo consegna", text: "Per il tuo codice, e per il toolkit, la query è un testo qualsiasi. Il primo che prova a capirla è il server." },
      { from: "ottimizzatore", quote: "guarda come sono fatte le tabelle e quali indici ci sono", text: "L'ottimizzatore sceglie guardando come sono fatte le tabelle e quali indici ci sono. Quindi prima bisogna sapere di quale tabella si parla." },
      { from: "dizionario", quote: "quali tabelle ci sono, con quali colonne, di che tipo", text: "Quali tabelle ci sono, e con quali colonne, sta scritto nel dizionario dei dati." },
      { from: "programmi", quote: "Il valore viaggia separato dal testo", text: "Il testo e il valore viaggiano separati, ed è una difesa: chi usa l'app decide il valore, e non deve poter decidere la query." },
      { from: "so", text: "Allora quando può entrare il valore, prima o dopo che il testo è stato capito? E degli altri passi chiediti la stessa cosa: di che cosa ha bisogno, e chi glielo dà?" },
    ],
    solution: {
      text: `Il passo che inganna di più è quello del numero. Viene naturale pensare che il numero vada infilato nel testo, e che il server riceva una query già completa. Se fosse così, chi scrive il valore scriverebbe anche un pezzo di query. Arrivando dopo, quando il testo è già stato capito, un valore resta un valore, qualunque cosa contenga.

Due passi invece si possono scambiare: il numero può entrare prima o dopo che la strada è stata scelta. PostgreSQL di solito aspetta il numero, perché anche quello conta: una lettrice con tre prestiti e una con tremila possono meritare strade diverse.

È una buona risposta alla domanda «che cosa succede quando la tua API interroga il database». E ti dice dove guardare quando la lista è lenta. Un ciclo che gira su mille righe è nel tuo codice, mille pagine aperte per tre righe sono nel server.`,
    },
    traps: [
      { try: ["manda", "valore", "capisce", "sceglie", "legge", "torna", "lista"], shown: "«Il server riceve la query con il numero già dentro.»", say: "È quello che succede quando incolli il valore nella stringa. Con `$1` arrivano separati, e il server capisce il testo quando il posto è ancora vuoto." },
      { try: ["manda", "sceglie", "capisce", "valore", "legge", "torna", "lista"], shown: "«Prima si sceglie la strada, poi si guardano le tabelle.»", say: "La scelta dipende da che cosa c'è: quanto è grande la tabella, quali indici ha. Prima si guarda, poi si sceglie." },
      { try: ["manda", "capisce", "valore", "indice", "sceglie", "legge", "torna", "lista"], shown: "«L'indice l'ho creato io, quindi dico io quando usarlo.»", say: "Crearlo tocca a te. Usarlo o no lo decide l'ottimizzatore, ogni volta." },
    ],
    twin: {
      open: "Adesso niente server: ci sei tu, con le quattro tabelle della banca stampate su carta. Chiama l'ufficio antifrode. Il **25 marzo** da un conto sono usciti **1.000 dollari** in un colpo, e vogliono sapere di chi è quel conto, e di che tipo.",
      ask: "Metti in fila le mosse per rispondere. Anche qui ce n'è una che non porta da nessuna parte.",
      work: {
        type: "order", view: ByHand, ms: 1100,
        steps: [
          { id: "movimento", text: "In `transaction` cerchi la riga del 25 marzo da 1.000 dollari, e leggi di quale conto è." },
          { id: "conto", text: "In `account` cerchi quel conto, e leggi due codici: di chi è, e di che tipo è.", needs: { movimento: "Quale conto? Sono cinque, e non sai ancora quale cercare." } },
          { id: "cliente", text: "In `customer` cerchi il numero del cliente, e leggi il nome.", needs: { conto: "Quale numero? Sul movimento c'è scritto il conto, non il cliente." } },
          { id: "tipo", text: "In `product` cerchi il codice del prodotto, e leggi che tipo di conto è.", needs: { conto: "Quale codice? Sul movimento non c'è." } },
          { id: "rispondi", text: "Richiami l'ufficio, con tutte e due le risposte.", needs: { cliente: "Il nome non ce l'hai ancora.", tipo: "Hai il nome. Ti hanno chiesto anche che tipo di conto è." } },
          { id: "nome", text: "In `transaction` cerchi il nome del cliente.", extra: "Lì il nome non c'è. Un movimento sa di quale conto è, e il conto sa di chi è." },
        ],
      },
      solution: "È la ricerca della teoria, al contrario: là si partiva da un nome, qui si arriva a un nome. Le tabelle e i confronti sono gli stessi, perché un valore si può confrontare nei due versi. Il nome e il tipo di conto si possono cercare in qualunque ordine: nessuno dei due ha bisogno dell'altro.",
    },
  },
  {
    id: "uno-su-cento", part: "Segui e prevedi", title: "Uno su cento", minutes: 7, trains: ["ottimizzatore", "carta", "nastri"],
    fresh: "Nella teoria l'indice si ignora quando servono tre righe su quattro. Qui ne serve una su cento, sembra pochissimo, e bisogna aprire più di metà delle pagine: contano dove stanno le righe, non solo quante sono.",
    open: `In dieci anni la biblioteca ha registrato **24.000 prestiti**, uno dopo l'altro, in ordine di data. Sul disco occupano **240 pagine**, cento prestiti per pagina. **Uno su cento non è mai tornato**: sono 240 libri, sparsi negli anni. Vuoi l'elenco. C'è un indice che dice in quali pagine stanno, così le altre non si aprono.`,
    ask: `Prima di cercare, di' quante pagine si apriranno. Poi premi «Vediamo»: l'indice manda alle pagine giuste, e tu le vedi aprirsi.`,
    work: {
      type: "forecast", view: Register, lost: LOST, each: 100, of: "mai tornati",
      asks: [
        { id: "sparsi", q: "Quante pagine si aprono, per trovare i 240 libri mai tornati?", got: () => { const n = opened("sparsi", LOST); return n < 24 ? 0 : n < 230 ? 1 : 2; },
          options: [["Due o tre: l'uno per cento di 240", "Basterebbero se quei 240 fossero uno di fila all'altro. Sono sparsi in dieci anni, quindi stanno in tante pagine diverse."], ["Circa 150: più di metà", "In media ce n'è uno per pagina. Ma in qualcuna ne capitano due o tre, e allora qualcun'altra resta senza: sono quelle le pagine che risparmi."], ["Tutte e 240: una per ogni libro", "Servirebbe che fossero proprio uno per pagina. Nessuno li ha distribuiti così: dove ne capitano due, un'altra pagina resta senza."]] },
        { id: "fila", q: "In un'altra biblioteca i numeri sono gli stessi, ma quei 240 libri li ha presi una scuola: **tutti la stessa mattina**. Quante pagine si aprono?", unit: "pagine", tol: 1, got: () => opened("fila", LOST), say: "Registrati uno dopo l'altro, cento per pagina, stanno tutti in tre pagine vicine.",
          slips: [{ got: () => opened("sparsi", LOST), say: "Quello vale se sono sparsi. Qui sono stati registrati uno dopo l'altro, la stessa mattina: dove finiscono?" }, { got: () => 240, say: "Una pagina per libro? In una pagina ce ne stanno cento, e questi sono di fila." }, { got: () => 24, say: "In una pagina ci stanno cento prestiti, non dieci." }] },
        { id: "cinque", q: "Torna alla prima biblioteca. I libri mai tornati diventano **cinque su cento**, sempre sparsi. Quante pagine fa risparmiare l'indice?", got: () => { const n = 240 - opened("sparsi", 5 * LOST); return n > 200 ? 0 : n > 20 ? 1 : 2; },
          options: [["Quasi tutte: gli altri 95 non interessano", "Non interessano 95 prestiti su cento. Le pagine sono un'altra cosa: basta un libro mai tornato perché una pagina vada aperta."], ["Circa metà", "Con uno su cento se ne salvava già meno di metà. E adesso i libri da trovare sono cinque volte tanti."], ["Quasi nessuna", "In media ce ne sono cinque in ogni pagina. Trovarne una senza nemmeno uno è rarissimo."]] },
      ],
    },
    path: [
      { from: "nastri", quote: "il posto dove stanno i dati è lento", text: "Il posto dove stanno i dati è lento. Quindi la fatica si misura in **pagine da aprire**, non in righe trovate." },
      { from: "carta", quote: "un'altra copia, in un altro ordine, che dice dove guardare", text: "Un indice dice dove guardare, e basta. Una pagina con dentro anche una sola riga giusta va aperta." },
      { from: "case", text: "240 libri in 240 pagine: quanti sono, in media, per pagina? E ti aspetti che siano proprio uno per pagina, tutte uguali?" },
      { from: "so", text: "Se in una pagina ne capitano due, da qualche parte ce n'è una senza. Solo quelle senza si risparmiano. Che cosa succede al loro numero se i libri sono cinque volte tanti? E se stanno tutti vicini?" },
    ],
    solution: {
      text: `«Uno su cento» sembra poco, e invece no: in una pagina ci stanno cento righe, quindi più di metà delle pagine ne contiene almeno una. Un indice fa risparmiare davvero in due casi: quando le righe cercate sono **pochissime**, o quando stanno **vicine**.

Su PostgreSQL 19 la stessa tabella dà gli stessi numeri: 153 pagine se i libri sono sparsi, 3 se sono di fila. L'indice lo usa comunque finché le righe cercate non arrivano a circa metà. Le pagine a quel punto si aprono tutte da un pezzo, ma almeno non deve controllare una per una le righe che non c'entrano. Oltre, legge la tabella in fila.

Quando ti chiedono se un indice servirà, la domanda da fare non è solo «quante righe torneranno?». È anche «dove stanno?».`,
    },
    traps: [
      { try: { sparsi: 0 }, shown: "«L'uno per cento delle righe sta nell'uno per cento delle pagine.»", say: "Solo se sono tutte vicine. Sparse, ognuna si porta dietro una pagina intera." },
      { try: { fila: "153" }, shown: "«Sono gli stessi numeri, quindi le stesse pagine.»", say: "Il numero dei libri è lo stesso, il posto no. Registrati la stessa mattina, stanno uno accanto all'altro." },
      { try: { cinque: 0 }, shown: "«Il 95% dei prestiti non serve, quindi il 95% delle pagine si salta.»", say: "Una pagina si salta solo se non contiene nessuna delle righe cercate. Con cinque su cento, quasi tutte ne contengono almeno una." },
    ],
    twin: {
      open: "L'hotel ha **12.000 prenotazioni** in **240 pagine**, cinquanta per pagina, in ordine di arrivo. Quelle cancellate sono **120**, sparse. C'è un indice che dice dove stanno.",
      ask: "Prevedi, poi guarda.",
      work: {
        type: "forecast", view: Register, lost: 120, each: 50, of: "cancellate",
        asks: [
          { id: "sparse", q: "Quante pagine si aprono per trovare le 120 cancellate?", got: () => { const n = opened("sparsi", 120, 50); return n < 12 ? 0 : n < 115 ? 1 : 2; },
            options: [["Due o tre: ce ne stanno cinquanta per pagina", "Se fossero una di fila all'altra. Sono sparse."], ["Un po' meno di cento", "Una ogni due pagine, in media. Qualche pagina ne ha due, quindi quelle da aprire sono un po' meno di 120."], ["Più di duecento", "Le cancellate sono 120. Anche se stessero tutte in pagine diverse, più di 120 non se ne aprono."]] },
          { id: "vicine", q: "E se le avesse prenotate tutte la stessa agenzia, una dopo l'altra?", unit: "pagine", tol: 1, got: () => opened("fila", 120, 50), say: "Centoventi di fila, cinquanta per pagina: stanno tutte in tre pagine.", slips: [{ got: () => opened("sparsi", 120, 50), say: "Così conti quelle sparse. Una dopo l'altra stanno nelle stesse pagine." }] },
        ],
      },
      solution: "Le cancellate sono sempre una su cento, eppure stavolta l'indice salva più di metà delle pagine. È cambiato quante righe stanno in una pagina: cinquanta invece di cento.",
    },
  },
];
