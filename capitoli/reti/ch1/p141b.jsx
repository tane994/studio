// Capitolo 1, 1.4.1: la carovana e il casello, quanto è lungo un pacchetto, quale ritardo comanda
import { useState } from "react";
import { C, Hint, Slider, Stats, Stepper, Toggle, clamp, lerp, num, useStepper } from "base";
import { Building, Cable, Flow, Glow, House, Label, Laptop, MapView, Pin, Router, Scene } from "kit";
import { MAPS } from "./maps.js";
import { Car, Defs1, Dish, Globe, Land, Modem, NAME, Night, Pole, RoadSign, Sat, TONE, Toll, onRoute, polyline, routePath, spot } from "./draw.jsx";
import { ARIA, FIBRA, PKT, caravan, kmOf, long, nodal, prop, rateOf, slow, time, trans } from "./time.js";

// ---- figura 1.17: la carovana ----------------------------------------------------------------------------------------------
const PAINT = ["#58a6ff", "#f87171", "#f6f8fa", "#34d399", "#f59e0b", "#a78bfa", "#7dd3fc", "#fb923c", "#d1d5db", "#4ade80"], SPEEDS = [50, 100, 130, 200, 500, 1000];
const mins = (m) => `${num(m, Math.abs(m - Math.round(m)) > 0.04 ? 1 : 0)} min`;
// Il film dà lo stesso tempo a ogni momento importante: tutti fuori, il primo che arriva, l'ultimo che arriva
export const scenesOf = (c) => [0, ...[c.serve, c.arrive[0], c.total].sort((a, b) => a - b)];
function Highway() {
  const [v, setV] = useState(1), [sec, setSec] = useState(12), c = caravan({ speed: SPEEDS[v], service: sec / 60 }), cuts = scenesOf(c), s = useStepper(30, { ms: 250, from: 6 });
  const q = s.t / 10, j = Math.min(2, Math.floor(q)), now = lerp(cuts[j], cuts[j + 1], q - j), again = (a, b) => { setV(a); setSec(b); s.restart(); };
  const at = c.leave.map((t, i) => (now >= c.arrive[i] - 1e-9 ? "B" : now >= t - 1e-9 ? "road" : "A")), inA = at.filter((x) => x === "A").length, inB = at.filter((x) => x === "B").length;
  return (
    <>
      <Toggle value={v === 1 && sec === 12 ? 1 : v === 5 && sec === 60 ? 2 : 0} onChange={(x) => (x === 1 ? again(1, 12) : again(5, 60))} options={[[1, "Il primo esempio", "100 km/h, 12 secondi per auto"], [2, "Il secondo", "1.000 km/h, un minuto per auto"]]} />
      <Slider label="Velocità delle auto" min={0} max={5} value={v} show={`${num(SPEEDS[v])} km/h`} onChange={(x) => { setV(x); s.seek(6); }} />
      <Slider label="Il casello serve un'auto ogni" min={3} max={60} step={3} value={sec} show={`${sec} s`} onChange={(x) => { setSec(x); s.seek(6); }} />
      <Scene h={(w) => (w < 620 ? 298 : 344)} label={`Dieci auto fra due caselli distanti 100 km. Al minuto ${num(now, 1)}: ${inA} al casello A, ${10 - inA - inB} in viaggio, ${inB} al casello B`}>
        {(w) => {
          const n = w < 620, ground = n ? 172 : 206, lane = ground + (n ? 26 : 34), cw = n ? 15 : 27, gap = n ? 13 : 22, k = n ? 0.62 : 0.95, xa = 10 * gap + (n ? 14 : 24), xb = w - (n ? 32 : 54), stop = xb - 14 * k - cw / 2, start = xa - 10 * k - cw / 2, x1 = xa + 8;
          const wait = c.leave.filter((t) => t <= now + 1e-9).length, half = wait < 10 ? clamp((now - (wait ? c.leave[wait - 1] : 0)) / (sec / 60)) : 0;
          let last = Infinity;
          const pos = c.leave.map((t, i) => {
            if (at[i] === "A") return start - (i - wait) * gap + (i === wait ? 0 : 0);
            const f = clamp((now - t) / c.travel), free = lerp(x1, stop, f), x = Math.min(free, stop - i * gap, last - (at[i] === "B" ? gap : n ? 6 : 9));
            last = x;
            return Math.max(x1 - 6, x);
          });
          const y1 = lane + (n ? 42 : 48), rows = [["prima auto", [0, c.leave[0]], [c.leave[0], c.arrive[0]], [c.arrive[0], c.total]], ["ultima auto", [0, c.leave[9]], [c.leave[9], c.arrive[9]], null]], l = n ? 90 : 104, W = w - l - (n ? 8 : 24), X = (m) => l + (W * m) / c.total;
          return (
            <>
              <Night w={w} h={ground + (n ? 50 : 60)} ground={ground} moon={n ? 0.62 : 0.56} />
              <rect y={ground} width={w} height={n ? 50 : 60} fill="url(#u-asphalt)" /><path d={`M0 ${ground + 3}H${w}`} stroke="#8b98a8" strokeWidth={3} opacity={0.5} /><path d={`M0 ${lane + (n ? 13 : 16)}H${w}`} stroke="#fff" strokeOpacity={0.45} strokeDasharray="20 16" strokeWidth={2} />
              <RoadSign x={(xa + xb) / 2} y={ground + 2} text="100 km" h={n ? 20 : 24} leg={n ? 12 : 22} />
              <Toll x={xa} y={lane + 2} s={k} open={wait < 10 ? (half > 0.86 || half < 0.1 ? 1 : 0) : 0} busy={wait < 10} name={n ? "A" : "Casello A"} />
              <Toll x={xb} y={lane + 2} s={k} name={n ? "B" : "Casello B"} busy={inB === 10} />
              {pos.map((x, i) => [x, i]).reverse().map(([x, i]) => <Car key={i} x={x} y={lane + (n ? 5 : 7)} w={cw} color={PAINT[i]} lights={i === 0 || at[i] === "road"} />)}
              <rect x={n ? 8 : 16} y={12} width={n ? 116 : 150} height={n ? 32 : 40} rx={5} fill="#0b0f16" stroke="#4b5665" /><text x={(n ? 8 : 16) + (n ? 58 : 75)} y={n ? 33.5 : 39} textAnchor="middle" fontSize={n ? 16 : 20} fontWeight={600} fill="#fcd34d" fontFamily='"JetBrains Mono",monospace'>{mins(Math.round(now * 10) / 10)}</text>
              {rows.map(([name, a, b, rest], r) => (
                <g key={name}>
                  <Label x={l - 9} y={y1 + r * 26 + 12} anchor="end">{name}</Label><rect x={l} y={y1 + r * 26} width={W} height={16} rx={3} fill="#1b222b" />
                  <rect x={X(a[0])} y={y1 + r * 26} width={Math.max(1.5, X(a[1]) - X(a[0]))} height={16} fill={TONE.trans} /><rect x={X(b[0])} y={y1 + r * 26} width={X(b[1]) - X(b[0])} height={16} fill={TONE.prop} />{rest && <rect x={X(rest[0])} y={y1 + r * 26} width={Math.max(0, X(rest[1]) - X(rest[0]))} height={16} fill="#4b5665" />}
                </g>
              ))}
              <path d={`M${X(now)} ${y1 - 5}V${y1 + 48}`} stroke="#fff" strokeWidth={2} />
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[mins(c.serve), "al casello, come la trasmissione", TONE.trans], [mins(c.travel), "per strada, come la propagazione", TONE.prop], [mins(c.total), "da un casello all'altro"]]} />
      <Hint>{c.behind ? `Quando la prima auto arriva al casello B, ${c.behind === 1 ? "una è ancora ferma" : `${c.behind} sono ancora ferme`} al casello A.` : "Quando la prima auto arriva al casello B, le altre sono già tutte in viaggio."} Il grigio è l'attesa della prima auto: al casello si riparte solo tutti insieme.</Hint>
    </>
  );
}

// ---- 1.4.1: un pacchetto lungo chilometri ---------------------------------------------------------------------------------------
const RATES = [2e6, 5e6, 10e6, 50e6, 100e6, 1e9, 10e9], ROAD = MAPS.a4.routes.fibra.km;
export const stretch = (rate, t) => { const T = trans(PKT, rate); return { head: Math.min(ROAD, FIBRA * t), tail: clamp(FIBRA * (t - T), 0, ROAD), left: Math.round(PKT * clamp(1 - t / T)), total: T + prop(ROAD), first: prop(ROAD) }; };
function Long() {
  const [k, setK] = useState(2), rate = RATES[k], total = stretch(rate, 0).total, s = useStepper(100, { ms: 55, from: 42 }), t = (s.t / 100) * total, p = stretch(rate, t), km = long(PKT, rate);
  return (
    <>
      <Slider label="Velocità della porta" min={0} max={RATES.length - 1} value={k} show={rateOf(rate)} onChange={(x) => { setK(x); s.seek(42); }} />
      <MapView map={MAPS.a4} zoom={{ x: 40, y: 40, w: 880, h: 380 }} label={`Il nord Italia. Un pacchetto da 1.500 byte occupa ${kmOf(km)} di fibra fra Torino e Trieste`}>
        {(at, go, w, n) => {
          const F0 = p.tail / ROAD, F1 = p.head / ROAD, min = 5 / (w * 0.85), f0 = Math.max(0, Math.min(F0, F1 - min)), pts = Array.from({ length: 41 }, (_, i) => go("fibra", lerp(f0, F1, i / 40))), whole = Array.from({ length: 81 }, (_, i) => go("fibra", i / 80)), on = F1 > 0 && F0 < 1, h = go("fibra", F1);
          return (
            <>
              <path d={polyline(whole)} fill="none" stroke="#05080c" strokeWidth={n ? 6 : 9} strokeLinejoin="round" /><path d={polyline(whole)} fill="none" stroke="#3d5673" strokeWidth={n ? 3 : 5} strokeLinejoin="round" />
              {on && <><path d={polyline(pts)} fill="none" stroke={C.client} strokeWidth={n ? 13 : 18} strokeLinecap="round" opacity={0.28} /><path d={polyline(pts)} fill="none" stroke="#cfe4ff" strokeWidth={n ? 4 : 6} strokeLinecap="round" /><Glow x={h[0]} y={h[1]} r={n ? 14 : 20} color={C.client} /></>}
              {[["milano", "Milano", 0, 22, "middle"], ["verona", "Verona", 0, 24, "middle"], ["venezia", "Venezia", 6, 24, "middle"], ["bolzano", "Bolzano", 9, 5, "start"]].map(([id, name, dx, dy, a]) => ((n && id === "venezia") || at(id)[1] < 8 ? null : <Pin key={id} p={at(id)} label={name} dx={dx} dy={dy} anchor={a} color="#8b98a8" r={n ? 2.6 : 3.4} />))}
              <Pin p={at("torino")} label="Torino" dx={0} dy={26} anchor="middle" bold color={TONE.trans} r={n ? 4 : 5.5} /><Pin p={at("trieste")} label="Trieste" dx={n ? 4 : 8} dy={26} anchor="middle" bold color={TONE.prop} r={n ? 4 : 5.5} />
              <Label x={n ? 10 : 20} y={n ? 20 : 30} anchor="start" size={n ? 14 : 16} bold color="#e2e8f0">{`${time(t)} dalla partenza`}</Label>
            </>
          );
        }}
      </MapView>
      <Stepper s={s} />
      <Stats items={[[kmOf(km), "lungo il pacchetto, nella fibra"], [time(trans(PKT, rate)), "trasmissione", TONE.trans], [time(prop(ROAD)), "propagazione", TONE.prop], [time(total), "arriva l'ultimo bit"]]} />
      <Hint>{t <= 0 ? "Non è ancora partito." : p.head >= ROAD && p.left > 0 ? `Il primo bit è già a Trieste, e ${num(p.left)} bit sono ancora a Torino.` : p.left > 0 ? `Il primo bit ha fatto ${kmOf(p.head)}. A Torino restano ${num(p.left)} bit.` : p.head < ROAD ? `È uscito tutto, e viaggia tutto insieme: ${kmOf(p.head - p.tail)} di luce.` : p.tail < ROAD ? "Sta finendo di arrivare." : "È arrivato anche l'ultimo bit."}</Hint>
    </>
  );
}

// ---- 1.4.1: chi comanda, collegamento per collegamento -----------------------------------------------------------------------------
const pick = (seed, n) => Math.abs(Math.floor(Math.sin(seed * 127.1 + 11.7) * 43758.5)) % n;
const GEO = 35786, LEO = 550, RT = 6371, SEA = MAPS.oceano.routes.cavo.km;
export const LINKS = {
  campus: { name: "Campus", sub: "400 m, 1 Gbps", km: 0.4, rate: 1e9, speed: FIBRA },
  mare: { name: "Oceano", sub: "7.500 km, 100 Gbps", km: SEA, rate: 100e9, speed: FIBRA },
  geo: { name: "Satellite alto", sub: "geostazionario, 50 Mbps", km: 2 * GEO, rate: 50e6, speed: ARIA },
  leo: { name: "Satellite basso", sub: "a 550 km, 200 Mbps", km: 2 * LEO, rate: 200e6, speed: ARIA },
  modem: { name: "Modem", sub: "telefonico, 56 kbps", km: 5, rate: 56e3, speed: FIBRA },
};
export const bill = (id) => nodal({ proc: 1e-6, queue: 0, ...LINKS[id] });
const Tree = ({ x, y, s = 1 }) => <g><rect x={x - 2.5 * s} y={y - 18 * s} width={5 * s} height={18 * s} fill="#5b4330" /><circle cx={x} cy={y - 30 * s} r={15 * s} fill="#2f5a41" /><circle cx={x - 8 * s} cy={y - 24 * s} r={10 * s} fill="#274c37" /><circle cx={x + 5 * s} cy={y - 35 * s} r={8 * s} fill="#3c6f51" /></g>;
function Where({ id, w, H }) {
  const n = w < 620;
  if (id === "campus") {
    const G = H - 104, xa = n ? 62 : 150, xb = w - xa, y = G + 62, b = n ? 78 : 130;
    return (
      <>
        <rect y={G} width={w} height={H - G} fill="#2b2119" /><rect y={G} width={w} height={6} fill="#3a5a3e" />{Array.from({ length: Math.round(w / 34) }, (_, i) => <ellipse key={i} cx={(i * 61 + 17) % w} cy={G + 24 + ((i * 37) % 70)} rx={5} ry={2.6} fill="#46382b" />)}
        {[xa, xb].map((x) => <rect key={x} x={x - (n ? 30 : 42)} y={G} width={n ? 60 : 84} height={76} fill="#121820" stroke="#4b5665" />)}
        <Cable points={[[xa + (n ? 16 : 24), y], [xb - (n ? 16 : 24), y]]} w={7} /><Flow points={[[xa + 24, y], [xb - 24, y]]} n={3} s={2.4} color="#fff" />
        <Building x={xa} y={G + 2} w={b} h={n ? 104 : 132} floors={4} cols={n ? 4 : 6} seed={5} columns /><Building x={xb} y={G + 2} w={b} h={n ? 88 : 116} floors={4} cols={n ? 4 : 6} seed={9} />
        {(n ? [0.42, 0.56] : [0.33, 0.42, 0.52, 0.6, 0.68]).map((f, i) => <Tree key={f} x={w * f} y={G + 3} s={0.9 + (i % 3) * 0.16} />)}
        <Router x={xa} y={G + 72} h={n ? 40 : 52} /><Router x={xb} y={G + 72} h={n ? 40 : 52} seed={4} />
        <Label x={w / 2} y={y + 28} bold color="#e2e8f0">400 metri</Label>
      </>
    );
  }
  if (id === "mare") {
    const L = n ? { x: -14, y: 0, w: w + 28 } : { x: 0, y: -26, w }, a = spot(MAPS.oceano, "milano", L), b = spot(MAPS.oceano, "ashburn", L), d = routePath(MAPS.oceano, "cavo", L), m = onRoute(MAPS.oceano, "cavo", 0.5, L);
    return (
      <>
        <rect width={w} height={H} fill="#0b1a2e" /><Land map={MAPS.oceano} {...L} areas={{ Italy: C.client, Virginia: C.server }} />
        <path d={d} stroke="#05080c" strokeWidth={6} fill="none" /><path d={d} stroke={TONE.prop} strokeWidth={2.6} fill="none" /><Flow points={d} n={4} s={7} color="#fff" />
        <Pin p={a} label="Milano" bold dx={n ? 4 : 8} dy={n ? 20 : -8} anchor={n ? "end" : "start"} /><Pin p={b} label={n ? "Virginia" : "Ashburn, Virginia"} bold dx={8} dy={-8} color={C.server} /><Label x={m[0]} y={m[1] - 14} color="#d1fae5" bold>{`${num(Math.round(SEA / 100) * 100)} km`}</Label>
      </>
    );
  }
  if (id === "modem") {
    const G = H - 46, xs = n ? [0.4, 0.57, 0.74] : [0.4, 0.54, 0.68], poles = xs.map((f) => w * f), top = G - (n ? 82 : 106), xc = w - (n ? 40 : 88), hx = n ? 40 : 84, sag = (a, b) => `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${Math.max(a[1], b[1]) + 14} ${b[0]} ${b[1]}`, P = [n ? [118, G + 24] : [330, G - 8], ...poles.map((x) => [x + 12, top]), [xc - (n ? 20 : 36), G - (n ? 70 : 96)]];
    return (
      <>
        <Night w={w} h={H} ground={G} moon={0.2} /><rect y={G} width={w} height={H - G} fill="#1a2430" />
        {poles.map((x) => <Pole key={x} x={x} y={G + 2} h={n ? 92 : 116} />)}{P.slice(1).map((b, i) => <path key={i} d={sag(P[i], b)} stroke="#c9b48a" strokeWidth={1.8} fill="none" />)}
        <House x={hx} y={G + 2} w={n ? 66 : 108} /><Laptop x={n ? 100 : 206} y={G + 4} w={n ? 58 : 86} /><Modem x={n ? 96 : 296} y={G + (n ? 34 : 4)} w={n ? 52 : 70} />{!n && <path d={`M248 ${G - 2}H262`} stroke="#c9b48a" strokeWidth={2} />}
        <Building x={xc} y={G + 2} w={n ? 54 : 92} h={n ? 78 : 108} floors={4} cols={n ? 3 : 5} color={C.cache} seed={6} />
        <Label x={xc} y={H - 12}>centrale</Label>{!n && <Label x={hx} y={H - 12}>casa</Label>}<Label x={(poles[0] + poles[2]) / 2} y={H - 12} bold color="#e2e8f0">5 km</Label>
      </>
    );
  }
  // Terra e orbite in scala: a destra c'è il cielo sopra il meridiano 40° est
  const k = (w - (n ? 86 : 190)) / (RT + GEO), r = RT * k, cx = n ? r + 12 : 132, cy = H / 2 + (n ? 0 : 4), map = MAPS.globo, on = (p) => { const [a, b] = map.at[p]; return [cx - r + (a * r) / map.sphere.r, cy - r + (b * r) / map.sphere.r]; }, it = on("italia"), ke = on("kenya"), S = [cx + (RT + GEO) * k, cy], up = Math.hypot(it[0] - cx, it[1] - cy) || 1, low = [cx + ((it[0] - cx) / up) * (r + LEO * k), cy + ((it[1] - cy) / up) * (r + LEO * k)], geo = id === "geo";
  return (
    <>
      <rect width={w} height={H} fill="#04070d" />{Array.from({ length: Math.round(w / 9) }, (_, i) => <circle key={i} cx={(pick(i + 3, 997) / 997) * w} cy={(pick(i * 7 + 5, 991) / 991) * H} r={0.4 + (pick(i, 10) / 10) * 0.9} fill="#fff" opacity={0.25 + (pick(i * 3, 10) / 10) * 0.55} />)}
      <path d={`M${cx + (RT + GEO) * k * Math.cos(0.4)} ${cy - (RT + GEO) * k * Math.sin(0.4)}A${(RT + GEO) * k} ${(RT + GEO) * k} 0 0 1 ${cx + (RT + GEO) * k * Math.cos(0.4)} ${cy + (RT + GEO) * k * Math.sin(0.4)}`} fill="none" stroke={geo ? TONE.prop : "#4b5665"} strokeOpacity={0.6} strokeDasharray="3 7" />
      <circle cx={cx} cy={cy} r={r + LEO * k} fill="none" stroke={geo ? "#7d8590" : TONE.prop} strokeWidth={geo ? 0.8 : 1.4} opacity={geo ? 0.6 : 1} />
      <Globe map={map} x={cx} y={cy} r={r} />
      {geo ? <><path d={`M${it[0]} ${it[1]}L${S[0]} ${S[1]}L${ke[0]} ${ke[1]}`} stroke={TONE.prop} strokeWidth={2.2} fill="none" /><Flow points={[it, S, ke]} n={2} s={6} color="#fff" /><circle cx={ke[0]} cy={ke[1]} r={4} fill={TONE.prop} stroke="#0b0f16" /></> : <><path d={`M${it[0]} ${it[1]}L${low[0]} ${low[1]}`} stroke={TONE.prop} strokeWidth={3} /><circle cx={low[0]} cy={low[1]} r={n ? 4 : 5} fill="#fff" stroke={TONE.prop} strokeWidth={2} /><Label x={low[0] + 12} y={low[1] - 8} anchor="start" bold color="#d1fae5">{n ? "550 km" : "550 km: quasi a terra"}</Label></>}
      <circle cx={it[0]} cy={it[1]} r={n ? 3 : 4} fill={C.client} stroke="#0b0f16" />
      <g opacity={geo ? 1 : 0.45}><Sat x={S[0]} y={S[1]} s={n ? 0.7 : 1} /><Label x={S[0]} y={S[1] - (n ? 20 : 26)} bold={geo} color={geo ? "#d1fae5" : "#8b949e"}>35.786 km</Label></g>
      {geo && <><Label x={it[0] - (n ? -2 : 0)} y={it[1] - 12} color="#c9d1d9" anchor={n ? "start" : "middle"}>Italia</Label><Label x={ke[0] + 8} y={ke[1] + 20} color="#c9d1d9" anchor="start">Kenya</Label></>}
    </>
  );
}
const KEYS = ["proc", "queue", "trans", "prop"];
function Bill() {
  const [id, setId] = useState("campus"), b = bill(id), top = KEYS.reduce((a, k) => (b[k] > b[a] ? k : a), "proc");
  return (
    <>
      <Toggle label="Il collegamento fra A e B" value={id} onChange={setId} options={Object.entries(LINKS).map(([k, l]) => [k, l.name, l.sub])} />
      <Scene h={(w) => (w < 620 ? (id === "mare" ? Math.round((w + 28) * 0.415) : 240) : 318)} label={LINKS[id].name}>{(w, _, H) => <Where id={id} w={w} H={H} />}</Scene>
      <div className="conto">{KEYS.map((k) => (
        <div key={k} data-top={k === top || undefined}><span><i style={{ background: TONE[k] }} />{NAME[k]}</span><em><i style={{ width: b[k] ? `max(1.5px, ${(100 * b[k]) / b.total}%)` : 0, background: TONE[k] }} /></em><b>{b[k] ? time(b[k]) : "0"}</b><small>{b[k] ? slow(b[k]) : "strada libera"}</small></div>
      ))}</div>
      <p className="hint">Le durate a parole sono gli stessi tempi, se <strong>un microsecondo durasse un secondo</strong>. In tutto {time(b.total)}, che diventano {slow(b.total)}.</p>
    </>
  );
}

const wrap = (S) => () => <><Defs1 /><S /></>;
export const scenes = { casello: wrap(Highway), lungo: wrap(Long), bilancio: wrap(Bill) };
export const checks = [
  { name: "libro, p. 4: la carovana, 2 + 60 = 62 minuti", got: () => { const c = caravan({}); return [c.serve, c.travel, c.total].map((x) => Math.round(x * 1000) / 1000); }, want: [2, 60, 62] },
  { name: "libro, p. 4: 1.000 km/h e un'auto al minuto, 6 e 10 minuti", got: () => { const c = caravan({ speed: 1000, service: 1 }); return [c.travel, c.serve, c.total]; }, want: [6, 10, 16] },
  { name: "quando arriva la prima auto, tre sono ancora al casello A", got: () => caravan({ speed: 1000, service: 1 }).behind, want: 3 },
  { name: "1.500 byte a 10 Mbps: 240 km di fibra", got: () => Math.round(long(PKT, 10e6)), want: 240 },
  { name: "a 2 Mbps il pacchetto è più lungo della strada: 1.200 km contro 520", got: () => [Math.round(long(PKT, 2e6)), ROAD], want: [1200, 520] },
  { name: "libro, p. 4: nel campus un paio di microsecondi", got: () => Math.round(bill("campus").prop * 1e6), want: 2 },
  { name: "libro, p. 4: satellite geostazionario, centinaia di ms", got: () => Math.round(bill("geo").prop * 1000), want: 239 },
  { name: "libro, p. 5: modem, centinaia di ms di trasmissione", got: () => Math.round(bill("modem").trans * 1000), want: 214 },
  { name: "Milano–Virginia da 1 a 10 Gbps: da 37,427 a 37,416 ms", got: () => [1e9, 10e9].map((r) => Math.round((prop(SEA) + trans(PKT, r)) * 1e6)), want: [37427, 37416] },
];
export const style = `
.tut .conto{display:grid;gap:2px;margin:16px 0 0}.tut .conto>div{display:grid;grid-template-columns:126px minmax(60px,1fr) 74px 190px;gap:14px;align-items:center;min-height:34px;padding:0 10px;border-radius:7px;font-size:14.5px;color:var(--dim)}
.tut .conto>div[data-top]{background:#151d28;color:var(--text)}.tut .conto span{display:flex;align-items:center;gap:8px}.tut .conto span>i{flex:none;width:10px;height:10px;border-radius:3px}.tut .conto em{display:block;height:14px;border-radius:3px;background:#1b222b;overflow:hidden}.tut .conto em>i{display:block;height:100%}.tut .conto b{color:var(--text);text-align:right;white-space:nowrap}.tut .conto small{font-size:14px;line-height:1.3}
@media(max-width:700px){.tut .conto>div{grid-template-columns:108px minmax(0,1fr) 62px;gap:2px 10px;padding:6px 8px}.tut .conto small{grid-column:2/4;text-align:right}}
`;

const P1 = "1.4.1 Quattro ritardi", STAR = "https://starlink.com/updates/network-update", AOL = "https://fortune.com/2025/08/12/aol-shuts-down-dial-up-internet-service/";
export const lessons = [
  {
    id: "1.4.1c", n: "1.4.1", part: P1, title: "Il casello e l'autostrada", subtitle: "Perché trasmissione e propagazione non sono la stessa cosa", pages: "3–4",
    open: `Trasmissione e propagazione si somigliano nel nome, e il libro avverte che chi comincia le confonde. Per separarle una volta per tutte esce dalla rete e va in autostrada. È notte, non c'è nessuno. Dieci auto viaggiano in **carovana**, e ogni 100 km trovano un casello. L'auto è un bit, la carovana è il pacchetto, il casello è il router. Dove si perde tempo: **al casello o per strada?**`,
    blocks: [
      { type: "text", ref: "1.4.1+6", title: "Due domande diverse", body: `| | Trasmissione | Propagazione |
| La domanda | Quanto ci mette il router a spingere fuori il pacchetto? | Quanto ci mette un bit ad arrivare al router successivo? |
| Dipende da | lunghezza del pacchetto, velocità della porta | distanza, velocità del mezzo |
| Non c'entra | la distanza | la lunghezza del pacchetto, la velocità della porta |` },
      { type: "text", title: "Le regole della carovana", body: `Le auto vanno a 100 km/h, e ci arrivano appena passata la sbarra. Il casello ne serve una ogni 12 secondi. Quando la prima raggiunge il casello successivo si ferma all'ingresso e **aspetta le altre nove**, perché si riparte solo tutti insieme. È lo store-and-forward, con le ruote.` },
      { type: "scene", id: "casello", fig: "1.17", title: "Dieci auto, due caselli", intro: "Premi Avvia. Il film rallenta ai caselli e corre per strada, altrimenti ci vorrebbe un'ora.", caption: "Le auto sono disegnate molto più grandi della strada: in 100 km una carovana vera non si vedrebbe." },
      { type: "text", title: "Sessantadue minuti", body: `Dieci auto, cinque al minuto: il casello si prende **2 minuti**. È il ritardo di trasmissione. Cento chilometri a 100 all'ora: **un'ora**. È il ritardo di propagazione. Da quando la carovana è tutta davanti al primo casello a quando è tutta davanti al secondo passano **62 minuti**.` },
      { type: "text", title: "Auto velocissime, casellante lento", body: `Il secondo esempio del libro è strano apposta: auto da 1.000 km/h, e un casello che ne serve una al minuto. Adesso la strada costa 6 minuti e il casello 10. Quando la prima auto arriva al casello B, al settimo minuto, **tre sono ancora ferme al casello A**. La carovana è in due posti insieme.

Con i pacchetti succede davvero. I primi bit possono essere già arrivati a B mentre molti altri aspettano ancora di uscire da A.` },
      { type: "scene", id: "lungo", title: "Quanto è lungo un pacchetto", intro: "La stessa cosa in una fibra, da Torino a Trieste. Cambia la velocità della porta.", caption: "Un pacchetto da 1.500 byte su 520 km di fibra, quanti ne fa l'autostrada A4. Il percorso è indicativo. Sotto i due chilometri circa, il pacchetto è disegnato più lungo del vero." },
      { type: "text", title: "Che cosa cambia, e che cosa no", body: `Una porta lenta allunga il pacchetto, una veloce lo accorcia. Il tempo di viaggio invece resta fermo: 2,6 millisecondi con qualunque porta. Se la strada è lunga, da un certo punto in poi comprare una porta più veloce non si sente più.` },
      { type: "check", id: "c-banda", q: "Fra Milano e la Virginia ci sono 37 ms di fibra. Passi da una porta da 1 Gbps a una da 10. Di quanto scende il ritardo di un pacchetto da 1.500 byte?", answer: 1, options: [
        ["Diventa un decimo", "Diventa un decimo la **trasmissione**, che però era di 12 microsecondi. Il viaggio resta di 37 millisecondi."],
        ["Quasi di niente", "Da 37,427 a 37,416 ms. La trasmissione è crollata, e non se ne accorge nessuno."],
        ["Si dimezza: metà è trasmissione, metà è viaggio", "Le due parti non si somigliano per niente: 12 microsecondi contro 37.000."]] },
      { type: "rule", body: "La porta decide quanto in fretta i bit partono. La distanza decide quando arrivano." },
    ],
    recap: ["Il casello è la trasmissione, la strada è la propagazione. I due tempi si sommano.", "Una porta più veloce accorcia solo il primo, un server più vicino solo il secondo.", "Su una porta lenta i primi bit arrivano mentre gli ultimi non sono ancora partiti."],
    words: [["Carovana", "Nell'esempio del libro, dieci auto che viaggiano insieme: sono i bit di un pacchetto."]],
  },
  {
    id: "1.4.1d", n: "1.4.1", part: P1, title: "Quale delle quattro comanda", subtitle: "Il conto di un nodo, su collegamenti veri", pages: "4–5",
    open: `Adesso le quattro attese hanno un nome, e il ritardo di un nodo è la loro somma. Ma la somma da sola dice poco. Su un collegamento tre addendi su quattro sono così piccoli che non si vedono, e il quarto fa tutto. Su un altro collegamento comanda uno diverso. **Sapere chi comanda** evita di passare un mese a migliorare quello che non conta.`,
    blocks: [
      { type: "text", ref: "1.4.1+6", title: "La somma", body: `Il libro la scrive così, con la *d* di *delay*:

\`d_nodal = d_proc + d_queue + d_trans + d_prop\`

Il ritardo totale del nodo è elaborazione, più coda, più trasmissione, più propagazione. Nella figura la strada è libera, quindi la coda vale zero: alla coda pensiamo fra poco.` },
      { type: "scene", id: "bilancio", title: "Cinque collegamenti, cinque conti", intro: "Scegli un collegamento. Ogni barra dice quanta parte del totale si prende quel ritardo.", caption: "Sempre un pacchetto da 1.500 byte. La Terra e le due orbite hanno le proporzioni vere." },
      { type: "text", title: "Chi comanda, e dove", body: `• **Propagazione.** Fra due router dello stesso campus sono un paio di microsecondi, e si può dimenticare. Passando da un satellite geostazionario sono centinaia di millisecondi, e il resto sparisce.
• **Trasmissione.** Da 10 Mbps in su, per esempio in una rete locale, di solito è trascurabile. Su un vecchio modem telefonico un pacchetto grande si prende centinaia di millisecondi.
• **Elaborazione.** È trascurabile quasi sempre. Ma ha un effetto nascosto.` },
      { type: "text", title: "Piccola, ma mette il tetto", body: `Se un router impiega un microsecondo a leggere un'intestazione, e le legge una alla volta, in un secondo non può passarne più di **un milione**. Qualunque cosa promettano le sue porte. L'elaborazione pesa poco sul ritardo di un pacchetto, ma decide il **throughput massimo** del router, cioè quanti pacchetti riesce a inoltrare al secondo.` },
      { type: "check", id: "c-comanda", q: "Un'app a Milano interroga un database in Virginia. Domanda e risposta sono da 2 KB, le porte da 1 Gbps. Vuoi dimezzare l'attesa. Da dove cominci?", answer: 2, options: [
        ["Da porte più veloci", "Duemila byte escono in 16 microsecondi. Il viaggio di andata e ritorno ne dura 75.000."],
        ["Dal comprimere le risposte", "Comprimere accorcia la trasmissione, che qui è già invisibile."],
        ["Dall'avvicinare app e database", "Quasi tutta l'attesa è propagazione. Si accorcia solo accorciando la strada."]] },
      { type: "today", body: `Nel 2020 «satellite» voleva dire quasi sempre geostazionario. Adesso ce ne sono migliaia in orbita bassa: Starlink vola intorno ai 500 km, e [dichiara](${STAR}) una latenza mediana di 25,7 ms nelle ore di punta negli Stati Uniti. Il modem telefonico invece sta uscendo di scena: AOL, che lo aveva portato nelle case americane, [ha chiuso il servizio](${AOL}) il 30 settembre 2025.` },
      { type: "work", body: "Nel pannello Network del browser, *Waiting for server response* è soprattutto propagazione, andata e ritorno, più il lavoro del server. *Content Download* è trasmissione. Se comanda la prima, comprimere i file serve a poco: avvicina il server, oppure fai meno viaggi." },
    ],
    recap: ["Il ritardo del nodo è la somma dei quattro, ma di solito uno solo conta.", "Lontano comanda la propagazione, su una porta lenta la trasmissione.", "L'elaborazione costa pochissimo a ogni pacchetto, e intanto fissa quanti ne passano al secondo."],
    words: [["d_nodal", "Il ritardo totale di un nodo: elaborazione, coda, trasmissione, propagazione."], ["Satellite geostazionario", "Un satellite fermo sopra un punto dell'equatore, a 35.786 km di quota."]],
  },
];
