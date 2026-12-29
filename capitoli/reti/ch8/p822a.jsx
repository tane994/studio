// 8.2.2, prima metà: la chiave pubblica, e RSA costruito a mano
import { useMemo, useState } from "react";
import { C, Inline, Slider, Stats, Stepper, Story, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Glow, Label, Letter, Scene, Shadow, along } from "kit";
import { asText, bytes, exponents, hex, keyOf, modPow, rsaKeys, rsaRaw, rsaSeal, text, unseal } from "./crypto.js";
import { RAW } from "./data.js";
import { CipherBox, Cross, Defs8, INK, KeyArt, Person, Sheet, Tap, Type, Who, mono } from "./draw.jsx";

// ---- due chiavi ------------------------------------------------------------------------------------------------------
const BOB = keyOf(RAW.keys.bob.n, RAW.keys.bob.d), NOTE = "ti sposo";
let cache = null;
export const demo = () => (cache ||= (() => { const c = rsaSeal(bytes(NOTE), BOB, 8), open = unseal(rsaRaw(c, BOB.d, BOB.n)), wrong = rsaRaw(c, BOB.e, BOB.n); return { c, open: open && text(open), wrong, fails: unseal(wrong) === null }; })());
const two = (b) => [0, 1].map((i) => b.slice(8 * i, 8 * i + 8).map((v) => v.toString(16).padStart(2, "0")).join(" "));
const PUBTOLD = [
  "Bob ha fabbricato due chiavi, nate insieme. Quella **pubblica** (+) la mette sul suo sito, dove la prende chi vuole. Quella **privata** (−) non esce mai dal suo computer.",
  "Alice scarica la chiave pubblica di Bob. **Anche Trudy** la scarica: non è un segreto.",
  "Alice cifra il messaggio con la chiave pubblica **di Bob**. Non con la sua: conta chi deve leggere.",
  "Il testo cifrato passa davanti a Trudy. Lei ha la stessa chiave con cui è stato chiuso, prova ad aprirlo, e **non succede niente**. Quello che la + chiude, la + non lo apre.",
  "Bob usa la chiave **privata**, e il messaggio torna com'era. Nessuno dei due ha mai dovuto consegnare un segreto all'altro.",
];
function Boxes() {
  const D = useMemo(demo, []);
  return (
    <Story frames={PUBTOLD} ms={1500}>
      {(t, i) => (
        <Scene h={(w) => (w < 620 ? 722 : 400)} label="Alice cifra con la chiave pubblica di Bob, Bob decifra con la sua chiave privata. Trudy ha la chiave pubblica, e non le serve">
          {(w) => {
            const p = w < 620, bw = p ? 112 : Math.min(128, w * 0.15), A = p ? [216, 282] : [w * 0.2, 262], B = p ? [216, 632] : [w * 0.8, 262], S = p ? [116, 62] : [w / 2, 62], f = (k) => clamp(t - k), wire = p ? [[A[0] + bw * 0.55, 262], [330, 262], [330, 612], [B[0] + bw * 0.55, 612]] : [[A[0] + bw * 0.55, 241], [B[0] - bw * 0.55, 241]], tap = p ? [330, 424] : [w / 2, 241], T = p ? [48, 484] : [w / 2 - 96, 372], tb = p ? [170, 484] : [w / 2 + 44, 372], go = f(2), pos = along(wire, ease(clamp(go * 1.1)));
            const site = [S[0] + (p ? 34 : 40), S[1] + 16], hook = [A[0], A[1] - bw * 0.6 - bw * 0.13], fly = along([site, hook], ease(f(0))), flyT = along([site, [tb[0], tb[1] - 60 - 14]], ease(f(0))), sealed = t > 1.6;
            return (
              <>
                <Cable points={wire} w={6} lit={t > 2} color="#8b98a8" />
                <g><rect x={S[0] - 98} y={S[1] - 52} width={196} height={100} rx={6} fill="#f6f8fa" stroke="#59636f" /><rect x={S[0] - 98} y={S[1] - 52} width={196} height={24} rx={6} fill="#c3cbd5" />{[0, 1, 2].map((k) => <circle key={k} cx={S[0] - 86 + k * 12} cy={S[1] - 40} r={3.6} fill={["#f87171", "#f59e0b", "#34d399"][k]} />)}<text x={S[0] + 12} y={S[1] - 35} textAnchor="middle" fontSize={13} fill="#1b2430" style={mono}>bob.example</text><text x={S[0] - 86} y={S[1] - 6} fontSize={13} fontWeight={600} fill="#1b2430">La mia chiave</text><text x={S[0] - 86} y={S[1] + 12} fontSize={13} fontWeight={600} fill="#1b2430">pubblica:</text><KeyArt x={site[0]} y={site[1]} w={70} kind="pub" color={INK.bob} seed={2} /></g>
                <Who id="alice" x={p ? 40 : 46} y={p ? 282 : 262} h={p ? 82 : 92} name="" /><Who id="bob" x={p ? 40 : w - 46} y={p ? 632 : 262} h={p ? 82 : 92} name="" />
                <Sheet x={p ? 246 : 112} y={p ? 144 : 104} w={p ? 124 : 150} h={54} head="Alice scrive" color={INK.alice} lines={[NOTE]} size={14} />
                <CipherBox x={A[0]} y={A[1]} w={bw} label="RSA" run={t > 1 ? f(1) : 0} keyKind={t >= 1 ? "pub" : null} keyColor={INK.bob} keySeed={2} /><CipherBox x={B[0]} y={B[1]} w={bw} label="RSA" run={t > 3 ? f(3) : 0} keyKind="priv" keyColor={INK.bob} keySeed={2} />
                {t > 0 && t < 1 && <><KeyArt x={fly[0]} y={fly[1]} w={bw * 0.44} kind="pub" color={INK.bob} seed={2} rot={lerp(0, 90, f(0))} /><KeyArt x={flyT[0]} y={flyT[1]} w={40} kind="pub" color={INK.bob} seed={2} rot={lerp(0, 90, f(0))} /></>}
                {sealed && !p && <Sheet x={w / 2} y={174} w={232} h={72} kind="cipher" head="i primi 16 di 256 byte" lines={two(D.c)} size={14} opacity={clamp((t - 1.6) * 3)} />}{sealed && p && <Sheet x={140} y={342} w={232} h={72} kind="cipher" head="i primi 16 di 256 byte" lines={two(D.c)} size={14} opacity={clamp((t - 1.6) * 3)} />}
                {go > 0 && go < 1 && <Letter x={pos[0]} y={pos[1]} w={26} color="#8b98a8" />}
                <Tap x={tap[0]} y={tap[1]} /><path d={p ? `M${tap[0] - 14} ${tap[1]}H${tb[0] + 60}V${tb[1] - 24}H${tb[0] + 50}` : `M${tap[0]} ${tap[1] + 9}V${tb[1] - 24}`} fill="none" stroke={C.bad} strokeWidth={2} opacity={0.8} />
                <Who id="trudy" x={T[0]} y={T[1]} h={p ? 76 : 82} name="" /><CipherBox x={tb[0]} y={tb[1]} w={p ? 94 : 94} label="RSA" run={t > 2.4 && t < 3 ? (t - 2.4) / 0.6 : 0} keyKind={t >= 1 ? "pub" : null} keyColor={INK.bob} keySeed={2} tint={C.bad} />{t >= 3 && <Cross x={tb[0]} y={tb[1] - 28} r={16} />}
                {t >= 3.7 && <Sheet x={p ? 120 : w - 112} y={p ? 684 : 104} w={p ? 190 : 150} h={54} head="Bob legge" color={C.ok} lines={[D.open]} size={14} />}
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- quante chiavi servono ----------------------------------------------------------------------------------------------
export const secrets = (n) => (n * (n - 1)) / 2;
function Crowd() {
  const [n, setN] = useState(8), shirts = ["#3d86d8", "#7f63cf", "#2f9e76", "#c98a2b", "#c0567f", "#4b7f8c"];
  return (
    <>
      <Slider label="Persone che vogliono parlarsi in privato" value={n} min={2} max={20} onChange={setN} />
      <Scene h={(w) => (w < 620 ? 610 : 330)} label={`Con ${n} persone servono ${secrets(n)} chiavi segrete condivise, oppure ${n} coppie`}>
        {(w) => {
          const p = w < 620, R = p ? 104 : 116, C1 = p ? [w / 2, 146] : [w * 0.27, 156], C2 = p ? [w / 2, 446] : [w * 0.73, 156], at = ([x, y], i) => { const g = (i / n) * 2 * Math.PI - Math.PI / 2; return [x + R * Math.cos(g), y + R * Math.sin(g)]; }, h = n > 14 ? 30 : 38;
          return (
            <>
              {Array.from({ length: n }, (_, i) => Array.from({ length: i }, (_, j) => { const a = at(C1, i), b = at(C1, j); return <path key={`${i}-${j}`} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke={C.cache} strokeWidth={n > 12 ? 0.8 : 1.4} opacity={0.75} />; }))}
              {[C1, C2].map((c, k) => Array.from({ length: n }, (_, i) => { const [x, y] = at(c, i); return <g key={`${k}${i}`}><circle cx={x} cy={y} r={h * 0.56} fill="#0b1016" stroke="#3a4552" /><Person x={x} y={y + h * 0.46} h={h} shirt={shirts[i % 6]} />{k === 1 && <KeyArt x={x + (C2[0] - x) * 0.3} y={y + (C2[1] - y) * 0.3} w={n > 14 ? 22 : 30} kind="priv" color={shirts[i % 6]} />}</g>; }))}
              <g><circle cx={C2[0]} cy={C2[1]} r={34} fill="#10233b" stroke={C.client} /><KeyArt x={C2[0]} y={C2[1] - 7} w={46} kind="pub" color="#e2e8f0" /><text x={C2[0]} y={C2[1] + 20} textAnchor="middle" fontSize={14} fontWeight={700} fill="#93c5fd">× {n}</text></g>
              <Label x={C1[0]} y={C1[1] + R + 42} bold color="#fcd34d">{`una chiave segreta per ogni linea: ${num(secrets(n))}`}</Label><Label x={C2[0]} y={C2[1] + R + 42} bold color="#86efac">{`una coppia a testa: ${n}, e la pubblica è di tutti`}</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[num(secrets(n)), "segreti da consegnare di persona", C.cache], ["0", "con le chiavi pubbliche", C.ok], [num(secrets(1000)), "sarebbero con mille persone"]]} />
    </>
  );
}

// ---- RSA costruito a mano ---------------------------------------------------------------------------------------------------
const PAIRS = { libro: [5, 7, 5], due: [7, 11, 7], tre: [11, 17, 3], quattro: [47, 71, 17] }, WORD = [["l", 12], ["o", 15], ["v", 22], ["e", 5]];
export const table = ({ n, e, d }) => WORD.map(([ch, m]) => { const c = modPow(m, e, n); return { ch, m, c, back: modPow(c, d, n) }; });
const Plate = ({ x, y, w, title, value, tone = "#c9d1d9", sub }) => <g><rect x={x - w / 2} y={y - 34} width={w} height={68} rx={6} fill="url(#k-steel)" stroke="#0b0f16" /><circle cx={x - w / 2 + 8} cy={y - 26} r={2} fill="#8b98a8" /><circle cx={x + w / 2 - 8} cy={y - 26} r={2} fill="#8b98a8" /><text x={x} y={y - 14} textAnchor="middle" fontSize={13} fill="#c9d1d9">{title}</text><text x={x} y={y + 13} textAnchor="middle" fontSize={22} fontWeight={700} fill={tone} style={mono}>{value}</text>{sub && <text x={x} y={y + 28} textAnchor="middle" fontSize={13} fill="#aab4c1">{sub}</text>}</g>;
function Workshop() {
  const [id, setId] = useState("libro"), [p0, q0, e0] = PAIRS[id], [e, setE] = useState(e0), k = rsaKeys(p0, q0, e), es = exponents(k.z, k.n), rows = table(k), pick = (v) => { setId(v); setE(PAIRS[v][2]); }, pub = `(${k.n}, ${k.e})`, priv = `(${k.n}, ${k.d})`, same = k.first === k.e;
  return (
    <>
      <Toggle label="I due numeri primi, p e q" value={id} options={[["libro", "5 e 7", "quelli del libro"], ["due", "7 e 11"], ["tre", "11 e 17"], ["quattro", "47 e 71"]]} onChange={pick} />
      <Slider label="e, senza divisori in comune con z" value={es.indexOf(e)} show={e} min={0} max={es.length - 1} onChange={(i) => setE(es[i])} />
      <Scene h={(w) => (w < 620 ? 560 : 342)} label={`p = ${p0}, q = ${q0}: chiave pubblica ${pub}, chiave privata ${priv}`}>
        {(w) => {
          const p = w < 620, pw = p ? (w - 28) / 2 : 128, cols = p ? [pw / 2 + 8, w - pw / 2 - 8] : [w * 0.1, w * 0.3, w * 0.5, w * 0.7, w * 0.9], pos = p ? [[cols[0], 40], [cols[1], 40], [cols[0], 126], [cols[1], 126]] : [[w * 0.12, 42], [w * 0.36, 42], [w * 0.62, 42], [w * 0.87, 42]], ky = p ? [204, 252] : [132, 132], kx = p ? [w * 0.24, w * 0.24] : [w * 0.17, w * 0.61], y0 = p ? 322 : 212;
          const cell = p ? [w * 0.09, w * 0.3, w * 0.6, w * 0.89] : [w * 0.16, w * 0.36, w * 0.6, w * 0.84], rh = p ? 52 : 30;
          return (
            <>
              <Plate x={pos[0][0]} y={pos[0][1]} w={p ? pw : w * 0.2} title="1. p e q" value={`${p0}, ${q0}`} sub="due primi" /><Plate x={pos[1][0]} y={pos[1][1]} w={p ? pw : w * 0.24} title="2. n = p·q, z = (p−1)(q−1)" value={`${k.n}, ${k.z}`} sub={p ? "" : "n è pubblico, z no"} /><Plate x={pos[2][0]} y={pos[2][1]} w={p ? pw : w * 0.2} title="3. e, a scelta" value={e} tone="#93c5fd" sub="pubblico" /><Plate x={pos[3][0]} y={pos[3][1]} w={p ? pw : w * 0.24} title="4. d: e·d mod z = 1" value={k.d} tone="#fcd34d" sub={`${e}·${k.d} = ${num((e * k.d - 1) / k.z)}·${k.z} + 1`} />
              {[["pub", pub, "5. pubblica (n, e)", "#c3cbd5"], ["priv", priv, "5. privata (n, d)", "#f7dc82"]].map(([kind, v, name, ink], i) => <g key={kind}><KeyArt x={kx[i]} y={ky[i]} w={p ? 74 : 92} kind={kind} color={INK.bob} seed={2} /><Label x={kx[i] + (p ? 50 : 60)} y={ky[i] + (p ? 5 : -3)} anchor="start" bold size={p ? 15 : 17} color={ink} mono>{v}</Label>{!p && <Label x={kx[i] + 60} y={ky[i] + 17} anchor="start" color="#8b949e">{name}</Label>}</g>)}
              {["lettera", p ? "numero m" : "numero m", "c = mᵉ mod n", p ? "cᵈ" : "cᵈ mod n"].map((s, i) => <Label key={i} x={cell[i]} y={y0 - 14} color="#8b949e">{s}</Label>)}
              {rows.map((r, i) => { const y = y0 + (p ? 24 : 12) + i * rh; return <g key={i}><Type x={cell[0]} y={y} s={24} c={r.ch} /><text x={cell[1]} y={y + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill="#e6edf3" style={mono}>{r.m}</text><path d={`M${cell[1] + 28} ${y}H${cell[2] - (p ? 34 : 46)}`} stroke="#59636f" strokeWidth={2} /><rect x={cell[2] - (p ? 32 : 40)} y={y - 13} width={p ? 64 : 80} height={26} rx={4} fill="url(#q-cipher)" stroke={r.c === r.m ? C.bad : "#8b98a8"} /><text x={cell[2]} y={y + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill="#fcd34d" style={mono}>{r.c}</text><path d={`M${cell[2] + (p ? 34 : 46)} ${y}H${cell[3] - 28}`} stroke="#59636f" strokeWidth={2} /><text x={cell[3]} y={y + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill="#86efac" style={mono}>{r.back}</text></g>; })}
            </>
          );
        }}
      </Scene>
      <p className="now"><Inline text={same ? `Alice cifra elevando alla ${k.e}, Bob decifra elevando alla ${k.d}. Però questi numeri sono piccoli anche per un esempio: ${k.e}·${k.e} = ${k.e * k.e} dà già resto 1, quindi chi applica **due volte la chiave pubblica** rivede il messaggio.` : `Alice cifra elevando alla ${k.e}, Bob decifra elevando alla ${k.d}. Chi conosce solo (${k.n}, ${k.e}) deve prima scoprire che ${k.n} è ${p0}·${q0}.`} /></p>
      {rows.some((r) => r.c === r.m) && <p className="hint">In rosso le lettere che restano uguali anche dopo la cifratura: con numeri così piccoli capita, con quelli veri no.</p>}
    </>
  );
}

// ---- la potenza sull'orologio --------------------------------------------------------------------------------------------------
export const walk = (m, e, n) => { const out = [m % n]; for (let i = 1; i < e; i++) out.push((out.at(-1) * m) % n); return out; };
const JOBS = { cifra: [12, 5], decifra: [17, 29] }, N = 35;
function ClockScene() {
  const [job, setJob] = useState("cifra"), [m, e] = JOBS[job], path = walk(m, e, N), s = useStepper(e - 1, { ms: job === "cifra" ? 1500 : 420 }), i = Math.ceil(s.t - 1e-6), f = i ? s.t - (i - 1) : 1, now = path[i], before = i ? path[i - 1] : 0, prod = i ? before * m : m, turns = Math.floor(prod / N), at = i ? before + ease(f) * (prod - before) : m;
  return (
    <>
      <Toggle label="Che conto facciamo" value={job} options={[["cifra", "12⁵ mod 35", "Alice cifra la l"], ["decifra", "17²⁹ mod 35", "Bob la decifra"]]} onChange={(v) => { setJob(v); s.restart(); }} />
      <Scene h={(w) => (w < 620 ? (job === "cifra" ? 384 : 560) : 300)} label={`Dopo ${i + 1} moltiplicazioni la lancetta è su ${now}`}>
        {(w) => {
          const p = w < 620, x = p ? w / 2 : 158, y = p ? 152 : 150, r = 128, g = ((at % N) / N) * 2 * Math.PI - Math.PI / 2, P = (v, R) => { const a = (v / N) * 2 * Math.PI - Math.PI / 2; return [x + R * Math.cos(a), y + R * Math.sin(a)]; }, seen = path.slice(0, i + 1), cw = p ? 44 : 50, x0 = p ? 10 : 330, cols = Math.floor((w - x0 - 6) / cw), y0 = p ? 342 : 74;
          return (
            <>
              <Shadow x={x} y={y + r + 6} w={r * 1.8} /><circle cx={x} cy={y} r={r} fill="url(#q-brass)" stroke="#4a330d" strokeWidth={1.4} /><circle cx={x} cy={y} r={r * 0.89} fill="#f6f1e2" stroke="#4a330d" />
              {Array.from({ length: N }, (_, v) => { const [a, b] = P(v, r * 0.86), [c, d] = P(v, r * (v % 5 ? 0.81 : 0.76)), [tx, ty] = P(v, r * 0.64); return <g key={v}><path d={`M${a} ${b}L${c} ${d}`} stroke="#3b372f" strokeWidth={v % 5 ? 1 : 2.4} />{v % 5 === 0 && <text x={tx} y={ty + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill="#3b372f">{v}</text>}</g>; })}
              {[...new Set(seen)].map((v) => { const [a, b] = P(v, r * 0.945); return <circle key={v} cx={a} cy={b} r={5} fill={v === now ? "#fff" : "#7c5a12"} stroke="#0b0f16" />; })}
              <path d={`M${x} ${y}L${x + r * 0.78 * Math.cos(g)} ${y + r * 0.78 * Math.sin(g)}`} stroke="#b3261e" strokeWidth={4} strokeLinecap="round" /><circle cx={x} cy={y} r={8} fill="#b3261e" stroke="#0b0f16" />
              <Label x={p ? 10 : x0} y={p ? 312 : 34} anchor="start" color="#8b949e">{p ? "resto dopo ogni moltiplicazione" : `si parte da ${m} e si moltiplica sempre per ${m}, tenendo solo il resto`}</Label>
              {path.map((v, k) => { const X = x0 + (k % cols) * cw + cw / 2, Y = y0 + Math.floor(k / cols) * 44, on = k <= i; return <g key={k} opacity={on ? 1 : 0.25}><rect x={X - cw / 2 + 2} y={Y - 17} width={cw - 5} height={36} rx={5} fill={k === i ? "#fff3cd" : "#1a222c"} stroke={k === e - 1 ? C.ok : "#3a4552"} strokeWidth={k === e - 1 ? 2 : 1} /><text x={X} y={Y + 7} textAnchor="middle" fontSize={17} fontWeight={700} fill={k === i ? "#7c2d12" : "#e6edf3"} style={mono}>{on ? v : "·"}</text></g>; })}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={i === 0 ? `Si parte da **${m}**.` : `${before} × ${m} = ${prod}. Tolti ${turns} giri da 35 resta **${now}**.${i === e - 1 ? ` Finito: ${m} alla ${e} mod 35 fa **${now}**.` : ""}`} /></p>
      <Stats items={[[job === "cifra" ? num(12 ** 5) : "4,8 × 10³⁵", `sarebbe ${m} alla ${e} calcolato per intero`], [num(Math.max(...path.slice(0, -1).map((v) => v * m))), "il numero più grande che abbiamo toccato", C.ok]]} />
    </>
  );
}

const P = "8.2.2 Chiave pubblica", IR = "https://postquantum.com/security-pqc/nist-ir-8547-final/";
export const scenes = { cassette: () => <><Defs8 /><Boxes /></>, coppie: () => <><Defs8 /><Crowd /></>, officina: () => <><Defs8 /><Workshop /></>, orologio: () => <><Defs8 /><ClockScene /></> };
export const checks = [
  { name: "RSA vero: la chiave privata di Bob apre, quella pubblica no", got: () => [demo().open, demo().fails], want: [NOTE, true] },
  { name: "8 persone 28 segreti, mille persone 499.500", got: () => [secrets(8), secrets(1000)], want: [28, 499500] },
  { name: "libro: n = 35, z = 24, e = 5, d = 29", got: () => { const k = rsaKeys(5, 7, 5); return [k.n, k.z, k.e, k.d]; }, want: [35, 24, 5, 29] },
  { name: "libro: tabella 8.2, love diventa 17 15 22 10", got: () => table(rsaKeys(5, 7, 5)).map((r) => r.c), want: [17, 15, 22, 10] },
  { name: "libro: tabella 8.3, e torna 12 15 22 5", got: () => table(rsaKeys(5, 7, 5)).map((r) => r.back), want: [12, 15, 22, 5] },
  { name: "ogni coppia di primi e ogni e possibile riportano al messaggio", got: () => Object.values(PAIRS).every(([p, q]) => { const z = (p - 1) * (q - 1); return exponents(z, p * q).every((e) => table(rsaKeys(p, q, e)).every((r) => r.back === r.m)); }), want: true },
  { name: "gli e di partenza vanno bene", got: () => Object.values(PAIRS).every(([p, q, e]) => exponents((p - 1) * (q - 1), p * q).includes(e)), want: true },
  { name: "libro: 12 alla 5 e 17 alla 29 sull'orologio", got: () => [walk(12, 5, 35).at(-1), walk(17, 29, 35).at(-1), 12 ** 5], want: [17, 12, 248832] },
];
export const lessons = [
  {
    id: "8.2.2", n: "8.2.2", part: P, title: "Due chiavi invece di una", subtitle: "Parlare in segreto con chi non hai mai incontrato", pages: "9–11",
    open: `Finora Alice e Bob avevano la stessa chiave. Ma **come se la sono data?** Se la mandano sulla rete, Trudy la copia. Di persona funziona: il libro immagina due centurioni che si accordano alle terme. Tu però, quando compri qualcosa online, non hai mai incontrato nessuno. Per duemila anni è sembrato un vicolo cieco.`,
    blocks: [
      { type: "text", ref: "8.2.2", title: "Il 1976", body: `Dai tempi di Cesare fino agli anni Settanta, comunicare in segreto voleva dire **condividere prima un segreto**. Nel 1976 Whitfield Diffie e Martin Hellman pubblicano un metodo per farne a meno, e nasce la crittografia a chiave pubblica. Anni dopo si è scoperto che i ricercatori di un ente britannico avevano avuto idee simili già all'inizio del decennio, in rapporti tenuti segreti.` },
      { type: "text", title: "Una coppia per ciascuno", body: `L'idea è che ogni persona abbia **due** chiavi, legate fra loro. Bob ha una **chiave pubblica**, che può vedere il mondo intero, Trudy compresa, e una **chiave privata**, che conosce solo lui. Il libro le scrive \`K_B+\` e \`K_B−\`.

Quello che si chiude con una si apre solo con l'altra. Chi vuole scrivere a Bob prende la sua chiave pubblica e cifra con quella: \`K_B−(K_B+(m)) = m\`.` },
      { type: "scene", id: "cassette", fig: "8.6", title: "Tutti possono chiudere, uno solo può aprire", intro: "Un passo alla volta. Tieni d'occhio chi ha quale chiave.", caption: "I byte sono veri: RSA con chiavi da 2.048 bit, generate per questa pagina." },
      { type: "text", title: "Meno segreti in giro", body: `Con le chiavi simmetriche serve un segreto diverso per ogni **coppia** di persone. Con quelle pubbliche ognuno ha la sua coppia di chiavi, e non deve consegnare niente a nessuno.` },
      { type: "scene", id: "coppie", title: "Quanti segreti da consegnare", intro: "Aggiungi persone. A sinistra ogni linea è una chiave da scambiarsi di nascosto." },
      { type: "text", title: "Che cosa si perde", body: `C'è un rovescio. Se la chiave per scrivere a Bob ce l'hanno tutti, Bob non sa **chi** gli ha scritto. Con una chiave condivisa era implicito: solo Alice la conosceva. Qui chiunque può cifrare un messaggio e firmarlo «Alice». Servirà un altro strumento, la **firma digitale**, e la vediamo nella [8.3.3](#8.3.3).

E una curiosità che diventerà importante: le due chiavi funzionano anche **in ordine inverso**. Se Bob applica prima quella privata, chiunque può tornare indietro con quella pubblica: \`K_B+(K_B−(m)) = m\`.` },
      { type: "check", id: "c-pub", q: "Alice cifra un messaggio per Bob con la chiave pubblica di Bob, poi cancella l'originale. Può rileggere quello che ha scritto?", answer: 1, options: [
        ["Sì: l'ha cifrato lei", "Chi cifra non ha nessun privilegio. La chiave che ha usato serve a chiudere, non ad aprire."],
        ["No: può farlo solo Bob", "Per aprire serve la chiave privata, che non è mai uscita dal computer di Bob. Nemmeno Alice può tornare indietro."],
        ["Sì, con la propria chiave privata", "La sua chiave privata apre solo quello che è stato chiuso con la **sua** chiave pubblica."]] },
    ],
    recap: ["Ognuno ha una chiave pubblica, che conoscono tutti, e una privata, che tiene per sé.", "Per scrivere a Bob si cifra con la chiave pubblica di Bob. Solo la sua privata riapre.", "Chiunque può scrivere a Bob: la cifratura da sola non dice chi è stato."],
    words: [["Chiave pubblica", "La metà della coppia che si dà a tutti. Con quella si cifra per il proprietario."], ["Chiave privata", "L'altra metà. La conosce solo il proprietario, e serve ad aprire."], ["Diffie-Hellman", "Il metodo del 1976 per accordarsi su un segreto parlando in pubblico."]],
  },
  {
    id: "8.2.2b", n: "8.2.2", part: P, title: "RSA, costruito a mano", subtitle: "Due numeri primi, qualche moltiplicazione, e i resti", pages: "11–13",
    open: `Una serratura che si chiude con una chiave e si apre con un'altra sembra magia. È aritmetica: moltiplicazioni e **resti di divisioni**. L'algoritmo si chiama **RSA**, dalle iniziali di Ron Rivest, Adi Shamir e Leonard Adleman, ed è diventato quasi sinonimo di chiave pubblica. Qui ne costruisci uno con numeri piccoli, abbastanza piccoli da rifare i conti.`,
    blocks: [
      { type: "text", ref: "8.2.2+1", title: "Tenere solo il resto", body: `\`x mod n\` è il resto della divisione di x per n. 19 mod 5 fa 4. È l'aritmetica dell'orologio: se sono le 10 e passano 5 ore, sono le 3.

Nell'**aritmetica modulo n** si somma e si moltiplica come al solito, poi si tiene il resto. Il bello è che il resto si può prendere **anche a metà strada**: \`[(a mod n) · (b mod n)] mod n = (a · b) mod n\`, e lo stesso vale per somme e sottrazioni. Ne segue la regola che useremo di più: \`(a mod n)ᵈ mod n = aᵈ mod n\`.` },
      { type: "text", title: "Un messaggio è un numero", body: `Per un computer un messaggio è una fila di bit, e ogni fila di bit è un numero: \`1001\` è 9. Cifrare un messaggio vuol dire cifrare quel numero. C'è una sola condizione, che sia più piccolo di n.` },
      { type: "text", title: "Fare le chiavi", body: `1. Scegli due **numeri primi** grandi, p e q. Il libro usa 5 e 7, che per una chiave vera sono minuscoli.
2. Calcola n = p · q e z = (p − 1)(q − 1). Qui n = 35 e z = 24.
3. Scegli e, più piccolo di n e senza divisori in comune con z: si dice che sono **primi fra loro**. Il libro prende 5.
4. Trova d tale che e · d diviso z dia **resto 1**. Con d = 29: 5 · 29 = 145, cioè 6 volte 24, più 1.
5. La chiave pubblica è (n, e), quella privata è (n, d). p, q e z non si dicono a nessuno.

Per cifrare Alice calcola \`c = mᵉ mod n\`. Per decifrare Bob calcola \`m = cᵈ mod n\`.` },
      { type: "scene", id: "officina", fig: ["T8.2", "T8.3"], title: "L'officina delle chiavi", intro: "Si apre sull'esempio del libro: la parola «love», una lettera alla volta. Poi cambia i numeri.", caption: "Ogni lettera vale la sua posizione nell'alfabeto inglese, da 1 a 26, e qui è un messaggio a sé. Nella realtà la parola intera diventerebbe un numero solo." },
      { type: "text", title: "Numeri mostruosi, o forse no", body: `17²⁹ ha trentasei cifre, e con le chiavi vere i numeri non starebbero in nessuna memoria. Ma non serve calcolarli per intero: grazie alla regola di prima si prende il resto **a ogni moltiplicazione**, e i numeri restano piccoli.

Quanto grandi devono essere p e q? Più lo sono, più RSA è difficile da rompere, e più è lento. Come si trovino dei primi con centinaia di cifre è un'altra storia, che il libro lascia fuori.` },
      { type: "scene", id: "orologio", title: "Un orologio con 35 ore", intro: "Ogni moltiplicazione fa girare la lancetta. Conta solo dove si ferma.", caption: "I computer fanno ancora meglio: elevando al quadrato arrivano a 17²⁹ in sette moltiplicazioni invece di ventotto." },
      { type: "check", id: "c-rsa", q: "Con la chiave del libro, n = 35, Alice cifra il numero 40. Bob decifra senza errori. Che numero trova?", answer: 0, options: [
        ["5", "40 mod 35 fa 5, e dopo il primo resto nessuno può più distinguere 40 da 5. Per questo il messaggio deve essere più piccolo di n, e quelli lunghi si spezzano."],
        ["40", "I conti lavorano su un orologio con 35 ore, da 0 a 34. Il 40 non c'è."],
        ["Un numero a caso", "Il conto funziona, e dà sempre lo stesso risultato. Solo che non è quello che Alice voleva dire."]] },
      { type: "today", body: `Il libro riporta il consiglio di un n da **1.024 bit**. Oggi non basta più: il minimo è **2.048**, cioè un numero di 617 cifre. E anche quello ha una scadenza, perché il NIST [ha deciso](${IR}) di sconsigliare RSA dopo il 2030 e di vietarlo dopo il 2035. Il motivo è fra due pagine.` },
    ],
    recap: ["RSA lavora con i resti: si cifra elevando alla e, si decifra elevando alla d, sempre modulo n.", "Le chiavi nascono da due numeri primi. n ed e sono pubblici, d è privato, p e q si buttano o si nascondono.", "Prendendo il resto a ogni passaggio, anche potenze enormi si calcolano con numeri piccoli."],
    words: [["x mod n", "Il resto della divisione di x per n."], ["Primi fra loro", "Due numeri senza divisori in comune, a parte l'1."], ["RSA", "L'algoritmo a chiave pubblica più famoso, dalle iniziali di Rivest, Shamir e Adleman."], ["n, e, d", "I tre numeri di RSA: (n, e) è la chiave pubblica, (n, d) la privata."]],
  },
];
