// Sezione 3.8: tante versioni di TCP, e QUIC
import { useState } from "react";
import { C, Hint, Inline, Slider, Stats, Stepper, Story, Toggle, Trace, Track, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, DataCenter, Flow, HomeRouter, House, Label, Laptop, Letter, Lock, Phone, Photo, Rack, Router, Scene, Timeline, Tower, along } from "kit";
import { Bolt, Chart, Check, Cross, Defs3, Gauge, Land, Person, onRoute, polyline, routePath, spot } from "./draw.jsx";
import { MAPS } from "./maps.js";

const TCP = C.client, UDP = "#22d3ee", QUIC = "#f472b6", TLS = C.cache;

// ---- modelli ----------------------------------------------------------------------------------------------
// Dopo una perdita: Reno dimezza e poi aggiunge un segmento per giro; CUBIC (RFC 9438) scende al 70% e risale con una cubica,
// ma non va mai più piano di come andrebbe Reno al suo posto. W: segmenti in viaggio quando il collegamento è pieno.
const MSS = 1460, BETA = 0.7, CUBE = 0.4, FRIEND = (3 * (1 - BETA)) / (1 + BETA);
export function recover({ mbps, rtt }) {
  const W = (mbps * 1e6 * rtt) / 1000 / 8 / MSS, R = rtt / 1000;
  return { W, R, reno: (W / 2) * R, cubic: Math.min(Math.cbrt((W * (1 - BETA)) / CUBE), ((W * (1 - BETA)) / FRIEND) * R) };
}
export function speed(kind, link, t) {                                          // frazione del collegamento usata t secondi dopo la perdita
  const { W, R, reno, cubic } = recover(link), K = Math.cbrt((W * (1 - BETA)) / CUBE), s = t % (kind === "reno" ? reno : cubic);
  return Math.min(1, kind === "reno" ? 0.5 + s / R / W : Math.max(CUBE * (s - K) ** 3 + W, BETA * W + (FRIEND * s) / R) / W);
}
const one = (v) => num(v, Math.round(v * 10) % 10 ? 1 : 0);                                         // un decimale, ma solo se serve
const span = (s) => (s < 1 ? `${num(s * 1000)} ms` : s < 100 ? `${one(s)} s` : `${num(s / 60)} minuti`);

// Quanti mezzi giri prima della risposta. Ogni riga: chi parla, che cosa dice, a che cosa serve (0 connessione, 1 sicurezza, 2 dati, 3 insieme)
export const OPEN = {
  tls12: { name: "TCP, poi TLS 1.2", says: [["a", "SYN", 0], ["b", "SYNACK", 0], ["a", "TLS: cominciamo?", 1], ["b", "TLS: certificato", 1], ["a", "TLS: chiave", 1], ["b", "TLS: pronti", 1], ["a", "GET /", 2], ["b", "la pagina", 2]] },
  tls13: { name: "TCP, poi TLS 1.3", says: [["a", "SYN", 0], ["b", "SYNACK", 0], ["a", "TLS: cominciamo?", 1], ["b", "TLS: certificato, pronti", 1], ["a", "GET /", 2], ["b", "la pagina", 2]] },
  quic: { name: "QUIC", says: [["a", "QUIC: connessione e cifratura", 3], ["b", "QUIC: certificato, pronti", 3], ["a", "GET /", 2], ["b", "la pagina", 2]] },
  zero: { name: "QUIC, già conosciuto", says: [["a", "QUIC e GET /, insieme", 3], ["b", "la pagina", 2]] },
};
export const rounds = (k) => OPEN[k].says.length / 2;

// Dodici segmenti, quattro per ognuna di tre foto. Uno si perde e torna DELAY passi dopo.
const N = 12, DELAY = 6;
export function photos(lost) {
  const at = (i) => i + 1 + (i === lost ? DELAY : 0), list = Array.from({ length: N }, (_, i) => i), upto = (i, same) => Math.max(...list.filter((j) => j <= i && (!same || j % 3 === i % 3)).map(at));
  return { arrive: list.map(at), tcp: list.map((i) => upto(i, false)), quic: list.map((i) => upto(i, true)) };
}
export const stuck = (r, kind, t) => r.arrive.filter((a, i) => a <= t && r[kind][i] > t).length;

// Chi riceve cerca la connessione: TCP con indirizzi e porte, QUIC con un numero suo
const HOME = { tcp: "198.51.100.24:51324", quic: "7f3a91" };
export const known = (kind, packet) => HOME[kind] === (kind === "tcp" ? packet.from : packet.id);

// ---- 3.8: cinque strade --------------------------------------------------------------------------------------
const ROADS = {
  radio: ["Senza fili", "Nell'aria i segmenti si perdono per i disturbi, non perché la rete è piena. Il TCP classico non può saperlo: ogni perdita gli sembra congestione, e **frena per niente**."],
  oceano: ["Lunga e veloce", "Una fibra da molti gigabit che attraversa l'oceano. Dopo ogni perdita il TCP classico risale di un segmento per giro. Con giri così lunghi **non riesce mai a riempirla**: è quello che hai misurato nella figura qui sopra."],
  sorpasso: ["Con sorpassi", "I segmenti prendono strade diverse e si sorpassano. Il 2 è soltanto in ritardo, ma il 3, il 4 e il 5 provocano tre ACK duplicati. Il TCP classico lo dà per perso e **lo rispedisce inutilmente**."],
  datacenter: ["Dentro un data center", "Un giro dura una frazione di millisecondo, e decine di server rispondono alla stessa macchina nello stesso istante. La coda dello switch si riempie in un lampo: serve un TCP che **freni prima che trabocchi**."],
  doppia: ["Due strade insieme", "Il telefono ha due collegamenti accesi, Wi-Fi e rete mobile. Esistono versioni di TCP che spediscono i segmenti di **una sola connessione** su tutte e due le strade."],
};
function Roads() {
  const [k, setK] = useState("radio"), M = MAPS.atlantico;
  return (
    <>
      <Toggle value={k} onChange={setK} options={Object.entries(ROADS).map(([id, r]) => [id, r[0]])} />
      <Scene key={k} h={(w, n) => (k === "oceano" ? (n ? 200 : 300) : n ? 224 : 230)} label={ROADS[k][1].replace(/\*\*/g, "")}>
        {(w, n, H) => {
          const G = H - 34, sx = w - (n ? 26 : 90);
          if (k === "radio") {
            const px = n ? 34 : 110, tx = n ? w * 0.5 : w * 0.46, air = [[px + (n ? 22 : 40), G - 62], [tx - 12, G - (n ? 110 : 138)]], road = [[tx + 14, G - 8], [sx - (n ? 18 : 34), G - 8]], hit = along(air, 0.62);
            return <><path d={`M0 ${G}H${w}`} stroke="#3a4350" strokeWidth={2} /><Person x={px} y={G} h={n ? 78 : 96} shirt={TCP} armR={112} /><Phone x={px + (n ? 32 : 42)} y={G - (n ? 38 : 50)} h={n ? 30 : 36} /><Tower x={tx} y={G} h={n ? 128 : 160} /><path d={`M${air[0].join(" ")}L${air[1].join(" ")}`} stroke={TCP} strokeWidth={2} strokeDasharray="3 7" opacity={0.7} /><Letter x={along(air, 0.24)[0]} y={along(air, 0.24)[1]} w={n ? 20 : 26} color={TCP} /><Letter x={hit[0]} y={hit[1]} w={n ? 20 : 26} color={C.bad} /><Bolt x={hit[0] + (n ? 0 : 8)} y={hit[1] - (n ? 26 : 30)} s={n ? 1 : 1.3} /><Label x={hit[0] - (n ? 14 : 14)} y={hit[1] - (n ? 34 : 34)} anchor="end" color="#fde68a">disturbo</Label><Cable points={road} w={7} color={C.ok} /><Flow points={road} n={3} color={TCP} /><Rack x={sx} y={G} h={n ? 78 : 120} /><Label x={(road[0][0] + road[1][0]) / 2} y={G - 24} color="#a7f3d0">{n ? "libera" : "qui la strada è libera"}</Label></>;
          }
          if (k === "oceano") {
            const b = n ? { x: -0.1 * w, y: -8, w: w * 1.24 } : { x: 0, y: -0.02 * w, w }, a1 = spot(M, "amherst", b), a2 = spot(M, "marsiglia", b);
            return <><svg width={w} height={H} overflow="hidden"><Land map={M} {...b} areas={{ Massachusetts: TCP, France: C.server }} /><path d={routePath(M, "cavo", b)} fill="none" stroke="#0b0f16" strokeWidth={8} /><path d={routePath(M, "cavo", b)} fill="none" stroke="#1f6f8b" strokeWidth={5} /><path d={routePath(M, "cavo", b)} fill="none" stroke="#5eead4" strokeWidth={1.4} />{[0.2, 0.55].map((f) => { const q = onRoute(M, "cavo", f, b); return <Letter key={f} x={q[0]} y={q[1]} w={n ? 16 : 22} color={TCP} />; })}</svg><DataCenter x={Math.max(n ? 40 : 90, a1[0])} y={a1[1] + (n ? 30 : 44)} w={n ? 78 : 120} color={TCP} /><DataCenter x={Math.min(w - (n ? 36 : 80), a2[0] + (n ? 10 : 40))} y={a2[1] + (n ? 34 : 66)} w={n ? 78 : 120} /><Label x={w / 2} y={H - 14} color="#9cc9ff">{n ? "un giro: almeno 70 ms" : "7.000 km di fibra: un giro non può durare meno di 70 ms"}</Label></>;
          }
          if (k === "sorpasso") {
            const a = n ? 32 : 100, r1 = w * (n ? 0.24 : 0.26), r2 = w * (n ? 0.74 : 0.72), my = G - 60, up = [[r1, my], [lerp(r1, r2, 0.25), my - 74], [lerp(r1, r2, 0.75), my - 74], [r2, my]], low = [[r1, my], [r2, my]], put = (q, no, color) => <g key={no}><Letter x={q[0]} y={q[1]} w={n ? 20 : 28} color={color} label={String(no)} /></g>;
            return <><Cable points={[[a, my], [r1, my]]} w={6} color={TCP} /><Cable points={up} w={6} color={C.cache} /><Cable points={low} w={6} color={TCP} /><Cable points={[[r2, my], [sx, my]]} w={6} color={TCP} /><Router x={r1} y={my + 26} h={n ? 40 : 52} /><Router x={r2} y={my + 26} h={n ? 40 : 52} /><Laptop x={a} y={my + 34} w={n ? 58 : 110} /><Rack x={sx} y={my + 40} h={n ? 72 : 104} />{put(along(up, 0.42), 2, C.cache)}{put(along(low, 0.72), 3, TCP)}{put(along(low, 0.46), 4, TCP)}{put(along(low, 0.2), 5, TCP)}<Label x={(r1 + r2) / 2} y={my - 112} color="#fcd34d">{n ? "strada più lunga" : "la strada più lunga: il 2 arriverà dopo gli altri"}</Label><Label x={w / 2} y={my + 62} color="#c4b5fd">al server mancherà il 2 per un po'</Label></>;
          }
          if (k === "datacenter") {
            const m = n ? 4 : 6, sw = n ? w * 0.62 : w * 0.66, my = G - 44, gap = n ? 38 : 88;
            return <><rect x={4} y={14} width={w - 8} height={G + 6} rx={10} fill="#10161f" stroke="#2b3440" /><path d={`M4 ${G}H${w - 4}`} stroke="#2b3440" strokeWidth={2} />{Array.from({ length: m }, (_, i) => { const x = (n ? 26 : 60) + i * gap; return <g key={i}><Rack x={x} y={G} h={n ? 80 : 108} seed={i + 2} /><path d={`M${x} ${G - (n ? 80 : 108)}V${34 + i * 5}H${sw}V${my - 24}`} fill="none" stroke={TCP} strokeWidth={1.6} opacity={0.6} /><Letter x={lerp(x, sw, 0.55 + 0.06 * i)} y={34 + i * 5} w={n ? 14 : 20} color={TCP} /></g>; })}{Array.from({ length: n ? 4 : 6 }, (_, i) => <Letter key={i} x={sw + (i % 2 ? 7 : -7)} y={my - 36 - Math.floor(i / 2) * 15} w={n ? 16 : 20} color={C.bad} />)}<Router x={sw} y={my + 22} h={n ? 42 : 54} /><Cable points={[[sw + (n ? 22 : 30), my], [sx - (n ? 16 : 34), my]]} w={7} color={C.bad} /><Rack x={sx} y={G} h={n ? 80 : 108} color={C.ok} seed={9} /><Label x={sw} y={G - 4} color="#c9d1d9">switch</Label><Label x={n ? sw + 4 : (sw + sx) / 2} y={n ? G + 22 : my - 20} color="#fca5a5">coda piena</Label><Label x={sx} y={G + 20} color="#a7f3d0">{n ? "chiede" : "chi ha chiesto"}</Label></>;
          }
          const px = n ? 28 : 90, hx = n ? w * 0.46 : w * 0.42, rx = hx - (n ? 46 : 84), tx = n ? w * 0.7 : w * 0.66, y1 = G + 12, y2 = G + 26, hand = [px + (n ? 40 : 56), G - (n ? 54 : 70)], up = [hand, [rx - 2, G - (n ? 40 : 56)]], down = [hand, [tx - 8, G - (n ? 112 : 142)]], end = sx - (n ? 14 : 30);
          return <><rect x={0} y={G} width={w} height={H - G} fill="#171d25" /><path d={`M0 ${G}H${w}`} stroke="#4b5665" strokeWidth={2} /><Person x={px} y={G} h={n ? 78 : 96} shirt={C.ok} armR={112} /><Phone x={px + (n ? 32 : 42)} y={G - (n ? 38 : 50)} h={n ? 30 : 36} /><House x={hx} y={G} w={n ? 54 : 104} /><HomeRouter x={rx} y={G} w={n ? 30 : 48} waves /><Tower x={tx} y={G} h={n ? 124 : 160} /><path d={`M${up[0].join(" ")}L${up[1].join(" ")}`} stroke={TCP} strokeWidth={2} strokeDasharray="3 7" /><path d={`M${down[0].join(" ")}L${down[1].join(" ")}`} stroke={C.cache} strokeWidth={2} strokeDasharray="3 7" /><Cable points={[[rx, y1], [end, y1]]} w={6} color={TCP} /><Cable points={[[tx, y2], [end, y2]]} w={6} color={C.cache} /><Flow points={[[rx, y1], [end, y1]]} n={4} color="#fff" /><Flow points={[[tx, y2], [end, y2]]} n={2} color="#fff" /><Rack x={sx} y={G} h={n ? 84 : 124} />{[[along(up, 0.5), TCP], [along(down, 0.5), C.cache]].map(([q, c], i) => <Letter key={i} x={q[0]} y={q[1]} w={n ? 18 : 24} color={c} />)}<Label x={along(down, 0.5)[0] - 16} y={along(down, 0.5)[1] - 18} anchor="end" color="#fcd34d">rete mobile</Label><Label x={up[0][0] + (n ? 4 : 10)} y={up[1][1] + (n ? 32 : 40)} anchor="start" color="#9cc9ff">Wi-Fi</Label></>;
        }}
      </Scene>
      <p className="now"><Inline text={ROADS[k][1]} /></p>
    </>
  );
}

// ---- 3.8: Reno e CUBIC --------------------------------------------------------------------------------------------
const nice = (x) => { const p = 10 ** Math.floor(Math.log10(x)), m = x / p; return p * (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10); };
function Race() {
  const [mbps, setMbps] = useState(100), [rtt, setRtt] = useState(100), link = { mbps, rtt }, r = recover(link), end = clamp(r.reno * 1.06, r.cubic * 1.15, r.cubic * 6), s = useStepper(100, { ms: 60 }), now = (s.t / 100) * end, step = nice(end / 6), ticks = Array.from({ length: Math.floor(end / step) + 1 }, (_, i) => i * step), big = end >= 1;
  const line = (kind, to) => [...Array.from({ length: 321 }, (_, i) => (i / 320) * end), ...Array.from({ length: Math.floor(end / r[kind]) }, (_, i) => [(i + 1) * r[kind] * 0.999999, (i + 1) * r[kind] * 1.000001]).flat()].sort((a, b) => a - b).filter((t) => t <= to + 1e-9).map((t) => [t, speed(kind, link, Math.min(t, end * 0.99999))]), show = (f) => (mbps * f >= 1000 ? `${one((mbps * f) / 1000)} Gb/s` : `${mbps < 100 ? one(mbps * f) : num(mbps * f)} Mb/s`), ratio = r.reno / r.cubic;
  return (
    <>
      <Toggle label="Il collegamento" value={mbps} onChange={(v) => { setMbps(v); s.restart(); }} options={[[10, "10 Mb/s"], [100, "100 Mb/s"], [1000, "1 Gb/s"], [10000, "10 Gb/s"]]} />
      <Slider label="Durata di un giro (RTT)" min={10} max={200} step={10} value={rtt} show={`${rtt} ms`} onChange={(v) => { setRtt(v); s.restart(); }} />
      <Scene h={(w, n) => (n ? 150 : 170)} label={`Reno a ${show(speed("reno", link, now))}, CUBIC a ${show(speed("cubic", link, now))}`}>
        {(w, n) => [["reno", "Reno", C.cache, 0.28], ["cubic", "CUBIC", TCP, 0.72]].map(([k, name, color, f]) => <Gauge key={k} x={w * (n ? f : f === 0.28 ? 0.34 : 0.66)} y={n ? 66 : 74} r={n ? 54 : 62} f={speed(k, link, Math.min(now, end * 0.99999))} color={color} name={name} text={show(speed(k, link, Math.min(now, end * 0.99999)))} />)}
      </Scene>
      <Chart h={260} x={[0, end]} y={[0.4, 1]} xt={ticks} yt={[0.5, 0.75, 1]} fx={(v) => num(big ? v : v * 1000, step < 1 && big ? 1 : 0)} fy={(v) => `${num(v * 100)}%`} xl={big ? "secondi dopo la perdita" : "millisecondi dopo la perdita"} yl="quanta parte del collegamento usa" label={`Reno torna al massimo dopo ${span(r.reno)}, CUBIC dopo ${span(r.cubic)}`}>
        {(X, Y) => <>{[["reno", C.cache], ["cubic", TCP]].map(([k, color]) => <g key={k} fill="none" stroke={color} strokeLinejoin="round"><path d={polyline(line(k, end).map(([a, b]) => [X(a), Y(b)]))} strokeWidth={1.4} opacity={0.3} /><path d={polyline(line(k, now).map(([a, b]) => [X(a), Y(b)]))} strokeWidth={2.8} /></g>)}<line x1={X(now)} x2={X(now)} y1={Y(1)} y2={Y(0.4)} stroke="#fff" strokeOpacity={0.35} /></>}
      </Chart>
      <Stepper s={s} />
      <Stats items={[[span(r.reno), "Reno, per tornare al massimo", C.cache], [span(r.cubic), "CUBIC, per tornare al massimo", TCP], [num(r.W), "segmenti in viaggio a collegamento pieno"]]} />
      <Hint>{ratio < 1.4 ? "Su un collegamento piccolo o vicino vanno praticamente uguali. È voluto: dove Reno se la cava bene, CUBIC si comporta come lui, per non rubargli banda." : ratio < 30 ? `CUBIC ci mette ${ratio < 10 ? one(ratio) : num(ratio)} volte meno. Risale in fretta, rallenta vicino alla velocità a cui era andata male, poi riprova.` : `A Reno servirebbero ${span(r.reno)} senza nemmeno una perdita. In pratica non ci arriva mai, e buona parte del collegamento resta vuota.`} Il modello suppone che si perda un segmento ogni volta che il collegamento è pieno.</Hint>
    </>
  );
}

// ---- 3.8: le due pile -----------------------------------------------------------------------------------------------------
const JOBS = {
  rispedire: ["Rispedire i persi", "tcp", "quic", "Numeri di sequenza, ACK, ritrasmissioni: è il lavoro di TCP. UDP non lo fa, quindi QUIC se lo rifà da solo, con le stesse idee."],
  frenare: ["Frenare", "tcp", "quic", "Controllo di flusso e di congestione. Anche questi passano da TCP a QUIC."],
  cifrare: ["Cifrare", "tls", "quic", "Con TCP se ne occupa TLS, un pezzo a parte. QUIC ce l'ha dentro: **tutti** i suoi pacchetti sono cifrati."],
  separare: ["Separare gli oggetti", "http", "quic", "HTTP/2 mescola più oggetti in una connessione, ma TCP non lo sa. Con HTTP/3 ci pensa QUIC, e HTTP si alleggerisce."],
  porta: ["Trovare il processo", "tcp", "udp", "Le porte. Insieme al checksum, è tutto quello che QUIC chiede a UDP."],
  strada: ["Trovare l'host", "ip", "ip", "Qui non cambia niente. I router in mezzo non si accorgono della differenza."],
};
const PILE = [["Prima", "HTTP/2 su TCP", [["http", "HTTP/2", TCP], ["tls", "TLS", TLS]], [["tcp", "TCP", "#8bb8f0"], ["ip", "IP", "#8b98a8"]]], ["Dopo", "HTTP/3 su QUIC", [["http", "HTTP/3", TCP], ["quic", "QUIC", QUIC]], [["udp", "UDP", UDP], ["ip", "IP", "#8b98a8"]]]];
function Pile() {
  const [job, setJob] = useState("rispedire"), who = JOBS[job];
  return (
    <>
      <Toggle label="Chi se ne occupa?" value={job} onChange={setJob} options={Object.entries(JOBS).map(([k, j]) => [k, j[0]])} />
      <Scene h={(w, n) => (n ? 366 : 380)} label={who[3].replace(/\*\*/g, "")}>
        {(w, n) => {
          const cw = n ? (w - 12) / 2 : Math.min(400, w * 0.34), mid = n ? 12 : w - 2 * cw - 40, bh = n ? 44 : 46, y0 = 34, win = 28 + 2 * bh + 22, y1 = y0 + win + 26, osh = 28 + 2 * bh + 20;
          return (
            <>
              {PILE.map(([, title, app, os], i) => {
                const x = i ? (n ? cw + 12 : 20 + cw + mid) : n ? 0 : 20, block = ([id, name, color], y) => { const on = who[i + 1] === id; return <g key={id}>{on && <rect x={x + 4} y={y - 4} width={cw - 8} height={bh + 8} rx={8} fill={color} opacity={0.3} />}<rect x={x + 9.5} y={y + 0.5} width={cw - 19} height={bh - 1} rx={5} fill={on ? color : "#10161f"} stroke={color} strokeOpacity={on ? 1 : 0.55} />{on && <rect x={x + 9} y={y} width={cw - 18} height={bh / 2} rx={5} fill="url(#t-gloss)" />}<text x={x + cw / 2} y={y + bh / 2 + 6} textAnchor="middle" fontSize={n ? 16 : 18} fontWeight={700} fill={on ? "#0b0f16" : "#aab6c4"}>{name}</text>{(id === "tls" || id === "quic") && <Lock x={x + cw - (n ? 28 : 36)} y={y + bh / 2 + 9} h={n ? 20 : 24} color={on ? "#0b0f16" : "#7b8796"} />}</g>; };
                return (
                  <g key={title}>
                    <Label x={x + cw / 2} y={20} bold size={n ? 13 : 15} color="#e2e8f0">{title}</Label>
                    <rect x={x} y={y0} width={cw} height={win} rx={9} fill="#f6f8fa" /><rect x={x} y={y0 + 28} width={cw} height={win - 28} fill="#1b2430" /><path d={`M${x} ${y0 + win - 9}v-9h${cw}v9a9 9 0 0 1 -9 9h${-(cw - 18)}a9 9 0 0 1 -9 -9z`} fill="#1b2430" />{["#f87171", "#facc15", "#34d399"].map((c, k) => <circle key={c} cx={x + 14 + k * 15} cy={y0 + 14} r={4.6} fill={c} />)}<rect x={x + 62} y={y0 + 6} width={cw - 72} height={16} rx={8} fill="#dde3ea" />{!n && <text x={x + 74} y={y0 + 18.5} fontSize={13} fill="#475569">https://tramonto.example</text>}
                    {app.map((b, k) => block(b, y0 + 36 + k * (bh + 6)))}
                    <rect x={x} y={y1} width={cw} height={osh} rx={9} fill="#141a22" stroke="#3a4350" /><Label x={x + cw / 2} y={y1 + 18} color="#8b949e">sistema operativo</Label>
                    {os.map((b, k) => block(b, y1 + 28 + k * (bh + 4)))}
                    <path d={`M${x + cw / 2} ${y1 + osh}v22`} stroke="#4b5665" strokeWidth={6} /><path d={`M${x + cw / 2} ${y1 + osh}v22`} stroke={C.client} strokeWidth={2} />
                  </g>
                );
              })}
              {!n && <><path d={`M20 ${y1 - 13}H${w - 20}`} stroke="#facc15" strokeDasharray="6 6" opacity={0.7} /><Label x={w / 2} y={y1 - 34} color="#e2e8f0">si aggiorna con il browser</Label><Label x={w / 2} y={y1 - 54} bold color="#e2e8f0">sopra la linea</Label><Label x={w / 2} y={y1 + 14} bold color="#e2e8f0">sotto la linea</Label><Label x={w / 2} y={y1 + 34} color="#e2e8f0">con il sistema operativo</Label></>}
            </>
          );
        }}
      </Scene>
      <p className="now"><Inline text={who[3]} /></p>
    </>
  );
}

// ---- 3.8: quanti giri prima della pagina -----------------------------------------------------------------------------------------
const PART = [[TCP, "connessione"], [TLS, "sicurezza"], [C.ok, "dati"], [QUIC, "connessione e sicurezza insieme"]];
function Open() {
  const [k, setK] = useState("tls13"), [rtt, setRtt] = useState(100), says = OPEN[k].says, n = says.length * 4, s = useStepper(n, { ms: 150 }), t = s.t / 4, ab = [{ id: "a", name: "Il tuo browser", short: "Browser", color: TCP, draw: (x, y, nn) => <Laptop x={x} y={y} w={nn ? 62 : 96} /> }, { id: "b", name: "tramonto.example", short: "Server", color: C.server, draw: (x, y, nn) => <Rack x={x} y={y} h={nn ? 58 : 74} /> }];
  return (
    <>
      <Toggle value={k} onChange={(v) => { setK(v); s.restart(); }} options={Object.entries(OPEN).map(([id, o]) => [id, o.name])} />
      <Slider label="Durata di un giro (RTT)" min={10} max={250} step={10} value={rtt} show={`${rtt} ms`} onChange={setRtt} />
      <Timeline key={k} label={`${rounds(k)} giri prima della pagina`} t={t} end={says.length + 0.1} px={36} top={98} actors={ab} messages={says.map(([from, label, kind], i) => ({ from, to: from === "a" ? "b" : "a", at: i, took: 0.94, label, short: label.replace(/^QUIC: connessione e cifratura$/, "QUIC: apri e cifra").replace("certificato, pronti", "pronti"), color: PART[kind][0] }))}
        notes={[{ at: says.length - 0.05, x: "a", dx: -12, anchor: "end", label: `dopo ${num(rounds(k) * rtt)} ms`, short: "", color: "#a7f3d0" }]} />
      <Stepper s={s} />
      <div className="race">{Object.entries(OPEN).map(([id, o]) => { const total = rounds("tls12"); return <div key={id} data-on={id === k ? "" : undefined}><span>{o.name}</span><Track parts={o.says.reduce((l, [, , kind], i) => { const last = l.at(-1); if (last && last[2] === PART[kind][0]) last[1] = (i + 1) / 2 / total; else l.push([i / 2 / total, (i + 1) / 2 / total, PART[kind][0]]); return l; }, [])} /><b>{num(rounds(id) * rtt)} ms</b></div>; })}</div>
      <p className="keys">{PART.map(([c, name]) => <span key={name}><i style={{ background: c }} />{name}</span>)}</p>
    </>
  );
}

// ---- 3.8: uscire di casa -----------------------------------------------------------------------------------------------------------------
const moveTold = {
  tcp: ["Marta guarda un video a casa, collegata al Wi-Fi. Per il server la connessione è fatta di indirizzi e porte.", "Marta esce. Il telefono perde il Wi-Fi e passa alla rete mobile. Con la rete cambia anche **il suo indirizzo IP**.", "Il segmento successivo arriva da un indirizzo che il server non conosce. Per TCP è un estraneo: risponde **RST**. Il telefono deve ricominciare da capo, handshake compreso."],
  quic: ["Marta guarda un video a casa, collegata al Wi-Fi. Per il server la connessione è un numero: 7f3a91.", "Marta esce. Il telefono perde il Wi-Fi e passa alla rete mobile. Con la rete cambia anche **il suo indirizzo IP**.", "Il pacchetto arriva da un indirizzo nuovo, ma porta scritto lo stesso numero di connessione. Il server **la riconosce**, verifica la strada nuova, e il video continua."],
};
function Move() {
  const [kind, setKind] = useState("tcp");
  return (
    <>
      <Toggle value={kind} onChange={setKind} options={[["tcp", "Con TCP"], ["quic", "Con QUIC"]]} />
      <Story key={kind} frames={moveTold[kind]} ms={1700} reset={kind}>
        {(t, i) => (
          <Scene h={(w, n) => (n ? 322 : 306)} label={moveTold[kind][i].replace(/\*\*/g, "")}>
            {(w, n) => {
              const G = n ? 262 : 250, walk = ease(clamp(t)), out = walk > 0.45, sx = w - (n ? 34 : 110), hx = n ? 42 : 130, rx = n ? 92 : 250, tx = n ? w * 0.6 : w * 0.55, px = lerp(n ? 126 : 330, n ? w * 0.44 : w * 0.42, walk), send = clamp((t - 1) / 0.55), back = clamp((t - 1.6) / 0.4), ph = n ? 74 : 92, y = G + 16, wifi = [[rx, y], [sx, y]], cell = [[tx, y], [sx, y]], from = out ? "192.0.2.77:40112" : HOME.tcp, ok = known(kind, { from, id: HOME.quic }), judged = send >= 1, path = out ? cell : wifi, end = path[1][0] - (n ? 0 : 0);
              const row = kind === "tcp" ? HOME.tcp : HOME.quic, cw = n ? 172 : 236, cx = Math.min(w - cw - 4, sx - cw / 2), addr = from.split(":")[0];
              return (
                <>
                  <rect x={0} y={G} width={w} height={60} fill="#171d25" /><path d={`M0 ${G}H${w}`} stroke="#4b5665" strokeWidth={2} />
                  <House x={hx} y={G} w={n ? 64 : 120} /><HomeRouter x={rx} y={G} w={n ? 34 : 50} waves={!out} /><Tower x={tx} y={G} h={n ? 120 : 172} />
                  <Cable points={wifi} w={6} color={out ? C.idle : TCP} lit={!out} />{out && <Cable points={cell} w={6} color={!judged || ok ? C.cache : C.bad} />}{(!out || (judged && ok)) && <Flow points={path} n={n ? 2 : 4} color="#fff" back />}
                  {out ? <path d={`M${px + ph * 0.45} ${G - ph * 0.72}L${tx - 8} ${G - (n ? 104 : 150)}`} stroke={C.cache} strokeWidth={2} strokeDasharray="3 7" /> : <path d={`M${px - 6} ${G - ph * 0.6}L${rx + 14} ${G - (n ? 34 : 48)}`} stroke={TCP} strokeWidth={2} strokeDasharray="3 7" />}
                  <Rack x={sx} y={G} h={n ? 96 : 140} />
                  <Person x={px} y={G} h={ph} long hair="#4a2f1d" shirt="#f59e0b" armR={100} /><Phone x={px + ph * 0.46} y={G - ph * 0.5} h={ph * 0.38}>{(a, b) => <><Photo x={0} y={b * 0.2} w={a} h={b * 0.45} seed={3} />{judged && !ok && <rect width={a} height={b} fill="#7f1d1d" opacity={0.75} />}</>}</Phone>
                  <Label x={px} y={G - ph - 12} mono bold color={out ? "#fcd34d" : "#9cc9ff"}>{addr}</Label>
                  <g><rect x={cx} y={n ? 8 : 10} width={cw} height={58} rx={6} fill="#f6f8fa" stroke="#8b949e" /><text x={cx + 10} y={n ? 28 : 30} fontSize={13} fill="#475569">{kind === "tcp" ? (n ? "connessione con" : "connessione aperta con") : n ? "connessione numero" : "connessione aperta numero"}</text><text x={cx + 10} y={n ? 51 : 53} fontSize={n ? 13 : 15} fontWeight={700} fill="#0b0f16" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{row}</text>{judged && (ok ? <Check x={cx + cw - 18} y={n ? 34 : 36} r={9} /> : <Cross x={cx + cw - 16} y={n ? 24 : 26} r={7} />)}</g>
                  <path d={`M${sx} ${n ? 68 : 70}V${G - (n ? 104 : 148)}`} stroke="#8b949e" strokeDasharray="3 4" />
                  {t > 1 && send < 1 && (() => { const q = along(cell, send * 0.9); return <Letter x={q[0]} y={q[1]} w={n ? 26 : 32} color={C.cache} below label={n ? (kind === "tcp" ? "" : "7f3a91") : kind === "tcp" ? "da 192.0.2.77:40112" : "da 192.0.2.77, connessione 7f3a91"} />; })()}
                  {judged && !ok && <Letter x={lerp(end - 30, tx + 20, back)} y={y} w={n ? 26 : 32} color={C.bad} label="RST" below />}
                </>
              );
            }}
          </Scene>
        )}
      </Story>
    </>
  );
}

// ---- 3.8: tre foto, un segmento perso ----------------------------------------------------------------------------------------------------
const TINT = ["#60a5fa", "#34d399", "#f59e0b"];
function Loading() {
  const [lost, setLost] = useState(3), r = photos(lost - 1), end = Math.max(...r.arrive) + 0.6, s = useStepper(Math.ceil(end * 4), { ms: 130, from: 32 }), t = Math.min(end, s.t / 4), change = (v) => { setLost(v); s.restart(); }, held = { tcp: stuck(r, "tcp", t), quic: stuck(r, "quic", t) };
  const panel = (kind, x, y, pw, n) => {
    const lw = n ? 170 : Math.min(300, pw * 0.56), lx = x + pw - lw / 2 - (n ? 10 : 20), G = y + (n ? 156 : 236), sx = x + (n ? 26 : 50), wire = [[sx + (n ? 16 : 34), G - 14], [lx - lw * 0.42, G - 14]], given = (i) => r[kind][i] <= t;
    return (
      <g key={kind}>
        <Label x={x + 4} y={y + 16} anchor="start" bold size={15} color={kind === "tcp" ? "#9cc9ff" : "#f9a8d4"}>{kind === "tcp" ? "Su TCP: una fila sola" : "Su QUIC: uno stream per foto"}</Label>
        <Rack x={sx} y={G} h={n ? 74 : 104} color={kind === "tcp" ? TCP : C.server} /><Cable points={wire} w={n ? 6 : 8} color={C.idle} lit={false} />
        <Laptop x={lx} y={G} w={lw}>{(a, b) => <><rect width={a} height={b} fill="#fbfcfd" /><rect width={a} height={b * 0.12} fill="#1f2937" />{[0, 1, 2].map((p) => { const gap = a * 0.04, iw = (a - 4 * gap) / 3, px = gap + p * (iw + gap), py = b * 0.2, ih = b * 0.7, done = Array.from({ length: 4 }, (_, j) => given(p + 3 * j)).filter(Boolean).length; return <g key={p}><Photo x={px} y={py} w={iw} h={ih} seed={[1, 4, 7][p]} /><rect x={px - 0.5} y={py + (ih * done) / 4} width={iw + 1} height={ih * (1 - done / 4) + 0.5} fill="#dfe5ec" />{done < 4 && <rect x={px} y={py} width={iw} height={ih} fill="none" stroke="#b6c0cc" strokeDasharray="3 3" />}<rect x={px} y={py - 4} width={iw} height={3} fill={TINT[p]} /></g>; })}</>}</Laptop>
        {r.arrive.map((a, i) => { const first = clamp(t - i), late = clamp(t - (a - 1)), miss = i === lost - 1; return <g key={i}>{first > 0 && first < 1 && !miss && <Letter x={lerp(wire[0][0], wire[1][0], first)} y={G - 14} w={n ? 20 : 26} color={TINT[i % 3]} label={String(i + 1)} />}{miss && first > 0 && t < i + 2 && (() => { const q = lerp(wire[0][0], wire[1][0], Math.min(first, 0.55)); return first < 0.55 ? <Letter x={q} y={G - 14} w={n ? 20 : 26} color={TINT[i % 3]} label={String(i + 1)} /> : <Cross x={q} y={G - 14} r={8} />; })()}{miss && late > 0 && late < 1 && t > i + 1 && <Letter x={lerp(wire[0][0], wire[1][0], late)} y={G - 14} w={n ? 20 : 26} color={TINT[i % 3]} label={`${i + 1}, di nuovo`} />}</g>; })}
        <Label x={x + 4} y={y + (n ? 36 : 46)} anchor="start" color="#8b949e">{n ? "fermi:" : "arrivati, ma fermi:"}</Label>{held[kind] ? r.arrive.map((a, i) => i).filter((i) => r.arrive[i] <= t && !given(i)).map((i, k) => <Letter key={i} x={x + (n ? 62 : 144) + k * (n ? 22 : 32)} y={y + (n ? 32 : 42)} w={n ? 18 : 26} color={TINT[i % 3]} />) : <Label x={x + (n ? 50 : 132)} y={y + (n ? 36 : 46)} anchor="start" color="#a7f3d0">nessuno</Label>}
      </g>
    );
  };
  return (
    <>
      <Slider label="Segmento che si perde" min={0} max={N} value={lost} show={lost ? `il ${lost}, foto ${((lost - 1) % 3) + 1}` : "nessuno"} onChange={change} />
      <Scene h={(w, n) => (n ? 380 : 268)} label={`Segmenti arrivati ma fermi: ${held.tcp} con TCP, ${held.quic} con QUIC`}>{(w, n) => (n ? [panel("tcp", 0, 0, w, n), panel("quic", 0, 194, w, n)] : [panel("tcp", 0, 0, w / 2 - 12, n), panel("quic", w / 2 + 12, 0, w / 2 - 12, n), <path key="l" d={`M${w / 2} 10v240`} stroke="#2b3440" />])}</Scene>
      <Stepper s={s} />
      <Stats items={[[num(held.tcp), "segmenti fermi adesso, con TCP", TCP], [num(held.quic), "segmenti fermi adesso, con QUIC", QUIC]]} />
      <Hint>{lost ? "TCP consegna una fila unica: finché manca un pezzo, tutto quello che viene dopo aspetta, anche le foto che non c'entrano. QUIC tiene in ordine ogni foto per conto suo." : "Se non si perde niente, le due pagine si riempiono allo stesso ritmo."}</Hint>
    </>
  );
}

export const scenes = { strade: () => <><Defs3 /><Roads /></>, cubic: () => <><Defs3 /><Race /></>, pila: () => <><Defs3 /><Pile /></>, giri: Open, trasloco: () => <><Defs3 /><Move /></>, foto: Loading };

export const checks = [
  { name: "100 Mb/s e 100 ms: 856 segmenti in viaggio", got: () => Math.round(recover({ mbps: 100, rtt: 100 }).W), want: 856 },
  { name: "Reno torna al massimo in 43 s, CUBIC in 8,6", got: () => { const r = recover({ mbps: 100, rtt: 100 }); return [Math.round(r.reno), Math.round(r.cubic * 10) / 10]; }, want: [43, 8.6] },
  { name: "10 Gb/s: oltre un'ora contro 40 secondi", got: () => { const r = recover({ mbps: 10000, rtt: 100 }); return [Math.round(r.reno / 60), Math.round(r.cubic)]; }, want: [71, 40] },
  { name: "subito dopo la perdita: metà e 70%, poi di nuovo al massimo", got: () => { const l = { mbps: 100, rtt: 100 }, r = recover(l); return [speed("reno", l, 0), speed("cubic", l, 0), speed("reno", l, r.reno * 0.9999), speed("cubic", l, r.cubic * 0.9999)].map((x) => Math.round(x * 100)); }, want: [50, 70, 100, 100] },
  { name: "vicino, CUBIC imita Reno", got: () => { const r = recover({ mbps: 10, rtt: 10 }); return r.reno / r.cubic < 1.4; }, want: true },
  { name: "giri prima della pagina: 4, 3, 2, 1", got: () => Object.keys(OPEN).map(rounds), want: [4, 3, 2, 1] },
  { name: "senza perdite TCP e QUIC consegnano uguale", got: () => { const r = photos(-1); return JSON.stringify(r.tcp) === JSON.stringify(r.quic); }, want: true },
  { name: "perso il terzo segmento: a t = 8 fermi 5 con TCP, 1 con QUIC", got: () => { const r = photos(2); return [stuck(r, "tcp", 8), stuck(r, "quic", 8)]; }, want: [5, 1] },
  { name: "le altre due foto non se ne accorgono", got: () => { const r = photos(2), clean = photos(-1); return r.quic.every((d, i) => i % 3 === 2 || d === clean.quic[i]); }, want: true },
  { name: "cambiando rete: TCP non riconosce, QUIC sì", got: () => { const p = { from: "192.0.2.77:40112", id: "7f3a91" }; return [known("tcp", p), known("quic", p), known("tcp", { from: "198.51.100.24:51324" })]; }, want: [false, true, true] },
];

export const style = `
.tut .race{display:grid;gap:8px;margin-top:18px;font-size:15px}.tut .race>div{display:grid;grid-template-columns:170px minmax(0,1fr) 72px;gap:14px;align-items:center}.tut .race>div[data-on] span{color:var(--head);font-weight:600}.tut .race b{font-variant-numeric:tabular-nums;color:var(--head);text-align:right}
.tut .keys{display:flex;flex-wrap:wrap;gap:4px 18px;margin:12px 0 0;font-size:14px;color:var(--dim)}.tut .keys i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px}
@media(max-width:560px){.tut .race{gap:12px}.tut .race>div{grid-template-columns:minmax(0,1fr) auto;gap:5px 10px}.tut .race .track{grid-column:1/-1;grid-row:2}}
`;

const P8 = "3.8 Evoluzione";
export const lessons = [
  {
    id: "3.8", n: "3.8", part: P8, title: "Tante versioni di TCP", subtitle: "Perché non si può più dire «il» TCP", pages: "43–44",
    open: `UDP e TCP portano quasi tutto il traffico di Internet da decenni. Il libro li chiama i due cavalli da tiro. Ma in tanti anni si è visto che in certe situazioni nessuno dei due è quello giusto, e quindi il livello di trasporto continua a cambiare. Le strade sono due. La prima è **modificare TCP**, e la vediamo qui. La seconda è costruire qualcosa di nuovo sopra UDP: è [la prossima sezione](#3.8b).`,
    blocks: [
      { type: "text", ref: "3.8", title: "Che cosa si può cambiare", body: `In questo capitolo hai visto due cose diverse. Una è il **formato del segmento**: porte, numeri, flag. Quello non si tocca, altrimenti i due host non si capiscono più. L'altra è il **comportamento**: quando rispedire, quanto andare veloce, quando frenare. Quello ognuno può cambiarlo per conto suo.

Il pezzo su cui si è lavorato di più è il controllo di congestione. Lo spiega la sezione 3.7, che qui non trattiamo, quindi ecco l'idea in due righe. Nessuno dice a TCP quanto può andare veloce. Lui **accelera un po' per volta finché perde un segmento**, poi frena e ricomincia. Quanto frenare, e come risalire, è quello che distingue una versione dall'altra.` },
      { type: "text", title: "Dai classici ai nuovi", body: `Le versioni classiche si chiamano **Tahoe** e **Reno**. Poi ne sono arrivate altre, e si usano davvero: **CUBIC**, **DCTCP**, **CTCP**, **BBR**. Già nel 2014 una misura trovava CUBIC (insieme al suo predecessore, BIC) e CTCP più diffusi di Reno sui server web. BBR è di Google, che lo ha messo nella sua rete interna, chiamata B4, e su molti dei suoi server pubblici.

Perché tutta questa fatica? Basta guardare che cosa succede dopo una perdita, su un collegamento veloce e lontano.` },
      { type: "scene", id: "cubic", title: "Chi torna prima alla velocità di prima?", intro: "Si è appena perso un segmento, e tutti e due hanno frenato. Premi Avvia, poi prova un collegamento più veloce." },
      { type: "today", body: "CUBIC è diventato uno standard nel 2023, con la [RFC 9438](https://www.rfc-editor.org/rfc/rfc9438.html). È la versione di partenza in Linux, in Windows e nei sistemi Apple: con ogni probabilità la usa anche il computer da cui stai leggendo." },
      { type: "text", title: "Una versione per ogni strada", body: `E non è finita. Esistono versioni di TCP pensate per i collegamenti senza fili, per le strade lunghe e veloci, per quelle dove i pacchetti si sorpassano, per i tratti cortissimi dentro un data center. Altre danno **priorità diverse** alle connessioni che si contendono lo stesso collegamento, oppure spediscono i segmenti di una connessione su più strade insieme. Altre ancora confermano, aprono o chiudono in modo diverso da quello che hai visto in [3.5.6](#3.5.6).` },
      { type: "scene", id: "strade", title: "Cinque strade, cinque problemi", intro: "Per ognuna, che cosa va storto con il TCP classico." },
      { type: "text", title: "Che cosa resta in comune", body: `A questo punto parlare *del* TCP è quasi sbagliato: è una famiglia. In comune restano forse solo due cose. Tutti usano lo **stesso formato di segmento**, quello di [3.5.2](#3.5.2). E quando la rete è congestionata devono **dividersela in modo equo**, senza che uno si prenda la parte degli altri.` },
      { type: "check", id: "c-lato", q: "Sul tuo server Linux passi da Reno a CUBIC. Che cosa devono fare i client per approfittarne?", answer: 2, options: [
        ["Aggiornare il browser", "Il browser non sa nemmeno quale versione usa il server."],
        ["Passare a CUBIC anche loro", "Servirebbe per i dati che spediscono loro. Ma in un sito è il server a spedire quasi tutto."],
        ["Niente", "A decidere la velocità è chi spedisce. Il formato del segmento è lo stesso, quindi chi riceve non si accorge di nulla."]] },
      { type: "work", body: "In Linux la versione in uso si legge con `sysctl net.ipv4.tcp_congestion_control`. Conta quella del **server**. Cambiarla può accelerare i download verso utenti lontani senza toccare una riga della tua applicazione." },
      { type: "rule", body: "Il formato è uno solo. Il modo di guidare no." },
    ],
    recap: ["TCP è una famiglia: Reno, CUBIC, DCTCP, CTCP, BBR e molti altri.", "Cambia soprattutto quanto si frena dopo una perdita, e come si risale.", "Ci sono versioni per il wireless, per le lunghe distanze, per i data center, per più strade insieme.", "In comune hanno il formato del segmento e il dovere di dividersi la rete in modo equo."],
    words: [["Reno", "La versione classica: dopo una perdita dimezza la velocità, poi risale di un segmento per giro."], ["CUBIC", "La versione più usata oggi: frena meno e risale più in fretta, soprattutto sulle strade lunghe e veloci."], ["BBR", "La versione di Google: misura banda e ritardo, invece di aspettare che si perda qualcosa."], ["DCTCP", "Una versione per i data center: frena appena le code cominciano a riempirsi."]],
  },
  {
    id: "3.8b", n: "3.8", part: P8, title: "QUIC", subtitle: "Un trasporto nuovo, costruito sopra UDP", pages: "44–46",
    open: `Apri un sito in HTTPS. Prima di chiedere la pagina il browser apre una connessione TCP, poi ci costruisce sopra quella sicura: più giri a vuoto. Poi, se si perde un segmento, si ferma tutto. Correggere TCP è difficile, perché sta nel sistema operativo e cambia con i tempi dei sistemi operativi. QUIC prende un'altra strada: **rifà il lavoro di TCP dentro l'applicazione**. È anche un bel modo di chiudere il capitolo, perché usa quasi tutto quello che hai imparato.`,
    blocks: [
      { type: "text", ref: "3.8+1", title: "Farselo in casa", body: `A volte nessuno dei due protocolli va bene. L'applicazione vuole più di quello che dà UDP, ma non tutto il pacchetto di TCP. Oppure vuole proprio altri servizi. In questi casi i progettisti possono sempre **costruirsi il proprio protocollo**, nel livello applicativo.

È quello che ha fatto Google con **QUIC** (*Quick UDP Internet Connections*), disegnato da zero per rendere più veloce l'HTTP sicuro. Lo ha messo su molti dei suoi server pubblici, nell'app di YouTube, in Chrome e nell'app di ricerca di Android. Nel 2017 era già più del 7% del traffico di Internet.

QUIC si appoggia su UDP. Sopra di lui sta una versione alleggerita di HTTP/2: insieme prendono il nome di **HTTP/3**.` },
      { type: "scene", id: "pila", fig: "3.58", title: "Chi fa che cosa, prima e dopo", intro: "Scegli un lavoro: si accende il pezzo che se ne occupa." },
      { type: "text", title: "Perché proprio UDP?", body: `Il libro non lo spiega, la [specifica](https://www.rfc-editor.org/rfc/rfc9000.html) sì: serve a farlo funzionare **sulle reti che esistono già**. Lungo la strada ci sono NAT e firewall abituati a TCP e UDP, e un protocollo mai visto rischia di essere buttato via. Un segmento UDP invece lo conoscono tutti.` },
      { type: "text", title: "Orientato alla connessione, e sicuro", body: `Come TCP, QUIC è **orientato alla connessione**: i due estremi si presentano con un handshake e tengono uno stato. Fanno parte dello stato due **numeri di connessione** (*connection ID*), uno per l'origine e uno per la destinazione. A differenza di TCP, tutti i pacchetti sono cifrati.

Il guadagno sta nel fare le due cose insieme. Con la pila classica prima si apre TCP, poi dentro TCP si apre TLS: più giri. QUIC **unisce i due handshake**: negli stessi messaggi apre la connessione, verifica l'identità del server e concorda le chiavi. Come funzionano autenticazione e cifratura lo racconta il capitolo 8.` },
      { type: "scene", id: "giri", title: "Quanti giri prima della pagina?", caption: "TLS 1.2 e 1.3 sono due versioni del protocollo che protegge HTTPS. La pagina si suppone piccola: un viaggio solo." },
      { type: "today", body: "L'ultimo caso si chiama **0-RTT**: se browser e server si sono già parlati, la richiesta parte insieme al primo messaggio. C'è un prezzo: [non protegge da chi registra quei dati e li rispedisce](https://www.rfc-editor.org/rfc/rfc9000.html#section-5). Quindi va bene per le richieste che si possono ripetere senza danni, come un GET." },
      { type: "text", title: "Un numero che ti segue", body: `A che cosa servono i numeri di connessione? Il libro li nomina e va avanti. Lo standard, uscito poco dopo, li usa per una cosa che TCP non sa fare.

Una connessione TCP si riconosce da [due indirizzi e due porte](#3.1.2). Se uno dei quattro cambia, quella connessione non esiste più. E a un telefono l'indirizzo cambia ogni volta che cambia rete.` },
      { type: "scene", id: "trasloco", title: "Uscire di casa a metà di un video" },
      { type: "text", title: "Tanti stream in una connessione", body: `Una connessione QUIC trasporta molti **stream** insieme. Uno stream è un flusso di byte affidabile e ordinato, nelle due direzioni. Si comporta come una piccola connessione TCP, ma aprirne uno nuovo non costa un altro handshake. Con HTTP/3 ogni oggetto della pagina ha il suo.

Ogni stream ha un numero. Nell'header di un pacchetto QUIC ci sono sia il numero della connessione sia quello dello stream, e lo stesso segmento UDP può portare dati di stream diversi. L'idea non è nuova: il primo a usarla fu **SCTP** (RFC 4960), che oggi lavora dentro le reti 4G e 5G. Lo ritrovi nel capitolo 7.` },
      { type: "text", title: "Affidabile, ma uno stream per volta", body: `TCP garantisce *un solo* flusso di byte in ordine. Se si perde un pezzo della prima foto, i pezzi delle altre che vengono dopo restano fermi, anche se sono già arrivati. È l'**head-of-line blocking** che hai visto con HTTP nel capitolo 2: chi è in testa alla fila blocca tutti gli altri.

QUIC dà la stessa garanzia **a ogni stream per conto suo**. Un segmento UDP perso ferma soltanto gli stream di cui portava i dati.` },
      { type: "scene", id: "foto", fig: "3.59", title: "Tre foto, un segmento perso", intro: "Fai avanzare il tempo, poi cambia il segmento che si perde.", caption: "Con TCP vale sia per HTTP/1.1 sia per HTTP/2: il blocco è di TCP, non di HTTP." },
      { type: "check", id: "c-stream", q: "Un segmento UDP porta un pezzo della foto 1 e un pezzo della foto 3, e si perde. Quali foto si fermano?", answer: 1, options: [
        ["Tutte e tre", "Succederebbe con TCP, dove c'è una fila sola."],
        ["La 1 e la 3", "Si fermano gli stream che avevano dati in quel segmento. La foto 2 continua."],
        ["Nessuna, perché UDP non aspetta", "UDP non aspetta, ma QUIC sì: ogni stream deve restare in ordine, e quei pezzi vanno rispediti."]] },
      { type: "text", title: "Il resto lo conosci già", body: `Per far arrivare tutto, QUIC usa riscontri molto simili a quelli di TCP. Per non intasare la rete usa il **controllo di congestione** di TCP NewReno (RFC 6582), una piccola modifica di Reno. Gli stessi autori avvertono che chi conosce i meccanismi di TCP ritroverà algoritmi paralleli. Numeri, ACK, timer, stima dell'RTT: è il capitolo che hai appena letto.` },
      { type: "text", title: "Aggiornarlo come un'app", body: `Un'ultima cosa, che i suoi autori considerano importante. QUIC offre un trasferimento affidabile e attento alla congestione, ma è un protocollo del **livello applicativo**. Quindi si cambia con gli aggiornamenti dell'applicazione: una versione nuova del browser, e milioni di persone usano la versione nuova del protocollo. TCP e UDP si muovono molto più lentamente.` },
      { type: "today", body: "Quando il libro è uscito QUIC era ancora in via di standardizzazione. Da maggio 2021 è la [RFC 9000](https://www.rfc-editor.org/rfc/rfc9000.html), che precisa: QUIC è un nome, non più una sigla. HTTP/3 è la RFC 9114, del 2022. A luglio 2026 lo offriva [il 40% dei siti](https://w3techs.com/technologies/details/ce-http3)." },
      { type: "work", body: "Negli strumenti per sviluppatori del browser, nel pannello Network, la colonna *Protocol* dice `h3`, `h2` o `http/1.1`. Se sul tuo server vuoi HTTP/3, apri la porta 443 **anche per UDP**: molti firewall lasciano passare solo TCP, e in quel caso il browser ripiega in silenzio su HTTP/2." },
      { type: "rule", body: "Se nessun protocollo ti va bene puoi costruirne uno sopra UDP. Ti tocca rifare questo capitolo." },
    ],
    recap: ["QUIC sta nel livello applicativo, sopra UDP, e fa insieme il lavoro di TCP e quello di TLS.", "Connessione e sicurezza si aprono con un handshake solo.", "La connessione ha un numero suo, quindi sopravvive al cambio di rete.", "Ogni stream è ordinato per conto suo: una perdita non ferma gli altri.", "Si aggiorna con le applicazioni, non con i sistemi operativi."],
    words: [["QUIC", "Un protocollo affidabile, sicuro e orientato alla connessione, costruito sopra UDP."], ["HTTP/3", "HTTP sopra QUIC."], ["Connection ID", "Il numero che identifica una connessione QUIC, qualunque sia l'indirizzo."], ["Stream", "Un flusso di byte affidabile e ordinato dentro una connessione."], ["Head-of-line blocking", "Quando chi è in testa alla fila blocca tutti quelli dietro."], ["SCTP", "Il protocollo che per primo ha messo più stream in una connessione."]],
  },
];
