// Difendi: i perché. Due o tre frasi, come a un collega
export const exercises = [
  {
    id: "lista-in-colonna", part: "Difendi le scelte", title: "Le camere in una colonna", minutes: 7, trains: ["ripetere", "esterna"],
    fresh: "La teoria mette in una colonna sola un indirizzo. Qui ci finisce un elenco di chiavi, e oltre a cercare male si perdono il join e il controllo del database.",
    open: `Un collega sta aggiungendo le prenotazioni al gestionale. Per non creare una tabella in più vuole tenere le camere in una colonna di \`guest\`: \`rooms = '12, 207'\`. «È comodo», dice, «sono due numeri e una virgola».`,
    ask: `Che cosa gli rispondi? Spiegagli che cosa smette di funzionare, e come faresti tu.`,
    work: {
      type: "why",
      model: "Il giorno che cerchiamo chi ha la 12, l'unica condizione possibile è «contiene 12», e insieme escono la 112 e la 120. E poi quel testo non è uguale a nessuna chiave: niente join con le camere, e se qualcuno scrive 999 il database non se ne accorge. Io farei una tabella `booking`, con una riga per ogni coppia ospite-camera.",
      points: [
        { say: "Cercare una camera diventa cercare dentro un testo, ed escono anche quelle che la contengono.", from: "ripetere" },
        { say: "Il join non si può più fare: un elenco non è uguale a nessuna chiave.", from: "esterna" },
        { say: "Al suo posto ci vuole una tabella, con una riga per ogni coppia ospite-camera.", from: "esterna" },
        { say: "La chiave esterna non può controllare che quelle camere esistano.", from: "esterna", bonus: true },
      ],
    },
    path: [
      { from: "ripetere", quote: "una colonna non deve contenere più informazioni insieme", text: "Una colonna non deve contenere più informazioni insieme: sembra comodo finché non te ne serve una sola." },
      { from: "case", text: "Prova a cercare chi ha la camera 12. Che condizione scrivi? E chi altro esce, se qualcuno ha la 112?" },
      { from: "esterna", quote: "Ognuna contiene un valore che in un'altra tabella è chiave primaria", text: "Una chiave esterna funziona perché contiene **un** valore, uguale a una chiave primaria dall'altra parte." },
      { from: "so", text: "`'12, 207'` a quale riga di `room` è uguale? E se a nessuna, che cosa non puoi più fare?" },
    ],
    solution: { scene: "dodici", title: "Chi ha la camera 12?", caption: "La stessa domanda alle due versioni. Cambia camera e guarda chi esce." },
  },
  {
    id: "codice-parlante", part: "Difendi le scelte", title: "Il codice che dice tutto", minutes: 7, trains: ["chiave", "ripetere"],
    fresh: "La teoria scarta nome, email e ticker. Qui la chiave è costruita apposta, è davvero unica, e il difetto è nascosto in quello che contiene.",
    open: `Il vecchio gestionale dell'hotel dà a ogni prenotazione un codice come \`204-20260312-BIANCHI\`: camera, data d'arrivo, cognome. È unico, si legge a colpo d'occhio, e la reception lo adora. È anche la chiave primaria di \`booking\`, e la tabella delle fatture lo usa per dire a quale prenotazione si riferisce.`,
    ask: `Ti chiedono se tenerlo così nel sistema nuovo. Che cosa rispondi, e perché?`,
    work: {
      type: "why",
      model: "Come chiave no. È unico, ma una chiave deve anche restare uguale per sempre, e questo codice cambia appena la signora sposta l'arrivo o passa a un'altra camera. Quel giorno la fattura punta a un codice che non esiste più. Userei un `booking_id` inventato, che non vuol dire niente, e il codice lo terrei in una colonna normale, per la reception.",
      points: [
        { say: "È unico, ma non basta: una chiave non deve cambiare mai.", from: "chiave" },
        { say: "Cambia appena cambia una delle cose di cui è fatto: la data, la camera, il cognome.", from: "chiave" },
        { say: "Il valore è copiato nelle fatture: se cambia, quelle puntano a qualcosa che non c'è più.", from: "chiave" },
        { say: "La chiave diventa un numero inventato, e il codice resta come colonna normale.", from: "chiave" },
        { say: "Camera e data stanno già nelle loro colonne: nel codice sono scritte una seconda volta.", from: "ripetere", bonus: true },
      ],
    },
    path: [
      { from: "chiave", quote: "Una chiave primaria è unica, e non cambia mai", text: "Una chiave primaria deve superare due prove: essere unica, e non cambiare mai." },
      { from: "case", text: "La prima la supera. Per la seconda, guarda di che cosa è fatto il codice: quali di quelle tre cose possono cambiare dopo la prenotazione?" },
      { from: "chiave", quote: "Quel valore è copiato in altre tabelle", text: "Il valore di una chiave è copiato nelle tabelle che puntano lì." },
      { from: "so", text: "La signora sposta l'arrivo al 13. Se il codice deve restare vero, cambia. E la fattura che lo contiene?" },
    ],
    solution: { scene: "codice", title: "La signora cambia idea", caption: "Cambia qualcosa nella prenotazione, con le due chiavi." },
  },
  {
    id: "cognome-copiato", part: "Difendi le scelte", title: "«È la stessa cosa»", minutes: 8, trains: ["ripetere"],
    fresh: "La teoria assolve il prezzo pagato. Qui qualcuno usa quell'argomento per difendere un doppione vero, e serve la regola che li distingue.",
    open: `In \`booking\`, accanto a \`guest_id\`, qualcuno ha aggiunto \`guest_lname\`, il cognome dell'ospite. Tu lo vuoi togliere. Un collega ti ferma: «Anche \`paid\` è un numero che sta già in \`room\`, sotto \`price\`, e quello lo teniamo. **È la stessa cosa.**»`,
    ask: `Ha ragione? Trova la differenza, e dilla in modo che valga anche per la prossima colonna.`,
    work: {
      type: "why",
      model: "No, e la prova è chiedersi che cosa succede quando l'originale cambia. Se domani la camera costa di più, quello che la signora ha pagato a marzo resta com'era: è un'altra informazione. Se la signora cambia cognome, invece, vogliamo che cambi dappertutto: `guest_lname` è una copia, e prima o poi qualcuno si dimentica di aggiornarla. Il cognome si trova con `guest_id`, quindi la colonna va via.",
      points: [
        { say: "La domanda da farsi: quando l'originale cambia, la copia deve cambiare con lui?", from: "ripetere" },
        { say: "`paid` no: dice quanto è stato pagato quel giorno, e resta fermo.", from: "ripetere" },
        { say: "`guest_lname` sì: è lo stesso cognome scritto due volte, e prima o poi i due non coincidono.", from: "ripetere" },
        { say: "Il cognome si raggiunge comunque, passando da `guest_id`.", from: "ripetere" },
        { say: "Se invece dovesse dire che nome c'è stampato su una fattura già emessa, sarebbe un'altra informazione, e resterebbe.", from: "ripetere", bonus: true },
      ],
    },
    path: [
      { from: "ripetere", quote: "Possono essere uguali per caso, ma cambiano per motivi diversi", text: "Due valori uguali possono essere due informazioni diverse. Si riconoscono da **perché cambiano**." },
      { from: "case", text: "Prova con il prezzo. Domani la 204 costa 150. Il `paid` di marzo deve cambiare?" },
      { from: "case", text: "Prova con il cognome. La signora Bianchi si sposa e prende il cognome Ferri. `guest_lname` nelle sue prenotazioni deve cambiare?" },
      { from: "so", text: "In un caso il valore deve restare fermo, nell'altro deve seguire. Uno dei due, quindi, è solo una copia." },
    ],
    solution: { scene: "segue", title: "Cambia l'originale, e guarda la copia", caption: "Con `guest_lname` basta un programma che si dimentica una riga." },
  },
  {
    id: "indice-in-prova", part: "Difendi le scelte", title: "Da me non lo usa", minutes: 8, trains: ["ottimizzatore"],
    fresh: "Nella teoria l'indice viene ignorato perché servono quasi tutte le righe. Qui ne serve una su duecento, e viene ignorato lo stesso: il motivo sta nel conto delle pagine.",
    open: `La pagina «Le tue prenotazioni» deve aprirsi subito, quindi hai messo un indice su \`guest_id\` di \`booking\`. Lo provi **sul tuo computer**, con 200 prenotazioni finte, che stanno in **tre pagine**. L'ospite che cerchi ne ha una sola. Scrivi \`EXPLAIN\` davanti alla query, e scopri che PostgreSQL legge tutta la tabella. L'indice c'è, e non lo usa.`,
    ask: `Un collega dice: «Gli serve una riga su duecento, e lo ignora. È inutile, toglilo prima di andare in produzione». In produzione le prenotazioni sono 100.000. Che cosa gli rispondi?`,
    work: {
      type: "why",
      model: "Se lo togliamo, in produzione la pagina diventa lenta. L'ottimizzatore confronta due costi, e a pesare sono le pagine da aprire, non le righe che tornano. Da me la tabella sono tre pagine: leggerle in fila costa meno di due salti, uno nell'indice e uno nella tabella, quindi ha scelto bene. In produzione le pagine sono più di mille e i salti restano due, e là l'indice lo userà. Per vederlo prima devo provare con tante righe quante ne ha la tabella vera.",
      points: [
        { say: "L'ottimizzatore confronta i costi delle due strade, e a pesare sono le pagine da aprire, non le righe che tornano.", from: "ottimizzatore" },
        { say: "Tre pagine in fila costano meno di due salti: sul tuo computer ha scelto bene.", from: "ottimizzatore" },
        { say: "In produzione leggere tutto costa centinaia di volte di più, e i salti restano due: là l'indice serve.", from: "ottimizzatore" },
        { say: "Una prova con poche righe non dice come andrà: serve una tabella grande come quella vera.", from: "ottimizzatore" },
        { say: "Nemmeno obbligarlo a usarlo ha senso: sul tuo computer farebbe più lavoro.", from: "ottimizzatore", bonus: true },
      ],
    },
    path: [
      { from: "ottimizzatore", quote: "sceglie la strada più conveniente", text: "L'ottimizzatore non prende l'indice ogni volta che c'è. Guarda quali strade ha, e sceglie quella che costa meno." },
      { from: "ottimizzatore", quote: "1 è leggere una pagina in fila, 4 saltare a una pagina qualsiasi", text: "Il costo si conta in pagine: 1 per una pagina letta in fila, 4 per un salto a una pagina qualsiasi." },
      { from: "case", text: "Sul tuo computer la tabella sta in tre pagine. Passando dall'indice i salti sono due: uno nell'indice, uno nella tabella. Fai i due conti." },
      { from: "so", text: "In produzione le righe sono cinquecento volte di più. Quale dei due conti cresce, e quale resta uguale?" },
    ],
    solution: { scene: "pagine", title: "Da quando conviene l'indice", caption: "Costi misurati su PostgreSQL 19, cercando una prenotazione sola in tabelle sempre più grandi. In quello di tutta la tabella c'è anche un po' di lavoro per guardare ogni riga: per questo tre pagine costano 5,5 e non 3." },
  },
];
