// Le parti in HTML del capitolo: istruzioni SQL a colori, il terminale, la scheda che spiega un pezzo
import { Inline } from "base";

const KEYWORDS = new Set("select from where inner join left on and or insert into values update set delete create alter add column table primary key constraint as order by limit fetch first rows only not null begin commit rollback is in like top smallint varchar references const for of if return let await function".split(" "));
const paint = (line) => line.split(/(\/\*.*?\*\/|\/\/.*$|--.*$|'[^']*'|"[^"]*"|\b\d+(?:\.\d+)?\b|[A-Za-z_]\w*)/).filter(Boolean).map((p, i) => {
  const kind = /^(\/\*|\/\/|--)/.test(p) ? "c" : /^['"]/.test(p) ? "s" : /^\d/.test(p) ? "n" : KEYWORDS.has(p.toLowerCase()) ? "k" : null;
  return kind ? <span key={i} className={kind}>{p}</span> : p;
});
// on: righe accese; off: righe spente; choose(i): le righe si possono toccare
export const Sql = ({ text, on = [], off = [], choose, label }) => (
  <pre className="trace sql" aria-label={label} tabIndex={0}>{text.split("\n").map((l, i) => { const p = { className: "row", "data-on": on.includes(i) || undefined, "data-off": off.includes(i) || undefined }; return choose ? <button key={i} {...p} onClick={() => choose(i)}>{paint(l || " ")}</button> : <span key={i} {...p}>{paint(l || " ")}</span>; })}</pre>
);
// Il terminale. lines: { ask } quello che si scrive, { out } la risposta, { err } un errore. min: righe di altezza, così non balla
export const Console = ({ title = "psql", prompt = "banca=#", lines, min = 0 }) => (
  <div className="term"><p><i /><i /><i /><span>{title}</span></p><pre tabIndex={0} aria-live="polite" style={{ minHeight: `${min * 1.55 + 1.6}em` }}>{lines.map((l, i) => l.ask !== undefined ? <span key={i} className="row ask"><b>{prompt}</b> {l.ask.split("\n").map((x, k) => <span key={k}>{k > 0 && `\n${" ".repeat(prompt.length + 1)}`}{paint(x)}</span>)}{"\n"}</span> : <span key={i} className={`row ${l.err ? "err" : "out"}`}>{l.err || l.out}{"\n"}</span>)}</pre></div>
);
export const About = ({ title, text, h = 84 }) => <div className="about" aria-live="polite" style={{ marginTop: 16 }}><b>{title}</b><p style={{ minHeight: h, marginBottom: 0 }}><Inline text={text} /></p></div>;
export const Choose = ({ items, on, set, label }) => <div className="controls" role="group" aria-label={label} style={{ marginTop: 14 }}>{items.map(([id, name]) => <button key={id} className="btn" aria-pressed={on === id} onClick={() => set(id)}>{name}</button>)}</div>;
export const uiStyle = `
.tut .sql{white-space:pre;overflow-x:auto}.tut .sql .row{display:block;width:100%;min-height:1.55em;padding:1px 10px;border:0;border-left:3px solid transparent;border-radius:0;background:none;color:inherit;font:inherit;text-align:left;white-space:pre}
.tut .sql button.row{min-height:32px;cursor:pointer}.tut .sql button.row:hover{background:#ffffff0a}.tut .sql .row[data-on]{background:#1c2d4a;border-left-color:var(--blue)}.tut .sql .row[data-off]{opacity:.42}

.tut .k{color:#79b8ff}.tut .s{color:#7ee787}.tut .n{color:#f0b76a}.tut .c{color:#8b949e;font-style:italic}
.tut .term{margin-top:14px;border:1px solid var(--line2);border-radius:10px;background:#070b11;overflow:hidden}.tut .term p{display:flex;gap:7px;align-items:center;max-width:none;margin:0;padding:8px 12px;background:#1b222b;font-size:13px;color:var(--dim)}.tut .term p i{width:11px;height:11px;border-radius:11px;background:#f87171}.tut .term p i+i{background:#f59e0b}.tut .term p i+i+i{background:#34d399}.tut .term p span{margin-left:8px}
.tut .term pre{margin:0;padding:12px 14px;overflow-x:auto;font:13.5px/1.55 "JetBrains Mono",ui-monospace,monospace;color:#c9d1d9;white-space:pre}.tut .term b{color:#8b949e;font-weight:400}.tut .term .out{color:#d5dce4}.tut .term .err{color:#fca5a5}
@media(max-width:700px){.tut .sql{font-size:13px;padding-left:6px;padding-right:8px}.tut .sql .row{padding:1px 4px 1px calc(8px + 2ch);text-indent:-2ch;white-space:pre-wrap;overflow-wrap:anywhere}.tut .term pre{font-size:13px;padding:10px}.tut .term .ask,.tut .term .err{white-space:pre-wrap;overflow-wrap:anywhere}}
.tut .trace,.tut .term pre,.tut code,.tut .gui table,.tut svg text{font-variant-ligatures:none}
`;
