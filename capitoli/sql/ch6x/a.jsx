// Leggi: quale operatore vuole una richiesta, e quante righe escono
import { C } from "base";
import { ByAll, ByBoth, ByMinus, ByUnion } from "./draw.jsx";
import { Threebooks, Lists, Tworows, Twobooks, mix, nums, plan, rows } from "./scenes.jsx";
import { BOOKS, PRODUCTS } from "./data.js";

const OPS = [
  { id: "all", name: "union all", tone: C.cache, draw: () => <ByAll /> },
  { id: "union", name: "union", tone: C.ok, draw: () => <ByUnion /> },
  { id: "both", name: "intersect", tone: C.server, draw: () => <ByBoth /> },
  { id: "minus", name: "except", tone: C.client, draw: () => <ByMinus /> },
];
const CHK = "SELECT cust_id FROM account WHERE product_cd = 'CHK'", SAV = "SELECT cust_id FROM account WHERE product_cd = 'SAV'", MM = "SELECT cust_id FROM account WHERE product_cd = 'MM'", n = (sql) => rows(PRODUCTS, sql).length;
export const exercises = [
  {
    id: "che-operatore", part: "Leggi", title: "Che operatore serve?", minutes: 5, trains: ["cerchi", "unionall", "union", "intersect", "except"],
    fresh: "Nella teoria ogni operatore ha la sua lezione e i suoi cerchi. Qui le richieste arrivano mescolate, e nessuna nomina un insieme.",
    open: `Ogni negozio di Marta tiene i clienti nel **suo** quaderno: Lecco il suo, Como il suo, Bergamo il suo. Chi noleggia in due posti è scritto due volte. Adesso Marta comincia a fare domande che riguardano più quaderni insieme.`,
    ask: `Per ogni richiesta: quale operatore metti fra le due query?`,
    work: {
      type: "sort", groups: OPS,
      cases: [
        { id: "auguri", text: "«Un biglietto di auguri a ⟦tutti i clienti di Lecco e di Como, uno a testa⟧.»", in: "union", no: { all: "Conti è in tutti e due i quaderni: riceverebbe due biglietti." }, say: "Tutti, e ognuno una volta: `union`." },
        { id: "incasso", text: "«Gli incassi di oggi, Lecco più Como: ⟦voglio il totale⟧.»", in: "all", no: { union: "Due noleggi da 25 euro sono due incassi. `union` ne terrebbe uno." }, say: "Due righe uguali qui sono due fatti diversi: tutte." },
        { id: "fedeli", text: "«Chi noleggia ⟦sia a Lecco sia a Como⟧.»", in: "both", no: { union: "Così prendi anche chi va in un negozio solo." }, say: "Solo la parte in comune." },
        { id: "solo", text: "«I clienti di Lecco ⟦che a Como non si sono mai visti⟧.»", in: "minus", no: { both: "Quella è la parte opposta: chi si è visto in tutti e due." }, say: "Lecco, meno Como." },
        { id: "archivio", text: "«I noleggi di quest'anno e ⟦quelli dell'archivio⟧, che è un'altra tabella.»", in: "all", no: { union: "Il risultato è lo stesso, ma il server confronta migliaia di righe per cercare doppioni che non ci possono essere." }, say: "Nessun noleggio sta in tutte e due, quindi non c'è niente da confrontare." },
        { id: "ferme", text: "«Le bici ⟦mai noleggiate⟧ quest'estate.»", in: "minus", no: { both: "Quelle sono le bici noleggiate." }, say: "Tutte le bici, meno quelle che compaiono fra i noleggi." },
        { id: "citta", text: "«⟦Le città⟧ da cui vengono i clienti dei due negozi.»", in: "union", no: { all: "«Lecco» uscirebbe una volta per ogni cliente di Lecco." }, say: "L'elenco delle città, senza ripetizioni. `union` toglie anche i doppioni di un quaderno solo." },
      ],
    },
    path: [
      { from: "cerchi", quote: "quello che c'è in uno o nell'altro", text: "Disegna i due cerchi. La richiesta vuole tutto, il mezzo, o un bordo?" },
      { from: "unionall", quote: "le righe finali sono la somma delle righe di partenza", text: "Se vuole tutto, c'è un'altra domanda da fare: due righe uguali sono la stessa cosa, o due cose?" },
      { from: "so", text: "«Mai» e «che non»: da quale elenco parti, e quale togli?" },
    ],
    solution: { text: `La scelta che conta di più è fra \`union all\` e \`union\`, e i cerchi non aiutano: nel disegno i doppioni non si vedono.

Chiediti che cos'è **una riga uguale a un'altra**. Due volte Conti è una persona. Due volte 25 euro sono 50 euro. Nel dubbio parti da \`union all\`: i doppioni in più li noti, le righe che mancano no.` },
    traps: [
      { try: { incasso: "union" }, shown: "«Due negozi insieme, quindi union.»", say: "Funziona finché oggi non ci sono due incassi uguali. Poi il totale è più basso, e nessuno sa perché." },
      { try: { auguri: "all" }, shown: "«Tutti i clienti, quindi union all.»", say: "Tutti i **nomi scritti**, sì. Ma Conti è scritto due volte." },
    ],
    twin: {
      open: `Le stesse domande, in banca. I dipendenti sono in \`employee\`, i clienti privati in \`individual\`, le aziende in \`business\`.`, ask: `Che operatore serve?`,
      work: { type: "sort", groups: OPS, cases: [
        { id: "clienti", text: "«⟦Privati e aziende⟧ in un elenco solo.»", in: "all", no: { union: "Un cliente è o di qua o di là. Che doppioni dovrebbe cercare?" }, say: "Le due tabelle non hanno righe in comune." },
        { id: "prodotti", text: "«Chi ha ⟦un conto corrente ma nessun risparmio⟧.»", in: "minus", say: "I clienti con `CHK`, meno quelli con `SAV`." },
        { id: "due", text: "«Chi ha ⟦tutti e due⟧.»", in: "both", say: "La parte in comune." },
        { id: "movimenti", text: "«I prelievi di due sportelli, ⟦per far quadrare la cassa⟧.»", in: "all", no: { union: "Due prelievi uguali nello stesso giorno diventerebbero uno, e la cassa non quadra." }, say: "Ogni riga sono soldi usciti." },
        { id: "invito", text: "«Chi lavora a Woburn o ⟦ci ha aperto conti: un invito a testa⟧.»", in: "union", no: { all: "Roberts fa tutte e due le cose, e di inviti ne riceverebbe due." }, say: "Persone, una volta ciascuna." },
      ] },
      solution: "Privati e aziende con `union` darebbero le stesse righe. La differenza è il lavoro, e il messaggio a chi legge: `union` dice «qui potrebbero esserci doppioni».",
    },
  },
  {
    id: "conta-i-nomi", part: "Leggi", title: "Due quaderni, cinque conti", minutes: 6, trains: ["cerchi", "unionall", "union", "intersect", "except"],
    fresh: "Il primo esercizio del libro fa lo stesso con due insiemi di lettere, tutte diverse. Qui un nome è scritto due volte nello stesso quaderno.",
    open: `Questi sono i quaderni di Lecco e di Como. A Lecco **Rossi c'è due volte**: ha perso la tessera, e gliene hanno fatta un'altra. Le query prendono solo la colonna \`name\`, prima da Lecco e poi da Como.`,
    ask: `Quante righe escono con ogni operatore?`,
    work: {
      type: "forecast", view: Twobooks,
      asks: [
        { id: "all", q: "Lecco `union all` Como", unit: "righe", got: () => mix("UNION ALL").length, slips: [{ got: () => 7, say: "Rossi va contato tutte e due le volte." }, { got: () => 5, say: "Quello è `union`." }], say: "5 più 3. Non c'è niente da guardare: si sommano." },
        { id: "union", q: "Lecco `union` Como", unit: "righe", got: () => mix("UNION").length, slips: [{ got: () => 6, say: "Hai tolto i doppioni fra i due quaderni. Resta quello dentro Lecco." }], say: "Rossi, Conti, Weber, Moretti, Colombo. Spariscono tre righe: una Conti e due Rossi." },
        { id: "both", q: "Lecco `intersect` Como", unit: "righe", got: () => mix("INTERSECT").length, slips: [{ got: () => 3, say: "Le tre righe di Lecco che hanno un compagno a Como. Ma Rossi esce una volta sola." }], say: "Rossi e Conti, una volta ciascuno." },
        { id: "minus", q: "Lecco `except` Como", unit: "righe", got: () => mix("EXCEPT").length, slips: [{ got: () => 3, say: "Il secondo Rossi non si salva: `except` toglie tutte le copie." }], say: "Weber e Moretti. Di Rossi a Lecco ce n'erano due, e spariscono tutti e due." },
        { id: "back", q: "Como `except` Lecco", unit: "righe", got: () => mix("EXCEPT", BOOKS, true).length, slips: [{ got: () => 2, say: "Quello è l'altro verso." }], say: "Solo Colombo." },
      ],
    },
    path: [
      { from: "unionall", quote: "le righe finali sono la somma delle righe di partenza", text: "Comincia dal più facile: conta le righe dei due quaderni." },
      { from: "union", quote: "toglie tutti i doppioni, anche quelli che c'erano già dentro una query", text: "Per `union` scrivi i nomi **diversi**, e conta quelli." },
      { from: "except", quote: "restituisce le righe della prima query che non escono dalla seconda", text: "Per `except` prendi il primo quaderno, e cancella ogni nome che trovi nel secondo." },
      { from: "so", text: "Un controllo: le righe di `except` nei due versi, più quelle di `intersect`, quanto devono fare?" },
    ],
    solution: { text: `Il controllo torna: 2 (solo Lecco) + 2 (tutti e due) + 1 (solo Como) = 5, cioè \`union\`. Funziona sempre, perché sono le tre zone dei cerchi.

\`union all\` ne resta fuori: è l'unico che conta le righe, e non i nomi.` },
    traps: [
      { try: { union: "6" }, shown: "union: 6", say: "«Conti c'è due volte, Rossi c'è due volte, 8 meno 2.» Ma Rossi c'è **tre** volte." },
      { try: { minus: "3" }, shown: "except: 3", say: "Weber, Moretti e il secondo Rossi. Quest'ultimo resterebbe con `except all`." },
    ],
    twin: {
      trains: ["exceptall"],
      open: `Senza nomi, come fa il libro. A contiene 7, 7, 7, 8, 9. B contiene 7, 7, 8, 10. Stavolta ci sono anche le versioni con \`all\`.`, ask: `Quante righe escono?`,
      work: { type: "forecast", view: Tworows, asks: [
        { id: "u", q: "A `union` B", unit: "righe", got: () => nums("UNION").length, slips: [{ got: () => 5, say: "Conta i valori diversi, non le caselle di A." }, { got: () => 9, say: "Quello è `union all`." }], say: "7, 8, 9, 10." },
        { id: "e", q: "A `except` B", unit: "righe", got: () => nums("EXCEPT").length, slips: [{ got: () => 2, say: "Quello è `except all`. Qui il 7 sparisce del tutto." }], say: "Solo il 9." },
        { id: "ea", q: "A `except all` B", unit: "righe", got: () => nums("EXCEPT ALL").length, slips: [{ got: () => 1, say: "Tre 7 meno due 7: ne resta uno." }], say: "7 e 9. Il 10 di B non trova niente da cancellare." },
        { id: "ia", q: "A `intersect all` B", unit: "righe", got: () => nums("INTERSECT ALL").length, slips: [{ got: () => 2, say: "Con `all` i doppioni in comune restano: i 7 in comune sono due." }], say: "7, 7, 8." },
      ] },
      solution: "Con `all` il controllo si fa sulle righe: `except all` più `intersect all` dà di nuovo tutte quelle di A, 2 + 3 = 5.",
    },
  },
  {
    id: "tre-quaderni", part: "Leggi", title: "Tre quaderni, tre query", minutes: 6, trains: ["precedenza", "parentesi"],
    fresh: "La teoria scambia `union` e `union all` sulla banca. Qui c'è anche una terza query, dove l'ordine in cui si legge non è quello in cui si calcola.",
    open: `Adesso i quaderni sono tre. Un collega ha scritto tre versioni della stessa query cambiando gli operatori «finché il numero non mi sembrava giusto». Prima di sceglierne una, bisogna sapere che cosa fanno.`,
    ask: `Quante righe escono da ognuna?`,
    work: {
      type: "forecast", view: Threebooks,
      asks: [
        { id: "uno", q: "La prima: `union all`, poi `union`", unit: "righe", got: () => plan("uno").length, slips: [{ got: () => 7, say: "Sono le righe in entrata. L'ultimo operatore confronta tutto." }, { got: () => 5, say: "Conti due volte? L'ultimo `union` toglie anche i doppioni lasciati prima." }], say: "I nomi diversi: Rossi, Conti, Colombo, Poli." },
        { id: "due", q: "La seconda: `union`, poi `union all`", unit: "righe", got: () => plan("due").length, slips: [{ got: () => 4, say: "`union` ha già finito quando arriva Bergamo." }], say: "Tre nomi dai primi due quaderni, poi i tre di Bergamo senza controlli." },
        { id: "tre", q: "La terza: `union`, poi `intersect`", unit: "righe", got: () => plan("tre").length, slips: [{ got: () => 2, say: "Così calcoli prima `union`. Ma `intersect` passa davanti." }], say: "Prima Como con Bergamo: solo Colombo. Poi si aggiunge Lecco, tutto intero." },
      ],
    },
    path: [
      { from: "precedenza", quote: "si calcola dall'alto in basso", text: "Nelle prime due query scrivi quante righe hai in mano dopo il primo operatore." },
      { from: "precedenza", quote: "Non può sapere che cosa arriverà dopo", text: "Se `union` viene prima, i nomi di Bergamo li ha visti?" },
      { from: "parentesi", quote: "si calcola per primo, dovunque sia scritto", text: "Nella terza c'è un operatore che non aspetta il suo turno." },
      { from: "so", text: "Metti tu le parentesi nella terza query, dove il server le immagina. Che cosa resta dentro?" },
    ],
    solution: { text: `La terza è quella che inganna. Letta dall'alto dice «i clienti di Lecco o Como che vanno anche a Bergamo», e sarebbero due: Rossi e Colombo. Il server invece calcola \`lecco union (como intersect bergamo)\`, e **Conti** compare anche se a Bergamo non c'è mai stato.

Con le parentesi intorno alle prime due avresti la query che sembrava.` },
    traps: [
      { try: { due: "4" }, shown: "La seconda: 4", say: "«C'è un union, quindi niente doppioni.» C'è, ma ha lavorato prima che arrivasse Bergamo." },
      { try: { tre: "2" }, shown: "La terza: 2", say: "È il risultato con le parentesi. Senza, `intersect` prende Como e Bergamo." },
    ],
    twin: {
      open: `La banca, con tre liste di clienti: chi ha un conto \`CHK\` (1, 2, 3, 4, 6), chi un \`SAV\` (1, 2, 4), chi un \`MM\` (3, 4).`, ask: `Quante righe escono?`,
      work: { type: "forecast", view: Lists, asks: [
        { id: "a", q: "CHK `union all` SAV `union` MM", unit: "righe", got: () => n(`${CHK} UNION ALL ${SAV} UNION ${MM}`), slips: [{ got: () => 10, say: "L'ultimo operatore toglie i doppioni di tutto quello che è arrivato." }], say: "I clienti diversi: 1, 2, 3, 4, 6." },
        { id: "b", q: "SAV `union` MM `union all` CHK", unit: "righe", got: () => n(`${SAV} UNION ${MM} UNION ALL ${CHK}`), slips: [{ got: () => 5, say: "I cinque di CHK si aggiungono senza confronto." }], say: "1, 2, 3, 4, e poi di nuovo i cinque di CHK." },
        { id: "c", q: "CHK `except` SAV `intersect` MM", unit: "righe", got: () => n(`${CHK} EXCEPT ${SAV} INTERSECT ${MM}`), slips: [{ got: () => 1, say: "Quello è `(CHK except SAV) intersect MM`, cioè il cliente 3." }], say: "SAV con MM dà solo il 4. CHK meno il 4: ne restano quattro." },
      ] },
      solution: "Nell'ultima è cambiata la domanda. Con le parentesi a sinistra: chi ha CHK e MM ma non SAV. Senza: chi ha CHK, tranne chi ha SAV e MM insieme.",
    },
  },
];
