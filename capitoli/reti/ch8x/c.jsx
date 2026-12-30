// Prevedi: quante prove servono, quanto si allarga un bit, che cosa si rovina, che numero esce, che cosa passa il controllo
import { Chain, Dial, Force, Records, Spread, Wheels } from "./views.jsx";
import { cbc, differ, ecb, firstBad, hours, inverse, open, passed, pow, reach, rows } from "./models.js";

export const WHEEL = { text: "la vendita della casa di trento si firma lunedi", keys: [7, 19, 4] }, WHEEL2 = { text: "la chiave della cassaforte sta nel cassetto", keys: [3, 14, 8, 21, 11] };
export const MSG = { m: [6, 6, 1, 6], iv: 2, flip: { at: 1, bit: 2 } }, MSG2 = { m: [1, 1, 6, 1], iv: 5, flip: { at: -1, bit: 4 }, only: "cbc" };
const spoil = (w) => (w.flip.at < 0 ? open(cbc(w.m, w.iv), w.iv ^ w.flip.bit) : open(cbc(w.m, w.iv).map((x, i) => (i === w.flip.at ? x ^ w.flip.bit : x)), w.iv));
export const RSA = [{ name: "Cifrare 7", what: "cifra la cliente", base: 7, exp: 3, n: 55 }, { name: "Riaprire 13", what: "apre Ferri", base: 13, exp: 27, n: 55 }], RSA2 = [{ name: "Cifrare 4", what: "cifra la cliente", base: 4, exp: 3, n: 33 }, { name: "Riaprire 31", what: "apre lo studio", base: 31, exp: 7, n: 33 }];
export const DH = [{ name: "A, dal telefono", what: "la metà del telefono", base: 2, exp: 5, n: 13 }, { name: "Chiave del telefono", what: "la chiave, sul telefono", base: 9, exp: 5, n: 13 }, { name: "Chiave del server", what: "la chiave, sul server", base: 6, exp: 8, n: 13 }];
export const DH2 = [{ name: "A, dal telefono", what: "la metà del telefono", base: 2, exp: 3, n: 11 }, { name: "Chiave del telefono", what: "la chiave, sul telefono", base: 7, exp: 3, n: 11 }, { name: "Chiave del server", what: "la chiave, sul server", base: 8, exp: 7, n: 11 }];
export const REC = [1, 2, 3, 4, 2, 5, 6], REC2 = [1, 2, 4, 5], SEAL = 6;

export const exercises = [
  {
    id: "tre-dischi", part: "Prevedi", title: "Tre dischi, un messaggio", minutes: 8, trains: ["8.2.1", "8.2.1b", "8.2.1d"],
    fresh: "La teoria prova 25 chiavi su un disco solo, e per più dischi dice che si può dividere il testo in mucchi. Qui si conta quanto conviene farlo.",
    open: `In un cassetto dello studio c'è un biglietto del bisnonno di Ferri, cifrato con **tre dischi di Cesare a turno**: la prima lettera col primo, la seconda col secondo, la terza col terzo, poi si ricomincia. Ogni disco ha **26 posizioni**, compresa quella che non sposta niente. Nadia sa che i dischi sono tre, ma non come erano girati.`,
    ask: `Prevedi quante prove servono, nei due modi. Poi apri il biglietto.`,
    work: {
      type: "forecast", view: Wheels, ...WHEEL,
      asks: [
        { id: "insieme", q: "Provando i tre dischi tutti insieme, quante combinazioni ci sono?", unit: "", tol: 0, got: () => 26 ** 3, say: "26 per 26 per 26.", slips: [{ got: () => 78, say: "Sommare vale se puoi controllare un disco alla volta. Tutti insieme, ogni posizione del primo va provata con ogni posizione degli altri." }, { got: () => 26, say: "Sono le posizioni di un disco solo." }] },
        { id: "uno", q: "Trattando ogni disco per conto suo, quante prove bastano al massimo?", unit: "", tol: 0, got: () => 26 * 3, say: "26 per il primo mucchio, 26 per il secondo, 26 per il terzo.", slips: [{ got: () => 17576, say: "Quelle servono se non si possono separare. Qui le lettere 1, 4, 7 dipendono da un disco solo." }, { got: () => 26, say: "Per un mucchio. I mucchi sono tre." }] },
        { id: "come", q: "Un mucchio da solo sono lettere prese ogni tre: non si legge. Come si capisce qual è lo spostamento giusto?", got: () => 1, options: [["Si guarda quale delle 26 prove dà una parola", "Le lettere di un mucchio non sono vicine nel testo: parole non ne escono mai."], ["Si contano le lettere, e si guarda se somigliano a quelle dell'italiano", "Dentro un mucchio la stessa lettera diventa sempre la stessa, quindi le frequenze ci sono ancora."], ["Non si può: servono comunque gli altri due dischi", "Servono per leggere il messaggio. Per riconoscere uno spostamento bastano le frequenze."]] },
      ],
    },
    path: [
      { from: "8.2.1d", quote: "può dividere il testo in cinque mucchi e trattarli come cinque cifrari di Cesare", text: "Se lo schema si ripete, Trudy divide il testo in mucchi: ognuno è un cifrario di Cesare." },
      { from: "8.2.1b", quote: "una lettera diventa **sempre la stessa**", text: "Finché una lettera diventa sempre la stessa, contare le frequenze funziona." },
      { from: "case", text: "Scrivi sotto le prime nove lettere il numero del disco. Quali dipendono dal primo?" },
      { from: "so", text: "Se devi indovinare tre cose e puoi controllarle solo insieme, moltiplichi. Se puoi controllarle una alla volta, sommi." },
    ],
    solution: { text: `17.576 contro **78**. La differenza non la fa il numero di chiavi, ma il fatto di poterle controllare **a pezzi**. È la stessa differenza che c'è fra un lucchetto a tre cifre e tre lucchetti a una cifra, che fanno clic uno per uno.

Il biglietto è corto, e con così poche lettere le frequenze ingannano facilmente. Con una pagina intera non ci sarebbe scampo.` },
    traps: [
      { try: { insieme: "78" }, shown: "«26 più 26 più 26.»", say: "Tutti insieme si moltiplica: per ognuna delle 26 del primo ce ne sono 26 del secondo." },
      { try: { come: 0 }, shown: "«Provo finché non leggo qualcosa.»", say: "Funzionava con un disco solo, dove il testo restava intero." },
    ],
    twin: {
      open: "Nel cassetto accanto c'è un altro biglietto, con **cinque dischi** a turno.",
      ask: "Stessi conti.",
      work: {
        type: "forecast", view: Wheels, ...WHEEL2,
        asks: [
          { id: "uno", q: "Un disco alla volta, quante prove bastano al massimo?", unit: "", tol: 0, got: () => 26 * 5, say: "26 per cinque. Tutti insieme sarebbero quasi dodici milioni.", slips: [{ got: () => 11881376, say: "Quelle sono tutte insieme." }] },
          { id: "quale", q: "Con quale disco è cifrata la 23ª lettera?", unit: "", tol: 0, got: () => 23 % 5, say: "Quattro giri fanno 20 lettere. Ne restano tre.", slips: [{ got: () => 5, say: "Il quinto disco tocca alla 20ª e alla 25ª lettera." }, { got: () => 4, say: "Quattro sono i giri completi. Poi restano tre lettere." }] },
        ],
      },
      solution: "Due dischi in più, e per Trudy sono solo 52 prove in più. In un cifrario moderno la chiave non si può controllare a pezzi: è lì la differenza.",
    },
  },
  {
    id: "quanto-regge", part: "Prevedi", title: "L'archivio con la chiave corta", minutes: 7, trains: ["8.2.1g", "8.2.1"],
    fresh: "La teoria parte dalla macchina che rompe DES in un secondo. Qui la macchina è più lenta, ma se ne possono affittare mille.",
    open: `Nel vecchio archivio dello studio i file sono cifrati con chiavi da **40 bit**: la legge di allora non permetteva di più. Nadia ha provato: il suo computer le prova tutte in **un'ora**. Il consulente propone di allungare un po' la chiave.`,
    ask: `Prevedi quanto aiuta, e che cosa conviene fare.`,
    work: {
      type: "forecast", view: Force, base: 40, sizes: [40, 44, 50, 128], machines: [1, 1024],
      asks: [
        { id: "quattro", q: "Con 44 bit, quante ore ci mette lo stesso computer?", unit: "ore", tol: 0, got: () => hours(44, 40), say: "Quattro raddoppi: 2, 4, 8, 16.", slips: [{ got: () => 4, say: "I bit non si sommano al tempo: ognuno lo raddoppia." }, { got: () => 8, say: "Tre raddoppi. I bit in più sono quattro." }, { got: () => 1.1, say: "Così il tempo crescerebbe come la lunghezza. Cresce molto più in fretta." }] },
        { id: "mille", q: "Trudy affitta 1.024 computer uguali. Quanti bit in più servono perché ci metta ancora un'ora?", unit: "bit", tol: 0, got: () => Math.log2(1024), say: "1.024 è 2 alla 10: dieci raddoppi.", slips: [{ got: () => 1024, say: "Un bit raddoppia il lavoro. Per moltiplicarlo per 1.024 ne bastano molti meno." }, { got: () => 5, say: "Cinque raddoppi fanno 32." }] },
        { id: "archivio", q: "Che cosa conviene fare con il vecchio archivio?", got: () => 2, options: [["Passare a 50 bit: sono mille volte più sicuri", "Mille ore di un computer, o un'ora di mille computer in affitto. È questione di spesa."], ["Non dire a nessuno quale algoritmo si usa", "Il segreto deve essere la chiave. Un algoritmo prima o poi si scopre."], ["Decifrarlo, e cifrarlo di nuovo con AES-128", "Lo sforzo per lo studio è lo stesso di 50 bit. Per Trudy diventa impossibile, non solo costoso."]] },
      ],
    },
    path: [
      { from: "8.2.1g", quote: "ogni bit in più **raddoppia** il lavoro", text: "Ogni bit in più raddoppia il lavoro di chi prova tutte le chiavi." },
      { from: "8.2.1g", quote: "Per Alice e Bob il costo in più è minimo, per Trudy è **esponenziale**", text: "Per chi cifra il costo in più è minimo. Per Trudy è esponenziale." },
      { from: "case", text: "Un'ora per 40 bit. Quanto per 41? E per 42?" },
      { from: "so", text: "Mille computer dividono il tempo per mille. Quante volte devi raddoppiare per tornare al punto di partenza?" },
    ],
    solution: { text: `16 ore, 10 bit, e AES. Mille computer in affitto sono una cifra che spaventa, e si annullano con **dieci bit**. Al contrario, dieci bit di chiave si annullano con mille computer.

Per questo non ci si ferma a «un po' più lunga». Con 128 bit nemmeno tutti i computer del mondo spostano il risultato.` },
    traps: [
      { try: { quattro: "4" }, shown: "«Quattro bit in più, quattro ore.»", say: "Al primo bit in più le ore diventano due, al secondo quattro. E ne mancano altri due." },
      { try: { archivio: 0 }, shown: "«Dieci bit in più bastano.»", say: "Bastano contro il computer di Nadia, non contro chi ha voglia di spendere." },
    ],
    twin: {
      open: "Stesso archivio, altre domande. Il computer di Nadia fa sempre 40 bit in un'ora.",
      ask: "Quanto ci vuole?",
      work: {
        type: "forecast", view: Force, base: 40, sizes: [40, 43, 45, 128], machines: [1, 8],
        asks: [
          { id: "cinque", q: "Chiave da 45 bit, un computer. Quante ore?", unit: "ore", tol: 0, got: () => hours(45, 40), say: "Cinque raddoppi.", slips: [{ got: () => 5, say: "Cinque raddoppi, non cinque ore." }, { got: () => 10, say: "Si raddoppia ogni volta: 2, 4, 8, 16, 32." }] },
          { id: "otto", q: "Chiave da 43 bit, otto computer. Quante ore?", unit: "ore", tol: 0, got: () => hours(43, 40, 8), say: "Otto volte il lavoro, otto volte le braccia.", slips: [{ got: () => 8, say: "Con un computer solo. Qui sono otto, e si dividono le chiavi." }] },
        ],
      },
      solution: "Tre bit e otto computer si annullano esattamente. È sempre lo stesso scambio: ogni raddoppio delle macchine vale un bit.",
    },
  },
  {
    id: "un-bit-si-allarga", part: "Prevedi", title: "Un bit che si allarga", minutes: 8, trains: ["8.2.1f", "8.2.1e"],
    fresh: "La teoria mostra una macchina da 64 bit con otto tabelline. Qui la macchina ha altre misure, e si dice prima dove arriva la macchia.",
    open: `Per spiegare i cifrari al notaio, Nadia ne costruisce uno in miniatura. Il blocco è di **16 bit**, diviso in **quattro gruppi da 4**, ognuno con la sua tabellina. Dopo le tabelline un **rimescolatore** manda i 4 bit di ogni gruppo in **quattro gruppi diversi**, e si ricomincia.`,
    ask: `Cambia un bit solo in ingresso. Quanti possono cambiare in uscita?`,
    work: {
      type: "forecast", view: Spread, total: 16, group: 4,
      asks: [
        { id: "uno", q: "Dopo **un** giro, quanti bit possono cambiare, al massimo?", unit: "bit", tol: 0, got: () => reach(16, 4, 1), say: "Quelli della sua tabellina.", slips: [{ got: () => 1, say: "La tabellina sostituisce tutto il gruppo: cambiano fino a 4 bit." }, { got: () => 16, say: "Le altre tre tabelline hanno ricevuto gli stessi bit di prima, e danno lo stesso risultato." }] },
        { id: "due", q: "E dopo **due** giri?", unit: "bit", tol: 0, got: () => reach(16, 4, 2), say: "I 4 bit sono finiti in quattro tabelline diverse, e ognuna ne tocca 4.", slips: [{ got: () => 8, say: "Non si somma: ognuno dei 4 bit cambiati ne tocca altri 4." }, { got: () => 4, say: "Sarebbe così senza il rimescolatore." }] },
        { id: "righe", q: "Quante righe servono in tutto per le quattro tabelline?", unit: "righe", tol: 0, got: () => rows(16, 4), say: "2 alla 4 fa 16 righe, per quattro.", slips: [{ got: () => 65536, say: "È la tabella completa per 16 bit. Le tabelline servono proprio a non scriverla." }, { got: () => 16, say: "È una tabellina sola." }] },
      ],
    },
    path: [
      { from: "8.2.1f", quote: "Con un giro solo un bit in ingresso influenza **al massimo 8** dei 64 in uscita", text: "Con un giro solo un bit influenza al massimo i bit della sua tabellina." },
      { from: "8.2.1f", quote: "Il rimescolatore manda quegli 8 bit in tabelle diverse, e al giro dopo ognuno ne disturba altri 8", text: "Il rimescolatore manda quei bit in tabelle diverse, e al giro dopo ognuno ne disturba altri." },
      { from: "case", text: "Disegna quattro caselle da 4 bit. Colora un bit, poi tutta la sua casella. Dove vanno adesso quei quattro?" },
      { from: "so", text: "Conta le tabelline che ricevono almeno un bit cambiato: ognuna può cambiare tutta la sua uscita." },
    ],
    solution: { text: `4, poi 16, cioè tutto il blocco: in due giri. E per ottenerlo bastano **64 righe**, contro le 65.536 della tabella completa.

Nella figura prova a togliere il rimescolatore. La macchia resta chiusa nel suo gruppo per quanti giri tu faccia, e il cifrario si spezza in quattro cifrari piccoli.` },
    traps: [
      { try: { due: "8" }, shown: "«4 al primo giro, altri 4 al secondo.»", say: "Al secondo giro i bit che partono sono già quattro, e ognuno ha la sua tabellina." },
      { try: { righe: "65536" }, shown: "«Sedici bit, 65.536 ingressi.»", say: "Gli ingressi sono quelli. Le righe no: nessuna tabellina vede più di 4 bit." },
    ],
    twin: {
      open: "Nadia ne fa una seconda: blocco da **36 bit**, **sei gruppi da 6**. Il rimescolatore manda i 6 bit di ogni gruppo in sei gruppi diversi.",
      ask: "Stesse domande.",
      work: {
        type: "forecast", view: Spread, total: 36, group: 6,
        asks: [
          { id: "due", q: "Dopo due giri, quanti bit possono cambiare al massimo?", unit: "bit", tol: 0, got: () => reach(36, 6, 2), say: "Sei per sei: tutto il blocco.", slips: [{ got: () => 12, say: "Si moltiplica: ognuno dei 6 ne tocca altri 6." }, { got: () => 6, say: "È dopo un giro solo." }] },
          { id: "righe", q: "Quante righe in tutto, nelle sei tabelline?", unit: "righe", tol: 0, got: () => rows(36, 6), say: "2 alla 6 fa 64, per sei.", slips: [{ got: () => 64, say: "È una tabellina. Ce ne sono sei." }, { got: () => 36, say: "Una riga per ogni ingresso possibile di 6 bit: 2 alla 6, non 6 per 6." }] },
        ],
      },
      solution: "La tabella completa per 36 bit avrebbe quasi 69 miliardi di righe. Qui ne bastano 384.",
    },
  },
  {
    id: "un-bit-nella-catena", part: "Prevedi", title: "La catena, e un bit di troppo", minutes: 9, trains: ["8.2.1h", "8.2.1i", "8.3", "8.2.1e"],
    fresh: "La teoria segue la catena quando va tutto bene, e in una risposta accenna a che cosa succede se Trudy tocca un bit. Qui si dice prima dove arriva il danno.",
    open: `Un messaggio di quattro blocchi da 3 bit: **110 110 001 110**. Nadia lo cifra in due modi, con la stessa tabella uno a uno: prima ogni blocco per conto suo, poi in catena, con **CBC** e un IV a caso. Nel secondo caso Trudy rovescia **un bit** del secondo blocco cifrato.`,
    ask: `Prevedi che cosa si vede, e che cosa si rovina.`,
    work: {
      type: "forecast", view: Chain, ...MSG,
      asks: [
        { id: "diversi", q: "Cifrando i blocchi **uno per uno**, quanti blocchi cifrati diversi escono?", unit: "", tol: 0, got: () => new Set(ecb(MSG.m)).size, say: "110 dà sempre lo stesso risultato, 001 un altro.", slips: [{ got: () => 4, say: "Tre dei quattro blocchi in chiaro sono uguali, e la tabella è sempre quella." }, { got: () => 3, say: "Tre sono i blocchi uguali. Diversi fra loro ce ne sono meno." }] },
        { id: "male", q: "In catena, dopo il ritocco di Trudy, quanti blocchi legge male chi riceve?", unit: "", tol: 0, got: () => differ(spoil(MSG), MSG.m), say: "Il secondo, che si decifra da un blocco sbagliato, e il terzo, che fa lo XOR con quello.", slips: [{ got: () => 1, say: "Il blocco toccato serve due volte: per decifrare il suo, e per lo XOR del successivo." }, { got: () => 3, say: "Il quarto fa lo XOR con il terzo blocco **cifrato**, che nessuno ha toccato." }, { got: () => 4, say: "Cifrando il danno si propagherebbe fino in fondo. Decifrando no: servono solo due blocchi per volta." }] },
        { id: "avviso", q: "Che cosa avvisa chi riceve?", got: () => 0, options: [["Niente: vengono fuori quattro blocchi, come sempre", "Ogni blocco cifrato possibile corrisponde a qualcosa. CBC non ha modo di sapere che cosa aspettarsi."], ["La catena: dal secondo blocco in poi non si decifra più", "Si decifra tutto. Solo che due blocchi sono sbagliati."], ["L'IV, che non torna più", "L'IV serve a partire, e nessuno lo ricontrolla."]] },
      ],
    },
    path: [
      { from: "8.2.1i", quote: "Ogni blocco dopo fa lo XOR con **il blocco cifrato precedente**", text: "In CBC ogni blocco fa lo XOR con il blocco cifrato precedente." },
      { from: "8.2.1i", quote: "Gli servono solo la chiave e il blocco ricevuto prima", text: "Per tornare indietro, a chi riceve servono la chiave e il blocco ricevuto prima." },
      { from: "case", text: "Scrivi come si riapre ognuno dei quattro blocchi: tabella al contrario, poi XOR con quale?" },
      { from: "so", text: "Cerca il secondo blocco cifrato in quelle quattro righe. In quante compare?" },
    ],
    solution: { text: `Il blocco toccato compare in **due** conti, quindi se ne rovinano due. Con una differenza: il secondo viene fuori a caso, il terzo cambia **esattamente nel bit che Trudy ha rovesciato**.

È lì il pericolo. Se nel terzo blocco c'è un importo, Trudy lo cambia come vuole, al prezzo di un blocco strano appena prima. E nessuno suona l'allarme: per quello serve un HMAC, o GCM.` },
    traps: [
      { try: { male: "3" }, shown: "«È una catena: da lì in poi salta tutto.»", say: "Per chi cifra sì. Chi decifra parte dai blocchi cifrati, e quelli dopo il secondo sono arrivati intatti." },
      { try: { diversi: "4" }, shown: "«Quattro blocchi, quattro risultati.»", say: "È quello che si vorrebbe, e che si ottiene con la catena." },
    ],
    twin: {
      open: "Un altro messaggio in CBC: **001 001 110 001**. Stavolta Trudy non tocca i blocchi: rovescia il primo bit dell'**IV**, che viaggia in chiaro.",
      ask: "Che cosa si rovina?",
      work: {
        type: "forecast", view: Chain, ...MSG2,
        asks: [
          { id: "male", q: "Quanti blocchi legge male chi riceve?", unit: "", tol: 0, got: () => differ(spoil(MSG2), MSG2.m), say: "L'IV serve solo per il primo.", slips: [{ got: () => 4, say: "Dal secondo blocco in poi l'IV non serve più: si usa il blocco cifrato precedente." }, { got: () => 0, say: "Non è un segreto, ma entra nel conto del primo blocco." }] },
          { id: "come", q: "Come cambia quel blocco?", got: () => 1, options: [["Diventa un blocco qualsiasi", "Succede se si tocca un blocco cifrato, che passa dalla tabella. L'IV entra dopo, con lo XOR."], ["Cambia nel primo bit, e basta", "Lo XOR lavora un bit alla volta: rovesciarne uno prima vuol dire rovesciarlo dopo."], ["Cambia in tutti e tre i bit", "Lo XOR non mescola i bit fra loro."]] },
        ],
      },
      solution: "Il ritocco perfetto: un bit scelto, e nessun blocco strano in giro. Che l'IV possa viaggiare in chiaro non vuol dire che non vada controllato.",
    },
  },
  {
    id: "una-coppia-di-chiavi", part: "Prevedi", title: "Una coppia di chiavi, a mano", minutes: 9, trains: ["8.2.2b", "8.2.2d", "8.2.2"],
    fresh: "La teoria costruisce le chiavi con 5 e 7. Qui i primi sono altri, d va trovato, e poi si guarda la cosa dalla parte di Trudy.",
    open: `Per far capire RSA al notaio, Nadia gli prepara una coppia di chiavi in miniatura. Sceglie i primi **5** e **11**, e come e prende **3**. La chiave pubblica è quindi (55, 3). Una cliente vuole mandare a Ferri il numero **7**.`,
    ask: `Fai i conti di Ferri, della cliente, e di Trudy.`,
    work: {
      type: "forecast", view: Dial, plans: RSA,
      asks: [
        { id: "z", q: "Quanto vale z?", unit: "", tol: 0, got: () => 4 * 10, say: "(5 − 1) per (11 − 1).", slips: [{ got: () => 55, say: "Quello è n, il prodotto dei due primi." }, { got: () => 54, say: "Si toglie uno a ciascuno dei primi, poi si moltiplica." }] },
        { id: "d", q: "Quale di questi numeri può essere d?", got: () => [13, 27, 33].indexOf(inverse(3, 40)), options: [["13", "3 per 13 fa 39: diviso 40 dà resto 39."], ["27", "3 per 27 fa 81, cioè due volte 40, più 1."], ["33", "3 per 33 fa 99: diviso 40 dà resto 19."]] },
        { id: "c", q: "La cliente cifra 7. Che numero spedisce?", unit: "", tol: 0, got: () => pow(7, 3, 55), say: "7 alla 3 fa 343. Sei volte 55 fa 330, e ne restano 13.", slips: [{ got: () => 343, say: "Manca il resto della divisione per 55." }, { got: () => 21, say: "È 7 per 3. Qui 7 va moltiplicato per sé stesso, tre volte." }, { got: () => 23, say: "343 diviso 40 dà resto 23, ma si divide per n, cioè 55." }] },
        { id: "trudy", q: "Trudy ha la chiave pubblica e il numero spedito. Che cosa le basta scoprire per leggere il messaggio?", got: () => 1, options: [["Il computer da cui è partito", "Da dove sia partito non aiuta: nemmeno la cliente può riaprirlo."], ["Che 55 è 5 per 11", "Da lì ricava z, e poi d, con gli stessi conti di Nadia."], ["Un altro messaggio cifrato con la stessa chiave", "Di quelli può farsene quanti ne vuole: la chiave è pubblica."]] },
      ],
    },
    path: [
      { from: "8.2.2b", quote: "Trova d tale che e · d diviso z dia **resto 1**", text: "z è (p − 1)(q − 1). d è il numero per cui e per d, diviso z, dà resto 1." },
      { from: "8.2.2d", quote: "Per ricavare d le serve z, e per z le servono p e q", text: "Per ricavare d serve z, e per z servono p e q." },
      { from: "case", text: "Per d non serve indovinare: moltiplica per 3 ognuno dei tre numeri, e guarda il resto diviso 40." },
      { from: "so", text: "Mettiti al posto di Trudy: di tutti i numeri usati finora, quale le manca, e da quali potrebbe ricavarlo?" },
    ],
    solution: { text: `z = 40, d = 27, e il messaggio viaggia come **13**. Nella figura puoi seguire la lancetta di Ferri: ventisette moltiplicazioni, e si ferma di nuovo sul 7.

Con 55 Trudy ci mette un attimo. Con un numero di 617 cifre nessuno sa farlo. Tutta la differenza fra un giocattolo e una serratura sta lì.` },
    traps: [
      { try: { z: "54" }, shown: "«55 meno 1.»", say: "Bisogna togliere uno prima di moltiplicare: 4 per 10." },
      { try: { d: 0 }, shown: "«39 è quasi 40.»", say: "Quasi non basta: serve resto 1, altrimenti gli esponenti non riportano al messaggio." },
    ],
    twin: {
      open: "Seconda coppia: primi **3** e **11**, e = **3**. La chiave pubblica è (33, 3), e la cliente manda il numero **4**.",
      ask: "Rifai i conti.",
      work: {
        type: "forecast", view: Dial, plans: RSA2,
        asks: [
          { id: "z", q: "Quanto vale z?", unit: "", tol: 0, got: () => 2 * 10, say: "2 per 10.", slips: [{ got: () => 32, say: "Si toglie uno a ciascuno dei primi, poi si moltiplica." }, { got: () => 33, say: "Quello è n." }] },
          { id: "d", q: "Quanto vale d, il più piccolo che funziona?", unit: "", tol: 0, got: () => inverse(3, 20), say: "3 per 7 fa 21: diviso 20 dà resto 1.", slips: [{ got: () => 27, say: "3 per 27 fa 81, e diviso 20 dà resto 1: funziona, ma ce n'è uno più piccolo." }] },
          { id: "c", q: "Che numero spedisce la cliente?", unit: "", tol: 0, got: () => pow(4, 3, 33), say: "64 meno 33.", slips: [{ got: () => 64, say: "Manca il resto della divisione per 33." }, { got: () => 4, say: "Si divide per n, che è 33, non per z." }] },
        ],
      },
      solution: "31 alla 7, diviso 33, dà di nuovo resto 4. Se vuoi, prova a farlo tenendo il resto a ogni passaggio: i numeri restano sempre sotto 1.024.",
    },
  },
  {
    id: "stesso-numero-da-lontano", part: "Prevedi", title: "Lo stesso numero, da lontano", minutes: 8, trains: ["8.2.2e"],
    fresh: "La teoria mostra lo scambio con i colori e con p = 23. Qui si calcola con altri numeri, e poi si contano le chiavi quando c'è qualcuno in mezzo.",
    open: `Il telefono di una cliente e il server dello studio si accordano su una chiave con Diffie-Hellman. I numeri pubblici sono **p = 13** e **g = 2**. Il telefono sceglie in segreto **a = 5**. Dal server gli arriva **B = 9**.`,
    ask: `Che cosa manda il telefono, e quale chiave ottiene?`,
    work: {
      type: "forecast", view: Dial, plans: DH,
      asks: [
        { id: "A", q: "Quale numero manda il telefono?", unit: "", tol: 0, got: () => pow(2, 5, 13), say: "2 alla 5 fa 32. Due volte 13 fa 26, e ne restano 6.", slips: [{ got: () => 32, say: "Manca il resto della divisione per 13." }, { got: () => 10, say: "È 2 per 5. Qui 2 va moltiplicato per sé stesso, cinque volte." }] },
        { id: "chiave", q: "Quale chiave calcola?", unit: "", tol: 0, got: () => pow(9, 5, 13), say: "9 alla 5, resto per 13. Tenendo il resto a ogni passo: 9, 3, 1, 9, 3.", slips: [{ got: () => 6, say: "6 è quello che ha spedito. La chiave parte da quello che ha ricevuto, 9." }, { got: () => 9, say: "9 è il numero ricevuto, e lo conosce anche Trudy. Va elevato alla 5." }, { got: () => 45, say: "È 9 per 5. Qui 9 va moltiplicato per sé stesso, cinque volte." }] },
        { id: "mezzo", q: "Trudy si mette in mezzo, e fa lo scambio con tutti e due. Quante chiavi diverse sono in uso?", got: () => 1, options: [["Una: la chiave è quella, e la conoscono in tre", "Trudy non può ottenere la chiave dello scambio vero: le mancano a e b."], ["Due: una con il telefono, una con il server", "Trudy manda a ognuno un numero suo, e ottiene un segreto diverso con ciascuno. In mezzo legge tutto."], ["Nessuna: lo scambio fallisce", "Riesce benissimo, due volte. È proprio questo il guaio."]] },
      ],
    },
    path: [
      { from: "8.2.2e", quote: "Alice manda `A = gᵃ mod p`", text: "Alice manda g alla a, resto per p. La chiave è il numero ricevuto, elevato al proprio segreto." },
      { from: "8.2.2e", quote: "fa due accordi separati e legge tutto", text: "Se Trudy sta sul percorso, fa due accordi separati e legge tutto." },
      { from: "case", text: "Per 9 alla 5 non calcolare 59.049. Moltiplica per 9 una volta sola, tieni il resto, e ripeti." },
      { from: "so", text: "Con Trudy in mezzo, chi ha spedito il numero che il telefono riceve? E quello che riceve il server?" },
    ],
    solution: { text: `Il telefono manda **6** e calcola **3**. Il server parte da 6, usa il suo segreto, e trova 3 anche lui. Sul cavo sono passati solo 6 e 9.

Con Trudy in mezzo i conti tornano a tutti, e nessuno si accorge di niente. Per questo in TLS il server **firma** la sua metà: la matematica dice che la chiave è segreta, la firma dice con chi.` },
    traps: [
      { try: { chiave: "9" }, shown: "«La chiave è quella che arriva dal server.»", say: "Se bastasse, Trudy l'avrebbe già: 9 è passato in chiaro." },
      { try: { mezzo: 0 }, shown: "«La conosce anche lei.»", say: "La chiave vera non la conosce nessuno: non è mai esistita. Ne esistono due, fatte con lei." },
    ],
    twin: {
      open: "Altri numeri: **p = 11**, **g = 2**. Il telefono sceglie **a = 3**, e riceve **B = 7**.",
      ask: "Che cosa manda, e che chiave ottiene?",
      work: {
        type: "forecast", view: Dial, plans: DH2,
        asks: [
          { id: "A", q: "Quale numero manda?", unit: "", tol: 0, got: () => pow(2, 3, 11), say: "2 alla 3 fa 8, già più piccolo di 11.", slips: [{ got: () => 6, say: "È 2 per 3. Qui 2 va moltiplicato per sé stesso, tre volte." }] },
          { id: "chiave", q: "Quale chiave ottiene?", unit: "", tol: 0, got: () => pow(7, 3, 11), say: "49 dà resto 5. Poi 5 per 7 fa 35, resto 2.", slips: [{ got: () => 343, say: "Manca il resto della divisione per 11." }, { got: () => 5, say: "Ti sei fermato un passo prima: 7 alla 2." }] },
        ],
      },
      solution: "Il server ha b = 7: da 8 alla 7, resto per 11, ottiene 2 anche lui. Con numeri così piccoli Trudy trova a provandoli tutti. Con centinaia di cifre no.",
    },
  },
  {
    id: "ordini-ripetuti", part: "Prevedi", title: "Un ordine arriva due volte", minutes: 8, trains: ["8.6.1c", "8.6.2c", "8.6.2b"],
    fresh: "La teoria fa provare le mosse di Trudy e guardare. Qui si dice prima quanti record passano, e quale fa scattare l'allarme.",
    open: `Lo studio manda all'archivio **sei ordini**, uno per record, dentro una sessione TLS. Trudy non può leggerli né cambiarli. Registra il secondo, e **lo rispedisce dopo il quarto**. All'archivio arrivano sette record, nell'ordine della figura.`,
    ask: `Prevedi che cosa passa il controllo, senza e con il numero di sequenza.`,
    work: {
      type: "forecast", view: Records, got: REC, what: ["deposita 41", "copia 41", "deposita 42", "cancella 17", "deposita 43", "chiudi 12"],
      asks: [
        { id: "senza", q: "Se l'HMAC dipendesse solo da dati e chiave, quanti dei sette passerebbero?", unit: "", tol: 0, got: () => passed(REC, false), say: "Tutti: anche la copia è un record autentico, scritto dallo studio.", slips: [{ got: () => 6, say: "La copia è identica all'originale, HMAC compreso. Senza il numero non c'è niente che la tradisca." }] },
        { id: "primo", q: "Con il numero nel conto, quale arrivo fa scattare l'allarme? Scrivi la posizione, da 1 a 7.", unit: "", tol: 0, got: () => firstBad(REC), say: "L'archivio lo controlla con il numero 5, ma l'HMAC era stato fatto con il 2.", slips: [{ got: () => 2, say: "Il secondo arrivo è quello vero, al suo posto. È la copia che non torna." }, { got: () => 6, say: "Prima arriva la copia, al quinto posto." }] },
        { id: "taglio", q: "Un'altra volta Trudy ferma gli ultimi due record, e chiude lei la connessione TCP. Quale HMAC non torna?", got: () => 2, options: [["Quello del quarto, l'ultimo arrivato", "È al suo posto, con il numero giusto."], ["Quello del quinto", "Non è mai arrivato: non c'è niente da controllare."], ["Nessuno: se ne accorge perché manca il record di chiusura", "I numeri scoprono chi sposta e chi ripete. Per chi taglia la fine serve un'ultima parola, protetta dall'HMAC."]] },
      ],
    },
    path: [
      { from: "8.6.1c", quote: "Per verificare un record usa il numero che **si aspetta**", text: "Per verificare un record si usa il numero che ci si aspetta, non quello scritto da qualche parte." },
      { from: "8.6.2c", quote: "Se arriva un FIN di TCP e il record di chiusura non si è ancora visto", text: "Se la connessione si chiude e il record di chiusura non si è visto, è successo qualcosa di strano." },
      { from: "case", text: "Scrivi accanto a ogni arrivo due numeri: quello con cui è stato spedito, e quello che l'archivio si aspetta." },
      { from: "so", text: "Il primo punto in cui i due numeri sono diversi è l'allarme. E se non sono mai diversi?" },
    ],
    solution: { text: `Senza numero passano tutti e **sette**, e l'archivio fa due copie dell'atto 41. Con il numero si ferma al **quinto**, e chiude: da lì in poi non si fida più di niente.

Il taglio è diverso, perché non lascia tracce nei record arrivati. I nonce poi coprono il terzo caso: chi rimanda domani l'intera sessione, dal primo record all'ultimo.` },
    traps: [
      { try: { senza: "6" }, shown: "«La copia si riconosce: c'è già stata.»", say: "Bisognerebbe ricordarsi di tutti quelli già visti. L'HMAC da solo dice «autentico», non «nuovo»." },
      { try: { taglio: 1 }, shown: "«Manca il quinto, quindi il quinto fallisce.»", say: "Un controllo si fa su qualcosa che arriva. Qui dopo il quarto c'è solo silenzio, e un FIN." },
    ],
    twin: {
      open: "Cinque ordini. Trudy ne fa sparire uno, **il terzo**, e corregge i numeri di TCP perché non si veda il buco.",
      ask: "Che cosa trova l'archivio?",
      work: {
        type: "forecast", view: Records, got: REC2, what: ["deposita 51", "deposita 52", "cancella 52", "copia 51", "chiudi 14"],
        asks: [
          { id: "senza", q: "Senza il numero di sequenza nel conto, quanti record passano?", unit: "", tol: 0, got: () => passed(REC2, false), say: "Tutti quelli arrivati.", slips: [{ got: () => 5, say: "Il terzo non è arrivato." }, { got: () => 2, say: "È quello che succede con il numero nel conto." }] },
          { id: "primo", q: "Con il numero nel conto, quale arrivo fa scattare l'allarme? Scrivi la posizione.", unit: "", tol: 0, got: () => firstBad(REC2), say: "Al terzo posto arriva il quarto.", slips: [{ got: () => 4, say: "È stato spedito come quarto, ma arriva per terzo." }] },
        ],
      },
      solution: "Senza il numero l'atto 52, che andava cancellato, sarebbe rimasto in archivio, e nessuno l'avrebbe saputo.",
    },
  },
];
