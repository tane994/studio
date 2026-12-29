// Una sessione TLS nei conti: chiavi, nonce, record. RSA, HMAC, PRF e AES sono quelli veri di TLS 1.2 con AES128-SHA256:
// t8/sessione.mjs apre con queste funzioni una connessione fatta davvero da OpenSSL. I "messaggi casuali" escono da un dado
// con il seme fisso, così la pagina mostra sempre gli stessi numeri.
import { aesCbc, bytes, dice, fourKeys, hex, hmac, keyOf, prf, rsaRaw, rsaSeal, sha256, unAesCbc, unseal } from "./crypto.js";
import { RAW } from "./data.js";

const once = (f) => { let v; return () => (v ??= f()); };
export const some = (seed, n) => { const d = dice(seed); return Array.from({ length: n }, () => d(256)); };
export const ALICE = keyOf(RAW.keys.sito.n, RAW.keys.sito.d);
export const first = (b, n = 4) => hex(b.slice(0, n)) + "…";

// ---- quasi-TLS: il Master Secret è lungo quanto basta per tagliarlo in quattro ---------------------------------------
export const MS0 = some(8611, 96), K0 = fourKeys(MS0);
export const ems0 = once(() => rsaSeal(MS0, ALICE, 8612)), opened0 = once(() => unseal(rsaRaw(ems0(), ALICE.d, ALICE.n)));

// ---- TLS vero ------------------------------------------------------------------------------------------------------------
export const CN = some(31, 32), SN = some(32, 32), SN2 = some(33, 32), PMS = [3, 3, ...some(34, 46)];
export const epms = once(() => rsaSeal(PMS, ALICE, 35)), openedPms = once(() => unseal(rsaRaw(epms(), ALICE.d, ALICE.n)));
export const master = (pms, cn, sn) => prf(pms, "master secret", [...cn, ...sn], 48);
export const session = (cn, sn, pms = PMS) => { const MS = master(pms, cn, sn), b = prf(MS, "key expansion", [...sn, ...cn], 128); return { MS, ...fourKeys(b), IVB: b.slice(96, 112), IVA: b.slice(112, 128) }; };
// L'HMAC di tutti i messaggi dell'handshake: who è "client" o "server", said i byte di tutti i messaggi in fila
export const finished = (ms, who, said) => prf(ms, `${who} finished`, sha256(said), 12);

// ---- record: tipo, versione, lunghezza, poi dati e HMAC cifrati insieme --------------------------------------------------
export const TYPE = { alert: 21, handshake: 22, data: 23 };
const u64 = (n) => [0, 0, 0, 0, (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], two = (n) => [n >> 8, n & 255];
const macOf = (mac, seq, type, data) => hmac(mac, [...u64(seq), type, 3, 3, ...two(data.length), ...data]);
export function pack({ enc, mac }, seq, type, data, iv) {
  const b = typeof data === "string" ? bytes(data) : data, tag = macOf(mac, seq, type, b), pad = 15 - ((b.length + 32) % 16), inner = [...b, ...tag, ...Array(pad + 1).fill(pad)], body = aesCbc(enc, iv, inner, false);
  return { head: [type, 3, 3, ...two(16 + body.length)], iv, body, data: b, tag, pad: pad + 1, raw: [type, 3, 3, ...two(16 + body.length), ...iv, ...body] };
}
export function open({ enc, mac }, seq, raw) {
  const type = raw[0], iv = raw.slice(5, 21), inner = unAesCbc(enc, iv, raw.slice(21)), pad = inner.at(-1) + 1, end = inner.length - pad - 32;
  if (end < 0) return { ok: false, type, data: [] };
  const data = inner.slice(0, end), tag = inner.slice(end, end + 32);
  return { ok: hex(tag) === hex(macOf(mac, seq, type, data)), type, data, tag, pad };
}
// Taglia un flusso di byte in record leggendo le lunghezze. Restituisce quelli interi e quanti byte restano in attesa
export function cutRecords(stream) {
  const out = []; let at = 0;
  while (stream.length - at >= 5) { const n = 5 + (stream[at + 3] << 8) + stream[at + 4]; if (stream.length - at < n) break; out.push(stream.slice(at, at + n)); at += n; }
  return { records: out, left: stream.length - at, needs: stream.length - at >= 5 ? 5 + (stream[at + 3] << 8) + stream[at + 4] : null };
}
