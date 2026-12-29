// Capitolo 1, 1.4.3: il ritardo da un capo all'altro, e traceroute
import { useMemo, useState } from "react";
import { C, Hint, Inline, Slider, Stats, Stepper, Story, Toggle, Trace, clamp, ease, lerp, num, useStepper } from "base";
import { Glow, Label, Laptop, Letter, MapView, Photo, Pin, Rack, Router, Scene, distance } from "kit";
import { MAPS } from "./maps.js";
import { Clock, Defs1, Pkt, TONE, mono, polyline } from "./draw.jsx";
import { FIBRA, PKT, endToEnd, hops, prop, rateOf, rnd, time, trans, within } from "./time.js";
import { CH } from "./p14.jsx";

// ---- formula 1.2: tratto per tratto -------------------------------------------------------------------------------------------------
const KMS = [10, 50, 100, 200, 500, 1000, 2000], SPEED = [1e6, 10e6, 100e6, 1e9];
// Una strada vera, da casa a Bolzano fino in Virginia. Le distanze sono quelle delle carte del corso, le code sono inventate.
export const TRIP = [
  { km: 4, rate: 100e6, queue: 0.9e-3, to: "centrale" }, { km: 280, rate: 100e9, queue: 0.2e-3, to: "Milano" }, { km: 510, rate: 100e9, queue: 0, to: "Marsiglia" }, { km: 6590, rate: 100e9, queue: 0.1e-3, to: "Virginia Beach" }, { km: 270, rate: 100e9, queue: 0.4e-3, to: "Ashburn" },
];
function Legs() {
  const [mode, setMode] = useState("uguali"), [routers, setRouters] = useState(3), [k, setK] = useState(3), [r, setR] = useState(1), N = routers + 1;
  const list = useMemo(() => (mode === "veri" ? TRIP : Array.from({ length: N }, () => ({ km: KMS[k], rate: SPEED[r] }))), [mode, N, k, r]), path = useMemo(() => hops(list), [list]), total = path.at(-1).to, s = useStepper(100, { ms: 45 }), t = (s.t / 100) * total;
  const sum = (key) => path.reduce((a, p) => a + p[key], 0), change = (set) => (v) => { set(v); s.seek(100); };
  return (
    <>
      <Toggle value={mode} onChange={change(setMode)} options={[["uguali", "Tratti tutti uguali", "la formula 1.2"], ["veri", "Da Bolzano alla Virginia", "ogni tratto diverso, con le code"]]} />
      {mode === "uguali" && <><Slider label="Router in mezzo" min={0} max={5} value={routers} onChange={change(setRouters)} /><Slider label="Lunghezza di un tratto" min={0} max={KMS.length - 1} value={k} show={`${num(KMS[k])} km`} onChange={change(setK)} /><Slider label="Velocità dei collegamenti" min={0} max={3} value={r} show={rateOf(SPEED[r])} onChange={change(setR)} /></>}
      <Scene h={(w) => (w < 620 ? 372 : 404)} label={`${list.length} tratti: il pacchetto arriva dopo ${time(total)}`}>
        {(w, _, H) => {
          const n = w < 620, M = list.length, l = n ? 34 : 74, right = w - (n ? 30 : 66), x = Array.from({ length: M + 1 }, (_, i) => lerp(l, right, i / M)), G = n ? 74 : 96, top = G + 26, bot = H - 14, Y = (v) => top + ((bot - top) * v) / total, bw = n ? 8 : 12;
          const names = mode === "veri" ? ["Bolzano", ...list.map((q) => q.to)] : [n ? "tu" : "mittente", ...Array.from({ length: M - 1 }, (_, i) => (n || M > 4 ? `${i + 1}` : `router ${i + 1}`)), n ? "server" : "destinatario"];
          return (
            <>
              {x.map((a, i) => (i === 0 ? <Laptop key={i} x={a} y={G} w={n ? 54 : 96}>{(p, q) => <Photo x={0} y={0} w={p} h={q} seed={1} />}</Laptop> : i === M ? <Rack key={i} x={a} y={G} h={n ? 56 : 84} /> : <Router key={i} x={a} y={G} h={n ? 38 : 62} seed={i} />))}
              {x.map((a, i) => <g key={i}><line x1={a} x2={a} y1={top} y2={bot} stroke="#2a3340" strokeWidth={2} />{(!n || mode === "uguali" || i === 0 || i === M || i === 2) && <Label x={a} y={G + 17} color="#c9d1d9">{n && names[i] === "Marsiglia" ? "" : names[i]}</Label>}</g>)}
              {path.map((p, i) => {
                const a = p.from + p.proc + p.queue, b = a + p.trans, e = p.to, cut = (v) => Y(Math.min(v, t)), x0 = x[i] + bw / 2, x1 = x[i + 1] - bw / 2, f = p.prop ? clamp((t - a) / p.prop) : 1, g = p.prop ? clamp((t - b) / p.prop) : 1;
                if (t < p.from) return null;
                return (
                  <g key={i}>
                    {t > a && <polygon points={[[x0, Y(a)], [lerp(x0, x1, f), Y(a + p.prop * f)], ...(t > a + p.prop ? [[x1, Y(Math.min(t, e))]] : []), ...(g > 0 ? [[lerp(x0, x1, g), Y(b + p.prop * g)]] : []), [x0, Y(Math.min(t, b))]].map((q) => q.join(",")).join(" ")} fill={TONE.trans} opacity={0.24} />}
                    {t > a && <path d={`M${x0} ${Y(a)}L${lerp(x0, x1, f)} ${Y(a + p.prop * f)}`} stroke={TONE.trans} strokeWidth={1.6} />}{t > b && <path d={`M${x0} ${Y(b)}L${lerp(x0, x1, g)} ${Y(b + p.prop * g)}`} stroke={TONE.prop} strokeWidth={2.2} />}
                    {p.queue > 0 && <rect x={x[i] - bw / 2} y={Y(p.from)} width={bw} height={Math.max(2, cut(a) - Y(p.from))} fill={TONE.queue} />}
                    {t > a && <rect x={x[i] - bw / 2} y={Y(a)} width={bw} height={Math.max(1.6, cut(b) - Y(a))} fill={TONE.trans} />}
                    {t > b && <rect x={x[i + 1] - bw / 2} y={Y(b)} width={bw} height={Math.max(1.6, cut(e) - Y(b))} fill={TONE.prop} />}
                  </g>
                );
              })}
              <path d={`M4 ${Y(t)}H${w - 4}`} stroke="#fff" strokeOpacity={0.5} strokeWidth={1} strokeDasharray="4 4" /><Label x={n && s.t > 34 ? 6 : w - 6} y={s.t < 10 ? Y(t) + 17 : Y(t) - 6} anchor={n && s.t > 34 ? "start" : "end"} bold color="#e2e8f0">{time(t)}</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[time(total), "da un capo all'altro"], [time(sum("trans")), "trasmissione", TONE.trans], [time(sum("prop")), "propagazione", TONE.prop], ...(mode === "veri" ? [[time(sum("queue")), "code", TONE.queue]] : []), [time(sum("proc")), "elaborazione", TONE.proc]]} />
      <Trace>{mode === "veri" ? path.map((p, i) => `fino a ${list[i].to.padEnd(15)} ${time(p.to - p.from)}`).join("\n") : `N x (d_proc + L/R + d_prop)\n${N} x (1 µs + ${time(path[0].trans)} + ${time(path[0].prop)}) = ${time(total)}`}</Trace>
      <Hint>Il tempo scorre verso il basso. In azzurro il pacchetto che esce, in verde l'ultimo bit che viaggia. L'elaborazione c'è, ma è troppo piccola per vederla.</Hint>
    </>
  );
}

// ---- traceroute: un pacchetto segnato per ogni router ----------------------------------------------------------------------------------
const NAMES = ["casa.example", "bz1.provider.example", "mi4.provider.example", "www.negozio.example"], KM = [0.02, 14, 280, 640];
// andata e ritorno nella fibra, un po' di lavoro, e la coda trovata in quel momento
export const echo = (k, attempt) => { const r = rnd(97 * (k + 1) + 13 * attempt), d = KM.slice(0, k + 1).reduce((a, b) => a + b, 0); return 2 * prop(d) * 1000 + 1.1 + 0.2 * k + 2.4 * r() ** 2; };
const probeTold = [
  "Vuoi sapere per dove passa la strada verso `www.negozio.example`, e quanto tempo costa ogni pezzo. In mezzo ci sono tre router, e non sono tuoi.",
  "Parte un pacchetto segnato **1**, indirizzato al negozio. Il primo router lo riceve, legge 1, e **non lo inoltra**: rimanda un messaggio che dice chi è. Il cronometro si ferma.",
  "Parte il pacchetto **2**. Il primo router lo lascia passare. Il secondo lo ferma, e risponde.",
  "Il pacchetto **3** arriva al terzo router, e succede lo stesso.",
  "Il pacchetto **4** arriva fino al negozio, che risponde anche lui. La strada è ricostruita: quattro pacchetti, quattro tempi.",
  "Traceroute rifà tutto **tre volte**, perché la coda cambia da un momento all'altro. Per questo ogni riga finisce con tre tempi. In tutto sono `3 · N` pacchetti: qui dodici.",
];
// Il risultato di traceroute, fin dove è arrivato il racconto. Sul telefono i tre tempi non stanno accanto al nome: vanno sotto.
const table = (t, i, narrow) => `$ traceroute www.negozio.example\n${NAMES.map((name, k) => {
  if (!(i > k + 1 || (i === k + 1 && t >= k + 0.96))) return `${k + 1}  …`;
  const times = [0, 1, 2].slice(0, i >= 5 ? 3 : 1).map((a) => `${num(echo(k, a), 1)} ms`).join("  ");
  return narrow && i >= 5 ? `${k + 1}  ${name}\n   ${times}` : `${k + 1}  ${name.padEnd(21)} ${times}`;
}).join("\n")}`;
function Probes() {
  return (
    <Story frames={probeTold} ms={2000}>
      {(t, i) => (
        <>
          <Scene h={(w) => (w < 620 ? 200 : 234)} label="Il portatile manda un pacchetto segnato per ogni router; il router che lo ferma rimanda il suo nome">
            {(w, _, H) => {
              const n = w < 620, G = H - 30, x = Array.from({ length: 5 }, (_, k) => lerp(n ? 38 : 80, w - (n ? 34 : 66), k / 4)), f = i ? clamp(t - i + 1) : 0, k = Math.min(i, 4), go = i >= 1 && i <= 4 ? clamp(f / 0.46) : 0, back = i >= 1 && i <= 4 ? clamp((f - 0.54) / 0.42) : 0, y1 = G - (n ? 62 : 92), y2 = G - (n ? 88 : 124), at = lerp(x[0], x[k], ease(go)), home = lerp(x[k], x[0], ease(back));
              return (
                <>
                  <rect x={0} y={G} width={w} height={H - G} fill="url(#k-floor)" /><line x1={0} x2={w} y1={G} y2={G} stroke="#ffffff14" />
                  {x.slice(1).map((b, q) => <path key={q} d={`M${x[q]} ${G - 12}H${b}`} stroke="#39434f" strokeWidth={n ? 5 : 7} />)}{x.slice(1).map((b, q) => <path key={q} d={`M${x[q]} ${G - 12}H${b}`} stroke="#7d8590" strokeWidth={1.6} />)}
                  {i >= 1 && i <= 4 && <><path d={`M${x[0]} ${y1}H${at}`} stroke={C.client} strokeWidth={2} strokeDasharray="5 5" opacity={0.6} />{back > 0 && <path d={`M${x[k]} ${y2}H${home}`} stroke={C.ok} strokeWidth={2} strokeDasharray="5 5" opacity={0.7} />}</>}
                  <Laptop x={x[0]} y={G} w={n ? 62 : 112}>{(a, b) => <rect width={a} height={b} fill="#0b0f16" />}</Laptop>
                  {[1, 2, 3].map((q) => <g key={q}>{i === q && f > 0.44 && <Glow x={x[q]} y={G - (n ? 24 : 36)} r={n ? 40 : 62} color={C.ok} opacity={0.6} />}<Router x={x[q]} y={G} h={n ? 46 : 72} seed={q} /></g>)}
                  {i === 4 && f > 0.44 && <Glow x={x[4]} y={G - (n ? 34 : 50)} r={n ? 46 : 70} color={C.ok} opacity={0.6} />}<Rack x={x[4]} y={G} h={n ? 68 : 102} />
                  {i >= 1 && i <= 4 && go < 1 && <Pkt x={at} y={y1} w={n ? 34 : 46} n={n ? undefined : i} color={C.client} dim />}{i >= 1 && i <= 4 && n && go < 1 && <Label x={at} y={y1 - 15} bold>{i}</Label>}
                  {back > 0 && back < 1 && <Letter x={home} y={y2} color={C.ok} w={n ? 24 : 30} label={n ? undefined : "sono io"} />}
                  {i >= 1 && i <= 4 && <><Clock x={n ? 22 : 34} y={n ? 26 : 32} r={n ? 14 : 18} f={clamp(f / 0.96) * 0.999} color={C.client} /><Label x={n ? 44 : 62} y={n ? 31 : 38} anchor="start" bold color="#e2e8f0">{f >= 0.96 ? `${num(echo(i - 1, 0), 1)} ms` : `pacchetto ${i}`}</Label></>}
                  {i === 5 && [1, 2, 3, 4].map((q) => <g key={q}>{[0, 1, 2].map((a) => (f > (a + 1) * 0.25 ? <Pkt key={a} x={x[q] + (a - 1) * (n ? 13 : 27)} y={G - (n ? (q === 4 ? 84 : 62) : q === 4 ? 122 : 92)} w={n ? 11 : 23} color={C.client} dim /> : null))}</g>)}
                  <Label x={x[0]} y={H - 9}>tu</Label>{[1, 2, 3].map((q) => <Label key={q} x={x[q]} y={H - 9}>{n ? `${q}` : `router ${q}`}</Label>)}<Label x={x[4]} y={H - 9}>{n ? "negozio" : "il negozio"}</Label>
                </>
              );
            }}
          </Scene>
          <div className="largo"><Trace>{table(t, i, false)}</Trace></div><div className="stretto"><Trace>{table(t, i, true)}</Trace></div>
        </>
      )}
    </Story>
  );
}

// ---- la traccia stampata nel libro, sulla carta -------------------------------------------------------------------------------------------
// Tempi in ms, come nel libro a pagina 8; null: nessuna risposta
export const ROWS = [
  ["gw-vlan-2451.cs.umass.edu", "128.119.245.1", [1.899, 3.266, 3.28]], ["j-cs-gw-int-10-240.cs.umass.edu", "10.119.240.254", [1.296, 1.276, 1.245]], ["n5-rt-1-1-xe-2-1-0.gw.umass.edu", "128.119.3.33", [2.237, 2.217, 2.187]], ["core1-rt-et-5-2-0.gw.umass.edu", "128.119.0.9", [0.351, 0.392, 0.38]], ["border1-rt-et-5-0-0.gw.umass.edu", "192.80.83.102", [0.345, 0.345, 0.344]],
  ["nox300gw1-umass-re.nox.org", "192.5.89.101", [3.26, 0.416, 3.127]], ["nox300gw1-umass-re.nox.org", "192.5.89.101", [3.165, 7.326, 7.311]], [null, "198.71.45.237", [77.826, 77.246, 77.744]], ["renater-lb1-gw.mx1.par.fr.geant.net", "62.40.124.70", [79.357, 77.729, 79.152]], [null, "193.51.180.109", [78.379, 79.936, 80.042]], [null, "193.51.180.109", [null, 80.64, null]], [null, "195.221.127.182", [null, 78.408, null]], [null, "195.221.127.182", [80.686, 80.796, 78.434]], ["r-upmc1.reseau.jussieu.fr", "134.157.254.10", [78.399, null, 81.353]],
];
export const best = (k) => Math.min(...ROWS[k][2].filter((v) => v !== null));
const SAYS = [
  "Dentro l'università, ad Amherst. È il router più vicino, eppure non è il più svelto a rispondere.", "Ancora l'università. L'indirizzo comincia per 10: è uno di quelli privati, che valgono solo dentro una rete.", "Ancora il campus: `umass.edu`.", "Più lontano del primo, e risponde cinque volte più in fretta. Rispondere a traceroute non è il mestiere di un router: lo fa quando ha tempo.", "L'ultimo dell'università. Si chiama `border`, confine: da qui si esce.",
  "NoX è la rete delle università del New England. Un tentativo è tornato in 0,416 ms: chi ha risposto sta a meno di 42 km.", "Stesso nome e stesso indirizzo della riga 6. Le righe non sono sempre router diversi.", "**Da 3 a 77 ms in un passo solo.** In mezzo c'è l'Atlantico. Il router non ha un nome, ma il tempo dice da che parte dell'oceano sta.", "Il nome aiuta: `par.fr` è Parigi, e `geant.net` è la rete che unisce le università europee.", "Siamo in Francia, e il tempo quasi non cambia più: gli ultimi router sono vicini fra loro.", "Lo stesso indirizzo della riga 10. Due tentativi su tre non hanno avuto risposta: sono gli **asterischi**.", "78,4 ms, **meno** della riga 11. Andando avanti non ci si avvicina: è la coda che è cambiata.", "Lo stesso indirizzo della riga 12, e tempi un po' più lunghi.", "`jussieu.fr` è il campus dell'università, a Parigi. Arrivati.",
];
const A = MAPS.atlantico, RAD = Math.PI / 180, L0 = -34, P0 = 46;
// La stessa proiezione della carta: serve per disegnare un cerchio sulla Terra, che sulla carta non è un cerchio
const project = ([lon, lat]) => { const { r, x, y } = A.sphere, a = (lon - L0) * RAD, b = lat * RAD, c = P0 * RAD; return Math.sin(c) * Math.sin(b) + Math.cos(c) * Math.cos(b) * Math.cos(a) < 0.02 ? null : [x + r * Math.cos(b) * Math.sin(a), y - r * (Math.cos(c) * Math.sin(b) - Math.sin(c) * Math.cos(b) * Math.cos(a))]; };
const around = ([lon, lat], km, n = 120) => Array.from({ length: n + 1 }, (_, i) => { const d = km / 6371, g = (i / n) * 2 * Math.PI, b = lat * RAD, p = Math.asin(Math.sin(b) * Math.cos(d) + Math.cos(b) * Math.sin(d) * Math.cos(g)); return [lon + Math.atan2(Math.sin(g) * Math.sin(d) * Math.cos(b), Math.cos(d) - Math.sin(b) * Math.sin(p)) / RAD, p / RAD]; });
function Real() {
  const [k, setK] = useState(7), [name, addr, times] = ROWS[k], ms = best(k), km = within(ms / 1000), sea = k >= 7;
  return (
    <>
      <Slider label="Riga del risultato" min={1} max={14} value={k + 1} onChange={(v) => setK(v - 1)} />
      <MapView map={A} areas={{ Massachusetts: C.client, France: C.ok }} zoom={{ x: 10, y: 0, w: 880, h: 400 }} label={`Riga ${k + 1}: chi ha risposto in ${num(ms, 1)} ms sta entro ${num(Math.round(km))} km da Amherst`}>
        {(at, go, w, n) => {
          const ring = around(A.lonlat.amherst, km).map(project), all = ring.every(Boolean), route = Array.from({ length: 81 }, (_, i) => go("mare", i / 80)), p = at("amherst"), q = at("parigi"), small = Math.max(km / 9, n ? 5 : 8);
          return (
            <>
              {km > 200 ? <path d={`${polyline((all ? ring : ring.filter(Boolean)).map((g) => at(g)))}z`} fill={TONE.prop} opacity={0.13} stroke={TONE.prop} strokeWidth={2.4} strokeOpacity={1} /> : <circle cx={p[0]} cy={p[1]} r={small} fill={TONE.prop} fillOpacity={0.2} stroke={TONE.prop} strokeWidth={2} />}
              <path d={polyline(route)} fill="none" stroke="#05080c" strokeWidth={n ? 4 : 6} /><path d={polyline(route)} fill="none" stroke={sea ? TONE.prop : "#55657a"} strokeWidth={n ? 1.8 : 2.6} strokeDasharray={sea ? undefined : "4 6"} />
              <Pin p={p} label="Amherst" bold dx={n ? -2 : 4} dy={n ? 22 : 26} anchor="start" r={n ? 3.6 : 5} />{sea && <Glow x={q[0]} y={q[1]} r={n ? 16 : 26} color={C.ok} />}<Pin p={q} label={sea && k === 7 ? "Parigi, forse" : "Parigi"} bold={sea} color={sea ? C.ok : "#8b98a8"} dx={n ? 0 : 4} dy={n ? 22 : 26} anchor="middle" r={n ? 3.6 : 5} />
              <Label x={n ? w / 2 : w * 0.48} y={n ? 22 : 40} size={n ? 14 : 16} bold color="#e2e8f0">{km < 1000 ? `chi ha risposto è a meno di ${num(Math.round(km))} km` : n ? `a meno di ${num(Math.round(km / 100) * 100)} km di fibra` : `chi ha risposto è a meno di ${num(Math.round(km / 100) * 100)} km di fibra`}</Label>
            </>
          );
        }}
      </MapView>
      <div style={{ height: 12 }} />
      <Scene h={(w) => (w < 620 ? 168 : 186)} label="I tre tempi di ogni riga, in millisecondi">
        {(w, _, H) => {
          const n = w < 620, l = n ? 32 : 46, r = w - 8, b = H - 26, X = (i) => l + ((i + 0.5) * (r - l)) / 14, Y = (v) => b - (v / 90) * (b - 20);
          return (
            <>
              <text x={n ? 2 : l} y={13} fontSize={13} fill="#8b949e">ms, andata e ritorno</text>{[0, 40, 80].map((v) => <g key={v}><line x1={l} x2={r} y1={Y(v)} y2={Y(v)} stroke="#ffffff12" /><text x={l - 7} y={Y(v) + 4.5} textAnchor="end" fontSize={13} fill="#8b949e">{v}</text></g>)}
              <rect x={X(k) - (r - l) / 28} y={18} width={(r - l) / 14} height={b - 18} fill={C.client} opacity={0.16} />
              {ROWS.map(([, , v], i) => <g key={i} onClick={() => setK(i)} style={{ cursor: "pointer" }}><rect x={X(i) - (r - l) / 28} y={18} width={(r - l) / 14} height={H - 18} fill="transparent" />{v.map((m, j) => (m === null ? <text key={j} x={X(i) + (j - 1) * (n ? 6 : 13)} y={b - 6} textAnchor="middle" fontSize={16} fontWeight={700} fill={C.bad} aria-hidden="true">*</text> : <circle key={j} cx={X(i) + (j - 1) * (n ? 6 : 13)} cy={Y(m)} r={n ? 3 : 4.4} fill={i === k ? "#fff" : C.client} stroke="#0b0f16" strokeWidth={0.8} />))}<text x={X(i)} y={H - 8} textAnchor="middle" fontSize={13} fontWeight={i === k ? 700 : 400} fill={i === k ? "#fff" : "#8b949e"}>{i + 1}</text></g>)}
            </>
          );
        }}
      </Scene>
      <Trace>{`${k + 1}  ${name || addr} (${addr})\n   ${times.map((v) => (v === null ? "*" : `${num(v, 3)} ms`)).join("  ")}`}</Trace>
      <Hint><Say text={SAYS[k]} /></Hint>
    </>
  );
}
const Say = ({ text }) => <span style={{ display: "block", minHeight: 50 }}><Inline text={text} /></span>;

const wrap = (S) => () => <><Defs1 /><S /></>;
export const style = `.tut .stretto{display:none}@media(max-width:500px){.tut .largo{display:none}.tut .stretto{display:block}}`;
export const scenes = { tappe: wrap(Legs), sonde: wrap(Probes), traccia: wrap(Real) };
export const checks = [
  { name: "libro, formula 1.2: 4 tratti da 1,2 + 1 ms", got: () => Math.round(1e4 * endToEnd({ links: 4, rate: 10e6, km: 200 })) / 10, want: 8.8 },
  { name: "senza viaggio e senza elaborazione torna la 1.1, N x L/R", got: () => 1000 * endToEnd({ links: 3, rate: 1e6, km: 0 }), want: 36, tol: 1e-9 },
  { name: "la somma tratto per tratto dà la formula", got: () => 1000 * hops(Array(4).fill({ km: 200, rate: 10e6, proc: 0 })).at(-1).to, want: 8.8, tol: 1e-9 },
  { name: "Bolzano–Virginia: circa 40 ms di sola andata", got: () => Math.round(1000 * hops(TRIP).at(-1).to), want: 40 },
  { name: "libro, p. 8-9: fra la riga 7 e la 8 c'è l'oceano, 74 ms", got: () => Math.round(best(7) - best(6)), want: 74 },
  { name: "libro, p. 9: la riga 12 è più veloce della 11", got: () => best(11) < best(10), want: true },
  { name: "0,416 ms: meno di 42 km. 77,2 ms: meno di 7.700", got: () => [Math.ceil(within(best(5) / 1000)), Math.round(within(best(7) / 1000) / 100) * 100], want: [42, 7700] },
  { name: "Amherst–Parigi in linea d'aria sta dentro il limite", got: () => Math.round(distance(A.lonlat.amherst, A.lonlat.parigi) / 100) * 100 < within(best(8) / 1000), want: true },
  { name: "14 righe, 11 indirizzi diversi", got: () => [ROWS.length, new Set(ROWS.map((r) => r[1])).size], want: [14, 11] },
  { name: "N+1: 51 viaggi da 2 ms", got: () => 51 * 2, want: 102 },
];

const P3 = "1.4.3 Da un capo all'altro", R6814 = "https://www.rfc-editor.org/rfc/rfc6814", AMITIE = "https://newsroom.orange.com/?p=15525", RAS = "https://archive.nanog.org/meetings/nanog47/presentations/Sunday/RAS_Traceroute_N47_Sun.pdf";
export const lessons = [
  {
    id: "1.4.3", n: "1.4.3", part: P3, title: "Da un capo all'altro", subtitle: "La somma di tutte le tappe", pages: "7",
    open: `Fin qui abbiamo guardato un router solo. Un pacchetto vero ne attraversa una decina, e a ognuno ricomincia da capo: elaborazione, coda, trasmissione, propagazione. **Quanto fa in tutto?** Se la rete è scarica il conto sta in una riga. È la stessa formula con cui abbiamo cominciato, con due pezzi in più.`,
    blocks: [
      { type: "text", ref: "1.4.3", title: "N tratti uguali", body: `Fra partenza e arrivo ci sono \`N−1\` router, quindi \`N\` collegamenti. Supponi che siano tutti uguali, e che in coda non ci sia nessuno. Ogni tratto costa elaborazione, trasmissione e propagazione, compreso il primo, quello che parte dal tuo computer. Il **ritardo da un capo all'altro** (*end-to-end delay*) è

\`d_end-end = N · (d_proc + d_trans + d_prop)\`

con \`d_trans\` che vale sempre \`L/R\`. Nel libro è la formula 1.2. È la 1.1, cioè \`N · L/R\`, con dentro anche il viaggio e il lavoro dei router.` },
      { type: "scene", id: "tappe", title: "Un pacchetto, una scala di ritardi", intro: "Aggiungi router, allunga i tratti, cambia la velocità. Guarda che cosa fa crescere la scala.", caption: "Un pacchetto da 1.500 byte. Nel viaggio verso la Virginia le code sono inventate, le distanze no." },
      { type: "text", title: "Quando i tratti sono diversi", body: `Nella realtà non ce ne sono due uguali, e la coda c'è. Il libro lascia a te la versione completa, che è solo più lunga da scrivere: si fa il conto di ogni nodo con i suoi numeri, si aggiunge la sua coda media, e si somma tutto. È il secondo pulsante della figura. Un tratto solo, quello sotto l'oceano, si prende quasi tutto il tempo.` },
      { type: "check", id: "c-tappe", q: "Fra il tuo computer e il server ci sono tre router. Ogni collegamento è da 10 Mbps e lungo 200 km, e la rete è scarica. Quanto ci mette un pacchetto da 1.500 byte?", answer: 1, options: [
        ["6,6 ms", "Hai contato tre tratti. Tre router vogliono dire quattro collegamenti: c'è anche quello che parte da te."],
        ["8,8 ms", "Quattro tratti, ognuno con 1,2 ms di trasmissione e 1 ms di propagazione."],
        ["5,2 ms", "Hai contato la trasmissione una volta sola. Ogni router raccoglie il pacchetto e lo spinge fuori di nuovo: `L/R` si paga a ogni tratto."]] },
      { type: "work", body: "Le chiamate una dopo l'altra fanno la stessa somma. Una pagina che legge 50 ordini, e poi il cliente di ognuno, uno alla volta, fa 51 viaggi verso il database. A 2 ms l'uno sono 102 ms, anche se ogni query è velocissima. È il problema N+1: una query sola con un `join` paga il viaggio una volta." },
    ],
    recap: ["Con `N` tratti uguali e nessuna coda: `N · (d_proc + d_trans + d_prop)`.", "`N−1` router vogliono dire `N` collegamenti: anche il mittente spinge fuori i bit.", "Se i tratti sono diversi si sommano uno per uno, coda compresa. Di solito uno solo pesa davvero."],
    words: [["Ritardo da un capo all'altro (end-to-end)", "Il tempo dalla partenza di un pacchetto all'arrivo del suo ultimo bit."]],
  },
  {
    id: "1.4.3b", n: "1.4.3", part: P3, title: "Traceroute: chiederlo alla rete", subtitle: "Un pacchetto segnato per ogni router", pages: "7–9",
    open: `La formula dice quanto *dovrebbe* metterci un pacchetto. E sulla rete vera? I router in mezzo non sono tuoi, non ci puoi entrare, non sai nemmeno quanti sono. C'è però un programma che riesce a farsi rispondere da ognuno, con un trucco semplice. Si chiama **traceroute**, gira su qualunque computer collegato a Internet, e probabilmente sul tuo c'è già. Su Windows il comando è \`tracert\`.`,
    blocks: [
      { type: "text", ref: "1.4.3+1", title: "Un numero per ogni router", body: `Tu scrivi il nome di una destinazione. Il programma spedisce da quella parte una serie di pacchetti speciali, segnati 1, 2, 3 e così via, tutti con l'indirizzo della destinazione. Il router numero *n* riceve il pacchetto segnato *n* e **non lo inoltra**: rimanda al mittente un breve messaggio che dice chi è. Lo stesso fa la destinazione con l'ultimo.

Il mittente segna quanto passa fra la partenza di un pacchetto e l'arrivo della risposta. Quindi sono tempi di **andata e ritorno** (*round-trip delay*).` },
      { type: "scene", id: "sonde", title: "Quattro pacchetti, quattro risposte", intro: "Segui i pacchetti uno alla volta. Sotto, il risultato si riempie una riga per volta." },
      { type: "text", title: "Che cos'è quel numero", body: `È un campo dell'intestazione, il **TTL**. Ogni router lo diminuisce di uno; chi lo porta a zero butta il pacchetto e avvisa il mittente. Serve a fermare i pacchetti che girano in tondo, e traceroute lo sfrutta per un altro scopo. Lo vedi da vicino nel [capitolo 4](${CH[4]}).` },
      { type: "text", title: "Una traccia vera, dal Massachusetts a Parigi", body: `Il libro ne stampa una, partita dall'università del Massachusetts, ad Amherst, e diretta alla Sorbona. Ogni riga ha sei colonne: il numero, il nome del router, il suo indirizzo, e i tre tempi. Se un tentativo resta senza risposta, al suo posto c'è un asterisco.` },
      { type: "scene", id: "traccia", title: "Quattordici righe e un oceano", intro: "Scorri le righe. Il cerchio verde segna fin dove può trovarsi chi ha risposto in quel tempo.", caption: "Nomi, indirizzi e tempi sono quelli del libro. Il cerchio è un conto nostro: metà del tempo migliore, a 200 km al millisecondo. Dalla riga 8 in poi è più grande della carta. Il percorso sul mare è indicativo." },
      { type: "text", title: "Che cosa racconta", body: `• **C'è un oceano.** Dalla riga 7 alla riga 8 si passa da 3 a 77 millisecondi. È una fibra sotto l'Atlantico: tanta distanza, tanta propagazione.
• **Si va avanti e ci si mette meno.** La riga 12 è più veloce della 11. Non è un errore: ogni tempo comprende la coda trovata in quel momento, e la coda cambia.
• **Dentro c'è tutto.** Trasmissione, propagazione, elaborazione e coda, all'andata e al ritorno.` },
      { type: "text", title: "Che cosa si può aggiungere", body: `• **Il tempo mette un limite alla distanza.** In 0,416 ms la luce nella fibra fa 83 km, fra andata e ritorno. Quindi chi ha risposto alla riga 6 sta a meno di 42 km, qualunque cosa faccia pensare il suo nome.
• **Le righe non sono router.** Il libro parla di quattordici router. Ma la 6 e la 7 hanno lo stesso indirizzo, e così la 10 e la 11, la 12 e la 13: gli indirizzi diversi sono undici.
• **Il nome non viaggia.** Il libro scrive che il router risponde con il suo nome e il suo indirizzo. Nella risposta c'è solo l'indirizzo: il nome lo cerca il programma nel DNS. Nove righe su quattordici ce l'hanno. Dove il DNS non lo sa, come alla 8, trovi l'indirizzo due volte.
• **Rispondere non è inoltrare.** Un router passa i pacchetti degli altri con un chip fatto apposta. Alle sonde di traceroute [risponde a parte](${RAS}), quando ha tempo. Per questo il primo router, il più vicino, qui è più lento del quarto.` },
      { type: "check", id: "c-traccia", q: "Un utente ti manda un traceroute verso il tuo server. La riga 5 dice 180 ms. Le righe dalla 6 alla 9 dicono 20 ms, e la 9 sei tu. Dov'è il problema?", answer: 2, options: [
        ["Nel router 5: è intasato", "Se lo fosse, i pacchetti diretti alle righe 6, 7, 8 e 9 lo attraverserebbero, e tarderebbero anche loro."],
        ["Fra il router 5 e il 6", "Un tratto lento rallenterebbe tutte le righe dopo, non una sola."],
        ["Da nessuna parte", "Chi lo attraversa arriva in 20 ms. Il router 5 è solo lento a rispondere alle sonde."]] },
      { type: "today", body: `Per i dettagli il libro rimanda alla RFC 1393. Quella però proponeva un traceroute diverso, con un'opzione apposta nell'intestazione IP. Non è mai entrata nell'uso, e dal 2012 è [fra i documenti storici](${R6814}). Anche la strada oggi potrebbe essere un'altra: dal 2023 il cavo [Amitié](${AMITIE}) parte da Lynn, vicino a Boston, e arriva direttamente in Francia.` },
      { type: "work", body: "`mtr -rwc 100 nome.example` ripete la traccia cento volte, e per ogni riga dà media e perdite. Leggi per prima **l'ultima riga**. Se lì va tutto bene, un router in mezzo che sembra lento o perde sonde non è un problema: sta facendo altro. Se preferisci una finestra con i grafici, il libro consiglia PingPlotter." },
    ],
    recap: ["Traceroute manda pacchetti segnati 1, 2, 3…: ognuno viene fermato da un router, che risponde.", "I tempi sono di andata e ritorno, e comprendono tutti e quattro i ritardi.", "Un salto che resta fino in fondo è distanza, oppure coda. Una riga lenta seguita da righe veloci non è un guasto."],
    words: [["Traceroute", "Il programma che ricostruisce i router fra te e una destinazione, con i tempi."], ["Andata e ritorno (round-trip)", "Il tempo dalla partenza di un pacchetto all'arrivo della risposta."], ["TTL", "Il numero nell'intestazione che ogni router diminuisce di uno. A zero, il pacchetto si butta."]],
  },
];
