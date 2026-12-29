// I dati del libro: la tabella delle persone e quella dei cibi. Tutte le figure del capitolo partono da qui.
export const FIRST = [["name", "varchar(40)"], ["gender", "char(1)", "M, F"], ["birth_date", "date"], ["address", "varchar(100)"], ["favorite_foods", "varchar(200)"]];       // tabella 2-7
export const SECOND = [["person_id", "smallint", "", "pk"], ["first_name", "varchar(20)"], ["last_name", "varchar(20)"], ["gender", "char(1)", "M, F"], ["birth_date", "date"], ["street", "varchar(30)"], ["city", "varchar(20)"], ["state", "varchar(20)"], ["country", "varchar(20)"], ["postal_code", "varchar(20)"]];       // tabella 2-8
export const FOODS = [["person_id", "smallint", "", "both"], ["food", "varchar(20)", "", "pk"]];       // tabella 2-9
export const row = ([name, type, ok, key], more = {}) => ({ name, type, ok, key, ...more });
export const PCOLS = ["person_id", "fname", "lname", "gender", "birth_date", "street", "city", "state", "country", "postal_code"];
export const WILLIAM = ["1", "William", "Turner", "M", "1972-05-27", "", "", "", "", ""], SUSAN = ["2", "Susan", "Smith", "F", "1975-11-02", "23 Maple St.", "Arlington", "VA", "USA", "20220"];
export const ADDRESS = { street: "1225 Tremont St.", city: "Boston", state: "MA", country: "USA", postal_code: "02138" };
export const EATS = [["1", "pizza"], ["1", "cookies"], ["1", "nachos"]];
// Un foglio di person con solo alcune colonne
export const people = (rows, names, rename) => ({ name: "person", cols: names.map((n) => ({ name: n, key: n === "person_id" ? "pk" : undefined })), rows: rows.map((r) => names.map((n) => r[PCOLS.indexOf(n)])) });
export const eats = (rows, key = "pk") => ({ name: "favorite_food", cols: [{ name: "person_id", key }, { name: "food", key: key === "pk" ? "pk" : undefined }], rows });
export const PSQL = { title: "psql, PostgreSQL 19", prompt: "bank=#", lang: "sql" }, MYSQL = { title: "mysql, MySQL 8.0", prompt: "mysql>", lang: "sql" }, BOOK = { title: "mysql, come nel libro", prompt: "mysql>", lang: "sql" };
