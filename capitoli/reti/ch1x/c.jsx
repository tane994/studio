// Prevedi: prima dici un numero, poi guardi il modello
import { arrive, copy, empty, fewest, gap, least, longest, mouth, peak, share, turned, voice, wait, widest, wire } from "./models.js";
import { Call, Copying, Fleet, Hops, Line } from "./views.jsx";

const swap = (l, i, x) => l.map((v, k) => (k === i ? { ...v, ...x } : v));
const ROAD = [{ name: "1 ponte", mbps: 10, km: 40 }, { name: "2 fibra", mbps: 1000, km: 800 }, { name: "3 rame", mbps: 20, km: 20 }];
const ROAD_MOVES = [{ name: "Ponte a 100 Mbps", links: swap(ROAD, 0, { mbps: 100 }) }, { name: "Fibra a 10 Gbps", links: swap(ROAD, 1, { mbps: 10000 }) }, { name: "Rame a 40 Mbps", links: swap(ROAD, 2, { mbps: 40 }) }];
const FAR = [{ name: "1 casa", mbps: 1000, km: 20 }, { name: "2 oceano", mbps: 10000, km: 6400 }, { name: "3 arrivo", mbps: 100, km: 60 }];
const FAR_MOVES = [{ name: "Casa a 10 Gbps", links: swap(FAR, 0, { mbps: 10000 }) }, { name: "Copia a 3.000 km", links: swap(FAR, 1, { km: 3000 }) }, { name: "Arrivo a 1 Gbps", links: swap(FAR, 2, { mbps: 1000 }) }];
const RUSH = { rush: 400, until: 240, calm: 250, out: 300 }, SHORT = { ...RUSH, cap: 600 };
const LOAD = 4 * 0.6, MORE = LOAD * 1.5, SHOP = 8 * 0.5, SALE = SHOP * 1.6;
const BAIRES = { km: 11000, speed: 200, queue: 20, limit: 150 }, SHIP = { km: 72000, speed: 300, queue: 20, limit: 150 };
const NIGHT = { mbit: 180000, server: 1000, shared: 200, far: 500, parts: [{ s: 600, n: 1 }, { n: 4 }] };
const TAPE = { mbit: 90000, server: 1000, shared: 300, far: 1000, parts: [{ s: 300, n: 3 }, { n: 1 }] };
const waits = (l) => l.map((c) => copy(c).total), WIDER = [{ ...NIGHT, server: 10000 }, { ...NIGHT, shared: 400 }, { ...NIGHT, far: 1000 }];

export const exercises = [
  {
    id: "tre-tratti", part: "Prevedi", title: "Dal faro allo studio", minutes: 10, trains: ["1.4.3", "1.4.1b", "inizio"],
    fresh: "La formula della teoria vale per tratti uguali. Qui sono tre, diversi, e il più lungo non è quello su cui conviene spendere.",
    open: `Il microfono sul faro manda la voce del mare allo studio, attraverso due router. I tratti sono tre: un **ponte radio** da 10 Mbps lungo 40 km, una **fibra** da 1 Gbps lunga 800 km, un vecchio cavo di **rame** da 20 Mbps lungo 20 km. Il pacchetto è da 1.500 byte, cioè 12.000 bit. Le code sono vuote, e per tutti i mezzi conta 200 km al millisecondo.`,
    ask: `Prevedi quando arriva, e poi decidi dove spendere.`,
    work: {
      type: "forecast", view: Hops, links: ROAD, moves: ROAD_MOVES, end: 7, tick: 1,
      asks: [
        { id: "tutto", q: "Dopo quanti millisecondi è arrivato l'ultimo bit?", unit: "ms", tol: 0.12, digits: 2, got: () => arrive(ROAD), say: "1,2 + 0,2, poi 0,012 + 4, poi 0,6 + 0,1.", slips: [{ got: () => 4.3, say: "È solo il viaggio. A ogni tratto i bit vanno anche spinti fuori." }, { got: () => 5.5, say: "Hai contato la trasmissione una volta sola. Ogni router raccoglie tutto, e la paga di nuovo." }, { got: () => 1.81, say: "Queste sono le tre trasmissioni. Manca il viaggio, che sulla fibra è la parte più grande." }] },
        { id: "spesa", q: "I soldi bastano per un lavoro solo. Quale accorcia di più?", got: () => least(ROAD_MOVES.map((m) => arrive(m.links))), options: [["Il ponte radio, da 10 a 100 Mbps", "La sua trasmissione scende da 1,2 a 0,12 ms: si guadagna più di un millisecondo."], ["La fibra, da 1 a 10 Gbps", "La fibra è il tratto più lento a farsi attraversare, ma quei 4 ms sono viaggio. Si guadagnano 11 microsecondi."], ["Il rame, da 20 a 40 Mbps", "Si guadagnano 0,3 ms. Meglio della fibra, molto meno del ponte."]] },
        { id: "secondo", q: "Il faro spedisce due pacchetti attaccati. Quanti millisecondi dopo il primo arriva il secondo?", unit: "ms", tol: 0.1, digits: 1, got: () => gap(ROAD), say: "Il ponte ne fa uscire uno ogni 1,2 ms. Dopo trovano porte più veloci, sempre libere, e restano a quella distanza.", slips: [{ got: () => 6.11, say: "Il secondo non aspetta che il primo sia arrivato: parte appena il ponte ha finito di spingerlo fuori." }, { got: () => 0, say: "La porta del ponte ne spinge fuori uno alla volta: il secondo parte quando il primo è uscito tutto." }, { got: () => 0.6, say: "È la distanza che potrebbe reggere il rame. Ma i pacchetti gli arrivano già più distanziati." }] },
      ],
    },
    path: [
      { from: "inizio", quote: "Un router riparte solo dopo aver ricevuto l'ultimo bit", text: "Un router riparte solo dopo aver ricevuto l'ultimo bit: ogni collegamento costa di nuovo `L/R`." },
      { from: "1.4.3", quote: "Se i tratti sono diversi si sommano uno per uno", text: "Se i tratti sono diversi si sommano uno per uno, ognuno con i suoi numeri." },
      { from: "1.4.1b", quote: "Nella fibra un bit fa 200 km ogni millisecondo", text: "Un bit fa 200 km ogni millisecondo. E 12.000 bit a 10 Mbps escono in 1,2 ms." },
      { from: "case", text: "Scrivi per ogni tratto due numeri, `L/R` e `d/s`, e segna il più grande dei sei." },
      { from: "so", text: "Il più grande è fatto di chilometri o di bit? Una porta più veloce che cosa può accorciare? E quale trasmissione, fra le tre, pesa davvero?" },
    ],
    solution: { text: `La fibra si prende due terzi del tempo, eppure è l'ultimo posto dove spendere: quel tempo è distanza. Prima di chiedersi **quale tratto pesa** bisogna chiedersi **quale parte di quel tratto si può comprare**.

La terza domanda anticipa il collo di bottiglia: il più lento a spingere fuori decide anche il ritmo con cui i pacchetti arrivano in fondo.` },
    traps: [
      { try: { spesa: 1 }, shown: "«La fibra si prende 4 ms su 6: miglioro quella.»", say: "Migliori la sua trasmissione, che è di 12 microsecondi. I chilometri restano." },
      { try: { tutto: "5.5" }, shown: "«1,2 di trasmissione, più 4,3 di viaggio.»", say: "Vale se i bit si spingono fuori una volta sola. Ma in mezzo ci sono due router, e ognuno ricomincia." },
    ],
    twin: {
      open: "Lo studio ascolta una radio amica oltre oceano. Casa: 1 Gbps e 20 km. Oceano: 10 Gbps e **6.400 km**. Arrivo: 100 Mbps e 60 km. Stesso pacchetto da 12.000 bit, code vuote.",
      ask: "Stesso conto, altra strada.",
      work: {
        type: "forecast", view: Hops, links: FAR, moves: FAR_MOVES, end: 35, tick: 5,
        asks: [
          { id: "tutto", q: "Dopo quanti millisecondi arriva l'ultimo bit?", unit: "ms", tol: 0.6, digits: 1, got: () => arrive(FAR), say: "32,4 di viaggio, e poco più di un decimo di millisecondo per spingere fuori i bit tre volte.", slips: [{ got: () => 65, say: "Questo è un viaggio di andata e ritorno. Qui il pacchetto va e basta." }] },
          { id: "spesa", q: "Che cosa accorcia di più?", got: () => least(FAR_MOVES.map((m) => arrive(m.links))), options: [["Portare casa a 10 Gbps", "Undici microsecondi in meno su 32 millisecondi."], ["Prendere i programmi da una copia a 3.000 km", "Toglie 17 ms di viaggio: non c'è altro da togliere."], ["Portare l'arrivo a 1 Gbps", "Un decimo di millisecondo in meno."]] },
        ],
      },
      solution: "Sulla strada del faro conveniva una porta, qui conviene una copia vicina. La formula è la stessa: cambia chi comanda.",
    },
  },
  {
    id: "i-biglietti", part: "Prevedi", title: "La fila delle nove", minutes: 10, trains: ["1.4.2", "1.4.2d"],
    fresh: "La teoria dice che sopra intensità 1 la coda cresce. Qui il picco finisce, e la domanda è quanto a lungo se ne pagano le conseguenze.",
    open: `Alle **9:00** Radio Molo regala biglietti a chi si collega al sito. Per quattro minuti arrivano **400 richieste al secondo**, poi l'annuncio finisce e scendono a **250**. Il sito ne evade **300 al secondo**, non una di più. Chi non trova posto aspetta in una coda che, per ora, non ha limiti.`,
    ask: `Prevedi la fila, prima che si formi.`,
    work: {
      type: "forecast", view: Line, plans: [{ name: "Senza limite", c: RUSH }, { name: "600 posti", c: SHORT }], end: 840, top: [28000, 800],
      asks: [
        { id: "fila", q: "Alle 9:04, quando il picco finisce, quante richieste sono in fila?", unit: "richieste", tol: 500, got: () => peak(RUSH), say: "Ogni secondo ne entrano 100 più di quante ne escono, per 240 secondi.", slips: [{ got: () => 96000, say: "Queste sono tutte quelle arrivate. Intanto il sito ne ha evase 300 al secondo." }, { got: () => 400, say: "Hai contato un minuto per secondo: i minuti sono quattro, e fanno 240 secondi." }, { got: () => 100, say: "Cento è quanto cresce ogni secondo." }] },
        { id: "attesa", q: "Chi si collega proprio alle 9:04, quanti secondi aspetta?", unit: "s", tol: 3, got: () => longest(RUSH), say: "Ne ha 24.000 davanti, e ne escono 300 al secondo.", slips: [{ got: () => 60, say: "Hai diviso per gli arrivi. La fila si accorcia al ritmo di quelle che escono." }, { got: () => 240, say: "È quanto dura il picco. L'attesa dipende da quante ne ha davanti." }] },
        { id: "vuota", q: "Dopo le 9:04 il traffico è sotto la capacità. Dopo quanti minuti la fila è finita?", unit: "minuti", tol: 0.4, got: () => empty(RUSH) / 60, say: "Escono 300, ne entrano 250: la fila cala di 50 al secondo, la metà di quanto cresceva.", slips: [{ got: () => 80 / 60, say: "Questo varrebbe se non arrivasse più nessuno. Ne arrivano ancora 250 al secondo." }, { got: () => 4, say: "Sale di 100 al secondo e scende di 50: a scendere ci mette il doppio." }, { got: () => 0, say: "Sotto 1 la fila smette di crescere. Quella che c'è va ancora smaltita." }] },
      ],
    },
    path: [
      { from: "1.4.2", quote: "Se `La/R` supera 1, entrano più bit di quanti ne possano uscire", text: "Sopra intensità 1 entra più di quanto esce, e la differenza resta in fila." },
      { from: "case", text: "Quanto si allunga la fila ogni secondo, durante il picco? E dopo, di quanto si accorcia?" },
      { from: "1.4.2d", quote: "Funziona per un picco: i pacchetti in eccesso aspettano, e poi escono", text: "Una coda assorbe un picco: quello che è in eccesso aspetta, e poi esce." },
      { from: "so", text: "L'attesa di chi arriva è la fila che ha davanti divisa per quante ne escono al secondo. E per smaltirla conta solo il **margine** fra quello che esce e quello che continua a entrare." },
    ],
    solution: { text: `Quattro minuti di picco, **otto minuti** di conseguenze. Alle 9:10 il traffico è normale da sei minuti, i grafici degli arrivi sono tranquilli, e chi si collega aspetta ancora.

La durata della coda la decide il margine. Con 350 al secondo invece di 300 la fila sarebbe stata la metà, e sarebbe finita in due minuti: la capacità in più si paga in giornate normali e si incassa dopo i picchi.` },
    traps: [
      { try: { vuota: "0" }, shown: "«Il traffico è sceso sotto la capacità, quindi alle 9:04 è finita.»", say: "È finito il picco, non la fila: ci sono ancora 24.000 richieste, e continuano ad arrivarne." },
      { try: { attesa: "60" }, shown: "«24.000 diviso 400: un minuto.»", say: "400 sono quelle che arrivano, e si mettono dietro. Davanti se ne vanno 300 al secondo." },
    ],
    twin: {
      open: "La settimana dopo i picchi sono gli stessi, ma la coda ha **600 posti**. Chi arriva quando è piena riceve subito «riprova più tardi».",
      ask: "Che cosa è cambiato?",
      work: {
        type: "forecast", view: Line, plans: [{ name: "600 posti", c: SHORT }, { name: "Senza limite", c: RUSH }], end: 840, top: [800, 28000],
        asks: [
          { id: "attesa", q: "Qual è l'attesa più lunga per chi entra in coda, in secondi?", unit: "s", tol: 0.3, got: () => longest(SHORT), say: "Al massimo 600 davanti, e ne escono 300 al secondo.", slips: [{ got: () => 80, say: "Quella era la coda senza limiti. Qui davanti non ce ne possono essere più di 600." }] },
          { id: "respinte", q: "Durante il picco, quante richieste vengono respinte?", unit: "richieste", tol: 500, got: () => turned(SHORT), say: "Dei 24.000 in eccesso, 600 trovano posto. Gli altri no.", slips: [{ got: () => 24000, say: "Seicento un posto l'hanno trovato." }, { got: () => 0, say: "In quattro minuti ne arrivano 24.000 più di quante ne escono. In coda ce ne stanno 600." }] },
        ],
      },
      solution: "La coda corta non fa passare più gente: ne passano sempre 300 al secondo. Cambia che cosa succede agli altri. Un «riprova» immediato, oppure ottanta secondi davanti a una pagina bianca, con metà delle persone che se ne vanno prima della risposta e il sito che lavora per loro.",
    },
  },
  {
    id: "quante-macchine", part: "Prevedi", title: "Quante macchine servono?", minutes: 9, trains: ["1.4.2c", "1.4.2"],
    fresh: "La teoria legge la curva da sinistra a destra: tanto traffico, tanta attesa. Qui si parte dall'attesa che si vuole e si torna indietro, fino a quante macchine comprare.",
    open: `Il sito della radio gira su **4 macchine**, ognuna occupata al **60%**. Le richieste arrivano a caso, sono tutte uguali, e si dividono in parti uguali. L'attesa media, in turni, è \`ρ / (2 · (1 − ρ))\`. La squadra ha promesso che non supererà mai **2 turni**. In estate il traffico cresce **del 50%**.`,
    ask: `Prevedi che cosa succede d'estate, e quante macchine servono.`,
    work: {
      type: "forecast", view: Fleet, now: 4, before: LOAD, after: MORE, goal: 2, safe: 0.8, min: 3, max: 8,
      asks: [
        { id: "estate", q: "Se le macchine restano 4, quanti turni si aspetta in media?", unit: "turni", tol: 0.3, digits: 1, got: () => wait(MORE / 4), say: "Ognuna passa dal 60 al 90%: `0,9 / (2 · 0,1)`.", slips: [{ got: () => 1.125, say: "Hai fatto crescere del 50% anche l'attesa. Vicino al pieno cresce molto di più." }, { got: () => 0.75, say: "È l'attesa di adesso, al 60%." }] },
        { id: "quante", q: "Quante macchine servono per mantenere la promessa?", unit: "macchine", tol: 0, got: () => fewest(MORE, 2), say: "Due turni sono intensità 0,8. Il lavoro è di 3,6 macchine piene: 3,6 diviso 0,8 fa 4,5, quindi 5.", slips: [{ got: () => 4, say: "In 4 stanno al 90%: 4,5 turni." }, { got: () => 6, say: "Con 6 la promessa si mantiene con largo margine. Ne basta una di meno." }] },
        { id: "guasto", q: "Ne accendi 5, e una sera d'estate una si rompe. Che attesa hanno gli altri?", got: () => (wait(MORE / 4) <= 2 ? 0 : MORE / 4 < 1 ? 1 : 2), options: [["Resta sotto 2 turni: le altre quattro bastano", "Bastano a non far crescere la fila all'infinito. A mantenere la promessa no."], ["Torna a 4,5 turni", "Quattro macchine al 90%: è lo stesso conto della prima domanda."], ["Cresce senza fermarsi", "Succede sopra intensità 1. Qui il lavoro è di 3,6 macchine, e quattro lo reggono."]] },
      ],
    },
    path: [
      { from: "1.4.2c", quote: "A 0,8 fa 2 turni, a 0,9 ne fa 4,5", text: "Con la formula, a 0,8 si aspettano in media 2 turni, a 0,9 se ne aspettano 4,5." },
      { from: "case", text: "Quattro macchine al 60% fanno il lavoro di 2,4 macchine piene. D'estate, quante ne servirebbero piene?" },
      { from: "so", text: "Se nessuna deve superare quella certa intensità, in quante si divide il lavoro? Le macchine si comprano intere, e l'attesa non deve superare la promessa nemmeno di poco." },
    ],
    solution: { text: `Il conto si fa al contrario: dalla promessa all'intensità, dall'intensità alle macchine. Lavoro diviso **quanto le lasci riempire**, non diviso uno.

Cinque è il minimo in un mondo senza guasti. Chi progetta di solito ne aggiunge una, perché la sera in cui una si rompe sia una sera come le altre. In un colloquio di system design, questa frase vale quanto il calcolo.` },
    traps: [
      { try: { quante: "4" }, shown: "«Al 90% ci stanno ancora.»", say: "Ci stanno, nel senso che la fila non cresce per sempre. Ma l'attesa media è più del doppio di quella promessa." },
      { try: { guasto: 0 }, shown: "«Ne avevo cinque apposta.»", say: "Cinque bastano per il traffico. Per il traffico **e** un guasto ne servono sei." },
    ],
    twin: {
      open: "Il negozio della radio: **8 macchine al 50%**. Per i saldi il traffico cresce **del 60%**, e la promessa è più severa: al massimo **1 turno**.",
      ask: "Quante ne servono?",
      work: {
        type: "forecast", view: Fleet, now: 8, before: SHOP, after: SALE, goal: 1, safe: 2 / 3, min: 6, max: 13,
        asks: [
          { id: "saldi", q: "Con 8 macchine, quanti turni si aspetta durante i saldi?", unit: "turni", tol: 0.2, digits: 1, got: () => wait(SALE / 8), say: "Dal 50 all'80%: due turni.", slips: [{ got: () => 0.8, say: "Hai fatto crescere del 60% anche l'attesa. L'attesa però non cresce in proporzione." }, { got: () => 0.5, say: "È l'attesa di adesso, al 50%." }] },
          { id: "quante", q: "Quante macchine servono per restare entro un turno?", unit: "macchine", tol: 0, got: () => fewest(SALE, 1), say: "Un turno è intensità 0,67. Il lavoro è di 6,4 macchine piene: 6,4 diviso 0,67 fa 9,6.", slips: [{ got: () => 9, say: "In 9 stanno al 71%: 1,2 turni. Per poco, ma non basta." }, { got: () => 8, say: "Con 8 si aspettano 2 turni, il doppio della promessa." }] },
        ],
      },
      solution: "Da 2 turni a 1 si passa aggiungendo due macchine su otto. La stessa curva che punisce chi risparmia premia chi lascia margine.",
    },
  },
  {
    id: "buenos-aires", part: "Prevedi", title: "In diretta da Buenos Aires", minutes: 9, trains: ["1.4.3c", "1.4.3", "1.4.1b"],
    fresh: "La teoria mostra il pacchetto di voce da solo. Qui è un pezzo di una strada lunga, e c'è un limite da rispettare in tutto.",
    open: `Una corrispondente parla in diretta con lo studio. Fra lei e Genova ci sono **11.000 km di fibra**, e nei router si perdono in media altri **20 ms** di coda. Trasmissione ed elaborazione non si notano. La voce è a **64 kbps**, e ogni pacchetto porta 40 byte di intestazione. Sotto i **150 ms** dalla bocca all'orecchio una conversazione scorre: oltre, ci si comincia a parlare sopra.`,
    ask: `Decidi quanta voce mettere in ogni pacchetto.`,
    work: {
      type: "forecast", view: Call, call: BAIRES, start: 20, end: 200,
      asks: [
        { id: "byte", q: "Quanti byte di voce ci sono in un pacchetto che ne raccoglie 40 ms?", unit: "byte", tol: 5, got: () => voice(40), say: "64 bit ogni millisecondo, cioè 8 byte. Per 40.", slips: [{ got: () => 2560, say: "Questi sono bit. In byte sono otto volte di meno." }, { got: () => 360, say: "Hai messo nel conto anche l'intestazione. La domanda era sulla voce." }] },
        { id: "massimo", q: "Quanti millisecondi di voce può contenere al massimo, un pacchetto, per restare entro il limite?", unit: "ms", tol: 2, got: () => widest(BAIRES), say: "150, meno 55 di viaggio, meno 20 di coda.", slips: [{ got: () => 20, say: "Hai tolto andata e ritorno. Dalla bocca all'orecchio il viaggio è uno solo." }, { got: () => 95, say: "Mancano i 20 ms di coda." }, { got: () => 150, say: "Il limite vale per tutto: anche il viaggio ci deve stare dentro." }] },
        { id: "cavo", q: "Con 20 ms di voce per pacchetto, quanti kbps passano davvero sul cavo?", unit: "kbps", tol: 2, got: () => wire(20), say: "160 byte di voce e 40 di intestazione, cinquanta volte al secondo.", slips: [{ got: () => 64, say: "Questa è la voce. Ogni pacchetto si porta dietro anche i suoi 40 byte." }, { got: () => 10, say: "Sono kilobyte al secondo. In kilobit, otto volte tanti." }] },
      ],
    },
    path: [
      { from: "1.4.3c", quote: "Il tempo per riempirlo si chiama **ritardo di pacchettizzazione**", text: "Il tempo per riempire un pacchetto di voce è un ritardo come gli altri, e viene prima di tutti." },
      { from: "1.4.1b", quote: "Nella fibra un bit fa 200 km ogni millisecondo", text: "Nella fibra un bit fa 200 km ogni millisecondo." },
      { from: "case", text: "Tre pezzi in fila: riempire, viaggiare, aspettare in coda. Due sono già decisi." },
      { from: "so", text: "Quanto resta per il terzo, prima dei 150? E quando il pacchetto è piccolo, che cosa si ripete più spesso?" },
    ],
    solution: { text: `Il limite è un **bilancio**: la distanza si prende la sua parte per prima, e con quella non si tratta. Quello che resta si divide fra le cose che si possono decidere.

Con 20 ms per pacchetto il totale è 95, ben dentro il limite, e un quinto di quello che passa sul cavo è intestazione. Con 75 si sprecherebbe meno, ma basterebbe una coda un po' più lunga per uscire.` },
    traps: [
      { try: { massimo: "20" }, shown: "«150 meno 110 di viaggio, meno 20.»", say: "110 è andata e ritorno. Il limite si misura in un verso solo." },
      { try: { cavo: "64" }, shown: "«La voce è a 64, quindi 64.»", say: "Cinquanta volte al secondo partono anche 40 byte che non sono voce." },
    ],
    twin: {
      open: "La stessa corrispondente si imbarca. Dalla nave si passa per un satellite **geostazionario**: 72.000 km fra salire e scendere, a 300 km al millisecondo, e sempre 20 ms di coda.",
      ask: "Il pacchetto lo puoi fare piccolo quanto vuoi.",
      work: {
        type: "forecast", view: Call, call: SHIP, start: 20, end: 400,
        asks: [
          { id: "minimo", q: "Con soli 10 ms di voce per pacchetto, quanti ms passano dalla bocca all'orecchio?", unit: "ms", tol: 4, got: () => mouth(SHIP, 10), say: "10 per riempire, 240 di viaggio, 20 di coda.", slips: [{ got: () => 510, say: "Il viaggio è già tutto nei 72.000 km: su e giù, in un verso solo." }] },
          { id: "quota", q: "E di quello che passa sul collegamento, quanti byte su cento sono intestazione?", unit: "su 100", tol: 2, got: () => share(10) * 100, say: "40 byte su 120.", slips: [{ got: () => 50, say: "Quaranta di intestazione su ottanta di voce è la metà della voce. Sul totale è un terzo." }] },
        ],
      },
      solution: "Pacchetti piccoli, un terzo di spreco, e il limite resta lontano: 240 ms di strada non si possono limare. Per questo nelle dirette dalle navi si parla a turno.",
    },
  },
  {
    id: "la-copia-della-sera", part: "Prevedi", title: "La copia della sera", minutes: 10, trains: ["1.4.4c", "1.4.4b", "1.4.4"],
    fresh: "La teoria divide un cavo fra dieci download che durano tutti uguale. Qui la compagnia cambia a metà, e la media non è quella che viene in mente.",
    open: `Alle 21 parte la copia delle registrazioni: **180.000 Mbit**. Il server esce a **1 Gbps**, la linea dell'ufficio ne porta **200 Mbps**, l'archivio nel cloud ne accetta **500**. Per i primi **dieci minuti** la copia è da sola. Poi tre colleghi cominciano a caricare i loro video, e continuano per ore: la linea si divide in parti uguali, e agli altri non manca mai roba da mandare.`,
    ask: `Prevedi quando finisce.`,
    work: {
      type: "forecast", view: Copying, end: 2400, tick: 300, top: 400, plans: [{ name: "Niente", c: NIGHT }, { name: "Server a 10 Gbps", c: WIDER[0] }, { name: "Linea a 400", c: WIDER[1] }, { name: "Archivio a 1 Gbps", c: WIDER[2] }],
      asks: [
        { id: "minuti", q: "Quanti minuti dura la copia?", unit: "minuti", tol: 1, got: () => copy(NIGHT).total / 60, say: "In dieci minuti, a 200, ne passano 120.000. I 60.000 che restano vanno a 50: altri venti minuti.", slips: [{ got: () => 15, say: "Così resta sola fino alla fine. Dopo dieci minuti la linea si divide." }, { got: () => 60, say: "Questo è tutto a 50 Mbps. Per i primi dieci minuti ne aveva 200." }, { got: () => 24, say: "Hai usato 125, la media fra 200 e 50. Ma i due tempi non durano uguale." }] },
        { id: "media", q: "Qual è stato il throughput medio?", unit: "Mbps", tol: 4, got: () => copy(NIGHT).mean, say: "180.000 Mbit in 1.800 secondi.", slips: [{ got: () => 125, say: "È la media fra le due velocità, e varrebbe se fossero durate uguale. A 50 ci è stata il doppio del tempo." }, { got: () => 200, say: "È il valore istantaneo dei primi dieci minuti." }] },
        { id: "mossa", q: "Una sola di queste spese la fa finire prima. Quale?", got: () => least(waits(WIDER)), options: [["Il server, da 1 a 10 Gbps", "Era già cinque volte più largo della linea."], ["La linea dell'ufficio, da 200 a 400 Mbps", "È il punto più stretto, da sola o in compagnia. Finisce in sette minuti e mezzo, prima ancora che arrivino i colleghi."], ["L'archivio, da 500 Mbps a 1 Gbps", "Alla copia ne arrivano 200 al massimo. Dei 500 ne avanzavano già."]] },
      ],
    },
    path: [
      { from: "1.4.4b", quote: "Il throughput fra due host è quello del collegamento più stretto", text: "Il throughput fra due host è quello del collegamento più stretto." },
      { from: "1.4.4c", quote: "Dipende anche dal **traffico degli altri**", text: "Dipende anche dal traffico degli altri: un cavo in comune si divide." },
      { from: "1.4.4", quote: "se il file è di `F` bit e ci sono voluti `T` secondi, è `F/T`", text: "Il throughput medio si calcola alla fine: `F/T`." },
      { from: "case", text: "Dividi la sera in due pezzi. Quanto passa nel primo? Quanto resta per il secondo, e a che velocità?" },
      { from: "so", text: "E la media: i due pezzi durano uguale? Se no, quale dei due pesa di più?" },
    ],
    solution: { text: `La media tende verso la velocità **più bassa**, perché è quella a cui si passa più tempo. È lo stesso motivo per cui un viaggio con dieci chilometri di coda finisce quasi sempre peggio di quanto si pensava.

La linea più larga vale doppio: è il tubo più stretto, e in più la copia finisce prima che arrivino gli altri. Ma c'è una mossa gratis, spostare la copia alle 3 di notte.` },
    traps: [
      { try: { media: "125" }, shown: "«Fra 200 e 50 la media è 125.»", say: "Dieci minuti a 200, venti a 50. Il tempo lento pesa il doppio." },
      { try: { mossa: 0 }, shown: "«Il server è quello che manda, allargo lui.»", say: "Il server può già mandare 1.000. Ne escono 200, perché la porta dell'ufficio non ne lascia passare di più." },
    ],
    twin: {
      open: "Un'altra sera, al contrario. La linea è da **300 Mbps**, server e archivio da 1 Gbps. La copia è di **90.000 Mbit**. All'inizio la dividono in tre, dopo **cinque minuti** gli altri due finiscono e la copia resta sola.",
      ask: "Quanto ci mette?",
      work: {
        type: "forecast", view: Copying, end: 600, tick: 60, top: 400, plans: [{ name: "", c: TAPE }],
        asks: [
          { id: "secondi", q: "Dopo quanti secondi è finita?", unit: "s", tol: 10, got: () => copy(TAPE).total, say: "In 300 secondi, a 100, ne passano 30.000. Gli altri 60.000 vanno a 300: 200 secondi.", slips: [{ got: () => 900, say: "Così resta a 100 fino alla fine. Dopo cinque minuti la linea è tutta sua." }, { got: () => 450, say: "Hai usato 200, la media fra 100 e 300." }] },
          { id: "media", q: "Throughput medio?", unit: "Mbps", tol: 4, got: () => copy(TAPE).mean, say: "90.000 Mbit in 500 secondi.", slips: [{ got: () => 200, say: "La media fra 100 e 300 varrebbe se i due tempi durassero uguale. A 100 ci è stata più a lungo." }] },
        ],
      },
      solution: "Quando gli altri se ne vanno la velocità torna da sola, senza toccare niente. Per questo la prova di una linea dice poco, se non si sa chi la stava usando.",
    },
  },
];

