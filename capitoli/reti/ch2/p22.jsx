// Sezione 2.2, p. 14-35 del PDF
import { useState } from "react";
import { Anatomy, C, Hint, Inline, Slider, Stats, Stepper, Story, Tick, Toggle, Trace, Track, clamp, lerp, num, useStepper, useWidth } from "base";
import { Building, Cable, Database, Drawers, FileCard, Flow, Glow, Label, Laptop, Letter, MapView, Phone, Photo, Pin, Rack, Router, Scene, Timeline, WebPage, along } from "kit";
import { MAPS } from "./maps.js";

const P2 = "2.2 Il Web e HTTP", SITE = "www.trattoria.example";
const time = (ms) => (ms >= 1000 ? `${num(ms / 1000, 1)} s` : `${num(ms)} ms`);

// ---- models -----------------------------------------------------------------------
export const RTT = 103;                                                     // ms, Milano - N. Virginia, misurato fra le regioni AWS
export const lightRtt = (km) => (2 * km) / 200;                             // ms: nella fibra la luce fa 200 km al millisecondo
// Times in round trips. The HTML comes first, then its files, each on the connection that finishes it soonest.
export function waterfall({ files, lines = 1, reuse = true, pipeline = false }) {
  const pool = Array.from({ length: lines }, () => ({ free: 0, open: false })), rows = [];
  const run = (c, from) => { const start = Math.max(c.free, from), ready = start + (c.open ? 0 : 1); c.free = ready + 1; c.open = reuse; rows.push({ start, ready, end: c.free }); };
  run(pool[0], 0);
  const html = pool[0].free;
  if (pipeline) for (let i = 0; i < files; i++) rows.push({ start: html, ready: html, end: html + 1 });
  else for (let i = 0; i < files; i++) run(pool.reduce((a, b) => (Math.max(b.free, html) + (b.open ? 0 : 1) < Math.max(a.free, html) + (a.open ? 0 : 1) ? b : a)), html);
  return { rows, total: Math.max(...rows.map((r) => r.end)), opened: rows.filter((r) => r.ready > r.start).length };
}
// A web server small enough to read. files: { path: size }
export const FILES = { "/menu.html": 5120, "/foto/sala.jpg": 184320 };
export function serve(files, { method, path, version = "HTTP/1.1", broken }) {
  const say = (code, phrase, head = [], body = "") => ({ code, phrase, head, body, files });
  if (broken) return say(400, "Bad Request");
  if (version !== "HTTP/1.1") return say(505, "HTTP Version Not Supported");
  if (path === "/vecchio-menu.html") return say(301, "Moved Permanently", [`Location: http://${SITE}/menu.html`]);
  if (method === "PUT") return { ...say(files[path] ? 200 : 201, files[path] ? "OK" : "Created"), files: { ...files, [path]: files[path] || 2048 } };
  if (!files[path]) return say(404, "Not Found");
  if (method === "DELETE") { const rest = { ...files }; delete rest[path]; return { ...say(200, "OK"), files: rest }; }
  const head = [`Content-Type: ${path.endsWith("jpg") ? "image/jpeg" : "text/html"}`, `Content-Length: ${files[path]}`];
  return say(200, "OK", head, method === "HEAD" ? "" : method === "POST" ? "(una pagina che dipende da quello che hai scritto nel modulo)" : "(il contenuto del file)");
}
// The delay of a link as it fills up. Simplified, and in line with the book: tens of ms under 0,8, no limit near 1
export const wait = (load) => (load >= 1 ? Infinity : (0.01 * load) / (1 - load));
export function response({ rate = 15, mbit = 1, link = 15, hit = 0, internet = 2, near = 0.01 }) {
  const load = (rate * (1 - hit) * mbit) / link;
  return { load, total: hit * near + (1 - hit) * (internet + wait(load)) };
}
export const quota = (mine, others) => mine / (mine + others);
export function wire({ big, small = 8, each = 2, mux }) {
  const left = [big, ...Array(small).fill(each)], first = [], done = [], order = [];
  let t = 0;
  const send = (i) => { t++; left[i]--; first[i] ??= t; if (order.length < 80) order.push(i); if (!left[i]) done[i] = t; };
  if (mux) while (left.some((n) => n > 0)) left.forEach((n, i) => { if (n > 0) send(i); });
  else left.forEach((n, i) => { for (let k = 0; k < n; k++) send(i); });
  return { first, done, order, total: t, lastSmall: Math.max(...done.slice(1)) };
}

// ---- 2.2.1: una pagina e i suoi oggetti -------------------------------------------------
const OBJECTS = [["html", "/index.html", "Il **file HTML di base**: contiene il testo, e cita tutti gli altri oggetti con la loro URL."], ...["sala", "pasta", "pizza", "dolce", "vino"].map((n) => ["img", `/foto/${n}.jpg`, "Un'immagine. È un file a parte: il browser la scopre leggendo l'HTML, e la chiede da sola."])];
function PageObjects() {
  const [on, setOn] = useState(0);
  return (
    <>
      <Scene h={(w, n) => (n ? 440 : 330)} label="Una pagina nel browser e i sei file di cui è fatta, sul server">
        {(w, n) => {
          const bw = n ? w - 8 : w * 0.5, bh = n ? 214 : 280, bx = n ? 4 : 8, by = 34, dw = n ? Math.min(270, w - 30) : Math.min(330, w * 0.4), dx = n ? w / 2 : w - dw / 2 - 14, dy = n ? 428 : 300;
          const iw = bw - 2, ih = bh - 30, bar = ih * 0.1, gap = iw * 0.03, tw = (iw - gap * 5) / 4;
          const box = [[1, 0, iw - 2, ih - 2], [gap, bar + gap, iw - 2 * gap, ih * 0.36], ...[0, 1, 2, 3].map((i) => [gap + i * (tw + gap), ih * 0.72, tw, ih * 0.2])];
          const [x, y, a, b] = box[on];
          return (
            <>
              <rect x={bx} y={by - 24} width={bw} height={bh + 24} rx={8} fill="#2a313b" stroke="#4b5665" />{[0, 1, 2].map((i) => <circle key={i} cx={bx + 14 + i * 14} cy={by - 11} r={4} fill={["#f87171", "#f59e0b", "#34d399"][i]} />)}
              <rect x={bx + 58} y={by - 19} width={bw - 70} height={17} rx={8} fill="#0d1117" /><text x={bx + 70} y={by - 6} fontSize={13} fill="#c9d1d9">{n ? SITE : `http://${SITE}/index.html`}</text>
              <svg x={bx + 1} y={by + 2} width={iw} height={ih + 26} overflow="hidden"><WebPage w={iw} h={ih + 26} /></svg>
              {box.map(([px, py, pa, pb], i) => i > 0 && <rect key={i} x={bx + 1 + px} y={by + 2 + (py * (ih + 26)) / ih} width={pa} height={(pb * (ih + 26)) / ih} fill="transparent" style={{ cursor: "pointer" }} onClick={() => setOn(i)} />)}
              <rect x={bx + 1 + x - 2} y={by + 2 + (y * (ih + 26)) / ih - (on ? 2 : 0)} width={a + 4} height={(b * (ih + 26)) / ih + (on ? 4 : -2)} fill="none" stroke={C.client} strokeWidth={4} rx={3} />
              <Drawers x={dx} y={dy} w={dw} cols={3} dh={n ? 64 : 82} color={C.server} slots={OBJECTS.map(([kind], i) => ({ kind, seed: i, lit: i === on }))} />
              {!n && <><Label x={dx - 6} y={dy - 212} bold color="#e6edf3">Il server web, con i suoi file</Label><Cable points={[[bx + bw + 6, 190], [dx - dw / 2 - 10, 190]]} w={5} color={C.client} /></>}
            </>
          );
        }}
      </Scene>
      <div className="controls" style={{ marginTop: 14 }}>{OBJECTS.map(([, p], i) => <button key={p} className="btn" aria-pressed={i === on} onClick={() => setOn(i)}>{p.split("/").pop()}</button>)}</div>
      <p className="url"><span>http://</span><b>{SITE}</b><i>{OBJECTS[on][1]}</i></p>
      <p className="urlkey"><span className="b">hostname: su quale server sta</span><span className="i">percorso: quale file di quel server</span></p>
      <Hint><Inline text={OBJECTS[on][2]} /></Hint>
    </>
  );
}

const requestsTold = [
  "Un server web, sempre acceso. Un portatile e un telefono, con browser diversi, vogliono la stessa foto.",
  "Il portatile manda una **richiesta HTTP**: `GET /foto/sala.jpg`.",
  "Il server trova il file e manda una **risposta HTTP** che lo contiene.",
  "Arriva la richiesta del telefono. Che sia un altro browser non conta: parla HTTP, e tanto basta.",
  "Anche lui riceve la sua copia.",
  "Due secondi dopo, il portatile chiede **di nuovo la stessa foto**.",
  "Il server la rimanda da capo. Non risponde «te l'ho appena data», perché non se lo ricorda: di chi ha servito non tiene traccia.",
];
const Requests = () => (
  <Story frames={requestsTold}>
    {(t, i) => (
      <Scene h={290} label="Un portatile e un telefono chiedono la stessa foto a un server web">
        {(w, n) => {
          const P = { l: [n ? 60 : w * 0.16, 268], p: [n ? 44 : w * 0.16, 130], s: [w - (n ? 52 : w * 0.18), 226] }, lw = n ? 104 : 158, out = { l: [P.l[0] + lw * 0.45, 226], p: [P.p[0] + 34, 84] }, inn = [P.s[0] - 38, 150];
          const legs = [null, ["l", 0], ["l", 1], ["p", 0], ["p", 1], ["l", 0], ["l", 1]], [who, back] = legs[Math.max(1, i)], a = back ? inn : out[who], b = back ? out[who] : inn, f = i ? clamp(t - i + 1) : 0, [x, y] = along([a, b], f), at = i && f > 0 && f < 1;
          const has = { l: t >= 2 ? (i === 6 && f < 1 ? 1 : i >= 6 ? 2 : 1) : 0, p: t >= 4 ? 1 : 0 };
          const screen = (k) => (sw, sh) => has[k] ? <Photo x={0} y={0} w={sw} h={sh} seed={1} /> : <rect width={sw} height={sh} fill="#0d1520" />;
          return (
            <>
              <Cable points={[out.l, inn]} w={5} color={C.client} /><Cable points={[out.p, inn]} w={5} color={C.client} />
              <Laptop x={P.l[0]} y={P.l[1]} w={lw} color={C.client}>{screen("l")}</Laptop><Phone x={P.p[0]} y={P.p[1]} h={112}>{screen("p")}</Phone><Rack x={P.s[0]} y={P.s[1]} h={n ? 130 : 160} />
              <rect x={P.s[0] - (n ? 48 : 104)} y={240} width={n ? 98 : 208} height={42} rx={6} fill="#141026" stroke={C.server} /><text x={P.s[0]} y={258} textAnchor="middle" fontSize={13} fill="#c9d1d9">{n ? "client visti:" : "quello che ricorda dei client:"}</text><text x={P.s[0]} y={275} textAnchor="middle" fontSize={14} fontWeight={700} fill="#e6edf3">niente</text>
              {at && (back ? <g><Glow x={x} y={y} r={36} color={C.server} /><FileCard x={x} y={y + 18} h={34} kind="img" seed={1} /><Label x={x} y={y - 26} color="#e6edf3">200 OK</Label></g> : <Letter x={x} y={y} color={C.client} label={n ? "GET" : "GET /foto/sala.jpg"} />)}
            </>
          );
        }}
      </Scene>
    )}
  </Story>
);

// ---- 2.2.2: quanto dura un giro ---------------------------------------------------------------
const KM = MAPS.atlantic.routes.cable.km;
function RttMap() {
  const s = useStepper(20, { ms: 210 }), f = s.t / 20, there = f < 0.5, ms = f * RTT;
  return (
    <>
      <MapView map={MAPS.atlantic} areas={{ Italy: C.client, Virginia: C.server }} label="Un pacchetto va da Milano ad Ashburn, in Virginia, e torna indietro">
        {(at, go, w, n) => {
          const [x, y] = go("cable", there ? 1 - 2 * f : 2 * f - 1);
          return (
            <>
              <Cable points={MAPS.atlantic.routes.cable.points.map((p) => at(p))} w={n ? 2.5 : 4} color={C.cache} />
              <Pin p={at("milano")} label="Milano" bold dy={n ? -6 : -8} dx={n ? -4 : 9} anchor={n ? "end" : "start"} /><Pin p={at("ashburn")} color={C.server} label="Ashburn, Virginia" bold dy={-9} />
              {!n && <><Pin p={at("virginiabeach")} color={C.idle} r={3} label="Virginia Beach" dy={18} /><Pin p={at("bilbao")} color={C.idle} r={3} label="Bilbao" dy={18} dx={-6} anchor="end" /></>}
              {s.t < s.last && <Letter x={x} y={y} w={n ? 22 : 30} color={there ? C.client : C.server} />}
              <text x={w / 2} y={n ? 26 : 62} textAnchor="middle" fontSize={n ? 22 : 40} fontWeight={700} fill="#e6edf3" style={{ fontVariantNumeric: "tabular-nums" }}>{num(ms)} ms</text>
              {!n && <Label x={w / 2} y={86}>{s.t >= s.last ? "un RTT" : there ? "andata" : "ritorno"}</Label>}
            </>
          );
        }}
      </MapView>
      <Stepper s={s} />
      <Stats items={[[`${RTT} ms`, "RTT misurato fra Milano e la Virginia"], [`${num(lightRtt(KM))} ms`, `il minimo fisico su ${num(Math.round(KM / 100) * 100)} km di fibra`]]} />
      <Hint>Misura <a href="https://www.economize.cloud/resources/aws/latency/us-east-1-vs-eu-south-1/" target="_blank" rel="noreferrer">fra i data center AWS</a> delle due zone. L'oceano è attraversato sul tracciato del cavo MAREA; a terra il percorso è indicativo. Nella fibra la luce fa 200.000 km al secondo: nessun software può scendere sotto quel minimo.</Hint>
    </>
  );
}

function TwoRtt() {
  const s = useStepper(19, { ms: 260 });
  return (
    <>
      <Timeline label="Una richiesta costa due andate e ritorno più la trasmissione" t={s.t / 4} end={4.75} px={56} top={104}
        actors={[{ id: "c", name: "Browser", color: C.client, draw: (x, y, n) => <Laptop x={x} y={y} w={n ? 66 : 92}>{(a, b) => <WebPage w={a} h={b} text={s.t >= 18} />}</Laptop> }, { id: "s", name: "Server web", color: C.server, draw: (x, y, n) => <Rack x={x} y={y} h={n ? 60 : 80} /> }]}
        messages={[{ from: "c", to: "s", at: 0, took: 1, label: "vorrei aprire una connessione", short: "apro?", color: C.idle }, { from: "s", to: "c", at: 1, took: 1, label: "va bene", short: "va bene", color: C.idle }, { from: "c", to: "s", at: 2, took: 1, label: "confermo, e intanto: GET /index.html", short: "GET" }, { from: "s", to: "c", at: 3, took: 1, label: "200 OK, il file", short: "il file", wide: 0.5 }]}
        marks={[{ at: 0, to: 2, x: "c", label: "1 RTT", short: "RTT", color: C.idle }, { at: 2, to: 4, x: "c", label: "1 RTT", short: "RTT", color: C.client }, { at: 4, to: 4.5, x: "c", label: "trasmissione", short: "", color: C.server }]} />
      <Stepper s={s} />
      <Trace>{`2 RTT + trasmissione = 2 x ${RTT} ms + il tempo per spedire tutti i bit del file`}</Trace>
    </>
  );
}

const PLANS = { serie: [{ reuse: false }, "Non persistenti, in serie"], par: [{ reuse: false, lines: 6 }, "Non persistenti, 6 in parallelo"], pers: [{}, "Persistente"], pipe: [{ pipeline: true }, "Persistente con pipelining"] };
function Waterfall() {
  const [mode, setMode] = useState("serie"), [rtt, setRtt] = useState(RTT), [files, setFiles] = useState(10);
  const plan = (m) => waterfall({ files, ...PLANS[m][0] }), w = plan(mode), max = plan("serie").total, s = useStepper(40, { ms: 80 }), now = (w.total * s.t) / 40, clip = (a, b) => [a / max, Math.min(b, now) / max];
  const start = (m) => { setMode(m); s.restart(); };
  return (
    <>
      <Toggle value={mode} onChange={start} options={Object.entries(PLANS).map(([m, [, name]]) => [m, name, `${plan(m).total} RTT, ${time(plan(m).total * rtt)}`])} />
      <Slider label="RTT" min={5} max={250} step={1} value={rtt} show={`${rtt} ms`} onChange={setRtt} />
      <Slider label="Immagini nella pagina" min={1} max={12} value={files} onChange={setFiles} />
      <div className="rows" role="img" aria-label={`${w.total} RTT, ${time(w.total * rtt)}`}>
        <p className="axis"><span /><span><b>0</b><b>{time((max * rtt) / 2)}</b><b>{time(max * rtt)}</b></span></p>
        {w.rows.map((r, i) => <p key={i}><span>{i ? `foto ${i}` : "HTML"}</span><Track parts={[[...clip(r.start, r.ready), C.idle], [...clip(r.ready, r.end), C.client]]} /></p>)}
      </div>
      <Stepper s={s} />
      <Stats items={[[time(now * rtt), "tempo passato"], [w.opened, "connessioni aperte", C.idle], [files + 1, "richieste", C.client]]} />
      <Trace>{mode === "serie" ? `${files + 1} oggetti x 2 RTT = ${w.total} RTT` : mode === "par" ? `2 RTT per l'HTML + ${w.total - 2} RTT per ${files} foto, sei alla volta = ${w.total} RTT` : mode === "pers" ? `1 RTT per aprire + ${files + 1} richieste = ${w.total} RTT` : "1 RTT per aprire + 1 per l'HTML + 1 per tutte le foto insieme = 3 RTT"}</Trace>
      <Hint>In grigio l'RTT per aprire una connessione, in blu quello per chiedere e ricevere. Il tempo di trasmissione dei file qui è trascurato. Abbassa l'RTT a 5 ms: la differenza fra i modi quasi sparisce. Il problema è la distanza.</Hint>
    </>
  );
}

// ---- 2.2.3: i messaggi -----------------------------------------------------------------------------
const Request = () => (
  <Anatomy caption="Una richiesta HTTP" lines={[
    [["GET", "metodo"], [" "], ["/menu/pranzo.html", "url"], [" "], ["HTTP/1.1", "versione"]],
    [[`Host: ${SITE}`, "host"]], [["Connection: close", "conn"]], [["User-agent: Mozilla/5.0", "agent"]], [["Accept-language: it", "lingua"]],
    [["(riga vuota)", "vuota"]], [["(corpo: vuoto, perché il metodo è GET)", "corpo"]],
  ]} about={{
    metodo: ["Il metodo", "La prima riga è la **riga di richiesta** e ha tre campi. Il primo è il metodo: che cosa vuoi fare. `GET` vuol dire *dammi questo oggetto*, ed è il metodo della grande maggioranza delle richieste."],
    url: ["La URL", "Quale oggetto vuoi. Qui c'è solo il percorso: il nome del server sta nella riga `Host`."],
    versione: ["La versione", "La versione di HTTP che parla il browser. Serve al server per rispondere in un modo che l'altro capisce."],
    host: ["Host", "Da qui cominciano le **righe di intestazione** (*header lines*). Questa dice su quale host sta l'oggetto. Sembra superflua, visto che la connessione con quell'host è già aperta, ma serve alle cache: le vedi in [2.2.5](#2.2.5)."],
    conn: ["Connection", "`close` chiede al server di chiudere la connessione dopo la risposta. È il browser che rinuncia alla connessione persistente."],
    agent: ["User-agent", "Che tipo di browser sta chiedendo. Il server può mandare versioni diverse dello stesso oggetto a browser diversi, con la stessa URL."],
    lingua: ["Accept-language", "*Se c'è, la preferisco in italiano.* Altrimenti il server manda la versione normale. È una delle intestazioni con cui client e server si accordano sul contenuto."],
    vuota: ["La riga vuota", "Dice che le intestazioni sono finite. Ogni riga termina con due caratteri invisibili, *carriage return* e *line feed*; qui ce n'è una coppia in più, da sola."],
    corpo: ["Il corpo", "In inglese *entity body*. Con `GET` è vuoto. Con `POST` contiene quello che l'utente ha scritto in un modulo."],
  }} />
);
const Response = () => (
  <Anatomy caption="Una risposta HTTP" lines={[
    [["HTTP/1.1", "versione"], [" "], ["200 OK", "stato"]],
    [["Connection: close", "conn"]], [["Date: Tue, 22 Dec 2026 10:15:04 GMT", "date"]], [["Server: Apache/2.4.62 (Debian)", "server"]], [["Last-Modified: Mon, 21 Dec 2026 18:30:00 GMT", "modificato"]], [["Content-Length: 5120", "lunghezza"]], [["Content-Type: text/html", "tipo"]],
    [["(riga vuota)", "vuota"]], [["<html><h1>Il menu di oggi</h1> …", "corpo"]],
  ]} about={{
    versione: ["La versione", "La prima riga è la **riga di stato** e anche questa ha tre campi. Il primo dice in che versione di HTTP risponde il server."],
    stato: ["Codice e frase di stato", "Il risultato della richiesta. Il **codice** è per i programmi, la **frase** per le persone. `200 OK`: l'oggetto c'è, ed è qui sotto."],
    conn: ["Connection", "Il server avvisa che dopo questo messaggio chiuderà la connessione."],
    date: ["Date", "Quando il server ha preparato e spedito **la risposta**. Non è la data del file."],
    server: ["Server", "Il programma che ha risposto. È il corrispondente di `User-agent` nella richiesta."],
    modificato: ["Last-Modified", "Quando **l'oggetto** è stato creato o modificato l'ultima volta. È la riga che rende possibili le cache: torna nel [GET condizionale](#2.2.5b)."],
    lunghezza: ["Content-Length", "Quanti byte sta mandando. Così il client sa quando il corpo è finito."],
    tipo: ["Content-Type", "Che cosa c'è nel corpo. Fa fede questa riga, **non l'estensione del file**: un `.txt` spedito come `text/html` viene mostrato come una pagina."],
    vuota: ["La riga vuota", "Fine delle intestazioni."],
    corpo: ["Il corpo", "La parte che conta davvero: l'oggetto richiesto."],
  }} />
);

const WAYS = [["ok", "HTTP/1.1"], ["old", "HTTP/9.9"], ["bad", "scritta male"]];
function MiniServer() {
  const [files, setFiles] = useState(FILES), [method, setMethod] = useState("GET"), [path, setPath] = useState("/menu.html"), [way, setWay] = useState("ok"), [r, setR] = useState(null);
  const change = (f) => (v) => { f(v); setR(null); }, version = way === "old" ? "HTTP/9.9" : "HTTP/1.1", body = method === "POST" ? "cerca=pizza" : method === "PUT" ? "(il file da salvare)" : "";
  const send = () => { const x = serve(files, { method, path, version, broken: way === "bad" }); setFiles(x.files); setR(x); };
  const color = r && (r.code < 300 ? C.ok : r.code < 400 ? C.cache : C.bad), names = Object.keys(files);
  return (
    <>
      <Toggle label="Metodo" value={method} onChange={change(setMethod)} options={["GET", "HEAD", "POST", "PUT", "DELETE"].map((m) => [m, m])} />
      <Toggle label="Oggetto" value={path} onChange={change(setPath)} options={["/menu.html", "/vecchio-menu.html", "/dolci.html"].map((p) => [p, p])} />
      <Toggle label="Richiesta" value={way} onChange={change(setWay)} options={WAYS} />
      <Scene h={196} label={`Sul disco del server: ${names.join(", ") || "niente"}`}>
        {(w, n) => {
          const dw = n ? 184 : 300, dx = w - dw / 2 - 12, a = n ? 60 : 110;
          return (
            <>
              <Cable points={[[a + 40, 150], [dx - dw / 2 - 8, 150]]} w={5} color={color || C.client} />
              <Laptop x={a} y={182} w={n ? 100 : 160} color={C.client}>{(sw, sh) => <><rect width={sw} height={sh} fill={r ? "#fbfcfd" : "#0d1520"} />{r && <text x={sw / 2} y={sh / 2 + 8} textAnchor="middle" fontSize={n ? 20 : 30} fontWeight={700} fill={r.code < 300 ? "#1a7f37" : r.code < 400 ? "#9a6700" : "#cf222e"}>{r.code}</text>}</>}</Laptop>
              <Drawers x={dx} y={184} w={dw} cols={n ? 3 : 4} dh={96} color={C.server} slots={Array.from({ length: n ? 3 : 4 }, (_, i) => names[i] ? { kind: names[i].endsWith("jpg") ? "img" : "html", seed: 1, lit: r?.code === 200 && names[i] === path } : null)} />
              <Label x={dx} y={52} color="#e6edf3">{n ? "il disco del server" : `sul disco: ${names.map((x) => x.split("/").pop()).join(", ") || "niente"}`}</Label>
            </>
          );
        }}
      </Scene>
      <div className="pair">
        <Trace>{`${way === "bad" ? `${method}${path}` : `${method} ${path} ${version}`}\nHost: ${SITE}${body ? `\n\n${body}` : ""}`}</Trace>
        <Trace>{r ? [`HTTP/1.1 ${r.code} ${r.phrase}`, ...r.head].join("\n") + (r.body ? `\n\n${r.body}` : "") : "…"}</Trace>
      </div>
      <div className="controls" style={{ marginTop: 14 }}><button className="btn primary" onClick={send}>Spedisci</button><button className="btn" onClick={() => { setFiles(FILES); setR(null); }}>Rimetti i file a posto</button></div>
      <Hint>Prova in quest'ordine: <code>GET /dolci.html</code> (non c'è), poi <code>PUT</code> dello stesso file, poi di nuovo <code>GET</code>. E confronta <code>GET</code> con <code>HEAD</code>.</Hint>
    </>
  );
}

// ---- 2.2.4: i cookie --------------------------------------------------------------------------------------
const cookieTold = [
  "Giulia apre per la prima volta un negozio di libri. Nel file dei cookie del suo browser c'è già una riga, lasciata tempo fa da un sito di voli.",
  "Parte una normale richiesta HTTP. Per questo negozio il browser non ha nessun cookie, quindi non ne manda.",
  "Il server non la conosce. Inventa un numero mai usato, **1905**, e con quello crea una riga nel suo database.",
  "Nella risposta aggiunge `Set-cookie: 1905`. Il browser annota il numero nel suo file, accanto al nome del sito.",
  "Da qui in poi **ogni** richiesta a quel sito porta `Cookie: 1905`. Giulia mette un romanzo nel carrello, e il server sa su quale riga scriverlo.",
  "Una settimana dopo Giulia torna. Il browser ritrova il numero nel suo file e lo manda di nuovo, senza che lei faccia niente.",
  "Il server cerca 1905 nel database e ritrova tutto: il carrello, le pagine viste, i consigli da mostrarle.",
];
const Cookies = () => (
  <Story frames={cookieTold}>
    {(t, i) => (
      <Scene h={(w, n) => (n ? 372 : 312)} label="Il browser con il suo file dei cookie, il server con il suo database">
        {(w, n) => {
          const a = n ? 70 : w * 0.17, b = n ? w - 58 : w * 0.72, db = n ? w - 58 : w * 0.89, y = n ? 172 : 196, lane = [[a + (n ? 48 : 86), y - 60], [b - (n ? 30 : 44), y - 60]], f = clamp(t - i + 1);
          const leg = { 1: [0, "GET /", 0], 3: [1, "200 OK", "Set-cookie: 1905"], 4: [0, "POST /carrello", "Cookie: 1905"], 5: [0, "GET /", "Cookie: 1905"], 6: [1, "200 OK", 0] }[i], p = leg && along(leg[0] ? [...lane].reverse() : lane, f);
          const mine = i > 3 || (i === 3 && f >= 1), row = i >= 2, cart = i > 4 || (i === 4 && f >= 1), ty = n ? 210 : 226, tw = n ? w / 2 - 10 : w * 0.31, line = (x, k, text, on, color) => <g key={k}><rect x={x} y={ty + 24 + k * 24} width={tw} height={22} fill={on ? `${color}33` : "#0b0f16"} stroke="#30363d" /><text x={x + 9} y={ty + 40 + k * 24} fontSize={13} fill={on ? "#e6edf3" : "#8b949e"} style={{ fontFamily: '"JetBrains Mono",monospace' }}>{text}</text></g>;
          return (
            <>
              {i >= 5 && <g><rect x={w / 2 - 82} y={6} width={164} height={26} rx={13} fill="#2b2110" stroke={C.cache} /><text x={w / 2} y={24} textAnchor="middle" fontSize={14} fontWeight={600} fill="#fcd9a0">una settimana dopo</text></g>}
              <Cable points={lane} w={6} color={C.client} />{!n && <Cable points={[[b + 40, y - 40], [db - 40, y - 40]]} w={5} color={C.server} />}
              <Laptop x={a} y={y} w={n ? 116 : 172} color={C.client}>{(sw, sh) => <WebPage w={sw} h={sh} text={i > 3 || (i === 3 && f >= 1)} color={C.cache} />}</Laptop><Rack x={b} y={y} h={n ? 118 : 146} />{!n && <Database x={db} y={y + 4} w={82} h={92} />}
              <Label x={n ? 6 : a - tw / 2} y={ty + 14} anchor="start" bold color="#9cc9ff">{n ? "File dei cookie" : "File dei cookie, nel browser"}</Label>{line(n ? 6 : a - tw / 2, 0, n ? "voli     4471" : "voli.example    4471", false, C.client)}{mine ? line(n ? 6 : a - tw / 2, 1, n ? "libri    1905" : "libri.example   1905", true, C.client) : line(n ? 6 : a - tw / 2, 1, "", false, C.client)}
              {(() => { const x = n ? w / 2 + 4 : w * 0.8 - tw * 0.62, W = n ? tw : tw * 1.24; return <><Label x={x} y={ty + 14} anchor="start" bold color="#cbb8ff">{n ? "Database" : "Database, dietro al sito"}</Label>{["", ""].map((_, k) => <rect key={k} x={x} y={ty + 24 + k * 24} width={W} height={22} fill={row ? `${C.server}26` : "#0b0f16"} stroke="#30363d" />)}{row && <text x={x + 9} y={ty + 40} fontSize={13} fill="#e6edf3" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{n ? "1905" : "utente 1905"}</text>}{row && <text x={x + 9} y={ty + 64} fontSize={13} fill="#c9d1d9" style={{ fontFamily: '"JetBrains Mono",monospace' }}>{cart ? (n ? "1 romanzo" : "carrello: 1 romanzo") : n ? "vuoto" : "carrello: vuoto"}</text>}</>; })()}
              {i === 2 && <Glow x={n ? b : db} y={y - 50} r={90 * f} color={C.server} opacity={0.5} />}
              {p && f < 1 && <><Letter x={p[0]} y={p[1]} w={32} color={leg[0] ? C.server : C.client} label={leg[1]} />{leg[2] && <g><rect x={p[0] - 62} y={p[1] + 16} width={124} height={24} rx={5} fill={C.cache} /><text x={p[0]} y={p[1] + 33} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0b0f16">{leg[2]}</text></g>}</>}
              {n && <Label x={w / 2} y={ty + 116} color="#8b949e">{mine ? "il numero lega le due tabelle" : ""}</Label>}
            </>
          );
        }}
      </Scene>
    )}
  </Story>
);

// ---- 2.2.5: la cache ------------------------------------------------------------------------------------------
const SHELF = [["home.html", "html"], ["logo.png", "img"], ["app.js", "js"], ["video.mp4", "video"]], NEAR = 5;
export const askProxy = (cached, file) => ({ hit: cached.includes(file), ms: 2 * NEAR + (cached.includes(file) ? 0 : 2 * RTT) });
function Proxy() {
  const [log, setLog] = useState([]), s = useStepper(4, { ms: 620 }), now = log.at(-1), before = log.slice(0, -1).map((x) => x.file);
  const r = now ? askProxy(before, now.file) : null, steps = r?.hit ? 2 : 4, t = Math.min(s.t * (steps / 4), steps), ask = (who, file) => { setLog((l) => [...l, { who, file }]); s.restart(); };
  const stored = [...new Set([...before, ...(now && !r.hit && t >= 3 ? [now.file] : []), ...(r?.hit ? [now.file] : [])])], hits = log.filter((x, i) => log.slice(0, i).some((y) => y.file === x.file)).length;
  const kind = (f) => SHELF.find(([n]) => n === f)[1], seed = (f) => SHELF.findIndex(([n]) => n === f) + 2;
  return (
    <>
      <div className="two">{[["tu", "Chiedi tu"], ["lei", "Chiede una collega"]].map(([who, name]) => <div key={who} className="pick"><p className="label">{name}</p><div className="controls">{SHELF.map(([f]) => <button key={f} className="btn" onClick={() => ask(who, f)}>{f}</button>)}</div></div>)}</div>
      <Scene h={(w, n) => (n ? 440 : 316)} label={`In cache: ${stored.join(", ") || "niente"}`}>
        {(w, n) => {
          const dw = n ? 230 : 280, D = n ? [w / 2, 300] : [w * 0.47, 282], O = n ? [w - 62, 128] : [w - 74, 282], A = { tu: n ? [62, 424] : [84, 160], lei: n ? [w - 62, 424] : [84, 296] }, lw = n ? 88 : 122;
          const port = (who) => (n ? [[A[who][0], A[who][1] - 62], [D[0] + (who === "tu" ? -50 : 50), D[1] + 4]] : [[A[who][0] + 58, A[who][1] - 34], [D[0] - dw / 2 - 12, D[1] - 66]]), far = n ? [[D[0] + 30, D[1] - 158], [O[0], O[1] + 6]] : [[D[0] + dw / 2 + 14, D[1] - 66], [O[0] - 42, O[1] - 66]];
          const leg = Math.min(Math.ceil(t) - 1, steps - 1), f = clamp(t - leg), route = now && leg >= 0 ? (r.hit ? [port(now.who), [...port(now.who)].reverse()] : [port(now.who), far, [...far].reverse(), [...port(now.who)].reverse()])[leg] : null, p = route && along(route, f), back = r && (r.hit ? leg === 1 : leg >= 2);
          return (
            <>
              <Cable points={port("tu")} w={7} color={C.client} /><Cable points={port("lei")} w={7} color={C.client} /><Cable points={far} w={3} color={C.server} dash />
              {["tu", "lei"].map((who) => <Laptop key={who} x={A[who][0]} y={A[who][1]} w={lw} color={C.client}>{(sw, sh) => now?.who === who && t >= steps ? <g><rect width={sw} height={sh} fill="#fbfcfd" /><FileCard x={sw / 2} y={sh * 0.86} h={sh * 0.7} kind={kind(now.file)} seed={seed(now.file)} /></g> : <rect width={sw} height={sh} fill="#0d1520" />}</Laptop>)}
              <Rack x={O[0]} y={O[1]} h={n ? 104 : 150} />
              <Drawers x={D[0]} y={D[1]} w={dw} cols={n ? 2 : 2} dh={n ? 62 : 74} slots={SHELF.map(([f]) => (stored.includes(f) ? { kind: kind(f), seed: seed(f), lit: now?.file === f && t > (r.hit ? 0.9 : 2.9) } : null))} />
              <Label x={D[0]} y={n ? D[1] - 164 : D[1] - 196} bold color="#fcd9a0">Cache dell'azienda{n ? "" : ", a 5 ms da te"}</Label><Label x={O[0]} y={n ? O[1] - 112 : O[1] - 160} bold color="#cbb8ff">{n ? "Origine" : "Server di origine"}</Label>{!n && <Label x={(far[0][0] + far[1][0]) / 2} y={far[0][1] + 24} color="#8b949e">Virginia, {RTT} ms</Label>}
              {!n && <><Label x={A.tu[0]} y={78} bold color="#9cc9ff">Tu</Label><Label x={A.lei[0]} y={214} bold color="#9cc9ff">Collega</Label></>}
              {p && t < steps && (back ? <g><Glow x={p[0]} y={p[1]} r={32} color={leg === steps - 1 ? C.cache : C.server} /><FileCard x={p[0]} y={p[1] + 16} h={32} kind={kind(now.file)} seed={seed(now.file)} /></g> : <Letter x={p[0]} y={p[1]} color={leg ? C.cache : C.client} label="GET" />)}
            </>
          );
        }}
      </Scene>
      <Stats items={[[now ? `${r.ms} ms` : "–", now ? (r.hit ? "trovato in cache" : "preso dall'origine") : "ultima richiesta", now && (r.hit ? C.ok : C.server)], [`${hits} su ${log.length}`, "trovate in cache", C.cache], [log.length ? `${num((100 * hits) / log.length)}%` : "–", "hit rate"]]} />
      <Hint>Chiedi lo stesso file due volte, anche dall'altro computer: la seconda volta la richiesta non lascia l'azienda. Tempi: 2 RTT verso la cache, più 2 RTT verso la Virginia quando il file manca. <button className="link" onClick={() => { setLog([]); s.seek(0); }}>Svuota la cache</button></Hint>
    </>
  );
}

function Campus() {
  const [fix, setFix] = useState("none"), [rate, setRate] = useState(15), [hit, setHit] = useState(40), link = fix === "link" ? 100 : 15, h = fix === "cache" ? hit / 100 : 0, r = response({ rate, link, hit: h }), full = r.load >= 1, color = full ? C.bad : r.load > 0.8 ? C.cache : C.ok, pile = full ? 13 : Math.min(9, Math.round(r.load / (1 - r.load)));
  const text = (x) => (x === Infinity ? "minuti" : `${num(x, 2)} s`);
  return (
    <>
      <Toggle value={fix} onChange={setFix} options={[["none", "Com'è adesso", "collegamento da 15 Mbps"], ["link", "Più banda", "si passa a 100 Mbps"], ["cache", "Una cache", "il collegamento resta da 15"]]} />
      <Slider label="Richieste al secondo" min={5} max={40} value={rate} onChange={setRate} />
      {fix === "cache" && <Slider label="Hit rate" min={0} max={70} value={hit} show={`${hit}%`} onChange={setHit} />}
      <Scene h={(w, n) => (n ? 250 : 300)} label={`Collegamento occupato al ${num(100 * r.load)}%`}>
        {(w, n) => {
          const G = n ? 206 : 244, r1 = n ? w * 0.4 : w * 0.38, r2 = n ? w * 0.68 : w * 0.66, y = G - (n ? 16 : 26), th = link > 15 ? 22 : 7;
          return (
            <>
              <rect x={6} y={26} width={r1 - 12 + (n ? 6 : 0)} height={G - 12} rx={12} fill="#101a28" stroke="#2f4a6b" strokeDasharray="5 5" /><Label x={16} y={44} anchor="start" color="#9cc9ff">{n ? "Azienda, 100 Mbps" : "Rete dell'azienda, 100 Mbps"}</Label>
              <Building x={n ? 48 : w * 0.105} y={G} w={n ? 62 : 104} h={n ? 96 : 136} floors={4} cols={n ? 3 : 4} seed={6} />
              {fix === "cache" && <Rack x={n ? w * 0.27 : w * 0.265} y={G} h={n ? 84 : 122} color={C.cache} seed={3} />}
              <Cable points={[[n ? 80 : w * 0.165, y], [r1, y]]} w={n ? 9 : 14} color={C.client} />
              <Cable points={[[r1, y], [r2, y]]} w={th} color={color} /><Flow points={[[r1, y], [r2, y]]} n={link > 15 ? 5 : 4} s={full ? 9 : link > 15 ? 1.4 : 2.6} color="#fff" back r={link > 15 ? 3 : 2.2} />
              <Router x={r1} y={G} h={n ? 38 : 60} /><Router x={r2} y={G} h={n ? 38 : 60} seed={4} />
              {(n ? [0.9] : [0.79, 0.88, 0.97]).map((f, i) => <Rack key={f} x={w * f - (n ? 0 : 12)} y={G - (i % 2) * 26} h={n ? 76 : 96} seed={i + 4} />)}<Label x={n ? w * 0.86 : w * 0.87} y={44} color="#cbb8ff">{n ? "Internet" : "Internet e server di origine, 2 s"}</Label>
              {Array.from({ length: pile }, (_, i) => <FileCard key={i} x={r2 - (n ? 14 : 26) + (i % 3) * (n ? 14 : 26)} y={G - (n ? 44 : 68) - Math.floor(i / 3) * (n ? 19 : 27)} h={n ? 16 : 24} kind={["html", "img", "js"][i % 3]} seed={i} />)}
              <Label x={(r1 + r2) / 2} y={y - th - 14} bold color="#e6edf3">{link} Mbps</Label><Label x={(r1 + r2) / 2} y={G + (n ? 26 : 34)} color={full ? "#fca5a5" : "#c9d1d9"} bold>{full ? (n ? "saturo" : "intensità 1 o più: la coda cresce senza fine") : `intensità ${num(r.load, 2)}`}</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[text(r.total), "tempo medio di risposta", color], [num(r.load, 2), "intensità sul collegamento"], [full ? "∞" : `${num(1000 * wait(r.load))} ms`, "attesa in coda"]]} />
      <Trace>{fix === "cache" ? `${num(h, 2)} x 0,01 s + ${num(1 - h, 2)} x (2 s + ${full ? "∞" : `${num(wait(r.load), 2)} s`}) = ${text(r.total)}` : `${rate} richieste/s x 1 Mbit / ${link} Mbps = ${num(r.load, 2)}\n2 s + ${full ? "una coda che non finisce" : `${num(wait(r.load), 3)} s`} = ${text(r.total)}`}</Trace>
      <Hint>Con 15 richieste al secondo ritrovi i conti del libro. Poi porta le richieste a 30: con il 40% di hit rate anche la cache non basta più. Quanto deve salire?</Hint>
    </>
  );
}

// ---- 2.2.5: il GET condizionale --------------------------------------------------------------------------------------
const OLD = "Mon, 14 Dec 2026 09:23:24 GMT", NEW = "Fri, 18 Dec 2026 16:02:10 GMT", URL_ = "/foto/piatto-del-giorno.jpg";
function Conditional() {
  const [changed, setChanged] = useState(false), s = useStepper(36, { ms: 190 }), t = s.t / 4;
  const cond = [{ from: "c", to: "s", at: 5.9, took: 0.9, label: "GET, se modificata dopo il 14 dicembre", short: "GET, se…", color: C.cache, text: `GET ${URL_} HTTP/1.1\nHost: ${SITE}\nIf-modified-since: ${OLD}` }, changed
    ? { from: "s", to: "c", at: 6.9, took: 0.9, label: "200 OK, ecco quella nuova", short: "200 + foto", wide: 0.35, text: `HTTP/1.1 200 OK\nLast-Modified: ${NEW}\nContent-Length: 512000\n\n(la foto nuova)` } : { from: "s", to: "c", at: 6.9, took: 0.9, label: "304 Not Modified", short: "304", text: "HTTP/1.1 304 Not Modified\nDate: Tue, 22 Dec 2026 10:15:04 GMT\n\n(corpo vuoto)" }];
  const m = [{ from: "b", to: "c", at: 0, took: 0.9, label: "GET", text: `GET ${URL_} HTTP/1.1\nHost: ${SITE}` }, { from: "c", to: "s", at: 1, took: 0.9, label: "GET", color: C.cache, text: `GET ${URL_} HTTP/1.1\nHost: ${SITE}` }, { from: "s", to: "c", at: 2, took: 0.9, label: "200 OK, la foto", short: "200", wide: 0.35, text: `HTTP/1.1 200 OK\nLast-Modified: ${OLD}\nContent-Length: 512000\n\n(la foto)` }, { from: "c", to: "b", at: 3.1, took: 0.9, label: "la foto", color: C.cache, text: "La cache inoltra la foto al browser, e ne conserva una copia insieme alla data." },
    { from: "b", to: "c", at: 4.9, took: 0.9, label: "GET", text: `(una settimana dopo, da un altro browser)\nGET ${URL_} HTTP/1.1\nHost: ${SITE}` }, ...cond, { from: "c", to: "b", at: 8, took: 0.9, label: changed ? "la foto nuova" : "la copia che avevo", short: changed ? "la nuova" : "la copia", color: C.cache, text: changed ? "La cache sostituisce la sua copia e passa la foto nuova al browser." : "La cache usa la sua copia: adesso sa che è ancora buona." }];
  const last = m.filter((x) => t >= x.at + 0.05).at(-1);
  return (
    <>
      <Toggle label="In quella settimana, sul server, la foto…" value={changed} onChange={(v) => { setChanged(v); s.seek(Math.min(s.t, 18)); s.to(36); }} options={[[false, "è rimasta uguale"], [true, "è stata sostituita"]]} />
      <Timeline label={changed ? "Il server manda la foto nuova" : "Il server risponde 304, senza foto"} t={t} end={9} px={36} top={112} messages={m}
        actors={[{ id: "b", name: "Browser", color: C.client, draw: (x, y, n) => <Laptop x={x} y={y} w={n ? 58 : 88} /> }, { id: "c", name: "Cache", color: C.cache, draw: (x, y, n) => <g><Rack x={x} y={y} h={n ? 62 : 84} color={C.cache} />{t >= 2.9 && <FileCard x={x + (n ? 26 : 48)} y={y} h={n ? 18 : 30} kind="img" seed={changed && t >= 7.8 ? 3 : 7} />}</g> }, { id: "s", name: "Server", color: C.server, draw: (x, y, n) => <g><Rack x={x} y={y} h={n ? 62 : 84} /><FileCard x={x - (n ? 28 : 48)} y={y} h={n ? 18 : 30} kind="img" seed={changed && t >= 4.6 ? 3 : 7} /></g> }]}
        notes={[{ x: "b", at: 4.45, dx: 12, label: "— una settimana dopo —", short: "una settimana dopo", color: "#fcd9a0" }]} />
      <Stepper s={s} />
      <Trace>{last?.text ?? "Premi Avvia."}</Trace>
      <Stats items={[["500 KB", "la prima volta"], [changed ? "500 KB" : "meno di 1 KB", "una settimana dopo", changed ? C.server : C.ok]]} />
    </>
  );
}

// ---- 2.2.6: HTTP/2 -----------------------------------------------------------------------------------------------------
function Share() {
  const [mine, setMine] = useState(1), [others, setOthers] = useState(2), q = quota(mine, others), all = mine + others;
  return (
    <>
      <Slider label="Connessioni del tuo browser" min={1} max={6} value={mine} onChange={setMine} />
      <Slider label="Altri utenti, una a testa" min={1} max={5} value={others} onChange={setOthers} />
      <Scene h={190} label={`Il tuo browser prende ${num(100 * q)}% del collegamento`}>
        {(w, n) => {
          const H = 128, top = 34, sh = H / all, a = n ? 84 : 150, b = w - (n ? 60 : 110);
          return (
            <>
              <rect x={a} y={top - 5} width={b - a} height={H + 10} rx={8} fill="url(#k-steel)" /><rect x={a} y={top} width={b - a} height={H} fill="#05080c" />
              {Array.from({ length: all }, (_, i) => { const me = i < mine, y = top + (i + 0.5) * sh; return <g key={i}><rect x={a} y={top + i * sh + 1} width={b - a} height={sh - 2} fill={me ? C.client : "#3f4956"} opacity={me ? 0.85 : 0.75} /><Flow points={[[a, y], [b, y]]} n={3} s={3 + (i % 3) * 0.5} color="#fff" r={Math.min(3, sh / 5)} back /></g>; })}
              <Laptop x={n ? 40 : 72} y={160} w={n ? 74 : 124} color={C.client}>{(sw, sh2) => <WebPage w={sw} h={sh2} />}</Laptop><Rack x={w - (n ? 26 : 50)} y={164} h={n ? 92 : 124} />
              <Label x={(a + b) / 2} y={22} bold color="#e6edf3">{n ? "Collegamento condiviso" : "Un collegamento condiviso, visto dall'interno"}</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[`${num(100 * q)}%`, "della banda va a te", C.client], [`${num(100 / all)}%`, "a ciascuno degli altri", "#3f4956"]]} />
    </>
  );
}
const FRAME_KB = 16, MBPS = 10, secs = (n) => (n * FRAME_KB * 1024 * 8) / (MBPS * 1e6);
function Frames() {
  const [mux, setMux] = useState(false), [big, setBig] = useState(1000), [ref, w] = useWidth();
  const r = wire({ big, mux }), marks = [...Array(19).keys(), ...Array.from({ length: 20 }, (_, i) => Math.round(18 + ((i + 1) * (r.total - 18)) / 20))], s = useStepper(marks.length - 1, { ms: 190 }), now = marks[s.step], name = (i) => (i ? `Foto ${i}` : "Video"), cells = r.order.slice(0, Math.max(1, Math.floor((w + 4) / 40)));
  const change = (f) => (v) => { f(v); s.restart(); };
  return (
    <>
      <Toggle value={mux} onChange={change(setMux)} options={[[false, "HTTP/1.1", "una risposta alla volta"], [true, "HTTP/2", "frame alternati"]]} />
      <Slider label="Grandezza del video" min={20} max={1000} step={20} value={big} show={`${num(big)} frame`} onChange={setBig} />
      <p className="label" style={{ marginTop: 10 }}>I primi frame che passano sul cavo</p>
      <div className="cells" ref={ref}>{cells.map((i, k) => <svg key={k} width={36} height={30} style={{ opacity: k < now ? 1 : 0.16 }}><rect width={36} height={30} rx={3} fill="#0b0f16" />{i ? <Photo x={2} y={2} w={32} h={26} seed={i} /> : <><rect x={2} y={2} width={32} height={26} fill={C.server} /><path d="M14 9v12l10 -6z" fill="#fff" /></>}</svg>)}</div>
      <div className="rows wide" role="img" aria-label={`Ultima foto completa al frame ${r.lastSmall} su ${r.total}`}>{r.done.map((d, i) => <p key={i}><span>{name(i)}</span><Track parts={[[(r.first[i] - 1) / r.total, Math.min(d, now) / r.total, i ? C.client : C.server]]} /><output>{now >= d ? `frame ${num(d)}` : "…"}</output></p>)}</div>
      <Stepper s={s} />
      <Stats items={[[num(r.lastSmall), "frame prima che le foto siano complete", C.client], [`${num(secs(r.lastSmall), r.lastSmall < 80 ? 2 : 1)} s`, "su una rete da 10 Mbps"], [num(r.total), "frame in tutto"]]} />
      <Hint>Il numero di frame in tutto non cambia: HTTP/2 non fa arrivare prima la pagina intera, fa arrivare prima le cose piccole. Tempi calcolati con frame da 16 KB.</Hint>
    </>
  );
}

// =====================================================================================================================
export const scenes = { oggetti: PageObjects, richieste: Requests, rtt: RttMap, "due-rtt": TwoRtt, cascata: Waterfall, richiesta: Request, risposta: Response, server: MiniServer, cookie: Cookies, proxy: Proxy, campus: Campus, condizionale: Conditional, quota: Share, frame: Frames };

export const checks = [
  { name: "minimo fisico Milano-Virginia sul cavo: circa 75 ms", got: () => lightRtt(KM), want: 75, tol: 1 },
  { name: "libro: 11 oggetti, 11 connessioni", got: () => waterfall({ files: 10, reuse: false }).opened, want: 11 },
  { name: "libro: 2 RTT per oggetto, 22 in tutto", got: () => waterfall({ files: 10, reuse: false }).total, want: 22 },
  { name: "sei in parallelo: 6 RTT", got: () => waterfall({ files: 10, reuse: false, lines: 6 }).total, want: 6 },
  { name: "persistente: 12 RTT", got: () => waterfall({ files: 10 }).total, want: 12 },
  { name: "persistente con pipelining: 3 RTT", got: () => waterfall({ files: 10, pipeline: true }).total, want: 3 },
  { name: "domanda: 5 oggetti in serie, 10 RTT", got: () => waterfall({ files: 4, reuse: false }).total, want: 10 },
  { name: "libro: 200, 301, 400, 404, 505", got: () => [serve(FILES, { method: "GET", path: "/menu.html" }), serve(FILES, { method: "GET", path: "/vecchio-menu.html" }), serve(FILES, { method: "GET", path: "/menu.html", broken: true }), serve(FILES, { method: "GET", path: "/dolci.html" }), serve(FILES, { method: "GET", path: "/menu.html", version: "HTTP/9.9" })].map((x) => x.code), want: [200, 301, 400, 404, 505] },
  { name: "PUT crea, DELETE toglie", got: () => { const a = serve(FILES, { method: "PUT", path: "/dolci.html" }).files; return [!!a["/dolci.html"], !!serve(a, { method: "DELETE", path: "/dolci.html" }).files["/dolci.html"]]; }, want: [true, false] },
  { name: "HEAD: stesse intestazioni, niente corpo", got: () => { const g = serve(FILES, { method: "GET", path: "/menu.html" }), h = serve(FILES, { method: "HEAD", path: "/menu.html" }); return [JSON.stringify(g.head) === JSON.stringify(h.head), h.body]; }, want: [true, ""] },
  { name: "cache: 216 ms la prima volta, 10 la seconda", got: () => [askProxy([], "a").ms, askProxy(["a"], "a").ms], want: [216, 10] },
  { name: "libro: collegamento pieno, attesa senza limite", got: () => response({}).total === Infinity, want: true },
  { name: "libro: 100 Mbps, intensità 0,15 e circa 2 s", got: () => response({ link: 100 }).total, want: 2, tol: 0.01 },
  { name: "libro: hit rate 0,4, intensità 0,6", got: () => +response({ hit: 0.4 }).load.toFixed(2), want: 0.6 },
  { name: "libro: hit rate 0,4, poco più di 1,2 s", got: () => response({ hit: 0.4 }).total, want: 1.21, tol: 0.01 },
  { name: "30 richieste/s e hit rate 0,4: saturo", got: () => response({ rate: 30, hit: 0.4 }).total === Infinity, want: true },
  { name: "6 connessioni contro 2: 75%", got: () => quota(6, 2), want: 0.75 },
  { name: "libro: foto complete al frame 18", got: () => wire({ big: 1000, mux: true }).lastSmall, want: 18 },
  { name: "libro: senza alternanza, al frame 1016", got: () => wire({ big: 1000, mux: false }).lastSmall, want: 1016 },
];

export const lessons = [
  {
    id: "2.2.1", n: "2.2.1", part: P2, title: "Panoramica di HTTP", subtitle: "Pagine, oggetti, URL, e un server senza memoria", pages: "14–17",
    open: `Fino ai primi anni Novanta Internet era un posto per ricercatori e studenti: ci si collegava a computer lontani, si spostavano file, si mandavano e-mail. Poi è arrivato il **Web**, la prima applicazione che ha conquistato il grande pubblico. Sotto c'è un protocollo solo, **HTTP**. La sezione 2.2 lo smonta pezzo per pezzo: qui trovi le idee di base.`,
    blocks: [
      { type: "text", ref: "2.2", title: "Perché il Web ha vinto", body: `Radio e televisione trasmettono quando decidono loro, e tu ti sintonizzi. Il Web funziona **su richiesta** (*on demand*): ricevi quello che vuoi, quando lo vuoi. In più chiunque può pubblicare spendendo quasi niente, link e motori di ricerca aiutano a orientarsi, e moduli, JavaScript e video rendono le pagine interattive. È diventato così la base di altre applicazioni: la webmail, YouTube, molte app del telefono.` },
      { type: "text", ref: "2.2.1", title: "Quattro parole prima di cominciare", body: `**HTTP** (*HyperText Transfer Protocol*) è il protocollo applicativo del Web. Lo realizzano due programmi, un client e un server, che girano su host diversi e si parlano con **messaggi HTTP**. Per capire che cosa si dicono servono alcune parole:

• Una **pagina web** è fatta di **oggetti**. Un oggetto è un file: un documento HTML, un'immagine, un foglio di stile, uno script, un video.
• Quasi ogni pagina ha un **file HTML di base** che cita gli altri. Una pagina con del testo e cinque foto è fatta quindi di **sei oggetti**.
• Ogni oggetto ha un indirizzo, la **URL**, divisa in due parti: l'*hostname*, cioè il nome del server, e il *percorso* del file su quel server.
• Il **browser** (Chrome, Safari, Firefox) è il lato client di HTTP. Il **server web** (Apache, nginx) è il lato server, e conserva gli oggetti.` },
      { type: "scene", id: "oggetti", title: "Una pagina, sei oggetti", intro: "Tocca una parte della pagina e guarda quale file è, e dove sta." },
      { type: "text", title: "Come si parlano", body: `Quando apri una pagina, il browser manda una **richiesta** per ogni oggetto, e il server manda una **risposta** che contiene l'oggetto.

Sotto c'è **TCP**, non UDP. Il client apre una connessione TCP con il server; poi tutti e due leggono e scrivono dal proprio socket, la porta che hai visto in [2.1.2](#2.1.2). Ed ecco il vantaggio di una rete divisa in livelli: HTTP **non si occupa dei dati persi**. Una volta che il messaggio è passato dalla porta è in mano a TCP, e arriva intero.` },
      { type: "scene", id: "richieste", fig: "2.6", title: "Richieste e risposte" },
      { type: "text", title: "Un protocollo senza memoria", body: `Il server manda i file **senza ricordare niente di chi li ha chiesti**. Un protocollo così si dice **stateless**, senza stato. Sembra un difetto, ma rende i server molto più semplici: non c'è niente da tenere aggiornato per ogni utente. Quando un sito ha davvero bisogno di riconoscerti usa i cookie, in [2.2.4](#2.2.4).

Per il resto il Web è un client-server da manuale: il server è sempre acceso, ha un indirizzo IP fisso, e può servire milioni di browser.` },
      { type: "text", title: "Le versioni", body: `**HTTP/1.0** è dei primi anni Novanta. **HTTP/1.1** è del 1997, e nel 2020 trasportava ancora la maggior parte del traffico. **HTTP/2** è del 2015. Nelle prossime sezioni il libro ragiona su 1.0 e 1.1; HTTP/2 arriva in [2.2.6](#2.2.6).` },
      { type: "check", id: "c-oggetti", q: "Una pagina ha un file HTML, un foglio di stile, due script e sei foto. Quante richieste HTTP servono per averla tutta?", answer: 1, options: [
        ["1", "Con una sola richiesta arriva il file HTML. Gli altri oggetti sono file separati, e il browser li chiede uno per uno."],
        ["10", "Una per oggetto: 1 + 1 + 2 + 6."],
        ["6", "Queste sono solo le foto. Anche HTML, CSS e script sono oggetti."]] },
      { type: "work", body: "«Senza memoria» è il motivo per cui puoi mettere dieci copie identiche del tuo backend dietro un bilanciatore: se nessuna ricorda niente fra una richiesta e l'altra, può rispondere una qualunque." },
    ],
    recap: ["Una pagina è fatta di oggetti, ognuno con la sua URL. Ogni oggetto è una richiesta.", "HTTP usa TCP, quindi non deve occuparsi delle perdite.", "Il server non ricorda le richieste precedenti: HTTP è stateless."],
    words: [["HTTP (HyperText Transfer Protocol)", "Il protocollo con cui browser e server web si scambiano le pagine."], ["Pagina web, oggetto", "Una pagina è un insieme di file; ogni file è un oggetto."], ["File HTML di base", "Il documento che contiene il testo e cita tutti gli altri oggetti."], ["URL", "L'indirizzo di un oggetto: hostname del server e percorso del file."], ["Browser, server web", "I programmi che realizzano il lato client e il lato server di HTTP."], ["Stateless", "Senza stato: chi risponde non conserva niente delle richieste passate."]],
  },
  {
    id: "2.2.2", n: "2.2.2", part: P2, title: "Connessioni non persistenti e persistenti", subtitle: "Quanto costa aprire una connessione, e perché conviene tenerla", pages: "17–20",
    open: `Una pagina è fatta di molti oggetti, e ognuno richiede una domanda e una risposta. Tutto passa su TCP, che prima di trasportare qualcosa deve aprire una connessione. Chi progetta un'applicazione deve quindi decidere: **una connessione nuova per ogni oggetto, oppure una sola per tutti?** Sembra un dettaglio. Da questa scelta dipende quanto aspetta chi sta dall'altra parte dell'oceano.`,
    blocks: [
      { type: "text", ref: "2.2.2", title: "Le due possibilità", body: `Se ogni richiesta, con la sua risposta, viaggia su una connessione TCP tutta sua, le connessioni sono **non persistenti**. Se passano tutte sulla stessa, la connessione è **persistente**. È una scelta che riguarda qualunque applicazione che usi TCP. HTTP sa fare tutte e due le cose: di norma usa connessioni persistenti, ma client e server si possono configurare diversamente.` },
      { type: "text", ref: "2.2.2+1", title: "HTTP con connessioni non persistenti", body: `Prendi una pagina con un file HTML e 10 foto, tutti sullo stesso server: 11 oggetti. Ecco che cosa succede.

1. Il client apre una connessione TCP con il server, sulla porta 80. Ai due estremi c'è un socket.
2. Attraverso il suo socket manda la richiesta HTTP, con il percorso del file.
3. Il server riceve la richiesta, prende il file dalla memoria o dal disco, lo mette in una risposta e la spedisce.
4. Il server dice a TCP di chiudere. TCP lo fa davvero solo quando è sicuro che il client abbia ricevuto tutto.
5. Il client riceve la risposta, legge l'HTML e ci trova i riferimenti alle 10 foto.
6. I primi quattro passi si ripetono **per ogni foto**.

Ogni connessione trasporta una richiesta e una risposta, poi finisce. Per questa pagina ne servono **11**. HTTP/1.0 funzionava così. Come la pagina venga poi disegnata non riguarda HTTP: due browser possono mostrarla in modo un po' diverso.` },
      { type: "text", title: "L'unità di misura: il round-trip time", body: `Quanto tempo ci vuole? Per fare i conti serve il **round-trip time (RTT)**: il tempo che un piccolo pacchetto impiega per andare dal client al server **e tornare**. Dentro c'è tutto quello che lo rallenta: il viaggio lungo i cavi, le code nei router, l'elaborazione in ogni macchina.` },
      { type: "scene", id: "rtt", title: "Un RTT fra Milano e la Virginia" },
      { type: "text", title: "Due RTT per ogni file", body: `Adesso clicca su un link e conta. TCP apre la connessione con una **stretta di mano in tre tempi**: il client manda un piccolo messaggio, il server risponde, il client conferma. I primi due prendono **1 RTT**. La conferma parte insieme alla richiesta HTTP; la richiesta va, la risposta torna, e se ne va **un altro RTT**. Resta da aggiungere il tempo per trasmettere tutti i bit del file.` },
      { type: "scene", id: "due-rtt", fig: "2.7", title: "Il conto per un file" },
      { type: "text", title: "In serie o in parallelo", body: `Finora non abbiamo detto se le 10 foto si scaricano una dopo l'altra o più insieme. I browser possono aprire **più connessioni in parallelo** e chiedere parti diverse della pagina nello stesso momento. L'attesa totale si accorcia.` },
      { type: "text", ref: "2.2.2+2", title: "HTTP con connessioni persistenti", body: `Le connessioni usa e getta hanno due difetti. **Pesano sui server**: per ognuna, da tutte e due le parti, bisogna riservare buffer e variabili di TCP, e un server ha centinaia di client insieme. **Fanno perdere tempo**: ogni oggetto paga 2 RTT, e uno serve solo ad aprire.

Con HTTP/1.1 il server **lascia aperta la connessione** dopo aver risposto. Dalla stessa connessione passano tutti gli oggetti della pagina, e anche altre pagine dello stesso server. Il server la chiude quando resta inutilizzata per un certo tempo, che si può configurare.

In più il client può mandare le richieste una dietro l'altra, senza aspettare le risposte. Si chiama **pipelining**.` },
      { type: "scene", id: "cascata", title: "La stessa pagina, quattro modi" },
      { type: "today", body: "Per il libro il comportamento normale di HTTP/1.1 è connessione persistente con pipelining. In pratica [nessun browser moderno attiva il pipelining](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Connection_management_in_HTTP_1.x). Il problema è stato risolto in un altro modo, con [HTTP/2](#2.2.6)." },
      { type: "check", id: "c-rtt", q: "Un file HTML e 4 foto, connessioni non persistenti, una alla volta. Quanti RTT servono, senza contare la trasmissione?", answer: 2, options: [
        ["5", "Hai contato solo le richieste. Ogni oggetto paga anche l'RTT per aprire la sua connessione."],
        ["6", "È il conto con una connessione persistente: 1 per aprirla e 5 richieste."],
        ["10", "Cinque oggetti, 2 RTT ciascuno: uno per aprire la connessione, uno per chiedere e ricevere."]] },
      { type: "work", body: "Nella scheda Network del browser vedi gli stessi pezzi: *Initial connection* è l'RTT per aprire, *Waiting for server response* è l'RTT della richiesta più il tempo che ci mette il tuo backend. Se il primo si ripete a ogni riga, stai sprecando connessioni." },
    ],
    recap: ["RTT: il tempo di andata e ritorno di un piccolo pacchetto.", "Ogni file su una connessione nuova costa 2 RTT più la trasmissione.", "Una connessione persistente paga l'apertura una volta sola, e pesa meno sul server."],
    words: [["Connessione non persistente", "Trasporta una richiesta e una risposta, poi si chiude."], ["Connessione persistente", "Resta aperta e trasporta molte richieste e risposte."], ["Round-trip time (RTT)", "Il tempo che un piccolo pacchetto impiega per andare dal client al server e tornare."], ["Stretta di mano in tre tempi", "Lo scambio di tre messaggi con cui TCP apre una connessione."], ["Pipelining", "Mandare più richieste di seguito senza aspettare le risposte."]],
  },
  {
    id: "2.2.3", n: "2.2.3", part: P2, title: "Il formato dei messaggi HTTP", subtitle: "Una richiesta e una risposta, riga per riga", pages: "20–24",
    open: `Sai *quando* partono i messaggi. Adesso aprine uno. HTTP ne ha due tipi, **richiesta** e **risposta**, e tutti e due sono testo normale: li puoi leggere a occhio. Sapere che cosa c'è scritto in ogni riga è la base per capire qualunque problema passi dal Web.`,
    blocks: [
      { type: "text", ref: "2.2.3", title: "Lo stesso schema per tutti e due", body: `Il formato è fissato negli RFC di HTTP. I due messaggi si somigliano: una prima riga che dice di che cosa si tratta, alcune righe *nome: valore*, una riga vuota, e il contenuto.` },
      { type: "text", ref: "2.2.3+1", title: "La richiesta", body: `Eccone una completa. È corta: può avere molte più righe, oppure solo la prima.` },
      { type: "scene", id: "richiesta", fig: "2.8", title: "Smonta una richiesta", intro: "Tocca una parte per sapere che cosa dice." },
      { type: "text", title: "I metodi", body: `Il metodo dice che cosa vuoi fare con l'oggetto indicato nella URL.

| Metodo | Che cosa chiede | Quando si usa
| \`GET\` | dammi questo oggetto | quasi sempre
| \`POST\` | dammi una pagina che dipende dai dati che ti mando nel corpo | quando si compila un modulo
| \`HEAD\` | come GET, ma mandami solo le intestazioni | per fare controlli
| \`PUT\` | salva l'oggetto che ti mando a questo indirizzo | per pubblicare file
| \`DELETE\` | cancella questo oggetto | per togliere file

Un modulo non usa per forza POST. Spesso usa GET, e mette quello che hai scritto **dentro la URL**, dopo un punto interrogativo: \`${SITE}/cerca?piatto=pizza\`. Di indirizzi così ne vedi tutti i giorni.` },
      { type: "text", ref: "2.2.3+2", title: "La risposta", body: `La risposta ha tre parti: una riga di stato, le intestazioni, e il **corpo** (*entity body*), che contiene l'oggetto.` },
      { type: "scene", id: "risposta", fig: "2.9", title: "Smonta una risposta" },
      { type: "text", title: "I codici di stato", body: `Il codice nella prima riga dice com'è andata. I più comuni:

• \`200 OK\`: tutto bene, l'oggetto è nella risposta.
• \`301 Moved Permanently\`: l'oggetto si è spostato per sempre. Il nuovo indirizzo è nell'intestazione \`Location\`, e il browser ci va da solo.
• \`400 Bad Request\`: il server non ha capito la richiesta.
• \`404 Not Found\`: su questo server il documento non c'è.
• \`505 HTTP Version Not Supported\`: il server non parla la versione di HTTP richiesta.` },
      { type: "scene", id: "server", title: "Un piccolo server da interrogare", intro: "Componi una richiesta, spediscila e leggi la risposta." },
      { type: "text", title: "Prova con un server vero", body: `Il libro ti fa aprire una connessione con Telnet e scrivere la richiesta a mano. Oggi è più comodo \`curl\`: con \`curl -v http://example.com\` vedi la richiesta nelle righe che cominciano con \`>\` e la risposta in quelle con \`<\`. Con \`curl -I\` il metodo è HEAD, e arrivano solo le intestazioni.` },
      { type: "text", title: "Chi decide quali righe mettere", body: `Le intestazioni possibili sono molte di più di quelle viste qui. Il browser sceglie quali mandare in base al suo tipo e alla versione, alle preferenze dell'utente, come la lingua, e a quello che ha già in cache. I server fanno lo stesso: prodotti, versioni e configurazioni diverse mandano righe diverse.` },
      { type: "check", id: "c-codice", q: "Apri un vecchio link salvato e ti ritrovi su un indirizzo diverso, senza aver fatto niente. Quale codice ha ricevuto per primo il browser?", answer: 2, options: [
        ["200", "Quello è arrivato dopo, dal nuovo indirizzo. Prima il server ha dovuto dire dov'era finito l'oggetto."],
        ["404", "Con un 404 ti saresti fermato su una pagina di errore."],
        ["301", "L'oggetto si è spostato: il browser legge `Location` e fa da solo una seconda richiesta."]] },
      { type: "work", body: "Se una pagina della tua app React funziona navigando dai link ma dà 404 quando ricarichi, il motivo è qui: ricaricando parte una vera `GET /quella-pagina`, e sul server quel file non esiste. Va configurato per rispondere con `index.html`." },
    ],
    recap: ["Prima riga, intestazioni, riga vuota, corpo: vale per richieste e risposte.", "La riga di richiesta dice metodo, URL e versione. Quella di stato dice versione, codice e frase.", "200 tutto bene, 301 spostato, 400 non capito, 404 non c'è, 505 versione non supportata."],
    words: [["Riga di richiesta (request line)", "La prima riga di una richiesta: metodo, URL, versione."], ["Righe di intestazione (header lines)", "Le righe *nome: valore* che danno informazioni sul messaggio."], ["Riga di stato (status line)", "La prima riga di una risposta: versione, codice, frase."], ["Corpo (entity body)", "Il contenuto del messaggio, dopo la riga vuota."], ["Metodo", "L'azione richiesta: GET, POST, HEAD, PUT, DELETE."]],
  },
  {
    id: "2.2.4", n: "2.2.4", part: P2, title: "L'interazione fra utente e server: i cookie", subtitle: "Come farsi riconoscere da chi non ha memoria", pages: "24–27",
    open: `HTTP non ha memoria: per il server ogni richiesta è la prima. È comodo per chi costruisce server, che così reggono migliaia di connessioni insieme. Ma un sito spesso **ha bisogno di sapere chi sei**: per farti entrare in un'area riservata, per tenere il carrello, per mostrarti cose diverse. La soluzione è stata aggiunta sopra HTTP senza cambiarlo: i **cookie**.`,
    blocks: [
      { type: "text", ref: "2.2.4", title: "Quattro pezzi", body: `Il meccanismo dei cookie è fatto di quattro parti:

1. una riga \`Set-cookie\` nella **risposta** del server;
2. una riga \`Cookie\` nelle **richieste** del browser;
3. un **file dei cookie** sul computer dell'utente, gestito dal browser;
4. un **database** dietro al sito.` },
      { type: "scene", id: "cookie", fig: "2.10", title: "Una cliente che il server non conosce", intro: "Segui il numero: nasce nel database, finisce nel browser, e torna indietro ogni volta." },
      { type: "text", title: "Un numero, non un nome", body: `Il sito non sa per forza come si chiama Giulia. Sa però **quali pagine ha visto l'utente 1905, in che ordine e a che ora**. Con queste informazioni tiene il carrello e propone altri libri.

Se un giorno Giulia si registra, con nome, indirizzo e carta di credito, il sito collega quei dati al numero, e quindi a tutto quello che ha fatto prima. Per questo la volta dopo può comprare con un clic, senza riscrivere niente.` },
      { type: "text", title: "Una sessione sopra un protocollo senza memoria", body: `I cookie creano così uno strato di **sessione** sopra HTTP, che resta senza stato. Quando entri nella webmail, il browser manda il cookie con ogni richiesta, e il server sa che sei sempre tu finché non esci.` },
      { type: "text", title: "Il rovescio della medaglia", body: `I cookie semplificano la vita, ma sono anche un problema di **privacy**. Unendo il numero ai dati che inserisci, un sito può imparare molto su di te, e può vendere quello che sa ad altri. È il motivo dei banner che chiedono il consenso.` },
      { type: "check", id: "c-cookie", q: "Giulia cancella tutti i cookie dal browser e riapre il negozio. Che cosa trova?", answer: 2, options: [
        ["Tutto come prima, perché i dati sono sul server", "I dati sì, ma il filo che li collegava a lei era il numero nel suo browser."],
        ["Il carrello vuoto, ma con il suo nome", "Anche il nome sta nella riga 1905, quella che nessuno sa più ritrovare."],
        ["Un sito che non la riconosce", "La riga 1905 nel database c'è ancora, ma il browser non manda più quel numero. Per il server è un'utente nuova."]] },
      { type: "work", body: "Il cookie di sessione del tuo login è questo meccanismo. Mettigli sempre `HttpOnly` (JavaScript non lo può leggere), `Secure` (viaggia solo cifrato) e `SameSite` (non parte dalle richieste fatte da altri siti)." },
    ],
    recap: ["Il server crea un numero e lo manda con `Set-cookie`. Il browser lo rimanda con `Cookie`.", "I dati stanno nel database del sito. Nel browser c'è solo la chiave per ritrovarli.", "Permettono sessioni e carrelli, e anche di seguire le abitudini di una persona."],
    words: [["Cookie", "Un'etichetta che il server dà al browser e che il browser ripresenta a ogni richiesta."], ["Sessione", "L'insieme delle richieste che il server riconosce come fatte dallo stesso utente."]],
  },
  {
    id: "2.2.5", n: "2.2.5", part: P2, title: "Web caching", subtitle: "Una copia vicina vale più di una strada più larga", pages: "27–31",
    open: `Ogni richiesta dall'Italia alla Virginia paga almeno un viaggio di andata e ritorno. Ma se una tua collega ha appena scaricato lo stesso file, **perché rifare tutta la strada?** Basta tenerne una copia vicino. È l'idea della cache. In questa sezione prima la vedi funzionare, poi fai i conti: conviene di più una cache o più banda?`,
    blocks: [
      { type: "text", ref: "2.2.5", title: "Che cos'è una cache web", body: `Una **cache web**, chiamata anche **proxy server**, è una macchina che risponde alle richieste HTTP **al posto del server di origine**, cioè di quello che possiede davvero i file. Ha un suo disco, dove tiene copie degli oggetti chiesti di recente. Il browser si può configurare perché mandi sempre a lei le sue richieste. Allora succede questo:

1. Il browser apre una connessione TCP con la cache e le chiede l'oggetto.
2. La cache guarda se ne ha una copia. Se c'è, la manda subito.
3. Se non c'è, apre lei una connessione con il server di origine e chiede l'oggetto.
4. Quando lo riceve ne salva una copia sul disco, e lo inoltra al browser.` },
      { type: "scene", id: "proxy", fig: "2.11", title: "Due colleghe, una cache", intro: "I cassetti sono il disco della cache. All'inizio è vuoto." },
      { type: "text", title: "Server e client insieme", body: `Una cache fa **due mestieri**. Verso il browser è un server: riceve richieste e manda risposte. Verso il server di origine è un client: manda richieste e riceve risposte. Di solito la installa un provider per i suoi abbonati, oppure un'università o un'azienda nella propria rete.` },
      { type: "text", title: "Perché si usa", body: `Per due motivi. Il primo: **risposte più veloci**, soprattutto quando la strada fino al server di origine è molto più stretta di quella fino alla cache. Il secondo: **meno traffico sul collegamento verso Internet**. L'azienda può rimandare l'acquisto di altra banda, e tutta la rete ne guadagna.` },
      { type: "text", title: "Facciamo i conti: il collegamento è pieno", body: `Un'azienda ha una rete interna veloce, da 100 Mbps, collegata a Internet da un tratto da **15 Mbps**. Un oggetto pesa in media 1 Mbit, e dai browser partono **15 richieste al secondo**. Dal lato Internet, fra l'arrivo di una richiesta e quello della risposta passano in media 2 secondi.

L'attesa totale è la somma di tre ritardi: rete interna, collegamento, Internet. Per i primi due conta l'**intensità di traffico**, cioè quanta della capacità è occupata:

• rete interna: 15 richieste/s × 1 Mbit / 100 Mbps = **0,15**. Il ritardo è trascurabile.
• collegamento: 15 richieste/s × 1 Mbit / 15 Mbps = **1**. È pieno.

Quando l'intensità si avvicina a 1 la coda si allunga senza limite, e l'attesa diventa di minuti. Bisogna fare qualcosa.` },
      { type: "text", title: "Due rimedi a confronto", body: `**Comprare banda.** Con 100 Mbps l'intensità scende a 0,15, la coda sparisce e resta il ritardo di Internet: circa **2 secondi**. Funziona, ma costa.

**Installare una cache.** La parte di richieste che trova l'oggetto in cache si chiama **hit rate**, e di solito sta fra 0,2 e 0,7. Prendi 0,4. Il 40% delle richieste è servito in circa 10 ms senza uscire dall'azienda. L'altro 60% passa dal collegamento, che scende a intensità 0,6 e torna scorrevole. Il tempo medio è 0,4 × 0,01 s + 0,6 × 2,01 s: **poco più di 1,2 secondi**. È meno che con la banda in più, e spendendo molto meno: per una cache bastano un PC economico e software libero.` },
      { type: "scene", id: "campus", fig: ["2.12", "2.13"], title: "Più banda o una cache?", caption: "I file che si accumulano davanti al collegamento sono la coda." },
      { type: "text", title: "Dalle cache alle CDN", body: `Le cache contano ancora di più grazie alle **CDN**, *Content Distribution Network*: aziende che ne installano tantissime in giro per il mondo, così gran parte del traffico resta vicino a chi lo chiede. Alcune sono condivise da molti clienti, come Akamai; altre servono un'azienda sola, come quelle di Google e Netflix. Ci torniamo in [2.6.3](#2.6.3).` },
      { type: "check", id: "c-hit", q: "La cache ha un hit rate del 40%. Di quanto si riduce il traffico sul collegamento verso Internet?", answer: 1, options: [
        ["Del 60%", "Il 60% è quello che continua a passare, perché la cache non ce l'ha."],
        ["Del 40%", "Ogni richiesta soddisfatta dalla cache è una richiesta che non esce. Per questo l'intensità scende da 1 a 0,6."],
        ["Di niente: la cache sta dentro la rete", "Proprio perché sta dentro, quello che si trova lì non deve uscire."]] },
      { type: "rule", body: "La banda allarga la strada. Una cache evita il viaggio." },
    ],
    recap: ["Una cache risponde al posto del server di origine con le copie che ha sul disco.", "È un server verso i browser e un client verso l'origine.", "Con un hit rate di 0,4 una cache batte un collegamento sette volte più veloce: 1,2 secondi contro 2."],
    words: [["Cache web (proxy server)", "Una macchina che conserva copie degli oggetti e risponde al posto dell'origine."], ["Server di origine", "Il server che possiede davvero l'oggetto."], ["Hit rate", "La frazione di richieste che trova l'oggetto in cache."], ["Intensità di traffico", "Quanta parte della capacità di un collegamento è occupata. Vicino a 1 le code esplodono."], ["CDN (Content Distribution Network)", "Una rete di cache distribuite in molti luoghi."]],
  },
  {
    id: "2.2.5b", n: "2.2.5", part: P2, title: "Il GET condizionale", subtitle: "Come sapere se la copia è ancora buona", pages: "31–32",
    open: `Una copia vicina è comoda, ma ha un difetto: **può essere vecchia**. Mentre la cache conservava la sua, qualcuno può aver cambiato l'originale sul server. Riscaricare tutto ogni volta renderebbe inutile la cache. Fidarsi a occhi chiusi vuol dire mostrare cose superate. HTTP offre una via di mezzo: chiedere soltanto *«è cambiato?»*.`,
    blocks: [
      { type: "text", ref: "2.2.5+1", title: "Una richiesta con un «se»", body: `Si chiama **GET condizionale**. È una richiesta normale con due caratteristiche: usa il metodo \`GET\`, e contiene l'intestazione \`If-modified-since\`, *se modificato dopo il…*. In pratica dice al server: mandami l'oggetto **solo se** è cambiato dopo questa data.` },
      { type: "scene", id: "condizionale", title: "La stessa foto, una settimana dopo", intro: "Decidi tu che cosa è successo sul server nel frattempo. Sotto la figura leggi il messaggio che sta passando." },
      { type: "text", title: "Il trucco è conservare la data", body: `La prima volta la cache ha salvato **insieme alla foto anche la data** che il server aveva scritto in \`Last-Modified\`. Una settimana dopo la rimanda identica in \`If-modified-since\`.

Se nel frattempo non è cambiato niente, il server risponde \`304 Not Modified\` **con il corpo vuoto**. Rimandare la foto sarebbe stato uno spreco di banda e di tempo, tanto più grande quanto più pesa il file. Il 304 dice alla cache: la tua copia va ancora bene, usala.` },
      { type: "check", id: "c-304", q: "Il server risponde 304. Quanto si è risparmiato rispetto a scaricare di nuovo il file?", answer: 1, options: [
        ["Tutto: non c'è stato nessuno scambio", "La domanda e la risposta hanno comunque attraversato la rete. Un RTT si è speso lo stesso."],
        ["La trasmissione del file, ma non il viaggio", "Si risparmiano i byte. L'attesa di un'andata e ritorno resta: su un file piccolo e un server lontano, è la parte più grossa."],
        ["Niente: il 304 contiene il file", "Il corpo di un 304 è vuoto. È proprio lì il vantaggio."]] },
      { type: "work", body: "Accanto alla data oggi si usa l'**ETag**, un'impronta del contenuto che il browser rimanda in `If-None-Match`. E con `Cache-Control: max-age` il server dice per quanto tempo non serve nemmeno chiedere. È la coppia che imposti quando pubblichi un frontend: [no-cache per l'HTML, un anno per i file con l'hash nel nome](https://web.dev/articles/http-cache)." },
    ],
    recap: ["Una copia in cache può essere vecchia.", "Il GET condizionale manda la data della copia in `If-modified-since`.", "Se l'oggetto non è cambiato arriva un 304 vuoto, altrimenti un 200 con l'oggetto nuovo."],
    words: [["GET condizionale", "Una GET con `If-modified-since`: manda l'oggetto solo se è cambiato."], ["304 Not Modified", "La risposta che conferma che la copia è ancora buona, senza rimandarla."]],
  },
  {
    id: "2.2.6", n: "2.2.6", part: P2, title: "HTTP/2", subtitle: "Una connessione sola, senza fila", pages: "32–35",
    open: `HTTP/1.1 è del 1997. Con le connessioni persistenti una pagina intera passa su una sola connessione TCP, e sembra la soluzione perfetta. Ma chi scrive browser ha scoperto presto il problema: **su una strada a corsia unica basta un camion per fermare tutti**. HTTP/2, standard dal 2015, è nato soprattutto per questo.`,
    blocks: [
      { type: "text", ref: "2.2.6", title: "Che cosa cambia, e che cosa no", body: `HTTP/2 si è diffuso in fretta: nel 2020 lo supportavano tutti i browser principali e più del 40% dei dieci milioni di siti più visitati. L'obiettivo è ridurre l'attesa che l'utente percepisce. Permette di mescolare più richieste e risposte sulla stessa connessione, di dare delle priorità, di spedire oggetti prima che vengano chiesti, e comprime le intestazioni.

**Non cambia** quello che hai imparato finora: metodi, codici di stato, URL e intestazioni sono gli stessi. Cambia come i dati vengono impacchettati e trasportati.` },
      { type: "text", title: "Il problema: chi è in testa blocca la fila", body: `Prendi una pagina con un video grande in alto e molte foto piccole sotto, su una rete lenta. Con una connessione sola, HTTP/1.1 manda le risposte **una alla volta**: il video passa per primo e ci mette molto, le foto aspettano dietro. Si chiama **head-of-line blocking** (HOL blocking): chi è in testa alla fila blocca tutti gli altri.

I browser lo aggirano aprendo **più connessioni TCP in parallelo**, spesso fino a sei: le foto passano accanto al video.` },
      { type: "text", title: "Un secondo motivo per aprirne sei", body: `C'è anche un vantaggio meno nobile. Il controllo di congestione di TCP, a grandi linee, cerca di dare a **ogni connessione** la stessa parte di banda: con *n* connessioni, 1/*n* ciascuna. Chi ne apre sei prende sei parti invece di una.` },
      { type: "scene", id: "quota", title: "Barare con le connessioni" },
      { type: "text", title: "Tornare a una connessione sola", body: `Per i server ogni connessione costa memoria, e se tutti ne aprono molte il controllo di congestione non funziona più come dovrebbe. HTTP/2 vuole quindi ridurle, possibilmente **a una**. Ma allora la fila va risolta in un altro modo.` },
      { type: "text", ref: "2.2.6+1", title: "La soluzione: spezzare e alternare", body: `HTTP/2 divide ogni messaggio in pezzi piccoli, i **frame**, e li **alterna** sulla stessa connessione. Prendi un video da 1.000 frame e 8 foto da 2 frame l'una. Parte un frame del video, poi il primo di ogni foto; un altro frame del video, poi il secondo di ogni foto. Dopo **18 frame** le foto sono tutte complete. Senza alternanza lo sarebbero state dopo **1.016**.` },
      { type: "scene", id: "frame", title: "Un video e otto foto sullo stesso cavo" },
      { type: "text", title: "Chi fa il lavoro", body: `Se ne occupa uno strato apposito dentro HTTP/2, il *framing sub-layer*. Il server spezza ogni risposta: le intestazioni diventano un frame, il corpo uno o più. Poi li alterna con quelli delle altre risposte. Il browser li rimette insieme, e da lì in avanti tutto procede come sempre. Vale anche nell'altro senso, per le richieste.

I frame sono scritti in **binario** e non in testo: si leggono più in fretta, occupano un po' meno spazio e lasciano meno posto agli errori.` },
      { type: "text", ref: "2.2.6+2", title: "Priorità e server push", body: `**Priorità.** Il client può dare a ogni richiesta un **peso fra 1 e 256**, e indicare da quale altra dipende. Il server spedisce prima i frame delle risposte più importanti.

**Server push.** Dal file HTML si capisce già quali oggetti serviranno. Il server può quindi mandarli **prima che il browser li chieda**, e far risparmiare l'attesa di quelle richieste.` },
      { type: "today", body: "Nessuna delle due è andata come si sperava. Quel sistema di priorità è stato [abbandonato nel 2022](https://datatracker.ietf.org/doc/html/rfc9218.html) a favore di uno più semplice, e il push è [disattivato in Chrome dalla versione 106](https://developer.chrome.com/blog/removing-push), dello stesso anno." },
      { type: "text", ref: "2.2.6+3", title: "HTTP/3", body: `Resta una fila che HTTP/2 non può evitare, quella di TCP: se un pacchetto si perde, TCP trattiene anche quelli arrivati dopo, di **tutti** gli oggetti. L'hai visto in [2.1.4](#2.1.4).

**QUIC** è un nuovo trasporto costruito nel livello applicativo, sopra UDP. Alterna i messaggi per conto suo, controlla ogni flusso separatamente e apre le connessioni più in fretta. **HTTP/3** è la versione di HTTP pensata per QUIC: molto di quello che fa HTTP/2 passa a lui, e il protocollo diventa più semplice.` },
      { type: "today", body: "Il libro descrive HTTP/3 come una bozza. È uno standard dal 2022 ([RFC 9114](https://www.rfc-editor.org/rfc/rfc9114)), e a marzo 2026 lo usava il [38,6% dei siti](https://w3techs.com/technologies/breakdown/ce-http3/web_server)." },
      { type: "check", id: "c-http2", q: "Attivi HTTP/2 su una pagina con un video e otto foto. Che cosa succede al momento in cui *tutto* è stato scaricato?", answer: 0, options: [
        ["Quasi niente", "I byte sono gli stessi e il cavo è lo stesso. Cambia l'ordine: le foto arrivano subito invece che alla fine, ed è quello che l'utente nota."],
        ["Arriva molto prima", "Il cavo non è diventato più veloce. HTTP/2 cambia l'ordine in cui passano i pezzi, non quanti sono."],
        ["Arriva più tardi, perché i frame pesano", "Un po' di peso in più c'è, ma è trascurabile."]] },
      { type: "work", body: "Con HTTP/2 due vecchi trucchi non servono più, e spesso peggiorano le cose: unire tutto in un unico file enorme, e distribuire le immagini su più domini per avere più connessioni." },
    ],
    recap: ["HTTP/1.1 su una connessione: chi è in testa blocca gli altri.", "I browser aprono fino a sei connessioni, anche per prendersi più banda.", "HTTP/2 spezza i messaggi in frame e li alterna su una connessione sola: 18 frame invece di 1.016.", "HTTP/3 fa lo stesso sopra QUIC, e toglie anche la fila di TCP."],
    words: [["Head-of-line (HOL) blocking", "Un messaggio lungo in testa alla fila fa aspettare tutti quelli dietro."], ["Frame", "Un pezzo piccolo di messaggio, l'unità che HTTP/2 alterna sulla connessione."], ["Server push", "Il server manda oggetti prima che il client li chieda."], ["QUIC", "Un trasporto costruito sopra UDP, su cui gira HTTP/3."]],
  },
];

export const style = `
.tut .url{margin:16px 0 0;max-width:none;font:clamp(15px,2.2vw,20px)/1.5 "JetBrains Mono",monospace;overflow-wrap:anywhere}.tut .url span{color:var(--dim)}.tut .url b{color:#cbb8ff}.tut .url i{color:#9cc9ff;font-style:normal}.tut .urlkey{display:flex;flex-wrap:wrap;gap:4px 24px;margin:4px 0 0;font-size:14px}.tut .urlkey .b{color:#cbb8ff}.tut .urlkey .i{color:#9cc9ff}
.tut .rows{margin-top:14px}.tut .rows p{display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:center;max-width:none;margin:0 0 5px;font-size:14px;color:var(--dim)}.tut .rows.wide p{grid-template-columns:64px 1fr 96px}.tut .rows .axis b{font-weight:400;font-size:13px}.tut .rows .axis span:last-child{display:flex;justify-content:space-between}
.tut .cells{display:flex;gap:4px;height:30px;overflow:hidden}
.tut .two{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:4px}.tut .pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}.tut .pair .trace{min-height:128px}
.tut .link{padding:0 4px;min-height:44px;border:0;background:none;color:var(--blue);font:inherit;text-decoration:underline;cursor:pointer}
@media(max-width:700px){.tut .two,.tut .pair{grid-template-columns:minmax(0,1fr)}.tut .pair .trace{min-height:0}.tut .pair .trace+.trace{margin-top:0}}`;
