// Le figure con cui si prevede: i tratti, la fila, la curva, la voce, il trasferimento
import { useState } from "react";
import { C, Slider, Stats, Toggle, clamp, num, useStepper } from "base";
import { Label, Rack, Scene } from "kit";
import { Chart, polyline } from "objects";
import { Bars, Stepper, useReplay } from "./net.jsx";
import { arrive, copy, mouth, queue, share, trip, voice, wait, wire } from "./models.js";

// ---- i tratti: trasmissione e viaggio, uno dopo l'altro ------------------------------------------------------------------------------------------
export function Hops({ work, ran }) {
  const [k, setK] = useState(0), links = k ? work.moves[k - 1].links : work.links, all = arrive(links), s = useStepper(30, { ms: 110, from: "start" }), way = trip(links);
  useReplay(ran, s);
  const rows = links.map((l, i) => ({ name: l.name, note: `${num(l.mbps)} Mbps, ${num(l.km)} km`, bars: ran ? [{ from: way[i].from, to: way[i].out, color: C.cache }, { from: way[i].out, to: way[i].to, color: C.client }] : [] })), tx = way.reduce((a, w) => a + w.out - w.from, 0);
  return (
    <>
      <Bars rows={rows} end={work.end} tick={work.tick} now={ran ? (s.t / 30) * all : undefined} left={112} label={ran ? `Il pacchetto arriva dopo ${num(all, 2)} millisecondi` : "I collegamenti, dal primo all'ultimo"} />
      {ran && <><Stats items={[[`${num(all, 2)} ms`, "in tutto"], [`${num(tx, 2)} ms`, "spingere fuori i bit", C.cache], [`${num(all - tx, 2)} ms`, "viaggio", C.client]]} /><Stepper s={s} />
        <div style={{ marginTop: 14 }}><Toggle label="Che cosa cambi" value={k} onChange={(v) => { setK(v); s.restart(); }} options={[[0, "Niente"], ...work.moves.map((m, i) => [i + 1, m.name])]} /></div></>}
    </>
  );
}

// ---- la fila che cresce e poi si svuota --------------------------------------------------------------------------------------------------------------
const clock = (s) => `9:${String(Math.floor(s / 60)).padStart(2, "0")}`;
export function Line({ work, ran }) {
  const [k, setK] = useState(work.first || 0), c = work.plans[k].c, s = useStepper(work.end / 10, { ms: 45, from: "start" }), t = ran ? s.t * 10 : 0, q = queue(c, t), top = work.top[k];
  useReplay(ran, s);
  return (
    <>
      <Chart h={236} x={[0, work.end]} y={[0, top]} xt={Array.from({ length: work.end / 120 + 1 }, (_, i) => i * 120)} yt={[0, 1, 2, 3, 4].map((i) => (i * top) / 4)} fx={clock} fy={(v) => num(v)} left={62} xl="" yl="richieste in fila" label={ran ? `Alle ${clock(t)} sono in fila ${num(q)} richieste` : "La fila nel tempo, ancora vuota"}>
        {(X, Y, w, n, b) => <><rect x={X(0)} y={Y(top)} width={X(c.until) - X(0)} height={b - Y(top)} fill={C.cache} opacity={0.08} /><Label x={(X(0) + X(c.until)) / 2} y={Y(top) + 17} color="#fcd34d">{n ? "il picco" : `il picco: ${num(c.rush)} al secondo`}</Label>
          {ran && <path d={`${polyline([0, ...Array.from({ length: Math.floor(t / 10) }, (_, i) => (i + 1) * 10)].map((v) => [X(v), Y(queue(c, v))]))}`} fill="none" stroke={C.client} strokeWidth={3} strokeLinejoin="round" />}<circle cx={X(t)} cy={Y(q)} r={5} fill={C.client} /></>}
      </Chart>
      {ran && <><Stats items={[[clock(t), "l'ora"], [num(q), "in fila", C.client], [`${num(q / c.out, q / c.out % 1 ? 1 : 0)} s`, "aspetta chi arriva adesso"]]} /><Stepper s={s} />{work.plans.length > 1 && <div style={{ marginTop: 14 }}><Toggle label="La coda" value={k} onChange={(v) => { setK(v); s.restart(); }} options={work.plans.map((p, i) => [i, p.name])} /></div>}</>}
    </>
  );
}

// ---- le macchine e la curva dell'attesa ----------------------------------------------------------------------------------------------------------------
export function Fleet({ work, ran }) {
  const [n, setN] = useState(work.now), rho = (ran ? work.after : work.before) / n, w = wait(rho), over = rho >= 1;
  return (
    <>
      <Scene h={142} label={`${n} macchine, ognuna occupata al ${Math.round(rho * 100)}%`}>
        {(W) => { const max = work.max, step = Math.min(78, (W - 16) / max), x0 = W / 2 - (step * (n - 1)) / 2; return <><rect x={-10} y={104} width={W + 20} height={44} fill="url(#k-floor)" />{Array.from({ length: n }, (_, i) => <Rack key={i} x={x0 + i * step} y={104} h={step < 40 ? 58 : 84} color={over ? C.bad : rho > work.safe + 1e-9 ? C.cache : C.ok} seed={i + 1} />)}<Label x={W / 2} y={130}>{`${n} macchine, ognuna al ${num(rho * 100)}%`}</Label></>; }}
      </Scene>
      {ran && <Chart h={216} x={[0, 1]} y={[0, 10]} xt={[0, 0.2, 0.4, 0.6, 0.8, 1]} yt={[0, 2, 4, 6, 8, 10]} xl="intensità" yl="turni di attesa" fx={(v) => num(v, v % 1 ? 1 : 0)} label={`Attesa media ${over ? "senza fine" : num(w, 1)}`}>
        {(X, Y, W, s, b) => <><path d={polyline(Array.from({ length: 96 }, (_, i) => i / 100).filter((r) => wait(r) <= 10).map((r) => [X(r), Y(wait(r))]))} fill="none" stroke={C.client} strokeWidth={3} /><path d={`M${X(0)} ${Y(work.goal)}H${X(1)}`} stroke={C.ok} strokeDasharray="6 5" /><Label x={X(0) + 8} y={Y(work.goal) - 8} anchor="start" color="#6ee7b7">{`il limite: ${work.goal === 1 ? "1 turno" : `${work.goal} turni`}`}</Label><circle cx={X(Math.min(rho, 1))} cy={Y(Math.min(w, 10))} r={7} fill="#fff" stroke="#0b0f16" strokeWidth={2} /></>}
      </Chart>}
      {ran && <><Stats items={[[over ? "∞" : num(w, 1), "turni di attesa media"], [num(rho, 2), "intensità di ognuna"]]} /><div style={{ marginTop: 14 }}><Slider label="Macchine accese" value={n} min={work.min} max={work.max} step={1} show={`${n}`} onChange={setN} /></div></>}
    </>
  );
}

// ---- dalla bocca all'orecchio --------------------------------------------------------------------------------------------------------------------------
export function Call({ work, ran }) {
  const c = work.call, [ms, setMs] = useState(work.start), all = mouth(c, ms), trav = c.km / c.speed, late = all > c.limit, fill = ran ? ms : 0;
  return (
    <>
      <Scene h={150} label={ran ? `Dalla bocca all'orecchio passano ${num(all)} millisecondi` : `Il viaggio e le code: ${num(trav + c.queue)} millisecondi`}>
        {(w, n) => { const l = 14, r = w - 14, X = (v) => l + (v / work.end) * (r - l), parts = [[fill, C.cache, "riempire"], [trav, C.client, "viaggio"], [c.queue, C.server, "code"]]; let at = 0; return (
          <>
            {parts.map(([v, hue, name]) => { const x = X(at), d = X(at + v) - x; at += v; return v > 0 && <g key={name}><rect x={x} y={52} width={d} height={34} rx={3} fill={hue} opacity={0.9} />{d > (n ? 46 : 64) && <text x={x + d / 2} y={74} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0b0f16">{n ? num(v) : `${num(v)} ms`}</text>}{d > 58 && <Label x={x + d / 2} y={106}>{name}</Label>}</g>; })}
            <path d={`M${X(c.limit)} 34V${118}`} stroke={late && ran ? C.bad : C.ok} strokeWidth={2} strokeDasharray="5 4" /><Label x={clamp(X(c.limit), 60, w - 60)} y={24} color={late && ran ? "#fca5a5" : "#6ee7b7"} bold>{`limite ${c.limit} ms`}</Label>
            <text x={l} y={138} fontSize={13} fill="#8b949e">0 ms</text><text x={r} y={138} textAnchor="end" fontSize={13} fill="#8b949e">{work.end} ms</text>
          </>); }}
      </Scene>
      {ran && <><Stats items={[[`${num(all)} ms`, "dalla bocca all'orecchio"], [`${num(voice(ms))} byte`, "di voce in un pacchetto"], [`${num(wire(ms), wire(ms) % 1 ? 1 : 0)} kbps`, "sul cavo"], [`${num(share(ms) * 100)}%`, "sono intestazioni"]]} /><div style={{ marginTop: 14 }}><Slider label="Voce in ogni pacchetto" value={ms} min={10} max={100} step={5} show={`${ms} ms`} onChange={setMs} /></div></>}
    </>
  );
}

// ---- un trasferimento, minuto per minuto -------------------------------------------------------------------------------------------------------------------
export function Copying({ work, ran }) {
  const [k, setK] = useState(0), c = work.plans[k].c, r = copy(c), s = useStepper(40, { ms: 90, from: "start" }), t = ran ? (s.t / 40) * r.total : 0, on = r.parts.find((p) => t < p.to) || r.parts.at(-1), sent = r.parts.reduce((a, p) => a + p.r * clamp(t - p.from, 0, p.to - p.from), 0);
  useReplay(ran, s);
  return (
    <>
      <Chart h={226} x={[0, work.end]} y={[0, work.top]} xt={Array.from({ length: Math.floor(work.end / work.tick) + 1 }, (_, i) => i * work.tick)} yt={[0, 1, 2, 3, 4].map((i) => (i * work.top) / 4)} fx={(v) => num(v / 60)} xl="minuti" yl="Mbps" label={ran ? `Trasferiti ${num(sent / 1000)} Gbit su ${num(c.mbit / 1000)}` : "La velocità, minuto per minuto"}>
        {(X, Y, w, n, b) => <>{ran && r.parts.map((p) => t > p.from && <rect key={p.from} x={X(p.from)} y={Y(p.r)} width={X(Math.min(t, p.to)) - X(p.from)} height={b - Y(p.r)} fill={C.client} opacity={0.55} />)}{ran && s.t >= 40 && <><path d={`M${X(0)} ${Y(r.mean)}H${X(r.total)}`} stroke="#fff" strokeDasharray="6 5" strokeWidth={2} /><Label x={X(r.total) - 4} y={Y(r.mean) + (r.mean > work.top * 0.85 ? 19 : -9)} anchor="end" color="#fff">{`media ${num(r.mean)}`}</Label></>}</>}
      </Chart>
      {ran && <><Stats items={[[`${num(t / 60, 1)} min`, "passati"], [`${num(on.r)} Mbps`, "adesso", C.client], [`${num((sent / c.mbit) * 100)}%`, "copiato"]]} /><Stepper s={s} />{work.plans.length > 1 && <div style={{ marginTop: 14 }}><Toggle label="Che cosa allarghi" value={k} onChange={(v) => { setK(v); s.restart(); }} options={work.plans.map((p, i) => [i, p.name])} /></div>}</>}
    </>
  );
}

