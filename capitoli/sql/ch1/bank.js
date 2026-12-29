// La banca della figura 1-3 del libro: stessi nomi di colonna, stessi valori. Tutte le figure del capitolo prendono i dati da qui.
export const CUSTOMER = { name: "customer", cols: [{ name: "cust_id", key: "pk" }, { name: "fname" }, { name: "lname" }], rows: [["1", "George", "Blake"], ["2", "Sue", "Smith"]] };
export const PRODUCT = { name: "product", cols: [{ name: "product_cd", key: "pk" }, { name: "name" }], rows: [["CHK", "Checking"], ["SAV", "Savings"], ["MM", "Money market"], ["LOC", "Line of credit"]] };
export const ACCOUNT = { name: "account", cols: [{ name: "account_id", key: "pk" }, { name: "product_cd", key: "fk" }, { name: "cust_id", key: "fk" }, { name: "balance" }], rows: [["103", "CHK", "1", "75.00"], ["104", "SAV", "1", "250.00"], ["105", "CHK", "2", "783.64"], ["106", "MM", "2", "500.00"], ["107", "LOC", "2", "0.00"]] };
export const TXN = { name: "transaction", cols: [{ name: "txn_id", key: "pk" }, { name: "txn_type_cd" }, { name: "account_id", key: "fk" }, { name: "amount" }, { name: "date" }], rows: [["978", "DBT", "103", "100.00", "2004-01-22"], ["979", "CDT", "103", "25.00", "2004-02-05"], ["980", "DBT", "104", "250.00", "2004-03-09"], ["981", "DBT", "105", "1000.00", "2004-03-25"], ["982", "CDT", "105", "138.50", "2004-04-02"], ["983", "CDT", "105", "77.86", "2004-04-04"], ["984", "DBT", "106", "500.00", "2004-03-27"]] };
// Le stesse schede, come si leggono in italiano sulla bacheca
export const KIND = { CHK: "Checking", SAV: "Savings", MM: "Money market", LOC: "Line of credit" };
const MONTHS = "gen feb mar apr mag giu lug ago set ott nov dic".split(" ");
export const euro = (v) => { const [a, b] = Math.abs(+v).toFixed(2).split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (b === "00" ? "" : `,${b}`); };
export const signed = ([, type, , amount]) => (type === "DBT" ? "−" : "+") + euro(amount);
export const day = (d) => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`;
// Solo alcune colonne di una tabella, quando lo schermo è stretto
export const only = (table, names) => { const k = names.map((n) => table.cols.findIndex((c) => c.name === n)); return { ...table, cols: k.map((i) => table.cols[i]), rows: table.rows.map((r) => k.map((i) => r[i])) }; };

// ---- modelli ------------------------------------------------------------------------------------------------------------
// Righe da guardare in un elenco ordinato di n voci: a ogni sguardo se ne butta via metà
export const looks = (n) => Math.floor(Math.log2(n)) + 1;
export const halving = (n, target) => { let lo = 0, hi = 1; return Array.from({ length: looks(n) }, () => { const at = (lo + hi) / 2, was = [lo, hi]; if (at < target) lo = at; else hi = at; return { at, was, lo, hi }; }); };
// Quota di voci sbagliate dopo m mesi, se in un anno ne cambia una parte y
export const stale = (m, y = 0.1) => 1 - (1 - y) ** (m / 12);
// Memoria con m posti: chi non serve da più tempo lascia il posto. Per ogni richiesta: se c'era già, e che cosa resta dentro
export const memory = (asks, m) => { let box = []; return asks.map((a) => { const hit = box.includes(a); box = [a, ...box.filter((x) => x !== a)].slice(0, m); return { ask: a, hit, box }; }); };
// Le strade del modello relazionale: solo confronti fra valori
export const accountsOf = (cust) => ACCOUNT.rows.filter((r) => r[2] === cust);
export const txnsOf = (acc) => TXN.rows.filter((r) => r[2] === acc);
export const joined = (acc) => { const a = ACCOUNT.rows.find((r) => r[0] === acc), c = CUSTOMER.rows.find((r) => r[0] === a[2]), p = PRODUCT.rows.find((r) => r[0] === a[1]); return [a[0], p[1], c[1], c[2], a[3]]; };
