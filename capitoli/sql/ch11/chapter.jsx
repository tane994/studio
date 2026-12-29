// Learning SQL, capitolo 11: Conditional Logic. Una parte per file, nell'ordine del libro.
import * as a from "./p1.jsx";
import * as b from "./p2.jsx";
export { DEFS } from "./draw.jsx";

const PARTS = [a, b];
const S = (n, id) => ({ title: `Capitolo ${n}`, url: `https://claude.ai/artifact/${id}` });
export const META = {
  id: "beaulieu-11", lang: "it", book: "Learning SQL, capitolo 11", title: "Una query che sa scegliere",
  search: "Tutorial interattivo sul capitolo 11 di Learning SQL: espressione case, forma breve, righe che diventano colonne, somme con condizioni, exists, divisione per zero, update, null.",
  credit: "Segue il capitolo 11, *Conditional Logic*, di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009), O'Reilly. Testi e disegni sono originali. Tabelle e dati vengono dal libro, tranne i movimenti delle lezioni 8 e 12; i risultati li calcola la pagina, e sono stati confrontati con PostgreSQL 16.",
  series: [S(1, "SEXZj2QybKaG5gRrSdR8js"), S(2, "FYMUvQXcDemJB9QVWSCng4"), S(3, "QXy5jss4vQg7jxAduMvHmb"), S(4, "U2Dq2dtm6owV63Lm3ixCFd"), S(5, "HmVKGJi9KgzQc3cfaYWjqM"), S(6, "F51CSpFximTxJF7JwEc8S5"), S(8, "MjrGmgwGisg3CKcsgijbdz"), S(9, "Dbi4yrUjDRdVX2vGue5JQD"), S(10, "QgFdsMvc5RiJpWeQNskbAc")],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = ".tut table code{font-size:13.5px}.tut *{font-variant-ligatures:none}";
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in dodici frasi, nell'ordine del libro",
    items: [
      { text: "Un `case` sceglie un valore, riga per riga. Non toglie righe.", to: "bivio" },
      { text: "Vince la prima condizione vera: le più strette vanno in alto.", to: "ordine" },
      { text: "Senza `else` esce `null`. I valori devono avere un tipo comune.", to: "nessuno" },
      { text: "Dopo `then` può esserci una subquery, e parte solo se serve.", to: "cassetti" },
      { text: "La forma breve confronta sempre con `=`: il `null` non lo trova.", to: "breve" },
      { text: "Una somma di 1 e 0 per colonna: le righe diventano colonne.", to: "colonne" },
      { text: "`sum` vuole `else 0`. `count` e `avg` no.", to: "contare" },
      { text: "Dentro una somma il `case` può girare il segno, o mettere zero.", to: "segno" },
      { text: "`exists` dopo `when`: sì o no accanto a ogni riga.", to: "esiste" },
      { text: "Proteggi i denominatori: `nullif(x, 0)`.", to: "zero" },
      { text: "In un `update`, l'`else` che manca scrive `null`.", to: "aggiorna" },
      { text: "Un `null` rovina tutta la formula: `coalesce`, con un numero neutro.", to: "null" },
    ],
    challenge: {
      q: "Una scuola ha `voto` (`studente_id`, `materia`, `valore`), dove `valore` è `null` se lo studente era assente. Serve **una riga per studente** con la media di matematica, la media di storia e il numero di assenze. Un collega scrive `AVG(CASE WHEN materia = 'mat' THEN valore ELSE 0 END)` per la prima, e `COUNT(CASE WHEN valore IS NULL THEN 1 ELSE 0 END)` per la terza. Che cosa danno? E come si scrive tutta la query?",
      hint: "contare",
      solution: `1. **La media è troppo bassa.** I voti di storia entrano come zeri, e contano. Senza \`else\` diventano \`null\`, e [\`avg\` li salta](#contare). Le assenze sono già \`null\`: vanno bene così.
2. **Le assenze sono troppe**: \`count\` conta anche gli zeri, quindi esce il numero di tutte le righe. O \`sum\` con \`else 0\`, o \`count\` senza \`else\`.
3. Una riga per studente la dà \`group by\`, [le colonne le danno i \`case\`](#colonne).

\`SELECT studente_id, AVG(CASE WHEN materia = 'mat' THEN valore END) mat, AVG(CASE WHEN materia = 'sto' THEN valore END) sto, SUM(CASE WHEN valore IS NULL THEN 1 ELSE 0 END) assenze FROM voto GROUP BY studente_id;\`

Per uno studente senza voti di storia la media è \`null\`, ed è giusto. Uno zero sarebbe un voto che nessuno gli ha dato.`,
    },
    leftOut: [
      "Gli **esercizi** in fondo al capitolo (11-1 e 11-2): la pratica è nel workbook, con casi nuovi.",
      "Alcuni risultati stampati per intero, come le 24 [quote](#zero) per prodotto: nelle figure diventano torte.",
      "Al contrario, nel libro **non ci sono**: i cartellini senza [else](#nessuno), il `null` nella [forma breve](#breve), la lezione su [count e sum](#contare), i movimenti del conto 13, `nullif`, il `case` in [order by e group by](#posto), e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
