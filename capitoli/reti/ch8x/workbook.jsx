// Esercizi sul capitolo 8 di Computer Networking: crittografia, integrità, certificati, TLS
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { netStyle } from "./net.jsx";
import { viewStyle } from "./views.jsx";
export { SCENES, CHECKS } from "./scenes.jsx";

export const META = {
  id: "kurose-8-esercizi", lang: "it", book: "Reti di calcolatori, capitolo 8", title: "Sicurezza: gli esercizi",
  search: "Esercizi interattivi sul capitolo 8 di Computer Networking: cifrari, RSA, Diffie-Hellman, firme, certificati e TLS. Errori da trovare in un programma, chiavi da scegliere, attacchi da prevedere.",
  theory: { title: "Parlare in segreto davanti a tutti", url: "https://claude.ai/artifact/Kd2oWrCjrajKMdmuG7UhME" },
  credit: "Accompagna la teoria sulle sezioni 8.2, 8.3, 8.4 e 8.6 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Esercizi, casi e disegni sono originali.",
  start: {
    open: `Il capitolo 8 costruisce la sicurezza un pezzo alla volta: ogni attrezzo rimedia al difetto di quello prima. Qui gli attrezzi sono già tutti sul tavolo, e bisogna **scegliere quello giusto**. Il caso è uno solo: lo studio del notaio Ferri, che ha segreti da custodire e firme da difendere. Trudy, naturalmente, sta sul filo.`,
    scene: "studio", title: "Lo studio del notaio Ferri", caption: "Atti che partono dalla scrivania, un archivio lontano, e qualcuno sul percorso.",
    text: `**Come funziona.**

• La regola la conosci, il caso è nuovo. Se con la teoria e un po' di ragionamento non ci arrivi, è l'esercizio che è sbagliato: segnalo in fondo alla pagina.
• Se ti blocchi, apri **un indizio alla volta**. Ognuno dice da dove viene, e la lezione si riapre qui accanto.
• Per i conti va bene carta e penna, o una calcolatrice. I numeri sono piccoli apposta, e per le chiavi vere sarebbero ridicoli.
• Ogni risposta si può cambiare quando vuoi. Dopo la soluzione c'è spesso un **gemello**: stesso ragionamento, altri dati. È lì che si vede se è rimasto.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per ripassare, e per la simulazione di colloquio su tutto il libro.` },
};
export const EXERCISES = [a, b, c, d].flatMap((p) => p.exercises);
export const STYLE = netStyle + viewStyle;
