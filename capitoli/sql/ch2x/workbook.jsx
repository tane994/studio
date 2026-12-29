// Esercizi sul capitolo 2 di Learning SQL, che insegna a scrivere: quasi tutto SQL, sulle tabelle del libro e su una palestra
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import * as e from "./e.jsx";
import { SCENES, CHECKS } from "./scenes.jsx";
export { DEFS } from "./draw.jsx";
export { SCENES, CHECKS };

export const META = {
  id: "beaulieu-2-esercizi", lang: "it", book: "Learning SQL, capitolo 2", title: "Costruire e riempire: gli esercizi",
  search: "Esercizi interattivi sul capitolo 2 di Learning SQL: scrivere CREATE TABLE con chiavi e vincoli, inserire, aggiornare e cancellare righe, leggere gli errori di PostgreSQL, convertire le date. Quasi tutto SQL da scrivere, eseguito nella pagina.",
  theory: { title: "Costruire una tabella, e riempirla", url: "https://claude.ai/artifact/FYMUvQXcDemJB9QVWSCng4" },
  credit: "Accompagna la teoria di *Costruire una tabella, e riempirla*, che segue il capitolo 2 di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009). Esercizi, casi e disegni sono originali; le persone e i loro cibi vengono dalle tabelle del libro.",
  start: {
    open: `Il capitolo 2 insegna a **scrivere**: creare una tabella, riempirla, cambiarla, svuotarla. Quindi qui si scrive. In undici esercizi su quindici c'è dell'SQL da mettere a posto o da fare da zero, e gira davvero, con gli errori veri di PostgreSQL. Negli altri si legge, si riconosce, e una volta si difende una scelta.`,
    scene: "posti", title: "Le tabelle del libro, e una palestra", caption: "Tocca un lato per vedere che cosa ci succede.",
    text: `**Come funziona.**

• Quando scrivi una tabella non viene confrontata con la mia. **Arrivano delle righe**, giuste e sbagliate, e si guarda quali fa entrare. Ogni modo di scriverla va bene, se le righe finiscono dove devono.
• Eseguire non costa niente: a ogni prova le tabelle tornano com'erano.
• Se ti blocchi, apri **un indizio alla volta**. Dopo la soluzione c'è spesso un **gemello**: stesso ragionamento, altri dati.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi. Se un livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d, e].flatMap((p) => p.exercises);
