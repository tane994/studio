// Learning SQL, capitolo 6: Working with Sets. Una parte per file, nell'ordine del libro.
import * as a from "./p1.jsx";
import * as b from "./p2.jsx";
export { DEFS } from "./draw.jsx";

const PARTS = [a, b];
export const META = {
  id: "beaulieu-6", lang: "it", book: "Learning SQL, capitolo 6", title: "Gli insiemi",
  search: "Tutorial interattivo sul capitolo 6 di Learning SQL: insiemi, query composte, union, union all, intersect, except, except all, order by, precedenza e parentesi.",
  credit: "Segue il capitolo 6, *Working with Sets*, di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009), O'Reilly. Testi e disegni sono originali. Tabelle e dati vengono dal libro; i risultati li calcola la pagina, e sono stati confrontati con PostgreSQL 16.",
  series: [{ title: "Capitolo 1", url: "https://claude.ai/artifact/SEXZj2QybKaG5gRrSdR8js" }, { title: "Capitolo 2", url: "https://claude.ai/artifact/FYMUvQXcDemJB9QVWSCng4" }, { title: "Capitolo 3", url: "https://claude.ai/artifact/QXy5jss4vQg7jxAduMvHmb" }, { title: "Capitolo 4", url: "https://claude.ai/artifact/U2Dq2dtm6owV63Lm3ixCFd" }, { title: "Capitolo 5", url: "https://claude.ai/artifact/HmVKGJi9KgzQc3cfaYWjqM" }],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = ".tut table code{font-size:13.5px}.tut *{font-variant-ligatures:none}";
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in dodici frasi, nell'ordine del libro",
    items: [
      { text: "Unione, intersezione, differenza: tre domande su due cerchi.", to: "cerchi" },
      { text: "Le operazioni si combinano, una dentro l'altra.", to: "mistero" },
      { text: "Stesso numero di colonne, tipi compatibili, accoppiate per posizione.", to: "colonne" },
      { text: "Due righe sono uguali se lo sono in tutte le colonne scelte.", to: "composta" },
      { text: "`union all` somma le righe e non guarda.", to: "unionall" },
      { text: "`union` toglie i doppioni, e per farlo lavora di più.", to: "union" },
      { text: "`intersect` tiene quello che c'è in tutte e due.", to: "intersect" },
      { text: "`except` toglie la seconda dalla prima: l'ordine conta.", to: "except" },
      { text: "`except all` cancella le copie una per una.", to: "exceptall" },
      { text: "Un solo `order by`, in fondo, con i nomi della prima query.", to: "ordinare" },
      { text: "Si calcola dall'alto in basso: `union` pulisce solo quello che è già arrivato.", to: "precedenza" },
      { text: "`intersect` passa davanti. Le parentesi mettono tutti d'accordo.", to: "parentesi" },
    ],
    challenge: {
      q: "Un negozio online ha `iscritto` (`email`, `nome`) per la newsletter, `ordine` (`id`, `email`, `data`) e `disiscritto` (`email`, `data`). Per una campagna servono gli indirizzi di chi è iscritto **oppure** ha ordinato, tranne chi si è disiscritto, ognuno una volta sola e in ordine alfabetico. Un collega ha scritto: `SELECT email, nome FROM iscritto UNION ALL SELECT email FROM ordine EXCEPT SELECT email FROM disiscritto`. Quanti problemi trovi, e come la scriveresti?",
      hint: "colonne",
      solution: `1. **Le colonne.** Due di qua, una di là: [non parte](#colonne). Serve solo \`email\`. Se tieni anche il nome, la stessa persona scritta in due modi [diventa due righe](#composta).
2. **I doppioni.** Chi ha ordinato cinque volte c'è cinque volte. Qui \`except\`, che arriva per ultimo, [toglie anche quelli](#except), quindi \`union all\` va bene. Però lo sai solo se ci hai pensato: \`union\` lo dice a chi legge.
3. **L'ordine degli operatori.** \`union\` ed \`except\` vanno [dall'alto in basso](#precedenza), ed è quello che vuoi: prima tutti, poi via i disiscritti. Le [parentesi](#parentesi) lo rendono evidente.
4. **L'ordine delle righe.** Manca l'[order by](#ordinare).

\`(SELECT email FROM iscritto UNION SELECT email FROM ordine) EXCEPT SELECT email FROM disiscritto ORDER BY email;\`

Un ultimo dubbio, che SQL non risolve: \`Ada@x.it\` e \`ada@x.it\` per il server sono due indirizzi.`,
    },
    leftOut: [
      "Gli **esercizi** in fondo al capitolo (6-1, 6-2 e 6-3): la pratica è nel workbook, con casi nuovi.",
      "Le descrizioni complete di `product` e `customer`: qui ci sono [i nomi e i tipi](#colonne) delle colonne.",
      "L'elenco completo dei risultati da 9, 13 e 17 righe: qui sono [cartoncini](#unionall) e [mucchi](#precedenza).",
      "Al contrario, nel libro **non ci sono**: i due circoli, il confronto fra [nomi, cognomi e numeri](#composta), `except` [al contrario](#except), la query [senza parentesi](#parentesi), e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
