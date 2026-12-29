// Esercizi sul capitolo 11 di Learning SQL, che insegna le espressioni case: quasi tutto SQL, sui noleggi di Marta e sulla banca del libro
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { SCENES, CHECKS } from "./scenes.jsx";
export { DEFS } from "./draw.jsx";
export { SCENES, CHECKS };

export const META = {
  id: "beaulieu-11-esercizi", lang: "it", book: "Learning SQL, capitolo 11", title: "Una query che sa scegliere: gli esercizi",
  search: "Esercizi interattivi sul capitolo 11 di Learning SQL: case, else, null, righe che diventano colonne, somme con condizioni, exists, divisione per zero, update. Le query vengono eseguite nella pagina.",
  theory: { title: "Una query che sa scegliere", url: "https://claude.ai/artifact/MsnwujGMY4fdaLVor1AoAj" },
  credit: "Accompagna la teoria di *Una query che sa scegliere*, che segue il capitolo 11 di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009). Esercizi, casi e disegni sono originali; i nomi della banca vengono dalle tabelle del libro.",
  start: {
    open: `Marta vuole i cartellini nuovi per le bici: non il prezzo, ma la fascia. Quattro bici sono facili. La quinta un prezzo **non ce l'ha ancora**, e un \`case\` scritto in fretta la mette fra le economiche. Quasi tutti gli esercizi sono così: funzionano, finché non arriva la riga che non avevi previsto. I due del libro ci sono, un po' cambiati.`,
    scene: "cartellini", title: "Cinque cartellini", caption: "Le bici di Marta.",
    text: `**Come funziona.**

• La tua query viene eseguita, e si confronta **quello che esce**. Se ottieni lo stesso risultato con un'altra strada, per esempio \`coalesce\`, va bene lo stesso, se l'esercizio non dice altro.
• Prima di scrivere, cerca la riga strana: il \`null\`, lo zero, il tipo che non è in elenco. C'è quasi sempre.
• Ogni risposta viene provata anche su altri dati. Se ti blocchi, apri **un indizio alla volta**. Dopo la soluzione c'è un **gemello**.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi. Se il livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
// Le query hanno tanti passaggi: sul telefono i puntini vanno a capo
export const STYLE = `.wb .steps{flex:0 1 auto;max-width:100%}.wb .steps .marks{flex-wrap:wrap;min-width:0}`;
