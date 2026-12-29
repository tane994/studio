// Prepara il sito da pubblicare in dist-sito/: la pagina, il catalogo e i capitoli pronti. Nient'altro della repo ci finisce, i libri per primi.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const OUT = "dist-sito", cat = JSON.parse(readFileSync("sito/catalog.json", "utf8"));
// reti-1 -> capitoli/reti/ch1, sql-1-esercizi -> capitoli/sql/ch1x: la stessa regola è in sito/index.html
const dirOf = (id) => "capitoli/" + id.replace("-esercizi", "x").replace("-", "/ch");
const pages = Object.values(cat.topics).flatMap((t) => t.books || []).flatMap((b) => b.chapters || [])
  .flatMap((c) => [c.theory && [c.id, c.theory], c.workbook && [c.id + "-esercizi", c.workbook]]).filter(Boolean);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
const home = readFileSync("sito/index.html", "utf8"), web = home.replace('<html lang="it">', '<html lang="it" data-web>');
if (web === home) throw Error("sito/index.html: non trovo <html lang=\"it\">");
writeFileSync(`${OUT}/index.html`, web);
cpSync("sito/catalog.json", `${OUT}/catalog.json`);
for (const [id] of pages) {
  let html = readFileSync(`${dirOf(id)}/index.html`, "utf8"); // se manca, la pubblicazione si ferma qui
  for (const [to, link] of pages) html = html.replaceAll(link, `../../../${dirOf(to)}/`); // i rimandi fra capitoli restano nel sito
  mkdirSync(`${OUT}/${dirOf(id)}`, { recursive: true });
  writeFileSync(`${OUT}/${dirOf(id)}/index.html`, html);
}
console.log(`${pages.length} pagine pronte in ${OUT}/`);
