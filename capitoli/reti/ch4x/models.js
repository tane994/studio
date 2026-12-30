// I conti degli esercizi: gli stessi che muovono le figure
export const toInt = (s) => s.split(".").reduce((n, x) => n * 256 + +x, 0), size = (x) => 2 ** (32 - x);
export const inside = (ip, block) => { const [a, x] = block.split("/"); return Math.floor(toInt(ip) / size(+x)) === Math.floor(toInt(a) / size(+x)); };
// la riga che vince: fra quelle che corrispondono, il prefisso più lungo
export const pick = (rows, ip) => rows.reduce((best, r, i) => (inside(ip, r[0]) && (best < 0 || +r[0].split("/")[1] > +rows[best][0].split("/")[1]) ? i : best), -1);
// le isole di una rete: ogni LAN una, ogni cavo fra due router un'altra
export const isles = (c) => c.routers.flatMap((r) => r.lans).length + c.links.length;
export const faces = (c, i) => c.routers[i].lans.length + c.links.filter((l) => l.includes(i)).length;
// un anello di n router: il datagramma entra dal primo. hops: chi lo riceve, e con quale TTL resta
export function ring(n, ttl) { const hops = []; for (let i = 0; i < ttl; i++) hops.push({ at: i % n, left: ttl - i - 1 }); return { hops, dies: hops.at(-1).at, first: hops.filter((h) => h.at === 0 && h.left > 0).length }; }
// IPv6 su una strada con tratti diversi: ogni volta che non passa, il router dice quanto può essere grande
export function road(links, start = links[0]) { const tries = []; let s = start; for (;;) { const stop = links.findIndex((m) => m < s); tries.push({ size: s, stop }); if (stop < 0) return tries; s = links[stop]; } }
