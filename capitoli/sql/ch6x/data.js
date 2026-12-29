// I dati dei casi: ogni negozio di Marta ha il suo quaderno dei clienti, cioè una tabella. Poi un pezzo della banca del libro. Le versioni B hanno altre righe, scelte per scoprire gli errori
import { database } from "sql";
export const INK = { lecco: "#f472b6", como: "#58a6ff", bergamo: "#34d399", news: "#f59e0b", stop: "#f8a5a0", bike: "#34d399", rental: "#f59e0b", repair: "#a78bfa", till: "#34d399", bank: "#58a6ff", old_rental: "#a78bfa", new_rental: "#f59e0b", employee: "#58a6ff", individual: "#34d399", business: "#f59e0b", account: "#a78bfa", atm_a: "#58a6ff", atm_b: "#f59e0b", branch: "#f472b6" };
const PERSON = { card_id: "smallint primary key", name: "varchar(20) not null", city: "varchar(20)" }, PAY = { day: "date not null", amount: "numeric(8,2) not null" }, RENT = { rental_id: "smallint primary key", bike_id: "smallint not null", paid: "numeric(8,2)" };
const COLS = {
  lecco: PERSON, como: PERSON, bergamo: PERSON, news: { name: "varchar(20) not null" }, stop: { name: "varchar(20) not null" },
  bike: { bike_id: "smallint primary key", model: "varchar(20) not null", home_shop_id: "smallint not null" },
  rental: { rental_id: "smallint primary key", bike_id: "smallint not null", back_shop_id: "smallint not null" },
  repair: { repair_id: "smallint primary key", bike_id: "smallint", work: "varchar(20)" },
  till: PAY, bank: PAY, atm_a: { account_id: "smallint not null", ...PAY }, atm_b: { account_id: "smallint not null", ...PAY }, old_rental: RENT, new_rental: RENT,
  employee: { emp_id: "smallint primary key", fname: "varchar(20) not null", lname: "varchar(20) not null", assigned_branch_id: "smallint" },
  individual: { cust_id: "smallint primary key", fname: "varchar(20) not null", lname: "varchar(20) not null" },
  business: { cust_id: "smallint primary key", name: "varchar(40) not null", state_id: "varchar(12)" },
  account: { account_id: "smallint primary key", product_cd: "varchar(10)", cust_id: "smallint", open_branch_id: "smallint", open_emp_id: "smallint" },
};
const make = (o) => database(Object.fromEntries(Object.entries(o).map(([t, [cols, rows]]) => [t, [cols.split(" ").map((c) => `${c} ${COLS[t][c]}`).join(", "), rows]])));
const list = (...n) => ["card_id name", n.map((x, i) => [i + 1, x])], named = (...n) => ["name", n.map((x) => [x])], homes = (...n) => ["card_id name city", n.map((x, i) => [i + 1, ...x])];

// ---- il noleggio --------------------------------------------------------------------------------------------------------------------------------
export const BOOKS = make({ lecco: list("Rossi", "Conti", "Weber", "Moretti", "Rossi"), como: list("Conti", "Colombo", "Rossi") });
export const THREE = make({ lecco: list("Rossi", "Conti"), como: list("Conti", "Colombo"), bergamo: list("Colombo", "Poli", "Rossi") });
export const TILLS = make({ till: ["day amount", [["2026-07-04", "25.00"], ["2026-07-04", "40.00"], ["2026-07-04", "25.00"], ["2026-07-05", "18.00"]]], bank: ["day amount", [["2026-07-04", "25.00"], ["2026-07-05", "60.00"]]] });
export const TILLS_B = make({ till: ["day amount", [["2026-08-01", "10.00"], ["2026-08-02", "10.00"]]], bank: ["day amount", [["2026-08-02", "10.00"], ["2026-08-02", "10.00"], ["2026-08-03", "35.00"]]] });
export const CITY = make({ lecco: homes(["Rossi", "Lecco"], ["Weber", "Vienna"], ["Moretti", "Lecco"]), como: ["card_id city name", [[1, "Como", "Conti"], [2, "Lecco", "Poli"]]] });
export const CITY_B = make({ lecco: homes(["Tosi", "Lodi"]), como: ["card_id city name", [[1, "Milano", "Riva"], [2, "Pavia", "Orsi"], [3, "Crema", "Neri"]]] });
export const SORTED = make({ lecco: list("Rossi", "Conti", "Weber"), como: list("Moretti", "Conti", "Abel") });
export const SORTED_B = make({ lecco: list("Tosi", "Neri"), como: list("Riva", "Tosi", "Zani", "Bini") });
export const NEVER = make({ lecco: list("Rossi", "Conti", "Weber", "Moretti"), como: list("Conti", "Colombo", "Rossi", "Poli") });
export const NEVER_B = make({ lecco: list("Tosi", "Riva", "Neri"), como: list("Orsi", "Tosi", "Abel", "Neri") });
export const STICK = make({ lecco: list("Rossi", "Conti", "Weber"), como: list("Conti", "Colombo"), bergamo: list("Poli", "Rossi") });
export const STICK_B = make({ lecco: list("Tosi", "Riva"), como: list("Tosi"), bergamo: list("Orsi", "Riva", "Tosi") });
export const SHED = make({ rental: ["rental_id bike_id", [[1, 3], [2, 1], [3, 5], [4, 2], [5, 3], [6, 5]]], repair: ["repair_id bike_id work", [[1, 2, "freni"], [2, 4, "gomme"], [3, null, "cambio"], [4, 1, "freni"]]] });
export const SHED_B = make({ rental: ["rental_id bike_id", [[1, 7], [2, 7], [3, 8], [4, 9]]], repair: ["repair_id bike_id work", [[1, 9, "gomme"], [2, 6, "luci"], [3, null, "freni"]]] });
export const HOME = make({ bike: ["bike_id model home_shop_id", [[1, "Lario", 1], [2, "Bernina", 2], [3, "Volta", 1], [5, "Grigna", 3]]], rental: ["rental_id bike_id back_shop_id", [[1, 3, 2], [2, 1, 1], [3, 5, 1], [4, 2, 2], [5, 1, 1], [6, 3, 3]]] });
export const HOME_B = make({ bike: ["bike_id model home_shop_id", [[1, "Ohm", 4], [2, "Sile", 1], [3, "Etna", 5], [4, "Adda", 2]]], rental: ["rental_id bike_id back_shop_id", [[1, 4, 2], [2, 3, 4], [3, 1, 4], [4, 4, 2], [5, 2, 5]]] });
export const MOVE = make({ old_rental: ["rental_id bike_id paid", [[1, 3, "70.00"], [2, 1, "12.00"], [3, 5, "160.00"], [4, 2, "20.00"]]], new_rental: ["rental_id bike_id paid", [[1, 3, "70.00"], [2, 1, "12.00"], [3, 5, "16.00"], [5, 2, "35.00"]]] });
export const MOVE_B = make({ old_rental: ["rental_id bike_id paid", [[1, 1, "10.00"], [2, 2, null]]], new_rental: ["rental_id bike_id paid", [[1, 1, "10.00"], [2, 2, null], [3, 4, "8.00"]]] });
export const CASH = make({ till: ["day amount", [["2026-07-04", "25.00"], ["2026-07-04", "25.00"], ["2026-07-04", "25.00"], ["2026-07-04", "40.00"], ["2026-07-05", "18.00"]]], bank: ["day amount", [["2026-07-04", "25.00"], ["2026-07-04", "25.00"], ["2026-07-04", "40.00"]]] });
export const CASH_B = make({ till: ["day amount", [["2026-08-01", "10.00"], ["2026-08-01", "10.00"], ["2026-08-02", "10.00"], ["2026-08-03", "35.00"], ["2026-08-03", "35.00"]]], bank: ["day amount", [["2026-08-01", "10.00"], ["2026-08-03", "35.00"], ["2026-08-03", "35.00"], ["2026-08-04", "9.00"]]] });
export const MAIL = make({ lecco: list("Rossi", "Conti", "Weber", "Moretti"), como: list("Conti", "Colombo", "Poli"), news: named("Conti", "Weber", "Colombo", "Abel", "Poli"), stop: named("Weber", "Rossi") });
export const MAIL_B = make({ lecco: list("Tosi", "Riva"), como: list("Neri", "Orsi", "Riva"), news: named("Riva", "Neri", "Zani", "Orsi"), stop: named("Orsi", "Bini") });

// ---- la banca -------------------------------------------------------------------------------------------------------------------------------------
export const WITHDRAW = make({ atm_a: ["account_id day amount", [[1, "2026-07-04", "50.00"], [1, "2026-07-04", "50.00"], [7, "2026-07-04", "100.00"]]], atm_b: ["account_id day amount", [[1, "2026-07-04", "50.00"], [13, "2026-07-05", "20.00"]]] });
export const WITHDRAW_B = make({ atm_a: ["account_id day amount", [[2, "2026-08-01", "30.00"], [3, "2026-08-01", "30.00"]]], atm_b: ["account_id day amount", [[3, "2026-08-01", "30.00"], [3, "2026-08-02", "30.00"]]] });
export const CUST = make({ individual: ["cust_id fname lname", [[1, "James", "Hadley"], [2, "Susan", "Tingley"], [3, "Frank", "Tucker"], [4, "John", "Hayward"]]], business: ["cust_id name state_id", [[10, "Chilton Engineering", "12-345-678"], [11, "Northeast Cooling Inc.", "23-456-789"]]] });
export const CUST_B = make({ individual: ["cust_id fname lname", [[2, "Ann", "Moss"], [5, "Ian", "Bell"]]], business: ["cust_id name state_id", [[3, "Alba Srl", "11-111-111"], [7, "Zenit", "22-222-222"], [9, "Corso Uno", "33-333-333"]]] });
export const NAMES = make({ individual: ["cust_id fname lname", [[1, "James", "Hadley"], [2, "Susan", "Tingley"], [4, "John", "Hayward"], [5, "Charles", "Frasier"]]], employee: ["emp_id fname lname", [[1, "Michael", "Smith"], [4, "Helen", "Fleming"], [10, "Paula", "Roberts"], [13, "Chris", "Tucker"]]] });
export const NAMES_B = make({ individual: ["cust_id fname lname", [[2, "Ann", "Moss"], [5, "Ian", "Quinn"]]], employee: ["emp_id fname lname", [[1, "Eva", "Young"], [3, "Leo", "Abel"], [5, "Ian", "Lane"]]] });
export const OPENERS = make({ employee: ["emp_id fname lname assigned_branch_id", [[1, "Michael", "Smith", 1], [10, "Paula", "Roberts", 2], [11, "Thomas", "Ziegler", 2], [13, "John", "Blake", 3], [16, "Theresa", "Markham", 2]]], account: ["account_id cust_id open_branch_id open_emp_id", [[1, 1, 2, 10], [5, 2, 2, 10], [7, 3, 3, 13], [10, 4, 1, 1], [18, 7, 4, 16]]] });
export const OPENERS_B = make({ employee: ["emp_id fname lname assigned_branch_id", [[1, "Eva", "Moss", 4], [2, "Leo", "Adler", 2], [4, "Ida", "Quinn", 1]]], account: ["account_id cust_id open_branch_id open_emp_id", [[1, 1, 1, 2], [2, 2, 4, 4], [3, 3, 4, 1], [4, 5, 2, 2]]] });
export const PRODUCTS = make({ account: ["account_id product_cd cust_id open_branch_id", [[1, "CHK", 1, 2], [2, "SAV", 1, 2], [3, "CD", 1, 2], [4, "CHK", 2, 2], [5, "SAV", 2, 2], [7, "CHK", 3, 3], [8, "MM", 3, 3], [10, "CHK", 4, 1], [11, "SAV", 4, 1], [12, "MM", 4, 1], [15, "CHK", 6, 1], [17, "CD", 7, 2]]] });
export const PRODUCTS_B = make({ account: ["account_id product_cd cust_id open_branch_id", [[1, "MM", 1, 1], [2, "SAV", 2, 1], [3, "CHK", 2, 1], [4, "SAV", 3, 2], [5, "MM", 5, 3], [6, "CHK", 5, 3], [7, "CD", 5, 3], [8, "CHK", 3, 3], [9, "CHK", 6, 2]]] });
