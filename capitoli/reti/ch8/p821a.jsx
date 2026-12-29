// 8.2.1, prima metà: Cesare, il monoalfabetico, i tre attacchi, il polialfabetico
import { useState } from "react";
import { C, Inline, Slider, Stats, Stepper, Story, Toggle, clamp, num, useStepper } from "base";
import { Glow, Label, Scene } from "kit";
import { ABC, MONO, caesar, counts, factorial, mono26, pairs, poly } from "./crypto.js";
import { Check, Defs8, Desk, Disc, INK, Sheet, Type, Who, mono } from "./draw.jsx";

const PLAIN = "url(#q-lead)", GOLD = "#f5c451", RED = "#f3a6a6";
// Un testo in caratteri di piombo, a capo fra le parole. cell(i, c) dice lettera e colore di ogni posto
export const wrap = (s, cols) => { const rows = [[]]; let i = 0; for (const word of s.split(/(?<= )/)) { if (rows.at(-1).length + word.trimEnd().length > cols) rows.push([]); for (const c of word) rows.at(-1).push([i++, c]); } return rows; };
const Text = ({ x, y, rows, s, gap = 2, cell }) => rows.map((row, r) => row.map(([i, c], k) => { if (c === " ") return null; const at = [x + k * (s + gap) + s / 2, y + r * (s + 7) + s / 2]; if (!/[a-z?]/.test(c)) return <text key={i} x={at[0] - s * 0.2} y={at[1] + 6} fontSize={17} fontWeight={700} fill="#c9d1d9">{c}</text>; const [ch, tone, dim] = cell(i, c); return <Type key={i} x={at[0]} y={at[1]} s={s} c={ch} tone={tone} dim={dim} />; }));

// ---- Cesare ----------------------------------------------------------------------------------------------------
const LOVE = "bob, i love you. alice", LETTERS = [...LOVE].map((c, i) => [c, i]).filter(([c]) => /[a-z]/.test(c)).map(([, i]) => i);
function Caesar() {
  const [k, setK] = useState(3), s = useStepper(LETTERS.length, { ms: 420 }), out = caesar(LOVE, k), done = Math.floor(s.t + 1e-6), now = LETTERS[Math.min(done, LETTERS.length - 1)], hot = ABC.indexOf(LOVE[now]), c = LOVE[now];
  return (
    <>
      <Slider label="Di quanti posti si gira il disco (la chiave k)" value={k} min={1} max={25} onChange={setK} />
      <Scene h={(w) => (w < 620 ? 446 : 290)} label={`Disco di Cesare girato di ${k} posti: ${LOVE} diventa ${out}`}>
        {(w) => {
          const p = w < 620, cx = p ? w / 2 : 148, cy = p ? 132 : 146, x0 = p ? 12 : 318, cols = p ? 11 : 22, size = p ? 26 : Math.min(27, (w - x0 - 60) / 22 - 2), rows = wrap(LOVE, cols), y0 = p ? 288 : 92, lh = 2 * size + (p ? 34 : 30);
          return (
            <>
              <Disc x={cx} y={cy} r={p ? 122 : 128} k={k} hot={hot} />
              {!p && <><Label x={x0} y={72} anchor="start" color="#8b949e">in chiaro (anello di fuori)</Label><Label x={x0} y={y0 + 2 * size + 34} anchor="start" color="#fcd34d">cifrato (anello di dentro)</Label></>}
              {rows.map((row, r) => row.map(([i, ch], q) => { const X = x0 + q * (size + 2) + size / 2, Y = y0 + r * lh, was = LETTERS.indexOf(i) < done, on = i === now && s.t < LETTERS.length; return ch === " " ? null : !/[a-z]/.test(ch) ? <g key={i}><text x={X - 6} y={Y + size - 6} fontSize={18} fontWeight={700} fill="#c9d1d9">{ch}</text></g> : <g key={i}>{on && <rect x={X - size / 2 - 3} y={Y - 3} width={size + 6} height={2 * size + 18} rx={5} fill="none" stroke="#fff" strokeWidth={2} />}<Type x={X} y={Y + size / 2} s={size} c={ch} />{(was || on) && <Type x={X} y={Y + size * 1.5 + 12} s={size} c={out[i]} tone={GOLD} dim={on} />}</g>; }))}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={s.t >= LETTERS.length ? `Con k = ${k}, «${LOVE}» diventa **${out}**.` : `La **${c}** sta di fronte alla **${caesar(c, k)}**: ${k === 1 ? "un posto" : `${k} posti`} più avanti nell'alfabeto.`} /></p>
    </>
  );
}

// ---- 25 foglietti ------------------------------------------------------------------------------------------------------
function Slips() {
  const [k, setK] = useState(3), s = useStepper(25, { ms: 170 }), code = caesar(LOVE, k), n = Math.floor(s.t + 1e-6), found = n >= k;
  return (
    <>
      <Toggle label="La chiave che Alice ha scelto, e che Trudy non sa" value={k} options={[[3, "3"], [11, "11"], [22, "22"]]} onChange={(v) => { setK(v); s.restart(); }} />
      <Scene h={(w) => (w < 620 ? 470 : 244)} label="Trudy prova tutte e 25 le chiavi. Un foglietto solo si legge">
        {(w) => {
          const p = w < 620, cols = p ? 2 : 4, rows = Math.ceil(25 / cols), gw = (w - 12) / cols, gh = p ? 34 : 33;
          return <>{Array.from({ length: 25 }, (_, i) => { const x = 6 + (i % cols) * gw, y = 8 + Math.floor(i / cols) * gh, on = i < n, hit = i + 1 === k && on, txt = caesar(code, -(i + 1)); return <g key={i}>{hit && <Glow x={x + gw / 2} y={y + 13} r={gw * 0.55} color={C.ok} opacity={0.8} />}<rect x={x + 3} y={y} width={gw - 8} height={27} rx={2} fill={hit ? "#d9fbe8" : on ? "url(#k-paper)" : "#161d26"} stroke={hit ? C.ok : "#59636f"} strokeWidth={hit ? 2 : 0.8} /><text x={x + 11} y={y + 18.5} fontSize={13} fill={on ? "#5b6776" : "#59636f"} style={mono}>{String(i + 1).padStart(2, " ")}</text>{on && <text x={x + 34} y={y + 18.5} fontSize={13} fontWeight={hit ? 700 : 500} fill={hit ? "#065f46" : "#1b2430"} style={mono}>{p ? txt.slice(0, 15) : txt.slice(0, 20)}</text>}</g>; })}</>;
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={!n ? `Trudy ha solo **${code}**.` : found ? `Al tentativo numero ${k} il testo si legge. **Non le serviva nessuna furbizia**: le possibilità erano 25.` : `${n} chiavi provate. Per ora sono solo scarabocchi.`} /></p>
    </>
  );
}

// ---- il monoalfabetico rotto contando ---------------------------------------------------------------------------------------
export const NOTE = "bob, questa sera ceniamo alle otto. la tavola e gia prenotata, ma nessuno deve saperlo: se arriva tua sorella, dille che restiamo a casa. porta il regalo e le candele. alice";
export const KNOWN = ["", "ae", "abceilo", "abceilorst", "abcdeghilmnopqrstuv"];
export const readable = (set) => [...NOTE].filter((c) => set.includes(c)).length / [...NOTE].filter((c) => ABC.includes(c)).length;
const COUNT = Object.entries(counts(mono26(NOTE))).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
const CRACK = [
  "Trudy ha solo questo. Non sa come sono scambiate le lettere, ma sa che il messaggio è in italiano. Sotto le ha **contate**, dalla più frequente alla più rara.",
  "Due lettere staccano le altre, e tutte e due compaiono anche **da sole**, come parole intere. In italiano le più comuni sono la **a** e la **e**. Trudy le scrive al loro posto.",
  "Poi usa quello che immagina già: scrive **Alice**, e scrive a **Bob**. Cerca una parola di cinque lettere che finisca per e, e una di tre con gli estremi uguali. Due parole le regalano altre cinque lettere.",
  "Adesso si va a senso. «alle o??o» non può che essere **otto**, e «?e?a» diventa **sera**. Ogni lettera trovata ne suggerisce un'altra.",
  "Fatto. Nessun calcolo, nessuna chiave provata. Trudy non ha attaccato il cifrario: ha attaccato **l'italiano**.",
];
function Crack() {
  return (
    <Story frames={CRACK} ms={900}>
      {(t, i) => (
        <Scene h={(w) => (w < 620 ? 470 : 350)} label={`Il messaggio cifrato. Trudy ha riconosciuto ${KNOWN[i].length} lettere e ne legge il ${num(100 * readable(KNOWN[i]))} per cento`}>
          {(w, _, H) => {
            const p = w < 620, s = p ? 17 : 21, cols = Math.floor((w - 16) / (s + 2)), rows = wrap(NOTE, cols), set = KNOWN[i], bars = COUNT.slice(0, p ? 11 : 19), bw = (w - 16) / bars.length, base = H - (p ? 42 : 46), top = COUNT[0][1], bh = p ? 92 : 112;
            return (
              <>
                <Text x={8} y={8} rows={rows} s={s} cell={(q, c) => { const ok = set.includes(c); return ok ? [c, GOLD] : [mono26(c), PLAIN]; }} />
                {bars.map(([c, n], q) => { const real = ABC[MONO.indexOf(c)], ok = set.includes(real), x = 8 + q * bw + bw / 2, h = (n / top) * bh, u = Math.min(24, bw - 6); return <g key={c}>{Array.from({ length: n }, (_, z) => <rect key={z} x={x - u / 2} y={base - ((z + 1) * h) / n} width={u} height={Math.max(1.5, h / n - 1.2)} rx={1} fill={ok ? GOLD : "#8e99a6"} />)}<Label x={x} y={base - h - 6}>{n}</Label><Type x={x} y={base + 15} s={p ? 20 : 22} c={c} />{ok && <Label x={x} y={base + 41} color="#fcd34d" bold mono>{real}</Label>}</g>; })}
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- quanto sa chi attacca -----------------------------------------------------------------------------------------------------
const PHRASES = [["the quick brown fox jumps over the lazy dog", "The quick brown fox…", "la frase del libro"], ["pranzo d'acqua fa volti sghembi", "Pranzo d'acqua fa…", "la versione italiana"], ["ci vediamo alle otto al solito posto", "Ci vediamo alle otto…", "una frase qualsiasi"]];
export const left = (n) => factorial(26 - n);
const big = (x) => { const s = x.toString(), n = s.length; return n > 24 ? `${s.slice(0, n - 24)} milioni di miliardi di miliardi` : n > 15 ? `${num(Number(x / 10n ** 15n))} milioni di miliardi` : n > 9 ? `${num(Number(x / 10n ** 9n))} miliardi` : num(Number(x)); };
function Attacks() {
  const [kind, setKind] = useState("solo"), [phrase, setPhrase] = useState(PHRASES[0][0]), known = kind === "solo" ? "" : kind === "noto" ? pairs("bob alice") : pairs(phrase), n = known.length;
  const paper = kind === "solo" ? null : kind === "noto" ? ["di sicuro c'è", "«bob» e «alice»"] : wrap(phrase, 17).map((r) => r.map((x) => x[1]).join(""));
  return (
    <>
      <Toggle label="Che cosa ha in mano Trudy" value={kind} options={[["solo", "Solo il testo cifrato", "ciphertext-only"], ["noto", "Anche un pezzo in chiaro", "known-plaintext"], ["scelto", "Un testo scelto da lei", "chosen-plaintext"]]} onChange={setKind} />
      {kind === "scelto" && <Toggle label="La frase che riesce a far scrivere ad Alice" value={phrase} options={PHRASES} onChange={setPhrase} />}
      <Scene h={(w) => (w < 620 ? 352 : 262)} label={`Trudy conosce per certo ${n} coppie di lettere su 26`}>
        {(w) => {
          const p = w < 620, tx = p ? 40 : 52, ty = p ? 156 : 222, x0 = p ? 8 : 330, cols = 13, s = p ? Math.min(23, (w - 16) / 13 - 2.5) : Math.min(34, (w - x0 - 10) / 13 - 4), y0 = p ? 214 : 38, step = (w - x0 - 8) / cols;
          return (
            <>
              <Desk x={p ? 206 : 206} y={p ? 128 : 190} w={p ? 260 : 220} h={30} /><Who id="trudy" x={tx} y={ty} h={p ? 98 : 118} name="" armR={64} />
              <Sheet x={p ? 150 : 150} y={p ? 82 : 142} w={116} h={78} kind="cipher" head="cifrato" lines={[mono26("bob, i lov"), mono26("e you. ali")]} tilt={-4} />
              {paper && <Sheet x={p ? 266 : 252} y={p ? 72 : 120} w={150} h={Math.max(66, paper.length * 18 + 36)} head={kind === "noto" ? "Trudy sa che" : "l'ha scritto Alice"} color={C.bad} lines={paper} tilt={3} />}
              {[...ABC].map((c, i) => { const x = x0 + (i % cols) * step + step / 2, y = y0 + Math.floor(i / cols) * (2 * s + (p ? 26 : 32)) + s / 2, ok = known.includes(c); return <g key={c}>{ok && <Glow x={x} y={y + s * 0.6} r={s} color={C.cache} opacity={0.5} />}<Type x={x} y={y} s={s} c={c} /><Type x={x} y={y + s + 4} s={s} c={ok ? mono26(c) : "?"} tone={ok ? GOLD : "#2b343f"} dim={!ok} /></g>; })}
              {!p && <Label x={x0 + 4} y={24} anchor="start" color="#8b949e">sopra la lettera vera, sotto quella cifrata</Label>}
            </>
          );
        }}
      </Scene>
      <Stats items={[[`${n} su 26`, "lettere conosciute con certezza", C.cache], [big(left(n)), left(n) === 1n ? "combinazione rimasta: la chiave è completa" : "combinazioni ancora da provare"]]} />
      <p className="now"><Inline text={kind === "solo" ? "Certezze nessuna. Restano le **statistiche** della pagina precedente, che di solito bastano." : kind === "noto" ? "Sette lettere sicure. Le combinazioni scendono di **3,3 miliardi di volte**." : n === 26 ? "Ci sono dentro tutte e 26 le lettere. Con **una frase sola** la chiave è completa." : n === 21 ? "Contiene tutte le 21 lettere dell'alfabeto italiano. Mancano j, k, w, x e y: in un testo italiano quasi non servono." : "Una frase normale ripete sempre le stesse lettere. Chi può scegliere, sceglie meglio."} /></p>
    </>
  );
}

// ---- due dischi a turno -------------------------------------------------------------------------------------------------------------
const YOU = "bob, i love you.", OUT = poly(YOU), YL = OUT.map((x, i) => (x.k === undefined ? -1 : i)).filter((i) => i >= 0);
function Turns() {
  const s = useStepper(YL.length, { ms: 620 }), n = Math.floor(s.t + 1e-6), end = s.t >= YL.length, now = YL[Math.min(n, YL.length - 1)], cur = OUT[now], hot = ABC.indexOf(cur.c);
  return (
    <>
      <Scene h={(w) => (w < 620 ? 402 : 326)} label="Due dischi, uno girato di 5 posti e uno di 19, usati a turno">
        {(w) => {
          const p = w < 620, r = p ? 82 : 100, X = p ? [w * 0.25, w * 0.75] : [w * 0.32, w * 0.68], cy = p ? 104 : 112, rows = wrap(YOU, p ? 11 : 16), size = p ? 25 : 30, total = (p ? 11 : 16) * (size + 3), x0 = (w - total) / 2, y0 = p ? 224 : 244;
          return (
            <>
              {[0, 1].map((k) => { const on = !end && cur.k === k; return <g key={k} opacity={on || end ? 1 : 0.38}>{on && <Glow x={X[k]} y={cy} r={r * 1.35} color={k ? C.server : C.cache} />}<Disc x={X[k]} y={cy} r={r} k={[5, 19][k]} hot={on ? hot : -1} small={p} color={k ? "#c4b5fd" : C.cache} /><Label x={X[k]} y={cy + r + 20} bold color={k ? "#c4b5fd" : "#fcd34d"}>{k ? "C2, k = 19" : "C1, k = 5"}</Label></g>; })}
              {rows.map((row, a) => row.map(([i, ch], q) => { const x = x0 + q * (size + 3) + size / 2, y = y0 + a * (2 * size + 26), o = OUT[i], was = YL.indexOf(i) < n, on = i === now && !end; return ch === " " ? null : o.k === undefined ? <text key={i} x={x - 6} y={y + size - 5} fontSize={18} fontWeight={700} fill="#c9d1d9">{ch}</text> : <g key={i}>{on && <rect x={x - size / 2 - 3} y={y - 3} width={size + 6} height={2 * size + 10} rx={5} fill="none" stroke="#fff" strokeWidth={2} />}<Type x={x} y={y + size / 2} s={size} c={ch} />{(was || on) && <Type x={x} y={y + size * 1.5 + 4} s={size} c={o.out} tone={o.k ? "#b7a3f7" : GOLD} dim={on} />}</g>; }))}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={end ? "Risultato: **ghu, n etox dhz.** La prima **b** è diventata g, la seconda u. Contare le lettere non basta più." : `Lettera ${n + 1}: tocca al disco ${cur.k ? "C2" : "C1"}. La **${cur.c}** diventa **${cur.out}**.`} /></p>
    </>
  );
}

const SHIFTS = [5, 19, 11, 2, 23, 8, 14, 17];
export const spread = (n) => { const o = counts(poly(NOTE, { shifts: SHIFTS, pattern: SHIFTS.slice(0, n).map((_, i) => i) }).map((x) => x.out).join("")), tot = Object.values(o).reduce((a, b) => a + b, 0); return [...ABC].map((c) => (o[c] || 0) / tot); };
function Flat() {
  const [n, setN] = useState(1), v = spread(n), top = Math.max(...v);
  return (
    <>
      <Slider label="Quanti cifrari di Cesare si alternano" value={n} min={1} max={8} onChange={setN} />
      <Scene h={214} label={`Con ${n} cifrari la lettera più frequente vale il ${num(100 * top, 1)} per cento`}>
        {(w) => {
          const p = w < 620, bw = (w - 20) / 26, base = 176, H = 146, Y = (x) => base - (x / 0.18) * H;
          return (
            <>
              {v.map((x, i) => <g key={i}><rect x={10 + i * bw + 1} y={Y(x)} width={bw - (p ? 2 : 6)} height={base - Y(x)} rx={2} fill={x === top ? C.bad : "#8e99a6"} /><text x={10 + i * bw + bw / 2 - (p ? 0 : 2)} y={base + 17} textAnchor="middle" fontSize={13} fill="#8b949e" style={mono}>{ABC[i]}</text></g>)}
              <path d={`M10 ${base}H${w - 10}`} stroke="#59636f" /><path d={`M10 ${Y(1 / 26)}H${w - 10}`} stroke={C.ok} strokeWidth={1.6} strokeDasharray="6 5" /><Label x={w - 12} y={22} anchor="end" color="#86efac">tratteggio: tutte uguali, 3,8%</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[`${num(100 * top, 1)}%`, "la lettera più frequente nel testo cifrato", C.bad]]} />
    </>
  );
}

const P = "8.2.1 Chiave simmetrica";
export const scenes = { disco: () => <><Defs8 /><Caesar /></>, foglietti: () => <><Defs8 /><Slips /></>, piombo: () => <><Defs8 /><Crack /></>, attacchi: () => <><Defs8 /><Attacks /></>, alternati: () => <><Defs8 /><Turns /></>, piatto: () => <><Defs8 /><Flat /></> };
export const checks = [
  { name: "libro: Cesare con k = 3", got: () => caesar(LOVE, 3), want: "ere, l oryh brx. dolfh" },
  { name: "libro: figura 8.3", got: () => mono26(LOVE), want: "nkn, s gktc wky. mgsbc" },
  { name: "libro: figura 8.4", got: () => OUT.map((x) => x.out).join(""), want: "ghu, n etox dhz." },
  { name: "nel messaggio le due lettere più frequenti sono a ed e", got: () => COUNT.slice(0, 2).map(([c]) => ABC[MONO.indexOf(c)]), want: ["a", "e"] },
  { name: "quanto legge Trudy a ogni passo, in per cento", got: () => KNOWN.map((k) => Math.round(100 * readable(k))), want: [0, 33, 63, 82, 100] },
  { name: "bob e alice danno sette lettere", got: () => pairs("bob alice").length, want: 7 },
  { name: "7 lettere note: 3,3 miliardi di volte in meno", got: () => Number((left(0) * 10n) / left(7)) / 1e10, want: 3.315312 },
  { name: "26! è 403 milioni di miliardi di miliardi", got: () => big(left(0)), want: "403 milioni di miliardi di miliardi" },
  { name: "un miliardo di chiavi al secondo: quasi 13 miliardi di anni", got: () => Math.round(Number(left(0) / 10n ** 9n) / 31557600 / 1e8) / 10, want: 12.8 },
  { name: "la frase del libro contiene tutto l'alfabeto, quella italiana 21 lettere", got: () => PHRASES.slice(0, 2).map((x) => pairs(x[0]).length), want: [26, 21] },
  { name: "la lettera più frequente scende dal 17,6 al 6,6 per cento", got: () => [1, 8].map((n) => +(100 * Math.max(...spread(n))).toFixed(1)), want: [17.6, 6.6] },
];
export const lessons = [
  {
    id: "8.2.1", n: "8.2.1", part: P, title: "Il disco di Cesare", subtitle: "Il cifrario più semplice, e perché cade subito", pages: "3",
    open: `Il primo cifrario del libro è attribuito a Giulio Cesare, e si rompe in un quarto d'ora. Vale la pena vederlo lo stesso, perché in piccolo contiene già tutto: un algoritmo, una chiave, qualcuno che prova a indovinarla. E fa vedere la prima cosa che può andare storta, cioè **avere troppe poche chiavi**.`,
    blocks: [
      { type: "text", ref: "8.2.1", title: "Cifrare è sostituire", body: `Tutti gli algoritmi di cifratura, vecchi e nuovi, si riducono a una mossa: togliere una cosa e metterne un'altra al suo posto. Cambia che cosa si sostituisce, e con quale regola.

Il **cifrario di Cesare** (*Caesar cipher*) sostituisce ogni lettera con quella che sta **k posti più avanti** nell'alfabeto. Dopo la z si ricomincia dalla a. Con k = 3 la a diventa d, la b diventa e, la z diventa c. Il numero k è la chiave: basta quello per tornare indietro.` },
      { type: "scene", id: "disco", title: "Due anelli, un numero", intro: "Gira il disco, poi premi Rivedi e segui una lettera alla volta.", caption: "Il messaggio è quello del libro. Con k = 3 si ottiene proprio il suo testo cifrato." },
      { type: "text", title: "Provarle tutte", body: `Il risultato sembra incomprensibile. Ma se Trudy sa che è un cifrario di Cesare, e dobbiamo dare per scontato che lo sappia, le basta provare: le chiavi possibili sono **25**. Provarle tutte, una per una, si chiama **forza bruta** (*brute-force*). Funziona contro qualsiasi cifrario. La domanda è solo quanto tempo ci vuole.` },
      { type: "scene", id: "foglietti", title: "Venticinque foglietti", intro: "Cambia la chiave di Alice. Trudy ci mette sempre lo stesso tempo.", caption: "Come fa a sapere quale è quello giusto? È l'unico che si legge. Tienilo a mente: ogni attacco ha bisogno di riconoscere il testo giusto quando lo vede." },
      { type: "rule", body: "Un cifrario non è mai più robusto del numero delle sue chiavi. Può esserlo parecchio di meno, come vedi nella prossima pagina." },
      { type: "check", id: "c-cesare", q: "Per sicurezza cifri il messaggio due volte: prima con k = 3, poi il risultato con k = 5. Quante chiavi deve provare adesso Trudy?", answer: 0, options: [
        ["Sempre 25", "Spostare di 3 e poi di 5 è come spostare di 8 una volta sola. Ripetere una trasformazione debole non la rende forte."],
        ["625, cioè 25 per 25", "Lo sarebbero se le due chiavi si comportassero in modo indipendente. Qui si sommano, e di risultati diversi ne restano 25."],
        ["50, cioè 25 più 25", "Non le serve scoprire i due passaggi. Le basta trovare lo spostamento totale."]] },
    ],
    recap: ["Cifrare vuol dire sostituire, con una regola che dipende da una chiave.", "Nel cifrario di Cesare la chiave è uno spostamento, e ce ne sono solo 25.", "Provare tutte le chiavi si chiama forza bruta: il numero di chiavi decide quanto dura."],
    words: [["Cifrario (cipher)", "Un metodo per cifrare dei dati."], ["Cifrario di Cesare", "Ogni lettera diventa quella k posti più avanti."], ["Forza bruta", "Provare tutte le chiavi possibili, finché una dà un testo sensato."]],
  },
  {
    id: "8.2.1b", n: "8.2.1", part: P, title: "Tante chiavi non bastano", subtitle: "Il cifrario monoalfabetico, rotto con carta e matita", pages: "3–4",
    open: `Venticinque chiavi sono poche. Allora allarghiamo: invece di spostare tutto l'alfabeto dello stesso numero di posti, ogni lettera può diventare **una qualsiasi altra**. Le chiavi salgono a un numero con 27 cifre, e provarle tutte è fuori discussione. Eppure per secoli questo cifrario è stato rotto a mano, in un pomeriggio. Come?`,
    blocks: [
      { type: "text", ref: "8.2.1", title: "Un alfabeto mescolato", body: `Nel **cifrario monoalfabetico** (*monoalphabetic cipher*) la chiave è una tabella di 26 lettere. L'unica regola è che ognuna abbia una sostituta tutta sua, altrimenti non si potrebbe tornare indietro. Questa è quella del libro.

| in chiaro | \`a b c d e f g h i j k l m n o p q r s t u v w x y z\` |
| cifrato | \`m n b v c x z a s d f g h j k l p o i u y t r e w q\` |

«bob, i love you. alice» diventa «nkn, s gktc wky. mgsbc». Le tabelle possibili sono 26 × 25 × 24 e così via, che si scrive **26!** e fa circa 4 × 10²⁶. Provandone un miliardo al secondo ci vorrebbero quasi tredici miliardi di anni: più o meno l'età dell'universo.` },
      { type: "text", title: "La lingua fa la spia", body: `Il difetto è che una lettera diventa **sempre la stessa**. Se nel testo in chiaro la e compare ventun volte, nel testo cifrato c'è un'altra lettera che compare ventun volte.

E in ogni lingua certe lettere si ripetono molto più di altre. In inglese, dice il libro, la e è il 13 per cento del totale e la t il 9, e certi gruppi tornano di continuo: *the*, *in*, *ion*, *ing*. In italiano dominano la e e la a, con *che*, *di*, *la*, *zione*. Se poi Trudy immagina di che cosa si parla, il lavoro è a metà.` },
      { type: "scene", id: "piombo", fig: "8.3", title: "Trudy al lavoro", intro: "Un passo alla volta: il testo cifrato si riempie da solo.", caption: "Il messaggio è nostro, la tabella è quella del libro. I numeri sulle colonne sono contati nel testo che vedi." },
      { type: "text", title: "Che cosa è andato storto", body: `Trudy non ha provato nemmeno una chiave. Ha usato una regolarità del testo in chiaro che **attraversa** la cifratura e resta visibile dall'altra parte. Tutto quello che viene dopo, fino ad AES, serve a cancellare queste tracce.` },
      { type: "check", id: "c-mono", q: "Quale di questi messaggi, cifrato con una tabella di 26 lettere, resiste meglio a Trudy?", answer: 2, options: [
        ["Un capitolo intero di un romanzo", "Più testo c'è, più le frequenze somigliano a quelle della lingua. Per Trudy è il caso più comodo."],
        ["Una lettera di una pagina, con la firma di Alice in fondo", "Mille caratteri bastano per contare, e la firma regala cinque lettere."],
        ["Una sola parola di sei lettere", "Con sei lettere non c'è niente da contare, e di parole che ci stanno ce ne sono migliaia. È l'unico caso in cui le statistiche non aiutano."]] },
      { type: "work", body: "Lo stesso errore si fa con i database. Se cifri la colonna «provincia» in modo che lo stesso valore dia sempre lo stesso testo cifrato, chi ruba la tabella conta le ripetizioni e riconosce le province dalla popolazione. Si chiama **cifratura deterministica**: comoda per cercare, ma non nasconde le frequenze." },
    ],
    recap: ["Nel monoalfabetico ogni lettera ha una sostituta fissa: le chiavi sono 26!, troppe per la forza bruta.", "Le frequenze della lingua restano visibili nel testo cifrato, e bastano a romperlo.", "Il numero di chiavi è una condizione necessaria, non una garanzia."],
    words: [["Cifrario monoalfabetico", "Ogni lettera è sostituita da un'altra, sempre la stessa, secondo una tabella."], ["Analisi statistica", "Contare lettere e gruppi di lettere, e confrontarli con quelli della lingua."], ["26!", "Il prodotto di tutti i numeri da 1 a 26: in quanti modi si può mescolare l'alfabeto."]],
  },
  {
    id: "8.2.1c", n: "8.2.1", part: P, title: "Quanto sa chi attacca?", subtitle: "Tre situazioni, dalla meno alla più pericolosa", pages: "4",
    open: `Nella pagina scorsa Trudy ha fatto due cose molto diverse. Prima ha contato le lettere, senza sapere niente. Poi ha usato due nomi che immaginava già. Per chi progetta un cifrario la differenza è enorme. Prima di dire «è sicuro» bisogna rispondere a una domanda: **sicuro contro qualcuno che ha in mano che cosa?**`,
    blocks: [
      { type: "text", ref: "8.2.1", title: "Tre livelli", body: `• **Ciphertext-only attack**: Trudy ha solo il testo cifrato che ha intercettato. Non sa niente di quello che c'è scritto, e può contare solo sulle statistiche.
• **Known-plaintext attack**: conosce qualche **coppia**, un pezzo in chiaro e lo stesso pezzo cifrato. Magari sa per certo che dentro ci sono i nomi «bob» e «alice». O magari ha registrato tutto, e poi ha trovato su un foglietto uno dei messaggi decifrati.
• **Chosen-plaintext attack**: è lei a **scegliere** il testo in chiaro, e riesce a vederne la versione cifrata. Le basta convincere Alice a mandare una certa frase.` },
      { type: "scene", id: "attacchi", title: "La tavola di Trudy si riempie", intro: "Passa da un caso all'altro, e guarda quante lettere conosce con certezza." },
      { type: "text", title: "L'asticella di oggi", body: `Contro i cifrari visti finora, il terzo attacco vince con una frase sola. Fra poco arrivano cifrari per cui non è così: puoi farti cifrare tutti i testi che vuoi, e la chiave resta segreta. Oggi è il **minimo** che si chiede a un algoritmo serio.` },
      { type: "check", id: "c-attacchi", q: "Il tuo servizio cifra il profilo di ogni utente. Un utente cambia la sua biografia quante volte vuole, e ogni volta vede il testo cifrato in un'API. Che attacco può provare?", answer: 2, options: [
        ["Ciphertext-only: vede solo testo cifrato", "Vede anche il testo in chiaro, perché l'ha scritto lui."],
        ["Known-plaintext: conosce la sua biografia", "Sì, ma può fare di più. Non si limita a conoscerla: la decide."],
        ["Chosen-plaintext: sceglie che cosa far cifrare", "Con le applicazioni web è il caso normale, non quello estremo. È il motivo per cui un cifrario deve reggere anche a questo."]] },
      { type: "work", body: "Attenzione a cifrare insieme un segreto tuo e un testo deciso dall'utente. Fra il 2012 e il 2013 due attacchi a HTTPS, CRIME e BREACH, hanno sfruttato proprio questo: con la compressione attiva, il messaggio si accorciava di un byte ogni volta che l'attaccante indovinava un pezzo del cookie." },
    ],
    recap: ["Gli attacchi si distinguono da quello che Trudy ha in mano: solo testo cifrato, qualche coppia nota, testi scelti da lei.", "Il monoalfabetico cade in tutti e tre i casi. Nel terzo basta una frase.", "Un cifrario moderno deve resistere anche a chi sceglie il testo."],
    words: [["Ciphertext-only attack", "Chi attacca ha solo testo cifrato."], ["Known-plaintext attack", "Chi attacca conosce alcune coppie di testo in chiaro e cifrato."], ["Chosen-plaintext attack", "Chi attacca sceglie il testo da cifrare e ne vede il risultato."]],
  },
  {
    id: "8.2.1d", n: "8.2.1", part: P, title: "Cambiare alfabeto a ogni lettera", subtitle: "La cifratura polialfabetica", pages: "4–5",
    open: `Il monoalfabetico cade perché una lettera diventa sempre la stessa. La correzione viene in mente da sola: **cambiare tabella a ogni lettera**. L'idea ha circa cinquecento anni. Fra i primi a scriverne ci fu Leon Battista Alberti, l'architetto, che nel Quattrocento disegnò proprio un disco come quello che hai girato due pagine fa.`,
    blocks: [
      { type: "text", ref: "8.2.1", title: "Due dischi, a turno", body: `Il **cifrario polialfabetico** (*polyalphabetic encryption*) usa più cifrari monoalfabetici, e la **posizione** della lettera decide quale. L'esempio del libro ne ha due, entrambi di Cesare: C1 con k = 5 e C2 con k = 19. L'ordine è C1, C2, C2, C1, C2, poi si ricomincia: la sesta lettera usa di nuovo C1.

La chiave adesso sono tre cose insieme: i due spostamenti **e** l'ordine in cui si alternano.` },
      { type: "scene", id: "alternati", fig: "8.4", title: "bob, i love you.", intro: "Premi Rivedi e segui i dischi. Tieni d'occhio le due b.", caption: "I due spostamenti, l'ordine e il messaggio sono quelli del libro. Spazi e punteggiatura non contano." },
      { type: "text", title: "Le tracce si confondono", body: `Le due b hanno preso due strade diverse, e nel testo cifrato una stessa lettera può venire da lettere diverse. Contare non dice più la verità. Più cifrari si alternano, più le colonne si livellano.` },
      { type: "scene", id: "piatto", title: "Lo stesso messaggio, contato di nuovo", intro: "Sposta il cursore. È il messaggio della cena, cifrato ogni volta con più dischi.", caption: "Il messaggio ha 136 lettere: su un testo così corto le colonne non diventano mai del tutto uguali." },
      { type: "text", title: "Meglio, ma non abbastanza", body: `Resta una regolarità: lo schema **si ripete**. Se Trudy capisce che torna uguale ogni cinque lettere, può dividere il testo in cinque mucchi e trattarli come cinque cifrari di Cesare, uno alla volta.

La lezione però è quella giusta, e la ritroverai in tutto il capitolo: **la stessa cosa in ingresso non deve dare sempre la stessa cosa in uscita**.` },
      { type: "check", id: "c-poli", q: "Con lo schema C1 C2 C2 C1 C2, quali lettere del messaggio sono cifrate con lo stesso disco della prima?", answer: 1, options: [
        ["La sesta, l'undicesima, la sedicesima", "Sono quelle dove lo schema ricomincia, e usano C1. Ma C1 compare due volte in ogni giro."],
        ["La quarta, la sesta, la nona, l'undicesima…", "In ogni gruppo di cinque C1 è al primo e al quarto posto."],
        ["Nessuna: il disco cambia ogni volta", "Di dischi ce ne sono solo due. Con undici lettere si ripetono per forza."]] },
    ],
    recap: ["Il cifrario polialfabetico alterna più alfabeti: la stessa lettera, in posti diversi, diventa lettere diverse.", "La chiave è fatta dagli spostamenti e dallo schema con cui si alternano.", "Le frequenze si appiattiscono, ma lo schema che si ripete è ancora un appiglio."],
    words: [["Cifratura polialfabetica", "Più cifrari monoalfabetici, scelti in base alla posizione della lettera."], ["Schema (pattern)", "L'ordine in cui si alternano i cifrari. Fa parte della chiave."]],
  },
];
