// Sezione 6.7: i passi da 14 a 24 sulla carta, e come si riempiono le tabelle di inoltro
import { useState } from "react";
import { C, Inline, Story, Tick, Toggle, clamp, ease, lerp, num } from "base";
import { Flow, Glow, Label, Letter, Pin, Router, Scene, along } from "kit";
import { Cross, Defs3, Land, mono, spot } from "./draw.jsx";
import { BOB, DNS, GW, NET, SITE, WEB, inside } from "./addr.js";
import { MSG, Parcel, TONE, Walk } from "./walk.jsx";
import { Coast, DnsBox, RouteCard, SchoolBox, TABLES, WebBox, route, stage, trip, wire } from "./coast.jsx";
import { MAPS } from "./maps.js";

// ---- figura 6.32: chi c'è nella storia ------------------------------------------------------------------------------------
export const LEGS = {
  dhcp: { steps: "1–7", name: "Un indirizzo", kind: "dns", stops: ["bob", "gate"], tone: TONE.dhcp, told: "Bob ottiene un indirizzo dal server **DHCP**, che sta dentro il router della scuola. Non si esce dall'edificio." },
  arp: { steps: "8–13", name: "Il vicino", kind: "dns", stops: ["bob", "gate"], tone: TONE.arp, told: "Il portatile vuole fare una domanda al **DNS**, e scopre che gli manca il MAC del router. Lo chiede con **ARP**." },
  dns: { steps: "14–17", name: "Un nome", kind: "dns", stops: ["bob", "server"], tone: TONE.dns, told: "La domanda attraversa la rete di Comcast fino al **server DNS**, e torna con l'indirizzo di www.google.com." },
  web: { steps: "18–24", name: "La pagina", kind: "web", stops: ["bob", "server"], tone: TONE.http, told: "Si apre una connessione **TCP** con il server di Google, attraverso tre reti. Poi passano la richiesta **HTTP** e la pagina." },
};
function Cast() {
  const [leg, setLeg] = useState("dhcp"), l = LEGS[leg], far = leg === "web";
  return (
    <>
      <Toggle label="Che cosa succede ai passi" value={leg} options={Object.entries(LEGS).map(([k, x]) => [k, x.steps, x.name])} onChange={setLeg} />
      <Scene h={(w) => stage(w, "costa", far ? "web" : "dns").H} label="La scuola di Bob, la rete di Comcast con il server DNS, la rete di Google con il server web">
        {(w) => {
          const g = stage(w, "costa", far ? "web" : "dns"), path = trip(g, l.kind).cut(...l.stops), local = leg === "dhcp" || leg === "arp";
          return (
            <>
              <Coast g={g} w={w} show={{ dns: true, web: true }} />
              <SchoolBox g={g} mode={leg === "dhcp" ? "cerca" : leg === "web" ? "page" : "browser"} t={0} hot={l.tone} />{g.at.dns && <DnsBox g={g} hot={leg === "dns" ? l.tone : undefined} />}{g.at.web && <WebBox g={g} born hot={far ? l.tone : undefined} />}
              {wire(path, l.tone, 3)}<Flow points={path} n={local ? 2 : 5} s={local ? 2.4 : 6} color="#fff" r={3} />
            </>
          );
        }}
      </Scene>
      <p className="now short"><Inline text={l.told} /></p>
    </>
  );
}

// ---- i passi sulla carta ------------------------------------------------------------------------------------------------------
const MID = (x) => `00:00:5E:00:53:0${x}`, names = (a, b) => ({ [a[0]]: a[1], [b[0]]: b[1] });
export const LOOK = [
  { msg: "dnsAsk", at: "gate", open: "eth ip seg app", cap: "La domanda che sta per partire", told: "La domanda DNS è arrivata al router della scuola. Finora ci siamo mossi dentro un edificio. Da qui comincia la strada vera." },
  { msg: "dnsAsk", leg: ["gate", "hartford"], card: ["amherst", DNS], eth: [MID("B"), MID("A")], who: names([MID("B"), "il primo router di Comcast"], [MID("A"), "la scuola, lato Internet"]), link: "trama del collegamento", open: "eth ip", fresh: "eth", cap: "Il router della scuola", told: "Il router apre la trama e legge l'IP di destinazione. Nella sua **tabella di inoltro** la riga giusta porta al primo router di Comcast. Mette lo stesso datagramma in **una trama nuova**, adatta a quel collegamento, e lo spedisce." },
  { msg: "dnsAsk", leg: ["hartford", "mezzo"], card: ["hartford", DNS], eth: [MID("D"), MID("C")], who: names([MID("D"), "il server DNS"], [MID("C"), "il router di Hartford"]), link: "trama del collegamento", open: "eth ip", fresh: "eth", cap: "Il router di Comcast", told: "Il router di Comcast fa la stessa cosa. La sua tabella l'hanno riempita i protocolli di routing: **OSPF**, IS-IS o RIP per le strade dentro Comcast, **BGP** per quelle verso le altre reti." },
  { msg: "dnsSay", leg: ["mezzo", "server"], at: "server", eth: [MID("C"), MID("D")], who: names([MID("C"), "il router di Hartford"], [MID("D"), "il server DNS"]), link: "trama del collegamento", open: "eth ip seg app", fresh: "eth ip seg app", cap: "Il server DNS scrive", told: "Il server DNS apre tutto e cerca `www.google.com`. Il **record** è già lì, in cache. L'originale sta sul server **autoritativo** di google.com. Prepara la **risposta DNS**: `64.233.169.105`." },
  { msg: "dnsSay", leg: ["server", "bob"], open: "eth ip seg app", cap: "Il portatile legge", told: "La risposta rifà la strada al contrario: Comcast, il router della scuola, lo switch. Il portatile copia l'indirizzo sul taccuino. Dopo diciassette passi, sa a chi scrivere." },
];
export const PAGE = [
  { cap: "Sul cavo", empty: "Niente. Per parlare con il server manca ancora una connessione.", told: "Il taccuino è quasi pieno: manca solo l'ultima riga. Fra Bob e il server ci sono tre reti, e sulla nostra carta quattro router." },
  { msg: "syn", leg: ["bob", "gate"], open: "eth ip seg", fresh: "eth ip seg", cap: "Il portatile scrive", told: "Ora il portatile può creare il socket, e TCP comincia con il **three-way handshake**. Prepara un segmento **SYN** per la porta 80, quella di HTTP. Datagramma per il server, trama per il gateway." },
  { msg: "syn", leg: ["gate", "server"], card: ["*", WEB], eth: [MID("F"), MID("E")], who: names([MID("F"), "il router dopo"], [MID("E"), "il router di prima"]), link: "una trama per tratto", open: "eth ip", fresh: "eth", cap: "Ogni router", told: "I router della scuola, di Comcast e di Google se lo passano, ognuno con la propria tabella. Il passaggio da Comcast a Google l'ha deciso **BGP**." },
  { msg: "synack", at: "server", born: true, eth: [MID("E"), MID("F")], who: names([MID("E"), "il router di Google"], [MID("F"), SITE]), link: "trama del collegamento", open: "eth ip seg", fresh: "eth ip seg", cap: "Il server di Google scrive", told: "Sulla porta 80 c'è il **socket di benvenuto**, che riceve chi arriva per la prima volta. Per Bob ne nasce uno nuovo, tutto suo. Il server risponde con un **SYNACK**." },
  { msg: "synack", leg: ["server", "bob"], card: ["*", BOB.ip], born: true, open: "eth ip seg", cap: "Il portatile legge", told: "Il SYNACK attraversa le tre reti al contrario. Il sistema operativo guarda la porta e lo dà al socket del passo 18, che da adesso è **connesso**." },
  { msg: "get", leg: ["bob", "server"], card: ["*", WEB], born: true, open: "eth ip seg app", fresh: "eth ip seg app", cap: "Il portatile scrive", told: "Finalmente parla il browser. Scrive nel socket una richiesta **GET** con l'URL, e la GET diventa il contenuto di un segmento TCP. Stessa strada del SYN. All'arrivo, però, l'aspetta **il socket nuovo**, quello di Bob." },
  { msg: "page", at: "server", born: true, eth: [MID("E"), MID("F")], who: names([MID("E"), "il router di Google"], [MID("F"), SITE]), link: "trama del collegamento", open: "eth ip seg app", fresh: "eth ip seg app", cap: "Il server di Google scrive", told: "Il server web legge la GET dal socket e prepara una **risposta HTTP**. La pagina va nel corpo della risposta, e la risposta nello stesso socket." },
  { msg: "page", leg: ["server", "bob"], card: ["*", BOB.ip], born: true, page: true, open: "eth ip seg app", cap: "Il portatile legge", told: "La risposta arriva a Bob. Il browser la legge dal socket, tira fuori l'HTML dal corpo e finalmente, dopo ventiquattro passi, **mostra la pagina**." },
];
const ROUTERS = ["amherst", "hartford", "philadelphia", "ashburn"];
function Trip({ t, i, st, view, kind }) {
  return (
    <Scene h={(w) => stage(w, view, kind).H} label={st.told.replace(/[*`]/g, "")}>
      {(w) => {
        const g = stage(w, view, kind), f = i ? clamp(t - i + 1) : 0, line = trip(g, kind, st.msg === "get" || st.msg === "page" ? 1 : 0), m = MSG[st.msg], tone = m ? TONE[m.tone] : C.client, [a, b] = st.leg || [st.at || "bob", st.at || "bob"], q = lerp(line.at(a), line.at(b), ease(f)), p = along(line.pts, q), size = g.small ? 28 : 36, still = !st.leg || (st.at && f >= 1);
        // quale router sta guardando il pacchetto: l'ultimo raggiunto, nel verso in cui si va
        const back = line.at(a) > line.at(b), passed = ROUTERS.filter((id) => line.at(id === "philadelphia" || id === "ashburn" ? (kind === "web" ? id : "hartford") : id) !== undefined && (back ? q <= line.at(id) + 0.02 : q >= line.at(id) - 0.02)), here = st.card?.[0] === "*" ? (back ? passed[0] : passed[passed.length - 1]) : st.card?.[0], inHost = st.at === "server" && (!st.leg || f > 0.9);
        const card = g.view === "nord" ? (g.small ? [w - 158, g.Hm - 84, 152] : [486 * g.r, 268, 262]) : g.small ? [w - 148, g.Hm * 0.42, 142] : [262 * g.r, 262, 212];
        return (
          <>
            <Coast g={g} w={w} show={{ dns: kind === "dns", web: kind === "web" }} />
            <SchoolBox g={g} t={t} mode={st.page && f >= 1 ? "page" : "browser"} hot={(st.leg?.includes("bob") && (b === "bob" ? f > 0.9 : f < 0.2)) || !i ? tone : undefined} />
            {kind === "dns" ? <DnsBox g={g} hot={inHost ? tone : undefined} card={st.msg === "dnsSay"} /> : <WebBox g={g} born={st.born && (st.msg !== "synack" || !st.at || f > 0.4)} hot={inHost ? tone : undefined} glow={st.msg === "synack" && st.at ? (f > 0.4 ? 1 : 0) : (st.msg === "get" && f > 0.92) || (st.msg === "page" && st.at) ? 1 : undefined} />}
            {st.leg && wire(line.cut(a, b), tone, 3)}
            {here && f < (st.card[0] === "*" ? 0.97 : 2) && <RouteCard x={card[0]} y={card[1]} w={card[2]} id={here} ip={st.card[1]} small={g.small} />}
            {m && (still ? <Parcel x={p[0]} y={p[1] - (g.small ? 12 : 16)} s={size} color={tone} lid={st.at ? (st.leg ? 1 : 1 - f) : 0} letter={st.at ? (st.leg ? 1 : 1 - f) : null} /> : <Parcel x={p[0] - (b === "bob" && f >= 1 && !g.small ? 54 : 0)} y={p[1] - (b === "bob" && f >= 1 ? (g.small ? 34 : 10) : 0)} s={size} color={tone} lid={b === "bob" && f >= 1 ? 1 : 0} letter={b === "bob" && f >= 1 ? 1 : null} />)}
          </>
        );
      }}
    </Scene>
  );
}

// ---- chi scrive le tabelle: OSPF dentro una rete, BGP fra una rete e l'altra ------------------------------------------------------
export const LINKS = [["boston", "hartford"], ["hartford", "newyork"], ["newyork", "philadelphia"], ["hartford", "albany"], ["albany", "pittsburgh"], ["pittsburgh", "philadelphia"]];
const M = MAPS.costa, TOWN = { boston: "Boston", hartford: "Hartford", newyork: "New York", philadelphia: "Filadelfia", albany: "Albany", pittsburgh: "Pittsburgh" }, NODES = Object.keys(TOWN);
export const costOf = ([a, b]) => { const [x, y] = M.lonlat[a], [u, v] = M.lonlat[b], r = Math.PI / 180, h = Math.sin(((v - y) * r) / 2) ** 2 + Math.cos(y * r) * Math.cos(v * r) * Math.sin(((u - x) * r) / 2) ** 2; return Math.round((2 * 6371 * Math.asin(Math.sqrt(h))) / 10); };
// Dijkstra, come fa ogni router OSPF sulla stessa cartina. Costo di un cavo: un punto ogni 10 km
export function shortest(from, to, cut) {
  const dist = { [from]: 0 }, prev = {}, open = new Set(NODES), use = LINKS.filter((l) => l.join() !== cut);
  while (open.size) { const u = [...open].sort((a, b) => (dist[a] ?? 1e9) - (dist[b] ?? 1e9))[0]; open.delete(u); if (dist[u] === undefined) break; for (const l of use) { if (!l.includes(u)) continue; const v = l[0] === u ? l[1] : l[0], d = dist[u] + costOf(l); if (d < (dist[v] ?? 1e9)) { dist[v] = d; prev[v] = u; } } }
  const path = [to]; while (path[0] !== from && prev[path[0]]) path.unshift(prev[path[0]]);
  return { cost: dist[to], path };
}
const CUT = "newyork,philadelphia", PRICE = { "albany,pittsburgh": [-4, -9, "end"], "pittsburgh,philadelphia": [2, 19, "middle"], "boston,hartford": [-3, -9, "end"], "hartford,newyork": [-11, 1, "end"], "newyork,philadelphia": [-11, -2, "end"] };
function Tables() {
  const [cut, setCut] = useState(false), way = shortest("hartford", "philadelphia", cut ? CUT : null), next = TOWN[way.path[1]];
  const told = [
    "Il router di Hartford si è appena acceso. Conosce solo i cavi che ha attaccati. Arriva un pacchetto per `64.233.169.105`: **non sa dove mandarlo**.",
    "Primo aiuto: **OSPF**, dentro la rete di Comcast. Ogni router racconta a tutti gli altri quali cavi ha e quanto costa usarli. Alla fine hanno tutti la stessa cartina, e ognuno si calcola le strade più corte.",
    "Secondo aiuto: **BGP**, fra una rete e l'altra. Google annuncia a Comcast: «gli indirizzi `64.233.160.0/19` stanno da me». Non dice com'è fatta dentro. Dice solo: **di qui si passa**.",
    "Il router di Filadelfia, che ha ricevuto l'annuncio, lo passa ai colleghi: «per quegli indirizzi, uscite da me».",
    `Hartford mette insieme le due cose. BGP gli ha detto **da quale uscita** lasciare la rete. OSPF gli dice **come arrivarci**: passando da ${next}. La riga è scritta.`,
  ];
  return (
    <>
      <Tick checked={cut} onChange={setCut}>Il cavo fra New York e Filadelfia è rotto</Tick>
      <Story frames={told} ms={1700}>
        {(t, i) => (
          <Scene h={(w) => (w < 560 ? 334 : 372)} label={told[i].replace(/[*`]/g, "")}>
            {(w, _, H) => {
              const small = w < 560, r = small ? Math.min(w / 348, 1.15) : w / 878, k = (small ? 0.92 : 1.72) * r, x0 = small ? 316 : 300, y0 = small ? 58 : 60, box = { x: -x0 * k, y: -y0 * k, w: M.w * k }, P = (id) => spot(M, id, box), f = i ? clamp(t - i + 1) : 0, on = (l) => !(cut && l.join() === CUT), col = "#8fa3ba";
              const full = i > 4 || (i === 4 && f > 0.5), pts = way.path.map(P), ash = P("ashburn"), phi = P("philadelphia"), msg = (a, b, g, c, key) => { const q = along([a, b], g); return <Letter key={key} x={q[0]} y={q[1]} w={small ? 18 : 24} color={c} />; };
              const rows = [...(i > 1 || (i === 1 && f > 0.8) ? [["Filadelfia", next]] : []), ...(full ? [[NET.google, next]] : [])], tw = small ? w - 16 : 300, tx = small ? 8 : w - tw - 14, ty = small ? H - 92 : 226;
              const size = small ? 26 : Math.round(42 * Math.min(1, r * 1.05)), side = small ? 11 : size * 0.62, tag = { boston: [0, small ? -16 : -size * 0.6, "middle"], hartford: [side, small ? 14 : 8, "start"], newyork: [side, 12, "start"], philadelphia: [side, small ? 12 : 16, "start"], albany: [-side, 4, "end"], pittsburgh: [0, small ? 20 : size * 0.86, "middle"] };
              return (
                <>
                  <rect width={w} height={H} fill="url(#k-sea)" /><Land map={M} x={box.x} y={box.y} w={box.w} />
                  <path d={LINKS.map(([a, b]) => `M${P(a).join(" ")}L${P(b).join(" ")}`).join("")} stroke={C.cache} strokeOpacity={0.18} strokeWidth={small ? 26 : 46} strokeLinecap="round" fill="none" />
                  <Glow x={ash[0]} y={ash[1]} r={small ? 26 : 48} color={C.server} />
                  {LINKS.map((l) => { const a = P(l[0]), b = P(l[1]), hot = full && way.path.some((x, j) => j && l.includes(x) && l.includes(way.path[j - 1])); return <g key={l}>{on(l) ? wire([a, b], hot ? C.ok : i >= 1 ? col : "#59636f", hot ? 4.4 : 3) : <><path d={`M${a.join(" ")}L${b.join(" ")}`} stroke={C.bad} strokeWidth={2.4} strokeDasharray="3 7" /><Cross x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2} r={7} /></>}{i >= 1 && on(l) && (() => { const [dx, dy, side] = PRICE[l.join()] || (small ? [-8, 14, "end"] : [6, -8, "start"]); return <Label x={(a[0] + b[0]) / 2 + dx} y={(a[1] + b[1]) / 2 + dy} color="#fde68a" anchor={side}>{costOf(l)}</Label>; })()}</g>; })}
                  {wire([phi, ash], C.server, 3)}
                  {NODES.map((id) => { const p = P(id), h = size; return <g key={id}>{id === "hartford" && <Glow x={p[0]} y={p[1]} r={small ? 26 : 44} color={full ? C.ok : C.cache} />}{small ? <Pin p={p} color={id === "hartford" ? "#fff" : "#fcd34d"} r={5} /> : <Router x={p[0]} y={p[1] + h * 0.45} h={h} seed={id.length} />}<Label x={p[0] + tag[id][0]} y={p[1] + tag[id][1]} anchor={tag[id][2]} color="#e6edf3" bold={id === "hartford"}>{TOWN[id]}</Label></g>; })}
                  {small ? <Pin p={ash} color={C.server} r={5} /> : <Router x={ash[0]} y={ash[1] + size * 0.45} h={size} seed={9} />}<Label x={ash[0] - side} y={ash[1] + (small ? 5 : 10)} anchor="end" color="#c4b5fd" bold>Google</Label>
                  {i === 1 && f < 1 && NODES.flatMap((id) => LINKS.filter((l) => on(l) && l.includes(id)).map((l) => msg(P(id), P(l[0] === id ? l[1] : l[0]), ease(f), C.client, id + l)))}
                  {i === 2 && msg(ash, phi, ease(f), C.server, "bgp")}
                  {i === 3 && NODES.filter((id) => id !== "philadelphia").map((id) => { const q = along(shortest("philadelphia", id, cut ? CUT : null).path.map(P), ease(f)); return <Letter key={id} x={q[0]} y={q[1]} w={small ? 18 : 24} color={C.server} />; })}
                  <rect x={tx} y={ty} width={tw} height={small ? 84 : 96} rx={6} fill="#1b2431" stroke={full ? C.ok : C.cache} strokeWidth={1.6} /><rect x={tx} y={ty} width={tw} height={24} rx={6} fill={full ? C.ok : C.cache} /><text x={tx + 11} y={ty + 17} fontSize={14} fontWeight={700} fill="#0b0f16">la tabella di Hartford</text>
                  {rows.length ? rows.map(([a, b], j) => <g key={a}><text x={tx + 11} y={ty + 46 + j * 23} fontSize={14} fill="#fff" fontWeight={j ? 700 : 400} style={j ? mono : undefined}>{j ? a : `il router di ${a}`}</text><text x={tx + tw - 11} y={ty + 46 + j * 23} textAnchor="end" fontSize={14} fill="#fff" fontWeight={j ? 700 : 400}>→ {b}</text></g>) : <text x={tx + 11} y={ty + 47} fontSize={14} fill="#8b949e">solo i cavi che ha attaccati</text>}
                </>
              );
            }}
          </Scene>
        )}
      </Story>
    </>
  );
}

export const cast = () => <><Defs3 /><Cast /></>;
export const scenes = {
  "passi-rotta": () => <><Defs3 /><Walk first={14} steps={LOOK} ms={2300}>{(t, i, st) => <Trip t={t} i={i} st={st} view="nord" kind="dns" />}</Walk></>,
  tabelle: () => <><Defs3 /><Tables /></>,
  "passi-web": () => <><Defs3 /><Walk first={18} steps={PAGE} ms={2700}>{(t, i, st) => <Trip t={t} i={i} st={st} view="costa" kind="web" />}</Walk></>,
};
export const checks = [
  { name: "quattro passi nella 6.7.3 e sette nella 6.7.4: in tutto ventiquattro", got: () => [LOOK.length - 1, PAGE.length - 1, 7 + 6 + LOOK.length - 1 + PAGE.length - 1], want: [4, 7, 24] },
  { name: "verso il DNS: la scuola dà a Comcast, Hartford a Boston", got: () => ["amherst", "hartford"].map((x) => route(x, DNS).to), want: ["Comcast", "Boston"] },
  { name: "verso Google: Comcast, New York, Google, sud", got: () => ROUTERS.map((x) => route(x, WEB).to), want: ["Comcast", "New York", "Google", "sud"] },
  { name: "il ritorno verso Bob", got: () => ["ashburn", "philadelphia", "hartford", "amherst"].map((x) => route(x, BOB.ip).to), want: ["Comcast", "New York", "Amherst", "l'aula"] },
  { name: "OSPF: da Hartford a Filadelfia si passa da New York", got: () => shortest("hartford", "philadelphia").path, want: ["hartford", "newyork", "philadelphia"] },
  { name: "OSPF con il cavo rotto: si passa da Albany e Pittsburgh", got: () => shortest("hartford", "philadelphia", CUT).path, want: ["hartford", "albany", "pittsburgh", "philadelphia"] },
];
export const style = "";
const P7 = "6.7 Una giornata sul Web", CH3 = "https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH", OUT = "https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/";
export const lessons = [
  {
    id: "6.7.3", n: "6.7.3", part: P7, title: "La strada fino al server DNS", subtitle: "Un router dopo l'altro, e chi ha scritto le loro tabelle", pages: "11–12",
    open: `La domanda di Bob lascia la scuola. Da qui in poi il portatile non può più farci niente: ha scritto un indirizzo sulla busta, e si fida. Ogni router che la riceve fa una cosa sola, guarda **la propria tabella** e la passa al vicino giusto. Funziona, e viene da chiedersi: quelle tabelle chi le ha scritte?`,
    blocks: [
      { type: "text", ref: "6.7.3", title: "Un'occhiata alla tabella, e via", body: `Il primo salto va dal router della scuola al router di Comcast più vicino. Il collegamento fra i due può essere di qualunque tipo: rame, fibra, un ponte radio. La trama sarà quella adatta a **quel** collegamento. Il datagramma dentro, invece, è sempre lo stesso che ha scritto il portatile.` },
      { type: "scene", id: "passi-rotta", title: "Passi da 14 a 17", caption: "Le tabelle sono un esempio nostro, fatto con gli indirizzi del libro." },
      { type: "text", title: "In quattro righe", body: `| Passo | Chi | Che cosa fa |
| 14 | router della scuola | cerca l'IP nella tabella di inoltro, e passa il datagramma a Comcast in una trama nuova |
| 15 | router di Comcast | fa lo stesso, con la propria tabella |
| 16 | server DNS | trova il record in cache, e scrive la risposta DNS |
| 17 | portatile | copia l'indirizzo di www.google.com |` },
      { type: "text", title: "Chi scrive le tabelle", body: `Nessuno le scrive a mano, almeno in una rete grande. Le riempiono i **protocolli di routing**, che il libro spiega nel capitolo 5. Non l'hai scelto, ma l'idea basta a capire questi passi. Sono due lavori diversi.

• **Dentro una rete**, che ha un proprietario solo: RIP, **OSPF** o IS-IS. I router si scambiano informazioni e trovano le strade più corte.
• **Fra una rete e l'altra**, con proprietari diversi: **BGP**. Ogni rete annuncia alle vicine quali indirizzi si raggiungono attraverso di lei.` },
      { type: "scene", id: "tabelle", title: "Una riga in più nella tabella", intro: "Segui il router di Hartford. Poi rompi un cavo, e guarda che cosa cambia nella sua tabella.", caption: "I numeri gialli sono il costo di ogni cavo: qui un punto ogni dieci chilometri. In una rete vera li sceglie chi la gestisce." },
      { type: "check", id: "c-bgp", q: "Google sposta il server 64.233.169.105 in un altro edificio, sempre dentro la propria rete. Che cosa cambia nelle tabelle di Comcast?", answer: 2, options: [
        ["La riga di quel server, in ogni router", "Una riga per ogni server non c'è. C'è una riga sola per tutto il blocco 64.233.160.0/19."],
        ["Tutte: OSPF deve ricalcolare le strade", "OSPF si occupa delle strade dentro Comcast, e lì non è cambiato niente."],
        ["Niente", "L'annuncio BGP dice solo che quel blocco si raggiunge da Google. Come arrivarci, una volta entrati, è un affare di Google."]] },
      { type: "work", body: `Se un sito è giù, il server non è l'unico sospettato. Il 4 ottobre 2021 Facebook, Instagram e WhatsApp sparirono per circa sei ore. I loro server DNS [erano accesi](${OUT}), ma avevano ritirato i propri annunci BGP: nessun router sapeva più come raggiungerli. Senza la risposta del DNS il passo 17 non arriva, e tutto il resto non comincia nemmeno.` },
    ],
    recap: ["Ogni router apre la trama, legge l'IP, consulta la tabella e mette il datagramma in una trama nuova.", "OSPF trova le strade dentro una rete, BGP dice da quale rete passare per arrivare a un blocco di indirizzi.", "Il server DNS del provider ha la risposta in cache. L'originale sta sul server autoritativo."],
    words: [["OSPF", "Un protocollo di routing interno: i router condividono la cartina della rete e calcolano le strade più corte."], ["BGP", "Il protocollo con cui le reti si annunciano a vicenda quali indirizzi si raggiungono da loro."], ["Record DNS", "Una riga del DNS. Quella di tipo A lega un nome a un indirizzo IPv4."], ["Server autoritativo", "Il server DNS che ha i dati originali di un dominio."]],
  },
  {
    id: "6.7.4", n: "6.7.4", part: P7, title: "Una stretta di mano, e la pagina", subtitle: "TCP e HTTP, finalmente", pages: "12–13",
    open: `Il portatile ha un indirizzo, un'uscita, e sa dove andare. Mancano le due cose per cui è cominciato tutto: **aprire una connessione** con il server, e **chiedere la pagina**. La strada fra Bob e Google da qui in poi è sempre la stessa. Verrà percorsa quattro volte: due all'andata e due al ritorno.`,
    blocks: [
      { type: "text", ref: "6.7.4", title: "Prima la connessione", body: `HTTP viaggia dentro TCP, e TCP prima di trasportare qualcosa vuole una connessione aperta. L'hai vista nascere nel [capitolo 3](${CH3}): **SYN**, **SYNACK**, ACK. Qui il terzo segmento non ha un passo tutto suo, perché può partire insieme alla richiesta.` },
      { type: "scene", id: "passi-web", title: "Passi da 18 a 24", caption: "Il server è in South Carolina, dove Google ha davvero un data center. È una scelta nostra, per avere una strada da seguire. Quella vera dipende dal momento." },
      { type: "text", title: "In sette righe", body: `| Passo | Chi | Che cosa fa |
| 18 | portatile | crea il socket TCP, e spedisce un SYN alla porta 80 |
| 19 | router | se lo passano fino a Google. Fra una rete e l'altra la strada la decide BGP |
| 20 | server web | crea un socket per Bob, e risponde con un SYNACK |
| 21 | portatile | riceve il SYNACK: il socket è connesso |
| 22 | browser | scrive la GET nel socket |
| 23 | server web | prepara la risposta HTTP, con la pagina nel corpo |
| 24 | browser | legge la risposta, e mostra la pagina |` },
      { type: "text", title: "Due porte uguali, due socket diversi", body: `Al passo 20 succede una cosa facile da perdere. Il **socket di benvenuto** resta lì, sulla porta 80, ad aspettare altri. La conversazione con Bob passa a un socket nuovo.

Anche quello nuovo usa la porta 80. A distinguerlo sono i **quattro numeri** della connessione: indirizzo e porta di Bob, indirizzo e porta del server. È così che un server parla con migliaia di persone attraverso una porta sola.` },
      { type: "check", id: "c-socket", q: "Anche Ada apre la stessa pagina, nello stesso momento. Quanti socket ha il server per la porta 80, contando solo loro due?", answer: 1, options: [
        ["Uno: la porta è una sola", "La porta è una, le conversazioni sono due. Con un socket solo le due richieste si mescolerebbero."],
        ["Tre: quello di benvenuto, uno per Bob, uno per Ada", "Quello di benvenuto accoglie, gli altri due conversano. Si distinguono dall'indirizzo e dalla porta di chi chiama."],
        ["Due: uno per Bob e uno per Ada", "Manca quello di benvenuto. Senza, il prossimo che arriva troverebbe chiuso."]] },
    ],
    recap: ["Prima il three-way handshake, poi la GET. La richiesta HTTP è il contenuto di un segmento TCP.", "Il socket di benvenuto accoglie, e per ogni client ne nasce uno dedicato.", "La pagina arriva nel corpo della risposta HTTP, e solo allora il browser la mostra."],
    words: [["Three-way handshake", "I tre segmenti che aprono una connessione TCP: SYN, SYNACK, ACK."], ["Socket di benvenuto", "Il socket del server che riceve le richieste di connessione."], ["GET", "Il metodo HTTP con cui si chiede una risorsa."]],
  },
];
