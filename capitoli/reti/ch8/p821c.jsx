// 8.2.1, terza parte: messaggi lunghi. Blocchi uguali, numeri a caso, CBC
import { useMemo, useState } from "react";
import { C, Inline, Slider, Stats, Stepper, Story, Toggle, clamp, ease, num, useStepper } from "base";
import { Cable, Glow, Label, Scene, along } from "kit";
import { T81, aesCbc, aesEcb, b3, cbc3, cut3, ecb3, rand3, unhex, uncbc3 } from "./crypto.js";
import { Bits, CipherBox, Defs8, INK, Plus, Sheet, Who, mono } from "./draw.jsx";

// ---- una figura cifrata per davvero ------------------------------------------------------------------------------------
// 160 x 96 punti, 4 byte per punto: ogni blocco di AES copre 4 punti in fila
const W = 160, H = 96, KEY = unhex("2b7e151628aed2a6abf7158809cf4f3c"), IV = unhex("8d3f0a77c41be2569a10fe3462cd95b8");
const INKS = { sky: [38, 74, 130], moon: [252, 236, 168], far: [92, 116, 152], near: [58, 80, 112], snow: [240, 246, 250], field: [70, 128, 78], wall: [214, 120, 84], roof: [122, 48, 38], light: [255, 214, 96], paper: [250, 246, 232], ink: [30, 40, 64], line: [176, 204, 232] };
const peak = (x, c, top, k) => top + Math.abs(x - c) * k;
const DIGIT = { 4: ["10010", "10010", "10010", "11111", "00010", "00010", "00010"], 8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"], 2: ["01110", "10001", "00001", "00110", "01000", "10000", "11111"], 1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"] };
export const PICTURES = {
  casa: (x, y) => {
    if (x >= 58 && x < 100 && y >= 62 && y < 86) return (x >= 64 && x < 72) || (x >= 86 && x < 94) ? (y >= 68 && y < 76 ? "light" : "wall") : x >= 76 && x < 82 && y >= 72 ? "roof" : "wall";
    if (y >= 46 && y < 62 && Math.abs(x - 79) < (y - 45) * 1.6) return "roof";
    if (y >= 80) return "field"; if ((x - 130) ** 2 + (y - 20) ** 2 < 144) return "moon";
    const n = Math.min(peak(x, 24, 34, 0.9), peak(x, 118, 44, 0.8)); if (y > n) return "near";
    const f = Math.min(peak(x, 52, 14, 0.95), peak(x, 100, 26, 1)); if (y > f) return y < f + 8 ? "snow" : "far"; return "sky";
  },
  pin: (x, y) => { const s = 6, d = Math.floor((x - 14) / (s * 6)), cx = Math.floor(((x - 14) % (s * 6)) / s), cy = Math.floor((y - 28) / s); if (x >= 14 && d < 4 && cx < 5 && cy >= 0 && cy < 7 && DIGIT["4821"[d]][cy][cx] === "1") return "ink"; return y % 16 === 15 ? "line" : "paper"; },
};
const raw = (id) => { const out = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) out.push(...INKS[PICTURES[id](x, y)], 255); return out; };
export const picture = (id, how) => { const b = raw(id); return how === "ecb" ? aesEcb(KEY, b) : how === "cbc" ? aesCbc(KEY, IV, b, false) : b; };
export const twins = (b) => { const seen = new Map(); for (let i = 0; i < b.length; i += 16) { const k = b.slice(i, i + 16).join(); seen.set(k, (seen.get(k) || 0) + 1); } return seen.size; };
// Un file BMP a 24 bit, scritto byte per byte
const bmp = (b) => {
  const len = W * H * 3, le = (n, k) => Array.from({ length: k }, (_, i) => (n >> (8 * i)) & 255), out = [66, 77, ...le(54 + len, 4), 0, 0, 0, 0, ...le(54, 4), ...le(40, 4), ...le(W, 4), ...le(-H >>> 0, 4), 1, 0, 24, 0, ...le(0, 4), ...le(len, 4), ...le(2835, 4), ...le(2835, 4), ...le(0, 8)];
  for (let i = 0; i < b.length; i += 4) out.push(b[i + 2], b[i + 1], b[i]);
  let s = ""; for (let i = 0; i < out.length; i += 4096) s += String.fromCharCode(...out.slice(i, i + 4096)); return `data:image/bmp;base64,${btoa(s)}`;
};
const Frame = ({ x, y, w, src, title, color }) => <g><rect x={x - 6} y={y - 6} width={w + 12} height={w * 0.6 + 12} rx={3} fill="url(#k-steelTop)" stroke="#0b0f16" /><image href={src} x={x} y={y} width={w} height={w * 0.6} preserveAspectRatio="none" style={{ imageRendering: "pixelated" }} /><Label x={x + w / 2} y={y + w * 0.6 + 26} color={color} bold>{title}</Label></g>;
function Copies() {
  const [id, setId] = useState("casa"), all = useMemo(() => { const p = picture(id), e = picture(id, "ecb"), c = picture(id, "cbc"); return { src: [p, e, c].map(bmp), n: [p, e, c].map(twins) }; }, [id]), blocks = (W * H * 4) / 16;
  return (
    <>
      <Toggle label="Che cosa cifra Alice" value={id} options={[["casa", "Un disegno"], ["pin", "Un biglietto con il PIN"]]} onChange={setId} />
      <Scene h={(w) => (w < 460 ? 346 : ((w - 84) / 3) * 0.6 + 58)} label="La stessa figura in chiaro, cifrata un blocco alla volta, e cifrata concatenando i blocchi">
        {(w) => {
          const p = w < 460, a = p ? 210 : (w - 84) / 3, b = p ? (w - 44) / 2 : a;
          return p ? <><Frame x={(w - a) / 2} y={12} w={a} src={all.src[0]} title="in chiaro" color="#c9d1d9" /><Frame x={10} y={200} w={b} src={all.src[1]} title="blocco per blocco" color="#fca5a5" /><Frame x={w - b - 10} y={200} w={b} src={all.src[2]} title="con CBC" color="#86efac" /></>
            : [["in chiaro", "#c9d1d9"], ["blocco per blocco", "#fca5a5"], ["concatenati (CBC)", "#86efac"]].map(([t, c], i) => <Frame key={t} x={14 + i * (a + 28)} y={14} w={a} src={all.src[i]} title={t} color={c} />);
        }}
      </Scene>
      <Stats items={[[num(blocks), "blocchi da cifrare"], [num(all.n[1]), "diversi fra loro, blocco per blocco", C.bad], [num(all.n[2]), "diversi fra loro, concatenati", C.ok]]} />
      <p className="now"><Inline text={id === "pin" ? "Trudy non ha la chiave, e non ha decifrato niente. Il **PIN** lo legge lo stesso." : "Nella seconda figura ogni colore è diventato un altro colore, **sempre lo stesso**. I contorni sono rimasti al loro posto."} /></p>
    </>
  );
}

// ---- l'esempio del libro: 010 010 010 --------------------------------------------------------------------------------------
const M3 = cut3("010010010"), RAND = { libro: cut3("001111100"), altri: cut3("110010101") };
function Random() {
  const [how, setHow] = useState("no"), [who, setWho] = useState("libro"), r = RAND[who], on = how === "si", c = on ? rand3(M3, r) : ecb3(M3), same = new Set(c).size === 1;
  return (
    <>
      <Toggle label="Prima di passare dalla tabella" value={how} options={[["no", "Niente", "il blocco com'è"], ["si", "Un numero a caso", "nuovo per ogni blocco"]]} onChange={setHow} />
      {on && <Toggle label="I numeri a caso" value={who} options={[["libro", "001 111 100", "quelli del libro"], ["altri", "110 010 101", "altri"]]} onChange={setWho} />}
      <Scene h={(w) => (w < 620 ? 372 : 342)} label={`Il messaggio 010 010 010 diventa ${c.map(b3).join(" ")}`}>
        {(w) => {
          const p = w < 620, X = [0, 1, 2].map((i) => (p ? w * (0.2 + i * 0.3) : w * 0.3 + i * w * 0.2)), s = p ? 21 : 24, y = on ? [34, 88, 142, 206, 286] : [34, 0, 0, 164, 286], lab = (Y, t, col) => !p && <Label x={w * 0.17} y={Y + 5} anchor="end" color={col || "#8b949e"}>{t}</Label>;
          return (
            <>
              {lab(y[0], "in chiaro")}{on && lab(y[1], "a caso, r(i)", "#d8b4fe")}{on && lab(y[2], "XOR")}{lab(y[3], "tabella 8.1")}{lab(y[4], "cifrato", "#fcd34d")}
              {X.map((x, i) => (
                <g key={i}>
                  <path d={`M${x} ${y[0] + 14}V${y[4] - 16}`} stroke="#59636f" strokeWidth={3} />
                  <Bits x={x} y={y[0]} bits={b3(M3[i])} s={s} />{on && <><path d={`M${x + (p ? 0 : 58)} ${y[1]}H${x}`} stroke="#59636f" strokeWidth={p ? 0 : 3} /><Bits x={p ? x : x + 62} y={p ? y[1] - 14 : y[1]} bits={b3(r[i])} s={p ? s : 20} color="#c084fc" /><Plus x={x} y={p ? y[1] + 14 : y[1]} r={11} /><Bits x={x} y={y[2]} bits={b3(M3[i] ^ r[i])} s={s} color="#e2e8f0" /></>}
                  <g><rect x={x - 42} y={y[3] - 17} width={84} height={34} rx={5} fill="url(#q-case)" stroke="#2a170a" /><text x={x} y={y[3] + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#ffe6b0" style={mono}>{b3(M3[i] ^ (on ? r[i] : 0))}→{b3(c[i])}</text></g>
                  {same && <Glow x={x} y={y[4]} r={56} color={C.bad} opacity={0.7} />}<Bits x={x} y={y[4]} bits={b3(c[i])} s={s} color={C.cache} />
                </g>
              ))}
              <Label x={p ? w / 2 : X[1]} y={y[4] + 38} color={same ? "#fca5a5" : "#86efac"} bold>{same ? "tre blocchi uguali: si vede che il messaggio si ripete" : "tre blocchi diversi, anche se il messaggio si ripete"}</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[["9", "bit del messaggio"], [on ? "18" : "9", "bit che passano sul cavo", on ? C.bad : C.ok]]} />
      <p className="now"><Inline text={on ? `Alice spedisce **${c.map((x, i) => `${b3(x)} ${b3(r[i])}`).join("**, **")}**: ogni blocco cifrato con il suo numero, in chiaro. Bob passa dalla tabella al contrario, poi rifà lo XOR.` : "**101 101 101.** Trudy non sa che cosa voglia dire, ma sa che Alice ha detto tre volte la stessa cosa."} /></p>
    </>
  );
}

// ---- CBC, un blocco alla volta ------------------------------------------------------------------------------------------------
const C0 = 1, CH = cbc3(M3, C0);
const TELL = {
  cifra: [
    "Alice sceglie a caso un solo blocco, **001**: è il **vettore di inizializzazione**, IV. Lo chiama c(0), e lo manda a Bob in chiaro.",
    "Primo blocco. 010 XOR 001 fa **011**. La tabella lo trasforma in **100**: è c(1), e parte.",
    "Secondo blocco. Al posto di un nuovo numero a caso usa **quello che ha appena spedito**: 010 XOR 100 fa 110, che diventa **000**.",
    "Terzo blocco, allo stesso modo: 010 XOR 000 fa 010, che diventa **101**.",
    "Sul cavo passano **001 100 000 101**. Il messaggio era tre volte 010, e non si vede. In più c'è un blocco solo, l'IV.",
  ],
  decifra: [
    "Bob ha ricevuto quattro blocchi: l'IV e i tre cifrati. La chiave, cioè la tabella, ce l'ha già. Adesso si va **dal basso verso l'alto**.",
    "Primo blocco. La tabella al contrario porta **100** in 011. Poi XOR con l'IV: 011 XOR 001 fa **010**.",
    "Secondo blocco. 000 torna 110, e stavolta lo XOR è con **c(1)**, che Bob ha ricevuto un attimo fa: 110 XOR 100 fa **010**.",
    "Terzo blocco: 101 torna 010, XOR con c(2) che è 000, e viene di nuovo **010**.",
    "Il messaggio è tornato: **010 010 010**. A Bob non è servito altro che la chiave e quello che era passato sul cavo.",
  ],
};
function Chain() {
  const [dir, setDir] = useState("cifra"), back = dir === "decifra";
  return (
    <>
      <Toggle label="Chi lavora" value={dir} options={[["cifra", "Alice cifra"], ["decifra", "Bob decifra"]]} onChange={setDir} />
      <Story key={dir} frames={TELL[dir]} ms={1500}>
        {(t, i) => (
          <Scene h={(w) => (w < 620 ? 344 : 350)} label={back ? "Bob decifra una catena di blocchi" : "Ogni blocco cifrato entra nello XOR del blocco dopo"}>
            {(w) => {
              const p = w < 620, X = [0, 1, 2, 3].map((k) => (p ? 42 + k * ((w - 84) / 3) : w * 0.14 + k * w * 0.24)), s = p ? 18 : 26, Y = [36, 100, 156, 214, 296], half = (3 * (s + 3)) / 2;
              return (
                <>
                  {!p && <><Label x={X[0]} y={41} color="#8b949e">in chiaro →</Label></>}
                  {[1, 2, 3].map((k) => {
                    const m = M3[k - 1], prev = k === 1 ? C0 : CH[k - 2], x = X[k], f = clamp(t - k + 1), on = i === k && f < 1, done = t >= k, live = f > 0, near = (a) => (back ? 1 - a : a), dot = live && f < 1 ? along([[x, Y[0]], [x, Y[4]]], near(ease(f))) : null, from = [X[k - 1] + half + 4, Y[4]], link = [from, [x - (p ? 36 : 62), Y[4]], [x - (p ? 36 : 62), Y[1]], [x - 13, Y[1]]], hop = live && f < 0.55 ? along(link, ease(f / 0.55)) : null;
                    return (
                      <g key={k}>
                        <Cable points={[[x, Y[0] + s / 2 + 3], [x, Y[4] - s / 2 - 3]]} w={4} lit={live} color={on ? C.cache : "#59636f"} />
                        <Cable points={link} w={4} lit={i >= k} color={k === 1 ? "#c084fc" : C.cache} opacity={i >= k ? 1 : 0.4} />
                        {hop && <><Glow x={hop[0]} y={hop[1]} r={18} color={k === 1 ? C.server : C.cache} /><circle cx={hop[0]} cy={hop[1]} r={5} fill="#fff" /></>}
                        <g opacity={back ? (done ? 1 : 0.12) : 1}><Bits x={x} y={Y[0]} bits={b3(m)} s={s} color={C.client} hot={back && done && i === k} /></g>
                        <Plus x={x} y={Y[1]} r={12} color={i === k ? "#fff" : "#8b98a8"} />
                        <g opacity={(back ? f > 0.45 : f > 0.4) ? 1 : 0.12}><Bits x={x} y={Y[2]} bits={b3(m ^ prev)} s={p ? 17 : 20} color="#e2e8f0" /></g>
                        <rect x={x - (p ? 29 : 46)} y={Y[3] - 18} width={p ? 58 : 92} height={36} rx={5} fill="url(#q-case)" stroke={i === k ? "#fcd34d" : "#2a170a"} strokeWidth={i === k ? 2 : 1} /><text x={x} y={Y[3] + 5} textAnchor="middle" fontSize={p ? 13 : 14} fontWeight={700} fill="#ffe6b0">{back ? "tabella⁻¹" : "tabella"}</text>
                        <g opacity={back ? 1 : done ? 1 : 0.12}><Bits x={x} y={Y[4]} bits={b3(CH[k - 1])} s={s} color={C.cache} hot={!back && done && i === k} /></g>
                        <Label x={x} y={Y[4] + 34} color="#8b949e">{`c(${k})`}</Label>{dot && <><Glow x={dot[0]} y={dot[1]} r={20} color="#fff" opacity={0.7} /><circle cx={dot[0]} cy={dot[1]} r={5} fill="#fff" /></>}
                      </g>
                    );
                  })}
                  <Bits x={X[0]} y={Y[4]} bits={b3(C0)} s={s} color="#c084fc" hot={i === 0} /><Label x={X[0]} y={Y[4] + 34} color="#d8b4fe" bold>{p ? "IV" : "c(0), cioè IV"}</Label>
                </>
              );
            }}
          </Scene>
        )}
      </Story>
    </>
  );
}
function Cost() {
  const [n, setN] = useState(4), len = [1, 4, 16, 64, 256][n - 1], rows = [["Un numero a caso per blocco", 2 * len, C.bad], ["CBC: un IV in tutto", len + 1, C.ok]], top = 2 * len;
  return (
    <>
      <Slider label="Lunghezza del messaggio, in blocchi" value={n} show={num(len)} min={1} max={5} onChange={setN} />
      <Scene h={132} label={`Per ${len} blocchi di messaggio ne passano ${2 * len} con i numeri a caso e ${len + 1} con CBC`}>
        {(w) => rows.map(([name, v, color], i) => { const y = 26 + i * 58, L = w - 20, u = L / top, cells = v <= 64; return <g key={name}><Label x={10} y={y - 6} anchor="start" color="#c9d1d9">{`${name}: ${num(v)} blocchi`}</Label>{cells ? Array.from({ length: v }, (_, k) => { const extra = i ? k === 0 : k % 2 === 1; return <rect key={k} x={10 + k * u} y={y + 4} width={Math.max(1, u - (u > 5 ? 2 : 0.6))} height={22} rx={u > 8 ? 3 : 0} fill={extra ? "#c084fc" : "#8e99a6"} />; }) : <><rect x={10} y={y + 4} width={len * u} height={22} fill="#8e99a6" /><rect x={10 + (i ? 0 : len * u)} y={y + 4} width={Math.max(3, (v - len) * u)} height={22} fill="#c084fc" /></>}</g>; })}
      </Scene>
      <Stats items={[["+100%", "traffico in più, con un numero a caso per blocco", "#c084fc"], [`+${num(100 / len, len > 10 ? 1 : 0)}%`, "traffico in più, con CBC", C.ok]]} />
    </>
  );
}

const P = "8.2.1 Chiave simmetrica";
export const scenes = { fotocopia: () => <><Defs8 /><Copies /></>, casuale: () => <><Defs8 /><Random /></>, catena: () => <><Defs8 /><Chain /></>, costo: () => <><Defs8 /><Cost /></> };
export const checks = [
  { name: "libro: 010010010 senza caso diventa 101101101", got: () => ecb3(M3).map(b3).join(""), want: "101101101" },
  { name: "libro: con r = 001, 111, 100 diventa 100, 010, 000", got: () => rand3(M3, RAND.libro).map(b3), want: ["100", "010", "000"] },
  { name: "anche con gli altri numeri i tre blocchi sono diversi", got: () => new Set(rand3(M3, RAND.altri)).size, want: 3 },
  { name: "libro: CBC con IV 001 dà 100, 000, 101", got: () => CH.map(b3), want: ["100", "000", "101"] },
  { name: "Bob ritrova il messaggio", got: () => uncbc3(CH, C0).map(b3).join(""), want: "010010010" },
  { name: "la figura: blocchi diversi in chiaro e blocco per blocco sono gli stessi, con CBC tutti", got: () => ["casa", "pin"].map((id) => [twins(picture(id)) === twins(picture(id, "ecb")), twins(picture(id, "cbc"))]), want: [[true, 3840], [true, 3840]] },
];
export const lessons = [
  {
    id: "8.2.1h", n: "8.2.1", part: P, title: "Quando i blocchi si ripetono", subtitle: "Un cifrario perfetto, usato male", pages: "7–8",
    open: `AES è robusto, ma prende 16 byte alla volta. Un messaggio vero è molto più lungo: una pagina, una foto, un film. La cosa ovvia è tagliarlo a blocchi e cifrarli uno dopo l'altro. Sembra innocuo, e invece riporta indietro **il difetto del monoalfabetico**. Stavolta si vede a occhio nudo.`,
    blocks: [
      { type: "text", ref: "8.2.1+2", title: "Lo stesso blocco, lo stesso risultato", body: `Con una chiave fissata, un blocco dà sempre lo stesso testo cifrato. E nei dati veri i blocchi si ripetono di continuo. Il libro fa l'esempio di \`HTTP/1.1\`, che compare in ogni richiesta: chi ascolta vede due pezzi cifrati identici, conosce il protocollo, e indovina che cosa c'è sotto. A volte, riconoscendo un pezzo dopo l'altro, ricostruisce tutto il messaggio.` },
      { type: "scene", id: "fotocopia", title: "Tre volte la stessa figura", intro: "Al centro ogni blocco è cifrato per conto suo, con AES. Cambia figura.", caption: "È AES-128 vero: la pagina lo calcola su tutti i 3.840 blocchi, ognuno di quattro punti in fila. I colori della figura cifrata sono i byte che escono dal cifrario." },
      { type: "text", title: "Mescolare un po' di caso", body: `Serve che due blocchi uguali diano risultati **diversi**. Il rimedio è aggiungere un numero a caso, r(i), diverso per ogni blocco, prima di cifrare.

Per aggiungerlo si usa lo **XOR**, un'operazione sui bit che vedrai ovunque in questo capitolo: due bit uguali danno 0, due bit diversi danno 1. Ha una proprietà comodissima: rifatta con lo stesso numero, **si annulla**. Il libro scrive \`c(i) = K_S(m(i) ⊕ r(i))\`.

Bob deve conoscere r(i), quindi Alice lo manda insieme al blocco, **in chiaro**. Trudy lo vede, ma senza la chiave non le serve a niente.` },
      { type: "scene", id: "casuale", title: "010, tre volte", intro: "Confronta la riga in fondo nei due modi.", caption: "Messaggio, tabella e numeri a caso sono quelli dell'esempio del libro." },
      { type: "text", title: "Funziona, ma costa il doppio", body: `Per ogni blocco del messaggio ne viaggia un altro, fatto di puro caso. Un film da 4 GB diventerebbe 8. L'idea è giusta, e il prezzo è assurdo. Nella prossima pagina si tiene l'idea e si toglie il prezzo.` },
      { type: "check", id: "c-ecb", q: "Una colonna del database contiene «sì» o «no», cifrato ogni volta con la stessa chiave e senza niente di casuale. Trudy ruba la tabella. Che cosa sa?", answer: 0, options: [
        ["Chi ha risposto allo stesso modo", "I valori cifrati sono solo due. Se di una persona conosce la risposta, conosce quella di tutti."],
        ["Niente: senza la chiave sono byte a caso", "Sarebbero byte a caso se cambiassero ogni volta. Qui ce ne sono solo due, che si ripetono."],
        ["Tutto: due valori si decifrano subito", "La chiave non l'ha trovata, e quale dei due sia il «sì» non è scritto da nessuna parte. Le basta però una risposta nota per saperlo."]] },
    ],
    recap: ["Cifrare i blocchi uno per uno lascia vedere quali sono uguali, e a volte tutto il disegno.", "Lo XOR con un numero a caso rende diversi due blocchi uguali, e si annulla rifacendolo.", "Un numero a caso per ogni blocco raddoppia il traffico."],
    words: [["XOR (⊕)", "Confronta due bit: 0 se sono uguali, 1 se sono diversi. Ripetuto con lo stesso valore si annulla."], ["Blocco per blocco (ECB)", "Cifrare ogni blocco da solo. Nelle librerie si chiama ECB: da evitare."]],
  },
  {
    id: "8.2.1i", n: "8.2.1", part: P, title: "CBC: ogni blocco aiuta il successivo", subtitle: "Un solo numero a caso per tutto il messaggio", pages: "8–9",
    open: `Ci serve qualcosa che sembri casuale, diverso per ogni blocco, e che Bob conosca già senza doverglielo spedire. Guarda bene che cosa sta passando sul cavo: il **testo cifrato** sembra casuale, cambia a ogni blocco, e Bob ce l'ha per forza. È già lì, gratis. **CBC** usa quello.`,
    blocks: [
      { type: "text", ref: "8.2.1+2", title: "Tre regole", body: `Si chiama **Cipher Block Chaining**, concatenazione di blocchi cifrati.

1. Prima di cominciare Alice genera un blocco a caso, l'**Initialization Vector** (IV), e lo manda in chiaro. Vale come c(0).
2. Il primo blocco fa lo XOR con l'IV, poi si cifra: \`c(1) = K_S(m(1) ⊕ c(0))\`.
3. Ogni blocco dopo fa lo XOR con **il blocco cifrato precedente**: \`c(i) = K_S(m(i) ⊕ c(i−1))\`.` },
      { type: "scene", id: "catena", title: "La catena, avanti e indietro", intro: "Segui Alice passo per passo, poi passa a Bob.", caption: "È l'esempio del libro: messaggio 010 010 010, IV 001, tabella 8.1." },
      { type: "text", title: "Che cosa ci abbiamo guadagnato", body: `• **Bob recupera tutto.** Gli servono solo la chiave e il blocco ricevuto prima.
• **Blocchi uguali, cifre diverse**, quasi sempre: una coincidenza è possibile, ma con blocchi da 128 bit è rarissima.
• **L'IV in chiaro non aiuta Trudy**, perché le manca la chiave.
• **Il costo è un blocco**, non uno per ogni blocco.` },
      { type: "scene", id: "costo", title: "Quanto traffico in più", intro: "Allunga il messaggio. In viola quello che non è messaggio." },
      { type: "text", title: "Un dettaglio per chi progetta protocolli", body: `CBC lascia un compito a chi scrive il protocollo: serve un posto dove **far arrivare l'IV** dal mittente al destinatario. Sembra una pignoleria, e invece è un pezzo di ogni protocollo sicuro. In [TLS](#8.6.2) lo ritroverai.` },
      { type: "check", id: "c-cbc", q: "Alice cifra con CBC due messaggi identici, con la stessa chiave e, per pigrizia, **con lo stesso IV**. Che cosa vede Trudy?", answer: 1, options: [
        ["Due testi diversi: ci pensa la catena", "La catena rende diversi i blocchi dentro un messaggio. Ma se tutto parte uguale, tutto prosegue uguale."],
        ["Due testi cifrati identici", "Stesso messaggio, stessa chiave, stesso punto di partenza. L'IV deve cambiare ogni volta, proprio per questo."],
        ["Il messaggio in chiaro", "La chiave resta segreta. Trudy però capisce che Alice ha ripetuto la stessa cosa, e potrebbe bastarle."]] },
      { type: "today", body: `CBC ha servito il web per vent'anni, poi ha mostrato un limite: nasconde, ma **non si accorge delle modifiche**. Attacchi come POODLE, nel 2014, passavano da lì. TLS 1.3 non lo usa più. Al suo posto c'è soprattutto **GCM**, che dà a ogni blocco un numero progressivo al posto della catena, e aggiunge un controllo contro le modifiche. L'idea di fondo è rimasta: un valore che non si ripete mai.` },
      { type: "work", body: "In Node: `createCipheriv(\"aes-256-gcm\", key, iv)`. L'IV sono 12 byte presi da `randomBytes`, **nuovi a ogni messaggio**, e si salvano accanto al testo cifrato: non sono un segreto. Se in un tutorial vedi un IV fisso scritto nel codice, o `ecb` nel nome, chiudi la pagina." },
    ],
    recap: ["In CBC ogni blocco fa lo XOR con il blocco cifrato precedente. Il primo usa l'IV.", "L'IV è casuale, viaggia in chiaro, e cambia a ogni messaggio.", "Il costo è un blocco in tutto. CBC però nasconde e basta: delle modifiche non si accorge."],
    words: [["Cipher Block Chaining (CBC)", "Ogni blocco si mescola con il testo cifrato di quello prima."], ["Initialization Vector (IV)", "Il blocco casuale da cui parte la catena. Non è segreto, ma non va riusato."], ["GCM", "Il modo più usato oggi con AES: numera i blocchi, e controlla che nessuno li abbia toccati."]],
  },
];
