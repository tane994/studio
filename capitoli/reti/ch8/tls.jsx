// Il motore delle due strette di mano della 8.6: la scala dei messaggi, il messaggio aperto, e chi sa che cosa
import { Inline, T, lerp, useStepper } from "base";
import { Laptop, Server, Timeline } from "kit";
import { Check, INK, Padlock, Who } from "./draw.jsx";

const WHO = [["bob", "Bob"], ["trudy", "Trudy"], ["alice", "Alice"]];
// Le tre persone in cima alla scala: Bob col portatile, Trudy sul cavo, Alice col suo server
const cast = (h, ok) => [
  { id: "bob", name: "Bob", color: INK.bob, draw: (x, y, p) => <g><Who id="bob" x={x - (p ? 6 : 30)} y={y} h={p ? h * 0.8 : h} />{!p && <Laptop x={x + 26} y={y} w={62} color={INK.bob}>{(a, b) => <><rect width={a} height={b} fill="#10233b" />{ok ? <Padlock x={a / 2} y={b - 5} h={20} /> : <rect x={5} y={6} width={a - 10} height={4} rx={2} fill="#3d5a80" />}</>}</Laptop>}</g> },
  { id: "trudy", name: "Trudy", color: INK.trudy, draw: (x, y, p) => <Who id="trudy" x={x} y={y} h={p ? h * 0.8 : h} /> },
  { id: "alice", name: "Alice", color: INK.alice, draw: (x, y, p) => <g><Who id="alice" x={x + (p ? 6 : 34)} y={y} h={p ? h * 0.8 : h} />{!p && [0, 1, 2].map((k) => <Server key={k} x={x - 58} y={y - k * 20} w={64} h={18} seed={k + 3} />)}</g> },
];
function Opened({ st }) {
  return <div className="open8"><p className="cap">{st.cap}</p>{st.open ? <div className={`msg8 ${st.tone || ""}`}><p className="tab">{st.title}</p><dl>{st.open.map(([k, v, note], i) => <div key={i}><dt>{k}</dt><dd>{v}{note && <small>{note}</small>}</dd></div>)}</dl></div> : <p className="nothing">{st.empty}</p>}</div>;
}
// rows: [[id, nome]]; know: { bob: { id: valore }, … }; now: quello che si è appena saputo
export function Knows({ rows, know, now = {}, caption = "Chi ha che cosa" }) {
  return (
    <div className="knows"><p className="cap">{caption}</p>
      <table><thead><tr><th />{WHO.map(([id, name]) => <th key={id} style={{ color: INK[id] }}>{name}</th>)}</tr></thead>
        <tbody>{rows.map(([id, name]) => <tr key={id}><th><Inline text={name} /></th>{WHO.map(([who]) => { const v = know[who]?.[id]; return <td key={who} data-has={v ? who : undefined} data-now={now[who]?.[id] ? "" : undefined}>{v || <span aria-label="non ce l'ha">–</span>}</td>; })}</tr>)}</tbody>
      </table>
    </div>
  );
}
// steps[0] è la situazione di partenza. Ogni passo: { told, until, cap, title, open, tone, empty, learn }. until: a che punto della scala si arriva
export function Shake({ steps, messages, end, px = 34, marks, notes, rows, start, label, ms = 1500 }) {
  const s = useStepper(steps.length - 1, { ms, from: "start" }), i = Math.ceil(s.t - 1e-6), st = steps[i], at = i ? lerp(steps[i - 1].until, st.until, s.t - (i - 1)) : steps[0].until;
  const know = {}; for (const [who] of WHO) know[who] = Object.assign({}, start?.[who], ...steps.slice(1, i + 1).map((x) => x.learn?.[who] || {}));
  const ladder = (t, ghost) => <Timeline actors={cast(66, i === steps.length - 1)} messages={messages.map((m) => ({ where: m.from === "bob" ? 0.25 : 0.75, ...m }))} t={t} end={end} px={px} top={108} marks={marks} notes={notes} label={ghost ? "" : label} />;
  return (
    <div className="story shake">
      <div className="ladder8">{ladder(at)}{i < steps.length - 1 && <div className="ghost8" aria-hidden="true">{ladder(end, true)}</div>}</div>
      <div className="told" aria-live="polite"><b>{i || "·"}</b><p><Inline text={st.told} /></p></div>
      <div className="stepper">
        <button className="btn" onClick={() => s.seek(i - 1)} disabled={i === 0}>‹ {T.prev}</button>
        <span className="marks">{steps.map((_, k) => <button key={k} aria-label={k ? `${T.step} ${k}` : "Situazione di partenza"} aria-current={k === i ? "step" : undefined} data-done={k < i || undefined} onClick={() => (k === i + 1 ? s.to(k) : s.seek(k))} />)}</span>
        {i < s.last ? <button className="btn primary" data-forward onClick={() => (s.playing ? s.seek(i) : s.to(i + 1))}>{T.next} ›</button> : <button className="btn" onClick={() => s.seek(0)}>{T.restart}</button>}
      </div>
      <div className="two8"><Opened st={st} /><Knows rows={rows} know={know} now={i ? st.learn : {}} /></div>
    </div>
  );
}
export const style = `
.tut .ladder8{position:relative}.tut .ghost8{position:absolute;inset:0;opacity:.17;pointer-events:none}
.tut .two8{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:22px;align-items:start;margin-top:20px;padding-top:18px;border-top:1px solid var(--line)}
.tut .open8 p,.tut .knows p,.tut .open8 dl{margin:0;max-width:none}.tut .open8 .cap,.tut .knows .cap{margin:0 0 8px;font-size:14px;color:var(--dim)}
.tut .open8{min-height:236px}.tut .open8 .nothing{padding:18px;border:1px dashed var(--line2);border-radius:8px;font-size:15px;color:var(--dim)}
.tut .msg8{border-radius:7px;overflow:hidden;background:#eef2f6;color:#1b2430}.tut .msg8 .tab{padding:6px 14px;background:#c6d0db;color:#0b0f16;font-size:14px;font-weight:700}.tut .msg8.cipher{background:repeating-linear-gradient(135deg,#2a3542 0 9px,#26303c 9px 18px);color:#dbe5f0}.tut .msg8.cipher .tab{background:#45566a;color:#fff}.tut .msg8.parch{background:#f7f0dd}.tut .msg8.parch .tab{background:#d9b85c}
.tut .msg8 dl{padding:8px 14px 12px}.tut .msg8 dl>div{display:block;padding:4px 0;border:0}.tut .msg8 dt{font-size:13px;font-weight:400;line-height:1.4;color:inherit;opacity:.78}.tut .msg8 dd{font:600 14px/1.5 "JetBrains Mono",monospace;color:inherit;overflow-wrap:anywhere}.tut .msg8 dd small{display:block;font:13px/1.45 "IBM Plex Sans",sans-serif;opacity:.85}
.tut .knows table{width:100%;border-collapse:separate;border-spacing:4px;table-layout:fixed}.tut .knows th,.tut .knows td{padding:5px 4px;border:0;background:none;font-size:14px;line-height:1.35}.tut .knows thead th{text-align:center;font-weight:700}.tut .knows thead th:first-child{width:34%}.tut .knows tbody th{text-align:left;font-weight:400;color:#c9d1d9}
.tut .knows td{text-align:center;border-radius:5px;background:#10161e;color:#59636f;font:600 13px/1.35 "JetBrains Mono",monospace;overflow-wrap:anywhere}.tut .knows td[data-has]{color:#e6edf3}.tut .knows td[data-has=bob]{background:#173356}.tut .knows td[data-has=trudy]{background:#4b1d21}.tut .knows td[data-has=alice]{background:#352a5c}.tut .knows td[data-now]{box-shadow:inset 0 0 0 2px #ffe169}
@media(max-width:760px){.tut .two8{grid-template-columns:minmax(0,1fr)}.tut .open8{min-height:0}.tut .knows table{border-spacing:3px}.tut .knows td{font-size:13px;padding:5px 1px}.tut .knows thead th:first-child{width:31%}}
@media(max-width:560px){.tut .shake .told{min-height:150px}}
`;
