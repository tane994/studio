// Esercizi sul capitolo 4 di Computer Networking: IP e gli indirizzi
import * as a from "./a.jsx";
import * as b from "./b.jsx";
import * as c from "./c.jsx";
import * as d from "./d.jsx";
import { STYLE as readyStyle, ready } from "./ready.jsx";
import { netStyle } from "./net.jsx";
import { viewStyle } from "./views.jsx";
export { SCENES, CHECKS } from "./scenes.jsx";

export const META = {
  id: "kurose-4-esercizi", lang: "it", book: "Reti di calcolatori, capitolo 4", title: "IP e gli indirizzi: gli esercizi",
  search: "Esercizi interattivi sul capitolo 4 di Computer Networking: IP, subnet, CIDR, DHCP, NAT, IPv6. Indirizzi da riconoscere, header da leggere, tabelle da prevedere, blocchi da tagliare, scelte da difendere.",
  theory: { title: "IP e gli indirizzi", url: "https://claude.ai/artifact/8782f6rVu1igAeG1fqMwvH" },
  credit: "Accompagna la teoria sulla sezione 4.3 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Esercizi, casi e disegni sono originali.",
  start: {
    open: `Il capitolo 4 spiega come un datagramma trova la strada, e da dove arrivano gli indirizzi. Qui lo usi **su un caso solo**: il Campeggio Riva, sul lago, con tre router, troppi telefoni e una sede lontana. Leggi un header, conti le subnet, scegli la riga giusta di una tabella, tagli un blocco fra tre clienti. Alla fine spieghi due guasti a chi non è del mestiere.`,
    scene: "campeggio", title: "Il Campeggio Riva", caption: "Reception, bar e spiaggia: tre router, e un indirizzo solo verso Internet.",
    text: `**Come funziona.**

• La regola la conosci, il caso è nuovo. Se con la teoria e un po' di ragionamento non ci arrivi, è l'esercizio che è sbagliato: segnalo in fondo alla pagina.
• Se ti blocchi, apri **un indizio alla volta**. Ognuno dice da dove viene, e la lezione si riapre qui accanto.
• Per i prefissi servono carta e penna: scrivi in bit **solo il numero dove il prefisso finisce a metà**.
• Ogni risposta si può cambiare quando vuoi. Dopo la soluzione c'è spesso un **gemello**: stesso ragionamento, altri dati. È lì che si vede se è rimasto.`,
  },
  end: { open: `Qui c'è com'è andata ogni prova. Copia il riepilogo e incollalo in chat a Claude: dai punti deboli si parte per i prossimi esercizi, e per la simulazione di colloquio. Se un livello era sbagliato, il prossimo capitolo si regola.` },
};
const R = Object.fromEntries(ready.map((e) => [e.id, e])), A = Object.fromEntries(a.exercises.map((e) => [e.id, e]));
export const EXERCISES = [A["chi-lavora"], A["che-indirizzo"], A["chi-lo-ferma"], R["primo-secondo"], A["il-ritorno"], ...b.exercises, ...c.exercises, R["la-regata"], R["stesso-blocco"], R["tre-clienti"], R["partita-in-casa"], ...d.exercises];
export const STYLE = netStyle + readyStyle + viewStyle;
