// 8.3.3: la firma digitale
import { useMemo, useState } from "react";
import { C, Inline, Slider, Stats, Stepper, Story, Toggle, clamp, ease, num, useStepper } from "base";
import { Cable, Glow, Label, Letter, Scene, along } from "kit";
import { bytes, hex, keyOf, modPow, rsaKeys, rsaOpen, rsaRaw, rsaSign, sha256 } from "./crypto.js";
import { RAW } from "./data.js";
import { Check, CipherBox, Cross, Defs8, HashMill, INK, KeyArt, Seal, Sheet, Who, mono } from "./draw.jsx";

const Verdict = ({ x, y, w = 236, ok, a, b, text }) => <g><rect x={x - w / 2} y={y - 27} width={w} height={54} rx={8} fill="#0f151d" stroke={ok ? C.ok : C.bad} strokeWidth={2} />{ok ? <Check x={x - w / 2 + 22} y={y} r={9} /> : <Cross x={x - w / 2 + 22} y={y} r={8} />}<text x={x - w / 2 + 44} y={y - 4} fontSize={14} fontWeight={600} fill="#c9d1d9" style={mono}>{a}</text><text x={x - w / 2 + 44} y={y + 15} fontSize={14} fontWeight={600} fill="#c9d1d9" style={mono}>{b}</text><text x={x + w / 2 - 12} y={y + 5} textAnchor="end" fontSize={14} fontWeight={700} fill={ok ? "#86efac" : "#fca5a5"}>{text}</text></g>;

// ---- firmare un numero, con l'RSA in miniatura dell'officina ------------------------------------------------------------------
const BOBK = rsaKeys(47, 71, 17), TRUK = rsaKeys(53, 61, 17);
export function deal(m, act) {
  const doc = act === "trudy" ? 3000 : m, k = act === "trudy" ? TRUK : BOBK, sig = modPow(doc, k.d, k.n), got = act === "testo" ? m * 9 : doc, back = modPow(sig % BOBK.n, BOBK.e, BOBK.n);
  return { doc, sig, got, back, ok: back === got };
}
function Stamped() {
  const [m, setM] = useState(100), [act, setAct] = useState("niente"), d = deal(m, act), s = useStepper(3, { ms: 1200 }), t = s.t, f = clamp(t - 1), by = act === "trudy" ? "trudy" : "bob";
  return (
    <>
      <Slider label="Quanto deve Bob, in euro" value={m} show={num(m)} min={50} max={350} step={50} onChange={(v) => setM(v)} />
      <Toggle label="Che cosa va storto" value={act} options={[["niente", "Niente"], ["testo", "Alice gonfia la cifra", "nove volte tanto"], ["trudy", "Firma Trudy", "al posto di Bob"]]} onChange={(v) => { setAct(v); s.restart(); }} />
      <Scene h={(w) => (w < 620 ? 640 : 358)} label={d.ok ? "La firma corrisponde al documento" : "La firma non corrisponde al documento"}>
        {(w) => {
          const p = w < 620, bw = p ? 104 : 122, A = p ? [206, 220] : [w * 0.24, 262], B = p ? [206, 446] : [w * 0.62, 262], top = p ? [[318, 60], [318, 560]] : [[w * 0.24 + 100, 60], [w - 210, 60]], wire = p ? [[A[0], A[1] + 4], [A[0], B[1] - bw * 0.6 - 60]] : [[A[0] + bw * 0.56, 243], [B[0] - bw * 0.56, 243]], q = along(wire, ease(f)), z = along(top, ease(f)), who = by === "bob" ? INK.bob : INK.trudy;
          return (
            <>
              <Who id={by} x={p ? 40 : 40} y={p ? 220 : 262} h={p ? 82 : 94} name="" />
              <Sheet x={p ? 150 : w * 0.24} y={p ? 60 : 60} w={p ? 250 : 196} h={56} head="Documento, firmato Bob" color={who} lines={[`devo ad Alice ${num(d.doc)}`]} />
              <CipherBox x={A[0]} y={A[1]} w={bw} label="RSA" run={t < 1 ? clamp(t) : 0} keyKind="priv" keyColor={who} keySeed={by === "bob" ? 2 : 7} />
              <Cable points={wire} w={5} lit={t > 1} color="#c9d1d9" />{!p && <Cable points={top} w={5} lit={t > 1} color="#c9d1d9" />}{p && <Cable points={[[282, 60], [318, 60], [318, 532], [286, 532]]} w={5} lit={t > 1} color="#c9d1d9" />}
              {t >= 1 && f < 1 && <><Letter x={z[0]} y={z[1]} w={24} color="#c9d1d9" /><Seal x={q[0]} y={q[1]} r={14} color={who} letter={by === "bob" ? "B" : "T"} /></>}
              {t >= 0.9 && (p ? <g><Seal x={84} y={262} r={14} color={who} letter={by === "bob" ? "B" : "T"} /><Label x={104} y={267} anchor="start" bold mono size={16} color="#fcd34d">{`firma ${d.sig}`}</Label></g> : <g><Seal x={(A[0] + B[0]) / 2 - 44} y={206} r={14} color={who} letter={by === "bob" ? "B" : "T"} /><Label x={(A[0] + B[0]) / 2 - 22} y={211} anchor="start" bold mono size={17} color="#fcd34d">{`firma ${d.sig}`}</Label></g>)}
              <CipherBox x={B[0]} y={B[1]} w={bw} label="RSA" run={t > 2 && t < 3 ? t - 2 : 0} keyKind="pub" keyColor={INK.bob} keySeed={2} /><Label x={B[0]} y={B[1] + 20} color="#8b949e">con la chiave pubblica di Bob</Label>
              <Who id="alice" x={p ? 40 : w - 40} y={p ? 446 : 262} h={p ? 82 : 94} name="" />
              {t >= 2 && <Sheet x={p ? 160 : w - 112} y={p ? 532 : 60} w={p ? 240 : 196} h={56} head="Alice ha in mano" color={INK.alice} lines={[`devo ad Alice ${num(d.got)}`]} />}
              {t >= 2.9 && <Verdict x={p ? w / 2 : B[0]} y={p ? 602 : 322} w={p ? 290 : 262} ok={d.ok} a={`firma:  ${d.back}`} b={`foglio: ${d.got}`} text={d.ok ? "è sua" : "non vale"} />}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={act === "niente" ? `${d.doc} elevato alla d di Bob fa **${d.sig}**: è la firma. Elevata alla e, che conoscono tutti, torna **${d.back}**, proprio la cifra del foglio.` : act === "testo" ? `La firma è rimasta quella di ${d.doc}. Aperta con la chiave pubblica dà **${d.back}**, e sul foglio c'è scritto ${num(d.got)}. Alice non sa rifarla: le manca la chiave privata.` : `Trudy ha usato **la sua** chiave privata. Aperta con la chiave pubblica di Bob, la firma dà ${d.back}: un numero qualsiasi.`} /></p>
    </>
  );
}

// ---- la firma vera: impronta, poi RSA da 2.048 bit ----------------------------------------------------------------------------------
const TEXT = "Cara Alice, scusa se non scrivo da tanto. Domenica vengo a pranzo. Porto io il dolce. Bob", BOB = keyOf(RAW.keys.bob.n, RAW.keys.bob.d), TRUDY = keyOf(RAW.keys.trudy.n, RAW.keys.trudy.d), kept = {};
export const letterCase = (act) => (kept[act] ||= (() => {
  const wrote = act === "trudy" ? "Cara Alice, ho pensato a lungo. È finita, non cercarmi più. Tieni pure il cane. Bob" : TEXT, sig = rsaSign(sha256(bytes(wrote)), act === "trudy" ? TRUDY : BOB), got = act === "testo" ? TEXT.replace("Domenica vengo", "Domenica non vengo") : wrote, open = rsaOpen(sig, BOB), noise = rsaRaw(sig, BOB.e, BOB.n);
  return { wrote, got, sig, first: hex(sha256(bytes(wrote))), opened: hex(open || noise.slice(-32)), mine: hex(sha256(bytes(got))), real: !!open };
})());
const rows = (s, n) => { const out = [""]; for (const x of s.split(" ")) { if ((out.at(-1) + x).length > n) out.push(""); out[out.length - 1] += `${x} `; } return out; };
const TOLD = (act) => [
  act === "trudy" ? "Stavolta a scrivere è **Trudy**. Mette in fondo il nome di Bob." : "Bob ha scritto una lettera. Non è segreta, ma Alice deve poter essere sicura che sia sua.",
  "La lettera passa nella macina: **32 byte**, qualunque sia la sua lunghezza.",
  act === "trudy" ? "Cifra l'impronta con la **propria** chiave privata. Quella di Bob non ce l'ha." : "Cifra l'impronta con la sua chiave **privata**. Il risultato è la **firma digitale**.",
  "Partono insieme la lettera, **in chiaro**, e la firma.",
  act === "trudy" ? "Alice applica alla firma la chiave pubblica **di Bob**. Non esce un'impronta: esce rumore." : "Alice applica alla firma la chiave **pubblica** di Bob. Salta fuori l'impronta che aveva calcolato lui.",
  "Poi fa la sua parte: passa nella macina la lettera **che ha ricevuto**.",
  act === "niente" ? "Le due impronte sono uguali. La lettera è di Bob, **e nessuno l'ha toccata**. Una prova sola per tutte e due le cose." : act === "testo" ? "Sono diverse: qualcuno ha aggiunto un «non» lungo la strada. **La firma non vale più.**" : "Sono diverse: chi ha firmato **non aveva la chiave privata di Bob**.",
];
function Signed() {
  const [act, setAct] = useState("niente"), d = useMemo(() => letterCase(act), [act]), ink = act === "trudy" ? INK.trudy : INK.bob, L = act === "trudy" ? "T" : "B";
  return (
    <>
      <Toggle label="Che cosa succede" value={act} options={[["niente", "Tutto regolare"], ["testo", "Trudy cambia una parola"], ["trudy", "Trudy scrive al posto di Bob"]]} onChange={setAct} />
      <Story key={act} frames={TOLD(act)} ms={1400}>
        {(t, i) => (
          <Scene h={(w) => (w < 620 ? 716 : 432)} label="Bob calcola l'impronta della lettera e la cifra con la chiave privata. Alice apre la firma con la chiave pubblica e confronta">
            {(w) => {
              const p = w < 620, f = (k) => clamp(t - k), lw = p ? 188 : 224, n = p ? 21 : 25, hm = p ? 66 : 74, bw = p ? 96 : 112, l1 = p ? [102, 64] : [124, 66], m1 = p ? [66, 214] : [90, 236], r1 = p ? [272, 214] : [316, 236], l2 = p ? [102, 440] : [w - 124, 66], m2 = p ? [66, 588] : [w - 170, 236], r2 = p ? [272, 588] : [w - 372, 236], go = ease(f(2)), pathL = p ? [l1, [l1[0], 440]] : [l1, l2], S1 = p ? [272, 268] : [316, 304], S2 = p ? [272, 466] : [w - 372, 304], pos = along(pathL, go), sp = along([S1, S2], go), past = go > 0.5, sw = p ? 136 : 150;
              const paper = (x, y, s, c) => <Sheet x={x} y={y} w={lw} h={106} lines={rows(s, n).slice(0, 5)} color={c} />, stub = (d1) => `${d1.slice(0, 8)}…`;
              return (
                <>
                  {!p && <><Cable points={[[l1[0] + lw / 2 + 6, 66], [l2[0] - lw / 2 - 6, 66]]} w={5} lit={t > 2} color="#c9d1d9" /><Cable points={[[S1[0] + sw / 2 + 6, 304], [S2[0] - sw / 2 - 6, 304]]} w={5} lit={t > 2} color="#c9d1d9" /></>}{p && <><Cable points={[[l1[0], 330], [l1[0], 382]]} w={5} lit={t > 2} color="#c9d1d9" /><Cable points={[[S1[0], 302], [S1[0], 432]]} w={5} lit={t > 2} color="#c9d1d9" /></>}
                  {paper(l1[0], l1[1], d.wrote, ink)}{t > 2 && paper(pos[0], pos[1], past ? d.got : d.wrote, past && act === "testo" ? C.bad : ink)}
                  <path d={`M${m1[0]} ${l1[1] + 56}V${m1[1] - hm - 6}`} stroke="#59636f" strokeWidth={2.4} strokeDasharray="4 5" /><HashMill x={m1[0]} y={m1[1]} h={hm} turn={f(0) * 9} ticket={d.first.slice(0, 6)} paper={f(0)} />
                  <CipherBox x={r1[0]} y={r1[1]} w={bw} label="RSA" run={t > 1 && t < 2 ? f(1) : 0} keyKind="priv" keyColor={ink} keySeed={act === "trudy" ? 7 : 2} />
                  {t >= 1.8 && <g opacity={clamp((t - 1.8) * 5)}><Sheet x={S1[0]} y={S1[1]} w={sw} h={56} kind="cipher" head="firma, 256 byte" lines={[stub(hex(d.sig))]} /><Seal x={S1[0] + sw / 2 - 20} y={S1[1] + 10} r={13} color={ink} letter={L} /></g>}
                  {t > 2 && <g><Sheet x={sp[0]} y={sp[1]} w={sw} h={56} kind="cipher" head="firma, 256 byte" lines={[stub(hex(d.sig))]} /><Seal x={sp[0] + sw / 2 - 20} y={sp[1] + 10} r={13} color={ink} letter={L} /></g>}
                  <CipherBox x={r2[0]} y={r2[1]} w={bw} label="RSA" run={t > 3 && t < 4 ? f(3) : 0} keyKind="pub" keyColor={INK.bob} keySeed={2} />
                  <HashMill x={m2[0]} y={m2[1]} h={hm} turn={f(4) * 9} ticket={d.mine.slice(0, 6)} paper={f(4)} />
                  {t >= 3.8 && <Label x={r2[0]} y={p ? 608 : 262} bold mono size={14} color="#fcd34d">{stub(d.opened)}</Label>}
                  <Who id={act === "trudy" ? "trudy" : "bob"} x={p ? 330 : 40} y={p ? 112 : 402} h={p ? 74 : 86} name="" /><Who id="alice" x={p ? 326 : w - 40} y={p ? 406 : 402} h={p ? 74 : 86} name="" />
                  {t >= 5.6 && <g opacity={clamp((t - 5.6) * 3)}><Verdict x={p ? w / 2 : w - 226} y={p ? 660 : 384} w={p ? 310 : 296} ok={d.opened === d.mine} a={`Bob:   ${stub(d.opened)}`} b={`Alice: ${stub(d.mine)}`} text={d.opened === d.mine ? "uguali" : "diverse"} /></g>}
                </>
              );
            }}
          </Scene>
        )}
      </Story>
    </>
  );
}

const P = "8.3 Integrità e firme";
export const scenes = { timbro: () => <><Defs8 /><Stamped /></>, firma: () => <><Defs8 /><Signed /></> };
export const checks = [
  { name: "la firma in miniatura vale solo se nessuno tocca niente, per ogni cifra", got: () => [50, 100, 150, 200, 250, 300, 350].map((m) => ["niente", "testo", "trudy"].map((a) => deal(m, a).ok)).every((r) => r.join() === "true,false,false"), want: true },
  { name: "firma vera: impronte uguali solo nel caso regolare", got: () => ["niente", "testo", "trudy"].map((a) => { const d = letterCase(a); return [d.real, d.opened === d.mine]; }), want: [[true, true], [true, false], [false, false]] },
  { name: "la firma sono 256 byte, l'impronta 32", got: () => { const d = letterCase("niente"); return [d.sig.length, d.first.length / 2]; }, want: [256, 32] },
];
export const lessons = [
  {
    id: "8.3.3", n: "8.3.3", part: P, title: "La firma digitale", subtitle: "Una cosa che può fare uno solo, e che possono controllare tutti", pages: "19–22",
    open: `Con un MAC chi verifica può anche falsificare. Fra due servizi che si fidano va bene. In tribunale no: se Alice porta un contratto protetto da un segreto **che conosce anche lei**, chi dice che non l'abbia scritto da sola? Serve qualcosa che solo Bob sappia fare, e che chiunque possa controllare. L'attrezzo ce l'abbiamo già, basta usarlo al contrario.`,
    blocks: [
      { type: "text", ref: "8.3.3", title: "Che cosa chiediamo a una firma", body: `Ogni settimana firmi ricevute, moduli, contratti. La firma dice: questo l'ho visto io, e sono d'accordo. Una **firma digitale** (*digital signature*) deve fare lo stesso, con due proprietà.

• **Verificabile** (*verifiable*): si deve poter dimostrare che a firmare è stato lui.
• **Non falsificabile** (*nonforgeable*): nessun altro avrebbe potuto farla.

Il MAC cade sulla seconda. Alice, per controllarlo, deve avere la stessa chiave di Bob, e allora quella chiave non è più soltanto di Bob.` },
      { type: "text", title: "La chiave privata come penna", body: `Una cosa che ha solo Bob però esiste: la sua **chiave privata**. Per firmare un documento m, Bob calcola \`K_B−(m)\`. Sembra strano, perché finora quella chiave serviva ad aprire. Ma sono solo potenze e resti, e funzionano in tutti e due i versi. E qui non vogliamo nascondere niente: il documento viaggia in chiaro.

Chiunque può applicare alla firma la chiave **pubblica** di Bob, e deve ritrovare il documento: \`K_B+(K_B−(m)) = m\`.` },
      { type: "scene", id: "timbro", fig: "8.10", title: "Bob firma un debito", intro: "I numeri sono quelli dell'officina: n = 3337, e = 17. Prova i due modi di barare.", caption: "Qui il documento è un numero solo, l'importo. Nella prossima figura è una lettera vera." },
      { type: "text", title: "L'arringa di Alice", body: `Davanti al giudice Alice può dire questo.

1. Chi ha firmato ha usato \`K_B−\`, altrimenti con \`K_B+\` non verrebbe fuori il documento.
2. \`K_B−\` la conosce solo Bob, e dalla chiave pubblica non si ricava.
3. Quindi ha firmato Bob.

Il punto debole è il secondo: vale se Bob **non ha dato la chiave a nessuno, e nessuno gliel'ha rubata**. In cambio c'è un regalo. Se il documento cambia anche di poco, la firma non torna più: oltre all'autore abbiamo provato **l'integrità**.` },
      { type: "text", title: "Firmare l'impronta, non il documento", body: `Resta il difetto di sempre: RSA è lento, e un documento può essere enorme. La soluzione è già pronta. Bob non firma m, firma la sua impronta: \`K_B−(H(m))\`. Sono 32 byte, qualunque cosa ci sia sotto. E siccome nessuno sa trovare un altro documento con la stessa impronta, firmare l'una vale come firmare l'altro.` },
      { type: "scene", id: "firma", fig: ["8.11", "8.12"], title: "Bob firma, Alice controlla", intro: "Segui prima il caso regolare, poi gli altri due.", caption: "Firma vera: SHA-256 e RSA da 2.048 bit, lo stesso formato dei certificati web. La chiave privata è finta, fatta per questa pagina." },
      { type: "text", title: "MAC e firma, uno accanto all'altra", body: `| | MAC | Firma digitale |
| Come si fa | impronta di messaggio più segreto | impronta cifrata con la chiave privata |
| Chi può crearla | chiunque abbia il segreto | solo il proprietario |
| Chi può controllarla | solo chi ha il segreto | chiunque |
| Quanto pesa | pochissimo, non cifra niente | di più |
| Che cosa serve intorno | un segreto da consegnare | sapere di chi è ogni chiave pubblica |
| Dove la trovi | OSPF, TLS, webhook | posta con PGP, certificati, aggiornamenti |

L'ultima riga della colonna di destra è pesante. Per sapere di chi è una chiave serve un'organizzazione intera, che il libro chiama **PKI** (*Public Key Infrastructure*). È l'argomento della prossima pagina.` },
      { type: "check", id: "c-firma", q: "Alice vuole mandare a Bob un messaggio che solo lui possa leggere, e che lui sappia essere di Alice. Quali chiavi usa?", answer: 1, options: [
        ["La chiave pubblica di Bob per tutte e due le cose", "Va bene per nascondere. Ma quella chiave ce l'hanno tutti, e non dimostra chi ha scritto."],
        ["La sua privata per firmare, la pubblica di Bob per cifrare", "Firma con quello che ha solo lei, chiude con quello che può aprire solo lui."],
        ["La sua privata per cifrare, la pubblica di Bob per firmare", "Quello che cifra con la sua privata lo apre chiunque, con la sua pubblica. E firmare con una chiave pubblica non prova niente."]] },
      { type: "today", body: "Descrivere una firma come «cifrare con la chiave privata» va bene per RSA. Molte firme di oggi, come **ECDSA** ed **Ed25519**, fanno un conto diverso, su curve ellittiche, in cui non si cifra niente. Le due proprietà restano identiche, e la firma è molto più corta: 64 byte invece di 256." },
      { type: "work", body: "Riprendi i JWT della pagina scorsa. Con `RS256` o `ES256` il servizio che li emette tiene la chiave **privata**, gli altri dieci scaricano quella **pubblica**, di solito da `/.well-known/jwks.json`. Se uno dei dieci viene bucato, l'attaccante può controllare i token, ma non fabbricarne." },
    ],
    recap: ["Una firma digitale deve essere verificabile da chiunque e non falsificabile da nessuno.", "Bob firma con la chiave privata l'impronta del documento. Chiunque controlla con la pubblica.", "Prova insieme chi ha scritto e che nessuno ha toccato niente, finché la chiave privata resta privata."],
    words: [["Firma digitale", "L'impronta di un documento, cifrata con la chiave privata di chi firma."], ["Verificabile", "Si può dimostrare chi ha firmato."], ["Non falsificabile", "Nessun altro può produrre la stessa firma."], ["PKI", "L'insieme di autorità, regole e certificati che dice di chi è ogni chiave pubblica."]],
  },
];
