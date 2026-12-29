// Il motore della sezione 6.7: i messaggi, il taccuino, la storia con i numeri del libro, il pacco che si muove
import { C, Inline, T, useStepper } from "base";
import { Glow, Letter, Spinner, WebPage } from "kit";
import { Check } from "./draw.jsx";
import { ALL, BOB, DNS, GW, NET, SITE, WEB, inside } from "./addr.js";

// ---- i messaggi, come si vedono aprendoli: trama, datagramma, segmento, contenuto -----------------------------------
export const TONE = { dhcp: C.cache, arp: "#c084fc", dns: C.ok, tcp: C.client, http: "#f472b6" };
export const MSG = {
  dhcpReq: { tone: "dhcp", eth: [ALL, BOB.mac], ip: ["255.255.255.255", "0.0.0.0"], seg: ["UDP", 67, 68], app: ["DHCP request", ["«Sono appena arrivato. Mi serve un indirizzo.»"]] },
  dhcpAck: { tone: "dhcp", eth: [BOB.mac, GW.mac], ip: [BOB.ip, GW.ip], seg: ["UDP", 68, 67], app: ["DHCP ACK", [`indirizzo  ${BOB.ip}`, `subnet     ${NET.scuola}`, `gateway    ${GW.ip}`, `server DNS ${DNS}`]] },
  dnsAsk: { tone: "dns", eth: [GW.mac, BOB.mac], ip: [DNS, BOB.ip], seg: ["UDP", 53, 50123], app: ["domanda DNS", [`${SITE}: che indirizzo ha?`]] },
  arpAsk: { tone: "arp", eth: [ALL, BOB.mac], app: ["ARP query", [`chi ha ${GW.ip}?`]] },
  arpSay: { tone: "arp", eth: [BOB.mac, GW.mac], app: ["ARP reply", [`${GW.ip} sono io, e il mio MAC è`, GW.mac]] },
  dnsSay: { tone: "dns", eth: [BOB.mac, GW.mac], ip: [BOB.ip, DNS], seg: ["UDP", 50123, 53], app: ["risposta DNS", [`${SITE}  A  ${WEB}`]] },
  syn: { tone: "tcp", eth: [GW.mac, BOB.mac], ip: [WEB, BOB.ip], seg: ["TCP", 80, 50124, "SYN: «si può aprire una connessione?»"] },
  synack: { tone: "tcp", eth: [BOB.mac, GW.mac], ip: [BOB.ip, WEB], seg: ["TCP", 50124, 80, "SYNACK: «sì, e la apro anch'io»"] },
  get: { tone: "http", eth: [GW.mac, BOB.mac], ip: [WEB, BOB.ip], seg: ["TCP", 80, 50124], app: ["richiesta HTTP", ["GET / HTTP/1.1", `Host: ${SITE}`]] },
  page: { tone: "http", eth: [BOB.mac, GW.mac], ip: [BOB.ip, WEB], seg: ["TCP", 50124, 80], app: ["risposta HTTP", ["HTTP/1.1 200 OK", "<html> … la pagina … </html>"]] },
};
const WHO = { [ALL]: "tutti", [BOB.mac]: "il portatile di Bob", [GW.mac]: "il router della scuola", "255.255.255.255": "tutti", "0.0.0.0": "ancora nessuno", [BOB.ip]: "Bob", [GW.ip]: "il router", [DNS]: "il server DNS", [WEB]: "Google", "?": "il gateway, ma il MAC non c'è" };

// ---- il taccuino del portatile: ogni riga si riempie a un passo preciso ------------------------------------------------
export const NOTES = [["mac", "il mio MAC"], ["ip", "il mio IP"], ["net", "la mia subnet"], ["gw", "gateway"], ["dns", "server DNS"], ["gwmac", "MAC del gateway"], ["web", `IP di ${SITE}`], ["tcp", "connessione TCP"]];
export const LEARN = { 0: { mac: BOB.mac }, 7: { ip: BOB.ip, net: NET.scuola, gw: GW.ip, dns: DNS }, 12: { gwmac: GW.mac }, 17: { web: WEB }, 21: { tcp: "aperta" } };
export const known = (n) => Object.assign({}, ...Object.entries(LEARN).filter(([k]) => +k <= n).map(([, v]) => v));
// Fuori dalla subnet si passa dal gateway: è la tabella di inoltro del portatile
export const nextHop = (ip) => (inside(ip, NET.scuola) ? ip : GW.ip);

function Nest({ st }) {
  const m = MSG[st.msg];
  if (!m) return <div className="open6"><p className="cap">{st.cap}</p><p className="nothing">{st.empty}</p></div>;
  const eth = st.eth || m.eth, there = ["eth", "ip", "seg", "app"].filter((k) => (k === "eth" ? eth : m[k]) && !(st.none || "").includes(k)), stop = there.findIndex((k) => !st.open.includes(k)), seen = stop < 0 ? there.length : stop;
  const title = { eth: st.link || "trama Ethernet", ip: "datagramma IP", seg: `segmento ${m.seg?.[0]}`, app: m.app?.[0] }, rows = { eth, ip: m.ip, seg: m.seg && [m.seg[1], m.seg[2]] };
  const layer = (k) => {
    if (k >= there.length) return null;
    const id = there[k];
    if (k >= seen) return <p className="shut">{title[id]}: chiuso</p>;
    return (
      <div className={`lay ${id}`} style={{ "--tone": TONE[m.tone] }}>
        <p className="tab"><b>{title[id]}</b>{(st.fresh || "").includes(id) && <span>nuov{id === "eth" ? "a" : id === "app" && m.app[0][0] !== "D" && m.app[0][0] !== "A" ? "a" : "o"}</span>}</p>
        {id === "app" ? m.app[1].map((x, q) => <p key={q} className="say">{x}</p>) : <dl>{rows[id].map((x, q) => <div key={q}><dt>{q ? "da" : "a"}</dt><dd data-bad={x === "?" || undefined}>{id === "seg" ? `porta ${x}` : x} <small>{id === "seg" ? ({ 67: "server DHCP", 68: "client DHCP", 53: "DNS", 80: "HTTP", 50123: "a caso", 50124: "a caso" })[x] : st.who?.[x] || WHO[x]}</small></dd></div>)}</dl>}
        {id === "seg" && m.seg[3] && <p className="say">{m.seg[3]}</p>}
        {layer(k + 1)}
      </div>
    );
  };
  return <div className="open6"><p className="cap">{st.cap}</p>{layer(0)}</div>;
}

function Notes({ n, fresh }) {
  const have = known(n), now = (fresh && LEARN[n]) || {};
  return (
    <div className="notes"><p className="cap">Il taccuino del portatile</p>
      <dl>{NOTES.map(([k, name]) => <div key={k} data-now={k in now || undefined}><dt>{name}</dt><dd>{have[k] || <i aria-label="ancora vuoto" />}</dd></div>)}</dl>
    </div>
  );
}

// Una storia a passi, come quella di base, ma con i numeri del libro. steps[0] è la situazione di partenza
export function Walk({ first, steps, children, ms = 1900 }) {
  const s = useStepper(steps.length - 1, { ms, from: "start" }), i = Math.ceil(s.t - 1e-6), st = steps[i], n = first + i - 1;
  return (
    <div className="story walk">
      {children(s.t, i, st, n)}
      <div className="told" aria-live="polite"><b>{i ? n : "·"}</b><p><Inline text={st.told} /></p></div>
      <div className="stepper">
        <button className="btn" onClick={() => s.seek(i - 1)} disabled={i === 0}>‹ {T.prev}</button>
        <span className="marks">{steps.map((_, k) => <button key={k} aria-label={k ? `${T.step} ${first + k - 1}` : "Situazione di partenza"} aria-current={k === i ? "step" : undefined} data-done={k < i || undefined} onClick={() => (k === i + 1 ? s.to(k) : s.seek(k))} />)}</span>
        {i < s.last ? <button className="btn primary" data-forward onClick={() => (s.playing ? s.seek(i) : s.to(i + 1))}>{T.next} ›</button> : <button className="btn" onClick={() => s.seek(0)}>{T.restart}</button>}
      </div>
      <div className="two6"><Nest st={st} /><Notes n={i ? n : first - 1} fresh={i > 0} /></div>
    </div>
  );
}

// ---- pacchi e buste -----------------------------------------------------------------------------------------------------
export function Parcel({ x, y, s = 40, color, mark, lid = 0, letter = null }) {
  const h = s * 0.66, l = x - s / 2, t = y - h / 2;
  return (
    <g>
      <Glow x={x} y={y} r={s * 0.75} color={color} opacity={0.55} />
      {lid > 0 && <path d={`M${l} ${t}l${-s * 0.16 * lid} ${-h * 0.34 * lid}h${s * 0.4}L${l + s * 0.3} ${t}zM${l + s} ${t}l${s * 0.16 * lid} ${-h * 0.34 * lid}h${-s * 0.4}L${l + s * 0.7} ${t}z`} fill="#b98f5c" stroke="#6f5330" />}
      {letter !== null && letter > 0 && <Letter x={x} y={y - letter * h * 1.05} w={s * 0.72} color={color} />}
      <rect x={l} y={t} width={s} height={h} rx={2} fill="url(#t-kraft)" stroke="#6f5330" /><rect x={x - s * 0.11} y={t} width={s * 0.22} height={h} fill={color} opacity={0.85} />
      <rect x={l + s * 0.07} y={t + h * 0.52} width={s * 0.27} height={h * 0.36} rx={1} fill="#f6f8fa" />{mark ? <text x={l + s * 0.205} y={t + h * 0.84} textAnchor="middle" fontSize={13} fontWeight={700} fill="#b91c1c">{mark}</text> : <path d={`M${l + s * 0.1} ${t + h * 0.64}h${s * 0.2}M${l + s * 0.1} ${t + h * 0.76}h${s * 0.14}`} stroke="#59636f" strokeWidth={1} />}
    </g>
  );
}

export function BobScreen({ a, b, mode, t }) {
  if (mode === "page") return <WebPage w={a} h={b} />;
  if (mode === "browser") return <g><rect width={a} height={b} fill="#f6f8fa" /><rect width={a} height={b * 0.2} fill="#c3cbd5" /><rect x={a * 0.08} y={b * 0.05} width={a * 0.7} height={b * 0.1} rx={2} fill="#fff" /><Spinner x={a / 2} y={b * 0.6} r={Math.max(4, b * 0.15)} t={t * 5} /></g>;
  return <g><rect width={a} height={b} fill="#10233b" />{mode === "online" ? <Check x={a / 2 - 2} y={b / 2 + 2} r={Math.max(5, b * 0.2)} /> : <Spinner x={a / 2} y={b / 2} r={Math.max(4, b * 0.18)} t={t * 5} />}</g>;
}
export const style = `
.tut .walk .told{min-height:94px}
.tut .two6{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:20px;align-items:start;margin-top:20px;padding-top:18px;border-top:1px solid var(--line)}
.tut .open6 p,.tut .notes p,.tut .open6 dl,.tut .notes dl{margin:0;max-width:none}.tut .open6 .cap,.tut .notes .cap{margin:0 0 8px;font-size:14px;color:var(--dim)}
.tut .open6{min-height:348px}.tut .open6 .nothing{padding:18px;border:1px dashed var(--line2);border-radius:8px;font-size:15px;color:var(--dim)}
.tut .lay{padding:0 10px 10px;border-radius:7px;overflow:hidden}.tut .lay .tab{color:inherit;display:flex;gap:10px;align-items:baseline;margin:0 -10px 5px;padding:3px 10px;font-size:14px;line-height:1.5}.tut .lay .tab b{color:inherit}.tut .lay .tab span{margin-left:auto;padding:0 7px;border-radius:9px;background:#0b0f16;color:#fff;font-size:13px;line-height:18px}
.tut .lay dl>div{display:grid;grid-template-columns:26px 1fr;gap:0 4px;padding:0;border:0}.tut .lay dt{font-size:13px;font-weight:400;line-height:22px;color:inherit;opacity:.75}.tut .lay dd{font:600 14px/22px "JetBrains Mono",monospace;color:inherit}.tut .lay dd small{margin-left:6px;font:13px/1 "IBM Plex Sans",sans-serif;opacity:.8}.tut .lay dd[data-bad]{color:#fca5a5}
.tut .lay>.lay,.tut .lay>.shut{margin-top:9px}
.tut .lay.eth{border:2px solid #8b98a8;background:#161e29;color:#e6edf3}.tut .lay.eth>.tab{background:#8b98a8;color:#0b0f16}
.tut .lay.ip{border-top:5px solid var(--tone);background:#eef2f6;color:#1b2430}.tut .lay.seg>dl,.tut .lay.ip>dl{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}
.tut .lay.seg{border:1px solid #b9c3cf;background:#dbe2ea;color:#1b2430}.tut .lay.seg>.tab{background:#c6d0db;color:#0b0f16}
.tut .lay.app{background:var(--tone);color:#0b0f16}.tut .lay .say{font:600 14px/1.55 "JetBrains Mono",monospace;color:#0b0f16;white-space:pre-wrap;overflow-wrap:anywhere}
.tut .shut{padding:12px 14px;border-radius:6px;background:repeating-linear-gradient(135deg,#d3b07c 0 12px,#c9a56f 12px 24px);font-size:14px;color:#3d2c14}
.tut .notes dl{border-radius:6px;padding:14px 14px 8px;background:#f4efe1;box-shadow:inset 0 9px 0 #cfc6ad}.tut .notes dl>div{display:grid;grid-template-columns:1fr;gap:0;padding:6px 0 4px;border:0;border-bottom:1px solid #c9d6e6}.tut .notes dt{font-size:13px;font-weight:400;line-height:1.3;color:#5b5646}.tut .notes dd{min-height:21px;font:600 14px/21px "JetBrains Mono",monospace;color:#1b2430}.tut .notes dd i{display:block;height:21px}.tut .notes [data-now] dd{margin:0 -6px;padding:0 6px;background:#ffe169}
@media(max-width:700px){.tut .two6{grid-template-columns:minmax(0,1fr)}.tut .open6{min-height:0}.tut .lay.seg>dl,.tut .lay.ip>dl{grid-template-columns:1fr}.tut .notes dl{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}.tut .notes dd{font-size:13px}}
@media(max-width:560px){.tut .walk .told{min-height:196px}}
`;
