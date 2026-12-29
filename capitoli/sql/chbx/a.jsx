// Leggi: tre previsioni e un cestino da ordinare
import { C } from "base";
import { NOTES, RENT, STOCK } from "./data.js";
import { Best, Merge, Pick } from "./draw.jsx";
import { DELIVER, Noted, Rentals, Stock, one, rows } from "./scenes.jsx";
const len = (sql) => rows(RENT, sql).length;
const G = "SELECT bike, COUNT(*) num FROM rental GROUP BY bike ORDER BY num DESC";
const KIND = [
  { id: "classifica", name: "In fila, e poi il taglio", tone: C.cache, draw: Best },
  { id: "filtro", name: "Una condizione", tone: C.client, draw: Pick },
  { id: "upsert", name: "Inserire o aggiornare", tone: C.server, draw: Merge },
];
const same = (rest) => `${DELIVER.replace("('Lecco', 'Lario', 3), ('Como', 'Volta', 2)", rest)} `;
const TWO = "('Lecco', 'Volta', 5), ('Lodi', 'Volta', 1), ('Como', 'Lario', 2)";
// replace: una delete e una insert
const swap = "DELETE FROM branch_usage WHERE branch_id = 1 AND cust_id = 5; INSERT INTO branch_usage (branch_id, cust_id, last_visited_on) VALUES (1, 5, '2009-03-04'); ";
export const exercises = [
  {
    id: "quante-escono", part: "Leggi", title: "Quante righe, e che numero", minutes: 6, trains: ["massimo", "ultima", "saltare"],
    fresh: "Nella teoria il taglio si vede. Qui hai solo le query, e una contiene un conteggio che molti sbagliano.",
    open: `Dodici noleggi, cinque bici, tre negozi. Quattro query finiscono tutte con un taglio, ma una non taglia quello che sembra, e una è scritta come nel libro, con la virgola.`,
    ask: `Prevedi il numero, prima di vederlo.`,
    work: { type: "forecast", view: Rentals, asks: [
      { id: "conta", q: "`SELECT COUNT(*) FROM rental LIMIT 5`: che numero esce?", unit: "", got: () => one(RENT, "SELECT COUNT(*) FROM rental LIMIT 5"), slips: [{ got: () => 5, say: "Il taglio arriva dopo il conteggio. C'è una riga sola da tagliare, quella con il totale." }], say: "Li conta tutti. La riga del risultato è una, e il massimo è cinque." },
      { id: "bici", q: "`SELECT bike, COUNT(*) FROM rental GROUP BY bike LIMIT 10`: quante righe?", unit: "righe", got: () => len("SELECT bike, COUNT(*) FROM rental GROUP BY bike LIMIT 10"), slips: [{ got: () => 10, say: "Le bici noleggiate sono cinque: `limit` non ne aggiunge." }], say: "Una riga per bici, e sono meno di dieci." },
      { id: "salto", q: "`SELECT * FROM rental ORDER BY rental_id LIMIT 5 OFFSET 10`: quante righe?", unit: "righe", got: () => len("SELECT * FROM rental ORDER BY rental_id LIMIT 5 OFFSET 10"), slips: [{ got: () => 5, say: "Ne salta dieci su dodici. Quante ne restano?" }], say: "I noleggi 11 e 12." },
      { id: "virgola", q: "In MySQL, `SELECT rental_id FROM rental ORDER BY rental_id LIMIT 3, 2`: che numero ha il primo noleggio che esce?", unit: "", got: () => one(RENT, "SELECT rental_id FROM rental ORDER BY rental_id LIMIT 2 OFFSET 3"), slips: [{ got: () => 3, say: "La numerazione comincia da zero: la riga numero 3 è la quarta." }, { got: () => 1, say: "Il primo dei due numeri è il salto, non la quantità." }], say: "Saltati i primi tre, si riparte dal quarto." },
    ] },
    path: [
      { from: "ultima", quote: "quando tutto il resto è finito", text: "Per ogni query, scrivi quante righe ci sono **un attimo prima** del taglio." },
      { from: "saltare", quote: "la prima riga è la numero 0", text: "Nella forma con la virgola, quale dei due numeri è il salto?" },
      { from: "so", text: "Un taglio può solo togliere. Se prima ce n'erano meno, quante ne restano?" },
    ],
    solution: { text: `12, 5, 2, 4. La prima è quella che inganna più spesso: \`LIMIT 5\` accanto a \`COUNT(*)\` **non** conta cinque righe. Per farlo bisogna tagliare in una subquery, e poi contare quella.` },
    traps: [
      { try: { conta: "5" }, shown: "COUNT(*) … LIMIT 5: 5", say: "Prima si conta, poi si taglia." },
      { try: { virgola: "3" }, shown: "LIMIT 3, 2: comincia dal 3", say: "Salta tre righe, e consegna dalla quarta." },
    ],
    twin: {
      open: `Gli stessi noleggi. L'elenco delle bici, dalla più noleggiata, è \`${G}\`.`, ask: `Che numero esce?`,
      work: { type: "forecast", view: Rentals, asks: [
        { id: "resto", q: "Con `OFFSET 3` in fondo: quante righe?", unit: "righe", got: () => len(`${G} OFFSET 3`), slips: [{ got: () => 3, say: "Tre sono quelle saltate." }], say: "Cinque bici meno tre." },
        { id: "seconda", q: "Con `LIMIT 1 OFFSET 1`: quanti noleggi ha la bici che esce?", unit: "", got: () => +rows(RENT, `${G} LIMIT 1 OFFSET 1`)[0][1], slips: [{ got: () => 4, say: "Quella è Volta, la prima, che viene saltata." }], say: "Lario, la seconda." },
        { id: "dentro", q: "`SELECT COUNT(*) FROM (SELECT * FROM rental LIMIT 4) t`", unit: "", got: () => one(RENT, "SELECT COUNT(*) FROM (SELECT * FROM rental LIMIT 4) t"), slips: [{ got: () => 12, say: "Qui il taglio è dentro le parentesi, e quindi viene prima." }], say: "Quattro righe arrivano alla query esterna, e quattro ne conta." },
      ] },
      solution: "L'ultima è l'unica in cui `limit` cambia un conteggio, perché sta in un'altra query, che finisce prima.",
    },
  },
  {
    id: "che-richiesta", part: "Leggi", title: "Classifica, condizione o upsert?", minutes: 5, trains: ["classifica", "upsert", "vecchi"],
    fresh: "La teoria tratta le tre cose in lezioni separate. Qui arrivano mescolate, con parole che si somigliano.",
    open: `Sette richieste arrivate in una mattina. Marta le ha scritte come le venivano, senza pensare al database. Alcune dicono **quante** righe, altre **quali**, altre ancora vogliono scrivere qualcosa senza sapere se c'è già.`,
    ask: `Metti ogni richiesta al suo posto.`,
    work: { type: "sort", groups: KIND, cases: [
      { id: "care", text: "«⟦Le tre bici più care⟧.»", in: "classifica", no: { filtro: "Da quale prezzo in su? Nessuno lo sa: dipende dalle altre bici." }, say: "Un ordine e un numero di posti." },
      { id: "sopra", text: "«Le bici ⟦sopra i 30 euro⟧.»", in: "filtro", say: "Il confine è scritto: 30. Quante siano, si vedrà." },
      { id: "vecchi", text: "«Cancella ⟦i dieci noleggi più vecchi⟧.»", in: "classifica", no: { filtro: "La data del decimo non la conosci." }, say: "Una classifica, con una `delete` attaccata." },
      { id: "anno", text: "«Cancella i noleggi ⟦di prima del 2025⟧.»", in: "filtro", no: { classifica: "Quanti siano non importa: contano tutti quelli prima di quella data." }, say: "Una data scritta, una condizione." },
      { id: "listino", text: "«Metti Mera a 22 euro nel listino. ⟦Se c'è già, cambia il prezzo⟧.»", in: "upsert", say: "Se la chiave c'è si aggiorna, altrimenti si inserisce." },
      { id: "secondo", text: "«⟦Il secondo cliente⟧ più fedele.»", in: "classifica", say: "In fila per noleggi, salta uno, prendi uno." },
      { id: "passaggio", text: "«Segna che Rossi ⟦è passato oggi, anche se è la prima volta⟧.»", in: "upsert", no: { filtro: "Qui bisogna scrivere, e non sai se la sua riga esiste." }, say: "Una riga per cliente: nuova, o con la data cambiata." },
    ] },
    path: [
      { from: "classifica", quote: "Quali posti", text: "Cerca le frasi che dicono un numero di posti: tre, dieci, secondo." },
      { from: "case", text: "«I più vecchi» e «di prima del 2025»: in quale delle due il confine è già scritto?" },
      { from: "so", text: "Se la richiesta comincia con «se c'è già», o «anche la prima volta», che cosa non sa chi scrive?" },
    ],
    solution: { text: `Se il **confine** è scritto, è una condizione. Se è scritto **quante**, è una classifica. Se chi chiede non sa se la riga esiste, è un upsert.

La stessa parola, «vecchi», può finire in due posti: «i dieci più vecchi» e «di prima del 2025».` },
    traps: [
      { try: { care: "filtro", sopra: "filtro", vecchi: "classifica", anno: "filtro", listino: "upsert", secondo: "classifica", passaggio: "upsert" }, shown: "«Le tre più care» fra le condizioni", say: "Dovresti prima guardare i prezzi, e poi scrivere un numero che domani è sbagliato." },
      { try: { care: "classifica", sopra: "classifica", vecchi: "classifica", anno: "classifica", listino: "upsert", secondo: "classifica", passaggio: "upsert" }, shown: "«Sopra i 30» e «prima del 2025» fra le classifiche", say: "Un `limit` ti darebbe un numero fisso di righe, giuste o no." },
    ],
    twin: {
      open: `Sei richieste in banca.`, ask: `Dove va ognuna?`,
      work: { type: "sort", groups: KIND, cases: [
        { id: "rosso", text: "«I conti ⟦con il saldo sotto zero⟧.»", in: "filtro", no: { classifica: "Quanti sono? Non lo dice, e non serve: vanno presi tutti." }, say: "Il confine è zero." },
        { id: "ricchi", text: "«⟦I cinque saldi più alti⟧.»", in: "classifica", say: "In fila per saldo, e cinque posti." },
        { id: "indirizzo", text: "«Salva la preferenza del cliente: ⟦se ne aveva una, sostituiscila⟧.»", in: "upsert", say: "Una riga per cliente, nuova o cambiata." },
        { id: "ultimo", text: "«⟦L'ultimo accesso⟧ al sito.»", in: "classifica", no: { filtro: "La data dell'ultimo accesso non la sai prima di cercarla." }, say: "Dal più recente, uno solo." },
        { id: "oggi", text: "«Gli accessi ⟦di oggi⟧.»", in: "filtro", say: "La data si sa." },
        { id: "contatore", text: "«Aggiungi uno al contatore della pagina. ⟦Se non esiste, parti da uno⟧.»", in: "upsert", say: "Il contatore comincia con un `insert` e continua con un `update`." },
      ] },
      solution: "Il contatore è l'upsert più usato che ci sia: visite, tentativi, «mi piace».",
    },
  },
  {
    id: "consegna", part: "Leggi", title: "Arriva una consegna", minutes: 6, trains: ["seconda", "upsert"],
    fresh: "La teoria manda una riga alla volta. Qui ne arrivano due insieme, e fanno due cose diverse.",
    open: `Il magazzino ha una riga per ogni coppia **negozio e modello**. Arrivano 3 Lario a Lecco e 2 Volta a Como: \`INSERT … VALUES ('Lecco', 'Lario', 3), ('Como', 'Volta', 2) ON CONFLICT (shop, model) DO UPDATE SET qty = stock.qty + excluded.qty\`.`,
    ask: `Prevedi com'è la tabella dopo.`,
    work: { type: "forecast", view: Stock, asks: [
      { id: "righe", q: "Quante righe ha `stock`?", unit: "righe", got: () => rows(STOCK, `${DELIVER} SELECT * FROM stock`).length, slips: [{ got: () => 5, say: "Una delle due coppie c'era già, e non aggiunge una riga." }, { got: () => 3, say: "Lario c'è, e Como pure. Ma Volta **a Como** non c'era." }], say: "Tre, più Volta a Como." },
      { id: "lecco", q: "Quante Lario a Lecco?", unit: "", got: () => one(STOCK, `${DELIVER} SELECT qty FROM stock WHERE shop = 'Lecco' AND model = 'Lario'`), slips: [{ got: () => 3, say: "Così sarebbe con `SET qty = excluded.qty`. Qui si somma." }, { got: () => 4, say: "Quelle c'erano prima della consegna." }], say: "4 che c'erano più 3 arrivate." },
      { id: "como", q: "Quante Lario a Como?", unit: "", got: () => one(STOCK, `${DELIVER} SELECT qty FROM stock WHERE shop = 'Como' AND model = 'Lario'`), slips: [{ got: () => 4, say: "Le tre Lario sono andate a Lecco." }, { got: () => 3, say: "A Como sono arrivate due Volta." }], say: "Nessuna riga della consegna parlava di quella coppia." },
    ] },
    path: [
      { from: "seconda", quote: "la stessa coppia c'è una volta sola", text: "Cerca nella tabella `Lecco, Lario`. Poi `Como, Volta`. Quale delle due c'è?" },
      { from: "upsert", quote: "Se la riga è nuova la coda viene ignorata", text: "Per la coppia che non c'è, quale quantità resta scritta?" },
      { from: "so", text: "Per l'altra: che cosa vale `stock.qty`, e che cosa vale `excluded.qty`?" },
    ],
    solution: { text: `4 righe, 7 Lario a Lecco, 1 a Como. Ogni riga della consegna decide per conto suo: una aggiorna, l'altra entra.`, scene: "consegna", title: "Prima e dopo", caption: "In giallo la riga cambiata, in verde quella nuova." },
    traps: [
      { try: { righe: "5" }, shown: "5 righe", say: "La chiave è la coppia, e quella coppia c'era già." },
      { try: { lecco: "3" }, shown: "Lario a Lecco: 3", say: "Le quattro di prima non sono sparite." },
    ],
    twin: {
      open: `Un'altra consegna, sulla tabella di partenza: \`('Lecco', 'Volta', 5), ('Lodi', 'Volta', 1), ('Como', 'Lario', 2)\`, con la stessa coda.`, ask: `Com'è la tabella dopo?`,
      work: { type: "forecast", view: Stock, asks: [
        { id: "righe", q: "Quante righe?", unit: "righe", got: () => rows(STOCK, `${same(TWO)} SELECT * FROM stock`).length, slips: [{ got: () => 6, say: "Due delle tre coppie c'erano già." }, { got: () => 3, say: "A Lodi non c'era niente." }], say: "Una sola coppia nuova, quella di Lodi." },
        { id: "volta", q: "Quante Volta in tutto, sommando i negozi?", unit: "", got: () => one(STOCK, `${same(TWO)} SELECT SUM(qty) FROM stock WHERE model = 'Volta'`), slips: [{ got: () => 6, say: "Mancano le due che a Lecco c'erano già." }, { got: () => 7, say: "Quelle sono a Lecco. Ce n'è anche una a Lodi." }], say: "7 a Lecco e una a Lodi." },
      ] },
      solution: "«Lodi, Volta» è nuova anche se Volta c'era: il conflitto si guarda sulla coppia intera.",
    },
  },
  {
    id: "biglietti-persi", part: "Leggi", title: "Che fine hanno fatto i biglietti", minutes: 5, trains: ["replace"],
    fresh: "La teoria mostra i due comandi uno accanto all'altro. Qui devi prevedere tutto quello che cambia, anche fuori dalla riga.",
    open: `Un collega che lavora in MySQL ha scritto \`REPLACE INTO branch_usage (branch_id, cust_id, last_visited_on) VALUES (1, 5, '2009-03-04')\`. «È un upsert più corto». I biglietti puntano alle visite, con \`ON DELETE CASCADE\`, e \`visits\` parte da 1 se non si dice niente.`,
    ask: `Prevedi che cosa resta dopo il suo comando.`,
    work: { type: "forecast", view: Noted, asks: [
      { id: "visite", q: "Quante righe in `branch_usage`?", unit: "righe", got: () => one(NOTES, `${swap} SELECT COUNT(*) FROM branch_usage`), slips: [{ got: () => 3, say: "La vecchia viene cancellata, prima che entri la nuova." }, { got: () => 1, say: "La riga (2, 1) non c'entra: resta." }], say: "Una via, una dentro." },
      { id: "contatore", q: "Quanto vale `visits` per il cliente 5?", unit: "", got: () => one(NOTES, `${swap} SELECT visits FROM branch_usage WHERE cust_id = 5`), slips: [{ got: () => 7, say: "Quello era nella riga vecchia, che non c'è più." }, { got: () => 8, say: "Nessuno ha scritto di sommare." }], say: "La riga è nuova, e il contatore non era nominato." },
      { id: "note", q: "Quanti biglietti in `branch_note`?", unit: "", got: () => one(NOTES, `${swap} SELECT COUNT(*) FROM branch_note`), slips: [{ got: () => 3, say: "La cancellazione fa scattare la cascata, anche se subito dopo la coppia (1, 5) torna." }, { got: () => 0, say: "Quello del cliente 1 punta a un'altra riga." }], say: "Resta solo quello del cliente 1." },
    ] },
    path: [
      { from: "replace", quote: "la cancella, e poi ne inserisce una nuova", text: "Riscrivi il suo comando in due istruzioni." },
      { from: "case", text: "Dopo la prima delle due, che cosa è rimasto nelle due tabelle?" },
      { from: "so", text: "La seconda istruzione rimette la riga. Rimette anche quello che è sparito con lei?" },
    ],
    solution: { text: `2, 1, 1. In \`branch_usage\` il numero di righe è quello di prima, e la data è giusta: guardando lì **non si nota niente**. Si sono persi sei passaggi e due biglietti.

Con \`ON DUPLICATE KEY UPDATE last_visited_on = …\` il contatore resterebbe 7 e i biglietti tre.` },
    traps: [
      { try: { contatore: "7" }, shown: "visits: 7", say: "Sarebbe la risposta dell'upsert." },
      { try: { note: "3" }, shown: "biglietti: 3", say: "La riga a cui puntavano è stata cancellata, anche se per un istante." },
    ],
    twin: {
      open: `Stesse tabelle. Il comando adesso è \`REPLACE INTO branch_usage (branch_id, cust_id, last_visited_on) VALUES (3, 5, '2009-03-04')\`.`, ask: `Che cosa resta?`,
      work: { type: "forecast", view: Noted, asks: [
        { id: "visite", q: "Quante righe in `branch_usage`?", unit: "righe", got: () => one(NOTES, "INSERT INTO branch_usage (branch_id, cust_id, last_visited_on) VALUES (3, 5, '2009-03-04'); SELECT COUNT(*) FROM branch_usage"), slips: [{ got: () => 2, say: "La coppia (3, 5) non c'era: non c'è niente da sostituire." }], say: "La coppia è nuova, quindi è un semplice `insert`." },
        { id: "note", q: "Quanti biglietti in `branch_note`?", unit: "", got: () => one(NOTES, "INSERT INTO branch_usage (branch_id, cust_id, last_visited_on) VALUES (3, 5, '2009-03-04'); SELECT COUNT(*) FROM branch_note"), slips: [{ got: () => 1, say: "Stavolta nessuna riga viene cancellata." }], say: "Nessuna cancellazione, nessuna cascata." },
      ] },
      solution: "Per questo `replace` sembra innocuo quando lo provi: la prima volta, con una riga nuova, non cancella niente.",
    },
  },
];
