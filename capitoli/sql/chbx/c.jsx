// Scrivi, prima parte: classifiche, pari merito, pagine
import { ACCTS, ACCTS_B, INK, RENT, RENT_B } from "./data.js";
const noSkip = { ok: (p, out, sql) => !/\boffset\b/i.test(sql), say: "Le righe sono giuste. Ma hai contato quante saltarne: se nel frattempo entra un noleggio, il salto cade nel posto sbagliato. Parti dall'ultimo che hai visto." };
export const exercises = [
  {
    id: "medaglia-argento", part: "Scrivi", title: "La medaglia d'argento", minutes: 6, trains: ["saltare", "classifica"],
    fresh: "Il libro cerca il terzo con la forma di MySQL. Qui cerchi il secondo, e lo scrivi per PostgreSQL.",
    open: `La bici più noleggiata è già sul manifesto. Marta vuole premiare anche la **seconda**, e solo quella: nella targhetta ci sta un nome. La tabella \`rental\` ha una riga per ogni noleggio.`,
    ask: `Scrivi la query: la bici al secondo posto e il numero dei suoi noleggi.`,
    work: { type: "sql", db: RENT, others: [RENT_B], tones: INK, show: ["rental"], rows: 6, want: `SELECT bike, COUNT(*) num\nFROM rental\nGROUP BY bike\nORDER BY num DESC\nLIMIT 1 OFFSET 1;` },
    path: [
      { from: "classifica", quote: "order by più limit", text: "Scrivi prima la classifica intera. Chi è il secondo?" },
      { from: "saltare", quote: "Il primo dice da quale riga partire, il secondo quante prenderne", text: "Quante righe vuoi saltare, e quante ne vuoi?" },
      { from: "so", text: "In PostgreSQL la forma con la virgola non c'è. Come si scrivono i due numeri?" },
    ],
    solution: { text: `Lario, con 3. Si salta **una** riga e se ne prende **una**. In MySQL sarebbe anche \`LIMIT 1, 1\`.

Se due bici fossero prime a pari merito, «la seconda riga» sarebbe una delle due prime. La query risponde a «la riga numero due», che non è sempre la medaglia d'argento.` },
    traps: [
      { try: `SELECT bike, COUNT(*) num FROM rental GROUP BY bike ORDER BY num DESC LIMIT 2;`, shown: "LIMIT 2", say: "Escono la prima e la seconda." },
      { try: `SELECT bike, COUNT(*) num FROM rental GROUP BY bike ORDER BY num DESC LIMIT 1 OFFSET 2;`, shown: "OFFSET 2", say: "Ne salta due: è una delle terze." },
      { try: `SELECT bike, COUNT(*) num FROM rental GROUP BY bike ORDER BY num DESC LIMIT 1, 1;`, shown: "LIMIT 1, 1", say: "È la forma di MySQL. Qui risponde PostgreSQL." },
    ],
    twin: {
      open: `La banca offre un corso a tutti gli impiegati **tranne** quello che ha aperto più conti.`, ask: `Scrivi la query: \`open_emp_id\` e il numero di conti, tutti tranne il primo.`,
      work: { type: "sql", db: ACCTS, others: [ACCTS_B], tones: INK, show: ["account"], rows: 6, want: `SELECT open_emp_id, COUNT(*) how_many\nFROM account\nGROUP BY open_emp_id\nORDER BY how_many DESC\nOFFSET 1;` },
      solution: "`OFFSET` da solo: salta uno, e poi tutti. In MySQL servirebbe un secondo numero enorme.",
    },
  },
  {
    id: "vetrina-giusta", part: "Scrivi", title: "Tre posti, quattro bici", minutes: 6, trains: ["parimerito"],
    fresh: "È il caso della prima pagina. La teoria dà due rimedi, e la richiesta dice quale serve.",
    open: `In vetrina vanno le bici più noleggiate, **tre**. Al terzo posto però ce ne sono due con lo stesso numero di noleggi. «Se sono pari, dentro tutte e due», dice Marta, «ma le altre no». Il mese prossimo i pari potrebbero essere altri, o nessuno.`,
    ask: `Scrivi la query: la bici e il numero dei noleggi.`,
    work: { type: "sql", db: RENT, others: [RENT_B], tones: INK, show: ["rental"], rows: 6, want: `SELECT bike, COUNT(*) num\nFROM rental\nGROUP BY bike\nORDER BY num DESC\nFETCH FIRST 3 ROWS WITH TIES;` },
    path: [
      { from: "parimerito", quote: "fa entrare anche tutti quelli alla pari con l'ultimo", text: "Quale delle due forme lo sa fare: `LIMIT 3` o quella dello standard?" },
      { from: "case", text: "Quanti noleggi ha la terza? Chi altro ne ha altrettanti?" },
      { from: "so", text: "Se aggiungi il nome della bici all'`ORDER BY`, due bici possono ancora essere pari?" },
    ],
    solution: { text: `Volta, Lario, Bernina e Adda. \`WITH TIES\` guarda le colonne dell'\`ORDER BY\`: se ci metti anche il nome, **nessuna è più pari** e tornano a essere tre.

Per questo i due rimedi non si usano insieme: o tieni tutti i pari, o li distingui.` },
    traps: [
      { try: `SELECT bike, COUNT(*) num FROM rental GROUP BY bike ORDER BY num DESC LIMIT 3;`, shown: "LIMIT 3", say: "Una delle due pari è rimasta fuori, e nessuno ha deciso quale." },
      { try: `SELECT bike, COUNT(*) num FROM rental GROUP BY bike ORDER BY num DESC LIMIT 4;`, shown: "LIMIT 4", say: "Con agosto funziona. È stato provato anche con un altro mese, dove le bici giuste sono di meno." },
      { try: `SELECT bike, COUNT(*) num FROM rental GROUP BY bike ORDER BY num DESC, bike FETCH FIRST 3 ROWS WITH TIES;`, shown: "ORDER BY num DESC, bike … WITH TIES", say: "Con il nome nell'ordine Adda viene prima di Bernina: non sono più pari, e il taglio ne prende una." },
    ],
    twin: {
      open: `I due noleggi più recenti. Il 9 agosto ce ne sono stati due, ma in un altro mese potrebbero essere di più: **vanno presi tutti quelli dell'ultimo giorno utile**.`, ask: `Scrivi la query: \`rental_id\`, \`bike\`, \`day\`.`,
      work: { type: "sql", db: RENT, others: [RENT_B], tones: INK, show: ["rental"], rows: 6, want: `SELECT rental_id, bike, day\nFROM rental\nORDER BY day DESC\nFETCH FIRST 2 ROWS WITH TIES;` },
      solution: "Oggi `LIMIT 2` darebbe le stesse righe, e la differenza non si vede. È il caso peggiore: la query sbagliata passa tutte le prove, fino al primo giorno con tre noleggi.",
    },
  },
  {
    id: "pagina-dopo", part: "Scrivi", title: "Il tasto «avanti»", minutes: 9, trains: ["pagine", "quali"],
    fresh: "Nella teoria si va in ordine di numero. Qui si va per giorno, e nello stesso giorno i noleggi possono essere due.",
    open: `L'elenco dei noleggi sul telefono di Marta: **dal più recente**, tre alla volta. A parità di giorno viene prima il numero più alto. L'ultimo che ha visto è il **10, dell'8 agosto**. Preme «avanti». Intanto a Lecco stanno registrando noleggi nuovi, quindi contare quante righe saltare non va bene.`,
    ask: `Scrivi la query della pagina dopo: \`rental_id\`, \`bike\`, \`day\`, tre righe.`,
    work: { type: "sql", db: RENT, others: [RENT_B], ordered: true, tones: INK, show: ["rental"], rows: 8, want: `SELECT rental_id, bike, day\nFROM rental\nWHERE day < '2026-08-08'\n   OR (day = '2026-08-08' AND rental_id < 10)\nORDER BY day DESC, rental_id DESC\nLIMIT 3;`, rules: [noSkip] },
    path: [
      { from: "pagine", quote: "Dopo l'ultimo che hai visto", text: "Nell'ordine dell'elenco, quali noleggi vengono **dopo** il 10?" },
      { from: "case", text: "Il 9 è dello stesso giorno. Deve esserci? E con quale condizione lo prendi, senza riprendere il 10?" },
      { from: "so", text: "Due casi uniti da `OR`: un giorno precedente, oppure lo stesso giorno e un numero più basso." },
    ],
    solution: { text: `I noleggi 9, 8 e 7. La condizione ripete l'ordine dell'elenco: prima il giorno, e a parità di giorno il numero.

Con \`day < '2026-08-08'\` da solo il 9 non si vedrebbe **mai**, su nessuna pagina. In PostgreSQL si può scrivere più corto: \`WHERE (day, rental_id) < ('2026-08-08', 10)\`.` },
    traps: [
      { try: `SELECT rental_id, bike, day FROM rental WHERE day < '2026-08-08' ORDER BY day DESC, rental_id DESC LIMIT 3;`, shown: "WHERE day < '2026-08-08'", say: "Il noleggio 9 è sparito: è dello stesso giorno del 10, e non era ancora stato mostrato." },
      { try: `SELECT rental_id, bike, day FROM rental WHERE day <= '2026-08-08' ORDER BY day DESC, rental_id DESC LIMIT 3;`, shown: "WHERE day <= '2026-08-08'", say: "Il 10 torna una seconda volta." },
      { try: `SELECT rental_id, bike, day FROM rental ORDER BY day DESC, rental_id DESC LIMIT 3 OFFSET 3;`, shown: "OFFSET 3", say: "Oggi sono le righe giuste. Basta un noleggio nuovo in cima, e la pagina si sposta." },
    ],
    twin: {
      open: `Stavolta i dati sono fermi, è l'archivio di agosto. Pagine da quattro noleggi, **dal più vecchio**, e a parità di giorno prima il numero più basso.`, ask: `Scrivi la query della pagina 3: \`rental_id\`, \`bike\`, \`day\`.`,
      work: { type: "sql", db: RENT, others: [RENT_B], ordered: true, tones: INK, show: ["rental"], rows: 8, want: `SELECT rental_id, bike, day\nFROM rental\nORDER BY day, rental_id\nLIMIT 4 OFFSET 8;` },
      solution: "(3 − 1) × 4 fa 8. Con dati che non cambiano `offset` va bene, ed è l'unico dei due modi che salta dritto a una pagina qualsiasi.",
    },
  },
];
