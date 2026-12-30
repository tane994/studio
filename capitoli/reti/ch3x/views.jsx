// Le figure con cui si prevede: i riscontri, il timer, il buffer, le chiamate, i pezzi a turno
import { useState } from "react";
import { C, Stats, Toggle, num, useStepper } from "base";
import { Label, Scene } from "kit";
import { Chart, Cross, polyline } from "objects";
import { Bars, Stepper, useReplay } from "./net.jsx";
import { calls, closes, done, fill, flows, guess, leaves, run, timeout, total } from "./models.js";

const Row = ({ children }) => <div style={{ marginTop: 14 }}>{children}</div>;

// ---- un segmento per riga: a sinistra il suo numero, a destra che cosa risponde la valle ---------------------------------------------------------
export function Rows({ work, ran }) {
  const c = work.c, r = run(c), s = useStepper(c.n + 1, { ms: 900, from: "start" }), k = ran ? s.t : 0, seen = r.out.slice(0, Math.floor(k + 1e-6)), again = k >= c.n + 1 - 1e-6, last = seen.filter((x) => !x.lost).at(-1), hole = c.first + c.lost * c.size;
  useReplay(ran, s);
  const rows = [...r.out, ...(ran ? [{ again: true, seq: hole, ack: r.after }] : [])];
  return (
    <>
      <Scene h={rows.length * 32 + 34} label={ran ? `La valle aspetta il byte ${num(again ? r.after : last?.ack ?? c.first)}` : `${c.n} segmenti in partenza, uno si perde`}>
        {(w, n) => { const l = n ? 62 : 104, e = n ? w - 112 : w - 196; return (
          <>
            <Label x={6} y={16} anchor="start" color="#9ecbff" bold>rifugio</Label><Label x={e + 14} y={16} anchor="start" color="#c4b1fd" bold>valle</Label>
            {rows.map((x, i) => { const y = 42 + i * 32, on = x.again ? again : i < k, hue = x.again ? C.cache : C.client, stop = x.lost ? l + (e - l) * 0.55 : e; return (
              <g key={i} opacity={x.again && !on ? 0.25 : 1}>
                <Label x={6} y={y + 5} anchor="start" mono color={x.again ? "#fcd34d" : "#c9d1d9"}>{num(x.seq)}</Label><path d={`M${l} ${y}H${stop}`} stroke={hue} strokeWidth={3} opacity={on || !ran ? 1 : 0.3} />{!x.lost && <path d={`M${e - 8} ${y - 6}l8 6-8 6`} stroke={hue} strokeWidth={3} fill="none" opacity={on || !ran ? 1 : 0.3} />}{x.lost && <Cross x={stop + 12} y={y} r={7} />}
                {on && !x.lost && <Label x={e + 14} y={y + 5} anchor="start" mono color={x.dup ? "#fcd34d" : "#c4b1fd"}>{`ack ${num(x.ack)}${!n && x.dup ? `, duplicato ${x.dup}` : ""}`}</Label>}
              </g>); })}
          </>); }}
      </Scene>
      {ran && <><Stats items={[[num(again ? r.after : last?.ack ?? c.first), "il prossimo byte atteso"], [String(again ? 0 : last?.dup ?? 0), "duplicati", C.cache]]} /><Stepper s={s} /></>}
    </>
  );
}

// ---- la stima, il margine, e le partenze che si allontanano ------------------------------------------------------------------------------------------
export function Timer({ work, ran }) {
  const c = work.c, [k, setK] = useState(0), t0 = timeout(c), go = leaves(t0, work.copies + 1), g = guess(c), names = ["1ª volta", "2ª volta", "3ª volta", "4ª volta", "5ª volta", "6ª volta"];
  const first = [{ name: "stima prima", bars: [{ from: 0, to: c.est, color: C.idle }] }, { name: "la misura", bars: [{ from: 0, to: c.sample, color: C.client }] }, { name: "stima dopo", note: "?", bars: ran ? [{ from: 0, to: g, color: C.ok }] : [] }, { name: "timeout", note: "?", bars: ran ? [{ from: 0, to: g, color: C.ok }, { from: g, to: t0, color: C.cache }] : [] }];
  const then = names.slice(0, work.copies).map((name, i) => ({ name, bars: [{ from: go[i], to: Math.min(go[i + 1], work.end), color: work.fixed && go[i] >= work.fixed ? C.ok : C.cache }] }));
  return (
    <>
      {ran && k === 1 ? <Bars rows={then} end={work.end} tick={work.tick} label={`Le partenze: ${go.slice(0, work.copies).map((x) => num(x)).join(", ")} millisecondi`} /> : <Bars rows={first} end={work.near} tick={work.small} label="La stima e il timeout" />}
      {ran && <><Stats items={k ? go.slice(0, work.copies).slice(-3).map((x, i) => [`${num(x)} ms`, `parte la ${names[work.copies - 3 + i].replace(" volta", "")} volta`]) : [[`${num(g)} ms`, "la stima", C.ok], [`${num(t0)} ms`, "il timeout", C.cache]]} /><Row><Toggle label="Che cosa guardi" value={k} onChange={setK} options={[[0, "Il conto"], [1, "Le partenze"]]} /></Row></>}
    </>
  );
}

// ---- il buffer di chi riceve -----------------------------------------------------------------------------------------------------------------------------
export function Upload({ work, ran }) {
  const [k, setK] = useState(0), c = work.plans[k].c, end = done(c), s = useStepper(40, { ms: 80, from: "start" }), t = ran ? (s.t / 40) * end : 0, f = fill(c, t), z = closes(c), marks = [...new Set([0, z, c.file, ...Array.from({ length: 80 }, (_, i) => (i / 80) * end)])].filter((x) => x <= t).sort((a, b) => a - b);
  useReplay(ran, s);
  return (
    <>
      <Chart h={224} x={[0, work.end]} y={[0, work.top * 1.1]} xt={Array.from({ length: work.end / work.tick + 1 }, (_, i) => i * work.tick)} yt={[0, 250, 500, 750, 1000]} fy={(v) => num(v)} left={54} xl="secondi" yl="KB nel buffer" label={ran ? `Dopo ${num(t, 1)} secondi nel buffer ci sono ${num(f.held)} KB` : "Il buffer della valle, vuoto"}>
        {(X, Y) => <><path d={`M${X(0)} ${Y(c.buf)}H${X(work.end)}`} stroke={C.bad} strokeDasharray="6 5" /><Label x={X(work.end) - 4} y={Y(c.buf) - 8} anchor="end" color="#fca5a5">buffer pieno, finestra 0</Label>{ran && marks.length > 1 && <path d={polyline([...marks, t].map((x) => [X(x), Y(fill(c, x).held)]))} fill="none" stroke={C.client} strokeWidth={3} strokeLinejoin="round" />}<circle cx={X(t)} cy={Y(f.held)} r={5} fill={C.client} /></>}
      </Chart>
      {ran && <><Stats items={[[`${num(t, 1)} s`, "passati"], [`${num(c.buf - f.held)} KB`, "la finestra", C.cache], [`${num((f.read / c.file) * 100)}%`, "letto dal programma"]]} /><Stepper s={s} /><Row><Toggle label="Che cosa cambi" value={k} onChange={(v) => { setK(v); s.restart(); }} options={work.plans.map((p, i) => [i, p.name])} /></Row></>}
    </>
  );
}

// ---- chiamate una dopo l'altra: aprire e chiedere -----------------------------------------------------------------------------------------------------------
export function Calls({ work, ran }) {
  const [k, setK] = useState(0), c = work.plans[k].c, list = calls(c), all = total(c), s = useStepper(30, { ms: 90, from: "start" });
  useReplay(ran, s);
  return (
    <>
      <Bars rows={list.map((x, i) => ({ name: `chiamata ${i + 1}`, note: "", bars: ran ? [{ from: x.from, to: x.opened, color: C.cache }, { from: x.opened, to: x.to, color: C.client }].filter((b) => b.to > b.from) : [] }))} end={work.end} tick={work.tick} now={ran ? (s.t / 30) * all : undefined} label={ran ? `In tutto ${num(all)} millisecondi` : `${c.n} chiamate, una dopo l'altra`} />
      {ran && <><Stats items={[[`${num(all)} ms`, "in tutto"], [`${num(list.reduce((a, x) => a + x.opened - x.from, 0))} ms`, "per aprire", C.cache], [`${num(c.n * c.rtt)} ms`, "per chiedere", C.client]]} /><Stepper s={s} /><Row><Toggle label="La connessione" value={k} onChange={(v) => { setK(v); s.restart(); }} options={work.plans.map((p, i) => [i, p.name])} /></Row></>}
    </>
  );
}

// ---- i pezzi a turno: arrivati, e consegnati ---------------------------------------------------------------------------------------------------------------------
const HUES = [C.client, C.server, C.cache];
export function Weave({ work, ran }) {
  const c = work.c, [split, setSplit] = useState(false), f = flows(c, split), s = useStepper(work.end / 10, { ms: 260, from: "start" }), t = ran ? s.t * 10 : 0;
  useReplay(ran, s);
  const ready = f.pieces.filter((p) => p.up <= t).length, here = f.pieces.filter((p) => p.at <= t).length;
  return (
    <>
      <Scene h={c.files * 44 + 40} label={ran ? `A ${num(t)} millisecondi sono arrivati ${here} pezzi, consegnati ${ready}` : `${c.files * c.each} pezzi in arrivo, il quarto si perde`}>
        {(w, n, H) => { const l = n ? 66 : 86, X = (v) => l + (v / work.end) * (w - l - 12), size = Math.min(n ? 12 : 22, X(c.tick) - X(0) - 2), marks = Array.from({ length: work.end / work.tick + 1 }, (_, i) => i * work.tick).filter((_, i) => !n || i % 2 === 0); return (
          <>
            {marks.map((v) => <g key={v}><path d={`M${X(v)} 6V${H - 30}`} stroke="#ffffff14" /><text x={X(v)} y={H - 10} textAnchor={v === 0 ? "start" : v >= work.end - 10 ? "end" : "middle"} fontSize={13} fill="#8b949e">{v === 0 ? "0 ms" : v}</text></g>)}
            {Array.from({ length: c.files }, (_, i) => <g key={i}><rect x={0} y={8 + i * 44} width={w} height={36} fill="#ffffff07" /><Label x={8} y={31 + i * 44} anchor="start" color={f.ends[i] <= t && ran ? "#6ee7b7" : "#c9d1d9"}>{c.files > 1 ? `${work.name} ${i + 1}` : work.name}</Label></g>)}
            {f.pieces.map((p) => { const y = 26 + p.file * 44, lost = p.i === c.lost, at = X(lost ? (p.i + 1) * c.tick : p.at), up = p.up <= t && ran; return <g key={p.i}>{lost && <Cross x={at} y={y} r={5} />}{(!lost || (ran && p.at <= t)) && <rect x={X(p.at) - size / 2} y={y - size / 2} width={size} height={size} rx={2.5} fill={up ? HUES[p.file] : "#0b0f16"} stroke={HUES[p.file]} strokeWidth={2} opacity={!ran || p.at <= t ? 1 : 0.25} />}</g>; })}
            {ran && t < work.end && <path d={`M${X(t)} 4V${H - 28}`} stroke="#fff" strokeWidth={1.4} opacity={0.75} />}
          </>); }}
      </Scene>
      {ran && <><p className="cap" style={{ margin: "8px 0 0" }}>Vuoto: arrivato, ma aspetta. Pieno: consegnato al browser.</p><Stats items={[[`${num(t)} ms`, "adesso"], [String(here), "pezzi arrivati"], [String(ready), "consegnati", C.ok]]} /><Stepper s={s} /><Row><Toggle label="La connessione" value={split ? 1 : 0} onChange={(v) => { setSplit(!!v); s.restart(); }} options={[[0, "TCP"], [1, "QUIC"]]} /></Row></>}
    </>
  );
}
