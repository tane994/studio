// «The Relational Model», prima metà: dai fili ai numeri, la chiave primaria, la chiave esterna e il join
import { useState } from "react";
import { C, Hint, Stats, Stepper, Story, Toggle, clamp, ease, lerp, useStepper } from "base";
import { Label, Scene } from "kit";
import { Bubble, Check, Cord, Counter, Defs, Dispenser, INK, Person, Sheet, Tag, lay, mono } from "./draw.jsx";
import { ACCOUNT, CUSTOMER, PRODUCT, TXN, accountsOf, joined, only, txnsOf } from "./bank.js";

// ---- dai fili ai numeri ------------------------------------------------------------------------------------------------------
const CUT = [
  "Le schede di prima: due clienti, cinque conti, e i fili che dicono di chi è ogni conto.",
  "Ogni cliente riceve un **numero**, e il numero si scrive sulla sua scheda. George è 1, Sue è 2.",
  "Lo stesso numero si scrive **anche sulle schede dei conti**. Adesso ogni conto dice da solo di chi è.",
  "I fili non servono più. Via tutti.",
  "Le schede dello stesso tipo hanno le stesse voci, quindi si possono mettere in fila. Ogni scheda diventa una **riga**, ogni voce una **colonna**. Sono due tabelle.",
];
function Strip({ at, r, x, y, h, tilt, show, color, opacity }) {
  return (
    <g transform={`rotate(${tilt} ${x + at.w / 2} ${y + h / 2})`} opacity={opacity}>
      <rect x={x + 2.5} y={y + 4} width={at.w} height={h} rx={2} fill="#000" opacity={0.45} /><rect x={x} y={y} width={at.w} height={h} rx={2} fill="url(#d-paper)" stroke="#8f8873" strokeWidth={0.7} /><rect x={x} y={y} width={5} height={h} fill={color} />
      {at.rows[r].map((v, c) => <text key={c} x={x + at.X[c] - at.x + at.pad + (c ? 0 : 4)} y={y + h / 2 + 4.7} fontSize={13} fill="#151b23" opacity={show(c)} style={mono}>{v}</text>)}
    </g>
  );
}
function CutCords() {
  return (
    <Story frames={CUT} ms={1500}>
      {(t, i) => (
        <Scene h={(w) => (w < 720 ? 474 : 350)} label="Le schede dei clienti e dei conti: i fili vengono sostituiti da numeri, poi le schede diventano righe di due tabelle">
          {(w) => {
            const s = w < 720, cus = lay({ ...CUSTOMER, x: s ? (w - 230) / 2 : w * 0.09, y: s ? 14 : 92, bare: s, pad: s ? 12 : 8 }), acc = lay({ ...ACCOUNT, x: s ? (w - 306) / 2 : w * 0.91 - 381, y: s ? 262 : 88, bare: s, pad: s ? 5 : 8 });
            const p = ease(clamp(t - 3)), done = clamp((p - 0.72) / 0.28), cut = clamp(t - 2), h = lerp(32, 23, p);
            const spot = (at, r, gap, y0, dx) => [lerp(at.x + dx * (r % 2 ? 1 : -1), at.x, p), lerp(y0 + r * gap, at.rowY(r), p)], cusAt = (r) => spot(cus, r, s ? 48 : 96, s ? 22 : 96, s ? 6 : 10), accAt = (r) => spot(acc, r, s ? 46 : 60, s ? 206 : 22, s ? 7 : 14), tilt = (r) => [-1.6, 1.3, -0.9, 1.7, -1.4][r] * (1 - p);
            const num = clamp(t * 1.4), copy = clamp(t - 1), owner = (r) => (ACCOUNT.rows[r][2] === "1" ? 0 : 1);
            return (
              <>
                {cut < 1 && ACCOUNT.rows.map((_, r) => { const [cx, cy] = cusAt(owner(r)), [ax, ay] = accAt(r), a = s ? [cx + 24 + 10 * r, cy + 30] : [cx + cus.w, cy + 16], b = s ? [ax + 30 + 34 * r, ay + 2] : [ax, ay + 16]; return <Cord key={r} a={a} b={b} sag={14 + 150 * cut} side={s ? -16 : 0} color={INK.customer} opacity={1 - cut} />; })}
                {done < 1 && <>{CUSTOMER.rows.map((_, r) => { const [x, y] = cusAt(r); return <Strip key={r} at={cus} r={r} x={x} y={y} h={h} tilt={tilt(r)} color={INK.customer} opacity={1 - done} show={(c) => (c ? 1 : i > 1 ? clamp(copy * 5) : 0)} />; })}{ACCOUNT.rows.map((_, r) => { const [x, y] = accAt(r); return <Strip key={r} at={acc} r={r} x={x} y={y} h={h} tilt={tilt(r)} color={INK.account} opacity={1 - done} show={(c) => (c === 2 ? (copy >= 0.98 ? 1 : 0) : 1)} />; })}</>}
                {done > 0 && <><Sheet at={cus} color={INK.customer} opacity={done} /><Sheet at={acc} color={INK.account} opacity={done} /></>}
                {i === 1 && num > 0 && CUSTOMER.rows.map((c, r) => { const [x, y] = cusAt(r); return <Tag key={r} x={x + 22} y={y + 16} text={c[0]} color={INK.customer} opacity={num} />; })}
                {i >= 2 && i < 4 && ACCOUNT.rows.map((a, r) => { const [cx, cy] = cusAt(owner(r)), [ax, ay] = accAt(r), turn = owner(r) ? r - 2 : r, f = ease(clamp(copy * 2 - turn * 0.5)); return (f > 0 || !turn) && <Tag key={r} x={lerp(cx + 22, ax + acc.X[2] - acc.x + 18, f)} y={lerp(cy + 16, ay + 16, f)} text={a[2]} color={INK.customer} />; })}
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- figura 1-3: le quattro tabelle ---------------------------------------------------------------------------------------------------
// Le quattro tabelle al loro posto: serve a questa figura e alla ricerca a mano
export const four = (w) => {
  const s = w < 760;
  if (s) { const x = (n) => Math.max(4, (w - n) / 2 - 4), c = lay({ ...CUSTOMER, y: 6, bare: true, pad: 9, x: 4 }), a = lay({ ...ACCOUNT, y: 118, bare: true, pad: 5, x: x(306) }), p = lay({ ...PRODUCT, y: 300, bare: true, pad: 7, x: 4 }), t = lay({ ...only(TXN, ["txn_id", "account_id", "amount", "date"]), y: 460, bare: true, pad: 5, x: x(296) }); return { s, c, a, p, t, H: t.end + 10, link: { acc: 1, cust: 2, prod: 1 } }; }
  const x0 = (w - 739) / 2, c = lay({ ...CUSTOMER, x: x0, y: 12 }), p = lay({ ...PRODUCT, x: x0, y: 150, w: 241 }), a = lay({ ...ACCOUNT, x: x0 + 281, y: 12 }), t = lay({ ...TXN, x: x0 + 281, y: 206 });
  return { s, c, a, p, t, H: t.end + 14, link: { acc: 2, cust: 2, prod: 1 } };
};
const PICKS = { c1: "George Blake", c2: "Sue Smith", a105: "il conto 105", pCHK: "il prodotto CHK" };
// Le righe che hanno a che fare con quella scelta: solo confronti fra valori
export const related = (id) => {
  const k = id[0], v = id.slice(1), accs = k === "c" ? accountsOf(v) : k === "a" ? ACCOUNT.rows.filter((r) => r[0] === v) : ACCOUNT.rows.filter((r) => r[1] === v), a = accs.map((r) => r[0]);
  return { a, c: k === "c" ? [v] : k === "a" ? accs.map((r) => r[2]) : [], p: k === "p" ? [v] : k === "a" ? accs.map((r) => r[1]) : [], t: k === "p" ? [] : a.flatMap((x) => txnsOf(x).map((r) => r[0])) };
};
function Four() {
  const [id, setId] = useState("c1"), r = related(id), k = id[0];
  return (
    <>
      <Toggle label="Parti da" value={id} onChange={setId} options={Object.entries(PICKS)} />
      <Scene h={(w) => four(w).H} label={`Le quattro tabelle della banca, con accese le righe che riguardano ${PICKS[id]}`}>
        {(w) => {
          const { c, a, p, t, link } = four(w), has = (list, rows) => (i) => list.includes(rows[i][0]);
          const C1 = has(r.c, CUSTOMER.rows), A1 = has(r.a, ACCOUNT.rows), P1 = has(r.p, PRODUCT.rows), T1 = has(r.t, TXN.rows);
          return (
            <>
              <Sheet at={c} color={INK.customer} row={(i) => C1(i) && INK.customer} cell={(i, j) => C1(i) && j === 0 && INK.customer} off={(i) => k !== "p" && !C1(i)} choose={(i) => setId(`c${CUSTOMER.rows[i][0]}`)} />
              <Sheet at={p} color={INK.product} row={(i) => P1(i) && INK.product} cell={(i, j) => P1(i) && j === 0 && INK.product} off={(i) => k !== "c" && !P1(i)} choose={(i) => setId(`p${PRODUCT.rows[i][0]}`)} />
              <Sheet at={a} color={INK.account} row={(i) => A1(i) && INK.account} cell={(i, j) => A1(i) && (j === 2 && k !== "p" ? INK.customer : j === 1 && k !== "c" ? INK.product : j === 0 && k !== "p" ? INK.account : null)} off={(i) => !A1(i)} choose={(i) => setId(`a${ACCOUNT.rows[i][0]}`)} />
              <Sheet at={t} color={INK.transaction} row={(i) => T1(i) && INK.transaction} cell={(i, j) => T1(i) && j === link.acc && INK.account} off={(i) => k !== "p" && !T1(i)} />
            </>
          );
        }}
      </Scene>
      <Hint>Segui i colori: un valore acceso dello stesso colore è lo stesso valore, scritto in due tabelle. Puoi toccare anche le righe.</Hint>
    </>
  );
}

// ---- allo sportello: due George Blake -----------------------------------------------------------------------------------------------------
const CLIENTS = { ...CUSTOMER, rows: [...CUSTOMER.rows, ["3", "George", "Blake"]] };
export const find = (by) => CLIENTS.rows.map((r, i) => i).filter((i) => (by === "nome" ? CLIENTS.rows[i][1] === "George" && CLIENTS.rows[i][2] === "Blake" : CLIENTS.rows[i][0] === "3"));
function Desk() {
  const [by, setBy] = useState("nome"), hit = find(by), name = by === "nome";
  return (
    <>
      <Toggle label="L'impiegata cerca" value={by} onChange={setBy} options={[["nome", "Per nome e cognome"], ["numero", "Per numero cliente"]]} />
      <Scene h={(w) => (w < 700 ? 396 : 318)} label="Due clienti con lo stesso nome allo sportello, e la tabella dei clienti">
        {(w, n, H) => {
          const s = w < 700, G = s ? 222 : H - 30, a = s ? 48 : w * 0.085, b = s ? 122 : w * 0.195, d = s ? w - 74 : w * 0.37, ph = s ? 124 : 158, at = lay({ ...CLIENTS, x: s ? 10 : w * 0.53, y: s ? 252 : 76, bare: s, pad: s ? 9 : 8 }), color = name ? C.bad : C.ok, dx = s ? w - 42 : w * 0.915;
          return (
            <>
              <rect x={0} y={G} width={w} height={(s ? 14 : H - G)} fill="url(#k-floor)" /><line x1={0} x2={w} y1={G} y2={G} stroke="#ffffff14" />
              <Person x={d} y={G - (s ? 22 : 26)} h={ph} shirt="#7c5cc4" hair="#7a3b1d" long />
              <Counter x={d} y={G} w={s ? 122 : 178} h={s ? 74 : 92} />
              <Person x={a} y={G} h={ph} shirt={C.client} hair="#4a2f1d" /><Person x={b} y={G} h={ph} shirt="#3d8b6d" hair="#b9c0c9" skin="#dba77f" />
              {name ? <><Bubble x={a + 4} y={G - ph - 4} lines={s ? "George Blake" : "Sono George Blake"} gap={s ? -36 : -40} size={s ? 13 : 14} /><Bubble x={b + (s ? 8 : 18)} y={G - ph + (s ? -40 : 8)} lines="Anch'io" gap={s ? -22 : 10} size={s ? 13 : 14} /></> : <Bubble x={b + 6} y={G - ph - 4} lines={s ? "Il cliente 3" : "Sono il cliente 3"} gap={s ? -70 : -60} size={s ? 13 : 14} />}
              <Bubble x={d + 6} y={G - ph - (s ? 24 : 28)} lines={name ? "Quale dei due?" : "Eccola"} side={s ? -1 : 1} gap={s ? -44 : -30} size={s ? 13 : 14} color={name ? "#ffd7d2" : "#cdf5e2"} />
              <Sheet at={at} color={INK.customer} row={(r) => hit.includes(r) && color} cell={(r, c) => hit.includes(r) && (name ? c > 0 : c === 0) && color} off={(r) => !hit.includes(r)} />
              <Label x={at.x + at.w / 2} y={at.end + 22} bold color={name ? "#fca5a5" : "#6ee7b7"}>{name ? "due righe: non basta" : "una riga, quella giusta"}</Label>
              <Dispenser x={dx} y={s ? H - 34 : G} h={s ? 116 : 150} next="4" /><Label x={dx} y={s ? H - 12 : G + 20}>il prossimo</Label>
            </>
          );
        }}
      </Scene>
      <Hint>Il distributore a destra è il server di database: a ogni nuovo cliente dà un numero mai usato.</Hint>
    </>
  );
}

// ---- dal conto al cliente e al prodotto ------------------------------------------------------------------------------------------------------
const RESULT = [{ name: "account_id" }, { name: "product" }, { name: "fname" }, { name: "lname" }, { name: "balance" }];
function Follow() {
  const [id, setId] = useState("103"), s = useStepper(2, { ms: 1500 }), all = id === "tutti", row = all ? null : ACCOUNT.rows.findIndex((r) => r[0] === id), t = all ? 2 : s.t;
  const a = row === null ? null : ACCOUNT.rows[row], ci = a ? CUSTOMER.rows.findIndex((r) => r[0] === a[2]) : -1, pi = a ? PRODUCT.rows.findIndex((r) => r[0] === a[1]) : -1;
  return (
    <>
      <Toggle label="Il conto" value={id} onChange={(v) => { setId(v); if (v !== "tutti") s.restart(); }} options={[...ACCOUNT.rows.map((r) => [r[0], r[0]]), ["tutti", "Tutti e cinque"]]} />
      <Scene h={(w) => (w < 760 ? 648 : 424)} label="Dalla riga di un conto si arriva alla riga del cliente e a quella del prodotto, confrontando i valori">
        {(w) => {
          const n = w < 760, x0 = (w - 720) / 2, A = lay({ ...ACCOUNT, x: n ? (w - 306) / 2 : x0, y: n ? 6 : 12, bare: n, pad: n ? 5 : 8 }), K = lay({ ...CUSTOMER, x: n ? 6 : x0 + 470, y: n ? 186 : 12, bare: n, pad: n ? 9 : 8 }), P = lay({ ...PRODUCT, x: n ? w - 222 : x0 + 470, y: n ? 296 : 128, bare: n, pad: n ? 7 : 8, w: n ? 0 : 241 });
          const full = ACCOUNT.rows.map((r) => (all ? joined(r[0]) : r[0] === id ? joined(id).map((v, j) => ((j === 1 && t < 2) || ((j === 2 || j === 3) && t < 1) ? "" : v)) : ["", "", "", "", ""])), pickCols = n ? [0, 1, 3, 4] : [0, 1, 2, 3, 4], R = lay({ name: "il risultato", cols: pickCols.map((k) => RESULT[k]), rows: full.map((r) => pickCols.map((k) => r[k])), x: n ? (w - 324) / 2 : x0, y: n ? 458 : 240, pad: n ? 5 : 9, w: n ? 322 : 420 });
          const go = (from, to, f) => { const e = ease(clamp(f * 1.25)); return [lerp(from[0], to[0], e), lerp(from[1], to[1], e)]; };
          const m1 = a && go(A.cell(row, 2), K.cell(ci, 0), t), m2 = a && go(A.cell(row, 1), P.cell(pi, 0), t - 1);
          return (
            <>
              <Sheet at={A} color={INK.account} row={(r) => (all || r === row) && INK.account} cell={(r, c) => (all || r === row) && (c === 2 ? INK.customer : c === 1 ? INK.product : null)} off={(r) => !all && r !== row} />
              <Sheet at={K} color={INK.customer} row={(r) => (all || (r === ci && t >= 0.8)) && INK.customer} cell={(r, c) => (all || (r === ci && t >= 0.8)) && c === 0 && INK.customer} />
              <Sheet at={P} color={INK.product} row={(r) => (all || (r === pi && t >= 1.8)) && INK.product} cell={(r, c) => (all || (r === pi && t >= 1.8)) && c === 0 && INK.product} />
              <Sheet at={R} color="#cbd5e1" cell={(r, c) => { const k = pickCols[c]; return full[r][k] && (k === 1 ? "#c9b8fb" : k === 2 || k === 3 ? "#a9cffb" : null); }} />
              {a && t > 0 && t < 0.8 && <Tag x={m1[0]} y={m1[1]} text={a[2]} color={INK.customer} />}{a && t > 1 && t < 1.8 && <Tag x={m2[0]} y={m2[1]} text={a[1]} color={INK.product} />}
              {t >= 2 && <Check x={R.x + R.w - 16} y={R.top - 14} r={7} />}
            </>
          );
        }}
      </Scene>
      {!all && <Stepper s={s} />}
      <Stats items={[["cust_id", "porta al cliente", INK.customer], ["product_cd", "porta al prodotto", INK.product]]} />
    </>
  );
}

const W = (F) => () => <><Defs /><F /></>;
export const scenes = { tagliare: W(CutCords), quattro: W(Four), omonimi: W(Desk), segui: W(Follow) };
export const checks = [
  { name: "figura 1-3: George ha i conti 103 e 104, e tre movimenti", got: () => [related("c1").a, related("c1").t], want: [["103", "104"], ["978", "979", "980"]] },
  { name: "partendo dal prodotto CHK si accendono 103 e 105", got: () => related("pCHK").a, want: ["103", "105"] },
  { name: "ogni cust_id e product_cd di account esiste nella sua tabella", got: () => ACCOUNT.rows.every((a) => CUSTOMER.rows.some((c) => c[0] === a[2]) && PRODUCT.rows.some((p) => p[0] === a[1])), want: true },
  { name: "ogni account_id dei movimenti esiste in account", got: () => TXN.rows.every((t) => ACCOUNT.rows.some((a) => a[0] === t[2])), want: true },
  { name: "per nome due righe, per numero una", got: () => [find("nome").length, find("numero").length], want: [2, 1] },
  { name: "il conto 106 è il money market di Sue Smith, 500.00", got: () => joined("106"), want: ["106", "Money market", "Sue", "Smith", "500.00"] },
];

const P = "The Relational Model";
export const lessons = [
  {
    id: "tabelle", n: "5", part: P, title: "Via i fili, restano i numeri", subtitle: "L'idea di Codd, 1970", pages: "4–5",
    open: `È il 1970. I database funzionano, ma ogni programma deve conoscere la strada fra le schede. Un matematico che lavora in un laboratorio IBM di San José, in California, propone di buttare via la strada. Si chiama **E. F. Codd**, e la sua idea è semplice fino a sembrare ingenua: tutti i dati in **tabelle**, e nessun filo. Resta una domanda ovvia. Senza fili, come si fa a sapere di chi è un conto?`,
    blocks: [
      { type: "text", ref: "relational", title: "Il legame è un dato", body: `La risposta è scritta nel suo articolo, *A Relational Model of Data for Large Shared Data Banks*. Al posto dei **puntatori** si usa un dato ripetuto, *redundant data*: un valore che compare in tutte e due le tabelle. Chi vuole passare dall'una all'altra non segue niente. **Confronta due valori.**` },
      { type: "scene", id: "tagliare", title: "Dalle schede alle tabelle", intro: "Le stesse schede della pagina precedente. Vai avanti un passo alla volta." },
      { type: "text", title: "Colonne e righe", body: `La banca intera sono quattro tabelle, una per ogni cosa di cui si parla: \`customer\`, \`account\`, \`product\`, \`transaction\`.

In alto leggi le **colonne**. \`customer\` ne ha tre: il numero del cliente (\`cust_id\`), il nome (\`fname\`, *first name*) e il cognome (\`lname\`, *last name*). Di lato conti le **righe**: due, una per George e una per Sue.` },
      { type: "scene", id: "quattro", fig: "1-3", title: "Le quattro tabelle della banca", intro: "Scegli da dove partire. Si accende tutto quello che ha lo stesso valore." },
      { type: "text", title: "Quanto può essere grande", body: `Le colonne hanno un limite, diverso da server a server, ma così alto che di solito non ci si pensa: 1.024 per SQL Server, [1.600 per PostgreSQL](https://www.postgresql.org/docs/current/limits.html). Le righe un vero limite non ce l'hanno. Conta quanto spazio c'è sui dischi, e quanto diventa scomodo lavorare con una tabella enorme.` },
      { type: "today", body: `Vale la pena sapere come comincia quell'articolo. La prima frase dice che chi userà le grandi banche dati deve essere [protetto dal dover sapere come i dati sono organizzati nella macchina](https://cacm.acm.org/research/a-relational-model-of-data-for-large-shared-data-banks/). È la risposta ai fili della pagina precedente. Mezzo secolo dopo il modello relazionale è ancora quello che domina ([CMU e MIT, 2024](https://db.cs.cmu.edu/papers/2024/whatgoesaround-sigmodrec2024.pdf)).` },
      { type: "check", id: "c-fili", q: "Con i fili, un programma passava dal cliente ai suoi conti. Con le tabelle, che cosa collega George ai conti 103 e 104?", answer: 0, options: [
        ["Il numero 1, scritto nella sua riga e nelle righe dei due conti", "Nient'altro. Non c'è un collegamento conservato da qualche parte: basta confrontare i valori."],
        ["Un puntatore nascosto fra le due tabelle", "È quello che facevano i database a rete. Qui di nascosto non c'è niente: il legame è un dato, e lo puoi leggere."],
        ["Il fatto che le righe stiano vicine", "La posizione non conta. Puoi mescolare le righe di una tabella e il risultato non cambia."]] },
    ],
    recap: ["Nel 1970 Codd propone di tenere i dati in tabelle, senza puntatori.", "Due tabelle si collegano perché contengono lo stesso valore.", "Le colonne dicono che cosa si sa di una cosa, le righe quante cose ci sono."],
    words: [["Modello relazionale", "I dati sono tabelle, e i legami sono valori uguali."], ["Colonna", "Una voce, la stessa per tutte le righe."], ["Riga", "Tutti i valori che riguardano una cosa sola."], ["Puntatore", "Un collegamento da una scheda a un'altra, quello che le tabelle non hanno."]],
  },
  {
    id: "chiave", n: "6", part: P, title: "Un numero che nessun altro ha", subtitle: "Chiave primaria, naturale o surrogata", pages: "5",
    open: `Se a tenere insieme le tabelle sono i valori, quel valore deve indicare **una riga, e una sola**. Il nome sembra il candidato giusto: c'è già, e lo sanno tutti. Poi un lunedì mattina si presentano allo sportello due George Blake. Vediamo che cosa rende buona una chiave, e perché di solito la scelta migliore è un numero che non vuol dire niente.`,
    blocks: [
      { type: "text", ref: "relational", title: "La chiave primaria", body: `Ogni tabella ha qualcosa che identifica ogni riga senza possibilità di errore: la **chiave primaria** (*primary key*). In \`customer\` è la colonna \`cust_id\`. George è il cliente 1, nessun altro avrà mai quel numero, e per trovare la sua riga non serve sapere altro. Le altre colonne finiscono di descriverlo.` },
      { type: "scene", id: "omonimi", title: "Due clienti, lo stesso nome" },
      { type: "text", title: "Anche due colonne insieme", body: `Una chiave può essere fatta di più colonne: allora si chiama **chiave composta** (*compound key*). \`fname\` e \`lname\` insieme lo sarebbero, e finché i clienti sono George e Sue funzionano. In una banca vera no, perché gli omonimi esistono. Per questo c'è \`cust_id\`, una colonna messa lì apposta.

I numeri non li devi tenere tu. Ogni server di database ha un suo meccanismo per generarne di sempre nuovi.` },
      { type: "text", title: "Naturale o surrogata", body: `Nome e cognome sarebbero una **chiave naturale**: dati veri, che esistevano già. \`cust_id\` è una **chiave surrogata**: inventata solo per identificare. Quale sia meglio è una discussione vecchia e mai chiusa. Qui però la scelta è facile, e la ragione non sono solo gli omonimi.

Il cognome di una persona può cambiare, per esempio con un matrimonio. E il valore di una chiave primaria, una volta assegnato, **non deve cambiare mai**. Quel valore è copiato in altre tabelle: se cambia in un posto solo, tutte le copie puntano a qualcuno che non esiste più.` },
      { type: "rule", body: "Una chiave primaria è unica, e non cambia mai. Se un valore può cambiare, tienilo in una colonna normale." },
      { type: "work", body: `Con le azioni succede lo stesso. Il **ticker** sembra una chiave naturale perfetta: corto, unico, lo conoscono tutti. Poi il 9 giugno 2022 \`FB\` è diventato [\`META\`](https://investor.atmeta.com/investor-news/press-release-details/2022/Meta-Platforms-Inc.-to-Change-Ticker-Symbol-to-META-on-June-9/default.aspx), e chi l'aveva usato come chiave si è trovato le posizioni di prima legate a un titolo sparito. Se in Holdset salvi delle posizioni, tratta il ticker come un'etichetta: a identificare il titolo dev'essere un numero tuo.` },
      { type: "check", id: "c-email", q: "Per una tabella `users` qualcuno propone l'indirizzo email come chiave primaria: è unico, e ce l'hanno tutti. Qual è l'obiezione più forte?", answer: 1, options: [
        ["Una chiave dev'essere un numero", "No, può essere anche un testo. `product_cd`, la chiave dei prodotti, è fatta di lettere."],
        ["Le persone cambiano email", "E quel giorno andrebbero cambiate anche tutte le righe che la ripetono: ordini, messaggi, accessi. Tienila come colonna, unica se vuoi, e usa una chiave surrogata."],
        ["Due utenti potrebbero avere la stessa", "Puoi vietarlo, e di solito lo si fa. L'unicità qui è a posto: il problema è che il valore non sta fermo."]] },
    ],
    recap: ["La chiave primaria identifica una riga e una sola.", "Può essere naturale, fatta di dati che esistono già, o surrogata, inventata apposta. Può essere composta da più colonne.", "Il suo valore non cambia mai, perché altre tabelle lo ripetono."],
    words: [["Chiave primaria (primary key)", "Una o più colonne che identificano ogni riga della tabella."], ["Chiave composta (compound key)", "Una chiave fatta di due o più colonne."], ["Chiave naturale (natural key)", "Una chiave fatta di dati che esistono comunque, come nome e cognome."], ["Chiave surrogata (surrogate key)", "Un valore inventato solo per identificare, come `cust_id`."]],
  },
  {
    id: "esterna", n: "7", part: P, title: "Lo stesso numero, in un'altra tabella", subtitle: "Chiave esterna e join", pages: "5–6",
    open: `Ogni riga adesso ha un numero tutto suo. Torniamo alla domanda lasciata a metà: hai davanti il conto 103, e vuoi sapere **chi l'ha aperto**. Una volta c'era un filo da seguire. Qui c'è un 1, scritto in una colonna. È il dato ripetuto di cui parlava Codd, e basta a fare tutto il lavoro dei fili.`,
    blocks: [
      { type: "text", ref: "relational", title: "Colonne che portano altrove", body: `Due colonne di \`account\` non parlano del conto. \`cust_id\` dice chi l'ha aperto, \`product_cd\` di che tipo è. Ognuna contiene un valore che in un'altra tabella è chiave primaria. Sono **chiavi esterne** (*foreign keys*), e fanno lo stesso mestiere dei rami nell'albero e dei fili nella rete.` },
      { type: "scene", id: "segui", title: "Dal conto a tutto il resto", intro: "Scegli un conto, e segui i due valori.", caption: "Nei titoli delle colonne la chiave piena è la primaria, quella vuota è esterna." },
      { type: "text", title: "Si chiama join", body: `Prendere un valore da una riga, e usarlo per trovare la riga giusta in un'altra tabella: è un **join**, un'unione. Lo farai in quasi ogni query, e il libro gli dedica buona parte di tre capitoli.

C'è una differenza importante con i fili. Un filo esiste solo se qualcuno l'ha teso prima. Un confronto fra valori si può fare sempre, **in tutti e due i versi**, anche per una domanda a cui nessuno aveva pensato quando ha disegnato le tabelle. «Quali sono i conti correnti?» adesso è una domanda facile come le altre.` },
      { type: "check", id: "c-esterna", q: "Un negozio ha `orders(order_id, customer_id, total)` e `customers(customer_id, name)`. Vuoi il nome di chi ha fatto l'ordine 7. Che cosa confronti?", answer: 2, options: [
        ["`orders.order_id` con `customers.customer_id`, perché sono le due chiavi primarie", "Sono numeri di cose diverse. L'ordine 7 finirebbe al cliente 7, che non c'entra niente. Ed è un errore che non dà nessun messaggio."],
        ["Il nome sull'ordine con il nome del cliente", "Sull'ordine il nome non c'è, ed è giusto così. Il perché è nella [prossima pagina](#ripetere)."],
        ["`orders.customer_id` con `customers.customer_id`", "La chiave esterna di una tabella con la chiave primaria dell'altra."]] },
    ],
    recap: ["Una chiave esterna è una colonna che contiene la chiave primaria di un'altra tabella.", "Il join usa quel valore per trovare la riga corrispondente.", "I valori si confrontano in tutti e due i versi, anche per domande non previste."],
    words: [["Chiave esterna (foreign key)", "Una o più colonne che, insieme, identificano una riga di un'altra tabella."], ["Join", "Unire le righe di due tabelle confrontando i valori."]],
  },
];
