// I dati dei casi: un pezzo della banca del libro, e il noleggio di Marta, che adesso ha tre negozi. Le versioni B hanno altre righe, scelte per scoprire gli errori
import { database } from "sql";
export const INK = { employee: "#58a6ff", department: "#f59e0b", account: "#a78bfa", customer: "#34d399", branch: "#f472b6", product: "#f59e0b", bike: "#34d399", rider: "#58a6ff", rental: "#f59e0b", shop: "#f472b6", tariff: "#a78bfa" };

// Ogni base di dati prende solo le tabelle e le colonne che servono al caso. I legami vengono scritti se c'è anche l'altra tabella
const COLS = {
  shop: { shop_id: "smallint primary key", city: "varchar(20) not null" },
  bike: { bike_id: "smallint primary key", model: "varchar(20) not null", kind: "varchar(10) not null", home_shop_id: "smallint@shop" },
  rider: { rider_id: "smallint primary key", lname: "varchar(20) not null", city: "varchar(20)", invited_by: "smallint@rider" },
  tariff: { name: "varchar(10) primary key", min_days: "smallint not null", max_days: "smallint" },
  rental: { rental_id: "smallint primary key", rider_id: "smallint@rider", bike_id: "smallint@bike", out_shop_id: "smallint@shop", back_shop_id: "smallint@shop", days: "smallint not null", paid: "numeric(8,2) not null" },
  department: { dept_id: "smallint primary key", name: "varchar(20) not null" },
  branch: { branch_id: "smallint primary key", name: "varchar(20) not null" },
  employee: { emp_id: "smallint primary key", lname: "varchar(20) not null", title: "varchar(20)", start_date: "date", superior_emp_id: "smallint@employee", dept_id: "smallint@department", assigned_branch_id: "smallint@branch" },
  product: { product_cd: "varchar(10) primary key", name: "varchar(30) not null", date_offered: "date", date_retired: "date" },
  customer: { cust_id: "smallint primary key", fed_id: "varchar(12) not null", cust_type_cd: "char(1) not null" },
  account: { account_id: "smallint primary key", product_cd: "varchar(10)@product", cust_id: "smallint@customer", open_branch_id: "smallint@branch", open_emp_id: "smallint@employee" },
};
const make = (o) => database(Object.fromEntries(Object.entries(o).map(([t, [cols, rows]]) => [t, [cols.split(" ").map((c) => { const [type, ref] = COLS[t][c].split("@"); return `${c} ${type}${ref && o[ref] ? ` references ${ref}` : ""}`; }).join(", "), rows]])));

// ---- il noleggio ------------------------------------------------------------------------------------------------------------------------------
const SHOPS = ["shop_id city", [[1, "Lecco"], [2, "Como"], [3, "Bergamo"]]], SHOPS_B = ["shop_id city", [[1, "Milano"], [2, "Lodi"], [4, "Pavia"], [5, "Crema"]]];

// una bici rubata: il noleggio c'è, la bici non più
export const LOST = make({
  rider: ["rider_id lname", [[1, "Rossi"], [2, "Conti"], [3, "Weber"], [4, "Moretti"], [5, "Colombo"]]],
  bike: ["bike_id model", [[1, "Lario"], [2, "Bernina"], [3, "Volta"], [5, "Grigna"]]],
  rental: ["rental_id rider_id bike_id", [[1, 3, null], [2, 1, 1], [3, 5, 3], [4, 1, 2], [5, 4, 3], [6, 1, 3], [7, 5, null]]],
});
// i noleggi di oggi, con il tipo della bici
export const TODAY = make({
  shop: SHOPS,
  bike: ["bike_id kind home_shop_id", [[1, "city", 1], [2, "mtb", 2], [3, "ebike", 1], [5, "ebike", 3]]],
  rental: ["rental_id bike_id", [[1, 3], [2, 1], [3, 5], [4, 2], [5, 3]]],
});
export const OUT = make({
  shop: SHOPS,
  bike: ["bike_id model kind home_shop_id", [[1, "Lario", "city", 1], [2, "Bernina", "mtb", 2], [3, "Volta", "ebike", 1], [5, "Grigna", "ebike", 3]]],
  rental: ["rental_id bike_id out_shop_id", [[1, 3, 1], [2, 1, 2], [3, 5, 3], [4, 2, 1], [5, 3, 2]]],
});
export const OUT_B = make({
  shop: SHOPS_B,
  bike: ["bike_id model kind home_shop_id", [[1, "Ohm", "ebike", 5], [2, "Sile", "city", 1], [4, "Watt", "ebike", 1]]],
  rental: ["rental_id bike_id out_shop_id", [[1, 1, 2], [2, 4, 1], [4, 2, 5], [5, 1, 4]]],
});
export const PLAIN = make({
  bike: ["bike_id model", [[1, "Lario"], [2, "Bernina"], [3, "Volta"], [4, "Brenta"], [5, "Grigna"]]],
  rental: ["rental_id bike_id rider_id", [[1, 3, 3], [2, 1, 1], [3, 5, 5], [4, 2, 1], [5, 3, 4]]],
});
export const PLAIN_B = make({
  bike: ["bike_id model", [[2, "Sile"], [3, "Etna"], [7, "Watt"], [9, "Ohm"]]],
  rental: ["rental_id bike_id rider_id", [[2, 9, 3], [3, 7, 9], [6, 7, 2], [7, 2, 7]]],
});
export const TRIPS = make({
  shop: SHOPS,
  rental: ["rental_id out_shop_id back_shop_id days", [[1, 1, 2, 2], [2, 2, 2, 1], [3, 3, 1, 4], [4, 1, 1, 1], [5, 1, 3, 3], [6, 2, 1, 2]]],
});
export const TRIPS_B = make({
  shop: SHOPS_B,
  rental: ["rental_id out_shop_id back_shop_id days", [[1, 5, 4, 2], [2, 4, 5, 9], [3, 2, 2, 1], [4, 1, 5, 3]]],
});
export const KINDS = make({
  bike: ["bike_id model kind", [[1, "Lario", "city"], [2, "Bernina", "mtb"], [3, "Volta", "ebike"], [5, "Grigna", "ebike"]]],
  rental: ["rental_id bike_id paid", [[1, 3, "70.00"], [2, 1, "12.00"], [3, 5, "160.00"], [4, 2, "20.00"], [5, 3, "105.00"]]],
});
export const KINDS_B = make({
  bike: ["bike_id model kind", [[1, "Watt", "ebike"], [2, "Ohm", "ebike"], [4, "Etna", "mtb"], [6, "Watt", "city"]]],
  rental: ["rental_id bike_id paid", [[1, 4, "28.00"], [2, 2, "44.00"], [3, 1, "22.00"], [5, 2, "66.00"], [6, 6, "15.00"]]],
});
export const FRIENDS = make({ rider: ["rider_id lname city invited_by", [[1, "Rossi", "Lecco", null], [2, "Conti", "Como", 1], [3, "Weber", "Vienna", 2], [4, "Moretti", "Lecco", 1], [5, "Colombo", "Como", null], [6, "Poli", "Lecco", 3]]] });
export const FRIENDS_B = make({ rider: ["rider_id lname city invited_by", [[1, "Tosi", "Lodi", 4], [2, "Riva", "Milano", 1], [3, "Riva", "Milano", null], [4, "Orsi", "Pavia", 3], [5, "Abel", "Milano", 2], [7, "Neri", "Lodi", 1]]] });
export const BANDS = make({
  tariff: ["name min_days max_days", [["breve", 1, 2], ["media", 3, 6], ["lunga", 7, null]]],
  rental: ["rental_id days paid", [[1, 2, "70.00"], [2, 1, "12.00"], [3, 6, "160.00"], [4, 10, "190.00"], [5, 3, "105.00"], [6, 7, "56.00"]]],
});
export const BANDS_B = make({
  tariff: ["name min_days max_days", [["giorno", 1, 1], ["weekend", 2, 3], ["settimana", 4, 7], ["vacanza", 8, null]]],
  rental: ["rental_id days paid", [[1, 1, "10.00"], [2, 8, "90.00"], [3, 7, "80.00"], [4, 4, "50.00"], [5, 21, "200.00"], [6, 3, "44.00"]]],
});
export const HOME = make({
  shop: SHOPS,
  bike: ["bike_id model home_shop_id", [[1, "Lario", 1], [2, "Bernina", 2], [3, "Volta", 1], [5, "Grigna", 3], [6, "Resegone", 2]]],
  rental: ["rental_id bike_id back_shop_id", [[1, 3, 2], [2, 1, 1], [3, 5, 1], [4, 2, 2], [5, 6, 3]]],
});
export const HOME_B = make({
  shop: SHOPS_B,
  bike: ["bike_id model home_shop_id", [[1, "Ohm", 4], [2, "Sile", 1], [3, "Etna", 5], [4, "Adda", 2]]],
  rental: ["rental_id bike_id back_shop_id", [[1, 4, 4], [2, 3, 5], [3, 1, 2], [5, 2, 5]]],
});

// ---- la banca -----------------------------------------------------------------------------------------------------------------------------------
const DEPT = ["dept_id name", [[1, "Operations"], [2, "Loans"], [3, "Administration"]]], BR = ["branch_id name", [[1, "Headquarters"], [2, "Woburn Branch"], [3, "Quincy Branch"], [4, "So. NH Branch"]]];
const DEPT_B = ["dept_id name", [[1, "Research"], [2, "Security"], [4, "Marketing"]]], BR_B = ["branch_id name", [[1, "North"], [2, "South"], [3, "East"], [4, "West"]]];
export const STAFF = make({ department: DEPT, branch: BR, employee: ["emp_id lname dept_id assigned_branch_id", [[1, "Smith", 3, 1], [4, "Hawthorne", 1, 1], [5, "Gooding", 2, 1], [10, "Roberts", 1, 2], [13, "Blake", 1, 3], [16, "Markham", 1, 4]]] });
export const STAFF_B = make({ department: DEPT_B, branch: BR_B, employee: ["emp_id lname dept_id assigned_branch_id", [[1, "Moss", 4, 2], [2, "Adler", 1, 4], [3, "Bell", 2, 2], [4, "Quinn", 2, 3]]] });
export const EMPTY = make({ department: [DEPT[0], [...DEPT[1], [4, "Marketing"]]], employee: ["emp_id lname dept_id", [[1, "Smith", 3], [2, "Barker", 3], [4, "Hawthorne", 1], [5, "Gooding", 2], [6, "Fleming", 1], [19, "Rossi", null]]] });
export const OLDSTYLE = make({ branch: BR, employee: ["emp_id lname title assigned_branch_id", [[1, "Smith", "President", 1], [7, "Tucker", "Teller", 1], [10, "Roberts", "Head Teller", 2], [11, "Ziegler", "Teller", 2], [14, "Mason", "Teller", 3]]], account: ["account_id open_emp_id", [[1, 10], [7, 14], [10, 1], [13, 11], [22, 7]]] });
export const OLDSTYLE_B = make({ branch: BR_B, employee: ["emp_id lname title assigned_branch_id", [[2, "Adler", "Teller", 3], [3, "Bell", "Teller", 2], [4, "Quinn", "Treasurer", 2], [5, "Young", "Teller", 4]]], account: ["account_id open_emp_id", [[2, 3], [3, 4], [4, 5], [5, 3]]] });
export const OPENED = make({ employee: ["emp_id lname", [[1, "Smith"], [2, "Barker"], [4, "Hawthorne"], [10, "Roberts"], [13, "Blake"], [16, "Markham"]]], account: ["account_id cust_id open_emp_id", [[1, 1, 10], [5, 2, 10], [10, 4, 1], [15, 10, 16], [24, 13, 13]]] });
export const OPENED_B = make({ employee: ["emp_id lname", [[1, "Moss"], [3, "Bell"], [5, "Young"]]], account: ["account_id cust_id open_emp_id", [[1, 3, 1], [2, 1, 5], [3, 5, 5], [5, 2, 3]]] });
export const MOVED = make({ branch: BR, employee: ["emp_id lname assigned_branch_id", [[1, "Smith", 1], [10, "Roberts", 2], [13, "Blake", 3], [16, "Markham", 2]]], account: ["account_id open_branch_id open_emp_id", [[1, 2, 10], [7, 3, 13], [10, 1, 1], [18, 4, 16], [24, 4, 16]]] });
export const MOVED_B = make({ branch: BR_B, employee: ["emp_id lname assigned_branch_id", [[1, "Moss", 4], [2, "Adler", 2], [4, "Quinn", 1]]], account: ["account_id open_branch_id open_emp_id", [[1, 1, 2], [2, 4, 4], [3, 4, 1], [4, 3, 2]]] });
export const TELLERS = make({ employee: ["emp_id lname title", [[1, "Smith", "President"], [7, "Tucker", "Teller"], [10, "Roberts", "Head Teller"], [11, "Ziegler", "Teller"], [14, "Mason", "Teller"]]], account: ["account_id open_emp_id", [[1, 10], [7, 14], [10, 1], [13, 11], [22, 14]]] });
export const TELLERS_B = make({ employee: ["emp_id lname title", [[2, "Adler", "Teller"], [3, "Bell", "Head Teller"], [4, "Quinn", "Teller"]]], account: ["account_id open_emp_id", [[2, 3], [3, 4], [4, 4], [9, 2]]] });
export const PRIVATE = make({
  customer: ["cust_id fed_id cust_type_cd", [[1, "111-11-1111", "I"], [2, "222-22-2222", "I"], [10, "04-1111111", "B"], [11, "04-2222222", "B"]]],
  product: ["product_cd name", [["BUS", "business line of credit"], ["CHK", "checking account"], ["SAV", "savings account"]]],
  account: ["account_id product_cd cust_id", [[1, "CHK", 1], [2, "SAV", 1], [4, "CHK", 2], [24, "CHK", 10], [25, "BUS", 10], [27, "BUS", 11]]],
});
export const PRIVATE_B = make({
  customer: ["cust_id fed_id cust_type_cd", [[3, "333-33-3333", "B"], [4, "444-44-4444", "I"], [5, "555-55-5555", "I"]]],
  product: ["product_cd name", [["CD", "certificate of deposit"], ["CHK", "checking account"], ["MM", "money market account"]]],
  account: ["account_id product_cd cust_id", [[1, "MM", 4], [3, "CHK", 3], [5, "CD", 5], [6, "CHK", 5]]],
});
export const BOSS = make({ employee: ["emp_id lname dept_id assigned_branch_id superior_emp_id", [[1, "Smith", 3, 1, null], [3, "Tyler", 3, 1, 1], [4, "Hawthorne", 1, 1, 3], [5, "Gooding", 2, 1, 4], [6, "Fleming", 1, 1, 4], [10, "Roberts", 1, 2, 4], [11, "Ziegler", 1, 2, 10], [13, "Blake", 1, 3, 4]]] });
export const BOSS_B = make({ employee: ["emp_id lname dept_id assigned_branch_id superior_emp_id", [[1, "Moss", 1, 4, null], [2, "Adler", 2, 4, 1], [3, "Bell", 1, 2, 1], [4, "Quinn", 2, 2, 2], [5, "Young", 1, 2, 3], [6, "Abel", 3, 3, 5]]] });
export const DESKS = make({ employee: ["emp_id lname title assigned_branch_id", [[7, "Tucker", "Teller", 1], [8, "Parker", "Teller", 1], [10, "Roberts", "Head Teller", 2], [11, "Ziegler", "Teller", 2], [14, "Mason", "Teller", 3]]] });
export const DESKS_B = make({ employee: ["emp_id lname title assigned_branch_id", [[1, "Young", "Teller", 3], [2, "Adler", "Teller", 1], [3, "Bell", "Treasurer", 2], [5, "Bell", "Teller", 2], [6, "Abel", "Teller", 3], [8, "Adler", "Teller", 2]]] });
export const OFFERS = make({ product: ["product_cd name date_offered date_retired", [["NFC", "no-fee checking", "2006-01-01", "2007-01-08"], ["AUT", "auto loan", "2004-01-01", "2005-06-22"], ["CHK", "checking account", "2007-06-01", null]]], employee: ["emp_id lname start_date", [[1, "Smith", "2005-06-22"], [4, "Hawthorne", "2006-04-24"], [5, "Gooding", "2007-11-14"], [11, "Ziegler", "2004-10-23"], [12, "Jameson", "2007-01-08"], [15, "Portman", "2007-04-01"]]] });
export const OFFERS_B = make({ product: ["product_cd name date_offered date_retired", [["SAV", "savings account", "2005-03-01", null], ["CD", "certificate of deposit", "2005-01-10", "2005-02-10"], ["MM", "money market account", "2005-02-01", "2005-04-30"]]], employee: ["emp_id lname start_date", [[1, "Moss", "2005-01-10"], [2, "Adler", "2005-03-01"], [3, "Bell", "2005-02-05"], [4, "Quinn", "2004-12-31"]]] });

// Le colonne si possono mettere in qualunque ordine, ma due nomi dello stesso tipo no: chi parte e chi arriva, chi è il capo e chi no
export const facing = (first, second, say) => ({ ok: (p, out) => { const last = [...out.results].reverse().find((r) => r.kind === "select"); return !last || last.rows.every((r) => { const i = r.indexOf(first), j = r.indexOf(second); return i < 0 || j < 0 || i < j; }); }, say });
