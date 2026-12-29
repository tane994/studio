// I dati dei casi: il noleggio di Marta, e le visite in filiale del libro. Le versioni B hanno altre righe, scelte per scoprire gli errori
import { database } from "sql";
export const INK = { bike: "#34d399", rental: "#f59e0b", stock: "#a78bfa", pricelist: "#a78bfa", arrival: "#f59e0b", account: "#a78bfa", branch_usage: "#58a6ff", queue: "#f59e0b", branch_note: "#f472b6", subscriber: "#22d3ee", login_history: "#94a3b8" };
const T = {
  bike: "bike_id smallint primary key, model varchar(20) not null, price numeric(6,2)",
  rental: "rental_id smallint primary key, bike varchar(20) not null, shop varchar(10) not null, day date not null",
  stock: "shop varchar(10), model varchar(20), qty int not null, constraint pk_stock primary key (shop, model)",
  pricelist: "model varchar(20) primary key, price numeric(6,2) not null, checked date not null",
  arrival: "model varchar(20) primary key, price numeric(6,2) not null, day date not null",
  account: "account_id smallint primary key, product_cd varchar(10) not null, open_emp_id smallint not null, avail_balance numeric(10,2)",
  branch_usage: "branch_id smallint, cust_id smallint, last_visited_on date not null, visits int default 1 not null, constraint pk_branch_usage primary key (branch_id, cust_id)",
  queue: "queue_id smallint primary key, branch_id smallint not null, cust_id smallint not null, day date not null",
  branch_note: "note_id smallint primary key, branch_id smallint, cust_id smallint, note varchar(30) not null, foreign key (branch_id, cust_id) references branch_usage (branch_id, cust_id) on delete cascade",
  subscriber: "email varchar(30) primary key, since date not null",
  login_history: "cust_id smallint, login_date date, constraint pk_login_history primary key (cust_id, login_date)",
};
const make = (o) => database(Object.fromEntries(Object.entries(o).map(([t, rows]) => [t, [T[t], rows]])));

export const BIKES = make({ bike: [[1, "Lario", "12.00"], [2, "Bernina", "20.00"], [3, "Volta", "35.00"], [5, "Grigna", null], [6, "Resegone", "24.00"], [7, "Adda", "14.00"]] });
export const BIKES_B = make({ bike: [[1, "Ohm", null], [2, "Sile", "18.00"], [3, "Piave", "9.00"], [4, "Watt", "40.00"], [5, "Mera", "22.00"]] });
const rent = (l) => l.map(([b, s, d], i) => [i + 1, b, s, `2026-08-${String(d).padStart(2, "0")}`]);
// Volta 4, Lario 3, Bernina 2, Adda 2, Grigna 1. Lecco 7, Como 3, Lodi 2
export const RENT = make({ rental: rent([["Lario", "Como", 1], ["Lario", "Como", 1], ["Volta", "Lecco", 2], ["Bernina", "Lecco", 3], ["Volta", "Lecco", 3], ["Adda", "Como", 5], ["Volta", "Lecco", 6], ["Grigna", "Lodi", 6], ["Lario", "Lecco", 8], ["Volta", "Lecco", 8], ["Bernina", "Lodi", 9], ["Adda", "Lecco", 9]]) });
export const RENT_B = make({ rental: rent([["Ohm", "Pavia", 2], ["Ohm", "Pavia", 2], ["Sile", "Lodi", 2], ["Sile", "Lodi", 4], ["Mera", "Lodi", 4], ["Ohm", "Lodi", 4], ["Mera", "Pavia", 7], ["Sile", "Lodi", 7], ["Piave", "Lodi", 9], ["Ohm", "Lodi", 9]]) });
export const ACCTS = make({ account: [[1, "CHK", 10, "1057.75"], [2, "SAV", 10, "500.00"], [3, "CD", 10, "3000.00"], [7, "CHK", 13, "1057.75"], [10, "CHK", 1, "534.12"], [11, "SAV", 1, "767.77"], [12, "MM", 1, "5487.09"], [13, "CHK", 1, "2237.97"], [21, "CHK", 16, null]] });
export const ACCTS_B = make({ account: [[1, "CHK", 16, "10.00"], [2, "SAV", 16, "20.00"], [3, "CD", 13, "900.00"], [4, "MM", 16, "5.00"], [5, "MM", 10, "700.00"]] });
export const STOCK = make({ stock: [["Lecco", "Lario", 4], ["Como", "Lario", 1], ["Lecco", "Volta", 2]] });
export const STOCK_B = make({ stock: [["Lecco", "Lario", 9], ["Lodi", "Mera", 2]] });
export const LISTS = make({ pricelist: [["Lario", "12.00", "2026-01-10"], ["Volta", "35.00", "2026-01-10"], ["Bernina", "20.00", "2026-01-10"]], arrival: [["Volta", "39.00", "2026-08-10"], ["Mera", "22.00", "2026-08-10"]] });
export const LISTS_B = make({ pricelist: [["Ohm", "30.00", "2026-02-01"]], arrival: [["Ohm", "28.00", "2026-08-11"], ["Sile", "15.00", "2026-08-12"], ["Piave", "9.50", "2026-08-12"]] });
export const USAGE = make({ branch_usage: [[1, 5, "2009-03-02", 3], [2, 5, "2009-02-10", 1], [1, 8, "2009-01-19", 7]] });
export const USAGE_B = make({ branch_usage: [[2, 5, "2009-02-10", 4]] });
export const USAGE_C = make({ branch_usage: [[1, 5, "2009-03-06", 11]] });
export const NOTES = make({ branch_usage: [[1, 5, "2009-03-02", 7], [2, 1, "2009-02-26", 3]], branch_note: [[1, 1, 5, "vuole un mutuo"], [2, 1, 5, "parla francese"], [3, 2, 1, "chiama la mattina"]] });
export const LATE = make({ branch_usage: [[1, 5, "2009-03-06", 1], [2, 5, "2009-02-10", 1]], queue: [[1, 1, 5, "2009-03-04"], [2, 2, 5, "2009-03-05"], [3, 1, 8, "2009-03-05"]] });
export const LATE_B = make({ branch_usage: [[1, 1, "2009-03-01", 1]], queue: [[1, 1, 1, "2009-02-01"], [2, 3, 1, "2009-02-01"]] });
export const LATE_C = make({ branch_usage: [[1, 1, "2009-01-01", 1], [1, 2, "2009-05-01", 1]], queue: [[1, 1, 1, "2009-02-01"], [2, 1, 2, "2009-02-01"]] });
export const MAIL = make({ subscriber: [["rossi@example.com", "2025-04-01"], ["weber@example.com", "2025-09-12"]] });
export const MAIL_B = make({ subscriber: [["conti@example.com", "2024-01-01"]] });
export const LOGS = make({ login_history: [[4, "2009-01-08"], [9, "2009-02-11"], [1, "2009-01-19"], [7, "2009-02-02"], [4, "2009-03-21"], [2, "2009-02-20"], [1, "2009-03-03"]] });
export const LOGS_B = make({ login_history: [[4, "2009-01-08"], [4, "2009-01-07"], [4, "2009-01-06"], [4, "2009-01-05"], [9, "2009-01-02"]] });
