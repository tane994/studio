// 8.6 e 8.6.1, prima parte: perché serve TLS, a che piano sta, la stretta di mano del quasi-TLS
import { useState } from "react";
import { C, Inline, Stepper, Tick, Toggle, Trace, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Glow, House, Label, Laptop, Letter, Scene, along } from "kit";
import { aes, aesKey, bytes, hex, text, xor } from "./crypto.js";
import { K0, MS0, ems0, first, opened0, pack, some, ALICE } from "./tls.js";
import { Bottle, Bubble, CipherBox, Defs8, INK, Sheet, Shop, Tap, Van, Who, mono } from "./draw.jsx";
import { Shake, style as shakeStyle } from "./tls.jsx";

// ---- Bob compra un profumo ----------------------------------------------------------------------------------------------
const LINES = ["N443 pezzi=01", "via dei Portici 8", "4242 4242 4242 4242"], PRICE = 90, TRIP = 1480, KEY = aesKey(K0.EB);
// Cifratura a flusso: si somma al testo una fila di byte segreta. Rovesciare un bit del testo cifrato rovescia lo stesso bit di quello in chiaro
const mask = (k) => [...aes(KEY, [...Array(14).fill(0), k, 0]), ...aes(KEY, [...Array(14).fill(0), k, 1])];
export function buy({ c, i, a }) {
  const sent = LINES.map((s, k) => (c ? xor(bytes(s), mask(k)) : bytes(s))), hit = !i && a, after = sent.map((b, k) => (hit && !k ? b.map((x, q) => (q > 10 ? x ^ 1 : x)) : b)), got = after.map((b, k) => text(c ? xor(b, mask(k)) : b)), n = +got[0].slice(-2);
  return { fake: !a, card: !c || !a, hit, seen: !a ? LINES : c ? after.map((b, k) => hex(b.slice(0, 13)) + (k ? "…" : "")) : after.map(text), got, n: a ? n : 0, paid: n * PRICE };
}
const STORY = (c, i, a, d) => (!a ? (c && i ? "Il messaggio è cifrato, e nessuno l'ha toccato. Solo che dall'altra parte **c'è Trudy**. Si tiene i soldi, la carta, il nome e l'indirizzo, e sparisce." : "Finché il negozio è finto, le altre protezioni **non cambiano niente**: Bob sta parlando con la persona sbagliata.")
  : c && i ? "Un profumo, novanta euro, la carta al sicuro. Trudy ha visto passare dei byte, e nient'altro."
  : !c && i ? "L'ordine arriva giusto. Ma Trudy ha letto il numero della carta, e **la usa per sé**."
  : c ? "Trudy non legge niente. Però sa **dove** sta la quantità: rovescia due bit alla cieca, e `01` diventa `10`. Dieci profumi." : "Trudy legge la carta, **e** cambia l'ordine. Tutti e due i guai insieme.");
const Front = ({ x, y, w, sign, fake }) => <g>{fake && <g stroke="#6d4423" strokeWidth={5} strokeLinecap="round"><path d={`M${x + w * 0.44} ${y - w * 0.62}L${x + w * 0.72} ${y}M${x + w * 0.44} ${y - w * 0.3}L${x + w * 0.6} ${y}`} /><path d={`M${x + w * 0.5} ${y - 3}h${w * 0.26}`} strokeWidth={4} /></g>}<Shop x={x} y={y} w={w} sign={sign} /></g>;
function Purchase() {
  const [c, setC] = useState(true), [i, setI] = useState(true), [a, setA] = useState(true), s = useStepper(2, { ms: 1500 }), d = buy({ c, i, a }), t = s.t, go = (fn) => (v) => { fn(v); s.restart(); };
  const bill = [`Profumeria Alice${`${num(d.paid)} €`.padStart(9)}`, ...(d.card ? [`Un volo per Rio${`${num(TRIP)} €`.padStart(10)}`] : [])];
  return (
    <>
      <div className="ticks8"><Tick checked={c} onChange={go(setC)}>Riservatezza</Tick><Tick checked={i} onChange={go(setI)}>Integrità</Tick><Tick checked={a} onChange={go(setA)}>Autenticazione del server</Tick></div>
      <Scene h={(w) => (w < 620 ? 730 : 470)} label={`Bob ordina un profumo. Ne arrivano ${d.n}, e sull'estratto conto ci sono ${num(d.paid + (d.card ? TRIP : 0))} euro`}>
        {(w) => {
          const p = w < 620, F = p ? 226 : 256, G = p ? 592 : 442, sw = p ? w - 16 : Math.min(248, w * 0.3), sx = p ? [w / 2, w / 2, w / 2] : [sw / 2 + 8, w / 2 - 10, w - sw / 2 - 8], sy = p ? [54, 312, 414] : [54, 54, 54], shop = p ? w - 92 : w - 176, sh = p ? 104 : 164, wire = p ? [[130, F - 12], [shop - sh / 2, F - 12]] : [[190, F - 14], [shop - sh / 2, F - 14]], tap = along(wire, 0.4), f = ease(clamp(t)), pos = along(wire, f), late = clamp(t - 1), van = p ? (late < 0.5 ? lerp(w + 50, w * 0.6, ease(late * 2)) : lerp(w * 0.6, w + 60, ease(late * 2 - 1))) : lerp(w + 60, 520, ease(late)), nowBad = f > 0.4 && d.hit, bh = p ? 34 : 42;
          return (
            <>
              <Sheet x={sx[0]} y={sy[0]} w={sw} h={92} head="Bob ordina" color={INK.bob} lines={LINES} />
              {t > 0.4 && <Sheet x={sx[1]} y={sy[1]} w={sw} h={92} kind={c && a ? "cipher" : "plain"} head={d.hit ? "Trudy ritocca" : "Trudy vede"} color={INK.trudy} lines={d.seen} tones={{ ...(d.card ? { 2: "#b91c1c" } : {}), ...(d.hit ? { 0: c ? "#fca5a5" : "#b91c1c" } : {}) }} opacity={clamp((t - 0.4) * 4)} />}
              {t >= 0.95 && <Sheet x={sx[2]} y={sy[2]} w={sw} h={92} head={d.fake ? "Al negozio finto arriva" : "Ad Alice arriva"} color={d.fake ? INK.trudy : INK.alice} lines={d.got} tones={d.hit ? { 0: "#b91c1c" } : {}} />}
              <path d={`M0 ${F}H${w}`} stroke="#2b343f" strokeWidth={3} /><Cable points={wire} w={6} color="#8b98a8" />
              <Who id="bob" x={p ? 24 : 42} y={F} h={p ? 76 : 94} name="" /><Laptop x={p ? 88 : 132} y={F} w={p ? 82 : 112} color={INK.bob}>{(A, B) => <><rect width={A} height={B} fill="#f6f8fa" /><rect width={A} height={B * 0.2} fill={INK.alice} /><Bottle x={A * 0.2} y={B * 0.86} h={B * 0.52} color="#f472b6" />{[0, 1, 2].map((k) => <rect key={k} x={A * 0.4} y={B * (0.31 + k * 0.17)} width={A * 0.5} height={B * 0.1} rx={1} fill="#dbe2ea" />)}<rect x={A * 0.55} y={B * 0.83} width={A * 0.35} height={B * 0.11} rx={2} fill={C.ok} /></>}</Laptop>
              {!d.fake && <><Tap x={tap[0]} y={tap[1]} w={p ? 24 : 30} /><Who id="trudy" x={tap[0] + (p ? 26 : 40)} y={F} h={p ? 70 : 88} name="" /></>}
              <Front x={shop} y={F} w={sh} sign={p ? "Alice" : "Profumeria Alice"} fake={d.fake} /><Who id={d.fake ? "trudy" : "alice"} x={w - (p ? 18 : 30)} y={F} h={p ? 66 : 84} name="" />
              {t > 0 && f < 1 && <Letter x={pos[0]} y={pos[1]} w={p ? 24 : 30} color={nowBad ? C.bad : c ? "#8b98a8" : C.client} />}
              <path d={`M0 ${p ? 470 : 296}H${w}`} stroke="#2b343f" strokeDasharray="3 6" strokeWidth={2} /><Label x={p ? w - 8 : 8} y={p ? 492 : 318} anchor={p ? "end" : "start"} bold color="#fcd34d">una settimana dopo</Label>
              <path d={`M0 ${G}H${w}`} stroke="#2b343f" strokeWidth={3} />{!p && <House x={74} y={G} w={104} />}
              {late > 0 && <Who id="bob" x={p ? 24 : 160} y={G} h={p ? 70 : 86} name={p ? undefined : ""} armR={late >= 1 && d.n === 10 ? 80 : 14} armL={late >= 1 && d.n === 10 ? 80 : 14} />}
              {late > 0 && d.n > 0 && (!p || late < 1) && <Van x={van} y={G} w={p ? 74 : 96} color={INK.alice} />}
              {late >= (p ? 0.5 : 0.98) && Array.from({ length: d.n }, (_, k) => <Bottle key={k} x={(p ? 62 : 206) + k * (p ? 29 : 25)} y={G - 1} h={bh} color={["#f472b6", "#a78bfa", "#58a6ff"][k % 3]} />)}
              {late >= 1 && !d.n && <Bubble x={p ? 32 : 170} y={G - (p ? 70 : 84)} lines="e il mio pacco?" gap={4} />}
              {late >= 0.98 && <Sheet x={p ? w / 2 : w - 144} y={p ? 664 : 378} w={p ? w - 16 : 272} h={88} head="Estratto conto di Bob" color="#59636f" lines={bill} tones={{ ...(d.paid > PRICE || d.fake ? { 0: "#b91c1c" } : {}), ...(d.card ? { 1: "#b91c1c" } : {}) }} size={p ? 14 : 14} />}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={STORY(c, i, a, d)} /></p>
    </>
  );
}

// ---- a che piano sta TLS: lo spaccato del portatile di Bob ---------------------------------------------------------------------
const ASK = "carta=4242 4242 4242 4242", REC = pack({ enc: K0.EB, mac: K0.MB }, 0, 23, ASK, some(77, 16));
const pairs2 = (b) => hex(b).match(/../g).join(" ");
const Plate = ({ x, y, w, color, name, p }) => <g><rect x={x} y={y - 4} width={w} height={8} fill="url(#k-steel)" stroke="#0b0f16" strokeWidth={0.7} />{name && <g><rect x={x + w * 0.4} y={y - 11} width={p ? 96 : 112} height={22} rx={4} fill="#0b0f16" stroke={color} strokeWidth={2} /><text x={x + w * 0.4 + (p ? 48 : 56)} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill={color}>{name}</text></g>}</g>;
function Floors() {
  const [tls, setTls] = useState(true), s = useStepper(4, { ms: 850 }), t = s.t, seen = tls ? pairs2(REC.raw).slice(0, 71) : ASK, on = (k) => ({ opacity: clamp(t - k + 1, 0.001, 1), dy: -26 * (1 - ease(clamp(t - k + 1))) });
  return (
    <>
      <Toggle label="Che cosa apre il programma di Bob" value={tls} options={[[false, "Un socket TCP"], [true, "Un socket TLS"]]} onChange={(v) => { setTls(v); s.restart(); }} />
      <Scene h={(w) => (w < 620 ? 648 : 436)} label={tls ? "Il testo passa da TLS prima di arrivare a TCP: sul cavo c'è testo cifrato" : "Il testo va dritto a TCP: sul cavo si legge tutto"}>
        {(w) => {
          const p = w < 620, x = 6, bw = p ? w - 12 : Math.min(530, w * 0.6), Y = [10, 112, 232, 318, 394], nx = x + 14, cx = p ? x + 104 : x + 150, col = p ? w - 126 : 316, a = on(0), b = on(1), c = on(2), d = on(3), out = p ? [[w * 0.5, 394], [w * 0.5, 470], [w - 40, 470]] : [[x + bw - 30, 394], [x + bw - 30, 414], [w - 20, 414]], q = along(out, ease(clamp(t - 3))), tapAt = p ? [w * 0.72, 470] : [w - 150, 414];
          const name = (y, big, small, color = "#e6edf3") => <g><text x={nx} y={y} fontSize={15} fontWeight={700} fill={color}>{big}</text>{small && small.map((r, k) => <text key={k} x={nx} y={y + 19 + k * 16} fontSize={13} fill="#8b949e">{r}</text>)}</g>;
          return (
            <>
              <rect x={x} y={Y[0]} width={bw} height={Y[4] - Y[0]} rx={8} fill="#111923" stroke="#59636f" strokeWidth={2} />
              <rect x={x + 2} y={Y[0] + 2} width={bw - 4} height={(tls ? Y[1] : Y[2]) - Y[0] - 2} rx={6} fill="#14273f" />{tls && <rect x={x + 2} y={Y[1]} width={bw - 4} height={Y[2] - Y[1]} fill="#2a2147" />}<rect x={x + 2} y={Y[2]} width={bw - 4} height={Y[4] - Y[2] - 2} rx={4} fill="#1a222c" /><path d={`M${x + 2} ${Y[3]}h${bw - 4}`} stroke="#0b0f16" strokeWidth={3} />
              {name(Y[0] + 30, "Il programma", p ? ["di Bob"] : ["di Bob: un browser,", "un'app, un servizio"])}{tls && name(Y[1] + 32, "TLS", p ? ["una libreria,", "dentro il", "programma"] : ["una libreria,", "dentro il programma"], "#c4b5fd")}{name(Y[2] + 34, "TCP", p ? ["nel sistema", "operativo"] : ["nel sistema operativo"])}{name(Y[3] + 34, "IP", p ? ["anche"] : ["anche"])}
              {tls && <Plate x={x} y={Y[1]} w={bw} color="#c4b5fd" name="socket TLS" p={p} />}<Plate x={x} y={Y[2]} w={bw} color="#c9d1d9" name="socket TCP" p={p} />
              <g transform={`translate(0 ${a.dy})`} opacity={a.opacity}><Sheet x={cx + col / 2} y={tls ? (p ? 74 : 60) : 92} w={col} h={p ? 48 : 52} head="scrive" color={INK.bob} lines={[ASK]} size={p ? 13 : 14} /></g>
              {tls && <g transform={`translate(0 ${b.dy})`} opacity={b.opacity}><CipherBox x={cx + (p ? 46 : 52)} y={Y[2] - 18} w={p ? 92 : 100} label="TLS" run={clamp(t)} tint={C.server} /><Sheet x={cx + (p ? 160 : 214)} y={(Y[1] + Y[2]) / 2 + 2} w={p ? 122 : 200} h={62} kind="cipher" head="un record" lines={[pairs2(REC.raw).slice(0, p ? 11 : 20) + "…"]} size={13} /></g>}
              <g transform={`translate(0 ${c.dy})`} opacity={c.opacity}><rect x={cx} y={Y[2] + 26} width={col} height={46} rx={4} fill="url(#t-kraft)" stroke="#6f5330" /><rect x={cx + (p ? 82 : 104)} y={Y[2] + 32} width={col - (p ? 88 : 110)} height={34} rx={2} fill={tls ? "url(#q-cipher)" : "url(#k-paper)"} stroke="#59636f" /><text x={cx + 8} y={Y[2] + 54} fontSize={13} fontWeight={700} fill="#3d2c14">{p ? `porta ${tls ? 443 : 80}` : `alla porta ${tls ? 443 : 80}`}</text><text x={cx + (p ? 90 : 114)} y={Y[2] + 54} fontSize={13} fill={tls ? "#c5d2e0" : "#1b2430"} style={mono}>{tls ? `${pairs2(REC.raw).slice(0, p ? 11 : 20)}…` : p ? "carta=4242…" : "carta=4242 4242…"}</text></g>
              <g transform={`translate(0 ${d.dy})`} opacity={d.opacity}><Letter x={cx + 26} y={Y[3] + 38} w={46} color={tls ? "#8b98a8" : C.client} /><text x={cx + 60} y={Y[3] + 43} fontSize={13} fill="#c9d1d9" style={mono}>a 203.0.113.80</text></g>
              <Cable points={out} w={6} color="#8b98a8" />{t > 3 && t < 4 && <Letter x={q[0]} y={q[1]} w={26} color={tls ? "#8b98a8" : C.client} />}<Tap x={tapAt[0]} y={tapAt[1]} />
              {!p && <><g stroke="#8b949e" strokeWidth={2} fill="none"><path d={`M${x + bw + 8} ${Y[0] + 4}q9 0 9 9V${Y[2] - 14}q0 9 -9 9`} /><path d={`M${x + bw + 8} ${Y[2] + 5}q9 0 9 9V${Y[4] - 13}q0 9 -9 9`} /></g><Label x={x + bw + 26} y={Y[0] + 34} anchor="start" bold color="#93c5fd">livello applicativo</Label><Label x={x + bw + 26} y={Y[2] + 44} anchor="start" bold color="#c9d1d9">trasporto e rete</Label></>}
              <Who id="trudy" x={p ? 40 : tapAt[0] + 62} y={p ? 600 : 404} h={p ? 84 : 84} name={p ? "" : undefined} />
              {t >= 3.6 && (p ? <Sheet x={w / 2 + 34} y={556} w={w - 84} h={96} kind={tls ? "cipher" : "plain"} head="Trudy vede" color={INK.trudy} lines={tls ? [seen.slice(0, 29), seen.slice(30, 59), "…"] : [seen]} size={14} /> : <Sheet x={w - (w - x - bw - 26) / 2 - 4} y={186} w={w - x - bw - 34} h={104} kind={tls ? "cipher" : "plain"} head="Trudy vede" color={INK.trudy} lines={tls ? [seen.slice(0, 32), seen.slice(33, 65), "…"].map((r) => r.slice(0, Math.floor((w - x - bw - 56) / 7.9))) : [seen]} size={13} />)}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Trace>{tls ? <>{`import `}<b>tls</b>{` from "node:tls";\nconst s = `}<b>tls</b>{`.connect({ host, port: `}<b>443</b>{`, `}<b>servername: host</b>{` });\ns.write("${ASK}");`}</> : <>{`import `}<b>net</b>{` from "node:net";\nconst s = `}<b>net</b>{`.connect({ host, port: `}<b>80</b>{` });\ns.write("${ASK}");`}</>}</Trace>
    </>
  );
}

// ---- la stretta di mano del quasi-TLS ---------------------------------------------------------------------------------------------
const LADDER = [
  { from: "bob", to: "alice", at: 0.4, took: 0.9, label: "TCP SYN", color: "#8b98a8" }, { from: "alice", to: "bob", at: 1.5, took: 0.9, label: "TCP SYNACK", color: "#8b98a8" }, { from: "bob", to: "alice", at: 2.6, took: 0.9, label: "TCP ACK", color: "#8b98a8" },
  { from: "bob", to: "alice", at: 4.1, took: 1, label: "ciao, parliamo in TLS", short: "ciao TLS" }, { from: "alice", to: "bob", at: 5.5, took: 1, label: "certificato", color: INK.ca },
  { from: "bob", to: "alice", at: 8.2, took: 1, label: "EMS = K_A+(MS)" },
];
const N0 = first([...hexBytes(ALICE.n)], 2), D0 = first([...hexBytes(ALICE.d)], 2), M0 = first(MS0, 2);
function hexBytes(x) { return x.toString(16).padStart(512, "0").slice(0, 16).match(/../g).map((v) => parseInt(v, 16)); }
const HELLO = () => [
  { until: 0, told: "Bob ha aperto il sito di Alice. Lui ha l'elenco delle autorità fidate, lei una coppia di chiavi e un certificato. **Non hanno nessun segreto in comune.**", cap: "Il messaggio aperto", empty: "Ancora niente sul cavo." },
  { until: 3.6, told: "**(a)** Per prima cosa una connessione TCP come tutte le altre.", cap: "Sul cavo passano", title: "SYN, SYNACK, ACK", open: [["da, a", "porta 50124 → porta 443"], ["contenuto", "nessuno"]] },
  { until: 5.2, told: "**(b)** Bob saluta: vuole usare TLS.", cap: "Sul cavo passa", title: "hello di Bob", open: [["che cosa dice", "«ciao, parliamo in TLS»"]] },
  { until: 6.6, told: "Alice risponde con il **certificato**. È pubblico: anche Trudy se ne fa una copia.", cap: "Sul cavo passa", title: "certificato di Alice", tone: "parch", open: [["soggetto", "profumeria-alice.example"], ["chiave pubblica K_A+", `RSA 2048, ${first(hexBytes(ALICE.n), 6)}`], ["firmato da", "Esempio TLS 2026"]], learn: { bob: { cert: "sì", pub: N0 }, trudy: { cert: "sì", pub: N0 } } },
  { until: 7.9, told: "Bob controlla la firma dell'autorità: quella chiave è davvero di Alice. Poi inventa un numero, il **Master Secret**.", cap: "Nel portatile di Bob, non sul cavo", title: "MS, il Master Secret", open: [["96 byte a caso", first(MS0, 16)]], learn: { bob: { ms: M0 } } },
  { until: 9.4, told: "**(c)** Lo cifra con la chiave pubblica di Alice, e le manda il risultato: l'**Encrypted Master Secret**. Trudy lo copia, e resta lì a guardarlo.", cap: "Sul cavo passa", title: "EMS = K_A+(MS)", tone: "cipher", open: [["256 byte cifrati con RSA", first(ems0(), 16)]], learn: { bob: { ems: first(ems0(), 2) }, trudy: { ems: first(ems0(), 2) }, alice: { ems: first(ems0(), 2) } } },
  { until: 10.4, told: "Alice lo apre con la chiave privata, e ritrova l'MS. Ora lo conoscono **in due**. A Trudy manca una sola riga, ed è quella che conta.", cap: "Nel server di Alice, non sul cavo", title: "K_A−(EMS)", open: [["ritrova i 96 byte", first(opened0(), 16)]], learn: { alice: { ms: first(opened0(), 2) } } },
];
const Greeting = () => <Shake steps={HELLO()} messages={LADDER} end={10.4} px={32} label="La scala dei messaggi del quasi-TLS: TCP, certificato, EMS" rows={[["cert", "certificato"], ["pub", "`K_A+`"], ["priv", "`K_A−`"], ["ems", "EMS"], ["ms", "**MS**"]]} start={{ alice: { cert: "sì", pub: N0, priv: D0 } }}
  marks={[{ x: "bob", at: 0.4, to: 3.5, label: "(a) TCP", short: "a" }, { x: "bob", at: 4.1, to: 6.5, label: "(b) chi sei?", short: "b" }, { x: "bob", at: 7, to: 10.2, label: "(c) il segreto", short: "c" }]}
  notes={[{ x: "bob", at: 7.5, dx: 12, label: "inventa l'MS", color: "#fcd34d" }, { x: "alice", at: 10, dx: -12, anchor: "end", label: "apre l'EMS, trova l'MS", short: "trova l'MS", color: "#fcd34d" }]} />;

const P = "8.6 TLS", R8996 = "https://www.rfc-editor.org/rfc/rfc8996", R9846 = "https://www.rfc-editor.org/rfc/rfc9846.html";
export const style = `${shakeStyle}
.tut .ticks8{display:flex;flex-wrap:wrap;gap:0 26px;margin-bottom:6px}.tut td code,.tut th code{font-size:13px}`;
export const scenes = { profumeria: () => <><Defs8 /><Purchase /></>, strati: () => <><Defs8 /><Floors /></>, stretta: () => <><Defs8 /><Greeting /></> };
export const checks = [
  { name: "tutto acceso: un profumo, 90 euro, la carta resta nascosta", got: () => { const d = buy({ c: true, i: true, a: true }); return [d.n, d.paid, d.card]; }, want: [1, 90, false] },
  { name: "senza riservatezza: l'ordine è giusto, la carta no", got: () => { const d = buy({ c: false, i: true, a: true }); return [d.n, d.paid, d.card]; }, want: [1, 90, true] },
  { name: "senza integrità, ma cifrato: due bit rovesciati alla cieca, dieci volte tanto come nel libro", got: () => { const d = buy({ c: true, i: false, a: true }); return [d.got[0], d.n, d.paid, d.card]; }, want: ["N443 pezzi=10", 10, 900, false] },
  { name: "senza autenticazione: paga, non riceve, e la carta è di Trudy", got: () => { const d = buy({ c: true, i: true, a: false }); return [d.n, d.paid, d.card]; }, want: [0, 90, true] },
  { name: "quasi-TLS: Alice ritrova l'MS dall'EMS, 96 byte in 256", got: () => [hex(opened0()) === hex(MS0), MS0.length, ems0().length], want: [true, 96, 256] },
];
export const lessons = [
  {
    id: "8.6", n: "8.6", part: P, title: "TCP con la serratura", subtitle: "A che cosa serve TLS, e a che piano sta", pages: "26–27",
    open: `Finora avevi degli attrezzi sciolti: cifratura, impronte, firme, certificati. Nella 8.5, che hai lasciato fuori, il libro li monta su **una** applicazione, la posta. Qui fa una mossa più furba: scende di un piano e li monta sotto, su TCP. Così ogni programma che usa TCP li trova già pronti. È la S di \`https\`, ed è il punto in cui si incontrano tutte le pagine precedenti.`,
    blocks: [
      { type: "text", ref: "8.6", title: "TCP, con tre cose in più", body: `TCP consegna i byte in ordine e senza buchi. Ma li consegna **in chiaro**, e non sa con chi sta parlando. **Transport Layer Security**, cioè **TLS**, gli aggiunge riservatezza, integrità dei dati e autenticazione di chi sta agli estremi. Lo standard è dell'IETF.

L'antenato si chiama **SSL** (*Secure Sockets Layer*), e l'aveva progettato Netscape per il suo browser. L'idea di mettere al sicuro TCP circolava già da prima. L'ultima versione, SSL 3, somiglia molto a TLS, tanto che si dice ancora «certificato SSL» per cose che SSL non lo usano più da anni.

Lo usano tutti i browser e i server web, Gmail, e in pratica ogni negozio online. Il libro cita Amazon, eBay e Taobao, e parla di centinaia di miliardi di dollari l'anno. Lo riconosci dall'indirizzo, che comincia con \`https:\`.` },
      { type: "text", title: "Bob compra un profumo", body: `Per capire a che cosa serve, prendiamo un caso qualunque. Bob arriva sul sito di **Alice Incorporated**, che vende profumi. Riempie un modulo: quale profumo, quante bottiglie, l'indirizzo, il numero della carta. Preme il bottone e si aspetta due cose, un pacco nella posta e un addebito sull'estratto conto.

Senza protezioni può avere **tre sorprese**, una per ogni proprietà che manca.` },
      { type: "scene", id: "profumeria", title: "L'estratto conto di Bob", intro: "Spegni una protezione alla volta, e guarda che cosa arriva a casa.", caption: "Il numero della carta è quello di prova di Stripe. La cifratura è vera, compresi i due bit che Trudy rovescia." },
      { type: "text", title: "Tre proprietà, tre danni", body: `• **Riservatezza.** Senza, chi intercetta l'ordine legge il numero della carta, e poi compra a spese di Bob.
• **Integrità.** Senza, chi sta in mezzo cambia l'ordine: dieci volte le bottiglie che Bob voleva.
• **Autenticazione del server.** Senza, un sito può mostrare il famoso logo di Alice ed essere di Trudy. Lei prende i soldi e scappa. Oppure raccoglie nome, indirizzo e carta, e si spaccia per Bob da un'altra parte: è il furto d'identità (*identity theft*).

TLS le copre tutte e tre. Se serve, sa autenticare anche il **client**.` },
      { type: "text", title: "A che piano abita", body: `TLS sta quasi sempre sotto HTTP. Ma siccome protegge **TCP**, va bene per qualunque programma che usi TCP: la posta, un database, una coda di messaggi. Il programma include una libreria, e apre un **socket TLS** al posto di un socket TCP. Le funzioni sono quasi le stesse: apri, scrivi, leggi, chiudi.

Per la precisione TLS sta **nel livello applicativo**: è codice dentro il tuo programma, non nel sistema operativo. Ma per chi programma si comporta come un **protocollo di trasporto**, cioè come TCP con dei servizi di sicurezza in più.` },
      { type: "scene", id: "strati", fig: "8.24", title: "Lo spaccato del portatile di Bob", intro: "Cambia il tipo di socket e segui la stessa riga fino al cavo.", caption: "Nel codice, in grassetto, le uniche cose che cambiano." },
      { type: "check", id: "c-tls", q: "Un servizio si collega al database con TLS. Nel codice qualcuno ha messo `rejectUnauthorized: false`, «perché il certificato dava errore». Che cosa resta protetto?", answer: 1, options: [
        ["Tutto: il traffico è cifrato lo stesso", "Cifrato sì, ma verso chi? È il negozio finto della figura."],
        ["Chi ascolta soltanto non legge niente. Chi si mette in mezzo può fingersi il database", "Senza controllo del certificato manca l'autenticazione del server, e le altre due protezioni valgono per chiunque risponda."],
        ["Niente: tanto vale un socket TCP", "Contro chi copia e basta la cifratura funziona ancora. È poco, ma non è zero."]] },
      { type: "work", body: "Chiediti sempre **dove finisce** TLS. Di solito si apre nella CDN o nel load balancer, che hanno il certificato (*TLS termination*). Da lì ai tuoi server parte un'altra connessione, e se è in chiaro chi entra nella rete interna legge tutto. Fra servizi si usa spesso **mTLS**, in cui anche il client mostra un certificato. E con Postgres attenzione: per `psql`, `sslmode=require` cifra ma non controlla chi risponde. Quello lo fa `verify-full`." },
      { type: "today", body: `Il libro cita come standard la RFC 4346, cioè TLS 1.1. È stato [ritirato nel 2021](${R8996}) insieme a TLS 1.0. Oggi si usano TLS 1.2, che somiglia a quello del libro, e **TLS 1.3**, la cui specifica è stata [ripubblicata a luglio 2026](${R9846}). Le prossime pagine seguono il libro. [L'ultima](#8.6.2d) racconta che cosa è cambiato.` },
    ],
    recap: ["TLS è TCP con riservatezza, integrità e autenticazione in più. Il suo antenato è SSL.", "Se manca una sola delle tre, Bob ci rimette. Senza autenticazione le altre due non contano.", "Sta nel livello applicativo, ma per chi programma si comporta come un trasporto: vale per ogni programma che usa TCP."],
    words: [["Transport Layer Security (TLS)", "Il protocollo che aggiunge riservatezza, integrità e autenticazione a TCP."], ["SSL (Secure Sockets Layer)", "L'antenato di TLS, nato in Netscape. Il nome è rimasto in uso, il protocollo no."], ["Autenticazione del server", "La prova che dall'altra parte c'è davvero quel sito."], ["Socket TLS", "La porta da cui un programma parla con TLS, come farebbe con TCP."], ["TLS termination", "Il punto in cui TLS finisce e il traffico torna in chiaro, spesso un load balancer."], ["mTLS", "TLS in cui anche il client presenta un certificato."]],
  },
  {
    id: "8.6.1", n: "8.6.1", part: P, title: "Quasi-TLS: la stretta di mano", subtitle: "Come si crea un segreto davanti a tutti", pages: "28–29",
    open: `TLS ha molti dettagli, e tutti insieme confondono. Il libro usa un trucco: prima racconta una versione ridotta, che chiama *almost-TLS*, **quasi-TLS**, per far vedere **perché** ogni pezzo è lì. I dettagli arrivano dopo. Da una parte c'è Bob, il client. Dall'altra Alice, il server, con una coppia di chiavi e un certificato che lega la chiave pubblica al suo nome.`,
    blocks: [
      { type: "text", ref: "8.6.1", title: "Tre fasi", body: `Quasi-TLS, e anche TLS, si divide in tre fasi.

1. **Handshake**, la stretta di mano. Bob controlla che Alice sia Alice, e i due si procurano un segreto in comune.
2. **Derivazione delle chiavi** (*key derivation*). Dal segreto ricavano le chiavi che useranno.
3. **Trasferimento dei dati** (*data transfer*). Finalmente parlano.

È l'idea della [chiave di sessione](#8.2.2c): la chiave pubblica serve solo all'inizio, per accordarsi su una chiave simmetrica, che è molto più veloce. In più adesso c'è il certificato, che dice di chi è la chiave pubblica.` },
      { type: "text", ref: "8.6.1+1", title: "Che cosa deve succedere", body: `Nell'handshake Bob deve fare tre cose.

• **(a)** Aprire una connessione **TCP** con Alice.
• **(b)** Verificare che Alice sia davvero Alice.
• **(c)** Mandarle una chiave segreta, il **Master Secret** (**MS**), da cui tutti e due ricaveranno le chiavi simmetriche della sessione.

L'MS lo inventa Bob, e vale **solo per questa sessione**. Viaggia cifrato con la chiave pubblica di Alice: \`EMS = K_A+(MS)\`, l'**Encrypted Master Secret**.` },
      { type: "scene", id: "stretta", fig: "8.25", title: "Tutto davanti a Trudy", intro: "Vai avanti un passo alla volta, e tieni d'occhio la sua colonna.", caption: "RSA da 2.048 bit, con la chiave del certificato che hai controllato nella 8.3.3. I byte sono veri, tagliati per farli stare." },
      { type: "text", title: "Il certificato da solo non basta", body: `Il certificato di Alice è pubblico: lo può mandare anche Trudy. La prova vera arriva dopo. Solo chi ha \`K_A−\` sa aprire l'EMS, quindi solo Alice saprà ricavare le chiavi giuste, e rispondere con messaggi che Bob riesce a leggere.

Alla fine di questa fase l'MS lo conoscono Bob e Alice, **e nessun altro**.` },
      { type: "check", id: "c-stretta", q: "Trudy copia il certificato di Alice e apre un sito finto che manda proprio quello. Bob ci finisce sopra. Dove si blocca l'inganno?", answer: 2, options: [
        ["Il browser vede che il certificato è una copia", "Una copia è identica all'originale, byte per byte. E la firma dell'autorità torna."],
        ["Non si blocca: il certificato è valido", "Valido sì, ma dice «questa chiave è di Alice». E la metà privata Trudy non ce l'ha."],
        ["Trudy riceve l'EMS e non sa aprirlo", "Senza la chiave privata non ricava l'MS, quindi nemmeno le chiavi. Al primo messaggio Bob si accorge che qualcosa non torna, e chiude."]] },
    ],
    recap: ["Tre fasi: handshake, derivazione delle chiavi, trasferimento dei dati.", "Bob apre una connessione TCP, controlla il certificato, e manda il Master Secret cifrato con la chiave pubblica di Alice.", "La prova che Alice è Alice non è il certificato: è saper aprire l'EMS."],
    words: [["Quasi-TLS (almost-TLS)", "La versione semplificata di TLS che il libro usa per spiegare l'idea."], ["Handshake", "La fase iniziale, in cui ci si riconosce e si crea il segreto comune."], ["Master Secret (MS)", "Il segreto di una sessione, da cui nascono tutte le chiavi."], ["Encrypted Master Secret (EMS)", "L'MS cifrato con la chiave pubblica del server."]],
  },
];
