// I conti da cui escono sia le risposte sia le figure
// ---- la cascata: chi scopre chi, e quanti giri servono. Tempi in RTT, la trasmissione non conta ----------------------------------------------
export const HOME = [["pagina.html"], ["stile.css", 0], ["app.js", 0], ["foto-1.jpg", 0], ["foto-2.jpg", 0], ["foto-3.jpg", 0], ["foto-4.jpg", 0], ["foto-5.jpg", 0], ["foto-6.jpg", 0], ["titoli.woff2", 1]].map(([name, from]) => ({ name, from }));
export const APP = [["index.html"], ["stile.css", 0], ["app.js", 0], ["icona-1.svg", 2], ["icona-2.svg", 2], ["icona-3.svg", 2], ["/api/utente", 2], ["/api/ordini", 6]].map(([name, from]) => ({ name, from }));
export const MODES = { uno: { conns: 1, keep: false }, sei: { conns: 6, keep: true }, h2: { conns: 1, keep: true, mux: true } };
export function load(page, mode, rtt) {
  const { conns, keep, mux } = MODES[mode], lines = [], out = [];
  page.forEach((o, i) => {
    const ready = o.from === undefined ? 0 : out[o.from].end;
    if (mux) { const open = i ? 0 : 1; out[i] = { ready, open: ready, ask: ready + open, end: ready + open + 1 }; return; }
    const free = lines.length < conns ? null : lines.reduce((a, b) => (b.free < a.free ? b : a)), warm = keep && lines.length ? lines.reduce((a, b) => (b.free < a.free ? b : a)) : null;
    const viaNew = lines.length < conns ? ready + 2 : Infinity, viaOld = warm ? Math.max(ready, warm.free) + 1 : free ? Math.max(ready, free.free) + 2 : Infinity;
    const end = Math.min(viaNew, viaOld), fresh = viaNew < viaOld, open = fresh || !keep ? 1 : 0, line = fresh ? (lines.push({}), lines.at(-1)) : warm || free;
    line.free = end; out[i] = { ready, open: end - 1 - open, ask: end - 1, end };
  });
  return out.map((o) => ({ ready: o.ready * rtt, open: o.open * rtt, ask: o.ask * rtt, end: o.end * rtt }));
}
export const total = (page, mode, rtt) => Math.max(...load(page, mode, rtt).map((o) => o.end));
export const least = (list) => list.indexOf(Math.min(...list));

// ---- le copie di un record DNS: n server locali, ognuno con una copia di età diversa. Ore, con lo zero nel momento del cambio ------------------
// ttl: quello vecchio. low: quello nuovo, in vigore da `since` (negativo: prima del cambio)
export function copies({ n, ttl, low, since = 0 }, t) {
  return Array.from({ length: n }, (_, i) => {
    let got = Math.min(since, 0) - ((i + 0.5) / n) * ttl, life = ttl;
    while (got + life <= t) { got += life; life = low ?? ttl; }
    return got < 0 ? "old" : "new";
  });
}
export const olds = (c, t) => copies(c, t).filter((x) => x === "old").length;
export const lastOld = (c) => { let t = 0; while (olds(c, t) > 0 && t < 500) t += 1 / 12; return t; };

// ---- la scorta di un video. s: secondi di video già arrivati -----------------------------------------------------------------------------------
export const drain = (rate, band) => Math.max(0, 1 - band / rate);
export const stopsAt = ({ stock, band }, rate) => (drain(rate, band) ? stock / drain(rate, band) : Infinity);
export const need = ({ dark, band }, rate) => dark * drain(rate, band);
export const stockAt = (c, rate, t) => Math.max(0, c.stock - t * drain(rate, c.band));
export const best = (c) => c.rates.findIndex((r) => stopsAt(c, r) >= c.dark);

// ---- la cache davanti a un collegamento. mbit: quanto pesa un oggetto ----------------------------------------------------------------------------
export const load01 = ({ asks, mbit, link }, hit) => (asks * mbit * (1 - hit)) / link;
export const hitFor = (c) => (1 - (c.goal * c.link) / (c.asks * c.mbit)) * 100;
export const mean = (hit) => hit * 0.01 + (1 - hit) * 2.01;
export const nearMean = (hit) => [0.01, 2.01].filter((x) => Math.abs(x - mean(hit)) < 0.2).length;
export const asksFor = (c, hit) => (c.goal * c.link) / (c.mbit * (1 - hit));
