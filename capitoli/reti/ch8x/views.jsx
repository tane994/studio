// Le figure con cui si prevede: i dischi a turno, le chiavi da provare, un bit che si allarga, la catena, l'orologio dei resti, i record
import { useEffect, useState } from "react";
import { C, Stats, Toggle, num, useStepper } from "base";
import { Label, Scene } from "kit";
import { Stepper, useReplay } from "./net.jsx";
import { bits, cbc, check, differ, ecb, hours, open, reach, rows, walk, wheel } from "./models.js";

const Row = ({ children }) => <div style={{ marginTop: 14 }}>{children}</div>;
const HUES = ["#58a6ff", "#f59e0b", "#a78bfa", "#34d399", "#f472b6"];
const Tile = ({ x, y, w, h = 34, tone = "#4b5866", fill = "#101823", children, color = "#c9d1d9", bold }) => <g><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={5} fill={fill} stroke={tone} strokeWidth={2} /><text x={x} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={bold ? 700 : 500} fill={color} style={{ fontFamily: '"JetBrains Mono",monospace' }}>{children}</text></g>;

// ---- il testo intercettato, un colore per disco -------------------------------------------------------------------------------------------------
export function Wheels({ work, ran }) {
  const [k, setK] = useState(0), n = work.keys.length, out = wheel(work.text, work.keys), done = ran ? k : 0; let i = 0;
  const cells = [...out].map((c, j) => (c === " " ? null : { c, p: work.text[j], d: i++ % n }));
  return (
    <>
      <div className="wheels" role="img" aria-label={`Il testo intercettato, ${n} dischi a turno${ran ? `. Dischi trovati: ${done}` : ""}`}>{cells.map((x, j) => (x ? <span key={j} style={{ borderColor: HUES[x.d], background: x.d < done ? "#0f2a20" : undefined, color: x.d < done ? "#6ee7b7" : undefined }}>{x.d < done ? x.p : x.c}</span> : <i key={j} />))}</div>
      <div className="legend">{work.keys.map((_, d) => <span key={d}><b style={{ background: HUES[d] }} />{`disco ${d + 1}${ran && d < done ? `: spostava di ${work.keys[d]}` : ""}`}</span>)}</div>
      {ran && <><Stats items={[[num(26 * n), "prove, un disco alla volta", C.ok], [num(26 ** n), "prove, tutti insieme", C.bad]]} /><Row><Toggle label="Quanti dischi ha trovato Trudy" value={k} onChange={setK} options={Array.from({ length: n + 1 }, (_, x) => [x, String(x)])} /></Row></>}
    </>
  );
}

// ---- quanto dura la forza bruta ---------------------------------------------------------------------------------------------------------------------
const long = (h) => (h < 48 ? `${num(h, h < 1 ? 2 : 0)} ${h === 1 ? "ora" : "ore"}` : h < 24 * 700 ? `${num(h / 24, 0)} giorni` : h < 8766 * 1e6 ? `${num(h / 8766, 0)} anni` : "miliardi di miliardi d'anni");
export function Force({ work, ran }) {
  const [k, setK] = useState(0), m = ran ? work.machines[k] : 1, top = Math.max(...work.sizes);
  return (
    <>
      <Scene h={work.sizes.length * 40 + 20} label={ran ? work.sizes.map((b) => `${b} bit: ${long(hours(b, work.base, m))}`).join("; ") : "Quattro lunghezze di chiave"}>
        {(w, n) => { const l = 72, r = w - (n ? 128 : 236); return work.sizes.map((b, i) => { const y = 30 + i * 40, x = l + (b / top) * (r - l); return <g key={b}><Label x={6} y={y + 5} anchor="start" bold>{`${b} bit`}</Label><rect x={l} y={y - 10} width={r - l} height={20} rx={4} fill="#0b1119" /><rect x={l} y={y - 10} width={x - l} height={20} rx={4} fill={b === work.base ? C.idle : C.client} /><Label x={r + 10} y={y + 5} anchor="start" size={n ? 13 : 14} color={ran || b === work.base ? "#fcd34d" : "#8b949e"}>{ran || b === work.base ? (n && b > 100 ? "mai" : long(hours(b, work.base, m))) : "?"}</Label></g>; }); }}
      </Scene>
      {ran && <Row><Toggle label="Le macchine di Trudy" value={k} onChange={setK} options={work.machines.map((x, i) => [i, x === 1 ? "Una" : num(x)])} /></Row>}
    </>
  );
}

// ---- un bit che si allarga, giro dopo giro --------------------------------------------------------------------------------------------------------------
export function Spread({ work, ran }) {
  const [mix, setMix] = useState(1), { total, group } = work, s = useStepper(3, { ms: 1100, from: "start" }), at = ran ? Math.floor(s.t + 1e-6) : 0, on = at ? reach(total, group, at, !!mix) : 1;
  useReplay(ran, s);
  return (
    <>
      <Scene h={(w) => (w < 620 ? 172 : 150)} label={at ? `Dopo ${at} giri un bit può averne toccati ${on} su ${total}` : `Un blocco da ${total} bit, un bit solo cambiato`}>
        {(w) => { const per = total / group, gw = Math.min(150, (w - 20) / Math.min(per, w < 620 ? Math.ceil(per / 2) : per)), cols = w < 620 ? Math.ceil(per / 2) : per, cell = Math.min(22, (gw - 14) / Math.ceil(group / 2)), x0 = (w - gw * cols) / 2, tables = !mix || at < 2 ? 1 : per, each = on === 1 ? 1 : group;
          return Array.from({ length: per }, (_, g) => { const gx = x0 + (g % cols) * gw + gw / 2, gy = 26 + Math.floor(g / cols) * 74 + (w < 620 ? 0 : 22), c2 = Math.ceil(group / 2); return <g key={g}><Label x={gx} y={gy - 8} size={13} color="#8b949e">{`gruppo ${g + 1}`}</Label>{Array.from({ length: group }, (_, b) => <rect key={b} x={gx - (c2 * cell) / 2 + (b % c2) * cell + 1.5} y={gy + Math.floor(b / c2) * cell + 1.5} width={cell - 3} height={cell - 3} rx={3} fill={g < tables && b < each ? C.bad : "#1b2a3c"} stroke="#33475c" />)}</g>; }); }}
      </Scene>
      {ran && <><Stats items={[[String(at), at === 1 ? "giro" : "giri"], [`${on} su ${total}`, "bit che possono cambiare", C.bad], [num(rows(total, group)), "righe in tutte le tabelline"]]} /><Stepper s={s} /><Row><Toggle label="Il rimescolatore" value={mix} onChange={setMix} options={[[1, "C'è"], [0, "Tolto"]]} /></Row></>}
    </>
  );
}

// ---- blocchi cifrati uno per uno, o in catena ----------------------------------------------------------------------------------------------------------------
export function Chain({ work, ran }) {
  const { m, iv, flip } = work, [mode, setMode] = useState(0), chain = work.only === "cbc" || (ran && mode > 0), hit = ran && (work.only === "cbc" ? mode === 1 : mode === 2), c = chain ? cbc(m, iv) : ecb(m), spoiled = c.map((x, i) => (hit && i === flip.at ? x ^ flip.bit : x)), iv2 = hit && flip.at < 0 ? iv ^ flip.bit : iv, back = hit ? open(spoiled, iv2) : null;
  const tone = (x) => ["#58a6ff", "#f59e0b", "#a78bfa", "#34d399", "#f472b6", "#22d3ee", "#fb7185", "#facc15"][x];
  return (
    <>
      <Scene h={hit ? 196 : 140} label={ran ? `Testo cifrato: ${spoiled.map(bits).join(" ")}${hit ? `. Chi riceve legge ${back.map(bits).join(" ")}` : ""}` : `Il messaggio: ${m.map(bits).join(" ")}`}>
        {(w, n) => { const l = n ? 62 : 110, cols = m.length + (chain ? 1 : 0), gap = (w - l - 10) / cols, tw = Math.min(64, gap - 8), X = (i) => l + (i + (chain ? 1 : 0) + 0.5) * gap; return (
          <>
            <Label x={4} y={39} anchor="start" bold>{n ? "chiaro" : "in chiaro"}</Label><Label x={4} y={109} anchor="start" bold>cifrato</Label>
            {chain && <Tile x={l + gap / 2} y={104} w={tw} tone={hit && flip.at < 0 ? C.bad : "#8b949e"} fill={hit && flip.at < 0 ? "#3a1418" : "#101823"}>{bits(iv2)}</Tile>}{chain && <Label x={l + gap / 2} y={78} size={13} color="#8b949e">IV</Label>}
            {m.map((x, i) => <g key={i}><path d={`M${X(i)} 51V87`} stroke="#4b5866" strokeWidth={2.4} />{chain && <path d={`M${X(i) - gap + tw / 2} 104Q${X(i) - gap / 2} 100 ${X(i) - 3} 66`} stroke={C.cache} strokeWidth={2.2} fill="none" />}<Tile x={X(i)} y={34} w={tw}>{bits(x)}</Tile><Tile x={X(i)} y={104} w={tw} bold tone={!ran && !work.only ? "#4b5866" : hit && i === flip.at ? C.bad : tone(spoiled[i])} fill={hit && i === flip.at ? "#3a1418" : "#101823"}>{ran ? bits(spoiled[i]) : "?"}</Tile></g>)}
            {hit && <><Label x={4} y={171} anchor="start" bold>{n ? "letto" : "chi riceve"}</Label>{back.map((x, i) => <g key={i}><path d={`M${X(i)} 121V149`} stroke="#4b5866" strokeWidth={2.4} /><Tile x={X(i)} y={166} w={tw} tone={x === m[i] ? C.ok : C.bad} color={x === m[i] ? "#6ee7b7" : "#fca5a5"}>{bits(x)}</Tile></g>)}</>}
          </>); }}
      </Scene>
      {ran && <><Stats items={[[String(new Set(c).size), "blocchi cifrati diversi"], ...(hit ? [[String(differ(back, m)), "blocchi letti male", C.bad]] : [])]} /><Row><Toggle label="Come" value={mode} onChange={setMode} options={work.only === "cbc" ? [[0, "In catena"], [1, "Trudy tocca un bit"]] : [[0, "Uno per uno"], [1, "In catena"], [2, "In catena, un bit toccato"]]} /></Row></>}
    </>
  );
}

// ---- l'orologio con n ore: ogni moltiplicazione sposta la lancetta ---------------------------------------------------------------------------------------------
export function Dial({ work, ran }) {
  const [k, setK] = useState(0), p = work.plans[ran ? k : 0], path = walk(p.base, p.exp, p.n), s = useStepper(p.exp, { ms: Math.max(130, 900 - p.exp * 60), from: "start" }), at = ran ? Math.min(p.exp, Math.floor(s.t + 1e-6)) : 0, here = path[at];
  useEffect(() => { if (ran) s.restart(); }, [ran, k]);
  return (
    <>
      <Scene h={258} label={ran ? `${p.base} alla ${p.exp}, tenendo il resto della divisione per ${p.n}: dopo ${at} moltiplicazioni ${here}` : `Un orologio con ${p.n} ore`}>
        {(w, n, H) => { const cx = w / 2, cy = H / 2, R = 104, pt = (v, r) => { const a = (v / p.n) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }, big = p.n > 24; return (
          <>
            <circle cx={cx} cy={cy} r={R + 18} fill="#0f1621" stroke="#33475c" strokeWidth={3} />
            {Array.from({ length: p.n }, (_, v) => { const [x, y] = pt(v, R), seen = ran && path.slice(1, at + 1).includes(v), far = Math.min(Math.abs(v - here), p.n - Math.abs(v - here)), show = !big || v === here || (v % 5 === 0 && (!ran || far > 2)); return <g key={v}>{(!show || v === here) ? null : <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fill={seen ? "#9ecbff" : "#8b949e"}>{v}</text>}{!show && <circle cx={x} cy={y} r={seen ? 4 : 2} fill={seen ? C.client : "#4b5866"} />}</g>; })}
            {ran && (() => { const [x, y] = pt(here, R - 15), [tx, ty] = pt(here, R); return <><path d={`M${cx} ${cy}L${x} ${y}`} stroke={at === p.exp ? C.ok : C.client} strokeWidth={4} /><circle cx={tx} cy={ty} r={14} fill={at === p.exp ? C.ok : C.client} /><text x={tx} y={ty + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#0b0f16">{here}</text></>; })()}
            <circle cx={cx} cy={cy} r={5} fill="#c9d1d9" /><text x={cx} y={cy + (ran && pt(here, 1)[1] > cy ? -26 : 34)} textAnchor="middle" fontSize={14} fill="#8b949e">{`${p.n} ore`}</text>
          </>); }}
      </Scene>
      {ran && <><Stats items={[[`${p.base} alla ${p.exp}`, p.what], [`${at} di ${p.exp}`, "moltiplicazioni"], [String(here), at === p.exp ? "il risultato" : "il resto finora", at === p.exp ? C.ok : C.client]]} /><Stepper s={s} /><Row><Toggle label="Quale conto" value={k} onChange={setK} options={work.plans.map((x, i) => [i, x.name])} /></Row></>}
    </>
  );
}

// ---- i record che arrivano, e che cosa dice il controllo ----------------------------------------------------------------------------------------------------------
export function Records({ work, ran }) {
  const [k, setK] = useState(0), num2 = ran && k === 1, res = check(work.got, num2);
  return (
    <>
      <ol className="recs" aria-label="I record nell'ordine in cui arrivano">{work.got.map((r, i) => { const v = ran ? res[i] : ""; return <li key={i} data-v={v}><small>{`arriva ${i + 1}°`}</small><b>{work.what[r - 1]}</b><span>{!ran ? `spedito ${r}°` : v === "ok" ? "HMAC giusto" : v === "no" ? `atteso ${i + 1}, era ${r}` : "già chiuso"}</span></li>; })}</ol>
      {ran && <><Stats items={[[String(res.filter((x) => x === "ok").length), "record accettati", C.ok]]} /><Row><Toggle label="Nel conto dell'HMAC" value={k} onChange={setK} options={[[0, "Solo dati e chiave"], [1, "Anche il numero"]]} /></Row></>}
    </>
  );
}
export const viewStyle = `
.wb .wheels{display:flex;flex-wrap:wrap;gap:6px;padding:16px 14px;border:1px solid var(--line2);border-radius:8px;background:#0b1119}
.wb .wheels span{width:28px;height:34px;display:grid;place-items:center;border:2px solid;border-radius:5px;font:600 16px "JetBrains Mono",monospace;color:#c9d1d9;background:#101823}.wb .wheels i{width:12px}
.wb .legend{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:10px;font-size:14px;color:var(--text)}.wb .legend span{display:flex;gap:7px;align-items:center}.wb .legend b{width:12px;height:12px;border-radius:3px}
.wb .recs{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px;margin:0!important;padding:0!important;max-width:none!important}
.wb .recs li{display:flex;flex-direction:column;gap:3px;margin:0;padding:9px 11px;border:2px solid #33475c;border-radius:8px;background:#101823;font-size:14px;color:var(--text)}.wb .recs small{font-size:13px;color:var(--dim)}.wb .recs b{color:#e6edf3}
.wb .recs li[data-v=ok]{border-color:#2f9e6e}.wb .recs li[data-v=ok] span{color:#6ee7b7}.wb .recs li[data-v=no]{border-color:#ef4444;background:#2a0f12}.wb .recs li[data-v=no] span{color:#fca5a5}.wb .recs li[data-v=chiuso]{opacity:.55}`;
