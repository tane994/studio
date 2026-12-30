// I conti degli esercizi: gli stessi che muovono le figure
export const FIBER = 200;                                              // km in un millisecondo, nella fibra
export const tx = (l, bits = 12000) => bits / (l.mbps * 1000), prop = (l) => l.km / FIBER;      // ms
// un pacchetto, un tratto dopo l'altro: ogni router lo raccoglie tutto e poi riparte
export const trip = (links, bits) => { let t = 0; return links.map((l) => { const from = t, out = from + tx(l, bits), to = out + prop(l); t = to; return { from, out, to }; }); };
export const arrive = (links, bits) => trip(links, bits).at(-1).to;
export const gap = (links) => Math.max(...links.map((l) => tx(l)));     // due pacchetti attaccati: quanto dopo arriva il secondo
export const least = (list) => list.indexOf(Math.min(...list));
// la fila: arrivi al secondo fino a un certo istante, poi altri. cap: posti
export function queue({ rush, until, calm, out, cap = Infinity }, t) { const up = Math.min(cap, Math.max(0, rush - out) * Math.min(t, until)); return t <= until ? up : Math.max(0, up - (out - calm) * (t - until)); }
export const peak = (c) => queue(c, c.until), longest = (c) => peak(c) / c.out, empty = (c) => peak(c) / (c.out - c.calm);
export const turned = (c) => (c.rush - c.out) * c.until - peak(c);
// attesa media in turni: arrivi a caso, lavori lunghi uguali
export const wait = (rho) => (rho >= 1 ? Infinity : rho / (2 * (1 - rho)));
export const fewest = (load, max) => { let n = 1; while (wait(load / n) > max + 1e-9) n++; return n; };
// la voce: 64 kbps, 40 byte di intestazione
export const voice = (ms) => 8 * ms, wire = (ms) => ((voice(ms) + 40) * 8) / ms, share = (ms) => 40 / (voice(ms) + 40);
export const mouth = (c, ms) => ms + c.km / c.speed + c.queue, widest = (c) => c.limit - c.km / c.speed - c.queue;
// un trasferimento a tratti: [{ s: quanto dura, with: quanti sul cavo in comune }], l'ultimo dura finché serve
export const rate = (c, n) => Math.min(c.server, c.shared / n, c.far);
export function copy(c) { let left = c.mbit, t = 0; const parts = []; for (const p of c.parts) { const r = rate(c, p.n), s = Math.min(p.s ?? Infinity, left / r); parts.push({ from: t, to: t + s, r }); t += s; left -= r * s; if (left <= 1e-6) break; } return { parts, total: t, mean: c.mbit / t }; }
