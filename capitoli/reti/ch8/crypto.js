// La crittografia vera del capitolo 8, calcolata nella pagina. Funzioni pure: stessi ingressi, stesse uscite.
// I cifrari antichi, il blocco da 3 bit e l'RSA in miniatura hanno i numeri del libro. AES, SHA-256, MD5, HMAC e l'RSA
// da 2.048 bit sono gli algoritmi standard: t8/verifica.mjs li confronta con OpenSSL.

// ---- byte e testo ------------------------------------------------------------------------------------
export const bytes = (s) => [...unescape(encodeURIComponent(s))].map((c) => c.charCodeAt(0));                       // UTF-8
export const text = (b) => decodeURIComponent(escape(String.fromCharCode(...b)));
export const hex = (b) => b.map((x) => x.toString(16).padStart(2, "0")).join("");
export const unhex = (s) => s.match(/../g).map((x) => parseInt(x, 16));
export const bitsOf = (b) => b.flatMap((x) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (x >> i) & 1));
export const xor = (a, b) => a.map((x, i) => x ^ b[i]);
export const differ = (a, b) => bitsOf(xor(a, b)).reduce((s, x) => s + x, 0);
// Quello che si vede aprendo dei byte qualsiasi come se fossero testo
export const asText = (b) => b.map((x) => (x > 32 && x < 127 ? String.fromCharCode(x) : x === 32 ? " " : "·")).join("");
// Un generatore di numeri che sembrano casuali, sempre gli stessi per lo stesso seme
export const dice = (seed) => { let a = seed >>> 0; return (n) => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }; };
export const shuffled = (n, seed) => { const a = Array.from({ length: n }, (_, i) => i), d = dice(seed); for (let i = n - 1; i > 0; i--) { const j = d(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- cifrari antichi ----------------------------------------------------------------------------------
export const ABC = "abcdefghijklmnopqrstuvwxyz";
const at = (c) => ABC.indexOf(c);
export const caesar = (s, k) => [...s.toLowerCase()].map((c) => (at(c) < 0 ? c : ABC[(at(c) + k + 260) % 26])).join("");
export const MONO = "mnbvcxzasdfghjklpoiuytrewq";                                  // la riga di sotto della figura 8.3
export const mono26 = (s, table = MONO) => [...s.toLowerCase()].map((c) => (at(c) < 0 ? c : table[at(c)])).join("");
export const unmono = (s, table = MONO) => [...s].map((c) => (table.indexOf(c) < 0 ? c : ABC[table.indexOf(c)])).join("");
// Lo schema si ripete contando solo le lettere, come nel libro: C1 C2 C2 C1 C2
export const POLY = { shifts: [5, 19], pattern: [0, 1, 1, 0, 1] };
export const poly = (s, { shifts, pattern } = POLY) => { let n = 0; return [...s.toLowerCase()].map((c) => (at(c) < 0 ? { c, out: c } : ((k) => ({ c, k, out: ABC[(at(c) + shifts[k]) % 26] }))(pattern[n++ % pattern.length]))); };
export const counts = (s) => { const n = {}; for (const c of s.toLowerCase()) if (at(c) >= 0) n[c] = (n[c] || 0) + 1; return n; };
export const pairs = (known) => [...new Set([...known.toLowerCase()].filter((c) => at(c) >= 0))].sort().join("");
export const factorial = (n) => { let x = 1n; for (let i = 2n; i <= BigInt(n); i++) x *= i; return x; };

// ---- il blocco da 3 bit della tabella 8.1 --------------------------------------------------------------------
export const T81 = [6, 7, 5, 4, 3, 2, 0, 1];
export const b3 = (n) => n.toString(2).padStart(3, "0");
export const cut3 = (s) => s.match(/.{3}/g).map((x) => parseInt(x, 2));
export const ecb3 = (m, table = T81) => m.map((x) => table[x]);
export const rand3 = (m, r, table = T81) => m.map((x, i) => table[x ^ r[i]]);
export const cbc3 = (m, iv, table = T81) => { let before = iv; return m.map((x) => (before = table[x ^ before])); };
export const uncbc3 = (c, iv, table = T81) => c.map((x, i) => table.indexOf(x) ^ (i ? c[i - 1] : iv));

// ---- la macchina della figura 8.5: 64 bit, otto tabelle da 8 bit, un rimescolatore, n giri ----------------------------
export const TABLES8 = Array.from({ length: 8 }, (_, i) => shuffled(256, 80 + i));
export const SCRAMBLE = shuffled(64, 7);
export function rounds64(bits, n) {
  let b = bits;
  for (let r = 0; r < n; r++) {
    const s = [];
    for (let i = 0; i < 8; i++) { const v = TABLES8[i][parseInt(b.slice(8 * i, 8 * i + 8).join(""), 2)]; for (let k = 7; k >= 0; k--) s.push((v >> k) & 1); }
    b = SCRAMBLE.map((from) => s[from]);
  }
  return b;
}
export const flip = (bits, i) => bits.map((x, k) => (k === i ? 1 - x : x));

// ---- AES-128 (FIPS 197) --------------------------------------------------------------------------------------
const xt = (a) => ((a << 1) ^ (a & 0x80 ? 0x1b : 0)) & 0xff;
const SBOX = (() => { const s = [0x63]; let p = 1, q = 1; do { p = p ^ xt(p); q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 0xff; if (q & 0x80) q ^= 0x09; const r = (n) => ((q << n) | (q >> (8 - n))) & 0xff; s[p] = q ^ r(1) ^ r(2) ^ r(3) ^ r(4) ^ 0x63; } while (p !== 1); return s; })();
const INV = SBOX.reduce((t, v, i) => ((t[v] = i), t), []);
export function aesKey(key) {
  const w = []; for (let i = 0; i < 16; i += 4) w.push(key.slice(i, i + 4));
  for (let i = 4, rc = 1; i < 44; i++) { let t = w[i - 1]; if (i % 4 === 0) { t = [...t.slice(1), t[0]].map((x) => SBOX[x]); t[0] ^= rc; rc = xt(rc); } w.push(w[i - 4].map((x, k) => x ^ t[k])); }
  return Array.from({ length: 11 }, (_, r) => w.slice(4 * r, 4 * r + 4).flat());
}
const ROWS = [0, 5, 10, 15, 4, 9, 14, 3, 8, 13, 2, 7, 12, 1, 6, 11];
const mul = (a, b) => { let r = 0; for (let i = 0; i < 8; i++) { if (b & 1) r ^= a; a = xt(a); b >>= 1; } return r; };
export function aes(rk, block) {
  let s = xor(block, rk[0]);
  for (let r = 1; r <= 10; r++) {
    const t = ROWS.map((i) => SBOX[s[i]]);
    if (r < 10) for (let c = 0; c < 16; c += 4) { const [a, b, d, e] = t.slice(c, c + 4), all = a ^ b ^ d ^ e; t[c] = a ^ all ^ xt(a ^ b); t[c + 1] = b ^ all ^ xt(b ^ d); t[c + 2] = d ^ all ^ xt(d ^ e); t[c + 3] = e ^ all ^ xt(e ^ a); }
    s = xor(t, rk[r]);
  }
  return s;
}
export function unaes(rk, block) {
  let s = xor(block, rk[10]);
  for (let r = 9; r >= 0; r--) {
    const t = []; ROWS.forEach((from, i) => (t[from] = INV[s[i]]));
    s = xor(t, rk[r]);
    if (r) for (let c = 0; c < 16; c += 4) { const v = s.slice(c, c + 4); for (let i = 0; i < 4; i++) s[c + i] = mul(v[i], 14) ^ mul(v[(i + 1) % 4], 11) ^ mul(v[(i + 2) % 4], 13) ^ mul(v[(i + 3) % 4], 9); }
  }
  return s;
}
const pad16 = (b) => { const n = 16 - (b.length % 16); return [...b, ...Array(n).fill(n)]; };
const chop = (b, n = 16) => Array.from({ length: Math.ceil(b.length / n) }, (_, i) => b.slice(n * i, n * i + n));
export const aesEcb = (key, b) => { const rk = aesKey(key); return chop(b).flatMap((x) => aes(rk, x)); };
export const aesCbc = (key, iv, b, pad = true) => { const rk = aesKey(key); let before = iv; return chop(pad ? pad16(b) : b).flatMap((x) => (before = aes(rk, xor(x, before)))); };
export const unAesCbc = (key, iv, b) => { const rk = aesKey(key), c = chop(b); return c.flatMap((x, i) => xor(unaes(rk, x), i ? c[i - 1] : iv)); };

// ---- SHA-256 (FIPS 180-4) e HMAC (RFC 2104) -------------------------------------------------------------------------
const primes = (n) => { const p = []; for (let i = 2; p.length < n; i++) if (p.every((q) => i % q)) p.push(i); return p; };
const frac = (x) => Math.floor((x - Math.floor(x)) * 4294967296) >>> 0;
const K256 = primes(64).map((p) => frac(Math.cbrt(p))), H256 = primes(8).map((p) => frac(Math.sqrt(p)));
export function sha256(b) {
  const n = b.length, m = [...b, 0x80]; while (m.length % 64 !== 56) m.push(0);
  const bits = n * 8; for (const s of [Math.floor(bits / 4294967296), bits >>> 0]) m.push((s >>> 24) & 255, (s >>> 16) & 255, (s >>> 8) & 255, s & 255);
  const h = [...H256], w = new Array(64), rr = (x, k) => (x >>> k) | (x << (32 - k));
  for (let i = 0; i < m.length; i += 64) {
    for (let t = 0; t < 64; t++) w[t] = t < 16 ? (m[i + 4 * t] << 24) | (m[i + 4 * t + 1] << 16) | (m[i + 4 * t + 2] << 8) | m[i + 4 * t + 3] : (w[t - 16] + (rr(w[t - 15], 7) ^ rr(w[t - 15], 18) ^ (w[t - 15] >>> 3)) + w[t - 7] + (rr(w[t - 2], 17) ^ rr(w[t - 2], 19) ^ (w[t - 2] >>> 10))) | 0;
    let [a, c, d, e, f, g, p, q] = h;
    for (let t = 0; t < 64; t++) {
      const t1 = (q + (rr(f, 6) ^ rr(f, 11) ^ rr(f, 25)) + ((f & g) ^ (~f & p)) + K256[t] + w[t]) | 0, t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0;
      q = p; p = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0;
    }
    [a, c, d, e, f, g, p, q].forEach((x, k) => (h[k] = (h[k] + x) | 0));
  }
  return h.flatMap((x) => [(x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255]);
}
export function hmac(key, b) {
  const k = [...(key.length > 64 ? sha256(key) : key)]; while (k.length < 64) k.push(0);
  return sha256([...k.map((x) => x ^ 0x5c), ...sha256([...k.map((x) => x ^ 0x36), ...b])]);
}

// ---- MD5 (RFC 1321), solo per mostrare che è rotto ----------------------------------------------------------------------
export function md5(b) {
  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21], n = b.length * 8, m = [...b, 0x80]; while (m.length % 64 !== 56) m.push(0);
  for (let i = 0; i < 8; i++) m.push(Math.floor(n / 2 ** (8 * i)) & 255);
  let [a, c, d, e] = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476];
  for (let i = 0; i < m.length; i += 64) {
    const w = Array.from({ length: 16 }, (_, t) => m[i + 4 * t] | (m[i + 4 * t + 1] << 8) | (m[i + 4 * t + 2] << 16) | (m[i + 4 * t + 3] << 24));
    let [A, B, G, D] = [a, c, d, e];
    for (let t = 0; t < 64; t++) {
      const r = t >> 4, f = [(B & G) | (~B & D), (D & B) | (~D & G), B ^ G ^ D, G ^ (B | ~D)][r], g = [t, (5 * t + 1) % 16, (3 * t + 5) % 16, (7 * t) % 16][r], x = (A + f + Math.floor(Math.abs(Math.sin(t + 1)) * 4294967296) + w[g]) | 0, s = S[4 * r + (t % 4)];
      A = D; D = G; G = B; B = (B + ((x << s) | (x >>> (32 - s)))) | 0;
    }
    a = (a + A) | 0; c = (c + B) | 0; d = (d + G) | 0; e = (e + D) | 0;
  }
  return [a, c, d, e].flatMap((x) => [x & 255, (x >>> 8) & 255, (x >>> 16) & 255, (x >>> 24) & 255]);
}

// ---- il checksum dell'esempio 8.8: colonne di quattro byte sommate ---------------------------------------------------------
export const sum4 = (s) => { const b = bytes(s), t = [0, 0, 0, 0]; b.forEach((x, i) => (t[i % 4] = (t[i % 4] + x) & 255)); return t; };

// ---- RSA -----------------------------------------------------------------------------------------------------------------
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const inverse = (e, z) => { for (let d = 1; d < z; d++) if ((e * d) % z === 1) return d; return null; };
export const modPow = (m, e, n) => { let r = 1, b = m % n; for (let k = e; k > 0; k = Math.floor(k / 2)) { if (k % 2) r = (r * b) % n; b = (b * b) % n; } return r; };
// d: quello del libro (29) se si può, altrimenti il primo diverso da e
export function rsaKeys(p, q, e) {
  const n = p * q, z = (p - 1) * (q - 1), first = inverse(e, z), d = first === e ? first + z : first;
  return { p, q, n, z, e, d, first };
}
export const exponents = (z, n) => Array.from({ length: Math.min(n, 60) - 2 }, (_, i) => i + 2).filter((e) => gcd(e, z) === 1);
export const bigPow = (m, e, n) => { let r = 1n, b = m % n; while (e > 0n) { if (e & 1n) r = (r * b) % n; b = (b * b) % n; e >>= 1n; } return r; };
export const toBig = (b) => BigInt("0x" + hex(b));
export const fromBig = (x, len) => unhex(x.toString(16).padStart(2 * len, "0"));
// Firma con SHA-256 e riempimento PKCS #1 v1.5, quello dei certificati
const HEAD = unhex("3031300d060960864801650304020105000420");
export const rsaSign = (digest, key) => { const len = key.n.toString(16).length / 2, m = [0, 1, ...Array(len - 3 - 51).fill(255), 0, ...HEAD, ...digest]; return fromBig(bigPow(toBig(m), key.d, key.n), len); };
// Applica la chiave pubblica e restituisce l'impronta che c'è dentro. null: sotto non c'era una firma fatta con quella chiave
export function rsaOpen(sig, key) {
  const len = key.n.toString(16).length / 2, m = fromBig(bigPow(toBig(sig), key.e, key.n), len), k = len - 51;
  const good = m[0] === 0 && m[1] === 1 && m.slice(2, k - 1).every((x) => x === 255) && m[k - 1] === 0 && HEAD.every((x, i) => m[k + i] === x);
  return good ? m.slice(k + 19) : null;
}

// ---- Diffie-Hellman in miniatura --------------------------------------------------------------------------------------------
export const dh = (g, p, a, b) => { const A = modPow(g, a, p), B = modPow(g, b, p); return { A, B, sa: modPow(B, a, p), sb: modPow(A, b, p) }; };

// ---- le chiavi di TLS ---------------------------------------------------------------------------------------------------------
// Quella di TLS 1.2 (RFC 5246, sezione 5): HMAC in catena finché ci sono abbastanza byte
export function prf(secret, label, seed, len) {
  const s = [...bytes(label), ...seed], out = []; let a = s;
  while (out.length < len) { a = hmac(secret, a); out.push(...hmac(secret, [...a, ...s])); }
  return out.slice(0, len);
}
// EB, MB, EA, MA: cifratura AES-128 e HMAC-SHA-256 nelle due direzioni
export const fourKeys = (block) => ({ MB: block.slice(0, 32), MA: block.slice(32, 64), EB: block.slice(64, 80), EA: block.slice(80, 96) });
export const recordMac = (key, seq, data) => hmac(key, [...(seq === null ? [] : [0, 0, 0, 0, 0, 0, 0, seq]), ...data]);

// Cifrare con una chiave pubblica: riempimento PKCS #1 v1.5 (tipo 2). I byte casuali vengono da un dado con il seme fisso
export function rsaSeal(msg, key, seed = 1) { const len = key.n.toString(16).length / 2, d = dice(seed), m = [0, 2, ...Array.from({ length: len - 3 - msg.length }, () => 1 + d(255)), 0, ...msg]; return fromBig(bigPow(toBig(m), key.e, key.n), len); }
export const rsaRaw = (c, exp, n) => fromBig(bigPow(toBig(c), exp, n), n.toString(16).length / 2);
export const unseal = (m) => (m[0] === 0 && m[1] === 2 ? m.slice(m.indexOf(0, 2) + 1) : null);
export const E65537 = 65537n;
export const keyOf = (n, d) => ({ n: BigInt("0x" + n), d: d && BigInt("0x" + d), e: E65537 });
