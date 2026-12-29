// Sezione 6.6.2, prima parte: costi e reti di Clos, SDN, macchine virtuali che traslocano
import { memo, useState } from "react";
import { C, Inline, Stats, Stepper, Story, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Glow, Label, Laptop, Letter, Phone, Rack, Scene, Server, Shadow, along } from "kit";
import { Check, Cross, Defs3, Person, Screen, SwitchBox, Vm, mono } from "./draw.jsx";

const PINK = "#f472b6", PATHS = [C.client, C.cache, C.ok, PINK];

// ---- quanti contatti: un quadro solo, o una rete di Clos a tre stadi (Clos, 1953, con n = radice di N) ------------
export const crossbar = (N) => N * N;
export const clos = (N) => 6 * N ** 1.5 - 3 * N;

// Un quadro di contatti: righe e colonne di ottone, un puntino a ogni incrocio. on: [[riga, colonna, colore]]
const Grid = memo(function Grid({ x, y, s, n, on = [], frame = "#8d6a3b" }) {
  const g = s / (n + 1), l = x - s / 2, t = y - s / 2, dots = Array.from({ length: n * n }, (_, i) => `M${(l + g * (1 + (i % n))).toFixed(1)} ${(t + g * (1 + Math.floor(i / n))).toFixed(1)}h0`).join("");
  return (
    <g>
      <rect x={l - 3} y={t - 1} width={s + 9} height={s + 7} rx={4} fill="#000" opacity={0.35} /><rect x={l - 4} y={t - 4} width={s + 8} height={s + 8} rx={4} fill="url(#t-wood)" stroke="#4a2f17" /><rect x={l} y={t} width={s} height={s} rx={2} fill="#141009" stroke={frame} strokeWidth={0.8} />
      {Array.from({ length: n }, (_, i) => <path key={i} d={`M${l} ${t + g * (i + 1)}h${s}M${l + g * (i + 1)} ${t}v${s}`} stroke="#8f7434" strokeWidth={n > 8 ? 0.8 : 1.2} opacity={0.7} />)}
      <path d={dots} stroke="#e7cf7a" strokeWidth={Math.max(2, g * 0.26)} strokeLinecap="round" />
      {on.map(([r, c, color], i) => <g key={i}><path d={`M${l} ${t + g * (r + 1)}H${l + g * (c + 1)}V${t}`} fill="none" stroke={color} strokeWidth={2.4} opacity={0.9} /><circle cx={l + g * (c + 1)} cy={t + g * (r + 1)} r={Math.max(3, g * 0.3)} fill="#fff" stroke={color} strokeWidth={2} /></g>)}
    </g>
  );
});
const Telephone = memo(({ x, y, s = 1, color = "#1b222b" }) => <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx={0} cy={1} rx={19} ry={3} fill="#000" opacity={0.5} /><path d="M-15 0q0 -15 8 -18h14q8 3 8 18z" fill={color} stroke="#59636f" /><circle cx={0} cy={-8} r={5.6} fill="#c3cbd5" stroke="#0b0f16" />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={3.6 * Math.cos(i)} cy={-8 + 3.6 * Math.sin(i)} r={0.9} fill="#0b0f16" />)}<path d="M-17 -20q0 -6 7 -6h20q7 0 7 6l-7 1q-1 -3 -4 -3h-12q-3 0 -4 3z" fill={color} stroke="#8b98a8" /></g>);
const foldTold = [
  "Un centralino con sedici linee. Il quadro ha **un contatto per ogni coppia**, 16 × 16. Per far parlare la linea 3 con la 11 basta chiuderne uno.",
  "Clos lo divide in quadri piccoli, su **tre file**. Ognuno della prima fila è collegato a tutti quelli di mezzo, e quelli di mezzo a tutti gli ultimi.",
  "La telefonata adesso attraversa tre quadri. E quello di mezzo si può scegliere: qui ci sono **quattro strade** fra le stesse due linee.",
  "Ora piega il disegno a metà. In un data center chi riceve è anche chi trasmette: la terza fila **torna sopra la prima**.",
  "Giralo, e metti un rack sotto ogni quadro. È la rete della figura 6.31: i quadri sono diventati switch, e quelli di mezzo stanno in alto.",
];
function Fold() {
  return (
    <Story frames={foldTold} ms={1500}>
      {(t, i) => (
        <Scene h={(w, n) => (n ? 404 : 400)} label={foldTold[i].replace(/\*/g, "")}>
          {(w, n) => {
            const s = n ? 46 : 62, x = n ? [62, w / 2, w - 62] : [w / 2 - 230, w / 2, w / 2 + 230], y = (k) => (n ? 62 : 58) + k * (n ? 88 : 92), X = (k) => (n ? 44 + k * ((w - 88) / 3) : w / 2 + (k - 1.5) * 180), top = n ? 66 : 62, low = n ? 214 : 214, f1 = clamp(t), f3 = ease(clamp(t - 2)), f4 = ease(clamp(t - 3)), mixS = clamp((f4 - 0.55) * 2.4);
            const A = (k) => [lerp(x[0], X(k), f4), lerp(y(k), low, f4)], M = (k) => [lerp(lerp(x[1], w / 2, f3), X(k), f4), lerp(y(k), top, f4)], Z = (k) => [lerp(lerp(x[2], x[0], f3), X(k), f4), lerp(y(k), low, f4)];
            const paths = t >= 1.05 ? PATHS.slice(0, t < 1.99 ? 1 + Math.floor(clamp(t - 1) * 3.99) : 4) : [], from = 0, to = 2;
            const wire = (a, b, c, k, W = 1.5) => <path key={k} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke={c} strokeWidth={W} opacity={W > 2 ? 1 : 0.8} />;
            const ph = n ? 0.8 : 1.15;
            return (
              <>
                {f1 < 1 && <g opacity={1 - f1}><Grid x={w / 2} y={n ? 196 : 198} s={n ? 236 : 290} n={16} on={[[2, 10, C.client]]} /><Telephone x={w / 2 - (n ? 118 : 145) - (n ? 26 : 42)} y={(n ? 196 : 198) - (n ? 118 : 145) + (n ? 236 : 290) * (3 / 17) + 10} s={ph} /><Label x={w / 2 - (n ? 146 : 190)} y={(n ? 196 : 198) - (n ? 118 : 145) + (n ? 236 : 290) * (3 / 17) + 28}>3</Label><Telephone x={w / 2 - (n ? 118 : 145) + (n ? 236 : 290) * (11 / 17)} y={n ? 66 : 42} s={ph} /><Label x={w / 2 - (n ? 118 : 145) + (n ? 236 : 290) * (11 / 17) + 32} y={n ? 60 : 34} anchor="start">11</Label>{!n && <><Label x={w / 2 + 176} y={198} anchor="start" color="#fde68a" bold>256 contatti</Label></>}</g>}
                {f1 > 0 && (
                  <g opacity={f1}>
                    {[0, 1, 2, 3].flatMap((a) => [0, 1, 2, 3].flatMap((m) => [wire(A(a), M(m), "#5d6b7d", `a${a}${m}`), f3 < 1 && wire(M(m), Z(a), "#5d6b7d", `z${a}${m}`)]))}
                    {paths.map((c, m) => <g key={m}>{wire(A(from), M(m), "#05080c", "o1", 7)}{wire(M(m), Z(to), "#05080c", "o2", 7)}{wire(A(from), M(m), c, "c1", 3.6)}{wire(M(m), Z(to), c, "c2", 3.6)}</g>)}
                    {[0, 1, 2, 3].map((k) => <g key={k}>
                      {f3 < 1 && <g opacity={1 - f3 * 0.8}><Grid x={Z(k)[0]} y={Z(k)[1]} s={s} n={4} on={k === to && paths.length ? [[2, 1, paths.at(-1)]] : []} /></g>}
                      <g opacity={1 - mixS}><Grid x={A(k)[0]} y={A(k)[1]} s={s} n={4} on={k === from && paths.length ? [[1, 2, paths.at(-1)]] : []} /><Grid x={M(k)[0]} y={M(k)[1]} s={s} n={4} on={k < paths.length ? [[1, 1, paths[k]]] : []} /></g>
                      {mixS > 0 && <g opacity={mixS}><SwitchBox x={A(k)[0]} y={A(k)[1] + 12} w={n ? 70 : 124} h={n ? 18 : 24} /><SwitchBox x={M(k)[0]} y={M(k)[1] + 12} w={n ? 70 : 124} h={n ? 18 : 24} /><Rack x={X(k)} y={n ? 368 : 368} h={n ? 112 : 122} seed={k + 1} color={k === from || k === to ? C.client : C.server} /></g>}
                    </g>)}
                    {f3 === 0 && <><Telephone x={A(from)[0] - (n ? 42 : 66)} y={A(from)[1] + 8} s={ph} /><Telephone x={Z(to)[0] + (n ? 42 : 66)} y={Z(to)[1] + 8} s={ph} /><Label x={x[0]} y={n ? 24 : 18} color="#8b949e">{n ? "prima" : "prima fila"}</Label><Label x={x[1]} y={n ? 24 : 18} color="#8b949e">{n ? "in mezzo" : "fila di mezzo"}</Label><Label x={x[2]} y={n ? 24 : 18} color="#8b949e">{n ? "terza" : "terza fila"}</Label></>}
                    {f4 > 0.9 && <><Label x={w / 2} y={top - (n ? 34 : 38)} color="#8b949e">gli switch di mezzo</Label><Label x={w / 2} y={(n ? 368 : 368) + 22} color="#8b949e">ogni switch in basso con il suo rack</Label></>}
                  </g>
                )}
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- SDN: dove sta il cervello ------------------------------------------------------------------------------------------
const LINKS = [0, 1, 2, 3].flatMap((b) => [0, 1].map((t) => [b, t])), CUT = [1, 0];
export const reroute = (cut) => [0, 1, 2, 3].map((b) => LINKS.filter(([x, t]) => x === b && !(x === cut[0] && t === cut[1])).map(([, t]) => t));
function Brain() {
  const [mode, setMode] = useState("each"), s = useStepper(3, { ms: 1500, from: 0 }), t = s.t, i = Math.ceil(t - 1e-6), sdn = mode === "sdn";
  const told = sdn ? ["Gli switch non decidono niente: leggono la loro tabella e smistano. A scriverla è un programma, il **controller**, che vede tutta la rete.", "Un cavo si rompe. I due switch ai suoi capi lo segnalano al controller.", "Il controller rifà il calcolo **una volta sola**, con la mappa completa davanti.", "Poi riscrive le tabelle degli switch che devono cambiare strada. Gli altri non se ne accorgono."][i]
    : ["Ogni switch ha il suo programma, che parla con i vicini e si calcola le strade **da solo**.", "Un cavo si rompe. I due switch ai suoi capi lo dicono ai vicini, che lo ripetono agli altri.", "Quando la notizia ha fatto il giro, **ognuno rifà il calcolo** per conto suo.", "Alla fine le tabelle tornano d'accordo. Funziona, ma sono sei calcoli invece di uno, e nessuno ha mai visto la rete intera."][i];
  return (
    <>
      <Toggle label="Chi decide le strade" value={mode} onChange={(v) => { setMode(v); s.restart(); }} options={[["each", "Ogni switch da sé"], ["sdn", "Un controller", "SDN"]]} />
      <Scene h={(w, n) => (n ? (sdn ? 372 : 262) : 312)} label={told.replace(/\*/g, "")}>
        {(w, n) => {
          const wide = w >= 760, ox = n ? 0 : sdn ? (wide ? 90 : 62) : (w - 426) / 2, gp = n ? (w - 92) / 3 : wide ? 142 : sdn ? 92 : 142, bx = (k) => (n ? 46 : ox) + k * gp, tx = (k) => (n ? w * (0.3 + k * 0.4) : ox + gp * (0.77 + k * 1.46)), yb = n ? (sdn ? 340 : 216) : 262, yt = n ? (sdn ? 226 : 98) : 128, sw = n || (sdn && !wide) ? 74 : 112, sh = n ? 18 : 24, B = (k) => [bx(k), yb - sh / 2], T = (k) => [tx(k), yt - sh / 2], room = n ? [w / 2, 126] : [w - 134, 206], broken = t > 0.02;
          const think = !sdn && t > 1.02 && t < 2.6, cogs = (x, y, on) => <g transform={`translate(${x} ${y})`}><rect x={-13} y={-13} width={26} height={26} rx={4} fill={on ? C.cache : "#2b323c"} stroke="#0b0f16" /><path d="M-8 -17v4M0 -17v4M8 -17v4M-8 13v4M0 13v4M8 13v4M-17 -8h4M-17 0h4M-17 8h4M13 -8h4M13 0h4M13 8h4" stroke={on ? C.cache : "#59636f"} strokeWidth={2} /><circle r={5} fill="none" stroke="#0b0f16" strokeWidth={2} /></g>;
          const fly = (a, b, g, k, c = C.bad) => (g > 0 && g < 1 ? <Letter key={k} x={lerp(a[0], b[0], ease(g))} y={lerp(a[1], b[1], ease(g))} w={n ? 18 : 22} color={c} /> : null), ends = [B(CUT[0]), T(CUT[1])], brain = (p, on, k) => <g key={k}>{on && <Glow x={p[0]} y={p[1]} r={34} color={C.cache} />}{cogs(p[0], p[1], on)}</g>;
          return (
            <>
                            {LINKS.map(([b, k]) => { const cut = b === CUT[0] && k === CUT[1] && broken; return <g key={`${b}${k}`}>{cut ? <><path d={`M${B(b).join(" ")}L${T(k).join(" ")}`} stroke={C.bad} strokeWidth={2.4} strokeDasharray="4 6" opacity={0.7} /><Cross x={(B(b)[0] + T(k)[0]) / 2} y={(B(b)[1] + T(k)[1]) / 2} r={n ? 8 : 11} /></> : <Cable points={[B(b), T(k)]} w={4} color={C.client} lit={t >= 3 || !broken} />}</g>; })}
              {sdn && [0, 1, 2, 3].map((k) => <path key={k} d={`M${B(k).join(" ")}L${room[0]} ${room[1] - 20}`} stroke="#f59e0b" strokeWidth={1.3} strokeDasharray="2 6" opacity={0.5} />)}{sdn && [0, 1].map((k) => <path key={k} d={`M${T(k).join(" ")}L${room[0]} ${room[1] - 20}`} stroke="#f59e0b" strokeWidth={1.3} strokeDasharray="2 6" opacity={0.5} />)}
              {[0, 1, 2, 3].map((k) => <SwitchBox key={k} x={bx(k)} y={yb} w={sw} h={sh} glow={sdn && t >= 2.7 && k === CUT[0] ? C.ok : undefined} />)}{[0, 1].map((k) => <SwitchBox key={k} x={tx(k)} y={yt} w={sw} h={sh} glow={sdn && t >= 2.7 && k === CUT[1] ? C.ok : undefined} />)}
              {!sdn && [0, 1, 2, 3].map((k) => brain([bx(k), yb + (n ? 16 : 24)], think, `b${k}`))}{!sdn && [0, 1].map((k) => brain([tx(k), yt - sh - 24], think, `t${k}`))}
              {sdn ? <g><rect x={room[0] - (n ? 92 : 112)} y={room[1] - (n ? 104 : 134)} width={n ? 184 : 224} height={n ? 108 : 138} rx={5} fill="#0b2036" stroke={C.cache} strokeWidth={1.6} />{t > 1.02 && t < 2.3 && <Glow x={room[0]} y={room[1] - 60} r={90} color={C.cache} />}
                <rect x={room[0] - (n ? 82 : 100)} y={room[1] - (n ? 96 : 124)} width={n ? 112 : 136} height={n ? 58 : 76} rx={3} fill="#07101c" stroke="#59636f" />{(() => { const l = room[0] - (n ? 82 : 100), tt = room[1] - (n ? 96 : 124), W = n ? 112 : 136, Hh = n ? 58 : 76, p = (k) => [l + W * (0.14 + k * 0.24), tt + Hh * 0.78], q = (k) => [l + W * (0.32 + k * 0.36), tt + Hh * 0.24]; return <g>{LINKS.map(([b, k]) => <path key={`${b}${k}`} d={`M${p(b).join(" ")}L${q(k).join(" ")}`} stroke={b === CUT[0] && k === CUT[1] && t >= 0.95 ? C.bad : C.client} strokeWidth={1.3} strokeDasharray={b === CUT[0] && k === CUT[1] && t >= 0.95 ? "2 3" : undefined} />)}{[0, 1, 2, 3].map((k) => <circle key={k} cx={p(k)[0]} cy={p(k)[1]} r={2.8} fill="#e6edf3" />)}{[0, 1].map((k) => <circle key={k} cx={q(k)[0]} cy={q(k)[1]} r={2.8} fill="#e6edf3" />)}</g>; })()}
                <Person x={room[0] + (n ? 62 : 74)} y={room[1] + 3} h={n ? 62 : 84} shirt="#3f6b4f" armL={70} /><Label x={room[0]} y={room[1] + (n ? 22 : 24)} bold color="#fcd34d">controller</Label></g>
                : null}
              {sdn ? <>{fly(ends[0], [room[0], room[1] - 50], t < 1 ? clamp((t - 0.15) / 0.85) : 0, "r0")}{fly(ends[1], [room[0], room[1] - 50], t < 1 ? clamp((t - 0.15) / 0.85) : 0, "r1")}{fly([room[0], room[1] - 50], ends[0], t >= 2 ? clamp(t - 2) : 0, "w0", C.ok)}{fly([room[0], room[1] - 50], ends[1], t >= 2 ? clamp(t - 2) : 0, "w1", C.ok)}</>
                : t < 1 ? <>{fly(ends[0], T(1), clamp((t - 0.1) / 0.45), "m0")}{[0, 2, 3].map((k) => fly(ends[1], B(k), clamp((t - 0.1) / 0.45), `m${k}`))}{[0, 2, 3].map((k) => fly(T(1), B(k), clamp((t - 0.55) / 0.45), `n${k}`))}{[0, 3].map((k) => fly(B(k), T(1), clamp((t - 0.55) / 0.45), `q${k}`))}</> : null}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
    </>
  );
}

// ---- una macchina virtuale trasloca -----------------------------------------------------------------------------------------
export const VMIP = "10.0.1.5", NEWIP = "10.0.7.9";
export function follow(mode, moved) {                                       // dove finisce un pacchetto per 10.0.1.5
  const at = moved ? 7 : 1, sent = mode === "subnet" ? +VMIP.split(".")[2] : at;
  return { at, sent, found: at === sent };
}
function Move() {
  const [mode, setMode] = useState("subnet"), s = useStepper(4, { ms: 1500, from: 0 }), t = s.t, i = Math.ceil(t - 1e-6), flat = mode === "flat", moved = t >= 1, ok = flat || t < 3.5;
  const told = (flat ? [
    `Una videochiamata è in corso con la VM ${VMIP}, che gira nel rack 1. Un **elenco** dice a quale switch è attaccata.`,
    "La VM trasloca nel rack 7, da accesa, e tiene **lo stesso indirizzo**. Nell'elenco cambia una riga: adesso è sullo switch 7.",
    `Arriva un altro pacchetto per ${VMIP}. Lo switch d'ingresso **chiede all'elenco**, come si chiede al DNS: switch 7.`,
    "Il pacchetto va al rack 7, e la VM lo riceve.",
    "Chi è in videochiamata non si è accorto di niente. La connessione è la stessa di prima, perché nessuno dei suoi quattro numeri è cambiato.",
  ] : [
    `Una videochiamata è in corso con la VM ${VMIP}, che gira nel rack 1. Quel rack è la subnet 10.0.1.0/24.`,
    "La VM trasloca nel rack 7, che è un'altra subnet: 10.0.7.0/24. Il suo indirizzo **lì non vale**.",
    `Arriva un altro pacchetto per ${VMIP}. L'indirizzo dice **rack 1**, quindi va lì.`,
    "Nel rack 1 non c'è più nessuno con quell'indirizzo. Il pacchetto si perde.",
    `La VM può prendere un indirizzo nuovo, ${NEWIP}. Ma per TCP è **un'altra connessione**: quella della chiamata è caduta.`,
  ])[i];
  return (
    <>
      <Toggle label="Com'è fatta la rete" value={mode} onChange={(v) => { setMode(v); s.restart(); }} options={[["subnet", "Ogni rack è una subnet"], ["flat", "Un'unica rete di livello 2", "con un elenco al posto di ARP"]]} />
      <Scene h={(w, n) => (n ? 440 : 392)} label={told.replace(/\*/g, "")}>
        {(w, n) => {
          const F = n ? 408 : 356, R = n ? [76, w - 76] : [w * 0.42, w - 118], rh = n ? 150 : 178, top = F - rh, gate = n ? [w / 2, 196] : [lerp(R[0], R[1], w < 760 ? 0.3 : 0.5), 92], me = n ? [44, 92] : [66, F], dir = n ? [w - 74, 104] : [w - 98, 112], slot = (k) => [R[k] - (n ? 5 : 7), F - (n ? 22 : 26)], f1 = ease(clamp(t)), vm = moved ? slot(1) : t <= 0 ? slot(0) : [lerp(slot(0)[0], slot(1)[0], f1), slot(0)[1] - Math.sin(f1 * Math.PI) * (n ? 60 : 120)];
          const tor = (k) => [R[k] - 4, top - 14], src = n ? [me[0] + 26, me[1] - 20] : [me[0] + 60, F - 52], pk = (a, b, g, key, c = C.client) => <Letter key={key} x={lerp(a[0], b[0], ease(clamp(g)))} y={lerp(a[1], b[1], ease(clamp(g)))} w={n ? 24 : 30} color={c} />, desk = [dir[0] - (n ? 0 : 96), dir[1] - (n ? 6 : 24)], wayIn = (k) => [gate, tor(k)], home = n ? [src, [gate[0], 100], gate] : [src, [me[0] + 96, F - 52], [me[0] + 96, gate[1] - 2], [gate[0] - 40, gate[1] - 2]];
          return (
            <>
              <rect x={-10} y={F} width={w + 20} height={60} fill="#141a22" /><line x1={-10} x2={w + 10} y1={F} y2={F} stroke="#4b5665" strokeWidth={2} />
              {!flat && [0, 1].map((k) => <g key={k}><rect x={R[k] - (n ? 70 : 100)} y={top - (n ? 42 : 48)} width={n ? 140 : 200} height={rh + (n ? 42 : 48)} rx={8} fill={k ? C.cache : C.client} opacity={0.08} stroke={k ? C.cache : C.client} strokeDasharray="6 6" /></g>)}{flat && <rect x={n ? 6 : R[0] - 104} y={top - (n ? 42 : 48)} width={n ? w - 12 : R[1] - R[0] + 208} height={rh + (n ? 42 : 48)} rx={8} fill={C.ok} opacity={0.07} stroke={C.ok} strokeDasharray="6 6" />}
              <Cable points={home} w={5} color={C.client} />{[0, 1].map((k) => <Cable key={k} points={wayIn(k)} w={5} color={C.client} lit={t < 0.5 ? k === 0 : t > 2 ? flat && k === 1 : !flat && k === 0 && t > 1} />)}
              {!n && <Person x={me[0] - 42} y={F} h={86} long hair="#5a2d14" shirt="#c2517a" armR={58} />}<Laptop x={me[0] + 14} y={n ? me[1] : F - 24} w={n ? 74 : 96} color={C.client}>{(a, b) => <><rect width={a} height={b} fill={!ok ? "#1c1012" : "#10233b"} />{!ok ? <path d={`M${a * 0.4} ${b * 0.3}l${a * 0.2} ${b * 0.4}m0 ${-b * 0.4}l${-a * 0.2} ${b * 0.4}`} stroke={C.bad} strokeWidth={3} /> : <><circle cx={a / 2} cy={b * 0.38} r={b * 0.17} fill="#e8b58f" /><path d={`M${a * 0.28} ${b}q0 ${-b * 0.36} ${a * 0.22} ${-b * 0.36}t${a * 0.22} ${b * 0.36}z`} fill={C.ok} /></>}</>}</Laptop>{!n && <><rect x={me[0] - 36} y={F - 24} width={104} height={6} rx={2} fill="url(#t-wood)" /><rect x={me[0] - 28} y={F - 18} width={5} height={18} fill="#5a3a1e" /><rect x={me[0] + 55} y={F - 18} width={5} height={18} fill="#5a3a1e" /></>}
              <Label x={n ? me[0] + 6 : me[0] + 16} y={n ? 112 : F + 22} color={ok ? "#c9d1d9" : "#fca5a5"}>{ok ? "in chiamata" : "caduta"}</Label>
              <SwitchBox x={gate[0]} y={gate[1] + 11} w={n ? 88 : 104} h={22} glow={t > 1.4 && t < 2.1 && flat ? C.cache : undefined} />{!n && <Label x={gate[0]} y={gate[1] - 24} color="#8b949e">switch d'ingresso</Label>}
              {[0, 1].map((k) => <g key={k}><Rack x={R[k]} y={F} h={rh} seed={k ? 9 : 4} color={flat ? C.server : k ? C.cache : C.client} /><SwitchBox x={tor(k)[0]} y={top - 3} w={n ? 92 : 112} h={n ? 18 : 22} glow={(flat ? moved && k === 1 : false) ? C.ok : undefined} /><Label x={R[k]} y={F + 20} bold>rack {k ? 7 : 1}</Label><Label x={R[k]} y={top - (n ? 50 : 56)} color={flat ? "#8b949e" : k ? "#fcd34d" : "#9cc9ff"} mono>{flat ? `switch ${k ? 7 : 1}` : k ? "10.0.7.0/24" : "10.0.1.0/24"}</Label></g>)}
              {t > 0.05 && <rect x={slot(0)[0] - 24} y={slot(0)[1] - 50} width={50} height={50} fill="none" stroke="#8b949e" strokeDasharray="3 4" />}
              <Vm x={vm[0]} y={vm[1]} s={n ? 44 : 50} color={ok ? C.ok : C.cache} /><Label x={vm[0] + 6} y={vm[1] - (n ? 58 : 66)} bold mono color="#e6edf3">{ok ? VMIP : NEWIP}</Label>
              {flat && <g><rect x={dir[0] - (n ? 70 : 92)} y={dir[1] - (n ? 86 : 104)} width={n ? 140 : 184} height={n ? 88 : 92} rx={5} fill="#111a26" stroke={C.cache} strokeWidth={1.8} /><rect x={dir[0] - (n ? 70 : 92)} y={dir[1] - (n ? 86 : 104)} width={n ? 140 : 184} height={22} rx={5} fill={C.cache} /><text x={dir[0]} y={dir[1] - (n ? 70 : 88)} textAnchor="middle" fontSize={14} fontWeight={700} fill="#0b0f16">elenco</text>{[["10.0.1.4", 1], [VMIP, moved ? 7 : 1], ["10.0.1.6", 3]].map(([ip, sw], q) => <text key={ip} x={dir[0] - (n ? 62 : 80)} y={dir[1] - (n ? 46 : 64) + q * (n ? 18 : 20)} fontSize={13} fontWeight={q === 1 ? 700 : 400} fill={q === 1 ? (moved ? "#6ee7b7" : "#fff") : "#8b949e"} style={mono}>{ip} → {n ? "sw" : "switch"} {sw}</text>)}</g>}
              {t === 0 && <Letter x={along(home, 0.45)[0]} y={along(home, 0.45)[1]} w={n ? 24 : 30} />}
              {t > 1 && t < 2 && (flat ? (t < 1.4 ? <Letter x={along(home, (t - 1) / 0.4)[0]} y={along(home, (t - 1) / 0.4)[1]} w={n ? 24 : 30} /> : <>{pk(gate, gate, 0, "wait")}{t < 1.7 ? pk(gate, desk, (t - 1.4) / 0.3, "ask", C.cache) : pk(desk, gate, (t - 1.7) / 0.3, "ans", C.cache)}</>) : (() => { const p = along([...home, ...wayIn(0).slice(1)], t - 1); return <Letter x={p[0]} y={p[1]} w={n ? 24 : 30} />; })())}
              {t >= 2 && t < 3 && (() => { const k = flat ? 1 : 0, p = along(flat ? [...wayIn(1), [slot(1)[0], slot(1)[1] - 26]] : [tor(0), [slot(0)[0], slot(0)[1] - 26]], t - 2); return <Letter key={k} x={p[0]} y={p[1]} w={n ? 24 : 30} />; })()}
              {t >= 3 && (flat ? <Check x={slot(1)[0] + (n ? 40 : 52)} y={slot(1)[1] - 26} r={11} /> : <><Letter x={slot(0)[0]} y={slot(0)[1] - 26} w={n ? 24 : 30} opacity={0.6} /><Cross x={slot(0)[0]} y={slot(0)[1] - 26} r={14} /></>)}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
    </>
  );
}

export const scenes = { centralino: () => <><Defs3 /><Fold /></>, regia: () => <><Defs3 /><Brain /></>, trasloco: () => <><Defs3 /><Move /></> };
export const checks = [
  { name: "Clos con 100 linee: 5.700 contatti invece di 10.000", got: () => [clos(100), crossbar(100)], want: [5700, 10000] },
  { name: "Clos con 1.000 linee: 186.737", got: () => Math.round(clos(1000)), want: 186737 },
  { name: "Clos con 10.000 linee: quasi 6 milioni invece di 100", got: () => [clos(10000), crossbar(10000)], want: [5970000, 1e8] },
  { name: "la formula è la somma dei tre stadi, per N = 100 e n = 10", got: () => { const N = 100, n = 10, r = N / n, m = 2 * n - 1; return 2 * r * n * m + m * r * r; }, want: 5700 },
  { name: "centomila server in un crossbar: dieci miliardi di incroci", got: () => crossbar(1e5), want: 1e10 },
  { name: "tagliato un cavo, solo uno switch in basso perde una strada", got: () => reroute(CUT).map((x) => x.length), want: [2, 1, 2, 2] },
  { name: "subnet per rack: dopo il trasloco il pacchetto va al rack vuoto", got: () => follow("subnet", true).found, want: false },
  { name: "rete piatta con elenco: la VM si trova prima e dopo", got: () => [follow("flat", false).found, follow("flat", true).found], want: [true, true] },
];
export const style = "";
const P2 = "6.6.2 Tendenze", CH4 = "https://claude.ai/artifact/8782f6rVu1igAeG1fqMwvH", FB = "https://engineering.fb.com/2014/11/14/production-engineering/introducing-data-center-fabric-the-next-generation-facebook-data-center-network/";
export const lessons = [
  {
    id: "6.6.2", n: "6.6.2", part: P2, title: "Tanti switch piccoli, e una regia sola", subtitle: "Spendere meno, e comandare da un punto solo", pages: "5–6",
    open: `Il primo motivo per cambiare una rete sono i soldi. L'idea che ha fatto scendere il conto ha due cose sorprendenti: costruisce una macchina enorme con **migliaia di pezzi qualunque**, e ha più di settant'anni. Viene dai centralini del telefono. La seconda idea di questa pagina riguarda chi comanda: se tutti quegli switch sono tuoi, perché lasciare che si mettano d'accordo da soli?`,
    blocks: [
      { type: "text", ref: "6.6.2", title: "Che cosa spinge il cambiamento", body: `Le reti dei data center cambiano in fretta. Il libro indica le forze che le spingono, e le prossime pagine le prendono una alla volta: **ridurre i costi**, **virtualizzare** le macchine, fare i conti con **vincoli fisici** che su Internet non esistono, costruire **a moduli** e **su misura**.

La prima tira le altre. Una rete nuova deve costare meno, e insieme essere più veloce e più facile da ingrandire. Per questo i giganti del cloud ne progettano di continuo. Alcuni progetti restano segreti, altri sono pubblici: è così che sappiamo come sono fatti.` },
      { type: "text", ref: "6.6.2+1", title: "Il sogno: uno switch grande come il palazzo", body: `Per i server l'ideale sarebbe uno switch solo, gigantesco, con tutti attaccati. Dentro uno switch piccolo è già così. C'è un **crossbar**, una griglia dove ogni ingresso incrocia ogni uscita, e per collegarne due basta chiudere il contatto all'incrocio. Il libro lo descrive nella 4.2, che non hai scelto. Con centomila server, però, gli incroci sarebbero dieci miliardi.

La rete a livelli della [pagina prima](#6.6.1e) fa lo stesso lavoro, collega chiunque con chiunque, usando tanti switch piccoli. E in più offre strade alternative, quindi capacità maggiore e meno danni quando qualcosa si rompe.` },
      { type: "scene", id: "centralino", title: "Dal centralino al data center, in quattro mosse", intro: "Parti da un quadro telefonico con sedici linee e arriva alla rete che hai già visto." },
      { type: "text", title: "Perché si chiamano reti di Clos", body: `Una rete così si chiama **rete di Clos**, da Charles Clos, che la studiò nel 1953 per le centrali telefoniche. La sua domanda era: quanti contatti servono perché ogni linea libera possa chiamare qualunque altra? Con tre file di quadri piccoli molti meno, e il vantaggio cresce con le dimensioni.

| Linee | Un quadro solo | Tre file di quadri |
| 100 | 10.000 contatti | 5.700 |
| 1.000 | 1.000.000 | 186.737 |
| 10.000 | 100.000.000 | 5.970.000 |

Da allora ci si è costruita sopra una teoria intera, che oggi serve per i data center e per i computer con molti processori.` },
      { type: "text", title: "Quanto sono piccoli i pezzi", body: `Due esempi dal libro.

In **Jupiter**, la rete di Google, un TOR ha 48 collegamenti verso i suoi server, e sale fino a 8 switch di secondo livello. Ognuno di questi scende verso 256 TOR e sale fino a 16 switch di primo livello.

In quella di **Facebook** ogni TOR sale a 4 switch di secondo livello, ognuno in un piano diverso. I piani sono quattro, e ciascuno può avere fino a 48 switch di primo livello.

I più grandi questi switch non li comprano già fatti. Li costruiscono in casa, con chip che sono in vendita per tutti: in inglese *merchant silicon*.` },
      { type: "text", ref: "6.6.2+2", title: "Un proprietario solo, una regia sola", body: `Su Internet ogni rete ha un padrone diverso, e i router devono mettersi d'accordo. In un data center il padrone è uno. Per questo Google, Microsoft e Facebook hanno scelto la **SDN** (*software-defined networking*), che separa due lavori:

• il **piano dei dati**, cioè smistare i pacchetti, resta a switch semplici ed economici;
• il **piano di controllo**, cioè decidere le strade, passa a un programma che vede tutta la rete e scrive le tabelle di tutti.

Con migliaia di switch deve essere automatico anche il resto: configurarli, e sapere in ogni momento come stanno.` },
      { type: "scene", id: "regia", title: "Si rompe un cavo: chi se ne occupa?", intro: "Lo stesso guasto, con ogni switch che decide da sé e con un controller." },
      { type: "check", id: "c-sdn", q: "Il controller SDN si blocca per dieci minuti. Che cosa succede ai pacchetti?", answer: 1, options: [
        ["Si ferma tutto: nessuno sa più dove mandarli", "Le tabelle sono già scritte negli switch, e per smistare bastano quelle. Al controller non si chiede niente per ogni pacchetto."],
        ["Continuano a passare, con le ultime tabelle ricevute", "Il piano dei dati va avanti da solo. Il guaio arriva se in quei dieci minuti si rompe un cavo, perché nessuno calcola strade nuove."],
        ["Ogni switch ricomincia a calcolarsi le strade da sé", "Sono switch semplici proprio perché quel lavoro è stato tolto. Vanno avanti con quello che hanno."]] },
      { type: "today", body: `Nel 2022 Google ha raccontato di aver tolto dalla sua rete proprio [il primo livello](https://research.google/pubs/jupiter-evolving-transforming-googles-datacenter-network-via-optical-circuit-switches-and-software-defined-networking/). I blocchi di switch si collegano fra loro direttamente, attraverso specchi minuscoli che deviano la luce delle fibre. In dieci anni la capacità è quintuplicata, con il 41 per cento di corrente in meno. Su Facebook, invece, attento a due sviste del libro: scrive che ogni switch di secondo livello sale a 4 dei 48 del suo piano, ma [nel progetto](${FB}) sale a tutti. E dove leggi *spline* intendi *spine*, la spina dorsale.` },
      { type: "work", body: "La divisione fra i due piani la ritrovi in quasi tutto quello che usi. In Kubernetes l'API server è il piano di controllo, i pod che rispondono agli utenti sono quello dei dati. Se il primo si ferma non puoi più fare deploy, ma il sito resta in piedi. Quando progetti un sistema, chiediti quale metà può permettersi di cadere." },
    ],
    recap: ["Una rete a livelli fatta di switch piccoli sostituisce un crossbar gigantesco, e costa molto meno.", "Si chiama rete di Clos, e nasce nel 1953 per le centrali telefoniche.", "SDN: gli switch smistano, un programma che vede tutto decide le strade."],
    words: [["Crossbar", "Una griglia di contatti in cui ogni ingresso incrocia ogni uscita."], ["Rete di Clos", "Una rete a più file di switch piccoli, che insieme fanno il lavoro di uno enorme."], ["Merchant silicon", "Chip per switch in vendita a chiunque, che le grandi aziende montano su apparecchi propri."], ["SDN", "Una rete in cui le strade le decide un programma centrale, e gli switch si limitano a smistare."], ["Piano dei dati, piano di controllo", "Chi sposta i pacchetti, e chi decide dove devono andare."]],
  },
  {
    id: "6.6.2b", n: "6.6.2", part: P2, title: "Macchine che traslocano", subtitle: "Spostare un computer acceso senza che nessuno se ne accorga", pages: "6–7",
    open: `Un server di ferro, per portarlo altrove, lo devi spegnere. Ma quello che affitti da un provider è quasi sempre una **macchina virtuale**: un computer fatto di software, che gira dentro un computer vero. Un programma si può copiare, quindi si può anche spostare, **mentre è acceso**. Per la rete è un bel guaio. L'indirizzo IP dice dove sei, e qualcuno ha appena cambiato posto nel mezzo di una conversazione.`,
    blocks: [
      { type: "text", ref: "6.6.2+3", title: "Separare il programma dal ferro", body: `La **virtualizzazione** è una delle forze che hanno fatto crescere il cloud. Una **macchina virtuale** (**VM**) non sa su quale hardware sta girando. Così il provider può spostarla da un server a un altro, magari in un altro rack, senza spegnerla. Si chiama **migrazione**, e serve quando un server va riparato o è troppo carico.` },
      { type: "text", title: "Perché la rete si mette di traverso", body: `Una connessione TCP è fatta di quattro numeri: due indirizzi e due porte. Se ne cambia uno, è un'altra connessione, e quella vecchia cade. Ma se ogni rack è una subnet, chi cambia rack **deve** cambiare indirizzo.

Ethernet e IP, così come sono, non prevedono che una macchina si sposti portandosi dietro le connessioni aperte.` },
      { type: "scene", id: "trasloco", title: "La VM cambia rack durante una videochiamata", intro: "Prima guarda che cosa succede con una subnet per ogni rack. Poi passa alla rete unica." },
      { type: "text", title: "Un solo grande switch, per finta", body: `Il data center ha un proprietario solo, quindi può permettersi una soluzione elegante: trattare tutta la rete come **un'unica rete di livello 2**, piatta, come se tutti gli host fossero attaccati allo stesso switch. L'indirizzo non dice più dove sei, e puoi stare ovunque.

Resta ARP: una domanda in broadcast a centomila macchine non si può fare. Allora al posto del grido c'è un **elenco**, che si consulta come il DNS. Per ogni VM dice a **quale switch fisico** è attaccata in questo momento. Quando la VM trasloca si aggiorna una riga, e basta. Schemi così funzionano da anni nei data center veri.` },
      { type: "check", id: "c-vm", q: "Una VM si sposta dal rack 1 al rack 7 e tiene il suo IP. Che cosa deve cambiare perché i pacchetti la trovino?", answer: 0, options: [
        ["Una riga dell'elenco: stesso indirizzo, altro switch", "Chi le sta parlando non deve sapere niente. A consultare l'elenco sono gli switch, ed è l'unico posto da aggiornare."],
        ["Il record DNS del servizio", "Il DNS lega un nome a un IP, e l'IP è rimasto quello. Il DNS viene prima, e qui non c'entra."],
        ["La configurazione di tutti i client collegati", "È il problema che si voleva evitare. Con decine di migliaia di client non ci riuscirebbe nessuno."]] },
      { type: "today", body: `È quello che succede in una VPC di AWS. La tua macchina fa la sua domanda ARP, ma [sulla rete non arriva mai](https://docs.aws.amazon.com/whitepapers/latest/logical-separation/vpc-and-accompanying-features.html): il server fisico la ferma e cerca la risposta in un database. Poi chiude il pacchetto dentro un altro, per il server fisico giusto. È un tunnel, come quelli del [capitolo 4](${CH4}). Fuori da AWS uno standard molto usato per farlo è VXLAN ([RFC 7348](https://www.rfc-editor.org/rfc/rfc7348)).` },
      { type: "work", body: "Con i container si è scelto il contrario. Un pod di Kubernetes non trasloca: si butta, e se ne crea un altro **con un altro IP**. Per questo non ci si collega mai all'IP di un pod, ma a un *Service*, un indirizzo fisso con dietro un elenco sempre aggiornato. Le connessioni aperte però cadono, e il tuo codice deve saperle riaprire." },
    ],
    recap: ["Una macchina virtuale si può spostare da accesa, ma l'indirizzo IP la lega a una subnet.", "Trattare il data center come un'unica rete di livello 2 le permette di tenere l'indirizzo.", "Al posto del broadcast di ARP c'è un elenco che dice a quale switch è attaccata ogni VM."],
    words: [["Macchina virtuale (VM)", "Un computer fatto di software, che gira su un computer vero insieme ad altri."], ["Migrazione", "Lo spostamento di una VM accesa da un server fisico a un altro."], ["Rete piatta di livello 2", "Una rete in cui tutti gli host sembrano attaccati allo stesso switch."], ["Elenco (directory)", "La tabella che dice a quale switch fisico è attaccato ogni indirizzo."], ["VXLAN", "Un modo standard di trasportare una rete di livello 2 dentro datagrammi IP."]],
  },
];
