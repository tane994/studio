// Riconosci, e segui i passi: di quale attesa si tratta, e che cosa succede prima
import { C } from "base";
import { Clock, Pipe, Bin } from "objects";
import { Letter, Rack, Router } from "kit";
import { journey } from "./net.jsx";

const Late = () => <g><Clock x={84} y={48} r={32} f={0.3} color={C.cache} /></g>;
const Lost = () => <g><Letter x={42} y={32} w={40} color={C.client} /><path d="M66 38q22 2 34 18m-11 -3 11 3 1 -12" stroke="#8b949e" strokeWidth={3} fill="none" /><Bin x={124} y={84} w={44} h={42} /></g>;
const Slow = () => <g><Pipe x0={14} x1={70} y={46} cap={48} flow={0.9} run={false} /><Pipe x0={78} x1={154} y={46} cap={16} flow={0.9} run={false} /></g>;
const Read = () => <g><rect x={30} y={18} width={74} height={56} rx={4} fill="url(#o-paper)" /><rect x={30} y={18} width={74} height={16} rx={4} fill={C.server} /><rect x={39} y={44} width={54} height={5} rx={2} fill="#8b98a8" /><rect x={39} y={56} width={40} height={5} rx={2} fill="#8b98a8" /><circle cx={112} cy={38} r={18} fill="#58a6ff22" stroke="#c9d1d9" strokeWidth={4} /><path d="M125 51l14 15" stroke="#c9d1d9" strokeWidth={6} strokeLinecap="round" /></g>;
const Wait = () => <g>{[26, 56, 86].map((x, i) => <Letter key={x} x={x} y={50} w={26} color={i === 2 ? C.client : C.cache} />)}<path d="M110 22V78" stroke="#8b949e" strokeWidth={5} /><path d="M122 50h26m-9 -8 9 8-9 8" stroke="#8b949e" strokeWidth={3} fill="none" /></g>;
const Push = () => <g><rect x={22} y={24} width={46} height={50} rx={5} fill="url(#k-steel)" stroke="#59636f" /><rect x={64} y={43} width={10} height={14} fill="#1b222b" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={80 + i * 15} y={43} width={11} height={14} rx={2} fill={C.cache} />)}</g>;
const Road = () => <g><path d="M22 66Q84 6 146 66" stroke={C.client} strokeWidth={4} fill="none" strokeDasharray="2 9" strokeLinecap="round" /><circle cx={22} cy={66} r={9} fill="#0b0f16" stroke="#c9d1d9" strokeWidth={3} /><circle cx={146} cy={66} r={9} fill="#0b0f16" stroke="#c9d1d9" strokeWidth={3} /><rect x={78} y={29} width={13} height={13} rx={2} fill={C.client} /></g>;
const LIMITS = [{ id: "ritardo", name: "Ritardo", tone: C.cache, draw: Late }, { id: "perdita", name: "Perdita", tone: C.bad, draw: Lost }, { id: "poco", name: "Throughput", tone: C.client, draw: Slow }];
const FOUR = [{ id: "legge", name: "Elaborazione", tone: C.server, draw: Read }, { id: "coda", name: "Coda", tone: C.bad, draw: Wait }, { id: "spinge", name: "Trasmissione", tone: C.cache, draw: Push }, { id: "viaggia", name: "Propagazione", tone: C.client, draw: Road }];

const TwoRouters = journey({
  label: "Il portatile, il router A e il router B", last: "legge-b",
  actors: [{ id: "lap", kind: "laptop", name: "studio", color: C.client, tone: "#9ecbff" }, { id: "a", kind: "router", name: "router A", color: C.cache, tone: "#fcd34d" }, { id: "b", kind: "router", name: "router B", color: C.server, tone: "#c4b1fd" }],
  moves: { tutto: [["lap", "a"]], esce: [["a", "b"]], ultimo: [["a", "b"]], subito: [["a", "b"]] },
  facts: { tutto: ["a", "ha tutto il pacchetto"], uscita: ["a", "ha scelto l'uscita: verso B"], libera: ["a", "è il suo turno"], esce: ["a", "sta spingendo i bit"], ultimo: ["a", "non ha più niente di questo pacchetto"], arriva: ["b", "ha tutto il pacchetto"], "legge-b": ["b", "sta scegliendo l'uscita"] },
  wrong: { uscita: "a", libera: "a", arriva: "b", "legge-b": "b" },
});
const Probe = journey({
  label: "Il portatile, due router, il server dell'archivio e il DNS",
  actors: [{ id: "lap", kind: "laptop", name: "portatile", color: C.client, tone: "#9ecbff" }, { id: "r1", kind: "router", name: "router 1", color: C.cache, tone: "#fcd34d" }, { id: "r2", kind: "router", name: "router 2", color: C.cache, tone: "#fcd34d" }, { id: "srv", kind: "rack", name: "archivio", color: C.server, tone: "#c4b1fd" }, { id: "dns", kind: "rack", name: "DNS", color: C.ok, tone: "#6ee7b7" }],
  moves: { parte: [["lap", "r1"]], uno: [["r1", "r2"]], butta: [["r2", "r1"], ["r1", "lap"]], nome: [["lap", "dns"], ["dns", "lap"]], server: [["srv", "lap"]] },
  facts: { parte: ["lap", "cronometro partito"], uno: ["r1", "da 2 a 1: inoltra"], due: ["r2", "da 1 a 0"], butta: ["r2", "da 1 a 0: buttato, e avvisa"], ferma: ["lap", "un indirizzo, e un tempo"], nome: ["lap", "la riga 2 è completa"] },
  wrong: { due: "r2", butta: "r2", ferma: "lap", nome: "lap" },
});

export const exercises = [
  {
    id: "tre-reclami", part: "Riconosci", title: "Che cosa non va?", minutes: 7, trains: ["1.4", "1.4.4"],
    fresh: "La teoria separa i tre limiti su una foto che si scarica. Qui arrivano come li racconta chi li subisce, e la parola «lento» copre tutto.",
    open: `**Radio Molo** trasmette da Genova: collegamenti in diretta, interviste a distanza, un archivio di registrazioni. Chi ci lavora manda reclami al tecnico, e scrive sempre la stessa cosa: «la rete è lenta».`,
    ask: `Per ogni reclamo decidi quale dei tre limiti si sta sentendo.`,
    work: {
      type: "sort", groups: LIMITS,
      cases: [
        { id: "giappone", text: "Intervista con Tokyo. La voce è pulita, ma ⟦dopo ogni domanda l'ospite tace per quasi un secondo⟧, e poi tutti parlano insieme.", in: "ritardo", no: { perdita: "Non manca nemmeno una sillaba. Arrivano tutte, dopo.", poco: "La voce è pulita: i bit al secondo bastano." }, say: "I dati ci sono tutti, solo più tardi." },
        { id: "archivio", text: "Una registrazione da 2 GB verso l'archivio. ⟦Parte subito, la barra avanza regolare⟧, e finisce dopo tre ore.", in: "poco", no: { ritardo: "I primi dati arrivano subito. È lunga perché ne passano pochi al secondo." }, say: "Pochi bit al secondo, per tanti bit." },
        { id: "stadio", text: "Diretta dallo stadio. ⟦Ogni tanto manca una sillaba⟧, come un colpo di forbici. Le altre arrivano puntuali.", in: "perdita", no: { ritardo: "Quello che arriva è puntuale. Il resto non arriva proprio.", poco: "Se i bit al secondo fossero pochi per tutta la voce, ne soffrirebbe tutta, non una sillaba ogni tanto." }, say: "Qualche pacchetto è entrato nella rete e non è uscito." },
        { id: "mixer", text: "Da casa, il tecnico alza un cursore del mixer. Il comando pesa pochi byte, e ⟦il cursore si muove mezzo secondo dopo⟧.", in: "ritardo", no: { poco: "Per pochi byte basta qualunque linea. Più larga non farebbe arrivare prima il comando." }, say: "Con pochi byte la larghezza non conta: conta quando arrivano." },
        { id: "webcam", text: "La webcam dello studio si blocca di continuo. ⟦Scegliendo una definizione più bassa va liscia⟧.", in: "poco", no: { ritardo: "Con meno definizione la distanza resta uguale. Eppure il problema è sparito.", perdita: "Se i pacchetti si perdessero a caso, si perderebbero anche a bassa definizione." }, say: "Servivano meno bit al secondo, e quelli passano." },
        { id: "prova", text: "Mille pacchetti di prova verso il ripetitore. ⟦Ne tornano 962⟧, tutti in 12 millisecondi.", in: "perdita", no: { ritardo: "Dodici millisecondi, sempre uguali: il tempo è ottimo." }, say: "Trentotto non hanno fatto ritorno." },
        { id: "corriere", text: "I nastri vecchi: un corriere porta a Roma una cassa di dischi. ⟦Arriva domani⟧. Contando tutti i bit, è come una linea da 5 Gbps.", in: "ritardo", no: { poco: "Cinque gigabit al secondo di media: pochissime linee fanno altrettanto. Di che cosa ci si può lamentare, allora?" }, say: "Throughput enorme, e un giorno di attesa. Le due cose stanno insieme senza problemi." },
      ],
    },
    path: [
      { from: "1.4", quote: "Non sono tre gradi della stessa cosa", text: "Ritardo, perdita e throughput non sono tre gradi della stessa cosa: si può essere messi male in uno e bene negli altri due." },
      { from: "1.4.4", quote: "Non bada al ritardo", text: "Un file grande non bada al ritardo: chiede tanti bit al secondo. A una telefonata ne bastano pochi, ma puntuali." },
      { from: "case", text: "Cerca nel reclamo che cosa invece **funziona**. Se la voce è pulita, se la barra parte subito, se i tempi sono ottimi, hai già escluso qualcosa." },
      { from: "so", text: "Poi fai una prova a mente: se ci fossero meno dati da mandare, il problema sparirebbe? E se la strada fosse più corta?" },
    ],
    solution: { text: `Quello che **va bene** esclude più di quello che va male. Una voce pulita esclude perdita e throughput. Una barra che parte subito esclude il ritardo.

Il corriere è il caso da tenere a mente: un ritardo pessimo e un throughput che nessuna linea di casa raggiunge. Per spostare dati enormi nel cloud si fa ancora così, con i dischi in un camion.` },
    traps: [
      { try: { mixer: "poco" }, shown: "«Il comando va piano, serve più banda.»", say: "Il comando pesa pochi byte: passa intero in un attimo. È la strada che è lunga." },
      { try: { corriere: "poco" }, shown: "«Un corriere è lento.»", say: "È lento ad arrivare. Ma quando arriva scarica più bit di quanti ne passino in un giorno sulla tua linea." },
    ],
    twin: {
      open: "Un altro posto: l'ambulatorio che sta sopra la radio, collegato con l'ospedale.",
      ask: "Quale dei tre limiti si sente?",
      work: {
        type: "sort", groups: LIMITS,
        cases: [
          { id: "tac", text: "Una TAC da 900 MB. ⟦Le prime immagini compaiono subito⟧, l'ultima dopo mezz'ora.", in: "poco", no: { ritardo: "Le prime compaiono subito. Ne passano poche al minuto." }, say: "Comincia subito e non finisce mai." },
          { id: "sensori", text: "Un sensore manda una misura al minuto. ⟦In un'ora il registro ne ha 57⟧.", in: "perdita", no: { ritardo: "Se fossero solo in ritardo, prima o poi nel registro ci sarebbero tutte." }, say: "Tre non sono mai arrivate." },
          { id: "puntatore", text: "Il medico guida da lontano il computer dell'ambulatorio. Schermo nitido, ma ⟦il puntatore segue la mano con mezzo secondo di scarto⟧.", in: "ritardo", no: { poco: "Lo schermo è nitido: i bit al secondo ci sono." }, say: "Un movimento pesa pochi byte. Deve solo fare la strada." },
          { id: "sala", text: "La videochiamata va bene fino alle 11. Poi parte la copia delle cartelle sulla stessa linea, e ⟦l'immagine diventa sgranata⟧.", in: "poco", no: { perdita: "L'immagine è intera, con meno dettaglio: il programma manda meno bit perché ne passano meno." }, say: "La linea si divide, e alla chiamata ne resta una fetta." },
          { id: "cicalino", text: "Il cicalino della porta suona sul telefono dell'infermiera ⟦due secondi dopo che qualcuno ha premuto⟧. Tutte le volte, sempre due.", in: "ritardo", no: { perdita: "Suona tutte le volte. Tardi." }, say: "Arriva sempre, e sempre tardi." },
        ],
      },
      solution: "La copia delle undici è il caso più istruttivo: nessuno ha toccato la linea, è cambiato quanti la usano.",
    },
  },
  {
    id: "quale-attesa", part: "Riconosci", title: "Quale delle quattro?", minutes: 8, trains: ["1.4.1", "1.4.1b", "1.4.1d"],
    fresh: "La teoria presenta le quattro attese una alla volta, con la loro formula. Qui c'è solo un comportamento, e bisogna dire quale attesa si comporta così.",
    open: `Davide, il tecnico di Radio Molo, tiene un quaderno. Ogni pagina è un ritardo che ha visto cambiare, oppure non cambiare. Di quale delle quattro attese parla, lo lascia da indovinare.`,
    ask: `Guarda che cosa fa cambiare il ritardo, e scegli.`,
    work: {
      type: "sort", groups: FOUR,
      cases: [
        { id: "notte", text: "Stesso pacchetto, stessa strada. Alle 3 di notte passa in 20 ms, sempre. ⟦Alle 21 ne servono 25, poi 90, poi 31⟧.", in: "coda", no: { viaggia: "La strada è lunga uguale a tutte le ore.", spinge: "Stesso pacchetto, stessa porta: `L/R` non cambia dalla sera alla notte." }, say: "È l'unica delle quattro che cambia da un pacchetto all'altro." },
        { id: "quinto", text: "Invece di pacchetti da 1.500 byte ne manda da 300. ⟦Quel ritardo diventa un quinto⟧.", in: "spinge", no: { viaggia: "Un bit corre alla stessa velocità, in compagnia di pochi o di tanti.", coda: "La coda dipende da chi c'era prima, non da quanto è lungo lui." }, say: "`L/R`: un quinto dei bit, un quinto del tempo." },
        { id: "newyork", text: "Genova–New York. In dieci anni hanno cambiato contratto quattro volte, e ⟦quel numero non si è mai mosso⟧.", in: "viaggia", no: { spinge: "Un contratto più veloce accorcia proprio questa. Qui non è cambiato niente." }, say: "Dipende da distanza e mezzo. Il contratto non tocca nessuno dei due." },
        { id: "piccoli", text: "Con pacchetti minuscoli il router si ferma a un milione al secondo, e ⟦le porte sono mezze vuote⟧.", in: "legge", no: { spinge: "Se il limite fosse spingere fuori i bit, le porte sarebbero piene.", coda: "La coda è l'effetto: si forma perché qualcos'altro non sta al passo." }, say: "Ogni intestazione va letta, anche se dietro ci sono quattro byte. È il tetto del router." },
        { id: "backup", text: "Alle 21 parte la copia dei nastri. ⟦Finché dura anche la voce tarda⟧, e quando finisce torna tutto com'era.", in: "coda", no: { viaggia: "La voce fa la stessa strada di prima, lunga uguale.", spinge: "I pacchetti della voce sono piccoli come prima. È quello che trovano davanti che è cambiato." }, say: "I pacchetti della voce si mettono in fila dietro a quelli della copia." },
        { id: "dublino", text: "Hanno spostato il server da Dublino a Milano, sulla stessa macchina e con la stessa linea. ⟦Da 9 ms si è scesi sotto 1⟧.", in: "viaggia", no: { legge: "La macchina è la stessa, e legge alla stessa velocità." }, say: "È cambiata solo la distanza." },
        { id: "ponte", text: "Sul vecchio ponte radio, fra ⟦il primo bit che parte e l'ultimo⟧ passano 12 millisecondi.", in: "spinge", no: { viaggia: "Il viaggio è fra la partenza e l'arrivo dello **stesso** bit.", coda: "Il pacchetto sta già uscendo: la sua fila l'ha già fatta." }, say: "È il tempo di spingerli fuori tutti: 12.000 bit a 1 Mbps." },
      ],
    },
    path: [
      { from: "1.4.1b", quote: "La prima dipende da **quanto è grosso** il pacchetto. La seconda da **quanto è lontano** B", text: "Trasmissione: quanto è grosso il pacchetto. Propagazione: quanto è lontano l'arrivo." },
      { from: "1.4.1", quote: "La coda va da zero a millisecondi, e dipende da chi è arrivato prima", text: "La coda dipende da chi è arrivato prima." },
      { from: "1.4.1d", quote: "decide il **throughput massimo** del router", text: "L'elaborazione pesa poco su un pacchetto, ma decide quanti ne passano al secondo." },
      { from: "case", text: "In ogni pagina del quaderno una cosa sola è cambiata: l'ora, la lunghezza, il contratto, la distanza." },
      { from: "so", text: "Quale delle quattro contiene quella cosa nella sua formula? E se cambiandola non succede niente, quale puoi escludere?" },
    ],
    solution: { text: `È il modo in cui si cerca davvero la causa: si cambia **una cosa sola** e si guarda se il ritardo si muove. Cambia con l'ora: coda. Cambia con la grandezza: trasmissione. Cambia con la distanza: propagazione. Non cambia con niente, ma il router non passa un certo numero di pacchetti al secondo: elaborazione.` },
    traps: [
      { try: { piccoli: "spinge" }, shown: "«Il router è al massimo, quindi non riesce a spingere fuori i bit.»", say: "Le porte sono mezze vuote. A finire è il tempo per leggere le intestazioni." },
      { try: { newyork: "spinge" }, shown: "«È una linea lenta.»", say: "L'hanno resa più veloce quattro volte. Quello che resta fermo è la lunghezza del cavo." },
    ],
    twin: {
      open: "Le stesse quattro attese, fuori dalla rete. I campioni di sangue dell'ambulatorio partono per un laboratorio in un'altra città: **un campione è un bit**, la cassa è il pacchetto.",
      ask: "Quale attesa della rete somiglia a ognuna di queste?",
      work: {
        type: "sort", groups: FOUR,
        cases: [
          { id: "etichetta", text: "All'accettazione ⟦leggono l'etichetta della cassa⟧ e decidono il furgone.", in: "legge", say: "Si guarda l'intestazione e si sceglie l'uscita." },
          { id: "carico", text: "I campioni si caricano ⟦uno alla volta⟧. Con una cassa grande il doppio ci si mette il doppio.", in: "spinge", no: { coda: "Nessuno sta aspettando il suo turno: è già il turno di questa cassa." }, say: "Quanti bit, diviso quanti al secondo." },
          { id: "autostrada", text: "Due ore di autostrada, ⟦con la cassa mezza vuota o piena⟧.", in: "viaggia", no: { spinge: "Il carico è finito. Quanti campioni ci siano, alla strada non importa." }, say: "Dipende dalla distanza." },
          { id: "lunedi", text: "Il lunedì ⟦davanti alla cassa ce ne sono altre sei⟧ arrivate nel fine settimana.", in: "coda", no: { spinge: "La nostra cassa non si sta ancora caricando." }, say: "Dipende da chi c'era prima." },
          { id: "secondo", text: "Si compra ⟦un secondo nastro⟧, che carica al doppio della velocità. Il viaggio dura uguale.", in: "spinge", no: { viaggia: "Il viaggio, appunto, è rimasto di due ore." }, say: "È una porta più veloce." },
        ],
      },
      solution: "Il nastro più veloce e il furgone più veloce sono due spese diverse, e curano due attese diverse. Con la rete si dimentica spesso.",
    },
  },
  {
    id: "da-a-a-b", part: "Segui i passi", title: "Da un router all'altro", minutes: 6, trains: ["inizio", "1.4.1", "1.4.1b"],
    fresh: "La teoria nomina le quattro attese come addendi di una somma. Qui diventano fatti in fila, e bisogna sapere quando finisce l'una e comincia l'altra.",
    open: `Un pacchetto con un pezzo del giornale radio parte dallo studio, arriva al router A e deve andare al router B. Nella coda di A ce ne sono altri due, diretti dalla stessa parte.`,
    ask: `Metti in fila i passi, da quando il pacchetto arriva ad A. **Uno non succede mai.**`,
    work: {
      type: "order", view: TwoRouters,
      steps: [
        { id: "tutto", text: "Ad A arriva l'ultimo bit del pacchetto." },
        { id: "uscita", text: "A legge l'intestazione, e sceglie l'uscita.", needs: { tutto: "A lavora su pacchetti interi. Una parte dei bit è ancora per strada." } },
        { id: "libera", text: "I due pacchetti davanti finiscono di uscire.", needs: { uscita: "In quale fila si è messo? Per saperlo A deve prima leggere dove va." } },
        { id: "esce", text: "A spinge fuori il primo bit.", needs: { libera: "La porta sta ancora servendo quelli davanti. Primo arrivato, primo servito." } },
        { id: "ultimo", text: "A spinge fuori l'ultimo bit.", needs: { esce: "I bit escono uno dopo l'altro, dal primo." } },
        { id: "arriva", text: "L'ultimo bit arriva a B.", needs: { ultimo: "Quel bit è ancora dentro A." } },
        { id: "legge-b", text: "B legge l'intestazione, e sceglie la sua uscita.", needs: { arriva: "Anche B aspetta di avere tutto il pacchetto." } },
        { id: "subito", text: "B comincia a rispedire i primi bit mentre gli altri stanno ancora arrivando.", extra: "Non succede: è la regola dello store-and-forward. B raccoglie tutto, e solo dopo comincia a farlo ripartire." },
      ],
    },
    path: [
      { from: "inizio", quote: "Prima lo raccoglie **tutto**, fino all'ultimo bit, e solo dopo comincia a farlo ripartire", text: "Un router raccoglie il pacchetto **tutto**, fino all'ultimo bit, e solo dopo comincia a farlo ripartire." },
      { from: "1.4.1", quote: "A legge l'intestazione e lo indirizza verso quell'uscita", text: "Quando il pacchetto arriva, A legge l'intestazione e lo indirizza verso un'uscita. La coda è lì davanti." },
      { from: "1.4.1b", quote: "il router lo spinge fuori un bit dopo l'altro", text: "Quando tocca a lui, il router lo spinge fuori un bit dopo l'altro." },
      { from: "so", text: "Quali sono i quattro intervalli fra un passo e l'altro? Se riesci a dare a ognuno il nome di un'attesa, la fila è giusta." },
    ],
    solution: { text: `Fra un passo e il successivo c'è una delle quattro attese: leggere è l'**elaborazione**, aspettare gli altri due è la **coda**, dal primo bit all'ultimo è la **trasmissione**, da A a B è la **propagazione**.

E poi si ricomincia, uguale, dentro B. Per questo il ritardo di una strada intera è una somma che si ripete.` },
    traps: [
      { try: ["tutto", "libera", "uscita", "esce", "ultimo", "arriva", "legge-b"], shown: "«Prima si fa la fila, poi si guarda dove va.»", say: "La fila è davanti a un'uscita precisa. Per mettersi in quella giusta bisogna averla già scelta." },
      { try: ["tutto", "uscita", "libera", "esce", "subito", "ultimo", "arriva", "legge-b"], shown: "«Intanto che arriva, B si porta avanti.»", say: "Sarebbe più veloce, ma B non può controllare e inoltrare un pacchetto che non ha ancora." },
    ],
  },
  {
    id: "la-riga-due", part: "Segui i passi", title: "Come nasce la riga 2", minutes: 7, trains: ["1.4.3b"],
    fresh: "La teoria racconta traceroute con quattro pacchetti. Qui se ne segue uno solo, dentro il router che lo ferma, fino alla riga stampata.",
    open: `Il collegamento con l'archivio sembra lento, e Davide vuole sapere da quali router passa. Lancia \`traceroute archivio.example\`. La riga 1 è già sullo schermo. Adesso nasce la **riga 2**: un nome, un indirizzo, un tempo.`,
    ask: `Metti in fila quello che succede per un tentativo della riga 2. **Un passo non c'entra.**`,
    work: {
      type: "order", view: Probe,
      steps: [
        { id: "parte", text: "Il portatile spedisce un pacchetto segnato 2, e fa partire il cronometro." },
        { id: "uno", text: "Il primo router toglie 1: resta 1, quindi lo inoltra.", needs: { parte: "Non è ancora partito niente." } },
        { id: "due", text: "Il secondo router toglie 1: resta zero.", needs: { uno: "Il pacchetto passa prima dal router 1. Il 2 non l'ha ancora visto." } },
        { id: "butta", text: "Il secondo router butta il pacchetto, e scrive al mittente.", needs: { due: "Perché dovrebbe buttarlo? Il numero non è ancora arrivato a zero." } },
        { id: "ferma", text: "Il portatile riceve il messaggio, e ferma il cronometro.", needs: { butta: "Nessuno gli ha ancora risposto." } },
        { id: "nome", text: "Il portatile chiede al DNS come si chiama quell'indirizzo.", needs: { ferma: "Quale indirizzo? Sta scritto nella risposta, che non è ancora arrivata." } },
        { id: "server", text: "Il server dell'archivio conferma di aver ricevuto il pacchetto.", extra: "Il pacchetto segnato 2 all'archivio non ci arriva: lo ferma il secondo router. L'archivio risponde solo all'ultima riga." },
      ],
    },
    path: [
      { from: "1.4.3b", quote: "Ogni router lo diminuisce di uno; chi lo porta a zero butta il pacchetto e avvisa il mittente", text: "Ogni router diminuisce il TTL di uno. Chi lo porta a zero butta il pacchetto e avvisa il mittente." },
      { from: "1.4.3b", quote: "Nella risposta c'è solo l'indirizzo: il nome lo cerca il programma nel DNS", text: "Nella risposta c'è solo l'indirizzo. Il nome lo cerca il programma, dopo." },
      { from: "so", text: "Segui il numero scritto sul pacchetto: parte da 2, e ogni router ne toglie uno. Chi lo vede arrivare a zero? E il server, in fondo alla strada, lo vede?" },
    ],
    solution: { text: `Il cronometro misura **andata e ritorno**, e si ferma prima della domanda al DNS: un nome lento da trovare rallenta la stampa, ma non il numero.

Il secondo router, poi, non sa di partecipare a un traceroute. Fa quello che farebbe con qualunque pacchetto arrivato a zero. Il programma ha trovato un uso nuovo per una regola che c'era già.` },
    traps: [
      { try: ["parte", "uno", "due", "butta", "server", "ferma", "nome"], shown: "«Risponde la destinazione.»", say: "Alla destinazione quel pacchetto non arriva mai. È proprio il trucco: farlo fermare a metà strada." },
      { try: ["parte", "uno", "due", "butta", "nome", "ferma"], shown: "«Prima il nome, poi il tempo.»", say: "Il nome si cerca partendo dall'indirizzo, e l'indirizzo sta nella risposta." },
    ],
  },
];
