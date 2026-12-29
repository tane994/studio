// Capitolo 1, 1.4.1: i quattro ritardi in un nodo, poi trasmissione e propagazione
import { useState } from "react";
import { C, Hint, Slider, Stats, Stepper, Story, Toggle, Trace, clamp, lerp, num, useStepper } from "base";
import { Glow, Label, Router, Scene } from "kit";
import { MAPS } from "./maps.js";
import { Chip, Defs1, Glass, Laser, NAME, Pkt, Slots, TONE, mono } from "./draw.jsx";
import { ARIA, FIBRA, PKT, nodal, prop, rateOf, time, trans } from "./time.js";
import { CH } from "./p14.jsx";
import { distance } from "kit";

// ---- figura 1.16: il router A aperto -------------------------------------------------------------------------------------
// Due pacchetti davanti, 1 Gbps, B a cinque chilometri
const KEYS = ["proc", "queue", "trans", "prop"];
export const NODE = nodal({ proc: 1e-6, queue: 2 * trans(PKT, 1e9), rate: 1e9, km: 5 });
const nodeTold = [
  "Un pacchetto sta arrivando al router A, diretto a B. Davanti all'uscita per B ce ne sono già **due**.",
  "**Elaborazione.** A legge l'indirizzo sull'intestazione, cerca l'uscita nella sua tabella, controlla che nessun bit si sia rovinato per strada. Un microsecondo.",
  "**Coda.** L'uscita per B è occupata. Il pacchetto si mette in fila, e aspetta che escano i due davanti: 12 microsecondi l'uno.",
  "**Trasmissione.** Tocca a lui. Il laser spinge i suoi bit nella fibra, uno dopo l'altro. Sono 12.000, a un miliardo al secondo: altri 12 microsecondi.",
  "**Propagazione.** Anche l'ultimo bit è uscito, e corre nel vetro verso B. Cinque chilometri, 25 microsecondi.",
  "B ha raccolto tutti i bit. Per lui adesso ricomincia tutto da capo: elaborazione, coda, trasmissione, propagazione.",
];
function Node() {
  return (
    <Story frames={nodeTold} ms={2200}>
      {(t, i) => (
        <Scene h={(w) => (w < 620 ? 560 : 348)} label="Il router A visto dall'interno: il chip che legge l'indirizzo, la memoria con la coda, il laser, la fibra verso il router B">
          {(w, _, H) => {
            const n = w < 620, f = i ? clamp(t - i + 1) : 0;
            const g = n
              ? { box: [10, 30, 186, 292], inA: [-6, 84], chip: [96, 84, 116, 54], ram: [103, 214, 162, 58], out: [176, 322], fib: [176, 322, 176, 446], B: [176, 524, 70], cell: 162 - 16, tag: [[206, 74], [206, 176], [206, 282], [206, 376]] }
              : { box: [58, 30, w * 0.66 - 58, 178], inA: [0, 116], chip: [150, 116, 112, 66], ram: [w * 0.66 - 218, 146, 210, 64], out: [w * 0.66 + 8, 116], fib: [w * 0.66 + 8, 116, w - 94, 116], B: [w - 54, 160, 88], tag: [[150, 236], [w * 0.66 - 218, 236], [w * 0.66 - 32, 236], [(w * 0.66 + w - 94) / 2 + 6, 236]] };
            const slot = (k) => [g.ram[0] - g.ram[2] / 2 + 8 + (k + 0.5) * ((g.ram[2] - 16) / 5), g.ram[1] - g.ram[3] + 6 + (g.ram[3] - 21) / 2], pw = Math.min((g.ram[2] - 16) / 5 - 4, (g.ram[3] - 24) / 0.62);
            // quanti ne sono già usciti davanti a noi, e quello che sta uscendo adesso
            const gone = i < 2 ? 0 : i > 2 ? 2 : clamp((f - 0.24) / 0.76) * 2, sending = i === 2 && f > 0.24 && f < 1, sent = Math.floor(gone + 1e-6), part = gone - sent;
            const cells = [null, null, null, null, null];
            for (let k = sent; k < 2; k++) cells[4 - (k - sent)] = { color: "#7d8590", dim: true, n: k === sent && sending ? undefined : undefined };
            const mine = i === 0 ? null : i === 1 ? [lerp(g.inA[0] + 16, g.chip[0], clamp(f / 0.5)), g.chip[1]] : i === 2 ? (f < 0.24 ? [lerp(g.chip[0], slot(2)[0], f / 0.24), lerp(g.chip[1], slot(2)[1], f / 0.24)] : slot(2 + sent)) : i === 3 ? slot(4) : null;
            const reach = NODE.trans / NODE.prop, head = i === 3 ? f * reach : i === 4 ? Math.min(1, reach + f) : i > 4 ? 1 : 0, tail = i === 4 ? f : i > 4 ? 1 : 0, on = i >= 1 && i <= 4 ? i - 1 : -1;
            const spent = (k) => (i - 1 > k ? NODE[KEYS[k]] : i - 1 === k ? NODE[KEYS[k]] * (k === 1 ? clamp((f - 0.24) / 0.76) : f) : 0), total = KEYS.reduce((s, _, k) => s + spent(k), 0);
            return (
              <>
                <Glass x0={n ? -6 : 0} x1={g.box[0] + 4} y0={g.inA[1]} r={8} from={i === 0 ? 0 : 0} to={i === 0 ? 1 : undefined} />
                <rect x={g.box[0]} y={g.box[1]} width={g.box[2]} height={g.box[3]} rx={7} fill="url(#u-pcb)" stroke="#59636f" strokeWidth={5} /><rect x={g.box[0]} y={g.box[1]} width={g.box[2]} height={g.box[3]} rx={7} fill="none" stroke="#8b98a8" strokeWidth={1.2} />
                <path d={n ? `M${g.chip[0]} ${g.chip[1] + 30}V152H${slot(0)[0] - 6}V${slot(0)[1]}` : `M${g.chip[0] + 56} ${g.chip[1]}H${g.ram[0] - g.ram[2] / 2}`} stroke="#d9b64a" strokeWidth={2.4} fill="none" opacity={0.65} /><path d={n ? `M${slot(4)[0]} ${g.ram[1]}V${g.out[1] - 60}` : `M${g.ram[0] + g.ram[2] / 2} ${g.chip[1]}H${g.out[0] - 60}`} stroke="#d9b64a" strokeWidth={2.4} fill="none" opacity={0.65} />
                <Label x={g.box[0] + 12} y={g.box[1] + 22} anchor="start" bold color="#d5e7dc">Router A</Label>
                <Chip x={g.chip[0]} y={g.chip[1]} w={g.chip[2]} h={g.chip[3]} on={i === 1}>
                  <text x={g.chip[0]} y={g.chip[1] - g.chip[3] / 2 + 17} textAnchor="middle" fontSize={13} fill="#8b949e">tabella</text>
                  <text x={g.chip[0]} y={g.chip[1] + g.chip[3] / 2 - 8} textAnchor="middle" fontSize={13} fontWeight={600} fill={i === 1 && f > 0.5 ? "#d9c8ff" : "#8b949e"} style={mono}>B → usc. 2</text>
                </Chip>
                <Slots x={g.ram[0]} y={g.ram[1]} w={g.ram[2]} h={g.ram[3]} cells={cells} />
                {sending && part > 0 && <rect x={slot(4)[0] + pw / 2 - pw * part} y={slot(4)[1] - pw * 0.33} width={pw * part + 1} height={pw * 0.66} fill="#0a0f16" />}
                <Laser x={g.out[0]} y={g.out[1]} on={sending || i === 3} down={n} />
                <Glass x0={g.fib[0]} y0={g.fib[1]} x1={g.fib[2]} y1={g.fib[3]} r={9} color={i === 4 ? TONE.prop : TONE.trans} from={tail} to={sending ? undefined : head} />
                {sending && <Glass x0={g.fib[0]} y0={g.fib[1]} x1={g.fib[2]} y1={g.fib[3]} r={9} color="#9aa5b3" from={0} to={0.48} />}
                <Router x={g.B[0]} y={g.B[1]} h={g.B[2]} seed={3} />{i >= 5 && <Glow x={g.B[0]} y={g.B[1] - g.B[2] * 0.5} r={g.B[2] * 0.9} color={C.client} opacity={0.5} />}
                <Label x={g.B[0]} y={n ? g.B[1] + 22 : g.B[1] + 24} bold color="#e2e8f0">Router B</Label>
                {i === 0 && <Pkt x={n ? 22 : 34} y={g.inA[1]} w={pw} seed={1} />}
                {mine && i < 3 && <Pkt x={mine[0]} y={mine[1]} w={pw} seed={1} />}
                {i === 3 && f < 1 && <><Pkt x={mine[0]} y={mine[1]} w={pw} seed={1} /><rect x={mine[0] + pw / 2 - pw * f} y={mine[1] - pw * 0.34} width={pw * f + 2} height={pw * 0.68} fill="#0a0f16" /></>}
                {i === 5 && <Pkt x={g.B[0]} y={g.B[1] - g.B[2] * 0.45} w={34} seed={1} />}
                {KEYS.map((k, q) => {
                  const [x, y] = g.tag[q], live = on === q, past = i - 1 > q, c = live || past ? TONE[k] : "#6b7685";
                  return (
                    <g key={k}>
                      {!n && <path d={`M${x} ${y - 26}V${y - 14}`} stroke={c} strokeWidth={live ? 2.4 : 1.2} />}
                      <circle cx={n ? x + 7 : x - NAME[k].length * 3.9 - 10} cy={y - 4.5} r={live ? 5.5 : 4} fill={c} />
                      <Label x={n ? x + 18 : x} y={y} anchor={n ? "start" : "middle"} bold={live} color={live || past ? "#e2e8f0" : "#8b949e"} size={14}>{NAME[k]}</Label>
                      <Label x={n ? x + 18 : x} y={y + 19} anchor={n ? "start" : "middle"} color={live || past ? TONE[k] : "#6b7685"}>{live || past ? time(spent(q), 0) : "…"}</Label>
                    </g>
                  );
                })}
                {(() => { const x0 = n ? 224 : 58, W = n ? w - 224 - 12 : w - 58 - 30, y = n ? 440 : 292; let at = x0; return <g><rect x={x0} y={y} width={W} height={16} rx={3} fill="#1b222b" />{KEYS.map((k, q) => { const s = (W * spent(q)) / NODE.total, l = at; at += s; return s > 0.2 ? <rect key={k} x={l} y={y} width={Math.max(1.5, s)} height={16} fill={TONE[k]} /> : null; })}<Label x={n ? x0 : x0} y={y + 34} anchor="start" color="#c9d1d9">{n ? `in tutto ${time(total, 0)}` : `tempo perso finora: ${time(total, 0)}`}</Label></g>; })()}
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- 1.4.1: spingere fuori i bit ---------------------------------------------------------------------------------------------
const PORTS = [[56e3, "56 kbps", "modem telefonico"], [10e6, "10 Mbps", "Ethernet di una volta"], [100e6, "100 Mbps", "Ethernet"], [1e9, "1 Gbps", "Ethernet di oggi"], [10e9, "10 Gbps", "data center"]];
const DENSE = { 56e3: 0.24, 10e6: 0.55, 100e6: 0.95, 1e9: 1.6, 10e9: 2.6 };
export const slowdown = (s, film = 2.6) => film / s;                         // quante volte il film è più lento della realtà
function Push() {
  const [rate, setRate] = useState(10e6), [bytes, setBytes] = useState(1500), s = useStepper(100, { ms: 26, from: 58 }), L = bytes * 8, T = trans(L, rate), f = s.t / 100, k = slowdown(T);
  const again = (set) => (v) => { set(v); s.seek(58); };
  return (
    <>
      <Toggle label="La porta" value={rate} onChange={again(setRate)} options={PORTS.map(([v, a, b]) => [v, a, b])} />
      <Slider label="Lunghezza del pacchetto" min={100} max={1500} step={100} value={bytes} show={`${num(bytes)} byte`} onChange={again(setBytes)} />
      <Scene h={(w) => (w < 620 ? 268 : 206)} label={`Un pacchetto di ${bytes} byte esce da una porta da ${rateOf(rate)}, un bit dopo l'altro`}>
        {(w) => {
          const n = w < 620, y = n ? 76 : 92, big = (n ? 60 : 84) + (n ? 118 : 156) * (bytes / 1500), h = n ? 74 : 104, lx = n ? 14 + 178 : 34 + 240, mouth = n ? lx + 84 : lx + 110, cols = 12, rows = 6, out = Math.round(f * cols * rows);
          return (
            <>
              <rect x={lx - big - 3} y={y - h / 2 - 3} width={big + 6} height={h + 6} rx={4} fill="#0a0f16" stroke="#4b5665" />
              <g><svg x={lx - big} y={y - h / 2} width={big} height={h}><Pkt x={big / 2} y={h / 2} w={Math.max(big, h / 0.62)} seed={1} /></svg></g>
              {Array.from({ length: out }, (_, i) => { const c = cols - 1 - Math.floor(i / rows), r = i % rows; return <rect key={i} x={lx - big + (c * big) / cols} y={y - h / 2 + (r * h) / rows} width={big / cols + 0.5} height={h / rows + 0.5} fill="#0a0f16" />; })}
              {Array.from({ length: cols - 1 }, (_, i) => <path key={i} d={`M${lx - big + ((i + 1) * big) / cols} ${y - h / 2}v${h}`} stroke="#0b0f16" strokeOpacity={0.45} strokeWidth={0.8} />)}{Array.from({ length: rows - 1 }, (_, i) => <path key={i} d={`M${lx - big} ${y - h / 2 + ((i + 1) * h) / rows}h${big}`} stroke="#0b0f16" strokeOpacity={0.45} strokeWidth={0.8} />)}
              <path d={`M${lx + 4} ${y}H${mouth - (n ? 58 : 80)}`} stroke="#d9b64a" strokeWidth={3} opacity={0.8} />
              <Laser x={mouth} y={y} w={n ? 58 : 80} h={n ? 30 : 38} on={f > 0 && f < 1} />
              {n ? <><Glass x0={mouth} x1={w + 8} y0={y} r={11} from={f >= 1 ? 1 : 0} to={f} dense={DENSE[rate]} /></> : <Glass x0={mouth} x1={w + 8} y0={y} r={13} from={f >= 1 ? 1 : 0} to={Math.min(1, f * 1.6)} dense={DENSE[rate]} />}
              <Label x={n ? 14 : lx - big / 2} y={y + h / 2 + 24} anchor={n ? "start" : "middle"} color="#c9d1d9">{f >= 1 ? "il pacchetto è uscito tutto" : `restano ${num(Math.round(L * (1 - f)))} bit`}</Label>
              <Label x={n ? 14 : (mouth + w) / 2} y={n ? y + h / 2 + 48 : y + 44} anchor={n ? "start" : "middle"} color="#93c5fd">{`${rateOf(rate)}: ${num(rate)} impulsi al secondo`}</Label>
              {(() => { const x0 = n ? 14 : 34, W = w - x0 - 14, yy = n ? 214 : 182; return <g><rect x={x0} y={yy} width={W} height={12} rx={3} fill="#1b222b" /><rect x={x0} y={yy} width={W * f} height={12} rx={3} fill={TONE.trans} />{n && <Label x={x0} y={yy + 32} anchor="start" color="#c9d1d9">{`${time(T * f)} su ${time(T)}`}</Label>}</g>; })()}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[time(T), "di trasmissione, L/R", TONE.trans], [time(T * f), "passati"], [`${num(k, k < 100 ? 0 : 0)} volte`, "più lento del vero, per poterlo guardare"]]} />
      <Trace>{`L / R = ${num(L)} bit / ${num(rate)} bit/s = ${time(T)}`}</Trace>
    </>
  );
}

// ---- 1.4.1: quanto lontano arriva la luce -------------------------------------------------------------------------------------
const CITIES = [["londra", "Londra", -8, -8, "end"], ["newyork", "New York", -8, -6, "end"], ["mumbai", "Mumbai", 9, 14, "start"], ["johannesburg", "Johannesburg", 10, 6, "start"], ["tokyo", "Tokyo", 9, 0, "start"], ["sanpaolo", "San Paolo", -4, 20, "middle"], ["losangeles", "Los Angeles", 0, -10, "middle"], ["singapore", "Singapore", 9, 5, "start"], ["sydney", "Sydney", -6, -10, "end"]];
const M = MAPS.mondo;
export const far = (id) => distance(M.lonlat.bolzano, M.lonlat[id]);
const LIST = CITIES.map(([id, name]) => [id, name, far(id)]).sort((a, b) => a[2] - b[2]);
function Light() {
  const [speed, setSpeed] = useState(FIBRA), s = useStepper(100, { ms: 70, from: 34 }), km = Math.min(20015, (speed / 1000) * s.t), hit = LIST.filter((c) => c[2] <= km + 1e-6).length;
  return (
    <>
      <Toggle label="In che cosa corre" value={speed} onChange={setSpeed} options={[[FIBRA, "Vetro o rame", "200.000 km al secondo"], [ARIA, "Aria o vuoto", "300.000 km al secondo"]]} />
      <Scene h={(w) => (w < 620 ? Math.min(w, 420) + 238 : 424)} label="Il mondo visto da Bolzano: un cerchio si allarga alla velocità della luce e raggiunge una città dopo l'altra">
        {(w) => {
          const n = w < 620, r = n ? Math.min(w, 420) / 2 - 8 : 200, cx = n ? w / 2 : 214, cy = n ? r + 8 : 212, k = r / 300, at = (id) => [cx + (M.at[id][0] - 300) * k, cy + (M.at[id][1] - 300) * k], R = (km / 20015) * r;
          const x0 = n ? 10 : 470, y0 = n ? 2 * r + 38 : 44, rh = n ? 23 : 38, col = n ? w - 20 : w - x0 - 10;
          return (
            <>
              <clipPath id="disco"><circle cx={cx} cy={cy} r={r} /></clipPath>
              <circle cx={cx} cy={cy} r={r + 5} fill="#0a1626" stroke="#4b5665" strokeWidth={2} />
              <g clipPath="url(#disco)"><circle cx={cx} cy={cy} r={r} fill="url(#k-sea)" />
                <g transform={`translate(${cx - r} ${cy - r}) scale(${k})`} strokeLinejoin="round"><path d={M.grid} fill="none" stroke="#fff" strokeOpacity=".05" vectorEffect="non-scaling-stroke" /><path d={M.land} fill="#2f3d4f" fillRule="evenodd" stroke="#566a82" strokeWidth={0.9} vectorEffect="non-scaling-stroke" /></g>
                <circle cx={cx} cy={cy} r={R} fill={TONE.prop} opacity={0.15} /><circle cx={cx} cy={cy} r={R} fill="none" stroke={TONE.prop} strokeWidth={2.6} /><circle cx={cx} cy={cy} r={R} fill="none" stroke={TONE.prop} strokeWidth={9} opacity={0.18} />
              </g>
              {CITIES.map(([id, name, dx, dy, a]) => { const [x, y] = at(id), ok = far(id) <= km; return <g key={id}>{ok && <Glow x={x} y={y} r={12} color={TONE.prop} />}<circle cx={x} cy={y} r={3.6} fill={ok ? TONE.prop : "#c9d1d9"} stroke="#0b0f16" strokeWidth={1.2} /><Label x={x + dx * (n ? 0.8 : 1)} y={y + dy + (dy === 0 ? 5 : 0)} anchor={a} color={ok ? "#d1fae5" : "#aeb8c4"}>{name}</Label></g>; })}
              <Glow x={cx} y={cy} r={14} color={C.client} /><circle cx={cx} cy={cy} r={4.5} fill={C.client} stroke="#0b0f16" strokeWidth={1.4} />
              {LIST.map(([id, name, d], i) => {
                const y = y0 + i * rh, ok = d <= km + 1e-6;
                return (
                  <g key={id}>
                    {!n && <><rect x={x0} y={y + 6} width={col} height={6} rx={3} fill="#1b222b" /><rect x={x0} y={y + 6} width={(col * Math.min(d, km)) / 20015} height={6} rx={3} fill={ok ? TONE.prop : "#4b7a68"} /><path d={`M${x0 + (col * d) / 20015} ${y + 3}v12`} stroke={ok ? TONE.prop : "#7d8590"} strokeWidth={2} /></>}
                    <Label x={x0} y={y} anchor="start" color={ok ? "#d1fae5" : "#8b949e"} bold={ok}>{name}</Label><Label x={x0 + col} y={y} anchor="end" color={ok ? "#6ee7b7" : "#8b949e"}>{n ? `${num(Math.round(d / 100) * 100)} km, ${num(1000 * prop(d, speed), 0)} ms` : `${num(Math.round(d / 100) * 100)} km, ${num(1000 * prop(d, speed), 0)} ms`}</Label>
                  </g>
                );
              })}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${num(s.t, 0)} ms`, "dalla partenza", TONE.prop], [`${num(Math.round(km / 100) * 100)} km`, "è il più lontano che può essere"], [`${hit} su 9`, "città raggiunte"]]} />
      <Hint>{speed === FIBRA ? "Il giro del mondo è lungo 40.000 km: fino al punto opposto ce ne sono 20.000, cioè 100 ms di sola andata. Prova a togliere il vetro." : "Senza vetro si guadagna un terzo del tempo, e più di così no: è la velocità della luce."}</Hint>
    </>
  );
}

const wrap = (S) => () => <><Defs1 /><S /></>;
export const scenes = { nodo: wrap(Node), spinta: wrap(Push), luce: wrap(Light) };
export const checks = [
  { name: "nodo A: 1 + 24 + 12 + 25 µs", got: () => KEYS.map((k) => Math.round(NODE[k] * 1e6)), want: [1, 24, 12, 25] },
  { name: "libro, p. 3: 1.500 byte a 10 Mbps sono 1,2 ms", got: () => 1000 * trans(PKT, 10e6), want: 1.2, tol: 1e-9 },
  { name: "a 100 Mbps, dieci volte meno", got: () => 1000 * trans(PKT, 100e6), want: 0.12, tol: 1e-9 },
  { name: "Bolzano–New York: 6.600 km, 33 ms", got: () => [Math.round(far("newyork") / 100) * 100, Math.round(1000 * prop(far("newyork")))], want: [6600, 33] },
  { name: "Bolzano–Sydney: 82 ms di sola andata", got: () => Math.round(1000 * prop(far("sydney"))), want: 82 },
];

const P1 = "1.4.1 Quattro ritardi", HCF = "https://techcommunity.microsoft.com/blog/azurenetworkingblog/-/4455953";
export const lessons = [
  {
    id: "1.4.1", n: "1.4.1", part: P1, title: "Quattro attese in ogni router", subtitle: "Un pacchetto passa dal nodo A", pages: "1–2",
    open: `Un pacchetto parte da un host, attraversa una fila di router, arriva a un altro host. Da lontano è un viaggio solo. Da vicino è una serie di piccole attese, e si ripetono **uguali a ogni tappa**. Allora basta guardarne una. Prendiamo un router qualsiasi, che il libro chiama A, mentre passa un pacchetto al successivo, B. In quanti modi diversi si perde tempo lì dentro?`,
    blocks: [
      { type: "text", ref: "1.4.1", title: "Sono quattro, e hanno un nome", body: `Ricerche, pagine web, posta, mappe, chat, telefonate: quasi tutto quello che usi è piacevole o insopportabile a seconda di quanto aspetti. In ogni nodo le attese che contano sono queste:

1. il **ritardo di elaborazione** (*processing delay*), per decidere dove mandare il pacchetto;
2. il **ritardo di accodamento** (*queuing delay*), per aspettare il proprio turno;
3. il **ritardo di trasmissione** (*transmission delay*), per spingere i bit sul collegamento;
4. il **ritardo di propagazione** (*propagation delay*), per farli arrivare dall'altra parte.

La somma si chiama **ritardo totale del nodo** (*total nodal delay*).` },
      { type: "text", ref: "1.4.1+1", title: "Dentro il router A", body: `Da A esce un collegamento che va a B, e davanti all'uscita c'è una **coda**, o *buffer*. Quando un pacchetto arriva, A legge l'intestazione e lo indirizza verso quell'uscita. Per partire servono due cose: che il collegamento sia libero, e che davanti non ci sia più nessuno. Altrimenti ci si mette in fila.` },
      { type: "scene", id: "nodo", fig: "1.16", title: "Il router A, aperto", intro: "Segui il pacchetto con la foto, un'attesa alla volta. La barra in basso le somma in scala.", caption: "Collegamento da 1 Gbps, router B a 5 km: due centrali della stessa città." },
      { type: "text", ref: "1.4.1+2", title: "Elaborazione: leggere e decidere", body: `Il *processing delay* comprende il tempo per leggere l'intestazione e scegliere l'uscita. Ci stanno dentro anche altri piccoli lavori, come controllare se qualche bit si è rovinato sul tratto precedente. In un router veloce sono **microsecondi, o meno**. Come fa a scegliere l'uscita lo racconta il [capitolo 4](${CH[4]}).` },
      { type: "text", ref: "1.4.1+3", title: "Coda: dipende da chi c'era prima", body: `Il *queuing delay* di un pacchetto dipende da quanti ne ha trovati davanti. Se la coda è vuota e nessuno sta uscendo, è zero. Se c'è traffico, può essere lungo. Nella pratica si va **dai microsecondi ai millisecondi**. È un'attesa così particolare che la 1.4.2 è tutta per lei.` },
      { type: "check", id: "c-quale", q: "Due pacchetti identici passano dallo stesso router e vanno verso la stessa uscita, a un secondo l'uno dall'altro. Quale dei quattro ritardi può essere molto diverso?", answer: 2, options: [
        ["La trasmissione", "Stessa lunghezza, stesso collegamento: `L/R` è uguale per tutti e due."],
        ["La propagazione", "La fibra fra A e B è lunga uguale per tutti e due."],
        ["La coda", "Dipende da chi c'è davanti in quell'istante, e in un secondo può cambiare tutto."]] },
    ],
    recap: ["In ogni nodo un pacchetto perde tempo in quattro modi: elaborazione, coda, trasmissione, propagazione.", "L'elaborazione è quasi sempre piccola: microsecondi o meno.", "La coda va da zero a millisecondi, e dipende da chi è arrivato prima."],
    words: [["Ritardo di elaborazione", "Il tempo per leggere l'intestazione e scegliere l'uscita."], ["Ritardo di accodamento", "Il tempo passato in fila davanti all'uscita."], ["Ritardo totale del nodo", "La somma dei quattro ritardi in un router."], ["Buffer", "La memoria dove i pacchetti aspettano."]],
  },
  {
    id: "1.4.1b", n: "1.4.1", part: P1, title: "Spingere fuori i bit, poi farli arrivare", subtitle: "Trasmissione e propagazione", pages: "2–3",
    open: `Il pacchetto è in testa alla coda, e il collegamento è libero. Sembra fatta. Invece mancano due attese, e sono quelle che si confondono più spesso, perché tutte e due servono a «mandarlo a B». La prima dipende da **quanto è grosso** il pacchetto. La seconda da **quanto è lontano** B. Guardiamole una per volta.`,
    blocks: [
      { type: "text", ref: "1.4.1+4", title: "Trasmissione: L diviso R", body: `I pacchetti escono nell'ordine in cui sono arrivati: primo arrivato, primo servito. Quando tocca al nostro, il router lo spinge fuori un bit dopo l'altro, e questo è il *transmission delay*. Se il pacchetto è lungo \`L\` bit e il collegamento ha una **velocità di trasmissione** di \`R\` bit al secondo, ci vogliono \`L/R\` secondi.

Su una Ethernet da 10 Mbps \`R\` vale dieci milioni, su una da 100 Mbps cento milioni. Nella pratica si va **dai microsecondi ai millisecondi**.` },
      { type: "scene", id: "spinta", title: "Dodicimila bit da far uscire", intro: "Cambia la porta e la lunghezza del pacchetto." },
      { type: "text", ref: "1.4.1+5", title: "Propagazione: d diviso s", body: `Un bit uscito dal router deve ancora arrivare, e questo è il *propagation delay*. Corre alla **velocità di propagazione** del mezzo, che cambia con il materiale: fibra, doppino di rame, aria. Sta fra 200.000 e 300.000 km al secondo, cioè alla velocità della luce o poco sotto. Se B è a distanza \`d\` e la velocità è \`s\`, ci vogliono \`d/s\` secondi. Nelle reti geografiche sono **millisecondi**.

Quando arriva anche l'ultimo bit, B ha tutto il pacchetto. Lo conserva, e ricomincia da capo.` },
      { type: "scene", id: "luce", title: "Fin dove arriva un bit partito da Bolzano", intro: "Premi Avvia. Un bit può essere solo dentro il cerchio, e nessun software lo allarga.", caption: "Su questa carta le distanze da Bolzano sono vere, le forme dei continenti lontani no. Sono linee d'aria: i cavi fanno giri più lunghi." },
      { type: "check", id: "c-primo", q: "Un pacchetto da 40 byte e uno da 1.500 partono nello stesso istante da Bolzano verso Singapore, su due fibre uguali. Di quale arriva prima il **primo** bit?", answer: 1, options: [
        ["Del pacchetto corto", "Il corto finisce prima di *uscire*. Ma i due primi bit partono insieme, e corrono alla stessa velocità."],
        ["Arrivano insieme", "La propagazione dipende solo dalla distanza e dal mezzo. Quello che cambia è l'**ultimo** bit: nel pacchetto lungo parte più tardi."],
        ["Del pacchetto lungo", "La lunghezza cambia `L/R`, non `d/s`. Nessuno dei due ha un vantaggio in corsa."]] },
      { type: "today", body: `La velocità nel vetro non si può aumentare, ma si può togliere il vetro. Nella **fibra cava** (*hollow-core*) la luce corre in un canale d'aria. Microsoft la produce per Azure, e [dichiara](${HCF}) fino al 47% di velocità in più e circa un terzo di latenza in meno rispetto alla fibra normale.` },
    ],
    recap: ["Trasmissione: `L/R`, il tempo di spingere fuori tutti i bit. Dipende dal pacchetto e dalla porta.", "Propagazione: `d/s`, il tempo di viaggio di un bit. Dipende dalla distanza e dal mezzo.", "Nella fibra un bit fa 200 km ogni millisecondo."],
    words: [["Ritardo di trasmissione (L/R)", "Il tempo per mettere tutti i bit del pacchetto sul collegamento."], ["Ritardo di propagazione (d/s)", "Il tempo che un bit impiega a percorrere il collegamento."], ["Velocità di propagazione", "Quanto corre il segnale nel mezzo: fra 200.000 e 300.000 km al secondo."]],
  },
];
