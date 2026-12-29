// Esercizi sul capitolo 10 di Learning SQL, che insegna outer, cross e natural join: quasi tutto SQL, sui noleggi di Marta e sulla banca del libro
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { SCENES, CHECKS } from "./scenes.jsx";
export { DEFS } from "./draw.jsx";
export { SCENES, CHECKS };

export const META = {
  id: "beaulieu-10-esercizi", lang: "it", book: "Learning SQL, capitolo 10", title: "I join che non perdono righe: gli esercizi",
  search: "Esercizi interattivi sul capitolo 10 di Learning SQL: left e right join, condizioni in on e in where, anti-join, self outer join, cross join, giorni a zero, natural join. Le query vengono eseguite nella pagina.",
  theory: { title: "I join che non perdono righe", url: "https://claude.ai/artifact/QgFdsMvc5RiJpWeQNskbAc" },
  credit: "Accompagna la teoria di *I join che non perdono righe*, che segue il capitolo 10 di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009). Esercizi, casi e disegni sono originali; i nomi della banca vengono dalle tabelle del libro.",
  start: {
    open: `Marta chiede quante volte è uscita ogni bici, e riceve un elenco di tre. Ne ha quattro. L'elenco non ha errori: ha **una riga in meno**, e nessuno gliel'ha detto. Quasi tutti gli esercizi sono così. I quattro del libro ci sono, un po' cambiati.`,
    scene: "vetrina", title: "Quattro bici, sei scontrini", caption: "Le bici e i noleggi di Marta.",
    text: `**Come funziona.**

• La tua query viene eseguita, e si confronta **quello che esce**. \`left join\` o \`left outer join\`, e l'ordine delle righe, fanno lo stesso, se l'esercizio non dice altro.
• Prima di scrivere, chiediti quante righe ti aspetti. È il controllo che salva più spesso.
• Ogni risposta viene provata anche su altri dati. Se ti blocchi, apri **un indizio alla volta**. Dopo la soluzione c'è un **gemello**.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi. Se il livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
// Le query hanno tanti passaggi: sul telefono i puntini vanno a capo
export const STYLE = `.wb .steps{flex:0 1 auto;max-width:100%}.wb .steps .marks{flex-wrap:wrap;min-width:0}`;
