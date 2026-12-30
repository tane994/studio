// Esercizi sul capitolo 6 di Computer Networking: reti locali, data center, e il viaggio di una richiesta
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { netStyle } from "./net.jsx";
import { viewStyle } from "./views.jsx";
export { SCENES, CHECKS } from "./scenes.jsx";

export const META = {
  id: "kurose-6-esercizi", lang: "it", book: "Reti di calcolatori, capitolo 6", title: "Data center, e il viaggio di una richiesta: gli esercizi",
  search: "Esercizi interattivi sul capitolo 6 di Computer Networking: switch, ARP, reti di data center, load balancer, e il viaggio di una richiesta web. Guasti da localizzare, trame da leggere, tempi da prevedere.",
  theory: { title: "Data center, e il viaggio di una richiesta", url: "https://claude.ai/artifact/SDLwVF9zKdGKqNK5QJ9Jc1" },
  credit: "Accompagna la teoria sulle sezioni 6.6 e 6.7 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Esercizi, casi e disegni sono originali.",
  start: {
    open: `Il capitolo 6 guarda la rete da vicino: lo switch dietro la scrivania, il data center dove gira un sito, e tutto quello che succede fra i due quando premi Invio. Qui lo usi **su un caso solo**: il Teatro Aurora, che vende biglietti alle casse e online. Localizzi un guasto, leggi una trama, prevedi quanto dura una copia. Alla fine rispondi alla domanda più famosa dei colloqui.`,
    scene: "teatro", title: "Il Teatro Aurora", caption: "Le casse in piazza, il sito in un data center: due reti, e una strada in mezzo.",
    text: `**Come funziona.**

• La regola la conosci, il caso è nuovo. Se con la teoria e un po' di ragionamento non ci arrivi, è l'esercizio che è sbagliato: segnalo in fondo alla pagina.
• Se ti blocchi, apri **un indizio alla volta**. Ognuno dice da dove viene, e la lezione si riapre qui accanto.
• Per i conti va bene carta e penna, o una calcolatrice. I numeri sono scelti perché tornino.
• Ogni risposta si può cambiare quando vuoi. Dopo la soluzione c'è spesso un **gemello**: stesso ragionamento, altri dati. È lì che si vede se è rimasto.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi, e per la simulazione di colloquio. Se un livello era sbagliato, il prossimo capitolo si regola.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
export const STYLE = netStyle + viewStyle;
