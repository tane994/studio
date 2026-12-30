// Esercizi sul capitolo 3 di Computer Networking: il livello di trasporto
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { netStyle } from "./net.jsx";
export { SCENES, CHECKS } from "./scenes.jsx";

export const META = {
  id: "kurose-3-esercizi", lang: "it", book: "Reti di calcolatori, capitolo 3", title: "Il livello di trasporto: gli esercizi",
  search: "Esercizi interattivi sul capitolo 3 di Computer Networking: UDP, TCP e QUIC. Trasporti da scegliere, connessioni da seguire, catture da correggere, timeout e finestre da prevedere, scelte da difendere.",
  theory: { title: "Il livello di trasporto", url: "https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH" },
  credit: "Accompagna la teoria sulle sezioni 3.1, 3.3, 3.5 e 3.8 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Esercizi, casi e disegni sono originali.",
  start: {
    open: `Il capitolo 3 spiega come si ricava qualcosa di affidabile da una rete che non lo è. Qui lo usi **su un caso solo**: il Rifugio Alba, a 2.600 metri, con un ponte radio che ogni tanto perde un pacchetto. Scegli il trasporto giusto, capisci chi sta frenando una copia, leggi una cattura, prevedi quando riparte un segmento perso. Alla fine difendi due scelte, come in un colloquio.`,
    scene: "rifugio", title: "Il Rifugio Alba", caption: "Foto, allarmi e prenotazioni passano tutti dallo stesso ponte radio.",
    text: `**Come funziona.**

• La regola la conosci, il caso è nuovo. Se con la teoria e un po' di ragionamento non ci arrivi, è l'esercizio che è sbagliato: segnalo in fondo alla pagina.
• Se ti blocchi, apri **un indizio alla volta**. Ognuno dice da dove viene, e la lezione si riapre qui accanto.
• Per i conti va bene carta e penna, o una calcolatrice. I numeri sono scelti perché tornino.
• Ogni risposta si può cambiare quando vuoi. Dopo la soluzione c'è spesso un **gemello**: stesso ragionamento, altri dati. È lì che si vede se è rimasto.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi, e per la simulazione di colloquio. Se un livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
export const STYLE = netStyle;
