// Sistema: tre istruzioni che non danno errore
import { ACCTS, ACCTS_B, BIKES, BIKES_B, INK, LISTS, LISTS_B, RENT, RENT_B, STOCK, STOCK_B } from "./data.js";
export const exercises = [
  {
    id: "tre-care", part: "Sistema", title: "Le tre più care", minutes: 6, trains: ["quali", "massimo"],
    fresh: "Il rimedio della teoria qui non basta: c'è una bici senza prezzo, e si mette in testa da sola.",
    open: `Marta vuole in vetrina le tre bici più care. La query ne dà tre, e lei le ha già spostate. Però in vetrina c'è Lario, che costa 12 euro, e Resegone, che ne costa 24, è rimasta in magazzino. Attenzione anche a Grigna: **il prezzo non ce l'ha ancora**, e in vetrina non ci deve andare.`,
    ask: `Correggi la query: \`model\` e \`price\`, dalla più cara.`,
    work: { type: "sql", db: BIKES, others: [BIKES_B], ordered: true, tones: INK, show: ["bike"], rows: 5, start: `SELECT model, price\nFROM bike\nLIMIT 3;`, want: `SELECT model, price\nFROM bike\nWHERE price IS NOT NULL\nORDER BY price DESC\nLIMIT 3;` },
    path: [
      { from: "quali", quote: "limit prende le prime che arrivano", text: "Quali tre sta dando adesso? In che ordine sono?" },
      { from: "case", text: "Metti l'ordine ed esegui. Chi c'è al primo posto, e quanto costa?" },
      { from: "so", text: "Per PostgreSQL, scendendo, un `null` viene prima di tutti i numeri. Conviene che non arrivi nemmeno al taglio." },
    ],
    solution: { text: `Volta, Resegone, Bernina. Servono l'ordine **e** la condizione: \`limit\` taglia le righe che riceve, e se fra le prime c'è un \`null\` occupa un posto.

In PostgreSQL si può scrivere anche \`ORDER BY price DESC NULLS LAST\`. In MySQL i \`null\` in \`desc\` finiscono già in fondo, quindi la stessa query dà due vetrine diverse.` },
    traps: [
      { try: `SELECT model, price FROM bike ORDER BY price DESC LIMIT 3;`, shown: "Solo ORDER BY price DESC", say: "L'ordine è giusto, ma al primo posto c'è Grigna, senza prezzo. Bernina è rimasta fuori per colpa sua." },
      { try: `SELECT model, price FROM bike WHERE price IS NOT NULL ORDER BY price LIMIT 3;`, shown: "Senza DESC", say: "Queste sono le tre più economiche." },
      { try: `SELECT model, price FROM bike WHERE price >= 20 ORDER BY price DESC;`, shown: "WHERE price >= 20", say: "Oggi sono tre. Alla prossima bici da 22 euro diventano quattro." },
    ],
    twin: {
      open: `I due conti con il saldo più alto. Il conto 21 è appena aperto e il saldo non c'è.`, ask: `Correggi la query: \`account_id\`, \`avail_balance\`, dal più alto.`,
      work: { type: "sql", db: ACCTS, others: [ACCTS_B], ordered: true, tones: INK, show: ["account"], rows: 5, start: `SELECT account_id, avail_balance\nFROM account\nORDER BY avail_balance DESC\nLIMIT 2;`, want: `SELECT account_id, avail_balance\nFROM account\nWHERE avail_balance IS NOT NULL\nORDER BY avail_balance DESC\nLIMIT 2;` },
      solution: "5487.09 e 3000. Stavolta l'ordine c'era già, e il `null` era nascosto nel risultato: una riga vuota in cima si vede solo se la guardi.",
    },
  },
  {
    id: "negozio-migliore", part: "Sistema", title: "Il negozio con più noleggi", minutes: 6, trains: ["ultima", "classifica"],
    fresh: "La teoria mostra una query che taglia troppo presto. Qui la devi riconoscere dentro una query che sembra ragionevole.",
    open: `«Quale negozio ha più noleggi?» La risposta che gira in ufficio è Como, con 2. Lecco protesta: ne ha fatti molti di più. La query però non dà errori, ha un \`group by\`, un \`order by\` e un \`limit\`. **C'è tutto, nel posto sbagliato.**`,
    ask: `Correggi la query: il negozio e il suo numero di noleggi.`,
    work: { type: "sql", db: RENT, others: [RENT_B], tones: INK, show: ["rental"], rows: 5, start: `SELECT shop, COUNT(*) num\nFROM (SELECT * FROM rental LIMIT 3) t\nGROUP BY shop\nORDER BY num DESC;`, want: `SELECT shop, COUNT(*) num\nFROM rental\nGROUP BY shop\nORDER BY num DESC\nLIMIT 1;` },
    path: [
      { from: "case", text: "Quante righe arrivano al `GROUP BY`? Quali sono?" },
      { from: "ultima", quote: "limit si applica quando tutto il resto è finito", text: "In questa query il taglio e il conteggio sono nello stesso livello?" },
      { from: "so", text: "Decidi che cosa va contato tutto, e che cosa invece va tagliato: i noleggi o i negozi?" },
    ],
    solution: { text: `Lecco, con 7. I noleggi si contano **tutti**, e il taglio si fa sui negozi, quando i totali sono pronti: \`LIMIT 1\` in fondo, senza subquery.

I tre noleggi della subquery erano tre qualsiasi. In un'altra giornata la risposta sbagliata sarebbe stata un'altra.` },
    traps: [
      { try: `SELECT shop, COUNT(*) num FROM (SELECT * FROM rental LIMIT 3) t GROUP BY shop ORDER BY num DESC LIMIT 1;`, shown: "LIMIT 1 aggiunto in fondo", say: "Adesso c'è un vincitore solo, ma ha vinto su tre noleggi." },
      { try: `SELECT shop, COUNT(*) num FROM rental GROUP BY shop ORDER BY num LIMIT 1;`, shown: "Senza DESC", say: "Il primo dal fondo: è il negozio che ne ha fatti meno." },
      { try: `SELECT shop, COUNT(*) num FROM rental GROUP BY shop LIMIT 1;`, shown: "Senza ORDER BY", say: "I totali sono giusti. Quale dei tre esce, però, è un caso." },
    ],
    twin: {
      open: `In banca: l'impiegato che ha aperto più conti.`, ask: `Correggi la query: \`open_emp_id\` e il numero di conti.`,
      work: { type: "sql", db: ACCTS, others: [ACCTS_B], tones: INK, show: ["account"], rows: 5, start: `SELECT open_emp_id, COUNT(*) how_many\nFROM (SELECT * FROM account\n      ORDER BY account_id LIMIT 4) a\nGROUP BY open_emp_id\nORDER BY how_many DESC\nLIMIT 1;`, want: `SELECT open_emp_id, COUNT(*) how_many\nFROM account\nGROUP BY open_emp_id\nORDER BY how_many DESC\nLIMIT 1;` },
      solution: "Dava 10 con 3 conti, che è anche un numero vero. Ma l'impiegato 1 ne ha 4, e stavano oltre il taglio.",
    },
  },
  {
    id: "listino-fermo", part: "Sistema", title: "Il listino che non cambia", minutes: 6, trains: ["upsert"],
    fresh: "Nella teoria excluded si legge. Qui manca, e devi capire quale dei due prezzi hai scritto.",
    open: `Dal fornitore arrivano i prezzi nuovi, in \`arrival\`. L'istruzione li versa nel listino, \`pricelist\`: PostgreSQL risponde \`INSERT 0 2\` e tutti sono contenti. Mera è entrata. Volta invece costa ancora 35 euro, e il fornitore dice **39**.`,
    ask: `Correggi l'istruzione: prezzo e data nuovi anche per le bici che c'erano già.`,
    work: { type: "sql", db: LISTS, others: [LISTS_B], tones: INK, show: ["pricelist", "arrival"], rows: 6, start: `INSERT INTO pricelist (model, price, checked)\nSELECT model, price, day\nFROM arrival\nON CONFLICT (model)\nDO UPDATE SET price = pricelist.price;`, want: `INSERT INTO pricelist (model, price, checked)\nSELECT model, price, day\nFROM arrival\nON CONFLICT (model)\nDO UPDATE SET price = excluded.price,\n  checked = excluded.checked;` },
    path: [
      { from: "case", text: "Per Volta: quanto vale `pricelist.price`? E che cosa ci scrivi sopra?" },
      { from: "upsert", quote: "Se la chiave è già presente, invece dell'errore parte l'aggiornamento", text: "In quell'aggiornamento, come si chiama la riga che è stata respinta?" },
      { from: "so", text: "La richiesta parla di prezzo **e** data. Quante assegnazioni servono?" },
    ],
    solution: { text: `\`excluded.price\`, il prezzo respinto, e \`excluded.checked\`. Prima l'istruzione scriveva su Volta il prezzo che aveva già: un aggiornamento vero, che non cambia niente. Per questo la risposta era \`INSERT 0 2\`.

Nota il nome: in \`excluded\` le colonne si chiamano come **nella tabella di arrivo**, quindi \`checked\`, non \`day\`.` },
    traps: [
      { try: `INSERT INTO pricelist (model, price, checked) SELECT model, price, day FROM arrival ON CONFLICT (model) DO UPDATE SET price = excluded.price;`, shown: "Solo price = excluded.price", say: "Il prezzo è giusto, la data del controllo è ancora di gennaio." },
      { try: `INSERT INTO pricelist (model, price, checked) SELECT model, price, day FROM arrival ON CONFLICT (model) DO NOTHING;`, shown: "DO NOTHING", say: "Mera entra, e Volta resta com'era: è quello che si vuole evitare." },
      { try: `INSERT INTO pricelist (model, price, checked) SELECT model, price, day FROM arrival ON CONFLICT (model) DO UPDATE SET price = excluded.price, checked = excluded.day;`, shown: "excluded.day", say: "`excluded` è una riga di `pricelist` che non è riuscita a entrare. La colonna `day` è rimasta in `arrival`." },
    ],
    twin: {
      open: `Il magazzino: arrivano 3 Lario a Lecco, dove ce ne sono 4. Dopo l'istruzione ne risultano 3.`, ask: `Correggi l'istruzione: le bici in arrivo si aggiungono a quelle che ci sono.`,
      work: { type: "sql", db: STOCK, others: [STOCK_B], tones: INK, show: ["stock"], rows: 5, start: `INSERT INTO stock (shop, model, qty)\nVALUES ('Lecco', 'Lario', 3)\nON CONFLICT (shop, model)\nDO UPDATE SET qty = excluded.qty;`, want: `INSERT INTO stock (shop, model, qty)\nVALUES ('Lecco', 'Lario', 3)\nON CONFLICT (shop, model)\nDO UPDATE SET qty = stock.qty + excluded.qty;` },
      traps: [{ try: `INSERT INTO stock (shop, model, qty) VALUES ('Lecco', 'Lario', 3) ON CONFLICT (shop, model) DO UPDATE SET qty = qty + 3;`, shown: "qty = qty + 3", say: "PostgreSQL vede due colonne `qty`, quella che c'era e quella respinta, e si ferma. Va detto quale." }],
      solution: "Un prezzo si **sostituisce**, una quantità si **somma**. L'upsert è lo stesso, cambia quello che scrivi dopo `=`.",
    },
  },
];
