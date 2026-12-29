// 8.6.1, seconda parte: le quattro chiavi, i record, i numeri di sequenza, il formato
import { useState } from "react";
import { C, Inline, Slider, Stats, Stepper, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Glow, Label, Laptop, Letter, Photo, Scene, along } from "kit";
import { bytes, differ, fourKeys, hex, prf, recordMac, text } from "./crypto.js";
import { CN, K0, MS0, SN, cutRecords, first, open, pack, session, some } from "./tls.js";
import { Check, CipherBox, Cross, Defs8, HashMill, INK, KeyArt, Sheet, Tap, Who, mono } from "./draw.jsx";

const BOB = { enc: K0.EB, mac: K0.MB };

// ---- dal lingotto alle chiavi -----------------------------------------------------------------------------------------------
const KEYS4 = [["MB", "M_B", "#2dd4bf", "HMAC", "Bob → Alice", 32], ["MA", "M_A", "#f472b6", "HMAC", "Alice → Bob", 32], ["EB", "E_B", INK.bob, "cifrare", "Bob → Alice", 16], ["EA", "E_A", INK.alice, "cifrare", "Alice → Bob", 16]];
const touch = (b, i) => b.map((x, k) => (k === i ? x ^ 1 : x)), REAL = session(CN, SN).MS, shape = (k) => k.reduce((s, x) => (s * 31 + x) % 9973, 7);
export const derive = (how, bit) => fourKeys(how === "taglio" ? touch(MS0, bit ? 35 : -1) : prf(touch(REAL, bit ? 35 : -1), "key expansion", [...SN, ...CN], 96));
export const moved = (how) => { const a = derive(how, false), b = derive(how, true); return Object.fromEntries(KEYS4.map(([id]) => [id, differ(a[id], b[id])])); };
const Board = ({ x, y, w, keys, s = 56 }) => <g><rect x={x - w / 2} y={y} width={w} height={20} rx={3} fill="url(#t-wood)" stroke="#4a2f17" />{KEYS4.map(([id, name, color], k) => { const X = x - w / 2 + (w * (k + 0.5)) / 4; return <g key={id}><path d={`M${X} ${y + 10}v10`} stroke="#dfe5ec" strokeWidth={3} strokeLinecap="round" /><KeyArt x={X} y={y + 16 + s / 2} w={s} rot={90} color={color} seed={shape(keys[id])} /><Label x={X} y={y + s + 34} mono bold color={color}>{name}</Label></g>; })}</g>;
function Ingot() {
  const [how, setHow] = useState("taglio"), [bit, setBit] = useState(false), s = useStepper(3, { ms: 900 }), t = s.t, keys = derive(how, bit), was = derive(how, false), d = moved(how), mill = how === "tls";
  return (
    <>
      <Toggle label="Come si ricavano" value={how} options={[["taglio", "Affettando il segreto", "quasi-TLS"], ["tls", "Con una macina", "TLS vero"]]} onChange={(v) => { setHow(v); s.restart(); }} />
      <Toggle label="Il segreto" value={bit} options={[[false, "Com'era"], [true, "Con un bit cambiato"]]} onChange={setBit} />
      <Scene h={(w) => (w < 620 ? 560 : 432)} label="Dal Master Secret nascono quattro chiavi, le stesse per Bob e per Alice">
        {(w) => {
          const p = w < 620, x0 = mill ? (p ? 92 : 132) : 8, y0 = mill && !p ? 52 : 40, gap = 14 * clamp(t * 2 - 1), L = w - x0 - 8 - 3 * 14, hb = 46, cut = t < 0.5 ? t * 2 : clamp(2 - t * 2), pos = []; let x = x0;
          for (const [, , , , , n] of KEYS4) { const q = (L * n) / 96; pos.push([x, q]); x += q + gap; }
          const under = p ? [[w * 0.25, 150], [w * 0.75, 150], [w * 0.25, 232], [w * 0.75, 232]] : KEYS4.map((_, k) => [w * (0.125 + 0.25 * k), 150]);
          return (
            <>
              {mill && <><HashMill x={p ? 42 : 58} y={p ? 100 : 108} h={p ? 76 : 88} turn={t * 5} /><rect x={p ? 14 : 24} y={2} width={p ? 56 : 68} height={18} rx={3} fill="url(#t-gold)" stroke="#5e4212" /><text x={p ? 42 : 58} y={15.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#2a1c06">MS</text></>}
              {KEYS4.map(([id, , color, , , n], k) => { const [X, q] = pos[k], shown = Math.max(1, Math.floor((q - 14) / 15.8)); return <g key={id}><rect x={X + 2} y={y0 + 4} width={q} height={hb} rx={3} fill="#000" opacity={0.4} /><rect x={X} y={y0} width={q} height={hb} rx={3} fill="url(#t-gold)" stroke="#5e4212" strokeWidth={1.2} /><rect x={X} y={y0} width={q} height={hb} rx={3} fill={color} opacity={0.38 * clamp(t * 2 - 1)} /><path d={`M${X + 4} ${y0 + 4}h${q - 8}`} stroke="#fff" strokeOpacity={0.6} strokeWidth={2} /><text x={X + q / 2} y={y0 + 28} textAnchor="middle" fontSize={13} fontWeight={700} fill="#2a1c06" style={mono}>{Array.from({ length: shown }, (_, i) => <tspan key={i} fill={keys[id][i] !== was[id][i] ? "#b00020" : "#2a1c06"} textDecoration={keys[id][i] !== was[id][i] ? "underline" : undefined}>{hex([keys[id][i]])}</tspan>)}</text></g>; })}
              {[0, 1, 2].map((k) => { const X = pos[k][0] + pos[k][1] + gap / 2, y = y0 - 34 + cut * 44; return t < 1 && <path key={k} d={`M${X - 9} ${y}h18v16l-9 14l-9 -14z`} fill="url(#k-steel)" stroke="#0b0f16" />; })}
              {t < 0.05 && <Label x={w / 2} y={y0 + hb + 20} color="#8b949e">{mill ? "96 byte usciti dalla macina" : "il Master Secret, 96 byte"}</Label>}
              {KEYS4.map(([id, name, color, job, way], k) => { const [X, Y] = under[k], f = ease(clamp(t - 1)), S = pos[k][0] + pos[k][1] / 2; return t > 1 && <g key={id} opacity={f}>{!p && <path d={`M${S} ${y0 + hb + 4}V${y0 + hb + 12}L${X} ${Y - 26}`} fill="none" stroke={color} strokeWidth={2} strokeDasharray="3 5" opacity={0.7} />}<KeyArt x={X} y={lerp(y0 + hb, Y, f)} w={p ? 74 : 92} color={color} seed={shape(keys[id])} /><Label x={X} y={Y + 30} bold color={color}>{`${name}  ${job}`}</Label><Label x={X} y={Y + 47} color={bit ? (d[id] ? "#fca5a5" : "#8b949e") : "#8b949e"}>{bit ? (d[id] === 1 ? "1 bit diverso" : d[id] ? `${d[id]} bit su ${id[0] === "M" ? 256 : 128}` : "identica") : way}</Label></g>; })}
              {t > 2 && <g opacity={clamp(t - 2)}>
                <Who id="bob" x={p ? 32 : 60} y={p ? 400 : 392} h={p ? 88 : 104} name="" /><Board x={p ? w / 2 + 30 : w * 0.28} y={p ? 300 : 280} w={p ? w - 100 : Math.min(250, w * 0.3)} keys={keys} s={p ? 54 : 62} />
                <Who id="alice" x={p ? 32 : w - 60} y={p ? 526 : 392} h={p ? 88 : 104} name="" /><Board x={p ? w / 2 + 30 : w * 0.72} y={p ? 428 : 280} w={p ? w - 100 : Math.min(250, w * 0.3)} keys={keys} s={p ? 54 : 62} />
              </g>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={!bit ? "Bob e Alice fanno lo stesso taglio ognuno per conto suo, e ottengono le **stesse quattro chiavi**. Sul cavo non passa niente." : mill ? "Un bit solo, e **tutte e quattro** le chiavi cambiano per circa metà. Conoscerne una non dice niente sulle altre, né sul segreto." : "Cambia solo la fetta in cui stava quel bit. Ogni chiave è **un pezzo del segreto**: chi ne ruba una ha già un pezzo di MS."} /></p>
    </>
  );
}

// ---- l'HMAC in fondo, o uno per record --------------------------------------------------------------------------------------------
const FRAMES = 24, MIN = 5;
export const watch = (bad, each) => ({ stop: each ? bad : FRAMES, late: (each ? 0 : FRAMES - bad) * MIN });
const clockOf = (k) => `${Math.floor((k * MIN) / 60)}:${String((k * MIN) % 60).padStart(2, "0")}`;
function Film() {
  const [bad, setBad] = useState(6), [each, setEach] = useState(false), v = watch(bad, each);
  return (
    <>
      <Toggle label="Dove sta l'HMAC" value={each} options={[[false, "Uno solo, in fondo"], [true, "Uno per record"]]} onChange={setEach} />
      <Slider label="Trudy cambia il minuto" value={bad} show={num(bad * MIN)} min={0} max={FRAMES - 1} onChange={setBad} />
      <Scene h={(w) => (w < 620 ? 372 : 306)} label={`Bob si accorge del danno al minuto ${v.stop * MIN}`}>
        {(w) => {
          const p = w < 620, per = p ? 8 : 12, rows = FRAMES / per, fw = (w - 16) / per, fh = p ? 54 : 74, top = 10, seen = (k) => k < v.stop, tone = (k) => (k === bad ? C.bad : !seen(k) ? "#2b343f" : each ? C.ok : "#f5c451"), base = top + rows * (fh + 12);
          return (
            <>
              {Array.from({ length: rows }, (_, r) => <g key={r}><rect x={4} y={top + r * (fh + 12)} width={w - 8} height={fh + 6} rx={2} fill="#05080c" stroke="#2b343f" />{Array.from({ length: per * 4 }, (_, q) => <g key={q}><rect x={9 + (q * (w - 18)) / (per * 4)} y={top + 3 + r * (fh + 12)} width={fw * 0.13} height={5} rx={1} fill="#c9d1d9" opacity={0.75} /><rect x={9 + (q * (w - 18)) / (per * 4)} y={top + fh - 2 + r * (fh + 12)} width={fw * 0.13} height={5} rx={1} fill="#c9d1d9" opacity={0.75} /></g>)}</g>)}
              {Array.from({ length: FRAMES }, (_, k) => { const x = 8 + (k % per) * fw, y = top + 11 + Math.floor(k / per) * (fh + 12), H = fh - 16; return <g key={k} opacity={seen(k) || k === bad ? 1 : 0.28}><Photo x={x + 2} y={y} w={fw - 4} h={H} seed={Math.floor(k / 4)} sun={0.15 + 0.22 * (k % 4)} />{k === bad && <><rect x={x + 2} y={y} width={fw - 4} height={H} fill="#7f1d1d" opacity={0.6} /><path d={`M${x + 4} ${y + H * 0.3}h${fw - 10}M${x + 7} ${y + H * 0.55}h${fw - 14}M${x + 3} ${y + H * 0.78}h${fw - 12}`} stroke="#fff" strokeWidth={2} opacity={0.8} /></>}<rect x={x + 2} y={y} width={fw - 4} height={H} fill="none" stroke={tone(k)} strokeWidth={2.4} /></g>; })}
              <Who id="bob" x={p ? 34 : 48} y={base + (p ? 102 : 98)} h={p ? 84 : 86} name="" />
              <Label x={p ? 76 : 100} y={base + 38} anchor="start" bold size={p ? 15 : 16} color={each ? "#86efac" : "#fca5a5"}>{each ? `Se ne accorge a ${clockOf(bad)}, subito` : "Se ne accorge a 2:00, alla fine"}</Label>
              <Label x={p ? 76 : 100} y={base + 62} anchor="start" color="#c9d1d9">{each ? "Quel record non arriva allo schermo." : `Ha già guardato ${num(v.late)} minuti`}</Label>{!each && <Label x={p ? 76 : 100} y={base + 80} anchor="start" color="#c9d1d9">dopo il punto rovinato.</Label>}
              {!p && <g>{[[C.ok, "controllato", each], ["#f5c451", "visto, ma non controllato", !each], [C.bad, "cambiato da Trudy", true]].filter((q) => q[2]).map(([c, name], k) => <g key={name}><rect x={w - 226} y={base + 26 + k * 24} width={16} height={16} rx={3} fill="none" stroke={c} strokeWidth={2.6} /><Label x={w - 202} y={base + 39 + k * 24} anchor="start">{name}</Label></g>)}</g>}
            </>
          );
        }}
      </Scene>
    </>
  );
}

// ---- la catena di montaggio di Bob ----------------------------------------------------------------------------------------------------
const ORDER = ["pezzi=01 N443", "via dei Portici 8", "carta 4242 4242 4242 4242"], TINT = [INK.bob, "#f59e0b", "#f472b6"];
export const boxed = (k) => pack(BOB, k, 23, `${ORDER[k]}\n`, some(90 + k, 16));
const Pipe = ({ x, y, w = 92, h = 74 }) => <g><rect x={x} y={y - h * 0.4} width={w} height={h * 0.8} fill="url(#k-steel)" stroke="#0b0f16" /><path d={`M${x + 10} ${y - h * 0.32}h${w - 12}`} stroke="#fff" strokeOpacity={0.3} strokeWidth={3} /><rect x={x - 5} y={y - h / 2} width={15} height={h} rx={3} fill="url(#k-steel)" stroke="#0b0f16" /><ellipse cx={x - 4} cy={y} rx={7} ry={h * 0.41} fill="#05080c" stroke="#59636f" /></g>;
function Line() {
  const [k, setK] = useState(0), s = useStepper(3, { ms: 1100 }), t = s.t, r = boxed(k), f = (n) => clamp(t - n);
  return (
    <>
      <Toggle label="Quale record" value={k} options={ORDER.map((o, i) => [i, o])} onChange={(v) => { setK(v); s.restart(); }} />
      <Scene h={(w) => (w < 620 ? 648 : 396)} label="I dati diventano un record: si calcola l'HMAC, si cifra tutto insieme, si passa a TCP">
        {(w) => {
          const p = w < 620, B = p ? 0 : 352, at = p ? [[0, 0], [0, 0], [0, 0]] : [[116, 300], [w * 0.425, 300], [w * 0.71, 300]], sw = p ? 216 : 218, body = hex(r.body), it = (q, X, Y, W, show) => show > 0 && <g opacity={show}>{q === 2 ? <Sheet x={X} y={Y} w={W} h={74} kind="cipher" head={`${r.body.length} byte cifrati`} lines={[`${hex(r.body.slice(0, p ? 10 : 9))}…`, `${hex(r.body.slice(16, p ? 26 : 25))}…`]} size={13} /> : <Sheet x={X} y={Y} w={W} h={q ? 74 : 46} color={TINT[k]} lines={[ORDER[k]]} size={13} foot={q ? <g><rect x={X - W / 2 + 8} y={Y + 2} width={W - 16} height={25} rx={2} fill="#fff" stroke="#8b949e" strokeDasharray="3 3" /><text x={X} y={Y + 19} textAnchor="middle" fontSize={13} fontWeight={700} fill="#9a3412" style={mono}>{`HMAC ${hex(r.tag.slice(0, 4))}…`}</text></g> : null} />}</g>;
          if (p) {
            const X = w - 122, stop = [170, 336, 502];
            return (
              <>
                {ORDER.map((o, q) => <g key={q} opacity={q === k ? 1 : 0.45}><rect x={14} y={8 + q * 30} width={w - 28} height={28} fill="#f6f8fa" stroke="#59636f" /><rect x={14} y={8 + q * 30} width={6} height={28} fill={TINT[q]} /><text x={30} y={27 + q * 30} fontSize={14} fill="#1b2430" style={mono}>{o}</text></g>)}
                <path d={`M${X} 104V${stop[2] + 60}`} stroke="#2b343f" strokeWidth={8} />
                {it(0, X, stop[0] - 36, sw, 1)}<HashMill x={54} y={stop[1] - 48} h={96} turn={t < 1 ? t * 9 : 0} /><KeyArt x={54} y={stop[1] - 160} w={58} rot={90} color="#2dd4bf" seed={shape(K0.MB)} /><Label x={54} y={stop[1] - 28} mono bold color="#2dd4bf">M_B</Label>
                {it(1, X, stop[1] - 60, sw, clamp((t - 0.7) * 4))}<CipherBox x={56} y={stop[2] - 42} w={100} label="AES" run={f(1)} keyKind="sym" keyColor={INK.bob} keySeed={shape(K0.EB)} /><Label x={56} y={stop[2] - 22} mono bold color={INK.bob}>E_B</Label>
                {it(2, X, stop[2] - 60, sw, clamp((t - 1.7) * 4))}
                <Cable points={[[X, stop[2] + 84], [w - 10, stop[2] + 84]]} w={16} color="#8b98a8" /><g transform={`rotate(90 ${X} ${stop[2] + 52})`}><Pipe x={X - 28} y={stop[2] + 52} w={60} h={70} /></g><Label x={X - 56} y={stop[2] + 74} anchor="end" bold color="#c9d1d9">a TCP</Label>{t > 2 && t < 3 && <Letter x={X} y={lerp(stop[2] - 20, stop[2] + 40, ease(f(2)))} w={30} color="#8b98a8" />}
              </>
            );
          }
          const x = t < 1 ? lerp(at[0][0], at[1][0], ease(t)) : t < 2 ? lerp(at[1][0], at[2][0], ease(t - 1)) : lerp(at[2][0], w - 60, ease(t - 2));
          return (
            <>
              <g>{ORDER.map((o, q) => <g key={q} opacity={q === k ? 1 : 0.5}><rect x={10} y={12 + q * 32} width={222} height={30} fill="#f6f8fa" stroke="#59636f" /><rect x={10} y={12 + q * 32} width={6} height={30} fill={TINT[q]} /><text x={24} y={32 + q * 32} fontSize={13} fill="#1b2430" style={mono}>{o}</text>{q < 2 && <path d={`M4 ${43 + q * 32}H238`} stroke={C.bad} strokeWidth={1.6} strokeDasharray="5 4" />}</g>)}<Label x={121} y={130} color="#8b949e">il flusso, tagliato in record</Label><path d={`M118 142V${at[0][1] - 32}`} stroke={TINT[k]} strokeWidth={2} strokeDasharray="3 5" /></g>
              <HashMill x={at[1][0] - 28} y={226} h={118} turn={t < 1 ? t * 9 : 0} ticket={hex(r.tag.slice(0, 3))} paper={clamp(t * 2 - 1)} /><KeyArt x={at[1][0] - 112} y={94} w={52} color="#2dd4bf" seed={shape(K0.MB)} /><Label x={at[1][0] - 112} y={122} mono bold color="#2dd4bf">M_B</Label>
              <CipherBox x={at[2][0]} y={226} w={140} label="AES" run={f(1)} keyKind="sym" keyColor={INK.bob} keySeed={shape(K0.EB)} /><Label x={at[2][0] + 54} y={98} mono bold color={INK.bob}>E_B</Label>
              <rect x={6} y={B - 10} width={w - 96} height={12} rx={6} fill="#1b222c" stroke="#59636f" />{Array.from({ length: Math.floor((w - 110) / 34) }, (_, q) => <circle key={q} cx={24 + q * 34} cy={B + 6} r={6} fill="#3a4552" stroke="#0b0f16" />)}
              {it(0, at[0][0], at[0][1] + 16, sw, 1)}{it(1, at[1][0], at[1][1], sw, clamp((t - 0.9) * 8))}{it(2, at[2][0], at[2][1], sw, clamp((t - 1.9) * 8))}
              {t > 0 && t < 3 && t % 1 > 0.02 && <g opacity={0.9}>{t < 2 ? <Sheet x={x} y={314} w={60} h={40} color={TINT[k]} lines={[]} /> : <Letter x={x} y={318} w={34} color="#8b98a8" />}</g>}
              <Pipe x={w - 88} y={316} w={90} h={78} /><Label x={w - 46} y={268} bold color="#c9d1d9">TCP</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${r.data.length} byte`, "di dati", TINT[k]], [`${r.tag.length} byte`, "di HMAC", "#9a3412"], [`${r.raw.length} byte`, "consegnati a TCP", "#8b98a8"]]} />
    </>
  );
}

// ---- Trudy sposta le scatole --------------------------------------------------------------------------------------------------------------
const TALK = [["bonifico", "a Carlo:"], ["10 euro."], ["bonifico", "a Dora:"], ["500 euro."]], SAY = TALK.map((x) => x.join(" ")), PLAN = { niente: [0, 1, 2, 3], scambia: [0, 3, 2, 1], toglie: [0, 3], ripete: [0, 1, 2, 3, 2, 3] };
export function deliver(trick, seq) {
  const sent = SAY.map((d, i) => hex(recordMac(K0.MB, seq ? i : null, bytes(d)))), got = []; let n = 0, stopped = false;
  for (const i of PLAN[trick]) { const good = !stopped && sent[i] === hex(recordMac(K0.MB, seq ? n : null, bytes(SAY[i]))); got.push({ i, n, good, skip: stopped }); if (!good) stopped = true; else n++; }
  return { got, stopped, read: got.filter((g) => g.good).map((g) => SAY[g.i]).join(" "), mac: sent };
}
const HUE = [INK.bob, "#2dd4bf", "#f59e0b", "#f472b6"];
const Box = ({ x, y, w, i, dark }) => <g opacity={dark ? 0.4 : 1}><rect x={x - w / 2 + 2} y={y - 22} width={w} height={48} rx={4} fill="#000" opacity={0.35} /><rect x={x - w / 2} y={y - 25} width={w} height={48} rx={4} fill="url(#q-cipher)" stroke={HUE[i]} strokeWidth={2} /><rect x={x - w / 2} y={y - 25} width={w} height={48} rx={4} fill="url(#q-noise)" />{TALK[i].map((s, k) => <text key={k} x={x} y={y + (TALK[i].length > 1 ? -4 + k * 17 : 4)} textAnchor="middle" fontSize={13} fontWeight={600} fill="#dbe5f0">{s}</text>)}</g>;
function Shuffle() {
  const [trick, setTrick] = useState("scambia"), [seq, setSeq] = useState(false), s = useStepper(2, { ms: 1300 }), t = s.t, d = deliver(trick, seq), plan = PLAN[trick], f = ease(clamp(t)), go = (fn) => (v) => { fn(v); s.restart(); };
  return (
    <>
      <Toggle label="Che cosa fa Trudy" value={trick} options={[["niente", "Niente"], ["scambia", "Scambia due record"], ["toglie", "Ne toglie due"], ["ripete", "Ne ripete due"]]} onChange={go(setTrick)} />
      <Toggle label="L'HMAC di ogni record copre" value={seq} options={[[false, "I dati"], [true, "I dati e il numero", "di sequenza"]]} onChange={go(setSeq)} />
      <Scene h={(w) => (w < 620 ? 604 : 442)} label={d.stopped ? "Alice si accorge che i record non sono in ordine" : `Alice legge: ${d.read}`}>
        {(w) => {
          const p = w < 620, per = p ? 4 : 6, gx = p ? 6 : 104, slot = (w - gx - 6) / per, bw = slot - (p ? 8 : 12), from = (i) => [gx + slot * (i + 0.5), p ? 136 : 62], to = (q) => [gx + slot * ((q % per) + 0.5), p ? 342 + Math.floor(q / per) * 82 : 290], TX = p ? 34 : 46, many = p && plan.length > 4;
          return (
            <>
              <Who id="bob" x={TX} y={p ? 80 : 94} h={p ? 66 : 84} name="" /><Who id="trudy" x={TX} y={p ? 262 : 208} h={p ? 66 : 84} name="" /><Who id="alice" x={TX} y={p ? 566 : 322} h={p ? 66 : 84} name="" />
              <Label x={p ? 70 : gx + 4} y={p ? 58 : 20} anchor="start" color="#8b949e">Bob manda quattro record, in quest'ordine</Label>
              {SAY.map((_, i) => <g key={i}><Box x={from(i)[0]} y={from(i)[1]} w={bw} i={i} /><text x={from(i)[0]} y={from(i)[1] + 40} textAnchor="middle" fontSize={13} fill={seq ? "#fcd34d" : "#59636f"} style={mono}>{seq ? `n. ${i}` : ""}</text></g>)}
              {plan.map((i, q) => { const a = from(i), b = to(q); return f > 0 && (!p || q < per) && <path key={q} d={`M${a[0]} ${a[1] + (seq ? 48 : 30)}C${a[0]} ${lerp(a[1], b[1], 0.55)} ${b[0]} ${lerp(a[1], b[1], 0.45)} ${b[0]} ${b[1] - 30}`} fill="none" stroke={HUE[i]} strokeWidth={2} strokeDasharray="4 5" opacity={0.65 * f} />; })}
              <rect x={p ? 62 : gx - 4} y={p ? 226 : 164} width={trick === "niente" ? 144 : p ? 206 : 322} height={24} rx={5} fill="#0b1119" opacity={0.9} /><Label x={p ? 70 : gx + 4} y={p ? 243 : 181} anchor="start" color="#fca5a5">{trick === "niente" ? "Trudy guarda e basta" : p ? "Trudy corregge i numeri di TCP" : "Trudy sposta i segmenti, e corregge i numeri di TCP"}</Label>
              {plan.map((i, q) => { const a = from(i), b = to(q), g = d.got[q], x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), u = clamp((t - 1) * plan.length - q), judged = u >= 1; return f > 0 && <g key={q}><Box x={x} y={y} w={bw} i={i} dark={judged && g.skip} />{judged && !g.skip && <g>{g.good ? <Check x={b[0] - (seq ? 20 : 0)} y={b[1] + 41} r={7} /> : <Cross x={b[0] - (seq ? 20 : 0)} y={b[1] + 41} r={6} />}{seq && <text x={b[0] - 6} y={b[1] + 46} fontSize={13} fontWeight={700} fill={g.good ? "#86efac" : "#fca5a5"} style={mono}>{`n. ${g.n}`}</text>}</g>}</g>; })}
              {t >= 2 && <Sheet x={p ? w / 2 + 30 : (w + gx) / 2} y={p ? (many ? 536 : 520) : 394} w={p ? w - 84 : w - gx - 10} h={p ? 92 : 62} head={d.stopped ? "Alice si ferma, e chiude" : "L'applicazione di Alice legge"} color={d.stopped ? C.ok : trick === "niente" ? C.ok : C.bad} lines={p ? wrap(d.read, 30) : [d.read]} size={p ? 13 : 14} />}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={trick === "niente" ? "Quattro record, quattro HMAC che tornano, il discorso giusto." : !seq ? { scambia: "Ogni HMAC torna, perché nessun record è stato **modificato**. Ma Carlo prende 500 euro, e Dora 10.", toglie: "Mancano due record, e nessuno se ne accorge: tutti quelli arrivati sono autentici. **Carlo prende 500 euro.**", ripete: "Gli ultimi due arrivano due volte, tutti con l'HMAC giusto. **Dora prende 1.000 euro.**" }[trick] : { scambia: "Alice si aspettava il numero **1**, ma l'HMAC di quel record è stato fatto con il **3**. I conti non tornano.", toglie: "Dopo lo 0 Alice conta 1. Il record che riceve è il **3**, e l'HMAC lo tradisce.", ripete: "Fino al terzo va tutto bene. Poi arriva di nuovo il **2**, mentre Alice è già a 4." }[trick]} /></p>
    </>
  );
}
const wrap = (s, n) => { const out = [""]; for (const x of s.split(" ")) { if ((out.at(-1) + x).length > n) out.push(""); out[out.length - 1] += `${x} `; } return out.map((r) => r.trimEnd()); };

// ---- un record vero, byte per byte --------------------------------------------------------------------------------------------------------------
export const ONE = pack(BOB, 0, 23, "N443 pezzi=01", some(77, 16));
const FIELD = [["tipo", "Tipo", 1, "#58a6ff"], ["versione", "Versione", 2, "#2dd4bf"], ["lunghezza", "Lunghezza", 2, "#f59e0b"], ["iv", "Vettore iniziale", 16, "#94a3b8"], ["dati", "Dati", 13, "#f472b6"], ["hmac", "HMAC", 32, "#fb923c"], ["resto", "Riempimento", 3, "#64748b"]];
const WHERE = FIELD.flatMap(([id, , n]) => Array(n).fill(id));
const ABOUT = (id, key) => ({
  tipo: "`17` in esadecimale è 23, e vuol dire **dati dell'applicazione**. 22 è un messaggio di handshake, 21 un avviso, compreso quello che chiude la connessione. È in chiaro: Trudy sa di che tipo è ogni record.",
  versione: "`03 03` vuol dire **TLS 1.2**. Sì, 3.3: i numeri continuano da SSL 3, e TLS 1.0 era il 3.1. In chiaro.",
  lunghezza: `\`00 40\` in esadecimale è **64**: tanti byte seguono. Alice ne ha bisogno per sapere dove finisce il record. In chiaro.`,
  iv: "Sedici byte a caso, in chiaro, per partire con il [CBC](#8.2.1i). Il libro qui non lo disegna, per semplicità: c'è da TLS 1.1 in poi.",
  dati: key ? "Con `E_B` Alice ritrova i tredici byte dell'ordine: **N443 pezzi=01**." : "Tredici byte dell'ordine, cifrati con `E_B`. Trudy non sa nemmeno **dove finiscono** i dati e dove comincia l'HMAC: i colori li vedi tu.",
  hmac: key ? `I 32 byte dell'HMAC. Alice lo rifà con \`M_B\`, i dati, il numero di sequenza e i primi tre campi: **coincide**.` : "Trentadue byte di HMAC-SHA-256, cifrati insieme ai dati.",
  resto: key ? "Tre byte che valgono 2: dicono quanti toglierne. AES lavora a blocchi da 16, e 13 + 32 fa 45: ne servivano altri 3." : "Riempimento per arrivare a un multiplo di 16. È cifrato anche lui.",
})[id];
function Hexed() {
  const [on, setOn] = useState("tipo"), [key, setKey] = useState(false), got = open(BOB, 0, ONE.raw), clear = [...ONE.head, ...ONE.iv, ...got.data, ...got.tag, ...Array(got.pad).fill(got.pad - 1)], show = key ? clear : ONE.raw;
  return (
    <>
      <Toggle label="Il campo" value={on} options={FIELD.map(([id, name]) => [id, name])} onChange={setOn} />
      <Toggle label="Chi guarda" value={key} options={[[false, "Trudy, dal cavo"], [true, "Alice, con le chiavi"]]} onChange={setKey} />
      <Scene h={(w) => { const per = w < 620 ? 8 : 16; return Math.ceil(69 / per) * (w < 620 ? 38 : 42) + 58; }} label="I 69 byte di un record TLS">
        {(w) => {
          const p = w < 620, per = p ? 8 : 16, cw = Math.min(p ? 42 : 50, (w - 16) / per), rh = p ? 38 : 42, x0 = (w - per * cw) / 2, y0 = 34, hidden = (id) => !["tipo", "versione", "lunghezza", "iv"].includes(id);
          return (
            <>
              <Label x={x0} y={20} anchor="start" color="#8b949e">{key ? "69 byte, dopo aver usato la chiave E_B" : "69 byte, come passano sul cavo"}</Label>
              {show.map((b, i) => { const id = WHERE[i], [, , , color] = FIELD.find((q) => q[0] === id), x = x0 + (i % per) * cw, y = y0 + Math.floor(i / per) * rh, sel = id === on, letter = key && id === "dati", noise = !key && hidden(id); return <g key={i} onClick={() => setOn(id)} style={{ cursor: "pointer" }} opacity={sel ? 1 : 0.86}><rect x={x + 1.5} y={y + 1.5} width={cw - 3} height={rh - 5} rx={4} fill={noise ? "#26303c" : color} fillOpacity={noise ? 1 : sel ? 0.95 : 0.3} stroke={sel ? "#fff" : color} strokeWidth={sel ? 2.4 : 1.4} />{noise && <rect x={x + 1.5} y={y + 1.5} width={cw - 3} height={rh - 5} rx={4} fill="url(#q-noise)" />}<text x={x + cw / 2} y={y + rh / 2 + 4} textAnchor="middle" fontSize={letter ? 17 : 15} fontWeight={700} fill={noise || !sel ? "#dbe5f0" : "#0b0f16"} style={mono}>{letter ? (b === 32 ? "␣" : String.fromCharCode(b)) : hex([b])}</text></g>; })}
            </>
          );
        }}
      </Scene>
      <p className="now"><Inline text={ABOUT(on, key)} /></p>
    </>
  );
}

// ---- TLS taglia il flusso di TCP -----------------------------------------------------------------------------------------------------------------------
export const STREAM = ORDER.flatMap((_, k) => boxed(k).raw), SEGS = [40, 112, 170, STREAM.length], SIZES = ORDER.map((_, k) => boxed(k).raw.length);
export const arrived = (n) => { const c = cutRecords(STREAM.slice(0, n)); return { ...c, texts: c.records.map((r, k) => { const o = open(BOB, k, r); return o.ok ? text(o.data).trim() : null; }) }; };
function Tape() {
  const [n, setN] = useState(112), a = arrived(n), done = a.records.reduce((s, r) => s + r.length, 0), miss = a.needs ? a.needs - a.left : null;
  return (
    <>
      <Slider label="Byte arrivati da TCP" value={n} show={`${n} di ${STREAM.length}`} min={0} max={STREAM.length} onChange={setN} />
      <Scene h={(w) => (w < 620 ? 420 : 300)} label={`${a.records.length} record interi, ${a.left} byte in attesa`}>
        {(w) => {
          const p = w < 620, x = (b) => 8 + (b * (w - 16)) / STREAM.length, y1 = 34, y2 = p ? 130 : 128; let from = 0, at = 0;
          return (
            <>
              <Label x={8} y={22} anchor="start" color="#8b949e">{p ? "come li ha spezzati TCP" : "I segmenti, come li ha spezzati TCP"}</Label>
              {SEGS.map((to, k) => { const a0 = from, full = n >= to, part = n > a0; from = to; return <g key={k} opacity={part ? 1 : 0.25}><rect x={x(a0) + 1} y={y1} width={x(to) - x(a0) - 2} height={42} rx={3} fill="url(#t-kraft)" stroke="#6f5330" strokeDasharray={full ? undefined : "4 4"} /><text x={(x(a0) + x(to)) / 2} y={y1 + 26} textAnchor="middle" fontSize={13} fontWeight={700} fill="#3d2c14">{p ? to - a0 : `${to - a0} byte`}</text></g>; })}
              <Label x={8} y={y2 - 12} anchor="start" color="#8b949e">{p ? "come li ritaglia TLS" : "Gli stessi byte, come li ritaglia TLS leggendo la lunghezza"}</Label>
              {SIZES.map((len, k) => { const a0 = at, whole = k < a.records.length, open5 = n >= a0 + 5; at += len; return <g key={k}><rect x={x(a0) + 1} y={y2} width={x(a0 + len) - x(a0) - 2} height={52} rx={3} fill="#10161e" stroke={whole ? C.ok : "#3a4552"} strokeWidth={whole ? 2.4 : 1.4} strokeDasharray={whole ? undefined : "4 4"} />{n > a0 && <rect x={x(a0) + 1} y={y2} width={Math.max(2, x(Math.min(n, a0 + len)) - x(a0) - 2)} height={52} rx={3} fill="url(#q-cipher)" />}{n > a0 && <rect x={x(a0) + 1} y={y2} width={Math.max(2, x(Math.min(n, a0 + 5)) - x(a0) - 1)} height={52} fill="#f59e0b" />}{open5 && <text x={(x(a0 + 5) + x(a0 + len)) / 2} y={y2 + 31} textAnchor="middle" fontSize={13} fontWeight={700} fill={whole ? "#86efac" : "#fcd34d"} style={mono}>{p ? `${len}` : `5 + ${len - 5}`}</text>}</g>; })}
              <path d={`M${x(n)} ${y1 - 6}V${y2 + 60}`} stroke="#fff" strokeWidth={2} /><path d={`M${x(n)} ${y1 - 2}l-6 -9h12z`} fill="#fff" />
              <Who id="alice" x={p ? 32 : 46} y={p ? 372 : 282} h={p ? 88 : 78} name="" />
              {ORDER.map((_, k) => { const X = p ? w / 2 + 28 : 98 + ((w - 104) / 3) * (k + 0.5), Y = p ? 232 + k * 62 : 238, W = p ? w - 84 : (w - 104) / 3 - 10, ok = a.texts[k]; return ok ? <Sheet key={k} x={X} y={Y} w={W} h={54} head={`record ${k}, HMAC giusto`} color={C.ok} lines={[ok.slice(0, Math.floor((W - 18) / 7.9))]} size={13} /> : <g key={k}><rect x={X - W / 2} y={Y - 27} width={W} height={54} rx={4} fill="none" stroke="#3a4552" strokeDasharray="5 5" /><Label x={X} y={Y + 5} color={k === a.records.length && n > done ? "#fcd34d" : "#59636f"}>{k !== a.records.length || n <= done ? "non ancora" : miss ? `mancano ${miss} byte` : "manca l'intestazione"}</Label></g>; })}
            </>
          );
        }}
      </Scene>
    </>
  );
}

const P = "8.6 TLS";
export const scenes = { chiavi: () => <><Defs8 /><Ingot /></>, pellicola: () => <><Defs8 /><Film /></>, nastro: () => <><Defs8 /><Line /></>, scambio: () => <><Defs8 /><Shuffle /></>, record: () => <><Defs8 /><Hexed /></>, flusso: () => <><Defs8 /><Tape /></> };
export const checks = [
  { name: "quattro chiavi: 32, 32, 16 e 16 byte", got: () => Object.values(derive("taglio", false)).map((k) => k.length), want: [32, 32, 16, 16] },
  { name: "affettando, un bit del segreto cambia una chiave sola", got: () => moved("taglio"), want: { MB: 0, MA: 1, EB: 0, EA: 0 } },
  { name: "con la macina le cambia tutte, per circa metà", got: () => { const d = moved("tls"); return [d.MB / 256, d.MA / 256, d.EB / 128, d.EA / 128].every((x) => x > 0.35 && x < 0.65); }, want: true },
  { name: "film: con un HMAC per record il danno si vede subito", got: () => [watch(6, true), watch(6, false)], want: [{ stop: 6, late: 0 }, { stop: 24, late: 90 }] },
  { name: "senza numero di sequenza Trudy riesce in tutte e tre le mosse", got: () => ["scambia", "toglie", "ripete"].map((k) => deliver(k, false).stopped), want: [false, false, false] },
  { name: "scambio: Carlo prende 500, Dora 10", got: () => deliver("scambia", false).read, want: "bonifico a Carlo: 500 euro. bonifico a Dora: 10 euro." },
  { name: "con il numero di sequenza Alice se ne accorge sempre, e mai per sbaglio", got: () => ["niente", "scambia", "toglie", "ripete"].map((k) => deliver(k, true).stopped), want: [false, true, true, true] },
  { name: "il record: 5 byte in chiaro, 64 dopo, e si riapre", got: () => { const o = open(BOB, 0, ONE.raw); return [ONE.raw.length, hex(ONE.head), o.ok, text(o.data)]; }, want: [69, "1703030040", true, "N443 pezzi=01"] },
  { name: "il flusso intero torna in tre record, tutti autentici", got: () => arrived(STREAM.length).texts, want: ORDER },
  { name: "a metà strada: un record intero, il secondo aspetta", got: () => { const a = arrived(112); return [a.records.length, a.texts[0], a.left]; }, want: [1, ORDER[0], 112 - SIZES[0]] },
];
export const lessons = [
  {
    id: "8.6.1b", n: "8.6.1", part: P, title: "Quattro chiavi da un segreto", subtitle: "La derivazione delle chiavi", pages: "29",
    open: `Bob e Alice hanno il Master Secret, e nessun altro ce l'ha. Potrebbero usarlo così com'è: la stessa chiave per cifrare e per controllare, in tutte e due le direzioni. Funzionerebbe. Ma chi progetta protocolli ha imparato a sue spese una regola: **una chiave, un mestiere**. Perciò da quel segreto solo ne ricavano quattro.`,
    blocks: [
      { type: "text", ref: "8.6.1+2", title: "Una per verso, una per mestiere", body: `Il libro dice che è considerato **più sicuro** che Alice e Bob usino chiavi diverse fra loro, e chiavi diverse per cifrare e per controllare l'integrità. Due per due fa quattro.

| Chiave | A che cosa serve | Per i dati che vanno |
| \`E_B\` | cifrare | da Bob ad Alice |
| \`M_B\` | calcolare l'**HMAC** | da Bob ad Alice |
| \`E_A\` | cifrare | da Alice a Bob |
| \`M_A\` | calcolare l'**HMAC** | da Alice a Bob |

L'HMAC è quello della [8.3.2](#8.3.2): un'impronta con dentro una chiave. Ognuno dei due ha **tutte e quattro** le chiavi. Con due scrive, con le altre due legge.` },
      { type: "text", title: "Affettare, o macinare", body: `Nel quasi-TLS basta **affettare** l'MS in quattro pezzi. TLS vero fa qualcosa di più complicato: passa il segreto da una funzione costruita con HMAC, la *key derivation function*, che sforna tutti i byte che servono. In cambio ogni chiave dipende da **tutto** il segreto.

Alla fine di questa fase Alice e Bob hanno le stesse quattro chiavi, calcolate ognuno per conto proprio.` },
      { type: "scene", id: "chiavi", title: "Dal lingotto alle chiavi", intro: "Guarda il taglio. Poi cambia un bit del segreto, prima in un modo e poi nell'altro.", caption: "In rosso i byte cambiati. I conti sono veri: la macina è la funzione di TLS 1.2." },
      { type: "text", title: "Perché proprio quattro", body: `Il libro non si ferma sul motivo. È questo. Se la chiave fosse la stessa nei due versi, Trudy potrebbe prendere un messaggio di Bob e rispedirlo **a Bob**. Risulterebbe autentico, come se l'avesse scritto Alice.

Separare i mestieri, invece, limita i danni: se un giorno si scopre un difetto nel modo di cifrare, le chiavi dell'integrità non ne risentono.` },
      { type: "check", id: "c-chiavi", q: "Alice ha appena ricevuto un record da Bob. Quali chiavi le servono per leggerlo e controllarlo?", answer: 2, options: [
        ["`E_A` e `M_A`, le sue", "Con quelle scrive lei. Bob non le ha usate per questo record."],
        ["`K_A−`, la sua chiave privata", "La chiave privata è servita una volta sola, nell'handshake, per aprire l'EMS. Da qui in poi si usano solo chiavi simmetriche."],
        ["`E_B` e `M_B`, quelle dei dati di Bob", "Sono simmetriche: la stessa chiave cifra e decifra, calcola e verifica. Per questo ognuno ha tutte e quattro."]] },
      { type: "work", body: "La stessa funzione ti serve ogni volta che da un segreto solo ne vuoi diversi: uno per i cookie, uno per i link d'invito, uno per i token. In Node è `crypto.hkdfSync(\"sha256\", segreto, sale, \"cookie\", 32)`: cambi l'etichetta e ottieni un'altra chiave. Non usarla però per le **password** degli utenti. Lì serve una funzione lenta apposta, come Argon2 o scrypt." },
    ],
    recap: ["Quattro chiavi: una per cifrare e una per l'HMAC, in ognuna delle due direzioni.", "Le calcolano tutti e due, dallo stesso segreto. Sul cavo non passa niente.", "Nel quasi-TLS si taglia l'MS. In TLS vero ogni chiave dipende da tutto il segreto."],
    words: [["Derivazione delle chiavi (key derivation)", "Ricavare più chiavi da un segreto solo."], ["E_B, E_A", "Le chiavi di cifratura per i dati di Bob e per quelli di Alice."], ["M_B, M_A", "Le chiavi con cui si calcolano gli HMAC, una per verso."]],
  },
  {
    id: "8.6.1c", n: "8.6.1", part: P, title: "Un record alla volta", subtitle: "Dove si attacca l'HMAC, e un numero che non viaggia", pages: "29–30",
    open: `Le chiavi ci sono, si può parlare. TCP però non consegna messaggi: consegna un **flusso di byte**, che può durare un secondo o tutta la notte. La cifratura può lavorare al volo, man mano che i byte passano. L'HMAC no, perché è un conto che si fa su un testo finito. E allora, **dove lo mettiamo?**`,
    blocks: [
      { type: "text", ref: "8.6.1+3", title: "Non in fondo", body: `Il primo istinto è metterlo alla fine, quando la sessione si chiude. Vorrebbe dire usare dati non controllati per tutto il tempo, e scoprire solo all'ultimo se erano buoni.` },
      { type: "scene", id: "pellicola", title: "Due ore di film", intro: "Trudy rovina un pezzo del film che Bob sta guardando. Scegli quale, e dove sta l'HMAC." },
      { type: "text", title: "Un HMAC per ogni pezzo", body: `TLS spezza il flusso in **record**, attacca un HMAC a ognuno, e poi cifra le due cose **insieme**.

1. L'HMAC si calcola dai dati del record e dalla chiave \`M_B\`.
2. Il pacchetto \`record + HMAC\` si cifra con la chiave \`E_B\`.
3. Il risultato va a TCP, che lo porta a destinazione come farebbe con qualunque altro byte.` },
      { type: "scene", id: "nastro", title: "La catena di montaggio di Bob", intro: "Segui una riga dell'ordine fino al tubo di TCP.", caption: "HMAC-SHA-256 e AES in CBC, calcolati qui con le chiavi della lezione prima. Oltre a dati e HMAC viaggiano un'intestazione e qualche byte di servizio: li vedi nella prossima." },
      { type: "text", title: "Ogni pezzo è autentico, il discorso no", body: `Si è fatta molta strada, ma non basta. Trudy fa la **woman-in-the-middle**: sta fra Bob e Alice, e può inserire, togliere e sostituire segmenti TCP. Aprire i record non sa. **Spostarli** sì.

Prende due segmenti, ne scambia l'ordine, e corregge i numeri di sequenza di TCP, che non sono cifrati. Mettiamo che ogni segmento porti un record.

1. Il TCP di Alice trova i numeri in fila, e passa i due record a TLS.
2. TLS li decifra.
3. TLS controlla i due HMAC, e **tornano tutti e due**: nessun record è stato modificato.
4. TLS consegna i dati all'applicazione. Nell'ordine sbagliato.` },
      { type: "scene", id: "scambio", title: "Trudy sposta le scatole", intro: "Prova le sue tre mosse. Poi fai entrare nel conto il numero di sequenza.", caption: "Le scritte dentro le scatole le vedi solo tu. A Trudy basta sapere che quella corta è l'importo." },
      { type: "text", title: "Un numero che non viaggia", body: `La soluzione sono i **numeri di sequenza**, ma di TLS. Bob tiene un contatore, che parte da zero e cresce di uno a ogni record. Nel record **non lo scrive**. Lo fa entrare nel conto dell'HMAC, che diventa l'impronta di tre cose: i dati, la chiave \`M_B\`, il numero corrente.

Alice conta anche lei. Per verificare un record usa il numero che **si aspetta**. Se Trudy ne ha tolto, scambiato o ripetuto uno, i due conti non coincidono più. E lei non può rimediare, perché per rifare l'HMAC le serve \`M_B\`.` },
      { type: "check", id: "c-seq", q: "TCP ha già i suoi numeri di sequenza. Perché TLS ne tiene altri?", answer: 0, options: [
        ["Perché quelli di TCP sono in chiaro, e Trudy li può riscrivere", "Servono a riordinare i segmenti quando la rete li mescola per caso. Contro chi li mescola apposta non proteggono niente."],
        ["Perché TCP può perdere dei segmenti", "Se ne perde uno lo rispedisce: a TLS i byte arrivano sempre tutti e in ordine, se nessuno ci mette le mani."],
        ["Perché quelli di TCP contano i byte e non i record", "È vero, ma non è il motivo. Anche se contassero i record, Trudy potrebbe cambiarli."]] },
      { type: "work", body: "I tuoi webhook hanno lo stesso punto debole. Un HMAC dice che il messaggio è autentico, non che è **nuovo**: chi lo registra può rimandartelo dieci volte. Per questo Stripe fa entrare nel conto anche l'ora di invio. Tu scarta quelli più vecchi di cinque minuti, e tieni un elenco degli `id` già elaborati." },
    ],
    recap: ["Il flusso si spezza in record. Ognuno ha il suo HMAC, e i due si cifrano insieme.", "HMAC giusti non bastano: i record si possono scambiare, togliere, ripetere.", "Il numero di sequenza entra nell'HMAC ma non viaggia. Chi riceve lo conosce già."],
    words: [["Record", "Il pezzo di flusso che TLS protegge e spedisce in una volta."], ["Woman-in-the-middle", "Chi sta in mezzo e può cambiare il traffico, non solo ascoltarlo. Di solito si dice *man-in-the-middle*."], ["Numeri di sequenza di TLS", "Un contatore dei record, incluso nell'HMAC e mai trasmesso."]],
  },
  {
    id: "8.6.1d", n: "8.6.1", part: P, title: "Com'è fatto un record", subtitle: "Cinque campi, e tre si leggono dal cavo", pages: "30–31",
    open: `Adesso apriamo un record, byte per byte. È quello che vedresti catturando il traffico del tuo browser con un programma come Wireshark. Il libro gli dà cinque campi. Tre sono in chiaro, quindi li legge anche Trudy, e vale la pena di sapere **che cosa ci trova**.`,
    blocks: [
      { type: "text", ref: "8.6.1+4", title: "Cinque campi", body: `| Campo | Quanto è lungo | Che cosa dice |
| Tipo | 1 byte | se è un messaggio dell'handshake o se porta dati. Serve anche a chiudere la connessione |
| Versione | 2 byte | quale TLS |
| Lunghezza | 2 byte | quanti byte seguono |
| Dati | quanto serve | il pezzo di flusso |
| HMAC | 32 byte, con SHA-256 | l'impronta con la chiave |

I primi tre **non sono cifrati**. Dati e HMAC sì, insieme: con \`E_B\`, se a scrivere è Bob.` },
      { type: "scene", id: "record", fig: "8.26", title: "Sessantanove byte", intro: "Scegli un campo, o toccane uno. Poi guarda gli stessi byte con gli occhi di Alice.", caption: "Porta la prima riga dell'ordine, tredici byte. È fatto come lo farebbe OpenSSL, byte per byte." },
      { type: "text", title: "A che cosa serve la lunghezza", body: `TCP non conserva i confini: quello che Bob ha scritto in tre volte può arrivare ad Alice in due pezzi, o in sette. TLS legge i primi cinque byte, guarda la lunghezza, e sa **dove finisce** il record. Finché non è arrivato tutto aspetta, perché l'HMAC si controlla solo su un record intero.` },
      { type: "scene", id: "flusso", title: "Dove tagliare", intro: "Fai arrivare i byte poco alla volta.", caption: "In arancione i cinque byte in chiaro. I tagli di TCP sono inventati, le lunghezze dei record no." },
      { type: "check", id: "c-record", q: "Sulla rete dell'ufficio qualcuno registra tutto il traffico. Tu apri una pagina in `https`. Che cosa può sapere?", answer: 1, options: [
        ["Niente: è tutto cifrato", "I dati sì. Ma indirizzi IP, tempi e lunghezze viaggiano in chiaro."],
        ["Con quale server parli, quando, e quanti byte vi scambiate", "Dalle sole dimensioni a volte si indovina quale pagina hai aperto."],
        ["L'indirizzo completo della pagina, ma non il contenuto", "Il percorso è dentro la richiesta HTTP, e quella è cifrata tutta intera."]] },
      { type: "work", body: "TLS nasconde **che cosa** dici, non **che** stai parlando. Di solito si vede anche il nome del sito, che il browser scrive in chiaro nel primo messaggio (il campo *SNI*), perché il server deve sapere quale certificato mostrare. Percorso, parametri e cookie no, quelli sono al sicuro. Ma solo sul cavo: un token messo nell'URL finisce lo stesso nei log del server e nella cronologia del browser." },
    ],
    recap: ["Tipo, versione e lunghezza sono in chiaro. Dati e HMAC sono cifrati insieme.", "La lunghezza dice a TLS dove tagliare il flusso di TCP, che non conserva i confini.", "Chi ascolta vede indirizzi, tempi e dimensioni, ma non il contenuto."],
    words: [["Tipo", "Il campo che distingue handshake, dati e avvisi, compresa la chiusura."], ["Lunghezza", "Quanti byte seguono l'intestazione."], ["SNI (Server Name Indication)", "Il nome del sito, scritto nel primo messaggio dell'handshake."]],
  },
];
