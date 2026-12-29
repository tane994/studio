// Sezioni 6.6 e 6.6.1, prima parte: che cosa c'è in un data center, il rack, il load balancer
import { useState } from "react";
import { C, Inline, Slider, Stats, Stepper, Tick, Toggle, Track, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Flow, Glow, Label, Laptop, Rack, Router, Scene, Server, Shadow, WebPage } from "kit";
import { Blade, Chiller, Cross, Datagram, Defs3, Desk, Genset, Globe, Person, Pylon, SwitchBox, Transformer, Ups, mono } from "./draw.jsx";

const pts = (...p) => p.map((q) => q.join(",")).join(" ");

// ---- il conto del 2009, con le percentuali del libro ---------------------------------------------------------
export const COST = { month: 12e6, hosts: 1e5, share: { host: 0.45, infra: 0.25, luce: 0.15, rete: 0.15 } };
export const cost = (k) => COST.month * COST.share[k];
const BILL = {
  host: ["Server", C.server, "I server costano quasi quanto tutto il resto messo insieme, e vanno cambiati ogni **tre o quattro anni**."],
  infra: ["Infrastruttura", C.cache, "Trasformatori, batterie per i primi istanti senza corrente (**UPS**), gruppi elettrogeni per i blackout lunghi, impianti per il freddo."],
  luce: ["Corrente", C.ok, "La bolletta: l'elettricità che entra dal traliccio, passa dai trasformatori e arriva ai server e all'impianto del freddo."],
  rete: ["Rete", C.client, "Switch, router e load balancer, i collegamenti verso l'esterno, e il traffico che si paga agli altri provider."],
};
function Hall() {
  const [k, setK] = useState("host"), [name, color, text] = BILL[k], on = (x) => k === x, dim = (x) => (k === x ? 1 : 0.4);
  let from = 0;
  const parts = Object.entries(BILL).map(([id, [n, c]]) => { const a = from; from += COST.share[id]; return [a, from, id === k ? c : `color-mix(in srgb, ${c} 38%, #0d1117)`, `${Math.round(COST.share[id] * 100)}%`]; });
  return (
    <>
      <Toggle label="Che cosa si paga" value={k} onChange={setK} options={Object.entries(BILL).map(([id, [n]]) => [id, n, `${Math.round(COST.share[id] * 100)}%`])} />
      <Scene h={(w) => (w < 700 ? 500 : 372)} label={`Un data center in sezione. Voce accesa: ${name}. ${text.replace(/\*/g, "")}`}>
        {(w) => {
          const n = w < 700, F = n ? 474 : 320, bl = n ? 8 : 268, br = w - (n ? 8 : 14), T = n ? 72 : 100, mid = n ? 232 : F, wall = n ? w * 0.44 : 366, net = n ? wall : w - 128, hw = (n ? br : net) - (n ? bl : wall), racks = n ? 7 : 6, rh = n ? 104 : 142, hallL = n ? bl : wall, floor2 = n ? 356 : F;
          const wire = n ? [[34, F - 84], [96, F - 40], [96, floor2 + 6], [bl + 34, floor2 + 6], [bl + 34, mid + 8]] : [[52, F - 128], [132, F - 58], [132, F + 11], [net - 14, F + 11]], fib = n ? [[br - 40, floor2 - 12], [br - 40, F + 10], [w + 10, F + 10]] : [[w - 72, F - 6], [w - 72, F + 28], [w + 12, F + 28]];
          return (
            <>
              <rect x={-10} y={F} width={w + 20} height={90} fill="#17150f" /><line x1={-10} x2={w + 10} y1={F} y2={F} stroke="#4b5665" strokeWidth={2} />
              {/* edificio */}
              <rect x={bl} y={T} width={br - bl} height={(n ? floor2 : F) - T} fill="url(#k-hall)" /><rect x={bl - 5} y={T - 10} width={br - bl + 10} height={12} fill="url(#k-roof)" /><rect x={bl - 5} y={T} width={6} height={(n ? floor2 : F) - T} fill="url(#k-wall)" /><rect x={br - 1} y={T} width={6} height={(n ? floor2 : F) - T} fill="url(#k-wallSide)" />
              {n && <rect x={bl} y={mid} width={br - bl} height={7} fill="#4c5665" />}<rect x={wall - 3} y={n ? mid : T} width={6} height={(n ? floor2 : F) - (n ? mid : T)} fill="#4c5665" />{!n && <rect x={net - 3} y={T} width={6} height={F - T} fill="#4c5665" />}
              {Array.from({ length: 4 }, (_, i) => <rect key={i} x={hallL + ((i + 0.5) * hw) / 4 - 22} y={T + 8} width={44} height={3} rx={1.5} fill="#dbeeff" />)}<Glow x={hallL + hw / 2} y={T + 60} r={hw * 0.42} color={C.client} opacity={0.18} />
              {/* il freddo sul tetto, con i tubi */}
              {(n ? [0.2, 0.5, 0.8] : [0.14, 0.38, 0.62, 0.86]).map((f) => { const cx = lerp(bl, br, f); return <g key={f}><path d={`M${cx - 8} ${T - 8}V${T + 26}`} stroke="#60a5fa" strokeWidth={4} opacity={dim("infra")} /><path d={`M${cx + 8} ${T - 8}V${T + 26}`} stroke="#f87171" strokeWidth={4} opacity={dim("infra")} /><Chiller x={cx} y={T - 9} w={n ? 58 : 84} hot={on("infra")} /></g>; })}
              {/* corrente */}
              <path d={`M${wire.map((p) => p.join(" ")).join("L")}`} fill="none" stroke={on("luce") ? C.ok : "#4b5665"} strokeWidth={on("luce") ? 4 : 2.5} strokeLinejoin="round" />{on("luce") && <Flow points={wire} color="#fff" n={6} s={5} r={3} />}
              <Pylon x={n ? 34 : 52} y={F} h={n ? 96 : 150} hot={on("luce")} /><Transformer x={n ? 96 : 132} y={F} w={n ? 46 : 74} hot={on("infra") || on("luce")} /><Genset x={n ? 172 : 214} y={F} w={n ? 74 : 86} hot={on("infra")} run={on("infra")} />
              {(n ? [bl + 36, bl + 88] : [bl + 30, bl + 72]).map((x) => <Ups key={x} x={x} y={(n ? floor2 : F) - 2} w={n ? 36 : 34} h={n ? 88 : 116} hot={on("infra")} />)}
              {/* i rack */}
              {Array.from({ length: racks }, (_, i) => { const x = hallL + (n ? 4 : 7) + ((i + 0.5) * (hw - (n ? 10 : 14))) / racks, y = (n ? mid : F) - 2; return <g key={i}><g opacity={on("host") ? 1 : 0.42}><Rack x={x} y={y} h={rh} seed={i + 2} color={C.server} /></g><g opacity={on("rete") ? 1 : 0.5}><SwitchBox x={x - 2} y={y - rh + (n ? 9 : 11)} w={n ? 40 : 56} h={n ? 9 : 12} glow={on("rete") ? C.client : undefined} /></g></g>; })}
              {on("host") && <Glow x={hallL + hw / 2} y={(n ? mid : F) - rh / 2} r={hw * 0.5} color={C.server} opacity={0.3} />}
              {/* la sala di rete */}
              <Cable points={fib} color={C.client} w={5} lit={on("rete")} opacity={dim("rete") + 0.1} />{on("rete") && <Flow points={fib} color="#fff" n={3} s={3} />}
              <g opacity={dim("rete")}><Router x={n ? wall + 48 : net + 42} y={(n ? floor2 : F) - 2} h={n ? 72 : 84} /><Rack x={n ? br - 40 : w - 44} y={(n ? floor2 : F) - 2} h={n ? 84 : 96} color={C.client} units={6} seed={8} /></g>
              {/* nomi */}
              {n ? <><Label x={w / 2} y={24} bold color={color}>{{ host: "la sala dei server", infra: "freddo sul tetto, batterie, gruppi", luce: "dal traliccio fino ai rack", rete: "switch, router, load balancer" }[k]}</Label></>
                : <><Label x={52} y={F + 34} color={on("luce") ? "#6ee7b7" : "#8b949e"}>rete elettrica</Label><Label x={142} y={F + 34} color={on("infra") || on("luce") ? "#e6edf3" : "#8b949e"}>trasformatore</Label><Label x={230} y={F + 34} color={on("infra") ? "#fcd34d" : "#8b949e"}>generatore</Label><Label x={bl + 46} y={T + 48} color={on("infra") ? color : "#c9d1d9"}>batterie</Label><Label x={lerp(wall, net, 0.5)} y={T + 48} bold={on("host")} color={on("host") ? "#d6c8ff" : "#c9d1d9"}>sala dei server</Label><Label x={(net + w) / 2 - 4} y={T + 48} color={on("rete") ? "#9cc9ff" : "#c9d1d9"}>rete</Label><Label x={lerp(bl, br, 0.5)} y={T - 58} color={on("infra") ? color : "#8b949e"}>impianti del freddo</Label></>}
            </>
          );
        }}
      </Scene>
      <div className="bill"><Track tall parts={parts} /></div>
      <Stats items={[[`${num(cost(k) / 1e6, 1)} milioni`, "di dollari al mese", color], [`${num(cost(k) / COST.hosts)} dollari`, "al mese per ogni server"]]} />
      <p className="now short"><Inline text={text} /></p>
    </>
  );
}

// ---- un rack, e un server tirato fuori ---------------------------------------------------------------------------
export const rack = (n, gbps = 100) => ({ gbps: n * gbps, racks: Math.ceil(COST.hosts / n) });
const PARTS = {
  blade: ["Un server", "Un **blade**, una lama: processori, memoria, dischi e una scheda di rete in una scatola bassa e larga. Hardware comune, comprato a migliaia."],
  tor: ["Lo switch in cima", "Il **Top of Rack**, o **TOR**. Ogni server dell'armadio è attaccato qui, quindi due server dello stesso rack si parlano passando solo da lui."],
  cable: ["Il cavo di un server", "Dalla scheda di rete del server al TOR, con Ethernet a 40 o 100 Gbps. Ogni server ha anche un **indirizzo IP interno**, che vale solo nel data center."],
  up: ["Le uscite", "Le porte del TOR che non servono ai server collegano il rack agli altri switch. Quante sono, e quanto sono veloci, è il tema delle prossime due pagine."],
};
function OneRack() {
  const [n, setN] = useState(40), [k, setK] = useState("blade"), r = rack(n);
  return (
    <>
      <Toggle label="Guarda" value={k} onChange={setK} options={Object.entries(PARTS).map(([id, [x]]) => [id, x])} />
      <Slider label="Server nel rack" min={20} max={40} step={2} value={n} onChange={setN} />
      <Scene h={(w) => (w < 700 ? 590 : 452)} label={`Un rack con ${n} server e lo switch in cima. ${PARTS[k][1].replace(/\*/g, "")}`}>
        {(w) => {
          const small = w < 700, F = small ? 398 : 430, H = small ? 350 : 382, rw = small ? 146 : 190, x = small ? 112 : 170, l = x - rw / 2, t = F - H, d = small ? 16 : 22, u = (H - 62) / 41, base = F - 10, top = t + 10, th = small ? 20 : 24, by = (i) => base - i * u, pull = 14, px = l + rw - 10, bus = l + rw + d + (small ? 12 : 20), bw = small ? w - 24 : Math.min(430, w - 400), bh = small ? 142 : 210, bx = small ? w / 2 : w - bw / 2 - 26, bt = small ? F + 32 + bh : 352, y0 = by(pull + 1);
          return (
            <>
              <rect x={-10} y={F} width={w + 20} height={220} fill="#10151c" /><Shadow x={x + 8} y={F} w={rw * 1.4} />
              {[0, 1].map((i) => <Cable key={i} points={[[l + rw * (0.79 + i * 0.09), t + 14], [l + rw * (0.79 + i * 0.09), -10]]} w={small ? 5 : 7} color={C.client} lit={k === "up"} />)}{k === "up" && <Glow x={l + rw * 0.83} y={t - 4} r={44} color={C.client} />}
              <polygon points={pts([l + rw, t], [l + rw + d, t - d * 0.5], [l + rw + d, F - d * 0.5], [l + rw, F])} fill="url(#k-steelSide)" stroke="#0a0d12" /><polygon points={pts([l, t], [l + d, t - d * 0.5], [l + rw + d, t - d * 0.5], [l + rw, t])} fill="url(#k-steelTop)" /><rect x={l} y={t} width={rw} height={H} fill="url(#k-steel)" stroke="#0a0d12" /><rect x={l + 7} y={t + 7} width={rw - 14} height={H - 14} fill="#05080c" />
              {/* i cavi: uno per server, raccolti a destra */}
              {Array.from({ length: n }, (_, i) => { const y = by(i) - u / 2, on = k === "cable" && i === pull; return <path key={i} d={`M${px} ${y}H${bus - 6 + (i % 5) * 2.2}V${top + 12}H${px}`} fill="none" stroke={on ? "#fff" : k === "tor" || k === "cable" ? "#facc15" : "#8d7a1c"} strokeWidth={on ? 3 : 1.1} opacity={on ? 1 : k === "cable" ? 0.35 : 0.8} strokeLinejoin="round" />; })}
              {Array.from({ length: n }, (_, i) => { const y = by(i + 1), on = i === pull; return <g key={i}><rect x={l + 9} y={y + 0.6} width={rw - 18} height={u - 1.2} rx={0.8} fill={on && k === "blade" ? C.server : "url(#k-unit)"} stroke={on ? "#fff" : "#0b0f14"} strokeWidth={on ? 1.2 : 0.4} />{[0, 1, 2, 3].map((q) => <rect key={q} x={l + 14 + q * rw * 0.13} y={y + u * 0.26} width={rw * 0.1} height={u * 0.42} fill="#0b0f14" stroke="#66738a" strokeWidth={0.4} />)}<circle cx={l + rw - 18} cy={y + u / 2} r={1.3} fill={i % 4 ? C.ok : C.client} /></g>; })}
              {Array.from({ length: 40 - n }, (_, i) => <rect key={i} x={l + 9} y={by(n + i + 1) + 0.6} width={rw - 18} height={u - 1.2} fill="#0b0f14" stroke="#1c232c" strokeWidth={0.5} />)}
              <SwitchBox x={x - 1} y={top + th} w={rw - 16} h={th} cols={12} glow={k === "tor" ? C.client : undefined} />
              {/* il server tirato fuori */}
              <path d={small ? `M${l + 9} ${y0 + u}L${bx - bw / 2} ${bt - bh}M${l + rw - 9} ${y0 + u}L${bx + bw / 2} ${bt - bh}` : `M${l + rw - 9} ${y0}L${bx - bw / 2} ${bt - bh}M${l + rw - 9} ${y0 + u}L${bx - bw / 2} ${bt}`} stroke="#fff" strokeWidth={1} strokeDasharray="4 5" opacity={0.45} />
              <Blade x={bx} y={bt} w={bw} h={bh} hot={k === "cable" ? "nic" : undefined} />{k === "blade" && <Glow x={bx} y={bt - bh / 2} r={bw * 0.42} color={C.server} opacity={0.25} />}
              {k === "cable" && <Cable points={[[bx + bw / 2 - 2, bt - bh * 0.82], [Math.min(w + 8, bx + bw / 2 + 40), bt - bh * 0.82]]} w={6} color="#facc15" />}
              {!small && <><Label x={bx - bw * 0.39} y={bt + 24}>dischi</Label><Label x={bx + bw * 0.05} y={bt + 24}>processori e memoria</Label><Label x={bx + bw * 0.4} y={bt + 24} color={k === "cable" ? "#fde68a" : "#c9d1d9"}>rete</Label><Label x={bx} y={bt - bh - 16} bold color="#e6edf3">un server, aperto e visto dall'alto</Label></>}
              <Label x={small ? 232 : bus + 22} y={top + (small ? 16 : 18)} anchor="start" bold color={k === "tor" ? "#9cc9ff" : "#c9d1d9"}>switch TOR</Label><Label x={small ? 232 : bus + 22} y={t - (small ? 14 : 16)} anchor="start" color={k === "up" ? "#9cc9ff" : "#8b949e"}>{small ? "agli altri switch" : "verso gli altri switch"}</Label><Label x={small ? 232 : bus + 22} y={by(4)} anchor="start" color="#8b949e">{n} server</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[`${num(r.gbps)} Gbps`, "se tutti trasmettono a 100 Gbps", C.client], [num(r.racks), "rack così per 100.000 server", C.server]]} />
      <p className="now short"><Inline text={PARTS[k][1]} /></p>
    </>
  );
}

// ---- load balancer: un indirizzo fuori, molti dentro ----------------------------------------------------------------
export const APPS = {
  web: { name: "Il sito", ip: "203.0.113.10", port: 443, hosts: [["10.0.3.11", 14], ["10.0.3.12", 3], ["10.0.3.13", 9]] },
  mail: { name: "La posta", ip: "203.0.113.20", port: 993, hosts: [["10.0.7.21", 6], ["10.0.7.22", 11]] },
};
export function choose(app, dead) {                                          // l'host più scarico fra quelli che rispondono
  const alive = APPS[app].hosts.map(([ip, load]) => ({ ip, load })).sort((a, b) => a.load - b.load);
  return alive.filter((_, i) => !(dead && i === 0))[0];
}
const GIULIA = "198.51.100.7:51514", HOT = "#b45309";
function Balancer() {
  const [app, setApp] = useState("web"), [dead, setDead] = useState(false), s = useStepper(4, { ms: 1400, from: 0 }), t = s.t, i = Math.floor(t + 1e-6), A = APPS[app], h = choose(app, dead), pub = `${A.ip}:${A.port}`, priv = `${h.ip}:${A.port}`, broken = choose(app, false).ip;
  const go = (f) => (v) => { f(v); s.restart(); };
  const told = [
    `Giulia apre ${app === "web" ? "il sito" : "la posta"}. L'unico indirizzo che conosce è quello pubblico: ${pub}.`,
    `Il load balancer legge indirizzo e porta di destinazione: ${app === "web" ? "è il sito" : "è la posta"}. ${dead ? `${broken} non risponde più ai controlli, quindi è escluso. ` : ""}Il più scarico è **${h.ip}**, e scrive lui come destinatario.`,
    `Il server risponde a Giulia, con il proprio indirizzo come mittente. Ma quell'indirizzo, fuori, non esiste.`,
    `Il load balancer rimette al suo posto quello pubblico, **${pub}**.`,
    "Giulia riceve la risposta dall'indirizzo a cui aveva scritto. Quanti server ci siano dietro, e come si chiamino, non lo sa.",
  ][i];
  const paper = t < 1 ? { from: [GIULIA], to: [pub] } : t < 2 ? { from: [GIULIA], to: [priv, HOT] } : t < 3 ? { from: [priv], to: [GIULIA] } : { from: [pub, HOT], to: [GIULIA] };
  return (
    <>
      <Toggle label="Che cosa apre Giulia" value={app} onChange={go(setApp)} options={Object.entries(APPS).map(([k, a]) => [k, a.name, a.ip])} />
      <Tick checked={dead} onChange={go(setDead)}>Il server più scarico si guasta</Tick>
      <Scene h={(w) => (w < 760 ? 480 : 366)} label={told.replace(/\*/g, "")}>
        {(w) => {
          const n = w < 760, all = Object.entries(APPS).flatMap(([k, a]) => a.hosts.map(([ip, load], q) => ({ k, ip, load, q }))), F = n ? 452 : 332, me = n ? [46, 96] : [92, F], lb = n ? [62, 246] : [w * 0.37, F], lh = n ? 84 : 150, sx = n ? w * 0.36 : w - 200, sw = n ? 150 : 176, sh = n ? 24 : 30, sy = (q) => (n ? 322 + q * 31 : 74 + q * 58), at = all.findIndex((x) => x.ip === h.ip), ew = n ? 186 : 214;
          const A0 = n ? [w - ew / 2 - 8, 62] : [ew / 2 + 6, 150], B0 = n ? [w - ew / 2 - 8, 194] : [lb[0] + 14, 98], C0 = n ? [w - ew / 2 - 8, 242] : [sx - sw / 2 - ew / 2 - 14, 98], q = [A0, B0, C0, B0, A0], f = ease(t - i), a = q[i], b = q[Math.min(4, i + 1)], p = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)], busy = Math.abs(t - 1) < 0.3 || Math.abs(t - 3) < 0.3;
          return (
            <>
              {!n && <><rect x={-10} y={F} width={w + 20} height={60} fill="#141a22" /><line x1={-10} x2={w + 10} y1={F} y2={F} stroke="#4b5665" strokeWidth={2} /></>}
              <rect x={n ? 6 : lb[0] - 92} y={n ? 128 : 12} width={n ? w - 12 : w - lb[0] + 84} height={n ? 344 : F - 12} rx={8} fill="#0b2036" opacity={0.42} stroke="#2f4a68" strokeDasharray="6 6" /><Label x={n ? w - 16 : lb[0] - 78} y={n ? 146 : 34} anchor={n ? "end" : "start"} color="#8b949e">dentro il data center</Label>
              <Cable points={n ? [[lb[0], 100], [lb[0], lb[1] - lh]] : [[me[0] + 50, F - 14], [lb[0] - 40, F - 14]]} w={n ? 5 : 7} color={C.client} />
              {all.map((x, j) => { const on = x.ip === h.ip && t >= 1; return <g key={x.ip}><Cable points={n ? [[lb[0] - 14, lb[1] - 8], [22, lb[1] + 6], [22, sy(j) - sh / 2 + 12], [sx - 60, sy(j) - sh / 2 + 12]] : [[lb[0] + 38, F - 70], [sx - 118, F - 70], [sx - 118, sy(j) - sh / 2], [sx - 90, sy(j) - sh / 2]]} w={n ? 3 : 4} color={C.cache} lit={on} opacity={on ? 1 : 0.55} /></g>; })}
              {!n && <Person x={me[0] - 58} y={F} h={84} long hair="#5a2d14" shirt="#c2517a" armR={66} />}<Desk x={me[0] + 4} y={F > 400 ? 96 : F - 28} w={n ? 66 : 104} h={n ? 9 : 28} /><Laptop x={me[0] + 4} y={n ? 96 : F - 28} w={n ? 60 : 84} color={C.client}>{(p1, q1) => <WebPage w={p1} h={q1} text={t >= 4} images={t >= 4 ? 5 : 0} />}</Laptop><Label x={me[0]} y={n ? 122 : F + 22} mono color="#c9d1d9">{n ? "198.51.100.7" : "Giulia, 198.51.100.7"}</Label>
              {busy && <Glow x={lb[0]} y={lb[1] - lh / 2} r={n ? 70 : 110} color={C.cache} />}<Rack x={lb[0]} y={lb[1]} h={lh} color={C.cache} units={n ? 5 : 9} seed={4} /><Label x={lb[0] + (n ? 2 : 0)} y={n ? lb[1] + 22 : F + 22} bold color="#fcd34d">load balancer</Label>
              {all.map((x, j) => { const y = sy(j), on = x.ip === h.ip, mine = x.k === app, off = dead && x.ip === broken; return <g key={x.ip} opacity={mine ? 1 : 0.42}>{on && t >= 1 && <Glow x={sx + (n ? 24 : 0)} y={y - sh / 2 + (n ? 12 : 0)} r={n ? 60 : 78} color={C.server} opacity={0.7} />}<Server x={sx + (n ? 24 : 0)} y={y + (n ? 12 : 0)} w={sw} h={sh} seed={j + 2} color={mine ? C.server : C.idle} blink={!off} />{off && <Cross x={sx + (n ? 24 : 0)} y={y - sh / 2 + (n ? 12 : 0)} r={11} />}
                <rect x={sx + sw / 2 + (n ? 32 : 12)} y={y - sh / 2 - 6 + (n ? 12 : 0)} width={n ? 44 : 84} height={12} rx={3} fill="#0b0f16" stroke="#3b4552" /><rect x={sx + sw / 2 + (n ? 33 : 13)} y={y - sh / 2 - 5 + (n ? 12 : 0)} width={(n ? 42 : 82) * (off ? 0 : x.load / 16)} height={10} rx={2} fill={x.load > 10 ? C.bad : x.load > 5 ? C.cache : C.ok} />{!n && <Label x={sx - sw / 2} y={y + 18} anchor="start" mono color={on && t >= 1 ? "#d6c8ff" : "#8b949e"}>{x.ip}</Label>}{!n && <Label x={sx + sw / 2 + 12} y={y + 14} anchor="start" color="#8b949e">{off ? "guasto" : `${x.load} richieste`}</Label>}</g>; })}
              {n ? <Label x={w - 12} y={312} anchor="end" color="#8b949e">carico</Label> : <Label x={sx - sw / 2} y={36} anchor="start" bold color="#d6c8ff">i server</Label>}
              <Datagram x={p[0]} y={p[1]} w={ew} {...paper} color={t < 2 ? C.client : C.server} />
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
    </>
  );
}

// ---- a turno, o a chi è più libero -----------------------------------------------------------------------------------
export const WAVE = Array.from({ length: 24 }, (_, i) => ([2, 6, 10, 13, 18, 22].includes(i) ? 8 : 1));     // secondi di lavoro di ogni richiesta
export function share(list, how, n = 4) {
  const q = Array.from({ length: n }, () => []), sum = (k) => q[k].reduce((a, i) => a + list[i], 0);
  list.forEach((_, i) => { const k = how === "turn" ? i % n : [...Array(n).keys()].reduce((a, b) => (sum(b) < sum(a) ? b : a), 0); q[k].push(i); });
  return { q, load: q.map((_, k) => sum(k)) };
}
function Wave() {
  const [how, setHow] = useState("turn"), s = useStepper(WAVE.length, { ms: 260 }), done = Math.floor(s.t + 1e-6), full = share(WAVE, how), now = share(WAVE.slice(0, done), how), where = full.q.findIndex((x) => x.includes(done)), f = ease(clamp(s.t - done)), max = Math.max(...now.load), end = done >= WAVE.length;
  return (
    <>
      <Toggle label="Come sceglie il load balancer" value={how} onChange={(v) => { setHow(v); s.restart(); }} options={[["turn", "A turno", "uno, due, tre, quattro"], ["load", "Al meno carico", "guarda chi ha meno lavoro"]]} />
      <Scene h={(w, n) => (n ? 372 : 392)} label={`${done} richieste distribuite. Code in secondi: ${now.load.join(", ")}`}>
        {(w, n) => {
          const F = n ? 334 : 350, X = (k) => w * (0.14 + k * 0.24), sw = Math.min(168, w * 0.21), u = n ? 4.9 : 5.2, bw = sw * 0.8, top = 26, y = (k, upto) => { let h = 0; for (const i of now.q[k]) { if (i === upto) break; h += WAVE[i] * u + 1.4; } return F - 32 - h; };
          const block = (x, yy, i, key) => <g key={key}><rect x={x - bw / 2} y={yy - WAVE[i] * u} width={bw} height={WAVE[i] * u} rx={1.6} fill={WAVE[i] > 1 ? C.cache : C.client} stroke="#0b0f16" strokeWidth={0.8} />{WAVE[i] > 1 && <text x={x} y={yy - (WAVE[i] * u) / 2 + 5} textAnchor="middle" fontSize={13} fontWeight={600} fill="#0b0f16">{n ? "8 s" : "export, 8 s"}</text>}</g>;
          return (
            <>
              <SwitchBox x={w / 2} y={top + 24} w={n ? 170 : 240} h={24} color={C.cache} /><Label x={w / 2 + (n ? 96 : 134)} y={top + 18} anchor="start" bold color="#fcd34d">{n ? "" : "load balancer"}</Label>
              {[0, 1, 2, 3].map((k) => <g key={k}><Cable points={[[w / 2 + (k - 1.5) * (n ? 28 : 44), top + 24], [w / 2 + (k - 1.5) * (n ? 28 : 44), top + 45 - Math.abs(k - 1.5) * 8], [X(k), top + 45 - Math.abs(k - 1.5) * 8], [X(k), top + 56]]} w={3} color={C.cache} lit={!end && where === k} /><Server x={X(k)} y={F} w={sw} h={n ? 24 : 28} seed={k + 1} /><Label x={X(k)} y={F + 20} bold color={end && now.load[k] === max ? "#fca5a5" : "#c9d1d9"}>{now.load[k]} s</Label>{now.q[k].map((i) => block(X(k), y(k, i), i, i))}</g>)}
              {!end && f > 0 && where >= 0 && block(X(where), lerp(top + 70 + WAVE[done] * u, y(where, -1), f), done, "fly")}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${num(max)} s`, "di lavoro nella coda più lunga", C.bad], [`${num(Math.min(...now.load))} s`, "in quella più corta", C.ok]]} />
    </>
  );
}

export const scenes = { capannone: () => <><Defs3 /><Hall /></>, rack: () => <><Defs3 /><OneRack /></>, bilanciatore: () => <><Defs3 /><Balancer /></>, ondata: () => <><Defs3 /><Wave /></> };
export const checks = [
  { name: "libro, p. 1: le quattro voci fanno il 100%", got: () => Object.values(COST.share).reduce((a, b) => a + b, 0), want: 1, tol: 1e-9 },
  { name: "server: 5,4 milioni al mese su 12", got: () => cost("host"), want: 5.4e6, tol: 1 },
  { name: "120 dollari al mese per host in tutto", got: () => COST.month / COST.hosts, want: 120 },
  { name: "un rack pieno: 40 host da 100 Gbps", got: () => [rack(40).gbps, rack(40).racks], want: [4000, 2500] },
  { name: "il load balancer sceglie il meno carico", got: () => [choose("web").ip, choose("mail").ip], want: ["10.0.3.12", "10.0.7.21"] },
  { name: "con il più scarico guasto passa al secondo", got: () => choose("web", true).ip, want: "10.0.3.13" },
  { name: "a turno: la coda più lunga è 41 s", got: () => Math.max(...share(WAVE, "turn").load), want: 41 },
  { name: "al meno carico: nessuna coda oltre 20 s, e lo stesso lavoro in tutto", got: () => { const a = share(WAVE, "load").load, b = share(WAVE, "turn").load, sum = (x) => x.reduce((p, q) => p + q, 0); return [Math.max(...a) <= 20, sum(a) === sum(b)]; }, want: [true, true] },
];
export const style = `
.tut .bill{margin-top:14px}.tut .now.short{min-height:54px}
@media(max-width:560px){.tut .now.short{min-height:104px}}
`;
const P1 = "6.6.1 Architetture", CH4 = "https://claude.ai/artifact/8782f6rVu1igAeG1fqMwvH";
export const lessons = [
  {
    id: "6.6.1", n: "6.6.1", part: P1, title: "Dentro un data center", subtitle: "Che cosa c'è, quanto costa, e chi parla con chi", pages: "1–2",
    open: `Quando scegli una regione da un menu, il tuo codice va a finire in un edificio. È un capannone enorme, con un cancello, delle guardie e una bolletta della luce che spaventa. Dentro ci sono decine o centinaia di migliaia di computer, e per farli lavorare come **una macchina sola** serve una rete fra le più veloci che esistano. Prima di guardare la rete, però, conviene fare il giro del palazzo: che cosa contiene, e dove vanno i soldi.`,
    blocks: [
      { type: "text", ref: "6.6", title: "A che cosa servono", body: `Google, Microsoft, Amazon, Alibaba: le grandi aziende di Internet si costruiscono i data center da sole, ognuno con decine o centinaia di migliaia di host. Li usano per tre cose:

• **dare contenuti a chi li chiede**: pagine, risultati di ricerca, posta, video;
• **fare conti enormi**, dividendoli fra molte macchine: per esempio costruire l'indice di un motore di ricerca;
• **affittarli ad altre aziende**. È il **cloud computing**, e molte aziende ormai ci fanno girare praticamente tutta la loro informatica.

In tutti e tre i casi gli host devono parlarsi fra loro, non solo con Internet. La rete interna che li collega si chiama **rete del data center**, ed è l'argomento di questa sezione.` },
      { type: "text", ref: "6.6.1", title: "Il conto", body: `Come sia fatto di preciso un data center è un segreto aziendale: è uno dei vantaggi di chi vende cloud. Qualche numero però è uscito. Nel 2009 uno da 100.000 host costava più di **12 milioni di dollari al mese**. Per sommare acquisti e bollette il conto divide il prezzo di ogni cosa per i mesi in cui la si usa.` },
      { type: "scene", id: "capannone", title: "Dove vanno dodici milioni al mese", intro: "Scegli una voce di spesa, e si accende quello che paga.", caption: "Percentuali e totale sono quelli del libro, e valgono per il 2009." },
      { type: "text", title: "La rete costa il 15 per cento, e conta di più", body: `Alla rete va un terzo di quello che va ai server. Eppure il libro la considera la chiave per **abbassare tutto il conto**. Un server che aspetta i dati costa come uno che lavora. Se la rete è abbastanza veloce da poter mettere qualunque lavoro su qualunque macchina, i server stanno fermi di meno, e per lo stesso lavoro ne bastano meno.` },
      { type: "text", title: "Dal server all'armadio", body: `A lavorare sono gli host. Il libro li chiama **blade**, lame, e dice che somigliano a scatole della pizza: processore, memoria, dischi. Sono macchine comuni, niente di speciale. Se ne impilano da 20 a 40 in un armadio, il **rack**.

In cima al rack c'è uno switch, che si chiama proprio così: **Top of Rack**, in breve **TOR**. Collega fra loro i server dell'armadio, e l'armadio al resto.` },
      { type: "scene", id: "rack", title: "Un armadio di server", intro: "Scegli che cosa guardare, poi riempi o svuota il rack." },
      { type: "text", title: "Due tipi di traffico", body: `Nella rete di un data center girano due traffici diversi.

Il primo è fra **i clienti fuori e gli host dentro**: qualcuno apre una pagina, la pagina esce. Passa dai **border router**, i router di confine, che collegano il data center a Internet. Il secondo è **fra host e host**: il server della pagina che chiede al database, alla cache, al servizio dei pagamenti. In gergo sono il traffico *nord-sud* e quello *est-ovest*. Il secondo di solito vince di molto: in quello di Facebook, già nel 2014, era [più grande di diversi ordini di grandezza](https://engineering.fb.com/2014/11/14/production-engineering/introducing-data-center-fabric-the-next-generation-facebook-data-center-network/).

Decidere come collegare i rack fra loro e con i border router è il **progetto della rete del data center**. È diventato un ramo di ricerca a sé, e le prossime pagine spiegano perché.` },
      { type: "check", id: "c-tor", q: "Il TOR di un rack si rompe. Che cosa succede ai suoi 40 server?", answer: 1, options: [
        ["Si parlano ancora fra loro, ma non con gli altri rack", "È proprio il TOR che li collega anche fra loro. Senza di lui ogni server resta con un cavo attaccato a niente."],
        ["Restano accesi, ma isolati, tutti e quaranta", "Funzionano benissimo, e non li raggiunge nessuno. Per chi progetta, un rack è una cosa sola che si può rompere tutta insieme."],
        ["Niente: il traffico passa dal rack accanto", "Servirebbe un secondo cavo da ogni server a un altro switch. Qualcuno lo mette, ma nel disegno del libro ogni server ne ha uno solo."]] },
      { type: "today", body: "I cavi sono diventati più veloci. Il libro parla di 40 e 100 Gbps fra server e TOR. Nel 2024 è stata approvata [Ethernet a 800 Gbps](https://grouper.ieee.org/groups/802/3/df/index.html), e il 9 dicembre 2026 quella [a 1,6 terabit](https://www.techrepublic.com/article/news-ieee-1-6-tbps-ethernet-standard/). È cresciuta anche la bolletta: nel 2025 i data center del mondo hanno consumato [485 TWh](https://www.iea.org/reports/key-questions-on-energy-and-ai/executive-summary), molto più di tutta l'Italia." },
      { type: "work", body: "Ogni rack ha la sua alimentazione e il suo switch, quindi quando si guasta **sparisce intero**. Su AWS uno [spread placement group](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/placement-strategies.html) mette ogni macchina in un rack diverso. In Kubernetes la stessa richiesta si scrive con `topologySpreadConstraints`. Tre repliche di un database nello stesso armadio, davanti a un guasto del rack, valgono come una." },
    ],
    recap: ["Un data center serve a dare contenuti, a fare grandi calcoli in parallelo e ad affittare macchine.", "I server sono quasi metà del costo, la rete il 15 per cento, ma è la rete che permette di usare bene i server.", "Un rack tiene da 20 a 40 server, e in cima ha uno switch, il TOR.", "Il traffico è di due tipi: fra clienti e host, e fra host e host."],
    words: [["Rete del data center", "La rete interna che collega fra loro gli host, e gli host a Internet."], ["Cloud computing", "Usare macchine di un provider al posto delle proprie."], ["Blade", "Un server basso e largo, fatto per stare in un rack."], ["Rack", "L'armadio che contiene i server, da 20 a 40."], ["Switch Top of Rack (TOR)", "Lo switch in cima al rack, a cui sono attaccati tutti i suoi server."], ["Border router", "Il router che collega il data center a Internet."], ["Nord-sud, est-ovest", "Il traffico con l'esterno, e quello fra le macchine interne."]],
  },
  {
    id: "6.6.1b", n: "6.6.1", part: P1, title: "Il load balancer", subtitle: "Un indirizzo fuori, molti server dentro", pages: "2–3",
    open: `Un'applicazione ha **un** indirizzo pubblico. Dietro, per reggere il traffico, ci sono decine o centinaia di server che sanno fare la stessa cosa. Qualcuno deve stare sulla porta e decidere, per ogni richiesta, a chi tocca. È il **load balancer**, e quasi di sicuro ne usi già uno. Qui guardiamo che cosa legge, che cosa riscrive, e perché distribuire a turno non basta.`,
    blocks: [
      { type: "text", ref: "6.6.1+1", title: "Chi sta sulla porta", body: `In un data center cloud girano insieme molte applicazioni: ricerca, posta, video. Ognuna ha un **indirizzo IP pubblico**, a cui i clienti scrivono e da cui ricevono le risposte. Dentro, la richiesta arriva per prima cosa a un load balancer, che la passa a uno degli host di quell'applicazione. L'host, se serve, chiede aiuto ad altri host. I data center grandi hanno parecchi load balancer, ognuno dedicato a un gruppo di applicazioni.

Per decidere guarda l'**indirizzo IP e la porta di destinazione**. La porta sta nell'header di trasporto, il livello 4, e per questo lo chiamano anche **switch di livello 4**.` },
      { type: "scene", id: "bilanciatore", title: "Una richiesta, dalla porta al server e ritorno", intro: "In arancione, sulla busta, la riga che il load balancer ha appena riscritto." },
      { type: "text", title: "Come un NAT, e protegge allo stesso modo", body: `Mettere l'indirizzo interno al posto di quello pubblico, e fare il contrario al ritorno, è quello che fa un [NAT](${CH4}). C'è un vantaggio in più: i clienti **non parlano mai direttamente con gli host**. Da fuori non si vede quanti sono, che indirizzi hanno, com'è fatta la rete. E quello che non si vede è più difficile da attaccare.` },
      { type: "text", title: "Perché non basta fare a turno", body: `La cosa più semplice sarebbe distribuire a turno: una richiesta al primo, una al secondo, una al terzo. Andrebbe bene se costassero tutte uguali. Il libro dice un'altra cosa: il load balancer sceglie in base **al carico che gli host hanno in quel momento**. Ecco che differenza fa.` },
      { type: "scene", id: "ondata", title: "Ventiquattro richieste per quattro server", intro: "Quasi tutte durano un secondo, ma sei sono pesanti: qualcuno esporta un anno di fatture.", caption: "Le due modalità ricevono le stesse richieste, nello stesso ordine." },
      { type: "check", id: "c-l4", q: "Vuoi che le richieste a /api vadano ad alcuni server e quelle a /video ad altri. Ti basta un load balancer di livello 4?", answer: 2, options: [
        ["Sì, se le due parti usano la stessa porta", "Con la stessa porta e lo stesso indirizzo, per lui le due richieste sono identiche."],
        ["Sì, legge il percorso nell'header", "Il percorso non sta negli header di rete e trasporto. È dentro la richiesta HTTP, cioè nei dati."],
        ["No, perché il percorso sta dentro la richiesta HTTP", "A livello 4 si vedono solo indirizzi e porte. Per leggere `/api` bisogna aprire la richiesta: ci vuole un load balancer di livello 7."]] },
      { type: "today", body: "Riscrivere anche le risposte è faticoso, perché di solito sono molto più grandi delle richieste. Molti load balancer di livello 4 se lo risparmiano: il server risponde **direttamente** al cliente, usando come mittente l'indirizzo pubblico. Si chiama *direct server return*, e Google Cloud [funziona così](https://docs.cloud.google.com/load-balancing/docs/passthrough-network-load-balancer)." },
      { type: "work", body: "Quello che configuri più spesso, l'*Application Load Balancer* di AWS o Nginx, lavora più in alto: apre la richiesta HTTP e sceglie in base al percorso. È un proxy, con una connessione TCP verso il cliente e un'altra verso il tuo server. Per questo nei log del backend compare **il suo** indirizzo. Quello del cliente lo trovi nell'header `X-Forwarded-For`." },
    ],
    recap: ["Ogni applicazione ha un indirizzo pubblico, e un load balancer che smista le richieste fra i suoi host.", "A livello 4 si decide con indirizzo e porta di destinazione, senza aprire la richiesta.", "Riscrive gli indirizzi come un NAT, e così nasconde la rete interna.", "Scegliere in base al carico evita che le richieste pesanti finiscano tutte sullo stesso server."],
    words: [["Load balancer", "La macchina che riceve le richieste per un'applicazione e le divide fra i suoi host."], ["Switch di livello 4", "Un altro nome del load balancer che decide guardando indirizzo IP e porta."], ["Livello 7", "Il livello dell'applicazione: un load balancer di livello 7 legge anche la richiesta HTTP."], ["Direct server return", "Il server risponde direttamente al cliente, senza ripassare dal load balancer."]],
  },
];
