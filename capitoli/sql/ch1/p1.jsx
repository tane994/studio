// «Nonrelational Database Systems»: gli alberi e le schede legate con i fili
import { useState } from "react";
import { C, Stats, Stepper, Story, Toggle, Trace, clamp, num, useStepper } from "base";
import { Glow, Label, Scene } from "kit";
import { Board, Check, Cord, Defs, INK, Slip, cordAt } from "./draw.jsx";
import { Sql } from "./ui.jsx";
import { ACCOUNT, CUSTOMER, KIND, TXN, day, euro, signed } from "./bank.js";

const LINK = "https://db.cs.cmu.edu/papers/2024/whatgoesaround-sigmodrec2024.pdf";

// ---- figura 1-1: un albero per cliente ------------------------------------------------------------------------------------
// Le schede toccate da ogni domanda, nell'ordine in cui si toccano
export const WALK = {
  giu: { visit: ["c1", "a103", "t978", "t979"], found: ["t978", "t979"] },
  traverso: { visit: ["c1", "a103", "a104", "c2", "a105", "a106", "a107"], found: ["a103", "a105"] },
};
const tree = (w, small) => {
  const at = {}, put = (cust, cx, ax, y0) => {
    at[`c${cust}`] = [cx, y0];
    ACCOUNT.rows.filter((r) => r[2] === cust).forEach((r, i) => { const x = ax[i]; at[`a${r[0]}`] = [x, y0 + (small ? 74 : 84)]; TXN.rows.filter((t) => t[2] === r[0]).forEach((t, k) => { at[`t${t[0]}`] = [x + (small ? 5 : 10), y0 + (small ? 142 : 158) + k * (small ? 52 : 47)]; }); });
  };
  if (small) { put("1", w / 2, [w * 0.28, w * 0.72], 48); put("2", w / 2, [w * 0.19, w * 0.5, w * 0.81], 340); }
  else { put("1", w * 0.18, [w * 0.105, w * 0.265], 52); put("2", w * 0.66, [w * 0.475, w * 0.66, w * 0.845], 52); }
  return at;
};
function Trees() {
  const [q, setQ] = useState("giu"), { visit, found } = WALK[q], s = useStepper(visit.length, { ms: 650 }), k = s.step, seen = visit.slice(0, k), here = visit[k - 1], down = q === "giu";
  return (
    <>
      <Toggle label="La domanda" value={q} onChange={(v) => { setQ(v); s.restart(); }} options={[["giu", "I movimenti del conto corrente di George", "scende lungo un albero"], ["traverso", "Tutti i conti correnti della banca", "li taglia di traverso"]]} />
      <Scene h={(w) => (w < 700 ? 634 : 354)} label="Due alberi di schede appesi a una bacheca: uno per George Blake, uno per Sue Smith">
        {(w, n, H) => {
          const small = w < 700, at = tree(w, small), aw = small ? 98 : 124, tw = small ? 88 : 128, dim = (id) => k > 0 && !seen.includes(id), hot = (id) => seen.includes(id), up = (id, h) => [at[id][0], at[id][1] - h / 2 + 2];
          const mark = (id) => found.includes(id) && hot(id) && <g transform={`translate(${at[id][0] + (id[0] === "t" ? tw : aw) / 2 - 3} ${at[id][1] - 12})`}><circle r={10} fill="#0b0f16" /><Check x={0} y={0} r={5} /></g>;
          return (
            <>
              {small ? <><Board w={w} h={290} /><Board y={298} w={w} h={H - 298} /></> : <><Board w={w * 0.365} h={H} /><Board x={w * 0.378} w={w * 0.622} h={H} /></>}
              {here && <Glow x={at[here][0]} y={at[here][1]} r={86} color="#fff" opacity={0.4} />}
              {ACCOUNT.rows.map((r) => <Cord key={r[0]} a={[at[`c${r[2]}`][0], at[`c${r[2]}`][1] + 18]} b={up(`a${r[0]}`, 46)} sag={small ? 4 : 10} color={INK.customer} on={hot(`a${r[0]}`)} dim={dim(`a${r[0]}`)} />)}
              {TXN.rows.map((t) => { const a = at[`a${t[2]}`], b = at[`t${t[0]}`]; return <Cord key={t[0]} a={[a[0] - aw / 2 + 12, a[1] + 23]} b={[b[0] - tw / 2 + 1, b[1]]} sag={6} side={-8} color={INK.account} on={hot(`t${t[0]}`)} dim={dim(`t${t[0]}`)} />; })}
              {CUSTOMER.rows.map((c) => <Slip key={c[0]} x={at[`c${c[0]}`][0]} y={at[`c${c[0]}`][1]} w={122} h={38} title={`${c[1]} ${c[2]}`} color={INK.customer} on={hot(`c${c[0]}`)} dim={dim(`c${c[0]}`)} />)}
              {ACCOUNT.rows.map((r) => <Slip key={r[0]} x={at[`a${r[0]}`][0]} y={at[`a${r[0]}`][1]} w={aw} h={46} title={KIND[r[1]]} sub={small ? euro(r[3]) : `saldo ${euro(r[3])}`} color={INK.account} on={hot(`a${r[0]}`)} dim={dim(`a${r[0]}`)} />)}
              {TXN.rows.map((t) => <Slip key={t[0]} x={at[`t${t[0]}`][0]} y={at[`t${t[0]}`][1]} w={tw} h={small ? 44 : 34} title={small ? signed(t) : `${signed(t)} · ${day(t[4])}`} sub={small ? day(t[4]) : undefined} color={INK.transaction} on={hot(`t${t[0]}`)} dim={dim(`t${t[0]}`)} pin={false} />)}
              {Object.keys(at).map((id) => <g key={id}>{mark(id)}</g>)}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[num(k), "schede toccate"], [down ? "1 su 2" : `${Math.min(2, seen.filter((x) => x[0] === "c").length)} su 2`, "alberi aperti", INK.customer]]} />
      <Trace>{down ? "Con 100.000 clienti: un albero solo, quello di George" : "Con 100.000 clienti: 100.000 alberi, uno per uno"}</Trace>
    </>
  );
}

// ---- figura 1-2: schede e fili ---------------------------------------------------------------------------------------------------
const FROM = {
  cliente: ["Schede tutte allo stesso livello: a sinistra clienti e prodotti, in mezzo i conti, a destra i movimenti. I fili sono i collegamenti.", "Trova la scheda di **Sue Smith**.", "Segui il filo che va da lei al primo dei suoi conti.", "Percorri la catena dei conti, uno dopo l'altro, finché non trovi il **money market**.", "Dal money market segui il filo fino ai suoi movimenti. Ce n'è uno: un addebito di 500 dollari."],
  prodotto: ["Le stesse schede e gli stessi fili. Questa volta la domanda è: **quali sono i conti correnti?**", "Trova la scheda del prodotto **Checking**.", "Segui i suoi fili. Arrivi ai conti correnti di George e di Sue, e non sei passato da nessun cliente."],
};
const LIT = { cliente: [["c2"], ["a105"], ["a106"], ["t984"]], prodotto: [["pCHK"], ["a103", "a105"]] };
const CORDS = [
  ["c1", "a103", "customer"], ["a103", "a104", "customer"], ["c2", "a105", "customer"], ["a105", "a106", "customer"], ["a106", "a107", "customer"],
  ["pCHK", "a103", "product"], ["pCHK", "a105", "product"], ["pSAV", "a104", "product"], ["pMM", "a106", "product"], ["pLOC", "a107", "product"],
  ["a103", "t978", "account"], ["t978", "t979", "account"], ["a104", "t980", "account"], ["a105", "t981", "account"], ["t981", "t982", "account"], ["t982", "t983", "account"], ["a106", "t984", "account"],
];
const USED = { cliente: { "c2-a105": 2, "a105-a106": 3, "a106-t984": 4 }, prodotto: { "pCHK-a103": 2, "pCHK-a105": 2 } };
function Net() {
  const [door, setDoor] = useState("cliente");
  return (
    <>
      <Toggle label="Da che parte entri" value={door} onChange={setDoor} options={[["cliente", "Dal cliente", "i movimenti del money market di Sue"], ["prodotto", "Dal prodotto", "tutti i conti correnti"]]} />
      <Story frames={FROM[door]} reset={door} ms={1100}>
        {(t, i) => (
          <Scene h={(w, n) => (n ? 452 : 440)} label="Una bacheca con quattro gruppi di schede, legate fra loro da fili colorati">
            {(w, n, H) => {
              const X = n ? [58, 168, w - 54] : [w * 0.13, w * 0.47, w * 0.83], W3 = n ? [90, 90, 78] : [136, 136, 144], at = { c1: [X[0], 58], c2: [X[0], 116] };
              Object.keys(KIND).forEach((p, j) => { at[`p${p}`] = [X[0], 210 + j * 58]; });
              ACCOUNT.rows.forEach((r, j) => { at[`a${r[0]}`] = [X[1], [62, 134, 220, 304, 384][j]]; });
              TXN.rows.forEach((r, j) => { at[`t${r[0]}`] = [X[2], 48 + j * 57]; });
              const half = (id) => W3[id[0] === "a" ? 1 : id[0] === "t" ? 2 : 0] / 2, used = USED[door], hot = (id) => LIT[door].slice(0, i).some((x) => x.includes(id)), dim = (id) => i > 0 && !hot(id);
              const ends = (a, b) => (a[0] === b[0] ? [[at[a][0] - half(a) + 14, at[a][1] + (a[0] === "t" ? 17 : 23)], [at[b][0] - half(b) + 14, at[b][1] - (b[0] === "t" ? 15 : 21)]] : [[at[a][0] + half(a), at[a][1]], [at[b][0] - half(b), at[b][1] + (a[0] === "p" ? 9 : a[0] === "c" ? -5 : 0)]]);
              return (
                <>
                  <Board w={w} h={H} />
                  {CORDS.map(([a, b, kind]) => { const id = `${a}-${b}`, step = used[id], [p, q] = ends(a, b), chain = a[0] === b[0], lit = step && i >= step, sag = chain ? 0 : 16, side = chain ? -16 : 0, f = step === i ? clamp(t - i + 1) : 1; return <g key={id}><Cord a={p} b={q} sag={sag} side={side} color={INK[kind]} on={lit} dim={i > 0 && !lit} />{lit && f < 1 && <circle cx={cordAt(p, q, f, sag, side)[0]} cy={cordAt(p, q, f, sag, side)[1]} r={7} fill="#fff" stroke="#0b0f16" strokeWidth={2} />}</g>; })}
                  {CUSTOMER.rows.map((c) => <Slip key={c[0]} x={at[`c${c[0]}`][0]} y={at[`c${c[0]}`][1]} w={W3[0]} h={36} title={`${c[1]} ${c[2]}`} color={INK.customer} on={hot(`c${c[0]}`)} dim={dim(`c${c[0]}`)} />)}
                  {Object.entries(KIND).map(([p, name]) => <Slip key={p} x={at[`p${p}`][0]} y={at[`p${p}`][1]} w={W3[0]} h={36} title={name} color={INK.product} on={hot(`p${p}`)} dim={dim(`p${p}`)} />)}
                  {ACCOUNT.rows.map((r) => <Slip key={r[0]} x={at[`a${r[0]}`][0]} y={at[`a${r[0]}`][1]} w={W3[1]} h={46} title={KIND[r[1]]} sub={n ? euro(r[3]) : `saldo ${euro(r[3])}`} color={INK.account} on={hot(`a${r[0]}`)} dim={dim(`a${r[0]}`)} />)}
                  {TXN.rows.map((r) => <Slip key={r[0]} x={at[`t${r[0]}`][0]} y={at[`t${r[0]}`][1]} w={W3[2]} h={34} title={n ? signed(r) : `${signed(r)} · ${day(r[4])}`} color={INK.transaction} on={hot(`t${r[0]}`)} dim={dim(`t${r[0]}`)} />)}
                  <Label x={X[0]} y={180} color="#f0e3d0">prodotti</Label>
                </>
              );
            }}
          </Scene>
        )}
      </Story>
    </>
  );
}

// ---- l'albero di George, scritto ------------------------------------------------------------------------------------------------------
const XML = `<customer name="George Blake">
  <account type="Checking">
    <debit amount="100.00" date="2004-01-22"/>
    <credit amount="25.00" date="2004-02-05"/>
  </account>
  <account type="Savings">
    <debit amount="250.00" date="2004-03-09"/>
  </account>
</customer>`;
const JSONTEXT = `{ "customer": "George Blake",
  "accounts": [
    { "type": "Checking", "transactions": [
      { "debit": 100.00, "date": "2004-01-22" },
      { "credit": 25.00, "date": "2004-02-05" } ] },
    { "type": "Savings", "transactions": [
      { "debit": 250.00, "date": "2004-03-09" } ] }
  ]
}`;
function Written() {
  const [as, setAs] = useState("xml"), xml = as === "xml";
  return (
    <>
      <Toggle value={as} onChange={setAs} options={[["xml", "In XML", "al tempo del libro"], ["json", "In JSON", "oggi"]]} />
      <Sql text={xml ? XML : JSONTEXT} on={xml ? [1, 2, 3, 4] : [2, 3, 4]} label={`I dati di George in ${as}`} />
    </>
  );
}

const W = (F) => () => <><Defs /><F /></>;
export const scenes = { alberi: W(Trees), fili: W(Net), scritto: Written };
export const checks = [
  { name: "la domanda che scende tocca 4 schede, quella di traverso 7", got: () => [WALK.giu.visit.length, WALK.traverso.visit.length], want: [4, 7] },
  { name: "di traverso si trovano proprio i conti correnti", got: () => WALK.traverso.found.map((x) => x.slice(1)), want: ACCOUNT.rows.filter((r) => r[1] === "CHK").map((r) => r[0]) },
  { name: "figura 1-1: Sue ha tre conti e quattro movimenti, George due conti e tre movimenti", got: () => ["1", "2"].map((c) => [ACCOUNT.rows.filter((a) => a[2] === c).length, TXN.rows.filter((t) => ACCOUNT.rows.some((a) => a[0] === t[2] && a[2] === c)).length]), want: [[2, 3], [3, 4]] },
  { name: "ogni conto è legato a un cliente e a un prodotto, come nella figura 1-2", got: () => ACCOUNT.rows.every((a) => CORDS.some(([p, q]) => p === `p${a[1]}` && q === `a${a[0]}`)), want: true },
  { name: "il JSON mostrato è JSON vero, e ha gli stessi movimenti", got: () => JSON.parse(JSONTEXT).accounts.flatMap((a) => a.transactions).length, want: 3 },
];

const P = "Nonrelational Database Systems";
export const lessons = [
  {
    id: "albero", n: "3", part: P, title: "Un albero per ogni cliente", subtitle: "Il modello gerarchico", pages: "2–3",
    open: `Nastri e dischi dicono dove stanno i dati, non **che forma hanno**. E la forma conta, perché decide quali domande sono facili e quali no. Prima delle tabelle ce ne sono state altre due. Il libro ti dà il permesso di saltarle: io ti consiglio di no. Si vedono in pochi minuti, e senza di loro il modello relazionale sembra una risposta a niente. La prima la conosci già, anche se con un altro nome.`,
    blocks: [
      { type: "text", ref: "nonrel", title: "In cima il cliente", body: `Due clienti della banca. George Blake ha un conto corrente e uno di risparmio. Sue Smith ha un conto corrente, un money market e una linea di credito.

In un **database gerarchico** (*hierarchical*) i dati sono uno o più alberi. Qui ce n'è uno per cliente: in cima la persona, sotto i suoi conti, sotto ogni conto i suoi movimenti. Il sistema dà gli strumenti per trovare l'albero di un cliente, e poi per percorrerlo dall'alto fino al punto che interessa.` },
      { type: "scene", id: "alberi", fig: "1-1", title: "Due domande agli stessi alberi", intro: "Scegli una domanda e guarda quali schede si toccano.", caption: "I movimenti con il meno sono addebiti, quelli con il più accrediti." },
      { type: "text", title: "Un genitore, al massimo", body: `Un nodo dell'albero può avere molti figli, uno solo, o nessuno: la linea di credito di Sue non ha movimenti. Di **genitori ne ha uno, o nessuno** se sta in cima. Per questo si parla di *single-parent hierarchy*, gerarchia a genitore unico.

Finché la domanda segue i rami, la risposta è lì sotto. Se li taglia di traverso, l'albero non aiuta: bisogna entrare in tutti. È di nuovo l'[elenco telefonico](#carta), con un verso solo scelto in partenza.` },
      { type: "check", id: "c-genitore", q: "Marito e moglie aprono un conto insieme. In un database gerarchico dove metti quella scheda?", answer: 1, options: [
        ["Sotto tutti e due, con un ramo ciascuno", "Sarebbe la cosa più naturale, ma vuol dire due genitori. Qui non si può: è proprio quello che aggiunge il modello della prossima pagina."],
        ["Sotto uno dei due, oppure copiata due volte", "Sono le due vie d'uscita, e nessuna è bella. Nella prima chi cerca dall'altro cliente non la trova. Nella seconda, prima o poi, le due copie diranno cose diverse."],
        ["In cima, da sola", "Così ha zero genitori, ed è permesso. Ma non è più legata a nessuno dei due: per sapere di chi è non basta l'albero."]] },
    ],
    recap: ["Un database gerarchico tiene i dati in alberi, e si percorrono dall'alto.", "Ogni nodo ha al massimo un genitore.", "Le domande che scendono sono facili. Quelle che tagliano di traverso costringono ad aprire tutti gli alberi."],
    words: [["Database gerarchico (hierarchical)", "I dati sono uno o più alberi."], ["Single-parent hierarchy", "Ogni nodo ha un genitore solo, o nessuno."]],
  },
  {
    id: "rete", n: "4", part: P, title: "Schede legate con un filo", subtitle: "Il modello a rete, e dove vivono oggi questi due", pages: "3–4",
    open: `L'albero inciampa appena una cosa appartiene a due. Il secondo modello toglie quel limite con un'idea semplice: niente gerarchia, tutte le schede allo stesso livello, **e dei fili fra l'una e l'altra**. Da ogni scheda ne partono quanti ne servono. Così si può girare dappertutto. Resta da vedere una cosa sola: chi deve conoscere la strada.`,
    blocks: [
      { type: "text", ref: "nonrel", title: "Schede e collegamenti", body: `In un **database a rete** (*network*, e non c'entrano le reti di computer) ci sono insiemi di schede, e insiemi di **collegamenti** che dicono quale scheda è legata a quale. Ecco come si trovano i movimenti sul money market di Sue.` },
      { type: "scene", id: "fili", fig: "1-2", title: "Quattro passi, un filo alla volta", intro: "Vai avanti un passo alla volta. Poi entra dall'altra parte." },
      { type: "text", title: "Due porte per lo stesso conto", body: `La novità sono i prodotti. Ogni scheda di prodotto è legata a tutti i conti di quel tipo, quindi a un conto si arriva da due parti: dal suo cliente e dal suo prodotto. È una gerarchia con più genitori, *multiparent hierarchy*. La domanda che nell'albero costava più di tutte, «quali sono i conti correnti?», qui sono due fili.` },
      { type: "text", title: "Chi conosce la strada", body: `Riguarda i quattro passi. Da quale scheda partire, quale filo prendere, quando fermarsi: **lo scrive chi programma**. Il database offre i fili, il programma li percorre uno per uno.

Funziona, e va anche veloce. Ma se un giorno la banca riorganizza i fili, tutti i programmi che li percorrevano sono da riscrivere. Tieni a mente questo difetto: è quello che il modello relazionale va a togliere.` },
      { type: "text", title: "Non sono morti", body: `Tutti e due i modelli sono ancora in servizio, soprattutto sui **mainframe**, i grandi calcolatori di banche e assicurazioni. E quello gerarchico ha avuto una seconda vita. Nei **servizi di directory**, che tengono l'albero di utenti, gruppi e computer di un'azienda: Active Directory di Microsoft, Red Hat Directory Server. E in **XML**, dove ogni documento è un albero.` },
      { type: "scene", id: "scritto", title: "L'albero di George, scritto", caption: "Le righe accese sono il conto corrente con i suoi due movimenti: un ramo dell'albero di prima." },
      { type: "today", body: `Dal 2009 a oggi sono tornati tutti e due, con altri nomi. Esistono database fatti di soli documenti JSON, e il più noto è MongoDB. I **database a grafo**, come Neo4j, seguono puntatori da una scheda all'altra come facevano quelli a rete. Lo raccontano [Stonebraker e Pavlo nel 2024](${LINK}), e ricordano che molti database IMS di IBM, gerarchici, girano ancora: cambiarli costa caro ed è rischioso.` },
      { type: "work", body: "In PostgreSQL puoi mettere un intero albero dentro una colonna `jsonb`. Prima di farlo fatti la domanda di queste due pagine: **lo leggerò sempre dall'alto, o un giorno mi servirà entrare di traverso?** Le preferenze di un utente vanno bene lì. I movimenti di un conto, che prima o poi vorrai sommare per mese, no." },
      { type: "check", id: "c-strada", q: "Un programma scritto per un database a rete trova i movimenti di un conto. Che cosa deve sapere, oltre a quello che cerca?", answer: 2, options: [
        ["Niente: basta dire che cosa cerca", "Questo sarà possibile con SQL. Qui il sistema offre i fili, e a seguirli deve pensarci il programma."],
        ["In quale punto del disco sta ogni scheda", "No, i fili servono a evitarlo: si passa da una scheda all'altra senza sapere dove sono."],
        ["Quali fili esistono, e in che ordine seguirli", "La strada è scritta nel programma. Se cambiano i fili, cambia il programma."]] },
    ],
    recap: ["Un database a rete ha schede e collegamenti, e una scheda può avere più genitori.", "La strada la scrive il programmatore, un filo alla volta: se cambiano i fili, cambia il programma.", "Gerarchie e reti vivono ancora nei mainframe, nelle directory, in XML e JSON, nei database a grafo."],
    words: [["Database a rete (network)", "Schede allo stesso livello, unite da collegamenti."], ["Multiparent hierarchy", "La stessa scheda si raggiunge da più parti."], ["Servizi di directory", "L'albero di utenti, gruppi e computer di un'azienda."]],
  },
];
