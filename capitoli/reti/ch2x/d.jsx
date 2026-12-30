// Scrivi: la regola del DNS in una funzione. Difendi: scelte da spiegare a chi non è d'accordo
const ZONE = `const zona = [
  { name: "www.palco.example", type: "CNAME", value: "palco.cdn.example" },
  { name: "palco.cdn.example", type: "CNAME", value: "milano.cdn.example" },
  { name: "milano.cdn.example", type: "A", value: "198.51.100.24" },
  { name: "milano.cdn.example", type: "A", value: "198.51.100.25" },
  { name: "api.palco.example", type: "A", value: "203.0.113.9" },
  { name: "palco.example", type: "MX", value: "posta.palco.example" },
  { name: "posta.palco.example", type: "A", value: "203.0.113.40" },
  { name: "uno.example", type: "CNAME", value: "due.example" },
  { name: "due.example", type: "CNAME", value: "uno.example" },
];
`;
export const exercises = [
  {
    id: "segui-il-nome", part: "Scrivi", title: "Segui il nome", minutes: 12, trains: ["2.4.3"],
    fresh: "La teoria segue un alias a mano, una volta. Qui gli alias possono essere in fila, o girare in tondo, e la regola deve reggere per qualunque nome.",
    open: `Vuoi un piccolo controllo che ogni mattina verifichi dove puntano i nomi di Palco. I record li hai già, in un elenco. La prima versione trova \`api\`, ma per \`www\` non dà niente: eppure il sito si apre.`,
    ask: `Scrivi \`resolve(name, records)\`: l'elenco degli indirizzi di un nome, seguendo gli alias quanti che siano. Se non ce ne sono, o se gli alias girano in tondo, restituisci un elenco vuoto.`,
    work: {
      type: "code", name: "resolve", rows: 18,
      start: `${ZONE}
function resolve(name, records) {
  return records
    .filter((r) => r.name === name && r.type === "A")
    .map((r) => r.value);
}`,
      want: `${ZONE}
function resolve(name, records, seen = []) {
  if (seen.includes(name)) return [];
  const mine = records.filter((r) => r.name === name);
  const alias = mine.find((r) => r.type === "CNAME");
  if (alias) return resolve(alias.value, records, [...seen, name]);
  return mine.filter((r) => r.type === "A").map((r) => r.value);
}`,
      calls: ['resolve("api.palco.example", zona)', 'resolve("www.palco.example", zona)', 'resolve("palco.example", zona)', 'resolve("uno.example", zona)', 'resolve("blog.palco.example", zona)'],
      others: ['resolve("a", [{ name: "a", type: "CNAME", value: "b" }, { name: "b", type: "CNAME", value: "c" }, { name: "c", type: "CNAME", value: "d" }, { name: "d", type: "A", value: "192.0.2.7" }])', 'resolve("a", [{ name: "a", type: "CNAME", value: "a" }])', 'resolve("a", [{ name: "a", type: "CNAME", value: "b" }, { name: "b", type: "CNAME", value: "c" }, { name: "c", type: "CNAME", value: "b" }])', 'resolve("x", [{ name: "x", type: "NS", value: "dns.x" }, { name: "dns.x", type: "A", value: "192.0.2.1" }])'],
    },
    path: [
      { from: "2.4.3", quote: "| **CNAME** | un alias | il nome canonico | gli alias degli host", text: "In un record CNAME il valore è un altro **nome**. In un record A è un indirizzo." },
      { from: "case", text: "Guarda `www.palco.example` nell'elenco, e segui il valore con il dito. Quante volte devi ricominciare la ricerca?" },
      { from: "so", text: "Ogni volta la domanda è la stessa, con un nome diverso. È una funzione che può chiamare sé stessa, oppure un ciclo che cambia nome." },
      { from: "so", text: "Con `uno` e `due` non finirebbe mai. Che cosa devi ricordarti, per accorgerti che da quel nome sei già passato?" },
    ],
    solution: { text: `Un alias non è una risposta, è **una domanda nuova con un altro nome**. Appena lo vedi così, il codice si scrive da solo: si riparte dal valore, con la stessa funzione.

Il giro in tondo non è un caso da manuale: basta che qualcuno punti \`www\` al dominio, e il dominio a \`www\`. I server DNS veri hanno lo stesso problema, e si fermano dopo un certo numero di passaggi.` },
    traps: [
      { try: `${ZONE}
function resolve(name, records) {
  const alias = records.find((r) => r.name === name && r.type === "CNAME");
  const real = alias ? alias.value : name;
  return records.filter((r) => r.name === real && r.type === "A").map((r) => r.value);
}`, shown: "const real = alias ? alias.value : name;", say: "Segue un alias solo. Per `www` il primo porta a un altro alias, e lì non c'è ancora un indirizzo." },
      { try: `${ZONE}
function resolve(name, records) {
  const mine = records.filter((r) => r.name === name);
  const alias = mine.find((r) => r.type !== "A");
  if (alias) return resolve(alias.value, records);
  return mine.map((r) => r.value);
}`, shown: `mine.find((r) => r.type !== "A")`, say: "Anche MX ha un nome come valore, ma vale per la posta. E con `uno` e `due` questa funzione non finisce mai." },
    ],
    twin: {
      open: "Stesso elenco, altra domanda: su quali macchine arriva la posta di un dominio? `resolve` adesso c'è, e funziona.",
      ask: "Scrivi `mailHosts(domain, records)`: gli indirizzi dei server di posta di quel dominio. Possono essere più di uno.",
      work: {
        type: "code", name: "mailHosts", rows: 16,
        start: `function resolve(name, records, seen = []) {
  if (seen.includes(name)) return [];
  const mine = records.filter((r) => r.name === name);
  const alias = mine.find((r) => r.type === "CNAME");
  if (alias) return resolve(alias.value, records, [...seen, name]);
  return mine.filter((r) => r.type === "A").map((r) => r.value);
}
const zona = [
  { name: "palco.example", type: "A", value: "198.51.100.24" },
  { name: "palco.example", type: "MX", value: "posta.palco.example" },
  { name: "palco.example", type: "MX", value: "riserva.posta.example" },
  { name: "posta.palco.example", type: "A", value: "203.0.113.40" },
  { name: "riserva.posta.example", type: "A", value: "192.0.2.80" },
  { name: "www.palco.example", type: "CNAME", value: "palco.cdn.example" },
];

function mailHosts(domain, records) {
  return resolve(domain, records);
}`,
        want: `function resolve(name, records, seen = []) {
  if (seen.includes(name)) return [];
  const mine = records.filter((r) => r.name === name);
  const alias = mine.find((r) => r.type === "CNAME");
  if (alias) return resolve(alias.value, records, [...seen, name]);
  return mine.filter((r) => r.type === "A").map((r) => r.value);
}
const zona = [
  { name: "palco.example", type: "A", value: "198.51.100.24" },
  { name: "palco.example", type: "MX", value: "posta.palco.example" },
  { name: "palco.example", type: "MX", value: "riserva.posta.example" },
  { name: "posta.palco.example", type: "A", value: "203.0.113.40" },
  { name: "riserva.posta.example", type: "A", value: "192.0.2.80" },
  { name: "www.palco.example", type: "CNAME", value: "palco.cdn.example" },
];

function mailHosts(domain, records) {
  return records
    .filter((r) => r.name === domain && r.type === "MX")
    .flatMap((r) => resolve(r.value, records));
}`,
        calls: ['mailHosts("palco.example", zona)', 'mailHosts("www.palco.example", zona)'],
        others: ['mailHosts("b.example", [{ name: "b.example", type: "MX", value: "m.example" }, { name: "m.example", type: "CNAME", value: "k.example" }, { name: "k.example", type: "A", value: "192.0.2.5" }])', 'mailHosts("c.example", [{ name: "c.example", type: "A", value: "192.0.2.9" }])'],
      },
      solution: "Anche qui il valore è un nome, e quindi una domanda nuova. Cambia solo il tipo da cui si parte.",
    },
  },
  {
    id: "entrano-ed-escono", part: "Difendi", title: "Entrano, e poi non sono entrati", minutes: 8, trains: ["2.2.1", "2.2.4"],
    fresh: "La teoria dice che un server senza memoria si può moltiplicare. Qui qualcuno gli ha dato una memoria senza accorgersene, e il guasto compare solo quando le macchine diventano tre.",
    open: `Palco girava su una macchina sola. Prima del concerto di Natale ne avete messe tre uguali, e un bilanciatore manda ogni richiesta a una qualunque. Da allora i clienti scrivono: «entro, clicco, e mi richiede la password. Riprovo, e sono dentro». Nel codice, dopo l'accesso, c'è \`sessioni[numero] = utente\`: un oggetto nella memoria del programma. **«I cookie li mandano»**, dice un collega, **«li ho visti io. È il bilanciatore che è rotto»**.`,
    ask: `Che cosa gli rispondi? Spiega perché succede, e che cosa cambieresti.`,
    work: {
      type: "why",
      model: "Il bilanciatore fa il suo lavoro. Il cookie contiene solo un numero, e chi sia quel numero lo sa la macchina su cui il cliente è entrato: le altre due, nella loro memoria, non trovano niente. Quando la richiesta torna per caso sulla prima, funziona. Metterei le sessioni in un posto comune, per esempio il database: così nessuna macchina ricorda niente da sola, e può rispondere una qualunque.",
      points: [
        { say: "Nel cookie c'è solo un numero: chi è quell'utente sta scritto da un'altra parte.", from: "2.2.4" },
        { say: "Quella parte è la memoria di una sola delle tre macchine, quindi due volte su tre non si trova niente.", from: "2.2.1" },
        { say: "Le sessioni vanno in un posto comune, un database che tutte e tre leggono.", from: "2.2.4" },
        { say: "Mandare sempre lo stesso cliente alla stessa macchina nasconde il problema: se quella si riavvia, perde tutto.", from: "2.2.1", bonus: true },
      ],
    },
    path: [
      { from: "2.2.4", quote: "Nel browser c'è solo la chiave per ritrovarli", text: "Nel browser c'è solo la chiave. I dati stanno da un'altra parte." },
      { from: "2.2.1", quote: "se nessuna ricorda niente fra una richiesta e l'altra, può rispondere una qualunque", text: "Più copie dello stesso server vanno bene **se nessuna ricorda niente** fra una richiesta e l'altra." },
      { from: "case", text: "`sessioni` è una variabile. In quante macchine esiste quella con dentro il cliente?" },
      { from: "so", text: "Il cookie arriva sempre. Su due macchine su tre, a che cosa serve? E dove dovrebbe stare l'elenco perché serva su tutte?" },
    ],
  },
  {
    id: "lento-a-sydney", part: "Difendi", title: "Lento a Sydney", minutes: 8, trains: ["2.2.2", "2.6.3", "2.2.5"],
    fresh: "La teoria confronta banda e cache su un collegamento pieno. Qui il collegamento è quasi vuoto, e la banda sembra comunque la risposta ovvia.",
    open: `Il server di Palco sta a Milano. Dall'Australia, dove è in tour una band italiana, la pagina ci mette quattro secondi. Il responsabile ha già un preventivo: **«da 1 a 10 Gbps, così la chiudiamo»**. Guardi le misure: il collegamento del server è occupato al 5%, la pagina pesa poco, e fra Sydney e Milano un'andata e ritorno dura circa 300 millisecondi.`,
    ask: `Convincilo a non firmare, e digli che cosa fare al suo posto.`,
    work: {
      type: "why",
      model: "La banda non è il problema: ne usiamo un ventesimo. Quello che si paga da Sydney è la distanza. Aprire la connessione, chiedere la pagina, chiedere quello che c'è dentro sono viaggi uno dopo l'altro, da 300 millisecondi l'uno, e con un tubo più largo durano uguale. Metterei una CDN con una sede in Australia: foto, stili e script arriverebbero da vicino. Poi guarderei quanti viaggi in fila fa la pagina, per toglierne.",
      points: [
        { say: "Il collegamento è quasi vuoto: allargarlo non accorcia niente.", from: "2.2.5" },
        { say: "Il tempo se ne va in andate e ritorni, una dopo l'altra, e ognuna dura quanto la distanza.", from: "2.2.2" },
        { say: "Bisogna avvicinare i contenuti: copie in una sede vicina a chi guarda, cioè una CDN.", from: "2.6.3" },
        { say: "Si possono anche fare meno viaggi: connessioni che restano aperte, e meno file che ne aspettano altri.", from: "2.2.2", bonus: true },
      ],
    },
    path: [
      { from: "2.2.5", quote: "La banda allarga la strada. Una cache evita il viaggio", text: "La banda allarga la strada. Una cache evita il viaggio." },
      { from: "2.2.2", quote: "il tempo che un piccolo pacchetto impiega per andare dal client al server **e tornare**", text: "Un RTT è il tempo che un piccolo pacchetto impiega per andare e tornare. Un pacchetto piccolo, su un tubo largo o stretto, ci mette quasi uguale." },
      { from: "case", text: "Quattro secondi, viaggi da 300 millisecondi: quanti ce ne stanno in fila?" },
      { from: "so", text: "Se il tempo è fatto di viaggi, restano solo due leve. Quali?" },
    ],
  },
  {
    id: "dove-e-il-tram", part: "Difendi", title: "Dov'è il tram?", minutes: 7, trains: ["2.1.3", "2.1.4"],
    fresh: "Nella teoria UDP è per voce e video. Qui i dati sono numeri esatti, e proprio per questo qualcuno vuole TCP.",
    open: `La sera dei concerti l'app mostra dove si trovano i tram. Ognuno manda la sua posizione **ogni secondo**, da una rete mobile che perde qualche pacchetto. Il team vuole TCP: **«sono coordinate, non una telefonata. Non possiamo perderne nemmeno una»**. In prova, quando la rete zoppica, il tram sulla mappa si ferma per qualche secondo e poi corre in avanti.`,
    ask: `Spiega che cosa sta succedendo, e che cosa sceglieresti.`,
    work: {
      type: "why",
      model: "Quando un pacchetto si perde, TCP trattiene quelli arrivati dopo finché non l'ha recuperato: promette tutto e in ordine. Quindi la mappa resta ferma ad aspettare una posizione vecchia, mentre quella nuova è già arrivata. Ma una posizione di tre secondi fa non serve a nessuno: basta l'ultima. Userei UDP, un messaggio al secondo con dentro l'ora. Se uno si perde, quello dopo lo sostituisce, e se uno arriva in ritardo si butta.",
      points: [
        { say: "TCP consegna tutto in ordine: se manca un pezzo, quelli dopo aspettano.", from: "2.1.4" },
        { say: "Qui ogni posizione rende inutile quella di prima: una persa non è un danno, una in ritardo sì.", from: "2.1.3" },
        { say: "Con UDP il messaggio nuovo arriva comunque, senza aspettare quello perso.", from: "2.1.4" },
        { say: "UDP può consegnare fuori ordine: nel messaggio serve l'ora, per scartare quelli vecchi.", from: "2.1.4", bonus: true },
      ],
    },
    path: [
      { from: "2.1.4", quote: "un pacchetto perso ferma anche quelli arrivati dopo", text: "Con TCP un pacchetto perso ferma anche quelli arrivati dopo." },
      { from: "2.1.3", quote: "Prima chiediti che cosa rovina la tua applicazione", text: "Prima chiediti che cosa rovina l'applicazione: un dato perso, poca banda, o troppo ritardo." },
      { from: "case", text: "Sono le 21:04:10. Manca la posizione delle 21:04:07, ed è già arrivata quella delle 21:04:09. Quale interessa a chi guarda la mappa?" },
      { from: "so", text: "«Non possiamo perderne nemmeno una» è vero per un bonifico. Che cosa è diverso qui?" },
    ],
  },
];
