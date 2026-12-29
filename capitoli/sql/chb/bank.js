// La banca del libro è quella del capitolo 11 (anche sql.js, il piccolo PostgreSQL: va copiato in ch11 per ricostruire la pagina). Qui in più le visite in filiale e gli accessi
import { database } from "../ch11/sql.js";
export { BANK, BOOK, PSQL, ask, reply } from "../ch11/bank.js";
const USE = "branch_id smallint not null, cust_id int not null, last_visited_on date";
export const VISITS = (rows = [], more = "") => database({ branch_usage: [`${USE}${more}, constraint pk_branch_usage primary key (branch_id, cust_id)`, rows] });
// La stessa tabella, con un contatore e con i biglietti attaccati a ogni riga
export const NOTED = () => database({
  branch_usage: [`${USE}, visits int default 1, constraint pk_branch_usage primary key (branch_id, cust_id)`, [["1", "5", "2009-03-02", "7"], ["2", "1", "2009-02-26", "3"]]],
  branch_note: ["note_id int primary key, branch_id smallint, cust_id int, note varchar(40), foreign key (branch_id, cust_id) references branch_usage (branch_id, cust_id) on delete cascade", [["1", "1", "5", "vuole un mutuo"], ["2", "1", "5", "parla francese"], ["3", "2", "1", "chiama la mattina"]]],
});
// Dodici accessi inventati. Nel libro la tabella ha anche l'ora, e le righe sono 312
export const LOGS = [["4", "2009-01-08"], ["9", "2009-01-08"], ["1", "2009-01-19"], ["7", "2009-02-02"], ["4", "2009-02-11"], ["2", "2009-02-20"], ["1", "2009-03-03"], ["9", "2009-03-05"], ["6", "2009-03-14"], ["4", "2009-03-21"], ["2", "2009-04-01"], ["1", "2009-04-06"]];
export const LOGIN = database({ login_history: ["cust_id int not null, login_date date not null, constraint pk_login_history primary key (cust_id, login_date)", LOGS] });
