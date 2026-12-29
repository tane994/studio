// Conti con gli indirizzi IPv4. Niente operatori a 32 bit: in JavaScript hanno il segno.
export const toInt = (s) => s.split(".").reduce((n, x) => n * 256 + +x, 0);
export const toStr = (n) => [24, 16, 8, 0].map((k) => Math.floor(n / 2 ** k) % 256).join(".");
export const bin = (n) => n.toString(2).padStart(32, "0");
export const size = (x) => 2 ** (32 - x);
export const base = (n, x) => Math.floor(n / size(x)) * size(x);
export const mask = (x) => toStr(2 ** 32 - size(x));
export const cidr = (s) => { const [a, x] = s.split("/"); return [toInt(a), +x]; };
export const holds = (net, ip) => { const [a, x] = cidr(net); return base(toInt(ip), x) === base(a, x); };
export const longest = (rows, ip) => rows.filter((r) => holds(r.net, ip)).sort((a, b) => cidr(b.net)[1] - cidr(a.net)[1])[0];
export const split = (net, x) => { const [a, from] = cidr(net); return Array.from({ length: 2 ** (x - from) }, (_, i) => `${toStr(a + i * size(x))}/${x}`); };
