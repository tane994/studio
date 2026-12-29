// Learning SQL, capitolo 2: Creating and Populating a Database, dalla sezione Table Creation in poi, più l'appendice A. Una parte per file, nell'ordine del libro.
import * as a from "./p1.jsx";
import * as b from "./p2.jsx";
import * as c from "./p3.jsx";
import * as d from "./p4.jsx";
import * as e from "./p5.jsx";
export { DEFS } from "./draw.jsx";

const PARTS = [a, b, c, d, e];
export const META = {
  id: "beaulieu-2", lang: "it", book: "Learning SQL, capitolo 2", title: "Costruire una tabella, e riempirla",
  search: "Tutorial interattivo sul capitolo 2 di Learning SQL: progettare una tabella, create table, vincoli, null, chiavi numeriche, insert, select, update, delete, errori, date, schema della banca, diagramma ER.",
  credit: "Segue il capitolo 2, *Creating and Populating a Database*, e l'appendice A di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009), O'Reilly. Testi e disegni sono originali. Tabelle e dati vengono dal libro, i risultati da PostgreSQL 19 e MySQL 8.0.",
  series: [{ title: "Capitolo 1", url: "https://claude.ai/artifact/SEXZj2QybKaG5gRrSdR8js" }],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = ".tut table code{font-size:13.5px}";
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in diciassette frasi, nell'ordine del libro",
    items: [
      { text: "Una tabella si progetta prima di scriverla: che cosa vuoi sapere, con che tipo, con quali valori.", to: "stesura" },
      { text: "Una colonna composta si divide, un elenco esce e diventa un'altra tabella, e serve una chiave che renda unica ogni riga.", to: "rifinire" },
      { text: "Ci si ferma quando la struttura risponde alle domande che farai davvero.", to: "quanto" },
      { text: "`CREATE TABLE` ripete il progetto: colonne con il loro tipo, e in fondo i vincoli.", to: "crea" },
      { text: "Una nota sul progetto non ferma nessuno. Un vincolo sì.", to: "vincolo" },
      { text: "Null vuol dire che il valore manca. Si chiede con `IS NULL`, mai con `=`.", to: "null" },
      { text: "Una chiave primaria può essere fatta di due colonne insieme.", to: "figlia" },
      { text: "Il numero di una riga nuova lo sceglie il server. «Il più alto più uno» prima o poi si scontra con qualcuno.", to: "numeri" },
      { text: "In un insert i nomi e i valori si corrispondono solo per posizione.", to: "william" },
      { text: "Senza `ORDER BY` l'ordine delle righe è un caso.", to: "ordine" },
      { text: "`UPDATE` e `DELETE` senza `WHERE` toccano tutta la tabella. Leggi quante righe hanno trovato.", to: "update" },
      { text: "Una riga a cui altre puntano non si può cancellare.", to: "delete" },
      { text: "La chiave primaria rende uniche le righe, non le cose che descrivono.", to: "doppia" },
      { text: "Prima si inserisce la riga madre, poi la figlia.", to: "orfana" },
      { text: "Un errore si legge a pezzi: il codice, la colonna, il nome del vincolo.", to: "valori" },
      { text: "Una data si legge dichiarando il formato, altrimenti può diventare un altro giorno.", to: "date" },
      { text: "In un diagramma ER ogni linea è una chiave esterna, e si legge dalle due parti.", to: "mappa" },
    ],
    challenge: {
      q: "Qualcuno sta aggiungendo le liste di titoli da seguire a un'app un po' come Holdset, e ti fa vedere questa tabella: `watchlist (email varchar(200), tickers varchar(500), alert_type varchar(20), added_on varchar(10))`. Una riga per utente, e in `tickers` c'è `'AAPL, MSFT, NVDA'`. Il tipo di avviso può essere `daily` o `weekly`. Le date arrivano dal browser come `03/04/2026`. Che cosa andrà storto? Scrivi le tabelle come le faresti tu, e di' in che ordine inserisci la prima lista.",
      hint: "rifinire",
      solution: `1. **L'elenco.** \`tickers\` sono i [cibi preferiti](#rifinire) in un'altra veste. Per sapere chi segue NVDA bisogna cercare dentro un testo. Escono, e diventano righe di un'altra tabella.
2. **Chi è l'utente.** Un'email può cambiare. Serve una tabella \`app_user\` con un \`user_id\` [dato dal server](#numeri), e un'email \`NOT NULL UNIQUE\`: la chiave da sola [non impedisce due iscrizioni](#doppia) della stessa persona. Lo stesso per i titoli: \`security\`, con \`security_id\` e il ticker.
3. **La tabella in mezzo.** \`watchlist_item (user_id, security_id, alert_type, added_on)\`, con chiave primaria [\`(user_id, security_id)\`](#figlia). Così nessuno segue due volte lo stesso titolo. Le due colonne sono anche chiavi esterne.
4. **Il tipo di avviso.** \`CHECK (alert_type IN ('daily', 'weekly'))\`, e anche \`NOT NULL\`, perché [null passa da un check](#vincolo).
5. **Le date.** La colonna è un \`date\`, non un testo. E \`03/04/2026\` può essere [due giorni diversi](#date): il browser manda \`2026-04-03\`, oppure si dichiara il formato quando si legge.
6. **L'ordine.** Prima l'utente e i titoli, che sono le [madri](#orfana), poi le righe della lista.`,
    },
    leftOut: [
      "La **prima metà del capitolo**, prima di *Table Creation*: installare MySQL, il terminale `mysql` e i tipi di dato. Il PDF che stiamo seguendo comincia dopo. I tipi che servono sono riassunti in [Prima di cominciare](#inizio).",
      "Gli **esercizi** e la **simulazione di colloquio**: li facciamo dopo, con le tue indicazioni.",
      "Nel [diagramma](#mappa) della banca mancano i tipi delle colonne. E i dati della banca non li abbiamo ancora caricati: qui se ne guarda solo la forma.",
      "Al contrario, alcune cose che hai letto qui nel libro **non ci sono**: PostgreSQL, i [tre pacchi](#null) e la ricerca con `IS NULL`, la prova delle [tre chiavi](#figlia), la [riga 27](#figlia), la [gara](#numeri) fra Anna e Bruno, i [valori scambiati](#william), i [due ordini](#ordine) dei cibi, JSON, il tentativo di [cancellare William](#delete), i [codici](#valori) degli errori, il [3 aprile](#date), e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
