// 8.2.2, seconda metà: chiavi di sessione, perché RSA funziona, su che cosa si regge, Diffie-Hellman
import { useState } from "react";
import { C, Inline, Slider, Stats, Stepper, Story, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Glow, Label, Scene, Shadow, along } from "kit";
import { dh, inverse, modPow } from "./crypto.js";
import { CipherBox, Cross, Defs8, Desk, INK, KeyArt, Padlock, Sheet, Strongbox, Tap, Type, Who, mono } from "./draw.jsx";
import { RAW } from "./data.js";

// ---- chiavi di sessione. Velocità misurate con openssl speed sul server di questa pagina, un core ------------------------
const SPEED = { open: 3624, aes: 18e9, chunk: 190 };
export const byRsa = (b) => Math.ceil(b / SPEED.chunk) / SPEED.open, hybrid = (b) => 1 / SPEED.open + b / SPEED.aes;
const SIZES = [[1e3, "un messaggio, 1 KB"], [1e5, "una pagina, 100 KB"], [5e6, "una foto, 5 MB"], [1e8, "un album, 100 MB"], [1e9, "un film, 1 GB"], [8e9, "un film in 4K, 8 GB"]];
export const lasts = (s) => (s < 1e-3 ? `${num(s * 1e6)} µs` : s < 1 ? `${num(s * 1e3, s < 0.01 ? 1 : 0)} ms` : s < 100 ? `${num(s, 1)} s` : s < 7200 ? `${num(s / 60)} min` : `${num(s / 3600, 1)} ore`);
function Double() {
  const [i, setI] = useState(4), [how, setHow] = useState("due"), [b, name] = SIZES[i], n = Math.ceil(b / SPEED.chunk), two = how === "due";
  return (
    <>
      <Slider label="Che cosa manda Alice" value={i} show={name} min={0} max={SIZES.length - 1} onChange={setI} />
      <Toggle label="Come lo chiude" value={how} options={[["uno", "Solo RSA", "un pezzetto alla volta"], ["due", "RSA e AES insieme", "una chiave di sessione"]]} onChange={setHow} />
      <Scene h={(w) => (w < 620 ? 330 : 226)} floor={196} label={two ? "I dati in una cassa chiusa con AES, la chiave della cassa in una scatoletta chiusa con RSA" : `${num(n)} scatolette, tutte da aprire con RSA`}>
        {(w) => {
          const p = w < 620, f = 196;
          if (!two) { const cols = p ? 6 : 13, rows = 4, s = p ? 48 : 54, shown = Math.min(n, cols * rows), x0 = (w - cols * s) / 2; return <>{Array.from({ length: shown }, (_, k) => { const r = Math.floor(k / cols); return <Strongbox key={k} x={x0 + (k % cols) * s + s / 2} y={f - r * (s * 0.68 + 3)} w={s - 5} color={INK.bob} />; })}<Label x={w / 2} y={p ? 236 : 216} color="#fca5a5" bold>{n > shown ? `… e altre ${num(n - shown)}` : `${num(n)} in tutto`}</Label>{p && <Label x={w / 2} y={262} color="#8b949e">ognuna contiene 190 byte</Label>}</>; }
          const cx = p ? w / 2 : w * 0.32, kx = p ? w / 2 : w * 0.72, ky = p ? 316 : f;
          return <><Strongbox x={cx} y={f} w={p ? 220 : 250} h={150} color={C.cache} /><Label x={cx} y={34} bold color="#fcd34d">{`${name.split(",")[0]}, chiuso con AES`}</Label><Strongbox x={kx} y={ky} w={p ? 108 : 124} h={82} color={INK.bob} open><g><KeyArt x={kx} y={ky - 41} w={66} kind="sym" color={C.cache} seed={3} /></g></Strongbox><Padlock x={kx + (p ? 72 : 82)} y={ky - 4} h={34} color={INK.bob} sign="+" /><Label x={kx} y={ky - 92} bold color="#93c5fd">la chiave di sessione, chiusa con RSA</Label></>;
        }}
      </Scene>
      <Stats items={[[lasts(byRsa(b)), "per aprire tutto, solo con RSA", C.bad], [lasts(hybrid(b)), "con una chiave di sessione", C.ok]]} />
    </>
  );
}

// ---- perché si torna al punto di partenza: le potenze girano in tondo -----------------------------------------------------------
const Z = 24, N = 35, E = 5, D = 29;
export const seat = (k) => ((k - 1) % Z) + 1;
function Carousel() {
  const [m, setM] = useState(12), last = E * D - 1, s = useStepper(last, { ms: 62 }), k = 1 + s.t, i = Math.round(k), turns = Math.floor((i - 1) / Z), v = modPow(m, i, N), end = s.t >= last;
  return (
    <>
      <Toggle label="La lettera di partenza" value={m} options={[[12, "l", "12"], [15, "o", "15"], [22, "v", "22"], [5, "e", "5"]]} onChange={(x) => { setM(x); s.restart(); }} />
      <Scene h={(w) => (w < 620 ? 392 : 356)} label={`${m} alla ${i} mod 35 fa ${v}`}>
        {(w) => {
          const p = w < 620, x = p ? w / 2 : w * 0.34, y = p ? 172 : 176, R = p ? 140 : 144, at = (q, r) => { const g = ((q - 1) / Z) * 2 * Math.PI - Math.PI / 2; return [x + r * Math.cos(g), y + r * Math.sin(g)]; }, [a, b] = at(k, R - 34), ts = p ? 26 : 28;
          return (
            <>
              <circle cx={x} cy={y} r={R + 18} fill="#12181f" stroke="#3a4552" /><circle cx={x} cy={y} r={R - 18} fill="#0b1016" stroke="#3a4552" />
              <path d={`M${at(1, R - 18).join(" ")}L${at(1, R + 18).join(" ")}`} stroke={C.ok} strokeWidth={0} />
              {Array.from({ length: Z }, (_, q) => { const [tx, ty] = at(q + 1, R), on = seat(i) === q + 1; return <g key={q}>{on && <Glow x={tx} y={ty} r={34} color="#fff" opacity={0.7} />}<Type x={tx} y={ty} s={ts} c={modPow(m, q + 1, N)} tone={on ? "#fff" : q === 0 ? "#86efac" : undefined} dim={!on && q !== 0} /></g>; })}
              <path d={`M${x} ${y}L${a} ${b}`} stroke={C.cache} strokeWidth={4} strokeLinecap="round" /><circle cx={x} cy={y} r={36} fill="#14181e" stroke="#3a4552" /><text x={x} y={y - 2} textAnchor="middle" fontSize={22} fontWeight={700} fill="#ffd88a" style={mono}>{i}</text><text x={x} y={y + 16} textAnchor="middle" fontSize={13} fill="#8b949e">esponente</text>
              {(() => { const X = p ? w / 2 : w * 0.77, Y = p ? 350 : 116; return p ? <Label x={X} y={Y} bold color="#e6edf3">{`${i} = ${turns} giri da 24, più ${seat(i)}`}</Label> : <><Label x={X} y={Y} bold size={17} color="#e6edf3">{`${i} = ${turns} × 24 + ${seat(i)}`}</Label><Label x={X} y={Y + 34} color="#8b949e">{`${turns} giri interi, e ci si ferma`}</Label><Label x={X} y={Y + 52} color="#8b949e">{`al posto ${seat(i)}`}</Label><Label x={X} y={Y + 98} bold size={17} color={end ? "#86efac" : "#ffd88a"}>{`lì c'è scritto ${v}`}</Label></>; })()}
              {p && <Label x={w / 2} y={374} color={end ? "#86efac" : "#ffd88a"}>{`lì c'è scritto ${v}`}</Label>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={end ? `Alice eleva alla 5, Bob alla 29: in tutto alla **145**. Sono 6 giri interi più un posto, e al primo posto c'è **${m}**, il messaggio.` : `Ogni moltiplicazione per ${m} fa avanzare di un posto. Dopo **24** posti i numeri si ripetono.`} /></p>
    </>
  );
}

// ---- Trudy prova a dividere -------------------------------------------------------------------------------------------------------
const PRIMES = (() => { const p = []; for (let i = 2; i < 1100; i++) if (p.every((q) => i % q)) p.push(i); return p; })();
export const LOCKS = { a: { n: 35, e: 5 }, b: { n: 3337, e: 17 }, c: { n: 1022117, e: 5 }, vero: null };
export const tries = (n) => PRIMES.filter((p) => p * p <= n);
export const crackN = ({ n, e }) => { const p = tries(n).find((x) => n % x === 0), q = n / p, z = (p - 1) * (q - 1); return { p, q, z, d: inverse(e, z), at: tries(n).indexOf(p) }; };
const BIG = BigInt("0x" + RAW.keys.bob.n).toString();
function Factor() {
  const [id, setId] = useState("b"), L = LOCKS[id], list = L ? tries(L.n) : [2], hit = L && crackN(L), s = useStepper(Math.max(1, list.length - 1), { ms: Math.max(24, 2600 / list.length), from: 0 }), i = Math.min(list.length - 1, Math.floor(s.t + 1e-6)), p0 = list[i], rest = L ? L.n % p0 : 1, won = L && i >= hit.at, shown = won ? hit.p : p0;
  return (
    <>
      <Toggle label="La chiave pubblica di Bob: quanto è grande n" value={id} options={[["a", "35", "2 cifre"], ["b", "3.337", "4 cifre"], ["c", "1.022.117", "7 cifre"], ["vero", "una chiave vera", "617 cifre"]]} onChange={(v) => { setId(v); s.seek(0); }} />
      <Scene h={(w) => (w < 620 ? 372 : 268)} label={L ? `Trudy divide ${L.n} per ${shown}` : "Un numero di 617 cifre"}>
        {(w) => {
          const p = w < 620, tx = p ? 42 : 58, ty = p ? 128 : 236, cx = p ? w / 2 + 34 : w * 0.56, cols = p ? 10 : 22, from = Math.max(0, Math.min(list.length - cols, i - Math.floor(cols / 2))), cell = (w - (p ? 16 : 170)) / cols, x0 = p ? 8 : 150;
          if (!L) { const per = p ? 35 : 78, rows = Array.from({ length: p ? 13 : 8 }, (_, r) => BIG.slice(r * per, r * per + per)); return <>{!p && null}{rows.map((r, k) => <text key={k} x={w / 2} y={30 + k * 22} textAnchor="middle" fontSize={p ? 13 : 15} fill="#aab4c1" opacity={1 - k * (p ? 0.055 : 0.07)} style={mono}>{r}</text>)}<Label x={w / 2} y={p ? 336 : 224} bold color="#fca5a5">{p ? "è il prodotto di due primi di 309 cifre" : "questo numero è il prodotto di due primi di 309 cifre l'uno"}</Label><Label x={w / 2} y={p ? 358 : 248} color="#8b949e">{p ? "nessuno sa quali, tranne Bob" : "nessuno sa quali, tranne chi ha generato la chiave"}</Label></>; }
          return (
            <>
              <Who id="trudy" x={tx} y={ty} h={p ? 96 : 118} name="" armR={won ? 120 : 50} />{won && <KeyArt x={p ? tx + 44 : tx + 56} y={p ? 36 : 118} w={p ? 52 : 62} kind="priv" color={INK.bob} seed={2} rot={-30} />}
              <text x={cx} y={p ? 62 : 58} textAnchor="middle" fontSize={p ? 22 : 30} fontWeight={700} fill="#e6edf3" style={mono}>{num(L.n)}</text><text x={cx} y={p ? 92 : 94} textAnchor="middle" fontSize={p ? 17 : 21} fontWeight={600} fill="#8b949e" style={mono}>{`÷ ${num(shown)} = ${num(Math.floor(L.n / shown))}`}</text><Label x={cx} y={p ? 118 : 122} bold size={15} color={won ? "#86efac" : "#fca5a5"}>{won ? "resto 0: trovato" : `resto ${num(rest)}: niente`}</Label>
              {list.slice(from, from + cols).map((q, k) => { const j = from + k, X = x0 + k * cell + cell / 2, Y = p ? 164 : 164, ok = j === hit.at && won, seen = j <= i && !(won && j > hit.at); return <g key={q} opacity={seen ? 1 : 0.35}><rect x={X - cell / 2 + 1.5} y={Y - 14} width={cell - 3} height={28} rx={3} fill={ok ? C.ok : j === i && !won ? "#fff3cd" : "#1a222c"} stroke="#3a4552" /><text x={X} y={Y + 5} textAnchor="middle" fontSize={13} fontWeight={600} fill={ok || (j === i && !won) ? "#0b0f16" : "#aab4c1"} style={mono}>{q}</text></g>; })}
              {won ? (p ? <><Label x={w / 2} y={214} color="#c9d1d9" mono>{`p = ${hit.p}, q = ${hit.q}`}</Label><Label x={w / 2} y={240} color="#c9d1d9" mono>{`z = ${hit.p - 1}·${hit.q - 1} = ${num(hit.z)}`}</Label><Label x={w / 2} y={266} bold color="#fcd34d" mono>{`d = ${num(hit.d)}`}</Label><Label x={w / 2} y={300} color="#fca5a5" bold>la chiave privata di Bob è sua</Label></> : <><Label x={cx} y={212} color="#c9d1d9" mono>{`z = ${hit.p - 1} · ${hit.q - 1} = ${num(hit.z)}   →   ${L.e} · d mod z = 1   →   d = ${num(hit.d)}`}</Label><Label x={cx} y={242} color="#fca5a5" bold>la chiave privata di Bob è sua</Label></>) : <Label x={p ? w / 2 : cx} y={p ? 214 : 212} color="#8b949e">{`${num(i + 1)} primi provati su ${num(list.length)}`}</Label>}
            </>
          );
        }}
      </Scene>
      {L ? <Stepper s={s} /> : null}
      <p className="now"><Inline text={L ? (won ? `Dopo ${num(hit.at + 1)} tentativi Trudy ha p e q. Il resto è aritmetica: chi conosce p e q ricava **d** in un attimo.` : `Trudy prova i numeri primi uno per uno. Basta fermarsi alla **radice** di n: uno dei due è per forza più piccolo.`) : "Con lo stesso metodo i tentativi avrebbero **305 zeri**. Esistono metodi molto migliori, e nemmeno quelli ci arrivano."} /></p>
    </>
  );
}

// ---- Diffie-Hellman: vernici e numeri --------------------------------------------------------------------------------------------------
export const DH = { p: 23, g: 5, a: 6, b: 15, t: 13 };
const HUE = { base: [246, 211, 70], a: [214, 62, 68], b: [52, 128, 214], t: [40, 40, 52] };
export const blend = (...c) => [0, 1, 2].map((k) => Math.round(c.reduce((x, y) => x + y[k], 0) / c.length));
const css = (c) => `rgb(${c.join(",")})`;
const mixA = blend(HUE.base, HUE.a), mixB = blend(HUE.base, HUE.b), mixT = blend(HUE.base, HUE.t), all = (x, y) => blend(HUE.base, HUE[x], HUE[y]);
const Can = ({ x, y, w = 54, c, label, lock }) => { const h = w * 0.86; return <g><Shadow x={x} y={y} w={w * 1.15} /><path d={`M${x - w / 2} ${y - h}v${h * 0.92}a${w / 2} ${w * 0.13} 0 0 0 ${w} 0v${-h * 0.92}z`} fill="url(#k-alu)" stroke="#2b323c" /><ellipse cx={x} cy={y - h} rx={w / 2} ry={w * 0.15} fill={c ? css(c) : "#1a222c"} stroke="#2b323c" strokeWidth={1.4} />{c && <><rect x={x - w * 0.34} y={y - h * 0.68} width={w * 0.68} height={h * 0.46} rx={3} fill={css(c)} stroke="#0b0f16" strokeWidth={0.7} /><path d={`M${x - w * 0.42} ${y - h * 0.94}q2 ${h * 0.3} ${w * 0.07} 0z`} fill={css(c)} /></>}{lock && <Padlock x={x + w * 0.5} y={y - h * 0.62} h={20} color="#c9d1d9" />}{label && <Label x={x} y={y + 20} color="#c9d1d9" bold mono>{label}</Label>}</g>; };
const TELL = {
  ascolta: [
    "Alice e Bob si accordano **in pubblico** su un colore di partenza, il giallo. Nei conti veri sono due numeri: p = 23 e g = 5.",
    "Ognuno ci mescola un colore **segreto**, che non dice a nessuno. Alice il rosso, cioè a = 6. Bob l'azzurro, b = 15.",
    "Si scambiano i barattoli mescolati. Trudy li vede passare tutti e due, ma **separare due vernici** già mescolate non si può.",
    "Ognuno aggiunge il proprio segreto al barattolo dell'altro. Dentro ci sono gli stessi tre colori, messi in ordine diverso: **viene la stessa tinta**.",
    "Quel colore non è mai passato sul cavo. È la **chiave di sessione**, e da qui in poi si usa AES.",
  ],
  mezzo: [
    "Stesso inizio. Ma stavolta Trudy non si limita a guardare: il cavo passa **dalle sue mani**.",
    "Anche lei ha un colore segreto, il nero, e prepara il suo barattolo.",
    "Prende i due barattoli e ne consegna **altri due, suoi**. Alice crede che venga da Bob, Bob crede che venga da Alice.",
    "Alice arriva a una tinta, Bob a un'altra. Trudy le ha tutte e due.",
    "Da adesso Trudy decifra quello che arriva da una parte, lo legge, lo ricifra per l'altra. **Nessuno dei due se ne accorge.** Manca un modo per sapere di chi è il barattolo.",
  ],
};
function Paint() {
  const [mode, setMode] = useState("ascolta"), mid = mode === "mezzo", k = dh(DH.g, DH.p, DH.a, DH.b), T = modPow(DH.g, DH.t, DH.p), sa = mid ? modPow(T, DH.a, DH.p) : k.sa, sb = mid ? modPow(T, DH.b, DH.p) : k.sb;
  return (
    <>
      <Toggle label="Che cosa fa Trudy" value={mode} options={[["ascolta", "Ascolta"], ["mezzo", "Si mette in mezzo"]]} onChange={setMode} />
      <Story key={mode} frames={TELL[mode]} ms={1700}>
        {(t, i) => (
          <Scene h={(w) => (w < 620 ? 428 : 404)} label={mid ? "Trudy sostituisce i barattoli: Alice e Bob finiscono con due chiavi diverse" : "Alice e Bob arrivano allo stesso colore senza averlo mai spedito"}>
            {(w) => {
              const p = w < 620, ax = p ? 58 : w * 0.17, bx = w - ax, cw = p ? 46 : 58, y1 = p ? 128 : 116, y2 = p ? 252 : 244, y3 = p ? 372 : 356, f = (n) => clamp(t - n), go = ease(f(1)), mx = w / 2, half = mid ? 0.42 : 1, fx = (from, to) => (mid ? (go < 0.5 ? lerp(from, mx, go * 2 * 0.86) : lerp(mx, to, 0.14 + (go - 0.5) * 2 * 0.86)) : lerp(from, to, go)), showMix = t >= 1;
              const cA = mid && go >= 0.5 ? mixT : mixA, cB = mid && go >= 0.5 ? mixT : mixB, nA = mid && go >= 0.5 ? T : k.A, nB = mid && go >= 0.5 ? T : k.B, end = t >= 3;
              return (
                <>
                  <Cable points={[[ax + cw, y2 - 22], [bx - cw, y2 - 22]]} w={6} lit={t > 1 && t < 3} color="#8b98a8" />
                  <Who id="alice" x={p ? 24 : ax - 96} y={y1} h={p ? 74 : 92} name="" /><Who id="bob" x={p ? w - 24 : bx + 96} y={y1} h={p ? 74 : 92} name="" />
                  <Can x={ax - (p ? -14 : 34)} y={y1} w={cw} c={HUE.base} label="g = 5" /><Can x={bx + (p ? -14 : 34)} y={y1} w={cw} c={HUE.base} label="g = 5" />
                  <g opacity={clamp(t * 2) || 0.12}><Can x={ax + (p ? 72 : 42)} y={y1} w={cw * 0.8} c={t > 0 ? HUE.a : null} label={t > 0 ? `a = ${DH.a}` : ""} lock /><Can x={bx - (p ? 72 : 42)} y={y1} w={cw * 0.8} c={t > 0 ? HUE.b : null} label={t > 0 ? `b = ${DH.b}` : ""} lock /></g>
                  {showMix && <><Can x={fx(ax, bx)} y={y2 - (go > 0 && go < 1 ? 14 * Math.sin(go * Math.PI) + 0 : 0)} w={cw} c={cA} label={`${mid && go >= 0.5 ? "T" : "A"} = ${nA}`} /><Can x={fx(bx, ax)} y={y2 + (go > 0 && go < 1 ? 14 * Math.sin(go * Math.PI) : 0)} w={cw} c={cB} label={`${mid && go >= 0.5 ? "T" : "B"} = ${nB}`} /></>}
                  {!showMix && t > 0 && <><Can x={ax} y={y2} w={cw} c={blend(HUE.base, HUE.base, ...(t > 0.5 ? [HUE.a, HUE.a] : []))} /><Can x={bx} y={y2} w={cw} c={blend(HUE.base, HUE.base, ...(t > 0.5 ? [HUE.b, HUE.b] : []))} /></>}
                  {t >= 2.2 && <g opacity={clamp((t - 2.2) * 1.6)}><Can x={ax} y={y3} w={cw * 1.12} c={mid ? all("a", "t") : all("a", "b")} label={`chiave ${sa}`} /><Can x={bx} y={y3} w={cw * 1.12} c={mid ? all("b", "t") : all("a", "b")} label={`chiave ${sb}`} /></g>}
                  <Who id="trudy" x={mx - (p ? 0 : 0)} y={y3 + 4} h={p ? 74 : 88} name="" />{!mid && <Tap x={mx} y={y2 - 22} />}
                  {mid && t >= 1 && !(go > 0.2 && go < 0.8) && <Can x={mx} y={y2 - 26} w={cw * 0.7} c={HUE.t} />}{mid && go >= 0.5 && <><Can x={mx - (p ? 50 : 84)} y={y3} w={p ? 30 : 42} c={mixA} label={p ? "A" : `A = ${k.A}`} /><Can x={mx + (p ? 50 : 84)} y={y3} w={p ? 30 : 42} c={mixB} label={p ? "B" : `B = ${k.B}`} /></>}
                  {end && !mid && <Label x={mx} y={y3 + 44} color="#8b949e">{p ? `ha visto ${k.A} e ${k.B}` : `ha visto 23, 5, ${k.A} e ${k.B}. Il ${sa} no`}</Label>}{end && mid && <Label x={mx} y={y3 + 44} color="#fca5a5" bold>{p ? `ha ${sa} e ${sb}` : `ha tutte e due le chiavi: ${sa} e ${sb}`}</Label>}
                </>
              );
            }}
          </Scene>
        )}
      </Story>
    </>
  );
}

const P = "8.2.2 Chiave pubblica", IR = "https://postquantum.com/security-pqc/nist-ir-8547-final/", R896 = "https://postquantum.com/security-pqc/rsa-896-factored-claude-gpus/", Q = "https://arxiv.org/abs/2505.15917", R1024 = "https://postquantum.com/security-pqc/sa-260-factored-gpu-devin/";
export const scenes = { doppia: () => <><Defs8 /><Double /></>, giostra: () => <><Defs8 /><Carousel /></>, fattori: () => <><Defs8 /><Factor /></>, vernici: () => <><Defs8 /><Paint /></> };
export const checks = [
  { name: "un film da 1 GB: 24 minuti con RSA, 56 ms con una chiave di sessione", got: () => [lasts(byRsa(1e9)), lasts(hybrid(1e9))], want: ["24 min", "56 ms"] },
  { name: "libro: 145 è 6 volte 24, più 1", got: () => [E * D, Math.floor((E * D - 1) / Z), seat(E * D)], want: [145, 6, 1] },
  { name: "per ogni messaggio le potenze si ripetono dopo 24 passi", got: () => Array.from({ length: N }, (_, m) => m).every((m) => Array.from({ length: 30 }, (_, k) => k + 1).every((k) => modPow(m, k, N) === modPow(m, k + Z, N))), want: true },
  { name: "elevare alla 145 lascia ogni messaggio com'era", got: () => Array.from({ length: N }, (_, m) => m).every((m) => modPow(m, E * D, N) === m), want: true },
  { name: "Trudy: 3337 = 47 · 71, e il d che trova è quello giusto", got: () => { const c = crackN(LOCKS.b); return [c.p, c.q, c.z, (17 * c.d) % c.z]; }, want: [47, 71, 3220, 1] },
  { name: "Trudy: 1.022.117 = 1009 · 1013, al tentativo 169", got: () => { const c = crackN(LOCKS.c); return [c.p, c.q, c.at + 1, (5 * c.d) % c.z]; }, want: [1009, 1013, 169, 1] },
  { name: "Diffie-Hellman: 8, 19, e tutti e due arrivano a 2", got: () => dh(DH.g, DH.p, DH.a, DH.b), want: { A: 8, B: 19, sa: 2, sb: 2 } },
  { name: "con Trudy in mezzo le due chiavi sono diverse", got: () => { const T = modPow(DH.g, DH.t, DH.p), sa = modPow(T, DH.a, DH.p), sb = modPow(T, DH.b, DH.p); return [sa !== sb, sa === modPow(8, DH.t, DH.p), sb === modPow(19, DH.t, DH.p)]; }, want: [true, true, true] },
  { name: "la tinta finale non dipende dall'ordine", got: () => blend(HUE.base, HUE.a, HUE.b).join() === blend(HUE.b, HUE.base, HUE.a).join(), want: true },
  { name: "la chiave vera ha 617 cifre", got: () => BIG.length, want: 617 },
];
export const lessons = [
  {
    id: "8.2.2c", n: "8.2.2", part: P, title: "La chiave pubblica per consegnare quella segreta", subtitle: "Le chiavi di sessione", pages: "13–14",
    open: `RSA risolve il problema che bloccava tutti da duemila anni, ma ha un difetto pratico: è **lentissimo**. Ogni potenza su numeri di 617 cifre costa tempo, e in un film da un gigabyte ce ne sono milioni da fare. AES ha il difetto opposto: corre, ma prima bisogna aver consegnato la chiave. Ognuno dei due ha quello che manca all'altro.`,
    blocks: [
      { type: "text", ref: "8.2.2+2", title: "Una chiave usa e getta", body: `Alice fa così.

1. Inventa una chiave simmetrica nuova, valida solo per questa conversazione. Si chiama **chiave di sessione** (*session key*), e il libro la scrive \`K_S\`.
2. La cifra con la chiave pubblica di Bob, con RSA: \`c = (K_S)ᵉ mod n\`. È cortissima, quindi basta un'operazione.
3. Cifra tutto il resto con AES, usando \`K_S\`.

Bob apre la scatoletta con la sua chiave privata, trova la chiave di sessione, e con quella apre la cassa.` },
      { type: "scene", id: "doppia", title: "Una scatoletta e una cassa", intro: "Cambia la dimensione, poi confronta i due modi.", caption: "Velocità misurate con `openssl speed` sul server dove è nata la pagina, un core: 3.624 operazioni RSA-2048 al secondo con la chiave privata, 18 GB al secondo con AES-128-GCM. Un portatile sta un po' sotto." },
      { type: "text", title: "Lo schema che trovi ovunque", body: `Questa combinazione è la regola, non un trucco. PGP la usa per la posta, TLS per il web, WhatsApp per i messaggi: la crittografia a chiave pubblica **apre la conversazione**, quella simmetrica **fa il lavoro**. Quando arriveremo a [TLS](#8.6.1) riconoscerai subito i due pezzi.` },
      { type: "check", id: "c-sessione", q: "Un backup da 500 GB va mandato a tre colleghi, ognuno con la sua coppia di chiavi. Quante volte va cifrato il backup?", answer: 1, options: [
        ["Tre volte, una per ogni chiave pubblica", "Sarebbero 1,5 TB, e giorni di RSA."],
        ["Una volta sola, con una chiave di sessione", "Poi si cifra **la chiave** tre volte, una per collega. Sono tre scatolette da 256 byte accanto a una cassa sola."],
        ["Una volta, con la chiave pubblica di uno dei tre", "Potrebbe aprirlo solo lui, e dovrebbe poi girarlo agli altri."]] },
      { type: "work", body: "I servizi di gestione delle chiavi, come AWS KMS, funzionano così. Ogni file ha la sua chiave AES, e accanto al file si salva quella chiave, cifrata con una chiave principale che non esce mai dal servizio. Si chiama **envelope encryption**. Per cambiare la chiave principale basta ricifrare le chiavi, non i file." },
    ],
    recap: ["RSA è troppo lento per i dati: si usa per consegnare una chiave simmetrica.", "La chiave di sessione è nuova a ogni conversazione, e il resto lo fa AES."],
    words: [["Chiave di sessione", "Una chiave simmetrica nuova, usata per una conversazione sola."]],
  },
  {
    id: "8.2.2d", n: "8.2.2", part: P, title: "Perché RSA funziona, e che cosa lo regge", subtitle: "Un giro di giostra, e una moltiplicazione che nessuno sa disfare", pages: "14–15",
    open: `Elevi alla 5, elevi alla 29, e il messaggio torna. Il libro ammette che «sembra magia», e poi la toglie. La spiegazione serve anche a capire **che cosa potrebbe rompere RSA**. Perché qualcosa che potrebbe romperlo c'è, e dal 2026 ha una data.`,
    blocks: [
      { type: "text", ref: "8.2.2+3", title: "Due potenze diventano una", body: `Alice calcola \`mᵉ mod n\`. Bob prende il risultato e lo eleva alla d. Per la regola dell'orologio il resto si può prendere quando si vuole, quindi in tutto Bob ha calcolato \`mᵉᵈ mod n\`.

Resta da capire perché \`mᵉᵈ mod n\` faccia di nuovo m. Qui serve un risultato della teoria dei numeri, che il libro prende per buono: se n è il prodotto di due primi p e q, gli esponenti **girano in tondo ogni z = (p − 1)(q − 1) passi**. Cioè \`xʸ mod n\` è uguale a \`x^(y mod z) mod n\`.

Noi abbiamo scelto d proprio perché e · d diviso z desse resto 1. Quindi \`mᵉᵈ\` vale quanto \`m¹\`, cioè m.` },
      { type: "scene", id: "giostra", title: "Centoquarantacinque passi per tornare a casa", intro: "Sono i numeri del libro: n = 35, z = 24, e · d = 145. Premi Rivedi.", caption: "In verde il primo posto, dove sta il messaggio. Con alcune lettere il giro si ripete anche prima dei 24 posti: 24 va bene per tutte." },
      { type: "text", title: "E al contrario?", body: `Moltiplicare e per d o d per e è lo stesso. Quindi si può anche **partire dalla chiave privata**: \`(mᵈ mod n)ᵉ mod n\` dà di nuovo m. Sembra una curiosità, e invece è la base delle firme digitali.` },
      { type: "text", title: "La serratura è una moltiplicazione", body: `Trudy conosce n ed e. Per ricavare d le serve z, e per z le servono p e q. Deve cioè **fattorizzare** n (*factoring*): trovare i due primi di cui è il prodotto.

Moltiplicare due primi è facilissimo. Tornare indietro, che si sappia, no.` },
      { type: "scene", id: "fattori", title: "Trudy prova a dividere", intro: "Premi Avvia, poi allunga n." },
      { type: "text", title: "Che si sappia", body: `Il libro è onesto su questo punto: nessuno conosce un metodo veloce per fattorizzare, ma **nessuno ha dimostrato che non esista**. La sicurezza di RSA non è garantita da un teorema. Si regge sul fatto che moltissime persone brave ci hanno provato per decenni.` },
      { type: "today", body: `Il libro scriveva che la minaccia dei computer quantistici, che fattorizzano in fretta, sembrava **molto lontana**. Non è più così tranquillo nessuno.

• **I computer di oggi** avanzano piano. Il record pubblico è di settembre 2026, [un numero da 896 bit](${R896}). Per rompere i 1.024 bit consigliati dal libro basterebbe, secondo una stima, [una trentina di milioni di dollari](${R1024}). Per i 2.048 no: rispetto al record servono decine di miliardi di volte più calcoli.
• **Quelli quantistici** ancora non bastano, ma l'asticella scende. Nel 2019 si stimava che per 2.048 bit servissero 20 milioni di qubit. Nel 2025 lo stesso ricercatore è sceso [sotto il milione](${Q}).
• Il **NIST** ha chiuso a ottobre 2026 [il piano per il ricambio](${IR}): RSA, e con lui le curve ellittiche, è sconsigliato dopo il 2030 e vietato dopo il 2035.` },
      { type: "check", id: "c-fattori", q: "Trudy trova z di una chiave vera, senza conoscere p e q. Può decifrare i messaggi di Bob?", answer: 0, options: [
        ["Sì: con z ed e ricava d", "È lo stesso conto che ha fatto Bob al passo 4. Per questo z va nascosto quanto p e q."],
        ["No: le servono comunque p e q", "p e q servono solo per arrivare a z. Se z ce l'ha già, il passo più difficile è fatto."],
        ["No: d è scelto a caso da Bob", "A caso si sceglie e. Poi d è obbligato, perché e · d diviso z deve dare resto 1."]] },
    ],
    recap: ["Cifrare e decifrare insieme elevano il messaggio alla e·d, e le potenze modulo n si ripetono ogni z passi: si torna a m.", "Funziona anche partendo dalla chiave privata.", "Chi sa fattorizzare n rompe RSA. Nessuno sa farlo in fretta, ma nessuno ha dimostrato che sia impossibile."],
    words: [["Fattorizzare", "Trovare i numeri primi di cui un numero è il prodotto."], ["Qubit", "L'unità di un computer quantistico. Con abbastanza qubit affidabili, fattorizzare diventa facile."]],
  },
  {
    id: "8.2.2e", n: "8.2.2", part: P, title: "Diffie-Hellman: un segreto deciso in pubblico", subtitle: "Nel libro è un esercizio, su Internet è la norma", pages: "15",
    open: `Il libro dedica tre righe all'altro grande algoritmo di quegli anni, e lo lascia agli esercizi. Noi gli diamo una pagina, per un motivo semplice: oggi, quando apri un sito, la chiave di sessione **non viaggia cifrata con RSA**. Alice e Bob la calcolano ognuno per conto suo, senza spedirla mai, e arrivano allo stesso numero.`,
    blocks: [
      { type: "text", ref: "8.2.2+3", title: "Che cosa fa, e che cosa no", body: `**Diffie-Hellman** non è versatile come RSA: non cifra un messaggio qualsiasi. Fa una cosa sola, ed è quella che ci serve: mette d'accordo due persone su una **chiave di sessione simmetrica**, parlando su una linea che tutti ascoltano. Poi i messaggi si cifrano con quella.` },
      { type: "scene", id: "vernici", title: "Due barattoli di vernice", intro: "Segui prima il caso normale. Poi fai mettere Trudy in mezzo.", caption: "I colori sono un'immagine, i numeri sono un Diffie-Hellman vero, con p = 23. In quelli reali p ha centinaia di cifre." },
      { type: "text", title: "Lo stesso, con i numeri", body: `Alice manda \`A = gᵃ mod p\`, Bob manda \`B = gᵇ mod p\`. Poi Alice calcola \`Bᵃ mod p\` e Bob \`Aᵇ mod p\`. È lo stesso numero, perché l'ordine degli esponenti non conta: tutti e due valgono \`gᵃᵇ mod p\`.

Trudy conosce p, g, A e B. Per arrivare alla chiave dovrebbe ricavare a da A, cioè capire **quante volte** si è girato l'orologio. Con numeri grandi nessuno sa farlo in fretta.` },
      { type: "text", title: "Il buco", body: `Il secondo caso della figura è l'esercizio P9 del libro. Diffie-Hellman garantisce un segreto condiviso, ma **non dice con chi**. Se Trudy sta sul percorso, fa due accordi separati e legge tutto. È lo stesso problema visto con le chiavi pubbliche: prima di fidarti di una chiave devi sapere di chi è. Ci arriviamo con [i certificati](#8.3.3b).` },
      { type: "check", id: "c-dh", q: "Trudy registra tutto lo scambio, e un anno dopo ruba il portatile di Alice. Il numero segreto a era stato cancellato a fine conversazione. Può leggere i vecchi messaggi?", answer: 0, options: [
        ["No: la chiave non è mai passata sul cavo, e a non c'è più", "È una proprietà preziosa, e si chiama forward secrecy. Con RSA non l'avresti: chi ruba la chiave privata apre anche le conversazioni vecchie."],
        ["Sì: ha A e B, le basta il portatile", "Nel portatile non c'è più niente che c'entri con quella conversazione. A e B da soli non bastano."],
        ["Sì: la chiave privata di Alice apre tutto", "Vale per i messaggi cifrati con RSA. Qui la chiave privata di Alice non è stata usata."]] },
    ],
    recap: ["Con Diffie-Hellman due persone calcolano la stessa chiave scambiandosi solo numeri pubblici.", "Non cifra messaggi: serve a decidere una chiave di sessione.", "Da solo non dice con chi stai parlando, e Trudy può mettersi in mezzo."],
    words: [["Diffie-Hellman", "Uno scambio di numeri pubblici da cui escono due copie dello stesso segreto."], ["Forward secrecy", "Chi ruba una chiave oggi non può leggere le conversazioni di ieri."]],
  },
];
