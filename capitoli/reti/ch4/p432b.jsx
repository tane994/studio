// Sezione 4.3.2, seconda parte: aggregazione, blocchi, DHCP
import { useState } from "react";
import { C, Hint, Inline, Slider, Stats, Stepper, Story, Tick, Toggle, Trace, clamp, ease, lerp, num, useStepper } from "base";
import { Building, Cable, DataCenter, Glow, HomeRouter, House, Label, Laptop, Letter, MapView, Pin, Rack, Router, Scene, Shadow, along, legs } from "kit";
import { countOf } from "./blocks.js";
import { Belt, Bubble, Check, Clock, Cross, Datagram, Defs3, Desk, Key, Person, Screen, Switch, mono } from "./draw.jsx";
import { bin, cidr, holds, longest, size, split, toInt, toStr } from "./ip.js";
import { MAPS } from "./maps.js";

const PINK = "#f472b6", FLY = "Fly-By-Night-ISP", RUS = "ISPs-R-Us";

// ---- figure 4.21 e 4.22: chi annuncia che cosa ---------------------------------------------------------------------
export const ORGS = split("200.23.16.0/20", 23);
export function announce({ agg = true, moved = false, extra = true }) {
  const mine = ORGS.map((net, org) => ({ net, via: FLY, org })).filter((r) => !(moved && r.org === 1));
  return [...(agg ? [{ net: "200.23.16.0/20", via: FLY }] : mine), { net: "199.31.0.0/16", via: RUS }, ...(moved && extra ? [{ net: ORGS[1], via: RUS }] : [])];
}
const TO = { 0: "200.23.17.5", 1: "200.23.18.9", 7: "200.23.30.40" };
export function deliver(state, org) { const row = longest(announce(state), TO[org]), home = state.moved && +org === 1 ? RUS : FLY; return { row, ok: row.via === home }; }
const bitsOf = (ip, x) => [...bin(toInt(ip))].map((b, i) => (i < x ? b : "·")).join("").match(/.{8}/g).join(" ");
function Highway({ move }) {
  const [agg, setAgg] = useState(true), [moved, setMoved] = useState(!!move), [extra, setExtra] = useState(true), [org, setOrg] = useState(move ? 1 : 0), s = useStepper(3, { ms: 900 }), t = s.t;
  const state = { agg, moved, extra }, rows = announce(state), dst = TO[org], hit = rows.filter((r) => holds(r.net, dst)), { row, ok } = deliver(state, org), set = (f) => (v) => { f(v); s.restart(); };
  return (
    <>
      {move ? <><Toggle label="L'Organizzazione 1 sta con" value={moved} onChange={set(setMoved)} options={[[false, FLY], [true, RUS]]} />{moved && <Tick checked={extra} onChange={set(setExtra)}>ISPs-R-Us annuncia anche 200.23.18.0/23</Tick>}</> : <Tick checked={agg} onChange={set(setAgg)}>Fly-By-Night annuncia un blocco solo</Tick>}
      <Toggle label="Spedisci un datagramma a" value={org} onChange={set(setOrg)} options={[[0, "Organizzazione 0"], [1, "Organizzazione 1"], [7, "Organizzazione 7"]]} />
      <Scene h={(w) => (w < 760 ? (move ? 480 : 596) : 414)} label={`${rows.length} righe nella tabella. Per ${dst} vince ${row.net}, verso ${row.via}`}>
        {(w) => {
          const n = w < 760;
          const O = n ? (i) => [w * (0.125 + 0.25 * (i % 4)), 40 + Math.floor(i / 4) * 66] : (i) => [30, 44 + i * 47], fly = n ? [88, 236] : [364, 206], rus = n ? [w - 88, 236] : [364, 388], R = n ? [w / 2, 322] : [512, 268], isp = { [FLY]: fly, [RUS]: rus }, dw = n ? 116 : 156;
          const link = (i) => { const [x, y] = O(i), at = moved && i === 1 ? rus : fly; return n ? [[x, y + 24], [x, 156 + (i % 4) * 5], [at[0] - 24 + (i % 4) * 16, 164 + (i % 4) * 5], [at[0] - 24 + (i % 4) * 16, at[1] - 44]] : [[214, y - 16], [230, y - 16], [262 + (at === rus ? 6 : 0), at[1] - 30 + (at === rus ? 0 : (i - 3.5) * 3.4)], [at[0] - dw / 2, at[1] - 30 + (at === rus ? 0 : (i - 3.5) * 3.4)]]; };
          const via = isp[row.via], up = n ? [[via[0], via[1]], [via[0], R[1] - 26], R] : [[via[0] + dw / 2, via[1] - 24], [R[0] - 26, R[1] - 28]], target = O(+org), home = ok ? (n ? [[target[0] + 25, target[1] - 14], ...link(org)] : link(org)) : null, stops = [n ? [w + 10, R[1] - 20] : [w + 16, 350], [R[0], R[1] - (n ? 20 : 30)], [via[0], via[1] - 26], [target[0], target[1] - 10]];
          const p = t <= 1 ? [lerp(stops[0][0], stops[1][0], ease(t)), lerp(stops[0][1], stops[1][1], ease(t))] : t <= 2 ? along([...up].reverse(), ease(t - 1)) : ok ? along([...home].reverse(), ease(t - 2)) : stops[2];
          const rh = n ? 23 : 24, bx = n ? 5 : 594, bw = w - bx - (n ? 5 : 4), bh = 36 + rows.length * rh, by = n ? 352 : 300 - bh;
          return (
            <>
              {!n && ORGS.map((_, i) => <Cable key={i} points={[[192, O(i)[1] - 16], [216, O(i)[1] - 16]]} w={4} color={moved && i === 1 ? C.server : C.client} lit={t > 2 && +org === i && ok} />)}{ORGS.map((_, i) => <Cable key={i} points={link(i)} w={n ? 2.5 : 4} color={moved && i === 1 ? C.server : C.client} lit={t > 2 && +org === i && ok} />)}<Cable points={n ? [[fly[0], fly[1]], [fly[0], R[1] - 26], R] : [[fly[0] + dw / 2, fly[1] - 24], [R[0] - 26, R[1] - 28]]} w={n ? 5 : 8} color={C.client} lit={t > 1 && row.via === FLY} /><Cable points={n ? [[rus[0], rus[1]], [rus[0], R[1] - 26], R] : [[rus[0] + dw / 2, rus[1] - 24], [R[0] - 26, R[1] - 28]]} w={n ? 5 : 8} color={C.server} lit={t > 1 && row.via === RUS} />
              {ORGS.map((net, i) => { const [x, y] = O(i), on = i === +org, color = moved && i === 1 ? "#c4b5fd" : on ? "#fcd34d" : "#c9d1d9"; return <g key={i}>{on && <Glow x={x} y={y - 16} r={n ? 28 : 34} color={C.cache} />}<Building x={x} y={y} w={n ? 30 : 32} h={n ? 32 : 34} floors={3} cols={3} seed={i + 2} color={moved && i === 1 ? C.server : C.client} />{n ? <Label x={x} y={y + 18} color={color} bold={on}>{`${i}: .${cidr(net)[0] / 256 % 256}.0/23`}</Label> : <><text x={54} y={y - 11} fontSize={14} fontWeight={700} fill={color}>{i}</text><text x={70} y={y - 11} fontSize={13.5} fill={color} fontWeight={on ? 700 : 400} style={mono}>{net}</text></>}</g>; })}
              {[[FLY, fly, C.client], [RUS, rus, C.server]].map(([name, [x, y], color]) => <g key={name}><DataCenter x={x} y={y} w={dw} racks={n ? 3 : 4} color={color} /><Label x={x} y={n ? y + 18 : y + 18} bold color={color}>{name}</Label></g>)}
              <Router x={R[0]} y={R[1]} h={n ? 42 : 66} />
              {!n && [bx + 16, bx + bw - 16].map((x) => <g key={x}><rect x={x - 4} y={by + bh} width={8} height={396 - by - bh} fill="url(#k-steel)" stroke="#2b323c" /><Shadow x={x} y={397} w={30} /></g>)}
              <rect x={bx} y={by} width={bw} height={bh} rx={7} fill="#0e4a33" stroke="#e8edf2" strokeWidth={2.4} /><text x={bx + bw / 2} y={by + 21} textAnchor="middle" fontSize={14} fontWeight={600} fill="#e8f5ee">la tabella di un router lontano</text>
              {rows.map((r, i) => { const y = by + 31 + i * rh, on = hit.includes(r), win = r === hit.find((x) => x.net === row.net) && t >= 1; return <g key={r.net}>{on && t >= 1 && <rect x={bx + 7} y={y} width={bw - 14} height={rh - 3} rx={3} fill={win ? "#fcd34d" : "none"} stroke="#fcd34d" strokeWidth={1.4} />}<text x={bx + 14} y={y + 15} fontSize={13.5} fontWeight={win ? 700 : 500} fill={win ? "#0b0f16" : "#fff"} style={mono}>{r.net}</text><text x={bx + bw - 14} y={y + 15} textAnchor="end" fontSize={13.5} fontWeight={win ? 700 : 500} fill={win ? "#0b0f16" : "#fff"}>{`→ ${r.via}`}</text></g>; })}
              <Datagram x={p[0]} y={p[1]} w={n ? 30 : 42} color={C.cache} />{t >= 3 && (ok ? <Check x={p[0] + (n ? 18 : 24)} y={p[1] - (n ? 12 : 14)} r={8} /> : <Cross x={p[0]} y={p[1]} r={n ? 11 : 15} />)}
              {!n && t < 1 && <Label x={w - 70} y={378} color="#8b949e">da lontano</Label>}
            </>
          );
        }}
      </Scene>
      <Trace>{[`destinazione ${dst}`, bitsOf(dst, 32), "", ...hit.flatMap((r) => [`${r.net}: ${cidr(r.net)[1]} bit uguali${r.net === row.net && hit.length > 1 ? ", vince" : ""}`, bitsOf(r.net.split("/")[0], cidr(r.net)[1])]), "", `${rows.length - hit.length === 1 ? "l'altra riga non corrisponde" : `le altre ${rows.length - hit.length} righe non corrispondono`}`].join("\n")}</Trace>
      <Hint>{!move ? (agg ? "Due righe per nove reti. Chi sta lontano non sa quante aziende ci siano dietro, e non gli serve." : "Senza aggregazione ogni cliente occupa una riga in ogni router del mondo.") : !moved ? "Il /20 basta per tutte e otto: sono tutte dalla stessa parte." : !ok ? "Le tabelle mandano ancora tutto a Fly-By-Night, che l'Organizzazione 1 non ce l'ha più. Il datagramma non arriva." : +org === 1 ? "Corrispondono due righe. Vince la più precisa, e porta da ISPs-R-Us. Fly-By-Night non ha dovuto cambiare niente." : "Per tutte le altre vale ancora il /20."}</Hint>
    </>
  );
}

// ---- un blocco tagliato in lotti ---------------------------------------------------------------------------------------
const Row = ({ label, net, from }) => { const x = cidr(net)[1]; return <div className="bitline"><span>{label}<b>{net}</b></span><code>{[...bin(cidr(net)[0])].map((b, i) => <i key={i} data-k={i < from ? "p" : i < x ? "s" : "h"} data-gap={i % 8 === 7 ? "" : undefined}>{b}</i>)}</code></div>; };
function Lots() {
  const [x, setX] = useState(23), [k, setK] = useState(1), lots = split("200.23.16.0/20", x), i = Math.min(k, lots.length - 1);
  return (
    <>
      <Slider label="Prefisso dei clienti" min={20} max={24} value={x} onChange={setX} show={`/${x}`} />
      <Slider label="Cliente" min={0} max={lots.length - 1} value={i} onChange={setK} disabled={lots.length === 1} />
      <Scene h={(w, n) => (n ? 384 : 236)} label={`Il blocco 200.23.16.0/20 diviso in ${lots.length} lotti da ${size(x)} indirizzi`}>
        {(w, n) => {
          const cols = Math.min(n ? 2 : w < 760 ? 4 : 8, lots.length), rowsN = Math.ceil(lots.length / cols), X = 8, Y = 12, W = w - 16, H = n ? 360 : 212, cw = W / cols, ch = H / rowsN;
          return (
            <>
              <rect x={X} y={Y} width={W} height={H} rx={4} fill="#1f4a2c" />{Array.from({ length: Math.ceil(W / 18) }, (_, q) => (q % 2 ? <rect key={q} x={X + q * 18} y={Y} width={Math.min(18, W - q * 18)} height={H} fill="#24552f" /> : null))}
              {Array.from({ length: n ? 26 : 60 }, (_, q) => <path key={q} d={`M${X + 6 + ((q * 97) % (W - 12))} ${Y + 8 + ((q * 53) % (H - 14))}l-2 -5m2 5l0 -6m0 6l2 -5`} stroke="#3f7d4c" strokeWidth={1} />)}
              {lots.map((net, q) => { const cx = X + (q % cols) * cw, cy = Y + Math.floor(q / cols) * ch, on = q === i, tall = ch > 120, hw = Math.min(56, cw * 0.4); return <g key={net}>{on && <rect x={cx + 2} y={cy + 2} width={cw - 4} height={ch - 4} fill="#fcd34d" opacity={0.2} />}{tall && <House x={cx + cw / 2 - 4} y={cy + ch - 18} w={hw} />}{ch > 40 || !n ? <><text x={cx + cw / 2} y={cy + (tall ? 28 : ch / 2 - 3)} textAnchor="middle" fontSize={14} fontWeight={700} fill="#fff">{`cliente ${q}`}</text><text x={cx + cw / 2} y={cy + (tall ? 47 : ch / 2 + 15)} textAnchor="middle" fontSize={13} fill="#e8f5ee" style={mono}>{net.split("/")[0]}</text></> : <text x={cx + cw / 2} y={cy + ch / 2 + 5} textAnchor="middle" fontSize={13} fill="#fff" style={mono}>{`${q}: ${net.split("/")[0]}`}</text>}</g>; })}
              {Array.from({ length: cols + 1 }, (_, q) => <g key={q}><path d={`M${X + q * cw} ${Y}v${H}`} stroke="#8a6238" strokeWidth={3} />{Array.from({ length: Math.floor(H / 26) + 1 }, (_, z) => <circle key={z} cx={X + q * cw} cy={Y + z * 26} r={3} fill="#c49a66" />)}</g>)}{Array.from({ length: rowsN + 1 }, (_, q) => <path key={q} d={`M${X} ${Y + q * ch}h${W}`} stroke="#8a6238" strokeWidth={3} />)}
              <rect x={X + (i % cols) * cw} y={Y + Math.floor(i / cols) * ch} width={cw} height={ch} fill="none" stroke="#fcd34d" strokeWidth={3.4} />
            </>
          );
        }}
      </Scene>
      <div className="bitlines"><Row label="il blocco del provider" net="200.23.16.0/20" from={20} />{lots.length > 1 && <Row label={`cliente ${i}`} net={lots[i]} from={20} />}</div>
      <Stats items={[[num(lots.length), lots.length === 1 ? "cliente" : "clienti", C.cache], [num(size(x)), "indirizzi a testa", C.ok]]} />
      <Hint>{lots.length === 1 ? "Il blocco è tutto intero. Allunga il prefisso per tagliarlo." : `${x - 20 === 1 ? "Un bit in più" : `${["", "", "Due", "Tre", "Quattro"][x - 20]} bit in più`} nel prefisso: ${lots.length} combinazioni, quindi ${lots.length} clienti. Le cifre gialle dicono quale.`}</Hint>
    </>
  );
}

// ---- i registri regionali ------------------------------------------------------------------------------------------------
const RIRS = {
  ripe: { name: "RIPE NCC", at: "amsterdam", color: C.client, code: "R", text: "Ha sede ad Amsterdam e segue Europa, Medio Oriente e parte dell'Asia centrale. Se il tuo provider è italiano, i suoi indirizzi vengono da qui." },
  arin: { name: "ARIN", at: "virginia", color: C.ok, code: "A", text: "Sta in Virginia e copre Stati Uniti, Canada e alcune isole dei Caraibi. Ha di gran lunga più blocchi degli altri: Internet è nata lì, e i primi indirizzi si distribuivano senza badare a spese." },
  apnic: { name: "APNIC", at: "brisbane", color: PINK, code: "P", text: "Da Brisbane serve l'Asia orientale e meridionale e l'Oceania: più di metà dell'umanità, con circa un quinto dei blocchi." },
  lacnic: { name: "LACNIC", at: "montevideo", color: C.cache, code: "L", text: "Da Montevideo serve l'America Latina e gran parte dei Caraibi." },
  afrinic: { name: "AFRINIC", at: "mauritius", color: C.server, code: "F", text: "Sta a Mauritius e serve l'Africa. È il più giovane dei cinque: il libro nomina solo gli altri quattro." },
};
function Registries() {
  const [id, setId] = useState("ripe"), r = RIRS[id], s = useStepper(1, { ms: 1100 });
  return (
    <>
      <Toggle label="Registro" value={id} onChange={(v) => { setId(v); s.restart(); }} options={Object.entries(RIRS).map(([k, x]) => [k, x.name])} />
      <MapView map={MAPS.mondo} areas={Object.fromEntries(Object.entries(RIRS).map(([k, x]) => [k, k === id ? x.color : "#5b6b80"]))} label={`${r.name}: ${r.text}`}>
        {(at, go, w, n) => {
          const line = legs(MAPS.mondo, at, ["losangeles", r.at], 0.2)[0];
          return (
            <>
              {legs(MAPS.mondo, at, ["losangeles", r.at], 0.2).map((l, i) => <Cable key={i} points={l.p} bend={l.bend} w={n ? 3 : 4} color={r.color} />)}
              {s.t < 1 && (() => { const p = along(line.p, ease(s.t), line.bend); return <Letter x={p[0]} y={p[1]} w={n ? 20 : 28} color={r.color} />; })()}
              {Object.entries(RIRS).map(([k, x]) => <Pin key={k} p={at(x.at)} color={x.color} r={k === id ? 5 : 3.4} pulse={k === id} label={!n || k === id ? x.name : undefined} bold={k === id} anchor={["brisbane", "mauritius", "amsterdam"].includes(x.at) && (n || x.at === "brisbane") ? "end" : "start"} dx={["brisbane", "mauritius", "amsterdam"].includes(x.at) && (n || x.at === "brisbane") ? -10 : 9} dy={x.at === "montevideo" ? 14 : x.at === "amsterdam" ? -8 : 5} />)}
              <Pin p={at("losangeles")} color="#f6f8fa" r={5} label={n ? "ICANN" : "ICANN, Los Angeles"} bold dy={n ? 18 : 20} dx={-8} />
            </>
          );
        }}
      </MapView>
      <p className="now"><Inline text={`**${r.name}**. ${r.text}`} /></p>
      <Stats items={[[num(countOf(r.code)), `blocchi /8 su 256 affidati a ${r.name}`, r.color], [num(countOf("G")), "ad aziende ed enti, dai primi anni", C.idle], [num(countOf("S")), "per usi speciali"]]} />
    </>
  );
}

// ---- figura 4.24: quattro messaggi ------------------------------------------------------------------------------------------
export const DORA = [
  { type: "DHCP discover", by: "client", src: "0.0.0.0, porta 68", dst: "255.255.255.255, porta 67", yi: "0.0.0.0", id: 654 },
  { type: "DHCP offer", by: "server", src: "223.1.2.5, porta 67", dst: "255.255.255.255, porta 68", yi: "223.1.2.4", id: 654, server: "223.1.2.5", life: 3600 },
  { type: "DHCP request", by: "client", src: "0.0.0.0, porta 68", dst: "255.255.255.255, porta 67", yi: "223.1.2.4", id: 655, server: "223.1.2.5", life: 3600 },
  { type: "DHCP ACK", by: "server", src: "223.1.2.5, porta 67", dst: "255.255.255.255, porta 68", yi: "223.1.2.4", id: 655, server: "223.1.2.5", life: 3600 },
];
const doraTold = (two) => [
  "Giulia apre il portatile in biblioteca. È agganciato alla rete, ma non ha un indirizzo. Non sa in quale subnet si trova, e non sa se c'è un server DHCP, né dove.",
  "**DHCP discover.** Non sapendo a chi scrivere, scrive a tutti: la destinazione è 255.255.255.255. Come mittente mette 0.0.0.0, che vuol dire «questo host, qui». È un messaggio UDP per la porta 67. Lo ricevono tutti, e risponde solo chi fa da server.",
  `**DHCP offer.** Il server propone un indirizzo, 223.1.2.4, per 3600 secondi. Anche lui scrive a tutti, perché Giulia non ha ancora un indirizzo a cui recapitare. Il numero 654 le fa capire che la risposta è per lei.${two ? " L'altro server le propone 223.1.2.77." : ""}`,
  `**DHCP request.** Le offerte possono essere più d'una, se ci sono più server. Giulia ne sceglie una e risponde ripetendo i dati, e dentro c'è anche il server che ha scelto.${two ? " L'altro server lo legge, e si riprende il suo 223.1.2.77." : ""}`,
  "**DHCP ACK.** Il server conferma. Da adesso 223.1.2.4 è di Giulia, per un'ora. Insieme sono arrivati la maschera (/24), il **default gateway** 223.1.2.9 e l'indirizzo del server DNS.",
];
const SAY = [["C'è un server", "DHCP qui?"], ["Va bene 223.1.2.4", "per un'ora?"], ["Sì, prendo", "223.1.2.4"], ["È tuo per 3600", "secondi"]];
const Shelf = ({ x, y, w, h }) => <g opacity={0.5}><rect x={x} y={y} width={w} height={h} fill="#2a1c10" stroke="#4a2f17" />{[0, 1, 2].map((r) => <g key={r}>{Array.from({ length: Math.floor((w - 8) / 9) }, (_, i) => { const k = (i * 7 + r * 5) % 6, bh = h / 3 - 12 - (k % 3) * 4; return <rect key={i} x={x + 5 + i * 9} y={y + (r + 1) * (h / 3) - 4 - bh} width={7} height={bh} rx={1} fill={["#7c3f3f", "#3f5f7c", "#3f7c5b", "#7c6a3f", "#5b3f7c", "#4b5563"][k]} />; })}<rect x={x} y={y + (r + 1) * (h / 3) - 4} width={w} height={4} fill="#5a3a1e" /></g>)}</g>;
function Dora() {
  const [two, setTwo] = useState(false), told = doraTold(two);
  return (
    <>
      <Tick checked={two} onChange={setTwo}>In biblioteca ci sono due server DHCP</Tick>
      <Story frames={told} ms={1700} reset={two}>
        {(t, i) => {
          const m = i ? DORA[i - 1] : null, f = i ? t - (i - 1) : 0, b4 = i > 1 ? DORA[i - 2] : null, has = t >= 4;
          return (
            <>
              <Scene h={(w, n) => (n ? 330 : 372)} label={told[i].replace(/\*/g, "")}>
                {(w, n) => {
                  const Y = n ? 292 : 330, k = n ? w / 350 : w / 880, X = n ? { me: 66 * k, a: 138 * k, b: 190 * k, srv: 246 * k, srv2: 284 * k, r: 325 * k } : { me: 148 * k, a: 316 * k, b: 432 * k, srv: 590 * k, srv2: 680 * k, r: 806 * k }, ap = [w * (n ? 0.5 : 0.46), n ? 74 : 84], desk = Y - (n ? 34 : 44);
                  const topOf = { me: desk - (n ? 28 : 54), a: desk - (n ? 26 : 50), b: desk - (n ? 26 : 44), srv: Y - (n ? 58 : 100), srv2: Y - (n ? 58 : 100), r: Y - (n ? 30 : 50) }, all = ["me", "a", "b", "srv", ...(two ? ["srv2"] : []), "r"], from = m?.by === "client" ? "me" : "srv", P = (id) => [X[id], topOf[id]], up = clamp(f * 2), down = clamp(f * 2 - 1), says = m && f >= 0.12, both = two && i === 2;
                  const fly = (src, color, key) => up < 1 ? [<Letter key={key} x={lerp(P(src)[0], ap[0], ease(up))} y={lerp(P(src)[1] - 6, ap[1] + 10, ease(up))} w={n ? 20 : 28} color={color} />] : down < 1 ? all.filter((id) => id !== src).map((id) => <Letter key={key + id} x={lerp(ap[0], P(id)[0], ease(down))} y={lerp(ap[1] + 10, P(id)[1] - 4, ease(down))} w={n ? 16 : 22} color={color} />) : [];
                  const ears = m && f >= 1 ? (m.by === "client" ? ["srv", ...(two ? ["srv2"] : [])] : ["me"]) : [], tag = { a: "223.1.2.1", b: "223.1.2.2", srv: "223.1.2.5", srv2: "223.1.2.6", r: "223.1.2.9" }, sh = (a) => (n ? `.${a.split(".")[3]}` : a);
                  return (
                    <>
                      <rect x={0} y={0} width={w} height={Y} fill="#141a24" /><rect x={-10} y={Y} width={w + 20} height={60} fill="#2a1f16" /><line x1={-10} x2={w + 10} y1={Y} y2={Y} stroke="#6b4a2b" strokeWidth={3} />
                      {n ? <Shelf x={w * 0.62} y={96} w={w * 0.36} h={92} /> : <><Shelf x={24} y={32} w={248} h={146} /><Shelf x={w - 262} y={32} w={238} h={146} /></>}
                      <Label x={n ? 8 : 24} y={n ? 18 : 21} anchor="start" color="#8b949e">biblioteca, subnet 223.1.2.0/24</Label>
                      <HomeRouter x={ap[0]} y={ap[1]} w={n ? 40 : 58} waves={m && f > 0.5 && f < 1} />
                      {ears.map((id) => <Glow key={id} x={X[id]} y={topOf[id] + (n ? 24 : 40)} r={n ? 38 : 72} color={id === "me" ? C.client : C.ok} opacity={0.8} />)}
                      <Person x={X.me - (n ? 38 : 66)} y={Y} h={n ? 66 : 104} long shirt="#c2517a" hair="#5a2d14" armR={62} /><Desk x={X.me + (n ? 0 : 4)} y={desk} w={n ? 52 : 116} h={Y - desk} /><Laptop x={X.me} y={desk} w={n ? 42 : 76}>{(a, b) => <><rect width={a} height={b} fill={has ? "#0f3b2c" : "#2a1416"} /><path d={has ? `M${a * 0.32} ${b * 0.52}l${a * 0.13} ${b * 0.18}l${a * 0.24} ${-b * 0.38}` : `M${a * 0.36} ${b * 0.3}l${a * 0.28} ${b * 0.42}m0 ${-b * 0.42}l${-a * 0.28} ${b * 0.42}`} stroke={has ? C.ok : C.bad} strokeWidth={3} fill="none" strokeLinecap="round" /></>}</Laptop>
                      <Desk x={(X.a + X.b) / 2} y={desk} w={X.b - X.a + (n ? 48 : 116)} h={Y - desk} /><Screen x={X.a} y={desk} w={n ? 34 : 62} /><Laptop x={X.b} y={desk} w={n ? 36 : 66}>{(a, b) => <rect width={a} height={b} fill="#10233b" />}</Laptop>
                      <Rack x={X.srv} y={Y} h={n ? 60 : 100} color={C.ok} />{two && <Rack x={X.srv2} y={Y} h={n ? 60 : 100} color={i >= 3 && t >= 3 ? C.idle : C.cache} seed={5} />}<Router x={X.r} y={Y} h={n ? 34 : 56} />
                      {["a", "b", "srv", ...(two ? ["srv2"] : []), "r"].map((id) => <Label key={id} x={X[id]} y={Y + 20} color="#c9d1d9" mono>{sh(tag[id])}</Label>)}<Label x={X.me} y={Y + 20} bold mono color={has ? "#6ee7b7" : "#fca5a5"}>{has ? sh("223.1.2.4") : n ? "nessuno" : "nessun indirizzo"}</Label>
                      {!n && <><Label x={X.srv + (two ? 45 : 0)} y={Y + 38} color="#8b949e">{two ? "server DHCP" : "server DHCP"}</Label><Label x={X.r} y={Y + 38} color="#8b949e">router</Label></>}{n && <Label x={X.srv + (two ? 16 : 0)} y={Y + 34} color="#8b949e">DHCP</Label>}
                      {m && fly(from, m.by === "client" ? C.client : C.ok, "x")}{both && fly("srv2", C.cache, "y")}
                      {says && <Bubble x={from === "me" ? X.me - (n ? 26 : 50) : X.srv - (n ? 6 : 18)} y={from === "me" ? Y - (n ? 60 : 98) : Y - (n ? 58 : 102)} lines={SAY[i - 1]} side={from === "me" ? 1 : -1} size={n ? 13 : 15} gap={from === "me" ? (n ? 2 : 8) : 4} color={from === "me" ? "#dbeafe" : "#d1fae5"} />}
                      {both && f >= 0.12 && <Bubble x={X.srv2 + (n ? 2 : 14)} y={Y - (n ? 60 : 104)} lines={n ? ["o .77?"] : ["Oppure 223.1.2.77?"]} side={n ? -1 : 1} size={n ? 13 : 14} gap={n ? -30 : 0} color="#fde68a" />}
                    </>
                  );
                }}
              </Scene>
              <div className="msg" role="group" aria-label="I campi del messaggio">{[["messaggio", m?.type ?? "nessuno"], ["da", m?.src ?? "–"], ["a", m?.dst ?? "–"], ["yiaddr", m?.yi ?? "–", b4 && b4.yi !== m.yi], ["transazione", m?.id ?? "–", b4 && b4.id !== m.id], ["server", m?.server ?? "–", b4 && b4.server !== m.server], ["durata", m?.life ? `${m.life} s` : "–", b4 && b4.life !== m.life]].map(([k, v, hot]) => <p key={k} data-on={hot ? "" : undefined}><small>{k}</small><b>{v}</b></p>)}</div>
            </>
          );
        }}
      </Story>
    </>
  );
}

// ---- il prestito: le chiavi dell'albergo -----------------------------------------------------------------------------------------
const POOL = 24, OPEN = 8 * 60;
// Un ospite ogni 6 minuti, resta fra 20 e 100 minuti. Finché è presente rinnova a metà del prestito.
export const guests = Array.from({ length: 120 }, (_, i) => ({ in: i * 6, stay: 20 + ((i * 37) % 81) }));
export const until = (g, lease) => g.in + Math.floor(g.stay / (lease / 2)) * (lease / 2) + lease;
export function hotel(lease, now) {
  const keys = Array.from({ length: POOL }, () => null); let refused = 0;
  for (const g of guests) {
    if (g.in > now) break;
    const free = keys.findIndex((k) => !k || until(k, lease) <= g.in);
    if (free < 0) refused++; else keys[free] = g;
  }
  return { keys: keys.map((k) => (!k || until(k, lease) <= now ? "free" : k.in + k.stay > now ? "used" : "held")), refused, seen: guests.filter((g) => g.in <= now).length };
}
const LEASES = [30, 60, 120, 240, 480, 1440];
function Hotel() {
  const [k, setK] = useState(1), lease = LEASES[k], s = useStepper(48, { ms: 130 }), now = s.t * 10, h = hotel(lease, now), n0 = (x) => h.keys.filter((v) => v === x).length, clock = OPEN + Math.floor(now), hm = `${Math.floor(clock / 60)}:${String(clock % 60).padStart(2, "0")}`;
  return (
    <>
      <Slider label="Durata del prestito" min={0} max={LEASES.length - 1} value={k} onChange={setK} show={lease < 60 ? `${lease} min` : lease === 60 ? "1 ora" : `${lease / 60} ore`} />
      <Scene h={(w, n) => (n ? 344 : 296)} label={`Alle ${hm}: ${n0("free")} indirizzi liberi, ${n0("used")} in uso, ${n0("held")} di chi se n'è andato, ${h.refused} persone senza indirizzo`}>
        {(w, n) => {
          const cols = n ? 6 : 8, rowsN = POOL / cols, bx = n ? 6 : 190, bw = n ? w - 12 : w - 210, by = 14, bh = n ? 256 : 226, cw = bw / cols, ch = (bh - 12) / rowsN;
          return (
            <>
              {!n && <><rect x={-10} y={286} width={w + 20} height={30} fill="#2a1f16" /><Person x={118} y={286} h={128} shirt="#7a2f3b" armR={h.refused ? 105 : 40} armL={30} pants="#1f2937" /><circle cx={60} cy={62} r={36} fill="#f6f8fa" stroke="#7a5230" strokeWidth={5} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -30v5" transform={`translate(60 62) rotate(${i * 30})`} stroke="#334155" strokeWidth={i % 3 ? 1.4 : 3} />)}<path d="M0 3V-16" transform={`translate(60 62) rotate(${clock / 2})`} stroke="#0b0f16" strokeWidth={4} strokeLinecap="round" /><path d="M0 4V-24" transform={`translate(60 62) rotate(${clock * 6})`} stroke="#0b0f16" strokeWidth={2.4} strokeLinecap="round" /><Label x={60} y={118} bold size={15} color="#e6edf3">{hm}</Label>{h.refused > 0 && <Label x={62} y={144} bold color="#fca5a5">{`${num(h.refused)} mandati via`}</Label>}</>}
              <rect x={bx + 3} y={by + 5} width={bw} height={bh} rx={6} fill="#000" opacity={0.4} /><rect x={bx} y={by} width={bw} height={bh} rx={6} fill="#4a2f17" stroke="#7a5230" strokeWidth={5} />{[0.25, 0.5, 0.75].map((f) => <path key={f} d={`M${bx + 4} ${by + bh * f}h${bw - 8}`} stroke="#3a230f" strokeWidth={1.4} />)}
              {h.keys.map((v, i) => { const cx = bx + (i % cols + 0.5) * cw, cy = by + 8 + Math.floor(i / cols) * ch; return <g key={i}><rect x={cx - 21} y={cy + 4} width={42} height={18} rx={3} fill="#d9b25f" stroke="#7a5a1e" /><text x={cx} y={cy + 17.6} textAnchor="middle" fontSize={13} fontWeight={700} fill="#2a1c08" style={mono}>{`.${100 + i}`}</text><circle cx={cx} cy={cy + 28} r={2.6} fill="#e8edf2" />
                {v === "free" ? <g transform={`rotate(90 ${cx} ${cy + 34})`}><Key x={cx - 2} y={cy + 34} s={n ? 0.72 : 0.95} /></g> : v === "used" ? <><circle cx={cx} cy={cy + (n ? 40 : 42)} r={n ? 5 : 6} fill="#e8b58f" /><path d={`M${cx - (n ? 9 : 11)} ${cy + (n ? 57 : 62)}q0 ${n ? -11 : -13} ${n ? 9 : 11} ${n ? -11 : -13}t${n ? 9 : 11} ${n ? 11 : 13}z`} fill={C.client} /></> : <g><circle cx={cx} cy={cy + (n ? 40 : 42)} r={n ? 5 : 6} fill="none" stroke={C.bad} strokeWidth={1.6} strokeDasharray="3 2.4" /><path d={`M${cx - (n ? 9 : 11)} ${cy + (n ? 57 : 62)}q0 ${n ? -11 : -13} ${n ? 9 : 11} ${n ? -11 : -13}t${n ? 9 : 11} ${n ? 11 : 13}z`} fill="none" stroke={C.bad} strokeWidth={1.6} strokeDasharray="3 2.4" /></g>}</g>; })}
              {n ? <><Label x={10} y={294} anchor="start" bold color="#e6edf3">{`ore ${hm}`}</Label><Label x={w - 10} y={294} anchor="end" bold color={h.refused ? "#fca5a5" : "#8b949e"}>{`${num(h.refused)} mandati via`}</Label></> : null}
              {[["#facc15", "libero"], [C.client, "in uso"], [C.bad, "di chi è andato via"]].map(([c, name], i) => { const x0 = n ? [16, 98, 176][i] : bx + 16 + [0, 110, 212][i], y0 = n ? 322 : 264; return <g key={name}><circle cx={x0} cy={y0 - 4.5} r={5} fill={i === 2 ? "none" : c} stroke={c} strokeWidth={1.8} strokeDasharray={i === 2 ? "3 2" : undefined} /><text x={x0 + 11} y={y0} fontSize={13.5} fill="#c9d1d9">{name}</text></g>; })}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[num(h.seen), "arrivati dalle 8"], [num(n0("held")), "indirizzi fermi per niente", C.bad], [num(h.refused), "rimasti senza", C.cache]]} />
      <Hint>{h.refused ? "Gli indirizzi ci sarebbero, ma sono ancora intestati a chi è uscito. Accorcia il prestito." : n0("held") > 6 ? "Molti indirizzi aspettano la scadenza di qualcuno che non c'è più." : "Gli indirizzi tornano presto sul quadro. In cambio chi resta deve rinnovare più spesso, e ogni rinnovo sono messaggi."} Arriva una persona ogni 6 minuti e si ferma fra 20 e 100 minuti.</Hint>
    </>
  );
}

// ---- figura 4.23: la giornata di Giulia -------------------------------------------------------------------------------------------
export const PLACES = [
  { id: "dorm", name: "Dormitorio", net: "223.1.1.0/24", gw: "223.1.1.4", got: "223.1.1.5", color: C.client },
  { id: "lib", name: "Biblioteca", net: "223.1.2.0/24", gw: "223.1.2.9", got: "223.1.2.4", color: C.ok },
  { id: "aula", name: "Aula", net: "223.1.3.0/24", gw: "223.1.3.27", got: "223.1.3.5", color: PINK },
];
const DAY = [0, 1, 2];
function Campus() {
  const [k, setK] = useState(0), s = useStepper(4, { ms: 1000 }), t = s.t, P = PLACES[k], relay = k !== 1, go = (v) => { setK(v); s.restart(); };
  const told = t < 1 ? "Arriva, apre il portatile e grida: «c'è un server DHCP?». Il broadcast resta dentro l'edificio." : t < 2 ? (relay ? "Il server non è qui. Il router fa da **relay agent**: conosce l'indirizzo del server e gli gira la domanda." : "Il server è nello stesso edificio e sente il grido direttamente. Il router non serve.") : t < 3 ? (relay ? "Il server sceglie un indirizzo della subnet da cui è partita la domanda, e risponde al router." : "Il server prepara la sua offerta.") : t < 4 ? "L'offerta arriva a Giulia. Request e ACK faranno la stessa strada." : `Indirizzo ${P.got}, maschera /24, default gateway ${P.gw}.`;
  return (
    <>
      <Toggle label="Dov'è Giulia" value={k} onChange={go} options={DAY.map((i) => [i, PLACES[i].name, ["ore 8", "ore 11", "ore 15"][i]])} />
      <Scene h={(w, n) => (n ? 372 : 366)} label={told.replace(/\*/g, "")}>
        {(w, n) => {
          const X = n ? [58, w / 2, w - 58] : [w * 0.165, w * 0.5, w * 0.835], bw = n ? 110 : 232, gy = n ? 206 : 212, top = n ? 46 : 44, ry = gy + (n ? 118 : 116), R = [X[1], ry], sw = (i) => [X[i], top + (n ? 40 : 44)], me = [X[k] + (n ? 24 : 44), gy - (n ? 30 : 38)], srv = [X[1] - (n ? 30 : 62), gy - (n ? 34 : 60)], dyn = (i) => (i === 1 ? [[X[1], sw(1)[1]], [X[1], ry - (n ? 26 : 34)]] : [[X[i], sw(i)[1]], [X[i], gy + (n ? 38 : 40)], [X[1] + (i ? 12 : -12), gy + (n ? 38 : 40)], [X[1] + (i ? 12 : -12), ry - (n ? 26 : 34)]]);
          const legA = [me, sw(k)], toSrv = relay ? [...dyn(k), ...[...dyn(1)].reverse(), srv] : [sw(1), srv], back = [...toSrv].reverse(), L = (p, c, key) => <Letter key={key} x={p[0]} y={p[1]} w={n ? 20 : 28} color={c} />, hosts = [X[k] - (n ? 26 : 54)];
          return (
            <>
              <rect x={-20} y={gy} width={w + 40} height={240} fill="#17130f" /><path d={`M-20 ${gy}H${w + 40}`} stroke="#5b4a35" strokeWidth={3} />{Array.from({ length: n ? 12 : 30 }, (_, i) => <ellipse key={i} cx={(i * 137) % (w + 20)} cy={gy + 22 + ((i * 61) % 130)} rx={3 + (i % 3) * 2} ry={2 + (i % 2)} fill="#2b2218" />)}
              {PLACES.map((p, i) => { const x = X[i], on = i === k; return (
                <g key={p.id}>
                  <rect x={x - bw / 2} y={top} width={bw} height={gy - top} fill="#121a26" stroke={on ? p.color : "#3a4759"} strokeWidth={on ? 2.4 : 1.2} /><polygon points={`${x - bw / 2 - 8},${top} ${x},${top - (n ? 24 : 30)} ${x + bw / 2 + 8},${top}`} fill="#3c4756" /><text x={x} y={top - 6} textAnchor="middle" fontSize={13.5} fontWeight={600} fill="#e6edf3">{p.name}</text>
                  <Cable points={dyn(i)} w={n ? 4 : 5} color={p.color} lit={on || (relay && i === 1 && t > 1)} /><Switch x={x} y={sw(i)[1] + 4} w={n ? 50 : 84} h={20} color={p.color} />
                  {i === 1 ? <><Rack x={srv[0]} y={gy} h={n ? 62 : 104} color={C.cache} /><Label x={srv[0]} y={gy + 18} bold color="#fcd34d">{n ? ".2.5" : "DHCP: 223.1.2.5"}</Label>{!on && <Screen x={x + (n ? 26 : 56)} y={gy - 2} w={n ? 34 : 56} />}</> : <><Desk x={x - (n ? 26 : 54)} y={gy - (n ? 26 : 34)} w={n ? 46 : 96} h={n ? 26 : 34} /><Screen x={x - (n ? 26 : 54)} y={gy - (n ? 26 : 34)} w={n ? 32 : 54} /></>}
                  <Label x={x + (i === 2 ? -10 : 10)} y={gy + (i === 1 ? (n ? 32 : 30) : 60)} anchor={i === 2 ? "end" : "start"} color={p.color} mono>{n ? p.gw.replace("223.1", "") : p.gw}</Label>
                </g>); })}
              <Router x={R[0]} y={ry + (n ? 14 : 20)} h={n ? 44 : 58} /><Label x={R[0] + (n ? 30 : 42)} y={ry + 4} anchor="start" color="#8b949e">{relay && t >= 1 ? (n ? "relay" : "router, e relay agent") : "router"}</Label>
              <Person x={X[k] + (n ? 40 : 88)} y={gy} h={n ? 62 : 92} long flip={-1} shirt="#c2517a" hair="#5a2d14" armR={60} /><Desk x={me[0]} y={gy - (n ? 24 : 32)} w={n ? 34 : 76} h={n ? 24 : 32} /><Laptop x={me[0]} y={gy - (n ? 24 : 32)} w={n ? 30 : 58}>{(a, b) => <rect width={a} height={b} fill={t >= 4 ? "#0f3b2c" : "#2a1416"} />}</Laptop>
              {t < 0.5 ? L(along(legA, ease(t * 2)), C.client, "a") : t < 1 ? [...(k === 1 ? [] : hosts.map((x, i) => L([lerp(sw(k)[0], x, ease(t * 2 - 1)), lerp(sw(k)[1], gy - 60, ease(t * 2 - 1))], C.client, "h" + i))), L(along([sw(k), ...(relay ? dyn(k) : [srv])], ease(t * 2 - 1)), C.client, "r")] : t < 2 ? (relay ? L(along([...[...dyn(1)].reverse(), sw(1), srv], ease(t - 1)), C.cache, "s") : null) : t < 3 ? (relay ? L(along([srv, ...dyn(1)], ease(t - 2)), C.ok, "b") : null) : t < 4 ? L(along(relay ? [...[...dyn(k)].reverse(), me] : [srv, sw(1), me], ease(t - 3)), C.ok, "m") : null}
              {t >= 4 && <Label x={X[k] + (n ? 8 : 10)} y={top + (n ? 66 : 86)} anchor="start" bold size={n ? 14 : 16} color="#6ee7b7" mono>{n ? P.got.replace("223.1", "") : P.got}</Label>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
      <Trace>{`ore 8, dal dormitorio Giulia apre una connessione SSH:\n  223.1.1.5:51324  →  203.0.113.7:22\n\n${k === 0 ? "la connessione è viva: l'indirizzo di origine è ancora il suo" : t >= 4 ? `ora l'indirizzo è ${P.got}: 223.1.1.5 non è più suo\nla connessione è persa` : "si è spostata, e aspetta un indirizzo nuovo"}`}</Trace>
    </>
  );
}

export const scenes = { aggregazione: () => <Highway />, trasloco: () => <Highway move />, lotti: Lots, registri: Registries, dhcp: () => <><Defs3 /><Dora /></>, prestito: () => <><Defs3 /><Hotel /></>, campus: () => <><Defs3 /><Campus /></> };

export const checks = [
  { name: "il /20 si divide negli otto /23 del libro", got: () => ORGS, want: ["200.23.16.0/23", "200.23.18.0/23", "200.23.20.0/23", "200.23.22.0/23", "200.23.24.0/23", "200.23.26.0/23", "200.23.28.0/23", "200.23.30.0/23"] },
  { name: "Organizzazione 7 in binario", got: () => bin(toInt("200.23.30.0")).match(/.{8}/g).join(" "), want: "11001000 00010111 00011110 00000000" },
  { name: "aggregare: 2 righe invece di 9", got: () => [announce({}).length, announce({ agg: false }).length], want: [2, 9] },
  { name: "dopo il trasloco vince il /23 verso ISPs-R-Us", got: () => { const d = deliver({ agg: true, moved: true, extra: true }, 1); return [d.row.net, d.row.via, d.ok]; }, want: ["200.23.18.0/23", "ISPs-R-Us", true] },
  { name: "senza l'annuncio in più non arriva", got: () => deliver({ agg: true, moved: true, extra: false }, 1).ok, want: false },
  { name: "le altre organizzazioni restano sul /20", got: () => [0, 7].map((o) => deliver({ agg: true, moved: true, extra: true }, o).row.net), want: ["200.23.16.0/20", "200.23.16.0/20"] },
  { name: "i 256 blocchi del registro", got: () => ["A", "R", "P", "L", "F", "G", "S"].map(countOf).reduce((a, b) => a + b), want: 256 },
  { name: "DHCP, figura 4.24", got: () => DORA.map((m) => [m.type.split(" ")[1], m.yi, m.id, m.life ?? 0].join(" ")), want: ["discover 0.0.0.0 654 0", "offer 223.1.2.4 654 3600", "request 223.1.2.4 655 3600", "ACK 223.1.2.4 655 3600"] },
  { name: "prestito corto: nessuno resta fuori; lungo: molti", got: () => [hotel(60, 480).refused, hotel(1440, 480).refused], want: [0, 57] },
  { name: "ogni indirizzo di Giulia sta nella subnet dell'edificio", got: () => PLACES.every((p) => holds(p.net, p.got) && holds(p.net, p.gw)), want: true },
];

export const style = `
.tut .bitlines{display:grid;gap:8px;margin-top:14px}.tut .bitline{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:baseline;padding:9px 14px;border:1px solid var(--line);border-radius:7px;background:#0a0e14}.tut .bitline span{flex:0 0 300px;color:var(--dim);font-size:15px}.tut .bitline span b{margin-left:10px;color:var(--head);font:600 15px "JetBrains Mono",monospace}
.tut .bitline code{padding:0;background:none;font-size:15px}.tut .bitline i{font-style:normal;color:#8b98a8}.tut .bitline i[data-gap]{margin-right:.55em}.tut .bitline i[data-k=s]{color:#0b0f16;background:var(--amber);font-weight:700}.tut .bitline i[data-k=h]{color:#4d5968}
.tut .msg{display:grid;grid-template-columns:1.2fr 1.6fr 2.1fr 1.1fr;gap:6px;margin:14px 0 0}.tut .msg p{margin:0;padding:7px 11px;border:1px solid var(--line);border-radius:6px;background:#0a0e14}.tut .msg small{display:block;font-size:13px;line-height:1.3;color:var(--dim)}.tut .msg b{font:600 14px/1.4 "JetBrains Mono",monospace;color:var(--head);overflow-wrap:anywhere}.tut .msg p[data-on]{border-color:var(--amber)}.tut .msg p[data-on] b{color:var(--amber)}
@media(max-width:560px){.tut .msg{grid-template-columns:repeat(2,minmax(0,1fr))}.tut .bitline span{flex-basis:100%}.tut .bitline code{font-size:13px}}
`;

const P2 = "4.3.2 Gli indirizzi";
export const lessons = [
  {
    id: "4.3.2c", n: "4.3.2", part: P2, title: "Aggregare gli indirizzi", subtitle: "Una riga sola per otto organizzazioni", pages: "9–11",
    open: `Il prefisso ha una conseguenza che si nota solo guardando la rete da lontano. Se i blocchi sono distribuiti bene, **una riga** in una tabella può valere per otto aziende, o per una regione intera. È così che le tabelle dei router sono rimaste gestibili mentre Internet cresceva. Ma che cosa succede se una di quelle aziende cambia fornitore e si porta dietro i suoi indirizzi? Il libro lo racconta con due provider dai nomi poco rassicuranti, e noi li teniamo: **Fly-By-Night-ISP** e **ISPs-R-Us**.`,
    blocks: [
      { type: "text", ref: "4.3.2+1", title: "Otto aziende, un annuncio", body: `Fly-By-Night-ISP collega a Internet otto organizzazioni, ognuna con il suo blocco /23. Sono blocchi vicini: 200.23.16.0, 200.23.18.0, e avanti di due in due fino a 200.23.30.0. Messi uno accanto all'altro formano esattamente **200.23.16.0/20**.

Allora al resto del mondo il provider dice una cosa sola: «mandatemi tutto quello che comincia con questi 20 bit». Che dietro ci siano otto organizzazioni, ognuna con le sue subnet, fuori non lo sa nessuno. Nessuno ha bisogno di saperlo.

Questo riassumere si chiama **aggregazione degli indirizzi** (*address aggregation*; lo trovi anche come *route aggregation* o *route summarization*).` },
      { type: "scene", id: "aggregazione", fig: "4.21", title: "Un cartello per otto", intro: "Togli la spunta e guarda che cosa diventa la tabella di un router dall'altra parte del mondo." },
      { type: "text", title: "Quando qualcuno trasloca", body: `Funziona benissimo finché gli indirizzi scendono a cascata: un blocco al provider, un pezzo di quel blocco a ogni cliente. Ma mettiamo che Fly-By-Night compri un altro provider, ISPs-R-Us, e gli affidi l'**Organizzazione 1**. ISPs-R-Us possiede 199.31.0.0/16. Gli indirizzi dell'Organizzazione 1, 200.23.18.0/23, con quel blocco non c'entrano niente.

Si potrebbe dare un indirizzo nuovo a tutti i suoi computer e a tutti i suoi router. Costa molto, e magari fra un anno la spostano di nuovo. Quello che si fa di solito è altro: l'organizzazione **si tiene i suoi indirizzi**, e ISPs-R-Us fa un annuncio in più, solo per lei. Fly-By-Night non cambia una virgola: continua ad annunciare tutto il /20, compreso il pezzo che non ha più.` },
      { type: "text", title: "Vince il prefisso più lungo", body: `Adesso per 200.23.18.9 ci sono **due righe buone**: il /20 di Fly-By-Night e il /23 di ISPs-R-Us. Quale si segue?

La regola sta nella sezione 4.2 e si chiama **prefisso più lungo** (*longest prefix matching*): fra tutte le righe che corrispondono, vince quella con il prefisso più lungo, cioè **la più precisa**. È quello che fai anche tu in autostrada. Se vai a Verona e trovi un cartello con scritto «Veneto» e uno con scritto «Verona», segui il secondo.` },
      { type: "scene", id: "trasloco", fig: "4.22", title: "L'Organizzazione 1 cambia provider", intro: "Spedisci un datagramma e guarda quali righe corrispondono. Poi togli l'annuncio in più." },
      { type: "today", body: "La tabella completa di Internet ha passato [il milione di righe](https://lists-ext-2.ripe.net/archives/list/routing-wg@ripe.net/2026/6/) IPv4. Nel 2025 [circa metà](https://smakd.potaroo.net/presentations/2026-02-04-bgp2025-nanog.pdf) erano annunci più specifici, dentro blocchi già annunciati: tante Organizzazioni 1." },
      { type: "work", body: "La stessa regola decide dove va il traffico della tua VPC. La tabella ha `10.0.0.0/16 → local` e `0.0.0.0/0 → internet gateway`. Per 10.0.3.7 corrispondono tutte e due, e vince la prima perché è più lunga. `0.0.0.0/0` è il prefisso lungo zero: va bene per qualunque indirizzo, ma vince solo quando non c'è nient'altro. Per questo si chiama rotta predefinita." },
      { type: "check", id: "c-lungo", q: "Un router ha tre righe: 0.0.0.0/0 → A, 10.0.0.0/8 → B, 10.20.0.0/16 → C. Dove manda un datagramma per 10.200.5.1?", answer: 1, options: [
        ["Ad A, perché 0.0.0.0/0 va bene per tutti", "Corrisponde, è vero. Ma corrisponde anche 10.0.0.0/8, che è più lungo. La rotta predefinita vince solo se non c'è altro."],
        ["A B", "10.200 non è 10.20: la riga del /16 non corrisponde. Restano /0 e /8, e vince il più lungo."],
        ["A C, perché è il prefisso più lungo", "È il più lungo, ma prima deve corrispondere. Il secondo numero dev'essere esattamente 20, e qui è 200."]] },
      { type: "text", title: "Un indirizzo per tutti", body: `Manca un indirizzo speciale, e nella prossima lezione serve subito: **255.255.255.255**, cioè trentadue bit a uno. È l'indirizzo di **broadcast**. Un datagramma spedito lì arriva a **tutti gli host della stessa subnet**. I router avrebbero il permesso di passarlo anche alle subnet vicine, ma di solito non lo fanno: un grido resta nella stanza in cui è stato lanciato.` },
    ],
    recap: ["Blocchi vicini si annunciano insieme, con un prefisso più corto.", "Chi cambia provider può tenersi gli indirizzi: basta un annuncio più preciso.", "Fra le righe che corrispondono vince il prefisso più lungo.", "255.255.255.255 è per tutta la subnet, e di solito si ferma al router."],
    words: [["Aggregazione degli indirizzi", "Annunciare molte reti con un solo prefisso."], ["Prefisso più lungo (longest prefix matching)", "La regola per scegliere fra più righe che corrispondono: vince la più precisa."], ["Rotta predefinita", "La riga 0.0.0.0/0, usata quando non ne corrisponde nessun'altra."], ["Broadcast", "Spedire a tutti gli host della subnet insieme, all'indirizzo 255.255.255.255."]],
  },
  {
    id: "4.3.2d", n: "4.3.2", part: P2, title: "Da dove arrivano i blocchi", subtitle: "Il provider, il registro regionale, ICANN", pages: "11–12",
    open: `Finora gli indirizzi erano già lì. Ma qualcuno li ha dati a Fly-By-Night-ISP, e qualcun altro li aveva dati a quel qualcuno. Se devono essere unici al mondo, da qualche parte ci dev'essere **chi tiene il registro**. Altrimenti due aziende si ritroverebbero lo stesso numero. Risaliamo la catena un anello alla volta, partendo da quello più vicino a te.`,
    blocks: [
      { type: "text", ref: "4.3.2+2", title: "Il primo anello: il provider", body: `Un'organizzazione che ha bisogno di indirizzi si rivolge di solito al suo provider. Il provider ha già un blocco più grande, e gliene taglia una fetta. Quello del libro possiede 200.23.16.0/20 e lo divide in **otto parti uguali**, per un massimo di otto clienti.

Come si taglia? **Allungando il prefisso.** Con tre bit in più si formano otto combinazioni, da 000 a 111, e ogni combinazione è un cliente. I blocchi vengono tutti uguali e tutti di fila.` },
      { type: "scene", id: "lotti", title: "Un terreno diviso in lotti", intro: "Allunga il prefisso e scegli un cliente. In grigio i bit fissi del provider, in giallo quelli che dicono il cliente, spenti quelli che restano a lui." },
      { type: "text", title: "In cima alla catena", body: `E al provider chi li ha dati? In cima c'è un'autorità sola, **ICANN** (*Internet Corporation for Assigned Names and Numbers*). È un ente senza scopo di lucro, e segue regole scritte nell'[RFC 7020](https://www.rfc-editor.org/rfc/rfc7020).

Non si occupa solo di indirizzi. Coordina anche i root server del DNS, che hai incontrato nel capitolo 2. E ha il compito più litigioso di tutti: assegnare i nomi di dominio, e risolvere le dispute su chi ne ha diritto.

ICANN non tratta con le aziende. Affida blocchi grandi ai **registri regionali**, e ognuno li distribuisce ai provider della sua parte di mondo. Insieme, i registri formano anche l'organo di ICANN che decide le regole sugli indirizzi.` },
      { type: "scene", id: "registri", title: "Cinque registri per tutto il mondo", intro: "Scegli un registro: si accende la zona che serve.", caption: "I puntini sono le sedi. Il numero di blocchi viene dal [registro pubblico di IANA](https://www.iana.org/assignments/ipv4-address-space/ipv4-address-space.xhtml), l'ufficio di ICANN che tiene l'elenco." },
      { type: "today", body: "Chiedere un blocco IPv4 è diventato quasi impossibile. RIPE NCC ha dato l'ultimo /22 [il 25 novembre 2019](https://www.ripe.net/about-us/news/the-ripe-ncc-has-run-out-of-ipv4-addresses/), e da allora c'è una lista d'attesa: in cambio di molta pazienza si riceve un solo /24. Chi ha fretta li compra da qualcuno che ne ha d'avanzo. Come ci siamo arrivati, lo vedi in [4.3.4](#4.3.4)." },
      { type: "work", body: "Nei log c'è un indirizzo che martella il tuo server? `whois` seguito dall'indirizzo interroga proprio questi registri, e ti dice di che blocco fa parte, a chi è assegnato e a chi scrivere per lamentarsi." },
      { type: "check", id: "c-taglio", q: "La tua azienda ha ricevuto 200.23.18.0/23 e vuole dividerlo in quattro subnet uguali. Che prefisso avranno?", answer: 3, options: [
        ["/21", "Accorciare il prefisso allarga il blocco: prenderesti indirizzi che sono di altri."],
        ["/27", "Quattro è il numero di subnet, non dei bit da aggiungere. Quattro bit in più ne darebbero sedici."],
        ["/24", "Un bit in più dà due combinazioni, quindi due subnet. Te ne servono quattro."],
        ["/25", "Quattro combinazioni richiedono due bit in più: 23 + 2 = 25. Ogni subnet ha 128 indirizzi."]] },
    ],
    recap: ["Il provider taglia una fetta del suo blocco. Ogni bit in più nel prefisso raddoppia le fette.", "Il provider riceve il blocco da un registro regionale, il registro da ICANN.", "I registri regionali sono cinque; per l'Italia è RIPE NCC."],
    words: [["ICANN", "L'ente che coordina indirizzi IP, root server del DNS e nomi di dominio."], ["Registro regionale (RIR)", "Chi distribuisce i blocchi in una parte del mondo: ARIN, RIPE NCC, APNIC, LACNIC, AFRINIC."]],
  },
  {
    id: "4.3.2e", n: "4.3.2", part: P2, title: "DHCP: un indirizzo appena arrivi", subtitle: "Quattro messaggi per entrare in una rete", pages: "12–15",
    open: `L'organizzazione ha il suo blocco. Resta l'ultimo passo, il più numeroso: dare un indirizzo a **ogni macchina**. Per i router ci pensa a mano un amministratore, spesso da lontano: sono pochi e stanno fermi. Ma i portatili? Una studentessa si sveglia in dormitorio, studia in biblioteca, segue una lezione in aula. Sono tre subnet, quindi tre indirizzi in un giorno. Nessuno può correrle dietro a riconfigurare il computer. Se ne occupa un protocollo, che deve risolvere un problema buffo: come si chiede un indirizzo, **se per parlare ne serve uno**?`,
    blocks: [
      { type: "text", ref: "4.3.2+3", title: "Che cosa consegna", body: `Il protocollo si chiama **DHCP** (*Dynamic Host Configuration Protocol*, [RFC 2131](https://www.rfc-editor.org/rfc/rfc2131)) e dà a un host un indirizzo in automatico. L'amministratore può fare in modo che una certa macchina riceva sempre lo stesso, oppure che a chi arriva tocchi un **indirizzo temporaneo**, diverso ogni volta.

Con l'indirizzo arrivano tre informazioni senza cui non si va lontano: la **subnet mask**, il **default gateway**, cioè il primo router da cui si esce, e l'indirizzo del **server DNS** locale.

L'utente non deve fare niente. Per questo sentirai chiamare DHCP un protocollo **plug-and-play**, o **zeroconf** (da *zero configuration*). Lo usano le reti di casa, le aziende e soprattutto il Wi-Fi, dove la gente va e viene di continuo.` },
      { type: "text", title: "Quattro messaggi", body: `DHCP è un protocollo client-server. Il client è l'host appena arrivato. Per cominciare mettiamoci nel caso semplice, un server nella stessa subnet. La conversazione ha quattro battute: **DHCP discover**, **DHCP offer**, **DHCP request**, **DHCP ACK**.` },
      { type: "scene", id: "dhcp", fig: "4.24", title: "Giulia entra in biblioteca", intro: "Segui la conversazione. Sotto la figura ci sono i campi del messaggio, in giallo quelli cambiati rispetto al precedente.", caption: "Numeri e indirizzi sono quelli della figura 4.24. *yiaddr* sta per *your Internet address*: è l'indirizzo che si sta assegnando." },
      { type: "check", id: "c-offerta", q: "Il server sa bene chi ha fatto la domanda. Perché allora manda anche l'offerta a 255.255.255.255?", answer: 0, options: [
        ["Perché il client non ha ancora un indirizzo a cui spedirla", "223.1.2.4 è solo una proposta: il portatile non lo usa ancora. Il broadcast è l'unico modo per essere sicuri che senta."],
        ["Perché tutti gli host devono sapere quale indirizzo è stato dato", "Gli altri host ricevono il messaggio e lo scartano. Il registro degli indirizzi lo tiene il server."],
        ["Perché così l'offerta arriva anche agli altri edifici", "Il broadcast si ferma al router: fuori dalla subnet non esce."]] },
      { type: "text", title: "Un prestito, non un regalo", body: `L'indirizzo vale per un tempo limitato, la **durata del prestito** (*address lease time*). Nella figura è un'ora; nella realtà sono spesso parecchie ore, o giorni. Allo scadere l'indirizzo torna libero, anche se il client è sparito senza salutare.

E chi è ancora lì? Può **rinnovare** il prestito prima che scada, e tenersi lo stesso indirizzo. Quanto farlo durare è una scelta di chi gestisce la rete, ed è più delicata di quanto sembra.` },
      { type: "scene", id: "prestito", title: "Il quadro delle chiavi", intro: "Un bar con 24 indirizzi, aperto dalle 8. Fai passare la giornata con un'ora di prestito, poi prova con 24 ore." },
      { type: "text", title: "Se il server è altrove", body: `Mettere un server DHCP in ogni subnet è scomodo. Ma il grido del client non esce dalla sua. Serve un aiutante, il **relay agent**: di solito è il router. Sente la domanda, sa già l'indirizzo di un server DHCP, gliela inoltra e riporta indietro la risposta. Così un server solo può bastare per tutto il campus.` },
      { type: "text", title: "Il difetto: chi si sposta perde il filo", body: `Ogni volta che si entra in una subnet nuova si riceve un indirizzo nuovo. E una connessione TCP, come sai dal capitolo 3, è legata a **quattro numeri**, fra cui l'indirizzo di origine. Cambiato quello, la connessione non è più la stessa: è persa.

Per chi cammina da un edificio all'altro è un fastidio, per chi telefona in treno sarebbe un disastro. Le reti cellulari hanno una soluzione, che permette di cambiare antenna tenendosi indirizzo e connessioni: il libro la spiega nel capitolo 7.` },
      { type: "scene", id: "campus", fig: "4.23", title: "La giornata di Giulia", intro: "Spostala da un edificio all'altro. Guarda chi risponde, che indirizzo riceve, e che fine fa la connessione aperta al mattino." },
      { type: "today", body: "Per il codice il libro rimanda al server DHCP di ISC. ISC [ha smesso di mantenerlo](https://isc.org/blogs/isc-dhcp-eol/) alla fine del 2022: il suo sostituto si chiama **Kea**. E la connessione persa cambiando rete è uno dei problemi che QUIC risolve, con il suo identificatore di connessione." },
      { type: "work", body: "Un computer con un indirizzo che comincia con `169.254` sta dicendo che DHCP non gli ha risposto: se n'è inventato uno, che vale solo in quella stanza. E l'idea del prestito la ritrovi nei tuoi sistemi. Un lock distribuito con una scadenza funziona così: chi lo prende deve rinnovarlo, e se muore si libera da solo. Il dilemma è lo stesso, troppo corto o troppo lungo." },
    ],
    recap: ["Discover, offer, request, ACK: tutti e quattro in broadcast, perché il client non ha ancora un indirizzo.", "Con l'indirizzo arrivano maschera, default gateway e DNS.", "L'indirizzo è in prestito: si rinnova, oppure torna libero.", "Se il server è in un'altra subnet ci pensa il relay agent.", "Subnet nuova, indirizzo nuovo: le connessioni TCP si perdono."],
    words: [["DHCP", "Il protocollo con cui un host riceve da solo indirizzo e configurazione."], ["Default gateway", "Il primo router da cui un host fa uscire quello che non è per la sua subnet."], ["Durata del prestito (lease time)", "Per quanto tempo l'indirizzo assegnato resta valido."], ["Relay agent", "Chi inoltra le domande DHCP a un server che sta in un'altra subnet, di solito il router."], ["Plug-and-play, zeroconf", "Che funziona appena lo colleghi, senza configurare niente."]],
  },
];
