// Gli indirizzi della figura 6.32 del libro, più quelli riservati agli esempi (RFC 5737, RFC 7042)
export const ALL = "FF:FF:FF:FF:FF:FF";
export const BOB = { ip: "68.85.2.101", mac: "00:16:D3:23:68:8A" };
export const GW = { ip: "68.85.2.1", mac: "00:22:6B:45:1F:1B" };          // il router della scuola, lato scuola
export const DNS = "68.87.71.226", WEB = "64.233.169.105", SITE = "www.google.com";
export const NET = { scuola: "68.85.2.0/24", comcast: "68.80.0.0/13", google: "64.233.160.0/19" };
const n32 = (ip) => ip.split(".").reduce((a, b) => a * 256 + +b, 0);
export const inside = (ip, block) => { const [a, x] = block.split("/"), size = 2 ** (32 - x); return Math.floor(n32(ip) / size) === Math.floor(n32(a) / size); };
// la riga con il prefisso più lungo fra quelle che contengono l'indirizzo
export const longest = (rows, ip) => rows.filter((r) => inside(ip, r.net)).sort((a, b) => +b.net.split("/")[1] - +a.net.split("/")[1])[0];
