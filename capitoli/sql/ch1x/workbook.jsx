// Esercizi sul capitolo 1 di Learning SQL, che è un'introduzione: idee, meccanismi, progetti, scelte da difendere. Nessuna query da scrivere
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { SCENES, CHECKS } from "./scenes.jsx";
export { DEFS } from "./draw.jsx";
export { SCENES, CHECKS };

export const META = {
  id: "beaulieu-1-esercizi", lang: "it", book: "Learning SQL, capitolo 1", title: "Tabelle e legami: gli esercizi",
  search: "Esercizi interattivi sul capitolo 1 di Learning SQL: riconoscere come sono legate le informazioni, trovare gli errori in una spiegazione, seguire una query dal codice al disco, prevedere quando un indice conviene, dividere un foglio in tabelle, difendere le scelte. Nessuna query da scrivere.",
  theory: { title: "Da dove vengono le tabelle", url: "https://claude.ai/artifact/SEXZj2QybKaG5gRrSdR8js" },
  credit: "Accompagna la teoria di *Da dove vengono le tabelle*, che segue il capitolo 1 di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009). Esercizi, casi e disegni sono originali.",
  start: {
    open: `Il capitolo 1 racconta da dove vengono le tabelle, che forma devono avere, e chi decide come trovare le righe. Le query le fa solo vedere: a scriverle si comincia dopo. Quindi **qui non c'è nessuna query da scrivere**. Ci sono cose da riconoscere, spiegazioni da correggere, passi da seguire, tabelle da progettare e scelte da difendere.`,
    scene: "posti", title: "Due posti: una biblioteca e un hotel", caption: "Tocca un posto e guarda che cosa ci succede. In mezzo c'è anche [un'officina](#officina), una volta sola.",
    text: `**Come funziona.**

• La regola la conosci, il caso è nuovo. Se con la teoria e un po' di ragionamento non ci arrivi, è l'esercizio che è sbagliato: segnalo in fondo alla pagina.
• Se ti blocchi, apri **un indizio alla volta**. Ognuno dice da dove viene, e la lezione si riapre qui accanto.
• Ogni risposta si può cambiare quando vuoi. Dopo la soluzione c'è spesso un **gemello**: stesso ragionamento, altri dati. È lì che si vede se è rimasto.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi, e per la simulazione di colloquio. Se un livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
export const STYLE = `.wb .again3{display:grid;gap:14px;margin-top:16px}`;
