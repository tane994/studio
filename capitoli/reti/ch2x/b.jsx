// Correggi: due spiegazioni sicure di sé, dove non tutto regge
export const exercises = [
  {
    id: "curl-spiegato", part: "Correggi", title: "Te lo spiega un collega", minutes: 8, trains: ["2.1.4", "2.1.5", "2.2.1", "2.2.3", "2.2.4", "2.2.5b"],
    fresh: "La teoria smonta una richiesta e una risposta pulite. Qui c'è uno scambio intero, con un 304 e un cookie, e la spiegazione di qualcuno che ne sa abbastanza da convincere.",
    open: `Il telefono di una cliente ha già aperto la pagina ieri, e oggi la riapre. Davide ha registrato lo scambio con \`curl -v\` e lo spiega a una persona appena arrivata nel team. Parla con sicurezza, e per buona parte ha ragione.`,
    ask: `Segna i punti che non reggono. Per ognuno di' poi che cosa è vero.`,
    work: {
      type: "spot", by: "Davide, nella chat del team",
      parts: [
        { code: "* Connected to www.palco.example (203.0.113.9) port 80", text: "A questo punto il nome è già stato tradotto e la connessione TCP è aperta. Di HTTP non è ancora passato niente.", say: "Prima il DNS, poi TCP, poi il primo messaggio HTTP." },
        { code: "> GET /concerti/estate HTTP/1.1\n> Host: www.palco.example", text: "Queste due righe le capisce qualunque server web, anche scritto da un'altra azienda in un altro linguaggio: come sono fatte lo dice un documento pubblico.", say: "Sintassi e significato stanno nell'RFC. È quello che permette a programmi di aziende diverse di capirsi." },
        { code: "> Cookie: 1905", text: "Il cookie è il carrello: il browser lo tiene e lo rimanda ogni volta, così il server non deve salvare niente.", wrong: true, say: "Il browser tiene un numero. Quello che la cliente ha scelto sta nella riga 1905 del database di Palco.", fix: { answer: 1, options: [["È il carrello, ma cifrato, e solo il server lo sa aprire", "Nel messaggio c'è un numero di quattro cifre. Non c'è nessun carrello da aprire."], ["È un numero: il carrello sta nel database del sito", "Il numero serve a ritrovare la riga giusta. Se lo perdi, il carrello c'è ancora ma nessuno sa che è tuo."], ["È la password, che dimostra chi sei a ogni richiesta", "Quel numero l'ha creato il server, e può averlo anche chi non si è mai registrato."]] } },
        { text: "Il protocollo, da solo, non sa che questa cliente è la stessa di ieri. Anche se è la decima richiesta in un minuto.", say: "HTTP è senza memoria. Se il sito la riconosce, è per il numero nel cookie." },
        { code: "< HTTP/1.1 304 Not Modified", text: "La pagina era già sul telefono, quindi il server non è stato nemmeno contattato. Per questo è così veloce.", wrong: true, say: "Quella riga l'ha scritta il server. Un viaggio di andata e ritorno si è fatto.", fix: { answer: 2, options: [["Il server ha rimandato la pagina, uguale a prima", "Se avesse mandato la pagina, il codice sarebbe 200. Un 304 ha il corpo vuoto."], ["Ha risposto il DNS, che ricordava la pagina", "Il DNS ricorda indirizzi, non pagine."], ["Il server è stato contattato, e ha detto che la copia va ancora bene", "Si è risparmiata la trasmissione della pagina. L'attesa di un'andata e ritorno è rimasta."]] } },
        { text: "Dopo la riga vuota non arriva più niente. Non è un errore: la risposta è completa così.", say: "Il corpo di un 304 è vuoto, ed è il motivo per cui conviene." },
        { text: "E il cookie è al sicuro: TCP è affidabile, quindi quello che passa di lì non lo può leggere nessuno.", wrong: true, say: "Affidabile vuol dire che arriva tutto, intero e in ordine. Sulla porta 80 passa in chiaro.", fix: { answer: 0, options: [["Affidabile vuol dire che arriva tutto: per non farlo leggere serve TLS", "Sono due promesse diverse. Su questa connessione la seconda non l'ha fatta nessuno."], ["È vero solo se la rete è cablata", "Chi controlla un collegamento lungo la strada può leggere, con o senza cavo."], ["Per nasconderlo bastava usare UDP", "Nemmeno UDP cifra. Toglierebbe solo la garanzia che arrivi."]] } },
      ],
    },
    path: [
      { from: "2.2.4", quote: "I dati stanno nel database del sito. Nel browser c'è solo la chiave per ritrovarli", text: "I dati stanno nel database del sito. Nel browser c'è solo la chiave per ritrovarli." },
      { from: "2.2.5b", quote: "La domanda e la risposta hanno comunque attraversato la rete", text: "Una domanda «è cambiato?» e la sua risposta attraversano comunque la rete." },
      { from: "2.1.4", quote: "Né TCP né UDP cifrano", text: "Né TCP né UDP cifrano quello che trasportano." },
      { from: "so", text: "Rileggi ogni punto e chiediti chi ha scritto quella riga: il browser o il server? E che cosa promette davvero la parola che Davide sta usando?" },
    ],
    solution: { text: `Le tre frasi sbagliate sono vere a metà, ed è per questo che girano. Il cookie **serve** al carrello, ma non lo contiene. Il 304 **fa risparmiare**, ma i byte e non il viaggio. TCP **è affidabile**, ma affidabile e segreto sono due cose diverse.

Su una rete mobile con 200 ms di andata e ritorno, la seconda si sente: dieci file ricontrollati uno dopo l'altro sono due secondi di attesa senza scaricare quasi niente.` },
    traps: [
      { try: { on: { 3: true } }, shown: "Segnato il punto 4, «il protocollo non sa che è la stessa cliente»", say: "Sembra strano, ma regge: a saperlo è il sito, grazie al cookie. HTTP tratta ogni richiesta come la prima." },
      { try: { on: { 2: true, 4: true, 6: true }, fix: { 2: 1, 4: 0, 6: 0 } }, shown: "«Il server ha rimandato la pagina»", say: "Quello è un 200. Il 304 esiste proprio per non rimandarla." },
    ],
    twin: {
      open: "Lo stesso collega, il giorno dopo, su un'altra registrazione: il modulo con cui si chiede un rimborso.",
      ask: "Che cosa non regge?",
      work: {
        type: "spot", by: "Davide",
        parts: [
          { code: "> POST /rimborsi HTTP/1.1", text: "Quello che la cliente ha scritto nel modulo viaggia nel corpo del messaggio, dopo la riga vuota.", say: "Con POST i dati stanno nel corpo." },
          { code: "< HTTP/1.1 301 Moved Permanently\n< Location: /assistenza/rimborsi", text: "301: la pagina non esiste più, la cliente si ferma qui.", wrong: true, say: "Il nuovo indirizzo è scritto lì sotto, e il browser ci va da solo.", fix: { answer: 0, options: [["L'oggetto si è spostato, e il browser va da solo al nuovo indirizzo", "Lo legge nella riga `Location`."], ["Il server non ha capito la richiesta", "Quello sarebbe un 400."], ["La copia in cache va ancora bene", "Quello sarebbe un 304."]] } },
          { text: "La richiesta può andare a una qualunque delle nostre tre macchine: HTTP non pretende che sia sempre la stessa.", say: "Il protocollo non ha memoria, quindi per lui una macchina vale l'altra." },
          { text: "Se per strada si perde un pacchetto se ne occupa HTTP, che chiede di nuovo il pezzo mancante.", wrong: true, say: "HTTP non se ne accorge nemmeno: ci pensa TCP, sotto.", fix: { answer: 1, options: [["Se ne occupa il router che l'ha perso", "Il router inoltra o scarta. Non ricorda che cosa è passato."], ["Se ne occupa TCP: HTTP riceve tutto intero", "È il vantaggio di una rete divisa in livelli."], ["Nessuno: la pagina arriva con un buco", "Così sarebbe con UDP. HTTP/1.1 usa TCP."]] } },
        ],
      },
      solution: "Ogni livello fa il suo lavoro e non sa niente degli altri. Quando una spiegazione dà a HTTP un compito di TCP, o al contrario, di solito è lì che non regge.",
    },
  },
  {
    id: "i-record-di-palco", part: "Correggi", title: "I record di Palco", minutes: 8, trains: ["2.4.2b", "2.4.3", "2.4.3b", "2.6.3b"],
    fresh: "La teoria spiega ogni tipo di record da solo. Qui c'è una zona intera, commentata riga per riga, e gli errori riguardano chi vede che cosa, e quando.",
    open: `Palco è passata alla CDN. Marta ha scritto i record nel server DNS autoritativo dell'azienda, e nella richiesta di revisione li commenta uno per uno. Domani si va online.`,
    ask: `Segna i commenti che non reggono, prima che qualcuno ci si fidi. Per ognuno di' che cosa è vero.`,
    work: {
      type: "spot", by: "Marta, nella richiesta di revisione",
      parts: [
        { code: "www.palco.example   CNAME   palco.cdn.example", text: "Chi chiede `www` riceve un altro nome, e deve cercare l'indirizzo di quello.", say: "È un alias: il valore è un nome, non un indirizzo." },
        { text: "Quindi se la CDN cambia macchina, noi qui non dobbiamo toccare niente.", say: "L'indirizzo sta nel DNS della CDN, e lo cambia lei." },
        { code: "palco.example   MX   posta.palco.example", text: "La posta per `info@palco.example` va su `posta`, anche se il sito sta da tutt'altra parte. I due non si danno fastidio.", say: "Il tipo fa parte della domanda: chi consegna la posta chiede MX." },
        { code: "api.palco.example   A   203.0.113.9   TTL 86400", text: "Se un giorno cambio questo indirizzo, da quando salvo lo vedono tutti.", wrong: true, say: "86.400 secondi sono un giorno: chi ha appena preso una copia la può usare fino a domani.", fix: { answer: 2, options: [["Lo vedono tutti dopo che ho avvisato il registrar", "Il registrar scrive solo chi è il vostro server autoritativo."], ["Non lo vede nessuno finché non si svuotano i root", "I root di questo indirizzo non sanno niente."], ["Chi ne ha già una copia può usare quella vecchia, fino a un giorno", "Le copie già distribuite non si aggiornano: scadono."]] } },
        { text: "Di diecimila visite al giorno, al nostro server DNS arriveranno molte meno domande.", say: "Moltissime si fermano alla copia di un server locale, che ha già risposto a qualcun altro." },
        { text: "Tutti questi record adesso li hanno anche i server del TLD, sennò nessuno ci troverebbe.", wrong: true, say: "Al TLD basta sapere a chi chiedere: il nome e l'indirizzo del vostro server autoritativo.", fix: { answer: 0, options: [["Il TLD ha solo il record NS del nostro dominio, e l'indirizzo di quel server", "Da lì si arriva a voi, e il resto lo dite voi."], ["Il TLD ha solo il record MX, per la posta", "La posta si trova come tutto il resto: chiedendo al server autoritativo."], ["Li hanno i root, non il TLD", "I root conoscono solo i TLD."]] } },
        { text: "La CDN manderà ogni cliente alla sede più vicina: nella domanda DNS vede da dove si collega.", wrong: true, say: "Vede da dove arriva la domanda, cioè il server DNS che la cliente usa. Di solito è vicino a lei, ma non sempre.", fix: { answer: 1, options: [["Vede la posizione che il browser le manda", "Il browser manda la domanda al suo DNS locale, senza dire dove si trova."], ["Vede l'indirizzo del server DNS della cliente, non il suo", "Chi usa un DNS dall'altra parte del mondo può finire su una sede lontana."], ["Non vede niente: sceglie una sede a caso", "Una sede la sceglie, e di solito bene. Ma con l'informazione che ha."]] } },
      ],
    },
    path: [
      { from: "2.4.3", quote: "le copie già distribuite non si aggiornano, scadono", text: "Quando cambi un record, le copie già distribuite non si aggiornano: scadono." },
      { from: "2.4.3b", quote: "scrive nei server TLD soltanto chi è il tuo server autoritativo", text: "Nei server TLD c'è scritto soltanto chi è il tuo server autoritativo. Tutto il resto sta lì." },
      { from: "2.6.3b", quote: "vede l'indirizzo del tuo server DNS locale", text: "La CDN non vede te: vede l'indirizzo del tuo server DNS locale." },
      { from: "so", text: "Per ogni commento chiediti chi, in quel momento, ha davvero quell'informazione. E da quando." },
    ],
    solution: { text: `I tre errori hanno la stessa radice: immaginare che nel DNS **tutti vedano tutto, subito**. È costruito al contrario. Ogni livello sa soltanto chi viene dopo, chi risponde sa soltanto chi gli ha fatto la domanda, e quello che si è già detto resta in giro finché non scade.

Sono le stesse cose che lo fanno reggere: se il TLD avesse i record di tutti, e ogni modifica dovesse arrivare ovunque all'istante, non funzionerebbe.` },
    traps: [
      { try: { on: { 4: true } }, shown: "Segnato il punto 5, «arriveranno molte meno domande»", say: "Regge. Chi usa lo stesso server DNS di un altro cliente trova la copia già pronta, e a voi non arriva niente." },
      { try: { on: { 3: true, 5: true, 6: true }, fix: { 3: 2, 5: 0, 6: 2 } }, shown: "«La CDN sceglie una sede a caso»", say: "Sceglie con quello che vede: la posizione del server DNS. Per la maggior parte delle persone è una buona approssimazione." },
    ],
    twin: {
      open: "Marta ha imparato, e adesso commenta i record di un secondo dominio, `radio.example`, comprato ieri.",
      ask: "Che cosa non regge?",
      work: {
        type: "spot", by: "Marta",
        parts: [
          { text: "Al registrar ho dato il nome e l'indirizzo del nostro server DNS: è quello che finisce nei server di `.example`.", say: "Un record NS, e il record A di quel server." },
          { code: "radio.example   MX   203.0.113.40", text: "Per la posta ho messo direttamente l'indirizzo della macchina.", wrong: true, say: "Il valore di un MX è il nome di un server di posta. L'indirizzo sta nel record A di quel nome.", fix: { answer: 2, options: [["Per la posta non serve nessun record", "Allora chi scrive a `info@radio.example` non saprebbe dove consegnare."], ["Per la posta ci vuole un CNAME", "Il tipo per la posta è MX. È il valore che non va."], ["Un MX indica il nome del server di posta, e l'indirizzo sta nel suo record A", "Sono due righe: prima chi, poi dove."]] } },
          { text: "Per aggiungere `blog.radio.example` non devo chiedere niente al registrar.", say: "I sottodomini li scrivi nel tuo server autoritativo." },
          { code: "www.radio.example   A   198.51.100.7   TTL 300", text: "Con cinque minuti di TTL, ogni visita al sito chiederà l'indirizzo al nostro server.", wrong: true, say: "Ogni server locale chiede al massimo una volta ogni cinque minuti, per tutti quelli che lo usano.", fix: { answer: 0, options: [["Chiede ogni server locale, al massimo una volta ogni cinque minuti", "Più domande di prima, ma non una per visita."], ["Chiedono i root, ogni cinque minuti", "I root indicano i TLD. Di `www.radio.example` non chiedono niente."], ["Non chiede nessuno finché l'indirizzo non cambia", "Le copie non sanno se è cambiato: per questo scadono."]] } },
        ],
      },
      solution: "Un nome che porta a un altro nome, e copie che scadono: quasi tutti gli equivoci sul DNS nascono da una di queste due cose.",
    },
  },
];
