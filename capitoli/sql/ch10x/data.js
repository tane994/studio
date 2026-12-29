// I dati dei casi: i noleggi di Marta, e un pezzo della banca del libro. Le versioni B hanno altre righe, scelte per scoprire gli errori
import { database } from "sql";
export const INK = { rental: "#f59e0b", bike: "#34d399", rider: "#58a6ff", firm: "#f472b6", repair: "#a78bfa", shop: "#f472b6", kind: "#58a6ff", account: "#a78bfa", product: "#f59e0b", customer: "#34d399", individual: "#58a6ff", business: "#f472b6", employee: "#58a6ff", department: "#f59e0b", branch: "#f472b6" };
const COLS = {
  shop: { shop_id: "smallint primary key", name: "varchar(20) not null" },
  kind: { kind: "varchar(10) primary key" },
  bike: { bike_id: "smallint primary key", model: "varchar(20) not null", kind: "varchar(10) not null", price: "numeric(6,2)", home_shop: "smallint", shop_id: "smallint" },
  rider: { rider_id: "smallint primary key", lname: "varchar(20) not null" },
  firm: { rider_id: "smallint primary key", name: "varchar(20) not null" },
  rental: { rental_id: "smallint primary key", bike_id: "smallint", rider_id: "smallint", day: "date not null", price: "numeric(6,2)" },
  repair: { repair_id: "smallint primary key", bike_id: "smallint not null", day: "date not null", work: "varchar(20)" },
  product: { product_cd: "varchar(10) primary key", name: "varchar(30) not null" },
  customer: { cust_id: "smallint primary key", city: "varchar(20) not null" },
  individual: { cust_id: "smallint primary key", fname: "varchar(20) not null", lname: "varchar(20) not null" },
  business: { cust_id: "smallint primary key", name: "varchar(30) not null" },
  department: { dept_id: "smallint primary key", name: "varchar(20) not null" },
  branch: { branch_id: "smallint primary key", name: "varchar(20) not null" },
  employee: { emp_id: "smallint primary key", lname: "varchar(20) not null", superior_emp_id: "smallint", dept_id: "smallint" },
  account: { account_id: "smallint primary key", product_cd: "varchar(10) not null", cust_id: "smallint not null", open_branch_id: "smallint not null", open_date: "date not null", avail_balance: "numeric(10,2)" },
};
const make = (o) => database(Object.fromEntries(Object.entries(o).map(([t, [cols, rows]]) => [t, [cols.split(" ").map((c) => `${c} ${COLS[t][c]}`).join(", "), rows]])));
// Due valori della stessa riga che si possono scambiare di colonna: il primo sta prima del secondo
export const facing = (first, second, say) => ({ ok: (p, out) => { const last = [...out.results].reverse().find((r) => r.kind === "select"); return !last || last.rows.every((r) => { const q = r.map(String), i = q.indexOf(first), j = q.indexOf(second); return i < 0 || j < 0 || i < j; }); }, say });

// ---- il noleggio --------------------------------------------------------------------------------------------------------------------------------
export const RIDES = make({ bike: ["bike_id model", [[1, "Lario"], [2, "Bernina"], [3, "Volta"], [5, "Grigna"]]], rental: ["rental_id bike_id day", [[1, 3, "2026-07-04"], [2, 1, "2026-07-04"], [3, null, "2026-07-11"], [4, 3, "2026-07-18"], [5, 3, "2026-08-01"]]] });
export const TWINS = make({ shop: ["shop_id name", [[1, "Lecco"], [2, "Como"]]], bike: ["bike_id model kind", [[1, "Lario", "city"], [2, "Bernina", "mtb"], [3, "Volta", "ebike"], [5, "Grigna", "ebike"]]], rental: ["rental_id bike_id day", [[1, 3, "2026-07-04"], [2, 1, "2026-07-04"], [3, 3, "2026-07-18"], [4, 2, "2026-07-18"], [5, 3, "2026-08-01"]]], repair: ["repair_id bike_id day", [[1, 3, "2026-07-18"], [2, 1, "2026-07-20"], [3, 2, "2026-07-04"]]] });
export const OUT = make({ bike: ["bike_id model kind", [[1, "Lario", "city"], [2, "Bernina", "mtb"], [3, "Volta", "ebike"], [5, "Grigna", "ebike"]]], rental: ["rental_id bike_id day", [[1, 3, "2026-07-04"], [2, 1, "2026-07-04"], [3, 3, "2026-07-18"], [4, 2, "2026-07-18"], [5, 3, "2026-08-01"], [6, 1, "2026-08-09"]]] });
export const OUT_B = make({ bike: ["bike_id model kind", [[1, "Ohm", "ebike"], [2, "Sile", "city"], [4, "Piave", "city"]]], rental: ["rental_id bike_id day", [[1, 4, "2026-07-01"], [2, 4, "2026-08-05"]]] });
export const CHAIN = make({ bike: ["bike_id model", [[1, "Lario"], [2, "Bernina"], [3, "Volta"], [5, "Grigna"]]], rental: ["rental_id bike_id rider_id day", [[1, 3, 1, "2026-07-04"], [2, 1, 4, "2026-07-04"], [3, 3, null, "2026-07-18"]]], rider: ["rider_id lname", [[1, "Rossi"], [2, "Weber"], [4, "Conti"]]] });
export const CHAIN_B = make({ bike: ["bike_id model", [[1, "Ohm"], [2, "Sile"], [4, "Piave"]]], rental: ["rental_id bike_id rider_id day", [[1, 2, 9, "2026-07-01"], [2, 2, null, "2026-07-02"], [3, 4, 8, "2026-07-02"]]], rider: ["rider_id lname", [[8, "Neri"], [9, "Tosi"]]] });
export const PRICED = make({ bike: ["bike_id model price", [[1, "Lario", "12.00"], [2, "Bernina", "20.00"], [3, "Volta", "35.00"]]], rental: ["rental_id bike_id day price", [[1, 3, "2026-07-04", null], [2, 1, "2026-07-04", null], [3, 3, "2026-07-18", "35.00"], [4, 2, "2026-07-18", "18.00"]]] });
export const PRICED_B = make({ bike: ["bike_id model price", [[4, "Sile", "10.00"], [6, "Ohm", "40.00"]]], rental: ["rental_id bike_id day price", [[1, 4, "2026-07-01", "10.00"], [2, 6, "2026-07-02", "30.00"], [3, 6, "2026-07-03", null]]] });
export const HOMES = make({ shop: ["shop_id name", [[1, "Lecco"], [2, "Como"], [3, "Varenna"]]], bike: ["bike_id model home_shop", [[1, "Lario", 1], [2, "Bernina", 2], [3, "Volta", 1]]] });
export const HOMES_B = make({ shop: ["shop_id name", [[2, "Pavia"], [5, "Lodi"]]], bike: ["bike_id model home_shop", [[1, "Ohm", 5], [2, "Sile", 5], [4, "Piave", 2], [6, "Adda", 2]]] });
export const CLIENTS = make({ rider: ["rider_id lname", [[1, "Rossi"], [3, "Weber"], [4, "Conti"]]], firm: ["rider_id name", [[2, "Hotel Griso"], [6, "Scuola Bici"]]], rental: ["rental_id rider_id day", [[1, 1, "2026-07-04"], [2, 6, "2026-07-04"], [3, 3, "2026-07-11"], [4, 2, "2026-07-18"], [5, 6, "2026-08-01"], [6, null, "2026-08-02"]]] });
export const CLIENTS_B = make({ rider: ["rider_id lname", [[1, "Tosi"], [2, "Neri"]]], firm: ["rider_id name", [[8, "Ostello"]]], rental: ["rental_id rider_id day", [[1, 8, "2026-07-01"], [2, 8, "2026-07-02"], [3, 2, "2026-07-03"], [4, null, "2026-07-04"]]] });
export const FIXES = make({ bike: ["bike_id model kind", [[1, "Lario", "city"], [2, "Bernina", "mtb"], [3, "Volta", "ebike"], [5, "Grigna", "ebike"], [6, "Resegone", "mtb"]]], repair: ["repair_id bike_id day", [[1, 3, "2026-07-01"], [2, 1, "2026-07-08"], [3, 3, "2026-07-20"]]] });
export const FIXES_B = make({ bike: ["bike_id model kind", [[1, "Ohm", "ebike"], [2, "Sile", "city"]]], repair: ["repair_id bike_id day", [[1, 2, "2026-07-01"]]] });
export const GRID = make({ shop: ["shop_id name", [[1, "Lecco"], [2, "Como"]]], kind: ["kind", [["city"], ["mtb"], ["ebike"]]], bike: ["bike_id model kind shop_id", [[1, "Lario", "city", 1], [2, "Bernina", "mtb", 1], [3, "Volta", "ebike", 1], [5, "Grigna", "ebike", 1], [6, "Sile", "city", 2]]] });
export const GRID_B = make({ shop: ["shop_id name", [[3, "Pavia"], [4, "Lodi"]]], kind: ["kind", [["city"], ["tandem"]]], bike: ["bike_id model kind shop_id", [[1, "Adda", "city", 4], [2, "Piave", "city", 4]]] });
export const AUGUST = make({ rental: ["rental_id bike_id day", [[1, 3, "2026-08-01"], [2, 1, "2026-08-01"], [3, 3, "2026-08-05"], [4, 2, "2026-08-14"], [5, 3, "2026-08-20"]]] });
export const AUGUST_B = make({ rental: ["rental_id bike_id day", [[1, 3, "2026-08-10"], [2, 1, "2026-08-11"], [3, 3, "2026-08-11"], [4, 2, "2026-07-31"], [5, 2, "2026-08-15"]]] });

// ---- la banca -------------------------------------------------------------------------------------------------------------------------------------
export const BOSS = make({ employee: ["emp_id lname superior_emp_id", [[1, "Smith", null], [2, "Barker", 1], [3, "Tyler", 1], [4, "Hawthorne", 3], [5, "Gooding", 4], [6, "Fleming", 4]]] });
export const BOSS_B = make({ employee: ["emp_id lname superior_emp_id", [[1, "Moss", 3], [2, "Bell", 3], [3, "Adler", null], [7, "Young", 1]]] });
export const HAVE = make({ customer: ["cust_id city", [[1, "Lynnfield"], [3, "Quincy"], [4, "Waltham"], [9, "Newton"]]], account: ["account_id product_cd cust_id avail_balance", [[1, "CHK", 1, "1057.75"], [2, "SAV", 1, "500.00"], [7, "CHK", 3, "1057.75"], [8, "MM", 3, "2212.50"], [12, "MM", 4, "5487.09"]]] });
export const HAVE_B = make({ customer: ["cust_id city", [[2, "Woburn"], [5, "Salem"], [6, "Waltham"]]], account: ["account_id product_cd cust_id avail_balance", [[1, "CHK", 2, "10.00"], [2, "CD", 2, "20.00"], [3, "MM", 5, "30.00"]]] });
export const GOODS = make({ product: ["product_cd name", [["AUT", "auto loan"], ["BUS", "business line of credit"], ["CD", "certificate of deposit"], ["CHK", "checking account"], ["MRT", "home mortgage"]]], account: ["account_id product_cd cust_id avail_balance", [[1, "CHK", 1, "1057.75"], [3, "CD", 1, "3000.00"], [4, "CHK", 2, "2258.02"], [25, "BUS", 10, "0.00"], [27, "BUS", 11, "9345.55"]]] });
export const GOODS_B = make({ product: ["product_cd name", [["MM", "money market account"], ["SAV", "savings account"], ["SBL", "small business loan"]]], account: ["account_id product_cd cust_id avail_balance", [[1, "SAV", 2, "10.00"], [2, "SAV", 2, "20.00"]]] });
export const NAMES = make({ account: ["account_id product_cd cust_id", [[1, "CHK", 1], [2, "SAV", 1], [4, "CHK", 2], [24, "CHK", 10], [25, "BUS", 10], [29, "SBL", 13]]], individual: ["cust_id fname lname", [[1, "James", "Hadley"], [2, "Susan", "Tingley"], [3, "Frank", "Tucker"]]], business: ["cust_id name", [[10, "Chilton Engineering"], [13, "AAA Insurance Inc."]]] });
export const NAMES_B = make({ account: ["account_id product_cd cust_id", [[1, "CD", 7], [2, "BUS", 12], [3, "MM", 7]]], individual: ["cust_id fname lname", [[7, "Margaret", "Young"]]], business: ["cust_id name", [[11, "Northeast Cooling Inc."], [12, "Superior Auto Body"]]] });
export const DESK = make({ employee: ["emp_id lname dept_id", [[1, "Smith", 3], [5, "Gooding", 2], [6, "Fleming", 1], [10, "Roberts", 1]]], department: ["dept_id name", [[1, "Operations"], [2, "Loans"], [3, "Administration"]]], branch: ["branch_id name", [[1, "Headquarters"], [2, "Woburn Branch"]]] });
export const PLACES = make({ branch: ["branch_id name", [[1, "Headquarters"], [2, "Woburn Branch"]]], product: ["product_cd name", [["BUS", "business line of credit"], ["CD", "certificate of deposit"], ["CHK", "checking account"]]], account: ["account_id product_cd cust_id open_branch_id", [[3, "CD", 1, 2], [1, "CHK", 1, 2], [4, "CHK", 2, 2], [10, "CHK", 4, 1], [27, "BUS", 11, 2]]] });
export const PLACES_B = make({ branch: ["branch_id name", [[3, "Quincy Branch"], [4, "So. NH Branch"]]], product: ["product_cd name", [["MM", "money market account"], ["SAV", "savings account"]]], account: ["account_id product_cd cust_id open_branch_id", [[1, "MM", 1, 3], [2, "MM", 2, 3]]] });
export const OPENED = make({ account: ["account_id product_cd open_date", [[3, "CD", "2004-06-30"], [17, "CD", "2004-01-12"], [13, "CHK", "2004-01-27"], [29, "SBL", "2004-01-12"], [40, "SAV", "2004-02-02"]]] });
export const OPENED_B = make({ account: ["account_id product_cd open_date", [[1, "CD", "2004-01-01"], [2, "CD", "2004-01-31"], [3, "CHK", "2004-01-31"], [4, "MM", "2003-12-31"]]] });
