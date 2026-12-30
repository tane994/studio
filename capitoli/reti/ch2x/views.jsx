// Le figure con cui si prevede: la cascata, le copie dei DNS, la scorta del video, la cache davanti al collegamento
import { useState } from "react";
import { C, Slider, Stats, Toggle, clamp, num, useStepper } from "base";
import { Drawers, Glow, Label, Rack, Scene } from "kit";
import { Chart, Clock, Gauge, Pipe, Tank, polyline } from "objects";
import { Bars, Stepper, useReplay } from "./net.jsx";
import { copies, load, load01, mean, stockAt, stopsAt, total } from "./models.js";

// ---- la cascata -----------------------------------------------------------------------------------------------------------------------------
const HOW = [["uno", "Una alla volta", "connessioni usa e getta"], ["sei", "Sei insieme", "HTTP/1.1, persistenti"], ["h2", "HTTP/2", "una connessione sola"]];
export function Cascade({ work, ran }) {
  const { page, rtt, first } = work, [mode, setMode] = useState(first), end = Math.max(...work.modes.map((m) => total(page, m, rtt))), all = total(page, mode, rtt), s = useStepper(20, { ms: 160, from: "start" }), now = (s.t / 20) * all;
  useReplay(ran, s);
  const plan = load(page, mode, rtt), rows = page.map((o, i) => ({ name: o.name, note: i ? `scritto dentro ${page[o.from].name}` : "la prima cosa che si chiede", bars: ran ? [{ from: plan[i].open, to: plan[i].ask, color: C.cache }, { from: plan[i].ask, to: plan[i].end, color: C.client }] : [] }));
  return (
    <>
      <Bars rows={rows} end={ran ? end : 1000} tick={work.tick} now={ran ? now : undefined} label={ran ? `Le barre del tempo di ogni file. Finito dopo ${all} millisecondi` : "I file della pagina, e dove sta scritto l'indirizzo di ciascuno"} left={work.left || 118} />
      {ran && <><Stats items={[[`${num(all)} ms`, "tutta la pagina"], [`${all / rtt}`, "RTT in fila"], ["", "apre la connessione", C.cache], ["", "domanda e risposta", C.client]]} /><Stepper s={s} />
        <div style={{ marginTop: 14 }}><Toggle label="Come si scarica" value={mode} onChange={(m) => { setMode(m); s.restart(); }} options={HOW.filter(([m]) => work.modes.includes(m))} /></div></>}
    </>
  );
}

// ---- le copie dell'indirizzo --------------------------------------------------------------------------------------------------------------------
const hour = (h) => { const m = Math.round(h * 60); return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`; };
export function Copies({ work, ran }) {
  const { n, plans } = work, [which, setWhich] = useState(0), last = work.last * 4, s = useStepper(last, { ms: 70, from: "start" }), c = { n, ...plans[which].plan }, h = ran ? Math.round(s.t) / 4 : 0, state = ran ? copies(c, h) : Array(n).fill("old"), old = state.filter((x) => x === "old").length;
  useReplay(ran, s);
  return (
    <>
      <Scene h={(w) => { const cols = w < 620 ? 10 : 20; return Math.ceil(n / cols) * 34 + 62; }} label={`${hour(h)} dopo il cambio: ${old} server su ${n} danno ancora l'indirizzo vecchio`}>
        {(w) => { const cols = w < 620 ? 10 : 20, cw = (w - 20) / cols; return (
          <>
            <Label x={12} y={26} anchor="start" size={17} bold color="#e6edf3">{ran ? (h ? `${hour(h)} dopo il cambio` : "il momento del cambio") : "prima del cambio"}</Label>
            {state.map((v, i) => { const x = 10 + (i % cols) * cw, y = 44 + Math.floor(i / cols) * 34, hue = v === "old" ? C.cache : C.ok, b = Math.min(cw - 5, 40); return <g key={i} transform={`translate(${x + (cw - b) / 2} ${y})`}><rect x={2} y={3} width={b} height={25} rx={3} fill="#000" opacity={0.45} /><rect width={b} height={25} rx={3} fill="url(#k-unit)" stroke="#39434f" /><rect width={4} height={25} rx={1.5} fill={hue} /><rect x={9} y={9} width={b - 15} height={7} rx={2} fill={hue} /></g>; })}
          </>); }}
      </Scene>
      <Stats items={[[old, "danno l'indirizzo vecchio", C.cache], [n - old, "danno quello nuovo", C.ok]]} />
      {ran && <><Stepper s={s} />{plans.length > 1 && <div style={{ marginTop: 14 }}><Toggle label="Quando abbassi il TTL a 5 minuti" value={which} onChange={(p) => { setWhich(p); s.restart(); }} options={plans.map((p, i) => [i, p.name])} /></div>}</>}
    </>
  );
}

// ---- la galleria: la scorta che scende ------------------------------------------------------------------------------------------------------------
export function Tunnel({ work, ran }) {
  const c = work.trip, [rate, setRate] = useState(work.rate), s = useStepper(c.dark, { ms: 90, from: "start" }), t = ran ? s.t : 0, left = stockAt(c, rate, t), stop = stopsAt(c, rate), top = Math.ceil((c.stock + 5) / 10) * 10;
  useReplay(ran, s);
  const still = ran && t >= stop;
  return (
    <>
      <div className="duo">
        <Scene h={214} label={`La scorta: ${Math.round(left)} secondi di video`}>
          {(w) => <><rect x={-10} y={176} width={w + 20} height={40} fill="url(#k-floor)" /><Tank x={w / 2} y={176} w={104} h={124} f={left / top} hot={still} /><Label x={w / 2} y={28} bold size={17} color={still ? "#fca5a5" : "#e6edf3"}>{still ? "fermo" : `${num(left)} s`}</Label><Label x={w / 2} y={200}>di scorta</Label></>}
        </Scene>
        <Chart h={214} x={[0, c.dark]} y={[0, top]} xt={Array.from({ length: Math.floor(c.dark / 10) + 1 }, (_, i) => i * 10)} yt={[0, 10, 20, 30, 40].filter((v) => v <= top)} xl="secondi in galleria" yl="secondi di scorta" label="La scorta nel tempo">
          {(X, Y, w, n, b) => <>{ran && <path d={polyline(Array.from({ length: Math.floor(t) + 1 }, (_, i) => [X(i), Y(stockAt(c, rate, i))]).concat([[X(t), Y(left)]]))} fill="none" stroke={still ? C.bad : C.client} strokeWidth={3} />}<circle cx={X(t)} cy={Y(left)} r={5} fill={still ? C.bad : C.client} />{still && <Label x={X(Math.min(stop, c.dark))} y={b - 14} color="#fca5a5" bold>{`si ferma a ${num(stop)} s`}</Label>}</>}
        </Chart>
      </div>
      {ran && <><Stepper s={s} /><div style={{ marginTop: 14 }}><Toggle label="La versione che chiede il client" value={rate} onChange={(r) => { setRate(r); s.restart(); }} options={c.rates.map((r) => [r, `${num(r, r % 1 ? 1 : 0)} Mbps`])} /></div></>}
    </>
  );
}

// ---- la cache della facoltà: cento richieste, una per una -------------------------------------------------------------------------------------------
export function Office({ work, ran }) {
  const c = work.net, [hit, setHit] = useState(0), v = ran ? hit / 100 : 0, f = load01(c, v), hot = f > 0.95;
  return (
    <>
      <Scene h={(w) => (w < 620 ? 306 : 220)} label={`Intensità sul collegamento ${num(f, 2)}. ${hit} richieste su cento trovano una copia nella cache`}>
        {(w, _, H) => { const s = w < 620, G = s ? 150 : H - 40, gx = s ? w - 76 : w - 92, gy = s ? 232 : 98, x0 = s ? 96 : w * 0.24, x1 = s ? w - 62 : w * 0.6; return (
          <>
            <rect x={-10} y={G} width={w + 20} height={H - G + 10} fill="url(#k-floor)" />
            <Rack x={s ? 40 : w * 0.11} y={G} h={s ? 90 : 124} color={C.cache} hot={v > 0 ? 2 : undefined} /><Label x={s ? 40 : w * 0.11} y={G + 22} color="#fcd34d">{ran && hit ? `cache, ${hit}%` : "cache, vuota"}</Label>
            <Pipe x0={x0} x1={x1} y={G - 50} cap={44} flow={Math.min(1, f)} hot={hot} color={hot ? "#b45353" : "url(#o-water)"} /><Label x={(x0 + x1) / 2} y={G - 84}>{`collegamento, ${c.link} Mbps`}</Label>
            {hot && Array.from({ length: 6 }, (_, i) => <rect key={i} x={x0 - 14 - (i % 2) * 12} y={G - 18 - i * 11} width={13} height={9} rx={1.5} fill={C.bad} stroke="#0b0f16" />)}
            <Rack x={s ? w - 32 : w * 0.67} y={G} h={s ? 78 : 104} color={C.server} seed={4} /><Label x={s ? w - 34 : w * 0.67} y={G + 22}>Internet</Label>
            <Gauge x={s ? w / 2 : gx} y={gy} r={s ? 46 : 58} f={Math.min(1, f)} color={hot ? C.bad : f > c.goal + 0.005 ? C.cache : C.ok} text={num(f, 2)} />
            <Label x={s ? w / 2 : gx} y={s ? H - 8 : gy + 84}>intensità</Label>
          </>); }}
      </Scene>
      {ran && <><div style={{ marginTop: 14 }}><Slider label="Richieste che trovano la copia" value={hit} min={0} max={90} step={1} show={`${hit}%`} onChange={setHit} /></div>
        <Scene h={122} label={`Cento richieste: ${hit} in 10 millisecondi, ${100 - hit} in circa 2 secondi${hot ? " o molto di più" : ""}`}>{(w) => { const l = 14, r = w - 14, X = (t) => l + (t / 2.4) * (r - l), d = (n, x, hue, side) => Array.from({ length: n }, (_, i) => <circle key={i} cx={x + side * Math.floor(i / 10) * 7} cy={84 - (i % 10) * 7} r={2.8} fill={hue} />); return <>
          <path d={`M${l} 92H${r}`} stroke="#59636f" />{[0, 1, 2].map((t) => <text key={t} x={X(t)} y={112} textAnchor={t ? "middle" : "start"} fontSize={13} fill="#8b949e">{t} s</text>)}{d(hit, X(0.03), C.ok, 1)}{!hot && d(100 - hit, X(2.01), C.cache, -1)}{hot ? <Label x={r - 4} y={50} anchor="end" color="#fca5a5">la coda cresce, l'attesa anche</Label> : <><path d={`M${X(mean(v))} 14V92`} stroke="#fff" strokeDasharray="4 3" /><Label x={X(mean(v))} y={14} color="#fff">{`media ${num(mean(v), 2)} s`}</Label></>}</>; }}</Scene></>}
    </>
  );
}
