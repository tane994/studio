// Segui i passi, e correggi: una busta firmata e chiusa, la stretta di mano di oggi, un programma, un certificato, un protocollo di casa
import { C } from "base";
import { journey } from "./net.jsx";

const Parcel = journey({
  label: "Lo studio, Trudy sul percorso, e l'archivio", last: "legge",
  actors: [{ id: "studio", kind: "laptop", name: "Ferri", color: C.client, tone: "#9ecbff" }, { id: "trudy", kind: "router", name: "Trudy", color: C.bad, tone: "#fca5a5" }, { id: "arch", kind: "building", name: "archivio", color: C.ok, tone: "#6ee7b7" }],
  moves: { spedisce: [["studio", "trudy"], ["trudy", "arch"]] },
  facts: { impronta: ["studio", "32 byte per 40 MB"], firma: ["studio", "impronta firmata"], cassa: ["studio", "atto e firma chiusi"], scatola: ["studio", "anche la chiave è chiusa"], spedisce: ["trudy", "due buste che non apre"], apre: ["arch", "la chiave di sessione"], legge: ["arch", "atto in chiaro, firma giusta"] },
  wrong: { impronta: "studio", firma: "studio", cassa: "studio", scatola: "studio", spedisce: "studio", apre: "arch", legge: "arch", intero: "studio" },
});
const Shake = journey({
  label: "Il telefono di una cliente, Trudy sul percorso, e il server dello studio", last: "richiesta",
  actors: [{ id: "cli", kind: "phone", name: "cliente", color: C.client, tone: "#9ecbff" }, { id: "trudy", kind: "router", name: "Trudy", color: C.bad, tone: "#fca5a5" }, { id: "srv", kind: "rack", name: "studio", color: C.ok, tone: "#6ee7b7" }],
  moves: { saluto: [["cli", "trudy"], ["trudy", "srv"]], risposta: [["srv", "trudy"], ["trudy", "cli"]], richiesta: [["cli", "trudy"], ["trudy", "srv"]] },
  facts: { saluto: ["trudy", "vede A, non a"], chiaveS: ["srv", "ha le chiavi"], risposta: ["trudy", "vede A e B, e basta"], chiaveC: ["cli", "ha le stesse chiavi"], controlla: ["cli", "è proprio lo studio"], richiesta: ["srv", "ha la richiesta"] },
  wrong: { chiaveS: "srv", chiaveC: "cli", controlla: "cli", pms: "cli", privata: "srv", risposta: "srv", richiesta: "cli" },
});
const CERT = "soggetto\n  studioferri.example\nemittente\n  Autorità Esempio 3\nvalido\n  dal 2 dic 2026\n  al 1 mar 2027\nchiave pubblica\n  EC, 256 bit";
export const exercises = [
  {
    id: "firmata-e-chiusa", part: "Segui i passi", title: "Un atto, firmato e chiuso", minutes: 8, trains: ["8.2.2c", "8.3.3", "8.3.1"],
    fresh: "La teoria spiega la firma in una lezione e la chiave di sessione in un'altra. Qui servono insieme, e bisogna decidere che cosa viene prima.",
    open: `Il notaio Ferri manda all'archivio un atto da **40 MB**. Deve poterlo leggere **solo l'archivio**, e l'archivio deve poter dimostrare che **viene da Ferri**. Ognuno conosce già la chiave pubblica dell'altro, e di segreti in comune non ne hanno.`,
    ask: `Metti in fila i passi, fino a quando l'archivio ha l'atto controllato. Uno non va fatto.`,
    work: {
      type: "order", view: Parcel,
      steps: [
        { id: "impronta", text: "Ferri calcola l'impronta SHA-256 dell'atto." },
        { id: "firma", text: "Ferri firma l'impronta con la propria chiave privata.", needs: { impronta: "Non c'è ancora niente di corto da firmare." } },
        { id: "cassa", text: "Ferri inventa una chiave di sessione, e con AES chiude insieme atto e firma.", needs: { firma: "Nella cassa manca la firma: l'archivio non potrebbe dimostrare di chi è l'atto." } },
        { id: "scatola", text: "Ferri cifra la chiave di sessione con la chiave pubblica dell'archivio.", needs: { cassa: "La chiave di sessione non è ancora stata inventata." } },
        { id: "spedisce", text: "Partono la cassa e la scatoletta.", needs: { scatola: "Senza la scatoletta l'archivio non avrebbe modo di aprire la cassa." } },
        { id: "apre", text: "L'archivio apre la scatoletta con la propria chiave privata.", needs: { spedisce: "All'archivio non è ancora arrivato niente." } },
        { id: "legge", text: "Apre la cassa, e controlla la firma con la chiave pubblica di Ferri.", needs: { apre: "La cassa è chiusa con una chiave che l'archivio ancora non ha." } },
        { id: "intero", text: "Ferri cifra tutto l'atto con la chiave pubblica dell'archivio.", extra: "Quaranta megabyte di RSA: lentissimo, e non serve. La chiave pubblica chiude solo quella di sessione." },
      ],
    },
    path: [
      { from: "8.3.3", quote: "Bob non firma m, firma la sua impronta", text: "Non si firma il documento, si firma la sua impronta." },
      { from: "8.2.2c", quote: "La cifra con la chiave pubblica di Bob, con RSA", text: "La chiave di sessione si cifra con la pubblica di chi riceve. Il resto lo fa AES." },
      { from: "case", text: "Due richieste: solo l'archivio legge, e la firma dimostra Ferri. Quali passi servono all'una, e quali all'altra?" },
      { from: "so", text: "Fai prima tutta la firma, poi tutta la busta. L'archivio disfa le cose nell'ordine contrario." },
    ],
    solution: { text: `Sono i quattro attrezzi del capitolo in una spedizione sola: **impronta, firma, chiave simmetrica, chiave pubblica**. Le operazioni lente toccano solo pochi byte, i 32 dell'impronta e quelli della chiave.

La posta sicura funziona così. E si riconosce anche l'ordine: chi riceve apre dall'esterno verso l'interno.` },
    traps: [
      { try: ["impronta", "firma", "scatola", "cassa", "spedisce", "apre", "legge"], shown: "«Prima preparo la scatoletta con la chiave.»", say: "Quale chiave? Nasce nel passo della cassa." },
      { try: ["impronta", "cassa", "firma", "scatola", "spedisce", "apre", "legge"], shown: "«Chiudo subito, poi firmo.»", say: "Si può anche firmare dopo, ma non è quello che c'è scritto qui: nella cassa vanno chiusi insieme l'atto e la firma." },
    ],
    twin: {
      open: "Adesso l'archivio pubblica **l'elenco degli atti del mese**: lo possono leggere tutti, ma nessuno deve poterlo cambiare senza farsi scoprire.",
      ask: "Metti in fila quello che serve, fino al controllo di un cittadino. Due passi non servono.",
      work: {
        type: "order",
        steps: [
          { id: "h", text: "L'archivio calcola l'impronta dell'elenco." },
          { id: "f", text: "L'archivio firma l'impronta con la propria chiave privata.", needs: { h: "L'impronta da firmare non è ancora stata calcolata." } },
          { id: "p", text: "L'archivio pubblica l'elenco, in chiaro, insieme alla firma.", needs: { f: "Senza la firma nessuno potrebbe controllare." } },
          { id: "c", text: "Un cittadino scarica tutto e ricalcola l'impronta dell'elenco.", needs: { p: "Non c'è ancora niente da scaricare." } },
          { id: "v", text: "Il cittadino la confronta con quella nella firma, aperta con la chiave pubblica dell'archivio.", needs: { c: "Gli manca la sua impronta, quella da confrontare." } },
          { id: "k", text: "L'archivio inventa una chiave di sessione, e cifra l'elenco.", extra: "L'elenco è pubblico: non c'è niente da nascondere." },
          { id: "s", text: "L'archivio consegna al cittadino un segreto per controllare.", extra: "Per una firma basta la chiave pubblica. Con un segreto in mano, il cittadino potrebbe anche falsificare." },
        ],
      },
      solution: "Tolta la riservatezza spariscono la cassa e la scatoletta. Resta la firma, che da sola garantisce chi ha scritto e che nessuno ha toccato.",
    },
  },
  {
    id: "stretta-di-oggi", part: "Segui i passi", title: "La stretta di mano di oggi", minutes: 8, trains: ["8.6.2d", "8.2.2e", "8.6.1", "8.6.2"],
    fresh: "La teoria elenca i sei passi di TLS 1.2, e di TLS 1.3 racconta solo le differenze. L'ordine di TLS 1.3 va ricostruito.",
    open: `Il server dello studio accetta solo **TLS 1.3**. Una cliente ci si collega per la prima volta dal telefono, e la connessione TCP è già aperta. Nei sei passi del libro il segreto viaggiava cifrato con RSA: qui no.`,
    ask: `Metti in fila i passi, fino alla prima richiesta. Due sono rimasti dalla versione vecchia, o non sono mai esistiti.`,
    work: {
      type: "order", view: Shake,
      steps: [
        { id: "saluto", text: "Il telefono manda l'elenco degli algoritmi, un nonce, e la sua metà di Diffie-Hellman." },
        { id: "chiaveS", text: "Il server calcola il segreto comune, e ne ricava le chiavi.", needs: { saluto: "Gli manca la metà del telefono." } },
        { id: "risposta", text: "Il server manda la sua metà, poi certificato, firma e HMAC, già cifrati.", needs: { chiaveS: "Cifrati con che cosa? Le chiavi non le ha ancora calcolate." } },
        { id: "chiaveC", text: "Il telefono calcola lo stesso segreto, e ricava le stesse chiavi.", needs: { risposta: "Gli manca la metà del server." } },
        { id: "controlla", text: "Il telefono controlla il certificato e la firma.", needs: { chiaveC: "Il certificato è arrivato cifrato: senza le chiavi non lo legge." } },
        { id: "richiesta", text: "Il telefono manda il proprio HMAC e la prima richiesta, cifrati.", needs: { controlla: "Non sa ancora con chi sta parlando: potrebbe essere Trudy." } },
        { id: "pms", text: "Il telefono inventa un Pre-Master Secret, e lo cifra con la chiave pubblica del server.", extra: "Era il passo 3 del libro. In TLS 1.3 il segreto non viaggia più, nemmeno cifrato." },
        { id: "privata", text: "Il server manda al telefono la propria chiave privata, chiusa bene.", extra: "La chiave privata non si manda mai a nessuno. Il server la usa per firmare." },
      ],
    },
    path: [
      { from: "8.6.2d", quote: "insieme all'elenco manda già la sua metà di un [Diffie-Hellman](#8.2.2e)", text: "In TLS 1.3 il client manda subito, con l'elenco, la sua metà di Diffie-Hellman." },
      { from: "8.6.2d", quote: "è cifrato, come tutto quello che segue la prima risposta", text: "Il certificato è cifrato, come tutto quello che segue la prima risposta." },
      { from: "case", text: "Segui le due metà. In che momento il server le ha tutte e due? E il telefono?" },
      { from: "so", text: "Appena uno ha le due metà può calcolare le chiavi. Prima di quel momento non può né cifrare né leggere niente di cifrato." },
    ],
    solution: { text: `Il server ha le chiavi **prima** del telefono: gli arriva la metà che manca con il primissimo messaggio. Per questo può già cifrare la sua risposta, e si risparmia un viaggio.

La firma chiude il buco di Diffie-Hellman. Da solo quello scambio non dice con chi si sta parlando. Il certificato dice di chi è la chiave, e la firma dimostra che dall'altra parte c'è chi ce l'ha.` },
    traps: [
      { try: ["saluto", "risposta", "chiaveS", "chiaveC", "controlla", "richiesta"], shown: "«Prima risponde, poi fa i conti.»", say: "La sua metà potrebbe mandarla. Il certificato però parte già cifrato, e per quello servono le chiavi." },
      { try: ["saluto", "chiaveS", "risposta", "controlla", "chiaveC", "richiesta"], shown: "«Prima controlla chi è, poi pensa alle chiavi.»", say: "Con TLS 1.2 andava così. Qui il certificato è dentro una busta, e la busta si apre con le chiavi." },
    ],
  },
  {
    id: "programma-che-cifra", part: "Correggi", title: "Il programma che cifra gli atti", minutes: 8, trains: ["8.2", "8.2.1i", "8.2.1h", "8.2.1g", "8.3"],
    fresh: "La teoria dà le regole una per volta. Qui sono dentro un programma vero, accanto a un commento sicuro di sé.",
    open: `Lo stagista di Nadia ha scritto il programma che ogni notte cifra i file dello studio e li manda in un archivio esterno. Accanto al codice ha spiegato le sue scelte. Alcune sono buone, anche se **sembrano sbagliate**. Altre sembrano buone.`,
    ask: `Segna le spiegazioni che non reggono, e scegli quella giusta.`,
    work: {
      type: "spot", by: "Note al programma, versione dello stagista",
      parts: [
        { code: "createCipheriv(\n  \"aes-128-cbc\",\n  chiave, iv)", text: "AES in CBC: ogni blocco si mescola con quello cifrato prima.", say: "Due blocchi uguali dello stesso file danno risultati diversi." },
        { code: "const iv =\n  Buffer.alloc(16, 0)", text: "L'IV è fatto di zeri per tutti i file: **tanto non è un segreto**.", wrong: true, say: "Non è un segreto, ma deve cambiare.", fix: { answer: 2, options: [["L'IV va tenuto segreto come la chiave", "Può stare in chiaro accanto al file: senza la chiave non serve a niente."], ["L'IV si può togliere", "In CBC il primo blocco deve mescolarsi con qualcosa."], ["L'IV va estratto a caso, nuovo per ogni file", "Altrimenti due file che cominciano uguali restano uguali anche cifrati, e si vede."]] } },
        { text: "La chiave ha 128 bit: **con abbastanza computer, in qualche anno si trova**.", wrong: true, say: "Non con la forza bruta.", fix: { answer: 0, options: [["Provarle tutte è fuori portata per chiunque", "Con la macchina che rompe DES in un secondo ci vorrebbero 149 mila miliardi di anni."], ["Si trova, ma solo se si conosce l'algoritmo", "L'algoritmo lo conoscono tutti, ed è previsto così."], ["Si trova in un secondo, come DES", "DES aveva 56 bit: ogni bit in più raddoppia il lavoro."]] } },
        { text: "Il codice è in un repository che vedono anche i fornitori. Va bene così: la chiave non c'è.", say: "Il segreto è la chiave, non il programma." },
        { text: "Se qualcuno tocca un file nell'archivio, **ce ne accorgiamo subito: non si decifra più**.", wrong: true, say: "CBC nasconde, e basta.", fix: { answer: 1, options: [["Ce ne accorgiamo solo se cambia la lunghezza", "Un byte cambiato lascia la lunghezza com'era."], ["Può uscire un testo sbagliato, senza nessun avviso", "Serve un controllo a parte, come un HMAC, o un modo come GCM che lo comprende."], ["Non può succedere: senza la chiave nessuno può scrivere", "Leggere no. Cambiare dei byte sì."]] } },
        { text: "L'IV lo salviamo in chiaro, all'inizio del file cifrato.", say: "Chi decifra ne ha bisogno, e Trudy non se ne fa niente." },
      ],
    },
    path: [
      { from: "8.2.1i", quote: "**L'IV in chiaro non aiuta Trudy**, perché le manca la chiave", text: "L'IV in chiaro non aiuta Trudy, perché le manca la chiave." },
      { from: "8.3", quote: "chi non può leggere può ancora modificare", text: "Cifrare non basta: chi non può leggere può ancora modificare." },
      { from: "case", text: "Immagina due atti che cominciano con le stesse tre righe. Che cosa vede chi guarda l'archivio?" },
      { from: "so", text: "Per ogni nota chiediti che cosa succede il giorno in cui l'archivio finisce in mano a Trudy: può leggere? Può riconoscere? Può cambiare?" },
    ],
    solution: { text: `Le due note che sembrano imprudenti, codice visibile e IV in chiaro, vanno bene: nessuna delle due contiene la chiave. Le tre sbagliate confondono **segreto**, **imprevedibile** e **intatto**, che sono tre cose diverse.

La correzione più semplice è una parola: \`aes-128-gcm\`. Nasconde, e si accorge delle modifiche. L'IV però deve cambiare anche lì, ogni volta.` },
    traps: [
      { try: { on: { 5: true } }, shown: "Segnato l'ultimo punto: «l'IV in chiaro è una falla».", say: "È il posto giusto. Il problema dell'IV di questo programma è un altro: è sempre lo stesso." },
      { try: { on: { 1: true, 2: true, 4: true }, fix: { 1: 0, 2: 0, 4: 1 } }, shown: "«L'IV va tenuto segreto.»", say: "Tenerlo segreto non servirebbe a niente, se resta uguale per tutti i file." },
    ],
    twin: {
      open: "Lo stesso stagista ha cifrato una **colonna del database**, lo stato civile dei clienti: celibe, nubile, coniugato, vedovo.",
      ask: "Che cosa non regge?",
      work: {
        type: "spot", by: "Note alla tabella",
        parts: [
          { code: "createCipheriv(\n  \"aes-256-ecb\",\n  chiave, null)", text: "Stesso valore, stesso testo cifrato: così posso ancora cercare tutti i coniugati.", say: "Vero. È comodo, e ha un prezzo." },
          { text: "Chi ruba la tabella vede solo byte a caso: **non ne ricava niente**.", wrong: true, say: "Ricava parecchio.", fix: { answer: 1, options: [["Ricava la chiave", "Con 256 bit no."], ["Vede quali clienti hanno lo stesso valore, e quanti sono", "I gruppi sono quattro. Dalla grandezza si indovina quale sia quale."], ["Ricava i nomi dei clienti", "Dalla colonna dello stato civile no."]] } },
          { text: "Con una chiave ancora più lunga **il problema sparirebbe**.", wrong: true, say: "La chiave non c'entra.", fix: { answer: 0, options: [["Serve qualcosa di casuale, diverso per ogni riga", "Così due «coniugato» diventano due testi diversi. In cambio, cercare diventa più scomodo."], ["Serve un algoritmo più nuovo", "Qualunque algoritmo, usato così, dà lo stesso risultato per lo stesso valore."], ["Serve tenere segreto l'algoritmo", "Le ripetizioni si vedrebbero lo stesso."]] } },
          { text: "Cifrare di nuovo la tabella con un IV per riga la fa crescere: ogni riga si porta dietro il suo.", say: "È il prezzo: sedici byte a riga." },
        ],
      },
      solution: "È il cifrario monoalfabetico, con quattro lettere invece di ventisei e AES al posto della tabella. Le frequenze attraversano la cifratura anche qui.",
    },
  },
  {
    id: "certificato-letto-male", part: "Correggi", title: "Il certificato, letto in fretta", minutes: 7, trains: ["8.3.3c", "8.3.3b"],
    fresh: "La teoria spiega i campi con un certificato d'esempio. Qui il certificato è un altro, e chi lo legge gli fa promettere troppo.",
    open: `Lo studio ha appena messo online il sito. Lo stagista stampa il certificato e lo spiega al notaio, che vuole sapere **che cosa garantisce** ai clienti.`,
    ask: `Segna le spiegazioni sbagliate, e scegli quella giusta.`,
    work: {
      type: "spot", by: "Spiegazione al notaio",
      parts: [
        { code: CERT, text: "Dopo il primo marzo il browser avvisa chi apre il sito, anche se non è cambiato niente.", say: "Fuori dalle date, un certificato non vale." },
        { text: "Va bene anche per **posta.studioferri.example**: il dominio è lo stesso.", wrong: true, say: "Il browser confronta il nome.", fix: { answer: 0, options: [["No: quel nome sul certificato non c'è", "Va aggiunto, oppure serve un altro certificato."], ["Sì, ma solo per la posta e non per il web", "TLS è lo stesso, e il controllo del nome pure."], ["Sì, se il server è la stessa macchina", "Conta il nome aperto dal cliente, non la macchina."]] } },
        { text: "L'emittente ha firmato il certificato con la sua chiave privata. Per controllare basta la sua pubblica.", say: "È una firma come le altre." },
        { text: "Il lucchetto dimostra ai clienti che **dietro c'è un vero notaio**.", wrong: true, say: "L'autorità ha controllato molto meno.", fix: { answer: 1, options: [["Dimostra che il sito è onesto", "Nessuno ha guardato che cosa c'è nel sito."], ["Dimostra che stanno parlando proprio con studioferri.example", "Chi ha chiesto il certificato comanda quel dominio. Chi sia, è un'altra domanda."], ["Dimostra che il server non ha virus", "Un certificato parla di un nome e di una chiave, non di che cosa gira sulla macchina."]] } },
        { text: "Il browser si fida della radice **perché gliela manda il nostro server**.", wrong: true, say: "Così ci si potrebbe garantire da soli.", fix: { answer: 2, options: [["Se ne fida perché la chiede all'emittente", "Non chiama nessuno: ha già tutto quello che gli serve."], ["Se ne fida perché costa cara", "Molti certificati sono gratis, e valgono uguale."], ["Se ne fida perché era già nel dispositivo", "Browser e sistemi operativi arrivano con un elenco di radici. Il server manda gli anelli fino a lì."]] } },
        { text: "Chiunque può scaricare questo certificato. Non è un problema: la chiave privata non c'è.", say: "Il certificato è pubblico per natura." },
      ],
    },
    path: [
      { from: "8.3.3c", quote: "Il certificato quindi non dice che il sito sia onesto", text: "L'autorità verifica di solito una cosa sola: che tu comandi quel dominio." },
      { from: "8.3.3c", quote: "**era già nel computer**", text: "Della radice ci si fida perché era già nel computer." },
      { from: "case", text: "Sul foglio ci sono un nome, un emittente, due date e una chiave. Tutto il resto lo aggiunge chi spiega." },
      { from: "so", text: "Per ogni promessa chiediti: chi l'avrebbe controllata, e in quale riga sta scritta?" },
    ],
    solution: { text: `Un certificato dice una frase sola: **«questa chiave è di questo nome, fino a questa data»**, e la firma qualcuno di cui il browser si fida già. Chi sia il proprietario del nome, e se sia una brava persona, non c'è scritto.

Al notaio conviene dire: il certificato impedisce che un altro si metta al posto del vostro sito. Non impedisce che ne apra uno con un nome simile.` },
    traps: [
      { try: { on: { 5: true } }, shown: "Segnato l'ultimo punto: «il certificato va protetto».", say: "Il server lo consegna a ogni visitatore. Da proteggere è la chiave privata, che lì dentro non c'è." },
      { try: { on: { 1: true, 3: true, 4: true }, fix: { 1: 2, 3: 1, 4: 2 } }, shown: "«Vale, se il server è la stessa macchina.»", say: "Il browser non sa su quale macchina sta il sito. Confronta il nome che ha aperto con quello scritto." },
    ],
    twin: {
      open: "Tre mesi dopo è ora di **rinnovare**. Lo stagista spiega che cosa succederà.",
      ask: "Che cosa non regge?",
      work: {
        type: "spot", by: "Promemoria per il rinnovo",
        parts: [
          { text: "Conviene farlo fare a un programma: fra pochi anni la durata massima sarà di 47 giorni.", say: "A mano, prima o poi ci si dimentica." },
          { text: "All'autorità mandiamo **la nostra chiave privata**, così può firmare il certificato.", wrong: true, say: "La privata non esce mai.", fix: { answer: 1, options: [["Le mandiamo tutte e due le chiavi", "Peggio: chi ha la privata può fingersi il sito."], ["Le mandiamo quella pubblica: lei firma con la sua privata", "Nel certificato entra la nostra pubblica, e la firma è dell'autorità."], ["Non le mandiamo niente: ce lo firmiamo da soli", "Nessun browser lo riconoscerebbe."]] } },
          { text: "Se il certificato scade, **da quel momento il traffico passa in chiaro**.", wrong: true, say: "Non è quello che succede.", fix: { answer: 0, options: [["Il browser si ferma e avvisa: i clienti non entrano", "La matematica funzionerebbe ancora. È la garanzia sul nome che è scaduta."], ["Non succede niente, finché la chiave è la stessa", "Le date fanno parte dei controlli."], ["Il traffico resta cifrato, ma con una chiave più corta", "La data non ha niente a che fare con la lunghezza delle chiavi."]] } },
          { text: "Il server deve mandare anche il certificato intermedio, altrimenti per qualcuno la catena si interrompe.", say: "La radice il cliente ce l'ha. L'anello in mezzo no." },
        ],
      },
      solution: "La chiave privata nasce sul server e lì resta. Se una procedura chiede di spedirla a qualcuno, è sbagliata la procedura.",
    },
  },
  {
    id: "protocollo-di-casa", part: "Correggi", title: "Un protocollo fatto in casa", minutes: 9, trains: ["8.6.1b", "8.6.1c", "8.6.2b", "8.6.2c"],
    fresh: "La teoria mostra perché ogni pezzo di TLS è lì. Qui qualcuno ne ha tolti tre, convinto di semplificare, e bisogna trovare la porta che ha aperto.",
    open: `Anni fa un consulente ha scritto un protocollo suo, per collegare lo studio Ferri con la sede di Trento. Le due sedi hanno un segreto in comune, e si mandano ordini per l'archivio: *deposita, copia, cancella*. Nadia trova la descrizione, e la confronta con quello che sa di TLS.`,
    ask: `Quali scelte aprono una porta a Trudy? Correggile.`,
    work: {
      type: "spot", by: "Collegamento Ferri-Trento, descrizione",
      parts: [
        { text: "Ogni ordine è un record: prima si calcola l'HMAC, poi si cifrano insieme ordine e HMAC.", say: "Come nel capitolo: ogni pezzo si controlla da solo, appena arriva." },
        { text: "Le due sedi cifrano e calcolano l'HMAC con **le stesse chiavi nei due versi**.", wrong: true, say: "Un messaggio può tornare al mittente.", fix: { answer: 2, options: [["Trudy può leggere gli ordini", "Le chiavi restano segrete. Il guaio è un altro."], ["Trudy può scrivere ordini nuovi", "Per farlo le serve la chiave dell'HMAC."], ["Trudy può rispedire a Ferri un ordine scritto da Ferri: servono chiavi diverse per ogni verso", "Risulterebbe autentico, come se venisse da Trento."]] } },
        { text: "Accanto a ogni record scriviamo il suo numero, **in chiaro e fuori dall'HMAC**, così Trento li rimette in ordine.", wrong: true, say: "Lo riscrive chiunque.", fix: { answer: 0, options: [["Il numero deve entrare nel conto dell'HMAC", "Trudy può scambiare due ordini e ritoccare i numeri. Solo con la chiave potrebbe rifare l'HMAC."], ["Il numero non serve: ci pensa TCP", "Anche quelli di TCP sono in chiaro, e si possono riscrivere."], ["Il numero va tenuto segreto", "Trento sa già quale aspettarsi: non è un segreto, è un controllo."]] } },
        { text: "A ogni collegamento le due sedi si scambiano due numeri a caso, e da quelli e dal segreto ricavano le chiavi del giorno.", say: "La registrazione di ieri oggi non vale." },
        { text: "Quando la connessione TCP si chiude, **vuol dire che gli ordini sono finiti**.", wrong: true, say: "Un FIN lo scrive chiunque.", fix: { answer: 1, options: [["Conviene non chiudere mai", "Prima o poi cade, e si torna alla stessa domanda."], ["Serve un ultimo record che dica «fine», protetto dall'HMAC", "Se la connessione si chiude e quel record non è arrivato, qualcuno ha tagliato."], ["Serve un FIN cifrato", "Il FIN è di TCP, che non sa niente di chiavi."]] } },
        { text: "Per cifrare si usa una chiave, per l'HMAC un'altra. Tutte e due vengono dallo stesso segreto.", say: "Una chiave, un mestiere." },
      ],
    },
    path: [
      { from: "8.6.1b", quote: "Trudy potrebbe prendere un messaggio di Bob e rispedirlo **a Bob**", text: "Con la stessa chiave nei due versi, Trudy può rispedire a Bob un messaggio di Bob." },
      { from: "8.6.2c", quote: "un FIN viaggia in chiaro, senza HMAC e senza firma", text: "Un FIN viaggia in chiaro, senza HMAC e senza firma." },
      { from: "case", text: "Trudy non può leggere né scrivere record. Può però ripeterli, spostarli, rimandarli indietro, e smettere di consegnarli." },
      { from: "so", text: "Prova ognuna di queste mosse contro ogni riga. Quale controllo se ne accorge? Se nessuno, hai trovato una porta." },
    ],
    solution: { text: `Ogni record, preso da solo, è a prova di Trudy. Le porte sono tutte **fra** un record e l'altro: da che parte va, in che ordine, se ce ne sono ancora.

Il consulente non era uno sprovveduto. Aveva tolto tre cose di cui non vedeva lo scopo, e che nei suoi collaudi non servivano mai, perché nei collaudi Trudy non c'è. È il motivo per cui si usa TLS invece di scriverne uno.` },
    traps: [
      { try: { on: { 3: true } }, shown: "Segnato il quarto punto: «i numeri a caso li vede anche Trudy».", say: "Li vede, ma le manca il segreto. E siccome domani saranno diversi, la registrazione di oggi non le serve." },
      { try: { on: { 1: true, 2: true, 4: true }, fix: { 1: 2, 2: 1, 4: 1 } }, shown: "«Ci pensa già TCP.»", say: "TCP rimette in ordine quello che la rete mescola per caso. Trudy i suoi numeri li corregge." },
    ],
  },
];
