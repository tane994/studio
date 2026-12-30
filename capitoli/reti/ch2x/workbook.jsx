// Esercizi sul capitolo 2 di Computer Networking: chi parla con chi, chi ha risposto, quanto si aspetta
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { netStyle } from "./net.jsx";
export { SCENES, CHECKS } from "./scenes.jsx";

export const META = {
  id: "kurose-2-esercizi", lang: "it", book: "Reti di calcolatori, capitolo 2", title: "Il livello applicativo: gli esercizi",
  search: "Esercizi interattivi sul capitolo 2 di Computer Networking: DNS, HTTP, cache, cookie, CDN, streaming. Passi da mettere in fila, guasti da riconoscere, spiegazioni da correggere, previsioni da controllare, scelte da difendere.",
  theory: { title: "Il livello applicativo", url: "https://claude.ai/artifact/Q45pr5xF7bYTveo47J61YB" },
  credit: "Accompagna la teoria sulle sezioni 2.1, 2.2, 2.4 e 2.6 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Esercizi, casi e disegni sono originali.",
  start: {
    open: `Il capitolo 2 è fatto quasi tutto di meccanismi: nomi che diventano indirizzi, richieste, copie, code. Qui li usi **su un caso solo, dall'inizio alla fine**: Palco, un sito che vende biglietti per i concerti. Segui i passi, riconosci i guasti, correggi chi spiega male, prevedi quanto si aspetta. Alla fine difendi tre scelte, come in un colloquio.`,
    scene: "palco", title: "Palco", caption: "Il sito vende biglietti, e la sera dei concerti lo usano tutti insieme.",
    text: `**Come funziona.**

• La regola la conosci, il caso è nuovo. Se con la teoria e un po' di ragionamento non ci arrivi, è l'esercizio che è sbagliato: segnalo in fondo alla pagina.
• Se ti blocchi, apri **un indizio alla volta**. Ognuno dice da dove viene, e la lezione si riapre qui accanto.
• Ogni risposta si può cambiare quando vuoi. Dopo la soluzione c'è spesso un **gemello**: stesso ragionamento, altri dati. È lì che si vede se è rimasto.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi, e per la simulazione di colloquio. Se un livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
export const STYLE = `${netStyle}
.wb .duo{display:grid;grid-template-columns:minmax(150px,1fr) 2.4fr;gap:12px}@media(max-width:560px){.wb .duo{grid-template-columns:minmax(0,1fr)}}`;
