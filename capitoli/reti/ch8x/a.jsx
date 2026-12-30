// Riconosci: quale proprietà, che cosa ha in mano Trudy, quale chiave, che cosa si vede dal cavo
import { C } from "base";
import { Laptop, Letter } from "kit";
import { Cross } from "objects";

const Sheet = ({ x = 58, y = 16, w = 48, h = 60, bad, dim }) => <g opacity={dim ? 0.4 : 1}><rect x={x} y={y} width={w} height={h} rx={3} fill="url(#o-paper)" />{[0, 1, 2, 3].map((j) => <rect key={j} x={x + 7} y={y + 9 + j * 12} width={w - 14 - (j % 2) * 9} height={5} rx={2} fill={bad && j === 2 ? C.bad : "#8b98a8"} />)}</g>;
const Eye = ({ x, y, tone = C.bad, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-24 0Q0 -22 24 0Q0 22 -24 0z" fill="#101823" stroke={tone} strokeWidth={3} /><circle r={8} fill={tone} /><circle r={3} fill="#0b0f16" /></g>;
const Key = ({ x, y, tone, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={tone} strokeWidth={6}><circle r={11} /><path d="M11 0H50M38 0v12M48 0v10" /></g>;
const Lock = ({ x, y, tone }) => <g transform={`translate(${x} ${y})`}><path d="M-10 -4v-9a10 10 0 0 1 20 0v9" fill="none" stroke={tone} strokeWidth={4.5} /><rect x={-16} y={-5} width={32} height={25} rx={4} fill={tone} /><circle cy={7} r={3.6} fill="#0b0f16" /></g>;
const Noise = ({ x, y }) => <g>{["9f c2 1b", "e0 47 a8", "3d 71 0c"].map((l, j) => <text key={l} x={x} y={y + j * 18} textAnchor="middle" fontSize={14} fill="#a78bfa" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{l}</text>)}</g>;
const Person = ({ x, y, tone }) => <g><circle cx={x} cy={y - 20} r={12} fill={tone} /><path d={`M${x - 21} ${y + 22}q0 -26 21 -26t21 26z`} fill={tone} /></g>;

const PROP = [{ id: "riserv", name: "La riservatezza", tone: C.server, draw: () => <g><Sheet x={34} /><Eye x={122} y={46} /></g> }, { id: "integr", name: "L'integrità", tone: C.cache, draw: () => <g><Sheet x={60} bad /><Cross x={118} y={46} r={9} /></g> }, { id: "autent", name: "L'autenticazione", tone: C.client, draw: () => <g><Person x={62} y={54} tone={C.client} /><text x={118} y={60} textAnchor="middle" fontSize={38} fontWeight={700} fill={C.bad}>?</text></g> }];
const HAND = [{ id: "solo", name: "Solo testo cifrato", tone: C.server, draw: () => <Noise x={84} y={32} /> }, { id: "coppie", name: "Qualche coppia", tone: C.cache, draw: () => <g><Sheet x={20} /><path d="M78 46H96" stroke="#8b949e" strokeWidth={3} /><Noise x={132} y={32} /></g> }, { id: "sceglie", name: "Testi scelti da lei", tone: C.bad, draw: () => <g><Sheet x={20} bad /><path d="M66 62l22-22 7 7-22 22-10 3z" fill={C.bad} /><Noise x={134} y={32} /></g> }];
const KEYS = [{ id: "sua", name: "La pubblica dell'altro", tone: C.client, draw: () => <g><Key x={36} y={48} tone={C.client} /><Person x={132} y={54} tone="#4b6a8a" /></g> }, { id: "mia", name: "La tua privata", tone: C.bad, draw: () => <g><Key x={36} y={48} tone={C.bad} /><Lock x={132} y={48} tone={C.bad} /></g> }, { id: "comune", name: "Un segreto in comune", tone: C.cache, draw: () => <g><Key x={22} y={34} tone={C.cache} s={0.9} /><Key x={98} y={62} tone={C.cache} s={0.9} /></g> }];
const WIRE = [{ id: "chiaro", name: "Si legge", tone: C.cache, draw: () => <g><Letter x={52} y={46} w={56} color={C.cache} /><Eye x={126} y={46} tone={C.cache} s={0.9} /></g> }, { id: "cifrato", name: "Passa cifrato", tone: C.server, draw: () => <g><Letter x={52} y={46} w={56} color={C.server} /><Lock x={126} y={48} tone={C.server} /></g> }, { id: "mai", name: "Non passa affatto", tone: C.ok, draw: () => <g><Laptop x={52} y={76} w={74} color={C.ok}>{(a, b) => <rect width={a} height={b} fill="#0f2a20" />}</Laptop><path d="M98 76H154" stroke="#4b5866" strokeWidth={4} strokeDasharray="6 6" /><Cross x={126} y={76} r={8} /></g> }];

export const exercises = [
  {
    id: "che-cosa-manca", part: "Riconosci", title: "Quale promessa è saltata?", minutes: 7, trains: ["inizio", "8.3", "8.4", "8.6"],
    fresh: "La teoria definisce le proprietà una per una. Qui c'è solo il danno, raccontato da chi l'ha subito, e bisogna risalire a quella che mancava.",
    open: `Nadia si occupa dei computer dello **studio del notaio Ferri**: atti di vendita, testamenti, bonifici. Tutta roba che qualcuno vorrebbe leggere, cambiare, o firmare al posto di un altro. Sul suo quaderno ci sono sette incidenti degli ultimi anni.`,
    ask: `Per ogni incidente, di' quale proprietà mancava.`,
    work: {
      type: "sort", groups: PROP,
      cases: [
        { id: "bar", text: "Un cliente manda la bozza del testamento dalla Wi-Fi di un bar. ⟦Il giorno dopo il cugino la conosce a memoria⟧.", in: "riserv", no: { integr: "La bozza è arrivata uguale a com'era partita." }, say: "Letta da chi non doveva." },
        { id: "iban", text: "Una mail con le coordinate per il saldo parte giusta dallo studio. ⟦Al cliente arriva con un altro IBAN⟧.", in: "integr", no: { riserv: "Che qualcuno l'abbia letta è il meno. L'ha cambiata.", autent: "Il messaggio era dello studio, e il cliente lo stava aspettando. È cambiato per strada." }, say: "Non è arrivata com'era partita." },
        { id: "copia", text: "Un sito uguale a quello dello studio, su un altro indirizzo. ⟦Tre clienti ci caricano i documenti⟧.", in: "autent", no: { riserv: "I documenti sono finiti proprio a chi rispondeva. Il problema è chi rispondeva.", integr: "Nessuno ha toccato i file: sono arrivati intatti, al posto sbagliato." }, say: "Dall'altra parte non c'era lo studio." },
        { id: "disco", text: "Il disco con le copie notturne sparisce dal furgone del corriere. ⟦Dentro è tutto in chiaro⟧.", in: "riserv", no: { autent: "Nessuno si è spacciato per nessuno." }, say: "Vale anche per i dati fermi, non solo per quelli in viaggio." },
        { id: "cifre", text: "Una visura arriva dal catasto con ⟦la superficie passata da 85 a 185 metri⟧. Il file è pubblico, chiunque può scaricarlo.", in: "integr", no: { riserv: "È un documento pubblico: di segreto non c'era niente." }, say: "Pubblico, e proprio per questo deve arrivare giusto." },
        { id: "ieri", text: "Qualcuno registra l'accesso di Ferri al portale, che è cifrato. ⟦La sera dopo lo rimanda uguale, ed entra⟧.", in: "autent", no: { riserv: "Non ha capito niente di quello che ha registrato. Non gli serviva.", integr: "Il messaggio era intatto, e di Ferri. Ma di ieri." }, say: "Un messaggio vero, che non dimostra chi c'è adesso." },
        { id: "nome", text: "Un ordine di cancellazione arriva all'archivio «da parte di Ferri». ⟦Ferri non l'ha mai scritto⟧, e l'archivio non aveva modo di controllare il messaggio.", in: "integr", no: { riserv: "Il contenuto non lo ha letto nessuno di troppo." }, say: "Integrità vuol dire anche questo: il messaggio viene da chi dice." },
      ],
    },
    path: [
      { from: "8.3", quote: "Tutte e due insieme si chiamano **integrità del messaggio**", text: "Integrità del messaggio: viene davvero da chi dice, e nessuno l'ha toccato." },
      { from: "8.4", quote: "dimostrare la propria identità **attraverso la rete, in questo momento**", text: "Autenticazione: dimostrare chi si è, attraverso la rete, in questo momento." },
      { from: "case", text: "In ogni riga chiediti che cosa è andato storto: chi ha letto, che cosa è arrivato, o chi c'era dall'altra parte?" },
      { from: "so", text: "Prova al contrario: se il messaggio fosse arrivato in una busta che nessuno può aprire, il danno ci sarebbe stato lo stesso?" },
    ],
    solution: { text: `Integrità e autenticazione si toccano, e la differenza è **a che cosa si riferiscono**. L'integrità riguarda un messaggio: chi l'ha scritto, e se è rimasto com'era. L'autenticazione riguarda chi c'è dall'altra parte del filo, adesso.

L'accesso ripetuto è il caso che le separa: messaggio autentico, persona sbagliata.` },
    traps: [
      { try: { ieri: "integr" }, shown: "«Ha rimandato un messaggio non suo.»", say: "Il messaggio supera qualsiasi controllo: è di Ferri, e non è cambiato di una virgola. Manca la prova che sia di adesso." },
      { try: { cifre: "riserv" }, shown: "«I dati del catasto sono delicati.»", say: "Li può leggere chiunque. Il danno è che siano sbagliati." },
    ],
    twin: {
      open: "Altri cinque incidenti, stavolta dallo studio di una commercialista.",
      ask: "Quale proprietà mancava?",
      work: {
        type: "sort", groups: PROP,
        cases: [
          { id: "buste", text: "Le buste paga passano in chiaro sulla rete dell'ufficio. ⟦Un collega sa quanto guadagnano tutti⟧.", in: "riserv", say: "Le ha lette chi non doveva." },
          { id: "zero", text: "Un F24 parte da 1.200 euro. ⟦In banca ne arriva uno da 12.000⟧.", in: "integr", say: "Uno zero in più per strada." },
          { id: "wifi", text: "In sala d'attesa compare una rete con lo stesso nome di quella dello studio. ⟦I telefoni si collegano a quella⟧.", in: "autent", no: { riserv: "Quello viene dopo. Prima si sono fidati di qualcuno che non era lo studio." }, say: "Nessuno le ha chiesto di dimostrare chi fosse." },
          { id: "archivio", text: "Una vecchia chiavetta con i bilanci ⟦viene ritrovata al mercatino⟧.", in: "riserv", say: "Dati fermi, ma leggibili." },
          { id: "listino", text: "Il listino pubblico sul sito ⟦viene ritoccato mentre viaggia⟧, e aggiunge un link a una falsa pagina di pagamento.", in: "integr", no: { riserv: "Era pubblico." }, say: "Non è arrivato com'era partito." },
        ],
      },
      solution: "La domanda che divide in fretta: qualcuno ha **letto**, qualcuno ha **scritto**, o qualcuno ha **risposto** al posto di un altro?",
    },
  },
  {
    id: "in-mano-a-trudy", part: "Riconosci", title: "Che cosa ha in mano Trudy?", minutes: 6, trains: ["8.2.1c", "8.2.1b"],
    fresh: "La teoria fa vedere i tre attacchi sullo stesso messaggio. Qui ci sono sette situazioni diverse, e bisogna capire quanto parte avvantaggiata.",
    open: `Trudy si è interessata allo studio Ferri. In sette momenti diversi riesce a mettere le mani su qualcosa di cifrato. Nadia vuole sapere **quanto è messa male** ogni volta: non è la stessa cosa avere un foglio di scarabocchi, o poter decidere che cosa c'è scritto sotto.`,
    ask: `Che cosa ha in mano, ogni volta?`,
    work: {
      type: "sort", groups: HAND,
      cases: [
        { id: "chiavetta", text: "Trova una chiavetta cifrata. ⟦Non sa di chi sia, né che cosa contenga⟧.", in: "solo", no: { coppie: "Di che cosa? Non conosce nemmeno una parola di quello che c'è dentro." }, say: "Può solo contare e sperare." },
        { id: "formula", text: "Sa che ogni atto dello studio comincia con le stesse tre righe, ⟦«Repubblica Italiana, l'anno…»⟧.", in: "coppie", no: { solo: "Le prime tre righe di ogni atto le ha già in chiaro.", sceglie: "Le conosce, ma non le ha decise lei." }, say: "Un pezzo in chiaro e lo stesso pezzo cifrato." },
        { id: "macchinetta", text: "Compra al mercatino il vecchio apparecchio dello studio, ⟦con la chiave ancora dentro⟧. Ci batte quello che vuole e guarda che cosa esce.", in: "sceglie", no: { coppie: "Coppie ne ottiene quante ne vuole, e le decide lei." }, say: "Sceglie il testo, e vede il risultato." },
        { id: "cestino", text: "Nel cestino c'è la stampa di una pagina. ⟦La stessa pagina, cifrata, l'aveva registrata lunedì⟧.", in: "coppie", no: { sceglie: "Le è capitata quella. Non l'ha scelta." }, say: "Una coppia, trovata per caso." },
        { id: "pec", text: "Manda allo studio una lettera con una frase studiata apposta. ⟦Sa che la sera ogni lettera finisce cifrata in un archivio che lei può copiare⟧.", in: "sceglie", no: { coppie: "La frase l'ha scritta lei, proprio per vederla cifrata." }, say: "Non tocca lo studio: gli fa cifrare quello che vuole." },
        { id: "radio", text: "Registra un'ora di traffico fra due sedi. ⟦Non ha idea di che cosa si stiano dicendo⟧.", in: "solo", say: "Tanto materiale, ma tutto cifrato." },
        { id: "gazzetta", text: "Intercetta un bando cifrato. ⟦Una settimana dopo esce, identico, sulla Gazzetta Ufficiale⟧.", in: "coppie", no: { solo: "Lo era, per una settimana." }, say: "Il testo in chiaro è arrivato dopo, e vale lo stesso." },
      ],
    },
    path: [
      { from: "8.2.1c", quote: "conosce qualche **coppia**, un pezzo in chiaro e lo stesso pezzo cifrato", text: "Known-plaintext: conosce un pezzo in chiaro e lo stesso pezzo cifrato." },
      { from: "8.2.1c", quote: "è lei a **scegliere** il testo in chiaro", text: "Chosen-plaintext: è lei a scegliere il testo, e ne vede la versione cifrata." },
      { from: "case", text: "In ogni situazione cerca il testo in chiaro. C'è? E chi l'ha deciso?" },
      { from: "so", text: "Due domande bastano: conosce qualcosa di quello che c'è sotto? Se sì, avrebbe potuto scrivere un'altra cosa al suo posto?" },
    ],
    solution: { text: `Due casi sembrano innocui e non lo sono. Le **formule fisse** in cima agli atti regalano coppie a chiunque, senza nessun furto. E chi può **scriverti** può farti cifrare quello che vuole.

Per questo un cifrario si progetta immaginando il terzo caso. Gli altri due sono più facili da reggere.` },
    traps: [
      { try: { pec: "coppie" }, shown: "«Conosce il testo e quello cifrato: è una coppia.»", say: "Una coppia che ha ordinato lei. Domani può mandare un'altra lettera, con un'altra frase." },
      { try: { formula: "solo" }, shown: "«Non ha rubato nessun documento.»", say: "Non le serve: quelle righe le conosce chiunque abbia visto un atto." },
    ],
    twin: {
      open: "Trudy cambia bersaglio: la rete di una biblioteca.",
      ask: "Che cosa ha in mano?",
      work: {
        type: "sort", groups: HAND,
        cases: [
          { id: "http", text: "Ogni richiesta cifrata comincia con ⟦`GET / HTTP/1.1`⟧, e lei lo sa.", in: "coppie", no: { solo: "Il protocollo è pubblico: l'inizio lo conosce." }, say: "Il protocollo le regala l'inizio." },
          { id: "titolo", text: "Propone l'acquisto di un libro ⟦con un titolo inventato da lei⟧. Le proposte finiscono, cifrate, in un file che può scaricare.", in: "sceglie", no: { coppie: "Il titolo l'ha scelto lei." }, say: "Una casella di testo, e il risultato in mano." },
          { id: "nastro", text: "Ruba un nastro di copie. ⟦Non sa nemmeno in che lingua sia⟧.", in: "solo", say: "Solo byte." },
          { id: "orari", text: "Intercetta un avviso cifrato. ⟦L'indomani è appeso in bacheca⟧.", in: "coppie", say: "Basta aspettare." },
          { id: "tessera", text: "Si fa la tessera con un nome lunghissimo, tutto di «A», ⟦e legge il codice cifrato stampato sul retro⟧.", in: "sceglie", say: "Un testo comodo, scelto per vedere che cosa ne esce." },
        ],
      },
      solution: "Ogni campo che un estraneo può riempire è un invito a scegliere il testo. In un'applicazione web sono quasi tutti.",
    },
  },
  {
    id: "quale-chiave", part: "Riconosci", title: "Quale chiave prendi dal mazzo?", minutes: 8, trains: ["8.2.2", "8.2.2c", "8.3.2", "8.3.3", "8.3.3b"],
    fresh: "La teoria presenta un attrezzo per volta, ognuno con le sue chiavi. Qui il mazzo è uno solo, e si parte dal lavoro da fare.",
    open: `Nadia lavora con il catasto, con la banca e con altri studi. Tutti hanno la loro coppia di chiavi. Con qualcuno c'è anche un segreto concordato di persona. Ogni operazione chiede **una chiave precisa**, e prendere quella sbagliata vuol dire non proteggere niente.`,
    ask: `Mettiti al posto di Nadia. Che chiave usi?`,
    work: {
      type: "sort", groups: KEYS,
      cases: [
        { id: "scrivere", text: "Mandare alla banca un messaggio di poche righe che ⟦possa aprire solo lei⟧.", in: "sua", no: { mia: "Quello che chiudi con la tua privata lo apre chiunque, con la tua pubblica." }, say: "Quella della banca: chiudono tutti, apre lei." },
        { id: "aprire", text: "Leggere la risposta, che la banca ⟦ha cifrato con la tua chiave pubblica⟧.", in: "mia", no: { sua: "La chiave della banca non c'entra: il messaggio è chiuso con la tua." }, say: "L'altra metà della stessa coppia." },
        { id: "firmare", text: "Firmare un preventivo, in modo che ⟦lo possa controllare anche un giudice⟧.", in: "mia", no: { comune: "Con un segreto in comune avresti potuto scriverlo tu o l'altro. Il giudice non saprebbe chi.", sua: "Quella ce l'hanno tutti: non dimostra niente." }, say: "Solo tu puoi averla usata." },
        { id: "controllare", text: "Controllare ⟦la firma⟧ del catasto su una visura.", in: "sua", no: { mia: "La tua chiave apre solo quello che c'entra con te." }, say: "Quella del catasto, che è pubblica." },
        { id: "notifica", text: "Verificare che una notifica di pagamento venga dalla banca. Ha in fondo ⟦un HMAC⟧.", in: "comune", no: { sua: "Un HMAC non è una firma: per rifare il conto serve il segreto che c'è dentro." }, say: "Rifai lo stesso conto, con lo stesso segreto." },
        { id: "scansioni", text: "Cifrare 80 GB di scansioni da mandare a un altro studio. ⟦La chiave gliel'hai già fatta avere⟧.", in: "comune", no: { sua: "RSA su 80 GB durerebbe un'eternità. La chiave pubblica serve a consegnare quella di sessione, ed è già successo." }, say: "Una chiave di sessione, con AES." },
        { id: "certificato", text: "Decidere se ⟦un certificato è davvero stato emesso⟧ da una certa autorità.", in: "sua", no: { comune: "Con l'autorità non hai mai concordato niente." }, say: "Un certificato è un documento firmato. La pubblica dell'autorità ce l'hai già nel computer." },
      ],
    },
    path: [
      { from: "8.2.2", quote: "Chi vuole scrivere a Bob prende la sua chiave pubblica e cifra con quella", text: "Per scrivere a Bob si usa la chiave pubblica di Bob." },
      { from: "8.3.3", quote: "| Chi può controllarla | solo chi ha il segreto | chiunque |", text: "Un MAC lo controlla solo chi ha il segreto. Una firma la controlla chiunque, con la chiave pubblica di chi ha firmato." },
      { from: "case", text: "Per ogni lavoro chiediti: chi deve poterlo fare? Uno solo, tutti, o voi due?" },
      { from: "so", text: "Se deve poterlo fare solo Nadia, è la sua privata. Se può farlo chiunque, è una pubblica: di chi?" },
    ],
    solution: { text: `La regola sta in una riga: **la chiave privata si usa solo per le cose proprie**, aprire e firmare. Per gli altri si usa la loro pubblica, per chiudere e per controllare.

Il segreto in comune fa le due cose che la coppia di chiavi fa male: lavorare in fretta su tanti dati, e controllare un messaggio con pochissima fatica.` },
    traps: [
      { try: { scrivere: "mia" }, shown: "«La mia privata è quella più segreta, quindi protegge di più.»", say: "Protegge te, non il messaggio. Chiunque abbia la tua pubblica lo aprirebbe." },
      { try: { notifica: "sua" }, shown: "«Viene dalla banca: uso la chiave della banca.»", say: "Andrebbe bene per una firma. L'HMAC è fatto con un segreto che conoscete in due." },
    ],
    twin: {
      open: "Adesso sei dall'altra parte: lavori al catasto, e hai a che fare con lo studio Ferri.",
      ask: "Che chiave usi?",
      work: {
        type: "sort", groups: KEYS,
        cases: [
          { id: "sessione", text: "Consegnare allo studio ⟦una chiave di sessione appena inventata⟧.", in: "sua", no: { mia: "La aprirebbero tutti, con la tua pubblica." }, say: "La scatoletta la apre solo lo studio." },
          { id: "timbro", text: "Emettere una visura che ⟦chiunque possa riconoscere come vostra⟧.", in: "mia", say: "Firmi l'impronta della visura." },
          { id: "atto", text: "Controllare che un atto ⟦sia stato firmato da Ferri⟧.", in: "sua", say: "La pubblica di Ferri, presa dal suo certificato." },
          { id: "mappe", text: "Decifrare 12 GB di mappe, ⟦con la chiave di sessione già ricevuta⟧.", in: "comune", say: "Il lavoro pesante lo fa quella simmetrica." },
          { id: "scatoletta", text: "Aprire la scatoletta in cui ⟦lo studio ti ha mandato quella chiave⟧.", in: "mia", no: { comune: "Il segreto in comune è quello che c'è dentro. Prima bisogna aprire." }, say: "Era chiusa con la tua pubblica." },
        ],
      },
      solution: "Le mappe arrivano in due mosse: la tua privata apre la scatoletta, la chiave che ci trovi apre la cassa.",
    },
  },
  {
    id: "dal-cavo", part: "Riconosci", title: "Che cosa si vede dal cavo", minutes: 7, trains: ["8.6.1d", "8.6.1c", "8.6.1b", "8.2.2e"],
    fresh: "La teoria apre un record campo per campo. Qui si mescola tutto quello che serve a una visita in HTTPS, comprese le cose che sul cavo non passano mai.",
    open: `Una cliente apre dal treno la sua pratica: \`https://studioferri.example/atti/rossi\`. Trudy è sulla stessa Wi-Fi, e registra ogni byte. Per far funzionare quella visita servono parecchie cose, e Nadia vuole sapere **quali Trudy può vedere**.`,
    ask: `Si legge, passa cifrato, o non passa proprio?`,
    work: {
      type: "sort", groups: WIRE,
      cases: [
        { id: "nome", text: "Il nome ⟦studioferri.example⟧, scritto dal browser nel primo messaggio.", in: "chiaro", no: { cifrato: "Il server deve sapere subito quale certificato mostrare, e una chiave ancora non c'è." }, say: "È il campo SNI." },
        { id: "percorso", text: "Il resto dell'indirizzo: ⟦/atti/rossi⟧.", in: "cifrato", no: { chiaro: "Sta nella richiesta HTTP, che parte quando le chiavi ci sono già." }, say: "Dentro la richiesta, quindi dentro un record." },
        { id: "conto", text: "Il ⟦numero di sequenza di TLS⟧ di ogni record.", in: "mai", no: { chiaro: "Quello che si legge è il numero di sequenza di TCP. L'altro nel record non c'è.", cifrato: "Nel record non lo scrive nessuno, nemmeno cifrato." }, say: "Entra nel conto dell'HMAC, e l'altro lo sa già." },
        { id: "lunghezza", text: "La ⟦lunghezza⟧ di ogni record.", in: "chiaro", no: { cifrato: "TLS la legge prima di decifrare: gli serve per sapere dove finisce il record." }, say: "Nei primi cinque byte." },
        { id: "impronta", text: "L'⟦HMAC⟧ di ogni record.", in: "cifrato", no: { chiaro: "Si cifra insieme ai dati.", mai: "Deve arrivare, altrimenti non ci sarebbe niente da confrontare." }, say: "Dati e HMAC, chiusi insieme." },
        { id: "quattro", text: "Le ⟦quattro chiavi⟧ con cui si cifra e si controlla.", in: "mai", no: { cifrato: "E con che cosa le avrebbero cifrate? Se le calcolano tutti e due." }, say: "Ognuno le ricava dallo stesso segreto." },
        { id: "cookie", text: "Il ⟦cookie⟧ che dice chi è la cliente.", in: "cifrato", say: "Un'intestazione della richiesta, come il percorso." },
      ],
    },
    path: [
      { from: "8.6.1d", quote: "I primi tre **non sono cifrati**", text: "In un record tipo, versione e lunghezza non sono cifrati. Dati e HMAC sì." },
      { from: "8.6.1c", quote: "Lo fa entrare nel conto dell'HMAC", text: "Il numero di sequenza non si scrive: entra nel conto dell'HMAC." },
      { from: "case", text: "Metti in ordine: il primo saluto, la stretta di mano, la richiesta. Da che momento c'è una chiave?" },
      { from: "so", text: "Per ogni cosa chiediti se l'altro ne ha bisogno. Se può calcolarsela da solo, perché spedirla?" },
    ],
    solution: { text: `Il terzo gruppo è il più interessante. Le chiavi e il numero di sequenza **non viaggiano perché non serve**: l'altro se li calcola. Quello che non passa non si può rubare.

Trudy quindi sa che la cliente ha aperto il sito di un notaio, quando, e quanto pesava la pagina. Non sa di quale pratica si tratti.` },
    traps: [
      { try: { conto: "cifrato" }, shown: "«Alice deve pur sapere che numero è.»", say: "Lo sa perché conta anche lei. Se fosse scritto nel record sarebbe un byte in più, e non direbbe niente di nuovo." },
      { try: { percorso: "chiaro" }, shown: "«L'indirizzo si vede.»", say: "Si vede la prima metà. Il percorso parte dopo la stretta di mano." },
    ],
    twin: {
      open: "La stessa cliente adesso accede con la password e scarica un atto.",
      ask: "Che cosa vede Trudy?",
      work: {
        type: "sort", groups: WIRE,
        cases: [
          { id: "ip", text: "L'⟦indirizzo IP⟧ del server.", in: "chiaro", say: "Senza, i router non saprebbero dove andare." },
          { id: "password", text: "La ⟦password⟧ scritta nel modulo.", in: "cifrato", no: { mai: "Al server deve arrivare." }, say: "Nel corpo della richiesta." },
          { id: "segreto", text: "Il ⟦numero segreto a⟧ che il browser ha inventato per Diffie-Hellman.", in: "mai", no: { chiaro: "In chiaro passa A, che si calcola da a. Tornare indietro non si riesce." }, say: "Resta nel portatile, e poi si butta." },
          { id: "peso", text: "Quanto ⟦pesa⟧ l'atto scaricato.", in: "chiaro", say: "Basta sommare le lunghezze." },
          { id: "privata", text: "La ⟦chiave privata⟧ dello studio.", in: "mai", say: "Se passasse, anche cifrata, qualcosa sarebbe andato molto storto." },
        ],
      },
      solution: "Il peso è meno innocuo di quanto sembri. Se gli atti sono pubblici e hanno tutti dimensioni diverse, dal peso si indovina quale.",
    },
  },
];
