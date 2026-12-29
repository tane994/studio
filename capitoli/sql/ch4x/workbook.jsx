// Esercizi sul capitolo 4 di Learning SQL, che insegna i filtri: quasi tutto SQL, sulla banca del libro e su un noleggio di biciclette
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { SCENES, CHECKS } from "./scenes.jsx";
export { DEFS } from "./draw.jsx";
export { SCENES, CHECKS };

export const META = {
  id: "beaulieu-4-esercizi", lang: "it", book: "Learning SQL, capitolo 4", title: "Filtrare: gli esercizi",
  search: "Esercizi interattivi sul capitolo 4 di Learning SQL: scrivere e correggere condizioni con AND, OR, NOT, BETWEEN, IN, NOT IN, LIKE, IS NULL. Le query vengono eseguite nella pagina.",
  theory: { title: "Filtrare: chi passa e chi no", url: "https://claude.ai/artifact/U2Dq2dtm6owV63Lm3ixCFd" },
  credit: "Accompagna la teoria di *Filtrare: chi passa e chi no*, che segue il capitolo 4 di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009). Esercizi, casi e disegni sono originali; le righe della banca vengono dalle tabelle del libro.",
  start: {
    open: `Una condizione sbagliata quasi mai dà errore. Dà **righe sbagliate**, o ne perde una, e nessuno te lo dice. Per questo qui metà degli esercizi parte da una query che sembra funzionare. Prima leggi, poi sistemi, poi scrivi da zero. Le espressioni regolari il libro le mostra soltanto: ti chiedo di leggerne una, non di scriverla.`,
    scene: "rastrelliera", title: "Le bici di Marta, scelte in quattro modi", caption: "Il noleggio è quello degli esercizi del capitolo 3, con una colonna in più: la data dell'ultima revisione.",
    text: `**Come funziona.**

• La tua query viene eseguita, e si confronta **quello che esce**. Puoi scriverla come vuoi: se le righe e le colonne sono quelle, va bene. Poi viene provata su altri dati, scelti apposta sui bordi.
• Eseguire non costa niente. Fallo spesso, anche solo per guardare.
• Se ti blocchi, apri **un indizio alla volta**. Dopo la soluzione c'è un **gemello**: stesso ragionamento, altri dati.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi. Se il livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
