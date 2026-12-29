// I dati dei casi: i noleggi di Marta, e un pezzo dei conti della banca del libro. Le versioni B hanno altre righe, scelte per scoprire gli errori
import { database } from "sql";
export const INK = { rental: "#f59e0b", bike: "#34d399", rider: "#58a6ff", repair: "#a78bfa", account: "#a78bfa", customer: "#34d399", employee: "#58a6ff", answer: "#f59e0b" };
const COLS = {
  bike: { bike_id: "smallint primary key", model: "varchar(20) not null", kind: "varchar(10) not null", shop_id: "smallint not null" },
  rider: { rider_id: "smallint primary key", lname: "varchar(20) not null" },
  rental: { rental_id: "smallint primary key", bike_id: "smallint not null", rider_id: "smallint not null", shop_id: "smallint not null", day: "date not null", days: "smallint not null", paid: "numeric(8,2)" },
  repair: { repair_id: "smallint primary key", bike_id: "smallint not null", work: "varchar(20)" },
  customer: { cust_id: "smallint primary key", lname: "varchar(20) not null" },
  employee: { emp_id: "smallint primary key", lname: "varchar(20) not null", start_date: "date not null", assigned_branch_id: "smallint" },
  account: { account_id: "smallint primary key", product_cd: "varchar(10) not null", cust_id: "smallint not null", open_branch_id: "smallint not null", open_emp_id: "smallint not null", avail_balance: "numeric(10,2)", pending_balance: "numeric(10,2)" },
  answer: { val: "smallint" },
};
const make = (o) => database(Object.fromEntries(Object.entries(o).map(([t, [cols, rows]]) => [t, [cols.split(" ").map((c) => `${c} ${COLS[t][c]}`).join(", "), rows]])));

// ---- il noleggio --------------------------------------------------------------------------------------------------------------------------------
export const RENTS = make({ rental: ["rental_id bike_id shop_id day paid", [[1, 3, 1, "2026-07-04", "70.00"], [2, 1, 1, "2026-07-04", "12.00"], [3, 5, 3, "2026-07-11", "160.00"], [4, 2, 2, "2026-07-18", "20.00"], [5, 3, 1, "2026-08-01", "105.00"], [6, 1, 2, "2026-08-02", "24.00"], [7, 3, 2, "2026-08-02", "35.00"], [8, 5, 3, "2025-08-15", "80.00"]]] });
export const OPEN = make({ rental: ["rental_id rider_id paid", [[1, 3, "70.00"], [2, 1, null], [3, 5, "20.00"], [4, 1, "30.00"], [5, 3, null], [6, 4, "0.00"]]] });
export const VALS = make({ answer: ["val", [[2], [null], [2], [8], [null]]] });
export const FLEET = make({ bike: ["bike_id model kind shop_id", [[1, "Lario", "city", 1], [2, "Bernina", "mtb", 2], [3, "Volta", "ebike", 1], [5, "Grigna", "ebike", 3], [6, "Resegone", "mtb", 2], [7, "Legnone", "city", 1]]] });
export const FLEET_B = make({ bike: ["bike_id model kind shop_id", [[1, "Ohm", "ebike", 4], [2, "Sile", "city", 4], [3, "Etna", "city", 2], [4, "Adda", "city", 2]]] });
export const JULY = make({ rental: ["rental_id shop_id day", [[1, 1, "2026-07-04"], [2, 1, "2026-07-11"], [3, 2, "2026-07-18"], [4, 2, "2026-08-01"], [5, 2, "2026-08-02"], [6, 3, "2026-07-25"], [7, 3, "2026-07-26"], [8, 3, "2026-08-08"]]] });
export const JULY_B = make({ rental: ["rental_id shop_id day", [[1, 4, "2026-06-30"], [2, 4, "2026-07-01"], [3, 5, "2026-07-31"], [4, 5, "2026-07-02"], [5, 5, "2026-07-02"], [6, 6, "2026-08-01"], [7, 6, "2026-08-01"]]] });
export const PEOPLE = make({ rental: ["rental_id shop_id rider_id", [[1, 1, 3], [2, 1, 1], [3, 3, 5], [4, 1, 3], [5, 2, 4], [6, 1, 3], [7, 2, 1], [8, 3, 5]]] });
export const PEOPLE_B = make({ rental: ["rental_id shop_id rider_id", [[1, 4, 2], [2, 4, 2], [3, 4, 7], [4, 5, 2]]] });
export const JOINED = make({
  bike: ["bike_id model", [[1, "Lario"], [2, "Bernina"], [3, "Volta"]]],
  rental: ["rental_id bike_id paid", [[1, 3, "70.00"], [2, 1, "12.00"], [3, 2, "20.00"], [4, 3, "35.00"], [5, 1, "24.00"]]],
  repair: ["repair_id bike_id work", [[1, 3, "freni"], [2, 1, "gomme"], [3, 3, "cambio"], [4, 3, "luci"]]],
});
export const JOINED_B = make({
  bike: ["bike_id model", [[1, "Ohm"], [4, "Sile"], [6, "Etna"]]],
  rental: ["rental_id bike_id paid", [[1, 4, "10.00"], [2, 4, "15.00"], [3, 6, "40.00"], [4, 1, "9.00"]]],
  repair: ["repair_id bike_id work", [[1, 4, "freni"], [2, 6, "gomme"], [3, 6, "luci"]]],
});
export const TICKETS = make({ rental: ["rental_id rider_id days", [[1, 3, 2], [2, 1, 1], [3, 5, 6], [4, 1, 1], [5, 3, 3], [6, 1, 2]]] });
export const TICKETS_B = make({ rental: ["rental_id rider_id days", [[1, 9, 4], [2, 2, 1], [3, 2, 1], [4, 6, 3], [5, 6, 3], [6, 6, 1]]] });
export const SAMENAME = make({ rider: ["rider_id lname", [[1, "Rossi"], [2, "Conti"], [3, "Weber"], [4, "Rossi"]]], rental: ["rental_id rider_id", [[1, 3], [2, 1], [3, 3], [4, 4], [5, 2], [6, 3], [7, 2]]] });
export const SAMENAME_B = make({ rider: ["rider_id lname", [[1, "Tosi"], [2, "Riva"], [3, "Tosi"], [5, "Neri"]]], rental: ["rental_id rider_id", [[1, 1], [2, 1], [3, 3], [4, 3], [5, 2], [6, 5], [7, 3]]] });
export const KINDS = make({ bike: ["bike_id kind", [[1, "city"], [2, "mtb"], [3, "ebike"], [5, "ebike"], [7, "city"]]], rental: ["rental_id bike_id shop_id paid", [[1, 3, 1, "70.00"], [2, 1, 1, "12.00"], [3, 5, 1, "160.00"], [4, 2, 2, "20.00"], [5, 7, 1, "24.00"], [6, 3, 2, "105.00"], [7, 2, 2, "35.00"]]] });
export const KINDS_B = make({ bike: ["bike_id kind", [[1, "ebike"], [2, "city"], [4, "city"]]], rental: ["rental_id bike_id shop_id paid", [[1, 2, 4, "9.00"], [2, 4, 4, "8.00"], [3, 1, 4, "90.00"], [4, 1, 5, "40.00"], [5, 1, 5, "44.00"], [6, 2, 5, "12.00"]]] });
export const MONTHS = make({ rental: ["rental_id day paid", [[1, "2025-07-12", "40.00"], [2, "2025-08-03", "25.00"], [3, "2026-07-04", "70.00"], [4, "2026-07-18", "20.00"], [5, "2026-08-01", "105.00"], [6, "2025-07-30", "15.00"]]] });
export const MONTHS_B = make({ rental: ["rental_id day paid", [[1, "2024-12-31", "10.00"], [2, "2025-01-01", "12.00"], [3, "2025-12-05", "30.00"], [4, "2025-01-20", "8.00"]]] });
export const NEVERLESS = make({ rental: ["rental_id bike_id paid", [[1, 3, "70.00"], [2, 1, "12.00"], [3, 5, "160.00"], [4, 2, "20.00"], [5, 3, "35.00"], [6, 1, "45.00"], [7, 5, "18.00"], [8, 2, "28.00"]]] });
export const NEVERLESS_B = make({ rental: ["rental_id bike_id paid", [[1, 4, "19.99"], [2, 4, "90.00"], [3, 6, "20.00"], [4, 7, "5.00"], [5, 8, "30.00"], [6, 8, "21.00"]]] });
export const PERDAY = make({ rental: ["rental_id bike_id days paid", [[1, 3, 1, "35.00"], [2, 1, 2, "24.00"], [3, 3, 10, "200.00"], [4, 1, 1, "12.00"], [5, 3, 1, "35.00"]]] });
export const PERDAY_B = make({ rental: ["rental_id bike_id days paid", [[1, 2, 4, "60.00"], [2, 2, 1, "20.00"], [3, 6, 5, "50.00"], [4, 6, 2, "30.00"]]] });

// ---- la banca -------------------------------------------------------------------------------------------------------------------------------------
export const ACC = make({ account: ["account_id product_cd cust_id open_branch_id", [[1, "CHK", 1, 2], [2, "SAV", 1, 2], [3, "CD", 1, 2], [4, "CHK", 2, 2], [7, "CHK", 3, 3], [10, "CHK", 4, 1], [11, "SAV", 4, 1], [12, "MM", 4, 1]]] });
export const ACC_B = make({ account: ["account_id product_cd cust_id open_branch_id", [[1, "MM", 5, 4], [2, "MM", 5, 4], [3, "CHK", 6, 4], [4, "MM", 7, 1], [5, "CHK", 6, 1]]] });
export const SUMS = make({ account: ["account_id product_cd open_branch_id avail_balance", [[1, "CHK", 2, "1057.75"], [3, "CD", 2, "3000.00"], [7, "CHK", 3, "1057.75"], [12, "MM", 1, "5487.09"], [15, "CD", 1, "10000.00"], [17, "CD", 2, "5000.00"], [28, "CHK", 4, "38552.05"]]] });
export const SUMS_B = make({ account: ["account_id product_cd open_branch_id avail_balance", [[1, "SAV", 1, "9000.00"], [2, "SAV", 1, "1000.00"], [3, "CHK", 2, "9999.99"], [4, "MM", 3, "20000.00"], [5, "MM", 3, "50.00"]]] });
export const STAFF = make({ account: ["account_id open_branch_id avail_balance", [[1, 2, "1057.75"], [4, 2, "2258.02"], [7, 3, "1057.75"], [10, 1, "534.12"]]], employee: ["emp_id lname assigned_branch_id", [[1, "Smith", 1], [3, "Tyler", 1], [10, "Roberts", 2], [11, "Ziegler", 2], [12, "Jameson", 2], [13, "Blake", 3]]] });
export const STAFF_B = make({ account: ["account_id open_branch_id avail_balance", [[1, 5, "100.00"], [2, 6, "40.00"], [3, 6, "60.00"]]], employee: ["emp_id lname assigned_branch_id", [[1, "Moss", 5], [2, "Adler", 5], [3, "Bell", 7]]] });
export const HOLD = make({ account: ["account_id cust_id avail_balance", [[1, 1, "1057.75"], [2, 1, "500.00"], [3, 1, "3000.00"], [4, 2, "2258.02"], [5, 2, "200.00"], [7, 3, "1057.75"], [14, 5, "2237.97"]]] });
export const HOLD_B = make({ account: ["account_id cust_id avail_balance", [[1, 9, "10.00"], [2, 4, "90.00"], [3, 9, "20.00"], [4, 7, "5.00"]]] });
export const TWICE = make({ customer: ["cust_id lname", [[1, "Hadley"], [2, "Tingley"], [3, "Tucker"], [5, "Frasier"], [8, "Tucker"]]], account: ["account_id cust_id", [[1, 1], [2, 1], [3, 1], [4, 2], [5, 2], [7, 3], [14, 5], [18, 8]]] });
export const TWICE_B = make({ customer: ["cust_id lname", [[1, "Moss"], [2, "Bell"], [3, "Moss"], [4, "Young"]]], account: ["account_id cust_id", [[1, 1], [2, 1], [3, 3], [4, 3], [5, 2], [6, 4], [7, 3]]] });
export const GRID = make({ account: ["account_id product_cd open_branch_id avail_balance", [[3, "CD", 2, "3000.00"], [17, "CD", 2, "5000.00"], [15, "CD", 1, "10000.00"], [23, "CD", 1, "1500.00"], [1, "CHK", 2, "1057.75"], [4, "CHK", 2, "2258.02"], [7, "CHK", 3, "1057.75"], [28, "CHK", 4, "38552.05"], [18, "CHK", 4, "3487.19"], [29, "SBL", 3, "50000.00"]]] });
export const GRID_B = make({ account: ["account_id product_cd open_branch_id avail_balance", [[1, "MM", 1, "10.00"], [2, "MM", 1, "20.00"], [3, "SAV", 1, "500.00"], [4, "SAV", 2, "70.00"], [5, "SAV", 2, "5.00"], [6, "MM", 2, "900.00"]]] });
export const HIRED = make({ employee: ["emp_id lname start_date", [[1, "Smith", "2005-06-22"], [2, "Barker", "2006-09-12"], [3, "Tyler", "2005-02-09"], [4, "Hawthorne", "2006-04-24"], [5, "Gooding", "2007-11-14"], [6, "Fleming", "2008-03-17"], [7, "Tucker", "2008-09-15"], [8, "Parker", "2006-12-02"]]] });
export const HIRED_B = make({ employee: ["emp_id lname start_date", [[1, "Moss", "2010-12-31"], [2, "Bell", "2011-01-01"], [3, "Adler", "2011-05-05"], [4, "Young", "2013-05-05"]]] });
export const DESK = make({ account: ["account_id open_emp_id open_branch_id", [[1, 10, 2], [4, 10, 2], [7, 13, 3], [10, 1, 1], [11, 1, 4], [18, 16, 4], [24, 16, 4], [27, 13, 2]]] });
export const DESK_B = make({ account: ["account_id open_emp_id open_branch_id", [[1, 5, 1], [2, 6, 1], [3, 6, 3], [4, 7, 3], [5, 7, 3]]] });
export const PENDING = make({ account: ["account_id open_branch_id avail_balance pending_balance", [[1, 2, "1000.00", "1200.00"], [4, 2, "4990.00", "5000.00"], [10, 1, "240.00", "900.00"], [12, 1, "6000.00", "6000.00"], [7, 3, "1057.00", "1057.00"]]] });
export const PENDING_B = make({ account: ["account_id open_branch_id avail_balance pending_balance", [[1, 5, "10.00", "80.00"], [2, 5, "500.00", "520.00"], [3, 6, "90.00", "95.00"]]] });
