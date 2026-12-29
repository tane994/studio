// I fogli da dividere in tabelle: un registro d'hotel e i lavori di un'officina. E la banca della teoria, per la ricerca fatta a mano
export const INK = { guest: "#58a6ff", booking: "#f59e0b", room: "#a78bfa", customer: "#58a6ff", account: "#f59e0b", product: "#a78bfa", transaction: "#34d399" };

const word = (i) => (v) => v.split(" ")[i], NAME = [["fname", word(0)], ["lname", word(1)]];
export const REGISTER = {
  name: "register",
  cols: [{ id: "guest", of: "guest", parts: NAME, clash: "Prima o poi arriva un altro ospite con lo stesso nome." }, { id: "email", of: "guest", moves: true }, { id: "room_no", of: "room", moves: true }, { id: "type", of: "room" }, { id: "price", of: "room" }, { id: "arrival", of: "booking" }, { id: "nights", of: "booking" }, { id: "paid", of: "booking" }],
  rows: [["Sofia Bianchi", "sofia@posta.it", 204, "doppia", 120, "2026-03-12", 2, 240], ["Anna Rossi", "anna@posta.it", 301, "suite", 240, "2026-03-12", 3, 720], ["Karl Huber", "karl@post.at", 207, "doppia", 135, "2026-03-14", 5, 675], ["Sofia Bianchi", "sofia@posta.it", 101, "singola", 80, "2026-04-02", 1, 72], ["Sofia Bianchi", "sofia@posta.it", 204, "doppia", 120, "2026-06-20", 7, 756]],
  who: { guest: [1, 2, 3, 1, 1], room: [1, 2, 3, 4, 1], booking: [1, 2, 3, 4, 5] },
  knows: { booking: ["guest", "room"] },
  call: { guest: (r) => REGISTER.rows[r][0], room: (r) => `Camera ${REGISTER.rows[r][2]}`, booking: (r) => `La prenotazione del ${REGISTER.rows[r][5]}` },
};
export const GARAGE = {
  name: "lavori",
  cols: [{ id: "owner", of: "owner", parts: NAME, clash: "Prima o poi arriva un altro cliente con lo stesso nome." }, { id: "phone", of: "owner", moves: true }, { id: "plate", of: "car", moves: true }, { id: "model", of: "car" }, { id: "date", of: "repair" }, { id: "job", of: "job", moves: true }, { id: "list_price", of: "job" }, { id: "paid", of: "repair" }],
  rows: [["Marta Conti", "340 111", "GA123BC", "Panda", "2026-02-03", "freni", 180, 180], ["Marta Conti", "340 111", "FX900LL", "Yaris", "2026-05-20", "olio", 60, 60], ["Paolo Riva", "333 222", "EB555KK", "Golf", "2026-05-20", "gomme", 320, 290], ["Marta Conti", "340 111", "GA123BC", "Panda", "2026-09-11", "olio", 60, 50], ["Paolo Riva", "333 222", "EB555KK", "Golf", "2026-09-11", "olio", 60, 60]],
  who: { owner: [1, 1, 2, 1, 2], car: [1, 2, 3, 1, 3], job: [1, 2, 3, 2, 2], repair: [1, 2, 3, 4, 5] },
  knows: { repair: ["car", "job"], car: ["owner"] },
  call: { owner: (r) => GARAGE.rows[r][0], car: (r) => `La ${GARAGE.rows[r][3]} di ${GARAGE.rows[r][0].split(" ")[0]}`, job: (r) => `Il lavoro «${GARAGE.rows[r][5]}»`, repair: (r) => `Il lavoro del ${GARAGE.rows[r][4]}` },
};

// Le quattro tabelle della figura 1-3 del libro, con le sole colonne che servono qui
export const BANK = {
  transaction: { cols: [{ name: "txn_id", key: "pk" }, { name: "account_id", key: "fk" }, { name: "amount" }, { name: "date" }], rows: [[978, 103, "100.00", "2004-01-22"], [979, 103, "25.00", "2004-02-05"], [980, 104, "250.00", "2004-03-09"], [981, 105, "1000.00", "2004-03-25"], [984, 106, "500.00", "2004-03-27"], [982, 105, "138.50", "2004-04-02"], [983, 105, "77.86", "2004-04-04"]] },
  account: { cols: [{ name: "account_id", key: "pk" }, { name: "product_cd", key: "fk" }, { name: "cust_id", key: "fk" }], rows: [[103, "CHK", 1], [104, "SAV", 1], [105, "CHK", 2], [106, "MM", 2], [107, "LOC", 2]] },
  customer: { cols: [{ name: "cust_id", key: "pk" }, { name: "fname" }, { name: "lname" }], rows: [[1, "George", "Blake"], [2, "Sue", "Smith"]] },
  product: { cols: [{ name: "product_cd", key: "pk" }, { name: "name" }], rows: [["CHK", "Checking"], ["SAV", "Savings"], ["MM", "Money market"], ["LOC", "Line of credit"]] },
};
