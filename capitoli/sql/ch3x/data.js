// I dati dei casi: un pezzo della banca del libro, e un noleggio di biciclette. Le versioni B hanno altre righe, e scoprono le risposte che indovinano
import { database } from "sql";

export const INK = { department: "#f59e0b", employee: "#58a6ff", account: "#a78bfa", bike: "#34d399", rider: "#58a6ff", rental: "#f59e0b" };

// ---- la banca: nove dipendenti e nove conti, con i valori del libro -----------------------------------------------------------
const EMP = "emp_id smallint primary key, fname varchar(20) not null, lname varchar(20) not null, title varchar(20), start_date date not null";
export const STAFF = database({ employee: [EMP, [[1, "Michael", "Smith", "President", "2005-06-22"], [6, "Helen", "Fleming", "Head Teller", "2008-03-17"], [7, "Chris", "Tucker", "Teller", "2008-09-15"], [8, "Sarah", "Parker", "Teller", "2006-12-02"], [10, "Paula", "Roberts", "Head Teller", "2006-07-27"], [11, "Thomas", "Ziegler", "Teller", "2004-10-23"], [13, "John", "Blake", "Head Teller", "2004-05-11"], [16, "Theresa", "Markham", "Head Teller", "2005-03-15"], [18, "Rick", "Tulman", "Teller", "2006-12-12"]]] });
export const STAFF_B = database({ employee: [EMP, [[2, "Ada", "Moss", "Head Teller", "2005-12-31"], [3, "Ivan", "Adler", "Head Teller", "2002-02-01"], [4, "Rosa", "Bell", "Teller", "2003-05-05"], [5, "Omar", "Quinn", "Head Teller", "2006-01-01"], [9, "Lea", "Young", "Head Teller", "2003-08-20"], [12, "Karl", "Abel", "Treasurer", "2001-01-10"]]] });

const ACC = "account_id smallint primary key, product_cd varchar(10) not null, cust_id smallint not null, open_emp_id smallint references employee, avail_balance numeric(10,2)";
const TELL = "emp_id smallint primary key, lname varchar(20) not null, title varchar(20)";
const bank = (emp, acc) => database({ employee: [TELL, emp], account: [ACC, acc] });
export const BANK = bank([[1, "Smith", "President"], [10, "Roberts", "Head Teller"], [13, "Blake", "Head Teller"], [16, "Markham", "Head Teller"]],
  [[1, "CHK", 1, 10, "1057.75"], [2, "SAV", 1, 10, "500.00"], [3, "CD", 1, 10, "3000.00"], [4, "CHK", 2, 10, "2258.02"], [5, "SAV", 2, 10, "200.00"], [7, "CHK", 3, 13, "1057.75"], [10, "CHK", 4, 1, "534.12"], [11, "SAV", 4, 1, "767.77"], [12, "MM", 4, 1, "5487.09"], [24, "CHK", 10, 16, "23575.12"]]);
export const BANK_B = bank([[2, "Barker", "Vice President"], [5, "Gooding", "Loan Manager"], [7, "Tucker", "Teller"]],
  [[2, "CHK", 1, 5, "900.00"], [3, "SAV", 2, 7, "1000.00"], [5, "CHK", 2, 7, "4100.00"], [6, "CD", 3, 2, "8000.00"], [7, "SAV", 4, 5, "4100.00"], [8, "CHK", 5, 2, "1000.01"], [9, "MM", 5, 2, "50.00"]]);

// ---- il noleggio: sei bici, cinque clienti, otto noleggi ------------------------------------------------------------------------
const BIKE = "bike_id smallint primary key, model varchar(20) not null, kind varchar(10) not null, daily_price numeric(6,2) not null, status varchar(10) not null";
export const SHOP = database({ bike: [BIKE, [[1, "Lario", "city", "12.00", "ok"], [2, "Bernina", "mtb", "20.00", "ok"], [3, "Volta", "ebike", "35.00", "repair"], [4, "Adda", "city", "10.00", "repair"], [5, "Grigna", "ebike", "32.00", "ok"], [6, "Resegone", "ebike", "48.00", "ok"], [7, "Brianza", "city", "45.00", "ok"]]] });
export const SHOP_B = database({ bike: [BIKE, [[1, "Tevere", "city", "9.00", "repair"], [2, "Sile", "city", "60.00", "ok"], [3, "Etna", "mtb", "28.00", "ok"], [4, "Ampere", "ebike", "39.90", "ok"], [5, "Ohm", "ebike", "40.00", "ok"], [6, "Watt", "ebike", "22.00", "repair"]]] });

const RENT = "rental_id smallint primary key, rider_id smallint not null, start_date date not null, days smallint not null, paid numeric(8,2) not null, status varchar(10) not null";
const WEEK = (four) => database({ rental: [RENT, [[1, 3, "2026-06-05", 2, "40.00", "closed"], [2, 1, "2026-06-05", 5, "150.00", "closed"], [3, 4, "2026-06-06", 1, "12.00", "open"], [4, 2, "2026-06-05", 2, four, "open"], [5, 2, "2026-06-04", 6, "90.00", "closed"], [6, 1, "2026-06-06", 7, "126.00", "open"], [7, 5, "2026-06-04", 3, "96.00", "closed"]]] });
// Il 4 è costato quanto l'1, e nello stesso giorno. In RECENT no, così l'ordine per data e prezzo è uno solo
export const RENTALS = WEEK("40.00"), RECENT = WEEK("44.00");
export const RENTALS_B = database({ rental: [RENT, [[1, 1, "2026-07-02", 4, "48.00", "open"], [2, 2, "2026-07-01", 1, "28.00", "closed"], [3, 2, "2026-07-02", 4, "159.60", "open"], [4, 5, "2026-07-01", 3, "119.70", "closed"], [5, 4, "2026-07-01", 3, "119.70", "open"], [6, 3, "2026-06-30", 2, "120.00", "closed"]]] });

// Solo le colonne che servono a decidere: sul telefono devono vedersi tutte
const cut = (cols, pick) => database({ rental: [cols, RENTALS.rental.rows.map((r) => pick.map((i) => (typeof r[i] === "object" && r[i]?.s !== undefined ? (Number(r[i].n) / 100).toFixed(2) : String(r[i]))))] });
export const PAID = cut("rental_id smallint primary key, days smallint not null, paid numeric(8,2) not null, status varchar(10) not null", [0, 3, 4, 5]);
export const DATED = cut("rental_id smallint primary key, start_date date not null, days smallint not null, status varchar(10) not null", [0, 2, 3, 5]);

const RIDER = "rider_id smallint primary key, fname varchar(20) not null, lname varchar(20) not null, city varchar(20) not null";
const desk = (riders, rentals) => database({ rider: [RIDER, riders], rental: ["rental_id smallint primary key, rider_id smallint references rider, start_date date not null, days smallint not null", rentals] });
export const DESK = desk([[1, "Anna", "Colombo", "Lecco"], [2, "Jonas", "Weber", "Vienna"], [3, "Marta", "Riva", "Como"], [4, "Luca", "Riva", "Lecco"], [5, "Elif", "Kaya", "Vienna"]],
  [[1, 3, "2026-06-05", 2], [2, 1, "2026-06-05", 5], [3, 4, "2026-06-06", 1], [4, 2, "2026-06-05", 2], [5, 2, "2026-06-04", 6], [6, 1, "2026-06-06", 7]]);
export const DESK_B = desk([[1, "Pia", "Neri", "Graz"], [2, "Tom", "Abel", "Graz"], [3, "Ugo", "Zanetti", "Bergamo"], [4, "Pia", "Conti", "Linz"]],
  [[1, 4, "2026-07-01", 3], [2, 3, "2026-07-02", 5], [3, 2, "2026-07-02", 8], [4, 1, "2026-07-03", 4]]);
