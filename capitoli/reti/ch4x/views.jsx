// Le figure con cui si prevede: le isole, la tabella, l'anello, la strada stretta
import { useState } from "react";
import { C, Stats, Toggle, ease, num, useStepper } from "base";
import { Cable, HomeRouter, Label, Letter, Router, Scene } from "kit";
import { Cross } from "objects";
import { Stepper, useReplay } from "./net.jsx";
import { faces, inside, isles, pick, ring, road } from "./models.js";

const Row = ({ children }) => <div style={{ marginTop: 14 }}>{children}</div>;
const HUE = ["#58a6ff", "#34d399", "#f59e0b", "#a78bfa", "#f472b6", "#22d3ee", "#a3e635", "#fb923c", "#f87171", "#e2e8f0"];

// ---- le isole: router in fila, ognuno con le sue reti sopra e sotto ------------------------------------------------------------------------------
const Pc = ({ x, y, k }) => <g><rect x={x - 9 * k} y={y - 13 * k} width={18 * k} height={12 * k} rx={1.5} fill="#10202f" stroke="#9aa7b5" strokeWidth={1.6} /><rect x={x - 12 * k} y={y} width={24 * k} height={2.6} rx={1} fill="#9aa7b5" /></g>;
const Box = ({ x, y, w }) => <g><rect x={x - w / 2} y={y - 6} width={w} height={12} rx={2} fill="url(#k-steel)" stroke="#59636f" />{[0, 1, 2, 3].map((i) => <rect key={i} x={x - w / 2 + 5 + i * (w - 10) / 4} y={y - 2} width={(w - 10) / 4 - 3} height={4} fill="#1b222b" />)}</g>;
export function Isles({ work, ran }) {
  const c = work.c, total = isles(c); let id = 0;
  const lans = c.routers.flatMap((r, i) => r.lans.map((l, j) => ({ ...l, i, j, id: id++ }))), cables = c.links.map((l) => ({ l, id: id++ }));
  return (
    <>
      <Scene h={(w) => (w < 620 ? 330 : 318)} label={ran ? `Staccate tutte le interfacce restano ${total} isole` : `${c.routers.length} router uniti da ${c.links.length} cavi, con ${lans.length} reti attaccate`}>
        {(w, n, H) => {
          const N = c.routers.length, X = (i) => w * ((i + 0.5) / N), mid = H / 2, up = (l) => l.j === 0, bw = Math.min(w / N - 10, 178), bh = 78, k = n ? 0.8 : 1, y0 = (l) => (up(l) ? 26 : H - 26 - bh), cut = ran ? 7 : 0, on = (i) => (ran ? HUE[i % HUE.length] : "#39434f");
          return (
            <>
              {cables.map(({ l: [a, b], id }) => { const far = b - a > 1, y = far ? mid + 34 : mid, g = n ? 24 : 34; return far ? <path key={id} d={`M${X(a) + 10} ${mid + 20}V${mid + 32}Q${X(a) + 10} ${mid + 40} ${X(a) + 20} ${mid + 40}H${X(b) - 20}Q${X(b) - 10} ${mid + 40} ${X(b) - 10} ${mid + 32}V${mid + 20}`} fill="none" stroke={on(id)} strokeWidth={5} /> : <g key={id}><path d={`M${X(a) + g + cut} ${y}H${X(b) - g - cut}`} stroke={on(id)} strokeWidth={5} />{ran && <text x={(X(a) + X(b)) / 2} y={y - 9} textAnchor="middle" fontSize={15} fontWeight={700} fill={on(id)}>{id + 1}</text>}</g>; })}
              {lans.map((l) => { const x = X(l.i), y = y0(l), edge = up(l) ? y + bh : y, mx = l.two ? x - bw * 0.22 : x, many = l.pcs; return (
                <g key={l.id}><path d={`M${x} ${up(l) ? mid - 20 - cut : mid + 20 + cut}V${edge}`} stroke={on(l.id)} strokeWidth={4} />
                  <rect x={x - bw / 2} y={y} width={bw} height={bh} rx={10} fill={ran ? `${on(l.id)}22` : "#141b26"} stroke={on(l.id)} strokeWidth={ran ? 2.4 : 1.4} />
                  {l.two && <path d={`M${x - bw * 0.22} ${y + 58}H${x + bw * 0.22}`} stroke="#7d8590" strokeWidth={3} />}{l.wifi ? <HomeRouter x={x} y={y + 68} w={n ? 34 : 42} waves={false} /> : <Box x={mx} y={y + 58} w={bw * (l.two ? 0.34 : 0.5)} />}{l.two && <Box x={x + bw * 0.22} y={y + 58} w={bw * 0.34} />}
                  {Array.from({ length: many }, (_, p) => <Pc key={p} x={x + (p - (many - 1) / 2) * ((bw - 26) / Math.max(3, many - 0.4))} y={y + 32} k={k * 0.86} />)}
                  <Label x={x} y={up(l) ? y - 8 : y + bh + 18} color={ran ? on(l.id) : "#c9d1d9"} bold={ran}>{ran ? `${l.id + 1}. ${l.name}` : l.name}</Label></g>); })}
              {c.routers.map((r, i) => <g key={i}><Router x={X(i)} y={mid + 20} h={n ? 40 : 46} seed={i + 2} /><Label x={X(i) + (n ? 24 : 34)} y={mid + 34} anchor="start" bold color="#9ecbff">{r.name}</Label></g>)}
            </>
          );
        }}
      </Scene>
      {ran && <Stats items={[[String(total), "subnet"], ...c.routers.map((r, i) => [String(faces(c, i)), `indirizzi di ${r.name}`])]} />}
    </>
  );
}

// ---- la tabella di un router: quali righe corrispondono, e quale vince -----------------------------------------------------------------------------
export function Table({ work, ran }) {
  const [k, setK] = useState(0), to = work.to[k], rows = to.cut === undefined ? work.rows : work.rows.filter((_, i) => i !== to.cut), win = pick(rows, to.ip);
  return (
    <>
      <div className="fwd" role="table" aria-label={ran ? `Per ${to.ip} vince ${rows[win][0]}` : "La tabella di inoltro"}>
        <div className="fh"><span>se comincia come</span><span>esce verso</span><span /></div>
        {work.rows.map((r, i) => { const gone = ran && to.cut === i, hit = ran && !gone && inside(to.ip, r[0]), top = hit && rows[win] === r; return <div key={r[0]} className="fr" data-s={gone ? "gone" : top ? "win" : hit ? "hit" : ran ? "no" : undefined}><code>{r[0]}</code><span>{r[1]}</span><em>{gone ? "riga sparita" : top ? "vince" : hit ? "corrisponde" : ""}</em></div>; })}
      </div>
      {ran && <Row><Toggle label="Il datagramma va a" value={k} onChange={setK} options={work.to.map((t, i) => [i, t.name || t.ip])} /></Row>}
    </>
  );
}

// ---- l'anello ----------------------------------------------------------------------------------------------------------------------------------------
export function Ring({ work, ran }) {
  const { n, ttl } = work, r = ring(n, ttl), s = useStepper(ttl, { ms: ttl > 30 ? 190 : 430, from: "start" }), t = ran ? s.t : 0, i = Math.min(Math.floor(t + 1e-6), ttl), f = ease(t - i), dead = ran && i >= ttl, hop = r.hops[Math.min(i, ttl - 1)];
  const seen = r.hops.slice(0, ran ? Math.min(i, ttl) : 0), crossed = seen.filter((h) => h.at === 0 && h.left > 0).length, left = !ran || i === 0 ? ttl : r.hops[i - 1].left;
  useReplay(ran, s);
  return (
    <>
      <Scene h={(w) => (w < 620 ? 290 : 300)} label={ran ? (dead ? `Il router ${"ABCDE"[r.dies]} toglie l'ultimo punto e butta il datagramma` : `TTL ${left}`) : `${n} router che si rimandano lo stesso datagramma`}>
        {(w, m, H) => {
          const cx = w / 2 + (m ? 14 : 0), cy = H / 2 + 10, R = [Math.min(w * 0.33, 210), 88], P = Array.from({ length: n }, (_, j) => { const a = -Math.PI + (j / n) * Math.PI * 2 + (n === 3 ? 0.35 : Math.PI / 4); return [cx + Math.cos(a) * R[0], cy + Math.sin(a) * R[1]]; }), E = [6, P[0][1]];
          const from = i === 0 ? E : P[r.hops[i - 1].at], to = P[hop.at], p = dead ? P[r.dies] : [from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f];
          return (
            <>
              <Cable points={[E, P[0]]} w={4} />{P.map((a, j) => <Cable key={j} points={[a, P[(j + 1) % n]]} w={5} lit={ran && !dead && i > 0 && r.hops[i - 1].at === j} />)}
              {P.map((a, j) => <g key={j}><Router x={a[0]} y={a[1] + 24} h={m ? 46 : 54} seed={j + 2} /><Label x={a[0]} y={a[1] > cy ? a[1] + 44 : a[1] - 34} bold color={dead && j === r.dies ? "#fca5a5" : "#9ecbff"}>{`router ${"ABCDE"[j]}`}</Label></g>)}
              {dead ? <><circle cx={p[0]} cy={p[1]} r={17} fill="#2a0f12" stroke={C.bad} strokeWidth={2} /><Cross x={p[0]} y={p[1]} r={7} /></> : <g><Letter x={ran ? p[0] : E[0] + 18} y={p[1]} w={36} color={C.cache} /><circle cx={(ran ? p[0] : E[0] + 18) + 17} cy={p[1] - 15} r={13} fill="#0b0f16" stroke={C.cache} strokeWidth={2} /><text x={(ran ? p[0] : E[0] + 18) + 17} y={p[1] - 10} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fcd34d">{left}</text></g>}
            </>
          );
        }}
      </Scene>
      {ran && <><Stats items={[[String(left), "TTL", C.cache], [String(i), "router attraversati"], [String(crossed), "passaggi sul cavo da A a B", C.client]]} /><Stepper s={s} /></>}
    </>
  );
}

// ---- la strada stretta: una riga per ogni partenza -----------------------------------------------------------------------------------------------------
export function Narrow({ work, ran }) {
  const tries = road(work.links), rows = ran ? tries : [{ size: work.links[0], ask: true }], s = useStepper(tries.length, { ms: 1100, from: "start" }), k = ran ? s.t : 0;
  useReplay(ran, s);
  return (
    <>
      <Scene h={92 + tries.length * 46} label={ran ? tries.map((x) => `${x.size} byte: ${x.stop < 0 ? "arriva" : `si ferma al tratto ${x.stop + 1}`}`).join("; ") : `Una strada di ${work.links.length} tratti`}>
        {(w, n) => { const l = n ? 74 : 150, r = w - (n ? 8 : 20), cw = (r - l) / work.links.length; return (
          <>
            {work.links.map((m, i) => { const h = 12 + ((m - 1180) / 320) * 30; return <g key={i}><rect x={l + i * cw + 3} y={60 - h} width={cw - 6} height={h} fill="#1b2a3c" stroke="#3b5573" /><Label x={l + (i + 0.5) * cw} y={80} mono>{ran || !work.hide?.includes(i) ? num(m) : "?"}</Label></g>; })}<Label x={6} y={80} anchor="start">{n ? "tratto" : "spazio nel tratto"}</Label>
            {rows.map((x, i) => { const y = 114 + i * 46, f = Math.max(0, Math.min(1, k - i)), end = x.stop < 0 ? r : l + x.stop * cw, at = l + (end - l) * ease(f); return (
              <g key={i} opacity={x.ask || f > 0 || i === 0 ? 1 : 0.25}><Label x={6} y={y + 5} anchor="start" mono bold color="#fcd34d">{n ? num(x.size) : `parte da ${num(x.size)}`}</Label><path d={`M${l} ${y}H${r}`} stroke="#2b3440" strokeWidth={3} />
                {!x.ask && <><path d={`M${l} ${y}H${at}`} stroke={x.stop < 0 ? C.ok : C.client} strokeWidth={4} />{f >= 1 && x.stop > 0 && <><circle cx={end} cy={y} r={11} fill="#2a0f12" stroke={C.bad} strokeWidth={2} /><Cross x={end} y={y} r={4.5} /><Label x={end + 17} y={y - 8} anchor="start" size={13} color="#fca5a5">{n ? `al più ${num(tries[i + 1].size)}` : `Packet Too Big: al più ${num(tries[i + 1].size)}`}</Label></>}{f > 0 && f < 1 && <Letter x={at} y={y} w={28} color={C.client} />}{f >= 1 && x.stop < 0 && <path d={`M${r - 16} ${y - 8}l6 8 11 -16`} stroke={C.ok} strokeWidth={4} fill="none" />}</>}</g>); })}
          </>); }}
      </Scene>
      {ran && <><Stats items={[[String(tries.length), "partenze"], [`${num(tries.at(-1).size)} byte`, "il datagramma che arriva", C.ok]]} /><Stepper s={s} /></>}
    </>
  );
}
export const viewStyle = `
.wb .fwd{border:1px solid var(--line2);border-radius:8px;overflow:hidden;background:#0e141c}
.wb .fh,.wb .fr{display:grid;grid-template-columns:minmax(132px,1fr) minmax(90px,1.2fr) minmax(82px,auto);gap:10px;padding:10px 12px;align-items:center;font-size:15px}
.wb .fh{background:#1a2330;color:var(--dim);font-size:13px}.wb .fr{border-top:1px solid var(--line);color:var(--text)}.wb .fr code{background:none;padding:0;color:#9ecbff;font-size:14px}.wb .fr em{font-style:normal;font-size:13px;text-align:right}
.wb .fr[data-s=no]{opacity:.45}.wb .fr[data-s=gone]{opacity:.5;text-decoration:line-through}.wb .fr[data-s=hit]{background:#12304f55}.wb .fr[data-s=hit] em{color:#9ecbff}.wb .fr[data-s=win]{background:#0f3d2a}.wb .fr[data-s=win] em{color:#6ee7b7;font-weight:700}`;
