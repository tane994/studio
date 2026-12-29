// Esercizi sul capitolo 8 di Learning SQL, che insegna a raggruppare: quasi tutto SQL, sui noleggi di Marta e sulla banca del libro
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { SCENES, CHECKS } from "./scenes.jsx";
export { DEFS } from "./draw.jsx";
export { SCENES, CHECKS };

export const META = {
  id: "beaulieu-8-esercizi", lang: "it", book: "Learning SQL, capitolo 8", title: "Raggruppare: gli esercizi",
  search: "Esercizi interattivi sul capitolo 8 di Learning SQL: group by, having, count distinct, null, rollup. Le query vengono eseguite nella pagina.",
  theory: { title: "Raggruppare e riassumere", url: "https://claude.ai/artifact/MjrGmgwGisg3CKcsgijbdz" },
  credit: "Accompagna la teoria di *Raggruppare e riassumere*, che segue il capitolo 8 di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009). Esercizi, casi e disegni sono originali; i nomi della banca vengono dalle tabelle del libro.",
  start: {
    open: `Un totale sbagliato ha lo stesso aspetto di uno giusto: è un numero in una casella. Per questo si comincia **dicendo prima** quante righe devono uscire, poi si sistemano query che danno numeri credibili e falsi, e poi si scrive. I quattro esercizi del libro ci sono, un po' cambiati.`,
    scene: "scontrini", title: "Otto scontrini sul bancone", caption: "I noleggi di Marta: quando, e quanto. Ogni scontrino è una riga di `rental`.",
    text: `**Come funziona.**

• La tua query viene eseguita, e si confronta **quello che esce**. Puoi scriverla come vuoi: se le righe e le colonne sono quelle, va bene. Poi viene provata su altri dati, scelti apposta per scoprire le risposte giuste per caso.
• Prima di raggruppare, esegui la query **senza** \`group by\` e guarda le righe. Sono quelle che finiranno nei mucchi.
• Se ti blocchi, apri **un indizio alla volta**. Dopo la soluzione c'è un **gemello**: stesso ragionamento, altri dati.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi. Se il livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
// Le query hanno tanti passaggi: sul telefono i puntini vanno a capo
export const STYLE = `.wb .steps{flex:0 1 auto;max-width:100%}.wb .steps .marks{flex-wrap:wrap;min-width:0}`;
