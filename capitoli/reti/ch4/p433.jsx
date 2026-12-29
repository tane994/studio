// Sezione 4.3.3: NAT, e il riquadro su firewall e IDS
import { useState } from "react";
import { C, Hint, Inline, Stats, Stepper, Story, Tick, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Building, Cable, Door, Glow, HomeRouter, House, Label, Laptop, Letter, Phone, Rack, Scene, Shadow, along } from "kit";
import { Belt, Bubble, Check, Cross, Datagram, Defs3, Desk, Person, Scanner, Tv, mono } from "./draw.jsx";

const PINK = "#f472b6", WAN = "138.76.29.7", SITE = "128.119.40.186:80";

// ---- modello del NAT ---------------------------------------------------------------------------------------
export function natOut(table, lan) {                                      // esce: se la coppia è nuova sceglie una porta libera e la scrive in tabella
  const row = table.find((r) => r.lan === lan);
  if (row) return [table, row.wan];
  let p = 5001;
  while (table.some((r) => r.wan === `${WAN}:${p}`)) p++;
  return [[...table, { lan, wan: `${WAN}:${p}` }], `${WAN}:${p}`];
}
export const natIn = (table, wan) => table.find((r) => r.wan === wan)?.lan ?? null;

// ---- figura 4.25: la busta riscritta -------------------------------------------------------------------------------
const DEV = { laptop: ["Il portatile", "10.0.0.1:3345"], phone: ["Il telefono", "10.0.0.2:3345"], tv: ["La TV", "10.0.0.3:4100"] };
const FIXED = { lan: "10.0.0.3:6000", wan: `${WAN}:6000`, hand: true };
function Nat() {
  const [table, setTable] = useState(() => natOut([], DEV.laptop[1])[0]), [who, setWho] = useState("laptop"), [fresh, setFresh] = useState(true), [hand, setHand] = useState(false), out = who === "out", rows = hand ? [...table, FIXED] : table;
  const inside = out ? natIn(rows, FIXED.wan) : DEV[who][1], wan = out ? FIXED.wan : table.find((r) => r.lan === inside)?.wan, s = useStepper(out ? (inside ? 2 : 1) : 4, { ms: 1300, from: 0 }), t = s.t, i = Math.floor(t + 1e-6), port = wan.split(":")[1];
  const pick = (v) => { if (v !== "out") { const next = natOut(table, DEV[v][1])[0]; setFresh(next.length > table.length); setTable(next); } setWho(v); s.restart(); };
  const shown = rows.filter((r) => out || !fresh || t >= 1 || r.lan !== inside);
  const told = out ? ["Da fuori qualcuno scrive alla porta 6000. Nessuno, in casa, gli ha mai parlato.", inside ? "La riga c'è: l'ha scritta a mano il padrone di casa. Il router riscrive il destinatario e lascia entrare." : "Nella tabella non c'è nessuna riga per la porta 6000. Il router non sa a chi darlo, e **lo butta**.", "Il datagramma arriva alla TV. Una riga scritta a mano si chiama **port forwarding**."][i]
    : [`${DEV[who][0]} vuole una pagina da 128.119.40.186. Come porta di origine ha scelto ${inside.split(":")[1]}, un numero a caso.`, `Il router cambia il **mittente**: cancella ${inside} e scrive ${wan}. ${fresh ? `La porta ${port} era libera. Poi si segna la coppia nella tabella.` : "La coppia era già in tabella: riusa la stessa porta."}`, `Per il server la richiesta viene da ${WAN}, un computer come tanti. Risponde lì, alla porta ${port}.`, `Il router cerca la porta ${port}, trova ${inside} e riscrive il **destinatario**.`, `${DEV[who][0]} riceve la risposta. Né lui né il server si sono accorti di niente.`.replace("La TV riceve la risposta. Né lui", "La TV riceve la risposta. Né lei")][i];
  const hot = "#b45309", home = [inside, i >= 3 ? hot : undefined], pub = [wan, (out ? i < 1 : i === 1 || i === 2) ? hot : undefined], stranger = "198.51.100.66:4444";
  const paper = out ? { from: [stranger], to: t >= 1 && inside ? [inside, hot] : [FIXED.wan] } : t < 1 ? { from: [inside], to: [SITE] } : t < 2 ? { from: pub, to: [SITE] } : t < 3 ? { from: [SITE], to: pub } : { from: [SITE], to: home };
  return (
    <>
      <Toggle label="Chi parla" value={who} onChange={pick} options={[["laptop", "Il portatile"], ["phone", "Il telefono"], ["tv", "La TV"], ["out", "Uno sconosciuto, da fuori"]]} />
      {out && <Tick checked={hand} onChange={(v) => { setHand(v); s.restart(); }}>Scrivi a mano una riga per la porta 6000</Tick>}
      <Scene h={(w, n) => (n ? 440 : 296)} label={told.replace(/\*/g, "")}>
        {(w, n) => {
          const F = n ? 404 : 250, top = n ? 256 : 66, hl = n ? 6 : 16, hr = n ? w - 6 : 404, X = n ? { laptop: 50, phone: 126, tv: 204, r: w - 54 } : { laptop: 82, phone: 186, tv: 278, r: 362 }, srv = n ? [w - 44, 92] : [w - 60, F], ew = n ? 192 : 206, hx = (x) => clamp(x, ew / 2 + 6, n ? w - ew / 2 - 6 : 300), iy = n ? 312 : 118, gate = n ? [w - ew / 2 - 8, 300] : [366, 118], far = n ? [ew / 2 + 20, 60] : [w - 220, 118], home2 = out ? "tv" : who, H = [hx(X[home2]), iy];
          const p = out ? (t <= 1 ? [lerp(far[0], gate[0], ease(t)), lerp(far[1], gate[1], ease(t))] : [lerp(gate[0], H[0], ease(t - 1)), lerp(gate[1], H[1], ease(t - 1))]) : t <= 1 ? [lerp(H[0], gate[0], ease(t)), lerp(H[1], gate[1], ease(t))] : t <= 2 ? [lerp(gate[0], far[0], ease(t - 1)), lerp(gate[1], far[1], ease(t - 1))] : t <= 3 ? [lerp(far[0], gate[0], ease(t - 2)), lerp(far[1], gate[1], ease(t - 2))] : [lerp(gate[0], H[0], ease(t - 3)), lerp(gate[1], H[1], ease(t - 3))];
          const dead = out && !inside && t >= 1, busy = Math.abs(t - 1) < 0.35 || Math.abs(t - 3) < 0.35, line = n ? [[X.r, F - 26], [X.r, 150], [srv[0], srv[1]]] : [[X.r + 20, F - 14], [w - 74, F - 14]];
          return (
            <>
              <rect x={-10} y={F} width={w + 20} height={60} fill="#141a22" /><line x1={-10} x2={w + 10} y1={F} y2={F} stroke="#4b5665" strokeWidth={2} />
              <polygon points={`${hl - 10},${top} ${(hl + hr) / 2},${top - (n ? 40 : 52)} ${hr + 10},${top}`} fill="#5d2e22" /><rect x={hl} y={top} width={hr - hl} height={F - top} fill="#15202e" stroke="#4b5c70" strokeWidth={2} /><Label x={(hl + hr) / 2} y={top - 10} bold color="#f6e7d8">{n ? "casa: 10.0.0.0/24" : "la rete di casa: 10.0.0.0/24"}</Label>
              <Cable points={line} w={n ? 6 : 8} color={C.client} />{["laptop", "phone", "tv"].map((d) => <path key={d} d={`M${X.r} ${F - (n ? 34 : 44)}Q${(X.r + X[d]) / 2} ${F - (n ? 74 : 92)} ${X[d]} ${F - (n ? 34 : 50)}`} fill="none" stroke={d === home2 ? C.ok : "#4b5c70"} strokeWidth={1.8} strokeDasharray="2 6" strokeLinecap="round" />)}
              <Desk x={X.laptop} y={F - (n ? 16 : 22)} w={n ? 66 : 92} h={n ? 16 : 22} /><Laptop x={X.laptop} y={F - (n ? 16 : 22)} w={n ? 46 : 66}>{(a, b) => <rect width={a} height={b} fill="#10233b" />}</Laptop><Person x={X.phone - (n ? 4 : 8)} y={F} h={n ? 60 : 82} long shirt="#c2517a" hair="#5a2d14" armR={70} /><Phone x={X.phone + (n ? 20 : 26)} y={F - (n ? 24 : 34)} h={n ? 22 : 28} /><Tv x={X.tv} y={F} w={n ? 56 : 82} />
              {busy && <Glow x={X.r} y={F - 20} r={n ? 34 : 46} color={C.cache} />}<HomeRouter x={X.r} y={F} w={n ? 46 : 56} />
              {[["laptop", ".1"], ["phone", ".2"], ["tv", ".3"], ["r", ".4"]].map(([d, a]) => <Label key={d} x={X[d]} y={F + 18} color={d === home2 ? "#6ee7b7" : "#c9d1d9"} mono>{n ? a : `10.0.0${a}`}</Label>)}
              <Label x={n ? X.r - 10 : hr + 14} y={n ? 208 : F - 30} anchor={n ? "end" : "start"} bold color="#fcd34d" mono>{WAN}</Label>
              <Rack x={srv[0]} y={srv[1]} h={n ? 76 : 116} /><Label x={srv[0] - (n ? 14 : 0)} y={srv[1] + 18} anchor={n ? "end" : "middle"} color="#c4b5fd" mono>128.119.40.186</Label>
              <Datagram x={p[0]} y={p[1]} w={ew} color={out ? C.bad : C.client} {...paper} opacity={dead ? 0.55 : 1} />{dead && <Cross x={p[0]} y={p[1]} r={24} />}
            </>
          );
        }}
      </Scene>
      <table className="natt"><caption>Tabella di traduzione NAT</caption><thead><tr><th>lato Internet (WAN)</th><th>lato casa (LAN)</th></tr></thead><tbody>{!shown.length && <tr><td colSpan={2}>ancora vuota</td></tr>}{shown.map((r) => <tr key={r.wan} data-on={(out ? r.hand : r.lan === inside) && t >= 1 ? "" : undefined}><td>{r.wan}</td><td>{r.lan}{r.hand && <small> scritta a mano</small>}</td></tr>)}</tbody></table>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
    </>
  );
}

// ---- NAT traversal: bucare da dentro ----------------------------------------------------------------------------------------
const holeTold = [
  "Giulia e Marco vogliono una videochiamata diretta, da browser a browser. Stanno tutti e due dietro un NAT.",
  "Marco legge sul suo computer l'indirizzo 10.0.0.1 e glielo detta. Giulia ci prova, e non arriva da nessuna parte: quell'indirizzo vale solo in casa di Marco.",
  "Ognuno allora chiede a un server pubblico, chiamato **STUN**: «che indirizzo vedi, quando ti scrivo?». Il server risponde con l'indirizzo e la porta che il NAT ha scelto. Adesso in tutti e due i NAT c'è una riga.",
  "I due indirizzi pubblici se li scambiano attraverso il server dell'applicazione, lo stesso con cui hanno aperto la pagina.",
  "Poi si scrivono **tutti e due insieme**. Ogni busta che esce apre dall'interno la porta per l'altro. Da qui in poi si parlano direttamente, senza nessuno in mezzo.",
];
function Holes() {
  return (
    <Story frames={holeTold} ms={1500}>
      {(t, i) => (
        <Scene h={(w, n) => (n ? 360 : 330)} label={holeTold[i].replace(/\*/g, "")}>
          {(w, n) => {
            const F = n ? 300 : 276, A = n ? 50 : 112, B = w - A, ra = n ? 118 : 238, rb = w - ra, srv = [w / 2, n ? 96 : 104], f = t - (i - 1), fly = (a, b, g, c, k) => <Letter key={k} x={lerp(a[0], b[0], ease(clamp(g)))} y={lerp(a[1], b[1], ease(clamp(g)))} w={n ? 22 : 30} color={c} />, up = F - (n ? 40 : 54), rA = [ra, up], rB = [rb, up], open = t >= 3.4, sy = srv[1] - (n ? 34 : 44);
            return (
              <>
                <rect x={-10} y={F} width={w + 20} height={80} fill="#141a22" /><line x1={-10} x2={w + 10} y1={F} y2={F} stroke="#4b5665" strokeWidth={2} />
                {[[ra, srv[0] - (n ? 14 : 20)], [rb, srv[0] + (n ? 14 : 20)]].map(([x, sx], k) => <Cable key={k} points={[[x, F - 18], [x, n ? 176 : 170], [sx, srv[1] + 4], [sx, srv[1]]]} w={n ? 4 : 5} color={C.client} lit={i === 2 || i === 3} />)}{t >= 3.2 && <Cable points={[[ra + 18, up + 6], [rb - 18, up + 6]]} w={n ? 5 : 8} color={C.ok} lit={t >= 4} opacity={clamp((t - 3.2) * 2)} />}
                <House x={A - (n ? 2 : 6)} y={F} w={n ? 78 : 150} /><House x={B - (n ? 6 : 14)} y={F} w={n ? 78 : 150} />
                {[[ra, "138.76.29.7", "5001", C.client], [rb, "203.0.113.80", "6200", PINK]].map(([x, ip, port, c], k) => <g key={k}><HomeRouter x={x} y={F} w={n ? 36 : 52} waves={!n && i === 0} />{t >= 1.6 && <Door x={x + (k ? (n ? -40 : -66) : n ? 18 : 40)} y={F} h={n ? 38 : 56} color={open ? "#2c7a55" : "#8a5546"} open={open} />}<Label x={x} y={F + 18} color="#c9d1d9" mono>{n ? "" : ip}</Label>{t >= 1.9 && <Label x={x + (n ? 0 : 0)} y={F + (n ? 18 : 37)} bold color="#fcd34d" mono>{n ? `${ip.split(".").slice(0, 1)}…:${port}` : `porta ${port}`}</Label>}</g>)}
                <Label x={n ? A : A} y={F + (n ? 38 : 18)} bold>Giulia</Label><Label x={n ? B : B - 6} y={F + (n ? 38 : 18)} bold>Marco</Label>{!n && <><Label x={A} y={F + 37} color="#8b949e" mono>10.0.0.1</Label><Label x={B - 6} y={F + 37} color="#8b949e" mono>10.0.0.1</Label></>}
                <Rack x={srv[0]} y={srv[1]} h={n ? 70 : 88} color={i === 3 ? C.server : C.cache} /><Label x={srv[0] + (n ? 28 : 40)} y={srv[1] - (n ? 30 : 38)} anchor="start" bold color={i === 3 ? "#c4b5fd" : "#fcd34d"}>{i === 3 ? "server dell'app" : "server STUN"}</Label>
                {i === 1 && (f < 1 ? fly([A, F - 40], [ra + (n ? 40 : 90), up - 20], f, C.client, "a") : <><Letter x={ra + (n ? 40 : 90)} y={up - 20} w={n ? 22 : 30} color={C.client} opacity={0.6} /><Cross x={ra + (n ? 40 : 90)} y={up - 20} r={n ? 10 : 13} /><Label x={n ? w / 2 : ra + 112} y={up - (n ? 40 : 46)} color="#fca5a5">{n ? "10.0.0.1? qui fuori non c'è" : "10.0.0.1? qui fuori non esiste"}</Label></>)}
                {i === 2 && f < 1 && (f < 0.5 ? [fly(rA, [srv[0] - 24, sy], f * 2, C.client, "a"), fly(rB, [srv[0] + 24, sy], f * 2, PINK, "b")] : [fly([srv[0] - 24, sy], rA, f * 2 - 1, C.cache, "a"), fly([srv[0] + 24, sy], rB, f * 2 - 1, C.cache, "b")])}
                {i === 2 && f >= 0.55 && !n && <><Bubble x={ra + 10} y={up - 4} lines="138.76.29.7:5001" side={-1} gap={-60} size={14} color="#fde68a" /><Bubble x={rb - 10} y={up - 4} lines="203.0.113.80:6200" side={1} gap={-60} size={14} color="#fde68a" /></>}
                {i === 3 && f < 1 && (f < 0.5 ? [fly(rA, [srv[0] - 24, sy], f * 2, C.client, "a"), fly(rB, [srv[0] + 24, sy], f * 2, PINK, "b")] : [fly([srv[0] + 24, sy], rB, f * 2 - 1, C.client, "a"), fly([srv[0] - 24, sy], rA, f * 2 - 1, PINK, "b")])}
                {(i === 3 ? f >= 0.9 : i === 4 && f < 0.3) && <><Bubble x={A + (n ? 16 : 20)} y={F - (n ? 66 : 112)} lines={n ? ["chiamo", "203…:6200"] : ["chiamo", "203.0.113.80:6200"]} side={1} gap={n ? -20 : -40} size={n ? 13 : 14} color="#dbeafe" /><Bubble x={B - (n ? 20 : 30)} y={F - (n ? 66 : 112)} lines={n ? ["chiamo", "138…:5001"] : ["chiamo", "138.76.29.7:5001"]} side={-1} gap={n ? -20 : -40} size={n ? 13 : 14} color="#fce7f3" /></>}
                {i === 4 && f < 1 && f > 0.25 && [fly([ra + 20, up - 4], [rb - 20, up - 4], (f - 0.25) / 0.75, C.client, "a"), fly([rb - 20, up + 14], [ra + 20, up + 14], (f - 0.25) / 0.75, PINK, "b")]}{t >= 4 && <Check x={w / 2} y={up - 14} r={12} />}
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- riquadro: la guardia legge la busta, i raggi X guardano dentro -----------------------------------------------------------------
export const TRAFFIC = {
  web: { name: "Una visita al sito", proto: "TCP", port: 443, inside: "page", header: "TCP, porta 443", text: "Una persona apre il tuo sito." },
  ping: { name: "Ping sweep", proto: "ICMP", echo: true, inside: "page", header: "ICMP, echo request", text: "Un ping a ogni indirizzo della tua rete, per scoprire quali macchine esistono." },
  scan: { name: "Port scan", proto: "TCP", port: 3306, inside: "page", header: "TCP, porta 3306", text: "Un tentativo su ogni porta, per vedere quali programmi rispondono. Qui prova quella di MySQL." },
  reply: { name: "La risposta a una tua chiamata", proto: "TCP", port: 52100, known: true, inside: "page", header: "TCP, porta 52100, connessione nota", text: "Un tuo server ha chiamato un'API, e questa è la risposta che torna." },
  bug: { name: "Attacco conosciuto", proto: "TCP", port: 443, inside: "bug", signed: true, header: "TCP, porta 443", text: "Da fuori è una richiesta web come le altre. Dentro c'è un attacco già visto altrove." },
  fresh: { name: "Attacco nuovo", proto: "TCP", port: 443, inside: "bug", header: "TCP, porta 443", text: "Anche questa sembra una richiesta normale. L'attacco che contiene non l'ha ancora visto nessuno." },
};
const RULES = ["blocca gli echo request di ICMP", "accetta TCP verso la porta 443", "accetta le risposte alle connessioni aperte da dentro", "blocca tutto il resto"];
export const firewall = (p) => (p.echo ? [false, 0] : p.port === 443 ? [true, 1] : p.known ? [true, 2] : [false, 3]);
export function inspect(p, mode) {
  const [pass, rule] = firewall(p);
  if (!pass) return { rule, stop: "firewall", arrives: false, alarm: false };
  const alarm = mode !== "none" && !!p.signed;
  return { rule, alarm, stop: alarm && mode === "ips" ? "ips" : null, arrives: !(alarm && mode === "ips") };
}
const Bug = ({ x, y, s = 1, color = C.bad }) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={2.2} strokeLinecap="round"><ellipse rx={7} ry={9} fill={color} /><circle cy={-11} r={4.4} fill={color} /><path d="M-7 -4l-7 -4M-7 1h-8M-7 6l-7 4M7 -4l7 -4M7 1h8M7 6l7 4M-2 -15l-3 -5M2 -15l3 -5" fill="none" /></g>;
const Page = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-11} y={-14} width={22} height={28} rx={2} fill="#dff7ea" /><path d="M-7 -8h14M-7 -3h14M-7 2h10M-7 7h14" stroke="#2c7a55" strokeWidth={1.8} /></g>;
function Checkpoint() {
  const [k, setK] = useState("web"), [mode, setMode] = useState("ids"), p = TRAFFIC[k], r = inspect(p, mode), s = useStepper(3, { ms: 1100 }), t = s.t, end = r.stop === "firewall" ? 1 : r.stop === "ips" ? 2 : 3, at = Math.min(t, end), go = (f) => (v) => { f(v); s.restart(); };
  const done = t >= end, verdict = r.stop === "firewall" ? `Il firewall legge l'intestazione, applica la regola ${r.rule + 1} e **non lo fa passare**.` : r.stop === "ips" ? "Il firewall lo lascia passare: da fuori è una visita qualunque. L'IPS riconosce la firma dell'attacco e **lo blocca**." : r.alarm ? "Il firewall lo lascia passare. L'IDS riconosce la firma e **avvisa** l'amministratore, ma non ferma niente: il pacchetto è già dentro." : k === "fresh" ? `Passa da tutte le parti${mode === "none" ? "" : ". Nel catalogo non c'è una firma che gli somigli, e nessuno se ne accorge"}.` : k === "bug" ? "Passa. Senza qualcuno che guardi dentro, l'attacco è indistinguibile da una visita." : r.rule === 2 ? "Passa. Il firewall si ricorda che la connessione è partita da dentro." : "Passa: è il motivo per cui il sito è lì.";
  return (
    <>
      <Toggle label="Che cosa arriva" value={k} onChange={go(setK)} options={Object.entries(TRAFFIC).map(([id, x]) => [id, x.name])} />
      <Toggle label="Dopo il firewall" value={mode} onChange={go(setMode)} options={[["none", "Niente"], ["ids", "Un IDS", "guarda e avvisa"], ["ips", "Un IPS", "guarda e blocca"]]} />
      <Scene h={(w) => (w < 760 ? 262 : 256)} label={`${p.text} ${verdict.replace(/\*/g, "")}`}>
        {(w) => {
          const n = w < 760;
          const F = n ? 214 : 212, X = n ? [10, 42, 226, w - 32] : [60, 176, 580, w - 80], G = n ? 84 : 252, booth = n ? 98 : 282, post = n ? 130 : 342, belt = F - (n ? 40 : 48), scan = mode !== "none", ew = n ? 48 : 74, ey = F - (n ? 62 : 74), seg = Math.min(2, Math.floor(at)), f = at >= 3 ? 1 : ease(at - seg), x = lerp(X[seg], X[seg + 1], f), y = seg === 2 && at > 2 ? lerp(ey, F - 30, f) : ey, inX = scan && Math.abs(x - X[2]) < (n ? 34 : 58), stopped = r.stop && t >= end, alarmOn = r.alarm && t >= 2;
          return (
            <>
              <rect x={-10} y={F} width={w + 20} height={60} fill="#1a2029" /><line x1={-10} x2={w + 10} y1={F} y2={F} stroke="#4b5665" strokeWidth={2} />
              <Label x={n ? 32 : X[0] + 20} y={F + 18} color="#8b949e">Internet</Label><Building x={X[3]} y={F} w={n ? 50 : 92} h={n ? 92 : 134} floors={5} cols={n ? 3 : 4} color={C.client} /><Label x={X[3]} y={F + 18} color="#9cc9ff">{n ? "la tua rete" : "la tua rete"}</Label>
              {scan && <><Belt x0={X[2] - (n ? 56 : 128)} x1={X[2] + (n ? 54 : 128)} y={belt} /></>}
              {/* la guardia, la garitta, la sbarra */}
              <rect x={booth} y={F - (n ? 104 : 142)} width={n ? 28 : 46} height={n ? 104 : 142} rx={3} fill="url(#k-steel)" stroke="#59636f" /><rect x={booth + (n ? 4 : 6)} y={F - (n ? 92 : 126)} width={n ? 20 : 34} height={n ? 40 : 52} fill="#0f2233" stroke="#59636f" /><rect x={booth - (n ? 4 : 6)} y={F - (n ? 110 : 150)} width={n ? 36 : 58} height={8} rx={2} fill={C.bad} />
              <Person x={G} y={F} h={n ? 70 : 98} shirt="#1e3a5f" pants="#141c28" flip={-1} armR={t > 0.6 && t < 1.4 ? 80 : 30} />
              <g transform={`rotate(${r.stop === "firewall" || t < 1 ? 0 : -62 * clamp((t - 1) * 3)} ${post} ${F - (n ? 26 : 34)})`}><rect x={post} y={F - (n ? 29 : 38)} width={n ? 32 : 86} height={n ? 6 : 8} rx={3} fill="#f6f8fa" />{[0, 1, 2, 3].map((q) => <rect key={q} x={post + (n ? 3 : 6) + q * (n ? 8 : 21)} y={F - (n ? 29 : 38)} width={n ? 4 : 10} height={n ? 6 : 8} fill={C.bad} />)}</g><rect x={post - (n ? 3 : 6)} y={F - (n ? 32 : 42)} width={n ? 6 : 11} height={n ? 32 : 42} rx={2} fill="#3a4350" />
              <Label x={(G + booth + (n ? 28 : 46)) / 2 + (n ? -4 : 4)} y={F + 18} bold color="#fca5a5">firewall</Label>
              <Datagram x={x} y={y} w={ew} color={p.inside === "bug" ? C.client : C.client} opacity={stopped ? 0.6 : 1} />
              {scan && <><Scanner x={X[2]} y={F} w={n ? 84 : 136} h={n ? 104 : 126} lit={inX} /><Label x={X[2]} y={F + 18} bold color={mode === "ips" ? "#fca5a5" : "#fcd34d"}>{mode === "ips" ? "IPS" : "IDS"}</Label>{inX && (p.inside === "bug" ? <Bug x={X[2]} y={F - (n ? 58 : 70)} s={n ? 0.9 : 1.2} color={p.signed ? C.bad : "#8b98a8"} /> : <Page x={X[2]} y={F - (n ? 58 : 70)} s={n ? 0.9 : 1.1} />)}
                <rect x={X[2] - 5} y={F - (n ? 118 : 142)} width={10} height={14} fill="#3a4350" />{alarmOn && <Glow x={X[2]} y={F - (n ? 122 : 148)} r={n ? 26 : 36} color={C.bad} />}<path d={`M${X[2] - 9} ${F - (n ? 114 : 138)}a9 11 0 0 1 18 0z`} fill={alarmOn ? C.bad : "#5b2a2e"} stroke="#0b0f16" /></>}
              {t > 0.55 && t < 1.6 && <Bubble x={G + (n ? 0 : 2)} y={F - (n ? 72 : 100)} lines={n ? p.header.split(", ").slice(0, 2) : p.header} size={n ? 13 : 14} gap={n ? -46 : -70} />}
              {alarmOn && <Bubble x={X[2] + (n ? 4 : 12)} y={F - (n ? 126 : 154)} lines={n ? ["firma 1842"] : "firma 1842: la conosco"} size={n ? 13 : 14} gap={n ? -40 : 4} color="#fecaca" />}
              {stopped && <Cross x={x} y={y} r={n ? 15 : 22} color={r.stop === "ips" ? "#fff" : C.bad} />}{!r.stop && t >= 3 && (p.inside === "bug" ? <Bug x={X[3]} y={F - (n ? 40 : 56)} s={n ? 1 : 1.4} /> : <Check x={X[3]} y={F - (n ? 40 : 56)} r={n ? 10 : 14} />)}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <ol className="rules" aria-label="Le regole del firewall">{RULES.map((x, i) => <li key={i} data-on={i === r.rule && t >= 1 ? (firewall(p)[0] ? "ok" : "no") : undefined}>{x}</li>)}</ol>
      <p className="now"><Inline text={done ? verdict : p.text} /></p>
    </>
  );
}

export const scenes = { nat: () => <><Defs3 /><Nat /></>, buchi: () => <><Defs3 /><Holes /></>, dogana: () => <><Defs3 /><Checkpoint /></> };

export const checks = [
  { name: "l'esempio del libro: 10.0.0.1, 3345 diventa 138.76.29.7, 5001", got: () => natOut([], "10.0.0.1:3345")[1], want: "138.76.29.7:5001" },
  { name: "la risposta torna a 10.0.0.1, 3345", got: () => natIn(natOut([], "10.0.0.1:3345")[0], "138.76.29.7:5001"), want: "10.0.0.1:3345" },
  { name: "stessa porta da due computer: due righe diverse", got: () => { const [a] = natOut([], "10.0.0.1:3345"), [b, w] = natOut(a, "10.0.0.2:3345"); return [b.length, w, natIn(b, w)]; }, want: [2, "138.76.29.7:5002", "10.0.0.2:3345"] },
  { name: "la stessa connessione usa sempre la stessa riga", got: () => { const [a, w] = natOut([], "10.0.0.1:3345"); return natOut(a, "10.0.0.1:3345")[1] === w; }, want: true },
  { name: "chi non è stato chiamato non entra", got: () => natIn(natOut([], "10.0.0.1:3345")[0], "138.76.29.7:6000"), want: null },
  { name: "oltre 60.000 porte", got: () => 2 ** 16 - 1024 > 60000, want: true },
  { name: "firewall: ping e scansione fuori, visita e risposta dentro", got: () => ["ping", "scan", "web", "reply"].map((k) => firewall(TRAFFIC[k])[0]), want: [false, false, true, true] },
  { name: "l'IDS avvisa ma non ferma, l'IPS ferma", got: () => ["ids", "ips"].map((m) => { const r = inspect(TRAFFIC.bug, m); return [r.alarm, r.arrives]; }), want: [[true, true], [true, false]] },
  { name: "l'attacco senza firma passa", got: () => inspect(TRAFFIC.fresh, "ips").arrives, want: true },
];

export const style = `
.tut .natt{width:100%;margin:14px 0;border-collapse:collapse;font-size:15px}.tut .natt caption{padding:0 0 6px;text-align:left;color:var(--dim)}.tut .natt th{padding:7px 12px;border:1px solid var(--line);background:#161d27;color:var(--dim);font-weight:500;text-align:left}.tut .natt td{width:50%;padding:8px 12px;border:1px solid var(--line);font-family:"JetBrains Mono",monospace;color:var(--head)}.tut .natt tr[data-on] td{background:#2a1f08;border-color:var(--amber);color:var(--amber)}.tut .natt small{color:var(--dim);font-size:13px;font-family:inherit}
.tut .rules{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:14px 0 0;padding:0;list-style:none;counter-reset:r}.tut .rules li{margin:0;padding:7px 12px;border:1px solid var(--line);border-radius:6px;background:#0a0e14;font-size:15px;counter-increment:r}.tut .rules li:before{content:counter(r) ". ";color:var(--dim)}.tut .rules li[data-on=ok]{border-color:var(--green);color:var(--green)}.tut .rules li[data-on=no]{border-color:var(--red);color:var(--red)}
@media(max-width:560px){.tut .rules{grid-template-columns:minmax(0,1fr)}.tut .natt{font-size:13.5px}.tut .natt td,.tut .natt th{padding:7px 7px}}
`;

const P3 = "4.3.3 NAT";
export const lessons = [
  {
    id: "4.3.3", n: "4.3.3", part: P3, title: "NAT: una casa, un indirizzo", subtitle: "Come fanno milioni di case a usare gli stessi numeri", pages: "15–17",
    open: `Guarda l'indirizzo del tuo computer: quasi di sicuro comincia con **192.168** o con **10**. Adesso chiedi a un sito quale indirizzo vede, e te ne dirà un altro. E il telefono sul tavolo? Il sito vede lo stesso del computer. Nessuno si sbaglia. In mezzo c'è il router di casa, che a ogni datagramma **riscrive la busta**. È una specie di trucco, eppure è quello che ha permesso a Internet di continuare a crescere quando gli indirizzi hanno cominciato a scarseggiare.`,
    blocks: [
      { type: "text", ref: "4.3.3", title: "Il problema", body: `Ogni apparecchio che parla IP ha bisogno di un indirizzo. In una casa ce ne sono facilmente dieci: telefoni, tablet, console, TV, stampante. Il libro le chiama reti **SOHO** (*small office, home office*).

A rigore il provider dovrebbe dare un blocco a ogni famiglia. Quando arriva un apparecchio in più, dovrebbe allargarlo, e sperare che gli indirizzi accanto siano ancora liberi. E chi abita lì dovrebbe saper gestire una subnet. Non lo vuole fare nessuno, e per fortuna non serve. La soluzione si chiama **NAT** (*network address translation*, [RFC 3022](https://www.rfc-editor.org/rfc/rfc3022)).` },
      { type: "text", title: "Indirizzi che valgono solo in casa", body: `L'[RFC 1918](https://www.rfc-editor.org/rfc/rfc1918) ha messo da parte tre gruppi di indirizzi che qualunque **rete privata** può usare: 10.0.0.0/8, 172.16.0.0/12 e 192.168.0.0/16. Non bisogna chiedere niente a nessuno.

Il rovescio è che **fuori non significano niente**. Di case che usano 10.0.0.0/24 ce ne sono milioni. Fra loro, gli apparecchi di una stessa casa si parlano benissimo. Ma se un datagramma uscisse con il mittente 10.0.0.1, a quale delle case dovrebbe tornare la risposta? Gli **indirizzi privati** non possono comparire su Internet, né come origine né come destinazione.` },
      { type: "text", title: "Da fuori sembra un computer solo", body: `Un router con il NAT, visto da Internet, **non sembra un router**. Sembra un unico apparecchio con un unico indirizzo. Tutto quello che esce ha come origine 138.76.29.7. Tutto quello che entra è diretto a 138.76.29.7. Che dietro ci sia un'intera rete non si vede.

E questi indirizzi da dove arrivano? In tutti e due i casi da [DHCP](#4.3.2e). Il router chiede il suo al server DHCP del provider, e a sua volta **fa da server DHCP** per la casa.` },
      { type: "text", title: "Il trucco sta nelle porte", body: `Resta una domanda. Se tutte le risposte arrivano allo stesso indirizzo, come fa il router a sapere a chi darle?

Usa i **numeri di porta** e una **tabella di traduzione**. Per ogni connessione che esce sceglie una porta che non sta usando, la scrive sulla busta al posto di quella originale, e si segna la coppia. Quando la risposta torna, cerca quella porta nella tabella e rimette a posto l'indirizzo.` },
      { type: "scene", id: "nat", fig: "4.25", title: "La busta riscritta", intro: "Fai partire la richiesta del portatile, poi quella del telefono, che per caso ha scelto la stessa porta. Infine prova a entrare da fuori.", caption: "Indirizzi e porte del portatile sono quelli della figura 4.25. In arancione, sulla busta, la riga appena riscritta." },
      { type: "text", title: "Quante connessioni ci stanno", body: `Una porta è un numero di 16 bit. Quindi con un solo indirizzo pubblico il router può tenere aperte **oltre 60.000 connessioni** nello stesso momento. Per una casa è un'enormità. Il server, dall'altra parte, non si accorge di nulla: ha ricevuto una richiesta da 138.76.29.7 e ha risposto a 138.76.29.7.` },
      { type: "check", id: "c-porte", q: "Portatile e telefono scelgono per caso la stessa porta di origine, 3345, e chiamano lo stesso server. Che cosa succede?", answer: 2, options: [
        ["Il secondo riceve un errore: la porta è occupata", "3345 è occupata sul portatile, non sul telefono. Sono due computer diversi, ognuno con le sue porte."],
        ["Le risposte arrivano a tutti e due", "Il router non fa copie: ogni risposta corrisponde a una riga sola della tabella."],
        ["Niente di strano: il router assegna due porte diverse", "Per il server le richieste vengono da 138.76.29.7:5001 e da 138.76.29.7:5002. Due righe nella tabella, due connessioni distinte."]] },
      { type: "today", body: "Il NAT ormai c'è anche un piano più su. Molti provider, soprattutto quelli mobili, ne hanno uno loro (*carrier-grade NAT*), e per farlo hanno un blocco apposta, [100.64.0.0/10](https://www.rfc-editor.org/rfc/rfc6598). Dietro un solo indirizzo pubblico possono esserci [centinaia o migliaia di persone](https://blog.cloudflare.com/detecting-cgn-to-reduce-collateral-damage/)." },
      { type: "work", body: "Per questo limitare le richieste per indirizzo IP colpisce anche i vicini: un tetto di 100 al minuto può fermare un ufficio intero, o un quartiere sulla rete mobile. Conta per utente o per chiave, e usa l'IP come ultima difesa. E quando scrivi `docker run -p 8080:80` stai aggiungendo a mano una riga a una tabella come questa." },
    ],
    recap: ["Gli indirizzi privati valgono solo nella rete di casa, e tutte le case usano gli stessi.", "In uscita il router sostituisce indirizzo e porta di origine, e se li segna.", "In entrata cerca la porta nella tabella. Se non la trova, butta il datagramma.", "Un indirizzo pubblico basta per oltre 60.000 connessioni."],
    words: [["NAT", "La traduzione degli indirizzi fatta dal router: molti apparecchi dietro un solo indirizzo pubblico."], ["Indirizzo privato", "Un indirizzo dei gruppi 10/8, 172.16/12 o 192.168/16, che ha senso solo dentro la sua rete."], ["Tabella di traduzione", "Le coppie fra indirizzo e porta visti da fuori e quelli di casa."], ["WAN e LAN", "Il lato del router verso Internet e quello verso la rete di casa."], ["Port forwarding", "Una riga scritta a mano nella tabella, per far entrare connessioni da fuori."]],
  },
  {
    id: "4.3.3b", n: "4.3.3", part: P3, title: "Chi critica il NAT, e chi fa la guardia", subtitle: "NAT traversal, firewall, IDS", pages: "17–18",
    open: `Il NAT funziona e lo usano tutti, ma a molti progettisti della rete non è mai andato giù. Una delle loro critiche la incontri ogni volta che vuoi rendere raggiungibile un server di casa, o far parlare due browser senza intermediari. Poi il libro apre un riquadro sulla sicurezza, e il legame c'è: se un router può leggere e riscrivere una busta, può anche leggerla per **decidere chi non entra**. Cominciamo dalle critiche.`,
    blocks: [
      { type: "text", ref: "4.3.3", title: "Le porte non servivano a questo", body: `Un numero di porta serve a indicare un **processo** dentro un computer. Il NAT lo usa per indicare **un computer** dentro una casa. Finché sei tu a chiamare, nessuno ci fa caso. I guai cominciano quando qualcuno deve chiamare te.

Un server aspetta richieste su una porta nota, per esempio la 443. Ma se sta dietro un NAT, chi bussa da fuori trova il router, che non ha nessuna riga per lui. Lo stesso vale per le applicazioni **P2P**, dove ogni utente deve poter essere chiamato dagli altri.

I rimedi ci sono, e vanno sotto il nome di **NAT traversal**: strumenti per attraversare un NAT senza il suo aiuto ([RFC 5389](https://www.rfc-editor.org/rfc/rfc5389), [RFC 5128](https://www.rfc-editor.org/rfc/rfc5128)). L'idea più usata è semplice e un po' furba.` },
      { type: "scene", id: "buchi", title: "Due case, due NAT, una telefonata", intro: "Il libro nomina soltanto queste tecniche. Qui ne vedi una in azione." },
      { type: "work", body: "È quello che fa **WebRTC** nel browser. Nella configurazione di `RTCPeerConnection` metti l'indirizzo di un server STUN, e i «candidati ICE» che vedi passare sono proprio gli indirizzi scoperti così. Con certi NAT il trucco non riesce: allora l'audio e il video passano da un server intermedio, **TURN**, che paghi a traffico. Mettilo in conto fin dall'inizio." },
      { type: "text", title: "L'obiezione di principio", body: `La seconda critica è più filosofica, e il libro la attribuisce ai puristi dell'architettura. Un router è una macchina di **livello 3**, cioè di rete: dovrebbe occuparsi degli indirizzi e basta. Un router con il NAT invece mette le mani nelle porte, che sono roba del livello di trasporto. E viola un'idea su cui Internet è costruita: gli host si parlano **direttamente**, senza che qualcuno in mezzo riscriva quello che passa. Il libro riprende la discussione nella sezione 4.5, che qui non c'è.` },
      { type: "text", ref: "4.3.3+1", title: "Chi bussa alla tua rete", body: `Cambiamo sedia. Ora la rete la amministri tu. Gli indirizzi della tua organizzazione sono pubblici, quindi chiunque può spedirci qualcosa. C'è chi manda un ping a ogni indirizzo per capire quali macchine esistono (**ping sweep**). Chi prova una porta dopo l'altra per scoprire quali programmi rispondono (**port scan**). Chi spedisce pacchetti malformati, per far cadere un sistema difettoso. E chi nel pacchetto nasconde del software dannoso, il **malware**.

Le difese classiche sono due, e si dividono il lavoro: una legge la busta, l'altra guarda dentro.` },
      { type: "text", title: "Il firewall legge la busta", body: `Un **firewall** sta fra la tua rete e Internet, spesso dentro lo stesso router. Guarda **le intestazioni** del datagramma e del segmento e applica delle regole.

Può bloccare le domande di ping, e così ferma un ping sweep. (Il libro scrive *port scan*, ma quello si fa con TCP e UDP: a fermarlo sono le regole sulle porte.) Può decidere in base a indirizzi e porte, di origine e di destinazione. E può **ricordarsi le connessioni TCP**, lasciando entrare solo i pacchetti che appartengono a una connessione approvata.` },
      { type: "text", title: "L'IDS guarda dentro", body: `Un **IDS** (*intrusion detection system*) fa un controllo più profondo, la *deep packet inspection*. Non si ferma alle intestazioni: legge anche il **contenuto**, fino ai dati dell'applicazione. Lo confronta con un catalogo di **firme**, cioè di tracce lasciate da attacchi già visti. Il catalogo si aggiorna da solo quando se ne scoprono di nuovi. Se trova una corrispondenza, manda un avviso.

Un **IPS** (*intrusion prevention system*) è quasi la stessa cosa, con una differenza: non si limita ad avvisare, **blocca**.` },
      { type: "scene", id: "dogana", title: "Prima la guardia, poi i raggi X", intro: "Scegli che cosa arriva dalla strada e guarda chi se ne accorge. Poi cambia quello che c'è dopo il firewall." },
      { type: "text", title: "Basta?", body: `No, e il libro è chiaro. Chi attacca trova sempre qualcosa di nuovo, e per un attacco nuovo **una firma non esiste ancora**. Firewall e IDS proteggono da quello che si conosce già. È molto, ma non è tutto.` },
      { type: "today", body: "Nel frattempo quasi tutto il web ha cominciato a viaggiare cifrato. Un IDS sul confine della rete vede passare buste chiuse, e dentro non può leggere. Per questo il controllo dei contenuti si è spostato dove la cifratura finisce, cioè davanti all'applicazione." },
      { type: "work", body: "Li hai già in casa sotto altri nomi. Un *security group* di AWS è un firewall che ricorda le connessioni: se una richiesta può uscire, la risposta rientra senza una regola in più. Una *network ACL* no, guarda ogni pacchetto da solo, e la risposta va autorizzata a parte. Un **WAF**, come quello di Vercel o di Cloudflare, fa il mestiere dell'IPS sulle richieste HTTP, nel punto in cui sono in chiaro." },
      { type: "check", id: "c-guardia", q: "Il tuo sito riceve una richiesta HTTPS perfettamente regolare sulla porta 443, che contiene un tentativo di SQL injection. Chi può fermarla?", answer: 3, options: [
        ["Il firewall, bloccando la porta 443", "Fermerebbe l'attacco e anche tutti i visitatori. Dalle intestazioni le due richieste sono uguali."],
        ["Il NAT, perché non ha una riga per quella connessione", "Un server pubblico ha una riga fissa, o un indirizzo suo. Altrimenti non lo raggiungerebbe nessuno."],
        ["Un IDS sul confine della rete, se ha la firma", "Due problemi: un IDS avvisa senza bloccare, e sul confine il contenuto è ancora cifrato."],
        ["Un WAF che riceve la richiesta già decifrata", "Lavora sul contenuto, nel punto in cui è leggibile, e può rifiutarlo. Resta il fatto che la vera difesa è scrivere bene la query."]] },
    ],
    recap: ["Le porte indicano processi. Il NAT le usa per indicare computer, e chi deve essere chiamato ne paga il prezzo.", "NAT traversal: scoprire il proprio indirizzo pubblico, e aprire la porta da dentro.", "Il firewall legge le intestazioni, l'IDS anche il contenuto. L'IDS avvisa, l'IPS blocca.", "Contro un attacco mai visto, una firma non c'è."],
    words: [["NAT traversal", "Le tecniche per collegarsi a un host che sta dietro un NAT."], ["STUN e TURN", "Un server che ti dice il tuo indirizzo pubblico, e uno che fa da intermediario quando il collegamento diretto non riesce."], ["Firewall", "Chi lascia passare o blocca i pacchetti leggendo le intestazioni."], ["IDS", "Chi esamina anche il contenuto e avvisa se riconosce un attacco."], ["IPS", "Un IDS che, oltre ad avvisare, blocca."], ["Firma", "La descrizione di un attacco conosciuto, da confrontare con quello che passa."]],
  },
];
