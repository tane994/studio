// Quante pagine si aprono. Una tabella di 240 pagine, con le righe in ordine di arrivo: da qui vengono la figura, le risposte giuste e gli errori tipici.
// Con cento righe per pagina gli stessi prestiti, caricati in PostgreSQL 19, danno gli stessi numeri: 153, 3, 237
export const PAGES = 240;
const rand = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Le righe mescolate, sempre allo stesso modo: quelle cercate sono le prime. Se diventano di più, le prime restano le stesse
const MIXED = new Map();
const mixed = (each) => { if (!MIXED.has(each)) { const n = PAGES * each, r = rand(8), l = Uint16Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } MIXED.set(each, l); } return MIXED.get(each); };
// way: "sparsi", o "fila" quando sono state registrate una dopo l'altra, a partire da più di un terzo della tabella
export const rowsOf = (way, n, each = 100) => (way === "fila" ? Array.from({ length: n }, (_, i) => Math.round(91.4 * each) + i) : [...mixed(each).subarray(0, n)].sort((a, b) => a - b));
// Pagina -> le righe cercate che contiene. Una pagina che qui non compare non va aperta
export const pagesOf = (way, n, each = 100) => { const m = new Map(); for (const r of rowsOf(way, n, each)) { const p = Math.floor(r / each); if (m.has(p)) m.get(p).push(r % each); else m.set(p, [r % each]); } return m; };
export const opened = (way, n, each) => pagesOf(way, n, each).size;
