// Capitolo 8, Security in Computer Networks: sezioni 8.2, 8.3 e 8.6. Una parte per file, nell'ordine del libro.
import * as a from "./p81.jsx";
import * as b from "./p821a.jsx";
import * as c from "./p821b.jsx";
import * as d from "./p821c.jsx";
import * as e from "./p822a.jsx";
import * as f from "./p822b.jsx";
import * as g from "./p83a.jsx";
import * as h from "./p83b.jsx";
import * as i from "./p83c.jsx";
import * as j from "./p86a.jsx";
import * as k from "./p86b.jsx";
import * as l from "./p86c.jsx";

const PARTS = [a, b, c, d, e, f, g, h, i, j, k, l];
export const META = {
  id: "kurose-8", lang: "it", book: "Reti di calcolatori, capitolo 8", title: "Parlare in segreto davanti a tutti",
  search: "Tutorial interattivo sul capitolo 8 di Computer Networking: A Top-Down Approach: crittografia, firme digitali, certificati e TLS.",
  credit: "Segue le sezioni 8.2, 8.3 e 8.6 di *Computer Networking: A Top-Down Approach* di Kurose e Ross, 8ª edizione (2021). Testi e disegni sono originali. Coste e confini: Natural Earth.",
  series: [
    { title: "Capitolo 2: il livello applicativo", url: "https://claude.ai/artifact/Q45pr5xF7bYTveo47J61YB" },
    { title: "Capitolo 3: UDP, TCP e QUIC", url: "https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH" },
    { title: "Capitolo 4: IP e gli indirizzi", url: "https://claude.ai/artifact/8782f6rVu1igAeG1fqMwvH" },
    { title: "Capitolo 6: data center, e il viaggio di una richiesta", url: "https://claude.ai/artifact/SDLwVF9zKdGKqNK5QJ9Jc1" },
    { title: "Capitolo 8: parlare in segreto davanti a tutti" },
  ],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = PARTS.map((p) => p.style || "").join("\n");
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in sedici frasi, nell'ordine del libro",
    items: [
      { text: "Sulla strada fra Alice e Bob c'è sempre qualcuno che può leggere, cambiare, aggiungere e togliere messaggi.", to: "inizio" },
      { text: "L'algoritmo lo conoscono tutti. Il segreto è la chiave, e solo quella.", to: "8.2" },
      { text: "Un cifrario che conserva le abitudini della lingua si rompe contando le lettere, anche con un numero enorme di chiavi.", to: "8.2.1b" },
      { text: "Un cifrario a blocchi mescola a giri, finché ogni bit che esce dipende da tutti quelli che entrano. Oggi è AES.", to: "8.2.1f" },
      { text: "Blocchi uguali non devono dare risultati uguali: ci pensa un po' di caso all'inizio, il vettore iniziale.", to: "8.2.1i" },
      { text: "Con due chiavi, una pubblica e una privata, ci si può scrivere in segreto senza essersi mai visti.", to: "8.2.2" },
      { text: "La chiave pubblica è lenta. Serve a mettersi d'accordo su una chiave di sessione, poi lavora AES.", to: "8.2.2c" },
      { text: "Un hash riduce tutto a un'impronta di 32 byte, e nessuno sa fabbricare due testi con la stessa.", to: "8.3.1" },
      { text: "Un MAC dimostra che ha scritto uno di noi due. Una firma dimostra chi, anche a un terzo.", to: "8.3.3" },
      { text: "Un certificato dice di chi è una chiave pubblica. Vale quanto l'autorità che l'ha firmato.", to: "8.3.3b" },
      { text: "Un messaggio autentico può essere di ieri. Un nonce, usato una volta sola, chiede: sei tu, adesso?", to: "8.4" },
      { text: "TLS è TCP con riservatezza, integrità e autenticazione. Senza l'ultima, le altre due proteggono Trudy.", to: "8.6" },
      { text: "Stretta di mano, quattro chiavi, record. La chiave pubblica si usa una volta, all'inizio.", to: "8.6.1" },
      { text: "Ogni record ha il suo HMAC, e nell'HMAC c'è un numero che non viaggia: così non si può spostare, togliere, ripetere.", to: "8.6.1c" },
      { text: "Alla fine dell'handshake ci si racconta tutto da capo, per scoprire se qualcuno l'ha ritoccato.", to: "8.6.2" },
      { text: "Anche la fine va protetta: un FIN lo sa scrivere chiunque, un record di chiusura no.", to: "8.6.2c" },
    ],
    challenge: {
      q: "Erediti un servizio di pagamenti e lo stai rileggendo. Uno: le password nel database sono cifrate con AES, e la chiave sta in una variabile d'ambiente. Due: il client verso la banca ha `rejectUnauthorized: false`, «perché in test dava errore». Tre: i webhook della banca arrivano in `https`, e tu esegui quello che c'è scritto senza controllare altro. Quattro: qualcuno propone di togliere HTTPS fra load balancer e server, «tanto è la nostra rete». Che cosa sistemi, e in che ordine?",
      hint: "8.6",
      solution: `1. **Il client verso la banca**, subito. Senza controllo del certificato parli in segreto con [chiunque risponda](#8.6). Se in test il certificato è di una CA interna, si aggiunge quella CA all'elenco, non si spegne il controllo.
2. **I webhook**. L'\`https\` protegge il tragitto, ma non dice **chi** ti sta chiamando: il tuo indirizzo è pubblico. Verifica l'[HMAC](#8.3.2) sul corpo grezzo, scarta quelli vecchi di qualche minuto, e tieni un elenco degli \`id\` già visti contro le [ripetizioni](#8.6.2b).
3. **Le password**. Cifrarle è sbagliato: chi ruba il database e la variabile d'ambiente le legge tutte. Non ti serve ritrovarle, ti serve [riconoscerle](#8.3.1): una funzione lenta e con sale, come Argon2 o scrypt.
4. **HTTPS all'interno** resta. Costa poco, e chi entra nella rete da un servizio qualunque [vede passare tutto](#8.6). Se puoi, fai un passo in più e usa mTLS.`,
    },
    leftOut: [
      "La **8.1**, tranne l'ultima pagina, che presenta Alice, Bob e Trudy, e tutta la **8.4** tranne l'idea di nonce: senza, metà di TLS non si capisce.",
      "La **8.5**, sulla posta cifrata e PGP, la **8.7** su IPsec e le VPN, la **8.8** su Wi-Fi e reti mobili, la **8.9** su firewall e sistemi antintrusione. Le avevi escluse tu. Per chi progetta sistemi la più utile da recuperare è la 8.9, e una parte l'hai già vista nel [capitolo 4](https://claude.ai/artifact/8782f6rVu1igAeG1fqMwvH).",
      "Il riassunto **8.10**, gli esercizi, i laboratori Wireshark su TLS e IPsec, e l'intervista di fine capitolo.",
      "Al contrario, alcune cose che hai letto qui nel libro **non ci sono**: [Diffie-Hellman](#8.2.2e), che lui lascia agli esercizi, la catena dei certificati nella [8.3.3](#8.3.3c), [TLS 1.3](#8.6.2d), e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
