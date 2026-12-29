// Learning SQL, capitolo 3: Query Primer. Una parte per file, nell'ordine del libro.
import * as a from "./p1.jsx";
import * as b from "./p2.jsx";
import * as c from "./p3.jsx";
export { DEFS } from "./draw.jsx";

const PARTS = [a, b, c];
export const META = {
  id: "beaulieu-3", lang: "it", book: "Learning SQL, capitolo 3", title: "Le prime query, pezzo per pezzo",
  search: "Tutorial interattivo sul capitolo 3 di Learning SQL: connessione, controlli del server, clausole di una select, colonne, espressioni, alias, distinct, from, subquery, viste, join, where con and e or, group by, order by.",
  credit: "Segue il capitolo 3, *Query Primer*, di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009), O'Reilly. Testi e disegni sono originali. Tabelle e dati vengono dal libro; i risultati li calcola la pagina, e sono stati confrontati con PostgreSQL 16.",
  series: [{ title: "Capitolo 1", url: "https://claude.ai/artifact/SEXZj2QybKaG5gRrSdR8js" }, { title: "Capitolo 2", url: "https://claude.ai/artifact/FYMUvQXcDemJB9QVWSCng4" }],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = ".tut table code{font-size:13.5px}";
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in quindici frasi, nell'ordine del libro",
    items: [
      { text: "Prima di ogni query c'è una connessione, con il suo numero.", to: "connessione" },
      { text: "Il server controlla permessi e sintassi, poi l'ottimizzatore sceglie un piano.", to: "controlli" },
      { text: "Il risultato è una tabella. Può anche avere zero righe, e non è un errore.", to: "risposta" },
      { text: "Le clausole sono sei, e `select` è fra le ultime a essere valutata.", to: "clausole" },
      { text: "`select` decide la larghezza del risultato, non l'altezza.", to: "select" },
      { text: "Letterali, espressioni e funzioni si calcolano riga per riga.", to: "pezzi" },
      { text: "Un alias dà un nome a quello che non ne ha uno.", to: "etichette" },
      { text: "`DISTINCT` guarda la riga intera, e non è gratis.", to: "doppioni" },
      { text: "In `from` stanno tabelle permanenti, temporanee e virtuali.", to: "tipi" },
      { text: "Una vista è una query conservata: dietro c'è sempre la tabella vera.", to: "vista" },
      { text: "Due tabelle si collegano dicendo dopo `on` quali colonne devono corrispondere.", to: "legame" },
      { text: "Con `and` devono essere vere tutte le condizioni, con `or` ne basta una.", to: "where" },
      { text: "Se mescoli `and` e `or`, servono le parentesi.", to: "parentesi" },
      { text: "Senza `order by` nessun ordine è garantito; con due colonne, la seconda decide i pareggi.", to: "ordine" },
      { text: "Nel codice si ordina per nome, non per posizione.", to: "posizione" },
    ],
    challenge: {
      q: "Una pagina «Ultimi clienti contattati» usa questa query: `SELECT DISTINCT * FROM contact WHERE owner_id = 4 AND kind = 'call' OR kind = 'email' ORDER BY 3 DESC`. Gli utenti si lamentano: vedono contatti di altri, e da ieri, quando è stata aggiunta una colonna alla tabella, l'ordine è strano. Che cosa non va, e come la riscriveresti?",
      hint: "parentesi",
      solution: `1. **Contatti di altri.** \`and\` viene [prima di \`or\`](#parentesi): la query prende le chiamate del proprietario 4, più **tutte** le email di chiunque. Serve \`owner_id = 4 AND (kind = 'call' OR kind = 'email')\`.
2. **L'ordine strano.** \`ORDER BY 3\` è [una posizione](#posizione). Con \`*\` la terza colonna è la terza della tabella, e da ieri è un'altra. Va scritto il nome, per esempio \`contacted_at DESC\`.
3. **L'asterisco.** Una pagina che mostra quattro campi non ha bisogno di [tutte le colonne](#select), e quella nuova adesso arriva fino al browser.
4. **Distinct.** Se nella tabella c'è una chiave primaria, con \`*\` due righe uguali **non possono esistere**. Qui \`DISTINCT\` [fa solo lavorare il server](#doppioni). Probabilmente qualcuno lo ha aggiunto quando ha visto troppe righe, e il motivo era il punto 1.

\`SELECT contact_id, name, kind, contacted_at FROM contact WHERE owner_id = 4 AND (kind = 'call' OR kind = 'email') ORDER BY contacted_at DESC, contact_id;\``,
    },
    leftOut: [
      "Gli **esercizi** in fondo al capitolo (3-1 … 3-4): la pratica è nel workbook, con casi nuovi.",
      "Il rimando dell'autore a *High Performance MySQL* e ai libri sull'ottimizzazione.",
      "`group by`, `having`, i join e le subquery sono solo **presentati**, come nel libro: hanno i capitoli 8, 5, 10 e 9.",
      "Al contrario, nel libro **non ci sono**: le risposte di PostgreSQL, i [quattro casi](#controlli) dei controlli con i loro messaggi, i [costi](#controlli) misurati, la [vista](#vista) che cambia insieme alla tabella, la query con i [nomi mescolati](#nomignoli), le due versioni [senza parentesi](#parentesi), l'ordine con le [colonne scambiate](#ordine), la [colonna aggiunta](#posizione), e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
