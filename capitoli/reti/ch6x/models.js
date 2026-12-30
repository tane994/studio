// I conti degli esercizi: gli stessi che muovono le figure
// lo switch: ogni trama insegna dove sta chi l'ha spedita. to: null vuol dire «per tutti»
export function learn(n, frames) { const known = new Set(); return frames.map(([from, to]) => { known.add(from); const outs = to !== null && known.has(to) ? [to] : Array.from({ length: n }, (_, i) => i).filter((i) => i !== from); return { from, to, outs, known: [...known] }; }); }
export const copies = (n, frames) => learn(n, frames).reduce((a, f) => a + f.outs.length, 0);
// un cavo diviso in parti uguali fra i flussi, ma nessuno va più forte della sua scheda. Gbps
export const share = (cap, n, want) => (n ? Math.min(want, cap / n) : 0);
export const carried = (lanes, want) => lanes.reduce((a, l) => a + share(l.cap, l.n, want) * l.n, 0);
export const copyTime = (gb, gbps) => (gb * 8) / gbps;
// molte risposte insieme per una porta sola. KB, Gbps, ms
export function burst({ n, size, buf, gbps, rtt, timer }) { const fit = Math.min(n, Math.floor(buf / size)), one = (size * 8) / (gbps * 1000), lost = n - fit, first = rtt + fit * one; return { fit, lost, one, first, all: lost ? timer + rtt + lost * one : first }; }
export const waves = (c, k) => k * burst({ ...c, n: Math.ceil(c.n / k) }).all;
// il conto di un clic: [nome, ms]
export const click = ({ dns, rtt, server, tls, warm }) => [["DNS", warm ? 0 : dns], ["TCP", warm ? 0 : rtt], ["TLS", warm || !tls ? 0 : rtt], ["richiesta", rtt], ["server", server]];
export const sum = (c) => click(c).reduce((a, x) => a + x[1], 0);
