// Learning SQL, appendice B: MySQL Extensions to the SQL Language, le pagine 273–276 e 279–280. Una parte per file, nell'ordine del libro.
import * as a from "./p1.jsx";
import * as b from "./p2.jsx";
export { DEFS } from "./draw.jsx";

const PARTS = [a, b];
const S = (n, id) => ({ title: `Capitolo ${n}`, url: `https://claude.ai/artifact/${id}` });
export const META = {
  id: "beaulieu-b", lang: "it", book: "Learning SQL, appendice B", title: "I primi tre, e la riga che c'è già",
  search: "Tutorial interattivo sull'appendice B di Learning SQL: limit, offset, classifiche, pari merito, paginazione, upsert, on conflict, on duplicate key update, replace, delete con order by e limit.",
  credit: "Segue le pagine 273–276 e 279–280 dell'appendice B, *MySQL Extensions to the SQL Language*, di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009), O'Reilly. Testi e disegni sono originali. I conti vengono dal libro, le visite e gli accessi sono inventati; i risultati li calcola la pagina, e sono stati confrontati con PostgreSQL.",
  series: [S(1, "SEXZj2QybKaG5gRrSdR8js"), S(2, "FYMUvQXcDemJB9QVWSCng4"), S(3, "QXy5jss4vQg7jxAduMvHmb"), S(4, "U2Dq2dtm6owV63Lm3ixCFd"), S(5, "HmVKGJi9KgzQc3cfaYWjqM"), S(6, "F51CSpFximTxJF7JwEc8S5"), S(8, "MjrGmgwGisg3CKcsgijbdz"), S(9, "Dbi4yrUjDRdVX2vGue5JQD"), S(10, "QgFdsMvc5RiJpWeQNskbAc"), S(11, "MsnwujGMY4fdaLVor1AoAj")],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = ".tut table code{font-size:13.5px}.tut *{font-variant-ligatures:none}";
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "L'appendice in undici frasi, nell'ordine del libro",
    items: [
      { text: "`LIMIT n` è un massimo, e si scrive per ultimo.", to: "massimo" },
      { text: "Senza `order by`, le prime tre sono tre qualsiasi.", to: "quali" },
      { text: "`limit` arriva dopo filtri, gruppi e ordine: non cambia i valori.", to: "ultima" },
      { text: "`OFFSET` salta. Si conta da zero.", to: "saltare" },
      { text: "Se i dati si muovono, meglio «dopo l'ultimo che ho visto».", to: "pagine" },
      { text: "Per i peggiori si gira l'ordine.", to: "classifica" },
      { text: "Alla pari `limit` sceglie a caso: `WITH TIES`, o un secondo criterio.", to: "parimerito" },
      { text: "Upsert: inserisce, o aggiorna se la chiave c'è già.", to: "upsert" },
      { text: "Fra il controllo e la scrittura può passare qualcun altro.", to: "corsa" },
      { text: "`REPLACE` cancella e reinserisce, con tutto quello che ne segue.", to: "replace" },
      { text: "Cancellare i più vecchi è una classifica, con una `delete` attaccata.", to: "vecchi" },
    ],
    challenge: {
      q: "Un gioco tiene il **record** di ogni giocatore: `record` (`giocatore_id` chiave primaria, `punti`, `giorno`). A fine partita il programma fa una `select`; se il giocatore non c'è fa `insert`, se c'è e ha meno punti fa `update`. In home page mostra i primi dieci, con `SELECT * FROM record ORDER BY punti DESC LIMIT 10`. Trova i due punti deboli, e scrivi in PostgreSQL l'istruzione unica di fine partita.",
      hint: "corsa",
      solution: `1. **Controlla e poi scrive.** Con due partite che finiscono insieme, da due telefoni, [la domanda e la scrittura si incrociano](#corsa): o un errore di chiave, o un record buono coperto da uno peggiore.
2. **I pari merito.** Se il decimo e l'undicesimo hanno gli stessi punti, [chi entra è un caso](#parimerito), e può cambiare a ogni ricarica. Basta un secondo criterio: \`ORDER BY punti DESC, giorno, giocatore_id\`, così passa chi ci è arrivato prima.

\`INSERT INTO record (giocatore_id, punti, giorno) VALUES (7, 1200, '2026-08-01') ON CONFLICT (giocatore_id) DO UPDATE SET punti = excluded.punti, giorno = excluded.giorno WHERE excluded.punti > record.punti;\`

La \`where\` in fondo è la novità: l'aggiornamento parte solo se il punteggio nuovo è più alto. Altrimenti la riga resta com'era, e non è un errore.`,
    },
    leftOut: [
      "**`into outfile`**, che scrive il risultato in un file sul server (pagine 276–278): nella selezione c'è solo l'inizio.",
      "La fine dell'appendice, dopo la pagina 280: come l'autore arriva a scegliere quante righe cancellare, e gli `update` e le `delete` su più tabelle insieme.",
      "Al contrario, nel libro **non ci sono**: le righe [alla pari](#parimerito), le [pagine](#pagine), i [due sportelli](#corsa), tutto quello che riguarda PostgreSQL, e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
