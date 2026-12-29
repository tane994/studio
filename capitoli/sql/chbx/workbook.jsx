// Esercizi sul appendice B di Learning SQL, che insegna limit e upsert: quasi tutto SQL, sui noleggi di Marta e sulla banca del libro
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { SCENES, CHECKS } from "./scenes.jsx";
export { DEFS } from "./draw.jsx";
export { SCENES, CHECKS };

export const META = {
  id: "beaulieu-b-esercizi", lang: "it", book: "Learning SQL, appendice B", title: "I primi tre, e la riga che c'è già: gli esercizi",
  search: "Esercizi interattivi sull'appendice B di Learning SQL: limit, offset, classifiche, pari merito, paginazione, upsert con on conflict, replace, delete dei più vecchi. Le query vengono eseguite nella pagina.",
  theory: { title: "I primi tre, e la riga che c'è già", url: "https://claude.ai/artifact/7EXESuG2hsnaPq2T7zDNGa" },
  credit: "Accompagna la teoria di *I primi tre, e la riga che c'è già*, che segue l'appendice B di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009). Esercizi, casi e disegni sono originali; i nomi della banca vengono dalle tabelle del libro.",
  start: {
    open: `Marta vuole in vetrina le tre bici più noleggiate di agosto. Volta e Lario sono sicure. Al terzo posto ce ne sono due, **con lo stesso numero di noleggi**, e un \`limit 3\` ne sceglie una senza dire perché. È metà di questi esercizi: chiedere poche righe, ma sempre quelle giuste. L'altra metà è scrivere una riga senza sapere se c'è già.`,
    scene: "vetrina", title: "Tre posti in vetrina", caption: "I noleggi di agosto, dai tre negozi di Marta.",
    text: `**Come funziona.**

• La tua istruzione viene eseguita, e si confronta **quello che esce**, o la tabella che resta. Risponde PostgreSQL: le forme che esistono solo in MySQL danno errore.
• Prima di scrivere, chiediti: e se due righe fossero **pari**? E se la riga ci fosse **già**?
• Ogni risposta viene provata anche su altri dati. Se ti blocchi, apri **un indizio alla volta**. Dopo la soluzione c'è un **gemello**.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi. Learning SQL finisce qui.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
// Le query hanno tanti passaggi: sul telefono i puntini vanno a capo
export const STYLE = `.wb .steps{flex:0 1 auto;max-width:100%}.wb .steps .marks{flex-wrap:wrap;min-width:0}`;
