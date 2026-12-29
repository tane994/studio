// Riconosci quello che il capitolo mostra soltanto, e difendi le scelte
export const exercises = [
  {
    id: "vista-spiegata", part: "Riconosci", title: "Il collega spiega una vista", minutes: 8, trains: ["vista", "gruppi", "legame", "nomignoli", "subquery", "tipi", "clausole"],
    fresh: "Il capitolo mostra vista, join, gruppi e subquery in quattro query diverse, e non chiede ancora di scriverle. Qui sono insieme, e qualcuno le spiega con tre errori credibili.",
    open: `Nel progetto della banca trovi queste due istruzioni. Non devi saperle scrivere: gruppi, join e subquery hanno i loro capitoli. Però **leggerle** puoi già. Un collega te le spiega, molto sicuro.`,
    ask: `Tocca le frasi che non reggono, poi controlla. Sotto ognuna dovrai dire che cosa è vero.`,
    work: {
      type: "spot", by: "Davide, che ha fretta",
      parts: [
        { code: "CREATE VIEW dept_size AS\nSELECT d.name, count(e.emp_id) num_employees", text: "`num_employees` è il nome che diamo al conteggio. È un alias: manca `as`, ma va bene.", say: "`as` è facoltativo." },
        { code: "FROM department d INNER JOIN employee e\n  ON d.dept_id = e.dept_id", text: "Dopo questa riga `d` ed `e` restano: nella prossima query puoi scrivere `SELECT * FROM e`.", wrong: true, say: "Un nomignolo dato in `from` vive dentro quella query.",
          fix: { answer: 2, options: [["Restano, ma solo per chi ha creato la vista", "Un alias non appartiene a una persona."], ["Restano finché la connessione è aperta", "Durano meno: nemmeno la query dopo li conosce."], ["Valgono solo dentro quella query", "Sono scorciatoie per scriverla. Le tabelle si chiamano ancora `department` ed `employee`."]] } },
        { code: "GROUP BY d.name;", text: "Da qui in poi c'è una riga per reparto, non più una per dipendente.", say: "Le righe con lo stesso nome di reparto sono diventate una sola." },
        { text: "Quindi adesso nel database ci sono tre righe in più, una per reparto, con i conteggi già fatti.", wrong: true, say: "`dept_size` non ha righe sue.",
          fix: { answer: 0, options: [["Nel database è stato salvato solo il testo della query", "Le righe nascono ogni volta che qualcuno interroga la vista."], ["Le righe ci sono, ma le vede solo chi ha creato la vista", "Non ci sono per nessuno."], ["Le righe ci sono fino alla chiusura della connessione", "Quella è un'altra specie di tabella. Qui non è stato salvato nessun dato."]] } },
        { code: "SELECT s.name\nFROM (SELECT name, num_employees FROM dept_size) s\nWHERE s.num_employees > 2;", text: "In `from` ci può stare una query fra parentesi, e la query dentro può leggere da una vista.", say: "Per `from` basta che ci siano righe e colonne: tabella, subquery o vista." },
        { text: "`num_employees` non compare nel risultato, quindi `where` non potrebbe usarla. Funziona solo perché è una vista.", wrong: true, say: "Con le viste non c'entra: `where` lavora prima di `select`.",
          fix: { answer: 1, options: [["Funziona perché c'è l'alias `s`", "L'alias dice da dove viene la colonna. Non la fa comparire prima."], ["Funziona perché `where` lavora quando tutte le colonne sono ancora sul tavolo", "Vale per qualsiasi tabella: si può filtrare per una colonna che non si mostra."], ["Non funziona: è un errore", "Eseguita, dà Administration e Operations."]] } },
        { text: "Se domani in Loans arrivano altre due persone, il risultato della seconda query cambia da solo.", say: "Loans passa da una persona a tre. La vista viene fusa con la query e legge le righe di quel momento." },
      ],
    },
    path: [
      { from: "vista", quote: "non ha dati suoi", text: "Una vista sembra una tabella, ma non ha dati suoi. Quali frasi parlano di righe salvate?" },
      { from: "nomignoli", quote: "un nomignolo che le dai in from e usi in tutta la query", text: "Un alias di tabella vale in tutta **la** query. Quanto dura una query?" },
      { from: "clausole", quote: "where lavora quando tutte le colonne sono ancora sul tavolo", text: "Quando lavora `where`, le colonne non sono ancora state scelte." },
      { from: "so", text: "Per ogni frase chiediti: è una cosa che resta nel database, o succede mentre la query gira?" },
    ],
    solution: { text: `Le tre frasi sbagliate confondono **quello che resta** con quello che dura il tempo di una query. Resta il testo della vista, e basta. Alias, gruppi, tabelle fra parentesi e risultati nascono e spariscono ogni volta.

Leggere SQL altrui viene prima di scriverlo, e di solito si fa proprio così: un pezzo alla volta, partendo da \`from\`.` },
    traps: [
      { try: { on: { 6: true } }, shown: "Segnata l'ultima", say: "Sembra troppo bello, invece è la qualità di una vista: dietro c'è sempre la tabella vera." },
      { try: { on: { 4: true } }, shown: "Segnata la query dentro la query", say: "Una vista fra parentesi va benissimo. Per `from` contano le righe." },
    ],
    twin: {
      open: `Un'altra query, un'altra spiegazione. Qui \`salary\` è una tabella che gli stagisti non possono leggere.`,
      ask: `Che cosa non regge?`,
      work: {
        type: "spot", by: "Giulia, il giorno dopo",
        parts: [
          { code: "CREATE VIEW phone_list AS\nSELECT emp_id, fname, lname, phone\nFROM salary;", text: "Chi ha il permesso sulla vista e non sulla tabella vede i telefoni, e non gli stipendi.", say: "È uno dei due motivi del libro: nascondere colonne." },
          { text: "Così la rubrica è anche più veloce: la vista ha già pronte le quattro colonne.", wrong: true, say: "Di pronto c'è solo il testo della query.",
            fix: { answer: 1, options: [["È più veloce solo la prima volta", "Ogni volta si legge `salary`."], ["Il lavoro è lo stesso: si legge comunque `salary`", "Una vista accorcia la query da scrivere, non il lavoro da fare."], ["È più lenta, perché la vista va aggiornata", "Non c'è niente da aggiornare."]] } },
          { code: "SELECT p.lname, p.phone\nFROM phone_list p\nORDER BY 1;", text: "`1` è la prima colonna della `select`, quindi il cognome.", say: "Una posizione. In una query scritta al volo va bene." },
          { text: "In `where` potrei scrivere `p.phone`, ma anche `phone_list.phone`: è la stessa tabella.", wrong: true, say: "Con il cartellino `p`, il nome intero in questa query non vale più.",
            fix: { answer: 0, options: [["Una volta dato l'alias, bisogna usare quello", "È la quarta versione della figura con i cartellini: quella che non funziona."], ["Si può, ma solo in `order by`", "In nessuna clausola di questa query."], ["Non si può perché è una vista", "Con una tabella sarebbe uguale."]] } },
        ],
      },
      solution: "La velocità è la promessa sbagliata più comune sulle viste. Quella giusta è l'altra: far vedere solo quello che si vuole.",
    },
  },
  {
    id: "senza-order-by", part: "Difendi", title: "Ma esce già in ordine", minutes: 6, trains: ["ordine", "controlli", "doppioni"],
    fresh: "La teoria dice che senza order by nessun ordine è garantito. Qui c'è un collega con due anni di prove contrarie, e una ragione seria per non aggiungerlo.",
    open: `In una revisione chiedi di aggiungere \`ORDER BY rental_id\` alla query dei noleggi. Il collega risponde: «Non serve. Esce **già** in ordine di numero, da due anni, l'ho controllato anche stamattina. E ordinare costa: perché far lavorare il server per una cosa che fa da solo?».`,
    ask: `Che cosa gli rispondi? Due o tre frasi, come in un colloquio.`,
    work: {
      type: "why",
      model: "Quello che vedi da due anni è un caso, non una promessa: senza `order by` il server restituisce le righe nel modo che gli costa meno, e finora coincideva con il numero. Basta che cambi il piano, per un indice nuovo, per la tabella che cresce o per un aggiornamento, e l'ordine cambia senza nessun errore. Se alla pagina l'ordine serve, va scritto. Se non serve a nessuno, hai ragione tu: lo togliamo, e nessuno ci conta.",
      points: [
        { say: "Senza `order by` nessun ordine è garantito, anche se finora è sempre stato lo stesso.", from: "ordine" },
        { say: "L'ordine dipende dalla strada che il server sceglie, e la strada può cambiare: indici, dimensioni, versione.", from: "controlli" },
        { say: "Quando cambia non c'è nessun errore: se ne accorge un utente.", from: "ordine" },
        { say: "La domanda giusta è se l'ordine serve. Se serve va chiesto, se non serve il costo si evita davvero.", from: "ordine" },
        { say: "Lo stesso vale per `distinct`: un tempo il risultato usciva ordinato, oggi non sempre.", from: "doppioni", bonus: true },
      ],
    },
    path: [
      { from: "ordine", quote: "nessuno in particolare", text: "In che ordine arrivano le righe, se nessuno lo chiede?" },
      { from: "controlli", quote: "trovare il modo più efficiente di eseguirla", text: "Il server sceglie ogni volta la strada più efficiente. Da che cosa dipende quella scelta?" },
      { from: "so", text: "Allora due anni di prove che cosa dimostrano: una regola, o che finora la strada è stata sempre la stessa?" },
    ],
    solution: {},
  },
  {
    id: "copia-o-vista", part: "Difendi", title: "Una vista, o una copia?", minutes: 8, trains: ["vista", "tipi"],
    fresh: "La teoria dà alla vista due motivi e un difetto. Qui l'alternativa è una tabella vera, con un vantaggio reale, e la scelta dipende da una domanda che nessuno ha fatto.",
    open: `Il commercialista del noleggio deve vedere clienti e noleggi, ma **non** email e telefoni. Tu proponi una vista. Un collega preferisce creare ogni notte una tabella nuova, con le sole colonne permesse: «Una vista rifà la query ogni volta. La mia tabella è già pronta, e il commercialista non rallenta il negozio».`,
    ask: `Che cosa scegli, e come lo spieghi? Due o tre frasi.`,
    work: {
      type: "why",
      model: "Tutte e due nascondono le colonne, quindi la differenza è un'altra. La vista non ha dati suoi: mostra i noleggi di adesso, e non c'è niente da tenere allineato. La tabella della notte è più veloce da leggere, ma è una copia: un noleggio corretto a mezzogiorno lì è sbagliato fino a domani, e se il lavoro notturno salta nessuno se ne accorge. Con pochi noleggi parto dalla vista. Se un giorno il commercialista legge anni di dati e gli va bene la situazione di ieri, la copia diventa una scelta sensata.",
      points: [
        { say: "Per nascondere le colonne vanno bene tutte e due: con la vista basta dare il permesso su quella e non sulla tabella.", from: "vista" },
        { say: "La vista non ha dati suoi, quindi è sempre aggiornata.", from: "vista" },
        { say: "La tabella è una copia: fra una notte e l'altra può dire una cosa diversa dalla tabella vera.", from: "tipi" },
        { say: "Il collega ha ragione sul lavoro: una vista accorcia la query da scrivere, non quello che il server deve fare.", from: "vista" },
        { say: "Decide una domanda: al commercialista servono i dati di adesso, o bastano quelli di ieri?", from: "vista", bonus: true },
      ],
    },
    path: [
      { from: "vista", quote: "nascondere colonne", text: "Il primo scopo è nascondere delle colonne. Quale delle due proposte ci riesce?" },
      { from: "vista", quote: "accorcia la query da scrivere, non il lavoro da fare", text: "Sul lavoro del server il collega ha un argomento vero. Riconosciglielo." },
      { from: "tipi", quote: "Creata con CREATE TABLE. Le righe sono salvate", text: "La sua è una tabella permanente, con righe salvate. Una vista no. Che cosa succede quando un noleggio viene corretto a mezzogiorno?" },
      { from: "so", text: "Allora quale domanda faresti al commercialista, prima di scegliere?" },
    ],
    solution: {},
  },
];
