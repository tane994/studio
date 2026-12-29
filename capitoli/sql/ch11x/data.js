// I dati dei casi: il noleggio di Marta, e un pezzo della banca del libro. Le versioni B hanno altre righe, scelte per scoprire gli errori
import { database, show } from "sql";
export const INK = { bike: "#34d399", rental: "#f59e0b", repair: "#a78bfa", client: "#58a6ff", rider: "#22d3ee", firm: "#f472b6", movement: "#f59e0b", account: "#a78bfa", customer: "#34d399", individual: "#58a6ff", business: "#f472b6", employee: "#58a6ff", txn: "#f59e0b" };
const COLS = {
  bike: { bike_id: "smallint primary key", model: "varchar(20) not null", kind: "varchar(10) not null", price: "numeric(6,2)", size: "varchar(4) not null", shop: "varchar(10) not null" },
  rental: { rental_id: "smallint primary key", bike_id: "smallint not null", kind: "varchar(10) not null", stars: "smallint", day: "date not null", rider: "varchar(20)", price: "numeric(6,2) not null", discount: "numeric(6,2)" },
  repair: { repair_id: "smallint primary key", bike_id: "smallint not null" },
  client: { client_id: "smallint primary key", type_cd: "char(1) not null" },
  rider: { client_id: "smallint primary key", lname: "varchar(20) not null" },
  firm: { client_id: "smallint primary key", name: "varchar(20) not null" },
  movement: { mov_id: "smallint primary key", shop: "varchar(10) not null", type_cd: "varchar(3) not null", amount: "numeric(8,2) not null", avail_date: "date not null" },
  account: { account_id: "smallint primary key", product_cd: "varchar(10) not null", cust_id: "smallint not null", open_branch_id: "smallint not null", avail_balance: "numeric(10,2)" },
  customer: { cust_id: "smallint primary key", cust_type_cd: "char(1) not null", city: "varchar(20) not null" },
  individual: { cust_id: "smallint primary key", lname: "varchar(20) not null" },
  business: { cust_id: "smallint primary key", name: "varchar(30) not null" },
  employee: { emp_id: "smallint primary key", lname: "varchar(20) not null", title: "varchar(20)", salary: "numeric(8,2) not null", raise: "numeric(4,2)" },
  txn: { txn_id: "smallint primary key", account_id: "smallint not null", txn_type_cd: "varchar(10) not null", amount: "numeric(10,2) not null" },
};
const make = (o) => database(Object.fromEntries(Object.entries(o).map(([t, [cols, rows]]) => [t, [cols.split(" ").map((c) => `${c} ${COLS[t][c]}`).join(", "), rows]])));
const last = (out) => [...out.results].reverse().find((r) => r.kind === "select");
// Il giudice accetta le colonne in qualsiasi ordine. Qui invece l'ordine conta: ogni riga attesa, scritta per intero, deve esserci così com'è
export const inLine = (want, say) => ({ ok: (p, out) => { const r = last(out); if (!r) return true; const got = r.rows.map((x) => x.map((v) => (v === null ? "null" : ((t) => String(t !== "" && +t === +t ? +t : t))(show(v)))).join(" ")); return want.every((w) => got.includes(w)); }, say });

// ---- il noleggio --------------------------------------------------------------------------------------------------------------------------------
export const FLEET = make({ bike: ["bike_id model kind price", [[1, "Lario", "city", "12.00"], [2, "Bernina", "mtb", "20.00"], [3, "Volta", "ebike", "35.00"], [5, "Grigna", "ebike", null], [6, "Resegone", "mtb", "24.00"]]] });
export const FLEET_B = make({ bike: ["bike_id model kind price", [[1, "Ohm", "ebike", "30.00"], [2, "Sile", "city", "15.00"], [4, "Piave", "tandem", "14.90"], [7, "Adda", "city", null]]] });
export const STARS = make({ rental: ["rental_id kind stars", [[1, "ebike", 4], [2, "city", 5], [3, "ebike", null], [4, "ebike", 4], [5, "city", 3]]] });
export const BILLS = make({ rental: ["rental_id rider price discount", [[1, "Rossi", "35.00", null], [2, null, "12.00", "2.00"], [3, "Conti", "35.00", "5.00"], [4, null, "20.00", null]]] });
export const BILLS_B = make({ rental: ["rental_id rider price discount", [[1, null, "10.00", null], [2, "Neri", "40.00", null], [3, "Tosi", "15.00", "15.00"]]] });
export const KINDS = make({ bike: ["bike_id model kind", [[1, "Lario", "city"], [2, "Bernina", "mtb"], [3, "Volta", "ebike"], [4, "Adda", "road"], [5, "Stelvio", "enduro"], [6, "Due", "tandem"], [7, "Mulo", "cargo"]]] });
export const KINDS_B = make({ bike: ["bike_id model kind", [[1, "Ohm", "cargo"], [2, "Sile", "road"], [3, "Piave", "enduro"], [4, "Watt", "ebike"]]] });
export const SHOPS = make({ bike: ["bike_id model kind shop", [[1, "Lario", "city", "Lecco"], [2, "Bernina", "mtb", "Lecco"], [3, "Volta", "ebike", "Lecco"], [5, "Grigna", "ebike", "Lecco"], [6, "Sile", "city", "Como"], [7, "Adda", "city", "Como"], [8, "Ohm", "ebike", "Lecco"], [9, "Piave", "mtb", "Lecco"]]] });
export const SHOPS_B = make({ bike: ["bike_id model kind shop", [[1, "A", "ebike", "Lodi"], [2, "B", "ebike", "Pavia"], [3, "C", "city", "Pavia"]]] });
export const DESKS = make({ client: ["client_id type_cd", [[1, "P"], [2, "A"], [3, "P"], [4, "X"], [6, "A"]]], rider: ["client_id lname", [[1, "Rossi"], [3, "Weber"]]], firm: ["client_id name", [[2, "Hotel Griso"], [6, "Scuola Bici"]]] });
export const DESKS_B = make({ client: ["client_id type_cd", [[1, "A"], [2, "X"], [3, "P"]]], rider: ["client_id lname", [[3, "Tosi"]]], firm: ["client_id name", [[1, "Ostello"]]] });
export const SEEN = make({ bike: ["bike_id model", [[1, "Lario"], [2, "Bernina"], [3, "Volta"], [5, "Grigna"]]], rental: ["rental_id bike_id day", [[1, 3, "2026-07-04"], [2, 1, "2026-07-04"], [3, 3, "2026-08-01"], [4, 2, "2026-07-18"], [5, 3, "2026-08-09"], [6, 1, "2026-08-02"]]], repair: ["repair_id bike_id", [[1, 3], [2, 2], [3, 3]]] });
export const SEEN_B = make({ bike: ["bike_id model", [[1, "Ohm"], [2, "Sile"]]], rental: ["rental_id bike_id day", [[1, 1, "2026-07-31"], [2, 2, "2026-08-31"]]], repair: ["repair_id bike_id", [[1, 1]]] });
export const TIMES = make({ bike: ["bike_id model", [[1, "Lario"], [2, "Bernina"], [3, "Volta"], [5, "Grigna"], [6, "Resegone"]]], rental: ["rental_id bike_id", [[1, 3], [2, 1], [3, 3], [4, 2], [5, 3], [6, 1], [7, 3]]] });
export const TIMES_B = make({ bike: ["bike_id model", [[1, "Ohm"], [2, "Sile"], [4, "Piave"]]], rental: ["rental_id bike_id", [[1, 1], [2, 1], [3, 1], [4, 2]]] });
export const TILL = make({ movement: ["mov_id shop type_cd amount avail_date", [[1, "Lecco", "IN", "300.00", "2026-08-03"], [2, "Lecco", "OUT", "80.00", "2026-08-05"], [3, "Lecco", "IN", "200.00", "2026-08-12"], [4, "Como", "IN", "150.00", "2026-08-10"], [5, "Como", "OUT", "50.00", "2026-08-14"]]] });
export const TILL_B = make({ movement: ["mov_id shop type_cd amount avail_date", [[1, "Lodi", "IN", "10.00", "2026-08-11"], [2, "Lodi", "OUT", "4.00", "2026-08-10"], [3, "Pavia", "IN", "20.00", "2026-08-01"]]] });
export const SIZES = make({ bike: ["bike_id model size", [[1, "Lario", "M"], [2, "Bernina", "XL"], [3, "Volta", "S"], [5, "Grigna", "L"], [6, "Resegone", "M"], [7, "Adda", "S"]]] });
export const SIZES_B = make({ bike: ["bike_id model size", [[1, "Ohm", "L"], [2, "Sile", "XL"], [4, "Piave", "M"]]] });

// ---- la banca -------------------------------------------------------------------------------------------------------------------------------------
export const SALDI = make({ account: ["account_id product_cd avail_balance", [[1, "CHK", "1057.75"], [2, "SAV", "500.00"], [3, "CD", "3000.00"], [15, "CD", "10000.00"], [30, "CHK", null]]] });
export const SALDI_B = make({ account: ["account_id product_cd avail_balance", [[4, "MM", "999.99"], [5, "SAV", "1000.00"], [6, "CHK", "23575.12"], [7, "SAV", null]]] });
export const MIXED = make({ account: ["account_id product_cd avail_balance", [[1, "CHK", "100.00"], [2, "SAV", "300.00"], [30, "CHK", null], [4, "CHK", "500.00"], [5, "SAV", "100.00"]]] });
export const PAID = make({ account: ["account_id product_cd avail_balance", [[3, "CD", "3000.00"], [5, "CD", "1000.00"], [6, "CD", "0.00"], [25, "BUS", "0.00"], [27, "BUS", "0.00"], [29, "SBL", "50000.00"]]] });
export const PAID_B = make({ account: ["account_id product_cd avail_balance", [[1, "MM", "0.00"], [2, "SAV", "50.00"], [3, "SAV", "150.00"]]] });
export const STAFF = make({ employee: ["emp_id lname title", [[1, "Smith", "President"], [2, "Barker", "Vice President"], [3, "Tyler", "Treasurer"], [4, "Hawthorne", "Operations Manager"], [5, "Gooding", "Loan Manager"], [6, "Fleming", "Head Teller"], [7, "Tucker", "Teller"], [19, "Moss", "Auditor"]]] });
export const STAFF_B = make({ employee: ["emp_id lname title", [[1, "Bell", "Loan Manager"], [2, "Adler", "Operations Manager"], [3, "Young", null], [4, "Lutz", "Head Teller"]]] });
export const WAGES = make({ employee: ["emp_id lname title salary raise", [[1, "Smith", "President", "5000.00", "1.10"], [7, "Tucker", null, "2000.00", null], [8, "Parker", "Teller", "2000.00", "1.05"], [19, "Moss", null, "3000.00", "1.20"]]] });
export const WAGES_B = make({ employee: ["emp_id lname title salary raise", [[2, "Bell", "Teller", "1000.00", null], [3, "Adler", null, "1500.00", null]]] });
export const BRANCHES = make({ account: ["account_id product_cd open_branch_id", [[1, "CHK", 2], [2, "SAV", 2], [4, "CHK", 2], [7, "CHK", 3], [10, "CHK", 1], [11, "SAV", 1], [13, "CHK", 2]]] });
export const BRANCHES_B = make({ account: ["account_id product_cd open_branch_id", [[1, "CD", 4], [2, "CD", 4], [3, "MM", 1]]] });
export const OWNERS = make({ customer: ["cust_id cust_type_cd", [[1, "I"], [2, "I"], [10, "B"], [13, "B"]]], individual: ["cust_id lname", [[1, "Hadley"], [2, "Tingley"]]], business: ["cust_id name", [[10, "Chilton Engineering"], [13, "AAA Insurance Inc."]]] });
export const OWNERS_B = make({ customer: ["cust_id cust_type_cd", [[7, "I"], [12, "B"], [14, "X"]]], individual: ["cust_id lname", [[7, "Young"]]], business: ["cust_id name", [[12, "Superior Auto Body"]]] });
export const HAVES = make({ customer: ["cust_id city", [[1, "Lynnfield"], [3, "Quincy"], [7, "Wilmington"], [8, "Salem"]]], account: ["account_id product_cd cust_id", [[1, "CHK", 1], [2, "SAV", 1], [3, "SAV", 1], [7, "CHK", 3], [17, "CD", 7], [19, "SAV", 8]]] });
export const HAVES_B = make({ customer: ["cust_id city", [[2, "Woburn"], [5, "Salem"]]], account: ["account_id product_cd cust_id", [[1, "CHK", 5], [2, "CHK", 5]]] });
export const LEDGER = make({ account: ["account_id avail_balance", [[1, "1057.75"], [2, "500.00"], [3, "3000.00"]]], txn: ["txn_id account_id txn_type_cd amount", [[1, 1, "CDT", "1500.00"], [2, 1, "DBT", "442.25"], [3, 2, "CDT", "600.00"], [4, 2, "DBT", "50.00"], [5, 3, "CDT", "3000.00"]]] });
export const LEDGER_B = make({ account: ["account_id avail_balance", [[4, "10.00"], [5, "30.00"]]], txn: ["txn_id account_id txn_type_cd amount", [[1, 4, "CDT", "20.00"], [2, 4, "DBT", "10.00"], [3, 5, "CDT", "20.00"], [4, 5, "DBT", "10.00"]]] });
