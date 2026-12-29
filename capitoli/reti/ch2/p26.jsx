// Sezione 2.6, p. 51-60 del PDF
import { useState } from "react";
import { C, Hint, Slider, Stats, Stepper, Story, Tick, Toggle, Trace, clamp, lerp, num, useStepper } from "base";
import { Building, Cable, DataCenter, Drawers, FileCard, Flow, Glow, Label, Laptop, Letter, MapView, Phone, Photo, Pin, Rack, Scene, Tower, Trips, WebPage, along, distance } from "kit";
import { MAPS } from "./maps.js";
import { arcs } from "./world.js";

const P6 = "2.6 Streaming video e CDN", W = MAPS.world, E = MAPS.europe, I = MAPS.italy;

// ---- models -----------------------------------------------------------------------
export const gigabytes = (mbps, minutes) => (mbps * 1e6 * minutes * 60) / 8 / 1e9;
export const RAW = (1920 * 1080 * 24 * 30) / 1e6;                            // Mbps di un video Full HD non compresso, 30 immagini al secondo
// Plain HTTP streaming: a tank of seconds of video, filled by the network and emptied by the player
export function tank({ net, rate = 3, start = 4, secs = 60, dt = 0.1 }) {
  const out = [];
  let level = 0, playing = false, seen = 0, frozen = 0, began = null;
  for (let k = 0; k <= Math.round(secs / dt); k++) {
    if (k % Math.round(1 / dt) === 0) out.push({ level, playing, seen, frozen });
    if (!playing && level >= start) { playing = true; began ??= k * dt; }
    level += (net / rate) * dt;
    if (playing) { level -= dt; seen += dt; if (level <= 1e-9) { level = 0; playing = false; } } else if (began !== null) frozen += dt;
  }
  return { out, began, frozen, seen };
}
export const RATES = [0.3, 1, 3], CHUNK = 4;
const FAST = 5, TUNNEL = [40, 80];                                          // Mbps, secondi
export function stream({ adaptive, tunnel = 1, chunks = 30, reserve = 16 }) {
  const speed = (t) => (t >= TUNNEL[0] && t < TUNNEL[1] ? tunnel : FAST), out = [];
  let t = 0, buffer = 0, seen = FAST, stalled = 0;
  for (let k = 0; k < chunks; k++) {
    const wait = Math.max(0, buffer - (reserve - CHUNK));
    t += wait; buffer -= wait;
    let q = 2;
    if (adaptive) { q = RATES.reduce((best, r, i) => (r <= seen * 0.8 ? i : best), 0); if (buffer < 2 * CHUNK && q) q--; }
    const start = t;
    let mbit = RATES[q] * CHUNK;
    while (mbit > 1e-9) { const edge = t < TUNNEL[0] ? TUNNEL[0] : t < TUNNEL[1] ? TUNNEL[1] : Infinity, dt = Math.min(mbit / speed(t), edge - t); mbit -= dt * speed(t); t += dt; }
    const took = t - start, stop = k ? Math.max(0, took - buffer) : 0;
    stalled += stop;
    buffer = Math.max(0, buffer - took) + CHUNK;
    seen = (RATES[q] * CHUNK) / took;
    out.push({ k, q, rate: RATES[q], start, end: t, took, stop, buffer, stalled });
  }
  return { out, stalled, end: t };
}
// How many times the same video leaves the origin
export const VIEWERS = ["milano", "londra", "madrid", "lagos", "johannesburg", "mumbai", "tokyo", "sydney", "sanpaolo"];
export const departures = ({ cdn, each }) => (cdn ? VIEWERS.length : VIEWERS.length * each);
// Every Italian city goes to the closest cluster
export const ITALY = Object.keys(I.at);
export function placement(deep) {
  const sites = deep ? ITALY : ["milano", "roma"], links = ITALY.map((c) => sites.map((s) => [c, s, distance(I.lonlat[c], I.lonlat[s])]).sort((a, b) => a[2] - b[2])[0]);
  return { sites, links, mean: links.reduce((a, l) => a + l[2], 0) / links.length, max: Math.max(...links.map((l) => l[2])) };
}
// A cluster with room for four videos. When it is full it drops the one asked for least, the oldest among equals
export const FILMS = ["Montagna", "Tramonto", "Lavanda", "Bosco", "Fenicotteri", "Laguna"];
export function pull(asked, room = 4) {
  let slots = [], hit = false, out = null;
  const times = {};
  for (const f of asked) {
    times[f] = (times[f] || 0) + 1; hit = slots.includes(f); out = null;
    if (hit) continue;
    if (slots.length >= room) { out = slots.reduce((a, b) => (times[b] < times[a] ? b : a)); slots = slots.filter((x) => x !== out); }
    slots = [...slots, f];
  }
  return { slots, times, hit, out };
}
// Which cluster the CDN picks, and how far it really is from the user. It only sees the local DNS server.
export const CLUSTERS = ["milano", "francoforte", "londra", "madrid", "atene"];
export function choose({ user, ldns, measure, busy }) {
  const km = (a, b) => distance(E.lonlat[a], E.lonlat[b]), delay = (from, c) => (2 * km(from, c) * 1.5) / 200 + 2 + (busy && c === "milano" ? 60 : 0);
  const pick = [...CLUSTERS].sort((a, b) => (measure ? delay(ldns, a) - delay(ldns, b) : km(ldns, a) - km(ldns, b)))[0];
  return { pick, ms: delay(user, pick), best: Math.min(...CLUSTERS.map((c) => delay(user, c))) };
}
// One day at one cluster, with 100 new titles. Copies made in each hour, watching or not
const HOURS = [6, 3, 2, 1, 1, 1, 2, 4, 6, 7, 8, 9, 11, 11, 10, 10, 12, 16, 22, 30, 38, 40, 30, 16];
export function day({ push, titles = 100 }) {
  const sum = Array.from({ length: titles }, (_, i) => 1 / (i + 1)).reduce((a, b) => a + b), p = Array.from({ length: titles }, (_, i) => 1 / (i + 1) / sum);
  let before = 0;
  const copies = HOURS.map((r, h) => { if (push) return h >= 2 && h < 6 ? titles / 4 : 0; const x = p.reduce((a, q) => a + (1 - q) ** before - (1 - q) ** (before + r), 0); before += r; return x; });
  return { copies, watched: HOURS, total: copies.reduce((a, b) => a + b), peak: copies.slice(18, 23).reduce((a, b) => a + b) };
}

// ---- 2.6.1 ---------------------------------------------------------------------------
const QUALITY = [[0.1, "100 kbps", 9], [0.3, "300 kbps", 15], [1, "1 Mbps", 26], [2, "2 Mbps", 40], [3, "3 Mbps", 56], [4, "4 Mbps", 0], [10, "10 Mbps", 0]];
function Bitrate() {
  const [k, setK] = useState(3), [min, setMin] = useState(67), [net, setNet] = useState(5), [mbps, show, blocks] = QUALITY[k], gb = gigabytes(mbps, min), ok = net >= mbps;
  return (
    <>
      <Slider label="Bitrate del video" min={0} max={6} value={k} show={show} onChange={setK} />
      <Slider label="Durata" min={1} max={180} value={min} show={`${min} min`} onChange={setMin} />
      <Slider label="Throughput della tua rete" min={0.5} max={12} step={0.5} value={net} show={`${num(net, 1)} Mbps`} onChange={setNet} />
      <Scene h={(w, n) => (n ? 162 : 190)} label={`Una sequenza di immagini a ${show}`}>
        {(w, n) => { const m = n ? 3 : 6, fw = (w - 24) / m, h = n ? 96 : 118, t = 26; return <><rect x={0} y={t - 18} width={w} height={h + 36} fill="#05070a" />{Array.from({ length: Math.ceil(w / 16) }, (_, i) => <g key={i}><rect x={4 + i * 16} y={t - 13} width={9} height={7} rx={1.5} fill="#2a313b" /><rect x={4 + i * 16} y={t + h + 6} width={9} height={7} rx={1.5} fill="#2a313b" /></g>)}{Array.from({ length: m }, (_, i) => <Photo key={i} x={12 + i * fw + 3} y={t} w={fw - 6} h={h} seed={1} sun={0.14 + (0.72 * i) / (m - 1)} blocks={blocks} />)}<Label x={w / 2} y={t + h + 34 - (n ? 2 : 0)} color="#8b949e">{n ? "30 immagini al secondo" : "le immagini scorrono, 24 o 30 al secondo"}</Label></>; }}
      </Scene>
      <Stats items={[[gb >= 1 ? `${num(gb, 1)} GB` : `${num(gb * 1000)} MB`, `da spedire per ${min} minuti`], [`${num(RAW / mbps)} a 1`, "la compressione, rispetto al Full HD grezzo"], [ok ? "sì" : "no", ok ? "si vede senza interruzioni" : `1 s di video impiega ${num(mbps / net, 1)} s ad arrivare`, ok ? C.ok : C.bad]]} />
      <Hint>Non compresso, un video in Full HD a 30 immagini al secondo chiederebbe circa {num(RAW / 1000, 1)} Gbps. I quadretti danno un'idea della perdita di qualità: i codec veri la nascondono molto meglio.</Hint>
    </>
  );
}

// ---- 2.6.2 -----------------------------------------------------------------------------
function Tank() {
  const [net, setNet] = useState(4), r = tank({ net }), s = useStepper(60, { ms: 170, from: 20 }), now = r.out[Math.min(60, Math.floor(s.t))], next = r.out[Math.min(60, Math.floor(s.t) + 1)], f = s.t % 1, level = lerp(now.level, next.level, f), max = 24, stall = !now.playing && now.seen > 0;
  return (
    <>
      <Slider label="Throughput della rete" min={1} max={6} step={0.5} value={net} show={`${num(net, 1)} Mbps`} onChange={setNet} />
      <Scene h={(w, n) => (n ? 300 : 280)} label={`${num(level, 1)} secondi di video nel buffer`}>
        {(w, n) => {
          const T = [n ? w * 0.34 : w * 0.37, 58], tw = n ? w * 0.3 : 230, th = n ? 176 : 176, fill = clamp(level / max) * th, bottom = T[1] + th, thr = bottom - (4 / max) * th, R = [n ? 34 : 88, bottom + 24], L = [w - (n ? 62 : 130), bottom + 24], on = now.playing;
          return (
            <>
              <Cable points={[[R[0], R[1] - (n ? 90 : 130)], [R[0], T[1] + 14], [T[0] + 16, T[1] + 14]]} w={5 + net * 2} color={C.client} /><Flow points={[[R[0], R[1] - (n ? 90 : 130)], [R[0], T[1] + 14], [T[0] + 16, T[1] + 14]]} n={Math.round(net)} s={1.6} color="#fff" /><Rack x={R[0]} y={R[1]} h={n ? 96 : 140} />
              <rect x={T[0]} y={bottom - fill} width={tw} height={fill} fill={C.client} opacity={0.75} />{Array.from({ length: Math.floor(level / 2) }, (_, i) => <Photo key={i} x={T[0] + 6 + (i % (n ? 2 : 4)) * (n ? (tw - 8) / 2 : 56)} y={bottom - 30 - Math.floor(i / (n ? 2 : 4)) * 29} w={n ? (tw - 8) / 2 - 5 : 50} h={25} seed={1} sun={((i * 0.17) % 1) * 0.8 + 0.1} />)}
              <path d={`M${T[0]} ${T[1] - 6}V${bottom}H${T[0] + tw}V${T[1] - 6}`} fill="none" stroke="#aab4c1" strokeWidth={5} strokeLinejoin="round" /><line x1={T[0] - 4} x2={T[0] + tw + 4} y1={thr} y2={thr} stroke={C.cache} strokeWidth={2} strokeDasharray="6 5" /><Label x={T[0] + tw / 2} y={24} bold color="#e6edf3">Buffer</Label><Label x={T[0] + tw / 2} y={42} color="#8b949e">{num(level, 1)} s di scorta</Label>
              <Cable points={[[T[0] + tw, bottom - 14], [L[0] - (n ? 34 : 70), bottom - 14]]} w={11} color={on ? C.client : "#4b5665"} />{on && <Flow points={[[T[0] + tw, bottom - 14], [L[0] - (n ? 34 : 70), bottom - 14]]} n={3} s={1.6} color="#fff" />}
              <Laptop x={L[0]} y={L[1]} w={n ? 112 : 196}>{(a, b) => <><Photo x={0} y={0} w={a} h={b} seed={1} sun={0.12 + 0.76 * ((now.seen % 30) / 30)} />{!on && <><rect width={a} height={b} fill="#000b" /><path d={`M${a / 2 - 11} ${b / 2 - 13}v26M${a / 2 + 9} ${b / 2 - 13}v26`} stroke="#fff" strokeWidth={7} /></>}</>}</Laptop>
              {!n && <Label x={T[0] + tw + 10} y={thr + 5} anchor="start" color="#fcd9a0">si parte da qui</Label>}<Label x={L[0]} y={n ? 78 : 66} bold color={on ? "#a7f3d0" : stall ? "#fca5a5" : "#fcd9a0"}>{on ? "in riproduzione" : stall ? "fermo" : "si prepara"}</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${Math.floor(s.t)} s`, "da quando hai premuto play"], [`${num(now.seen)} s`, "di video visti", C.ok], [`${num(now.frozen)} s`, "di blocco", C.bad]]} />
      <Hint>Il video è da 3 Mbps. Sotto i 3 Mbps la scorta si consuma più in fretta di quanto si riempia. Prova 2,5 e guarda che cosa succede dopo una ventina di secondi.</Hint>
    </>
  );
}

function Dash() {
  const [adaptive, setA] = useState(false), [tunnel, setT] = useState(1), r = stream({ adaptive, tunnel }), s = useStepper(r.out.length, { ms: 170 }), seen = r.out.slice(0, s.step), now = seen.at(-1), change = (f) => (v) => { f(v); s.restart(); }, frozen = now && now.stop > 0 && s.t < s.last;
  return (
    <>
      <Toggle value={adaptive} onChange={change(setA)} options={[[false, "Streaming HTTP", "un file solo, a 3 Mbps"], [true, "DASH", "0,3, 1 o 3 Mbps, pezzo per pezzo"]]} />
      <Slider label="Banda in galleria" min={0.5} max={3} step={0.5} value={tunnel} show={`${num(tunnel, 1)} Mbps`} onChange={setT} />
      <Scene h={(w, n) => (n ? 396 : 268)} label={`Video fermo per ${num(r.stalled, 1)} secondi in tutto`}>
        {(w, n) => {
          const cw = n ? w - 8 : w * 0.76, H = 150, B = 46, T = 136, x = (t) => 6 + (t * (cw - 12)) / T, y = (m) => 12 + H - (m * H) / 6, by = (sec) => H + 44 + B - (sec * B) / 16, P = n ? [w * 0.3, 392] : [w * 0.89, 250];
          let level = 0, at = 0;
          const area = [`M${x(0)} ${by(0)}`];
          for (const c of seen) { if (c.k) area.push(`L${x(c.end - c.stop)} ${by(Math.max(0, level - (c.end - c.stop - at)))}`, `L${x(c.end)} ${by(c.buffer - CHUNK)}`); area.push(`L${x(c.end)} ${by(c.buffer)}`); level = c.buffer; at = c.end; }
          area.push(`L${x(at)} ${by(0)}Z`);
          const tw = x(TUNNEL[1]) - x(TUNNEL[0]);
          return (
            <>
              <rect x={x(TUNNEL[0])} y={6} width={tw} height={H + B + 40} fill="#171c24" /><path d={`M${x(TUNNEL[0])} 34V20Q${x(60)} -6 ${x(TUNNEL[1])} 20V34`} fill="url(#k-wallSide)" stroke="#59636f" /><Label x={x(60)} y={24} bold color="#c9d1d9">galleria</Label>
              {seen.map((c) => <rect key={c.k} x={x(c.start)} y={y(c.rate)} width={Math.max(1.5, x(c.end) - x(c.start) - 1.5)} height={12 + H - y(c.rate)} rx={2} fill={C.server} opacity={[0.45, 0.7, 1][c.q]} />)}
              <path d={`M${x(0)} ${y(FAST)}H${x(TUNNEL[0])}V${y(tunnel)}H${x(TUNNEL[1])}V${y(FAST)}H${x(T)}`} fill="none" stroke={C.client} strokeWidth={2.4} /><Label x={x(1)} y={y(FAST) - 8} anchor="start" color="#9cc9ff">banda</Label><Label x={x(1)} y={H + 38} anchor="start" color="#8b949e">scorta nel buffer</Label>
              <path d={area.join("")} fill={C.ok} opacity={0.8} />{seen.filter((c) => c.stop > 0).map((c) => <rect key={c.k} x={x(c.end - c.stop)} y={H + 44} width={x(c.stop) - x(0)} height={B} fill={C.bad} />)}
              <line x1={x(at)} x2={x(at)} y1={10} y2={H + B + 46} stroke="#fff" opacity={0.6} />
              {!n && <Tower x={P[0] + 48} y={P[1]} h={150} />}{n && <Tower x={w * 0.72} y={P[1]} h={130} />}
              <Phone x={P[0] - (n ? 0 : 26)} y={P[1]} h={n ? 128 : 150}>{(a, b) => <><Photo x={0} y={b * 0.2} w={a} h={b * 0.4} seed={1} sun={0.1 + 0.8 * ((s.step % 12) / 12)} blocks={now ? [9, 18, 0][now.q] : 0} />{frozen && <><rect width={a} height={b} fill="#000b" /><path d={`M${a / 2 - 7} ${b * 0.33}v18M${a / 2 + 6} ${b * 0.33}v18`} stroke="#fff" strokeWidth={5} /></>}<text x={a / 2} y={b * 0.78} textAnchor="middle" fontSize={13} fontWeight={700} fill="#e6edf3">{now ? (now.rate < 1 ? "0,3" : now.rate) : "–"} Mbps</text></>}</Phone>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${num(now?.stalled ?? 0, 1)} s`, "video fermo", C.bad], [`${num(now?.buffer ?? 0)} s`, "di scorta", C.ok], [now ? `${num(now.rate, now.rate < 1 ? 1 : 0)} Mbps` : "–", "versione dell'ultimo pezzo", C.server]]} />
      <Trace>{now ? (adaptive ? `GET /film/${num(now.rate * 1000).replace(".", "")}k.mp4\nRange: bytes=…      (pezzo ${now.k + 1}, 4 secondi)\n\n${num(now.rate * CHUNK, 1)} Mbit in ${num(now.took, 1)} s: sto ricevendo ${num((now.rate * CHUNK) / now.took, 1)} Mbps` : `GET /film/3000k.mp4\n\nla qualità è decisa una volta per tutte`) : adaptive ? "GET /film/manifest.mpd" : "GET /film/3000k.mp4"}</Trace>
      <Hint>Ogni barra viola è un pezzo di 4 secondi: più è alta, migliore è la qualità; più è larga, più ci ha messo ad arrivare. In rosso i momenti in cui il video si ferma.</Hint>
    </>
  );
}

// ---- 2.6.3 ----------------------------------------------------------------------------------
function OneCopy() {
  const [cdn, setCdn] = useState(false), [each, setEach] = useState(200), out = departures({ cdn, each });
  return (
    <>
      <Toggle value={cdn} onChange={setCdn} options={[[false, "Un data center solo", "in Virginia"], [true, "Una CDN", "una copia in ogni zona"]]} />
      <Slider label="Spettatori per città" min={10} max={1000} step={10} value={each} show={num(each)} onChange={setEach} />
      <MapView map={W} areas={{ Virginia: C.server, Italy: C.client }} label={cdn ? "Un cluster vicino a ogni gruppo di spettatori" : "Tutti gli spettatori collegati alla Virginia"}>
        {(at, go, w, n) => {
          const o = at("ashburn"), th = clamp(1.6 + each / 90, 1.6, n ? 5 : 11);
          return (
            <>
              {VIEWERS.flatMap((v) => arcs(at, "ashburn", v).map(({ p, bend }, i) => <g key={v + i}>{cdn ? <path d={`M${p[0].join(" ")}Q${(p[0][0] + p[1][0]) / 2 + bend * (p[1][1] - p[0][1])} ${(p[0][1] + p[1][1]) / 2 - bend * (p[1][0] - p[0][0])} ${p[1].join(" ")}`} fill="none" stroke={C.cache} strokeWidth={1.4} strokeDasharray="4 5" opacity={0.75} /> : <><Cable points={p} bend={bend} w={th * 0.7} color={C.bad} opacity={0.85} /><Flow points={p} bend={bend} n={2} s={3.4} color="#fff" r={n ? 1.5 : 2.4} /></>}</g>))}
              {VIEWERS.map((v) => { const p = at(v); return <g key={v}>{cdn && <Rack x={p[0]} y={p[1] + 4} h={n ? 22 : 44} color={C.cache} />}{[0, 1, 2, 3, 4].map((i) => { const a = (i * 72 * Math.PI) / 180, d = n ? 9 : 22; return <g key={i}>{cdn && <line x1={p[0]} y1={p[1] - 6} x2={p[0] + Math.cos(a) * d} y2={p[1] - 6 + Math.sin(a) * d * 0.8} stroke={C.ok} strokeWidth={1.4} />}<circle cx={p[0] + Math.cos(a) * d * (cdn ? 1 : 0.5)} cy={p[1] - (cdn ? 6 : 0) + Math.sin(a) * d * (cdn ? 0.8 : 0.4)} r={n ? 1.8 : 3.2} fill={C.client} /></g>; })}</g>; })}
              <Rack x={o[0]} y={o[1] + 6} h={n ? 36 : 72} />{!n && <Label x={o[0] - 26} y={o[1] - 26} anchor="end" bold color="#cbb8ff">Virginia</Label>}
            </>
          );
        }}
      </MapView>
      <Stats items={[[num(out), "volte in cui lo stesso video lascia la Virginia", cdn ? C.cache : C.bad], [cdn ? "solo quella zona" : "tutto il mondo", "chi resta senza, se si guasta una sede"]]} />
      <Hint>{cdn ? "Una copia per zona attraversa l'oceano una volta sola. Aumenta gli spettatori: il numero non cambia." : "Lo spessore è il traffico: gli stessi byte, ripetuti per ogni persona che guarda."}</Hint>
    </>
  );
}

const NAMES_IT = { milano: "Milano", torino: "Torino", bolzano: "Bolzano", venezia: "Venezia", genova: "Genova", bologna: "Bologna", firenze: "Firenze", roma: "Roma", napoli: "Napoli", bari: "Bari", palermo: "Palermo", cagliari: "Cagliari" };
function Where() {
  const [deep, setDeep] = useState(true), r = placement(deep);
  return (
    <>
      <Toggle value={deep} onChange={setDeep} options={[[true, "Enter deep", "dentro i provider"], [false, "Bring home", "nei punti di interscambio"]]} />
      <div className="italy">
        <MapView map={I} areas={{ Italy: C.client }} label={`${r.sites.length} sedi in Italia`}>
          {(at, go, w, n) => (
            <>
              {r.links.map(([c, s2]) => c !== s2 && <g key={c}><Cable points={[at(c), at(s2)]} w={2.6} color={C.client} /><Flow points={[at(s2), at(c)]} n={1} s={2.2} color="#fff" r={2} /></g>)}
              {ITALY.map((c) => { const p = at(c), site = r.sites.includes(c), left = ["torino", "genova", "firenze", "cagliari", "roma", "napoli"].includes(c); return <g key={c}>{site ? (deep ? <Rack x={p[0]} y={p[1] + 6} h={n ? 30 : 42} color={C.cache} /> : [-1, 0, 1].map((k) => <Rack key={k} x={p[0] + k * (n ? 15 : 22)} y={p[1] + 8} h={n ? 38 : 58} color={C.cache} seed={k + 3} />)) : <Pin p={p} r={3.4} />}<Label x={p[0] + (left ? -1 : 1) * (site ? (deep ? (n ? 13 : 18) : n ? 28 : 40) : 9)} y={p[1] + (site ? (deep ? -6 : -12) : 5)} anchor={left ? "end" : "start"} color="#e6edf3">{NAMES_IT[c]}</Label></g>; })}
            </>
          )}
        </MapView>
        <div><Stats items={[[r.sites.length, "sedi da gestire", C.cache], [deep ? "in città" : `${num(r.mean)} km`, "distanza media"], [deep ? "in città" : `${num(r.max)} km`, "distanza massima"]]} /><Hint>{deep ? "Un rack nella rete dei provider di ogni città. Gli utenti sono a due passi, ma le sedi da tenere in ordine sono tante: qui dodici, nel mondo migliaia." : "Tutto in due edifici, a Milano e a Roma, dove si incontrano le reti dei provider italiani (MIX e Namex). Più semplice, ma chi sta a Cagliari o Palermo è lontano."}</Hint></div>
      </div>
    </>
  );
}

function Pull() {
  const [asked, setAsked] = useState([]), r = pull(asked), last = asked.at(-1), s = useStepper(2, { ms: 700 }), ask = (f) => { setAsked([...asked, f]); s.restart(); }, moving = last && !r.hit && s.t < s.last;
  return (
    <>
      <div className="pick"><p className="label">A Milano qualcuno chiede il video…</p><div className="controls">{FILMS.map((f) => <button key={f} className="btn" onClick={() => ask(f)}>{f}{r.times[f] ? ` · ${r.times[f]}` : ""}</button>)}<button className="btn" disabled={!asked.length} onClick={() => setAsked([])}>Svuota</button></div></div>
      <Scene h={(w, n) => (n ? 330 : 236)} label={`Nel cluster: ${r.slots.join(", ") || "niente"}`}>
        {(w, n) => {
          const dw = n ? Math.min(280, w - 40) : 420, D = [n ? w / 2 : w * 0.4, n ? 316 : 206], O = [n ? w - 70 : w - 92, n ? 120 : 206], a = n ? [O[0], O[1] + 6] : [O[0] - 46, 130], b = n ? [D[0] + 60, D[1] - 172] : [D[0] + dw / 2 + 18, 130], p = along([a, b], clamp(s.t - 0.6)), slots = Array.from({ length: 4 }, (_, i) => { const f = r.slots[i]; return f && !(moving && f === last) ? { kind: "video", seed: FILMS.indexOf(f) + 1, lit: f === last } : null; });
          return (
            <>
              <Cable points={[a, b]} w={4} color={C.server} dash /><Rack x={O[0]} y={O[1]} h={n ? 96 : 150} /><Label x={O[0]} y={n ? 14 : 44} bold color="#cbb8ff">{n ? "Deposito" : "Deposito centrale"}</Label>
              <Drawers x={D[0]} y={D[1]} w={dw} cols={n ? 2 : 4} dh={n ? 66 : 104} slots={slots} /><Label x={D[0]} y={n ? D[1] - 180 : 52} bold color="#fcd9a0">Cluster di Milano, quattro posti</Label>
              {slots.map((x, i) => x && !n && <Label key={i} x={D[0] - dw / 2 - 7 + 6 + (i + 0.5) * ((dw - 12) / 4)} y={D[1] + 20} color="#c9d1d9">{r.slots[i]}</Label>)}
              {moving && s.t > 0.6 && <g><Glow x={p[0]} y={p[1]} r={34} color={C.server} /><FileCard x={p[0]} y={p[1] + 16} h={32} kind="video" seed={FILMS.indexOf(last) + 1} /></g>}
            </>
          );
        }}
      </Scene>
      <Hint>{!last ? "Il cluster è vuoto. Chiedi qualche video, e qualcuno più di una volta." : r.hit ? `«${last}» c'era già: parte da Milano.` : r.out ? `«${last}» non c'era: arriva dal deposito, e se ne tiene una copia. Per fare posto esce «${r.out}», il meno richiesto.` : `«${last}» non c'era: arriva dal deposito, e mentre lo trasmette il cluster ne salva una copia.`}</Hint>
    </>
  );
}

const TIERS = [["deep", "Nel tuo provider", "un rack, decine di server", C.ok], ["ixp", "In un IXP", "centinaia di server", C.cache], ["mega", "Mega data center", "circa 100.000 server", C.server]];
function Google() {
  const [q, setQ] = useState("video"), part = q === "video" ? { deep: "la pagina intorno", ixp: "il video", mega: "la pubblicità" } : { deep: "le parti fisse della pagina", mega: "i risultati, fatti per te" };
  return (
    <>
      <Toggle value={q} onChange={setQ} options={[["video", "Un video di YouTube"], ["search", "Una ricerca"]]} />
      <Scene h={(w, n) => (n ? 540 : 356)} label="Da dove arrivano i pezzi della pagina">
        {(w, n) => {
          const G = 306, L = n ? [w / 2, 178] : [112, G], pos = n ? { deep: [66, 380], ixp: [w - 74, 380], mega: [w / 2, 520] } : { deep: [w * 0.37, G], ixp: [w * 0.58, G], mega: [w * 0.84, G] }, color = Object.fromEntries(TIERS.map(([id, , , c]) => [id, c]));
          const rd = pos.deep[0] + (n ? 38 : 56), relay = q === "video" ? null : n ? [[pos.mega[0], pos.mega[1] - 100], [pos.mega[0], pos.deep[1] + 40], [rd, pos.deep[1] + 40], [rd, L[1] + 40], [L[0], L[1] + 40], [L[0], L[1] + 6]] : [[pos.mega[0], G], [pos.mega[0], G + 22], [rd, G + 22], [rd, 74], [L[0], 74], [L[0], G - 128]];
          const from = { deep: [pos.deep[0], pos.deep[1] - (n ? 98 : 150)], ixp: [pos.ixp[0], pos.ixp[1] - (n ? 98 : 150)], mega: [pos.mega[0], pos.mega[1] - (n ? 100 : 120)] }, top = n ? null : { deep: 112, ixp: 74, mega: 36 };
          return (
            <>
              {Object.keys(part).map((id) => { const p = n ? [from[id], [L[0] + (id === "deep" ? -78 : id === "ixp" ? 78 : 0), L[1] + 6]] : [[pos[id][0], from[id][1]], [pos[id][0], top[id]], [L[0] + { deep: 30, ixp: 0, mega: -30 }[id], top[id]], [L[0] + { deep: 30, ixp: 0, mega: -30 }[id], G - 128]], way = id === "mega" && relay ? relay : p; return <g key={id}><Cable points={way} w={5} color={color[id]} /><Flow points={way} n={way === relay ? 6 : 3} s={way === relay ? 5 : 3} color="#fff" />{!n && <Label x={(L[0] + (way === relay ? rd : pos[id][0])) / 2 + 20} y={(way === relay ? 74 : top[id]) - 8} color="#e6edf3">{part[id]}</Label>}</g>; })}
              {!n && <><Cable points={[[pos.deep[0], G + 22], [pos.mega[0], G + 22]]} w={7} color={C.server} />{["deep", "ixp", "mega"].map((id) => <line key={id} x1={pos[id][0]} x2={pos[id][0]} y1={G} y2={G + 20} stroke="#7d8590" strokeWidth={2} />)}<Label x={w * 0.71} y={G + 44} color="#cbb8ff">rete privata di Google</Label></>}
              <Laptop x={L[0]} y={L[1]} w={n ? 220 : 196}>{(a, b) => q === "video" ? <><rect width={a} height={b} fill="#0f0f12" /><Photo x={a * 0.05} y={b * 0.1} w={a * 0.6} h={b * 0.54} seed={1} /><rect x={a * 0.05} y={b * 0.1} width={a * 0.6} height={b * 0.54} fill="none" stroke={C.cache} strokeWidth={3} /><rect x={a * 0.7} y={b * 0.1} width={a * 0.25} height={b * 0.3} fill="#2a2340" stroke={C.server} strokeWidth={2.4} />{[0.72, 0.82].map((v, i) => <rect key={v} x={a * 0.05} y={b * v} width={a * (0.5 - i * 0.16)} height={b * 0.05} fill={C.ok} />)}{[0.48, 0.6, 0.72].map((v) => <rect key={v} x={a * 0.7} y={b * v} width={a * 0.25} height={b * 0.07} fill={C.ok} opacity={0.7} />)}</> : <><rect width={a} height={b} fill="#fbfcfd" /><rect x={a * 0.06} y={b * 0.08} width={a * 0.5} height={b * 0.12} rx={b * 0.06} fill="none" stroke={C.ok} strokeWidth={3} /><rect x={a * 0.7} y={b * 0.1} width={a * 0.22} height={b * 0.08} fill={C.ok} />{[0.3, 0.46, 0.62, 0.78].map((v) => <g key={v}><rect x={a * 0.06} y={b * v} width={a * 0.44} height={b * 0.05} fill={C.server} /><rect x={a * 0.06} y={b * (v + 0.07)} width={a * 0.7} height={b * 0.03} fill="#94a3b8" /></g>)}</>}</Laptop>
              <Building x={pos.deep[0]} y={pos.deep[1]} w={n ? 64 : 84} h={n ? 96 : 148} floors={n ? 4 : 5} cols={3} color={C.ok} /><Rack x={pos.deep[0] + (n ? 38 : 56)} y={pos.deep[1]} h={n ? 58 : 80} color={C.ok} />
              <g opacity={part.ixp ? 1 : 0.35}>{[-1, 0, 1].map((k) => <Rack key={k} x={pos.ixp[0] + k * (n ? 30 : 44)} y={pos.ixp[1]} h={n ? 78 : 112} color={C.cache} seed={k + 4} />)}</g>
              <DataCenter x={pos.mega[0]} y={pos.mega[1]} w={n ? 210 : 236} />
              {n && TIERS.map(([id, name, , c]) => <Label key={id} x={clamp(pos[id][0], 70, w - 70)} y={pos[id][1] + 17} bold color={c}>{id === "mega" ? name : name.replace("Nel tuo provider", "Provider")}</Label>)}
            </>
          );
        }}
      </Scene>
      <ul className="keys">{TIERS.map(([id, name, size, c]) => <li key={id} data-off={part[id] ? undefined : ""}><i style={{ background: c }} /><b>{name}</b>{size}<span>{part[id] ? `da qui ${/^(i|le) /.test(part[id]) ? "arrivano" : "arriva"} ${part[id]}` : "in questo caso non serve"}</span></li>)}</ul>
    </>
  );
}

// ---- 2.6.3: il DNS dirotta ---------------------------------------------------------------------------
const redirectTold = [
  "`cinema.example` produce film e affida i video a una CDN, `cdn.example`. Tu sei a Bolzano, e hai trovato un film che ti piace.",
  "Visiti la pagina del film sul sito di `cinema.example`. È una normale pagina web, servita dal loro server.",
  "Clicchi sul link del video: `http://video.cinema.example/K42`. Il tuo computer chiede al server DNS locale chi è `video.cinema.example`.",
  "Il server locale chiede al server DNS di `cinema.example`. Quello riconosce la parola *video* e, invece di un indirizzo, risponde con **un altro nome**: `a1105.cdn.example`.",
  "Il server locale ricomincia con il nome nuovo, e questa volta parla con il DNS **della CDN**. È qui che la CDN sceglie: guarda da dove arriva la domanda e risponde con l'indirizzo di un suo server a Milano.",
  "Il server DNS locale ti passa quell'indirizzo.",
  "Il tuo computer si collega direttamente al server di Milano e chiede il video. Del passaggio di mano non si è accorto.",
];
const Redirect = () => (
  <Story frames={redirectTold} ms={1500}>
    {(t, i) => (
      <Scene h={(w, n) => (n ? 470 : 380)} label="Sei passi: il DNS del sito passa la domanda al DNS della CDN">
        {(w, n) => {
          const K = n ? { me: [w * 0.16, 450], ldns: [w * 0.2, 262], web: [w * 0.5, 96], dns: [w * 0.86, 176], cdn: [w * 0.86, 318], srv: [w * 0.62, 452] } : { me: [w * 0.13, 352], ldns: [w * 0.33, 222], web: [w * 0.2, 118], dns: [w * 0.66, 118], cdn: [w * 0.82, 246], srv: [w * 0.56, 356] };
          const at = { me: [K.me[0] + (n ? 4 : 26), K.me[1] - (n ? 44 : 70)], me2: [K.me[0] + (n ? 36 : 66), K.me[1] - 26], ldns: [K.ldns[0] + (n ? 16 : 22), K.ldns[1] - 40], web: [K.web[0] - (n ? 10 : 0), K.web[1] - (n ? 6 : 4)], dns: [K.dns[0] - (n ? 20 : 26), K.dns[1] - 38], cdn: [K.cdn[0] - (n ? 20 : 26), K.cdn[1] - 38], srv: [K.srv[0] - (n ? 24 : 32), K.srv[1] - 40] };
          const m = [{ from: "me", to: "web", color: C.client }, { from: "me", to: "ldns", color: C.client }, { from: "ldns", to: "dns", color: C.cache }, { from: "dns", to: "ldns", color: C.server }, { from: "ldns", to: "cdn", color: C.cache }, { from: "cdn", to: "ldns", color: C.ok }, { from: "ldns", to: "me", color: C.cache }, { from: "me2", to: "srv", color: C.ok }], done = [0, 1, 2, 4, 6, 7, 8], k = i ? lerp(done[i - 1], done[i], clamp(t - i + 1)) : 0, step = [1, 2, 3, 3, 4, 4, 5, 6];
          return (
            <>
              <Laptop x={K.me[0]} y={K.me[1]} w={n ? 86 : 136} color={C.client}>{(a, b) => (i === 6 && t >= 5.9 ? <Photo x={0} y={0} w={a} h={b} seed={2} /> : <WebPage w={a} h={b} text={i > 1 || (i === 1 && t >= 0.9)} color={C.server} />)}</Laptop>
              <Rack x={K.ldns[0]} y={K.ldns[1]} h={n ? 78 : 96} color={C.cache} seed={3} /><Rack x={K.web[0]} y={K.web[1]} h={n ? 72 : 88} seed={5} /><Rack x={K.dns[0]} y={K.dns[1]} h={n ? 72 : 88} seed={6} /><Rack x={K.cdn[0]} y={K.cdn[1]} h={n ? 72 : 88} color={C.ok} seed={7} />{[-1, 0, 1].map((j) => <Rack key={j} x={K.srv[0] + (n ? 16 : 22) + j * (n ? 26 : 38)} y={K.srv[1]} h={n ? 72 : 96} color={C.ok} seed={j + 9} />)}
              <Label x={K.me[0]} y={K.me[1] + 17} bold color="#9cc9ff">Tu, a Bolzano</Label><Label x={K.ldns[0] + (n ? 14 : 0)} y={K.ldns[1] - (n ? 86 : 108)} anchor={n ? "end" : "middle"} bold color="#fcd9a0">{n ? "DNS locale" : "Server DNS locale"}</Label><Label x={K.web[0]} y={n ? 14 : 18} bold color="#cbb8ff">{n ? "sito" : "sito di cinema.example"}</Label><Label x={n ? w - 4 : K.dns[0]} y={n ? K.dns[1] + 17 : 18} anchor={n ? "end" : "middle"} bold color="#cbb8ff">{n ? "DNS del sito" : "DNS di cinema.example"}</Label><Label x={n ? w - 4 : K.cdn[0]} y={K.cdn[1] + 17} anchor={n ? "end" : "middle"} bold color="#a7f3d0">DNS della CDN</Label><Label x={K.srv[0] + (n ? 16 : 22)} y={K.srv[1] + 17} bold color="#a7f3d0">{n ? "CDN, Milano" : "Server della CDN, a Milano"}</Label>
              <Numbered at={at} m={m} t={k} step={step} />
              {i === 3 && t > 2.75 && <Tag2 x={(at.ldns[0] + at.dns[0]) / 2} y={(at.ldns[1] + at.dns[1]) / 2 - (n ? 44 : 52)} text="a1105.cdn.example" color={C.server} />}{i === 4 && t > 3.75 && <Tag2 x={(at.ldns[0] + at.cdn[0]) / 2} y={(at.ldns[1] + at.cdn[1]) / 2 + 40} text="198.51.100.20" color={C.ok} />}
            </>
          );
        }}
      </Scene>
    )}
  </Story>
);
const Tag2 = ({ x, y, text, color }) => <g><rect x={x - text.length * 4.4 - 8} y={y - 14} width={text.length * 8.8 + 16} height={26} rx={5} fill={color} /><text x={x} y={y + 4} textAnchor="middle" fontSize={14} fontWeight={700} fill="#0b0f16" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{text}</text></g>;
// Trips numbered with the steps of the story, not with the messages
function Numbered({ at, m, t, step }) {
  return m.map((x, i) => {
    const [ax, ay] = at[x.from], [bx, by] = at[x.to], len = Math.hypot(bx - ax, by - ay), ox = (-(by - ay) / len) * 7, oy = ((bx - ax) / len) * 7, a = [ax + ox, ay + oy], b = [bx + ox, by + oy], f = clamp(t - i), p = along([a, b], f), q = along([a, b], 0.32);
    if (f <= 0) return null;
    return <g key={i}><line x1={a[0]} y1={a[1]} x2={p[0]} y2={p[1]} stroke={x.color} strokeWidth={2.4} />{f >= 1 ? <><path d="M0 0l-11 -5.5v11z" fill={x.color} transform={`translate(${b[0]} ${b[1]}) rotate(${(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI})`} /><circle cx={q[0]} cy={q[1]} r={11} fill={x.color} stroke="#0b0f16" strokeWidth={2} /><text x={q[0]} y={q[1] + 4.6} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0b0f16">{step[i]}</text></> : <Letter x={p[0]} y={p[1]} w={26} color={x.color} />}</g>;
  });
}

const EU = { bolzano: "Bolzano", palermo: "Palermo", lisbona: "Lisbona", varsavia: "Varsavia" }, CL = { milano: "Milano", francoforte: "Francoforte", londra: "Londra", madrid: "Madrid", atene: "Atene" };
function Choose() {
  const [user, setUser] = useState("bolzano"), [far, setFar] = useState(false), [measure, setMeasure] = useState(false), [busy, setBusy] = useState(false), ldns = far ? "londra" : user, r = choose({ user, ldns, measure, busy });
  return (
    <>
      <Toggle label="Dove sei" value={user} onChange={setUser} options={Object.entries(EU)} />
      <Toggle label="Come sceglie la CDN" value={measure} onChange={setMeasure} options={[[false, "Il più vicino", "chilometri in linea d'aria"], [true, "Il più veloce", "ritardo misurato"]]} />
      <Tick checked={busy} onChange={setBusy}>Il cluster di Milano è sovraccarico</Tick>
      <Tick checked={far} onChange={setFar}>Usi un server DNS che sta a Londra</Tick>
      <MapView map={E} areas={{ Italy: C.client }} zoom={{ x: 60, y: -10, w: 800, h: 560 }} label={`La CDN sceglie ${CL[r.pick]}`}>
        {(at, go, w, n) => {
          const u = at(user), p = at(r.pick), q = at(ldns);
          return (
            <>
              <Cable points={[u, p]} bend={0.08} w={n ? 4 : 6} color={r.ms > r.best + 5 ? C.bad : C.ok} /><Flow points={[p, u]} bend={-0.08} n={3} s={clamp(r.ms / 14, 0.8, 5)} color="#fff" />
              {far && <><path d={`M${u.join(" ")}L${q.join(" ")}`} stroke={C.cache} strokeWidth={2} strokeDasharray="5 6" /><Rack x={q[0] - (n ? 20 : 34)} y={q[1] + 6} h={n ? 34 : 50} color={C.cache} />{!n && <Label x={q[0] - 52} y={q[1] - 16} anchor="end" color="#fcd9a0">il tuo DNS</Label>}</>}
              {CLUSTERS.map((c) => { const [x, y] = at(c), on = c === r.pick; return <g key={c} opacity={on ? 1 : 0.7}>{on && <Glow x={x} y={y - 16} r={n ? 30 : 56} color={C.ok} />}<Rack x={x} y={y + 6} h={n ? 36 : 62} color={c === "milano" && busy ? C.bad : on ? C.ok : C.server} /><Label x={x + (c === "milano" ? -1 : 1) * (n ? 14 : 24)} y={y - (n ? 6 : 18)} anchor={c === "milano" ? "end" : "start"} bold={on} color="#e6edf3">{CL[c]}</Label></g>; })}
              <Pin p={u} pulse label={EU[user]} bold dx={user === "bolzano" ? 10 : 10} dy={user === "bolzano" ? -8 : 18} />
            </>
          );
        }}
      </MapView>
      <Stats items={[[CL[r.pick], "cluster scelto", r.ms > r.best + 5 ? C.bad : C.ok], [`${num(r.ms)} ms`, "ritardo per te"], [`${num(r.best)} ms`, "il migliore possibile"]]} />
      <Hint>{far ? "La CDN non vede te, vede il tuo server DNS. Pensa che tu sia a Londra." : busy && !measure ? "Sulla carta geografica Milano resta il più vicino: la strategia non si accorge che è intasato." : busy ? "Le misure dicono che Milano è lento, e la CDN ti manda altrove." : "Prova a sovraccaricare Milano, poi a usare un DNS lontano, con tutte e due le strategie."} Ritardi stimati dalla distanza.</Hint>
    </>
  );
}

// ---- 2.6.4 --------------------------------------------------------------------------------------------------
const netflixTold = [
  "Le due metà di Netflix. Il **cloud di Amazon**: sito, account, consigli, preparazione dei film. E la **CDN privata**: rack di Netflix negli IXP e dentro i provider.",
  "Notte. Dai master degli studi il cloud ha già creato tutte le versioni di un film. Adesso le **spinge** sui rack, mentre la rete è quasi vuota.",
  "Sera. Apri l'app: catalogo, ricerca e consigli arrivano dal cloud di Amazon. Fin qui la CDN non c'entra.",
  "Scegli un film. Il software di Netflix, sempre nel cloud, guarda quali server ce l'hanno e sceglie il migliore per te: il rack nel tuo provider, se c'è, altrimenti quello in un IXP vicino.",
  "Il cloud manda all'app l'**indirizzo del server** e il **file manifest** con le URL di tutte le versioni. Nessun giro nel DNS: lo dice direttamente.",
  "L'app chiede il film al rack nel tuo provider, un pezzo di circa 4 secondi alla volta, e misura la banda per scegliere la qualità del prossimo.",
];
const NetflixStory = () => (
  <Story frames={netflixTold} ms={1500}>
    {(t, i) => (
      <Scene h={(w, n) => (n ? 500 : 366)} label="Il cloud di Amazon, i rack di Netflix e la tua televisione">
        {(w, n) => {
          const night = i === 1, f = clamp(t - i + 1), K = n ? { aws: [w / 2, 112], isp: [w * 0.26, 316], ixp: [w * 0.78, 316], me: [w * 0.4, 486] } : { aws: [w * 0.19, 206], isp: [w * 0.62, 176], ixp: [w * 0.88, 176], me: [w * 0.62, 350] };
          const out = n ? [K.aws[0], K.aws[1] + 6] : [K.aws[0] + 128, K.aws[1] - 44], over = n ? [out, [K.ixp[0], K.ixp[1] - 88]] : [[K.aws[0] + 70, K.aws[1] - 96], [K.aws[0] + 70, 20], [K.ixp[0], 20], [K.ixp[0], K.ixp[1] - 118]], isp = [K.isp[0] - (n ? 0 : 70), K.isp[1] - (n ? 92 : 66)], me = [K.me[0] - (n ? 30 : 74), K.me[1] - 50], leg = { 1: 0, 2: [out, me], 4: [out, me], 5: [[K.isp[0] + (n ? -24 : 30), K.isp[1] + 4], [K.me[0] + (n ? -10 : 30), K.me[1] - (n ? 86 : 102)]] }[i], p = Array.isArray(leg) && along(leg, i === 5 ? (f * 3) % 1 : f);
          return (
            <>
              {night && <><rect width={w} height={n ? 500 : 366} fill="#060a1c" />{Array.from({ length: 40 }, (_, k) => <circle key={k} cx={(k * 97.3) % w} cy={(k * 41.7) % 120} r={0.6 + (k % 3) * 0.4} fill="#cfe4ff" opacity={0.7} />)}<circle cx={w - 40} cy={34} r={15} fill="#e8eef7" /><circle cx={w - 33} cy={29} r={13} fill="#060a1c" /></>}
              <Cable points={[out, isp]} w={4} color={night ? C.server : "#4b5665"} /><Cable points={over} w={4} color={night ? C.server : "#4b5665"} /><Cable points={[out, me]} w={4} color={i === 2 || i === 4 ? C.client : "#4b5665"} /><Cable points={[[K.isp[0] + (n ? -24 : 30), K.isp[1] + 4], [K.me[0] + (n ? -10 : 30), K.me[1] - (n ? 86 : 102)]]} w={7} color={i === 5 ? C.ok : "#4b5665"} />
              <DataCenter x={K.aws[0]} y={K.aws[1]} w={n ? 230 : 246} color={C.client} /><Label x={K.aws[0]} y={n ? 14 : K.aws[1] + 20} bold color="#9cc9ff">Cloud di Amazon</Label>
              <Building x={K.isp[0] - (n ? 22 : 34)} y={K.isp[1]} w={n ? 50 : 72} h={n ? 92 : 130} floors={n ? 4 : 5} cols={3} seed={5} lit={night ? 0.1 : 0.6} /><Rack x={K.isp[0] + (n ? 24 : 30)} y={K.isp[1]} h={n ? 72 : 96} color={C.bad} />{i >= 3 && <g opacity={i > 3 ? 1 : f}><rect x={K.isp[0] + (n ? 2 : 2)} y={K.isp[1] - (n ? 84 : 110)} width={n ? 52 : 66} height={n ? 88 : 115} rx={7} fill="none" stroke={C.ok} strokeWidth={2.4} strokeDasharray="6 5" /><Label x={K.isp[0] + (n ? 58 : 74)} y={K.isp[1] - (n ? 72 : 96)} anchor="start" bold color="#a7f3d0">scelto</Label></g>}<Label x={n ? K.isp[0] + 10 : K.isp[0] + 16} y={K.isp[1] + 17} anchor={n ? "start" : "end"} bold color="#fca5a5">{n ? "Nel provider" : "Rack di Netflix nel provider"}</Label>
              {[0, 1, 2].map((k) => <Rack key={k} x={K.ixp[0] + (k - 1) * (n ? 26 : 38)} y={K.ixp[1]} h={n ? 82 : 116} color={C.bad} seed={k + 5} />)}<Label x={K.ixp[0]} y={K.ixp[1] + 17} bold color="#fca5a5">{n ? "In un IXP" : "In un IXP, tutto il catalogo"}</Label>
              <Laptop x={K.me[0]} y={K.me[1]} w={n ? 124 : 176}>{(a, b) => i === 5 ? <Photo x={0} y={0} w={a} h={b} seed={2} sun={0.1 + 0.8 * f} blocks={f < 0.34 ? 26 : 0} /> : i >= 3 || (i === 2 && f >= 1) ? <><rect width={a} height={b} fill="#111" />{Array.from({ length: 6 }, (_, k) => <g key={k}><Photo x={a * (0.05 + (k % 3) * 0.31)} y={b * (0.12 + Math.floor(k / 3) * 0.42)} w={a * 0.28} h={b * 0.34} seed={k + 1} />{k === 1 && i >= 3 && <rect x={a * 0.36} y={b * 0.12} width={a * 0.28} height={b * 0.34} fill="none" stroke="#fff" strokeWidth={2.5} />}</g>)}</> : <rect width={a} height={b} fill="#0b0d12" />}</Laptop>
              {night && [[out, isp], over].map((way, k) => [0, 0.34, 0.67].map((d) => { const g = (f * 2 + d) % 1, q = along(way, g); return f < 1 && <FileCard key={k + "-" + d} x={q[0]} y={q[1] + 10} h={22} kind="video" seed={Math.round(d * 6) + k} />; }))}
              {p && f > 0 && f < 1 && (i === 5 ? <FileCard x={p[0]} y={p[1] + 12} h={26} kind="video" seed={2} /> : <Letter x={p[0]} y={p[1]} color={C.client} label={i === 4 ? (n ? "manifest" : "indirizzo + manifest") : "catalogo"} />)}
            </>
          );
        }}
      </Scene>
    )}
  </Story>
);

function Day() {
  const [push, setPush] = useState(true), r = day({ push }), max = 42;
  return (
    <>
      <Toggle value={push} onChange={setPush} options={[[true, "Push, come Netflix", "si copia tutto di notte"], [false, "Pull, come YouTube", "si copia alla prima richiesta"]]} />
      <Scene h={(w, n) => (n ? 220 : 250)} label={`${num(r.total)} copie in tutto, ${num(r.peak)} nelle ore di punta`}>
        {(w, n) => { const H = n ? 150 : 176, b = (w - 20) / 24, y = (v) => 26 + H - (v * H) / max; return <><rect x={10} y={26} width={b * 6} height={H} fill="#0c1230" /><rect x={10 + b * 18} y={26} width={b * 5} height={H} fill="#2a2110" /><Label x={10 + b * 3} y={18} color="#9fb0e8">notte</Label><Label x={10 + b * 20.5} y={18} color="#fcd9a0">ore di punta</Label>{r.watched.map((v, h) => <g key={h}><rect x={10 + h * b + 1.5} y={y(v)} width={b * 0.46 - 1} height={26 + H - y(v)} fill={C.client} opacity={0.85} rx={1.5} /><rect x={10 + h * b + b * 0.5} y={y(r.copies[h])} width={b * 0.46 - 1} height={26 + H - y(r.copies[h])} fill={C.bad} rx={1.5} />{h % (n ? 6 : 3) === 0 && <Label x={10 + (h + 0.5) * b} y={H + 46} color="#8b949e">{h}:00</Label>}</g>)}</>; }}
      </Scene>
      <Stats items={[[num(r.total), "video copiati nel cluster, su 100", C.bad], [num(r.peak), "copie nelle ore di punta", C.bad], [num(100 - r.total), push ? "copiati e forse mai visti" : "mai copiati, perché nessuno li ha chiesti"]].filter((x, k) => k < 2 || !push)} />
      <Hint>In blu i video guardati ogni ora, in rosso le copie che devono arrivare da lontano. Il push sposta tutto il lavoro nella notte, ma copia anche quello che forse nessuno guarderà. Il pull copia solo quello che serve, ma nel momento peggiore. Numeri di esempio.</Hint>
    </>
  );
}

// =====================================================================================================================
export const scenes = { bitrate: Bitrate, buffer: Tank, dash: Dash, "una-copia": OneCopy, dove: Where, pull: Pull, google: Google, dirotta: Redirect, scelta: Choose, netflix: NetflixStory, giornata: Day };

export const checks = [
  { name: "libro: 2 Mbps per 67 minuti, 1 GB", got: () => gigabytes(2, 67), want: 1, tol: 0.01 },
  { name: "Full HD grezzo: circa 1,5 Gbps", got: () => RAW / 1000, want: 1.5, tol: 0.01 },
  { name: "rete da 4 Mbps, video da 3: mai fermo", got: () => tank({ net: 4 }).frozen, want: 0 },
  { name: "rete da 2,5 Mbps, video da 3: si ferma", got: () => tank({ net: 2.5 }).frozen > 0, want: true },
  { name: "galleria con un file solo: fermo 18 s circa", got: () => stream({ adaptive: false }).stalled, want: 17.6, tol: 0.1 },
  { name: "galleria con DASH: mai fermo", got: () => stream({ adaptive: true }).stalled, want: 0 },
  { name: "9 città da 200 spettatori: 1.800 viaggi o 9", got: () => [departures({ cdn: false, each: 200 }), departures({ cdn: true, each: 200 })], want: [1800, 9] },
  { name: "bring home è più lontano di enter deep", got: () => [placement(true).max, placement(false).mean > 100, placement(false).sites.length], want: [0, true, 2] },
  { name: "pull: quattro posti, esce il meno richiesto", got: () => { const r = pull(["Montagna", "Montagna", "Tramonto", "Lavanda", "Lavanda", "Bosco", "Bosco", "Laguna"]); return [r.out, r.slots.length, r.slots.includes("Laguna")]; }, want: ["Tramonto", 4, true] },
  { name: "da Bolzano si va a Milano; con il DNS a Londra, a Londra", got: () => [choose({ user: "bolzano", ldns: "bolzano" }).pick, choose({ user: "bolzano", ldns: "londra" }).pick], want: ["milano", "londra"] },
  { name: "Milano sovraccarica: la distanza non se ne accorge, le misure sì", got: () => [choose({ user: "bolzano", ldns: "bolzano", busy: true }).pick, choose({ user: "bolzano", ldns: "bolzano", busy: true, measure: true }).pick], want: ["milano", "francoforte"] },
  { name: "push: 100 copie, nessuna nelle ore di punta", got: () => [Math.round(day({ push: true }).total), day({ push: true }).peak], want: [100, 0] },
  { name: "pull: meno copie, ma anche nelle ore di punta", got: () => { const r = day({ push: false }); return [r.total < 95, r.peak > 5]; }, want: [true, true] },
];

export const lessons = [
  {
    id: "2.6.1", n: "2.6.1", part: P6, title: "Il video su Internet", subtitle: "Che cos'è un video, visto dalla rete", pages: "51–52",
    open: `Secondo molte stime, nel 2020 circa l'80% del traffico di Internet era **video in streaming**: Netflix, YouTube, Prime Video. Capire come si distribuisce un video vuol dire capire dove finisce gran parte della rete. La sorpresa è che gli ingredienti li conosci già: HTTP, DNS, e server che si comportano in parte come cache.`,
    blocks: [
      { type: "text", ref: "2.6", title: "Il percorso", body: `La sezione 2.6 procede per gradi: prima il materiale, cioè il video stesso (qui); poi come si spedisce adattandosi alla rete ([2.6.2](#2.6.2)); poi come si porta vicino a milioni di persone ([2.6.3](#2.6.3)); infine due casi veri, Netflix e YouTube ([2.6.4](#2.6.4)).` },
      { type: "text", ref: "2.6.1", title: "Video registrati, quando vuoi tu", body: `Qui si parla di video **già registrati**: film, serie, la partita di ieri, le clip degli utenti. Stanno su dei server, e chi li vuole vedere manda una richiesta nel momento che preferisce.` },
      { type: "text", title: "Una sequenza di immagini, compressa", body: `Un video è una sequenza di immagini mostrate a ritmo costante, per esempio 24 o 30 al secondo. Un'immagine digitale è una griglia di pixel, e ogni pixel richiede dei bit per dire quanto è luminoso e di che colore è.

Per fortuna un video si può **comprimere**: si rinuncia a un po' di qualità e si spediscono molti meno bit. Gli algoritmi di oggi arrivano praticamente al **bitrate** che vuoi, cioè al numero di bit per ogni secondo di video. Più è alto, più l'immagine è bella.` },
      { type: "scene", id: "bitrate", title: "Qualità, peso e rete", intro: "Parti dall'esempio del libro: 2 Mbps per 67 minuti." },
      { type: "text", title: "Quanto pesa", body: `Per la rete, la caratteristica che conta di più è proprio questa: il video **pesa moltissimo**. Su Internet si va da circa 100 kbps per una qualità bassa a più di 4 Mbps per un film in alta definizione, e il 4K supera i 10 Mbps. Un solo video da 2 Mbps lungo 67 minuti occupa **1 gigabyte**, sul disco e sulla rete.` },
      { type: "text", title: "La misura che decide", body: `Per lo streaming conta soprattutto il **throughput medio** da un capo all'altro. Perché il video scorra senza interruzioni deve essere **almeno pari al bitrate**.

La compressione offre una via d'uscita: preparare **più versioni** dello stesso video, per esempio a 300 kbps, 1 Mbps e 3 Mbps. Chi ha la fibra guarda la più bella, chi è su una rete mobile lenta la più leggera.` },
      { type: "check", id: "c-throughput", q: "Un film da 3 Mbps su una rete che in media porta 2,5 Mbps. Che cosa vedi?", answer: 0, options: [
        ["Il film che ogni tanto si ferma", "Per un secondo di video servono 1,2 secondi di trasmissione. Il ritardo si accumula, e la riproduzione deve aspettare."],
        ["Il film intero, un po' sgranato", "La qualità è quella del file, non cala da sola. Per abbassarla serve un'altra versione."],
        ["Il film intero, basta aspettare qualche secondo all'inizio", "Una scorta iniziale aiuta, ma se la rete è sempre più lenta del video prima o poi finisce."]] },
    ],
    recap: ["Un video è una sequenza di immagini compresse a un certo bitrate.", "Pesa molto: 2 Mbps per 67 minuti fanno 1 GB.", "Per vederlo senza interruzioni il throughput medio deve essere almeno pari al bitrate."],
    words: [["Bitrate", "I bit che servono per ogni secondo di video."], ["Streaming di video registrati", "Guardare un video conservato su un server mentre sta ancora arrivando."]],
  },
  {
    id: "2.6.2", n: "2.6.2", part: P6, title: "Streaming via HTTP e DASH", subtitle: "Un pezzo alla volta, nella qualità che la rete permette", pages: "52–53",
    open: `Hai un file video su un server e una persona che lo vuole vedere **adesso**, senza aspettare che arrivi tutto. La buona notizia è che non serve un protocollo nuovo: basta HTTP. La cattiva è che la rete va e viene, e una versione unica, uguale per tutti, non va bene quasi a nessuno.`,
    blocks: [
      { type: "text", ref: "2.6.2", title: "Il video come un file qualunque", body: `Nello **streaming via HTTP** il video sta su un server web come un file normale, con la sua URL. Il client apre una connessione TCP e manda una \`GET\`; il server spedisce il file più in fretta che può.

Il client mette i byte che arrivano in un **buffer**, una scorta in memoria. Quando ce n'è abbastanza comincia la riproduzione: prende i fotogrammi dalla scorta, li decomprime e li mostra, mentre dalla rete continuano ad arrivare quelli successivi.` },
      { type: "scene", id: "buffer", title: "La scorta che salva la serata", intro: "La vasca è il buffer. La rete la riempie, lo schermo la svuota." },
      { type: "text", title: "Il difetto: una versione per tutti", body: `Questo metodo è molto diffuso, e YouTube lo usa fin dall'inizio. Ma ha un limite serio: **tutti ricevono la stessa versione**. Le connessioni però sono diversissime da persona a persona, e anche quella di una sola persona cambia mentre guarda, per esempio se è in treno.` },
      { type: "text", title: "DASH: la qualità si decide pezzo per pezzo", body: `La risposta è **DASH**, *Dynamic Adaptive Streaming over HTTP*. Il video viene preparato in più versioni, ognuna con il suo bitrate, e il client lo chiede a **pezzi** (*chunk*) di qualche secondo, uno alla volta, con normali \`GET\`. **Per ogni pezzo sceglie la versione**: una bella quando la banda abbonda, una leggera quando scarseggia.

È utile per chi ha connessioni diverse, e ancora di più per chi si muove, perché la banda di un telefono cambia di continuo.` },
      { type: "text", title: "Come sceglie il client", body: `Sul server ogni versione ha la sua URL, e un **file manifest** le elenca tutte con i loro bitrate. Il client scarica prima il manifest. Poi, per ogni pezzo, indica la URL e l'intervallo di byte che vuole, e intanto misura quanta banda sta ricevendo:

• molta scorta nel buffer e banda alta: prende un pezzo di qualità migliore;
• poca scorta e banda bassa: ne prende uno più leggero.

La decisione è **del client**, non del server.` },
      { type: "scene", id: "dash", title: "Un viaggio in treno, con una galleria" },
      { type: "check", id: "c-dash", q: "Con DASH, chi decide che il prossimo pezzo sarà a bassa qualità?", answer: 2, options: [
        ["Il server, quando è sovraccarico", "Il server si limita a consegnare quello che gli viene chiesto. Non sa quanta scorta hai."],
        ["Il provider, quando la rete è intasata", "Il provider inoltra pacchetti. Al massimo la sua congestione fa scendere la banda che il client misura."],
        ["Il client, in base alla banda e alla scorta", "Solo lui conosce entrambe. Per questo il server può restare un normale server web."]] },
      { type: "work", body: "Un tag `<video>` che punta a un `.mp4` è streaming HTTP semplice. Per la qualità adattiva servono un manifest e una libreria come hls.js o dash.js. Visto che i pezzi sono file normali, qualunque CDN li sa servire." },
    ],
    recap: ["Streaming HTTP: un file, una GET, un buffer da cui si legge mentre si riempie.", "DASH: più versioni, tagliate in pezzi. Il client sceglie la versione di ogni pezzo.", "Il manifest elenca le versioni, con URL e bitrate."],
    words: [["Buffer", "La scorta di video già arrivata e non ancora mostrata."], ["DASH (Dynamic Adaptive Streaming over HTTP)", "Lo streaming in cui il client sceglie la qualità pezzo per pezzo."], ["Chunk", "Un pezzo di video di qualche secondo."], ["File manifest", "L'elenco delle versioni disponibili, con URL e bitrate."]],
  },
  {
    id: "2.6.3", n: "2.6.3", part: P6, title: "Content Distribution Network", subtitle: "Portare i video vicino a chi li guarda", pages: "53–55",
    open: `YouTube trasmette ogni giorno centinaia di milioni di video in tutto il mondo. Sai come spedirne uno a una persona. Come si fa con milioni di persone, in ogni continente, senza che si blocchi? L'idea più immediata è **un unico data center enorme**. Come per il DNS, conviene guardare come fallisce.`,
    blocks: [
      { type: "text", ref: "2.6.3", title: "Tre problemi di un data center solo", body: `1. **La strada è lunga.** I pacchetti attraversano molti collegamenti e molti provider, a volte di continenti diversi. Il throughput è quello del tratto più lento, il *collo di bottiglia*: basta che uno solo sia sotto il bitrate, e il video si blocca. Più tratti ci sono, più è probabile.
2. **Gli stessi byte, migliaia di volte.** Un video popolare ripassa di continuo sugli stessi collegamenti. È uno spreco, e l'azienda lo paga al suo provider.
3. **Un solo punto di rottura.** Se si ferma il data center, si fermano tutti i video.` },
      { type: "scene", id: "una-copia", title: "Lo stesso video, da una sede o da tante" },
      { type: "text", title: "Che cos'è una CDN", body: `Per questo quasi tutte le grandi aziende di video usano una **CDN**, *Content Distribution Network*. Una CDN gestisce server in molti luoghi, ci tiene copie dei video e di altri contenuti (documenti, immagini, audio), e cerca di mandare ogni richiesta alla sede che darà il risultato migliore.

Può essere una **CDN privata**, di proprietà di chi produce i contenuti: è il caso di Google con YouTube. Oppure una **CDN di terze parti**, che lavora per molti clienti: il libro cita Akamai, Limelight e Level-3.` },
      { type: "today", body: "Di quelle tre ne è rimasta una. Level 3 è diventata Lumen, che ha [chiuso la sua CDN](https://datacenterdynamics.com/en/news/lumen-to-wind-down-cdn-business-sell-customers-to-akamai) e passato i clienti ad Akamai. Limelight, diventata Edgio, è fallita nel 2024 e si è [spenta a gennaio 2025](https://ottverse.com/edgio-shuts-down-operations-following-bankruptcy-filing/)." },
      { type: "text", title: "Dove mettere i server", body: `Un gruppo di server nella stessa sede si chiama *cluster*. Su dove metterli ci sono due filosofie.

• **Enter deep**, entrare in profondità: tanti cluster piccoli **dentro le reti dei provider**, in tutto il mondo. L'ha inaugurata Akamai, con migliaia di sedi. Gli utenti sono vicinissimi, quindi meno ritardo e più throughput. In cambio, tenere in ordine migliaia di sedi è difficile.
• **Bring home**, portare a casa: pochi cluster grandi, qualche decina, nei **punti di interscambio** (IXP), gli edifici dove le reti dei provider si collegano fra loro. Più semplice da gestire, ma un po' più lontano dagli utenti.` },
      { type: "scene", id: "dove", title: "Le due filosofie, sull'Italia" },
      { type: "text", title: "Quali video, e quando", body: `Mettere ogni video in ogni cluster non conviene: molti si guardano poco, o solo in certi paesi. Tante CDN usano quindi una strategia **pull**, cioè *a richiesta*. Se qualcuno chiede un video che lì non c'è, il cluster lo prende da un deposito centrale o da un altro cluster, e **mentre lo trasmette ne salva una copia**. Quando lo spazio finisce, butta i video richiesti di rado. È la stessa idea della [cache web](#2.2.5).` },
      { type: "scene", id: "pull", title: "Un cluster che si riempie da solo" },
      { type: "text", ref: "2.6.3+2", title: "Un caso vero: la rete di Google", body: `Google usa **tutte e due** le filosofie, e in più i suoi data center. I numeri sono del 2020.

• **19 mega data center**, con circa 100.000 server ciascuno. Preparano i contenuti dinamici, spesso personali: risultati di ricerca, Gmail.
• **Circa 90 cluster negli IXP**, con centinaia di server ciascuno. Contenuti statici, compresi i video di YouTube.
• **Molte centinaia di cluster dentro i provider**, ciascuno con qualche decina di server in un solo rack. Contenuti statici, comprese le parti fisse delle pagine di ricerca. Fanno anche da ponte: ricevono la tua ricerca e la inoltrano a un mega data center.

A collegarli è una **rete privata**. Così, tolto il tratto del tuo provider, i servizi di Google viaggiano quasi per intero fuori dall'Internet pubblica.` },
      { type: "scene", id: "google", title: "Una pagina, tre provenienze", intro: "I colori sullo schermo dicono da dove arriva ogni pezzo." },
      { type: "check", id: "c-cdn", q: "Un video esce oggi e 10.000 persone a Milano lo guardano. Con una CDN di tipo pull, quante volte quel video attraversa l'oceano?", answer: 1, options: [
        ["10.000", "Questo succede con un data center solo. Con la CDN, dopo la prima richiesta la copia è a Milano."],
        ["Una", "La prima richiesta fa arrivare la copia. Le altre 9.999 la trovano lì."],
        ["Nessuna", "Con il pull la copia non è già sul posto: arriva quando qualcuno la chiede per la prima volta."]] },
      { type: "rule", body: "Se non puoi accorciare la strada, sposta il contenuto." },
    ],
    recap: ["Un data center solo è lontano da molti, ripete gli stessi byte ed è un punto di rottura.", "Una CDN tiene copie in molte sedi. Può essere privata o di terze parti.", "Enter deep: tante sedi piccole nei provider. Bring home: poche e grandi negli IXP.", "Con il pull le copie arrivano alla prima richiesta."],
    words: [["Content Distribution Network (CDN)", "Una rete di server in molti luoghi, con copie dei contenuti vicino agli utenti."], ["CDN privata, CDN di terze parti", "Di proprietà di chi produce i contenuti, oppure al servizio di molti clienti."], ["Enter deep, bring home", "Tanti cluster piccoli dentro i provider, oppure pochi e grandi negli IXP."], ["Cluster", "Un gruppo di server nella stessa sede."], ["IXP", "Internet Exchange Point: l'edificio dove le reti dei provider si collegano fra loro."], ["Pull", "Il cluster si procura un contenuto solo quando qualcuno lo chiede."]],
  },
  {
    id: "2.6.3b", n: "2.6.3", part: P6, title: "Come una CDN ti porta al server giusto", subtitle: "Il DNS usato per dirottare le richieste", pages: "54–57",
    open: `La CDN ha copie dappertutto. Ma il link su cui hai cliccato contiene **un nome solo**. Chi decide che a risponderti sarà il server di Milano e non quello di Tokyo? Il tuo browser di CDN non sa niente. La risposta sta in uno strumento che conosci già, usato con astuzia: il **DNS**.`,
    blocks: [
      { type: "text", ref: "2.6.3+1", title: "Intercettare e mandare altrove", body: `Quando il browser chiede un video, la CDN deve **intercettare** la richiesta per fare due cose:

1. scegliere il cluster più adatto a quel client in quel momento;
2. mandare la richiesta a un server di quel cluster.

Quasi tutte lo fanno con il DNS. Segui l'esempio: una casa di produzione, \`cinema.example\`, affida i suoi video alla CDN \`cdn.example\`.` },
      { type: "scene", id: "dirotta", fig: "2.25", title: "Sei passi dal clic al video" },
      { type: "text", title: "Il passaggio di mano", body: `Il punto decisivo è il passo 3. Il DNS della casa di produzione non risponde con un indirizzo ma con **un altro nome**, che appartiene alla CDN. È un alias, il record CNAME che hai visto in [2.4.3](#2.4.3). Da lì in poi la domanda entra nel DNS **della CDN**, ed è lei a decidere quale indirizzo dare. Due persone in due città chiedono lo stesso nome e ricevono server diversi.

Se il video usa DASH, dal server arriva prima il manifest, e poi il client chiede i pezzi.` },
      { type: "text", ref: "2.6.3+3", title: "Come si sceglie il cluster", body: `Il cuore di ogni CDN è la sua **strategia di selezione del cluster**, di solito tenuta segreta. Tutte però partono dalla stessa informazione: la CDN **non vede te**, vede l'indirizzo del tuo server DNS locale. I metodi principali sono due.

• **Il cluster più vicino geograficamente.** Un database associa gli indirizzi IP ai luoghi, e si prende la sede a meno chilometri in linea d'aria. Per molti va bene. Per altri no, perché il più vicino sulla carta può non esserlo sulla rete. E non tiene conto di come cambiano ritardi e banda nel tempo.
• **Le misure in tempo reale.** I cluster mandano ogni tanto delle sonde, per esempio dei ping, ai server DNS locali di tutto il mondo, e si sceglie quello con meno ritardo e meno perdite. Il difetto è che molti server DNS non rispondono alle sonde.

Tutti e due hanno lo stesso punto debole: c'è chi usa un server DNS **lontano da casa**.` },
      { type: "scene", id: "scelta", title: "Metti alla prova le due strategie" },
      { type: "today", body: "Per i DNS lontani c'è un'estensione che passa alla CDN una parte dell'indirizzo del client ([RFC 7871](https://www.rfc-editor.org/rfc/rfc7871)). Altre CDN, come Cloudflare, non scelgono con il DNS: annunciano lo stesso indirizzo da tutte le sedi, e la rete ti porta a una vicina. Si chiama [anycast](https://cloudflare.com/learning/cdn/what-is-anycast)." },
      { type: "check", id: "c-ldns", q: "Vivi a Palermo, ma hai impostato a mano un server DNS che sta a Londra. La CDN sceglie il cluster più vicino. Da dove ricevi il video?", answer: 0, options: [
        ["Da un cluster vicino a Londra", "La CDN vede solo l'indirizzo del server DNS che le fa la domanda, e quello sta a Londra."],
        ["Da un cluster vicino a Palermo", "Per farlo dovrebbe conoscere il tuo indirizzo. Al momento della scelta conosce solo quello del tuo server DNS."],
        ["Da nessuno: la CDN si accorge dell'errore", "Per lei non c'è nessun errore. Il video arriva, solo da più lontano."]] },
      { type: "work", body: "Quando colleghi un sito a una CDN ti chiedono di creare un CNAME verso un loro nome: è il passo 3 di questa storia, e adesso sai a che cosa serve. Con `dig` puoi controllare quale sede ti è stata assegnata." },
    ],
    recap: ["Il DNS del sito risponde con un nome della CDN. Il DNS della CDN sceglie il server.", "La CDN vede la posizione del tuo server DNS locale, non la tua.", "Si sceglie per distanza geografica o con misure in tempo reale. Nessuno dei due metodi è perfetto."],
    words: [["Strategia di selezione del cluster", "Il metodo con cui una CDN decide quale sede deve servire un client."]],
  },
  {
    id: "2.6.4", n: "2.6.4", part: P6, title: "Due casi: Netflix e YouTube", subtitle: "Stesso problema, scelte quasi opposte", pages: "57–60",
    open: `Il capitolo si chiude con due servizi enormi che usano gli stessi ingredienti in modo molto diverso. Hai già tutto quello che serve per capirli: lo streaming a pezzi, le CDN, le cache, il DNS. Guardali come due progetti da confrontare: **stesso problema, scelte diverse**, e dietro ogni scelta un motivo.`,
    blocks: [
      { type: "text", ref: "2.6.4", title: "Tre domande per confrontarli", body: `Per ognuno chiediti: **come riempie i server**? **come ti porta a quello giusto**? **come sceglie la qualità**?` },
      { type: "text", ref: "2.6.4+1", title: "Netflix, prima metà: il cloud di Amazon", body: `Netflix è fatta di due pezzi: il cloud di Amazon e una CDN privata. Su Amazon gira tutto quello che non è trasmissione: registrazione, accesso, pagamenti, catalogo, ricerca, consigli. E lì si preparano i film, in tre fasi:

• **Acquisizione.** Arrivano gli originali dagli studi cinematografici.
• **Elaborazione.** Da ogni film si creano molti formati, per computer, telefoni, console e televisori, ciascuno in più bitrate, pronti per DASH.
• **Caricamento sulla CDN.** Le versioni finite vengono copiate sui server della CDN.` },
      { type: "text", title: "Netflix, seconda metà: la CDN privata", body: `Nel 2007 Netflix usava tre CDN di altri. Poi ne ha costruita una sua, da cui oggi parte ogni video. I suoi rack stanno in più di 200 IXP e in centinaia di provider, a cui Netflix li **regala**. Ogni server contiene più di 100 terabyte. Negli IXP c'è l'intero catalogo; dove non ci sta, solo i titoli più popolari, ricalcolati ogni giorno.

La differenza rispetto alle CDN viste finora è che Netflix **non aspetta** che qualcuno chieda un film. Lo copia sui server prima, nelle ore in cui la rete è scarica. È una strategia **push**, non pull.` },
      { type: "scene", id: "netflix", fig: "2.26", title: "Dalla notte alla tua serata" },
      { type: "text", title: "Perché non serve il DNS", body: `Netflix non usa il trucco del DNS visto nella [sezione precedente](#2.6.3b). L'app è sua e la CDN pure: il software nel cloud può dire **direttamente** al client quale server usare. E siccome questa CDN distribuisce solo video, tutto il progetto resta più semplice.` },
      { type: "today", body: "Nel 2021 Netflix dichiarava più di [14.000 server in 142 paesi](https://openconnect.netflix.com/Open-Connect-Briefing-Paper.pdf)." },
      { type: "text", ref: "2.6.4+2", title: "YouTube", body: `YouTube riceve centinaia di ore di video ogni minuto e ne mostra miliardi al giorno. È nato nel 2005 ed è di Google dalla fine del 2006. Anche lui usa una CDN privata, con cluster in molte centinaia di IXP e provider, più i data center di Google. Ma le scelte sono altre.

• **Pull.** Un video arriva in un cluster quando qualcuno, lì, lo chiede.
• **DNS.** Il cluster si sceglie con il DNS. Di solito è quello con l'RTT più basso; a volte uno più lontano, per dividere il carico.
• **Streaming HTTP.** Poche versioni per ogni video, e secondo il libro è l'utente a scegliere quale guardare. Per non sprecare banda quando uno salta avanti o chiude, si scarica solo una certa quantità in anticipo, chiedendo intervalli di byte.

Su HTTP passa anche il viaggio inverso: chi pubblica carica il suo video nei data center di Google, che lo convertono e ne creano le versioni.` },
      { type: "today", body: "Sulla qualità YouTube è cambiato: oggi [si adatta da sola alla connessione](https://support.google.com/youtube/answer/91449?hl=en), e la scelta manuale è un'opzione." },
      { type: "text", title: "Fianco a fianco", body: `| | Netflix | YouTube
| Come riempie i server | push, di notte | pull, alla prima richiesta
| Chi sceglie il server | il software nel cloud, che lo dice all'app | il DNS
| Qualità | si adatta, con una versione propria di DASH | scelta dall'utente nel 2020, adattiva oggi

Il motivo di fondo è il catalogo. Netflix ha un numero limitato di titoli e può prevedere quali si guarderanno stasera. A YouTube arrivano milioni di video nuovi al giorno: copiarli ovunque in anticipo sarebbe impossibile, e nessuno sa quali avranno successo.` },
      { type: "scene", id: "giornata", title: "Push o pull, nell'arco di una giornata" },
      { type: "check", id: "c-push", q: "Gestisci le app per i musei di dieci città. Ogni lunedì escono le stesse venti audioguide, uguali per tutti. Push o pull?", answer: 2, options: [
        ["Nessuno dei due: un server solo basta", "Le audioguide pesano, e dieci città vuol dire gli stessi byte ripetuti per ogni visitatore."],
        ["Pull: le copio quando qualcuno le chiede", "Funziona, ma il primo visitatore di ogni città aspetta, e le copie viaggiano nel momento di punta. Il pull conviene quando non sai che cosa verrà chiesto."],
        ["Push: le copio nella notte fra domenica e lunedì", "Sai in anticipo che cosa verrà chiesto, dove e quando. È la situazione di Netflix."]] },
      { type: "work", body: "È la stessa scelta che fai con le pagine di un sito. Generarle tutte al momento della build è push; generarle alla prima visita e poi tenerle in cache è pull. Conta quanto è grande il catalogo e quanto è prevedibile." },
    ],
    recap: ["Netflix prepara i film nel cloud di Amazon e li trasmette dalla sua CDN.", "Riempie i server di notte (push) e indica lei il server all'app.", "YouTube riempie i cluster a richiesta (pull) e sceglie con il DNS.", "La scelta dipende dal catalogo: piccolo e prevedibile, oppure enorme e imprevedibile."],
    words: [["Push", "Copiare i contenuti sui server prima che qualcuno li chieda."], ["Acquisizione, elaborazione", "Le fasi in cui un film arriva dagli studi e viene convertito in molti formati."]],
  },
];

export const style = `
.tut .italy{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:22px;align-items:center}.tut .italy .stats{display:grid;gap:18px;margin-top:0!important}
.tut .keys{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:16px 0 0!important;padding:0!important;max-width:none!important;list-style:none}.tut .keys li{margin:0;font-size:14px;line-height:1.45;color:var(--dim)}.tut .keys b{display:block;font-size:16px;color:var(--head)}.tut .keys i{display:block;width:34px;height:5px;margin-bottom:8px;border-radius:3px}.tut .keys span{display:block;color:var(--text)}.tut .keys [data-off]{opacity:.5}
@media(max-width:700px){.tut .italy{grid-template-columns:minmax(0,1fr)}.tut .italy .stats{grid-template-columns:repeat(3,minmax(0,1fr))}.tut .keys{grid-template-columns:minmax(0,1fr)}}`;
