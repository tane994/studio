// Le figure con cui si prevede: lo switch che impara, i cavi divisi, le risposte insieme, il conto di un clic
import { useState } from "react";
import { C, Stats, Toggle, ease, num, useStepper } from "base";
import { Label, Laptop, Letter, Rack, Router, Scene } from "kit";
import { Bars, Stepper, useReplay } from "./net.jsx";
import { burst, click, learn, share, sum, waves } from "./models.js";

const Row = ({ children }) => <div style={{ marginTop: 14 }}>{children}</div>;
const HUES = ["#58a6ff", "#a78bfa", "#f59e0b", "#34d399", "#f472b6", "#22d3ee"];

// ---- lo switch e la sua tabella -------------------------------------------------------------------------------------------------------------------
export function Learn({ work, ran }) {
  const P = work.ports, log = learn(P.length, work.frames), N = log.length, s = useStepper(N, { ms: 1500, from: "start" }), t = ran ? s.t : 0, i = Math.min(Math.floor(t + 1e-6), N), f = t - i, now = ran && i < N && f > 0 ? log[i] : null, known = i ? log[i - 1].known : [], sent = log.slice(0, i).reduce((a, x) => a + x.outs.length, 0);
  useReplay(ran, s);
  return (
    <>
      <Scene h={(w) => (w < 620 ? 246 : 262)} label={ran ? `${i} trame passate, ${sent} copie uscite. In tabella: ${known.map((k) => P[k].name).join(", ") || "nessuno"}` : `Uno switch appena acceso con ${P.length} apparecchi`}>
        {(w, n, H) => {
          const X = (k) => w * ((k + 0.5) / P.length), sw = Math.min(w - 24, 560), sy = 46, G = H - 40, port = (k) => w / 2 + ((k + 0.5) / P.length - 0.5) * (sw - 30), top = G - (n ? 58 : 74), go = (k, a) => { const x0 = X(k), x1 = port(k), y0 = top - 6, y1 = sy + 34; return [x0 + (x1 - x0) * a, y0 + (y1 - y0) * a]; };
          return (
            <>
              <rect x={w / 2 - sw / 2} y={sy - 18} width={sw} height={46} rx={5} fill="url(#k-steel)" stroke="#59636f" /><Label x={w / 2} y={18} bold>switch</Label>
              {P.map((p, k) => { const on = known.includes(k) || now?.from === k; return <g key={k}><path d={`M${port(k)} ${sy + 28}L${X(k)} ${top}`} stroke={now && (now.from === k || (f > 0.5 && now.outs.includes(k))) ? C.client : "#39434f"} strokeWidth={4} /><rect x={port(k) - 12} y={sy + 4} width={24} height={18} rx={2} fill="#0b0f16" stroke={on ? C.ok : "#59636f"} strokeWidth={2} /><text x={port(k)} y={sy + 17} textAnchor="middle" fontSize={13} fontWeight={700} fill={on ? "#6ee7b7" : "#8b949e"}>{k + 1}</text><circle cx={port(k)} cy={sy - 8} r={3} fill={on ? C.ok : "#39434f"} />
                {p.kind === "rack" ? <Rack x={X(k)} y={G} h={n ? 58 : 74} color={C.server} seed={k + 2} /> : p.kind === "router" ? <Router x={X(k)} y={G} h={n ? 42 : 52} seed={3} /> : <Laptop x={X(k)} y={G} w={n ? 54 : 84} color={HUES[k]}>{(a, b) => <rect width={a} height={b} fill="#10202f" />}</Laptop>}
                <Label x={X(k)} y={G + 22} size={13} color={on ? "#6ee7b7" : "#c9d1d9"}>{p.name}</Label></g>; })}
              {now && (f < 0.5 ? (() => { const [x, y] = go(now.from, ease(f * 2)); return <Letter x={x} y={y} w={28} color={C.client} />; })() : now.outs.map((k) => { const [x, y] = go(k, 1 - ease(f * 2 - 1)); return <Letter key={k} x={x} y={y} w={28} color={now.outs.length > 1 ? C.cache : C.ok} />; }))}
            </>
          );
        }}
      </Scene>
      <ol className="sent">{work.frames.map(([a, b], k) => <li key={k} data-on={ran && k < i ? "" : undefined}><span>{P[a].name} → {b === null ? "tutti" : P[b].name}</span><b>{ran && k < i ? (log[k].outs.length > 1 ? `${log[k].outs.length} copie` : "1 copia") : ""}</b></li>)}</ol>
      {ran && <><Stats items={[[String(sent), "copie uscite", C.client], [String(known.length), "righe in tabella", C.ok]]} /><Stepper s={s} /></>}
    </>
  );
}

// ---- i cavi, larghi quanto la loro capacità, divisi fra i flussi -----------------------------------------------------------------------------------
export function Lanes({ work, ran }) {
  const [k, setK] = useState(0), p = work.plans[ran ? k : 0], top = work.top || Math.max(...p.lanes.map((l) => l.cap)), one = p.lanes.length === 1, H = one ? 88 : 50; let id = 0;
  return (
    <>
      <Scene h={p.lanes.length * (H + 14) + 14} label={p.lanes.map((l, i) => `${work.lane || "cavo"} ${i + 1}: ${l.n} flussi${ran ? `, ${num(share(l.cap, l.n, p.want), 1)} Gbps a testa` : ""}`).join("; ")}>
        {(w, n) => { const l0 = n ? 66 : 120, r = w - (n ? 92 : 168); return p.lanes.map((l, i) => { const y = 14 + i * (H + 14), th = H * (l.cap / top), v = share(l.cap, l.n, p.want), each = (v / top) * H, used = each * l.n; return (
          <g key={i}><Label x={6} y={y + H / 2 + 5} anchor="start" bold>{`${work.lane || "cavo"}${one ? "" : ` ${i + 1}`}`}</Label><rect x={l0} y={y + (H - th) / 2} width={r - l0} height={th} rx={5} fill="#0b1119" stroke="#4b5866" strokeWidth={2} />
            {ran && Array.from({ length: l.n }, (_, j) => { const c = HUES[(p.hue ? p.hue(id) : id) % HUES.length]; id++; return <rect key={j} x={l0 + 2} y={y + (H - used) / 2 + j * each + 0.5} width={r - l0 - 4} height={Math.max(1, each - 1)} fill={c} opacity={0.9} />; })}
            <Label x={r + 10} y={y + H / 2 - (n ? 4 : 3)} anchor="start" size={13} color="#8b949e">{n ? `${l.cap} Gbps` : `${l.cap} Gbps, ${l.n} ${l.n === 1 ? "flusso" : "flussi"}`}</Label><Label x={r + 10} y={y + H / 2 + 15} anchor="start" size={14} bold color={!ran || !l.n ? "#8b949e" : v < p.want ? "#fca5a5" : "#6ee7b7"}>{!l.n ? "vuoto" : ran ? `${num(v, 1)} ${n ? "l'uno" : "a testa"}` : n ? `${l.n} flussi` : ""}</Label></g>); }); }}
      </Scene>
      {ran && work.plans.length > 1 && <Row><Toggle label="Che cosa cambi" value={k} onChange={setK} options={work.plans.map((x, i) => [i, x.name])} /></Row>}
    </>
  );
}

// ---- molte risposte per una porta sola ---------------------------------------------------------------------------------------------------------------
export function Burst({ work, ran }) {
  const c = work.c, [k, setK] = useState(0), b = burst(c), w2 = ran && k ? waves(c, work.waves) : b.all, lost = ran && !k ? b.lost : 0, per = Math.ceil(c.n / work.waves), rows = ran && k ? Array.from({ length: work.waves }, (_, i) => ({ name: `ondata ${i + 1}`, bars: [{ from: i * (w2 / work.waves), to: (i + 1) * (w2 / work.waves), color: C.client }] })) : [{ name: "arrivate", bars: ran ? [{ from: 0, to: b.first, color: C.client }] : [] }, { name: "attesa", bars: ran && lost ? [{ from: b.first, to: c.timer, color: C.bad }] : [] }, { name: "rispedite", bars: ran && lost ? [{ from: c.timer, to: b.all, color: C.cache }] : [] }];
  return (
    <>
      <Scene h={(w) => { const cols = w < 620 ? 10 : 15; return Math.ceil(c.n / cols) * 30 + 40; }} label={ran ? `${c.n} risposte: ${c.n - lost} entrano nella coda, ${lost} si perdono` : `${c.n} risposte pronte nello stesso istante`}>
        {(w, n) => { const cols = n ? 10 : 15, cw = Math.min(52, (w - 20) / cols), x0 = (w - cw * cols) / 2; return (
          <><Label x={x0 + 2} y={20} anchor="start">{ran && k ? `${work.waves} ondate da ${per}, una dopo l'altra` : "le risposte, tutte insieme"}</Label>
            {Array.from({ length: c.n }, (_, i) => { const bad = lost && i >= b.fit; return <g key={i} opacity={bad ? 0.55 : 1}><Letter x={x0 + ((i % cols) + 0.5) * cw} y={46 + Math.floor(i / cols) * 30} w={26} color={!ran ? C.idle : bad ? C.bad : k ? HUES[Math.floor(i / per)] : C.client} />{bad && <path d={`M${x0 + ((i % cols) + 0.5) * cw - 9} ${37 + Math.floor(i / cols) * 30}l18 18m0 -18l-18 18`} stroke={C.bad} strokeWidth={3} />}</g>; })}</>); }}
      </Scene>
      {ran && <Bars rows={rows} end={k ? 1 : 220} tick={k ? 0.25 : 50} label={`La pagina è pronta dopo ${num(w2, 1)} millisecondi`} />}
      {ran && <><Stats items={[[String(c.n - lost), "entrano in coda", C.client], [String(lost), "si perdono", C.bad], [`${num(w2, w2 < 10 ? 2 : 0)} ms`, "la pagina è pronta"]]} /><Row><Toggle label="Come chiedi" value={k} onChange={setK} options={[[0, "Tutte insieme"], [1, `In ${work.waves} ondate`]]} /></Row></>}
    </>
  );
}

// ---- il conto di un clic -------------------------------------------------------------------------------------------------------------------------------
const STEP = { DNS: C.server, TCP: C.cache, TLS: "#f472b6", richiesta: C.client, server: C.ok };
export function Click({ work, ran }) {
  const [k, setK] = useState(0), c = work.plans[ran ? k : 0].c; let at = 0;
  const rows = click(c).filter(([name]) => name !== "TLS" || c.tls).map(([name, ms]) => { const from = at; at += ms; return { name, note: ran ? "già pronto" : "?", bars: ran && ms ? [{ from, to: at, color: STEP[name] }] : [] }; });
  return (
    <>
      <Bars rows={rows} end={work.end} tick={work.tick} label={ran ? `In tutto ${sum(c)} millisecondi` : "I passi di un clic"} />
      {ran && <><Stats items={[[`${num(sum(c))} ms`, "in tutto"], [`${num(sum(c) - c.server - (c.warm ? 0 : c.dns))} ms`, "in viaggio fino al server", C.client]]} /><Row><Toggle label="Quale caso" value={k} onChange={setK} options={work.plans.map((p, i) => [i, p.name])} /></Row></>}
    </>
  );
}
export const viewStyle = `
.wb .sent{list-style:none;counter-reset:s;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:6px 14px;margin:12px 0 0!important;padding:0!important;max-width:none!important}
.wb .sent li{counter-increment:s;display:flex;gap:10px;justify-content:space-between;margin:0;padding:7px 11px;border:1px solid var(--line2);border-radius:7px;font-size:14px;color:var(--text)}.wb .sent li span::before{content:counter(s) ". ";color:var(--dim)}.wb .sent li[data-on]{background:#12304f55}.wb .sent b{color:#9ecbff;white-space:nowrap}`;
