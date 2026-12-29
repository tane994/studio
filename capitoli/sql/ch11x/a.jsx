// Leggi: due previsioni e un cestino da ordinare
import { C } from "base";
import { FLEET, MIXED, SALDI, STARS } from "./data.js";
import { Drop, Label3, Squeeze } from "./draw.jsx";
import { Fleet, Mixed, Saldi, Stars, one } from "./scenes.jsx";

const BAND = (rest) => `CASE WHEN price >= 15 THEN 'media' WHEN price >= 30 THEN 'alta'${rest} END`;
const bikes = (what, rest = " ELSE 'bassa'") => one(FLEET, `SELECT COUNT(*) FROM bike WHERE ${BAND(rest)} ${what}`);
const LEVEL = `CASE WHEN avail_balance > 1000 THEN 'medio' WHEN avail_balance <= 1000 THEN 'basso' WHEN avail_balance > 5000 THEN 'alto' ELSE 'da vedere' END`;
const accts = (what) => one(SALDI, `SELECT COUNT(*) FROM account WHERE ${LEVEL} = '${what}'`);
const PLACE = [
  { id: "via", name: "Togliere righe", tone: C.client, draw: Drop },
  { id: "scrivi", name: "Scrivere su ogni riga", tone: C.ok, draw: Label3 },
  { id: "dentro", name: "Contare in più colonne", tone: C.server, draw: Squeeze },
];
export const exercises = [
  {
    id: "porta-larga", part: "Leggi", title: "La fascia che non esce mai", minutes: 5, trains: ["ordine", "nessuno"],
    fresh: "Nella teoria sposti le porte e vedi il risultato. Qui le porte sono ferme, e il risultato lo trovi tu, anche per la riga senza prezzo.",
    open: `Le cinque bici della prima pagina, e il \`case\` scritto in fretta: **\`CASE WHEN price >= 15 THEN 'media' WHEN price >= 30 THEN 'alta' ELSE 'bassa' END\`**. Nessun errore, cinque cartellini stampati.`,
    ask: `Prevedi che cosa c'è scritto sui cartellini.`,
    work: { type: "forecast", view: Fleet, asks: [
      { id: "alta", q: "Quante bici risultano `'alta'`?", unit: "bici", got: () => bikes("= 'alta'"), slips: [{ got: () => 1, say: "Volta costa 35, sì. Ma 35 supera anche 15, e quella condizione viene prima." }], say: "La seconda condizione non la raggiunge nessuno." },
      { id: "bassa", q: "Quante risultano `'bassa'`?", unit: "bici", got: () => bikes("= 'bassa'"), slips: [{ got: () => 1, say: "Lario è una. E Grigna, che un prezzo non ce l'ha, da che parte esce?" }], say: "Lario, e anche Grigna: con `null` nessun confronto è vero, quindi vale `else`." },
      { id: "vuote", q: "Se togli `ELSE 'bassa'`, quanti cartellini restano vuoti?", unit: "bici", got: () => bikes("IS NULL", ""), slips: [{ got: () => 1, say: "Non solo Grigna: anche Lario viveva grazie a quell'`else`." }, { got: () => 0, say: "Senza `else` chi non trova una condizione vera prende `null`." }], say: "Le stesse due di prima." },
    ] },
    path: [
      { from: "ordine", quote: "Alla prima vera prende il suo valore e si ferma", text: "Passa le bici una per una, e segna **solo la prima** condizione vera." },
      { from: "case", text: "Grigna: `null >= 15` è vero? E `null >= 30`?" },
      { from: "so", text: "Chi arriva in fondo prende quello che c'è in fondo. E se in fondo non c'è niente?" },
    ],
    solution: { text: `0, 2, 2. Ci sono due errori diversi. Il primo è l'ordine: la condizione larga copre quella stretta. Il secondo è l'\`else\`: vuol dire «tutti gli altri», e fra gli altri c'è anche **chi un prezzo non ce l'ha**.

Il primo errore salta all'occhio, perché nessuna bici è \`alta\`. Il secondo no: «bassa» su Grigna sembra una risposta.` },
    traps: [
      { try: { alta: "1" }, shown: "alta: 1", say: "Vince la prima condizione vera, non la più precisa." },
      { try: { bassa: "1" }, shown: "bassa: 1", say: "Un `null` non dà errore e non fa sparire la riga: va in `else` insieme a tutti gli altri." },
    ],
    twin: {
      open: `Cinque conti, e **\`CASE WHEN avail_balance > 1000 THEN 'medio' WHEN avail_balance <= 1000 THEN 'basso' WHEN avail_balance > 5000 THEN 'alto' ELSE 'da vedere' END\`**.`, ask: `Quanti conti finiscono in ogni voce?`,
      work: { type: "forecast", view: Saldi, asks: [
        { id: "medio", q: "`'medio'`", unit: "conti", got: () => accts("medio"), slips: [{ got: () => 2, say: "Anche 10.000 è più di 1000." }], say: "1057.75, 3000 e 10.000." },
        { id: "alto", q: "`'alto'`", unit: "conti", got: () => accts("alto"), slips: [{ got: () => 1, say: "Il conto da 10.000 si è già fermato alla prima condizione." }], say: "Le prime due condizioni, insieme, prendono ogni numero possibile." },
        { id: "vedere", q: "`'da vedere'`", unit: "conti", got: () => accts("da vedere"), slips: [{ got: () => 0, say: "«Più di 1000» e «fino a 1000» coprono tutti i numeri. Ma `null` non è un numero." }], say: "Il conto 30, che un saldo non ce l'ha." },
      ] },
      solution: "`> 1000` e `<= 1000` sembrano coprire tutto, e invece resta fuori il `null`. Qui l'`else` fa il suo lavoro: raccoglie proprio il caso che non rientra.",
    },
  },
  {
    id: "dove-serve", part: "Leggi", title: "Che cosa deve fare la condizione?", minutes: 5, trains: ["bivio", "colonne", "contare"],
    fresh: "La teoria mostra un posto alla volta. Qui arrivano sette richieste mescolate, e scegli il posto prima di scrivere.",
    open: `Sette richieste, tutte con una condizione dentro. La stessa condizione può stare in tre posti: in \`WHERE\`, e allora **toglie righe**; in un \`case\` nella \`SELECT\`, e allora **scrive qualcosa** su ogni riga; in un \`case\` dentro una somma, e allora **conta**, una colonna per risposta.`,
    ask: `Metti ogni richiesta al suo posto. Conta la parte evidenziata.`,
    work: { type: "sort", groups: PLACE, cases: [
      { id: "accanto", text: "«L'elenco di tutte le bici, e ⟦accanto «cara» o «economica»⟧.»", in: "scrivi", no: { via: "Le economiche devono restare nell'elenco." }, say: "Tutte le righe, con una parola in più." },
      { id: "solo", text: "«Il modello e il prezzo ⟦delle sole elettriche⟧.»", in: "via", no: { scrivi: "Le altre bici uscirebbero lo stesso, con una casella vuota." }, say: "Le altre non interessano." },
      { id: "riga", text: "«⟦Una riga sola: quante elettriche, quante da città⟧, quante da montagna.»", in: "dentro", no: { scrivi: "Uscirebbe una riga per bici, e qui se ne vuole una in tutto." }, say: "Tre somme, tre colonne." },
      { id: "vuoto", text: "«I noleggi, con il cliente. ⟦Dove manca, scrivi «non registrato»⟧.»", in: "scrivi", no: { via: "Togliendoli non si vedrebbero più." }, say: "Le righe restano, cambia quello che si legge." },
      { id: "negozi", text: "«Una riga per negozio, e ⟦una colonna per ogni tipo di bici⟧.»", in: "dentro", say: "Il `group by` decide le righe, i `case` le colonne." },
      { id: "agosto", text: "«L'incasso ⟦di agosto⟧.» Solo quello.", in: "via", no: { dentro: "Funzionerebbe. Ma la colonna è una sola, e i noleggi degli altri mesi non servono a niente." }, say: "Un mese solo: gli altri si tolgono prima." },
      { id: "confronto", text: "«⟦L'incasso di luglio e quello di agosto⟧, uno accanto all'altro.»", in: "dentro", no: { via: "Un filtro su luglio toglie agosto, e viceversa. Qui servono tutti e due." }, say: "Due condizioni diverse sulle stesse righe: due somme." },
    ] },
    path: [
      { from: "bivio", quote: "Non sceglie le righe", text: "Per ogni richiesta: qualche riga deve **sparire** dal foglio?" },
      { from: "colonne", quote: "la colonna l'hai scritta tu", text: "Se il foglio è largo invece che lungo, le colonne chi le scrive?" },
      { from: "so", text: "Un filtro in `WHERE` vale per tutta la query. Quando le condizioni sono due e diverse, può bastare?" },
    ],
    solution: { text: `La domanda da farsi è: **quante righe deve avere il foglio?** Meno di prima, con lo stesso aspetto: \`WHERE\`. Le stesse: un \`case\` nella \`SELECT\`. Una sola, o una per gruppo, con più numeri affiancati: un \`case\` dentro la somma.

«Agosto» compare due volte e finisce in due posti. Da solo è un filtro. Accanto a luglio è una colonna.` },
    traps: [
      { try: { accanto: "via", solo: "via", riga: "dentro", vuoto: "scrivi", negozi: "dentro", agosto: "via", confronto: "dentro" }, shown: "«accanto cara o economica» fra i filtri", say: "Così metà delle bici scompare dall'elenco." },
      { try: { accanto: "scrivi", solo: "via", riga: "dentro", vuoto: "scrivi", negozi: "dentro", agosto: "via", confronto: "via" }, shown: "luglio e agosto fra i filtri", say: "Con `WHERE` i due mesi finiscono in una somma sola, e non li distingui più." },
    ],
    twin: {
      open: `Sei richieste in banca.`, ask: `Dove va la condizione?`,
      work: { type: "sort", groups: PLACE, cases: [
        { id: "titolo", text: "«Tutti i clienti, ⟦con il nome della persona o dell'azienda⟧.»", in: "scrivi", say: "Una riga per cliente, e il nome giusto in ognuna." },
        { id: "anni", text: "«⟦Conti aperti nel 2003, nel 2004 e nel 2005⟧, su una riga.»", in: "dentro", say: "Tre colonne, una somma per colonna." },
        { id: "salem", text: "«Gli impiegati ⟦della filiale 2⟧.»", in: "via", say: "Gli altri non servono." },
        { id: "rosso", text: "«Ogni conto, e ⟦se è in rosso un avviso⟧.»", in: "scrivi", no: { via: "Così si vedrebbero solo quelli in rosso." }, say: "I conti in regola restano, senza avviso." },
        { id: "segno", text: "«Per ogni conto, ⟦il totale entrato e il totale uscito⟧.»", in: "dentro", say: "Le stesse righe sommate in due modi diversi." },
        { id: "chiusi", text: "«Il saldo totale, ⟦senza contare i prestiti⟧.»", in: "via", no: { dentro: "Si può fare, ma un totale solo non ha bisogno di un `case`." }, say: "Un totale solo: i prestiti si tolgono prima." },
      ] },
      solution: "«Entrato e uscito» è il caso da ricordare: due totali sulle stesse righe. Con `WHERE` servirebbero due query.",
    },
  },
  {
    id: "zero-o-niente", part: "Leggi", title: "Zero stelle e nessuna stella", minutes: 6, trains: ["contare", "null"],
    fresh: "La teoria confronta sum e count. Qui c'è anche la media, e un voto che manca davvero.",
    open: `Marta vuole sapere come vanno le elettriche, da cinque noleggi con il voto del cliente. Chi ha preso il noleggio 3 **non ha votato**. Sul tavolo ci sono quattro formule quasi uguali.`,
    ask: `Che numero dà ognuna?`,
    work: { type: "forecast", view: Stars, asks: [
      { id: "conta0", q: "`COUNT(CASE WHEN kind = 'ebike' THEN 1 ELSE 0 END)`", unit: "", got: () => one(STARS, `SELECT COUNT(CASE WHEN kind = 'ebike' THEN 1 ELSE 0 END) FROM rental`), slips: [{ got: () => 3, say: "Tre sono le elettriche. Ma `count` conta anche gli zeri." }], say: "Tutte le righe: nessun valore è `null`." },
      { id: "voti", q: "`COUNT(CASE WHEN kind = 'ebike' THEN stars END)`", unit: "", got: () => one(STARS, `SELECT COUNT(CASE WHEN kind = 'ebike' THEN stars END) FROM rental`), slips: [{ got: () => 3, say: "Le elettriche sono tre, ma una ha `stars` a `null`." }, { got: () => 8, say: "Quella è la somma delle stelle. `count` conta i valori." }], say: "I voti dati alle elettriche: due." },
      { id: "media0", q: "`AVG(CASE WHEN kind = 'ebike' THEN stars ELSE 0 END)`", unit: "", got: () => one(STARS, `SELECT AVG(CASE WHEN kind = 'ebike' THEN stars ELSE 0 END) FROM rental`), slips: [{ got: () => 4, say: "Le due biciclette da città entrano nella media con uno zero." }, { got: () => 1.6, say: "Hai diviso per 5. Il voto che manca però resta `null`, e non viene contato." }], say: "8 diviso 4: due voti veri e due zeri che non c'entrano." },
      { id: "media", q: "`AVG(CASE WHEN kind = 'ebike' THEN stars END)`", unit: "", got: () => one(STARS, `SELECT AVG(CASE WHEN kind = 'ebike' THEN stars END) FROM rental`), slips: [{ got: () => 2.7, say: "Hai diviso per tre elettriche. I voti sono due." }], say: "8 diviso 2." },
    ] },
    path: [
      { from: "contare", quote: "Vede una colonna di valori già pronti", text: "Per ogni formula scrivi i cinque valori che escono dal `case`, uno sotto l'altro." },
      { from: "null", quote: "Le funzioni di gruppo saltano i", text: "Cancella i `null`. Quanti valori restano?" },
      { from: "so", text: "Il noleggio 3 è un'elettrica, quindi entra nel `then`. Che valore ne esce?" },
    ],
    solution: { text: `5, 2, 2, 4. La risposta che cerca Marta è l'ultima: **4 stelle**. Con \`ELSE 0\` diventano 2, e le elettriche sembrano un disastro per colpa delle bici da città.

Dentro \`sum\` lo zero è innocuo. Dentro \`count\` e \`avg\` è un valore come gli altri.` },
    traps: [
      { try: { conta0: "3" }, shown: "count con else 0: 3", say: "Sarebbe giusto con `sum`, o togliendo l'`else`." },
      { try: { media0: "4" }, shown: "avg con else 0: 4", say: "Uno zero non cambia la somma, ma cambia il numero per cui si divide." },
    ],
    twin: {
      open: `Cinque conti. Il conto 30 non ha ancora un saldo.`, ask: `Che numero dà ogni formula?`,
      work: { type: "forecast", view: Mixed, asks: [
        { id: "somma", q: "`SUM(CASE WHEN product_cd = 'CHK' THEN avail_balance ELSE 0 END)`", unit: "", got: () => one(MIXED, `SELECT SUM(CASE WHEN product_cd = 'CHK' THEN avail_balance ELSE 0 END) FROM account`), slips: [{ got: () => 1000, say: "Quelli sono tutti i conti. I `SAV` qui valgono zero." }], say: "100 più 500. Il `null` viene saltato." },
        { id: "media0", q: "`AVG(CASE WHEN product_cd = 'CHK' THEN avail_balance ELSE 0 END)`", unit: "", got: () => one(MIXED, `SELECT AVG(CASE WHEN product_cd = 'CHK' THEN avail_balance ELSE 0 END) FROM account`), slips: [{ got: () => 120, say: "Cinque conti, ma il conto 30 è `null` e non conta." }, { got: () => 300, say: "I due libretti entrano con uno zero." }], say: "600 diviso 4." },
        { id: "media", q: "`AVG(CASE WHEN product_cd = 'CHK' THEN avail_balance END)`", unit: "", got: () => one(MIXED, `SELECT AVG(CASE WHEN product_cd = 'CHK' THEN avail_balance END) FROM account`), slips: [{ got: () => 200, say: "I conti `CHK` sono tre, i saldi due." }], say: "600 diviso 2." },
      ] },
      solution: "La stessa somma, 600, e due medie diverse. Se il conto 30 vale zero o va lasciato fuori non lo decide SQL: dipende da che cosa vuol dire quel vuoto.",
    },
  },
];
