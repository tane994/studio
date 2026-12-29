// Apertura e sezione 4.3.1: il datagramma IPv4
import { useState } from "react";
import { C, Hint, Inline, Slider, Stats, Stepper, Tick, Toggle, Trace, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Door, Glow, Label, Laptop, Letter, MapView, Rack, Router, Scene, Shadow, along, distance } from "kit";
import { Check, Cross, Datagram, Defs3, Header, Person, Signpost, headerStyle, mono } from "./draw.jsx";
import { MAPS } from "./maps.js";

const M = MAPS.europa;

// ---- modelli ---------------------------------------------------------------------------------------------
const NAMES = { bolzano: "Bolzano", milano: "Milano", zurigo: "Zurigo", monaco: "Monaco", francoforte: "Francoforte", parigi: "Parigi", londra: "Londra", amsterdam: "Amsterdam", marsiglia: "Marsiglia", vienna: "Vienna" };
const LINKS = ["bolzano-milano", "bolzano-monaco", "milano-zurigo", "milano-marsiglia", "marsiglia-parigi", "zurigo-francoforte", "zurigo-parigi", "monaco-francoforte", "monaco-vienna", "vienna-francoforte", "francoforte-amsterdam", "parigi-londra", "amsterdam-londra"];
export const km = (a, b) => distance(M.lonlat[a], M.lonlat[b]);
// Per ogni città, la prossima tappa verso target e i chilometri che mancano (Dijkstra)
export function tables(target, broken) {
  const out = { [target]: { next: null, km: 0 } }, todo = new Set(Object.keys(NAMES)), near = (c) => LINKS.filter((l) => l !== broken && l.split("-").includes(c)).map((l) => l.split("-").find((x) => x !== c));
  while (todo.size) {
    const c = [...todo].filter((x) => out[x]).sort((a, b) => out[a].km - out[b].km)[0];
    if (!c) break;
    todo.delete(c);
    for (const n of near(c)) { const d = out[c].km + km(c, n); if (!out[n] || d < out[n].km) out[n] = { next: c, km: d }; }
  }
  return out;
}
export function trip(from, to, broken) { const t = tables(to, broken), list = [from]; while (list.at(-1) !== to) list.push(t[list.at(-1)].next); return list; }

// L'header IPv4 come dieci parole da 16 bit, e il suo checksum
const SRC = [198, 51, 100, 24], DST = [203, 0, 113, 7], LEN = 552;
export const csum = (w) => { let s = 0; for (const x of w) { s += x; s = (s & 0xffff) + (s >>> 16); } return ~s & 0xffff; };
export function header(ttl, proto = 6) {
  const w = [0x4500, LEN, 0x1c46, 0x4000, (ttl << 8) | proto, 0, (SRC[0] << 8) | SRC[1], (SRC[2] << 8) | SRC[3], (DST[0] << 8) | DST[1], (DST[2] << 8) | DST[3]];
  w[5] = csum(w);
  return w;
}
export const intact = (w) => csum(w) === 0;
const hex = (x, n = 4) => x.toString(16).padStart(n, "0");

// Datagrammi che entrano in un anello di tre router, uno ogni EVERY passi
const EVERY = 1.7;
export function ring({ ttl, t }) {
  const all = Array.from({ length: Math.floor(t / EVERY) + 1 }, (_, i) => t - i * EVERY).filter((age) => age >= 0), alive = all.filter((age) => !ttl || age < ttl);
  return { alive, dead: all.length - alive.length, hops: Math.floor(all.reduce((s, age) => s + Math.min(age, ttl || Infinity), 0)) };
}

// ---- apertura: svincoli e viaggio -------------------------------------------------------------------------------
const short = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l]; };
function Net({ at, n, broken, next, active, hide = [] }) {
  return (
    <>
      {LINKS.map((l) => { const [a, b] = l.split("-").map(at), bad = l === broken, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return <g key={l}><g opacity={bad ? 0.35 : 1}><Cable points={[a, b]} w={n ? 3 : 5} color="#8b98a8" lit={false} /></g>{bad && <Cross x={m[0]} y={m[1]} r={n ? 6 : 9} />}</g>; })}
      {active && <Glow x={at(active)[0]} y={at(active)[1]} r={n ? 26 : 44} color={C.cache} />}
      {Object.keys(NAMES).map((c) => { const p = at(c), q = next?.[c] && at(next[c]); return <g key={c}>{q && (() => { const a = short(p, q, n ? 12 : 22), b = short(p, q, n ? 24 : 44), ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; return <g><path d={`M${a.join(" ")}L${b.join(" ")}`} stroke={C.cache} strokeWidth={n ? 3 : 5} /><path d="M7 0l-10 -7v14z" fill={C.cache} transform={`translate(${b.join(" ")}) rotate(${ang}) scale(${n ? 0.7 : 1})`} /></g>; })()}{!hide.includes(c) && <Router x={p[0]} y={p[1] + (n ? 12 : 15)} h={n ? 26 : 32} />}</g>; })}
    </>
  );
}
const OFF = { bolzano: [16, 4, "start"], milano: [-18, 8, "end"], zurigo: [-18, 6, "end"], monaco: [20, -4, "start"], francoforte: [20, 2, "start"], parigi: [-20, 6, "end"], londra: [-22, 2, "end"], amsterdam: [18, -10, "start"], marsiglia: [-18, 6, "end"], vienna: [0, 34, "middle"] };
const Cities = ({ at, n, only, hosts }) => Object.entries(NAMES).filter(([c]) => !n || !only || only.includes(c)).map(([c, name]) => { const [x, y] = at(c), [ox, dy, a] = OFF[c], dx = ox + (hosts && c === "bolzano" ? 14 : 0); return <Label key={c} x={x + dx * (n ? 0.75 : 1)} y={y + dy * (n ? 0.8 : 1) + 4} anchor={a} bold={!only || only.includes(c)} color="#e6edf3">{name}</Label>; });
const ZOOM = { x: 170, y: 40, w: 600, h: 480 };
function Crossroads() {
  const [broken, setBroken] = useState(""), path = trip("bolzano", "londra", broken), t = tables("londra", broken), was = tables("londra", ""), s = useStepper(path.length - 1, { ms: 1300, from: 1 }), i = Math.min(path.length - 1, Math.floor(s.t + 1e-6)), here = path[i], f = s.t - i, next = Object.fromEntries(Object.entries(t).map(([c, x]) => [c, x.next]));
  const goes = ["londra", "parigi", "vienna", "marsiglia"].filter((d) => d !== here).map((d) => [d, tables(d, broken)[here].next]), changed = Object.keys(NAMES).filter((c) => t[c].next !== was[c].next);
  return (
    <>
      <Toggle label="Collegamento interrotto" value={broken} onChange={(v) => { setBroken(v); s.seek(0); }} options={[["", "Nessuno"], ["francoforte-amsterdam", "Francoforte–Amsterdam"], ["monaco-francoforte", "Monaco–Francoforte"], ["parigi-londra", "Parigi–Londra"]]} />
      <MapView map={M} areas={{}} zoom={ZOOM} label={`Da Bolzano a Londra passando per ${path.slice(1, -1).map((c) => NAMES[c]).join(", ")}. Adesso il datagramma è a ${NAMES[here]}`}>
        {(at, go, w, n) => {
          const a = at(here), b = at(path[Math.min(path.length - 1, i + 1)]), p = [lerp(a[0], b[0], ease(f)), lerp(a[1], b[1], ease(f))];
          return (
            <>
              <Net at={at} n={n} broken={broken} next={next} active={here} /><Cities at={at} n={n} only={path} />
              <Datagram x={p[0]} y={p[1] - (n ? 22 : 32)} w={n ? 28 : 40} color={C.client} />
              {!n && here !== "londra" && <>{w >= 760 && <Label x={104} y={(w * M.h) / M.w - 180} bold color="#fcd34d">{`il cartello di ${NAMES[here]}`}</Label>}<Signpost x={104} y={(w * M.h) / M.w - 12} w={128} rows={goes.map(([d, nx]) => ({ text: NAMES[d], right: at(nx)[0] > a[0], on: d === "londra", color: d === "londra" ? "#b45309" : undefined }))} /></>}
            </>
          );
        }}
      </MapView>
      <Stepper s={s} />
      <Trace>{here === "londra" ? "arrivato a Londra" : `tabella di inoltro di ${NAMES[here]}\n${goes.map(([d, nx]) => `  per ${NAMES[d].padEnd(10)} →  ${NAMES[nx]}`).join("\n")}`}</Trace>
      <Stats items={[[num(path.length - 1), "salti da Bolzano a Londra"], [`${num(t.bolzano.km)} km`, "di strada"], [num(changed.length), "tabelle riscritte per il guasto", C.cache]]} />
      <Hint>{broken ? "I router hanno rifatto i conti e cambiato i cartelli. Chi inoltra non se ne accorge: legge quello che trova scritto." : "Le frecce gialle sono i cartelli per Londra, uno per router. Nessuno conosce tutta la strada: ognuno sa solo la prossima uscita."} La rete è inventata, le distanze sono vere.</Hint>
    </>
  );
}

// ---- 4.3.1: il datagramma aperto ------------------------------------------------------------------------------------
const W0 = header(64), BYTES = [...W0.flatMap((x) => [x >> 8, x & 255]), 0xc8, 0x7c, 0x01, 0xbb, 0xab, 0x44, 0x7e, 0x64, 0x1f, 0x00, 0x33, 0x0a];
const SPOT = { ver: [0, 1], ihl: [0, 1], tos: [1, 2], len: [2, 4], id: [4, 6], flags: [6, 7], off: [6, 8], ttl: [8, 9], proto: [9, 10], sum: [10, 12], src: [12, 16], dst: [16, 20], opt: [20, 20], data: [20, 99] };
function V4() {
  const [on, setOn] = useState("ver"), blue = C.client, soft = "#8b98a8";
  const about = {
    ver: ["Versione", "4 bit. Qui vale **4**. È il primo campo perché decide come leggere tutti gli altri."],
    ihl: ["Lunghezza dell'header", "4 bit. Conta parole da 32 bit: 5 × 4 = **20 byte**. Dice dove cominciano i dati."],
    tos: ["Tipo di servizio", "8 bit. Serve a distinguere i datagrammi che hanno fretta dagli altri. Zero vuol dire «niente di speciale»."],
    len: ["Lunghezza totale", `16 bit. Header più dati: 20 + 532 = **${LEN} byte**.`],
    id: ["Identificatore", "16 bit. Se il datagramma viene fatto a pezzi, tutti i pezzi portano lo stesso numero."],
    flags: ["Flag", "3 bit. Uno dice «non dividermi», un altro «dopo di me ce n'è ancora». Qui è acceso il primo."],
    off: ["Offset del frammento", "13 bit. In che punto dell'originale va rimesso questo pezzo. Qui 0: il datagramma è intero."],
    ttl: ["TTL", "8 bit. Quanti router può ancora attraversare: **64**, un valore di partenza molto comune."],
    proto: ["Protocollo", "8 bit. A chi vanno i dati, una volta arrivati: **6** è TCP, 17 è UDP."],
    sum: ["Checksum dell'header", "16 bit. Scopre gli errori nei 20 byte dell'header. Ogni router lo ricalcola."],
    src: ["Indirizzo di origine", "32 bit. Chi ha spedito: 198.51.100.24."],
    dst: ["Indirizzo di destinazione", "32 bit. Il destinatario **finale**, non il prossimo router: 203.0.113.7."],
    opt: ["Opzioni", "Quasi sempre assenti, come qui. Se ci sono, allungano l'header."],
    data: ["Dati", "532 byte: un segmento TCP, che a sua volta contiene un messaggio HTTP. In esadecimale vedi solo i primi."],
  };
  return (
    <>
      <Header label="Il datagramma IPv4" start="ver" onPick={setOn} about={about} fields={[
        { id: "ver", name: "Versione", short: "Ver", bits: 4, value: "4", color: blue }, { id: "ihl", name: "Lun. header", short: "Lun", bits: 4, value: "5", color: blue }, { id: "tos", name: "Tipo di servizio", short: "TOS", bits: 8, value: "0", color: soft }, { id: "len", name: "Lunghezza totale", short: "Lunghezza", bits: 16, value: String(LEN), color: blue },
        { id: "id", name: "Identificatore", short: "Identif.", bits: 16, value: "0x1c46", color: soft }, { id: "flags", name: "Flag", bits: 4, value: "010", color: soft }, { id: "off", name: "Offset del frammento", short: "Offset", bits: 12, value: "0", color: soft },
        { id: "ttl", name: "TTL", bits: 8, value: "64", color: C.cache }, { id: "proto", name: "Protocollo", short: "Prot.", bits: 8, value: "6", color: C.server }, { id: "sum", name: "Checksum dell'header", short: "Checksum", bits: 16, value: `0x${hex(W0[5])}`, color: C.cache },
        { id: "src", name: "Indirizzo di origine", bits: 32, value: SRC.join("."), color: C.ok }, { id: "dst", name: "Indirizzo di destinazione", bits: 32, value: DST.join("."), color: C.ok }, { id: "opt", name: "Opzioni (se ci sono)", bits: 32, value: "nessuna", color: soft }, { id: "data", name: "Dati: di solito un segmento TCP o UDP", short: "Dati", bits: 32, value: "532 byte", h: 76, color: "#c9d1d9" }]} />
      <pre className="trace bytes" aria-label="I primi byte del datagramma in esadecimale">{BYTES.map((b, i) => <span key={i} data-on={i >= SPOT[on][0] && i < SPOT[on][1] ? "" : undefined}>{hex(b, 2)}</span>)}<span>…</span></pre>
    </>
  );
}

// ---- 4.3.1: girare per sempre ------------------------------------------------------------------------------------------
function Loop() {
  const [on, setOn] = useState(true), [ttl, setTtl] = useState(12), s = useStepper(48, { ms: 210, from: 30 }), r = ring({ ttl: on ? ttl : 0, t: s.t }), hot = clamp((r.alive.length - 4) / 16), change = (set) => (v) => { set(v); s.restart(); };
  return (
    <>
      <Tick checked={on} onChange={change(setOn)}>Con il TTL</Tick>
      {on && <Slider label="TTL alla partenza" min={3} max={24} value={ttl} onChange={change(setTtl)} />}
      <Scene h={(w, n) => (n ? 340 : 300)} label={`${r.alive.length} datagrammi in giro, ${r.dead} buttati`}>
        {(w, n) => {
          const cx = n ? w * 0.5 : w * 0.47, cy = n ? 160 : 134, R = n ? 104 : 128, at = [[-150, "A"], [-30, "B"], [90, "C"]].map(([a, name]) => [cx + R * 1.18 * Math.cos((a * Math.PI) / 180), cy + R * 0.86 * Math.sin((a * Math.PI) / 180), name]), wire = (i) => [at[i % 3].slice(0, 2), at[(i + 1) % 3].slice(0, 2)], color = hot > 0.6 ? C.bad : hot > 0.2 ? C.cache : C.ok, G = at[0][1] + (n ? 24 : 34), bx = n ? w - 44 : w - 110, by = n ? 314 : 262;
          return (
            <>
              <Cable points={n ? [[36, 34], at[0].slice(0, 2)] : [[120, G - 22], at[0].slice(0, 2)]} w={6} color={C.client} lit={false} />{[0, 1, 2].map((i) => <Cable key={i} points={wire(i)} w={n ? 9 : 12} color={color} />)}
              <Laptop x={n ? 38 : 92} y={n ? 46 : G} w={n ? 54 : 104} color={C.client} />
              {at.map(([x, y, name]) => <g key={name}><Router x={x} y={y + 24} h={n ? 44 : 54} /><Label x={x} y={y + 42} bold>{name}</Label></g>)}
              {r.alive.map((age, i) => { const h = Math.floor(age), p = along(wire(h), age - h), side = ((i % 3) - 1) * (n ? 7 : 10), left = on ? ttl - h : null; return <g key={i}><Letter x={p[0] + side * 0.5} y={p[1] + side} w={n ? 18 : 24} color={C.client} />{left !== null && r.alive.length < 9 && <text x={p[0] + side * 0.5} y={p[1] + side - 12} textAnchor="middle" fontSize={13} fontWeight={700} fill={left <= 2 ? "#fca5a5" : "#fcd34d"} stroke="#0b0f16" strokeWidth={4} paintOrder="stroke">{left}</text>}</g>; })}
              <Shadow x={bx} y={by} w={74} /><path d={`M${bx - 30} ${by - 46}h60l-7 46h-46z`} fill="url(#k-steel)" stroke="#59636f" /><path d={`M${bx - 33} ${by - 48}h66`} stroke="#c3cbd5" strokeWidth={4} strokeLinecap="round" />{Array.from({ length: Math.min(7, r.dead) }, (_, i) => <g key={i} transform={`rotate(${(i * 53) % 70 - 35} ${bx - 16 + i * 5} ${by - 54 - (i % 2) * 6})`}><Letter x={bx - 16 + i * 5} y={by - 54 - (i % 2) * 6} w={18} color={C.bad} /></g>)}
              <Label x={bx} y={by + 18} color="#8b949e">{on ? "scaduti" : "nessuno scade"}</Label>
              <Label x={cx} y={cy - (n ? 4 : 6)} color="#8b949e">A → B → C → A</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[num(r.alive.length), "in giro adesso", hot > 0.6 ? C.bad : C.client], [num(r.dead), "buttati", C.bad], [num(r.hops), "inoltri fatti per niente", C.cache]]} />
      <Hint>{on ? "Ogni datagramma perde 1 a ogni router. Il danno resta limitato: in giro non ce n'è mai più di tanti." : "Senza scadenza nessuno esce dall'anello, e ne entrano sempre di nuovi. In poco tempo i collegamenti sono pieni di datagrammi che non arriveranno mai."}</Hint>
    </>
  );
}

// ---- 4.3.1: traceroute ------------------------------------------------------------------------------------------------------
const PATH = trip("bolzano", "londra", "");
export const rtt = (k) => { let d = 0; for (let i = 0; i < k; i++) d += km(PATH[i], PATH[i + 1]); return (2 * d) / 200 + 0.6 * k; };       // 200 km al millisecondo nella fibra, più un po' per ogni router
function Probe() {
  const last = PATH.length - 1, [ttl, setTtl] = useState(2), s = useStepper(20, { ms: 80 }), f = s.t / 20, go = clamp(f / 0.5), back = clamp((f - 0.55) / 0.45), end = ttl === last, line = (k) => `${String(k).padStart(2)}  ${`${PATH[k]}.rete.example`.padEnd(24)} ${num(rtt(k), 1).padStart(5)} ms`;
  return (
    <>
      <Slider label="TTL alla partenza" min={1} max={last} value={ttl} onChange={(v) => { setTtl(v); s.restart(); }} />
      <MapView map={M} areas={{}} zoom={ZOOM} label={`Con TTL ${ttl} il datagramma arriva fino a ${NAMES[PATH[ttl]]}`}>
        {(at, go2, w, n) => {
          const pts = PATH.slice(0, ttl + 1).map(at), p = along(pts, go), q = along([...pts].reverse(), back), here = Math.min(ttl, Math.floor(go * ttl + 1e-6)), left = ttl - here + (here === last ? 1 : 0);
          return (
            <>
              <Net at={at} n={n} hide={["bolzano", "londra"]} /><Cable points={PATH.map(at)} w={n ? 4 : 6} color={C.client} />{PATH.slice(1, last).map((c) => <Router key={c} x={at(c)[0]} y={at(c)[1] + (n ? 12 : 15)} h={n ? 26 : 32} />)}<Laptop x={at("bolzano")[0]} y={at("bolzano")[1] + 14} w={n ? 34 : 52} /><Rack x={at("londra")[0]} y={at("londra")[1] + 18} h={n ? 36 : 50} /><Cities at={at} n={n} only={PATH} hosts />
              {back === 0 && <g><Datagram x={p[0]} y={p[1] - (n ? 22 : 30)} w={n ? 28 : 40} color={left ? C.client : C.bad} /><text x={p[0]} y={Math.max(16, p[1] - (n ? 34 : 48))} textAnchor="middle" fontSize={15} fontWeight={700} fill={left ? "#fcd34d" : "#fca5a5"} stroke="#0b0f16" strokeWidth={4} paintOrder="stroke">{left}</text></g>}
              {back > 0 && <Letter x={q[0]} y={q[1] - (n ? 20 : 28)} w={n ? 20 : 26} color={end ? C.ok : C.cache} label={n ? undefined : end ? "eccomi" : "scaduto"} />}
            </>
          );
        }}
      </MapView>
      <Stepper s={s} />
      <Trace>{`$ traceroute londra.rete.example\n${Array.from({ length: ttl }, (_, i) => (i + 1 < ttl || back > 0.9 ? line(i + 1) : `${String(i + 1).padStart(2)}  …`)).join("\n")}`}</Trace>
      <Hint>{end ? "Questa volta il TTL basta, e risponde la destinazione. La strada è ricostruita." : `Con TTL ${ttl} il datagramma muore a ${NAMES[PATH[ttl]]}. Quel router lo butta, e avvisa il mittente: così si scopre il suo nome.`} I tempi sono calcolati dalle distanze.</Hint>
    </>
  );
}

// ---- 4.3.1: due smistamenti ---------------------------------------------------------------------------------------------------
const MAIL = {
  web: { name: "Pagina web", proto: 6, port: 443, text: "Protocollo **6**: il contenuto va a TCP. TCP lo apre, legge la porta **443** e lo consegna al server web." },
  ssh: { name: "Terminale remoto", proto: 6, port: 22, text: "Ancora **6**, quindi TCP. Ma la porta è **22**: questa volta tocca al server SSH." },
  dns: { name: "Domanda DNS", proto: 17, port: 53, text: "Protocollo **17**: il contenuto va a UDP. La porta **53** è quella del server DNS." },
  ping: { name: "Ping", proto: 1, port: null, text: "Protocollo **1**: è un messaggio ICMP. Non ha nessuna porta, perché non è diretto a un programma: risponde il sistema operativo." },
};
const DESK = { 6: "TCP", 17: "UDP", 1: "ICMP" }, APP = { 443: "server web", 22: "server SSH", 53: "server DNS" };
export const deliver = ({ proto, port }) => [DESK[proto], port ? APP[port] : "sistema operativo"];
const Tube = ({ pts, on, color }) => { const d = "M" + pts.map((p) => p.join(" ")).join("L"); return <g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke={on ? color : "#4b5c70"} strokeWidth={15} opacity={on ? 0.9 : 0.75} /><path d={d} stroke="#0e1a28" strokeWidth={11} /><path d={d} stroke="#cfe3ff" strokeWidth={1.6} opacity={0.35} transform="translate(-3 -3)" /></g>; };
function Glue() {
  const [k, setK] = useState("web"), m = MAIL[k], s = useStepper(3, { ms: 1100 }), t = s.t;
  return (
    <>
      <Toggle label="Che cosa arriva" value={k} onChange={(v) => { setK(v); s.restart(); }} options={Object.entries(MAIL).map(([id, x]) => [id, x.name])} />
      <Scene h={(w, n) => (n ? 356 : 392)} label={m.text.replace(/\*\*/g, "")}>
        {(w, n) => {
          const W = n ? w - 14 : Math.min(700, w - 170), l = n ? 7 : (w - W) / 2 + 30, col = W / 4, F = n ? [42, 140, 236, 320] : [50, 158, 262, 352], X = (i) => l + (i + 0.5) * col, desk = [l + (n ? 44 : 104), F[3] - (n ? 30 : 36)], office = { 6: l + col, 17: X(2), 1: X(3) }, apps = { 443: 0, 22: 1, 53: 2 }, ox = office[m.proto], floor = F[2] - (n ? 26 : 32), low = F[2] + 17, high = F[1] + 17;
          const up = (x) => [[desk[0], desk[1] - 12], [desk[0], low], [x, low], [x, floor]], top = (port) => [[office[port === 53 ? 17 : 6], floor - 16], [office[port === 53 ? 17 : 6], high], [X(apps[port]), high], [X(apps[port]), F[1] - 20]];
          const a = clamp(t), b = clamp(t - 1), c = clamp(t - 2), seg = b > 0 && b < 1 ? along(up(ox), ease(b)) : [ox, floor], data = m.port ? along(top(m.port), ease(c)) : null;
          const plate = (x, y, v, on, color, bw = 40) => <g><rect x={x - bw / 2} y={y - 11} width={bw} height={21} rx={3} fill={on ? color : "#2a323d"} stroke="#c3cbd5" strokeWidth={0.8} /><text x={x} y={y + 4.6} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={on ? "#0b0f16" : "#e6edf3"} style={mono}>{v}</text></g>;
          return (
            <>
              <rect x={-20} y={F[3]} width={w + 40} height={60} fill="#141a22" /><line x1={-20} x2={w + 20} y1={F[3]} y2={F[3]} stroke="#4b5665" strokeWidth={2} />
              <Shadow x={l + W / 2} y={F[3] + 2} w={W * 1.05} /><polygon points={`${l - 10},${F[0]} ${l + W / 2},${F[0] - (n ? 32 : 38)} ${l + W + 10},${F[0]}`} fill="#3c4756" /><text x={l + W / 2} y={F[0] - 9} textAnchor="middle" fontSize={14} fontWeight={600} fill="#e6edf3">il computer che riceve</text>
              <rect x={l} y={F[0]} width={W} height={F[1] - F[0]} fill="#152238" stroke="#36506f" /><rect x={l} y={F[1]} width={W} height={F[2] - F[1]} fill="#1f2937" stroke="#3a4350" /><rect x={l} y={F[2]} width={W} height={F[3] - F[2]} fill="#1a1f27" stroke="#3a4350" />
              {[1, 2, 3].map((i) => <line key={i} x1={l + i * col} x2={l + i * col} y1={F[0]} y2={F[1]} stroke="#36506f" />)}{[2, 3].map((i) => <line key={i} x1={l + i * col} x2={l + i * col} y1={F[1]} y2={F[2]} stroke="#4b5665" />)}
              {[6, 17, 1].map((q) => <Tube key={q} pts={up(office[q])} color={C.server} />)}{[443, 22, 53].map((q) => <Tube key={q} pts={top(q)} color={C.ok} />)}
              {t >= 1 && <Tube pts={up(ox)} on color={C.server} />}{t >= 2 && m.port && <Tube pts={top(m.port)} on color={C.ok} />}
              {[["web", 443, "#5b4a8f"], ["SSH", 22, "#2f5f95"], ["DNS", 53, "#2c7a55"]].map(([name, port, color], i) => { const on = port === m.port && t >= 3; return <g key={port}><rect x={l + i * col + 4} y={F[0] + 4} width={col - 8} height={F[1] - F[0] - 8} rx={4} fill="none" stroke={on ? C.ok : "none"} strokeWidth={2.4} /><text x={X(i)} y={F[0] + 22} textAnchor="middle" fontSize={n ? 13 : 14.5} fontWeight={600} fill="#e6edf3">{n ? name : `server ${name}`}</text><Door x={X(i) - (n ? 12 : 18)} y={F[1]} h={n ? 44 : 54} color={color} open={on} />{plate(X(i) + (n ? 22 : 38), F[1] - (n ? 56 : 44), port, on, C.ok, n ? 36 : 44)}</g>; })}
              <text x={X(3)} y={F[0] + (n ? 46 : 52)} textAnchor="middle" fontSize={13} fill="#8b949e">{n ? "nessun" : "nessun programma"}</text><text x={X(3)} y={F[0] + (n ? 62 : 70)} textAnchor="middle" fontSize={13} fill="#8b949e">{n ? "programma" : "ascolta i ping"}</text>
              {[[6, "TCP", "#7c5cbf"], [17, "UDP", "#1f7a8c"], [1, "ICMP", "#8a6d1f"]].map(([q, name, shirt]) => { const x = office[q], on = q === m.proto && t >= 2, side = n ? 26 : 42; return <g key={q}><rect x={q === 6 ? l + 4 : x - col / 2 + 4} y={F[1] + 4} width={(q === 6 ? 2 : 1) * col - 8} height={F[2] - F[1] - 8} rx={4} fill="none" stroke={on ? C.server : "none"} strokeWidth={2.4} /><Person x={x - side} y={F[2]} h={n ? 48 : 60} shirt={shirt} armR={on ? 62 : 20} /><text x={x + (n ? 26 : 44)} y={F[2] - (n ? 42 : 46)} textAnchor="middle" fontSize={n ? 13 : 15} fontWeight={700} fill="#e6edf3">{name}</text>{plate(x + (n ? 26 : 44), F[2] - (n ? 24 : 24), q, on, C.server, n ? 30 : 36)}</g>; })}
              <Person x={desk[0] - (n ? 28 : 54)} y={F[3]} h={n ? 50 : 62} shirt={C.client} armR={t >= 0.9 ? 60 : 20} /><rect x={desk[0] - (n ? 16 : 34)} y={desk[1] + 12} width={n ? 58 : 96} height={7} rx={2} fill="url(#t-wood)" stroke="#4a2f17" /><rect x={desk[0] - (n ? 12 : 28)} y={desk[1] + 19} width={5} height={F[3] - desk[1] - 19} fill="#5a3a1e" /><rect x={desk[0] + (n ? 33 : 50)} y={desk[1] + 19} width={5} height={F[3] - desk[1] - 19} fill="#5a3a1e" />
              <text x={l + W * (n ? 0.68 : 0.62)} y={F[2] + (n ? 52 : 54)} textAnchor="middle" fontSize={n ? 13 : 15} fontWeight={700} fill="#e6edf3">livello di rete: IP</text><text x={l + W * (n ? 0.68 : 0.62)} y={F[2] + (n ? 70 : 74)} textAnchor="middle" fontSize={13} fill={t >= 1 ? "#c4b5fd" : "#8b949e"}>{`legge «protocollo ${m.proto}»`}</text>
              <Datagram x={lerp(n ? -30 : -40, desk[0] + 12, ease(a))} y={lerp(F[3] - 24, desk[1] - (n ? 2 : 6), ease(a))} w={n ? 40 : 58} color={C.client} />
              {b > 0 && (c === 0 || !m.port) && <Letter x={seg[0]} y={seg[1]} w={n ? 22 : 28} color={C.server} />}{data && c > 0 && c < 1 && <Letter x={data[0]} y={data[1]} w={n ? 20 : 24} color={C.ok} />}
              {t >= 3 && <Check x={m.port ? X(apps[m.port]) + (n ? 26 : 48) : ox - (n ? 2 : 6)} y={m.port ? F[0] + (n ? 78 : 40) - (n ? 0 : 6) : F[1] + (n ? 14 : 18)} r={8} />}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={m.text} /></p>
    </>
  );
}

// ---- 4.3.1: ricalcolare a ogni tappa ---------------------------------------------------------------------------------------------
const WORD = ["versione, TOS", "lunghezza", "identific.", "flag, offset", "TTL, prot.", "checksum", "origine", "origine", "destin.", "destin."];
export function hops(k, spoiled) {                                                // come esce il datagramma dal router k (0 = alla partenza)
  if (!spoiled || k < 3) return { w: header(64 - k), ok: true };
  const w = [...header(62)]; w[8] ^= 0x0010;                                      // un bit della destinazione cambia sul cavo fra il secondo e il terzo router
  return { w, ok: intact(w) };
}
function Resum() {
  const [bad, setBad] = useState(false), s = useStepper(4, { ms: 1100 }), k = Math.min(4, Math.floor(s.t + 1e-6)), f = s.t - k, stop = bad && s.t >= 3, r = hops(stop ? 3 : k, bad), before = hops(Math.max(0, (stop ? 3 : k) - 1), bad).w, hurt = bad && s.t > 2.5;
  return (
    <>
      <Tick checked={bad} onChange={(v) => { setBad(v); s.restart(); }}>Un bit si rovina fra il secondo e il terzo router</Tick>
      <Scene h={(w, n) => (n ? 176 : 206)} label={stop ? "Il terzo router trova un errore e butta il datagramma" : `Dopo ${k} router il TTL vale ${64 - k}`}>
        {(w, n) => {
          const X = (i) => lerp(n ? 28 : 70, w - (n ? 26 : 62), i / 4), y = n ? 128 : 140, at = stop ? 3 : Math.min(4, s.t), x = Math.min(X(at), X(4) - (n ? 44 : 78)), ttl = 64 - (stop ? 2 : k);
          return (
            <>
              <Cable points={[[X(0), y - 14], [X(4), y - 14]]} w={8} color={C.client} />{bad && <><path d={`M${X(2.5)} ${y - 44}l-7 16h7l-5 15l15 -19h-8l6 -12z`} fill="#facc15" stroke="#0b0f16" /></>}
              <Laptop x={X(0)} y={y + 8} w={n ? 48 : 92} /><Rack x={X(4)} y={y + 8} h={n ? 62 : 86} />{[1, 2, 3].map((i) => <g key={i}><Router x={X(i)} y={y + 10} h={n ? 42 : 56} />{!n && <Label x={X(i)} y={y + 34}>{`router ${i}`}</Label>}</g>)}
              <Datagram x={x} y={n ? 46 : 48} w={n ? 62 : 86} color={hurt ? C.bad : C.client} /><Label x={x} y={n ? 80 : 90} bold color="#fcd34d">{`TTL ${ttl}`}</Label>{stop && <Cross x={x} y={n ? 46 : 48} r={16} />}
            </>
          );
        }}
      </Scene>
      <div className="tenw" aria-label="Le dieci parole dell'header">{r.w.map((x, i) => <span key={i} data-on={(k > 0 && !stop && x !== before[i]) ? "" : undefined} data-bad={stop && i === 8 ? "" : undefined}><b>{hex(x)}</b><small>{WORD[i]}</small></span>)}</div>
      <Stepper s={s} />
      <p className="now"><Inline text={stop ? "La somma non torna più: un bit della destinazione è cambiato. Il router **butta il datagramma**, che altrimenti andrebbe alla persona sbagliata." : k === 0 ? "Il mittente calcola il checksum sulle dieci parole dell'header e lo scrive nella sesta." : k === 4 ? "Arrivato. L'host controlla un'ultima volta: la somma torna." : `Il router ${k} controlla che la somma torni, toglie 1 al TTL, **ricalcola il checksum** e lo riscrive. In giallo le due parole cambiate.`} /></p>
    </>
  );
}

export const scenes = { svincoli: () => <><Defs3 /><Crossroads /></>, datagramma: V4, ttl: () => <><Defs3 /><Loop /></>, traceroute: () => <><Defs3 /><Probe /></>, protocollo: () => <><Defs3 /><Glue /></>, "checksum-ip": () => <><Defs3 /><Resum /></> };

export const checks = [
  { name: "Bolzano–Milano in linea d'aria, circa 200 km", got: () => Math.round(km("bolzano", "milano") / 10) * 10, want: 200 },
  { name: "la strada più corta per Londra", got: () => trip("bolzano", "londra", ""), want: ["bolzano", "monaco", "francoforte", "amsterdam", "londra"] },
  { name: "con un guasto la strada cambia, e resta tutta collegata", got: () => LINKS.every((l) => Object.keys(tables("londra", l)).length === 10) && trip("bolzano", "londra", "francoforte-amsterdam").includes("parigi"), want: true },
  { name: "checksum dell'header: la somma torna", got: () => [64, 63, 1].map((t) => intact(header(t))), want: [true, true, true] },
  { name: "esempio noto: checksum b861", got: () => { const w = [0x4500, 0x0073, 0, 0x4000, 0x4011, 0, 0xc0a8, 0x0001, 0xc0a8, 0x00c7]; return hex(csum(w)); }, want: "b861" },
  { name: "TTL e checksum sono le sole parole che cambiano", got: () => header(63).map((x, i) => (x !== header(64)[i] ? i : null)).filter((x) => x !== null), want: [4, 5] },
  { name: "un bit rovinato si scopre", got: () => hops(3, true).ok, want: false },
  { name: "con TTL 12 in giro ce ne sono al massimo 8", got: () => Math.max(...Array.from({ length: 200 }, (_, i) => ring({ ttl: 12, t: i / 2 }).alive.length)), want: 8 },
  { name: "senza TTL non si ferma nessuno", got: () => { const r = ring({ ttl: 0, t: 48 }); return [r.alive.length, r.dead]; }, want: [29, 0] },
  { name: "6 è TCP, 17 è UDP", got: () => [deliver(MAIL.web), deliver(MAIL.dns)], want: [["TCP", "server web"], ["UDP", "server DNS"]] },
  { name: "traceroute: 4 salti", got: () => PATH.length - 1, want: 4 },
];

export const style = headerStyle + `
.tut .now{min-height:52px;margin:14px 0 0;color:var(--text)}
.tut .bytes{display:flex;flex-wrap:wrap;gap:2px 0}.tut .bytes span{padding:1px 5px;border-radius:3px}.tut .bytes span[data-on]{background:var(--blue);color:#010409}
.tut .tenw{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:5px;margin:4px 0 12px}.tut .tenw span{padding:7px 4px;border-radius:6px;background:#0a0e14;border:1px solid var(--line);text-align:center}.tut .tenw b{display:block;font:600 16px "JetBrains Mono",monospace;color:var(--head)}.tut .tenw small{display:block;font-size:13px;line-height:1.2;color:var(--dim)}
.tut .tenw span[data-on]{border-color:var(--amber);background:#2a1f08}.tut .tenw span[data-on] b{color:var(--amber)}.tut .tenw span[data-bad]{border-color:var(--red);background:#3b1214}.tut .tenw span[data-bad] b{color:var(--red)}
@media(max-width:860px){.tut .tenw{grid-template-columns:repeat(5,minmax(0,1fr))}.tut .tenw span{padding:7px 1px}}
`;

const P0 = "Apertura", P1 = "4.3.1 Il datagramma";
export const lessons = [
  {
    id: "inizio", n: "", part: P0, title: "Prima di cominciare", subtitle: "Che cosa fa il livello di rete, e le idee che il capitolo dà per note", pages: "1",
    open: `Nel [capitolo 3](https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH) due programmi si parlavano come se fra loro ci fosse un filo. TCP chiudeva i dati in un segmento, lo passava alla rete e si fidava: in qualche modo sarebbe arrivato **al computer giusto, fra miliardi**. Questo capitolo guarda dentro quel «in qualche modo». È il mestiere del **livello di rete**, e il protocollo che lo svolge si chiama **IP** (*Internet Protocol*).`,
    blocks: [
      { type: "text", ref: "start", title: "Come procede il capitolo", body: `Il libro dedica al livello di rete due capitoli. Il quarto, questo, segue un pacchetto **attraverso un router**. Il quinto spiega come i router si mettono d'accordo sulle strade. Del quarto hai scelto la sezione 4.3, quella su IP:

• **4.3.1** com'è fatto un pacchetto IP;
• **4.3.2** come si danno gli indirizzi, dai grandi blocchi fino al tuo portatile;
• **4.3.3** come fa una casa intera a usare un indirizzo solo;
• **4.3.4** la nuova versione, IPv6, e perché ci mette tanto ad arrivare.

Le sezioni 4.1 e 4.2 spiegano che cosa fa il livello di rete e com'è fatto un router. Qui non ci sono, ma quattro loro idee servono da subito. Sono in questa pagina.` },
      { type: "text", title: "Il datagramma e il router", body: `Il pacchetto del livello di rete si chiama **datagramma**. È una busta: fuori ci sono l'indirizzo di chi spedisce e quello di chi riceve, dentro c'è il segmento TCP o UDP.

A portarla sono i **router**. Un router è un computer fatto per un lavoro solo. Ha tanti cavi attaccati, prende un datagramma che entra da uno e lo rimanda fuori da un altro, un passo più vicino alla meta. Fra te e un sito ce ne sono spesso una decina. Per scegliere l'uscita gli basta quello che c'è scritto fuori: la busta non la apre.` },
      { type: "text", title: "Due lavori diversi", body: `Quando si parla di router si confondono sempre due parole.

**Inoltro** (*forwarding*) è quello che **un** router fa con **un** datagramma: arriva, guarda la destinazione, sceglie l'uscita. Dura miliardesimi di secondo e se ne occupa un circuito.

**Instradamento** (*routing*) è decidere la strada intera, dalla partenza all'arrivo. Riguarda tutti i router insieme, richiede secondi, e lo fa un programma.

Il libro lo spiega con un viaggio in macchina. L'inoltro è imboccare lo svincolo giusto quando ci arrivi. L'instradamento è aver studiato la cartina prima di partire. In mezzo c'è l'oggetto che li unisce, la **tabella di inoltro**: l'instradamento la scrive, l'inoltro la legge. È il cartello allo svincolo.` },
      { type: "scene", id: "svincoli", title: "Un cartello a ogni svincolo", intro: "Segui il datagramma da Bolzano a Londra, una tappa alla volta. Poi interrompi un collegamento e guarda quali cartelli cambiano." },
      { type: "text", title: "Nessuna promessa", body: `L'ultima idea l'hai già incontrata nel capitolo 3. Il servizio di IP si chiama **best effort**, «faccio quello che posso». Non garantisce che il datagramma arrivi, né che arrivi presto, né che due datagrammi arrivino nell'ordine in cui sono partiti. Se la coda di un router è piena, il datagramma viene buttato e nessuno avvisa il mittente.

Sembra poco, ma ha un vantaggio: una rete che promette poco si può costruire sopra qualunque cosa, fibra, radio o satellite. A rimediare ci pensa chi sta sopra, per esempio TCP.` },
      { type: "check", id: "c-tabella", q: "Un router è appena stato acceso e la sua tabella di inoltro è ancora vuota. Arriva un datagramma. Che cosa succede?", answer: 1, options: [
        ["Il router calcola la strada migliore e lo inoltra", "Calcolare la strada è instradamento: lo fa un programma, con calma, parlando con gli altri router. L'inoltro legge la tabella e basta."],
        ["Non sa dove mandarlo, e lo butta", "Senza una riga che corrisponda non c'è un'uscita da scegliere. Il servizio è best effort: succede, e il mittente deve cavarsela."],
        ["Lo manda fuori da tutte le uscite, così prima o poi arriva", "È quello che fa uno switch quando non sa dove sta un computer, ma dentro una rete locale. Se lo facessero i router, ogni datagramma riempirebbe Internet di copie."]] },
    ],
    recap: ["Un router prende un datagramma da un cavo e lo rimanda fuori da un altro, leggendo solo la destinazione.", "L'instradamento scrive i cartelli, l'inoltro li legge.", "IP fa quello che può: niente garanzie su arrivo, tempi e ordine."],
    words: [["Datagramma", "Il pacchetto del livello di rete: un header con gli indirizzi, e i dati."], ["Router", "La macchina che riceve datagrammi da un collegamento e li rimanda su un altro."], ["Inoltro (forwarding)", "Dentro un router, il passaggio di un datagramma dall'ingresso all'uscita giusta."], ["Instradamento (routing)", "Il calcolo delle strade per tutta la rete, che produce le tabelle."], ["Tabella di inoltro", "L'elenco che dice a un router quale uscita usare per ogni destinazione."], ["Best effort", "Un servizio che ci prova, senza garantire niente."]],
  },
  {
    id: "4.3.1", n: "4.3.1", part: P1, title: "Il datagramma IPv4", subtitle: "Una busta con quattordici caselle", pages: "1–3",
    open: `Un router ha davanti una fila di bit e pochi miliardesimi di secondo per decidere che cosa farne. Da dove comincia a leggere? In che punto sta l'indirizzo? Deve saperlo prima, e deve saperlo allo stesso modo ogni altro router del mondo. Per questo la busta ha **una forma fissa**, decisa nel 1981 e rimasta quella. Un elenco di campi promette noia. Prova a leggerlo così: ogni casella è la risposta a un problema, e metà di questo capitolo nasce da una di loro.`,
    blocks: [
      { type: "text", ref: "4.3", title: "Due versioni dello stesso protocollo", body: `Di IP ne girano due. La **versione 4**, IPv4, è quella del 1981 ([RFC 791](https://www.rfc-editor.org/rfc/rfc791)), ed è quella che usi da sempre. La **versione 6**, IPv6, è nata per prenderne il posto: la vediamo per ultima, in [4.3.4](#4.3.4).

In mezzo c'è la parte più lunga, gli **indirizzi**. Sembra burocrazia, ma su questo il libro è netto: chi padroneggia gli indirizzi ha capito il livello di rete.` },
      { type: "text", ref: "4.3.1", title: "Fuori e dentro la busta", body: `Un datagramma ha due parti. L'**header** (intestazione) è quello che scriveresti fuori dalla busta, e di solito misura **20 byte**: cinque righe da 32 bit. I **dati** sono quello che c'è dentro.

Qui sotto ce n'è uno intero, con i suoi byte. Porta un pezzo di pagina web.` },
      { type: "scene", id: "datagramma", fig: "4.17", title: "Il datagramma, casella per casella", intro: "Tocca un campo, oppure scorrili con le frecce. In fondo si accendono i byte che gli corrispondono.", caption: "Ogni riga è larga 32 bit. Gli indirizzi sono quelli riservati agli esempi, il checksum è calcolato davvero." },
      { type: "text", title: "Come leggere il resto", body: `**Versione** (4 bit). Sta per prima perché decide il senso di tutto quello che segue: IPv4 e IPv6 hanno buste diverse, e il router deve sapere quale ha davanti prima di andare avanti.

**Lunghezza dell'header** (4 bit). In fondo all'header IPv4 possono esserci delle opzioni, quindi non è sempre lungo uguale. Questo numero dice dove finisce, cioè dove cominciano i dati. Le opzioni non le usa quasi nessuno, e per questo quasi sempre sono 20 byte.` },
      { type: "text", title: "Quanta fretta ha", body: `**Tipo di servizio** (TOS, 8 bit). Una telefonata e il download di un file non hanno le stesse esigenze, e qui si può scrivere di quale delle due si tratta. Che cosa farne non lo stabilisce IP: è una decisione di chi amministra quel router. Può far passare avanti le telefonate, oppure ignorare il campo.

Due degli otto bit hanno un compito a parte. Un router con la coda che si allunga può accenderli per avvisare che c'è congestione, prima di dover buttare qualcosa. Si chiama ECN, ed è spiegato nella sezione 3.7.` },
      { type: "text", title: "Quanto è grande", body: `**Lunghezza totale** (16 bit). Conta i byte di header e dati insieme. Con 16 bit si arriva a **65.535**, ma datagrammi così grandi non se ne vedono: di rado superano i **1.500 byte**. Il motivo sta un piano più in basso. Il datagramma viaggia dentro un frame, e un frame Ethernet porta al massimo 1.500 byte.` },
      { type: "text", title: "E se non ci sta", body: `Un collegamento lungo la strada può essere più stretto degli altri. IPv4 permette al router di **fare a pezzi** il datagramma: è la **frammentazione**. Ogni pezzo viaggia per conto suo, e a rimetterli insieme è solo l'host di destinazione, prima di passare i dati al trasporto.

Servono tre campi: l'**identificatore** (di quale datagramma faceva parte questo pezzo), i **flag** (ce ne sono altri dopo?) e l'**offset** (in che punto va rimesso). Il libro si ferma qui, e un motivo c'è: IPv6 ha tolto questo lavoro ai router. In [4.3.4](#4.3.4b) si capisce perché.` },
      { type: "work", body: "Una connessione si apre, le richieste piccole funzionano, ma le risposte grandi restano appese. Sospetta la dimensione dei datagrammi. TCP di solito accende il flag «non dividermi», e una VPN o una rete di container toglie a ogni datagramma qualche decina di byte: quelli da 1.500 non passano più. Il router li butta e manda un avviso. Se un firewall blocca gli avvisi, il mittente non lo saprà mai." },
      { type: "check", id: "c-lunghezza", q: "Il campo «lunghezza dell'header» di un datagramma vale 6. Quanti byte di opzioni porta?", answer: 0, options: [
        ["4 byte", "Il campo conta righe da 4 byte: 6 × 4 = 24. Venti sono la parte fissa, ne restano quattro."],
        ["24 byte", "Ventiquattro è tutto l'header. Le opzioni sono solo quello che avanza oltre i primi venti."],
        ["6 byte", "Il campo non conta byte, conta righe da 32 bit. Con 4 bit si arriva a 15, e un header da 15 byte non esiste."],
        ["Nessuno", "Senza opzioni varrebbe 5, cioè 5 × 4 = 20 byte."]] },
    ],
    recap: ["Header di 20 byte, poi i dati. I router leggono solo l'header.", "La versione sta per prima, perché decide come leggere il resto.", "Il massimo sarebbe 65.535 byte, in pratica sono 1.500."],
    words: [["Header", "La parte del datagramma che la rete legge: indirizzi, lunghezze, controlli."], ["TOS (tipo di servizio)", "Il campo che distingue i datagrammi con fretta dagli altri. Oggi quei bit si chiamano DSCP ed ECN."], ["Frammentazione", "Dividere un datagramma troppo grande in più datagrammi piccoli."], ["Frame", "Il pacchetto del livello di collegamento, per esempio Ethernet, che contiene il datagramma per un tratto di strada."]],
  },
  {
    id: "4.3.1b", n: "4.3.1", part: P1, title: "Il datagramma in viaggio", subtitle: "I campi che lavorano a ogni tappa", pages: "3–4",
    open: `Le caselle viste finora si leggono e basta. Quelle che restano fanno qualcosa lungo la strada. Una impedisce a un datagramma di girare **per sempre**. Una dice a chi consegnare il contenuto, una volta arrivati. Una scopre se per strada qualcosa si è rovinato e, proprio per colpa della prima, va riscritta a ogni tappa. Le prendiamo nell'ordine della busta. Alla fine facciamo il conto: quanto pesa tutta questa carta?`,
    blocks: [
      { type: "text", ref: "4.3.1", title: "TTL: una scadenza", body: `Le tabelle dei router si aggiornano una alla volta, e per un po' possono contraddirsi. A crede che la strada passi per B, B per C, e C rimanda tutto ad A. È un **anello** (*routing loop*). Un datagramma che ci cade dentro non ne uscirebbe più.

Il campo **TTL** (*time to live*, tempo di vita) gli dà una scadenza. Ogni router che lo attraversa **toglie 1**. Quando si arriva a **0**, il router deve buttarlo. A dispetto del nome non misura il tempo: conta i router.` },
      { type: "scene", id: "ttl", title: "Tre router che si rimandano la palla", intro: "Entra un datagramma nuovo ogni pochi istanti. Togli il TTL e guarda i cavi." },
      { type: "text", title: "Un trucco nato da qui", body: `Un router che butta un datagramma scaduto di solito avvisa chi l'ha spedito, con un messaggino chiamato **ICMP** (è nel capitolo 5 del libro). Qualcuno ha pensato di approfittarne. Spedisco apposta un datagramma con TTL 1: mi risponde il primo router. Con TTL 2 risponde il secondo. E così via, fino in fondo. Il programma si chiama **traceroute**, e disegna la strada fra te e una macchina qualsiasi.` },
      { type: "scene", id: "traceroute", title: "Scoprire la strada a colpi di TTL", intro: "Aumenta il TTL di partenza e guarda chi risponde." },
      { type: "work", body: "`ping` stampa il TTL della risposta. Linux e macOS partono da 64, Windows da 128: se leggi `ttl=57`, la risposta ha probabilmente attraversato 7 router. Per seguire una strada nel tempo, e vedere **dove** si perdono i pacchetti, usa `mtr`: è un traceroute che non si ferma." },
      { type: "text", title: "Protocollo: a chi va il contenuto", body: `Questo campo serve a viaggio finito. L'host apre la busta e deve sapere a chi dare quello che c'è dentro. Il numero lo dice: **6** vuol dire TCP, **17** UDP. (L'[elenco completo](https://www.iana.org/assignments/protocol-numbers/protocol-numbers.xhtml) lo tiene IANA.)

Assomiglia al numero di porta, e il libro usa la stessa immagine per tutti e due: sono la **colla** fra un livello e l'altro. Il numero di protocollo attacca la rete al trasporto, il numero di porta attacca il trasporto all'applicazione. Un piano più in basso succede ancora: anche il frame ha un campo che dice «qui dentro c'è un datagramma IP».` },
      { type: "scene", id: "protocollo", title: "Due smistamenti, uno dopo l'altro", intro: "Scegli che cosa arriva e seguilo fino al programma." },
      { type: "text", title: "Checksum dell'header: rifarlo ogni volta", body: `Si prendono i byte dell'header a due a due, come numeri, e si sommano. Il metodo è quello del [checksum di UDP](https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH): il riporto rientra da destra, e alla fine si capovolgono i bit. Ogni router rifà il conto sul datagramma che gli arriva. Se non torna, di solito lo butta.

C'è però una conseguenza curiosa. Il router ha appena cambiato il TTL, e a volte anche le opzioni, quindi il checksum scritto sulla busta **non vale più**. Deve calcolarne uno nuovo e scriverlo al posto del vecchio, e così a ogni tappa. Siccome sono sempre gli stessi conti, esistono metodi per farli in fretta ([RFC 1071](https://www.rfc-editor.org/rfc/rfc1071)).` },
      { type: "scene", id: "checksum-ip", title: "Due parole cambiano, otto no", intro: "Segui i dieci numeri dell'header da un router all'altro. Poi rovina un bit." },
      { type: "text", title: "Perché controllare due volte", body: `TCP e UDP hanno già un checksum loro. Perché IP ne vuole un altro? Le ragioni sono due.

Primo, proteggono cose diverse. Quello di IP copre **solo l'header**, quello del trasporto tutto il segmento, dati compresi.

Secondo, IP e TCP non sono legati fra loro. TCP potrebbe viaggiare sopra una rete che non è IP (il libro cita ATM), e IP può portare dati che non vanno né a TCP né a UDP. Ognuno deve potersi proteggere da solo.` },
      { type: "text", title: "Indirizzi, opzioni, dati", body: `**Indirizzo di origine e indirizzo di destinazione** (32 bit ciascuno). Li scrive l'host che crea il datagramma: il proprio, e quello del destinatario **finale**, di solito appena chiesto al DNS. Ai prossimi dedichiamo tutta la [4.3.2](#4.3.2).

**Opzioni**. Permettono di allungare l'header, e sono pensate per casi rari. Il guaio è che basta la possibilità: i dati non cominciano sempre nello stesso punto, e un datagramma può costare al router più lavoro di un altro. Per macchine che devono correre è un problema, e IPv6 le ha tolte dall'header.

**Dati**, o *payload*. La ragione per cui la busta esiste. Quasi sempre è un segmento TCP o UDP, ma può essere altro: per esempio un messaggio ICMP come quello di traceroute.` },
      { type: "text", title: "Il conto della carta", body: `Senza opzioni l'header IP occupa **20 byte**. Se dentro c'è TCP, se ne aggiungono altri **20**. Ogni datagramma si porta quindi dietro **40 byte** prima del primo byte utile. Su un datagramma da 1.500 è meno del 3%. Su una lettera battuta in un terminale remoto sono 40 byte per spedirne uno.` },
      { type: "rule", body: "Sulla busta c'è scritta la meta, mai la prossima tappa. Quella la sceglie ogni router, leggendo la sua tabella." },
      { type: "check", id: "c-ttl", q: "Un datagramma parte con TTL 10. Fra lui e la destinazione ci sono esattamente 10 router. Arriva?", answer: 2, options: [
        ["Sì, il TTL basta giusto giusto", "Manca di uno. Il decimo router toglie l'ultimo punto, trova 0 e deve buttarlo. Con 11 sarebbe arrivato."],
        ["Dipende da quanto ci mette", "Il TTL non misura il tempo. Conta i router, veloci o lenti che siano."],
        ["No, lo butta il decimo router", "Il decimo router toglie 1, arriva a 0 e lo butta. Per attraversare 10 router serve almeno 11."]] },
      { type: "check", id: "c-ricalcolo", q: "Perché ogni router deve scrivere un checksum nuovo?", answer: 1, options: [
        ["Perché deve correggere gli errori capitati sul cavo", "Un checksum scopre gli errori, non li corregge. Se qualcosa non torna, il datagramma si butta."],
        ["Perché ha cambiato il TTL, e il vecchio checksum non corrisponde più", "Anche un solo byte diverso nell'header cambia la somma. Il router controlla quello vecchio, toglie 1 al TTL, poi scrive quello nuovo."],
        ["Perché ha cambiato l'indirizzo di destinazione con quello del prossimo router", "La destinazione resta quella finale per tutto il viaggio. A cambiare è il TTL."]] },
    ],
    recap: ["Il TTL scende di 1 a ogni router, e a 0 il datagramma si butta: così un anello non riempie la rete.", "Il numero di protocollo dice a chi dare il contenuto: 6 è TCP, 17 è UDP.", "Il checksum copre solo l'header, e va riscritto a ogni router perché cambia il TTL.", "IP più TCP fanno 40 byte di intestazioni per ogni datagramma."],
    words: [["TTL", "Quanti router può ancora attraversare un datagramma prima di essere buttato."], ["Anello (routing loop)", "Router con tabelle in disaccordo che si rimandano lo stesso datagramma."], ["ICMP", "Il protocollo dei messaggi di servizio della rete: datagramma scaduto, destinazione irraggiungibile, ping."], ["Numero di protocollo", "Il campo che dice a quale protocollo va il contenuto del datagramma."], ["Payload", "I dati trasportati, tolte le intestazioni."]],
  },
];
