// Learning SQL, capitolo 8: Grouping and Aggregates. Una parte per file, nell'ordine del libro.
import * as a from "./p1.jsx";
import * as b from "./p2.jsx";
export { DEFS } from "./draw.jsx";

const PARTS = [a, b];
export const META = {
  id: "beaulieu-8", lang: "it", book: "Learning SQL, capitolo 8", title: "Raggruppare e riassumere",
  search: "Tutorial interattivo sul capitolo 8 di Learning SQL: group by, funzioni di aggregazione, count distinct, null, più colonne, rollup, cube, having.",
  credit: "Segue il capitolo 8, *Grouping and Aggregates*, di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009), O'Reilly. Testi e disegni sono originali. Tabelle e dati vengono dal libro; i risultati li calcola la pagina, e sono stati confrontati con PostgreSQL 16.",
  series: [{ title: "Capitolo 1", url: "https://claude.ai/artifact/SEXZj2QybKaG5gRrSdR8js" }, { title: "Capitolo 2", url: "https://claude.ai/artifact/FYMUvQXcDemJB9QVWSCng4" }, { title: "Capitolo 3", url: "https://claude.ai/artifact/QXy5jss4vQg7jxAduMvHmb" }, { title: "Capitolo 4", url: "https://claude.ai/artifact/U2Dq2dtm6owV63Lm3ixCFd" }, { title: "Capitolo 5", url: "https://claude.ai/artifact/HmVKGJi9KgzQc3cfaYWjqM" }, { title: "Capitolo 6", url: "https://claude.ai/artifact/F51CSpFximTxJF7JwEc8S5" }],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = ".tut table code{font-size:13.5px}.tut *{font-variant-ligatures:none}";
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in tredici frasi, nell'ordine del libro",
    items: [
      { text: "Una casella per ogni valore, una riga per casella.", to: "mucchi" },
      { text: "`where` arriva prima dei gruppi, `having` dopo.", to: "primadopo" },
      { text: "Cinque funzioni: `max`, `min`, `avg`, `sum`, `count`.", to: "funzioni" },
      { text: "Una colonna della `select` sta in `group by`, oppure dentro una funzione.", to: "impliciti" },
      { text: "`count(distinct …)`: valori diversi, non righe.", to: "distinti" },
      { text: "Prima il calcolo su ogni riga, poi la funzione.", to: "espressioni" },
      { text: "I null si saltano. Solo `count(*)` li conta.", to: "null" },
      { text: "Dopo «per ogni» c'è la colonna da raggruppare.", to: "unacolonna" },
      { text: "Con due colonne, un gruppo per ogni coppia che esiste.", to: "piucolonne" },
      { text: "Anche un'espressione può fare i gruppi: l'anno di una data.", to: "perespressioni" },
      { text: "`rollup` e `cube` aggiungono i totali, con `null` al posto di «tutti».", to: "rollup" },
      { text: "Condizioni sulle righe in `where`, sui gruppi in `having`.", to: "having" },
      { text: "`having` può usare numeri che non mostri.", to: "nascoste" },
    ],
    challenge: {
      q: "Una scuola ha `lezione` (`id`, `insegnante`, `materia`, `giorno`, `presenti`), dove `presenti` è null se nessuno ha fatto l'appello. La preside chiede: «Per ogni insegnante e materia, quante lezioni ha fatto nel 2026 e quanti presenti in media, ma solo chi ne ha fatte almeno dieci». Un collega scrive: `SELECT insegnante, materia, COUNT(presenti), AVG(presenti) FROM lezione WHERE COUNT(*) >= 10 GROUP BY insegnante`. Quanti problemi trovi, e come la scriveresti?",
      hint: "having",
      solution: `1. **\`COUNT(*) >= 10\` in \`where\`.** I gruppi [non ci sono ancora](#primadopo): va in \`having\`.
2. **\`materia\` non è in \`group by\`.** È nella \`select\` senza funzione, quindi [il server si ferma](#impliciti). E la preside l'ha chiesta: «per ogni insegnante **e** materia» sono [due colonne](#piucolonne).
3. **Manca il 2026.** L'anno è scritto su ogni lezione, quindi va in [where](#having).
4. **\`COUNT(presenti)\`** conta solo le lezioni [con l'appello](#null). Le lezioni fatte sono \`COUNT(*)\`.

\`SELECT insegnante, materia, COUNT(*) lezioni, COUNT(presenti) con_appello, AVG(presenti) media FROM lezione WHERE giorno >= '2026-01-01' AND giorno < '2027-01-01' GROUP BY insegnante, materia HAVING COUNT(*) >= 10;\`

La colonna \`con_appello\` non l'aveva chiesta nessuno. Ma una media su due appelli, accanto a trenta lezioni, è bene che si veda.`,
    },
    leftOut: [
      "Gli **esercizi** in fondo al capitolo (da 8-1 a 8-4): la pratica è nel workbook, con casi nuovi.",
      "I risultati di `rollup` e `cube` stampati per intero, 21 e 25 righe: qui sono una [tavola con i totali](#rollup).",
      "Di `extract` c'è solo l'anno: le altre funzioni per le date sono nel capitolo 7, che non è nel percorso.",
      "Al contrario, nel libro **non ci sono**: i tre conti con le [due formule](#espressioni), il filtro sul saldo nei [due setacci](#having), `grouping()`, `date_trunc` e `coalesce`, e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
