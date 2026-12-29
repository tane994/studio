// I modelli del capitolo: chi passa, come like prende le lettere, come si confrontano due stringhe, la logica a tre valori
import { ask } from "./bank.js";
export const STAFF = ask("SELECT emp_id, fname, lname, start_date, title, superior_emp_id FROM employee ORDER BY emp_id").rows.map(([id, fname, lname, start, title, boss]) => ({ id: +id, fname, lname, start, title, boss: boss ? +boss : null }));
export const ACCOUNTS = ask("SELECT account_id, product_cd, cust_id, avail_balance FROM account ORDER BY account_id").rows.map(([id, cd, cust, bal]) => ({ id: +id, cd, cust: +cust, bal: +bal }));
export const teller = (e) => e.title === "Teller", old = (e) => e.start < "2007-01-01";
export const names = (sql) => ask(sql).rows.map((r) => r[0]);

// like: quali lettere prende ogni pezzo dell'espressione di ricerca. null se non corrisponde
export function like(p, s) {
  if (!p) return s ? null : [];
  if (p[0] === "%") { for (let k = 0; k <= s.length; k++) { const r = like(p.slice(1), s.slice(k)); if (r) return [s.slice(0, k), ...r]; } return null; }
  if (!s || (p[0] !== "_" && p[0] !== s[0])) return null;
  const r = like(p.slice(1), s.slice(1)); return r && [s[0], ...r];
}
// Due stringhe si confrontano un carattere alla volta: dove si decide, e chi viene prima
export function compare(a, b) { const n = Math.max(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) return { at: i, sign: (a[i] ?? "") < (b[i] ?? "") ? -1 : 1 }; return { at: n, sign: 0 }; }
// La logica a tre valori: true, false, null
export const and3 = (...v) => (v.includes(false) ? false : v.includes(null) ? null : true), or3 = (...v) => (v.includes(true) ? true : v.includes(null) ? null : false), not3 = (v) => (v === null ? null : !v);
export const test = (a, op, b) => (op === "is null" ? a === null : op === "is not null" ? a !== null : a === null || b === null ? null : op === "=" ? a === b : a !== b);
