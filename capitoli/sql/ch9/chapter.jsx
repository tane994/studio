// Learning SQL, capitolo 9: Subqueries. Una parte per file, nell'ordine del libro.
import * as a from "./p1.jsx";
import * as b from "./p2.jsx";
import * as c from "./p3.jsx";
export { DEFS } from "./draw.jsx";

const PARTS = [a, b, c];
export const META = {
  id: "beaulieu-9", lang: "it", book: "Learning SQL, capitolo 9", title: "Query dentro altre query",
  search: "Tutorial interattivo sul capitolo 9 di Learning SQL: subquery scalari, in, not in e i null, all, any, subquery correlate, exists, update e delete, subquery in from, in having, in select.",
  credit: "Segue il capitolo 9, *Subqueries*, di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009), O'Reilly. Testi e disegni sono originali. Tabelle e dati vengono dal libro; i risultati li calcola la pagina, e sono stati confrontati con PostgreSQL 16.",
  series: [{ title: "Capitolo 1", url: "https://claude.ai/artifact/SEXZj2QybKaG5gRrSdR8js" }, { title: "Capitolo 2", url: "https://claude.ai/artifact/FYMUvQXcDemJB9QVWSCng4" }, { title: "Capitolo 3", url: "https://claude.ai/artifact/QXy5jss4vQg7jxAduMvHmb" }, { title: "Capitolo 4", url: "https://claude.ai/artifact/U2Dq2dtm6owV63Lm3ixCFd" }, { title: "Capitolo 5", url: "https://claude.ai/artifact/HmVKGJi9KgzQc3cfaYWjqM" }, { title: "Capitolo 6", url: "https://claude.ai/artifact/F51CSpFximTxJF7JwEc8S5" }, { title: "Capitolo 8", url: "https://claude.ai/artifact/MjrGmgwGisg3CKcsgijbdz" }],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = ".tut table code{font-size:13.5px}.tut *{font-variant-ligatures:none}";
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in quattordici frasi, nell'ordine del libro",
    items: [
      { text: "La subquery sta fra parentesi. Il suo risultato dura quanto l'istruzione.", to: "dentro" },
      { text: "Non correlata: lavora da sola. Correlata: usa una colonna di fuori.", to: "tipi" },
      { text: "Dopo `=`, una riga sola: due sono un errore.", to: "scalare" },
      { text: "`in` chiede se il valore è nella lista. I doppioni non contano.", to: "lista" },
      { text: "`not in` con un `null` nella lista: zero righe.", to: "null" },
      { text: "`< all` è sotto il minimo, `> any` è sopra il minimo.", to: "any" },
      { text: "Le coppie si confrontano intere: `(a, b) in (…)`.", to: "coppie" },
      { text: "Correlata: una domanda per ogni riga candidata.", to: "correlata" },
      { text: "`exists`: basta una riga, e non fa copie.", to: "campanello" },
      { text: "Un `update` senza rete scrive `null` dove non trova niente.", to: "modificare" },
      { text: "In `from` una subquery è una tabella con un nome.", to: "cavalletti" },
      { text: "Le righe che mancano si possono fabbricare con `union all`.", to: "salvadanai" },
      { text: "Le query annidate si leggono dal centro.", to: "bambole" },
      { text: "In `select` riempie una colonna, non toglie righe.", to: "colonna" },
    ],
    challenge: {
      q: "Una biblioteca ha `lettore` (`id`, `nome`, `presentato_da`), dove `presentato_da` è l'id di un altro lettore, o null, e `prestito` (`id`, `lettore_id`, `giorno`). Servono i lettori che **non hanno mai presentato nessuno**, con il numero dei loro prestiti, anche se è zero. Un collega scrive: `SELECT l.nome, COUNT(*) FROM lettore l INNER JOIN prestito p ON p.lettore_id = l.id WHERE l.id NOT IN (SELECT presentato_da FROM lettore) GROUP BY l.nome`. Quali problemi trovi, e come la scriveresti?",
      hint: "null",
      solution: `1. **\`NOT IN\` con i null.** Basta un lettore arrivato da solo, e la lista contiene un \`null\`: [zero righe](#null). Serve \`not exists\`, oppure un filtro nella subquery.
2. **Chi ha zero prestiti sparisce.** L'\`inner join\` tiene solo chi ne ha almeno uno. Una [subquery in \`select\`](#colonna) conta senza togliere righe.
3. **\`GROUP BY l.nome\`** mette insieme [due lettori omonimi](#compiti).

\`SELECT l.id, l.nome, (SELECT COUNT(*) FROM prestito p WHERE p.lettore_id = l.id) prestiti FROM lettore l WHERE NOT EXISTS (SELECT 1 FROM lettore x WHERE x.presentato_da = l.id);\`

Il primo problema nasconde gli altri due: finché non esce nessuna riga, nessuno si accorge che ne mancano.`,
    },
    leftOut: [
      "Gli **esercizi** in fondo al capitolo (da 9-1 a 9-4): la pratica è nel workbook, con casi nuovi.",
      "Le formule per ricalcolare i saldi dai movimenti: anche il libro le lascia in sospeso, fino al capitolo 11.",
      "Alcuni risultati stampati per intero: i 19 conti di [not exists](#campanello) e gli 11 del report [per compito](#compiti).",
      "Al contrario, nel libro **non ci sono**: la coppia [(2, 13)](#coppie), `< any` e `> all`, il confronto fra `exists` e [un join](#campanello), i confini mobili dei [salvadanai](#salvadanai), l'errore sul prodotto nella [insert](#modulo), la tabella «Quale scegliere», e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
