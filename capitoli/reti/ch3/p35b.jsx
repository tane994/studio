// Sezione 3.5, seconda metà: affidabilità, controllo di flusso, apertura e chiusura
import { useReducer, useState } from "react";
import { C, Hint, Inline, Slider, Stats, Stepper, Story, Tick, Toggle, Trace, clamp, ease, lerp, num, useStepper, useWidth } from "base";
import { Cable, Door, Flow, Label, Laptop, Letter, Rack, Scene, Timeline, along } from "kit";
import { Bubble, Check, Clock, Cross, Defs3, Firewall, HashMill, Key, Lamp, Person, Ram } from "./draw.jsx";
import { ackOf } from "./p35a.jsx";

const TCP = C.client;

// ---- modelli -------------------------------------------------------------------------------------------
// Il mittente semplificato della figura 3.33: tre eventi, due variabili, un timer
const SIZES = [8, 20, 15, 6, 16];
export const start = { base: 92, next: 92, segs: [], timer: false, resent: null, last: null, n: 0, note: "Premi un evento." };
export function sender(old, e) {
  if (e.type === "reset") return start;
  const s = { ...old, n: old.n + 1, fly: null };
  if (e.type === "dati") {
    const len = SIZES[s.segs.length % SIZES.length];
    return { ...s, segs: [...s.segs, [s.next, len]], next: s.next + len, timer: true, resent: null, last: "dati", fly: [`seq ${s.next}, ${len} byte`, TCP], note: `Parte il segmento ${s.next} con ${len} byte. ${s.timer ? "Il timer stava già andando: resta quello del più vecchio." : "Il timer era fermo: parte adesso."}` };
  }
  if (e.type === "timer") return { ...s, timer: true, resent: s.base, last: "timer", fly: [`seq ${s.base}, di nuovo`, C.cache], note: `Il timer è scaduto. Si rispedisce **solo** il ${s.base}, il più vecchio non confermato, e il timer riparte.` };
  if (e.y <= s.base) return { ...s, resent: null, last: "ack", fly: [`ack ${e.y}`, C.server], note: `Riscontro ${e.y}: non conferma niente di nuovo.` };
  const left = s.next > e.y;
  return { ...s, base: e.y, timer: left, resent: null, last: "ack", fly: [`ack ${e.y}`, C.server], note: `Riscontro ${e.y}: tutto quello che viene prima è arrivato. ${left ? "Resta qualcosa da confermare: il timer riparte." : "Non resta niente in sospeso: il timer si ferma."}` };
}

// Un trasferimento intero, dalle stesse regole. Il tempo si misura in viaggi di sola andata.
// lose: { data: [quale segmento], ack: [quale riscontro] } contano solo la prima volta; slow: gli ACK trovano coda
export function transfer({ segs, lose = {}, timeout = 2.6, gap = 0.5, fast = false, slow = false }) {
  const messages = [], marks = [], end = segs.at(-1)[0] + segs.at(-1)[1], sent = new Set(), got = [], queue = [];
  let base = segs[0][0], timer = null, wait = timeout, dup = 0, acks = 0, resent = 0, done = 0, highest = base, fastDone = false;
  const at = (t, run) => queue.push({ t, run }), shift = segs[0][0];
  const clock = (t) => { const token = { t }; timer = token; const w = wait; at(t + w, (now) => { if (timer !== token) return; marks.push({ at: token.t, to: now, fired: true }); wait *= 2; go(segs.findIndex((x) => x[0] === base), now, true); clock(now); }); };
  const halt = (now) => { if (timer) marks.push({ at: timer.t, to: now, fired: false }); timer = null; };
  function go(i, t, again) {
    const [seq, len] = segs[i], lost = !again && lose.data?.includes(i);
    messages.push({ from: "a", to: "b", at: t, took: 1, label: `seq ${seq}, ${len} byte`, short: `${seq}`, lost, color: again ? C.cache : TCP, again, i });
    if (again) resent++;
    highest = Math.max(highest, seq + len);
    if (!timer) clock(t);
    if (!lost) at(t + 1, (now) => {
      got.push([seq - shift, seq - shift + len - 1]);
      const y = ackOf(got) + shift, k = acks++, gone = lose.ack?.includes(k), took = slow && k < 2 ? 2.4 : 1;
      messages.push({ from: "b", to: "a", at: now, took, label: `ack ${y}`, short: `${y}`, lost: gone, y });
      if (!gone) at(now + took, (then) => hear(y, then));
    });
  }
  function hear(y, t) {
    if (y > base) { base = y; dup = 0; wait = timeout; halt(t); if (base < highest) clock(t); if (base === end) done = t; }
    else if (y === base && fast && ++dup === 3 && !fastDone) { fastDone = true; go(segs.findIndex((x) => x[0] === y), t, true); }
  }
  segs.forEach((_, i) => at(i * gap, (t) => go(i, t, false)));
  for (let n = 0; queue.length && n < 200; n++) { queue.sort((a, b) => a.t - b.t); const e = queue.shift(); e.run(e.t); }
  messages.sort((a, b) => a.at - b.at);
  return { messages, marks, resent: messages.filter((m) => m.again).map((m) => segs[m.i][0]), done, total: Math.max(...messages.map((m) => m.at + m.took)) + 0.25 };
}
const TWO = [[92, 8], [100, 20]], FIVE = [[92, 8], [100, 20], [120, 15], [135, 6], [141, 16]];
export const CASES = {
  ack: { name: "Si perde il riscontro", run: { segs: [[92, 8]], lose: { ack: [0] } }, fig: "3.34" },
  tardi: { name: "I riscontri tardano", run: { segs: TWO, slow: true }, fig: "3.35" },
  cumulo: { name: "Si perde il primo di due riscontri", run: { segs: TWO, lose: { ack: [0] } }, fig: "3.36" },
  dati: { name: "Si perde il primo segmento", run: { segs: TWO, lose: { data: [0] } } },
};

// Le copie spedite mentre il collegamento è interrotto
export function copies({ outage, double, first = 0.75 }) {
  const list = [];
  let t = 0, w = first;
  while (t < outage) { t += w; list.push(t); if (double) w *= 2; }
  return { wasted: list.filter((x) => x < outage).length, back: t, list };
}

// Che cosa risponde chi riceve (tabella 3.2). before: i byte già in ordine; now: il segmento che arriva
export const POLICY = {
  atteso: { name: "Quello atteso", have: [[0, 999]], now: [1000, 1999], wait: true, text: "È il segmento giusto, e tutto il resto è già confermato. Nessuna fretta: si aspettano **fino a 500 ms**, nel caso ne arrivi un altro da confermare insieme. Se non arriva, parte il riscontro." },
  secondo: { name: "Quello atteso, e un altro aspetta", have: [[0, 999]], held: [1000, 1999], now: [2000, 2999], text: "È il secondo di fila senza riscontro. Si risponde **subito**, con un riscontro solo che li conferma tutti e due." },
  buco: { name: "Uno troppo avanti", have: [[0, 999]], now: [2000, 2999], text: "In mezzo manca qualcosa. Si manda **subito un ACK duplicato**: ripete il numero del byte che si sta ancora aspettando." },
  tappo: { name: "Quello che riempie il buco", have: [[0, 999], [2000, 2999]], now: [1000, 1999], text: "Riempie il buco, partendo dal suo inizio. Si risponde **subito**, e il numero fa un salto in avanti." },
};
export const reply = (k) => ackOf([...POLICY[k].have, ...(POLICY[k].held ? [POLICY[k].held] : []), POLICY[k].now]);

// Otto segmenti, alcuni persi: chi rispedisce che cosa? Restituisce il giro in cui riparte ogni segmento
export function resend(kind, lost) {
  if (!lost.length) return {};
  const first = Math.min(...lost), out = {};
  if (kind === "gbn") for (let i = first; i <= 8; i++) out[i] = 1;
  else [...lost].sort((a, b) => a - b).forEach((x, i) => (out[x] = kind === "tcp" ? i + 1 : 1));
  return out;
}

// Controllo di flusso. Un passo sono 100 ms, le quantità in KB; il viaggio dura un passo.
const BUF = 64, PUSH = 32;
export function flow({ read, control, steps = 60 }) {
  const log = [];
  let sent = 0, acked = 0, window = BUF, held = 0, fly = 0, lost = 0, got = 0, news = null;
  for (let i = 0; i <= steps; i++) {
    if (news) { acked = news.got; window = news.rwnd; }                          // il riscontro partito un passo fa
    const space = Math.max(0, BUF - held), over = Math.max(0, fly - space);
    held += fly - over; got += fly - over; lost += over;
    const taken = Math.min(read, held); held -= taken;
    news = { got: control ? got : sent, rwnd: BUF - held };
    const send = control ? Math.max(0, Math.min(PUSH, window - (sent - acked))) : PUSH;
    log.push({ held, rwnd: BUF - held, send, lost, taken });
    sent += send; fly = send;
  }
  return log;
}

// SYN flood: quante mezze connessioni restano in memoria
export const HOLD = 60;
export const half = ({ rate, slots, t }) => Math.min(slots, rate * Math.min(t, HOLD));
export const enough = (slots) => Math.ceil(slots / HOLD);
// Un SYN cookie giocattolo: una funzione hash (FNV-1a) di indirizzi, porte e di un segreto
export function cookie(a, pa, b, pb, secret) { let h = 2166136261; for (const c of `${a}|${pa}|${b}|${pb}|${secret}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; }
const WHO = ["198.51.100.24", 51324, "203.0.113.7", 443, "tramonto42"], COOKIE = cookie(...WHO);
export const accept = (ack) => ack === COOKIE + 1;

const ab = (wide) => [{ id: "a", name: "Host A", color: TCP, draw: (x, y, n) => <Laptop x={x} y={y} w={n ? 62 : wide || 86} /> }, { id: "b", name: "Host B", color: C.server, draw: (x, y, n) => <Rack x={x} y={y} h={n ? 58 : 74} /> }];

// ---- 3.5.4: il mittente, un evento alla volta ------------------------------------------------------------------
const CODE = [
  ["dati", ["quando l'applicazione consegna dati:", "    crea un segmento con numero NextSeqNum", "    se il timer è fermo, fallo partire", "    passa il segmento a IP", "    NextSeqNum = NextSeqNum + lunghezza dei dati"]],
  ["timer", ["quando scade il timer:", "    rispedisci il segmento non confermato più vecchio", "    fai ripartire il timer"]],
  ["ack", ["quando arriva un riscontro y:", "    se y > SendBase:", "        SendBase = y", "        se resta qualcosa in sospeso, fai ripartire il timer"]],
];
function SenderLab() {
  const [s, send] = useReducer(sender, start), open = s.segs.filter(([q, l]) => q + l > s.base), ends = open.map(([q, l]) => q + l), picks = [...new Set([ends[0], ends.at(-1)])].filter(Boolean), full = s.segs.length >= 9;
  return (
    <>
      <div className="controls"><button className="btn" onClick={() => send({ type: "dati" })} disabled={full}>L'applicazione consegna dati</button><button className="btn" onClick={() => send({ type: "timer" })} disabled={!s.timer}>Scade il timer</button>{(picks.length ? picks : ["…"]).map((y) => <button key={y} className="btn" disabled={y === "…"} onClick={() => send({ type: "ack", y })}>{y === "…" ? "Arriva un riscontro" : `Arriva ack ${y}`}</button>)}<button className="btn" onClick={() => send({ type: "reset" })} disabled={!s.segs.length}>Ricomincia</button></div>
      <Scene h={(w, n) => (n ? 266 : 262)} label={`SendBase ${s.base}, NextSeqNum ${s.next}, timer ${s.timer ? "acceso" : "fermo"}`}>
        {(w, n) => {
          const l = n ? 12 : 176, r = w - (n ? 12 : 24), span = Math.max(80, s.next - 92 + 14), X = (v) => l + ((v - 92) / span) * (r - l), y = n ? 98 : 62, h = 40, G = n ? 252 : 242, wire = [[n ? 64 : 140, G - 22], [r, G - 22]], mid = lerp(wire[0][0], wire[1][0], 0.55), far = (s.last === "ack" ? r : wire[0][0]) - mid;
          const flag = (v, name, color, up) => { const x = X(v), q = up ? y - 1 : y + h + 1, d = up ? -1 : 1; return <g><path d={`M${x} ${q + 3 * d}v${20 * d}`} stroke={color} strokeWidth={2} /><path d={`M${x} ${q}l-5 ${8 * d}h10z`} fill={color} /><Label x={x} y={up ? y - 29 : y + h + 40} anchor={x < l + 60 ? "start" : x > r - 60 ? "end" : "middle"} bold color={color}>{`${name} = ${v}`}</Label></g>; };
          return (
            <>
              <Laptop x={n ? 34 : 76} y={G} w={n ? 58 : 118} color={TCP} />
              <Clock x={n ? 30 : 76} y={n ? 32 : 44} r={n ? 18 : 24} f={s.timer ? 0.35 : 0} on={s.timer} color={s.last === "timer" ? C.bad : C.cache} /><Label x={n ? 58 : 76} y={n ? 38 : 92} anchor={n ? "start" : "middle"} color={s.timer ? "#fcd34d" : "#8b949e"}>{s.timer ? "timer acceso" : "timer fermo"}</Label>
              <rect x={l} y={y} width={r - l} height={h} rx={3} fill="#0a0d12" stroke="#3a4350" strokeDasharray="5 5" />
              {s.segs.map(([q, len], i) => { const ok = q + len <= s.base, again = s.resent === q, a = X(q), b = X(q + len); return <g key={i}><rect x={a} y={y} width={b - a - 2} height={h} fill={ok ? C.ok : again ? C.cache : TCP} opacity={ok ? 0.6 : 1} /><rect x={a} y={y} width={b - a - 2} height={h / 2} fill="url(#t-gloss)" />{b - a > 30 && <text x={(a + b) / 2 - 1} y={y + 26} textAnchor="middle" fontSize={14} fontWeight={700} fill="#0b0f16">{q}</text>}</g>; })}
              {flag(s.base, "SendBase", "#a7f3d0")}{flag(s.next, "NextSeqNum", "#9cc9ff", true)}
              <Cable points={wire} w={n ? 6 : 8} color={C.idle} lit={false} /><Label x={r} y={G} anchor="end" color="#8b949e">verso B</Label>
              {s.fly && <g key={s.n} className="fly" style={{ "--far": `${far}px` }}><Letter x={mid} y={G - 22} w={n ? 26 : 34} color={s.fly[1]} label={s.fly[0]} /></g>}
            </>
          );
        }}
      </Scene>
      <p className="now" aria-live="polite"><Inline text={s.note} /></p>
      <pre className="trace code">{CODE.map(([k, lines]) => <span key={k} data-on={s.last === k ? "" : undefined}>{lines.join("\n")}</span>)}</pre>
    </>
  );
}

// ---- 3.5.4: gli scenari ------------------------------------------------------------------------------------------------
const caseTold = {
  ack: "B aveva ricevuto tutto, ma il suo riscontro si è perso. Per A è come se si fosse perso il segmento: il timer scade e lui rispedisce. B guarda il numero di sequenza, riconosce dati che ha già, e **li butta**.",
  tardi: "I riscontri ci sono, ma arrivano dopo lo scadere del timer. A rispedisce **soltanto il 92** e fa ripartire il timer. Prima che scada di nuovo arriva l'ack 120: il segmento 100 non viene rispedito.",
  cumulo: "L'ack 100 si perde, ma l'ack 120 arriva in tempo. E dice «ho tutto fino al 119». A non rispedisce **niente**: il riscontro cumulativo ha coperto anche quello perso.",
  dati: "Questa volta si perde davvero un segmento. B riceve il 100 e lo tiene da parte, ma continua a chiedere il 92. Rispedito il 92, il riscontro **salta** a 120.",
};
function Cases() {
  const [k, setK] = useState("ack"), r = transfer(CASES[k].run), n = Math.ceil(r.total * 5), s = useStepper(n, { ms: 190 }), t = Math.min(r.total, s.t / 5);
  return (
    <>
      <Toggle value={k} onChange={(v) => { setK(v); s.restart(); }} options={Object.entries(CASES).map(([id, c]) => [id, c.name])} />
      <Timeline key={k} label={caseTold[k].replace(/\*\*/g, "")} t={t} end={r.total} px={66} top={100} actors={ab()} messages={r.messages.map((m) => ({ ...m, where: m.lost ? (m.from === "a" ? 0.3 : 0.44) : m.again && k === "tardi" ? 0.64 : m.from === "a" ? 0.28 : 0.35 }))}
        marks={r.marks.filter((m) => m.to - m.at > 0.3).map((m) => ({ at: m.at, to: m.to, x: "a", label: m.fired ? "timer: scade" : "timer: fermato", short: m.fired ? "scade" : "ferma", color: m.fired ? C.cache : "#6b7685" }))} />
      <Stepper s={s} />
      <p className="now"><Inline text={caseTold[k]} /></p>
      <Stats items={[[num(r.resent.length), r.resent.length === 1 ? `segmento rispedito: il ${r.resent[0]}` : r.resent.length ? `segmenti rispediti: ${r.resent.join(", ")}` : "segmenti rispediti", C.cache]]} />
    </>
  );
}

// Quali tentativi portano scritto il secondo: quello buono sempre, gli altri solo se c'è posto prima del successivo
const named = (row, X) => { const keep = new Set([row.list.length - 1]); let next = X(row.list.at(-1)); if (row.double) for (let i = row.list.length - 2; i >= 0; i--) if (next - X(row.list[i]) > 36) { keep.add(i); next = X(row.list[i]); } return keep; };

// ---- 3.5.4: raddoppiare ----------------------------------------------------------------------------------------------------
function Doubling() {
  const [outage, setOutage] = useState(10), end = 32, rows = [[false, "Attesa fissa: 0,75 s"], [true, "Attesa che raddoppia"]].map(([double, name]) => ({ name, double, ...copies({ outage, double }) }));
  return (
    <>
      <Slider label="Durata del guasto" min={1} max={25} value={outage} show={`${outage} s`} onChange={setOutage} />
      <Scene h={(w, n) => (n ? 252 : 250)} label={`Guasto di ${outage} secondi: ${rows[0].wasted} copie a vuoto con l'attesa fissa, ${rows[1].wasted} con quella che raddoppia`}>
        {(w, n) => {
          const l = n ? 12 : 24, r = w - (n ? 12 : 24), X = (v) => l + (v / end) * (r - l);
          return (
            <>
              <rect x={X(0)} y={24} width={X(outage) - X(0)} height={196} fill={C.bad} opacity={0.1} /><Label x={(X(0) + X(outage)) / 2} y={18} color="#fca5a5">{outage > 5 ? "collegamento interrotto" : "guasto"}</Label>
              {rows.map((row, k) => { const y = 82 + k * 92; return (
                <g key={k}>
                  <Label x={l} y={y - 32} anchor="start" bold color="#e2e8f0">{row.name}</Label>
                  <Cable points={[[l, y], [X(outage), y]]} w={7} color={C.bad} lit={false} opacity={0.75} /><Cable points={[[X(outage), y], [r, y]]} w={7} color={C.ok} />
                  <Letter x={l} y={y} w={n ? 14 : 22} color={TCP} />{row.list.map((v, i) => { const ok = v >= outage; return <g key={i}><Letter x={X(v)} y={y} w={n ? 14 : 22} color={ok ? C.ok : C.bad} />{!ok && <path d={`M${X(v) - 5} ${y - 5}l10 10m0 -10l-10 10`} stroke="#0b0f16" strokeWidth={2} />}{named(row, X).has(i) && <Label x={X(v)} y={y + 26} color={ok ? "#a7f3d0" : "#8b949e"}>{num(v, 2).replace(/,?0+$/, "")}</Label>}</g>; })}
                </g>
              ); })}
              <Label x={r} y={240} anchor="end" color="#8b949e">secondi</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[num(rows[0].wasted), "copie a vuoto, attesa fissa", C.bad], [num(rows[1].wasted), "copie a vuoto, attesa che raddoppia", C.cache], [`${num(rows[1].back - outage, 2)} s`, "di ritardo in più dopo il guasto, raddoppiando", C.ok]]} />
      <Hint>Raddoppiare spreca pochissimo mentre la rete è in crisi. Il prezzo è che, quando la rete si riprende, può passare un po' prima del tentativo successivo.</Hint>
    </>
  );
}

// ---- 3.5.4: la ritrasmissione rapida --------------------------------------------------------------------------------------------
export const quick = (fast) => transfer({ segs: FIVE, lose: { data: [1] }, timeout: 6, gap: 0.32, fast });
function Fast() {
  const [fast, setFast] = useState(true), r = quick(fast), n = Math.ceil(r.total * 4), s = useStepper(n, { ms: 170 }), t = Math.min(r.total, s.t / 4), acks = r.messages.filter((m) => m.y === 100), dups = acks.filter((m) => m.at + m.took <= t + 1e-6).length;
  return (
    <>
      <Toggle value={fast} onChange={(v) => { setFast(v); s.restart(); }} options={[[true, "Con la ritrasmissione rapida"], [false, "Solo con il timer"]]} />
      <Timeline key={String(fast)} label={`Il segmento 100 si perde. Recuperato dopo ${num(r.done / 2, 1)} RTT`} t={t} end={r.total} px={fast ? 66 : 58} top={100} actors={ab()} messages={r.messages.map((m) => ({ ...m, label: "", short: "" }))}
        notes={r.messages.map((m) => { const copy = m.y === 100 ? acks.indexOf(m) : 0; return m.from === "a" ? { at: m.at + (m.again && !fast ? 0.3 : 0), x: "a", dx: -12, anchor: "end", label: m.again ? "di nuovo il 100" : m.label, short: m.short, color: m.again ? "#fcd34d" : m.lost ? "#fca5a5" : "#9cc9ff" } : { at: m.at, x: "b", dx: 12, label: copy ? `ack 100, copia ${copy}` : m.label, short: m.short, color: "#c4b5fd" }; })}
        marks={r.marks.filter((m) => m.fired).map((m) => ({ at: m.at, to: m.to, x: "a", label: "timer", short: "timer", color: C.cache }))} />
      <Stepper s={s} />
      <Stats items={[[num(Math.max(0, dups - 1)), "ACK duplicati arrivati", C.server], [`${num(r.done / 2, 1)} RTT`, "per avere tutto confermato", C.ok]]} />
      <Trace>{fast ? "quando arriva un riscontro y:\n    se y > SendBase: come prima\n    altrimenti, è un duplicato:\n        conta quanti duplicati di y sono arrivati\n        se sono 3, rispedisci subito il segmento y" : "quando arriva un riscontro y:\n    se y > SendBase: come prima\n    altrimenti: niente"}</Trace>
      <Hint>{fast ? "Il primo ack 100 è normale. I tre dopo sono copie: ognuna dice «è arrivato qualcosa, ma non quello che aspettavo». Alla terza A non aspetta più il timer." : "Le stesse copie arrivano, ma A le ignora e resta fermo finché non scade il timer."}</Hint>
    </>
  );
}

// ---- 3.5.4: quando risponde chi riceve ----------------------------------------------------------------------------------------------
function Policy() {
  const [k, setK] = useState("atteso"), p = POLICY[k], y = reply(k), s = useStepper(20, { ms: 90 }), f = s.t / 20, land = clamp(f / 0.35), late = p.wait ? 0.92 : 0.45;
  return (
    <>
      <Toggle label="Arriva un segmento:" value={k} onChange={(v) => { setK(v); s.restart(); }} options={Object.entries(POLICY).map(([id, x]) => [id, x.name])} />
      <Scene h={(w, n) => (n ? 262 : 236)} label={p.text.replace(/\*\*/g, "")}>
        {(w, n) => {
          const l = n ? 12 : 40, r = w - (n ? 12 : 290), X = (v) => l + (v / 3000) * (r - l), by = n ? 84 : 104, h = 46, go = clamp((f - late) / (1 - late)), box = (a, b, color, text, dy = 0, op = 1) => <g opacity={op}><rect x={X(a)} y={by + dy} width={X(b + 1) - X(a) - 2} height={h} fill={color} /><rect x={X(a)} y={by + dy} width={X(b + 1) - X(a) - 2} height={h / 2} fill="url(#t-gloss)" /><text x={(X(a) + X(b + 1)) / 2 - 1} y={by + dy + 28} textAnchor="middle" fontSize={n ? 13 : 14} fontWeight={600} fill="#0b0f16">{text}</text></g>;
          const sx = n ? w - 40 : w - 210, sy = n ? 246 : 176, wire = n ? [[sx - 20, sy - 26], [12, sy - 26]] : [[sx + 34, sy - 40], [w - 10, sy - 40]], at = lerp(wire[0][0], wire[1][0], 0.15 + 0.45 * ease(go));
          return (
            <>
              <rect x={l} y={by} width={r - l} height={h} rx={3} fill="#0a0d12" stroke="#4b5665" strokeDasharray="5 5" />
              {p.have.map(([a, b]) => <g key={a}>{box(a, b, a === 0 ? C.ok : C.cache, a === 0 ? "confermati" : "in anticipo")}</g>)}{p.held && box(...p.held, "#8bb8f0", "in attesa")}{box(...p.now, TCP, land < 1 ? "arriva" : "arrivato ora", -70 * (1 - ease(land)), 0.4 + 0.6 * land)}
              {k === "buco" && <Label x={X(1500)} y={by + 28} color="#fca5a5">manca</Label>}
              {[0, 1000, 2000, 3000].map((v) => <Label key={v} x={X(v)} y={by + h + 20} color="#8b949e">{num(v)}</Label>)}<Label x={(l + r) / 2} y={by + h + 42} color="#8b949e">i byte ricevuti da B</Label>
              <Cable points={wire} w={n ? 6 : 8} color={C.idle} lit={false} /><Rack x={sx} y={sy} h={n ? 58 : 100} /><Label x={sx} y={n ? sy + 14 : sy + 20} bold>B</Label><Label x={wire[1][0]} y={wire[1][1] + 24} anchor={n ? "start" : "end"} color="#8b949e">verso A</Label>
              {p.wait && land >= 1 && <><Clock x={n ? w / 2 - 84 : sx} y={40} r={n ? 17 : 24} f={clamp((f - 0.35) / 0.57)} color={C.cache} />{!n && <Label x={sx + 34} y={46} anchor="start" color="#fcd34d">{f < late ? "aspetta, max 500 ms" : "500 ms: basta"}</Label>}{n && <Label x={w / 2 - 58} y={46} anchor="start" color="#fcd34d">{f < late ? "aspetta, max 500 ms" : "500 ms: basta"}</Label>}</>}
              {!n && !p.wait && f >= late && <Label x={sx} y={56} color="#c4b5fd">{k === "buco" ? "duplicato, subito" : "subito"}</Label>}
              {f >= late && <g opacity={0.4 + 0.6 * go}><Letter x={at} y={wire[0][1]} w={n ? 34 : 44} color={C.server} /><Label x={at} y={wire[0][1] - (n ? 18 : 24)} bold color="#fff" size={15}>{`ack ${num(y)}`}</Label></g>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={p.text} /></p>
    </>
  );
}

// ---- 3.5.4: chi rispedisce che cosa ------------------------------------------------------------------------------------------------------
const KINDS = [["gbn", "Go-Back-N", "tutto, dal buco in poi"], ["tcp", "TCP", "un buco per volta"], ["sack", "TCP con SACK", "tutti i buchi insieme"], ["sr", "Selective Repeat", "solo i persi"]];
function Resend() {
  const [lost, setLost] = useState([3]), flip = (i) => setLost((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i]));
  return (
    <>
      <div className="grid8"><span className="who">Quali si perdono?</span><div>{Array.from({ length: 8 }, (_, i) => <button key={i} className="btn" aria-pressed={lost.includes(i + 1)} aria-label={`segmento ${i + 1}`} onClick={() => flip(i + 1)}>{i + 1}</button>)}</div><em>tocca i segmenti</em>
        {KINDS.map(([k, name, how]) => { const out = resend(k, lost), n = Object.keys(out).length, laps = Math.max(0, ...Object.values(out)); return [<span key={k} className="who"><b>{name}</b><small>{how}</small></span>, <div key={k + "r"}>{Array.from({ length: 8 }, (_, i) => <i key={i} data-again={out[i + 1] ? "" : undefined} data-waste={out[i + 1] && !lost.includes(i + 1) ? "" : undefined}>{out[i + 1] ? (laps > 1 ? `${out[i + 1]}°` : "↻") : ""}</i>)}</div>, <em key={k + "e"}>{n ? `${n} ${n === 1 ? "rispedito" : "rispediti"}, ${laps} ${laps === 1 ? "giro" : "giri"}` : "niente"}</em>]; })}
      </div>
      <Hint>In giallo i segmenti che riparteno perché erano persi, in rosso quelli rispediti per niente. Un giro è un RTT. Il modello suppone che le copie arrivino al primo colpo.</Hint>
    </>
  );
}

// ---- 3.5.5: il controllo di flusso --------------------------------------------------------------------------------------------------------------
function FlowControl() {
  const [read, setRead] = useState(8), [control, setControl] = useState(true), s = useStepper(60, { ms: 110, from: 24 }), log = flow({ read, control }), i = Math.min(60, Math.round(s.t)), now = log[i], n16 = 16, cells = Array.from({ length: n16 }, (_, k) => (k < Math.round((now.held / BUF) * n16) ? TCP : null));
  const change = (set) => (v) => { set(v); s.restart(); };
  return (
    <>
      <Slider label="L'applicazione legge" min={0} max={32} step={4} value={read} show={`${read * 10} KB/s`} onChange={change(setRead)} />
      <Tick checked={control} onChange={change(setControl)}>Controllo di flusso</Tick>
      <Scene h={(w, n) => (n ? 300 : 272)} label={`Buffer: ${num(now.held)} KB occupati, finestra ${num(now.rwnd)} KB`}>
        {(w, n) => {
          const G = n ? 104 : 190, a = n ? 40 : 82, rw = n ? w - 24 : Math.min(430, w * 0.5), rx = n ? w / 2 : w - rw / 2 - 30, ry = n ? 236 : 170, used = (now.held / BUF) * (rw - 24), lx = rx - rw / 2 + 12, end = n ? w - 38 : rx - rw / 2 - 8, wire = n ? [[a + 34, 78], [end - 20, 78]] : [[a + 58, 150], [end, 150]], brace = (x0, x1, y, text, color) => x1 - x0 > 6 && <g><path d={`M${x0 + 1} ${y + 7}v-7H${x1 - 1}v7`} fill="none" stroke={color} strokeWidth={1.6} /><Label x={(x0 + x1) / 2} y={y - 8} color={color}>{text}</Label></g>;
          return (
            <>
              <Laptop x={a} y={G} w={n ? 66 : 118} color={TCP} /><Label x={a} y={G + (n ? 18 : 22)} color="#8b949e">{n ? "A" : "A spedisce"}</Label>
              <Cable points={wire} w={n ? 7 : 9} color={now.send ? TCP : C.idle} lit={now.send > 0} />{now.send > 0 && <Flow points={wire} n={Math.max(1, Math.round(now.send / 5))} s={1.6} color="#fff" />}
              <Label x={(wire[0][0] + wire[1][0]) / 2} y={wire[0][1] - 16} bold color={now.send ? "#9cc9ff" : "#fca5a5"}>{now.send ? `${num(now.send * 10)} KB/s` : "fermo"}</Label>
              {n && <><Rack x={w - 34} y={G + 6} h={62} /><Label x={w - 34} y={G + 22} color="#8b949e">B</Label></>}
              <Ram x={rx} y={ry} w={rw} cells={cells} />
              {brace(lx, lx + used, ry - (n ? 64 : 72), n ? "da leggere" : "dati da leggere", "#9cc9ff")}{brace(lx + used, lx + rw - 24, ry - (n ? 64 : 72), `rwnd = ${num(now.rwnd)} KB`, C.ok)}
              {!n && <><path d={`M${lx + 1} ${ry - 104}v-7H${lx + rw - 25}v7`} fill="none" stroke="#6b7685" strokeWidth={1.4} /><Label x={rx} y={ry - 118} color="#8b949e">{`RcvBuffer = ${BUF} KB`}</Label></>}
              <Label x={rx} y={ry + 20} color="#c4b5fd">{n ? "buffer di ricezione di B" : "il buffer di ricezione di B"}</Label><Label x={rx} y={ry + 42} color="#c9d1d9">{read ? `l'applicazione ne preleva ${num(read * 10)} KB/s` : "l'applicazione è occupata, e non legge"}</Label>
              {now.lost > 0 && <>{[[4, -6, 12], [16, 14, -20], [2, 32, 34], [20, 48, 8], [8, 64, -32]].map(([dx, dy, turn], k) => <rect key={k} x={-7} y={-8} width={14} height={16} rx={2} fill={C.bad} stroke="#0b0f16" transform={`translate(${Math.min(w - 12, rx + rw / 2 + dx)} ${ry + dy}) rotate(${turn})`} />)}<Label x={rx} y={ry + (n ? 60 : 66)} color="#fca5a5">{`traboccati e persi: ${num(now.lost)} KB`}</Label></>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${num(now.rwnd)} KB`, "la finestra: lo spazio libero", C.ok], [`${num(now.send * 10)} KB/s`, "la velocità di A", TCP], [`${num(now.lost)} KB`, "persi perché non c'era posto", C.bad]]} />
      <Hint>{!control ? (now.lost > 0 ? "Senza freni A va sempre al massimo, e quello che non ci sta si perde." : "A va al massimo, e il buffer si sta riempiendo.") : read === 0 ? "La finestra si chiude, e A si ferma. Che cosa la farà ripartire? È il problema della prossima figura." : read === 32 ? "B legge veloce quanto A spedisce: la finestra non dà fastidio a nessuno." : "All'inizio A corre. Poi il buffer si riempie, la finestra si stringe, e A finisce per andare **alla velocità di chi legge**.".replace(/\*\*/g, "")}</Hint>
    </>
  );
}

// ---- 3.5.5: la finestra chiusa -----------------------------------------------------------------------------------------------------------------------
const zeroTold = {
  false: ["Il buffer di B si sta riempiendo. A continua a spedire.", "Buffer pieno: B conferma e avvisa che la finestra è **zero**. A si ferma.", "L'applicazione di B si sveglia e legge tutto. Adesso c'è posto, ma TCP spedisce un segmento solo se ha **dati** o **riscontri** da mandare. B non ha né gli uni né gli altri: tace.", "A aspetta che la finestra si riapra. B crede di averlo già lasciato libero. **Restano fermi per sempre.**"],
  true: ["Il buffer di B si sta riempiendo. A continua a spedire.", "Buffer pieno: B conferma e avvisa che la finestra è **zero**. A si ferma, ma non del tutto.", "Ogni tanto A spedisce comunque un segmento, con **un solo byte**. B deve rispondere, e nella risposta c'è la finestra: ancora zero.", "Dopo che l'applicazione ha letto, la risposta alla sonda successiva dice: **64 KB liberi**. A riparte."],
};
function Zero() {
  const [probe, setProbe] = useState(true);
  return (
    <>
      <Toggle value={probe} onChange={setProbe} options={[[false, "Senza sonde"], [true, "Con le sonde da un byte"]]} />
      <Story key={String(probe)} frames={zeroTold[probe]} ms={1500} reset={probe}>
        {(t, i) => {
          const full = i === 0 ? 11 : i === 1 ? 16 : probe ? (i === 2 ? 16 : t > 2.5 ? 0 : 16) : t > 1.6 ? 0 : 16, all = [{ from: "a", to: "b", at: 0.02, took: 0.42, label: "gli ultimi 20 KB", short: "20 KB", color: TCP, k: 1 }, { from: "b", to: "a", at: 0.5, took: 0.42, label: "ack, rwnd = 0", short: "rwnd = 0", k: 1 }];
          const more = probe ? [{ from: "a", to: "b", at: 1.06, took: 0.4, label: "1 byte", color: C.cache, k: 2 }, { from: "b", to: "a", at: 1.5, took: 0.4, label: "ack, rwnd = 0", short: "rwnd = 0", k: 2 }, { from: "a", to: "b", at: 2.06, took: 0.3, label: "1 byte", color: C.cache, k: 3 }, { from: "b", to: "a", at: 2.4, took: 0.3, label: "ack, rwnd = 64 KB", short: "rwnd = 64", k: 3 }, { from: "a", to: "b", at: 2.74, took: 0.24, label: "altri dati", color: TCP, where: 0.78, k: 3 }] : [];
          return (
            <>
              <Timeline label={zeroTold[probe][i].replace(/\*\*/g, "")} t={t} end={3} px={86} top={100} actors={ab()} messages={[...all, ...more].filter((m) => m.k <= i)} notes={probe ? [] : [{ at: 2.0, x: "a", dx: 14, label: "aspetto…", short: "aspetto…", color: "#fca5a5" }, { at: 2.0, x: "b", dx: -14, anchor: "end", label: "io ho già finito", short: "io ho finito", color: "#fca5a5" }].filter(() => i >= 3)} />
              <Scene h={92} label={full ? "Il buffer di B è pieno" : "Il buffer di B è vuoto"}>{(w, n) => <><Ram x={n ? w / 2 : w / 2 + 60} y={66} w={n ? w - 24 : 420} cells={Array.from({ length: 16 }, (_, k) => (k < full ? TCP : null))} /><Label x={n ? w / 2 : w / 2 - 170} y={n ? 86 : 48} anchor={n ? "middle" : "end"} color="#c4b5fd">buffer di B</Label></>}</Scene>
            </>
          );
        }}
      </Story>
    </>
  );
}

// ---- 3.5.6: aprire ----------------------------------------------------------------------------------------------------------------------------------------
const openTold = [
  "Sul server un processo è in ascolto sulla porta 443. Sul client un'applicazione chiede di aprire una connessione.",
  "**SYN.** Il client manda un segmento senza dati con il flag SYN a 1. Sceglie a caso il suo numero iniziale, qui 8.000, e lo scrive nel campo sequenza.",
  "**SYNACK.** Il server riserva buffer e variabili e sceglie il *suo* numero iniziale, 3.000. Risponde: «ho ricevuto il tuo SYN con il numero 8.000, accetto, il mio è 3.000». Il riscontro è 8.000 + 1.",
  "**ACK.** Anche il client riserva buffer e variabili, e conferma il numero del server: riscontro 3.000 + 1. Il flag SYN torna a 0. Questo segmento può già portare dati.",
  "La connessione è aperta. Da qui in poi SYN resta a 0, e tutti e due possono spedire.",
];
const memo2 = (on) => Array.from({ length: 4 }, () => (on ? C.ok : null));
function Handshake() {
  const [ref, room] = useWidth();
  return (
    <div ref={ref}><Story frames={openTold} ms={1400}>
      {(t, i) => (
        <Timeline label="SYN, SYNACK, ACK" t={Math.min(t, 3.6)} end={3.7} px={room < 560 ? 26 : 42} top={150}
          actors={[{ id: "a", name: "Client", color: TCP, draw: (x, y, n) => <><Laptop x={x} y={y} w={n ? 62 : 104} color={TCP} /><Ram x={x + (n ? 8 : 0)} y={y - (n ? 58 : 80)} w={n ? 78 : 104} cells={memo2(t > 2)} /></> }, { id: "b", name: "Server", color: C.server, draw: (x, y, n) => <><Rack x={x} y={y} h={n ? 60 : 78} /><Ram x={x - (n ? 8 : 0)} y={y - (n ? 66 : 84)} w={n ? 78 : 104} cells={memo2(t > 1)} /></> }]}
          messages={[{ from: "a", to: "b", at: 0.02, took: 0.94, label: "SYN = 1, seq = 8.000", short: "SYN, seq 8.000", color: TCP, k: 1 }, { from: "b", to: "a", at: 1.02, took: 0.94, label: "SYN = 1, seq = 3.000, ack = 8.001", short: "SYN, 3.000, ack 8.001", k: 2 }, { from: "a", to: "b", at: 2.02, took: 0.94, label: "SYN = 0, seq = 8.001, ack = 3.001", short: "8.001, ack 3.001", color: TCP, k: 3 }, { from: "a", to: "b", at: 3.05, took: 0.5, label: "dati", color: TCP, k: 4 }].filter((m) => m.k <= i)}
          notes={[{ at: 1.02, x: "b", dx: 12, label: "riserva memoria", short: "", color: "#a7f3d0" }, { at: 2.02, x: "a", dx: -12, anchor: "end", label: "riserva memoria", short: "", color: "#a7f3d0" }]} />
      )}
    </Story></div>
  );
}

// ---- 3.5.6: chi arrampica e chi assicura ------------------------------------------------------------------------------------------------------------------------
const ropeTold = [
  "Lei sta per salire, lui la tiene con la corda. Se lui non è pronto e lei cade, si fa male. Quindi, prima di partire, si parlano.",
  "Lei chiede. È il **SYN**: «voglio cominciare, ci sei?»",
  "Lui controlla la corda e risponde. È il **SYNACK**: «ti ho sentita, e sono pronto anch'io.»",
  "Lei conferma di averlo sentito, e sale. È l'**ACK**. Solo adesso **tutti e due** sanno che l'altro è pronto.",
];
function Rope() {
  return (
    <Story frames={ropeTold} ms={1300}>
      {(t, i) => (
        <Scene h={(w, n) => (n ? 330 : 340)} label="Una parete di roccia: una ragazza sta per arrampicare, un ragazzo a terra tiene la corda">
          {(w, n) => {
            const G = n ? 306 : 314, wall = n ? w * 0.5 : w * 0.46, up = i === 3 ? ease(clamp(t - 2)) : 0, hy = G - (n ? 6 : 6) - up * (n ? 96 : 118), hx = wall + 30 - up * 4, bx = n ? w * 0.18 : w * 0.24, ph = n ? 84 : 96, top = [wall + 26, 30], waist = [hx - 12, hy - ph * 0.4], hand = i >= 2 ? [bx + ph * 0.423, G - ph * 0.608] : [bx + ph * 0.28, G - ph * 0.41];
            return (
              <>
                <rect x={0} y={G} width={w} height={40} fill="#1f2a22" /><path d={`M0 ${G}H${w}`} stroke="#3e5a46" strokeWidth={3} />
                <path d={`M${wall} ${G + 2}L${wall + 10} ${G - 70}L${wall - 2} ${G - 128}L${wall + 14} ${G - 190}L${wall + 4} ${G - 246}L${wall + 22} 0H${w + 10}V${G + 2}z`} fill="url(#t-rock)" />
                {[[0.14, 0.2], [0.3, 0.42], [0.2, 0.66], [0.46, 0.3], [0.6, 0.6], [0.4, 0.84], [0.75, 0.2], [0.82, 0.74]].map(([a, b], k) => <path key={k} d={`M${wall + a * (w - wall)} ${b * G}l${26 + k * 3} ${-8 + (k % 3) * 9}l${18} ${14}`} fill="none" stroke="#2b2721" strokeWidth={2} opacity={0.7} />)}
                {[[26, 58], [40, 96], [24, 138], [38, 176], [26, 214], [40, 250]].map(([dx, dy], k) => <ellipse key={k} cx={wall + dx} cy={G - dy + 4} rx={9} ry={5.5} fill={["#f87171", "#34d399", "#facc15"][k % 3]} stroke="#1a1712" />)}
                <circle cx={top[0]} cy={top[1]} r={5} fill="none" stroke="#c3cbd5" strokeWidth={3} />
                <path d={`M${hand[0]} ${hand[1]}Q${(hand[0] + top[0]) / 2 + 16} ${(hand[1] + top[1]) / 2} ${top[0]} ${top[1]}`} fill="none" stroke={i >= 2 ? "#facc15" : "#8a6a10"} strokeWidth={3} /><path d={`M${top[0]} ${top[1]}L${waist[0] + 6} ${waist[1]}`} fill="none" stroke={i >= 2 ? "#facc15" : "#8a6a10"} strokeWidth={3} />
                <Person x={bx} y={G} h={ph} hair="#1d1410" skin="#c98d62" shirt={C.server} armR={i >= 2 ? 78 : 30} armL={i >= 2 ? 50 : 18} /><Person x={hx - 14} y={hy} h={ph} long hair="#b5652a" shirt={TCP} pants="#4b3a5e" armR={up ? 158 : i ? 120 : 24} armL={up ? 118 : 20} />
                {i === 1 && <Bubble x={hx - 24} y={hy - ph - 2} side={-1} lines={n ? ["Mi tieni?"] : ["Mi tieni?"]} />}{i === 2 && <Bubble x={bx + 8} y={G - ph - 4} lines={["Ti tengo!"]} />}{i === 3 && <Bubble x={hx - 26} y={hy - ph - 2} side={-1} lines={["Salgo!"]} />}
                <Label x={bx} y={G + 18} color="#c4b5fd">server</Label><Label x={hx - 14} y={G + 18} color="#9cc9ff">client</Label>
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- 3.5.6: perché tre e non due ---------------------------------------------------------------------------------------------------------------------------------------
const ghostTold = {
  2: ["Una vecchia connessione è chiusa da un pezzo. Un suo SYN, però, è rimasto bloccato in una coda chissà dove.", "All'improvviso arriva. Per il server è un SYN come gli altri: risponde e, con **due messaggi soltanto**, considera già aperta la connessione.", "Il client riceve una risposta a una domanda che non ha fatto, e la ignora. Il server intanto tiene occupata della memoria per una **connessione fantasma**."],
  3: ["Una vecchia connessione è chiusa da un pezzo. Un suo SYN, però, è rimasto bloccato in una coda chissà dove.", "All'improvviso arriva. Il server risponde, ma con **tre messaggi** la connessione non è ancora aperta: aspetta la conferma.", "Il client non ha chiesto niente, e lo dice con un **RST**. Il server cancella tutto. Il terzo messaggio serve proprio a questo: a verificare che dall'altra parte qualcuno voglia davvero parlare."],
};
function Ghost() {
  const [n3, setN] = useState(2);
  return (
    <>
      <Toggle value={n3} onChange={setN} options={[[2, "Se fossero due messaggi"], [3, "Con tre messaggi"]]} />
      <Story key={n3} frames={ghostTold[n3]} ms={1400} reset={n3}>
        {(t, i) => <Timeline label={ghostTold[n3][i].replace(/\*\*/g, "")} t={t} end={2.6} px={76} top={104} marks={[{ at: 9, to: 9, x: "a", label: "", short: "aperta" }]} actors={ab().map((a, k) => ({ ...a, name: k ? "Server" : "Client" }))}
          messages={[{ from: "a", to: "b", at: 0.02, took: 0.42, label: "un vecchio SYN, in ritardo", short: "vecchio SYN", color: C.idle, dash: true, k: 1 }, { from: "b", to: "a", at: 0.5, took: 0.46, label: "SYNACK", k: 1 }, ...(n3 === 3 ? [{ from: "a", to: "b", at: 1.1, took: 0.6, label: "RST: non ti ho chiesto niente", short: "RST", color: C.bad, k: 2 }] : [])].filter((m) => m.k <= i)}
          notes={[{ at: 0.52, x: "b", dx: 12, label: n3 === 2 ? "aperta!" : "a metà", short: n3 === 2 ? "aperta" : "a metà", color: n3 === 2 ? "#fca5a5" : "#fcd34d" }, { at: n3 === 2 ? 1.3 : 1.76, x: "b", dx: 12, label: n3 === 2 ? "aspetta…" : "cancellata", short: n3 === 2 ? "aspetta" : "via", color: n3 === 2 ? "#fca5a5" : "#a7f3d0", k: 2 }].filter((m) => (m.k || 1) <= i)} />}
      </Story>
    </>
  );
}

// ---- 3.5.6: chiudere -------------------------------------------------------------------------------------------------------------------------------------------------------
function Closing() {
  const [lost, setLost] = useState(false), n = 30, s = useStepper(n, { ms: 170 }), end = 5.4, t = (s.t / n) * end;
  const msgs = [{ from: "a", to: "b", at: 0, took: 0.7, label: "FIN", color: TCP }, { from: "b", to: "a", at: 0.75, took: 0.7, label: "ACK" }, { from: "b", to: "a", at: 1.5, took: 0.7, label: "FIN" }, { from: "a", to: "b", at: 2.25, took: 0.7, label: "ACK", color: TCP, lost }, ...(lost ? [{ from: "b", to: "a", at: 3.3, took: 0.6, label: "FIN, di nuovo" }, { from: "a", to: "b", at: 3.95, took: 0.6, label: "ACK, di nuovo", color: TCP }] : [])];
  return (
    <>
      <Tick checked={lost} onChange={(v) => { setLost(v); s.restart(); }}>L'ultimo ACK si perde</Tick>
      <Timeline key={String(lost)} label="FIN, ACK, FIN, ACK, poi il client aspetta" t={t} end={end} px={54} top={100} actors={ab().map((a, k) => ({ ...a, name: k ? "Server" : "Client" }))} messages={msgs}
        marks={[{ at: lost ? 3.95 : 2.25, to: 5.2, x: "a", label: "attesa: 30 s", short: "30 s", color: C.cache }]}
        notes={[{ at: 0, x: "a", dx: -12, anchor: "end", label: "«ho finito»", short: "", color: "#9cc9ff" }, { at: 1.5, x: "b", dx: 12, label: "«anch'io»", short: "", color: "#c4b5fd" }, { at: lost ? 4.6 : 3.0, x: "b", dx: 12, label: "chiusa", short: "chiusa", color: "#a7f3d0" }, { at: 5.25, x: "a", dx: 12, label: "chiusa anche qui", short: "chiusa", color: "#a7f3d0" }]} />
      <Stepper s={s} />
      <Hint>{lost ? "Il server non ha ricevuto la conferma e rimanda il FIN. Per fortuna il client è ancora lì, e può rispondere di nuovo. L'attesa serve a questo." : "Il client ha mandato l'ultimo ACK, ma non può sapere se è arrivato. Quindi non se ne va subito."} L'attesa non è in scala.</Hint>
    </>
  );
}

// ---- 3.5.6: gli stati ------------------------------------------------------------------------------------------------------------------------------------------------------------
const CS = ["CLOSED", "SYN_SENT", "ESTABLISHED", "FIN_WAIT_1", "FIN_WAIT_2", "TIME_WAIT"], SS = ["CLOSED", "LISTEN", "SYN_RCVD", "ESTABLISHED", "CLOSE_WAIT", "LAST_ACK"];
export const LIFE = [
  ["CLOSED", "CLOSED", null, "All'inizio non c'è niente, né da una parte né dall'altra."],
  ["CLOSED", "LISTEN", null, "Sul server un'applicazione crea un socket e si mette in ascolto."],
  ["SYN_SENT", "LISTEN", ["a", "SYN"], "L'applicazione del client apre la connessione. Parte il SYN, e il client aspetta."],
  ["SYN_SENT", "SYN_RCVD", ["b", "SYNACK"], "Il server riceve il SYN e risponde. Per lui la connessione è a metà."],
  ["ESTABLISHED", "SYN_RCVD", ["a", "ACK"], "Il client riceve il SYNACK e manda l'ACK. Dal suo punto di vista è fatta: può già spedire dati."],
  ["ESTABLISHED", "ESTABLISHED", ["=", "dati"], "Il server riceve l'ACK. Adesso la connessione è aperta da tutte e due le parti, e i dati scorrono."],
  ["FIN_WAIT_1", "ESTABLISHED", ["a", "FIN"], "L'applicazione del client chiude. Parte il FIN: «io non ho altro da dire»."],
  ["FIN_WAIT_1", "CLOSE_WAIT", ["b", "ACK"], "Il server conferma. La sua applicazione però non ha ancora chiuso, e può finire di spedire."],
  ["FIN_WAIT_2", "CLOSE_WAIT", null, "Il client riceve la conferma e non manda niente. Aspetta il FIN dell'altro."],
  ["FIN_WAIT_2", "LAST_ACK", ["b", "FIN"], "Chiude anche l'applicazione del server. Parte il suo FIN."],
  ["TIME_WAIT", "LAST_ACK", ["a", "ACK"], "Il client conferma e comincia l'attesa finale, nel caso l'ACK si perda."],
  ["TIME_WAIT", "CLOSED", null, "Il server riceve l'ACK e libera tutto."],
  ["CLOSED", "CLOSED", null, "Passati i 30 secondi, anche il client chiude e libera la porta."],
];
function States() {
  const s = useStepper(LIFE.length - 1, { ms: 1500, from: 5 }), i = Math.min(LIFE.length - 1, Math.floor(s.t + 1e-6)), f = s.t - i, [cs, ss, msg, text] = LIFE[Math.min(LIFE.length - 1, i)], next = f > 0 && LIFE[i + 1]?.[2];
  return (
    <>
      <Scene h={(w, n) => (n ? 346 : 346)} label={`Client: ${cs}. Server: ${ss}.`}>
        {(w, n) => {
          const pw = n ? 146 : 206, G = n ? 76 : 104, a = n ? pw / 2 + 6 : 128, b = w - a, top = G + 20, row = n ? 34 : 27, wire = [[a + (n ? 30 : 64), G - (n ? 24 : 36)], [b - (n ? 22 : 40), G - (n ? 24 : 36)]], panel = (x, list, now, color) => <g><rect x={x - pw / 2} y={top} width={pw} height={list.length * row + 16} rx={9} fill="#12181f" stroke="#3a4350" />{list.map((l, k) => { const on = l === now, y = top + 8 + (k + 0.5) * row; return <g key={l}>{on && <rect x={x - pw / 2 + 5} y={y - row / 2 + 2} width={pw - 10} height={row - 4} rx={5} fill={color} opacity={0.2} />}<Lamp x={x - pw / 2 + 20} y={y} on={on} color={color} /><text x={x - pw / 2 + 36} y={y + 4.8} fontSize={n ? 13 : 14} fontWeight={on ? 700 : 400} fill={on ? "#fff" : "#8b949e"} style={{ fontFamily: '"JetBrains Mono",monospace' }}>{l}</text></g>; })}</g>;
          const fly = next || (f === 0 && msg), both = fly && fly[0] === "=";
          return (
            <>
              <Laptop x={a} y={G} w={n ? 74 : 124} color={TCP} /><Rack x={b} y={G} h={n ? 66 : 92} /><Cable points={wire} w={7} color={both ? C.ok : C.idle} lit={both} />{both && <><Flow points={wire} n={3} s={2.4} color={TCP} /><Flow points={wire} n={3} s={2.4} color={C.server} back /></>}
              {next && next[0] !== "=" && (() => { const p = along(next[0] === "a" ? wire : [wire[1], wire[0]], f); return <Letter x={p[0]} y={p[1]} w={n ? 22 : 30} color={next[0] === "a" ? TCP : C.server} label={next[1]} />; })()}
              {!next && msg && msg[0] !== "=" && <Label x={w / 2} y={wire[0][1] - 14} bold color={msg[0] === "a" ? "#9cc9ff" : "#c4b5fd"}>{msg[0] === "a" ? `${msg[1]} →` : `← ${msg[1]}`}</Label>}
              {panel(a, CS, cs, TCP)}{panel(b, SS, ss, C.server)}
              <Label x={a} y={top + 6 * row + 36} color="#8b949e">{n ? "chiude lui" : "chi chiude per primo"}</Label><Label x={b} y={top + 6 * row + 36} color="#8b949e">{n ? "risponde" : "chi risponde"}</Label>
            </>
          );
        }}
      </Scene>
      <p className="now" style={{ minHeight: 54 }} aria-live="polite">{text}</p>
      <Stepper s={s} />
    </>
  );
}

// ---- 3.5.6: bussare alle porte ------------------------------------------------------------------------------------------------------------------------------------------------------
const KNOCK = {
  443: { kind: "aperta", back: "SYNACK", color: C.ok, term: ["PORT      STATE", "443/tcp   open"], text: "Risponde un **SYNACK**: dietro quella porta c'è un'applicazione in ascolto. Per nmap la porta è *open*." },
  6789: { kind: "chiusa", back: "RST", color: C.cache, term: ["PORT      STATE", "6789/tcp  closed"], text: "Risponde un **RST**: «qui non c'è nessun socket, non insistere». Il segmento però è arrivato, quindi nessun firewall lo blocca. Per chi cerca un varco è già un'informazione." },
  3306: { kind: "bloccata", back: null, color: C.bad, term: ["PORT      STATE", "3306/tcp  filtered"], text: "**Silenzio.** Molto probabilmente un firewall ha buttato via il SYN prima che arrivasse. Per nmap la porta è *filtered*." },
  5000: { kind: "chiusa", back: "ICMP", udp: true, color: C.cache, term: ["PORT      STATE", "5000/udp  closed"], text: "UDP non ha il flag RST. Se nessun socket ascolta su quella porta, l'host risponde con un messaggio di un altro protocollo, **ICMP**: «porta irraggiungibile»." },
};
export const verdict = (p) => KNOCK[p].kind;
function Knock() {
  const [port, setPort] = useState(443), k = KNOCK[port], s = useStepper(20, { ms: 100 }), f = s.t / 20;
  return (
    <>
      <Toggle label="Manda un segmento alla porta" value={port} onChange={(v) => { setPort(v); s.restart(); }} options={[[443, "443", "TCP"], [6789, "6789", "TCP"], [3306, "3306", "TCP"], [5000, "5000", "UDP"]]} />
      <Scene h={(w, n) => (n ? 292 : 286)} label={`La porta ${port} risulta ${k.kind}`}>
        {(w, n) => {
          const G = n ? 252 : 244, a = n ? 40 : 132, fw = n ? w * 0.36 : w * 0.43, bl = n ? w * 0.47 : w * 0.54, bw = w - bl - (n ? 6 : 24), ports = [443, 6789, 3306, 5000], X = (p) => bl + ((ports.indexOf(p) + 0.5) * bw) / 4, y = G - 16, stop = k.back ? X(port) : fw - (n ? 16 : 34), go = clamp(f / 0.45), back = clamp((f - 0.5) / 0.4), hit = !k.back && f > 0.45, open = port === 443 && f > 0.42;
          return (
            <>
              <rect x={0} y={G} width={w} height={44} fill="#1b2129" /><path d={`M0 ${G}H${w}`} stroke="#4b5665" strokeWidth={2} />
              <rect x={bl} y={G - 132} width={bw} height={132} fill="url(#k-wall)" /><rect x={bl - 5} y={G - 140} width={bw + 10} height={10} fill="url(#k-roof)" /><rect x={bl + bw / 2 - 64} y={G - 164} width={128} height={26} rx={4} fill="#0b2a4a" stroke={C.client} /><text x={bl + bw / 2} y={G - 146} textAnchor="middle" fontSize={14} fontWeight={600} fill="#e6edf3">203.0.113.7</text>
              {ports.map((p) => <g key={p}><rect x={X(p) - (n ? 17 : 26)} y={G - 118} width={n ? 34 : 52} height={26} rx={3} fill={p === 443 ? "url(#k-night)" : "url(#k-dark)"} stroke="#59636f" />{!n && <text x={X(p)} y={G - 100} textAnchor="middle" fontSize={13} fontWeight={600} fill={p === 443 ? "#0b0f16" : "#9fb0c3"}>{p === 443 ? "web" : p === 3306 ? "MySQL" : "vuoto"}</text>}<Door x={X(p)} y={G} h={n ? 46 : 58} number={n ? undefined : p} open={p === port && open} color={p === 443 ? "#2f5f95" : p === 3306 ? "#5b4a8f" : "#57606c"} />{n && <text x={X(p)} y={G + 18} textAnchor="middle" fontSize={13} fill={p === port ? "#fff" : "#8b949e"}>{p}</text>}</g>)}
              <Laptop x={a} y={G} w={n ? 74 : 210} color={C.client}>{(sw, sh) => <><rect width={sw} height={sh} fill="#06090d" />{!n && <><text x={8} y={22} fontSize={13} fill="#7ee787" style={{ fontFamily: '"JetBrains Mono",monospace' }}>$ nmap {k.udp ? "-sU " : ""}-p {port}</text>{f > 0.92 && k.term.map((l, i) => <text key={i} x={8} y={46 + i * 19} fontSize={13} fill="#c9d1d9" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{l}</text>)}</>}</>}</Laptop>
              <Firewall x={fw} y={G} w={n ? 24 : 34} h={n ? 120 : 138} label="firewall" />
              {f > 0 && f < 0.5 && !hit && <Letter x={lerp(a + (n ? 24 : 70), stop, go)} y={y} w={n ? 26 : 32} color={C.client} label={k.udp ? "UDP" : "SYN"} />}
              {k.back && f >= 0.5 && back < 1 && <Letter x={lerp(X(port), a + (n ? 24 : 70), back)} y={y} w={n ? 26 : 32} color={k.color} label={k.back} />}
              {hit && <><Cross x={stop} y={y} r={9} />{!n && <Label x={stop + 8} y={y - 20} anchor="end" color="#fca5a5">bloccato</Label>}</>}
              {f > 0.92 && <Label x={n ? 6 : a} y={n ? 24 : 32} anchor={n ? "start" : "middle"} bold color={k.color} size={15}>{k.back ? `risposta: ${k.back}` : "nessuna risposta"}</Label>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={k.text} /></p>
    </>
  );
}

// ---- 3.5.6: SYN flood -------------------------------------------------------------------------------------------------------------------------------------------------------------------------
function Flood() {
  const [rate, setRate] = useState(10), [slots, setSlots] = useState(256), [safe, setSafe] = useState(false), s = useStepper(60, { ms: 90, from: 60 }), t = Math.round(s.t), full = safe ? 0 : half({ rate, slots, t }), N = 48, cells = Array.from({ length: N }, (_, i) => (i < Math.floor((full / slots) * N + 1e-6) ? C.bad : null)), out = !safe && full >= slots, change = (set) => (v) => { set(v); s.restart(); };
  return (
    <>
      <Slider label="SYN falsi al secondo" min={0} max={40} value={rate} onChange={change(setRate)} />
      <Toggle label="Posti per connessioni a metà" value={slots} onChange={change(setSlots)} options={[[128, "128"], [256, "256"], [1024, "1.024"]]} />
      <Tick checked={safe} onChange={change(setSafe)}>Con i SYN cookies</Tick>
      <Scene h={(w, n) => (n ? 344 : 338)} label={`Dopo ${t} secondi: ${num(full)} posti occupati su ${num(slots)}`}>
        {(w, n) => {
          const G = n ? 210 : 232, sx = n ? w - 36 : w - 92, bad = Math.min(12, Math.ceil(rate / 3)), hub = [sx - (n ? 24 : 42), G - (n ? 52 : 74)], gx = n ? 36 : 100, line = [[gx + (n ? 32 : 48), G - 18], [hub[0], G - 18]];
          return (
            <>
              {Array.from({ length: bad }, (_, i) => { const x = (n ? 24 : 44) + (i % 4) * (n ? 40 : 58), y = 62 + Math.floor(i / 4) * (n ? 34 : 38); return <g key={i}><path d={`M${x} ${y - 12}L${hub[0]} ${hub[1]}`} stroke={C.bad} strokeWidth={1.2} opacity={0.35} /><Flow points={[[x, y - 12], hub]} n={1} s={1.4 + (i % 5) * 0.3} color={C.bad} r={3} /><Laptop x={x} y={y} w={n ? 30 : 42}>{(a, b) => <rect width={a} height={b} fill="#7f1d1d" />}</Laptop></g>; })}
              <Label x={n ? 6 : 24} y={20} anchor="start" color="#fca5a5">{rate ? (n ? "SYN, e poi silenzio" : "mandano un SYN, e non rispondono più") : "nessun attacco"}</Label>
              <Laptop x={gx} y={G} w={n ? 52 : 80} color={C.ok}>{(a, b) => <rect width={a} height={b} fill="#0d2a1e" />}</Laptop><Label x={gx} y={G + 20} color="#a7f3d0">Giulia</Label>
              <Cable points={line} w={5} color={out ? C.bad : C.ok} dash={out} /><Label x={(line[0][0] + line[1][0]) / 2} y={G - 30} bold color={out ? "#fca5a5" : "#a7f3d0"}>{out ? (n ? "SYN ignorato" : "il suo SYN: non c'è più posto") : n ? "connessa" : "handshake completato"}</Label>
              <Rack x={sx} y={G} h={n ? 92 : 130} />
              <path d={`M${sx} ${G + 4}v${n ? 20 : 26}`} stroke="#59636f" strokeWidth={2} strokeDasharray="3 4" />
              <Ram x={w / 2} y={n ? 308 : 304} w={n ? w - 20 : w - 120} rows={n ? 2 : 1} cells={cells} /><Label x={w / 2} y={n ? 330 : 326} color="#c9d1d9">{safe ? (n ? "nessun posto occupato" : "nessun posto occupato, finché non arriva l'ACK giusto") : `${num(full)} posti occupati su ${num(slots)}`}</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${t} s`, "dall'inizio dell'attacco"], [safe ? "mai" : rate * HOLD >= slots ? `${num(Math.ceil(slots / Math.max(1, rate)))} s` : "mai", "per riempire tutto", C.bad], [`${num(enough(slots))} al s`, "bastano per tenerlo pieno", C.cache]]} />
      <Hint>Ogni SYN senza seguito tiene occupato un posto per circa un minuto. Per questo a chi attacca basta poco: con {num(slots)} posti sono sufficienti {num(enough(slots))} SYN al secondo, un traffico minuscolo.</Hint>
    </>
  );
}

// ---- 3.5.6: SYN cookies ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const cookieTold = {
  true: ["Arriva un SYN. Potrebbe essere di Giulia, o far parte di un attacco: il server non può saperlo. Quindi **non riserva niente**.", "Prende i due indirizzi, le due porte e un numero segreto, e li fa passare in una funzione hash. Il risultato è il **cookie**, e diventa il suo numero di sequenza iniziale.", "Lo spedisce nel SYNACK e **dimentica tutto**: del SYN e del cookie non conserva traccia.", "Giulia risponde con l'ACK. Come in ogni handshake, il riscontro è il numero del server più uno: quindi il cookie più uno.", "Il server rifà il conto con gli stessi ingredienti. Il risultato più uno coincide: questo ACK risponde davvero a un suo SYNACK. **Solo adesso** crea la connessione."],
  false: ["Arriva un SYN falso. Il server **non riserva niente**.", "Calcola il cookie, come per tutti.", "Lo spedisce nel SYNACK e dimentica. Se l'attaccante non risponde, finisce qui: **nessun danno**.", "L'attaccante prova a inventarsi un ACK. Ma il cookie non lo conosce, e nemmeno il segreto: spara un numero a caso.", "Il server rifà il conto, e i numeri non coincidono. Segmento scartato, nessuna memoria usata."],
};
function Cookies() {
  const [real, setReal] = useState(true), ack = real ? COOKIE + 1 : 1234567890, ok = accept(ack);
  return (
    <>
      <Toggle value={real} onChange={setReal} options={[[true, "Un client vero"], [false, "Un ACK inventato"]]} />
      <Story key={String(real)} frames={cookieTold[real]} ms={1300} reset={real}>
        {(t, i) => {
          const f = i ? clamp(t - (i - 1)) : 0;
          return (
            <>
              <Scene h={(w, n) => (n ? 316 : 322)} label={cookieTold[real][i].replace(/\*\*/g, "")}>
                {(w, n) => {
                  const G = n ? 212 : 224, a = n ? 40 : 96, b = w - (n ? 34 : 84), wire = [[a + (n ? 28 : 62), G - 30], [b - (n ? 22 : 42), G - 30]], color = real ? C.ok : C.bad, go = lerp(0.03, 0.88, f), p = i === 2 ? along([wire[1], wire[0]], go) : i === 3 ? along(wire, go) : null, open = i === 4 && ok && f > 0.8;
                  const mill = i === 1 || i === 4, mx = n ? 150 : w / 2 - 20, my = 104, drop = clamp(f / 0.35), out = clamp((f - 0.5) / 0.25), pour = n ? [["indirizzi", 78], ["porte", 56], [null, 40]] : [["198.51.100.24 : 51324", 186], ["203.0.113.7 : 443", 154], [null, 96]];
                  return (
                    <>
                      {mill && pour.map(([text, pw], k) => { const x0 = mx - (n ? 62 : 74) - pw, y0 = 12 + k * 30, x = lerp(x0, mx - pw / 2, ease(drop)), y = lerp(y0, 2, ease(drop)), gone = f > 0.35; return <g key={k} opacity={gone ? 0.6 : 1}><rect x={gone ? x0 : x} y={gone ? y0 : y} width={pw} height={24} rx={12} fill="#12233a" stroke={text ? TCP : "#facc15"} />{text ? <text x={(gone ? x0 : x) + pw / 2} y={(gone ? y0 : y) + 16.5} textAnchor="middle" fontSize={13} fill="#e6edf3" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{text}</text> : <><Key x={(gone ? x0 : x) + 13} y={(gone ? y0 : y) + 12} s={n ? 0.7 : 0.75} />{!n && <text x={(gone ? x0 : x) + 36} y={(gone ? y0 : y) + 16.5} fontSize={13} fill="#fde68a">segreto</text>}</>}</g>; })}
                      {mill && <HashMill x={mx} y={my} h={n ? 74 : 88} turn={f * 9} ticket={num(COOKIE)} paper={out} />}
                      <Cable points={wire} w={6} color={C.idle} lit={false} /><Laptop x={a} y={G} w={n ? 68 : 118} color={color}>{(x, y) => <rect width={x} height={y} fill={real ? "#0d2a1e" : "#3b1214"} />}</Laptop><Rack x={b} y={G} h={n ? 78 : 108} />
                      <Label x={a} y={G + 20} color={real ? "#a7f3d0" : "#fca5a5"}>{real ? "Giulia" : "attaccante"}</Label><Label x={b} y={G + 20} color="#c4b5fd">server</Label>
                      {i === 0 && <Letter x={(wire[0][0] + wire[1][0]) / 2} y={wire[0][1]} w={n ? 28 : 36} color={color} label={real ? "SYN" : "un SYN falso"} />}
                      {p && <Letter x={p[0]} y={p[1]} w={n ? 28 : 36} color={i === 2 ? C.server : color} label={i === 2 ? (n ? "SYNACK" : `SYNACK, seq = ${num(COOKIE)}`) : n ? "ACK" : `ACK, ack = ${num(ack)}`} />}
                      <Ram x={w / 2} y={n ? 284 : 288} w={n ? w - 40 : 340} cells={Array.from({ length: 12 }, (_, k) => (open && k < 2 ? C.ok : null))} /><Label x={w / 2} y={n ? 306 : 310} color={open ? "#a7f3d0" : "#8b949e"}>{open ? "memoria del server: una connessione, vera" : "memoria del server: vuota"}</Label>
                      {i === 4 && f > 0.8 && (ok ? <Check x={(wire[0][0] + wire[1][0]) / 2} y={G - 30} r={14} /> : <Cross x={(wire[0][0] + wire[1][0]) / 2} y={G - 30} r={12} />)}
                    </>
                  );
                }}
              </Scene>
              <Trace>{i < 1 ? "cookie = hash(indirizzo A, porta A, indirizzo B, porta B, segreto)" : i < 3 ? `cookie = ${num(COOKIE)}   →   numero di sequenza del SYNACK` : i === 3 ? `riscontro nell'ACK = ${num(ack)}` : `cookie + 1 = ${num(COOKIE + 1)}   ${ok ? "=" : "≠"}   ${num(ack)}   →   ${ok ? "valido" : "scartato"}`}</Trace>
            </>
          );
        }}
      </Story>
    </>
  );
}

export const scenes = {
  mittente: () => <><Defs3 /><SenderLab /></>, scenari: Cases, raddoppio: Doubling, rapida: Fast, "quando-ack": () => <><Defs3 /><Policy /></>, rispedire: Resend,
  flusso: () => <><Defs3 /><FlowControl /></>, zero: () => <><Defs3 /><Zero /></>, "tre-vie": () => <><Defs3 /><Handshake /></>, cordata: () => <><Defs3 /><Rope /></>, "perche-tre": Ghost, chiusura: Closing, stati: States,
  bussare: () => <><Defs3 /><Knock /></>, flood: () => <><Defs3 /><Flood /></>, cookie: () => <><Defs3 /><Cookies /></>,
};

const run = (events) => events.reduce((s, e) => sender(s, typeof e === "number" ? { type: "ack", y: e } : { type: e }), start);
export const checks = [
  { name: "mittente: due segmenti, riscontro 120, timer fermo", got: () => { const s = run(["dati", "dati", 120]); return [s.base, s.next, s.timer]; }, want: [120, 120, false] },
  { name: "mittente: riscontro 100, resta il timer per il secondo", got: () => { const s = run(["dati", "dati", 100]); return [s.base, s.next, s.timer]; }, want: [100, 120, true] },
  { name: "mittente: al timeout riparte solo il 92", got: () => run(["dati", "dati", "timer"]).resent, want: 92 },
  { name: "libro fig. 3.34: il 92 riparte una volta", got: () => transfer(CASES.ack.run).resent, want: [92] },
  { name: "libro fig. 3.35: riparte il 92, il 100 no", got: () => transfer(CASES.tardi.run).resent, want: [92] },
  { name: "libro fig. 3.36: non riparte niente", got: () => transfer(CASES.cumulo.run).resent, want: [] },
  { name: "perso il primo segmento: dopo la copia il riscontro salta a 120", got: () => { const r = transfer(CASES.dati.run); return [r.resent, r.messages.filter((m) => m.y).map((m) => m.y)]; }, want: [[92], [92, 120]] },
  { name: "libro fig. 3.37: quattro ack 100, poi 157", got: () => quick(true).messages.filter((m) => m.y).map((m) => m.y), want: [100, 100, 100, 100, 157] },
  { name: "libro fig. 3.37: la copia del 100 parte prima del timeout", got: () => { const c = quick(true).messages.find((m) => m.again); return [quick(true).resent, c.at < 6]; }, want: [[100], true] },
  { name: "senza ritrasmissione rapida si aspetta il timer", got: () => quick(false).done > 2 * quick(true).done - 1, want: true },
  { name: "libro p. 29: 0,75 poi 1,5 poi 3 s", got: () => copies({ outage: 5, double: true }).list, want: [0.75, 2.25, 5.25] },
  { name: "guasto di 10 s: 13 copie a vuoto contro 3", got: () => [copies({ outage: 10, double: false }).wasted, copies({ outage: 10, double: true }).wasted], want: [13, 3] },
  { name: "tabella 3.2: i quattro riscontri", got: () => Object.keys(POLICY).map(reply), want: [2000, 3000, 1000, 3000] },
  { name: "perso il 3 su 8: GBN ne rispedisce sei, TCP uno", got: () => ["gbn", "tcp", "sack", "sr"].map((k) => Object.keys(resend(k, [3])).length), want: [6, 1, 1, 1] },
  { name: "persi in tre: TCP ci mette tre giri, con SACK uno", got: () => [Math.max(...Object.values(resend("tcp", [2, 4, 7]))), Math.max(...Object.values(resend("sack", [2, 4, 7])))], want: [3, 1] },
  { name: "con il controllo di flusso non si perde mai niente", got: () => [0, 4, 8, 16, 32].map((read) => flow({ read, control: true }).at(-1).lost), want: [0, 0, 0, 0, 0] },
  { name: "senza, il buffer trabocca", got: () => flow({ read: 8, control: false }).at(-1).lost > 500, want: true },
  { name: "a regime A spedisce alla velocità di chi legge", got: () => { const l = flow({ read: 8, control: true }).slice(-20); return Math.round(l.reduce((a, x) => a + x.send, 0) / 20); }, want: 8 },
  { name: "se nessuno legge la finestra arriva a zero e A si ferma", got: () => { const l = flow({ read: 0, control: true }).at(-1); return [l.rwnd, l.send]; }, want: [0, 0] },
  { name: "stati: ogni nome è nel suo pannello, e si finisce chiusi", got: () => [LIFE.every(([c, s]) => CS.includes(c) && SS.includes(s)), LIFE.at(-1).slice(0, 2)], want: [true, ["CLOSED", "CLOSED"]] },
  { name: "nmap: aperta, chiusa, bloccata", got: () => [verdict(443), verdict(6789), verdict(3306)], want: ["aperta", "chiusa", "bloccata"] },
  { name: "1.024 posti per 60 s: bastano 18 SYN al secondo", got: () => [enough(1024), enough(256), half({ rate: 10, slots: 256, t: 60 })], want: [18, 5, 256] },
  { name: "SYN cookie: vero accettato, inventato no", got: () => [accept(COOKIE + 1), accept(1234567890), cookie("198.51.100.24", 51325, ...WHO.slice(2)) !== COOKIE], want: [true, false, true] },
];

export const style = `
@keyframes t-fly{from{transform:translateX(var(--far))}}.tut .fly{animation:t-fly 1s ease-out}@media(prefers-reduced-motion:reduce){.tut .fly{animation:none}}
.tut .now{min-height:52px;margin:14px 0 0;color:var(--text)}
.tut .code span{display:block;padding:6px 10px;border-radius:6px;opacity:.55}.tut .code span[data-on]{background:#12233a;opacity:1;color:#d5f5dc}
.tut .grid8{display:grid;grid-template-columns:minmax(150px,auto) minmax(0,1fr) minmax(150px,auto);gap:10px 18px;align-items:center}.tut .grid8>div{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px}.tut .grid8 .btn{min-width:0;padding:0}.tut .grid8 .btn[aria-pressed=true]{border-color:#c2413b;background:#7f1d1d;color:#fff}
.tut .grid8 .who{font-size:15px;color:var(--dim)}.tut .grid8 .who b{display:block;color:var(--head)}.tut .grid8 .who small{font-size:13px}.tut .grid8 em{font-size:14px;font-style:normal;color:var(--dim)}
.tut .grid8 i{display:grid;place-items:center;height:36px;border-radius:5px;background:#161d27;font:600 15px "JetBrains Mono",monospace;font-style:normal;color:#0b0f16}.tut .grid8 i[data-again]{background:var(--amber)}.tut .grid8 i[data-waste]{background:var(--red)}
@media(max-width:700px){.tut .grid8{grid-template-columns:minmax(0,1fr);gap:4px}.tut .grid8 em{margin-bottom:12px}}
`;

const P5 = "3.5 TCP";
export const lessons = [
  {
    id: "3.5.4", n: "3.5.4", part: P5, title: "Il trasferimento affidabile", subtitle: "Tre eventi, un timer, tre scenari", pages: "25–28",
    open: `IP perde i datagrammi, li consegna in disordine, ogni tanto li rovina. I segmenti viaggiano dentro i datagrammi, quindi subiscono le stesse disgrazie. Eppure chi legge da un socket TCP trova **esattamente** i byte che l'altro ha scritto: nessuno rovinato, nessun buco, nessun doppione, nell'ordine giusto. Gli attrezzi per riuscirci li conosci già tutti. La sorpresa è quanto è piccolo il programma che li usa.`,
    blocks: [
      { type: "text", ref: "3.5.4", title: "Un timer solo", body: `Per ragionare è comodo pensare a un timer per ogni segmento in viaggio. In pratica gestirne centinaia costa troppo, quindi la raccomandazione ufficiale (RFC 6298) è di usarne **uno solo**, anche se i segmenti non confermati sono molti. Pensalo come il timer *del più vecchio*.

Procediamo in due tappe. Prima un TCP molto semplificato: si accorge delle perdite solo quando scade il timer, e nessuno gli limita la velocità. Poi, nella prossima sezione, uno più sveglio. Per non complicarci la vita i dati vanno in una direzione sola: A spedisce a B un file grande.` },
      { type: "text", title: "Due variabili e tre eventi", body: `A tiene a mente due numeri. **SendBase** è il più vecchio byte non ancora confermato: tutto quello che viene prima è arrivato di sicuro. **NextSeqNum** è il prossimo byte da spedire. Quello che sta in mezzo è in viaggio.

Poi aspetta che succeda una di queste tre cose:

1. **L'applicazione consegna dei dati.** A li mette in un segmento con numero NextSeqNum e lo passa a IP. Se il timer è fermo lo fa partire, con la durata calcolata in [3.5.3](#3.5.3).
2. **Il timer scade.** A rispedisce il segmento che lo ha fatto scadere, cioè il più vecchio non confermato, e fa ripartire il timer.
3. **Arriva un riscontro**, con un numero y. I riscontri sono cumulativi: y conferma *tutti* i byte prima di y. Se y è più grande di SendBase c'è qualcosa di nuovo: A sposta SendBase, e se resta altro in sospeso fa ripartire il timer.` },
      { type: "scene", id: "mittente", fig: "3.33", title: "Fai tu il mittente", intro: "Scatena gli eventi nell'ordine che vuoi. In basso si accende la parte di programma che è appena scattata." },
      { type: "text", ref: "3.5.4+1", title: "Tre scenari, più uno", body: `Un programma così corto nasconde parecchie finezze. Si vedono meglio con qualche caso concreto. A spedisce un segmento con numero 92 e 8 byte di dati, quindi si aspetta il riscontro **100**. Se ne spedisce subito un altro, con numero 100 e 20 byte, per quello si aspetta **120**.` },
      { type: "scene", id: "scenari", fig: ["3.34", "3.35", "3.36"], title: "Che cosa riparte, e che cosa no", caption: "I primi tre casi sono quelli del libro. In giallo i segmenti rispediti." },
      { type: "check", id: "c-sendbase", q: "SendBase vale 3.000, e arriva un riscontro con numero 3.000. Che cosa fa il mittente semplificato?", answer: 0, options: [
        ["Niente: non conferma niente di nuovo", "Il numero non è più grande di SendBase. Questo mittente lo ignora. Ma un riscontro ripetuto un'informazione la contiene, e nella prossima sezione impariamo a usarla."],
        ["Rispedisce subito il segmento 3.000", "È quello che farebbe un TCP più sveglio, e dopo averne visti tre. Quello semplificato si muove solo quando scade il timer."],
        ["Porta SendBase a 3.001", "SendBase prende il valore del riscontro, non ci aggiunge uno. E qui è già 3.000."]] },
      { type: "rule", body: "Il riscontro dice fin dove si è al sicuro. Al resto pensa il timer." },
    ],
    recap: ["TCP trasforma il servizio inaffidabile di IP in un flusso senza errori, buchi, doppioni o disordine.", "Usa un timer solo, quello del segmento più vecchio non confermato.", "Al timeout rispedisce un segmento, non tutti.", "Un riscontro cumulativo può coprirne uno perso."],
    words: [["SendBase", "Il numero del più vecchio byte non ancora confermato."], ["NextSeqNum", "Il numero del prossimo byte da spedire."], ["Timer di ritrasmissione", "L'unico timer di TCP per i segmenti in viaggio: quando scade riparte il più vecchio."]],
  },
  {
    id: "3.5.4b", n: "3.5.4", part: P5, title: "Accorgersene prima", subtitle: "Attese che raddoppiano, riscontri ripetuti, e che cosa ha scelto TCP", pages: "28–33",
    open: `Il mittente che hai appena guidato funziona, ma è ingenuo in due modi. Quando la rete è in crisi continua a rispedire allo stesso ritmo, e così la peggiora. E quando si perde un segmento solo resta fermo fino allo scadere del timer, che può essere lungo. Le versioni vere di TCP rimediano a tutte e due le cose. Alla fine rispondiamo alla domanda lasciata in sospeso all'inizio del capitolo: **Go-Back-N o Selective Repeat?**`,
    blocks: [
      { type: "text", ref: "3.5.4+2", title: "Raddoppiare l'attesa", body: `Quando il timer scade, TCP rispedisce il segmento più vecchio come prima. Ma il prossimo intervallo non lo calcola con la formula di EstimatedRTT e DevRTT: **raddoppia quello precedente**. Se il timeout era 0,75 secondi diventa 1,5, e se scade di nuovo 3. Cresce in modo esponenziale. Alla prima buona notizia, un riscontro o nuovi dati dall'applicazione, si torna alla formula.

Perché essere così pazienti? Perché un timer che scade vuol dire quasi sempre **congestione**: troppi pacchetti in coda in qualche router. Se tutti insistessero allo stesso ritmo, le code non si svuoterebbero mai. È una forma limitata di controllo di congestione; quella completa sta nella sezione 3.7. Ethernet, nel capitolo 6, usa un'idea simile.` },
      { type: "scene", id: "raddoppio", title: "Un cavo staccato", intro: "Allunga il guasto e confronta quante copie partono per niente." },
      { type: "work", body: "È l'**exponential backoff** che si usa quando si richiama un'API che non risponde. Con un'aggiunta importante: se mille client falliscono nello stesso momento e raddoppiano tutti allo stesso modo, tornano a bussare tutti insieme. Per questo si aggiunge un po' di caso, il [jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/)." },
      { type: "text", ref: "3.5.4+3", title: "Lo stesso riscontro, ancora", body: `Il secondo difetto è la lentezza. Il timeout può essere lungo, e intanto il segmento perso non riparte. Per fortuna spesso c'è un indizio che arriva molto prima: l'**ACK duplicato**, cioè un riscontro che riconferma qualcosa di già confermato.

Perché B dovrebbe ripetersi? Per capirlo bisogna guardare quando, di preciso, chi riceve manda un riscontro. Le regole sono quattro.` },
      { type: "scene", id: "quando-ack", fig: "3.2", title: "Quando risponde chi riceve", intro: "Scegli quale segmento arriva." },
      { type: "text", title: "La ritrasmissione rapida", body: `La terza regola è quella che ci serve. Quando B vede un buco vorrebbe dire «mi manca questo», ma TCP non ha riscontri negativi. L'unica cosa che può fare è **ripetere il numero** che sta aspettando.

Di solito A spedisce molti segmenti uno dietro l'altro. Se se ne perde uno, tutti quelli dopo provocano un ACK duplicato, e ne arriva una raffica. Così TCP ha una regola: **al terzo duplicato** considera perso il segmento che viene subito dopo quello confermato tre volte, e lo rispedisce senza aspettare il timer. Tre copie, insomma, valgono come un «no» che TCP non sa dire. Si chiama **fast retransmit**, ritrasmissione rapida.` },
      { type: "scene", id: "rapida", fig: "3.37", title: "Cinque segmenti, il secondo si perde" },
      { type: "check", id: "c-tre", q: "Perché aspettare tre duplicati? Ne basterebbe uno per sapere che c'è un buco.", answer: 1, options: [
        ["Perché un riscontro solo potrebbe essersi rovinato", "Un segmento rovinato lo scopre il checksum, e viene scartato. Non è questo il motivo."],
        ["Perché il segmento potrebbe essere soltanto in ritardo", "I datagrammi possono sorpassarsi. Uno o due duplicati capitano anche se non si è perso niente; tre sono un indizio serio."],
        ["Per dare al timer il tempo di scadere", "Al contrario: si fa tutto questo proprio per non aspettare il timer."]] },
      { type: "today", body: "Contare fino a tre non basta sempre: se si perde l'*ultimo* segmento, dopo non arriva niente che possa provocare duplicati. Dal 2021 c'è un metodo che guarda **il tempo** invece di contare: se è già arrivato un segmento partito dopo, quello prima è probabilmente perso. Si chiama [RACK-TLP](https://www.rfc-editor.org/rfc/rfc8985.html), e in [Linux è attivo di default](https://docs.kernel.org/5.10/networking/ip-sysctl.html)." },
      { type: "text", ref: "3.5.4+4", title: "Go-Back-N o Selective Repeat?", body: `I riscontri di TCP sono cumulativi, e chi spedisce deve ricordarsi solo SendBase e NextSeqNum. Detta così, sembra **Go-Back-N**. Ma ci sono differenze vistose.

• Molte versioni di TCP **tengono da parte** i segmenti arrivati in anticipo invece di buttarli.
• Se di una fila se ne perde uno, Go-Back-N rispedisce quello e tutti i successivi. TCP ne rispedisce **al massimo uno**.
• Se si perde soltanto un riscontro, TCP non rispedisce niente, purché il riscontro successivo arrivi prima dello scadere del timer.

Il libro la differenza la mostra proprio con un riscontro perso. Lì però anche Go-Back-N se la caverebbe, perché pure i suoi riscontri sono cumulativi. Per vederla davvero deve perdersi un segmento, come nella figura qui sotto.

Poi c'è un'estensione, il **selective acknowledgment** o SACK (RFC 2018): chi riceve elenca anche i pezzi arrivati in anticipo, e chi spedisce rispedisce solo quelli che mancano. A quel punto TCP somiglia molto a **Selective Repeat**. La risposta giusta quindi è: un ibrido dei due.` },
      { type: "scene", id: "rispedire", title: "Otto segmenti, quattro caratteri", intro: "Scegli quali si perdono, e confronta. Prova anche a perderne tre." },
      { type: "rule", body: "Una perdita si può scoprire in due modi: perché passa troppo tempo, o perché l'altro si ripete." },
    ],
    recap: ["A ogni timeout l'attesa raddoppia: la rete in crisi non va peggiorata.", "Quando c'è un buco, chi riceve ripete subito il numero che aspetta: è l'ACK duplicato.", "Al terzo duplicato il segmento riparte senza aspettare il timer.", "TCP è un ibrido fra Go-Back-N e Selective Repeat; con SACK somiglia di più al secondo."],
    words: [["ACK duplicato", "Un riscontro con lo stesso numero di uno già ricevuto."], ["Fast retransmit", "Rispedire un segmento al terzo ACK duplicato, prima che scada il timer."], ["Riscontro ritardato (delayed ACK)", "Un riscontro trattenuto fino a 500 ms, nella speranza di confermare due segmenti insieme."], ["SACK", "L'opzione con cui chi riceve elenca anche i pezzi arrivati fuori ordine."], ["Backoff esponenziale", "Raddoppiare l'attesa a ogni tentativo fallito."]],
  },
  {
    id: "3.5.5", n: "3.5.5", part: P5, title: "Il controllo di flusso", subtitle: "Non spedire più di quanto l'altro riesca a leggere", pages: "33–35",
    open: `I byte arrivati giusti e in ordine vanno nel buffer di ricezione, e ci restano finché l'applicazione non li legge. Ma l'applicazione può avere altro da fare: scrivere su disco, disegnare, aspettare un database. Se lei legge piano e l'altro spedisce in fretta, **il buffer trabocca**. Il controllo di flusso serve a evitarlo: fa andare chi spedisce alla velocità di chi legge.`,
    blocks: [
      { type: "text", ref: "3.5.5", title: "Da non confondere", body: `TCP frena chi spedisce anche per un altro motivo: il **controllo di congestione**. L'effetto è lo stesso, la causa no.

• **Controllo di flusso**: non ce la fa *chi riceve*.
• **Controllo di congestione**: non ce la fa *la rete* in mezzo.

Molti autori usano i due nomi come se fossero sinonimi. Tenerli separati aiuta, soprattutto quando devi capire perché qualcosa è lento.` },
      { type: "text", title: "La finestra di ricezione", body: `B assegna alla connessione un buffer di una certa grandezza, **RcvBuffer**. Poi tiene d'occhio due numeri: l'ultimo byte arrivato dalla rete (LastByteRcvd) e l'ultimo letto dall'applicazione (LastByteRead). La differenza è quello che occupa spazio, e non deve mai superare RcvBuffer. Quello che avanza è la **finestra di ricezione**, in breve *rwnd*. Cambia di continuo:

\`rwnd = RcvBuffer − (LastByteRcvd − LastByteRead)\`

B scrive questo numero **in ogni segmento che manda ad A**, nel campo che hai visto in [3.5.2](#3.5.2). All'inizio il buffer è vuoto, quindi la finestra vale quanto tutto il buffer. A, dal canto suo, sta attento a non avere mai in viaggio più byte non confermati di quanti ne permetta la finestra:

\`LastByteSent − LastByteAcked ≤ rwnd\`

Dato che TCP è full-duplex, ogni lato tiene la sua finestra. Per semplicità qui supponiamo che chi riceve butti i segmenti fuori ordine.` },
      { type: "scene", id: "flusso", fig: "3.38", title: "Uno spedisce, l'altro legge", intro: "Cambia la velocità di lettura. Poi togli il controllo e guarda che cosa si perde." },
      { type: "text", title: "Il problema della finestra chiusa", body: `C'è un dettaglio insidioso. Quando la finestra arriva a zero, A si ferma. Poi l'applicazione di B legge, e si libera posto. **Ma chi lo dice ad A?** TCP spedisce un segmento solo se ha dati da mandare o riscontri da dare, e B può non avere né gli uni né gli altri. A resterebbe bloccato per sempre.

La soluzione prevista dalla specifica: quando la finestra è zero, A continua a mandare segmenti con **un solo byte di dati**. B è costretto a rispondere, e prima o poi in una risposta ci sarà una finestra diversa da zero.` },
      { type: "scene", id: "zero", title: "Chi parla per primo?" },
      { type: "text", title: "E UDP?", body: `UDP non ha controllo di flusso. I segmenti che arrivano si mettono in coda in un buffer di dimensione limitata davanti al socket, e il processo ne legge uno intero alla volta. Se è lento il buffer si riempie, e quelli che arrivano dopo **vengono buttati**.` },
      { type: "check", id: "c-lento", q: "Scarichi un file su un telefono vecchio, che scrive piano sulla memoria. La rete è libera e il server è potente. Che cosa tiene bassa la velocità?", answer: 1, options: [
        ["Il controllo di congestione", "La rete è libera, quindi non c'è niente da decongestionare."],
        ["Il controllo di flusso", "L'app legge piano, il buffer si riempie, la finestra si stringe. Il server rallenta perché è il telefono a chiederglielo."],
        ["Il checksum", "Serve a scoprire gli errori, non regola nessuna velocità."]] },
      { type: "work", body: "In Node lo incontri con il nome di **backpressure**. Se chi riceve legge piano, la finestra si chiude, il buffer di invio si riempie, e `socket.write()` comincia a restituire `false`: vuol dire «fermati, aspetta l'evento `drain`». Se lo ignori i dati si accumulano nella memoria del tuo processo. `pipe()` e `pipeline()` se ne occupano da soli." },
      { type: "rule", body: "Chi riceve dice quanto posto ha. Chi spedisce si adegua." },
    ],
    recap: ["La finestra di ricezione è lo spazio libero nel buffer di chi riceve, e viaggia in ogni segmento.", "Chi spedisce non tiene mai in viaggio più byte di quanti ne permette.", "Con la finestra a zero si mandano sonde da un byte, per sapere quando riaprirà.", "Il flusso riguarda chi riceve, la congestione riguarda la rete."],
    words: [["Controllo di flusso", "Adattare la velocità di chi spedisce a quella di chi legge."], ["Finestra di ricezione (rwnd)", "Lo spazio libero nel buffer di ricezione."], ["RcvBuffer", "La dimensione totale del buffer di ricezione."], ["Sonda", "Un segmento da un byte che serve a farsi dire quanto vale la finestra."]],
  },
  {
    id: "3.5.6", n: "3.5.6", part: P5, title: "Aprire e chiudere una connessione", subtitle: "Tre segmenti per cominciare, quattro per finire", pages: "36–40",
    open: `Come si apre e si chiude una connessione non sembra l'argomento più emozionante del capitolo. Conta per due motivi. Il primo è il tempo: ogni connessione nuova fa aspettare un giro completo prima del primo byte utile, e aprendo una pagina web si sente. Il secondo è la sicurezza: alcuni degli attacchi più comuni sfruttano proprio questo momento. Partiamo dall'apertura, che avevamo lasciato in sospeso in [3.5.1](#3.5.1).`,
    blocks: [
      { type: "text", ref: "3.5.6", title: "I tre passi", body: `Il processo client chiede al suo TCP di aprire una connessione con un processo sul server. Quello che segue è l'**handshake a tre vie**.` },
      { type: "scene", id: "tre-vie", fig: "3.39", title: "SYN, SYNACK, ACK", caption: "I chip accanto alle macchine sono la memoria riservata alla connessione. I numeri iniziali sono inventati: quelli veri hanno fino a dieci cifre." },
      { type: "text", title: "Che cosa ricordare", body: `Il primo segmento si chiama **segmento SYN**, il secondo **segmento SYNACK**. Il libro chiama i due numeri iniziali *client_isn* e *server_isn* (ISN sta per *initial sequence number*). Ognuno conferma quello dell'altro **aggiungendo uno**, come se il SYN contasse per un byte.

Sceglierli davvero a caso è importante anche per la sicurezza: chi riuscisse a indovinarli potrebbe infilarsi in una connessione altrui.` },
      { type: "text", title: "Succede anche in parete", body: `Il libro fa notare che la stessa procedura la usano gli arrampicatori: chi sale e chi lo assicura da terra si scambiano tre messaggi prima di staccare i piedi. Anche lì tutti e due devono essere sicuri che l'altro sia pronto.` },
      { type: "scene", id: "cordata", title: "Prima di salire" },
      { type: "text", title: "Perché tre e non due?", body: `Il libro lascia la domanda agli esercizi. Una buona risposta è questa: sulla rete girano anche **segmenti vecchi**, rimasti bloccati da qualche parte. Il terzo messaggio permette al server di scoprire se la richiesta era vera.` },
      { type: "scene", id: "perche-tre", title: "Un SYN arrivato troppo tardi" },
      { type: "text", title: "Tutte le cose belle finiscono", body: `Uno qualsiasi dei due processi può chiudere. Alla chiusura le risorse, cioè buffer e variabili, vengono liberate in tutti e due gli host. Supponi che cominci il client: il suo TCP manda un segmento con il flag **FIN** a 1. Il server lo conferma. Quando ha finito anche lui, manda il *suo* FIN, e il client conferma.

Sono quattro segmenti, perché ogni direzione si chiude per conto suo. E dopo l'ultimo il client non sparisce subito.` },
      { type: "scene", id: "chiusura", fig: "3.40", title: "FIN, ACK, FIN, ACK, e un po' di pazienza", intro: "Guarda che cosa cambia se l'ultimo ACK si perde." },
      { type: "text", title: "La vita di una connessione", body: `Durante la sua vita il TCP di ogni host attraversa una serie di **stati**: in ognuno aspetta qualcosa, e sa che cosa fare quando arriva. I nomi li ritrovi tali e quali nei comandi che elencano le connessioni di un computer, come \`ss\` o \`netstat\`.` },
      { type: "scene", id: "stati", fig: ["3.41", "3.42"], title: "Due quadri, una connessione", intro: "Fai avanzare la storia: una spia per volta, da una parte e dall'altra.", caption: "Qui è il client a chiudere, ma potrebbe farlo anche il server: i ruoli si scambierebbero." },
      { type: "text", title: "Perché aspettare in TIME_WAIT", body: `Chi chiude per primo resta per un po' in **TIME_WAIT**, così può rimandare l'ultimo ACK se si è perso. Quanto, dipende dal sistema: valori tipici sono 30 secondi, 1 minuto, 2 minuti. Solo dopo la connessione è chiusa davvero, e tutte le risorse, numero di porta compreso, tornano libere.

La figura racconta il percorso normale. Esistono anche casi strani, per esempio quando tutti e due aprono, o chiudono, nello stesso istante. Il libro li lascia fuori, e noi pure.` },
      { type: "today", body: "In Linux TIME_WAIT dura **60 secondi**, scritti nel codice: [non c'è un'impostazione per cambiarli](https://vincent.bernat.ch/en/blog/2014-tcp-time-wait-state-linux), nonostante quello che si legge in molti articoli." },
      { type: "check", id: "c-timewait", q: "Su un server trovi migliaia di connessioni in TIME_WAIT. Che cosa ti dice?", answer: 2, options: [
        ["Che i client non rispondono più", "Un client che sparisce lascia il server ad aspettare in altri stati. In TIME_WAIT l'altro ha già risposto a tutto."],
        ["Che qualcuno sta attaccando con dei SYN", "Le connessioni di un SYN flood si fermano a metà, in SYN_RCVD. Qui si sono aperte e chiuse regolarmente."],
        ["Che è il server a chiudere per primo", "TIME_WAIT tocca a chi manda il primo FIN. Di solito non è un problema: ogni riga sparisce da sola in un minuto."]] },
      { type: "work", body: "Se il tuo backend apre una connessione nuova per ogni chiamata a un altro servizio, e poi la chiude, ogni volta lascia una porta occupata in TIME_WAIT. Con molto traffico le porte libere finiscono. Il rimedio è **riusare le connessioni**: keep-alive per HTTP, connection pool per il database. E in più ti risparmi l'handshake ogni volta." },
    ],
    recap: ["Si apre con SYN, SYNACK, ACK: ognuno sceglie un numero iniziale e conferma quello dell'altro.", "Il terzo messaggio serve a scoprire i SYN vecchi.", "Si chiude con FIN e ACK in ognuna delle due direzioni.", "Chi chiude per primo aspetta in TIME_WAIT, per poter ripetere l'ultimo ACK."],
    words: [["Segmento SYN", "Il primo segmento di una connessione, con il flag SYN a 1."], ["Segmento SYNACK", "La risposta del server: accetta e dichiara il proprio numero iniziale."], ["FIN", "Il flag di chi non ha altro da spedire."], ["Stati di TCP", "Le fasi che una connessione attraversa, da CLOSED a CLOSED."], ["TIME_WAIT", "L'attesa finale di chi ha chiuso per primo."]],
  },
  {
    id: "3.5.6b", n: "3.5.6", part: P5, title: "Porte chiuse, firewall e SYN flood", subtitle: "Quando qualcosa non va come previsto", pages: "40–42",
    open: `Finora client e server erano d'accordo: uno bussava, l'altro era in ascolto. Su Internet arrivano anche segmenti che nessuno aspetta: a porte sbagliate, a programmi spenti, a volte mandati apposta per fare danni. Vediamo come reagisce TCP. È utile anche se non ti occupi di sicurezza: quando una connessione fallisce, **il modo in cui fallisce** ti dice dov'è il problema.`,
    blocks: [
      { type: "text", ref: "3.5.6", title: "Qui non c'è nessuno", body: `Arriva un SYN per la porta 80, ma su quell'host non gira nessun server web. TCP risponde con un segmento speciale, che ha il flag **RST** a 1 (*reset*). Vuol dire: «non ho un socket per questo segmento, non rimandarlo».

Con UDP è diverso, perché UDP non ha flag. L'host risponde con un messaggio di **ICMP**, un protocollo di servizio che il libro spiega nel capitolo 5.` },
      { type: "text", title: "Bussare a tutte le porte", body: `C'è uno strumento che sfrutta proprio queste risposte: **nmap**. Manda un SYN a una porta e guarda che cosa torna indietro. I casi sono tre.` },
      { type: "scene", id: "bussare", title: "Che cosa dice il silenzio", intro: "Scegli una porta e guarda che cosa risponde il server." },
      { type: "text", title: "Uno strumento a doppio taglio", body: `Con lo stesso metodo nmap riconosce porte UDP aperte, firewall e la loro configurazione, e perfino le versioni dei programmi e dei sistemi operativi. Chi amministra una rete lo usa per scoprire che cosa ha lasciato aperto. Chi vuole entrarci, anche. Sulle macchine degli altri si usa solo con il loro permesso.` },
      { type: "work", body: "Sono i due errori che vedi più spesso. **Connection refused** (`ECONNREFUSED`) è un RST: la macchina c'è, ma il servizio è spento o ascolta su un'altra porta. **Timeout** (`ETIMEDOUT`) è silenzio: un firewall, un security group del cloud, un indirizzo sbagliato. Il primo si risolve sul server, il secondo quasi sempre sulla rete." },
      { type: "text", ref: "3.5.6+1", title: "SYN flood: tante domande, nessun seguito", body: `Torna al secondo passo dell'handshake. Quando riceve un SYN, il server **riserva subito** buffer e variabili, risponde, e aspetta l'ACK. Se l'ACK non arriva, dopo un minuto o più rinuncia e libera tutto. Nel frattempo quella connessione è *a metà*, e occupa memoria.

Un attaccante può approfittarne. Manda una valanga di SYN e non completa mai il terzo passo. La memoria del server si riempie di connessioni a metà, mai usate, e per i client veri **non resta posto**. È il **SYN flood**, uno dei primi attacchi di *denial of service* mai documentati: era il 1996.` },
      { type: "scene", id: "flood", title: "Quanto poco basta", intro: "Regola la forza dell'attacco e la memoria del server, poi guarda che cosa succede a Giulia." },
      { type: "text", title: "La difesa: non ricordare niente", body: `La difesa si chiama **SYN cookies** (RFC 4987). Ce l'hanno quasi tutti i sistemi operativi, ed è molto elegante. Il punto debole è la memoria spesa prima di sapere con chi si parla. Quindi il server smette di spenderla: **si fa riportare l'informazione dal client**.` },
      { type: "scene", id: "cookie", title: "Un numero che si verifica da solo", caption: "La funzione hash è un giocattolo, e gli ingredienti sono quelli descritti dal libro. Nella realtà il segreto è molto più lungo e il cookie contiene anche altro." },
      { type: "today", body: "In Linux i SYN cookies sono accesi [di default](https://docs.kernel.org/5.10/networking/ip-sysctl.html), ma entrano in azione solo quando la coda delle connessioni a metà è piena. Finché c'è posto si usa il metodo normale." },
      { type: "check", id: "c-cookie", q: "Con i SYN cookies il server dimentica il SYN appena ha risposto. Come fa a riconoscere l'ACK giusto?", answer: 0, options: [
        ["L'ACK riporta il cookie più uno, e il server può ricalcolarlo", "Gli ingredienti sono nell'ACK stesso, indirizzi e porte, più il segreto che conosce solo lui. Non gli serve ricordare niente."],
        ["Si fida di chiunque mandi un ACK", "Così basterebbe inventarne uno. Il conto serve proprio a scartare quelli inventati."],
        ["Chiede al client di rimandare il SYN", "Allungherebbe ogni connessione di un giro. Il cookie fa tutto dentro i tre messaggi normali."]] },
      { type: "rule", body: "Un rifiuto è un'informazione. Anche il silenzio lo è." },
    ],
    recap: ["Se nessuno ascolta, TCP risponde RST; per UDP arriva un messaggio ICMP.", "SYNACK: porta aperta. RST: chiusa ma raggiungibile. Silenzio: probabilmente un firewall.", "Un SYN flood riempie la memoria del server di connessioni a metà.", "Con i SYN cookies il server non riserva niente finché il client non dimostra di esistere."],
    words: [["RST", "Il flag che rifiuta un segmento o interrompe una connessione."], ["ICMP", "Il protocollo con cui host e router si segnalano i problemi."], ["Firewall", "Un filtro che lascia passare solo il traffico permesso."], ["Connessione a metà", "Una connessione a cui manca il terzo segmento dell'handshake."], ["Denial of service (DoS)", "Un attacco che rende un servizio inutilizzabile sovraccaricandolo."], ["SYN cookie", "Un numero iniziale calcolato, che permette al server di non ricordare niente."]],
  },
];
