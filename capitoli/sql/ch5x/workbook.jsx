// Esercizi sul capitolo 5 di Learning SQL, che insegna i join: quasi tutto SQL, sulla banca del libro e su un noleggio di biciclette
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { SCENES, CHECKS } from "./scenes.jsx";
export { DEFS } from "./draw.jsx";
export { SCENES, CHECKS };

export const META = {
  id: "beaulieu-5-esercizi", lang: "it", book: "Learning SQL, capitolo 5", title: "Più tabelle: gli esercizi",
  search: "Esercizi interattivi sul capitolo 5 di Learning SQL: scrivere e correggere inner join, tre o più tabelle, la stessa tabella due volte, self-join, join su un intervallo. Le query vengono eseguite nella pagina.",
  theory: { title: "Mettere insieme più tabelle", url: "https://claude.ai/artifact/HmVKGJi9KgzQc3cfaYWjqM" },
  credit: "Accompagna la teoria di *Mettere insieme più tabelle*, che segue il capitolo 5 di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009). Esercizi, casi e disegni sono originali; le righe della banca vengono dalle tabelle del libro.",
  start: {
    open: `Un join sbagliato di solito parte lo stesso. Dà **righe in più**, o ne perde qualcuna, o attacca a una riga i dati di un'altra. Per questo si comincia prevedendo quante righe escono, poi si sistemano query che sembrano giuste, e solo dopo si scrive da zero. Tre esercizi sono quelli del libro, un po' cambiati.`,
    scene: "negozi", title: "I tre negozi di Marta", caption: "Il noleggio è quello degli altri capitoli. Adesso una bici si può prendere in un negozio e riportare in un altro.",
    text: `**Come funziona.**

• La tua query viene eseguita, e si confronta **quello che esce**. Puoi scriverla come vuoi: se le righe e le colonne sono quelle, va bene. Poi viene provata su altri dati, scelti apposta per scoprire le risposte giuste per caso.
• Eseguire non costa niente. Fallo spesso, anche solo per guardare.
• Se ti blocchi, apri **un indizio alla volta**. Dopo la soluzione c'è un **gemello**: stesso ragionamento, altri dati.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi. Se il livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
