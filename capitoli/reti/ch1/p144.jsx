// Capitolo 1, 1.4.4: throughput istantaneo e medio, il collo di bottiglia, i collegamenti in comune
import { useMemo, useState } from "react";
import { C, Hint, Slider, Stats, Stepper, Toggle, Trace, clamp, lerp, num, useStepper } from "base";
import { Building, FileCard, Glow, HomeRouter, House, Label, Laptop, Rack, Router, Scene } from "kit";
import { Defs1, Pipe, Tank, TONE, polyline } from "./draw.jsx";
import { narrow, pour, rateOf, rnd, share } from "./time.js";

// ---- un download, secondo per secondo ---------------------------------------------------------------------------------------------------
export const FILE = 600 * 8;                                                  // 600 MB in Mbit
export const download = (() => {
  const r = rnd(12), out = [{ t: 0, rate: 0, got: 0 }];
  for (let t = 1, got = 0; got < FILE - 1e-6; t++) {
    const full = Math.min(1, t / 4) * 94, busy = t >= 23 && t <= 36 ? 0.42 : 1, rate = Math.min(FILE - got, full * busy * (0.9 + 0.2 * r()));
    got += rate; out.push({ t, rate, got });
  }
  return out;
})();
const LAST = download.length - 1, MB = (mbit) => mbit / 8;
function Download() {
  const s = useStepper(LAST, { ms: 130, from: 30 }), i = Math.min(LAST, Math.max(0, Math.round(s.t))), d = download[i], avg = i ? d.got / d.t : 0, left = avg ? (FILE - d.got) / avg : 0, F = FILE / LAST;
  return (
    <>
      <Scene h={(w) => (w < 620 ? 446 : 262)} label={`Download al secondo ${i}: ${num(d.rate)} Mbps adesso, ${num(avg)} in media`}>
        {(w) => {
          const n = w < 620, lw = n ? 300 : 350, lx = n ? w / 2 : 186, ly = n ? 226 : 236, x0 = n ? 36 : 424, x1 = w - (n ? 8 : 16), y0 = n ? 262 : 34, y1 = n ? 418 : 226, X = (v) => lerp(x0, x1, v / LAST), Y = (v) => lerp(y1, y0, v / 110), seen = download.slice(0, i + 1);
          return (
            <>
              <Laptop x={lx} y={ly} w={lw}>
                {(a, b) => (
                  <>
                    <rect width={a} height={b} fill="#dfe6ee" /><rect width={a} height={b * 0.11} fill="#1f2937" />{[0, 1, 2].map((k) => <circle key={k} cx={11 + k * 11} cy={b * 0.055} r={3} fill={[C.bad, C.cache, C.ok][k]} />)}
                    <rect x={a * 0.06} y={b * 0.17} width={a * 0.88} height={Math.max(b * 0.68, 104)} rx={6} fill="#fff" stroke="#b9c4d0" />
                    <FileCard x={a * 0.06 + 32} y={b * 0.17 + 50} h={30} kind="video" seed={1} />
                    <text x={a * 0.06 + 62} y={b * 0.17 + 28} fontSize={14} fontWeight={700} fill="#111827">vacanze.mp4</text><text x={a * 0.06 + 62} y={b * 0.17 + 46} fontSize={13} fill="#4b5563">{`${num(MB(d.got))} di ${num(MB(FILE))} MB`}</text>
                    <rect x={a * 0.06 + 14} y={b * 0.17 + 62} width={a * 0.88 - 28} height={9} rx={4.5} fill="#d5dde6" /><rect x={a * 0.06 + 14} y={b * 0.17 + 62} width={(a * 0.88 - 28) * (d.got / FILE)} height={9} rx={4.5} fill={i === LAST ? "#16a34a" : "#2563eb"} />
                    <text x={a * 0.06 + 14} y={b * 0.17 + 91} fontSize={14} fontWeight={700} fill="#1d4ed8">{i === LAST ? "Completato" : `${num(MB(d.rate), 1)} MB/s`}</text><text x={a * 0.94 - 14} y={b * 0.17 + 91} fontSize={13} fill="#4b5563" textAnchor="end">{i === LAST ? `in ${LAST} s` : i ? `ancora ${num(left)} s` : ""}</text>
                  </>
                )}
              </Laptop>
              {[0, 50, 100].map((v) => <g key={v}><line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke="#ffffff12" /><text x={x0 - 7} y={Y(v) + 4.5} textAnchor="end" fontSize={13} fill="#8b949e">{v}</text></g>)}
              <text x={n ? 4 : x0} y={y0 - 14} fontSize={13} fill="#8b949e">Mbit al secondo</text>
              <path d={`${polyline(seen.map((q) => [X(q.t), Y(q.rate)]))}V${y1}H${x0}z`} fill={C.client} opacity={0.16} /><path d={polyline(seen.map((q) => [X(q.t), Y(q.rate)]))} fill="none" stroke={C.client} strokeWidth={2.2} strokeLinejoin="round" />
              {i > 0 && <path d={polyline(seen.slice(1).map((q) => [X(q.t), Y(q.got / q.t)]))} fill="none" stroke="#f6f8fa" strokeWidth={2.2} strokeDasharray="6 4" />}
              <line x1={x0} x2={x1} y1={y1} y2={y1} stroke="#3a4350" /><Label x={x0} y={y1 + 18} anchor="start" color="#8b949e">0</Label><Label x={x1} y={y1 + 18} anchor="end" color="#8b949e">{`${LAST} s`}</Label>
              <Glow x={X(i)} y={Y(d.rate)} r={12} color={C.client} /><circle cx={X(i)} cy={Y(d.rate)} r={4} fill={C.client} stroke="#0b0f16" />{i >= 25 && <Label x={X(29.5)} y={Y(13)} color="#fcd34d">{n ? "in casa parte un film" : "in casa qualcuno accende un film"}</Label>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[i === LAST ? "finito" : `${num(d.rate)} Mbps`, "istantaneo, adesso", C.client], [`${num(avg)} Mbps`, "medio, fin qui", "#f6f8fa"], [`${num(d.t)} s`, "dall'inizio"]]} />
      <Trace>{i === LAST ? `F / T = ${num(FILE)} Mbit / ${LAST} s = ${num(F, 1)} Mbps` : `la finestra dice ${num(MB(d.rate), 1)} MB/s: x 8 = ${num(d.rate)} Mbps`}</Trace>
    </>
  );
}

// ---- figura 1.19a: due tubi e una vasca ---------------------------------------------------------------------------------------------------
const dec = (x) => num(x, x % 1 ? 1 : 0), BIG = 32;                                                               // l'MP3 del libro: 32 milioni di bit
function Two() {
  const [rs, setRs] = useState(2), [rc, setRc] = useState(1), thr = narrow([rs, rc]), T = BIG / thr, s = useStepper(100, { ms: 60, from: 40 }), t = (s.t / 100) * T, p = pour({ F: BIG, rs, rc }, t), top = pour({ F: BIG, rs, rc }, BIG / rs).held, change = (set) => (v) => { set(v); s.seek(40); };
  const in1 = t < BIG / rs - 1e-9 && s.t > 0 ? 1 : 0, out = s.t > 0 && p.got < BIG - 1e-6 ? Math.min(1, thr / rc) : 0;
  return (
    <>
      <Slider label="Dal server al router, Rs" min={0.5} max={4} step={0.5} value={rs} show={`${dec(rs)} Mbps`} onChange={change(setRs)} />
      <Slider label="Dal router al client, Rc" min={0.5} max={4} step={0.5} value={rc} show={`${dec(rc)} Mbps`} onChange={change(setRc)} />
      <Scene h={(w) => (w < 620 ? 268 : 326)} label={`Il server versa a ${dec(rs)} Mbps, il router a ${dec(rc)}: al client arrivano ${dec(thr)} Mbps`}>
        {(w, _, H) => {
          const n = w < 620, G = H - (n ? 48 : 50), tw = n ? 62 : 118, th = n ? 116 : 150, x = [n ? 38 : 82, w / 2, w - (n ? 38 : 82)], k = n ? 10 : 15, y = G - 34;
          return (
            <>
              <Pipe x0={x[0] + tw / 2 + 2} x1={x[1] - tw / 2 - 2} y={y} cap={rs * k} flow={in1} hot={rs < rc} /><Pipe x0={x[1] + tw / 2 + 2} x1={x[2] - tw / 2 - 2} y={y} cap={rc * k} flow={out} hot={rc < rs} />
              <Tank x={x[0]} y={G} w={tw} h={th} f={1 - p.sent / BIG} /><Tank x={x[1]} y={G} w={tw} h={th} f={p.held / BIG} color="url(#u-spill)" hot={p.held > 0.5} /><Tank x={x[2]} y={G} w={tw} h={th} f={p.got / BIG} />
              <Rack x={x[0]} y={G - th - 8} h={n ? 62 : 92} /><Router x={x[1]} y={G - th - 8} h={n ? 48 : 70} /><Laptop x={x[2]} y={G - th - 8} w={n ? 70 : 124}>{(a, b) => <><rect width={a} height={b} fill="#e9eef4" /><rect x={a * 0.12} y={b * 0.44} width={a * 0.76} height={b * 0.12} rx={2} fill="#c3ccd6" /><rect x={a * 0.12} y={b * 0.44} width={a * 0.76 * (p.got / BIG)} height={b * 0.12} rx={2} fill="#2563eb" /></>}</Laptop>
              <Label x={(x[0] + x[1]) / 2} y={y - Math.max(rs, 1) * k * 0.5 - 12} bold color={rs < rc ? "#fca5a5" : "#c9d1d9"}>{`${dec(rs)} Mbps`}</Label><Label x={(x[1] + x[2]) / 2} y={y - Math.max(rc, 1) * k * 0.5 - 12} bold color={rc < rs ? "#fca5a5" : "#c9d1d9"}>{`${dec(rc)} Mbps`}</Label>
              <Label x={x[0]} y={G + 18}>{n ? "server" : "da spedire"}</Label><Label x={x[1]} y={G + 18} color={p.held > 0.05 ? "#fcd34d" : "#c9d1d9"}>{n ? "router" : "fermi nel router"}</Label><Label x={x[2]} y={G + 18}>{n ? "client" : "arrivati"}</Label>
              {[BIG - p.sent, p.held, p.got].map((v, i) => <Label key={i} x={x[i]} y={G + 37} bold color="#e2e8f0">{`${num(v, 0)} Mbit`}</Label>)}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${dec(thr)} Mbps`, "throughput, da un capo all'altro", TONE.trans], [`${num(t, 0)} s`, `su ${num(T, 0)} per avere tutto`], [top > 0.01 ? `${num(top, 0)} Mbit` : "0", "al massimo, fermi nel router", C.cache]]} />
      <Trace>{`min{Rs, Rc} = min{${dec(rs)}, ${dec(rc)}} = ${dec(thr)} Mbps\n32 Mbit / ${dec(thr)} Mbps = ${num(T, 0)} s`}</Trace>
    </>
  );
}

// ---- figura 1.19b: una fila di tubi -------------------------------------------------------------------------------------------------------------
const STEPS = [10e6, 30e6, 100e6, 300e6, 1e9, 2.5e9, 10e9, 40e9, 100e9];
export const CHAIN = [["scheda del server", 6], ["rete del data center", 7], ["dorsale", 8], ["provider", 6], ["fibra di casa", 4], ["Wi-Fi", 3]];
const tall = (rate, k = 1) => k * (6 + 15.5 * (Math.log10(rate) - 6.6));      // spessore in scala logaritmica
function Chain() {
  const [v, setV] = useState(CHAIN.map(([, k]) => k)), [on, setOn] = useState(4), rates = v.map((k) => STEPS[k]), thr = narrow(rates), neck = rates.indexOf(thr), same = rates.filter((r) => r === thr).length, film = (4 * 8e9) / thr;
  return (
    <>
      <Toggle label="Quale tubo vuoi cambiare" value={on} onChange={setOn} options={CHAIN.map(([name], i) => [i, name, rateOf(rates[i])])} />
      <Slider label="Lo porti a" min={0} max={STEPS.length - 1} value={v[on]} show={rateOf(rates[on])} onChange={(k) => setV(v.map((q, i) => (i === on ? k : q)))} />
      <Scene h={(w) => (w < 620 ? 344 : 226)} label={`Sei collegamenti in fila: passano ${rateOf(thr)}, il più stretto è: ${CHAIN[neck][0]}`}>
        {(w) => {
          const n = w < 620;
          if (n) return CHAIN.map(([name], i) => { const y = 34 + i * 55, cap = tall(rates[i], 0.42), wet = tall(thr, 0.42); return <g key={name} onClick={() => setOn(i)} style={{ cursor: "pointer" }}><rect x={0} y={y - 26} width={w} height={52} fill={i === on ? "#151d28" : "transparent"} rx={6} /><Pipe x0={134} x1={w - 10} y={y} cap={cap} flow={wet / cap} hot={rates[i] === thr} /><Label x={6} y={y - 3} anchor="start" bold={i === on} color={rates[i] === thr ? "#fca5a5" : "#c9d1d9"}>{name}</Label><Label x={6} y={y + 15} anchor="start" color="#8b949e">{rateOf(rates[i])}</Label></g>; });
          const y = 94, x = Array.from({ length: 7 }, (_, i) => lerp(46, w - 56, i / 6)), pad = 31;
          return (
            <>
              {CHAIN.map(([name], i) => { const cap = tall(rates[i]), wet = tall(thr); return <g key={name} onClick={() => setOn(i)} style={{ cursor: "pointer" }}>{i === on && <rect x={x[i] + pad - 6} y={y - 54} width={x[i + 1] - x[i] - 2 * pad + 12} height={142} rx={7} fill="#17202c" />}<Pipe x0={x[i] + pad} x1={x[i + 1] - pad} y={y} cap={cap} flow={wet / cap} hot={rates[i] === thr} /><Label x={(x[i] + x[i + 1]) / 2} y={y + 62} color={rates[i] === thr ? "#fca5a5" : "#c9d1d9"} bold={rates[i] === thr}>{name.split(" ")[0]}</Label><Label x={(x[i] + x[i + 1]) / 2} y={y + 79} color={rates[i] === thr ? "#fca5a5" : "#8b949e"}>{rateOf(rates[i])}</Label></g>; })}
              <Rack x={x[0]} y={y + 36} h={78} /><Router x={x[1]} y={y + 26} h={52} seed={2} /><Router x={x[2]} y={y + 26} h={52} seed={5} /><Router x={x[3]} y={y + 26} h={52} seed={7} /><Building x={x[4]} y={y + 32} w={44} h={66} floors={4} cols={3} seed={3} color={C.cache} /><HomeRouter x={x[5]} y={y + 18} w={48} /><Laptop x={x[6]} y={y + 26} w={58} />
              <Label x={w / 2} y={212} bold color="#93c5fd">{`dentro passano ${rateOf(thr)}, ovunque`}</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[rateOf(thr), "throughput, da un capo all'altro", TONE.trans], [same > 1 ? `${same} a pari merito` : CHAIN[neck][0], "il collo di bottiglia", C.bad], [film >= 90 ? `${num(film / 60, 0)} min` : `${num(film, film < 10 ? 1 : 0)} s`, "per un film da 4 GB"]]} />
      <Hint>{same > 1 ? "Due tubi sono stretti uguali. Allargarne uno solo non basta: comanda l'altro." : `Il più stretto è «${CHAIN[neck][0]}». Allarga un tubo qualsiasi degli altri: non cambia niente. Allarga lui, e il collo si sposta su un altro.`}</Hint>
    </>
  );
}

// ---- figura 1.20: dieci download, un cavo in comune ------------------------------------------------------------------------------------------------
const HUE = ["#58a6ff", "#a78bfa", "#34d399", "#f59e0b", "#f472b6", "#7dd3fc", "#fb923c", "#4ade80", "#c084fc", "#facc15"], RS = 2, RC = 1, CORE = [2, 5, 8, 10, 15, 20, 100];
export const each = (n, r) => share({ rs: RS, rc: RC, r, n });
function Core() {
  const [n, setN] = useState(10), [k, setK] = useState(1), r = CORE[k], x = each(n, r), shared = r / n < RC - 1e-9;
  return (
    <>
      <Slider label="Download insieme" min={1} max={10} value={n} onChange={setN} />
      <Slider label="Cavo in comune, R" min={0} max={CORE.length - 1} value={k} show={`${num(r)} Mbps`} onChange={setK} />
      <Scene h={(w) => (w < 620 ? 306 : 344)} label={`${n} download su un cavo da ${r} Mbps: a ognuno ${num(x * 1000)} kbps`}>
        {(w, _, H) => {
          const s = w < 620, row = s ? 25 : 28, top = s ? 26 : 32, u = s ? 3.4 : 4.4, mid = top + 5 * row - row / 2, y = (i) => top + i * row + (10 - n) * row * 0.5, xl = s ? 18 : 46, xr = w - (s ? 22 : 52), a = w * (s ? 0.35 : 0.33), b = w * (s ? 0.65 : 0.67), cap = Math.min(s ? 128 : 172, r * u), strand = Math.min(x * u, cap / n), y0 = mid - (strand * n) / 2;
          return (
            <>
              {Array.from({ length: n }, (_, i) => {
                const yy = y(i), m = y0 + (i + 0.5) * strand;
                return (
                  <g key={i} fill="none">
                    <path d={`M${xl + (s ? 9 : 18)} ${yy}C${lerp(xl, a, 0.6)} ${yy} ${lerp(xl, a, 0.62)} ${m} ${a} ${m}`} stroke="#26384c" strokeWidth={RS * u} /><path d={`M${xl + (s ? 9 : 18)} ${yy}C${lerp(xl, a, 0.6)} ${yy} ${lerp(xl, a, 0.62)} ${m} ${a} ${m}`} stroke={HUE[i]} strokeWidth={Math.max(1.2, x * u)} />
                    <path d={`M${b} ${m}C${lerp(b, xr, 0.38)} ${m} ${lerp(b, xr, 0.4)} ${yy} ${xr - (s ? 12 : 26)} ${yy}`} stroke={shared ? "#26384c" : "#7f1d1d"} strokeWidth={RC * u + (shared ? 0 : 2.4)} /><path d={`M${b} ${m}C${lerp(b, xr, 0.38)} ${m} ${lerp(b, xr, 0.4)} ${yy} ${xr - (s ? 12 : 26)} ${yy}`} stroke={HUE[i]} strokeWidth={Math.max(1.2, x * u)} />
                  </g>
                );
              })}
              <rect x={a} y={mid - cap / 2} width={b - a} height={cap} fill="#0a1420" />{Array.from({ length: n }, (_, i) => <rect key={i} x={a} y={y0 + i * strand + 0.3} width={b - a} height={Math.max(0.9, strand - 0.6)} fill={HUE[i]} />)}
              <rect x={a} y={mid - cap / 2} width={b - a} height={cap} fill="url(#u-glass)" stroke={shared ? C.bad : "#5f7d9c"} strokeWidth={shared ? 2.6 : 1.2} />{[a, b].map((q) => <rect key={q} x={q - 4} y={mid - cap / 2 - 5} width={8} height={cap + 10} rx={2} fill="url(#k-alu)" stroke="#59636f" />)}
              {Array.from({ length: n }, (_, i) => <g key={i}><Rack x={xl} y={y(i) + (s ? 10 : 12)} h={s ? 21 : 25} seed={i + 1} units={3} /><Laptop x={xr} y={y(i) + (s ? 9 : 11)} w={s ? 26 : 38}>{(p, q) => <rect width={p} height={q} fill={HUE[i]} opacity={0.85} />}</Laptop></g>)}
              <Label x={(a + b) / 2} y={mid - cap / 2 - 14} bold color={shared ? "#fca5a5" : "#c9d1d9"}>{s ? `R = ${num(r)} Mbps` : `il cavo in comune, ${num(r)} Mbps`}</Label>
              <Label x={8} y={H - 8} anchor="start">{s ? `Rs = ${RS} Mbps` : `server, Rs = ${RS} Mbps`}</Label><Label x={w - 8} y={H - 8} anchor="end" color={shared ? "#c9d1d9" : "#fca5a5"}>{s ? `Rc = ${RC} Mbps` : `client, Rc = ${RC} Mbps`}</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[x >= 1 ? `${num(x, 0)} Mbps` : `${num(x * 1000)} kbps`, "per ogni download", TONE.trans], [`${num(r / n, r / n < 10 && (r / n) % 1 ? 1 : 0)} Mbps`, "la fetta di cavo di ognuno"], [shared ? "il cavo in comune" : "l'accesso di chi scarica", "il collo di bottiglia", C.bad]]} />
      <Trace>{`min{Rs, Rc, R/${n}} = min{${RS}, ${RC}, ${num(r / n, (r / n) % 1 ? 2 : 0)}} = ${x >= 1 ? `${num(x)} Mbps` : `${num(x * 1000)} kbps`}`}</Trace>
    </>
  );
}

const wrap = (S) => () => <><Defs1 /><S /></>;
export const scenes = { scarico: wrap(Download), tubi: wrap(Two), catena: wrap(Chain), nucleo: wrap(Core) };
export const checks = [
  { name: "il file arriva tutto: 4.800 Mbit", got: () => Math.round(download.at(-1).got), want: 4800 },
  { name: "libro, p. 11: 32 Mbit, Rs = 2, Rc = 1: 32 secondi", got: () => BIG / narrow([2, 1]), want: 32 },
  { name: "a metà strada il router ne tiene fermi 16", got: () => pour({ F: BIG, rs: 2, rc: 1 }, 16).held, want: 16 },
  { name: "se Rs < Rc nel router non si ferma niente", got: () => pour({ F: BIG, rs: 1, rc: 2 }, 10).held, want: 0 },
  { name: "libro, p. 11-12: dieci download su 5 Mbps, 500 kbps l'uno", got: () => each(10, 5), want: 0.5 },
  { name: "libro, p. 11: un cavo cento volte più largo, si torna a min{Rs, Rc}", got: () => each(10, 100), want: 1 },
  { name: "1 GB in 80 secondi: 100 Mbps", got: () => 8000 / 80, want: 100 },
  { name: "la catena di partenza: comanda il Wi-Fi", got: () => narrow(CHAIN.map(([, k]) => STEPS[k])), want: 300e6 },
];

const P4 = "1.4.4 Throughput", AGCOM = "https://www.punto-informatico.it/osservatorio-comunicazioni-agcom-fibra-diffusa-veloce/", WIFI = "https://arxiv.org/abs/2311.05499", EC2 = "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-network-bandwidth.html";
export const lessons = [
  {
    id: "1.4.4", n: "1.4.4", part: P4, title: "Quanti dati al secondo arrivano davvero", subtitle: "Throughput istantaneo e medio", pages: "9–10",
    open: `Ritardo e perdita dicono **quando** arriva un pacchetto, e **se** arriva. Per un video da un gigabyte serve la terza misura: **quanti dati al secondo**. È il numero nella finestra dei download, quello che non sta mai fermo. In un minuto ne leggi dieci diversi. Qual è quello vero?`,
    blocks: [
      { type: "text", ref: "1.4.4", title: "Adesso, e in tutto", body: `Un host A manda un file grande a un host B. Il **throughput istantaneo** è la velocità, in bit al secondo, a cui B lo sta ricevendo **in questo momento**. È quello che mostrano tante applicazioni mentre scarichi. Il **throughput medio** si calcola alla fine: se il file è di \`F\` bit e ci sono voluti \`T\` secondi, è \`F/T\`. Sono veri tutti e due, e rispondono a domande diverse.` },
      { type: "scene", id: "scarico", title: "Un download, secondo per secondo", intro: "Premi Avvia. In azzurro la velocità di ogni secondo, tratteggiata la media fino a quel punto.", caption: "I valori sono inventati, ma l'andamento è tipico di una linea di casa da 100 Mbps." },
      { type: "text", title: "A chi serve quale", body: `• Una **telefonata via Internet** vuole poco ritardo, e un throughput istantaneo che non scenda **mai** sotto una soglia. Il libro indica 24 kbps per alcune, e 256 kbps per certi video in tempo reale. Una buona media non consola nessuno, se per tre secondi la voce sparisce.
• Un **trasferimento di file** non bada al ritardo. Vuole il throughput più alto possibile, e se per un po' rallenta recupera dopo.` },
      { type: "check", id: "c-media", q: "Scarichi un file da 1 GB, cioè 8.000 Mbit. Per 40 secondi va a 160 Mbps, per altri 40 va a 40 Mbps, e finisce. Qual è stato il throughput medio?", answer: 1, options: [
        ["160 Mbps, la velocità della linea", "È il valore istantaneo più alto. Per metà del tempo non c'era."],
        ["100 Mbps", "8.000 Mbit in 80 secondi. Il valore istantaneo è stato 160 e poi 40: a 100 non è andato mai."],
        ["40 Mbps, perché conta il momento peggiore", "Conterebbe per una telefonata. Un file si può permettere di andare piano per un po'."]] },
      { type: "work", body: "Le linee si vendono in **bit** al secondo, le finestre dei download contano in **byte**. Con 100 Mbps vedrai al massimo 12,5 MB/s, e non manca niente: basta moltiplicare per otto. Il libro ti invita a provare uno speedtest, che misura ritardo e throughput fino a un server a tua scelta. Collega il computer con un cavo: in Wi-Fi misuri il Wi-Fi." },
    ],
    recap: ["Istantaneo: quanto arriva in questo momento. Medio: `F/T`, a trasferimento finito.", "Voce e video dal vivo hanno bisogno di una soglia sempre rispettata. Un file ha bisogno di una media alta."],
    words: [["Throughput istantaneo", "I bit al secondo che stanno arrivando in un certo momento."], ["Throughput medio (F/T)", "I bit del file divisi per i secondi che ci sono voluti."]],
  },
  {
    id: "1.4.4b", n: "1.4.4", part: P4, title: "Il tubo più stretto", subtitle: "Il collo di bottiglia", pages: "10–11",
    open: `Un server manda un file a un client. Fra loro ci sono due collegamenti e un router, e per semplicità sulla rete non c'è nessun altro. **A che velocità arriva il file?** Per rispondere il libro propone di dimenticare i pacchetti per qualche pagina. I bit sono acqua, i collegamenti sono tubi, e la domanda diventa: quanta acqua esce dall'altra parte?`,
    blocks: [
      { type: "text", ref: "1.4.4", title: "Due tubi in fila", body: `Il tubo fra server e router lascia passare \`Rs\` bit al secondo, quello fra router e client \`Rc\`. Il server non può pompare più di \`Rs\`. Il router non può far uscire più di \`Rc\`.

• Se \`Rs\` è più piccolo, l'acqua attraversa il router senza fermarsi, e al client arriva \`Rs\`.
• Se è più piccolo \`Rc\`, al router ne arriva più di quanta ne esce. Al client arriva \`Rc\`, e nel router **l'acqua sale**. Lì è una coda che cresce, e sai già come va a finire.` },
      { type: "scene", id: "tubi", fig: "1.19", title: "Trentadue milioni di bit", intro: "Sono i numeri del libro: 2 Mbps, poi 1. Premi Avvia, e poi scambiali.", caption: "Un router vero non ha una vasca così grande: quando la coda è piena butta via, e chi spedisce impara a rallentare." },
      { type: "text", title: "Comanda il più piccolo", body: `In tutti e due i casi passa il minore dei due: \`min{Rs, Rc}\`. Il collegamento che decide si chiama **collo di bottiglia** (*bottleneck link*). E il tempo per un file da \`F\` bit è circa \`F / min{Rs, Rc}\`. Nell'esempio, un MP3 da 32 milioni di bit: 32 secondi.

«Circa», perché il conto lascia fuori lo store-and-forward, l'elaborazione e le abitudini dei protocolli, per esempio TCP che parte piano.` },
      { type: "text", title: "Quanti ne vuoi", body: `Con \`N\` collegamenti in fila il ragionamento non cambia: \`min{R1, R2, …, RN}\`. Conta il più stretto, dovunque sia.` },
      { type: "scene", id: "catena", fig: "1.19", title: "Dal server al tuo divano", intro: "Scegli un tubo, allargalo, e guarda se cambia qualcosa.", caption: "Velocità plausibili, scelte da noi. Lo spessore dei tubi è in scala logaritmica, altrimenti la dorsale riempirebbe la pagina." },
      { type: "check", id: "c-collo", q: "Il server esce a 10 Gbps, la tua fibra è da 1 Gbps, il portatile è in Wi-Fi a 300 Mbps. Passi al contratto da 2,5 Gbps. Quanto guadagna un download sul portatile?", answer: 2, options: [
        ["Va due volte e mezzo più veloce", "Hai allargato la fibra. Ma il portatile prende 300 Mbps, e la fibra ne portava già più del triplo."],
        ["Un po': la fibra è comunque più larga", "Fra due tubi in fila non si fa la media. Passa il minimo."],
        ["Niente", "`min{10.000, 2.500, 300}` fa ancora 300. Il collo di bottiglia è il Wi-Fi."]] },
      { type: "rule", body: "Allargare un tubo che non è il più stretto non cambia niente." },
      { type: "work", body: "Vale per ogni catena di lavoro. Se la tua importazione legge 5.000 righe al secondo, ne trasforma 50.000 e ne scrive 800, il throughput è 800. Riscrivere la trasformazione in Rust è divertente, e non sposta un numero. Prima misura ogni passo da solo, poi tocca il più lento." },
    ],
    recap: ["Il throughput fra due host è quello del collegamento più stretto: `min{R1, …, RN}`.", "Il tempo per un file grande è circa `F` diviso il collo di bottiglia.", "Se a valle si stringe, nel router i bit si accumulano."],
    words: [["Collo di bottiglia (bottleneck link)", "Il collegamento che decide il throughput di tutto il percorso."], ["Rs, Rc", "Nel libro, la velocità del collegamento del server e di quello del client."]],
  },
  {
    id: "1.4.4c", n: "1.4.4", part: P4, title: "Dieci download, un cavo solo", subtitle: "Il throughput dipende anche dagli altri", pages: "11–12",
    open: `Su Internet non sei mai solo. In mezzo alla rete il tuo file passa su cavi che portano anche i file di altri. Un cavo enorme, diviso fra abbastanza gente, può darti meno del filo sottile che arriva a casa tua. **Quando succede, e quando no?** Bastano due casi per capirlo: un download da solo, e dieci insieme.`,
    blocks: [
      { type: "text", ref: "1.4.4", title: "Da solo, in mezzo il posto c'è", body: `Un server è collegato alla rete a velocità \`Rs\`, un client a velocità \`Rc\`. In mezzo c'è tutta Internet, ma i suoi collegamenti sono larghissimi, molto più di \`Rs\` e \`Rc\`. Allora il centro è come un tubo in cui non ci si accorge delle pareti, e si torna al caso di prima: \`min{Rs, Rc}\`.

Per il libro è la situazione normale. Il cuore di Internet è fatto con molta capacità in più del necessario, e si intasa poco. A frenare è di solito la **rete di accesso**, cioè l'ultimo pezzo, quello che entra in casa.` },
      { type: "text", title: "In dieci, sullo stesso cavo", body: `Adesso ci sono dieci server e dieci client, e dieci download che attraversano tutti **lo stesso collegamento** al centro, largo \`R\`. Se \`R\` è cento volte \`Rs\` e \`Rc\`, non cambia niente: ognuno ha \`min{Rs, Rc}\`.

Ma se \`R\` è dello stesso ordine di grandezza? Prendi \`Rs\` = 2 Mbps, \`Rc\` = 1 Mbps, \`R\` = 5 Mbps, e un cavo che divide in parti uguali. A ogni download tocca un decimo di 5 Mbps: **500 kbps**. Il collo di bottiglia non è più l'accesso, è il cavo in comune.` },
      { type: "scene", id: "nucleo", fig: "1.20", title: "La fetta di ognuno", intro: "Parti dai numeri del libro. Poi togli qualche download, oppure allarga il cavo.", caption: "Ogni colore è un download. Il cavo al centro è disegnato in scala con gli altri fino a 20 Mbps circa." },
      { type: "text", title: "Non bastano le velocità", body: `Quindi il throughput non dipende solo dalla velocità dei collegamenti lungo il percorso. Dipende anche dal **traffico degli altri**. Un cavo veloce può essere il collo di bottiglia, se ci passano in tanti. E lo stesso percorso può darti 1 Mbps di mattina e la metà alla sera.` },
      { type: "check", id: "c-cavo", q: "Venti utenti scaricano insieme dalla tua istanza, che ha una scheda di rete da 1 Gbps. Ognuno ha a casa una linea da 100 Mbps. A che velocità scarica ognuno, più o meno?", answer: 0, options: [
        ["50 Mbps", "Mille diviso venti fa 50, che è meno dei 100 di casa. Il collo di bottiglia è la tua scheda."],
        ["100 Mbps, perché 1 Gbps è dieci volte tanto", "Lo è per uno solo. In venti chiederebbero 2 Gbps."],
        ["1 Gbps diviso fra chi arriva prima", "Le connessioni attive si spartiscono il collegamento, non si mettono in fila. Alla lunga ognuna ne ha circa una parte uguale."]] },
      { type: "today", body: `Nel 2020 frenava quasi sempre l'accesso. In Italia, secondo l'AGCOM, a marzo 2026 il [37,6% delle linee fisse](${AGCOM}) è venduto a 1 Gbps o più. Quattro anni prima era il 13,7%. Così spesso il collo si sposta **dentro casa**. Uno studio dell'università di Chicago [ha misurato](${WIFI}) 52 abitazioni: con linee oltre gli 800 Mbps, a frenare era il Wi-Fi nel 100% dei casi.` },
      { type: "work", body: `Nel cloud il cavo in comune è spesso la scheda di rete della macchina. Le istanze AWS fino a 16 vCPU promettono «fino a» una certa banda, ma [quella garantita è più bassa](${EC2}): il resto è credito che si consuma, e in genere dura da 5 a 60 minuti. Un test di carico di tre minuti non se ne accorge. La produzione sì.` },
    ],
    recap: ["Da solo hai `min{Rs, Rc}`: il centro di Internet di solito è largo, e frena l'accesso.", "In dieci su un cavo da `R` hai al massimo `R/10`: il collo può spostarsi sul cavo in comune.", "Il throughput dipende dalle velocità dei collegamenti **e** dal traffico degli altri."],
    words: [["Rete di accesso", "L'ultimo tratto, quello che collega una casa o un ufficio a Internet."], ["Nucleo della rete (core)", "I collegamenti fra provider, in mezzo a Internet."]],
  },
];
