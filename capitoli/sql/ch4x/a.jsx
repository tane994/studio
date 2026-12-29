// Leggi: quale condizione serve, e che cosa lascia passare quella che c'è
import { C } from "base";
import { ByList, ByNull, ByRange, ByShape } from "./draw.jsx";
import { DESKS, FRAMES, INK, LOCKERS, PAID, TXN } from "./data.js";

const KINDS = [
  { id: "range", name: "un intervallo", tone: C.client, draw: () => <ByRange /> },
  { id: "list", name: "una lista", tone: C.server, draw: () => <ByList /> },
  { id: "shape", name: "una forma", tone: C.ok, draw: () => <ByShape /> },
  { id: "null", name: "un valore che manca", tone: C.cache, draw: () => <ByNull /> },
];
export const exercises = [
  {
    id: "che-condizione", part: "Leggi", title: "Che condizione serve?", minutes: 5, trains: ["pezzi", "intervallo", "in", "lettere", "jolly", "null"],
    fresh: "Nella teoria ogni tipo di condizione arriva con il suo titolo. Qui c'è solo una frase detta al telefono, e alcune parole portano fuori strada.",
    open: `Marta, che gestisce il noleggio di biciclette, chiama tutto il giorno: vuole elenchi di noleggi, di clienti, di bici, e li chiede come vengono. Prima di aprire l'editor, impara a sentire **che forma ha** quello che chiede.`,
    ask: `Per ogni richiesta: quale tipo di condizione ci vuole?`,
    work: {
      type: "sort", groups: KINDS,
      cases: [
        { id: "maggio", text: "«I noleggi ⟦di maggio⟧.»", in: "range", no: { list: "Una lista di trentun giorni funzionerebbe. C'è un modo più corto?", shape: "Una data non è un testo: ha un prima e un dopo." }, say: "Dal primo maggio compreso al primo giugno escluso." },
        { id: "fuori", text: "«Le bici ⟦che non sono ancora tornate⟧.»", in: "null", no: { range: "Con quale data la confronti, se la data di rientro non c'è?" }, say: "La data di rientro è vuota: `end_date IS NULL`." },
        { id: "vicini", text: "«I clienti ⟦di Lecco, Como e Bergamo⟧.»", in: "list", no: { range: "In ordine alfabetico, fra Bergamo e Lecco, c'è mezza Italia." }, say: "Tre valori, sparsi: `city IN (…)`." },
        { id: "gmail", text: "«Chi ha ⟦una mail di Gmail⟧.»", in: "shape", no: { list: "Quali indirizzi scriveresti nella lista?" }, say: "Quello che conosci è solo la fine: `LIKE '%@gmail.com'`." },
        { id: "maxi", text: "«Le bici ⟦da 20 euro in su⟧.»", in: "range", say: "Un intervallo con un solo limite: `daily_price >= 20`." },
        { id: "senza", text: "«Chi ⟦non ha lasciato il telefono⟧.»", in: "null", no: { shape: "Che forma ha un numero che nessuno ha scritto?" }, say: "`phone IS NULL`." },
        { id: "tranne", text: "«Tutti i tipi, ⟦tranne city e mtb⟧.»", in: "list", no: { null: "Il tipo ce l'hanno tutte." }, say: "La lista degli esclusi: `kind NOT IN ('city', 'mtb')`." },
        { id: "targa", text: "«Il codice del telaio ⟦comincia per CT⟧, il resto non si legge.»", in: "shape", say: "`LIKE 'CT%'`." },
      ],
    },
    path: [
      { from: "intervallo", quote: "Si cerca un tratto, e un tratto ha un inizio, una fine, o tutti e due", text: "Un intervallo ha un inizio, una fine, o tutti e due. Quali richieste ne hanno almeno uno?" },
      { from: "in", quote: "Un intervallo non li descrive. Quello che ti serve è una lista", text: "Se i valori sono alcuni, sparsi, ci vuole una lista. Anche per escluderli." },
      { from: "lettere", quote: "trovare una stringa conoscendone un pezzo", text: "Se conosci solo un pezzo di un testo, cerchi una forma." },
      { from: "so", text: "Restano le frasi con un «non». Marta sta escludendo dei valori che conosce, o cerca una casella in cui nessuno ha scritto?" },
    ],
    solution: { text: `Il «non» è la parola che inganna. «Tranne city e mtb» parla di **valori che ci sono**, da scartare. «Non ha lasciato il telefono» parla di **un valore che non c'è**. In italiano suonano uguali, in SQL sono due condizioni che non si assomigliano.` },
    traps: [
      { try: { senza: "shape" }, shown: "«Il telefono è un testo, quindi una forma.»", say: "Un testo che manca non ha forma: `LIKE ''` cerca una stringa vuota, che è un valore." },
      { try: { vicini: "range" }, shown: "«Da Bergamo a Lecco.»", say: "Fra i due ci sono anche Brescia, Firenze, Genova." },
    ],
    twin: {
      open: `Adesso chiama la banca.`, ask: `Quale tipo di condizione ci vuole?`,
      work: { type: "sort", groups: KINDS, cases: [
        { id: "ssn", text: "«I codici fiscali ⟦fatti come quelli delle aziende⟧.»", in: "shape", say: "Due caratteri, un trattino, altri sette." },
        { id: "capo", text: "«Chi ⟦non risponde a nessuno⟧.»", in: "null", no: { list: "Nessuno non è un nome da mettere in lista." }, say: "`superior_emp_id IS NULL`." },
        { id: "lettere", text: "«I clienti ⟦dalla A alla F⟧, li chiama Paula.»", in: "range", no: { shape: "Con uno stampino te ne servirebbero sei." }, say: "Un intervallo di stringhe: da `'A'` compreso a `'G'` escluso." },
        { id: "sportello", text: "«Cassieri, capi cassa ⟦e⟧ direttori operativi.»", in: "list", say: "Tre valori dello stesso campo: `title IN (…)`." },
        { id: "saldi", text: "«I conti ⟦sotto zero⟧.»", in: "range", no: { null: "Un saldo negativo c'è eccome." }, say: "`avail_balance < 0`." },
      ] },
      solution: "«Dalla A alla F» sembra una faccenda di lettere, quindi una forma. È un tratto: ha un inizio e una fine.",
    },
  },
  {
    id: "non-chiusi-ne-lunghi", part: "Leggi", title: "Il not del collega", minutes: 5, trains: ["not", "or", "and"],
    fresh: "La teoria rovescia una condizione con le caselle davanti. Qui ci sono solo le righe, e il collega ha già in testa una traduzione sbagliata.",
    open: `Un collega vuole togliere dalla lista di Marta quello che non serve: i noleggi chiusi, e quelli da cinque giorni in su. Ha messo un \`NOT\` davanti a tutto.`,
    ask: `Quali noleggi escono?`,
    work: {
      type: "predict", db: PAID, tones: INK, table: "rental", max: 1,
      sql: `SELECT rental_id, days, status\nFROM rental\nWHERE NOT (status = 'closed' OR days >= 5);`,
      then: { q: "Vuoi toglierlo, quel `NOT`. Quale dà le stesse righe?", answer: 1, options: [
        ["`status <> 'closed' OR days < 5`", "Il noleggio 1 è chiuso ma dura due giorni: qui passerebbe. Le due condizioni sono rovesciate, l'operatore no."],
        ["`status <> 'closed' AND days < 5`", "Ognuna rovesciata, e `or` diventato `and`."],
        ["`status <> 'closed' AND days <= 5`", "Il 4 dura cinque giorni giusti. Il contrario di «da cinque in su» è «meno di cinque»."],
      ] },
    },
    path: [
      { from: "not", quote: "Prima si valuta la parentesi, poi not scambia vero e falso", text: "Prima la parentesi, da sola. Poi si scambia il risultato." },
      { from: "or", quote: "Per essere scartati bisogna fallire entrambe le prove", text: "La parentesi è falsa solo quando sono false tutte e due le condizioni." },
      { from: "so", text: "Quindi passano solo le righe per cui la parentesi è falsa: non chiuse **e** più corte di cinque giorni. Quante sono?" },
    ],
    solution: { text: `Escono il 3 e il 6. Il 4 e il 7 sono aperti ma lunghi: la parentesi per loro è vera, e \`NOT\` la rende falsa.

La versione senza \`NOT\` dice la stessa cosa nell'ordine in cui la penseresti: **aperto, e corto**.` },
    traps: [
      { try: [3, 4, 6, 7], shown: "3, 4, 6, 7", say: "Sono tutti gli aperti. I lunghi andavano tolti anche se aperti." },
      { try: [1, 3, 6], shown: "1, 3, 6", say: "Sono tutti i corti. L'1 però è chiuso." },
    ],
    twin: {
      open: `Nel libro c'è un esercizio con questa forma. Altri numeri, stesso ragionamento: \`CDT\` è un versamento, \`DBT\` un prelievo.`,
      ask: `Quali operazioni escono?`,
      work: { type: "predict", db: TXN, tones: INK, table: "txn", max: 1, sql: `SELECT txn_id, account_id, type, amount\nFROM txn\nWHERE account_id IN (7, 9)\n  AND NOT (type = 'DBT' OR amount > 100);`,
        then: { q: "E l'operazione 5, da 100 euro esatti?", answer: 0, options: [["Passa: 100 non è più di 100", "La seconda condizione della parentesi è falsa, e anche la prima."], ["Non passa: il limite è 100", "`>` esclude il limite, quindi 100 non fa scattare la condizione che scarta."], ["Dipende dal tipo", "È un `CDT`, quindi neanche quello la scarta."]] } },
      solution: "La 1 e la 5: versamenti fino a 100, sui conti 7 e 9. La 2 è piccola ed è un versamento, ma è sul conto 8.",
    },
  },
  {
    id: "armadietti", part: "Leggi", title: "Gli armadietti dal 10 al 20", minutes: 6, trains: ["stringhe", "between"],
    fresh: "La teoria confronta due stringhe alla volta. Qui i valori sono numeri per tutti, tranne che per la colonna che li contiene.",
    open: `Il noleggio ha otto armadietti. Il codice è un **testo**, perché uno si chiama \`20b\`. Marta deve disinfettare quelli dal 10 al 20, e il collega le prepara la lista.`,
    ask: `Quali armadietti escono?`,
    work: {
      type: "predict", db: LOCKERS, tones: INK, table: "locker", max: 1,
      sql: `SELECT code, rider\nFROM locker\nWHERE code BETWEEN '10' AND '20';`,
      then: { q: "Marta apre l'armadietto 100, che non c'entra. Qual è il rimedio che dura?", answer: 2, options: [
        ["Aggiungere `AND code <> '100'`", "Funziona finché qualcuno non monta il 101, o il 3."],
        ["Togliere gli apici: `BETWEEN 10 AND 20`", "In PostgreSQL è un errore, `operator does not exist: character varying >= integer`. In MySQL il testo viene convertito in numero, e `20b` diventa 20."],
        ["Mettere il numero in una colonna numerica, e la lettera in un'altra", "Se si confronta come un numero, va salvato come un numero."],
      ] },
    },
    path: [
      { from: "between", quote: "I limiti di between sono compresi", text: "I due limiti sono compresi: con 10 e 20 cominci bene." },
      { from: "stringhe", quote: "Le stringhe si confrontano da sinistra, un carattere alla volta: decide la prima differenza", text: "Per gli altri confronta un carattere alla volta, da sinistra. Appena sono diversi, hai finito." },
      { from: "stringhe", quote: "Quella più corta viene prima", text: "Se una delle due finisce prima, viene prima. Pensa al 2 e al 20." },
      { from: "so", text: "Allora: `'100'` rispetto a `'10'` e a `'20'`? E `'2'` rispetto agli stessi due?" },
    ],
    solution: { text: `Escono sei armadietti: 2, 10, 12, 15, 20 e **100**. Il 2 comincia come il 20 ma finisce prima. Il 100 è più lungo del 10, e poi si ferma all'\`1\`, che viene prima del \`2\`.

Il \`20b\` resta fuori per lo stesso motivo: è più lungo di \`20\`, quindi viene dopo.`, scene: "armadietti", title: "La stessa fila, due ordini", caption: "Cambia l'ordine e guarda dove finiscono il 2 e il 100." },
    traps: [
      { try: ["10", "12", "15", "20"], shown: "10, 12, 15, 20", say: "Sarebbe giusto se fossero numeri. Per il server sono testi." },
      { try: ["10", "12", "15", "20", "20b", "100"], shown: "Anche 20b", say: "`20b` comincia come `20` ma è più lungo: viene dopo il limite." },
    ],
    twin: {
      open: `Alla banca si dividono le telefonate per cognome. A Sarah tocca «dalla M alla S».`, ask: `Chi deve chiamare, secondo questa query?`,
      work: { type: "predict", db: DESKS, tones: INK, table: "employee", max: 1, sql: `SELECT emp_id, lname\nFROM employee\nWHERE lname BETWEEN 'M' AND 'S';`,
        then: { q: "Smith non lo chiama nessuno. Come si corregge?", answer: 1, options: [["`BETWEEN 'M' AND 'SZ'`", "Prende *Smith*, e perde chi si chiama *Szabo*, che dopo `SZ` ha altre lettere."], ["`lname >= 'M' AND lname < 'T'`", "Tutto quello che comincia per S viene prima di `T`, qualunque cosa ci sia dopo."], ["`BETWEEN 'M' AND 'T'`", "Quasi: prenderebbe anche un cognome che fosse soltanto `T`. Con i nomi veri non succede, ma il limite giusto è escluso."]] } },
      solution: "Escono Mason, Markham, Parker e Roberts. `'Smith'` è più lungo di `'S'`, quindi viene dopo.",
    },
  },
  {
    id: "telai", part: "Leggi", title: "Un codice graffiato", minutes: 5, trains: ["jolly", "forma"],
    fresh: "La teoria prova uno stampino su parole scelte per lui. Qui i codici si somigliano tutti, e ognuno sbaglia in un punto diverso.",
    open: `Hanno trovato una bici in un fosso. Sul telaio si legge una \`C\`, poi un carattere rovinato, un trattino, e in fondo un \`7\`. Il collega scrive lo stampino.`,
    ask: `Quali codici corrispondono, in PostgreSQL?`,
    work: {
      type: "predict", db: FRAMES, tones: INK, table: "frame", max: 1,
      sql: `SELECT code\nFROM frame\nWHERE code LIKE 'C_-%7';`,
      then: { q: "La stessa query, in MySQL con le impostazioni normali, ne trova uno in più. Quale?", answer: 0, options: [
        ["`ct-17`", "Lì `like` di solito non distingue maiuscole e minuscole. In PostgreSQL ci vorrebbe `ILIKE`."],
        ["`CTX-27`", "Fra la `C` e il trattino ci sono due caratteri. `_` ne prende uno, dappertutto."],
        ["`CB-70`", "Finisce per 0. Dopo il `7` lo stampino non lascia spazio a niente, in nessun database."],
      ] },
    },
    path: [
      { from: "jolly", quote: "esattamente un carattere", text: "`_` vuole un carattere, non zero e non due. Subito dopo deve esserci il trattino." },
      { from: "jolly", quote: "un numero qualsiasi di caratteri, anche zero", text: "`%` può anche restare vuoto. Quale codice ne approfitta?" },
      { from: "so", text: "Dopo il `7` lo stampino è finito. Che cosa succede ai codici che hanno ancora qualcosa?" },
    ],
    solution: { text: `Tre: \`CT-117\`, \`CB-207\` e \`CT-7\`. Il terzo è quello che si dimentica: fra il trattino e il 7 non c'è niente, e a \`%\` va bene.

\`C-1007\` sembra adatto ma il jolly \`_\` si prende il trattino, e poi lo stampino ne cerca un altro.` },
    traps: [
      { try: ["CT-117", "CB-207"], shown: "Senza CT-7", say: "`%` vale anche zero caratteri." },
      { try: ["CT-117", "CT-7", "CB-207", "CTX-27"], shown: "Anche CTX-27", say: "`_` vale un carattere solo: `T`, e poi ci vuole il trattino, non la `X`." },
    ],
    twin: {
      open: `Alla banca: «Il cognome ha una \`r\` al terzo posto. Dopo non ricordo».`, ask: `Quali cognomi corrispondono?`,
      work: { type: "predict", db: DESKS, tones: INK, table: "employee", max: 1, sql: `SELECT emp_id, lname\nFROM employee\nWHERE lname LIKE '__r%';`,
        then: { q: "E se la query fosse `LIKE '__r'`, senza `%`?", answer: 2, options: [["Le stesse righe", "Senza `%` non resta spazio per le lettere dopo la `r`."], ["Un errore", "Lo stampino è valido: è solo più stretto."], ["Nessuna riga", "Cercherebbe cognomi di tre lettere esatte, che finiscono per `r`."]] } },
      solution: "Barker, Markham e Parker: due lettere qualunque, la `r`, e il resto.",
    },
  },
];
