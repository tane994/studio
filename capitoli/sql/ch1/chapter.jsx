// Learning SQL, capitolo 1: A Little Background. Una parte per file, nell'ordine del libro.
import * as a from "./p0.jsx";
import * as b from "./p1.jsx";
import * as c from "./p2.jsx";
import * as d from "./p3.jsx";
import * as e from "./p4.jsx";
import * as f from "./p5.jsx";
import * as g from "./p6.jsx";
import { uiStyle } from "./ui.jsx";

const PARTS = [a, b, c, d, e, f, g];
export const META = {
  id: "beaulieu-1", lang: "it", book: "Learning SQL, capitolo 1", title: "Da dove vengono le tabelle",
  search: "Tutorial interattivo sul capitolo 1 di Learning SQL: database di carta e su nastro, modello gerarchico e a rete, modello relazionale, chiavi, normalizzazione, storia di SQL, ottimizzatore, prime query.",
  credit: "Segue il capitolo 1, *A Little Background*, di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009), O'Reilly. Testi e disegni sono originali. Nomi di tabelle e dati della banca vengono dal libro, i risultati delle query da PostgreSQL 19.",
  series: [],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = [uiStyle, ...PARTS.map((p) => p.style || "")].join("\n");
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in sedici frasi, nell'ordine del libro",
    items: [
      { text: "Un database è un insieme di informazioni collegate fra loro. Può essere anche di carta.", to: "carta" },
      { text: "Un indice è un ordine che permette di saltare. Un libro ne ha uno solo, un database quanti ne vuoi.", to: "carta" },
      { text: "Leggere dal disco è lento, e la memoria è poca: quello che serve spesso conviene tenerlo a portata di mano.", to: "nastri" },
      { text: "In un database gerarchico ogni cosa ha al massimo un genitore, e si entra dall'alto.", to: "albero" },
      { text: "In un database a rete si entra da più parti, ma la strada la scrive chi programma.", to: "rete" },
      { text: "Nel modello relazionale non ci sono fili. Due tabelle si collegano perché contengono lo stesso valore.", to: "tabelle" },
      { text: "Una chiave primaria è unica e non cambia mai. Per questo di solito è un numero inventato.", to: "chiave" },
      { text: "Una chiave esterna contiene la chiave primaria di un'altra tabella, e il join la usa per trovare la riga.", to: "esterna" },
      { text: "Le chiavi si ripetono, tutto il resto sta in un posto solo: è la normalizzazione.", to: "ripetere" },
      { text: "Una tabella è un insieme di righe. Se non chiedi un ordine, non ce n'è uno.", to: "parole" },
      { text: "SQL è un'idea di Codd resa facile da battere su una tastiera. Dal 1986 è uno standard.", to: "sql" },
      { text: "Il risultato di una query è una tabella, quindi può entrare in un'altra query.", to: "chiusura" },
      { text: "Le istruzioni di schema danno la forma, quelle sui dati lavorano dentro la forma, quelle di transazione tengono insieme più modifiche.", to: "classi" },
      { text: "In SQL dici che cosa vuoi. Come trovarlo lo decide l'ottimizzatore, e può cambiare idea quando cambiano i dati.", to: "ottimizzatore" },
      { text: "Una query si scrive partendo da `select`, e si pensa partendo da `from`.", to: "clausole" },
      { text: "`insert`, `update` e `delete` non chiedono conferma. Guarda quante righe hanno toccato.", to: "modifiche" },
    ],
    challenge: {
      q: "Immagina un'app che segue i portafogli dei fondi, un po' come Holdset, fatta però da qualcuno che questo capitolo non l'ha letto. C'è una tabella sola, `positions`. Ogni riga contiene: nome del fondo, nome e cognome del gestore nella stessa colonna, ticker, nome dell'azienda, trimestre, numero di azioni. La chiave primaria è fatta da fondo, ticker e trimestre. Ieri un fondo ha cambiato nome, e adesso in una pagina compare due volte, con due nomi diversi. E la pagina «quali fondi hanno Apple» è lentissima, perché legge la tabella intera. Che cosa è andato storto, e come la rifaresti?",
      hint: "ripetere",
      solution: `1. **I due nomi.** Il nome del fondo è ripetuto in ogni posizione, e l'aggiornamento ne ha saltata qualcuna. È il [cognome di Sue](#ripetere), su più righe. Vale lo stesso per il gestore e per il nome dell'azienda.
2. **Le entità sono tre**: i fondi, i titoli, le posizioni. Quindi tre tabelle: \`fund\`, \`security\`, \`position\`. In \`position\` restano \`fund_id\`, \`security_id\`, il trimestre e il numero di azioni.
3. **Le chiavi.** Il nome di un fondo cambia, e un ticker pure. Nessuno dei due può essere una [chiave primaria](#chiave): servono due numeri inventati. In \`position\` la chiave resta composta, con \`fund_id\`, \`security_id\` e trimestre. I primi due sono anche [chiavi esterne](#esterna).
4. **Il gestore** va in due colonne, nome e cognome: [un'informazione per colonna](#ripetere).
5. **La pagina lenta** è un altro problema, e dividere le tabelle da solo non lo risolve. La chiave di \`position\` comincia dal fondo, come l'[elenco](#carta) comincia dal cognome: per cercare partendo dal titolo aiuta poco. Serve un secondo indice, su \`security_id\`. Apple sta in una piccola parte delle righe, quindi l'[ottimizzatore](#ottimizzatore) lo userà.`,
    },
    leftOut: [
      "Gli **esercizi** e la **simulazione di colloquio**: li facciamo dopo, con le tue indicazioni.",
      "La **sintassi**. In questo capitolo le istruzioni si guardano soltanto, e il libro fa lo stesso: si impara a scriverle dal capitolo 2.",
      "Della tabella dei toolkit manca qualche voce, e delle letture consigliate ho lasciato solo l'autore, C. J. Date.",
      "Al contrario, alcune cose che hai letto qui nel libro **non ci sono**: i conti sull'[elenco telefonico](#carta), le [dodici richieste](#nastri) alla memoria, i cittadini di [Salem](#ripetere), le [quattro lingue](#sql) a confronto, i [due rapporti](#dizionario), le misure dell'[ottimizzatore](#ottimizzatore), i [cinque server](#server), e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
