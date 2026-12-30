// I conti degli esercizi: gli stessi che muovono le figure
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// potenza modulo n, una moltiplicazione alla volta: tutti i passaggi
export const walk = (base, exp, n) => { const out = [1]; for (let i = 0; i < exp; i++) out.push((out.at(-1) * base) % n); return out; };
export const pow = (base, exp, n) => walk(base, exp, n).at(-1);
export const inverse = (e, z) => { for (let d = 1; d < z; d++) if ((d * e) % z === 1) return d; return null; };
// più dischi di Cesare a turno
const A = "abcdefghijklmnopqrstuvwxyz";
export const shift = (c, k) => { const i = A.indexOf(c); return i < 0 ? c : A[(i + k + 26) % 26]; };
export const wheel = (text, keys, dir = 1) => { let i = 0; return [...text].map((c) => (A.includes(c) ? shift(c, dir * keys[i++ % keys.length]) : c)).join(""); };
// ore per provare tutte le chiavi, se con `base` bit ci vuole un'ora e le macchine sono `machines`
export const hours = (bits, base, machines = 1) => 2 ** (bits - base) / machines;
// quanti bit in uscita può toccare un bit in ingresso
export const reach = (total, group, rounds, mix = true) => (mix ? Math.min(total, group ** rounds) : group);
export const rows = (total, group) => (total / group) * 2 ** group;
// blocchi da 3 bit con una tabella
export const TABLE = [5, 3, 6, 0, 7, 1, 4, 2];
export const bits = (x) => x.toString(2).padStart(3, "0");
export const ecb = (m) => m.map((x) => TABLE[x]);
export const cbc = (m, iv) => { let p = iv; return m.map((x) => (p = TABLE[x ^ p])); };
export const open = (c, iv) => c.map((x, i) => TABLE.indexOf(x) ^ (i ? c[i - 1] : iv));
export const differ = (a, b) => a.filter((x, i) => x !== b[i]).length;
// che cosa trova chi riceve i record nell'ordine in cui arrivano: con il numero nel conto, al primo che non torna si chiude
export const check = (got, numbered) => { let stop = false; return got.map((r, i) => { if (stop) return "chiuso"; if (numbered && r !== i + 1) { stop = true; return "no"; } return "ok"; }); };
export const passed = (got, numbered) => check(got, numbered).filter((x) => x === "ok").length;
export const firstBad = (got) => check(got, true).indexOf("no") + 1;
