// Learning SQL, capitolo 5: Querying Multiple Tables. Una parte per file, nell'ordine del libro.
import * as a from "./p1.jsx";
import * as b from "./p2.jsx";
export { DEFS } from "./draw.jsx";

const PARTS = [a, b];
export const META = {
  id: "beaulieu-5", lang: "it", book: "Learning SQL, capitolo 5", title: "Mettere insieme più tabelle",
  search: "Tutorial interattivo sul capitolo 5 di Learning SQL: join, prodotto cartesiano, inner join, on, using, sintassi SQL92, tre tabelle, subquery in from, self-join, equi-join e non-equi-join, condizioni di join e di filtro.",
  credit: "Segue il capitolo 5, *Querying Multiple Tables*, di *Learning SQL* di Alan Beaulieu, 2ª edizione (2009), O'Reilly. Testi e disegni sono originali. Tabelle e dati vengono dal libro; i risultati li calcola la pagina, e sono stati confrontati con PostgreSQL 16.",
  series: [{ title: "Capitolo 1", url: "https://claude.ai/artifact/SEXZj2QybKaG5gRrSdR8js" }, { title: "Capitolo 2", url: "https://claude.ai/artifact/FYMUvQXcDemJB9QVWSCng4" }, { title: "Capitolo 3", url: "https://claude.ai/artifact/QXy5jss4vQg7jxAduMvHmb" }, { title: "Capitolo 4", url: "https://claude.ai/artifact/U2Dq2dtm6owV63Lm3ixCFd" }],
};
export const SCENES = Object.assign({}, ...PARTS.map((p) => p.scenes));
export const CHECKS = PARTS.flatMap((p) => p.checks);
export const STYLE = ".tut table code{font-size:13.5px}.tut *{font-variant-ligatures:none}";
export const LESSONS = [
  ...PARTS.flatMap((p) => p.lessons),
  {
    id: "riepilogo", type: "recap", part: "Riepilogo", title: "Da ricordare", subtitle: "Il capitolo in quattordici frasi, nell'ordine del libro",
    items: [
      { text: "Un join unisce due tabelle attraverso una colonna che indica la stessa cosa.", to: "ponte" },
      { text: "Senza condizione escono tutte le coppie: righe per righe.", to: "cartesiano" },
      { text: "La condizione si scrive dopo `on`.", to: "on" },
      { text: "Un inner join lascia fuori chi non ha un compagno, e non avvisa.", to: "esclusi" },
      { text: "Scrivi `INNER JOIN` per intero, e preferisci `on` a `using`.", to: "scrivere" },
      { text: "Le virgole in `from` sono la sintassi vecchia: il join sta nascosto in `where`.", to: "virgola" },
      { text: "Ogni tabella in più si unisce a tutto quello raccolto fin lì.", to: "valanga" },
      { text: "L'ordine delle tabelle non cambia il risultato. La strada la sceglie il server.", to: "ordine" },
      { text: "Una subquery in `from` si unisce come una tabella.", to: "subquery" },
      { text: "La stessa tabella può comparire due volte, con due alias.", to: "duevolte" },
      { text: "Un self-join trova il capo nella stessa tabella dei dipendenti.", to: "capi" },
      { text: "Dopo `on` può esserci anche un intervallo.", to: "intervallo" },
      { text: "Per le coppie senza ripetizioni: `<` sulla chiave.", to: "scacchi" },
      { text: "In `on` quello che lega, in `where` quello che scarta.", to: "dove" },
    ],
    challenge: {
      q: "Un sito di annunci ha `utente` (`id`, `nome`, `citta_id`), `annuncio` (`id`, `titolo`, `utente_id`, `citta_id`) e `citta` (`id`, `nome`). Un collega vuole gli annunci pubblicati in una città diversa da quella di chi li scrive, e ha scritto: `SELECT a.titolo, u.nome, citta.nome FROM annuncio a, utente u, citta WHERE a.citta_id = citta.id AND u.citta_id != citta.id`. Dice che escono migliaia di righe. Perché, e come la riscriveresti, mostrando i nomi delle due città?",
      hint: "virgola",
      solution: `1. **Che cosa manca.** Nessuna condizione lega \`annuncio\` a \`utente\`: con [le virgole](#virgola) non se ne accorge nessuno. Ogni annuncio viene combinato con [tutti gli utenti](#cartesiano) che abitano altrove.
2. **Due città.** Servono [due copie](#duevolte) di \`citta\`, una per l'annuncio e una per l'utente.
3. **Che cosa lega e che cosa scarta.** \`a.citta_id != u.citta_id\` è [un filtro](#dove): va in \`where\`.

\`SELECT a.titolo, u.nome, c_a.nome, c_u.nome FROM annuncio a INNER JOIN utente u ON a.utente_id = u.id INNER JOIN citta c_a ON a.citta_id = c_a.id INNER JOIN citta c_u ON u.citta_id = c_u.id WHERE a.citta_id != u.citta_id;\`

Resta un dubbio da chiarire con chi ha chiesto il report: chi non ha indicato la città [resta fuori](#esclusi).`,
    },
    leftOut: [
      "Gli **esercizi** in fondo al capitolo (5-1, 5-2 e 5-3): la pratica è nel workbook, con casi nuovi.",
      "Le tabelle stampate per intero, da 54 e da 72 righe: qui sono [una tavola](#cartesiano) e [una scacchiera](#scacchi).",
      "Gli outer join e l'uso voluto del prodotto cartesiano sono solo nominati, come nel libro: hanno il capitolo 10.",
      "Al contrario, nel libro **non ci sono**: le [due colonne sbagliate](#ponte) del ponte, i [prodotti](#cartesiano) da 312 e 1.728 righe, la [condizione dimenticata](#virgola), il conto delle [righe in mano](#ordine), il [trasferimento](#duevolte) di Markham, le date del [conto senza spese](#intervallo), e i riquadri «Oggi» e «Quando ti serve».",
    ],
  },
];
