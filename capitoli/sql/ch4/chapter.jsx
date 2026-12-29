// Learning SQL, capitolo 4: Filtering. Una parte per file, nell'ordine del libro.
import * as a from "./p1.jsx";
import * as b from "./p2.jsx";
import * as c from "./p3.jsx";
export { DEFS } from "./draw.jsx";

const PARTS = [a, b, c];
export const META = {
  id: "beaulieu-4", lang: "it", book: "Learning SQL, capitolo 4", title: "Filtrare: chi passa e chi no",
  search: "Tutorial interattivo sul capitolo 4 di Learning SQL: condizioni di filtro, and, or, not, parentesi, uguaglianza, disuguaglianza, intervalli, between, in, not in, like, caratteri jolly, espressioni regolari, null.",
  credit: "Segue il capitolo 4, *Filtering*, di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009), O'Reilly. Testi e disegni sono originali. Tabelle e dati vengono dal libro; i risultati li calcola la pagina, e sono stati confrontati con PostgreSQL 16.",
  series: [{ title: "Capitolo 1", url: "https://claude.ai/artifact/SEXZj2QybKaG5gRrSdR8js" }, { title: "Capitolo 2", url: "https://claude.ai/artifact/FYMUvQXcDemJB9QVWSCng4" }, { title: "Capitolo 3", url: "https://claude.ai/artifact/QXy5jss4vQg7jxAduMvHmb" }],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = ".tut table code{font-size:13.5px}.tut *{font-variant-ligatures:none}";
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in sedici frasi, nell'ordine del libro",
    items: [
      { text: "`where` vale per `select`, `update` e `delete`. Senza, si lavora su tutte le righe.", to: "alcune" },
      { text: "Con `and` devono essere vere tutte le condizioni.", to: "and" },
      { text: "Con `or` ne basta una, e due vanno bene lo stesso.", to: "or" },
      { text: "`and` e `or` insieme: sempre con le parentesi.", to: "parentesi" },
      { text: "Per togliere un `not`, rovescia le condizioni e scambia `and` con `or`.", to: "not" },
      { text: "Una condizione è fatta di espressioni unite da operatori.", to: "pezzi" },
      { text: "Lo stesso segno uguale lega le righe in `on` e le sceglie in `where`.", to: "uguale" },
      { text: "Prima di una `delete`, una `select` con la stessa condizione.", to: "cancellare" },
      { text: "`between`: prima il limite più basso, e gli estremi sono compresi.", to: "between" },
      { text: "Le stringhe si confrontano un carattere alla volta: `'1000'` viene prima di `'999'`.", to: "stringhe" },
      { text: "`in` sostituisce una fila di `or`.", to: "in" },
      { text: "La lista di `in` può scriverla una subquery.", to: "insubquery" },
      { text: "`_` vale un carattere, `%` quanti ne servono.", to: "jolly" },
      { text: "Le espressioni regolari dicono di più, ma ogni server ha il suo operatore.", to: "regex" },
      { text: "Null non è uguale a niente: si cerca con `is null`.", to: "isnull" },
      { text: "Anche `!=` perde le righe con null.", to: "sfugge" },
    ],
    challenge: {
      q: "Devi togliere gli inviti scaduti nel 2025 e mai accettati. Un collega ha scritto: `DELETE FROM invite WHERE expires_at BETWEEN '2025-12-31' AND '2025-01-01' AND accepted_at = NULL OR status != 'kept'`. La colonna `expires_at` contiene anche l'ora, e `status` può essere null. Che cosa farebbe, e come la riscriveresti?",
      hint: "parentesi",
      solution: `1. **Che cosa farebbe davvero.** I due pezzi uniti da \`and\` non sono mai veri, per i motivi 2 e 3. Ma \`or\` ha [un filo tutto suo](#parentesi): vengono cancellati **tutti** gli inviti con uno stato diverso da \`kept\`, anche quelli accettati, di qualunque anno.
2. **L'intervallo.** I limiti sono [al contrario](#between), quindi è vuoto. E anche al dritto \`'2025-12-31'\` perderebbe quasi tutto l'ultimo giorno, perché c'è l'ora.
3. **Il null.** \`accepted_at = NULL\` [non è mai vero](#isnull). Serve \`IS NULL\`.
4. **Lo stato.** \`status != 'kept'\` [non vede](#sfugge) gli inviti senza stato. Se vanno tolti anche quelli, bisogna dirlo.

Prima [guarda](#cancellare), con una \`select\`. Poi, se le righe sono quelle giuste:

\`DELETE FROM invite WHERE expires_at >= '2025-01-01' AND expires_at < '2026-01-01' AND accepted_at IS NULL AND (status <> 'kept' OR status IS NULL);\``,
    },
    leftOut: [
      "Gli **esercizi** in fondo al capitolo (4-1 … 4-4): la pratica è nel workbook, con casi nuovi.",
      "Il rimando dell'autore a *Mastering Regular Expressions* di Jeffrey Friedl.",
      "`having` è solo nominato, come nel libro: ha il capitolo 8. Le transazioni hanno il 12.",
      "Al contrario, nel libro **non ci sono**: la [coda di messaggi](#alcune), la clausola [senza parentesi](#parentesi), la condizione [riscritta male](#not), i [conti chiusi](#cancellare) e il prodotto [IRA](#insubquery), i [confronti lettera per lettera](#stringhe), due dei tre [formati](#forma), tre delle quattro [espressioni regolari](#regex) e la sintassi di PostgreSQL, la [terza luce](#isnull), e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
