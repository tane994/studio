// Sezione 6.6.2, vincoli fisici: microsecondi, code corte, e tre modi per non perdere pacchetti
import { memo, useMemo, useState } from "react";
import { C, Inline, Slider, Stats, Stepper, Story, Toggle, Track, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Glow, Label, Led, Letter, Rack, Scene, Server, Shadow, along } from "kit";
import { Blade, Clock, Cross, Defs3, SwitchBox, mono } from "./draw.jsx";

const PINK = "#f472b6";

// ---- incast: N server rispondono insieme, e tutte le risposte escono dalla stessa porta -------------------------
export const PORT = { chunk: 15, buffer: 300, gbps: 10, rtt: 0.1 };                 // KB, KB, Gbps, ms
export const incast = (n, rto = 200) => {
  const { chunk, buffer, gbps, rtt } = PORT, wait = (n - 1) * chunk, lost = Math.max(0, wait - buffer), clean = rtt + (n * chunk * 8) / (gbps * 1000);
  return { queue: Math.min(wait, buffer), lost, losers: Math.ceil(lost / chunk), clean, time: lost ? rto + clean : clean };
};

const Shelf = memo(function Shelf({ x, y, w, sh, on, seed }) {
  const h = 20 * sh, l = x - w / 2, t = y - h;
  return (
    <g>
      <Shadow x={x} y={y + 5} w={w * 1.3} h={9} /><rect x={l - 5} y={t - 6} width={w + 10} height={h + 11} rx={2.5} fill="url(#k-steel)" stroke="#0a0d12" /><rect x={l - 1} y={t - 1} width={w + 2} height={h + 1} fill="#05080c" />
      {Array.from({ length: 20 }, (_, i) => <g key={i} opacity={i < on ? 1 : 0.3}><rect x={l} y={t + i * sh} width={w} height={sh - 1.2} rx={0.8} fill="url(#k-unit)" /><rect x={l + 3} y={t + i * sh + sh * 0.24} width={w * 0.55} height={sh * 0.34} fill="url(#k-vent)" />{i < on && <><rect x={l + w * 0.66} y={t + i * sh + sh * 0.22} width={w * 0.16} height={sh * 0.38} rx={0.6} fill={C.client} /><Led x={l + w - 4} y={t + i * sh + sh * 0.42} r={1.1} blink={i + seed} /></>}</g>)}
    </g>
  );
});
// Un blocco: una risposta da 15 KB
const Block = ({ x, y, s = 20, color = C.client, opacity = 1 }) => <g opacity={opacity}><rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={2.5} fill={color} stroke="#0b0f16" /><rect x={x - s / 2 + 2} y={y - s / 2 + 2} width={s - 4} height={s * 0.22} rx={1} fill="#fff" opacity={0.35} /></g>;

function Incast() {
  const [n, setN] = useState(25), [rto, setRto] = useState(200), m = incast(n, rto), last = m.lost ? 4 : 3, s = useStepper(last, { ms: 1700, from: 0 }), t = Math.min(s.t, last), i = Math.ceil(t - 1e-6);
  const f2 = clamp(t - 1), f3 = clamp(t - 2), f4 = clamp(t - 3), came = Math.round(n * clamp(f2 / 0.72)), kept = n - m.losers, inTank = t < 2 ? Math.min(20, Math.max(0, came - (came > 0 ? 1 : 0))) : Math.round((kept - 1) * (1 - f3)), done = t < 2 ? 0 : t < 3 ? Math.round(kept * f3) : kept + (f4 > 0.9 || t >= 4 ? m.losers : 0);
  const clock = t < 1 ? 0.05 * t : t < 2 ? 0.05 + 0.05 * f2 : t < 3 ? lerp(0.1, m.clean, f3) : m.clean + rto * f4, us = (x) => (x >= 10 ? `${num(x)} ms` : `${num(x, 2)} ms`);
  const told = [
    `Per comporre una pagina un server ha bisogno di ${n} pezzi, e ognuno sta su una macchina diversa.`,
    `Li chiede **a tutte insieme**, così non deve aspettare una risposta alla volta.`,
    m.lost ? `Rispondono nello stesso istante, e tutte verso **la stessa porta**. Una risposta esce, venti aspettano in coda. ${m.losers === 1 ? "La ventiduesima **cade**." : `Le altre ${m.losers} **cadono**.`}` : `Rispondono nello stesso istante, e tutte verso **la stessa porta**. Una esce, le altre aspettano in coda, e ci stanno.`,
    m.lost ? `La coda si svuota in un lampo. Ma ${m.losers === 1 ? "un pezzo manca" : `${m.losers} pezzi mancano`}, e a chi li ha spediti nessuno ha detto niente.` : `Escono una dopo l'altra. Dopo **${us(m.clean)}** la pagina è completa.`,
    `Chi ha perso la sua risposta la rimanda solo quando **scade il timer di TCP**, dopo ${rto} ms. Intanto la linea è rimasta vuota.`,
  ][i];
  return (
    <>
      <div className="controls"><Toggle label="Timer minimo di TCP" value={rto} options={[[200, "200 ms", "il minimo di Linux"], [5, "5 ms", "accorciato apposta"]]} onChange={(v) => { setRto(v); s.seek(0); }} /></div>
      <Slider label="Server che rispondono" min={5} max={60} value={n} onChange={(v) => { setN(v); s.seek(Math.min(s.t, 2)); }} />
      <Scene h={(w) => (w < 620 ? 570 : 356)} label={`${n} server rispondono insieme: ${m.lost ? `${m.losers} risposte vanno perse` : "ci stanno tutte"}`}>
        {(w, _, H) => {
          const p = w < 620, F = H - 26, sh = p ? 5.4 : 10.4, sw = p ? 62 : 68, rx = (k) => (p ? w * [0.17, 0.5, 0.83][k] : 58 + k * 92), ry = p ? 142 : F - 6, top = p ? 166 : 34;
          const tx = p ? w * 0.36 : 480, cell = 22, tw = 5 * cell, tb = p ? 338 : F - 72, tt = tb - 4 * cell, sy = tb + 40, me = p ? [w * 0.62, F - 6] : [w - 104, F - 6], grid = p ? 10 : 10, tile = p ? 13 : 15, gx = p ? me[0] - 65 : me[0] - 75, gy = p ? F - 128 : F - 158;
          const pipe = (k) => (p ? [[rx(k), ry + 6], [rx(k), top], [tx, top], [tx, tt - 6]] : [[rx(k), F - 6 - 20 * sh - 12], [rx(k), top], [tx, top], [tx, tt - 6]]), out = p ? [[tx + 88, sy - 14], [me[0] + 70, sy - 14], [me[0] + 70, F - 24]] : [[tx + 106, sy - 14], [me[0] - 68, sy - 14]], ask = (k) => [...[...out].reverse(), [tx, sy - 14], [tx, top], ...[...pipe(k)].slice(0, 2).reverse()];
          return (
            <>
              <rect x={0} y={F} width={w} height={H - F} fill="url(#k-floor)" /><line x1={0} x2={w} y1={F} y2={F} stroke="#ffffff18" />
              {[0, 1, 2].map((k) => <Cable key={k} points={pipe(k)} w={5} lit={t > 1 && t < 2} />)}<Cable points={out} w={5} lit={(t > 2 && t < 3) || f4 > 0.9} />
              {[0, 1, 2].map((k) => <Shelf key={k} x={rx(k)} y={ry} w={sw} sh={sh} on={Math.floor((n + 2 - k) / 3)} seed={k * 7} />)}
              <Label x={p ? w / 2 : rx(1)} y={p ? 12 : F + 18} color="#8b949e">{n} server, ognuno con un pezzo</Label>
              <rect x={tx - tw / 2 - 7} y={tt - 8} width={tw + 14} height={4 * cell + 14} rx={4} fill="#bfe1ff10" stroke="#8fb8de" strokeWidth={1.4} />
              {Array.from({ length: 20 }, (_, k) => { const x = tx - tw / 2 + cell / 2 + (k % 5) * cell, y = tb - cell / 2 - Math.floor(k / 5) * cell; return k < inTank ? <Block key={k} x={x} y={y} s={19} /> : <rect key={k} x={x - 9.5} y={y - 9.5} width={19} height={19} rx={2.5} fill="none" stroke="#8fb8de" strokeOpacity={0.22} />; })}
              <SwitchBox x={tx} y={sy} w={p ? 160 : 200} h={34} lit={t > 1 && t < 3 ? { 3: C.client } : {}} glow={t > 1 && t < 3 ? C.client : undefined} />
              <Label x={p ? tx + tw / 2 + 16 : tx + tw / 2 + 18} y={tt + 14} anchor="start" color="#bfe1ff">coda della porta:</Label><Label x={p ? tx + tw / 2 + 16 : tx + tw / 2 + 18} y={tt + 31} anchor="start" color="#bfe1ff">20 posti, 300 KB</Label>
              {t > 1 && t < 2 && [0, 1, 2].flatMap((k) => [0, 0.3, 0.6].map((d) => { const g = (f2 - d * 0.55) / 0.5; return g > 0 && g < 1 && <Block key={`${k}${d}`} x={along(pipe(k), g)[0]} y={along(pipe(k), g)[1]} s={12} />; }))}
              {Array.from({ length: Math.min(39, m.losers) }, (_, k) => { const born = 0.72 * ((22 + k) / n), g = clamp((f2 - born) / 0.2), side = k % 2 ? 1 : -1, col = p ? k % 7 : Math.floor(k / 2) % 5, row = Math.floor(p ? k / 7 : k / 10), x1 = p ? 16 + col * 13 : tx + side * (116 + col * 13), y1 = F - 8 - row * 13; return g > 0 && <Block key={k} x={lerp(tx + side * 40, x1, ease(g))} y={lerp(tt - 12, y1, g * g)} s={12} color={C.bad} opacity={t >= 4 ? 0.45 : 1} />; })}
              {t > 0 && t < 1 && [0, 1, 2].map((k) => { const q = along(ask(k), t); return <Letter key={k} x={q[0]} y={q[1]} w={22} color={C.ok} />; })}
              {t > 2 && t < 3 && [0, 0.33, 0.66].map((d) => { const q = along(out, (f3 * 4 + d) % 1); return <Block key={d} x={q[0]} y={q[1]} s={12} />; })}
              {f4 > 0.86 && f4 < 1 && (() => { const q = along(out, (f4 - 0.86) / 0.14); return <Block x={q[0]} y={q[1]} s={12} color={C.cache} />; })()}
              <rect x={gx - 8} y={gy - 26} width={grid * tile + 16} height={6 * tile + 34} rx={4} fill="#f6f8fa" stroke="#8b949e" /><rect x={gx - 8} y={gy - 26} width={grid * tile + 16} height={16} rx={4} fill="#1f2937" /><circle cx={gx + 1} cy={gy - 18} r={2.6} fill={C.client} />
              {Array.from({ length: n }, (_, k) => { const x = gx + (k % grid) * tile, y = gy + Math.floor(k / grid) * tile, here = k < done, late = k >= kept; return <rect key={k} x={x + 1} y={y + 1} width={tile - 2} height={tile - 2} rx={2} fill={here ? (late ? C.cache : C.client) : t >= 3 && late ? "#fecaca" : "#e7ebf0"} stroke={t >= 3 && late && !here ? C.bad : "#c4ccd5"} strokeWidth={0.8} />; })}
              <Server x={me[0]} y={me[1]} w={p ? 132 : 136} h={p ? 24 : 30} seed={5} />
              <Label x={p ? me[0] : me[0]} y={F + 18} color="#8b949e">la pagina da comporre</Label>
              <Clock x={p ? w * 0.6 : me[0] - 44} y={p ? 206 : 46} r={p ? 18 : 22} f={t > 3 ? (t >= 4 ? 1 : f4) : 0.02} /><Label x={p ? w * 0.6 + 28 : me[0] - 10} y={p ? 212 : 53} anchor="start" size={p ? 17 : 20} bold color={t > 3 ? "#fecaca" : "#fff"}>{us(clock)}</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
      <div className="bill tight"><p className="label">In scala: tutta la barra vale 200 ms</p><Track tall parts={[[0, m.clean / 205, C.client, ""], [m.clean / 205, m.lost ? (rto + m.clean) / 205 : 0, "#c9606a", rto === 200 ? "\u2002linea vuota: si aspetta il timer" : ""]]} /></div>
      <Stats items={[[`${num(n * PORT.chunk)} KB`, "arrivano insieme", C.client], [m.losers, "risposte perse", C.bad], [us(m.time), "per avere la pagina completa"]]} />
    </>
  );
}

// ---- la coda nel tempo: due mittenti, una linea da 10 Gbps, 100 microsecondi di andata e ritorno ------------------
export const LINE = { bdp: 83, room: 100, mark: 20, us: 1.2, start: 46 };            // in pacchetti da 1.500 byte: uno ogni 1,2 microsecondi
export function saw(kind, rounds = 160) {
  const { bdp, room, mark, start } = LINE, out = []; let w = start, alpha = 0.12;      // w: pacchetti in viaggio, per ciascun mittente
  for (let i = 0; i <= rounds; i++) {
    const q = 2 * w - bdp, over = q > room, told = kind === "dctcp" && q > mark;
    alpha = alpha * (15 / 16) + (told ? 1 / 16 : 0);
    const next = over ? w / 2 : told ? w * (1 - alpha / 2) : w + 1;
    out.push({ q: clamp(q, 0, room), over, told, cut: over ? 0.5 : told ? alpha / 2 : 0, full: 2 * w >= bdp });
    w = next;
  }
  return out;
}
export const calmQueue = (kind) => { const r = saw(kind).slice(LINE.start), q = r.map((x) => x.q); return { mean: q.reduce((a, b) => a + b, 0) / q.length, top: Math.max(...q), low: Math.min(...q), lost: saw(kind).filter((x) => x.over).length, full: r.every((x) => x.full) }; };

function Queue() {
  const [kind, setKind] = useState("tcp"), rows = useMemo(() => saw(kind), [kind]), sum = useMemo(() => calmQueue(kind), [kind]), s = useStepper(160, { ms: 46, from: 0 }), k = Math.min(160, Math.floor(s.t)), now = rows[k], dc = kind === "dctcp", recent = rows.slice(Math.max(0, k - 5), k + 1), hit = recent.find((r) => r.over || r.told), end = s.t >= 160;
  const told = end
    ? dc ? `La linea è sempre piena, e la coda resta fra ${num(sum.low)} e ${num(sum.top)} pacchetti. Chi passa di qui aspetta al massimo ${num(sum.top * LINE.us)} µs, e non si perde niente.` : `Anche così la linea è sempre piena. Ma la coda arriva a 100 pacchetti: chi passa di qui in quel momento aspetta **120 µs in più**, e il viaggio intero ne dura 100.`
    : dc ? (hit ? `La coda ha superato i 20 pacchetti. Lo switch li **segna**, e i mittenti rallentano **del ${num(hit.cut * 100)} per cento**.` : "Sotto il segnale si può accelerare: un pacchetto in più a ogni giro.")
      : hit ? "La coda trabocca e un pacchetto **si perde**. I mittenti lo capiscono, dimezzano la velocità, e ricominciano a salire." : "Finché non si perde niente, i mittenti accelerano: un pacchetto in più a ogni giro. La coda si allunga, e nessuno glielo dice.";
  return (
    <>
      <Toggle label="Come si accorgono che c'è coda" value={kind} options={[["tcp", "TCP classico", "aspetta una perdita"], ["dctcp", "DCTCP", "ascolta il segnale"]]} onChange={(v) => { setKind(v); s.seek(0); }} />
      <Scene h={(w) => (w < 620 ? 446 : 300)} label={dc ? "Con DCTCP la coda resta corta" : "Con TCP la coda sale fino a traboccare, poi si dimezza"}>
        {(w, _, H) => {
          const p = w < 620, F = p ? 214 : H - 40, tx = p ? w * 0.62 : 250, c = p ? 11 : 13, tw = 10 * c, tb = F - 62, tt = tb - 10 * c, my = tb - 2 * c, sv = [p ? 52 : 70, p ? 46 : 58], sy = [tb - 74, tb + 6], q = Math.round(now.q);
          const cx = p ? 34 : 432, cw = w - cx - 14, ct = p ? 252 : 36, cb = p ? H - 30 : F - 14, X = (a) => cx + (a / 160) * cw, Y = (a) => cb - (a / 112) * (cb - ct), line = rows.slice(0, k + 1).map((r, a) => `${a ? "L" : "M"}${X(a).toFixed(1)} ${Y(r.q).toFixed(1)}`).join("");
          return (
            <>
              {sy.map((y, a) => <g key={a}><Cable points={[[sv[0] + sv[1] - 4, y - 14], [tx - tw / 2 - 34, y - 14], [tx - tw / 2 - 34, tt - 14], [tx + (a ? -18 : 18), tt - 14], [tx + (a ? -18 : 18), tt - 4]]} w={4} lit={!hit} color={C.client} /><Server x={sv[0]} y={y} w={sv[1] * 1.7} h={26} seed={a + 3} /></g>)}
              <Label x={sv[0]} y={tb + 24} color="#8b949e">due mittenti</Label>
              <rect x={tx - tw / 2 - 5} y={tt - 5} width={tw + 10} height={10 * c + 9} rx={4} fill="#bfe1ff10" stroke="#8fb8de" strokeWidth={1.4} />
              {Array.from({ length: q }, (_, a) => <rect key={a} x={tx - tw / 2 + (a % 10) * c + 1} y={tb - (Math.floor(a / 10) + 1) * c + 1} width={c - 2} height={c - 2} rx={1.5} fill={dc && a >= LINE.mark ? C.cache : C.client} />)}
              {dc && <><path d={`M${tx - tw / 2 - 12} ${my}H${tx + tw / 2 + 12}`} stroke={C.cache} strokeWidth={2} strokeDasharray="5 4" /><path d={`M${tx + tw / 2 + 12} ${my}v-16l12 4.5l-12 4.5`} fill={C.cache} stroke={C.cache} strokeWidth={1.6} /></>}
              {!dc && now.over && <g><Glow x={tx} y={tt - 8} r={44} color={C.bad} /><Cross x={tx + tw / 2 + 18} y={tt} r={8} /></g>}
              <SwitchBox x={tx} y={F - 20} w={p ? 150 : 180} h={30} lit={{ 3: C.client }} /><Label x={tx} y={F - 1} color="#8b949e">la porta d'uscita, e la sua coda</Label>
              <path d={`M${cx} ${ct - 6}V${cb}H${w - 12}`} fill="none" stroke="#59636f" /><path d={`M${cx} ${Y(100)}H${w - 12}`} stroke={C.bad} strokeDasharray="6 5" strokeWidth={1.4} /><Label x={w - 14} y={Y(100) - 11} anchor="end" color="#fca5a5">coda piena: 100 pacchetti</Label>
              {dc && <><path d={`M${cx} ${Y(20)}H${w - 12}`} stroke={C.cache} strokeDasharray="6 5" strokeWidth={1.4} /><Label x={w - 14} y={Y(20) - 14} anchor="end" color="#fcd34d">segnale: 20 pacchetti</Label></>}
              <path d={`${line}L${X(k)} ${cb}L${cx} ${cb}z`} fill={C.client} opacity={0.16} /><path d={line} fill="none" stroke={C.client} strokeWidth={2.4} strokeLinejoin="round" />{rows.slice(0, k + 1).map((r, a) => r.over && <Cross key={a} x={X(a)} y={Y(100)} r={5} />)}<circle cx={X(k)} cy={Y(now.q)} r={4.5} fill="#fff" stroke={C.client} strokeWidth={2} />
              {[0, 4, 8, 12, 16].map((a) => <Label key={a} x={X(a * 10)} y={cb + 18} anchor={a === 16 ? "end" : "middle"} color="#8b949e">{a === 16 ? "16 ms" : a}</Label>)}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
      <Stats items={[[`${num(sum.mean * LINE.us)} µs`, "attesa media in coda", C.client], [`${num(sum.top * LINE.us)} µs`, "quando va peggio"], [sum.lost, "volte in cui la coda trabocca", C.bad]]} />
    </>
  );
}

// ---- RDMA: chi tocca i dati, passo per passo ----------------------------------------------------------------------
// Ogni tappa: [chi parte, dove arriva, chi lavora]. "app" e "kern" sono due zone della memoria
export const LOAD = {
  tcp: [["a.app", "a.kern", "cpu"], ["a.kern", "a.kern", "cpu"], ["a.kern", "b.kern", "nic"], ["b.kern", "b.kern", "cpu"], ["b.kern", "b.app", "cpu"]],
  rdma: [["a.app", "a.nic", "note"], ["a.app", "b.app", "nic"]],
};
export const copies = (kind) => LOAD[kind].filter(([from, to, who]) => who === "cpu" && from !== to).length;
export const cpuTurns = (kind) => LOAD[kind].filter((x) => x[2] === "cpu").length;
const TOLD = {
  tcp: [
    "Un programma sul server A deve mandare un blocco di dati a un programma sul server B. I dati stanno nella **memoria del programma**.",
    "Il programma chiede al sistema operativo di spedire. Il processore **copia** i dati nella memoria del kernel.",
    "Poi li prepara per TCP: segmenti, numeri di sequenza, intestazioni. Lavora ancora **il processore**.",
    "La scheda di rete li prende e li mette sul filo. Di là un'altra scheda li posa, di nuovo nella memoria **del kernel**.",
    "La scheda di B avvisa, e il suo processore lascia quello che stava facendo. Controlla l'ordine, e risponde con gli ACK.",
    "Ultimo passaggio: un'altra **copia**, dal kernel al programma. Solo adesso B vede i dati.",
  ],
  rdma: [
    "Stessa situazione. Prima di cominciare, però, il programma su B ha detto alla propria scheda: «in **questa zona** della memoria si può scrivere».",
    "Il programma lascia un biglietto **alla scheda di rete**: prendi questi byte, mettili là. Il suo compito finisce qui.",
    "La scheda legge la memoria del programma, spedisce, e quella di B **scrive dove deve**. Il processore di B non se n'è nemmeno accorto.",
  ],
};
const Tile = ({ x, y, s = 1, note, opacity = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}><Glow x={0} y={0} r={26} color={note ? C.cache : C.client} opacity={0.9} /><rect x={-15} y={-11} width={30} height={22} rx={3} fill={note ? "#fde68a" : "#dbeeff"} stroke="#0b0f16" strokeWidth={1.2} />{note ? <path d="M-9 -4h18M-9 1h18M-9 6h10" stroke="#7c5a12" strokeWidth={1.8} /> : <text x={0} y={5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0b0f16" style={mono}>01</text>}</g>;

function Rdma() {
  const [kind, setKind] = useState("tcp"), steps = LOAD[kind];
  return (
    <>
      <Toggle label="Come viaggiano i dati" value={kind} options={[["tcp", "TCP", "ci pensa il sistema operativo"], ["rdma", "RDMA", "ci pensa la scheda di rete"]]} onChange={setKind} />
      <Story key={kind} ms={1700} frames={TOLD[kind]}>
        {(t, i) => (
          <Scene h={(w) => (w < 620 ? 474 : 262)} label={kind === "tcp" ? "Con TCP i dati passano due volte dal processore e dal kernel" : "Con RDMA le schede leggono e scrivono direttamente la memoria"}>
            {(w) => {
              const p = w < 620, bw = p ? Math.min(330, w - 40) : Math.min(372, w * 0.42), bh = p ? bw * 0.42 : bw * 0.44, xa = p ? w / 2 - 14 : bw / 2 + 14, xb = p ? xa : w - bw / 2 - 14, ya = p ? 60 + bh : 62 + bh, yb = p ? 446 : ya, f = clamp(t - i + 1), step = steps[i - 1], who = step?.[2];
              // la posizione dei pezzi dentro la lama, in frazioni; di B, sul computer, si vede l'altro lato
              const at = { app: [0.42, 0.16], kern: [0.68, 0.84], cpu1: [0.42, 0.5], cpu2: [0.68, 0.5], tag: [0.42, 0.86], nic: [0.915, 0.26], port: [1.0, 0.18] }, P = (id) => { const [m, z] = id.split("."), [fx, fy] = at[z], b = m === "b", x0 = (b ? xb : xa) - bw / 2, y0 = (b ? yb : ya) - bh; return [b && !p ? x0 + bw * (1 - fx) : x0 + bw * fx, y0 + bh * fy]; };
              const wire = p ? [P("a.port"), [xa + bw / 2 + 16, P("a.port")[1]], [xa + bw / 2 + 16, P("b.port")[1]], P("b.port")] : [P("a.port"), P("b.port")];
              const route = !step ? [P("a.app")] : who === "note" ? [P("a.app"), P("a.nic")] : who === "nic" ? [P(step[0]), P("a.nic"), ...wire, P("b.nic"), P(step[1])] : step[0] === step[1] ? [P(step[0]), P(`${step[0][0]}.cpu2`), P(step[1])] : step[0].endsWith("app") ? [P(step[0]), P(`${step[0][0]}.cpu1`), P(`${step[0][0]}.cpu2`), P(step[1])] : [P(step[0]), P(`${step[0][0]}.cpu2`), P(`${step[0][0]}.cpu1`), P(step[1])];
              const pos = along(route.length > 1 ? route : [route[0], route[0]], ease(f)), side = step && who === "cpu" ? step[0][0] : null, hotA = who === "nic" || who === "note" ? "nic" : side === "a" ? "cpu" : undefined, hotB = who === "nic" ? "nic" : side === "b" ? "cpu" : undefined, live = i > 0;
              const zone = (id, text, color) => { const [x, y] = P(id), W = bw * 0.15, Hh = bh * 0.25, up = id.endsWith("app"); return <g key={id}><rect x={x - W / 2 - 3} y={y - Hh / 2 - 2} width={W + 6} height={Hh + 4} rx={3} fill={color} fillOpacity={0.24} stroke={color} strokeWidth={2} /><Label x={x} y={up ? y - Hh / 2 - 12 : y + Hh / 2 + 19} color={color} bold>{text}</Label></g>; };
              return (
                <>
                  <Cable points={wire} w={7} lit={who === "nic"} />
                  <Blade x={xa} y={ya} w={bw} h={bh} hot={hotA} />
                  <g transform={p ? undefined : `translate(${2 * xb} 0) scale(-1 1)`}><Blade x={xb} y={yb} w={bw} h={bh} hot={hotB} /></g>
                  {zone("a.app", "programma", "#7dbbff")}{zone("b.app", "programma", "#7dbbff")}{kind === "tcp" && <>{zone("a.kern", "kernel", "#fcd34d")}{zone("b.kern", "kernel", "#fcd34d")}</>}
                  <Label x={xa - bw / 2 + 2} y={ya - bh - (p ? 38 : 42)} anchor="start" bold color="#fff" size={15}>Server A</Label><Label x={p ? xb - bw / 2 + 2 : xb + bw / 2 - 2} y={yb - bh - (p ? 38 : 42)} anchor={p ? "start" : "end"} bold color="#fff" size={15}>Server B</Label>
                  {who === "cpu" && <Label x={P(`${side}.tag`)[0]} y={P(`${side}.tag`)[1] + 2} bold color="#fff">processore</Label>}
                  {live && who === "cpu" && step[0] !== step[1] && <Tile x={P(step[0])[0]} y={P(step[0])[1]} s={0.8} opacity={0.45} />}
                  {kind === "rdma" && who === "nic" && <Tile x={P("a.app")[0]} y={P("a.app")[1]} s={0.8} opacity={0.45} />}
                  {who === "note" && <Tile x={P("a.app")[0]} y={P("a.app")[1]} s={0.8} />}
                  <Tile x={pos[0]} y={pos[1]} note={who === "note"} s={p ? 0.8 : 1} />
                </>
              );
            }}
          </Scene>
        )}
      </Story>
      <Stats items={[[copies(kind), "copie fatte dal processore"], [cpuTurns(kind), "volte in cui deve lavorare il kernel"], [kind === "tcp" ? "il kernel" : "la scheda", "chi fa il lavoro"]]} />
    </>
  );
}

// ---- le precedenze: cinque trasferimenti, una linea da 10 Gbps --------------------------------------------------------
const SPEED = 1250;                                                                 // KB al millisecondo
export const FLOWS = [
  { id: "riserva", name: "copia di riserva", size: "10 MB", kb: 10000, at: 0, color: C.server },
  { id: "registri", name: "registri del giorno", size: "5 MB", kb: 5000, at: 0, color: PINK },
  { id: "foto", name: "una foto", size: "1 MB", kb: 1000, at: 0, color: C.client },
  { id: "riga", name: "una riga del database", size: "20 KB", kb: 20, at: 1, color: C.cache },
  { id: "cache", name: "un valore dalla cache", size: "20 KB", kb: 20, at: 3, color: C.ok },
];
// short: passa solo chi ha meno da finire. Altrimenti la linea si divide in parti uguali fra quelli attivi
export function schedule(short) {
  const left = FLOWS.map((f) => f.kb), end = [], pieces = []; let t = 0;
  for (let guard = 0; guard < 60 && left.some((x) => x > 1e-6); guard++) {
    const on = FLOWS.map((f, i) => i).filter((i) => left[i] > 1e-6 && FLOWS[i].at <= t + 1e-9), next = Math.min(...FLOWS.map((f) => f.at).filter((a) => a > t + 1e-9));
    const who = short ? [on.reduce((a, b) => (left[b] < left[a] ? b : a))] : on, rate = SPEED / who.length, dt = Math.min(...who.map((i) => left[i] / rate), next - t);
    who.forEach((i) => { left[i] -= rate * dt; if (left[i] <= 1e-6) end[i] = t + dt; });
    pieces.push({ from: t, to: t + dt, who }); t += dt;
  }
  return { pieces, end };
}
export const sent = (plan, i, t) => plan.pieces.reduce((a, p) => a + (p.who.includes(i) ? (Math.max(0, Math.min(t, p.to) - p.from) * SPEED) / p.who.length : 0), 0);
const long = (ms) => (ms < 0.1 ? `${num(ms * 1000)} µs` : `${num(ms, 1)} ms`);

function Priority() {
  const [short, setShort] = useState(false), plan = useMemo(() => schedule(short), [short]), s = useStepper(13, { ms: 620, from: 0 }), t = s.t, total = Math.max(...plan.end);
  const told = t >= 13 ? `L'ultima a finire è la copia di riserva, e ci mette **${num(total, 1)} ms in tutti e due i casi**: il lavoro da fare è lo stesso. Cambia solo chi deve aspettare.` : short ? "Su ogni pacchetto c'è scritto quanto manca a finire quel trasferimento, e lo switch fa passare **chi ha meno da finire**. I due messaggi corti saltano davanti a tutti." : "La linea si divide **in parti uguali**, come succede con TCP. I due messaggi corti devono fare a turno con i trasferimenti enormi.";
  const slot = (n) => { const a = n / 14, b = a + 1 / 14, hit = plan.pieces.filter((p) => p.from < b && p.to > a); if (!hit.length || a < 0) return null; const best = hit.flatMap((p) => p.who).sort((x, y) => FLOWS[x].kb - FLOWS[y].kb)[0]; return FLOWS[best].kb < 100 && (short || n % 2) ? best : hit[0].who[((n % hit[0].who.length) + hit[0].who.length) % hit[0].who.length]; };
  return (
    <>
      <Toggle label="Chi passa per primo" value={short} options={[[false, "Un po' per uno", "come con TCP"], [true, "Prima chi ha meno da finire", "con le precedenze"]]} onChange={(v) => { setShort(v); s.seek(0); }} />
      <Scene h={(w) => (w < 620 ? 352 : 278)} label="Cinque trasferimenti verso la stessa porta di uno switch">
        {(w, _, H) => {
          const p = w < 620, row = (i) => 30 + i * (p ? 40 : 54), bx = p ? 8 : 196, unit = p ? 9 : 11, sx = p ? w * 0.3 : w * 0.66, sy = p ? H - 34 : 150, port = p ? [sx + 58, sy - 13] : [sx + 74, sy - 14], dest = p ? w - 40 : w - 58, n0 = t * 14, gap = p ? 13 : 16, room = Math.max(1, Math.floor((dest - 24 - port[0]) / gap));
          return (
            <>
              {FLOWS.map((f, i) => { const y = row(i), out = sent(plan, i, t), blocks = f.kb / 500, born = t >= f.at, rest = Math.max(0, blocks - out / 500), tiny = f.kb < 100, over = out >= f.kb - 1e-3; return (
                <g key={f.id} opacity={born ? 1 : 0.35}>
                  {!p && <><Server x={86} y={y + 14} w={148} h={28} seed={i + 2} color={f.color} /><Cable points={[[bx + 20 * unit + 14, y], [sx - 130, y], [sx - 70, sy - 14 + (i - 2) * 4]]} w={3} lit={born && !over} color={f.color} /></>}
                  <Label x={p ? bx : bx} y={y - (p ? 10 : 12)} anchor="start" color="#dfe7ef">{f.name}, {f.size}</Label>
                  {tiny ? !over && <rect x={bx} y={y - 3} width={7} height={12} rx={1.5} fill={f.color} /> : Array.from({ length: Math.ceil(rest - 1e-6) }, (_, k) => <rect key={k} x={bx + k * unit} y={y - 3} width={(k + 1 > rest ? rest - k : 1) * (unit - 1.6)} height={12} rx={1.5} fill={f.color} />)}
                  {over && <Label x={bx} y={y + 8} anchor="start" color={C.ok} bold>finito in {long(plan.end[i] - f.at)}</Label>}
                </g>
              ); })}
              <Cable points={[port, [dest - 18, port[1]]]} w={p ? 14 : 18} lit={false} />
              {Array.from({ length: room }, (_, k) => { const n = Math.floor(n0) - k, who = slot(n); return who !== null && t > 0 && t < 13 && <rect key={k} x={port[0] + 6 + (k + (n0 % 1)) * gap - 4} y={port[1] - 5} width={gap - 4} height={10} rx={2} fill={FLOWS[who].color} />; })}
              <SwitchBox x={sx} y={sy} w={p ? 116 : 148} h={p ? 26 : 32} glow={t > 0 && t < 13 ? C.client : undefined} /><Rack x={dest} y={p ? sy + 10 : sy + 60} h={p ? 84 : 128} seed={4} />
              <Label x={p ? sx : (port[0] + dest) / 2 - 10} y={p ? H - 10 : port[1] + 30} color="#8b949e">{p ? "lo switch" : "una linea sola"}</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
      <ul className="runs">{FLOWS.map((f, i) => <li key={f.id}><span>{f.name}</span><Track parts={[[f.at / 13, Math.min(t, plan.end[i]) / 13, f.color, ""]]} /><b>{t >= plan.end[i] ? long(plan.end[i] - f.at) : "…"}</b></li>)}</ul>
    </>
  );
}

export const scenes = { incast: () => <><Defs3 /><Incast /></>, coda: () => <><Defs3 /><Queue /></>, rdma: () => <><Defs3 /><Rdma /></>, precedenza: () => <><Defs3 /><Priority /></> };
export const checks = [
  { name: "incast: con 21 server la coda basta, con 22 no", got: () => [incast(21).lost, incast(22).losers], want: [0, 1] },
  { name: "incast: 20 server, 0,34 ms", got: () => +incast(20).time.toFixed(2), want: 0.34 },
  { name: "incast: 25 server, 4 risposte perse e 200,4 ms", got: () => [incast(25).losers, +incast(25).time.toFixed(1)], want: [4, 200.4] },
  { name: "10 Gbps per 100 µs sono 83 pacchetti da 1.500 byte", got: () => Math.floor((10e9 * 100e-6) / 12000), want: LINE.bdp },
  { name: "TCP: la coda arriva in cima e trabocca, con la linea sempre piena", got: () => { const q = calmQueue("tcp"); return [Math.round(q.top) >= 99, q.lost > 2, q.full]; }, want: [true, true, true] },
  { name: "DCTCP: coda corta, nessuna perdita, linea sempre piena", got: () => { const q = calmQueue("dctcp"); return [q.top < 25, q.lost, q.full]; }, want: [true, 0, true] },
  { name: "TCP fa due copie, RDMA nessuna", got: () => [copies("tcp"), copies("rdma"), cpuTurns("rdma")], want: [2, 0, 0] },
  { name: "precedenze: l'ultimo finisce alla stessa ora", got: () => +(Math.max(...schedule(true).end) - Math.max(...schedule(false).end)).toFixed(6), want: 0 },
  { name: "precedenze: la riga del database da 64 a 16 µs", got: () => [false, true].map((x) => Math.round((schedule(x).end[3] - 1) * 1000)), want: [64, 16] },
];
export const style = `
.tut .tight .track i,.tut .runs .track i{padding:0}
.tut .runs{display:grid;gap:8px;margin:10px 0 0!important;padding:0!important;max-width:none!important;list-style:none}.tut .runs li{display:grid;grid-template-columns:170px 1fr 76px;gap:12px;align-items:center;margin:0;font-size:14px;color:var(--dim)}.tut .runs b{color:var(--head);text-align:right;font-weight:600}
@media(max-width:560px){.tut .runs li{grid-template-columns:1fr 70px;gap:2px 10px}.tut .runs .track{grid-column:1/-1;grid-row:2}}
`;
const P2 = "6.6.2 Tendenze", CH3 = "https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH", RTO = "https://services.google.com/fh/files/misc/a_brief_look_at_tuning_tcp_retransmission_behaviour.pdf";
export const lessons = [
  {
    id: "6.6.2c", n: "6.6.2", part: P2, title: "Quando un viaggio dura microsecondi", subtitle: "Cavi larghissimi, code minuscole, e un timer pensato per Internet", pages: "7",
    open: `Fra Milano e un server in Virginia un pacchetto va e torna in quasi un decimo di secondo. Fra due armadi dello stesso data center ci mette **mille volte meno**. TCP è cresciuto nella prima situazione, e ha imparato la prudenza: se qualcosa va storto, aspetta un po' e riprova. Nella seconda quell'attesa è la cosa più lenta che possa capitare. È uno dei motivi per cui una pagina che di solito si apre subito, ogni tanto, si pianta per due decimi di secondo.`,
    blocks: [
      { type: "text", ref: "6.6.2+4", title: "Un posto diverso da Internet", body: `La rete di un data center mette insieme due cose che su Internet non trovi mai insieme. I collegamenti sono **larghissimi**: 40 o 100 Gbps sono la normalità. E sono **cortissimi**: un pacchetto arriva in pochi microsecondi, cioè milionesimi di secondo.

Da qui viene un vincolo che non ti aspetti. Negli switch la memoria dove i pacchetti fanno la coda, il **buffer**, è **piccola**. Una coda lunga costerebbe più tempo di tutto il viaggio, e a 100 Gbps anche 10 MB di memoria si riempiono in meno di un millesimo di secondo.` },
      { type: "text", title: "Perché TCP qui va in crisi", body: `Il libro dice che TCP e le sue varianti, in queste condizioni, non funzionano bene. I motivi sono due.

• **Si accorge tardi.** TCP capisce che c'è troppo traffico quando un pacchetto si perde. Con una coda così corta, a quel punto se ne sono già persi molti.
• **Rimedia piano.** Se la perdita blocca tutto, chi ha spedito aspetta che scada un timer. Lo hai visto nel [capitolo 3](${CH3}). Di solito non scende sotto i **200 millisecondi**: per Internet è un attimo, qui sono duemila viaggi di andata e ritorno.

La situazione che fa scattare tutti e due è comunissima: molti che rispondono a uno, nello stesso istante.` },
      { type: "scene", id: "incast", title: "Un server di troppo", intro: "Avvia, poi sposta il cursore da 21 a 22 server e guarda la barra in basso.", caption: "Numeri nostri, scelti fra quelli plausibili: risposte da 15 KB, porta da 10 Gbps, coda da 300 KB, andata e ritorno di 0,1 ms. Per semplicità chi non ci sta perde la risposta intera. In realtà sono dieci pacchetti, e può perderne solo qualcuno." },
      { type: "text", title: "Si chiama incast", body: `Questo ingorgo si chiama **incast**. Il libro non usa la parola, ma la incontrerai spesso. Non serve che la rete sia carica: può essere vuota un istante prima e un istante dopo. E capita di continuo. Una pagina di risultati o la home di un social si compongono chiedendo un pezzo a decine o centinaia di macchine, e la pagina è pronta quando arriva **l'ultimo pezzo**.

Per questo il libro scrive che in un data center il **controllo della congestione** ha due obblighi: reagire in fretta, e non perdere quasi niente. Come si fa è l'argomento della prossima pagina.` },
      { type: "check", id: "c-incast", q: "Con 25 server la pagina arriva dopo 200 ms invece di 0,4. In quei 200 ms quanto lavora la linea?", answer: 2, options: [
        ["Al massimo: è congestionata, per questo è lenta", "È quello che verrebbe da pensare. Ma la coda si svuota in 0,4 ms. Dopo, su quel cavo non passa più niente."],
        ["A metà, perché TCP ha dimezzato la velocità", "Dimezzare vuol dire continuare a spedire più piano. Qui chi ha perso la risposta non sta spedendo: aspetta."],
        ["Quasi niente: sono tutti fermi ad aspettare un timer", "Per questo un cavo più veloce non aiuta. Il tempo se ne va nell'attesa, non nella trasmissione."]] },
      { type: "today", body: `Il minimo di 200 ms è ancora quello con cui parte Linux. Chi gestisce un data center lo abbassa: nella sua [guida](${RTO}) Google mostra come scendere fino a 5 ms. Prova l'altro pulsante della figura: il guaio resta, ma dura quaranta volte meno.` },
      { type: "work", body: "Un `Promise.all` con trecento chiamate allo stesso servizio è un incast fatto in casa. Tienine in volo dieci o venti alla volta. E quando riprovi dopo un errore, aggiungi un ritardo **casuale** (*jitter*): se tutti riprovano insieme, l'ingorgo si ripete uguale." },
    ],
    recap: ["Nei data center i collegamenti sono larghi e cortissimi, e le code degli switch sono piccole.", "Molti server che rispondono insieme a uno solo fanno traboccare la coda: è l'incast.", "Una perdita costa un timer da 200 ms, migliaia di volte il tempo della trasmissione."],
    words: [["Buffer", "La memoria in cui uno switch tiene i pacchetti che aspettano di uscire."], ["Microsecondo (µs)", "Un milionesimo di secondo. Mille microsecondi fanno un millisecondo."], ["Incast", "L'ingorgo che nasce quando molti server rispondono insieme allo stesso destinatario."], ["Controllo della congestione", "La parte di TCP che decide quanto in fretta spedire, in base a quanto è piena la strada."], ["Jitter", "Un ritardo casuale, aggiunto apposta per non riprovare tutti nello stesso momento."]],
  },
  {
    id: "6.6.2d", n: "6.6.2", part: P2, title: "Non perdere nemmeno un pacchetto", subtitle: "Tre strade, e nessuna è comprare cavi più larghi", pages: "7",
    open: `Il libro cita tre strade per uscire dal problema, con i loro articoli scientifici, e le racconta in cinque righe. Qui ci prendiamo più tempo, perché sono tre idee che funzionano ovunque un sistema si intasi: **avvisare prima** che sia tardi, **togliere un intermediario**, **far passare avanti** chi ha poco da fare.`,
    blocks: [
      { type: "text", ref: "6.6.2+4", title: "Avvisare prima: un TCP per data center", body: `Il controllo della congestione di TCP somiglia a guidare nella nebbia capendo che la strada è finita solo quando si sbatte. Chi spedisce accelera poco alla volta. Quando un pacchetto si perde, dimezza la velocità, e ricomincia.

**DCTCP**, *Data Center TCP*, mette un cartello prima del muro. Quando la coda supera una certa lunghezza, lo switch **segna** i pacchetti che passano. Chi li riceve lo riferisce, e chi spedisce rallenta **un poco**, in proporzione a quanti ne sono stati segnati.` },
      { type: "scene", id: "coda", title: "La stessa porta, con e senza segnale", intro: "Due server spediscono senza sosta attraverso la stessa porta. Guarda quanto si allunga la coda.", caption: "Modello semplificato: due mittenti che si muovono insieme, linea da 10 Gbps, andata e ritorno di 100 µs, pacchetti da 1.500 byte." },
      { type: "text", title: "Togliere un intermediario: RDMA", body: `La seconda strada parte da un'altra domanda: se il viaggio dura microsecondi, quanto pesa quello che succede **dentro** i server? Parecchio. Con TCP i dati passano dal sistema operativo, che li copia, li prepara e li controlla usando il processore.

Con **RDMA** (*Remote Direct Memory Access*, accesso diretto alla memoria di un altro) il lavoro lo fanno le schede di rete: una legge la memoria del primo programma, l'altra scrive in quella del secondo. L'idea viene dai supercomputer, che avevano reti fatte apposta. La novità è usarla sulla normale **Ethernet**.` },
      { type: "scene", id: "rdma", title: "Due server aperti, visti dall'alto", intro: "Segui i dati da un programma all'altro, prima con TCP e poi con RDMA." },
      { type: "text", body: `C'è un prezzo. Una scheda di rete è molto meno brava di TCP a rimediare quando un pacchetto si perde, quindi tutta la rete intorno va tenuta quasi senza perdite. E dare a un altro computer il permesso di scrivere nella tua memoria si fa solo fra macchine dello stesso proprietario.` },
      { type: "text", title: "Far passare avanti: le precedenze", body: `La terza strada viene dalla teoria della **pianificazione** (*scheduling*), quella che studia in che ordine servire chi è in coda. In TCP chi spedisce decide due cose in un colpo solo: quanto correre e, di conseguenza, chi finisce prima. Qui si **separano**. I server seguono regole semplicissime, spediscono e basta. Su ogni pacchetto c'è scritta una **precedenza**, e l'ordine lo decidono gli switch.

Il vantaggio, dice il libro, è che il controllo della congestione può diventare banale, e i cavi restano pieni lo stesso.` },
      { type: "scene", id: "precedenza", title: "Cinque trasferimenti, una linea sola", intro: "Confronta i tempi in fondo nei due modi.", caption: "Linea da 10 Gbps. La foto parte insieme ai due trasferimenti grandi, la riga del database dopo 1 ms, il valore dalla cache dopo 3." },
      { type: "check", id: "c-rimedi", q: "Di notte una copia di riserva passa dalla stessa porta delle risposte del tuo sito, che rallentano. Che cosa le aiuta **senza allungare** la copia?", answer: 0, options: [
        ["Dare la precedenza ai messaggi corti", "Sono così piccoli che la copia nemmeno se ne accorge. È il caso della figura: l'ultimo a finire finisce alla stessa ora."],
        ["Raddoppiare la memoria della porta", "La coda diventa più lunga, e ogni risposta ci sta dentro più a lungo. Si perde meno, ma si aspetta di più."],
        ["Far andare la copia a metà velocità", "Le risposte vanno meglio, ma la copia dura il doppio, anche quando il sito è fermo e la linea è libera."]] },
      { type: "today", body: `Due di queste strade oggi sono la norma. DCTCP è una specifica ([RFC 8257](https://www.rfc-editor.org/rfc/rfc8257)) ed è dentro Linux e Windows Server. E RDMA non è più una curiosità: nel 2023 portava [circa il 70 per cento](https://www.microsoft.com/en-us/research/publication/empowering-azure-storage-with-rdma/) del traffico di Azure, a novembre 2025 [l'85](https://techcommunity.microsoft.com/blog/azurenetworkingblog/-/4468417).` },
      { type: "work", body: "Le stesse tre idee, nel tuo codice. **Avvisare prima**: una coda di lavori che a metà capienza risponde già «rallenta» (*backpressure*), invece di rompersi quando è piena. **Togliere un passaggio**: far scaricare un file dallo storage con un URL firmato, senza farlo passare dal tuo server. **Precedenze**: due code separate, così le mail di conferma non aspettano dietro al report del mese." },
    ],
    recap: ["DCTCP: lo switch segna i pacchetti prima che la coda trabocchi, e chi spedisce rallenta in proporzione.", "RDMA: le schede di rete leggono e scrivono la memoria senza passare dal kernel.", "Precedenze: i server spediscono, gli switch decidono l'ordine. Chi ha poco finisce subito, e l'ultimo non ci rimette."],
    words: [["DCTCP", "Un TCP per data center che rallenta in proporzione ai pacchetti segnati dagli switch."], ["RDMA", "Leggere e scrivere la memoria di un altro computer senza occupare il suo processore."], ["Kernel", "Il cuore del sistema operativo. Con TCP i dati passano da lui."], ["Precedenza", "Il numero scritto su un pacchetto, che dice allo switch chi far passare prima."], ["Backpressure", "Far sapere a chi manda che deve rallentare, prima di dover buttare via qualcosa."]],
  },
];
