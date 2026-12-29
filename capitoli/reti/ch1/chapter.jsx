// Capitolo 1, Computer Networks and the Internet: sezione 1.4. Una parte per file, nell'ordine del libro.
import * as a from "./p14.jsx";
import * as b from "./p141a.jsx";
import * as c from "./p141b.jsx";
import * as d from "./p142a.jsx";
import * as e from "./p142b.jsx";
import * as f from "./p143a.jsx";
import * as g from "./p143b.jsx";
import * as h from "./p144.jsx";
import { curve, p99 } from "./time.js";

const PARTS = [a, b, c, d, e, f, g, h], { CH } = a;
// La sfida finale: 10 connessioni, 100 ms a query, 96 query al secondo
const pool = (conn, perSec, ms = 100) => { const rho = (perSec * ms) / 1000 / conn, turn = ms / conn; return { rho, avg: curve(rho) * turn, rare: p99(rho) * turn }; };
export const META = {
  id: "kurose-1", lang: "it", book: "Reti di calcolatori, capitolo 1", title: "Dove se ne va il tempo",
  search: "Tutorial interattivo sulla sezione 1.4 di Computer Networking: A Top-Down Approach: ritardi, code, pacchetti persi, traceroute, throughput e collo di bottiglia.",
  credit: "Segue la sezione 1.4 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Testi e disegni sono originali. Coste e confini: Natural Earth.",
  series: [
    { title: "Capitolo 1: dove se ne va il tempo" },
    { title: "Capitolo 2: il livello applicativo", url: CH[2] },
    { title: "Capitolo 3: UDP, TCP e QUIC", url: CH[3] },
    { title: "Capitolo 4: IP e gli indirizzi", url: CH[4] },
    { title: "Capitolo 6: data center, e il viaggio di una richiesta", url: CH[6] },
    { title: "Capitolo 8: parlare in segreto davanti a tutti", url: CH[8] },
  ],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = [
  ...PARTS.flatMap((p) => p.checks),
  { name: "sfida: 96 query al secondo su 10 connessioni, intensità 0,96", got: () => pool(10, 96).rho, want: 0.96, tol: 1e-9 },
  { name: "sfida: in media 120 ms di fila, 600 per una su cento", got: () => [pool(10, 96).avg, pool(10, 96).rare].map((x) => Math.round(x / 10) * 10), want: [120, 590] },
  { name: "sfida: con 15 connessioni 0,64, e 6 ms di fila", got: () => [Math.round(100 * pool(15, 96).rho) / 100, Math.round(pool(15, 96).avg)], want: [0.64, 6] },
  { name: "sfida: di mattina, 40 al secondo, 3 ms", got: () => Math.round(pool(10, 40).avg), want: 3 },
];
export const STYLE = PARTS.map((p) => p.style || "").join("\n");
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "La sezione in sedici frasi, nell'ordine del libro",
    items: [
      { text: "Un router riparte solo quando ha ricevuto l'ultimo bit. Ogni collegamento costa almeno `L/R`.", to: "inizio" },
      { text: "Una rete può deludere in tre modi diversi: ritardo, perdita, throughput. Prima di curare, scopri quale.", to: "1.4" },
      { text: "In ogni nodo si perde tempo quattro volte: elaborazione, coda, trasmissione, propagazione.", to: "1.4.1" },
      { text: "La trasmissione è `L/R` e dipende dalla porta. La propagazione è `d/s` e dipende dalla distanza.", to: "1.4.1b" },
      { text: "Una porta più veloce non accorcia la strada. Da un certo punto in poi non si sente più.", to: "1.4.1c" },
      { text: "Di solito uno solo dei quattro ritardi comanda, e quale sia dipende dal collegamento.", to: "1.4.1d" },
      { text: "Intensità di traffico: quello che entra diviso quello che può uscire. Sopra 1 la coda cresce e basta.", to: "1.4.2" },
      { text: "A parità di traffico, chi arriva a ondate fa coda, e chi arriva a distanza regolare no.", to: "1.4.2b" },
      { text: "Vicino al pieno l'attesa si impenna: da 0,8 a 0,9 di intensità più che raddoppia.", to: "1.4.2c" },
      { text: "Ogni coda ha un fondo, e chi arriva quando è piena si perde. Allungarla aggiunge attesa.", to: "1.4.2d" },
      { text: "Da un capo all'altro si sommano tutte le tappe. Se sono uguali, si moltiplica per `N`.", to: "1.4.3" },
      { text: "Traceroute fa rispondere un router alla volta. Un salto che resta fino all'ultima riga è distanza, oppure coda. Uno che sparisce non conta.", to: "1.4.3b" },
      { text: "Si può aspettare anche prima di partire: il proprio turno nell'aria, o che il pacchetto si riempia.", to: "1.4.3c" },
      { text: "Il throughput istantaneo cambia ogni secondo. Quello medio è `F/T`, e si sa solo alla fine.", to: "1.4.4" },
      { text: "Comanda il collegamento più stretto. Allargare gli altri non cambia niente.", to: "1.4.4b" },
      { text: "Un cavo in comune si divide: a frenarti può essere il traffico degli altri.", to: "1.4.4c" },
    ],
    challenge: {
      q: "La tua API e il suo database stanno in Virginia, gli utenti in Italia. Di mattina una risposta arriva in 200 ms. Alle 18 in media ne servono 320, e una su cento sfiora gli 800. Ogni richiesta fa una query, che occupa per 100 ms una delle 10 connessioni del pool; alle 18 arrivano 96 richieste al secondo. Sul tavolo ci sono quattro proposte: raddoppiare la banda del server, alzare il limite della coda da 200 a 10.000 richieste, portare il pool a 15 connessioni, spostare tutto a Milano. Che cosa fai, e in che ordine?",
      hint: "1.4.2c",
      solution: `1. **Il pool a 15 connessioni**, subito. Dieci connessioni da 100 ms fanno passare 100 query al secondo. Con 96 l'[intensità](#1.4.2) è 0,96: siamo sulla [parte ripida della curva](#1.4.2c), con 120 ms di fila in media e quasi 600 per una richiesta su cento. Con 15 si scende a 0,64 e a circa 6 ms. Controlla però che il database le regga, o il [collo di bottiglia](#1.4.4b) si sposta lì.
2. **Spostare tutto a Milano**, con calma. Circa 100 dei 200 ms del mattino sono [propagazione](#1.4.1d), andata e ritorno sotto l'Atlantico. Li paga ogni richiesta, a ogni ora, e nessuna configurazione li toglie. Tutto, però: se il database resta in Virginia, l'oceano finisce fra lui e l'API.
3. **Raddoppiare la banda**, no. Una risposta da 30 KB su una porta da 1 Gbps esce in un quarto di millisecondo. La [trasmissione](#1.4.1b) non è il problema.
4. **Una coda da 10.000**, no. Finché l'intensità è sotto 1 non serve. Il giorno che la supera, chi entra per ultimo aspetta 100 secondi una risposta che non vuole più. Tienila [corta](#1.4.2d), e rifiuta subito il resto.`,
    },
    leftOut: [
      "La **1.1**, la **1.2** e la **1.3**: che cos'è Internet, le reti di accesso, il nucleo della rete e i provider. Le avevi escluse tu. Da lì ho preso solo cinque parole e lo store-and-forward, perché la 1.4 li dà per noti.",
      `La **1.5**, i livelli e l'incapsulamento, perché li hai già visti. I cinque livelli aprono il [capitolo 2](${CH[2]}), le buste una dentro l'altra sono all'inizio del [capitolo 3](${CH[3]}) e del [capitolo 6](${CH[6]}).`,
      "La **1.6** sugli attacchi, la **1.7** sulla storia di Internet, il riassunto **1.8**, gli esercizi, i laboratori, e le animazioni sul sito del libro.",
      "Al contrario, alcune cose che hai letto qui nel libro **non ci sono**: il pacchetto [lungo chilometri](#1.4.1c), i numeri della [curva](#1.4.2c) e l'attesa di uno su cento, il confronto fra code [corte e lunghe](#1.4.2d), il cerchio intorno ad [Amherst](#1.4.3b), e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
