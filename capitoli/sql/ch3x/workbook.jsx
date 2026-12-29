// Esercizi sul capitolo 3 di Learning SQL, che insegna le prime query: quasi tutto SQL, sulla banca del libro e su un noleggio di biciclette
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { SCENES, CHECKS } from "./scenes.jsx";
export { DEFS } from "./draw.jsx";
export { SCENES, CHECKS };

export const META = {
  id: "beaulieu-3-esercizi", lang: "it", book: "Learning SQL, capitolo 3", title: "Le prime query: gli esercizi",
  search: "Esercizi interattivi sul capitolo 3 di Learning SQL: leggere, correggere e scrivere query con SELECT, WHERE, AND e OR, DISTINCT, alias, espressioni e ORDER BY. Le query vengono eseguite nella pagina.",
  theory: { title: "Le prime query, pezzo per pezzo", url: "https://claude.ai/artifact/QXy5jss4vQg7jxAduMvHmb" },
  credit: "Accompagna la teoria di *Le prime query, pezzo per pezzo*, che segue il capitolo 3 di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009). Esercizi, casi e disegni sono originali; le righe della banca vengono dalle tabelle del libro.",
  start: {
    open: `Il capitolo 3 è quello in cui si comincia a **scrivere query**. Quindi prima se ne legge qualcuna, poi se ne completano e se ne correggono quattro, e infine se ne scrivono da zero. Gruppi, subquery e viste il libro qui li mostra soltanto: ti chiedo di leggerli, non di scriverli. Di join ne completi uno, come fa fare l'autore.`,
    scene: "posti", title: "La banca, e un noleggio di biciclette", caption: "Tocca un lato per vedere che cosa ci succede.",
    text: `**Come funziona.**

• La tua query viene eseguita, e si confronta **quello che esce**. Puoi scriverla come vuoi: se le righe e le colonne sono quelle, va bene. Poi viene provata su altri dati, che non hai visto.
• Eseguire non costa niente. Fallo spesso, anche solo per guardare.
• Se ti blocchi, apri **un indizio alla volta**. Dopo la soluzione c'è spesso un **gemello**: stesso ragionamento, altri dati.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi. Se il livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
