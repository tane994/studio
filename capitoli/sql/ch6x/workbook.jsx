// Esercizi sul capitolo 6 di Learning SQL, che insegna le query composte: quasi tutto SQL, sui quaderni di tre negozi e sulla banca del libro
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { SCENES, CHECKS } from "./scenes.jsx";
export { DEFS } from "./draw.jsx";
export { SCENES, CHECKS };

export const META = {
  id: "beaulieu-6-esercizi", lang: "it", book: "Learning SQL, capitolo 6", title: "Gli insiemi: gli esercizi",
  search: "Esercizi interattivi sul capitolo 6 di Learning SQL: union, union all, intersect, except, except all, order by e parentesi. Le query vengono eseguite nella pagina.",
  theory: { title: "Gli insiemi", url: "https://claude.ai/artifact/F51CSpFximTxJF7JwEc8S5" },
  credit: "Accompagna la teoria di *Gli insiemi*, che segue il capitolo 6 di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009). Esercizi, casi e disegni sono originali; i nomi della banca vengono dalle tabelle del libro.",
  start: {
    open: `Una query composta sbagliata di solito non dà errori. **Butta via** righe uguali che erano due cose diverse, mescola due colonne, o calcola prima il pezzo che doveva venire dopo. Quindi si comincia contando le righe a mano, poi si sistemano query che sembrano giuste, e poi si scrive. I tre esercizi del libro ci sono, un po' cambiati.`,
    scene: "quaderni", title: "Tre negozi, tre quaderni", caption: "È sempre il noleggio di Marta. Ogni negozio ha la sua tabella di clienti, con il nome del negozio.",
    text: `**Come funziona.**

• La tua query viene eseguita, e si confronta **quello che esce**. Puoi scriverla come vuoi: se le righe e le colonne sono quelle, va bene. Poi viene provata su altri dati, scelti apposta per scoprire le risposte giuste per caso.
• Una query composta si costruisce a pezzi. Esegui la prima metà da sola, poi la seconda, poi tutte e due.
• Se ti blocchi, apri **un indizio alla volta**. Dopo la soluzione c'è un **gemello**: stesso ragionamento, altri dati.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi. Se il livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
// Le query composte hanno tanti passaggi: sul telefono i puntini vanno a capo
export const STYLE = `.wb .steps{flex:0 1 auto;max-width:100%}.wb .steps .marks{flex-wrap:wrap;min-width:0}`;
