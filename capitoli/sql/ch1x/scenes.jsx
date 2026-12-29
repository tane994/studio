// Le figure dei casi e delle soluzioni. I risultati delle query li calcola il motore, non sono scritti a mano
import { useState } from "react";
import { C, Inline, Slider, Stats, Story, Toggle, num } from "base";
import { Glow, Label, Scene } from "kit";
import { Board, Catalog, Check, Cord, Counter, Cross, Person, Signpost, Slip, Tag, Tiles } from "objects";
import { database, run } from "sql";
import { Paper } from "kinds";
import { INK } from "./data.js";
import { Bookcase, Car, Code, Lift, Pile, PriceBoard, Reception, RoomDoor, Suitcase } from "./draw.jsx";
import { opened } from "./models.js";

const Ground = ({ w, H, y }) => <><rect x={0} y={y} width={w} height={H - y} fill="url(#k-floor)" /><line x1={0} x2={w} y1={y} y2={y} stroke="#ffffff14" /></>;

// ---- la prima pagina: dove succedono le cose --------------------------------------------------------------------------------------------------
const PLACE = {
  biblioteca: ["La biblioteca", "Lettori, libri, prestiti. Qui arrivano [otto richieste](#otto-richieste), un collega [spiega una query](#spiega-la-query), un'app fa vedere [una lista in mezzo secondo](#mezzo-secondo), e bisogna trovare [i libri mai tornati](#uno-su-cento)."],
  hotel: ["L'hotel", "Ospiti, camere, prenotazioni. Prima c'è [un registro da dividere in tabelle](#registro). Poi quattro scelte da difendere: [un elenco in una colonna](#lista-in-colonna), [un codice che dice tutto](#codice-parlante), [un cognome copiato](#cognome-copiato), [un indice che nessuno usa](#indice-in-prova)."],
};
function Places() {
  const [on, setOn] = useState("biblioteca");
  return (
    <>
      <Scene h={(w) => (w < 740 ? 470 : 306)} label={`Una biblioteca, con gli scaffali e il banco dei prestiti, e la reception di un hotel. In evidenza: ${PLACE[on][0]}`}>
        {(w, _, H) => {
          const s = w < 740, G1 = s ? 222 : H - 24, G2 = H - 24, k = s ? 0.86 : 1, lx = (f) => (s ? w * f : w * 0.5 * f), hx = (f) => (s ? w * f : w * (0.5 + 0.5 * f)), hit = (x, y, ww, h, id) => <rect x={x} y={y} width={ww} height={h} fill="#fff" fillOpacity={0} style={{ cursor: "pointer" }} onClick={() => setOn(id)} />, dim = (id) => (on === id ? 1 : 0.42);
          return (
            <>
              {s && <Ground w={w} H={G1 + 24} y={G1} />}<Ground w={w} H={H} y={G2} />
              {on === "biblioteca" ? <Glow x={lx(0.5)} y={G1 - 100} r={s ? 190 : 230} color={C.client} opacity={0.34} /> : <Glow x={hx(0.5)} y={G2 - 100} r={s ? 190 : 230} color={C.cache} opacity={0.3} />}
              <g opacity={dim("biblioteca")}>
                <Bookcase x={lx(0.2)} y={G1} w={s ? 112 : 138} h={s ? 190 : 226} seed={3} /><Person x={lx(0.6)} y={G1 - 30} h={118 * k} half long hair="#b9bfc8" shirt="#7a4a9e" armL={20} armR={36} /><Counter x={lx(0.63)} y={G1} w={s ? 150 : 176} h={70} /><Pile x={lx(0.63) + 46} y={G1 - 74} n={4} seed={5} /><Pile x={lx(0.63) - 58} y={G1 - 74} n={2} w={34} seed={9} />
              </g>
              <g opacity={dim("hotel")}>
                <Person x={hx(0.12)} y={G2} h={138 * k} long hair="#6b3d1f" shirt="#c2577a" armR={24} /><Suitcase x={hx(0.12) + 44 * k} y={G2} w={32 * k} /><g transform={s ? `translate(${hx(0.52)} ${G2}) scale(.8) translate(${-hx(0.52)} ${-G2})` : undefined}><Reception x={hx(0.52)} y={G2} w={s ? 180 : 176} /></g><RoomDoor x={s ? hx(0.87) : Math.min(hx(0.9), w - 46)} y={G2} h={s ? 118 : 138} n={204} />
              </g>
              {hit(0, 0, s ? w : w / 2, s ? G1 + 20 : H, "biblioteca")}{hit(s ? 0 : w / 2, s ? G1 + 20 : 0, s ? w : w / 2, H, "hotel")}
            </>
          );
        }}
      </Scene>
      <div className="controls" style={{ margin: "14px 0" }} role="group" aria-label="Quale posto guardare">{Object.entries(PLACE).map(([id, [name]]) => <button key={id} className="btn" aria-pressed={on === id} onClick={() => setOn(id)}>{name}</button>)}</div>
      <p style={{ minHeight: "4.9em", margin: 0 }} aria-live="polite"><Inline text={PLACE[on][1]} /></p>
    </>
  );
}

// ---- un figlio, due genitori ------------------------------------------------------------------------------------------------------------------
const KIN = {
  madre: ["Sotto la madre", "Un genitore solo, come vuole l'albero. Ma se chiedi i figli di Paolo la risposta è: nessuno."],
  copia: ["Copiato due volte", "Adesso lo trovano tutti e due. Poi Luca trasloca, qualcuno corregge una scheda sola, e il database ha **due indirizzi** per la stessa persona."],
  fili: ["Con i fili", "Una scheda sola, e un filo per ogni genitore. Si può fare, ma non è più un albero."],
};
function Kin() {
  const [how, setHow] = useState("madre");
  return (
    <>
      <Toggle label="Come salvi Luca" value={how} onChange={setHow} options={Object.entries(KIN).map(([id, [t]]) => [id, t])} />
      <Scene h={(w) => (w < 560 ? 250 : 236)} label={`Una bacheca con le schede di Marta, Paolo e del figlio Luca. ${KIN[how][0]}`}>
        {(w, n, H) => {
          const M = [w * (n ? 0.26 : 0.28), 58], P = [w * (n ? 0.74 : 0.72), 58], cy = H - 62, one = how === "fili" ? [w / 2, cy] : [M[0], cy], W = n ? 118 : 150, link = (a, b) => (how === "fili" ? <Cord a={[a[0], a[1] + 18]} b={[b[0], b[1] - 18]} color={C.cache} on /> : <path d={`M${a[0]} ${a[1] + 22}V${b[1] - 24}`} stroke={C.client} strokeWidth={4} />);
          return (
            <>
              <Board w={w} h={H} />
              {link(M, one)}{how === "copia" && link(P, [P[0], cy])}{how === "fili" && link(P, one)}
              <Slip x={M[0]} y={M[1]} w={W} h={44} title="Marta Conti" sub="la madre" color={C.client} /><Slip x={P[0]} y={P[1]} w={W} h={44} title="Paolo Riva" sub="il padre" color={C.client} />
              <Slip x={one[0]} y={one[1]} w={W} h={44} title="Luca" sub="via Roma 3" color={C.cache} on={how === "fili"} />{how === "copia" && <Slip x={P[0]} y={cy} w={W} h={44} title="Luca" sub="via Po 8" color={C.bad} on />}
              {how === "madre" && <g><rect x={P[0] - W / 2} y={cy - 22} width={W} height={44} rx={3} fill="none" stroke="#d9a56c" strokeWidth={2} strokeDasharray="6 6" /><text x={P[0]} y={cy + 6} textAnchor="middle" fontSize={15} fontWeight={600} fill="#e7c39a">nessuno</text></g>}
            </>
          );
        }}
      </Scene>
      <p style={{ margin: "14px 0 0", minHeight: "3.3em" }} aria-live="polite"><Inline text={KIN[how][1]} /></p>
    </>
  );
}

// ---- l'officina ---------------------------------------------------------------------------------------------------------------------------
const Garage = () => (
  <Scene h={(w) => (w < 740 ? 520 : 320)} label="Un'officina. Marta Conti ha due macchine, una Panda e una Yaris. La Golf di Paolo Riva è sul ponte, con il meccanico sotto. Al muro c'è il listino: freni 180, olio 60, gomme 320.">
    {(w, n, H) => {
      const s = w < 740, G = H - 26, g1 = s ? 236 : G, cw = s ? 98 : w < 820 ? 108 : 122;
      return (
        <>
          {s && <Ground w={w} H={284} y={g1} />}<Ground w={w} H={H} y={G} />
          <Person x={s ? 34 : w * 0.055} y={g1} h={s ? 116 : 140} long hair="#2f2019" shirt="#2f8f6b" /><Label x={s ? 40 : w * 0.055} y={g1 + 19}>Marta</Label>
          <Car x={s ? 126 : w * 0.19} y={g1} w={cw} color="#c0392b" plate="GA123BC" /><Label x={s ? 126 : w * 0.19} y={g1 + 19}>Panda</Label>
          <Car x={s ? 238 : w * 0.345} y={g1} w={cw} color="#3f7fbf" plate="FX900LL" /><Label x={s ? 238 : w * 0.345} y={g1 + 19}>Yaris</Label>
          <Lift x={s ? w * 0.36 : w * 0.6} y={G} w={s ? 164 : 184} h={s ? 196 : 236} up={s ? 88 : 116}><Car x={s ? w * 0.36 : w * 0.6} y={G} w={s ? 104 : 122} color="#7a8796" plate="EB555KK" /></Lift>
          <Person x={s ? w * 0.36 : w * 0.6} y={G} h={s ? 78 : 104} shirt="#d97706" pants="#27405e" armL={150} armR={150} hair="#4a2f1d" /><Label x={s ? w * 0.36 : w * 0.6} y={G + 19}>la Golf, sul ponte</Label>
          <Person x={s ? w * 0.86 : w * 0.78} y={G} h={s ? 112 : 140} shirt="#5b6bb5" hair="#8a8f98" /><Label x={s ? w * 0.86 : w * 0.78} y={G + 19}>Paolo</Label>
          <PriceBoard x={s ? w * 0.5 : Math.min(w * 0.92, w - 72)} y={s ? 8 : 26} w={s ? 150 : 128} title="LISTINO" rows={[["freni", "180"], ["olio", "60"], ["gomme", "320"]]} />
        </>
      );
    }}
  </Scene>
);

// ---- le camere in una colonna, o una riga per camera ---------------------------------------------------------------------------------------
const LISTS = [[1, "Rossi", "12, 207"], [2, "Huber", "112"], [3, "Bianchi", "120, 7"], [4, "Moser", "12"]];
const LIST = database({ guest: ["guest_id int primary key, lname text, rooms text", LISTS] });
const ROWS = database({ guest: ["guest_id int primary key, lname text", LISTS.map((r) => r.slice(0, 2))], booking: ["guest_id int references guest, room_no int, primary key (guest_id, room_no)", LISTS.flatMap(([g, , l]) => l.split(", ").map((x) => [g, +x]))] });
export const seek = (no) => { const a = run(LIST, `SELECT lname FROM guest WHERE rooms LIKE '%${no}%'`), b = run(ROWS, `SELECT g.lname FROM booking b INNER JOIN guest g ON g.guest_id = b.guest_id WHERE b.room_no = ${no}`); return [a.results[0].rows.map((r) => r[0]), b.results[0].rows.map((r) => r[0])]; };
function Lists() {
  const [no, setNo] = useState(12), [found, right] = seek(no), hit = LISTS.map((r, i) => [r[1], i]).filter(([l]) => found.includes(l)).map(([, i]) => i), wrong = hit.filter((i) => !right.includes(LISTS[i][1]));
  return (
    <>
      <Toggle label="La camera cercata" value={no} onChange={setNo} options={[[12, "12"], [7, "7"], [112, "112"]]} />
      <div className="tables">
        <div><p className="label"><Inline text={`\`WHERE rooms LIKE '%${no}%'\``} /></p><Paper name="guest" tone={INK.guest} cols={[{ name: "guest_id", key: "pk" }, { name: "lname" }, { name: "rooms" }]} rows={LISTS} bad={wrong} marks={{ on: new Set(hit.filter((i) => !wrong.includes(i))), off: new Set(LISTS.map((_, i) => i).filter((i) => !hit.includes(i))) }} /></div>
        <div><p className="label"><Inline text={`\`WHERE room_no = ${no}\``} /></p><Paper name="booking" tone={INK.booking} cols={[{ name: "guest_id", key: "fk" }, { name: "room_no", key: "fk" }]} rows={ROWS.booking.rows} marks={{ on: new Set(ROWS.booking.rows.map((r, i) => [r[1], i]).filter(([r]) => r === no).map(([, i]) => i)), off: new Set(ROWS.booking.rows.map((r, i) => [r[1], i]).filter(([r]) => r !== no).map(([, i]) => i)) }} /></div>
      </div>
      <Stats items={[[`${found.length}`, `ospiti trovati nell'elenco${wrong.length ? `, ${wrong.length} per sbaglio` : ""}`, wrong.length ? C.bad : C.ok], [`${right.length}`, "trovati con una riga per camera", C.ok]]} />
    </>
  );
}

// ---- il codice che cambia, e la fattura che resta indietro -----------------------------------------------------------------------------------
const MOVE = { niente: ["Niente", "204", "20260312", "BIANCHI"], data: ["Arriva il 13", "204", "20260313", "BIANCHI"], camera: ["Passa alla 207", "207", "20260312", "BIANCHI"], nome: ["Prende un altro cognome", "204", "20260312", "FERRI"] };
export const codeOf = (m) => MOVE[m].slice(1).join("-");
function Speaking() {
  const [key, setKey] = useState("codice"), [m, setM] = useState("data"), old = MOVE.niente, now = MOVE[m], same = key === "numero" || m === "niente", tint = ["#c4b1fd", "#fbbf5a", "#7cb8ff"], parts = (l) => l.slice(1).flatMap((v, i) => [...(i ? [["-"]] : []), [v, v !== old[i + 1] ? "#fca5a5" : tint[i]]]);
  return (
    <>
      <Toggle label="La chiave primaria di booking" value={key} onChange={setKey} options={[["codice", "Il codice"], ["numero", "Un numero inventato"]]} />
      <Toggle label="La signora cambia idea" value={m} onChange={setM} options={Object.entries(MOVE).map(([id, [t]]) => [id, t])} />
      <Scene h={(w) => (w < 700 ? 356 : 236)} label={same ? "La fattura punta ancora alla prenotazione giusta" : "La fattura punta a un codice che non esiste più"}>
        {(w) => {
          const s = w < 700, cw = s ? w - 16 : w * 0.42, ax = s ? w / 2 : w * 0.235, bx = s ? w / 2 : w * 0.765, by = s ? 270 : 118, box = (x, y, t, sub, tone) => <g><rect x={x - cw / 2 + 3} y={y - 62} width={cw} height={132} rx={5} fill="#000" opacity={0.45} /><rect x={x - cw / 2} y={y - 66} width={cw} height={132} rx={5} fill="url(#o-paper)" /><rect x={x - cw / 2} y={y - 66} width={cw} height={5} fill={tone} /><text x={x - cw / 2 + 14} y={y - 40} fontSize={15} fontWeight={700} fill="#1b2028">{t}</text><text x={x - cw / 2 + 14} y={y + 50} fontSize={14} fill="#4a4636">{sub}</text></g>;
          const label = (x, y, l) => (key === "codice" ? <Code x={x} y={y} parts={l} size={s ? 14 : 15} /> : <Tag x={x} y={y} text="1" color={INK.booking} />);
          return (
            <>
              {box(ax, s ? 76 : 118, "La prenotazione", key === "codice" ? "la chiave è il codice" : `booking_id = 1, codice ${codeOf(m)}`, INK.booking)}{label(ax, s ? 78 : 118, parts(now))}
              {box(bx, by, "La fattura", key === "codice" ? "per la prenotazione con questo codice" : "per la prenotazione 1", "#cbd5e1")}{label(bx, by, old.slice(1).flatMap((v, i) => [...(i ? [["-"]] : []), [v, tint[i]]]))}
              <Glow x={w / 2} y={s ? 174 : 118} r={44} color={same ? C.ok : C.bad} opacity={0.8} />{same ? <Check x={w / 2} y={s ? 174 : 118} r={12} /> : <Cross x={w / 2} y={s ? 174 : 118} r={12} />}
            </>
          );
        }}
      </Scene>
      <p style={{ margin: "14px 0 0", minHeight: "3.3em" }} aria-live="polite"><Inline text={key === "numero" ? (m === "niente" ? "Il numero 1 non dice niente a nessuno, e va bene così." : "Il codice cambia, il numero 1 no. La fattura trova ancora la sua prenotazione.") : m === "niente" ? "Finché nessuno tocca niente, i due codici coincidono." : "Il codice della prenotazione è cambiato, quello sulla fattura no. Per il database la fattura parla di una prenotazione che non esiste."} /></p>
    </>
  );
}

// ---- la copia deve seguire, o restare ferma? ---------------------------------------------------------------------------------------------------
const FOLLOW = {
  prezzo: { t: ["La 204 costa 120 a notte. A marzo la signora ha pagato 240, per due notti.", "Da oggi la 204 costa **150**. Si cambia una riga in `room`.", "Che cosa ha pagato a marzo? Sempre **240**. Se `paid` fosse cambiato, avresti perso un fatto successo davvero."], left: ["room", [{ name: "room_id", key: "pk" }, { name: "room_no" }, { name: "price" }]], right: ["booking", [{ name: "booking_id", key: "pk" }, { name: "room_id", key: "fk" }, { name: "paid" }]] },
  cognome: { t: ["La signora Bianchi ha tre prenotazioni. Il suo cognome è scritto in `guest`, e altre tre volte in `booking`.", "Adesso si chiama **Ferri**. Lo correggono in `guest`.", "Un programma aggiorna anche `booking`, e si dimentica la prenotazione di giugno. **Come si chiama l'ospite 3?** Il database dà due risposte."], left: ["guest", [{ name: "guest_id", key: "pk" }, { name: "fname" }, { name: "lname" }]], right: ["booking", [{ name: "booking_id", key: "pk" }, { name: "guest_id", key: "fk" }, { name: "guest_lname" }]] },
};
export const follow = (what, i) => (what === "prezzo" ? { left: [[2, 204, i ? 150 : 120]], right: [[1, 2, 240]] } : { left: [[3, "Sofia", i ? "Ferri" : "Bianchi"]], right: [[1, 3, i > 1 ? "Ferri" : "Bianchi"], [3, 3, i > 1 ? "Ferri" : "Bianchi"], [5, 3, "Bianchi"]] });
function Follow() {
  const [what, setWhat] = useState("cognome"), x = FOLLOW[what];
  return (
    <>
      <Toggle label="Che cosa cambia" value={what} onChange={setWhat} options={[["prezzo", "Il prezzo della camera", "accanto c'è paid"], ["cognome", "Il cognome dell'ospite", "accanto c'è guest_lname"]]} />
      <Story frames={x.t} reset={what} ms={500}>
        {(t, i) => {
          const k = Math.floor(t + 0.5), v = follow(what, k), bad = what === "cognome", col = 2, L = new Map(k ? [[`0.${col}`, "#6ee7b7"]] : []), R = new Map(k > 1 ? v.right.map((r, j) => [`${j}.${col}`, bad ? (r[col] === "Ferri" ? "#6ee7b7" : "#fca5a5") : "#6ee7b7"]) : k === 1 && bad ? v.right.map((_, j) => [`${j}.${col}`, "#fca5a5"]) : []);
          return <div className="tables" style={{ minHeight: 130 }}><Paper name={x.left[0]} tone={INK[x.left[0]]} cols={x.left[1]} rows={v.left} marks={{ cells: L }} /><Paper name={x.right[0]} tone={INK[x.right[0]]} cols={x.right[1]} rows={v.right} marks={{ cells: R }} /></div>;
        }}
      </Story>
    </>
  );
}

// ---- da quando conviene l'indice ----------------------------------------------------------------------------------------------------------------------
// Misure vere: PostgreSQL 19, si cerca una prenotazione sola. [righe della tabella, pagine, costo di tutta la tabella, costo con l'indice]
const MEASURED = [[200, 3, 5.5, 8.16], [300, 4, 7.75, 8.17], [400, 5, 10, 8.29], [1000, 13, 25.5, 8.29], [5000, 62, 124.5, 8.3], [10000, 124, 249, 8.3], [100000, 1235, 2485, 8.31]];
export const choose = (i) => (MEASURED[i][3] < MEASURED[i][2] ? 1 : 0);
const short = (x) => num(x, x < 100 && x % 1 ? 1 : 0);
function Growing() {
  const [i, setI] = useState(0), [rows, pages, full, index] = MEASURED[i], pick = choose(i), each = pages > 200 ? 10 : 1, n = Math.round(pages / each), rowsOf = (cols) => Math.ceil(n / cols);
  return (
    <>
      <Slider label="Prenotazioni nella tabella" min={0} max={MEASURED.length - 1} step={1} value={i} onChange={setI} show={num(rows)} />
      <Scene h={(w) => (w < 800 ? 478 : 270)} label={`Con ${num(rows)} prenotazioni la tabella sta in ${num(pages)} pagine, e l'ottimizzatore sceglie ${pick ? "l'indice" : "di leggerla tutta"}`}>
        {(w, _, H) => {
          const s = w < 800, cols = w < 380 ? 16 : 24, pitch = s ? Math.min(27, (w - 40) / cols) : 19, wx = s ? (w - cols * pitch) / 2 : w - cols * 19 - 26, wy = s ? 302 : 112, goal = Math.min(n - 2, Math.floor(rowsOf(cols) / 2) * cols + (s ? 4 : 6)), at = [wx + (goal % cols) * pitch + pitch / 2, wy + Math.floor(goal / cols) * pitch], cx = wx + (s ? 34 : 40), cy = wy - (s ? 42 : 58);
          return (
            <>
              <Signpost x={s ? w / 2 : w * 0.19} y={s ? 222 : H - 18} h={s ? 206 : 226} w={s ? 226 : 232} pick={pick} signs={[{ name: "tutta la tabella", cost: `costo ${short(full)}` }, { name: "con l'indice", cost: `costo ${short(index)}` }]} />
              <Tiles x={wx} y={wy} cols={cols} n={n} pitch={pitch} lit={(k) => (pick ? k === goal : true)} color={pick ? C.ok : C.cache} />
              {pick === 1 && <><path d={at[0] < cx + 32 ? `M${at[0]} ${cy + 18}V${at[1] - 5}` : `M${cx + 34} ${cy}C${cx + 34 + (at[0] - cx - 34) * 0.7} ${cy} ${at[0]} ${cy} ${at[0]} ${at[1] - 5}`} fill="none" stroke={C.ok} strokeWidth={2.4} /><path d={`M${at[0] - 5} ${at[1] - 10}l5 8 5 -8`} fill="none" stroke={C.ok} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></>}
              <g opacity={pick ? 1 : 0.4}><rect x={cx - 32} y={cy - 17} width={66} height={36} rx={3} fill="#000" opacity={0.45} /><rect x={cx - 34} y={cy - 20} width={66} height={36} rx={3} fill="url(#o-paper)" stroke={pick ? C.ok : "#4b4636"} strokeWidth={pick ? 2.4 : 1.2} /><text x={cx - 1} y={cy + 3} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1b2028">indice</text></g>
              <Label x={wx + cols * pitch} y={cy + 3} anchor="end">{`${num(pages)} pagine${each > 1 ? ", dieci per quadratino" : ""}`}</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[num(pages), "pagine da leggere in fila, senza indice", pick ? undefined : C.cache], ["2", "salti, passando dall'indice", pick ? C.ok : undefined]]} />
    </>
  );
}

export const SCENES = { posti: Places, famiglia: Kin, officina: Garage, dodici: Lists, codice: Speaking, segue: Follow, pagine: Growing };
export const CHECKS = [
  { name: "uno su cento, sparsi: le pagine scritte nella soluzione", got: () => opened("sparsi", 240), want: 153 },
  { name: "gli stessi 240, di fila", got: () => opened("fila", 240), want: 3 },
  { name: "cinque su cento, sparsi: ne restano chiuse tre", got: () => 240 - opened("sparsi", 1200), want: 3 },
  { name: "nel gemello se ne aprono un po' meno di cento", got: () => opened("sparsi", 120, 50), want: 97 },
  { name: "con LIKE '%12%' escono tutti e quattro", got: () => seek(12)[0].length, want: 4 },
  { name: "con una riga per camera ne escono due", got: () => seek(12)[1], want: ["Rossi", "Moser"] },
  { name: "l'indice conviene da 400 prenotazioni in su", got: () => MEASURED.map((_, i) => choose(i)), want: [0, 0, 1, 1, 1, 1, 1] },
  { name: "con l'indice il costo resta quasi uguale", got: () => MEASURED.at(-1)[3] - MEASURED[0][3] < 0.2, want: true },
];
