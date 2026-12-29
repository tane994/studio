# Il mio percorso di studio

Basi solide da full stack e system design, un capitolo alla volta: prima la teoria interattiva, poi gli esercizi.

**Il sito: https://tane994.github.io/studio/**

I capitoli seguono *Computer Networking: A Top-Down Approach* di Kurose e Ross e *Learning SQL* di Alan Beaulieu. Testi e disegni sono originali; i libri non sono in questa repo.

| Cartella | Contenuto |
|---|---|
| `sito/` | La pagina iniziale e `catalog.json`: roadmap e capitoli |
| `capitoli/` | Teoria (`ch1`) ed esercizi (`ch1x`). `index.html` è la pagina pronta, gli altri file sono i sorgenti |
| `scripts/pubblica.mjs` | Prepara in `dist-sito/` quello che va online |

## Aggiungere un capitolo

1. Mettere sorgenti e pagina in `capitoli/<materia>/ch<N>`, e gli esercizi in `ch<N>x`. Il percorso deriva dall'`id` nel catalogo: `sql-2` è `capitoli/sql/ch2`.
2. Aggiungere i link in `sito/catalog.json`, senza cambiare gli `id` esistenti: i progressi salvati dipendono da quelli.
3. Fare push su `main`: il sito si aggiorna da solo.

Progressi e risposte restano nel browser di chi studia.
