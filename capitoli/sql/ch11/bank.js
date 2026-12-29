// La banca del libro: le righe sono ricostruite, e confrontate con tutti i risultati stampati nei capitoli.
// I risultati delle figure li calcola sql.js, il piccolo PostgreSQL della skill interactive-workbook (assets/sql.js: va copiato qui per ricostruire la pagina).
import { database, run, show } from "./sql.js";
const rows = (s) => s.split("\n").map((l) => l.split("|").map((v) => (v === "" ? null : v)));
export const BANK = database({
  department: ["dept_id smallint primary key, name varchar(20) not null", rows(`1|Operations
2|Loans
3|Administration`)],
  branch: ["branch_id smallint primary key, name varchar(20) not null, address varchar(30), city varchar(20), state varchar(2), zip varchar(12)", rows(`1|Headquarters|3882 Main St.|Waltham|MA|02451
2|Woburn Branch|422 Maple St.|Woburn|MA|01801
3|Quincy Branch|125 Presidential Way|Quincy|MA|02169
4|So. NH Branch|378 Maynard Ln.|Salem|NH|03079`)],
  employee: ["emp_id smallint primary key, fname varchar(20) not null, lname varchar(20) not null, start_date date not null, end_date date, superior_emp_id smallint references employee, dept_id smallint references department, title varchar(20), assigned_branch_id smallint references branch", rows(`1|Michael|Smith|2005-06-22|||3|President|1
2|Susan|Barker|2006-09-12||1|3|Vice President|1
3|Robert|Tyler|2005-02-09||1|3|Treasurer|1
4|Susan|Hawthorne|2006-04-24||3|1|Operations Manager|1
5|John|Gooding|2007-11-14||4|2|Loan Manager|1
6|Helen|Fleming|2008-03-17||4|1|Head Teller|1
7|Chris|Tucker|2008-09-15||6|1|Teller|1
8|Sarah|Parker|2006-12-02||6|1|Teller|1
9|Jane|Grossman|2006-05-03||6|1|Teller|1
10|Paula|Roberts|2006-07-27||4|1|Head Teller|2
11|Thomas|Ziegler|2004-10-23||10|1|Teller|2
12|Samantha|Jameson|2007-01-08||10|1|Teller|2
13|John|Blake|2004-05-11||4|1|Head Teller|3
14|Cindy|Mason|2006-08-09||13|1|Teller|3
15|Frank|Portman|2007-04-01||13|1|Teller|3
16|Theresa|Markham|2005-03-15||4|1|Head Teller|4
17|Beth|Fowler|2006-06-29||16|1|Teller|4
18|Rick|Tulman|2006-12-12||16|1|Teller|4`)],
  product_type: ["product_type_cd varchar(10) primary key, name varchar(50) not null", rows(`ACCOUNT|Customer Accounts
LOAN|Individual and Business Loans
INSURANCE|Insurance Offerings`)],
  product: ["product_cd varchar(10) primary key, name varchar(50) not null, product_type_cd varchar(10) not null references product_type, date_offered date, date_retired date", rows(`AUT|auto loan|LOAN|2004-01-01|
BUS|business line of credit|LOAN|2004-01-01|
CD|certificate of deposit|ACCOUNT|2004-01-01|
CHK|checking account|ACCOUNT|2004-01-01|
MM|money market account|ACCOUNT|2004-01-01|
MRT|home mortgage|LOAN|2004-01-01|
SAV|savings account|ACCOUNT|2004-01-01|
SBL|small business loan|LOAN|2004-01-01|`)],
  customer: ["cust_id int primary key, fed_id varchar(12) not null, cust_type_cd char(1) not null, address varchar(30), city varchar(20), state varchar(20), postal_code varchar(10)", rows(`1|111-11-1111|I|47 Mockingbird Ln|Lynnfield|MA|01940
2|222-22-2222|I|372 Clearwater Blvd|Woburn|MA|01801
3|333-33-3333|I|18 Jessup Rd|Quincy|MA|02169
4|444-44-4444|I|12 Buchanan Ln|Waltham|MA|02451
5|555-55-5555|I|2341 Main St|Salem|NH|03079
6|666-66-6666|I|12 Blaylock Ln|Waltham|MA|02451
7|777-77-7777|I|29 Admiral Ln|Wilmington|MA|01887
8|888-88-8888|I|472 Freedom Rd|Salem|NH|03079
9|999-99-9999|I|29 Maple St|Newton|MA|02458
10|04-1111111|B|7 Industrial Way|Salem|NH|03079
11|04-2222222|B|287A Corporate Ave|Wilmington|MA|01887
12|04-3333333|B|789 Main St|Salem|NH|03079
13|04-4444444|B|4772 Presidential Way|Quincy|MA|02169`)],
  individual: ["cust_id int primary key references customer, fname varchar(30) not null, lname varchar(30) not null, birth_date date", rows(`1|James|Hadley|1972-04-22
2|Susan|Tingley|1968-08-15
3|Frank|Tucker|1958-02-06
4|John|Hayward|1966-12-22
5|Charles|Frasier|1971-08-25
6|John|Spencer|1962-09-14
7|Margaret|Young|1947-03-19
8|Louis|Blake|1977-07-01
9|Richard|Farley|1968-06-16`)],
  business: ["cust_id int primary key references customer, name varchar(40) not null, state_id varchar(10) not null, incorp_date date", rows(`10|Chilton Engineering|12-345-678|1995-05-01
11|Northeast Cooling Inc.|23-456-789|2001-01-01
12|Superior Auto Body|34-567-890|2002-06-30
13|AAA Insurance Inc.|45-678-901|1999-05-01`)],
  officer: ["officer_id smallint primary key, cust_id int not null references business, fname varchar(30) not null, lname varchar(30) not null, title varchar(20), start_date date not null, end_date date", rows(`1|10|John|Chilton|President|1995-05-01|
2|11|Paul|Hardy|President|2001-01-01|
3|12|Carl|Lutz|President|2002-06-30|
4|13|Stanley|Cheswick|President|1999-05-01|`)],
  account: ["account_id int primary key, product_cd varchar(10) not null references product, cust_id int not null references customer, open_date date not null, close_date date, last_activity_date date, status varchar(10), open_branch_id smallint references branch, open_emp_id smallint references employee, avail_balance numeric(10,2), pending_balance numeric(10,2)", rows(`1|CHK|1|2000-01-15||2005-01-04|ACTIVE|2|10|1057.75|1057.75
2|SAV|1|2000-01-15||2004-12-19|ACTIVE|2|10|500.00|500.00
3|CD|1|2004-06-30||2004-06-30|ACTIVE|2|10|3000.00|3000.00
4|CHK|2|2001-03-12||2004-12-27|ACTIVE|2|10|2258.02|2258.02
5|SAV|2|2001-03-12||2004-12-11|ACTIVE|2|10|200.00|200.00
7|CHK|3|2002-11-23||2004-11-30|ACTIVE|3|13|1057.75|1057.75
8|MM|3|2002-12-15||2004-12-05|ACTIVE|3|13|2212.50|2212.50
10|CHK|4|2003-09-12||2005-01-03|ACTIVE|1|1|534.12|534.12
11|SAV|4|2000-01-15||2004-10-24|ACTIVE|1|1|767.77|767.77
12|MM|4|2004-09-30||2004-11-11|ACTIVE|1|1|5487.09|5487.09
13|CHK|5|2004-01-27||2005-01-05|ACTIVE|4|16|2237.97|2897.97
14|CHK|6|2002-08-24||2004-11-29|ACTIVE|1|1|122.37|122.37
15|CD|6|2004-12-28||2004-12-28|ACTIVE|1|1|10000.00|10000.00
17|CD|7|2004-01-12||2004-01-12|ACTIVE|2|10|5000.00|5000.00
18|CHK|8|2001-05-23||2005-01-03|ACTIVE|4|16|3487.19|3487.19
19|SAV|8|2001-05-23||2004-10-12|ACTIVE|4|16|387.99|387.99
21|CHK|9|2003-07-30||2004-12-15|ACTIVE|1|1|125.67|125.67
22|MM|9|2004-10-28||2004-10-28|ACTIVE|1|1|9345.55|9845.55
23|CD|9|2004-06-30||2004-06-30|ACTIVE|1|1|1500.00|1500.00
24|CHK|10|2002-09-30||2004-12-15|ACTIVE|4|16|23575.12|23575.12
25|BUS|10|2002-10-01||2004-08-28|ACTIVE|4|16|0.00|0.00
27|BUS|11|2004-03-22||2004-11-14|ACTIVE|2|10|9345.55|9345.55
28|CHK|12|2003-07-30||2004-12-15|ACTIVE|4|16|38552.05|38552.05
29|SBL|13|2004-02-22||2004-12-17|ACTIVE|3|13|50000.00|50000.00`)],
});
export const PSQL = { title: "psql, PostgreSQL 16", prompt: "bank=#", lang: "sql" }, BOOK = { title: "mysql, come nel libro", prompt: "mysql>", lang: "sql" };
// Una query sulla banca: nomi delle colonne, righe come testo, e quello che risponde psql
const seen = new Map();
export const ask = (sql, db = BANK) => {
  if (db === BANK && seen.has(sql)) return seen.get(sql);
  const o = run(db, sql), r = o.results.at(-1), a = o.error ? { error: o.error, text: o.error.text, cols: [], rows: [] } : { cols: (r.columns || []).map((c) => c.name), rows: (r.rows || []).map((x) => x.map(show)), text: r.text, db: o.db };
  if (db === BANK) seen.set(sql, a);
  return a;
};
export const reply = (sql, db) => { const a = ask(sql, db); return a.error ? { err: a.text } : { out: a.text }; };
// Il foglio con il risultato, da passare a lay(). keys: { emp_id: "pk" }
export const sheet = (sql, name, keys = {}) => { const a = ask(sql); return { name, cols: a.cols.map((c) => ({ name: c, key: keys[c] })), rows: a.rows }; };


// ---- due conti con i loro movimenti. Nel libro la tabella transaction c'è, ma le righe no: queste sono inventate, e i totali tornano con i saldi del conto 1 e del conto 13 -------
const MOVES = [["1", "2000-01-15", "1", "CDT", "1500.00", "2000-01-15"], ["2", "2004-03-02", "1", "DBT", "442.25", "2004-03-02"], ["3", "2004-01-27", "13", "CDT", "3000.00", "2004-01-27"], ["4", "2004-11-15", "13", "DBT", "762.03", "2004-11-15"], ["5", "2005-01-05", "13", "CDT", "660.00", "2005-01-07"]];
export const TX = (more = []) => database({
  account: ["account_id int primary key, last_activity_date date, avail_balance numeric(10,2), pending_balance numeric(10,2)", [["1", "2005-01-04", "1057.75", "1057.75"], ["13", "2005-01-05", "2237.97", "2897.97"]]],
  transaction: ["txn_id int primary key, txn_date date, account_id int not null references account, txn_type_cd varchar(10), amount numeric(10,2), funds_avail_date date", [...MOVES, ...more]],
});
export const moves = (id) => MOVES.filter((m) => m[2] === id);
