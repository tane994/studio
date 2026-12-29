// I dati dei casi: un pezzo della banca del libro, e il noleggio di biciclette di Marta. Le versioni B hanno altre righe, scelte sui bordi
import { database } from "sql";
export const INK = { employee: "#58a6ff", account: "#a78bfa", product: "#f59e0b", customer: "#34d399", txn: "#a78bfa", bike: "#34d399", rider: "#58a6ff", rental: "#f59e0b", locker: "#a78bfa", frame: "#34d399" };

// ---- il noleggio ------------------------------------------------------------------------------------------------------------------------------
const BIKE = "bike_id smallint primary key, model varchar(20) not null, kind varchar(10) not null, daily_price numeric(6,2) not null, serviced_on date";
export const SHOP = database({ bike: [BIKE, [[1, "Lario", "city", "12.00", "2026-03-10"], [2, "Bernina", "mtb", "20.00", null], [3, "Volta", "ebike", "35.00", "2025-11-02"], [4, "Brenta", "city", "15.00", "2025-06-18"], [5, "Grigna", "ebike", "40.00", "2026-05-04"], [6, "Resegone", "mtb", "28.00", "2026-01-01"], [7, "Brianza", "ebike", "48.00", null]]] });
export const SHOP_B = database({ bike: [BIKE, [[1, "Tevere", "city", "19.99", null], [2, "Sile", "city", "20.00", "2025-12-31"], [3, "Etna", "mtb", "39.99", "2026-01-01"], [4, "Ampere", "ebike", "40.00", "2024-04-04"], [5, "Ohm", "ebike", "55.00", null], [6, "Bardonecchia", "mtb", "30.00", "2026-02-20"]]] });

const RIDER = "rider_id smallint primary key, lname varchar(20) not null, city varchar(20), phone varchar(20)";
export const RIDERS = database({ rider: [RIDER, [[1, "Rossi", "Lecco", "0341 5577"], [2, "Conti", "Como", null], [3, "Weber", "Vienna", "+43 1 2277"], [4, "Moretti", null, "031 9077"], [5, "Colombo", "Lecco", "0341 4177"], [6, "Poli", "Lecco", "0341 7712"], [7, "Kaya", null, null]]] });
export const RIDERS_B = database({ rider: [RIDER, [[1, "Tosi", "Bergamo", "035 1177"], [2, "Bossi", null, null], [3, "Riva", "Lecco", "0341 6677"], [4, "Oi", "Lecco", "0341 0077"], [5, "Orsi", "Como", "031 2277"], [6, "Longoni", "Milano", "02 7700"], [7, "Bartoli", "Milano", "02 3377"]]] });

const RENT = "rental_id smallint primary key, bike_id smallint not null, start_date date not null, end_date date, paid numeric(8,2) not null";
export const RENTALS = database({ rental: [RENT, [[1, 3, "2026-05-28", "2026-05-30", "70.00"], [2, 1, "2026-05-30", null, "24.00"], [3, 5, "2026-06-01", null, "80.00"], [4, 4, "2026-05-12", null, "0.00"], [5, 6, "2026-06-03", "2026-06-04", "0.00"], [6, 3, "2026-06-05", null, "0.00"], [7, 2, "2026-04-20", null, "60.00"], [8, 7, "2026-05-02", "2026-05-03", "0.00"]]] });
export const RENTALS_B = database({ rental: [RENT, [[1, 7, "2026-05-01", null, "10.00"], [2, 2, "2026-05-31", null, "0.00"], [3, 2, "2026-06-02", "2026-06-02", "0.00"], [4, 1, "2026-06-01", null, "0.00"], [5, 8, "2026-01-07", "2026-01-09", "55.00"], [6, 9, "2025-12-30", null, "31.00"], [7, 4, "2026-06-08", "2026-06-09", "0.00"]]] });
const both = (a, b) => database({ bike: ["bike_id smallint primary key, model varchar(20) not null, kind varchar(10) not null", a], rental: ["rental_id smallint primary key, bike_id smallint references bike, paid numeric(8,2) not null", b] });
export const DESK = both([[1, "Lario", "city"], [3, "Volta", "ebike"], [5, "Grigna", "ebike"], [6, "Resegone", "mtb"]], [[1, 3, "70.00"], [2, 1, "24.00"], [3, 5, "80.00"], [4, 6, "56.00"], [5, 3, "35.00"]]);
export const DESK_B = both([[2, "Watt", "ebike"], [3, "Sile", "city"], [5, "Etna", "mtb"], [8, "Ohm", "ebike"], [9, "Ampere", "ebike"]], [[1, 3, "20.00"], [2, 9, "40.00"], [3, 2, "22.00"], [4, 5, "28.00"], [5, 9, "80.00"]]);

// Due anni di noleggi, da sfoltire
const OLD = "rental_id smallint primary key, start_date date not null, end_date date, paid numeric(8,2) not null";
export const ATTIC = database({ rental: [OLD, [[11, "2024-08-03", "2024-08-05", "40.00"], [12, "2024-12-29", "2025-01-02", "96.00"], [13, "2024-10-14", null, "12.00"], [14, "2023-05-01", "2023-05-01", "10.00"], [15, "2025-04-04", "2025-04-06", "36.00"]]] });
export const ATTIC_B = database({ rental: [OLD, [[1, "2024-12-30", "2024-12-31", "20.00"], [2, "2024-12-31", "2025-01-01", "20.00"], [3, "2022-02-02", null, "5.00"], [4, "2025-01-01", null, "15.00"]]] });

export const PAID = database({ rental: ["rental_id smallint primary key, days smallint not null, status varchar(10) not null", [[1, 2, "closed"], [2, 5, "closed"], [3, 1, "open"], [4, 5, "open"], [5, 6, "closed"], [6, 4, "open"], [7, 7, "open"]]] });
export const LOCKERS = database({ locker: ["code varchar(5) primary key, rider varchar(20) not null", [["2", "Riva"], ["9", "Poli"], ["10", "Rossi"], ["12", "Kaya"], ["15", "Weber"], ["20", "Conti"], ["100", "Moretti"], ["20b", "Neri"]]] });
export const FRAMES = database({ frame: ["code varchar(8) primary key", [["CT-117"], ["CT-7"], ["C-1007"], ["CTX-27"], ["CB-70"], ["CB-207"], ["ct-17"]]] });

// ---- la banca -----------------------------------------------------------------------------------------------------------------------------------
const EMP = "emp_id smallint primary key, lname varchar(20) not null, title varchar(20), start_date date not null, superior_emp_id smallint";
export const STAFF = database({ employee: [EMP, [[1, "Smith", "President", "2005-06-22", null], [2, "Barker", "Vice President", "2006-09-12", 1], [4, "Hawthorne", "Operations Manager", "2006-04-24", 3], [5, "Gooding", "Loan Manager", "2007-11-14", 4], [6, "Fleming", "Head Teller", "2008-03-17", 4], [8, "Parker", "Teller", "2006-12-02", 6], [10, "Roberts", "Head Teller", "2006-07-27", 4], [12, "Jameson", "Teller", "2007-01-08", 10], [13, "Blake", "Head Teller", "2004-05-11", 4]]] });
export const STAFF_B = database({ employee: [EMP, [[1, "Moss", "President", "2006-01-01", null], [2, "Adler", "Head Teller", "2007-01-01", 1], [3, "Bell", "Teller", "2006-12-31", 4], [4, "Quinn", "Treasurer", "2005-12-31", 1], [5, "Young", "Teller", "2009-08-20", 4], [6, "Abel", "Head Teller", "2006-06-06", 2]]] });
export const DESKS = database({ employee: ["emp_id smallint primary key, lname varchar(20) not null", [[2, "Barker"], [6, "Fleming"], [14, "Mason"], [16, "Markham"], [8, "Parker"], [10, "Roberts"], [1, "Smith"], [3, "Tyler"]]] });

export const DESKS_B = database({ employee: ["emp_id smallint primary key, lname varchar(20) not null", [[1, "M"], [2, "Lynn"], [3, "Sun"], [4, "T"], [5, "Taft"], [6, "Moss"], [7, "S"]]] });

const ACC = "account_id smallint primary key, product_cd varchar(10) not null, cust_id smallint not null, open_date date not null, avail_balance numeric(10,2) not null";
export const BANK = database({ account: [ACC, [[1, "CHK", 1, "2000-01-15", "1057.75"], [5, "SAV", 2, "2001-03-12", "200.00"], [7, "CHK", 3, "2002-11-23", "1057.75"], [8, "MM", 3, "2002-12-15", "2212.50"], [10, "CHK", 4, "2003-09-12", "534.12"], [11, "SAV", 4, "2000-01-15", "767.77"], [14, "CHK", 6, "2002-08-24", "122.37"], [15, "CD", 6, "2004-12-28", "10000.00"], [23, "CD", 9, "2004-06-30", "1500.00"], [24, "CHK", 10, "2002-09-30", "23575.12"], [25, "BUS", 10, "2002-10-01", "0.00"]]] });
export const BANK_B = database({ account: [ACC, [[1, "CHK", 1, "2002-01-01", "10.00"], [2, "SAV", 2, "2002-12-31", "5000.00"], [3, "SAV", 3, "2003-01-01", "70.00"], [4, "MM", 4, "2002-05-05", "900.00"], [5, "CHK", 5, "2001-12-31", "80.00"], [6, "SBL", 6, "2002-06-06", "50000.00"]]] });
const prods = (p, a) => database({ product: ["product_cd varchar(10) primary key, product_type_cd varchar(10) not null", p], account: ["account_id smallint primary key, product_cd varchar(10) references product, avail_balance numeric(10,2) not null", a] });
export const LINKED = prods([["BUS", "LOAN"], ["CD", "ACCOUNT"], ["CHK", "ACCOUNT"], ["SAV", "ACCOUNT"], ["SBL", "LOAN"]], [[1, "CHK", "1057.75"], [2, "SAV", "500.00"], [3, "CD", "3000.00"], [25, "BUS", "0.00"], [27, "BUS", "9345.55"], [29, "SBL", "50000.00"]]);
export const LINKED_B = prods([["AUT", "LOAN"], ["CHK", "ACCOUNT"], ["IRA", "ACCOUNT"], ["MRT", "LOAN"], ["INS", "INSURANCE"]], [[1, "IRA", "7000.00"], [2, "AUT", "9000.00"], [3, "CHK", "10.00"], [4, "MRT", "90000.00"], [5, "INS", "300.00"]]);
export const FED = database({ customer: ["cust_id smallint primary key, fed_id varchar(12) not null, city varchar(20)", [[1, "111-11-1111", "Lynnfield"], [2, "222-22-2222", "Woburn"], [5, "555-55-5555", "Salem"], [10, "04-1111111", "Salem"], [11, "04-2222222", "Wilmington"], [12, "04-3333333", "Salem"]]] });
export const FED_B = database({ customer: ["cust_id smallint primary key, fed_id varchar(12) not null, city varchar(20)", [[1, "77-1234567", "Salem"], [2, "777-77-7777", "Quincy"], [3, "05-9999999", "Boston"], [4, "04-444444", "Salem"], [5, "123-45-6789", "Salem"]]] });
export const TXN = database({ txn: ["txn_id smallint primary key, account_id smallint not null, type varchar(3) not null, amount numeric(8,2) not null", [[1, 7, "CDT", "80.00"], [2, 8, "CDT", "40.00"], [3, 7, "DBT", "15.00"], [4, 9, "CDT", "250.00"], [5, 9, "CDT", "100.00"], [6, 9, "DBT", "300.00"], [7, 8, "DBT", "60.00"]]] });
