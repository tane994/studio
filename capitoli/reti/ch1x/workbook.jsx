// Esercizi sul capitolo 1 di Computer Networking: di che cosa è fatta un'attesa
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { netStyle } from "./net.jsx";
export { SCENES, CHECKS } from "./scenes.jsx";

export const META = {
  id: "kurose-1-esercizi", lang: "it", book: "Reti di calcolatori, capitolo 1", title: "Dove se ne va il tempo: gli esercizi",
  search: "Esercizi interattivi sulla sezione 1.4 di Computer Networking: ritardi, code, perdite, traceroute, throughput. Reclami da riconoscere, passi da mettere in fila, tracce e preventivi da correggere, file da prevedere, scelte da difendere.",
  theory: { title: "Dove se ne va il tempo", url: "https://claude.ai/artifact/RcwX1Ni1zPZYheVadkTtG8" },
  credit: "Accompagna la teoria sulla sezione 1.4 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Esercizi, casi e disegni sono originali.",
  start: {
    open: `La sezione 1.4 dà un nome a ogni pezzo di un'attesa. Qui li usi **su un caso solo**: Radio Molo, una piccola radio di Genova con un microfono sul faro, un archivio lontano e una linea che non basta mai. Riconosci di quale attesa si tratta, correggi chi legge male una traccia, prevedi file e trasferimenti prima di vederli. Alla fine difendi due scelte, come in un colloquio.`,
    scene: "molo", title: "Radio Molo", caption: "Ogni suono del faro attraversa due router prima di arrivare in onda.",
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
