// 8.6.2: TLS vero. I sei passi, l'elenco accorciato, la registrazione di ieri, la fine falsificata, e che cosa è cambiato con TLS 1.3
import { useState } from "react";
import { C, Inline, Slider, Stats, Stepper, Story, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Glow, Label, Laptop, Led, Letter, Scene, Shadow, along } from "kit";
import { bytes, hex, text } from "./crypto.js";
import { CN, PMS, SN, SN2, epms, finished, first, open, openedPms, pack, session, some } from "./tls.js";
import { Bubble, Check, Cross, Defs8, INK, KeyArt, Padlock, Sheet, Shop, Tap, Who, mono } from "./draw.jsx";
import { Shake } from "./tls.jsx";

// ---- i sei passi ---------------------------------------------------------------------------------------------------------------------
const S = session(CN, SN), SUITES = ["AES-128 con SHA-256", "3DES con SHA-1", "RC4 a 40 bit con MD5"];
const TALE = (list, pick) => bytes([list.join("|"), hex(CN), pick, "certificato", hex(SN), "PMS"].join("\n"));
export const FB = finished(S.MS, "client", TALE(SUITES, SUITES[0])), FA = finished(S.MS, "server", TALE(SUITES, SUITES[0]));
const LADDER = [
  { from: "bob", to: "alice", at: 0.4, took: 1.1, label: "1. algoritmi che conosco, nonce", short: "1. elenco, nonce" },
  { from: "alice", to: "bob", at: 1.9, took: 1.1, label: "2. scelta, certificato, nonce", short: "2. certificato…", color: INK.ca },
  { from: "bob", to: "alice", at: 3.4, took: 1.1, label: "3. K_A+(PMS)" },
  { from: "bob", to: "alice", at: 6.3, took: 1.1, label: "5. HMAC di tutto l'handshake", short: "5. HMAC di tutto", color: C.ok }, { from: "alice", to: "bob", at: 7.8, took: 1.1, label: "6. HMAC di tutto l'handshake", short: "6. HMAC di tutto", color: C.ok },
];
const two = (b) => first(b, 2), STEPS = () => [
  { until: 0, told: "La connessione TCP è già aperta. Si parte da qui.", cap: "Il messaggio aperto", empty: "Ancora niente sul cavo." },
  { until: 1.5, told: "Bob manda l'elenco degli **algoritmi** che conosce, e un **nonce**. Tutto in chiaro: per cifrare serve una chiave, e una chiave non c'è ancora.", cap: "Sul cavo passa", title: "Il saluto del client", open: [["algoritmi, in ordine di preferenza", SUITES.map((x, i) => `${i + 1}. ${x}`).join("  ")], ["nonce di Bob, 32 byte", first(CN, 12)]], learn: { bob: { cn: two(CN) }, trudy: { cn: two(CN) }, alice: { cn: two(CN) } } },
  { until: 3, told: "Alice **sceglie** dall'elenco: come cifrare, con quale chiave pubblica, come calcolare l'HMAC. Rimanda la scelta, il certificato e un nonce **suo**.", cap: "Sul cavo passa", title: "La risposta del server", tone: "parch", open: [["scelta", `RSA 2048, ${SUITES[0]}`], ["certificato", "profumeria-alice.example"], ["nonce di Alice, 32 byte", first(SN, 12)]], learn: { bob: { sn: two(SN) }, trudy: { sn: two(SN) }, alice: { sn: two(SN) } } },
  { until: 4.5, told: "Bob verifica il certificato e ne prende la chiave pubblica. Inventa il **Pre-Master Secret**, lo cifra con quella e lo spedisce. Alice lo apre con la chiave privata.", cap: "Sul cavo passa", title: "K_A+(PMS)", tone: "cipher", open: [["256 byte cifrati con RSA", first(epms(), 16)]], learn: { bob: { pms: two(PMS), epms: two(epms()) }, trudy: { epms: two(epms()) }, alice: { epms: two(epms()), pms: two(openedPms()) } } },
  { until: 6, told: "Tutti e due hanno PMS e nonce. **Ognuno per conto suo** ne ricava il Master Secret, e dal Master Secret quattro chiavi e due vettori iniziali. Da qui in poi tutto è cifrato.", cap: "Nei due computer, non sul cavo", title: "Un segreto e due nonce, tante chiavi", open: [["MS = f(PMS, nonce, nonce)", first(S.MS, 10)], ["E_B, M_B", `${first(S.EB, 4)}  ${first(S.MB, 4)}`], ["E_A, M_A", `${first(S.EA, 4)}  ${first(S.MA, 4)}`], ["vettori iniziali per il CBC", `${first(S.IVB, 4)}  ${first(S.IVA, 4)}`]], learn: { bob: { ms: two(S.MS), keys: "4 + 2" }, alice: { ms: two(S.MS), keys: "4 + 2" } } },
  { until: 7.4, told: "Bob manda l'**HMAC di tutti i messaggi** dell'handshake, quelli spediti e quelli ricevuti. Alice lo confronta con il suo racconto.", cap: "Sul cavo passa, già cifrato", title: "HMAC di Bob", tone: "cipher", open: [["sui passi da 1 a 3, 12 byte", hex(FB)]] },
  { until: 8.9, told: "Alice fa la stessa cosa. I due racconti coincidono: **nessuno ha toccato niente**. Adesso può partire l'ordine.", cap: "Sul cavo passa, già cifrato", title: "HMAC di Alice", tone: "cipher", open: [["su tutto l'handshake, 12 byte", hex(FA)]] },
];
const Real = () => <Shake steps={STEPS()} messages={LADDER} end={9} px={36} label="I sei passi dell'handshake di TLS" rows={[["cn", "nonce di Bob"], ["sn", "nonce di Alice"], ["epms", "`K_A+(PMS)`"], ["pms", "**PMS**"], ["ms", "**MS**"], ["keys", "**chiavi e IV**"]]}
  notes={[{ x: "bob", at: 5.3, dx: 12, label: "4. calcola MS, chiavi, IV", short: "4. calcola", color: "#fcd34d" }, { x: "alice", at: 5.3, dx: -12, anchor: "end", label: "4. calcola MS, chiavi, IV", short: "4. calcola", color: "#fcd34d" }]} />;

// ---- l'elenco accorciato ------------------------------------------------------------------------------------------------------------------
export function bargain(cut, check) {
  const got = cut ? SUITES.slice(2) : SUITES, pick = got[0], bob = hex(finished(S.MS, "client", TALE(SUITES, pick))), alice = hex(finished(S.MS, "client", TALE(got, pick)));
  return { got, pick, bob, alice, same: bob === alice, closed: check && bob !== alice, weak: pick === SUITES[2] };
}
function Menu() {
  const [cut, setCut] = useState(true), [check, setCheck] = useState(false), s = useStepper(3, { ms: 1100 }), t = s.t, d = bargain(cut, check), go = (fn) => (v) => { fn(v); s.restart(); };
  return (
    <>
      <Toggle label="Che cosa fa Trudy" value={cut} options={[[false, "Lascia passare l'elenco"], [true, "Cancella le prime due righe"]]} onChange={go(setCut)} />
      <Toggle label="Alla fine, l'HMAC di tutto l'handshake" value={check} options={[[false, "Non c'è"], [true, "C'è", "i passi 5 e 6"]]} onChange={go(setCheck)} />
      <Scene h={(w) => (w < 620 ? 620 : 400)} label={d.closed ? "I due racconti non coincidono: la connessione si chiude" : `Si usa ${d.pick}`}>
        {(w) => {
          const p = w < 620, F = p ? 218 : 236, W = p ? w - 84 : 224, A = p ? [w / 2 + 38, 62] : [124, 62], M = p ? [w / 2 + 38, 206] : [w / 2, 62], B = p ? [w / 2 + 38, 350] : [w - 124, 62], line = p ? null : [[96, F - 14], [w - 96, F - 14]], q = line && along(line, t < 1 ? ease(t) : 1 - ease(clamp(t - 1))), bad = d.weak && !d.closed, G = p ? 430 : 268;
          const sheet = ([x, y], head, color, rows, gone) => <g><Sheet x={x} y={y} w={W} h={88} head={head} color={color} lines={rows} size={13} />{gone && [0, 1].map((k) => <path key={k} d={`M${x - W / 2 + 6} ${y - 10 + k * 18}h${Math.min(W * 0.78, 172)}`} stroke={C.bad} strokeWidth={3} />)}</g>;
          return (
            <>
              {sheet(A, "Bob conosce", INK.bob, SUITES)}{t >= 0.45 && sheet(M, cut ? "Trudy cancella" : "Trudy legge", INK.trudy, SUITES, cut)}{t >= 0.95 && sheet(B, "Ad Alice arriva", INK.alice, d.got)}
              {!p && <><path d={`M0 ${F}H${w}`} stroke="#2b343f" strokeWidth={3} /><Cable points={line} w={6} color="#8b98a8" /><Tap x={w / 2 - 36} y={F - 14} />{t > 0 && t < 2 && <Letter x={q[0]} y={q[1]} w={28} color={t < 1 ? (cut && t > 0.5 ? C.bad : C.client) : C.server} />}</>}
              <Who id="bob" x={p ? 32 : 40} y={p ? 108 : F} h={p ? 80 : 96} name="" /><Who id="trudy" x={p ? 32 : w / 2 + 6} y={p ? 252 : F} h={p ? 80 : 92} name="" /><Who id="alice" x={p ? 32 : w - 40} y={p ? 396 : F} h={p ? 80 : 96} name="" />
              {t >= 1.9 && <g opacity={clamp((t - 1.9) * 5)}><rect x={p ? 6 : 8} y={G} width={p ? w - 12 : w / 2 - 22} height={p ? 76 : 116} rx={8} fill="#111923" stroke="#3a4552" /><Padlock x={p ? 40 : 60} y={G + (p ? 60 : 92)} h={d.weak ? (p ? 36 : 46) : p ? 50 : 72} color={d.weak ? C.bad : C.ok} open={bad} /><text x={p ? 82 : 116} y={G + (p ? 30 : 44)} fontSize={13} fill="#8b949e">Alice sceglie</text><text x={p ? 82 : 116} y={G + (p ? 50 : 66)} fontSize={15} fontWeight={700} fill={d.weak ? "#fca5a5" : "#86efac"}>{d.pick}</text>{!p && <text x={116} y={G + 90} fontSize={13} fill="#c9d1d9">{d.weak ? "2⁴⁰ chiavi: si provano tutte in fretta" : "2¹²⁸ chiavi: nessuno le prova tutte"}</text>}</g>}
              {t >= 2.9 && <g><rect x={p ? 6 : w / 2 + 14} y={p ? G + 88 : G} width={p ? w - 12 : w / 2 - 22} height={p ? 94 : 116} rx={8} fill="#111923" stroke={!check ? "#3a4552" : d.same ? C.ok : C.bad} strokeWidth={check ? 2 : 1} strokeDasharray={check ? undefined : "5 5"} />{check ? <>
                <text x={p ? 20 : w / 2 + 34} y={p ? G + 114 : G + 32} fontSize={13} fill={INK.bob} fontWeight={700}>racconto di Bob</text><text x={p ? 142 : w / 2 + 168} y={p ? G + 114 : G + 32} fontSize={14} fill="#e6edf3" fontWeight={600} style={mono}>{`${d.bob.slice(0, p ? 14 : 20)}…`}</text><text x={p ? 20 : w / 2 + 34} y={p ? G + 138 : G + 58} fontSize={13} fill={INK.alice} fontWeight={700}>racconto di Alice</text><text x={p ? 142 : w / 2 + 168} y={p ? G + 138 : G + 58} fontSize={14} fill="#e6edf3" fontWeight={600} style={mono}>{`${d.alice.slice(0, p ? 14 : 20)}…`}</text>
                {d.same ? <Check x={p ? 30 : w / 2 + 44} y={p ? G + 162 : G + 90} r={8} /> : <Cross x={p ? 30 : w / 2 + 44} y={p ? G + 161 : G + 89} r={7} />}<text x={p ? 50 : w / 2 + 64} y={p ? G + 167 : G + 95} fontSize={14} fontWeight={700} fill={d.same ? "#86efac" : "#fca5a5"}>{d.same ? "coincidono: si va avanti" : "non coincidono: si chiude"}</text></> : <text x={p ? w / 2 : w * 0.75 - 4} y={p ? G + 140 : G + 63} textAnchor="middle" fontSize={14} fill="#8b949e">nessuno confronta i due racconti</text>}</g>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={!cut ? (check ? "Nessuno ha toccato l'elenco, e i due HMAC sono uguali. Si parla con AES." : "Stavolta è andata bene, ma **per caso**: se Trudy avesse cancellato qualcosa, nessuno se ne sarebbe accorto.") : check ? "Alice ha scelto l'algoritmo debole, ma **non si arriva a usarlo**. Bob racconta di aver mandato tre righe, lei di averne ricevuta una." : "Alice crede che Bob conosca solo RC4. Lui si vede proporre RC4, che era nel suo elenco, e accetta. **Trudy ha scelto per loro.**"} /></p>
    </>
  );
}

// ---- la registrazione di ieri -------------------------------------------------------------------------------------------------------------------
const ZERO = Array(32).fill(0), PLAIN = session(CN, ZERO), DAY1 = session(CN, SN), DAY2 = session(CN, SN2);
export function replay(nonce) { const a = nonce ? DAY1 : PLAIN, b = nonce ? DAY2 : PLAIN, rec = pack({ enc: a.EB, mac: a.MB }, 1, 23, "N443 pezzi=01", some(51, 16)), o = open({ enc: b.EB, mac: b.MB }, 1, rec.raw); return { a: a.EB, b: b.EB, ok: o.ok, orders: 1 + (o.ok ? 1 : 0) }; }
const RP = { no: replay(false), si: replay(true) };
const YESTERDAY = {
  no: [
    "Lunedì Bob ordina un profumo. Tutto passa in TLS, e Trudy non ci capisce niente. Però **registra** ogni byte che lui manda.",
    "Alice riceve l'ordine, controlla l'HMAC, prepara **un pacco**.",
    "Martedì Bob è al lavoro. Trudy si presenta al suo posto e **preme play**: gli stessi messaggi, nello stesso ordine.",
    `Alice risponde come ieri. Stesso segreto, quindi stesse chiavi: \`E_B\` è di nuovo **${first(RP.no.b, 3)}**. Ogni record supera il controllo.`,
    "Per Alice è un cliente che ha fatto un secondo ordine uguale al primo. **Due pacchi, due addebiti.**",
  ],
  si: [
    "Lunedì Bob ordina un profumo. Stavolta Alice gli manda anche un suo **nonce**, che entra nel calcolo delle chiavi. Trudy registra.",
    "Alice riceve l'ordine, controlla l'HMAC, prepara **un pacco**.",
    "Martedì Trudy **preme play**: gli stessi messaggi, nello stesso ordine.",
    `Alice però risponde con un nonce **nuovo**. Dallo stesso segreto oggi escono altre chiavi: \`E_B\` ieri era ${first(RP.si.a, 3)}, oggi è **${first(RP.si.b, 3)}**.`,
    "Il primo record registrato non supera il controllo: era stato fatto con le chiavi di ieri. Alice chiude. **Un pacco solo.**",
  ],
};
const Page = ({ x, y, day, n, s = 58 }) => <g><rect x={x - s / 2 + 2} y={y + 3} width={s} height={s * 1.1} rx={5} fill="#000" opacity={0.4} /><rect x={x - s / 2} y={y} width={s} height={s * 1.1} rx={5} fill="#f6f8fa" stroke="#59636f" /><path d={`M${x - s / 2} ${y + 20}v-15q0 -5 5 -5h${s - 10}q5 0 5 5v15z`} fill="#b3261e" /><text x={x} y={y + 14.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">{day}</text><text x={x} y={y + s * 0.92} textAnchor="middle" fontSize={26} fontWeight={700} fill="#1b2430">{n}</text></g>;
const Reel = ({ x, y, w = 96, turn = 0, rec, play }) => { const h = w * 0.62; return <g><Shadow x={x} y={y} w={w * 1.1} /><rect x={x - w / 2} y={y - h} width={w} height={h} rx={5} fill="url(#k-steel)" stroke="#0b0f16" />{[-0.22, 0.22].map((f) => <g key={f} transform={`rotate(${turn} ${x + w * f} ${y - h * 0.6})`}><circle cx={x + w * f} cy={y - h * 0.6} r={w * 0.17} fill="#5b3a1e" stroke="#0b0f16" /><circle cx={x + w * f} cy={y - h * 0.6} r={w * 0.07} fill="#c3cbd5" />{[0, 120, 240].map((g) => <path key={g} d={`M${x + w * f} ${y - h * 0.6}v${-w * 0.15}`} transform={`rotate(${g} ${x + w * f} ${y - h * 0.6})`} stroke="#c3cbd5" strokeWidth={2} />)}</g>)}<circle cx={x - w * 0.3} cy={y - h * 0.14} r={4} fill={rec ? C.bad : "#3a1518"} /><path d={`M${x + w * 0.26} ${y - h * 0.2}l7 4l-7 4z`} fill={play ? C.ok : "#1f3d2c"} /></g>; };
const Pack = ({ x, y, s = 58 }) => <g><rect x={x - s / 2 + 2} y={y - s * 0.72 + 3} width={s} height={s * 0.72} fill="#000" opacity={0.4} /><rect x={x - s / 2} y={y - s * 0.72} width={s} height={s * 0.72} rx={2} fill="url(#t-kraft)" stroke="#6f5330" /><rect x={x - s * 0.07} y={y - s * 0.72} width={s * 0.14} height={s * 0.72} fill="url(#t-tape)" opacity={0.75} /><rect x={x - s * 0.44} y={y - s * 0.38} width={s * 0.34} height={s * 0.24} fill="#f6f8fa" /><path d={`M${x - s * 0.4} ${y - s * 0.3}h${s * 0.24}M${x - s * 0.4} ${y - s * 0.22}h${s * 0.16}`} stroke="#59636f" /></g>;
const TRAIN = ["elenco", "PMS", "HMAC", "ordine"];
function Yesterday() {
  const [how, setHow] = useState("no"), n = how === "si", r = RP[how];
  return (
    <>
      <Toggle label="Alice manda un nonce" value={how} options={[["no", "No"], ["si", "Sì, nuovo ogni volta"]]} onChange={setHow} />
      <Story key={how} frames={YESTERDAY[how]} ms={1700}>
        {(t) => (
          <Scene h={(w) => (w < 620 ? 500 : 372)} label={t > 3.9 ? `Alla fine i pacchi sono ${r.orders}` : "Trudy registra una sessione e la rimanda il giorno dopo"}>
            {(w) => {
              const p = w < 620, tue = t > 1.02, y = p ? 190 : 208, x0 = p ? 56 : 176, x1 = p ? w - 128 : w - 244, go = tue ? clamp((t - 1.05) / 0.95) : 1, mx = p ? w * 0.4 : w * 0.46, sx = p ? w - 60 : w - 128, wire = [[x0, y - 18], [x1, y - 18]], count = t >= 3.9 ? r.orders : t >= 0.9 ? 1 : 0, ky = p ? 396 : 288;
              return (
                <>
                  <path d={`M0 ${y}H${w}`} stroke="#2b343f" strokeWidth={3} /><Page x={p ? 38 : 44} y={10} day={tue ? "mar" : "lun"} n={tue ? 15 : 14} s={p ? 52 : 58} />
                  <Cable points={wire} w={6} color="#8b98a8" />
                  {!tue ? <><Who id="bob" x={p ? 26 : 60} y={y} h={p ? 76 : 96} name="" />{!p && <Laptop x={134} y={y} w={84} color={INK.bob}>{(a, b) => <rect width={a} height={b} fill="#10233b" />}</Laptop>}<Tap x={mx} y={y - 18} /><path d={`M${mx} ${y - 8}V${p ? 262 : 262}H${mx + 20}`} fill="none" stroke={C.bad} strokeWidth={2} /></> : <><Who id="trudy" x={p ? 26 : 60} y={y} h={p ? 76 : 92} name="" armR={60} /><Bubble x={p ? 36 : 72} y={y - (p ? 74 : 92)} lines="sono Bob" gap={2} /></>}
                  {!tue ? <><Who id="trudy" x={mx + (p ? 116 : 128)} y={p ? 312 : 334} h={p ? 74 : 84} name="" /><Reel x={mx + (p ? 52 : 58)} y={p ? 312 : 326} w={p ? 74 : 92} turn={-t * 260} rec /></> : !p && <Reel x={140} y={y} w={78} turn={t * 260} play />}
                  {TRAIN.map((name, k) => { const lag = tue ? go * 1.6 - k * 0.2 : 0.92 - k * 0.24 + t * 1.2, f = clamp(lag), q = along(wire, tue ? ease(f) : f); return (tue ? lag > 0 && t < 2.6 : lag < 1) && <g key={name}><Letter x={q[0]} y={q[1]} w={p ? 18 : 26} color="#8b98a8" />{!p && f > 0.06 && f < 0.99 && <Label x={q[0]} y={q[1] - 18} color="#8b949e">{name}</Label>}</g>; })}
                  <Shop x={sx} y={y} w={p ? 92 : 136} sign="Alice" /><Who id="alice" x={p ? w - 122 : w - 214} y={y} h={p ? 66 : 84} name="" />
                  {n && !p && (t < 1.02 || t > 2.6) && <g><Bubble x={w - 222} y={y - 88} side={-1} gap={0} lines={`nonce ${first(t < 1.02 ? SN : SN2, 3)}`} /></g>}
                  <Label x={p ? 8 : w - 196} y={p ? 336 : 250} anchor="start" bold color="#c9d1d9">per Bob, pronti da spedire</Label><path d={p ? `M8 402h140` : `M${w - 200} 334h192`} stroke="#744a22" strokeWidth={7} />{Array.from({ length: count }, (_, k) => <Pack key={k} x={(p ? 40 : w - 160) + k * 68} y={p ? 398 : 330} />)}
                  {t > 2.6 && <g opacity={clamp((t - 2.6) * 3)}>{[["E_B di lunedì", r.a], ["E_B di martedì", r.b]].map(([name, k], i) => { const X = p ? 74 + i * 172 : 78 + i * 180; return <g key={name}><KeyArt x={X} y={p ? 440 : ky} w={p ? 74 : 88} color={INK.bob} seed={k.reduce((a, b) => (a * 31 + b) % 9973, 7)} /><Label x={X} y={(p ? 440 : ky) + 28} color="#c9d1d9">{name}</Label><Label x={X} y={(p ? 440 : ky) + 46} mono color={i && n ? "#fca5a5" : "#93c5fd"}>{first(k, 3)}</Label></g>; })}<Label x={p ? 160 : 168} y={(p ? 440 : ky) + 5} bold size={18} color={n ? "#fca5a5" : "#fcd34d"}>{n ? "≠" : "="}</Label></g>}
                  {t > 3.6 && !p && <g><rect x={412} y={262} width={w - 640} height={52} rx={8} fill="#0f151d" stroke={r.ok ? C.bad : C.ok} strokeWidth={2} /><text x={412 + (w - 640) / 2} y={284} textAnchor="middle" fontSize={14} fontWeight={700} fill={r.ok ? "#fca5a5" : "#86efac"}>{r.ok ? "l'HMAC torna:" : "l'HMAC non torna:"}</text><text x={412 + (w - 640) / 2} y={303} textAnchor="middle" fontSize={14} fill="#c9d1d9">{r.ok ? "Trudy ce l'ha fatta" : "Alice chiude"}</text></g>}
                </>
              );
            }}
          </Scene>
        )}
      </Story>
    </>
  );
}

// ---- la fine falsificata ------------------------------------------------------------------------------------------------------------------------------
const SPEECH = ["1 × N443", "via dei Portici 8", "anzi no: annulla tutto"];
export const hang = (k, closing) => { const whole = k === SPEECH.length; return { read: SPEECH.slice(0, k), whole, warned: !whole && closing, ships: !whole && !closing && k === 2 }; };
function Cut() {
  const [k, setK] = useState(2), [closing, setClosing] = useState(false), s = useStepper(2, { ms: 1500 }), t = s.t, d = hang(k, closing), go = (fn) => (v) => { fn(v); s.restart(); };
  return (
    <>
      <Toggle label="Per chiudere" value={closing} options={[[false, "Basta il FIN di TCP"], [true, "Ci vuole un record di chiusura"]]} onChange={go(setClosing)} />
      <Slider label="Trudy taglia" value={k} show={["", "dopo il primo", "dopo il secondo", "mai"][k]} min={1} max={3} onChange={go(setK)} />
      <Scene h={(w) => (w < 620 ? 572 : 372)} label={d.ships ? "Alice spedisce un ordine che Bob aveva annullato" : d.warned ? "Alice si accorge che manca la fine" : "Alice ha letto tutto"}>
        {(w) => {
          const p = w < 620, y = p ? 246 : 206, line = [[p ? 112 : 176, y - 18], [p ? w - 96 : w - 168, y - 18]], cx = lerp(line[0][0], line[1][0], 0.5), items = [...SPEECH, ...(closing ? ["fine"] : [])], sent = clamp(t), snip = !d.whole && t > 0.95, Lx = p ? w / 2 : 126, words = d.ships ? ["Un profumo, in via dei Portici 8.", "Bob l'aveva annullato."] : d.warned ? ["È arrivato un FIN, ma nessun", "record di chiusura. Scarto tutto."] : d.whole ? ["Annulla tutto. Va bene,", "non spedisco niente."] : ["Un profumo. L'indirizzo non c'è:", "sarà un cliente distratto."];
          return (
            <>
              <Label x={8} y={20} anchor="start" color="#8b949e">Bob scrive, un record per riga</Label>
              {items.map((q, i) => { const lost = i >= k && !d.whole, X = p ? w / 2 : 8 + ((w - 16) / 4) * (i + 0.5), Y = p ? 44 + i * 30 : 52, W = p ? w - 16 : (w - 16) / 4 - 10; return <g key={q} opacity={lost && t > 1 ? 0.45 : 1}><rect x={X - W / 2} y={Y - 13} width={W} height={p ? 27 : 32} rx={4} fill={q === "fine" ? "#1b3f2f" : "url(#k-paper)"} stroke={q === "fine" ? C.ok : "#59636f"} strokeWidth={q === "fine" ? 2 : 1} /><text x={X} y={Y + (p ? 5 : 8)} textAnchor="middle" fontSize={13} fontWeight={700} fill={q === "fine" ? "#86efac" : "#1b2430"} style={mono}>{q === "fine" ? "record di chiusura" : q}</text>{lost && t > 1 && <path d={`M${X - W / 2 + 8} ${Y + 2}h${W - 16}`} stroke={C.bad} strokeWidth={2.5} />}</g>; })}
              <path d={`M0 ${y}H${w}`} stroke="#2b343f" strokeWidth={3} /><Cable points={snip ? [line[0], [cx - 10, y - 18]] : line} w={6} color="#8b98a8" />{snip && <Cable points={[[cx + 16, y - 18], line[1]]} w={6} color="#59636f" />}
              <Who id="bob" x={p ? 26 : 46} y={y} h={p ? 74 : 96} name="" /><Laptop x={p ? 80 : 122} y={y} w={p ? 62 : 100} color={INK.bob}>{(a, b) => <rect width={a} height={b} fill="#10233b" />}</Laptop><Shop x={p ? w - 56 : w - 92} y={y} w={p ? 92 : 140} sign="Alice" />
              {items.slice(0, d.whole ? items.length : k).map((q, i) => { const f = clamp(sent * 1.7 - i * 0.22), z = along(line, ease(f)); return f > 0 && f < 1 && <Letter key={i} x={z[0]} y={z[1]} w={p ? 20 : 28} color={q === "fine" ? C.ok : "#8b98a8"} />; })}
              <Who id="trudy" x={cx + (p ? 36 : 0)} y={y + (p ? 0 : 96)} h={p ? 72 : 84} name="" />{snip && <g transform={`translate(${cx + 3} ${y - 18})`}><path d="M-13 -20L4 6M13 -20L-4 6" stroke="#dfe5ec" strokeWidth={4} strokeLinecap="round" /><circle cx={-7} cy={13} r={6} fill="none" stroke={C.bad} strokeWidth={4} /><circle cx={7} cy={13} r={6} fill="none" stroke={C.bad} strokeWidth={4} /></g>}
              {snip && t < 2 && (() => { const z = along([[cx + 16, y - 18], line[1]], ease(clamp((t - 1) * 1.3))); return <g><rect x={z[0] - 18} y={z[1] - 12} width={36} height={24} rx={4} fill="#4a1518" stroke={C.bad} strokeWidth={2} /><text x={z[0]} y={z[1] + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fecaca">FIN</text></g>; })()}
              <Who id="alice" x={p ? 32 : w - 330} y={p ? 492 : 344} h={p ? 88 : 98} name="" />
              {t >= 0.9 && <Sheet x={p ? w / 2 + 30 : Lx} y={p ? 342 : 296} w={p ? w - 84 : 236} h={88} head="Alice ha letto" color={INK.alice} lines={d.read} opacity={1} />}
              {t >= 1.8 && <g><rect x={p ? 66 : w - 286} y={p ? 412 : 256} width={p ? w - 74 : 278} height={78} rx={9} fill="#0f151d" stroke={d.ships || (!d.warned && !d.whole) ? C.bad : C.ok} strokeWidth={2} />{words.map((r, i) => <text key={i} x={p ? 80 : w - 270} y={(p ? 444 : 288) + i * 22} fontSize={p ? 13 : 14} fontWeight={i ? 400 : 700} fill={i ? "#c9d1d9" : d.ships || (!d.warned && !d.whole) ? "#fca5a5" : "#86efac"}>{r}</text>)}</g>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={d.whole ? "Trudy non fa niente, e Alice riceve tutto. In questo caso i due modi di chiudere funzionano uguale." : d.warned ? "Il FIN dice che TCP ha finito. Il record di chiusura direbbe che **ha finito Bob**. Trudy sa scrivere il primo, non il secondo." : d.ships ? "Ogni record arrivato è autentico. **Mancava l'ultimo**, e niente lo diceva." : "Alice non ha modo di distinguere un cliente distratto da un attacco."} /></p>
    </>
  );
}

// ---- TLS 1.3: quanti viaggi ---------------------------------------------------------------------------------------------------------------------------------
const G = "#8b98a8", U = "#a78bfa", H = C.ok;
export const TRIPS = {
  v12: { name: "TLS 1.2", rtt: 4, rows: [["b", "TCP", G], ["a", "TCP", G], ["b", "elenco, nonce", U], ["a", "certificato, nonce", U], ["b", "PMS cifrato, HMAC", U], ["a", "HMAC", U], ["b", "richiesta", H], ["a", "pagina", H]] },
  v13: { name: "TLS 1.3", rtt: 3, rows: [["b", "TCP", G], ["a", "TCP", G], ["b", "elenco, metà DH", U], ["a", "metà DH, certificato, HMAC", U], ["b", "HMAC e richiesta", H], ["a", "pagina", H]] },
  v0: { name: "TLS 1.3, di ritorno", rtt: 2, rows: [["b", "TCP", G], ["a", "TCP", G], ["b", "elenco e richiesta", H], ["a", "metà DH, HMAC, pagina", H]] },
};
function Journeys() {
  const [rtt, setRtt] = useState(100), [other, setOther] = useState("v13"), s = useStepper(4, { ms: 900 }), t = s.t, pair = [TRIPS.v12, TRIPS[other]];
  return (
    <>
      <Toggle label="A destra" value={other} options={[["v13", "TLS 1.3", "prima visita"], ["v0", "TLS 1.3, 0-RTT", "chi è già stato qui"]]} onChange={(v) => { setOther(v); s.restart(); }} />
      <Slider label="Un viaggio di andata e ritorno" value={rtt} show={`${rtt} ms`} min={10} max={300} step={10} onChange={setRtt} />
      <Scene h={(w) => (w < 620 ? 470 : 456)} label={`TLS 1.2: ${4 * rtt} millisecondi. ${pair[1].name}: ${pair[1].rtt * rtt}`}>
        {(w) => {
          const p = w < 620, half = w / 2, top = 84, px = 82;
          return pair.map((v, q) => { const a = q * half + (p ? 20 : 62), b = (q + 1) * half - (p ? 20 : 62), Y = (r) => top + r * px, end = Math.min(t, v.rtt); return (
            <g key={q}>
              {q === 1 && <path d={`M${half} 10V${top + 4 * px + 34}`} stroke="#2b343f" strokeDasharray="3 6" />}
              <Label x={(a + b) / 2} y={22} bold size={15} color="#e6edf3">{p && q ? (other === "v13" ? "TLS 1.3" : "TLS 1.3, 0-RTT") : v.name}</Label><Who id="bob" x={a} y={top - 10} h={p ? 46 : 54} /><Who id="alice" x={b} y={top - 10} h={p ? 46 : 54} />
              {[a, b].map((x, k) => <path key={k} d={`M${x} ${top - 4}V${top + 4 * px + 6}`} stroke={k ? INK.alice : INK.bob} strokeOpacity={0.35} strokeWidth={2} />)}
              {v.rows.map(([from, name, color], k) => { const y0 = k / 2, f = clamp((t - y0) * 2), x0 = from === "b" ? a : b, x1 = from === "b" ? b : a, X = lerp(x0, x1, f), yy = lerp(Y(y0), Y(y0 + 0.5), f); return f > 0 && <g key={k}><path d={`M${x0} ${Y(y0)}L${X} ${yy}`} stroke={color} strokeWidth={2.6} />{f < 1 ? <Letter x={X} y={yy} w={20} color={color} /> : <path d="M0 0l-11 -5v10z" fill={color} transform={`translate(${x1} ${Y(y0 + 0.5)}) rotate(${(Math.atan2(px / 2, x1 - x0) * 180) / Math.PI})`} />}<Label x={(a + b) / 2} y={(Y(y0) + Y(y0 + 0.5)) / 2 - (p ? 11 : 12)} color="#e2e8f0">{p ? { "certificato, nonce": "certificato", "PMS cifrato, HMAC": "PMS, HMAC", "elenco, metà DH": "elenco, DH", "metà DH, certificato, HMAC": "DH, certificato", "HMAC e richiesta": "HMAC, richiesta", "elenco e richiesta": "elenco, richiesta", "metà DH, HMAC, pagina": "DH, pagina" }[name] || name : name}</Label></g>; })}
              {t >= v.rtt && <g><path d={`M${a - 8} ${Y(v.rtt)}H${b + 8}`} stroke={H} strokeWidth={2} strokeDasharray="4 4" /><Label x={(a + b) / 2} y={Y(v.rtt) + 22} bold size={16} color="#86efac">{`${num(v.rtt * rtt)} ms`}</Label></g>}
              {t < v.rtt && <Label x={(a + b) / 2} y={Y(end) + 26} color="#8b949e">{`${num(end * rtt)} ms`}</Label>}
            </g>
          ); });
        }}
      </Scene>
      <Stepper s={s} />
    </>
  );
}

// ---- la cantina di Trudy -----------------------------------------------------------------------------------------------------------------------------------------
export const opens = (how, what) => what !== "niente" && (how === "rsa" || (how === "dh" && what === "quanto"));
const Cassette = ({ x, y, w, h, openNow, k }) => <g><rect x={x + 1.5} y={y + 2} width={w} height={h} rx={3} fill="#000" opacity={0.4} /><rect x={x} y={y} width={w} height={h} rx={3} fill={openNow ? "#5b1c20" : "#232c37"} stroke={openNow ? C.bad : "#59636f"} strokeWidth={1.4} />{openNow ? <><rect x={x + w * 0.1} y={y + h * 0.16} width={w * 0.8} height={h * 0.66} rx={2} fill="#f6f8fa" /><path d={`M${x + w * 0.18} ${y + h * 0.34}h${w * 0.6}M${x + w * 0.18} ${y + h * 0.5}h${w * 0.46}M${x + w * 0.18} ${y + h * 0.66}h${w * 0.54}`} stroke="#b91c1c" strokeWidth={2} /></> : <><circle cx={x + w * 0.31} cy={y + h * 0.42} r={h * 0.15} fill="#5b3a1e" stroke="#0b0f16" /><circle cx={x + w * 0.69} cy={y + h * 0.42} r={h * 0.15} fill="#5b3a1e" stroke="#0b0f16" /><rect x={x + w * 0.16} y={y + h * 0.7} width={w * 0.68} height={h * 0.16} fill="#c9d1d9" opacity={0.7} /></>}</g>;
// Un computer quantistico come si vede nelle foto: piatti dorati appesi uno sotto l'altro, e in fondo il processore, vicino allo zero assoluto
const Chandelier = ({ x, y, h = 190 }) => { const P = [[0, 1], [0.24, 0.86], [0.47, 0.72], [0.68, 0.56], [0.85, 0.4]], w = h * 0.52; return <g><Glow x={x} y={y + h * 0.5} r={h * 0.62} color={C.cache} opacity={0.5} /><path d={`M${x} ${y - 14}v16`} stroke="#8b98a8" strokeWidth={5} />{P.slice(0, -1).map(([a, k], i) => [-0.4, -0.2, 0, 0.2, 0.4].map((q) => <path key={`${i}${q}`} d={`M${x + q * w * P[i + 1][1]} ${y + a * h + 5}V${y + P[i + 1][0] * h}`} stroke={q ? "#c98a2b" : "#e9c46a"} strokeWidth={q ? 2 : 4} />))}{P.map(([a, k], i) => <g key={i}><ellipse cx={x} cy={y + a * h + 5} rx={(w * k) / 2} ry={h * 0.03} fill="#8a6120" /><ellipse cx={x} cy={y + a * h} rx={(w * k) / 2} ry={h * 0.03} fill="url(#q-brass)" stroke="#5e4212" /></g>)}<rect x={x - w * 0.09} y={y + h * 0.88} width={w * 0.18} height={h * 0.14} rx={2} fill="#c3cbd5" stroke="#5e4212" /><Led x={x} y={y + h * 0.95} color={C.client} r={2.4} blink={1} /></g>; };
function Cellar() {
  const [how, setHow] = useState("rsa"), [what, setWhat] = useState("chiave"), all = opens(how, what), N = 24;
  const told = { niente: "Trudy ha registrato tutto, e non legge niente. **Per ora**: conserva i nastri e aspetta.", chiave: how === "rsa" ? "Con `K_A−` apre il PMS di ogni sessione passata, e da lì ricava tutte le chiavi. **Anni di traffico in un pomeriggio.**" : "La chiave rubata serve solo a **firmare**. I segreti delle sessioni passate venivano da numeri buttati via subito. I nastri restano chiusi, ma da oggi Trudy può **fingersi Alice**.", quanto: how === "rsa" ? "Fattorizza il numero n del certificato, trova `K_A−`, e siamo al caso di prima." : how === "dh" ? "Dalle due metà passate sul cavo ricava il segreto di ogni sessione. Per questo si dice «**registra oggi, apri domani**», ed è il motivo per cui si cambia adesso." : "Romperebbe il Diffie-Hellman, ma non ML-KEM, e servono **tutti e due** i segreti. I nastri restano chiusi." }[what];
  return (
    <>
      <Toggle label="Come si sono scambiati il segreto" value={how} options={[["rsa", "PMS cifrato con RSA", "quello del libro"], ["dh", "Diffie-Hellman", "TLS 1.3"], ["pq", "Diffie-Hellman e ML-KEM", "TLS 1.3, oggi"]]} onChange={setHow} />
      <Toggle label="Fra qualche anno" value={what} options={[["niente", "Non succede niente"], ["chiave", "Rubano la chiave di Alice"], ["quanto", "C'è un computer quantistico"]]} onChange={setWhat} />
      <Scene h={(w) => (w < 620 ? 522 : 340)} label={all ? "Tutte le registrazioni si aprono" : "Le registrazioni restano chiuse"}>
        {(w) => {
          const p = w < 620, per = p ? 6 : 8, rows = N / per, sw = p ? w - 16 : w * 0.6, sx = 8, cw = (sw - 16) / per, rh = p ? 62 : 86, top = 34, F = p ? 494 : 316;
          return (
            <>
              <Label x={sx + 4} y={20} anchor="start" color="#8b949e">Il traffico di Alice, registrato e messo in cantina</Label>
              <rect x={sx} y={top - 6} width={sw} height={rows * rh + 10} rx={3} fill="#17110b" stroke="#4a2f17" strokeWidth={6} />
              {Array.from({ length: rows }, (_, r) => <rect key={r} x={sx} y={top + (r + 1) * rh - 8} width={sw} height={9} fill="url(#t-wood)" stroke="#4a2f17" />)}
              {Array.from({ length: N }, (_, k) => <Cassette key={k} k={k} x={sx + 8 + (k % per) * cw + 4} y={top + Math.floor(k / per) * rh + (p ? 10 : 18)} w={cw - 8} h={rh - (p ? 20 : 28)} openNow={all} />)}
              <path d={`M0 ${F}H${w}`} stroke="#2b343f" strokeWidth={3} /><Who id="trudy" x={p ? 40 : sx + sw + 46} y={F} h={p ? 96 : 108} name="" armL={all ? 120 : 16} armR={all ? 120 : 16} />
              {what === "chiave" && <g><Glow x={p ? w * 0.62 : w - 110} y={p ? 420 : 210} r={74} color={C.cache} opacity={0.6} /><KeyArt x={p ? w * 0.62 : w - 110} y={p ? 420 : 210} w={p ? 116 : 136} kind="priv" color={INK.alice} seed={5} rot={-28} /><Label x={p ? w * 0.62 : w - 110} y={p ? 480 : 290} color="#fcd34d" bold>K_A−, la chiave privata</Label></g>}
              {what === "quanto" && <Chandelier x={p ? w * 0.68 : w - 110} y={p ? 312 : 66} h={p ? 158 : 226} />}
              {what === "niente" && <Bubble x={p ? 52 : sx + sw + 58} y={F - (p ? 98 : 112)} lines="prima o poi…" gap={2} />}
            </>
          );
        }}
      </Scene>
      <p className="now"><Inline text={told} /></p>
      <Stats items={[[all ? "24 su 24" : "0 su 24", "registrazioni che si aprono", all ? C.bad : C.ok]]} />
    </>
  );
}

const P = "8.6 TLS", R9846 = "https://www.rfc-editor.org/rfc/rfc9846.html", PQ = "https://technologychecker.io/blog/post-quantum-encryption-statistics", PQ25 = "https://blog.cloudflare.com/pq-2025", CH3 = "https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH";
export const scenes = { vero: () => <><Defs8 /><Real /></>, ribasso: () => <><Defs8 /><Menu /></>, ieri: () => <><Defs8 /><Yesterday /></>, tagliato: () => <><Defs8 /><Cut /></>, viaggi: () => <><Defs8 /><Journeys /></>, cantina: () => <><Defs8 /><Cellar /></> };
export const checks = [
  { name: "Alice ritrova il PMS, e le chiavi escono uguali dalle due parti", got: () => { const a = session(CN, SN, openedPms()); return [hex(openedPms()) === hex(PMS), hex(a.MS) === hex(S.MS), hex(a.EB) === hex(S.EB)]; }, want: [true, true, true] },
  { name: "chiavi e vettori: 16, 32, 16, 32, 16, 16 byte", got: () => [S.EB, S.MB, S.EA, S.MA, S.IVB, S.IVA].map((x) => x.length), want: [16, 32, 16, 32, 16, 16] },
  { name: "elenco intatto: si sceglie il più forte, e i racconti coincidono", got: () => { const d = bargain(false, true); return [d.pick, d.same, d.closed]; }, want: [SUITES[0], true, false] },
  { name: "elenco accorciato: senza controllo si usa il debole, con il controllo si chiude", got: () => [bargain(true, false), bargain(true, true)].map((d) => [d.pick, d.same, d.closed]), want: [[SUITES[2], false, false], [SUITES[2], false, true]] },
  { name: "la registrazione di ieri: senza nonce un secondo ordine, con il nonce no", got: () => [replay(false).orders, replay(true).orders], want: [2, 1] },
  { name: "senza nonce le chiavi dei due giorni sono uguali, con il nonce no", got: () => [RP.no, RP.si].map((r) => hex(r.a) === hex(r.b)), want: [true, false] },
  { name: "troncamento: si spedisce solo se basta il FIN", got: () => [hang(2, false).ships, hang(2, true).ships, hang(3, false).ships], want: [true, false, false] },
  { name: "viaggi: ogni riga vale mezzo RTT, 4 contro 3 contro 2", got: () => Object.values(TRIPS).map((v) => [v.rtt, v.rows.length / 2]), want: [[4, 4], [3, 3], [2, 2]] },
  { name: "cantina: chi apre che cosa", got: () => ["rsa", "dh", "pq"].map((h) => ["niente", "chiave", "quanto"].map((q) => opens(h, q))), want: [[false, true, true], [false, false, true], [false, false, false]] },
];
export const lessons = [
  {
    id: "8.6.2", n: "8.6.2", part: P, title: "TLS vero: i sei passi", subtitle: "Algoritmi a scelta, due nonce, un controllo finale", pages: "31–32",
    open: `Il quasi-TLS ti ha dato lo scheletro. A TLS vero mancano tre cose: la possibilità di **scegliere gli algoritmi**, due numeri usa e getta, e un controllo finale che nessuno abbia toccato la stretta di mano. Nessuna delle tre è un vezzo. Ognuna chiude una porta che Trudy avrebbe trovato aperta, e adesso vediamo quale.`,
    blocks: [
      { type: "text", ref: "8.6.2", title: "Niente di fisso", body: `TLS non impone un certo algoritmo simmetrico, né un certo algoritmo a chiave pubblica. Lascia che Alice e Bob **si mettano d'accordo** all'inizio di ogni sessione. È anche il motivo per cui è sopravvissuto a tutto quello che nel frattempo si è rotto: si toglie un algoritmo dall'elenco, e il protocollo resta in piedi.` },
      { type: "text", ref: "8.6.2+1", title: "La stretta di mano, per intero", body: `1. Il client manda l'elenco degli algoritmi che conosce, e un **nonce**.
2. Dall'elenco il server sceglie un algoritmo simmetrico (per esempio AES), uno a chiave pubblica (per esempio RSA, con una certa lunghezza di chiave) e uno per l'HMAC. Rimanda la scelta, il certificato e un **suo** nonce.
3. Il client verifica il certificato, ne estrae la chiave pubblica, inventa un **Pre-Master Secret** (**PMS**), lo cifra con quella chiave e lo manda.
4. Client e server, ognuno per conto proprio e con la stessa funzione, calcolano il **Master Secret** dal PMS e dai due nonce. Lo tagliano in due chiavi per cifrare e due per gli HMAC. Se il cifrario lavora in [CBC](#8.2.1i), come AES e 3DES possono fare, ne ricavano anche due vettori iniziali, uno per direzione. Da qui in poi tutto è cifrato e autenticato.
5. Il client manda l'HMAC di **tutti** i messaggi dell'handshake.
6. Il server fa lo stesso.` },
      { type: "scene", id: "vero", title: "Sei passi, sotto gli occhi di Trudy", intro: "I numeri dei passi sono quelli del libro.", caption: "I testi dei messaggi sono semplificati. I conti no: RSA, chiavi e HMAC sono quelli di TLS 1.2, e con le stesse funzioni abbiamo aperto una connessione fatta da OpenSSL." },
      { type: "text", title: "Perché i passi 5 e 6", body: `Proteggono la stretta di mano da chi la manomette. Al passo 1 l'elenco viaggia **in chiaro**, perché algoritmi e chiavi non sono ancora stati decisi. Di solito contiene algoritmi forti e, per farsi capire dai computer vecchi, qualcuno debole. Trudy può **cancellare quelli forti**. Alice crederà che Bob conosca solo gli altri.

Per questo al passo 5 Bob manda l'HMAC di tutto quello che ha spedito e ricevuto, messo in fila. Alice lo confronta con quello che ha ricevuto e spedito lei, e se i due racconti non coincidono chiude. Al passo 6 tocca a Bob fare lo stesso controllo.` },
      { type: "scene", id: "ribasso", title: "L'elenco accorciato", intro: "Guarda come finisce senza il controllo. Poi aggiungilo.", caption: "È un attacco vero, e si chiama *downgrade*, al ribasso." },
      { type: "check", id: "c-handshake", q: "L'elenco degli algoritmi si controlla solo alla fine. Perché non cifrarlo e basta?", answer: 1, options: [
        ["Perché cifrare un elenco così corto non serve", "La lunghezza non c'entra. Un elenco corto si può manomettere come uno lungo."],
        ["Perché non c'è ancora una chiave con cui farlo", "È proprio quello che si sta decidendo. Si può solo tornare indietro a controllare, appena la chiave c'è."],
        ["Perché Alice deve poterlo leggere", "Lo leggerebbe anche cifrato, se avesse la chiave. Il problema è che nessuno dei due ce l'ha."]] },
      { type: "work", body: "Lo puoi vedere dal vivo: `openssl s_client -connect example.com:443 -tls1_2` stampa il certificato, l'algoritmo scelto e il Master Secret. Quell'algoritmo ha un nome lungo, la *cipher suite*, che elenca tutti i pezzi. Sul tuo server non scrivere l'elenco a mano: prendilo dal generatore di Mozilla, `ssl-config.mozilla.org`, e aggiornalo ogni tanto." },
    ],
    recap: ["Gli algoritmi si decidono a ogni sessione: il client propone, il server sceglie.", "Le chiavi nascono dal Pre-Master Secret e dai due nonce, uno per parte.", "L'HMAC di tutto l'handshake smaschera chi ha ritoccato l'elenco."],
    words: [["Pre-Master Secret (PMS)", "Il segreto inventato dal client. Con i due nonce produce il Master Secret."], ["Cipher suite", "L'insieme di algoritmi scelto per una sessione."], ["Attacco al ribasso (downgrade)", "Costringere due parti a usare un algoritmo più debole di quelli che conoscono."]],
  },
  {
    id: "8.6.2b", n: "8.6.2", part: P, title: "La registrazione di ieri", subtitle: "A che cosa servono davvero i due nonce", pages: "32",
    open: `Ai passi 1 e 2 sono comparsi due numeri casuali, senza molte spiegazioni. Eppure i numeri di sequenza impediscono già a Trudy di ripetere un record: non bastano? Per **un record** sì. Ma lei può pensare più in grande, e ripetere l'intera conversazione, dalla prima parola all'ultima.`,
    blocks: [
      { type: "text", ref: "8.6.2+1", title: "L'attacco del giorno dopo", body: `Trudy registra tutti i messaggi fra Alice e Bob. Il giorno dopo si presenta come se fosse lui, e manda ad Alice **la stessa identica sequenza**. Si chiama **connection replay attack**.

Se Alice non usa nonce, risponde con gli stessi messaggi del giorno prima, e non si insospettisce: ogni messaggio che riceve supera il controllo di integrità. Se Alice è un negozio, crede che Bob stia facendo un **secondo ordine**, uguale al primo.` },
      { type: "scene", id: "ieri", title: "Un ordine di troppo", intro: "Prima senza il nonce di Alice, poi con.", caption: "Le chiavi dei due giorni sono calcolate davvero, dallo stesso PMS." },
      { type: "text", title: "Ognuno il suo mestiere", body: `Con un nonce diverso a ogni connessione TCP, le chiavi dei due giorni sono diverse. I record registrati da Trudy **non superano il controllo**, e l'ordine falso non parte.

| Arma | Contro che cosa |
| Numeri di sequenza | chi ripete un pacchetto **dentro** una sessione in corso |
| Nonce | chi ripete una connessione **intera** |

È l'idea del [registratore](#8.4): la domanda cambia ogni volta, e la risposta di ieri non vale più.` },
      { type: "check", id: "c-doppio", q: "Bob, sul sito vero, fa doppio clic su «Compra», e partono due richieste uguali. TLS ne scarta una?", answer: 2, options: [
        ["Sì, grazie ai numeri di sequenza", "I due record hanno numeri diversi, uno dopo l'altro, e sono tutti e due giusti."],
        ["Sì, grazie ai nonce", "I nonce distinguono una connessione dall'altra. Qui la connessione è una sola."],
        ["No: per TLS sono due messaggi autentici", "E lo sono davvero, li ha mandati Bob. Capire che è un doppione tocca all'applicazione."]] },
      { type: "work", body: "TLS ti difende da Trudy, non da Bob. Doppi clic, tentativi ripetuti dal client, webhook consegnati due volte sono copie **legittime**, e ci devi pensare tu. Si usa un altro numero usa e getta, la **chiave di idempotenza** (`Idempotency-Key`): il client la crea una volta per ordine, il server la salva insieme al risultato, e alla seconda richiesta uguale restituisce quello senza rifare niente." },
    ],
    recap: ["Una sessione intera si può registrare e ripetere il giorno dopo, se niente la distingue.", "Il nonce di Alice cambia a ogni connessione, e con lui le chiavi.", "Numeri di sequenza contro le ripetizioni dentro la sessione, nonce contro la sessione ripetuta."],
    words: [["Connection replay attack", "Ripetere un'intera connessione registrata prima."], ["Chiave di idempotenza", "Un numero che identifica un'operazione, perché ripeterla non la esegua due volte."]],
  },
  {
    id: "8.6.2c", n: "8.6.2", part: P, title: "Una fine che si può falsificare", subtitle: "Come si chiude una sessione", pages: "32",
    open: `Prima o poi Bob o Alice vorranno chiudere. Il modo più semplice sarebbe chiudere la connessione TCP che sta sotto: Bob manda un segmento FIN, come nel [capitolo 3](${CH3}), e tanti saluti. Ma un FIN viaggia in chiaro, senza HMAC e senza firma. Quindi lo sa scrivere **anche Trudy**.`,
    blocks: [
      { type: "text", ref: "8.6.2+2", title: "Tagliare il finale", body: `Trudy si mette in mezzo a una sessione in corso, e la chiude prima del tempo con un FIN. Alice crede di aver ricevuto **tutti** i dati di Bob, e invece ne ha solo una parte. È il **truncation attack**, l'attacco per troncamento.

Nota che nessuna delle difese viste finora se ne accorge. Ogni record arrivato è autentico, al suo posto, con il numero giusto. Manca la fine.` },
      { type: "scene", id: "tagliato", title: "Anzi, no", intro: "Bob cambia idea alla terza riga. Decidi dove taglia Trudy, e come si chiude una sessione." },
      { type: "text", title: "L'ultima parola è di TLS", body: `Il rimedio sta nel campo **tipo** del [record](#8.6.1d): un valore apposta dice «questo chiude la sessione». Il tipo viaggia in chiaro, ma entra nel conto dell'HMAC. Trudy lo può leggere, e non può fabbricarne uno.

Se arriva un FIN di TCP e il record di chiusura non si è ancora visto, Alice sa che è successo qualcosa di strano.

Qui il libro chiude la sua introduzione a TLS. A chi vuole andare più a fondo consiglia il testo di Eric Rescorla su SSL e TLS, che definisce molto leggibile.` },
      { type: "check", id: "c-fine", q: "Un'API manda in `https` una risposta lunga, e il processo del server muore a metà. Come fa il client a capire che la risposta è incompleta?", answer: 0, options: [
        ["La connessione finisce senza record di chiusura, e mancano byte rispetto a quelli annunciati", "Due segnali indipendenti: uno di TLS, uno di HTTP. Se il client li ignora, usa una risposta troncata come se fosse intera."],
        ["Gli HMAC dei record ricevuti non tornano", "Tornano tutti: quei record sono autentici. Manca il resto."],
        ["Non può: i byte arrivati sono giusti", "Sono giusti, ma non sono tutti. E che ne mancano si può sapere."]] },
      { type: "work", body: "In pratica molti server chiudono di fretta, senza record di chiusura. OpenSSL lo segnala, con un `unexpected eof while reading` che prima o poi trovi nei log. Node no: su un socket `tls` arriva un normale evento `end`, come se fosse finito tutto bene (provato con la versione 22). Per questo conta la difesa di HTTP: `Content-Length`, o il pezzo vuoto che chiude una risposta `chunked`. Se scrivi un protocollo tuo sopra TLS, metti la lunghezza davanti a ogni messaggio." },
    ],
    recap: ["Un FIN di TCP non è firmato da nessuno: può averlo mandato Trudy.", "Un record di tipo apposta dice che la sessione è finita davvero, e l'HMAC lo protegge.", "Un FIN senza record di chiusura è un allarme."],
    words: [["Truncation attack", "Chiudere in anticipo una sessione, perché chi riceve creda di avere tutto."], ["Record di chiusura", "L'ultimo record di una sessione TLS. Nello standard si chiama `close_notify`."]],
  },
  {
    id: "8.6.2d", n: "8.6.2", part: P, title: "TLS oggi: che cosa è cambiato", subtitle: "Fuori dal libro: TLS 1.3, e la chiave rubata", pages: "31–32 (e qui si va oltre)",
    open: `Questa lezione **nel libro non c'è**. Quello che hai letto è TLS 1.2 e i suoi antenati: le idee sono tutte giuste, e valgono ancora. Nel 2018 però è uscito TLS 1.3, che ha buttato via metà degli ingredienti e accorciato la stretta di mano. Vale la pena di sapere che cosa troverai davvero su un server di oggi.`,
    blocks: [
      { type: "text", ref: "8.6.2+2", title: "Un viaggio in meno", body: `Con TLS 1.2 passano **due** andate e ritorni prima di poter mandare la prima richiesta, più quella di TCP. In TLS 1.3 Bob tira a indovinare: insieme all'elenco manda già la sua metà di un [Diffie-Hellman](#8.2.2e). Alice risponde con l'altra metà, il certificato, una firma e il suo HMAC. Dopo **un** viaggio la chiave c'è.` },
      { type: "scene", id: "viaggi", title: "Quanto si aspetta la prima pagina", intro: "Sposta la distanza. Poi prova il caso di chi su quel sito c'è già stato.", caption: "Solo i viaggi: niente DNS, niente tempo di calcolo. Con QUIC sparisce anche quello di TCP." },
      { type: "text", title: "Una chiave rubata non apre il passato", body: `Nel libro il PMS viaggia cifrato con la chiave pubblica di Alice. Trudy può registrare tutto e aspettare: se un giorno ruba \`K_A−\`, apre **ogni sessione** che ha in cantina.

Con Diffie-Hellman il segreto nasce da due numeri casuali, buttati via appena finito. La chiave di Alice serve solo a **firmare**, per dimostrare che è lei. Questa proprietà si chiama **forward secrecy**, e in TLS 1.3 non è più facoltativa.` },
      { type: "scene", id: "cantina", title: "La cantina di Trudy", intro: "Scegli come è nato il segreto, e che cosa succede fra qualche anno." },
      { type: "text", title: "Il libro e oggi, fianco a fianco", body: `| Nel libro | In TLS 1.3 |
| Il segreto viaggia cifrato con RSA | Diffie-Hellman, sempre. RSA serve solo a firmare |
| AES in CBC, più un HMAC a parte | un algoritmo solo che fa le due cose insieme (**AEAD**, come AES-GCM) |
| MD5, SHA-1 e 3DES nell'elenco | spariti: restano pochi algoritmi, tutti forti |
| Il certificato passa in chiaro | è cifrato, come tutto quello che segue la prima risposta |
| Due viaggi | uno. Zero per chi torna, ma con un limite |

Il limite è importante. Con lo **0-RTT** la richiesta parte insieme al primo saluto, quando Alice non ha ancora mandato il suo nonce. Quindi si può **ripetere**, proprio come [ieri](#8.6.2b). Va bene per leggere una pagina, non per comprare.` },
      { type: "today", body: `• La specifica di TLS 1.3 è stata [ripubblicata a luglio 2026](${R9846}) con correzioni minori. La versione è sempre la 1.3.
• Contro i computer quantistici i browser affiancano al Diffie-Hellman un secondo scambio, **ML-KEM**, che si pensa resista. A ottobre 2026 lo usava [il 71% delle richieste](${PQ}) fatte da persone ai siti dietro Cloudflare. Un anno prima era [appena più della metà](${PQ25}).` },
      { type: "work", body: "Sul tuo server lascia attivi TLS 1.2 e 1.3, e nient'altro: in nginx è `ssl_protocols TLSv1.2 TLSv1.3;`. Per vedere che cosa si usa davvero: `curl -sv https://tuosito.it 2>&1 | grep 'SSL connection'`. Se accendi lo 0-RTT, fallo solo per le richieste che si possono ripetere senza danni. E se stai dietro una CDN tutto questo lo decide lei: a te resta da controllare il tratto [fra la CDN e i tuoi server](#8.6)." },
      { type: "check", id: "c-rubata", q: "A gennaio qualcuno ruba la chiave privata del tuo sito. Usavi solo TLS 1.3. Che cosa rischi?", answer: 1, options: [
        ["Che legga tutto il traffico registrato negli anni scorsi", "Con lo scambio RSA del libro sì. Qui i segreti delle vecchie sessioni non dipendono da quella chiave."],
        ["Che da adesso si faccia passare per il tuo sito", "Sa firmare al posto tuo. Revoca il certificato, genera una chiave nuova, e fallo oggi."],
        ["Niente, perché quella chiave serve solo a firmare", "Appunto. Chi firma al posto tuo, per un browser, sei tu."]] },
    ],
    recap: ["TLS 1.3 stringe la mano in un viaggio solo, con Diffie-Hellman invece di RSA.", "Forward secrecy: una chiave rubata domani non apre le registrazioni di ieri.", "Lo 0-RTT non ha difese contro le ripetizioni. Solo per richieste innocue."],
    words: [["Forward secrecy", "La proprietà per cui una chiave rubata non apre le sessioni passate."], ["AEAD", "Una cifratura che protegge insieme riservatezza e integrità, come AES-GCM."], ["0-RTT", "Mandare dati già nel primo messaggio, senza aspettare risposta."], ["ML-KEM", "Lo scambio di chiavi standard che dovrebbe resistere ai computer quantistici."]],
  },
];
