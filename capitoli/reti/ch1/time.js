// I conti del capitolo 1: funzioni pure, in secondi, bit e chilometri. Ogni numero della pagina viene da qui.
import { num } from "base";

export const FIBRA = 200000, ARIA = 300000;                                   // km al secondo: i due estremi che dà il libro
export const PKT = 1500 * 8;                                                  // un pacchetto pieno: 12.000 bit

// ---- 1.4.1: i quattro ritardi
export const trans = (bits, rate) => bits / rate;                             // L/R
export const prop = (km, speed = FIBRA) => km / speed;                        // d/s
export const nodal = ({ proc = 0, queue = 0, bits = PKT, rate, km, speed }) => {
  const p = { proc, queue, trans: trans(bits, rate), prop: prop(km, speed) };
  return { ...p, total: p.proc + p.queue + p.trans + p.prop };
};
// Quanta fibra occupa un pacchetto mentre passa, in km
export const long = (bits, rate, speed = FIBRA) => trans(bits, rate) * speed;

// La carovana: minuti. Un'auto esce dal casello ogni `service` minuti, poi viaggia a velocità costante
export function caravan({ cars = 10, km = 100, speed = 100, service = 0.2 }) {
  const travel = (km / speed) * 60, leave = Array.from({ length: cars }, (_, i) => (i + 1) * service), arrive = leave.map((t) => t + travel);
  return { travel, serve: cars * service, leave, arrive, total: arrive.at(-1), behind: leave.filter((t) => t > arrive[0] + 1e-9).length };
}

// ---- 1.4.2: la coda, un pacchetto alla volta
// arrivals: istanti in ordine; service: L/R; places: quanti possono aspettare (quello in uscita non conta)
export function fifo(arrivals, service = 1, places = Infinity) {
  let free = 0;
  const out = [];
  for (const at of arrivals) {
    if (places < Infinity && free > at + 1e-9) {                              // l'uscita è occupata: c'è posto in fila?
      const waiting = out.filter((p) => !p.lost && p.start > at + 1e-9).length;
      if (waiting >= places) { out.push({ at, lost: true }); continue; }
    }
    const start = Math.max(at, free);
    free = start + service;
    out.push({ at, start, end: free, wait: start - at });
  }
  return out;
}
export const waiting = (list, t) => list.filter((p) => !p.lost && p.at <= t + 1e-9 && p.start > t + 1e-9).length;
export const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
export const rnd = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// Tre modi di arrivare con la stessa media: `rho` pacchetti ogni L/R
export const periodic = (n, rho) => Array.from({ length: n }, (_, i) => i / rho);
export const bursts = (n, rho, size) => Array.from({ length: n }, (_, i) => (Math.floor(i / size) * size) / rho);
export const random = (n, rho, seed = 7) => { const r = rnd(seed); let t = 0; return Array.from({ length: n }, () => (t += -Math.log(1 - r()) / rho)); };
// Attesa media in unità di L/R: arrivi a caso, pacchetti tutti uguali, coda senza limite (Pollaczek-Khinchin)
export const curve = (rho) => (rho >= 1 ? Infinity : rho / (2 * (1 - rho)));
// La stessa cosa, provata: n pacchetti uno dopo l'altro (regola di Lindley)
export function trial(rho, n = 40000, seed = 5) {
  const r = rnd(seed), waits = new Float64Array(n);
  let w = 0;
  for (let i = 0; i < n; i++) { waits[i] = w; w = Math.max(0, w + 1 + Math.log(1 - r()) / rho); }
  const s = Float64Array.from(waits).sort();
  return { mean: waits.reduce((a, b) => a + b, 0) / n, p99: s[Math.floor(n * 0.99)] };
}
// L'attesa che solo un pacchetto su cento supera, in turni: tre milioni di pacchetti di trial() per ogni valore (t1/p99.mjs)
export const P99 = [[0, 0], [0.05, 0.82], [0.1, 0.95], [0.15, 1.13], [0.2, 1.44], [0.25, 1.67], [0.3, 1.89], [0.35, 2.19], [0.4, 2.52], [0.45, 2.89], [0.5, 3.33], [0.55, 3.86], [0.6, 4.52], [0.65, 5.36], [0.7, 6.48], [0.75, 8.05], [0.8, 10.33], [0.825, 11.92], [0.85, 14.04], [0.875, 17.12], [0.9, 21.66], [0.925, 28.8], [0.95, 43.59], [0.975, 83.26]];
export const p99 = (rho) => { const i = P99.findIndex(([r]) => r >= rho - 1e-9); if (i < 0) return Infinity; if (!i) return 0; const [a, u] = P99[i - 1], [b, v] = P99[i]; return u + ((v - u) * (rho - a)) / (b - a); };
// Coda con pochi posti: quota di pacchetti persi e attesa media di chi passa
export function losses(rho, places, n = 20000, seed = 11) {
  const r = rnd(seed), starts = [];
  let t = 0, free = 0, lost = 0, sum = 0, head = 0;
  for (let i = 0; i < n; i++) {
    t += -Math.log(1 - r()) / rho;
    while (head < starts.length && starts[head] <= t) head++;
    if (free > t && starts.length - head >= places) { lost++; continue; }
    const s = Math.max(t, free);
    sum += s - t; free = s + 1; starts.push(s);
  }
  return { lost: lost / n, wait: sum / (n - lost) };
}

// ---- 1.4.3: da un capo all'altro
export const endToEnd = ({ links, proc = 0, bits = PKT, rate, km, speed }) => links * (proc + trans(bits, rate) + prop(km, speed));
// Tratti diversi l'uno dall'altro: per ognuno coda, elaborazione, trasmissione e propagazione, in ordine di tempo
export function hops(list, bits = PKT) {
  let at = 0;
  return list.map(({ km, rate, queue = 0, proc = 1e-6, speed = FIBRA }) => { const p = { from: at, proc, queue, trans: trans(bits, rate), prop: prop(km, speed) }; at += p.proc + p.queue + p.trans + p.prop; return { ...p, to: at }; });
}
// Il più lontano che può essere chi ha risposto in `s` secondi fra andata e ritorno, in km di fibra
export const within = (s) => (s / 2) * FIBRA;
export const fill = (bytes, rate) => (bytes * 8) / rate;                      // il tempo di riempire un pacchetto di voce

// ---- 1.4.4: throughput
export const narrow = (rates) => Math.min(...rates);
export const share = ({ rs, rc, r, n }) => Math.min(rs, rc, r / n);
// Due tubi in fila e una vasca in mezzo: quanto è uscito dal server, quanto aspetta nel router, quanto è arrivato
export function pour({ F, rs, rc }, t) {
  const sent = Math.min(F, rs * t), got = Math.min(sent, rc * t);
  return { sent, got, held: sent - got };
}

// ---- parole
const one = (x, d) => num(x, Math.abs(x) >= 99.95 || Math.abs(x - Math.round(x)) < 0.005 ? 0 : d);
export const time = (s, d = 1) => (s === 0 ? "0" : s < 0.9995e-6 ? `${one(s * 1e9, d)} ns` : s < 0.9995e-3 ? `${one(s * 1e6, d)} µs` : s < 0.9995 ? `${one(s * 1e3, d)} ms` : `${one(s, d)} s`);
export const rateOf = (r) => (r >= 1e9 ? `${one(r / 1e9, 1)} Gbps` : r >= 1e6 ? `${one(r / 1e6, 1)} Mbps` : `${one(r / 1e3, 1)} kbps`);
export const kmOf = (k) => (k < 0.001 ? `${one(k * 1e5, 1)} cm` : k < 1 ? `${one(k * 1000, 1)} m` : `${one(k, 1)} km`);
// Il tempo a rallentatore, un milione di volte: un microsecondo diventa un secondo
export function slow(s) {
  const t = Math.round(s * 1e6), q = (n, a, b) => `${num(n)} ${n === 1 ? a : b}`;
  if (t < 1) return "meno di un secondo";
  if (t < 60) return q(t, "secondo", "secondi");
  const two = (big, a, b, small, c, d) => q(big, a, b) + (small ? ` e ${q(small, c, d)}` : "");
  if (t < 3600) return two(Math.floor(t / 60), "minuto", "minuti", t % 60, "secondo", "secondi");
  if (t < 86400) return two(Math.floor(t / 3600), "ora", "ore", Math.round((t % 3600) / 60) % 60, "minuto", "minuti");
  return two(Math.floor(t / 86400), "giorno", "giorni", Math.round((t % 86400) / 3600) % 24, "ora", "ore");
}
