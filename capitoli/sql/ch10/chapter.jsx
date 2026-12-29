// Learning SQL, capitolo 10: Joins Revisited. Una parte per file, nell'ordine del libro.
import * as a from "./p1.jsx";
import * as b from "./p2.jsx";
export { DEFS } from "./draw.jsx";

const PARTS = [a, b];
export const META = {
  id: "beaulieu-10", lang: "it", book: "Learning SQL, capitolo 10", title: "I join che non perdono righe",
  search: "Tutorial interattivo sul capitolo 10 di Learning SQL: outer join, left e right, condizioni in on e in where, tre tabelle, self outer join, cross join, tabelle di date, natural join.",
  credit: "Segue il capitolo 10, *Joins Revisited*, di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009), O'Reilly. Testi e disegni sono originali. Tabelle e dati vengono dal libro; i risultati li calcola la pagina, e sono stati confrontati con PostgreSQL 16.",
  series: [{ title: "Capitolo 1", url: "https://claude.ai/artifact/SEXZj2QybKaG5gRrSdR8js" }, { title: "Capitolo 2", url: "https://claude.ai/artifact/FYMUvQXcDemJB9QVWSCng4" }, { title: "Capitolo 3", url: "https://claude.ai/artifact/QXy5jss4vQg7jxAduMvHmb" }, { title: "Capitolo 4", url: "https://claude.ai/artifact/U2Dq2dtm6owV63Lm3ixCFd" }, { title: "Capitolo 5", url: "https://claude.ai/artifact/HmVKGJi9KgzQc3cfaYWjqM" }, { title: "Capitolo 6", url: "https://claude.ai/artifact/F51CSpFximTxJF7JwEc8S5" }, { title: "Capitolo 8", url: "https://claude.ai/artifact/MjrGmgwGisg3CKcsgijbdz" }, { title: "Capitolo 9", url: "https://claude.ai/artifact/Dbi4yrUjDRdVX2vGue5JQD" }],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = ".tut table code{font-size:13.5px}.tut *{font-variant-ligatures:none}";
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in dodici frasi, nell'ordine del libro",
    items: [
      { text: "L'inner join perde chi non trova un compagno, e non lo dice.", to: "mancano" },
      { text: "L'outer join lo tiene, con dei `null` al posto del compagno.", to: "resta" },
      { text: "`left`: comanda la tabella a sinistra di join. `right`: quella a destra.", to: "verso" },
      { text: "In `on` scegli i compagni, in `where` togli le righe.", to: "filtro" },
      { text: "`left join` più `is null`: chi non ce l'ha.", to: "filtro" },
      { text: "Outer join in fila: un inner join in fondo può disfarli.", to: "tre" },
      { text: "In un self-join la cima dell'albero si salva solo con un outer join.", to: "capo" },
      { text: "Da `left` a `right` cambia la domanda, non solo il numero di righe.", to: "contrario" },
      { text: "`cross join`: tutte le combinazioni, volute.", to: "incrocio" },
      { text: "Incrociando le cifre si fabbricano numeri, e dai numeri i giorni.", to: "cifre" },
      { text: "Per contare gli zeri: tutti i giorni a comandare, e `count(colonna)`.", to: "zeri" },
      { text: "`natural join` guarda solo i nomi. Meglio di no.", to: "naturale" },
    ],
    challenge: {
      q: "Una palestra ha `corso` (`id`, `nome`), `iscrizione` (`corso_id`, `socio_id`, `anno`) e `socio` (`id`, `nome`). Serve l'elenco di **tutti** i corsi con il numero di iscritti del 2026, zero compreso. Un collega scrive: `SELECT c.nome, COUNT(*) FROM corso c LEFT JOIN iscrizione i ON i.corso_id = c.id INNER JOIN socio s ON s.id = i.socio_id WHERE i.anno = 2026 GROUP BY c.nome`. Quanti errori trovi, e come la scriveresti?",
      hint: "filtro",
      solution: `1. **\`WHERE i.anno = 2026\`** toglie i corsi senza iscritti: per loro \`i.anno\` è \`null\`. La condizione va [in \`on\`](#filtro).
2. **L'\`inner join\` con \`socio\`** li toglierebbe comunque: \`i.socio_id\` è \`null\`, e non trova nessuno. È l'[inner join in fondo](#tre). E qui \`socio\` non serve nemmeno: del socio non mostri niente.
3. **\`COUNT(*)\`** darebbe 1 ai corsi vuoti. Serve [una colonna di \`iscrizione\`](#zeri).
4. \`GROUP BY c.nome\` unisce due corsi con lo stesso nome: meglio aggiungere \`c.id\`.

\`SELECT c.id, c.nome, COUNT(i.socio_id) iscritti FROM corso c LEFT JOIN iscrizione i ON i.corso_id = c.id AND i.anno = 2026 GROUP BY c.id, c.nome;\`

I primi due errori nascondono il terzo: finché i corsi vuoti non escono, nessuno vede che il loro numero sarebbe sbagliato.`,
    },
    leftOut: [
      "Gli **esercizi** in fondo al capitolo (da 10-1 a 10-4): la pratica è nel workbook, con casi nuovi.",
      "Alcuni risultati stampati per intero, come i 24 conti con i nomi completi e le 366 date: nelle figure ce n'è una parte.",
      "Il testo per intero della [subquery `account_ind`](#tre) e degli elenchi di [cifre](#cifre), che nel libro occupano una pagina ciascuno.",
      "Al contrario, nel libro **non ci sono**: la lezione su [on e where](#filtro), `full outer join`, l'[inner join in fondo](#tre) alla catena, le versioni sbagliate del [conteggio per giorno](#zeri), il [natural join](#naturale) fra `product` e `product_type`, la tabella «Dalla domanda al join», e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
