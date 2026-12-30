// I conti degli esercizi: gli stessi che muovono le figure
// n segmenti uguali, uno si perde. Ogni segmento che arriva fa partire un riscontro: il primo byte che manca
export function run({ first, size, n, lost }) {
  const got = new Set(), next = () => { let i = 0; while (got.has(i)) i++; return first + i * size; }, out = [];
  let last = null, dup = 0, fast = null;
  for (let i = 0; i < n; i++) {
    if (i === lost) { out.push({ i, seq: first + i * size, lost: true }); continue; }
    got.add(i); const ack = next(); dup = ack === last ? dup + 1 : 0; last = ack; out.push({ i, seq: first + i * size, ack, dup });
    if (dup === 3 && fast === null) fast = i;
  }
  const before = last; got.add(lost); return { out, fast, before, dups: dup, after: next() };
}
// stima, timeout, e le partenze quando nessuno risponde
export const guess = (c) => 0.875 * c.est + 0.125 * c.sample, timeout = (c) => guess(c) + 4 * c.dev;
export function leaves(t0, n) { const l = [0]; let w = t0; while (l.length < n) { l.push(l.at(-1) + w); w *= 2; } return l; }
export const firstAfter = (t0, t) => leaves(t0, 12).find((x) => x >= t);
// la finestra: rete e lettura in KB al secondo, buffer e file in KB
export const closes = (c) => (c.net > c.read ? c.buf / (c.net - c.read) : Infinity);
export const done = (c) => c.file / Math.min(c.net, c.read);
export function fill(c, t) { const z = closes(c), sent = t <= z ? c.net * t : c.net * z + c.read * (t - z), s = Math.min(c.file, sent), r = Math.min(s, c.read * t); return { sent: s, read: r, held: s - r }; }
// chiamate una dopo l'altra: giri per aprire, un giro per ognuna
export const calls = ({ n, rtt, open, reuse }) => Array.from({ length: n }, (_, i) => { const o = reuse && i ? 0 : open * rtt, from = reuse ? (i ? open * rtt + i * rtt : 0) : i * (open + 1) * rtt; return { from, opened: from + o, to: from + o + rtt }; });
export const total = (c) => calls(c).at(-1).to;
export const parked = (perSecond, wait = 60) => perSecond * wait;
// pezzi a turno, uno ogni tick; quello perso torna a un certo istante
export function flows({ files, each, tick, lost, back }, split) {
  const pieces = Array.from({ length: files * each }, (_, i) => ({ i, file: i % files, at: i === lost ? back : (i + 1) * tick }));
  pieces.forEach((p) => { p.up = Math.max(...pieces.filter((q) => q.i <= p.i && (!split || q.file === p.file)).map((q) => q.at)); });
  return { pieces, ends: Array.from({ length: files }, (_, f) => Math.max(...pieces.filter((p) => p.file === f).map((p) => p.up))) };
}
export const least = (list) => list.indexOf(Math.min(...list));
