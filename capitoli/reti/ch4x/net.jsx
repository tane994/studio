// Pezzi comuni agli esercizi di networking: chi parla con chi un passo alla volta, le barre del tempo, le miniature dei gruppi
import { useEffect } from "react";
import { C, Stepper, clamp, ease } from "base";
import { Building, Cable, Database, Glow, HomeRouter, Label, Laptop, Letter, Phone, Rack, Router, Scene, WebPage, along } from "kit";
import { Cross } from "objects";

// Una macchina in piedi su (x, y). s: 0 grande, 1 piccola
const HIGH = { laptop: [86, 62], phone: [92, 74], rack: [112, 78], cache: [112, 78], router: [72, 56], home: [56, 44], db: [84, 62], building: [104, 74] };
function Machine({ kind, x, y, s, color, seed, done }) {
  const h = HIGH[kind][s];
  if (kind === "laptop") return <Laptop x={x} y={y} w={s ? 78 : 116} color={color}>{(a, b) => (done ? <WebPage w={a} h={b} /> : <rect width={a} height={b} fill="#10202f" />)}</Laptop>;
  if (kind === "phone") return <Phone x={x} y={y} h={h}>{(a, b) => <rect width={a} height={b} rx={6} fill={done ? "#f4f6f8" : "#10202f"} />}</Phone>;
  if (kind === "home") return <HomeRouter x={x} y={y} w={s ? 54 : 72} waves={!s} />;
  if (kind === "router") return <Router x={x} y={y} h={h} seed={seed} />;
  if (kind === "db") return <Database x={x} y={y} w={s ? 48 : 68} h={h} color={color} />;
  if (kind === "building") return <Building x={x} y={y} w={s ? 60 : 84} h={h} floors={4} cols={4} seed={seed} />;
  return <Rack x={x} y={y} h={h} color={color} seed={seed} />;
}

// journey({ actors: [{ id, kind, name, color, tone }], moves: { passo: [["lap", "dns"], ...] }, facts: { passo: ["lap", "che cosa sa adesso"] }, wrong: { passo: "lap" }, last: "passo che chiude" })
// La figura di un esercizio «metti in fila»: i messaggi viaggiano fra le macchine, e sotto ognuna resta scritto quello che ha saputo
export function journey({ actors, moves, facts = {}, wrong = {}, last, label }) {
  const who = Object.fromEntries(actors.map((a, i) => [a.id, i])), tell = actors.filter((a) => Object.values(facts).some(([id]) => id === a.id));
  return function Journey({ line, t, stuck }) {
    const k = Math.min(Math.floor(t + 1e-6), line.length), did = line.slice(0, k), now = t > k ? line[k] : null, raw = t - k, known = {};
    did.forEach((id) => { const f = facts[id]; if (f) known[f[0]] = f[1]; });
    return (
      <>
        <Scene h={(w) => (w < 620 ? 304 : 214)} label={`${label}. ${k} passi fatti`}>
          {(w, _, H) => {
            const s = w < 620 ? 1 : 0, rows = s ? 2 : 1, per = Math.ceil(actors.length / rows), G = s ? [124, 264] : [H - 46], under = s ? 14 : 16;
            const at = actors.map((_, i) => { const r = Math.floor(i / per), n = r ? actors.length - per : per; return [w * ((i - r * per + 0.5) / n), G[r], r]; }), big = Math.min(actors.length > 4 ? w / per - 14 : 999, 999);
            const way = (a, b) => { const A = at[a], B = at[b], fa = A[1] + under, fb = B[1] + under, up = (p, i) => [p[0], p[1] - HIGH[actors[i].kind][s] * 0.4]; return A[2] === B[2] ? [up(A, a), [A[0], fa], [B[0], fb], up(B, b)] : [up(A, a), [A[0], fa], [w - 9, fa], [w - 9, fb], [B[0], fb], up(B, b)]; };
            const hops = moves[now] || [], h = Math.min(hops.length - 1, Math.floor(raw * hops.length)), f = ease(clamp(raw * hops.length - h)), hop = hops[h], bad = stuck && who[wrong[stuck] ?? moves[stuck]?.[0]?.[0]];
            return (
              <>
                {G.map((g, r) => <g key={r}><rect x={-10} y={g} width={w + 20} height={34} fill="url(#k-floor)" /><path d={`M-10 ${g}H${w + 10}`} stroke="#ffffff1c" /></g>)}
                {G.map((g, r) => { const l = at.filter((p) => p[2] === r); return <Cable key={r} points={[[l[0][0], g + under], [s ? w - 9 : l.at(-1)[0], g + under]]} w={s ? 4 : 5} lit={!!hop} />; })}
                {s === 1 && <Cable points={[[w - 9, G[0] + under], [w - 9, G[1] + under]]} w={4} lit={!!hop} />}
                {actors.map((a, i) => <g key={a.id}><path d={`M${at[i][0]} ${at[i][1]}v${under}`} stroke="#39434f" strokeWidth={4} /><Machine kind={a.kind} x={at[i][0]} y={at[i][1]} s={s} color={a.color} seed={i + 2} done={last && did.includes(last)} /><Label x={at[i][0]} y={at[i][1] - HIGH[a.kind][s] - 10} color={a.tone || "#c9d1d9"} bold>{a.name}</Label></g>)}
                {hop && (() => { const p = along(way(who[hop[0]], who[hop[1]]), f); return <Letter x={p[0]} y={p[1]} w={s ? 26 : 32} color={actors[who[hop[0]]].color || C.client} />; })()}
                {bad !== undefined && bad !== null && bad !== false && at[bad] && (() => { const [x, g] = at[bad], y = g - HIGH[actors[bad].kind][s] * 0.5; return <><Glow x={x} y={y} r={46} color={C.bad} opacity={0.9} /><circle cx={x} cy={y} r={17} fill="#2a0f12" stroke={C.bad} strokeWidth={2} /><Cross x={x} y={y} r={7} /></>; })()}
              </>
            );
          }}
        </Scene>
        {tell.length > 0 && <ul className="knows">{tell.map((a) => <li key={a.id} data-on={known[a.id] ? "" : undefined}><b style={{ color: a.tone || "#c9d1d9" }}>{a.name}</b>{known[a.id] || "non sa ancora niente"}</li>)}</ul>}
      </>
    );
  };
}

// Righe con le barre del tempo, come nella scheda Network del browser. bars: [{ from, to, color }], rows: [{ name, note, bars, tone }]
export function Bars({ rows, end, unit = "ms", tick, now, label, left = 118 }) {
  return (
    <Scene h={rows.length * 25 + 44} label={label}>
      {(w, n, H) => {
        const l = n ? Math.min(left, 104) : left + 30, r = w - 14, X = (v) => l + (v / end) * (r - l), step = n ? tick * 2 : tick, every = [1, 2, 3, 4, 5, 6, 8].find((k) => X(step * k) - l > 62) || 10, marks = Array.from({ length: Math.floor(end / step / every) + 1 }, (_, i) => i * step * every);
        return (
          <>
            {marks.map((v) => <g key={v}><path d={`M${X(v)} 8V${H - 30}`} stroke="#ffffff14" /><text x={X(v)} y={H - 10} textAnchor={v === 0 ? "start" : X(v) > r - 24 ? "end" : "middle"} fontSize={13} fill="#8b949e">{v === 0 ? `0 ${unit}` : v}</text></g>)}
            {rows.map((row, i) => { const y = 12 + i * 25; return (
              <g key={i}>{i % 2 === 0 && <rect x={0} y={y - 3} width={w} height={25} fill="#ffffff07" />}<Label x={8} y={y + 14} anchor="start" mono color={row.tone || "#c9d1d9"}>{row.name}</Label>
                {row.bars.map((b, j) => { const to = Math.min(b.to, now ?? Infinity); return to > b.from && <rect key={j} x={X(b.from)} y={y + 2} width={Math.max(2, X(to) - X(b.from))} height={15} rx={2.5} fill={b.color} opacity={b.dim ? 0.35 : 1} />; })}
                {!row.bars.length && row.note && <text x={l} y={y + 14} fontSize={13} fill="#7d8590">{row.note}</text>}</g>); })}
            {now !== undefined && now < end && <path d={`M${X(now)} 4V${H - 28}`} stroke="#fff" strokeWidth={1.4} opacity={0.75} />}
          </>
        );
      }}
    </Scene>
  );
}
// Fa ripartire il racconto quando si preme «Vediamo»
export const useReplay = (ran, s) => useEffect(() => { if (ran) s.restart(); }, [ran]);
export { Stepper };

// ---- miniature dei gruppi: 168 per 92 -------------------------------------------------------------------------------------------------------
export const mini = {
  Name: () => <g><rect x={12} y={26} width={60} height={40} rx={4} fill="url(#o-paper)" /><text x={42} y={51} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1b2430">www</text><path d="M80 46H112m-8 -7 8 7-8 7" stroke="#8b949e" strokeWidth={3} fill="none" /><rect x={120} y={26} width={36} height={40} rx={4} fill="none" stroke={C.bad} strokeWidth={2.4} strokeDasharray="5 4" /><text x={138} y={53} textAnchor="middle" fontSize={20} fontWeight={700} fill={C.bad}>?</text></g>,
  Closed: () => <g><g transform="translate(50 84) scale(.62)"><Rack x={0} y={0} h={112} color={C.server} seed={3} /></g><rect x={96} y={18} width={42} height={64} rx={2} fill="#8a5546" stroke="#4a2d14" /><circle cx={130} cy={52} r={3} fill="#facc15" /><Cross x={117} y={48} r={11} /></g>,
  Reply: () => <g><g transform="translate(40 84) scale(.62)"><Rack x={0} y={0} h={112} color={C.ok} seed={5} /></g><Letter x={112} y={48} w={58} color={C.ok} /></g>,
  Copy: () => <g>{[[34, 14, 0.5], [58, 24, 1]].map(([x, y, o], i) => <g key={i} opacity={o}><rect x={x + 3} y={y + 4} width={70} height={54} rx={3} fill="#000" opacity={0.5} /><rect x={x} y={y} width={70} height={54} rx={3} fill="url(#o-paper)" />{[0, 1, 2].map((j) => <rect key={j} x={x + 9} y={y + 12 + j * 12} width={52 - j * 9} height={5} rx={2} fill="#8b98a8" />)}</g>)}<circle cx={132} cy={66} r={16} fill="#0b0f16" stroke={C.cache} strokeWidth={3} /><path d="M132 57v9l6 5" stroke={C.cache} strokeWidth={3} fill="none" /></g>,
  Keep: () => <g><rect x={48} y={14} width={72} height={64} rx={5} fill="url(#k-steel)" stroke="#59636f" />{[0, 1, 2].map((i) => <g key={i}><rect x={54} y={20 + i * 19} width={60} height={15} rx={2} fill="#1b222b" /><rect x={76} y={25 + i * 19} width={16} height={4} rx={2} fill={C.cache} /></g>)}</g>,
  Ask: () => <g><rect x={16} y={18} width={52} height={56} rx={5} fill="url(#k-steel)" stroke="#59636f" /><rect x={22} y={26} width={40} height={14} rx={2} fill="#1b222b" /><rect x={34} y={31} width={16} height={4} rx={2} fill={C.cache} /><path d="M78 38H142m-8 -7 8 7-8 7M142 60H78m8 -7-8 7 8 7" stroke={C.client} strokeWidth={3} fill="none" /></g>,
  None: () => <g><rect x={50} y={16} width={68} height={58} rx={4} fill="none" stroke="#8b949e" strokeWidth={2.4} strokeDasharray="6 5" /><Cross x={84} y={45} r={14} /></g>,
  Peers: () => { const P = [[34, 28], [84, 20], [134, 30], [52, 72], [116, 72]]; return <g>{[[0, 1], [1, 2], [0, 3], [3, 4], [2, 4], [1, 3], [1, 4]].map(([a, b]) => <path key={`${a}${b}`} d={`M${P[a]}L${P[b]}`} stroke={C.ok} strokeWidth={2} />)}{P.map(([x, y]) => <g key={x}><rect x={x - 14} y={y - 10} width={28} height={18} rx={2} fill="#10202f" stroke="#9aa7b5" strokeWidth={2} /><rect x={x - 18} y={y + 8} width={36} height={4} rx={1.5} fill="#9aa7b5" /></g>)}</g>; },
  One: () => <g><g transform="translate(84 86) scale(.7)"><Rack x={0} y={0} h={112} color={C.server} seed={2} /></g></g>,
  Many: ({ tone = C.cache, moon }) => <g>{[30, 84, 138].map((x, i) => <g key={x} transform={`translate(${x} 84) scale(.46)`}><Rack x={0} y={0} h={112} color={tone} seed={i + 1} /></g>)}{moon ? <path d="M92 6a12 12 0 1 0 10 18a10 10 0 0 1 -10 -18z" fill="#fde68a" /> : <text x={84} y={24} textAnchor="middle" fontSize={20} fontWeight={700} fill="#c9d1d9">?</text>}</g>,
};
export const netStyle = `
.wb .knows{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:12px 0 0!important;padding:0!important;max-width:none!important}
.wb .knows li{margin:0;padding:8px 11px;border:1px dashed var(--line2);border-radius:8px;font-size:14px;line-height:1.4;color:var(--dim);min-height:58px}
.wb .knows li[data-on]{border-style:solid;color:var(--text)}.wb .knows b{display:block;font-size:13px}`;
