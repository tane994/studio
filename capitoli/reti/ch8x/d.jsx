// Difendi: una firma sopra un'impronta debole, e la domanda su HTTPS
export const exercises = [
  {
    id: "firma-su-md5", part: "Difendi", title: "La firma è forte, l'impronta no", minutes: 9, trains: ["8.3.1", "8.3.3"],
    fresh: "La teoria dice che MD5 è rotto, e in un'altra lezione che si firma l'impronta. Nessuna delle due dice che cosa succede quando le due cose si incontrano.",
    open: `Il vecchio programma dello studio firma i contratti così: calcola l'**MD5** del documento, e lo firma con **RSA da 2.048 bit**. Il fornitore scrive a Nadia: «MD5 è vecchio, è vero. Ma la firma è RSA, e quella **non la rompe nessuno**. Potete stare tranquilli».`,
    ask: `Spiega a Nadia come potrebbe fare Trudy a ottenere un contratto firmato da Ferri che Ferri non ha mai visto, senza toccare RSA.`,
    work: {
      type: "why",
      model: "Ferri non firma il contratto, firma la sua impronta. Quindi la firma vale per qualunque documento con quella stessa impronta. Con MD5 si sanno costruire due documenti diversi con l'impronta uguale. Trudy ne prepara due: un contratto normale, e uno che le conviene. Porta a Ferri quello normale, che lui legge e firma. Poi prende la firma e la attacca all'altro. Chi controlla ricalcola l'MD5, lo confronta con quello nella firma, e torna tutto. RSA non è stato rotto: ha firmato benissimo un'impronta che andava bene per due documenti. Il rimedio è cambiare l'impronta, con SHA-256, e si può tenere la stessa chiave.",
      points: [
        { say: "Si firma l'impronta, non il documento.", from: "8.3.3" },
        { say: "Con MD5 si sanno costruire due documenti diversi con la stessa impronta.", from: "8.3.1" },
        { say: "Trudy fa firmare quello innocuo, e attacca la stessa firma all'altro.", from: "8.3.3" },
        { say: "Il controllo torna, senza che nessuno abbia rotto RSA.", from: "8.3.3" },
        { say: "Il rimedio è cambiare la funzione hash, per esempio con SHA-256.", from: "8.3.1", bonus: true },
      ],
    },
    path: [
      { from: "8.3.3", quote: "siccome nessuno sa trovare un altro documento con la stessa impronta, firmare l'una vale come firmare l'altro", text: "Firmare l'impronta vale come firmare il documento, siccome nessuno sa trovarne un altro con la stessa impronta." },
      { from: "8.3.1", quote: "per entrambi si sanno costruire due messaggi con la stessa impronta", text: "Per MD5 e SHA-1 si sanno costruire due messaggi con la stessa impronta." },
      { from: "case", text: "Rileggi la prima frase: su quale condizione si regge? E con MD5 quella condizione vale ancora?" },
      { from: "so", text: "Metti Trudy davanti a due contratti con la stessa impronta. Quale mostra a Ferri? E che cosa fa dopo, con la firma?" },
    ],
  },
  {
    id: "domanda-su-https", part: "Difendi", title: "La S di https", minutes: 12, trains: ["8.6", "8.6.1", "8.3.3c", "8.6.2", "8.6.1d", "8.6.2d"],
    fresh: "La teoria monta TLS un pezzo alla volta. Qui bisogna raccontarlo tutto in due minuti, e dire anche dove smette di proteggere.",
    open: `Sei a un colloquio. «Apro il sito della mia banca dalla **Wi-Fi di un aeroporto**. Come fa il browser a sapere che sta parlando con la banca, e perché chi gestisce quella rete non può leggere né cambiare niente? E poi: **c'è qualcosa da cui HTTPS non mi protegge?**»`,
    ask: `Rispondi come se parlassi. Per ogni pezzo di' a che cosa serve, non solo come si chiama.`,
    work: {
      type: "why",
      model: "All'inizio il server manda un certificato: dice che una certa chiave pubblica è di quel nome, ed è firmato da un'autorità. Il browser controlla la firma risalendo fino a una radice che ha già, poi il nome e le date. Il certificato però è pubblico, quindi non basta: il server deve dimostrare di avere la chiave privata, firmando la stretta di mano. Intanto i due si accordano su un segreto, con Diffie-Hellman, e da lì ricavano le chiavi simmetriche. Alla fine della stretta di mano ognuno manda un controllo su tutti i messaggi scambiati, così chi avesse ritoccato l'elenco degli algoritmi viene scoperto. Da quel momento i dati viaggiano in record cifrati, che chi gestisce la rete non può leggere, e controllati, con un numero di sequenza, quindi non può nemmeno cambiarli, ripeterli o spostarli. Che cosa resta fuori: si vede con quale sito parlo, quando, e quanti dati passano. E il certificato garantisce il nome, non l'onestà: se finisco su un indirizzo che somiglia a quello della banca, ho una connessione sicura con un truffatore.",
      points: [
        { say: "Il certificato lega una chiave pubblica a un nome, ed è firmato da un'autorità che il browser conosce già.", from: "8.3.3c" },
        { say: "Avere il certificato non basta: il server deve dimostrare di avere la chiave privata.", from: "8.6.1" },
        { say: "Dalla stretta di mano esce un segreto comune, e da lì le chiavi simmetriche per i dati.", from: "8.6.1" },
        { say: "La cifratura impedisce di leggere, l'HMAC con il numero di sequenza impedisce di cambiare, spostare o ripetere.", from: "8.6.1c" },
        { say: "Restano visibili il sito, i tempi e le quantità.", from: "8.6.1d" },
        { say: "Il lucchetto non dice che il sito è onesto: un indirizzo simile può averne uno valido.", from: "8.3.3c" },
        { say: "Diffie-Hellman dà anche la forward secrecy: una chiave rubata domani non apre il traffico di oggi.", from: "8.6.2d", bonus: true },
        { say: "Il controllo finale della stretta di mano scopre chi ha ritoccato l'elenco degli algoritmi.", from: "8.6.2", bonus: true },
      ],
    },
    path: [
      { from: "8.6", quote: "gli aggiunge riservatezza, integrità dei dati e autenticazione di chi sta agli estremi", text: "TLS aggiunge a TCP riservatezza, integrità dei dati e autenticazione di chi sta agli estremi." },
      { from: "8.6.1", quote: "Il certificato di Alice è pubblico: lo può mandare anche Trudy", text: "Il certificato è pubblico: lo può mandare anche Trudy. La prova vera è un'altra." },
      { from: "case", text: "La domanda ne contiene tre: chi c'è dall'altra parte, perché nessuno legge né cambia, che cosa resta scoperto. Rispondi in quest'ordine." },
      { from: "so", text: "Per l'ultima mettiti al posto di chi gestisce la rete: che cosa vede comunque? Poi al posto di un truffatore: come si procura un lucchetto anche lui?" },
    ],
  },
];
