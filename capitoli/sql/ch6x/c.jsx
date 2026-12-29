// Scrivi: dalla richiesta alla query composta
import { CASH, CASH_B, CUST, CUST_B, HOME, HOME_B, INK, MAIL, MAIL_B, MOVE, MOVE_B, NAMES, NAMES_B, NEVER, NEVER_B, OPENERS, OPENERS_B, PRODUCTS, PRODUCTS_B, SHED, SHED_B, STICK, STICK_B, WITHDRAW, WITHDRAW_B } from "./data.js";
export const exercises = [
  {
    id: "tutti-i-nomi", part: "Scrivi", title: "Clienti e dipendenti, in ordine", minutes: 4, trains: ["colonne", "ordinare"],
    fresh: "Sono il secondo e il terzo esercizio del libro, insieme. I nomi delle colonne sono gli stessi nelle due tabelle, e uno degli spazi vuole che tu pensi all'ordine.",
    open: `Per la festa di fine anno la banca invita i clienti privati **e** i dipendenti. Serve un elenco solo, nome e cognome, ordinato per cognome. L'autore chiude il capitolo con questo.`,
    ask: `Completa la query.`,
    work: { type: "gaps", db: NAMES, others: [NAMES_B], tones: INK, ordered: true, show: ["individual", "employee"], text: `SELECT fname, lname\nFROM individual\n⟦UNION ALL⟧\nSELECT ⟦fname, lname⟧\nFROM employee\n⟦ORDER BY lname⟧;` },
    path: [
      { from: "colonne", quote: "la prima con la prima, la seconda con la seconda", text: "La seconda query deve dare le stesse colonne, nello stesso ordine." },
      { from: "ordinare", quote: "dopo l'ultima query, e vale per tutto il risultato", text: "L'ultimo spazio riguarda tutto l'elenco, non solo i dipendenti." },
      { from: "so", text: "Per il primo spazio: se un cliente e un dipendente si chiamano uguale, quanti inviti vuoi?" },
    ],
    solution: { text: `Anche \`UNION\` qui dà le stesse righe, e la pagina lo accetta. Con due omonimi veri, però, uno resterebbe senza invito: sono due persone, quindi \`UNION ALL\` è la scelta più sicura.

Il libro usa \`UNION\` nelle soluzioni, e i nomi sono 27 in tutti e due i casi, perché fra clienti e dipendenti nessuno ha nome e cognome uguali.` },
    traps: [
      { try: ["UNION ALL", "lname, fname", "ORDER BY lname"], shown: "SELECT lname, fname", say: "Parte, e i cognomi dei dipendenti finiscono fra i nomi." },
      { try: ["UNION ALL", "fname, lname", "ORDER BY fname"], shown: "ORDER BY fname", say: "In ordine sì, ma di nome." },
      { try: ["INTERSECT", "fname, lname", "ORDER BY lname"], shown: "INTERSECT", say: "Chi è cliente **e** dipendente. Non c'è nessuno, e la festa è finita." },
    ],
    twin: {
      open: `Al noleggio: i nomi dei clienti di Lecco e di Como, ognuno una volta, dalla A alla Z.`, ask: `Completa la query.`,
      work: { type: "gaps", db: NEVER, others: [NEVER_B], tones: INK, ordered: true, show: ["lecco", "como"], text: `SELECT ⟦name⟧\nFROM lecco\n⟦UNION⟧\nSELECT name\nFROM como\n⟦ORDER BY name⟧;` },
      solution: "Stavolta `UNION` è obbligatorio: Conti e Rossi sono in tutti e due i quaderni, e sono le stesse persone.",
    },
  },
  {
    id: "da-dove-viene", part: "Scrivi", title: "Ogni nome con il suo negozio", minutes: 6, trains: ["unionall", "colonne"],
    fresh: "Il libro aggiunge la provenienza a due tabelle. Qui sono tre, e la stessa persona deve uscire più di una volta.",
    open: `Marta vuole un foglio unico con i clienti dei **tre** negozi. Accanto a ogni nome deve esserci scritto da quale quaderno viene: \`Lecco\`, \`Como\` o \`Bergamo\`. Chi è in due quaderni compare due volte, con due negozi.`,
    ask: `Scrivi la query: nome, negozio.`,
    work: { type: "sql", db: STICK, others: [STICK_B], tones: INK, show: ["lecco", "como", "bergamo"], rows: 8, start: ``, want: `SELECT name, 'Lecco' shop\nFROM lecco\nUNION ALL\nSELECT name, 'Como' shop\nFROM como\nUNION ALL\nSELECT name, 'Bergamo' shop\nFROM bergamo;` },
    path: [
      { from: "unionall", quote: "aggiunge una colonna inventata", text: "Il negozio non è scritto in nessuna tabella: è il **nome** della tabella. In una `select` si può mettere anche un testo fisso." },
      { from: "case", text: "Comincia da un quaderno solo, e guarda se le due colonne sono quelle giuste." },
      { from: "so", text: "Poi copia la query due volte. Che cosa cambia in ogni copia? Sono due cose, ed è facile dimenticarne una." },
    ],
    solution: { text: `Un testo fra apici nella \`select\` è una colonna uguale per tutte le righe. L'alias \`shop\` basta nella prima query, ma scriverlo in tutte non costa niente.

Se ti trovi spesso a fare questa query, il problema è a monte: tre tabelle con le stesse colonne dovrebbero essere **una tabella sola, con una colonna \`shop\`**. È quello che stai ricostruendo qui.` },
    traps: [
      { try: `SELECT name, 'Lecco' shop FROM lecco UNION ALL SELECT name, 'Lecco' shop FROM como UNION ALL SELECT name, 'Lecco' shop FROM bergamo;`, shown: "'Lecco' in tutte e tre", say: "Copiata e incollata: la tabella è cambiata, il testo no." },
      { try: `SELECT name, 'Lecco' shop FROM lecco UNION ALL SELECT name, 'Como' shop FROM como;`, shown: "Solo due negozi", say: "Manca Bergamo." },
      { try: `SELECT name, "Lecco" shop FROM lecco UNION ALL SELECT name, "Como" shop FROM como UNION ALL SELECT name, "Bergamo" shop FROM bergamo;`, shown: "\"Lecco\" con le virgolette doppie", say: "Le virgolette doppie sono per i nomi delle colonne. Un testo vuole gli apici." },
    ],
    twin: {
      open: `I clienti della banca con il tipo: \`I\` per i privati, \`B\` per le aziende. Per i privati basta il cognome.`, ask: `Scrivi la query: \`cust_id\`, tipo, nome.`,
      work: { type: "sql", db: CUST, others: [CUST_B], tones: INK, show: ["individual", "business"], rows: 7, start: ``, want: `SELECT cust_id, 'I' type_cd, lname name\nFROM individual\nUNION ALL\nSELECT cust_id, 'B' type_cd, name\nFROM business;` },
      solution: "In `business` c'è anche `state_id`, che per i privati non esiste. Se la volessi, nella prima query metteresti `NULL` al suo posto.",
    },
  },
  {
    id: "mai-in-officina", part: "Scrivi", title: "Noleggiate, e mai in officina", minutes: 6, trains: ["except"],
    fresh: "La teoria sottrae due liste di dipendenti. Qui una delle due contiene un null, che con `not in` rovinerebbe tutto.",
    open: `Le bici che escono spesso vanno controllate. Marta cerca quelle **noleggiate almeno una volta** e che in officina **non ci sono mai passate**. Una riparazione è senza numero di bici: il meccanico si è dimenticato di scriverlo.`,
    ask: `Scrivi la query: solo \`bike_id\`, ogni bici una volta.`,
    work: { type: "sql", db: SHED, others: [SHED_B], tones: INK, show: ["rental", "repair"], rows: 5, start: ``, want: `SELECT bike_id\nFROM rental\nEXCEPT\nSELECT bike_id\nFROM repair;` },
    path: [
      { from: "except", quote: "restituisce le righe della prima query che non escono dalla seconda", text: "Due liste di numeri di bici. Da quale parti, e quale togli?" },
      { from: "except", quote: "Per dire «mai» hai già visto not in, con il suo difetto", text: "Se ti viene in mente `NOT IN`, guarda bene la tabella `repair`." },
      { from: "so", text: "La bici 3 è stata noleggiata due volte. Devi fare qualcosa perché esca una volta sola?" },
    ],
    solution: { text: `Restano la 3 e la 5. I doppioni li toglie \`EXCEPT\` da sé, quindi \`DISTINCT\` non serve.

Il null di \`repair\` non dà fastidio: diventa una riga da togliere, e fra i noleggi non c'è. Con \`NOT IN\` invece avrebbe reso ogni confronto **né vero né falso**, e il risultato sarebbe stato vuoto.` },
    traps: [
      { try: `SELECT DISTINCT bike_id FROM rental WHERE bike_id NOT IN (SELECT bike_id FROM repair);`, shown: "NOT IN (SELECT …)", say: "Zero righe, per colpa del numero che il meccanico non ha scritto." },
      { try: `SELECT bike_id FROM repair EXCEPT SELECT bike_id FROM rental;`, shown: "Al contrario", say: "Sono le bici riparate e mai uscite. E una è `null`." },
      { try: `SELECT DISTINCT t.bike_id FROM rental t INNER JOIN repair r ON t.bike_id <> r.bike_id;`, shown: "INNER JOIN … ON t.bike_id <> r.bike_id", say: "Basta una riparazione di un'**altra** bici, e la riga esce. È quasi sempre vero." },
    ],
    twin: {
      open: `Alla banca: i clienti che hanno un conto corrente (\`CHK\`) ma **nessun conto di risparmio** (\`SAV\`). Le due liste vengono dalla stessa tabella.`, ask: `Scrivi la query: solo \`cust_id\`.`,
      work: { type: "sql", db: PRODUCTS, others: [PRODUCTS_B], tones: INK, show: ["account"], rows: 6, start: ``, want: `SELECT cust_id\nFROM account\nWHERE product_cd = 'CHK'\nEXCEPT\nSELECT cust_id\nFROM account\nWHERE product_cd = 'SAV';` },
      traps: [{ try: `SELECT cust_id FROM account WHERE product_cd = 'CHK' AND product_cd <> 'SAV';`, shown: "WHERE product_cd = 'CHK' AND product_cd <> 'SAV'", say: "La `where` guarda una riga per volta. Un conto `CHK` non è mai `SAV`, quindi passano tutti." }],
      solution: "Con una `where` sola non si può: la domanda riguarda due righe diverse dello stesso cliente. Le due query guardano una riga ciascuna, ed `except` mette insieme le risposte.",
    },
  },
  {
    id: "a-casa-loro", part: "Scrivi", title: "Tornate a casa", minutes: 6, trains: ["intersect", "composta"],
    fresh: "Nella teoria si confronta una colonna sola. Qui la risposta sta in una coppia di valori, e le colonne nelle due tabelle hanno nomi diversi.",
    open: `Ogni bici ha un negozio di casa. Marta vuole sapere quali bici sono tornate **almeno una volta** al loro negozio alla fine di un noleggio. In \`bike\` c'è la casa, in \`rental\` il negozio di ritorno.`,
    ask: `Scrivi la query con \`INTERSECT\`: numero della bici e numero del negozio.`,
    work: { type: "sql", db: HOME, others: [HOME_B], tones: INK, show: ["bike", "rental"], rows: 6, start: ``, want: `SELECT bike_id, home_shop_id\nFROM bike\nINTERSECT\nSELECT bike_id, back_shop_id\nFROM rental;`, rules: [{ ok: (p, out, sql) => /\bintersect\b/i.test(sql), say: "Le righe sono giuste. La richiesta però era di farlo con `INTERSECT`." }] },
    path: [
      { from: "composta", quote: "ogni coppia di colonne contiene lo stesso valore", text: "Una riga di `bike` dice «la bici 1 sta al negozio 1». Quale riga di `rental` dice la stessa cosa?" },
      { from: "intersect", quote: "Il risultato sono le righe che escono da tutte e due le query, una volta sola", text: "Fai uscire da ogni tabella delle coppie bici e negozio." },
      { from: "so", text: "Se confronti solo `bike_id`, che cosa scopri? E solo il negozio?" },
    ],
    solution: { text: `La bici 1 è tornata a casa due volte ed esce una volta sola. Con un join sarebbe uscita due volte, e serviva \`DISTINCT\`.

\`INTERSECT\` è comodo quando «uguale» vuol dire **uguale in più colonne**: non devi scrivere una condizione per ognuna.` },
    traps: [
      { try: `SELECT DISTINCT b.bike_id, b.home_shop_id FROM bike b INNER JOIN rental t ON b.bike_id = t.bike_id AND b.home_shop_id = t.back_shop_id;`, shown: "INNER JOIN con DISTINCT", say: "Funziona, ed è una buona risposta. L'esercizio però chiede `INTERSECT`." },
      { try: `SELECT bike_id, home_shop_id FROM bike INTERSECT SELECT rental_id, back_shop_id FROM rental;`, shown: "SELECT rental_id, back_shop_id", say: "Il numero del noleggio non è il numero della bici: coincidono per caso." },
      { try: `SELECT bike_id FROM bike INTERSECT SELECT bike_id FROM rental;`, shown: "Solo bike_id", say: "Queste sono le bici noleggiate almeno una volta, dovunque siano tornate." },
    ],
    twin: {
      open: `La banca vuole i dipendenti che hanno aperto almeno un conto **nella filiale in cui lavorano**. In \`account\` ci sono \`open_emp_id\` e \`open_branch_id\`.`, ask: `Scrivi la query con \`INTERSECT\`: numero del dipendente e della filiale.`,
      work: { type: "sql", db: OPENERS, others: [OPENERS_B], tones: INK, show: ["employee", "account"], rows: 6, start: ``, want: `SELECT emp_id, assigned_branch_id\nFROM employee\nINTERSECT\nSELECT open_emp_id, open_branch_id\nFROM account;`, rules: [{ ok: (p, out, sql) => /\bintersect\b/i.test(sql), say: "Le righe sono giuste. Adesso falle uscire con `INTERSECT`." }] },
      traps: [{ try: `SELECT DISTINCT e.emp_id, e.assigned_branch_id FROM employee e INNER JOIN account a ON a.open_emp_id = e.emp_id AND a.open_branch_id = e.assigned_branch_id;`, shown: "Con un join", say: "Giusto, ma senza `INTERSECT`." }],
      solution: "Markham non c'è: l'unico conto che ha aperto è a So. NH, e adesso lavora a Woburn.",
    },
  },
  {
    id: "trasloco", part: "Scrivi", title: "Dopo il trasloco dei dati", minutes: 8, trains: ["mistero", "parentesi", "except"],
    fresh: "La teoria la mostra con i cerchi. Qui le due mezzelune sono le righe sbagliate di una copia, e ne serve una query sola.",
    open: `I noleggi sono passati da \`old_rental\` a \`new_rental\`. Prima di cancellare la tabella vecchia, Marta vuole vedere **tutte le righe che non coincidono**: quelle rimaste indietro, quelle comparse dal nulla, e quelle arrivate con un valore diverso.`,
    ask: `Scrivi la query: \`rental_id\`, \`bike_id\`, \`paid\` di ogni riga che sta in una sola delle due tabelle.`,
    work: { type: "sql", db: MOVE, others: [MOVE_B], tones: INK, show: ["old_rental", "new_rental"], rows: 8, start: ``, want: `(SELECT rental_id, bike_id, paid\n FROM old_rental\n EXCEPT\n SELECT rental_id, bike_id, paid\n FROM new_rental)\nUNION ALL\n(SELECT rental_id, bike_id, paid\n FROM new_rental\n EXCEPT\n SELECT rental_id, bike_id, paid\n FROM old_rental);` },
    path: [
      { from: "mistero", quote: "il risultato di una può entrare in un'altra", text: "Scrivi e prova la prima metà: le righe vecchie che nella nuova non ci sono." },
      { from: "mistero", quote: "La seconda va bene quando i due pezzi ti servono anche separati", text: "L'altra metà è la stessa query con le tabelle scambiate." },
      { from: "parentesi", quote: "fra loro vale l'ordine in cui li scrivi", text: "Per unire le due metà servono le parentesi. Che cosa farebbe il server senza?" },
      { from: "so", text: "Conta: il noleggio 3 è arrivato con un prezzo diverso. Quante volte deve uscire?" },
    ],
    solution: { text: `Quattro righe. Il 3 esce **due volte**, con il prezzo vecchio e con quello nuovo. Se il risultato è vuoto, le due tabelle hanno le stesse righe.

Senza parentesi si va dall'alto in basso, e l'ultimo \`EXCEPT\` toglie le righe vecchie da **tutto** quello che c'è in mano: la prima metà sparisce. Fra le due metà va bene anche \`UNION\`, perché non hanno righe in comune.`, scene: "copie", title: "Le due mezzelune", caption: "Ogni gettone è una riga intera. Due gettoni con lo stesso numero sono due versioni dello stesso noleggio." },
    traps: [
      { try: `SELECT rental_id, bike_id, paid FROM old_rental EXCEPT SELECT rental_id, bike_id, paid FROM new_rental UNION ALL SELECT rental_id, bike_id, paid FROM new_rental EXCEPT SELECT rental_id, bike_id, paid FROM old_rental;`, shown: "Senza parentesi", say: "L'ultimo `EXCEPT` cancella anche le righe vecchie appena trovate." },
      { try: `SELECT rental_id, bike_id, paid FROM old_rental EXCEPT SELECT rental_id, bike_id, paid FROM new_rental;`, shown: "Solo una metà", say: "Il noleggio 5, comparso dal nulla, non lo vede nessuno." },
      { try: `(SELECT rental_id FROM old_rental EXCEPT SELECT rental_id FROM new_rental) UNION ALL (SELECT rental_id FROM new_rental EXCEPT SELECT rental_id FROM old_rental);`, shown: "Solo rental_id", say: "Il noleggio 3 c'è in tutte e due, quindi sembra a posto. Il prezzo sbagliato resta nascosto." },
    ],
    twin: {
      open: `La maglietta va ai clienti che frequentano **uno solo** dei due negozi, Lecco o Como. Stavolta prova l'altra strada della teoria: tutti, tranne quelli in mezzo.`, ask: `Scrivi la query: solo \`name\`.`,
      work: { type: "sql", db: NEVER, others: [NEVER_B], tones: INK, show: ["lecco", "como"], rows: 9, start: ``, want: `(SELECT name\n FROM lecco\n UNION\n SELECT name\n FROM como)\nEXCEPT\n(SELECT name\n FROM lecco\n INTERSECT\n SELECT name\n FROM como);` },
      traps: [{ try: `SELECT name FROM lecco UNION SELECT name FROM como;`, shown: "Solo la prima parentesi", say: "Ci sono anche quelli che vanno in tutti e due." }],
      solution: "Qui le parentesi si potrebbero anche togliere: `intersect` si calcola comunque per primo, e poi si va dall'alto in basso. Lasciarle fa capire la query in un'occhiata.",
    },
  },
  {
    id: "scontrini", part: "Scrivi", title: "Manca un versamento da 25", minutes: 7, trains: ["exceptall", "composta"],
    fresh: "La teoria cancella dei numeri uguali. Qui i doppioni sono scontrini, e con l'operatore sbagliato l'ammanco non si vede.",
    open: `Ogni sera Marta porta in banca i contanti, un versamento per scontrino. Gli incassi sono in \`till\`, i versamenti arrivati in \`bank\`. A volte ne manca uno. Il 4 luglio ci sono **tre** incassi da 25 euro.`,
    ask: `Scrivi la query: \`day\` e \`amount\` di ogni incasso che non ha il suo versamento.`,
    work: { type: "sql", db: CASH, others: [CASH_B], tones: INK, show: ["till", "bank"], rows: 5, start: ``, want: `SELECT day, amount\nFROM till\nEXCEPT ALL\nSELECT day, amount\nFROM bank;` },
    path: [
      { from: "case", text: "Fallo a mano: prendi ogni versamento, e metti una croce sul **suo** scontrino. Quali restano?" },
      { from: "exceptall", quote: "Ogni copia della seconda ne cancella una della prima", text: "È proprio quello che hai fatto con le croci." },
      { from: "so", text: "Se in banca c'è un versamento che non corrisponde a nessun incasso, la tua query te lo dice?" },
    ],
    solution: { text: `Mancano un versamento da 25 e quello da 18. Con \`EXCEPT\` si vedrebbe solo il secondo, e i 25 euro non li cercherebbe nessuno.

La query guarda **da una parte sola**. Per trovare i versamenti di troppo serve anche l'altra direzione, come nel [trasloco dei dati](#trasloco).`, scene: "scontrini", title: "Una croce per versamento", caption: "I fili uniscono ogni versamento allo scontrino che cancella." },
    traps: [
      { try: `SELECT day, amount FROM till EXCEPT SELECT day, amount FROM bank;`, shown: "EXCEPT, senza ALL", say: "Un versamento da 25 cancella tutti e tre gli scontrini. L'ammanco è sparito." },
      { try: `SELECT amount FROM till EXCEPT ALL SELECT amount FROM bank;`, shown: "Solo amount", say: "Manca il giorno, e un versamento del 5 potrebbe coprire un incasso del 4." },
      { try: `SELECT day, amount FROM bank EXCEPT ALL SELECT day, amount FROM till;`, shown: "Prima la banca", say: "Così cerchi versamenti senza incasso. Oggi non ce ne sono." },
    ],
    twin: {
      open: `La banca controlla due sportelli: \`atm_a\` ha i prelievi registrati dalla macchina, \`atm_b\` quelli arrivati in sede. Servono i prelievi **non arrivati**, contando anche quelli uguali.`, ask: `Scrivi la query: \`account_id\`, \`day\`, \`amount\`.`,
      work: { type: "sql", db: WITHDRAW, others: [WITHDRAW_B], tones: INK, show: ["atm_a", "atm_b"], rows: 5, start: ``, want: `SELECT account_id, day, amount\nFROM atm_a\nEXCEPT ALL\nSELECT account_id, day, amount\nFROM atm_b;` },
      traps: [{ try: `SELECT account_id, day, amount FROM atm_a EXCEPT SELECT account_id, day, amount FROM atm_b;`, shown: "EXCEPT", say: "I due prelievi da 50 spariscono insieme, e uno non era arrivato." }],
      solution: "Quando le righe hanno un numero loro, per esempio un codice del movimento, due righe uguali non esistono e `EXCEPT` basta. `EXCEPT ALL` serve dove quel numero manca.",
    },
  },
  {
    id: "campagna", part: "Scrivi", title: "A chi si può scrivere", minutes: 8, trains: ["parentesi", "precedenza", "intersect", "except"],
    fresh: "Quattro tabelle e tre operatori. La query scritta nell'ordine in cui la richiesta è detta manda la mail a chi non deve riceverla.",
    open: `Marta prepara una mail per i clienti di Lecco **o** di Como. Può scrivere solo a chi si è iscritto alle novità (\`news\`), e mai a chi ha chiesto di non essere più disturbato (\`stop\`). Rossi è un cliente, non si è mai iscritto, e l'altra volta la mail gli è arrivata lo stesso.`,
    ask: `Scrivi la query: solo \`name\`, ognuno una volta.`,
    work: { type: "sql", db: MAIL, others: [MAIL_B], tones: INK, show: ["lecco", "como", "news", "stop"], rows: 10, start: ``, want: `(SELECT name\n FROM lecco\n UNION\n SELECT name\n FROM como)\nINTERSECT\nSELECT name\nFROM news\nEXCEPT\nSELECT name\nFROM stop;` },
    path: [
      { from: "case", text: "Scrivi prima il risultato a mano: chi è cliente, chi di questi è iscritto, chi va tolto." },
      { from: "parentesi", quote: "si calcola per primo, dovunque sia scritto", text: "Se scrivi le quattro query una dopo l'altra, `INTERSECT` quali due prende?" },
      { from: "parentesi", quote: "Con le parentesi decidi tu quali query si combinano prima", text: "Quali due liste devono diventare una sola, prima di tutto il resto?" },
      { from: "so", text: "Costruiscila a pezzi, ed esegui dopo ogni operatore: quanti nomi dovresti avere in mano?" },
    ],
    solution: { text: `Restano Conti, Colombo e Poli. Weber è iscritto, ma ha chiesto di smettere. Abel è iscritto e non è cliente di questi due negozi.

Senza parentesi \`INTERSECT\` lega solo Como con le novità, e i clienti di Lecco entrano **tutti**, iscritti o no. È così che un errore di precedenza diventa una mail a chi non l'ha chiesta.` },
    traps: [
      { try: `SELECT name FROM lecco UNION SELECT name FROM como INTERSECT SELECT name FROM news EXCEPT SELECT name FROM stop;`, shown: "Senza parentesi", say: "Moretti non si è mai iscritto, e riceve la mail: a Lecco nessuno ha controllato." },
      { try: `(SELECT name FROM lecco UNION SELECT name FROM como) INTERSECT SELECT name FROM news;`, shown: "Senza l'ultimo except", say: "Weber aveva chiesto di non ricevere più niente." },
      { try: `(SELECT name FROM lecco INTERSECT SELECT name FROM como) INTERSECT SELECT name FROM news EXCEPT SELECT name FROM stop;`, shown: "lecco INTERSECT como", say: "«Lecco **o** Como» vuol dire almeno uno dei due. Così resta solo chi va in entrambi." },
    ],
    twin: {
      open: `La banca offre un deposito a chi ha un risparmio (\`SAV\`) **o** un money market (\`MM\`), purché abbia anche un conto corrente (\`CHK\`), e non abbia già un certificato (\`CD\`).`, ask: `Scrivi la query: solo \`cust_id\`, ognuno una volta.`,
      work: { type: "sql", db: PRODUCTS, others: [PRODUCTS_B], tones: INK, show: ["account"], rows: 10, start: ``, want: `(SELECT cust_id\n FROM account\n WHERE product_cd = 'SAV'\n UNION\n SELECT cust_id\n FROM account\n WHERE product_cd = 'MM')\nINTERSECT\nSELECT cust_id\nFROM account\nWHERE product_cd = 'CHK'\nEXCEPT\nSELECT cust_id\nFROM account\nWHERE product_cd = 'CD';` },
      solution: "«Risparmio o money market» riguarda la stessa tabella, quindi le prime due query si possono scrivere come una sola, con `WHERE product_cd IN ('SAV', 'MM')`. Le parentesi non servono più, e la query è più corta.",
    },
  },
];
