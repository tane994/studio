// 8.3, 8.3.1 e 8.3.2: integrità, impronte, MAC
import { useMemo, useState } from "react";
import { C, Hint, Inline, Stats, Stepper, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, Glow, Label, Letter, Scene, along } from "kit";
import { MAPS } from "./maps.js";
import { bitsOf, bytes, hex, md5, sha256, sum4, unhex, xor } from "./crypto.js";
import { Check, Cross, Defs8, HashMill, INK, KeyArt, Land, Sheet, Tap, Who, mono, spot } from "./draw.jsx";

// ---- la rete che crede a tutto: OSPF in piccolo ----------------------------------------------------------------------
const ROADS = [["torino", "milano", 14], ["torino", "genova", 15], ["milano", "genova", 14], ["milano", "verona", 16], ["verona", "venezia", 12], ["verona", "bolzano", 15], ["genova", "firenze", 20], ["firenze", "bologna", 10], ["bologna", "venezia", 14], ["bologna", "verona", 14]];
const LIE = { from: "genova", to: "firenze", cost: 1 };
// Dijkstra. Ogni router annuncia i propri costi, quindi la bugia vale in una direzione sola
export function best(a, b, lie) {
  const cost = (x, y) => (lie && x === LIE.from && y === LIE.to ? LIE.cost : (ROADS.find((r) => (r[0] === x && r[1] === y) || (r[1] === x && r[0] === y)) || [])[2]), names = [...new Set(ROADS.flatMap((r) => r.slice(0, 2)))], dist = { [a]: 0 }, prev = {}, done = new Set();
  while (done.size < names.length) { const u = names.filter((n) => !done.has(n) && dist[n] !== undefined).sort((x, y) => dist[x] - dist[y])[0]; if (!u) break; done.add(u); for (const v of names) { const c = cost(u, v); if (c !== undefined && (dist[v] === undefined || dist[u] + c < dist[v])) { dist[v] = dist[u] + c; prev[v] = u; } } }
  const path = [b]; while (path[0] !== a) path.unshift(prev[path[0]]); return { path, cost: dist[b] };
}
const TOWN = { torino: "Torino", milano: "Milano", genova: "Genova", verona: "Verona", venezia: "Venezia", bolzano: "Bolzano", firenze: "Firenze", bologna: "Bologna" };
function Routers() {
  const [lie, setLie] = useState(true), [check, setCheck] = useState(false), taken = lie && !check, r = best("torino", "venezia", taken), s = useStepper(1, { ms: 2400 }), m = MAPS.nord;
  return (
    <>
      <Toggle label="Trudy manda un messaggio a nome di Genova" value={lie} options={[[true, "«Genova-Firenze costa 1»", "è falso: costa 20"], [false, "Non manda niente"]]} onChange={(v) => { setLie(v); s.restart(); }} />
      <Toggle label="I router controllano chi ha scritto?" value={check} options={[[false, "No"], [true, "Sì"]]} onChange={(v) => { setCheck(v); s.restart(); }} />
      <Scene h={(w) => (w < 620 ? w * 0.542 + 116 : 430)} label={`I pacchetti da Torino a Venezia passano da ${r.path.map((x) => TOWN[x]).join(", ")}`}>
        {(w, _, H) => {
          const p = w < 620, g = { x: p ? 0 : (w - 790) / 2 + 0, y: 0, w: p ? w : 790 }, at = (id) => spot(m, id, g), pts = r.path.map(at), pos = along(pts, ease(s.t)), bad = r.path.includes("firenze"), off = { torino: [0, -14], milano: [0, -16], genova: [-8, 24], verona: [14, -14], venezia: [0, -16], bolzano: [0, -14], firenze: [0, 26], bologna: [-14, -12] };
          return (
            <>
              <Land map={m} {...g} />
              {ROADS.map(([a, b, c]) => { const [x1, y1] = at(a), [x2, y2] = at(b), fake = taken && a === "genova" && b === "firenze", on = r.path.some((n, i) => (n === a && r.path[i + 1] === b) || (n === b && r.path[i + 1] === a)); return <g key={a + b}><path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={on ? (bad ? C.bad : C.ok) : "#6b7a8c"} strokeWidth={on ? 5 : 2.4} strokeLinecap="round" opacity={on ? 0.95 : 0.7} />{(!p || fake) && <g><rect x={(x1 + x2) / 2 - 13} y={(y1 + y2) / 2 - 10} width={26} height={19} rx={4} fill={fake ? "#7f1d1d" : "#0b1016"} stroke={fake ? C.bad : "#4b5665"} /><text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 4.5} textAnchor="middle" fontSize={13} fontWeight={700} fill={fake ? "#fff" : "#c9d1d9"} style={mono}>{fake ? 1 : c}</text></g>}</g>; })}
              {Object.keys(TOWN).map((id) => { const [x, y] = at(id); return <g key={id}><circle cx={x} cy={y} r={p ? 5 : 8} fill="#0b0f16" stroke={r.path.includes(id) ? (bad ? C.bad : C.ok) : "#aab4c1"} strokeWidth={2.4} />{(!p || ["torino", "venezia", "genova", "firenze"].includes(id)) && <Label x={x + (p ? 0 : off[id][0])} y={y + (p ? (id === "firenze" ? 0 : -9) : off[id][1])} color="#c9d1d9">{p && id === "firenze" ? "" : TOWN[id]}</Label>}</g>; })}
              {(() => { const [x, y] = at("firenze"); return <Who id="trudy" x={x + (p ? 24 : 44)} y={y + (p ? 16 : 26)} h={p ? 40 : 62} />; })()}<Letter x={pos[0]} y={pos[1]} w={p ? 18 : 26} color={bad ? C.bad : C.ok} />
              {lie && (() => { const x = p ? w / 2 : g.x + 118, y = p ? w * 0.542 + 58 : 372, cw = p ? w - 16 : 224; return <g><Sheet x={x} y={y} w={cw} h={94} head="firmato: il router di Genova" color={C.bad} lines={["verso Torino 15, Milano 14", "verso Firenze  1"]} opacity={check ? 0.45 : 1} />{check && <Cross x={x + cw / 2 - 28} y={y + 8} r={14} />}</g>; })()}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={taken ? `Per tutti i router la strada migliore adesso costa **${r.cost}**, e passa da Firenze. Trudy è lì, e vede passare il traffico fra Torino e Venezia.` : lie ? `Il messaggio arriva, ma i router scoprono che **Genova non l'ha mai scritto**, e lo buttano. La strada resta quella giusta, che costa ${r.cost}.` : `La strada più corta passa da Milano e Verona, e costa **${r.cost}**.`} /></p>
    </>
  );
}

// ---- la macina -----------------------------------------------------------------------------------------------------------
const DEAR = "Cara Alice, ti devo una spiegazione. Domenica non sono venuto perché il treno era fermo a Verona. Bob";
const TEXTS = { ciao: ["ciao", "cibo"], lettera: [DEAR, DEAR.replace("Domenica", "Domenico")], libro: [`${DEAR} `.repeat(1000), `${DEAR} `.repeat(1000).replace("Domenica", "Domenico")] };
const memo = {};
export const print = (s) => (memo[s] ||= sha256(bytes(s)));
const wrapAt = (s, n) => { const out = [""]; for (const x of s.split(" ")) { if ((out.at(-1) + x).length > n) out.push(""); out[out.length - 1] += `${x} `; } return out; };
function Mill() {
  const [id, setId] = useState("lettera"), [edit, setEdit] = useState(false), [a, b] = TEXTS[id], ha = useMemo(() => print(a), [id]), hb = useMemo(() => print(b), [id]), h = edit ? hb : ha, diff = bitsOf(xor(ha, hb)), n = diff.reduce((x, y) => x + y, 0), text = edit ? b : a, s = useStepper(1, { ms: 1400 }), len = bytes(a).length;
  return (
    <>
      <Toggle label="Che cosa entra" value={id} options={[["ciao", "Una parola", "4 byte"], ["lettera", "Una lettera", "un centinaio di byte"], ["libro", "La lettera, mille volte", "un centinaio di KB"]]} onChange={(v) => { setId(v); s.restart(); }} />
      <Toggle label="Il testo" value={edit} options={[[false, "Originale"], [true, "Con una lettera cambiata", id === "ciao" ? "ciao → cibo" : "Domenica → Domenico"]]} onChange={(v) => { setEdit(v); s.restart(); }} />
      <Scene h={(w) => (w < 620 ? 448 : 268)} label={`L'impronta SHA-256 è ${hex(h)}`}>
        {(w) => {
          const p = w < 620, mx = p ? 118 : w * 0.36, my = p ? 246 : 232, sw = p ? 190 : 214, lines = wrapAt(text, p ? 21 : 24).slice(0, 5), pile = id === "libro" ? 4 : 1, X0 = p ? 14 : w * 0.56, Y0 = p ? 336 : 74, c = p ? 9.9 : 11, f = s.t;
          return (
            <>
              {Array.from({ length: pile }, (_, k) => <Sheet key={k} x={(p ? 112 : 124) + (pile - 1 - k) * 5} y={(p ? 70 : 96) - (pile - 1 - k) * 5} w={sw} h={118} lines={k === pile - 1 ? lines : []} />)}
              <path d={p ? `M${mx} 132v12` : `M${124 + sw / 2 + 8} 96H${mx}V110`} fill="none" stroke="#59636f" strokeWidth={2.4} strokeDasharray="4 5" />
              <HashMill x={mx} y={my} h={p ? 90 : 108} turn={f * 9} ticket={`${hex(h).slice(0, 8)}…`} paper={f} />
              <Label x={p ? 14 : X0} y={p ? 278 : 28} anchor="start" color="#8b949e">sempre 32 byte, cioè 256 bit:</Label>
              {(p ? [0, 1] : [0]).map((r) => <text key={r} x={p ? 14 : X0} y={(p ? 298 : 48) + r * 18} fontSize={13} fontWeight={600} fill="#fcd34d" style={mono} opacity={clamp(f * 2 - 1)}>{p ? hex(h).slice(32 * r, 32 * r + 32) : `${hex(h).slice(0, 40)}…`}</text>)}
              {bitsOf(h).map((v, i) => { const on = edit && diff[i]; return <rect key={i} x={X0 + (i % 32) * c} y={Y0 + Math.floor(i / 32) * c} width={c - 1.4} height={c - 1.4} rx={1.6} fill={on ? "#fcd34d" : v ? "#58a6ff" : "#1f2a36"} opacity={edit && !diff[i] ? 0.4 : 1} />; })}
              <Label x={p ? 14 : X0} y={Y0 + 8 * c + 20} anchor="start" color={edit ? "#fcd34d" : "#8b949e"}>{edit ? `in giallo i ${n} bit diversi dall'originale` : p ? "gli stessi 256 bit, uno per uno" : "gli stessi 256 bit, uno per quadratino"}</Label>
            </>
          );
        }}
      </Scene>
      <Stats items={[[len < 1000 ? `${len} byte` : `${num(len / 1000)} KB`, "entrano"], ["32 byte", "escono", C.cache], ...(edit ? [[`${n} su 256`, "bit cambiati per una lettera sola", C.bad]] : [])]} />
    </>
  );
}

// ---- la cambiale: somma di colonne ------------------------------------------------------------------------------------------
const NOTES = [["100.99", "L'originale", "Bob deve 100,99"], ["500.99", "Cambiare una cifra"], ["900.19", "Il falso del libro"], ["990.10", "Uno ancora migliore"]];
export const iou = (x) => `IOU${x}BOB`;
const Slip = ({ x, y, w, amount, color, title }) => <g><rect x={x - w / 2 + 2} y={y - 27} width={w} height={60} rx={3} fill="#000" opacity={0.35} /><rect x={x - w / 2} y={y - 30} width={w} height={60} rx={3} fill="url(#q-parch)" stroke="#8a7a4a" /><rect x={x - w / 2 + 5} y={y - 25} width={w - 10} height={50} rx={2} fill="none" stroke="#b9a66a" strokeWidth={0.8} strokeDasharray="2 2" /><text x={x - w / 2 + 14} y={y - 8} fontSize={13} fill="#6b5a2a">{title}</text><text x={x} y={y + 17} textAnchor="middle" fontSize={20} fontWeight={700} fill={color} style={mono}>{iou(amount)}</text></g>;
function Iou() {
  const [id, setId] = useState("900.19"), a = iou("100.99"), b = iou(id), sa = sum4(a), sb = sum4(b), same = hex(sa) === hex(sb), fake = id !== "100.99";
  const grid = (s, x, y, cw, sum, tone) => <g>{[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => { const ch = s[4 * r + c], diff = ch !== a[4 * r + c]; return <g key={`${r}${c}`}><rect x={x + c * cw} y={y + r * 38} width={cw - 4} height={34} rx={4} fill={diff ? "#7f1d1d" : "#1a222c"} stroke={diff ? C.bad : "#3a4552"} /><text x={x + c * cw + (cw - 4) / 2} y={y + r * 38 + 15} textAnchor="middle" fontSize={14} fontWeight={700} fill="#fff">{ch}</text><text x={x + c * cw + (cw - 4) / 2} y={y + r * 38 + 29} textAnchor="middle" fontSize={13} fill="#aab4c1" style={mono}>{hex(bytes(ch)).toUpperCase()}</text></g>; }))}<path d={`M${x} ${y + 118}h${4 * cw - 4}`} stroke="#8b98a8" strokeWidth={2} />{sum.map((v, c) => <text key={c} x={x + c * cw + (cw - 4) / 2} y={y + 139} textAnchor="middle" fontSize={17} fontWeight={700} fill={tone(c)} style={mono}>{hex([v]).toUpperCase()}</text>)}</g>;
  return (
    <>
      <Toggle label="La cambiale che Trudy mette al posto di quella vera" value={id} options={NOTES} onChange={setId} />
      <Scene h={(w) => (w < 620 ? 520 : 262)} label={`${a} e ${b}: checksum ${hex(sa)} e ${hex(sb)}`}>
        {(w) => {
          const p = w < 620, cw = p ? 62 : 56, L = p ? w / 2 : w * 0.27, R = p ? w / 2 : w * 0.73, y1 = p ? 40 : 42, y2 = p ? 300 : 42;
          return <><Slip x={L} y={y1} w={p ? 250 : 250} amount="100.99" color="#1b2430" title="Alice ha in mano" />{grid(a, L - 2 * cw + 2, y1 + 46, cw, sa, () => "#86efac")}<Slip x={R} y={y2} w={p ? 250 : 250} amount={id} color={fake ? "#b3261e" : "#1b2430"} title={fake ? "Trudy la sostituisce con" : "la stessa"} />{grid(b, R - 2 * cw + 2, y2 + 46, cw, sb, (c) => (sa[c] === sb[c] ? "#86efac" : "#fca5a5"))}{!p && <Label x={w / 2} y={186} bold size={15} color={same ? "#86efac" : "#fca5a5"}>{same ? "= checksum uguali" : "≠ checksum diversi"}</Label>}{!p && <Label x={w / 2} y={206} color="#8b949e">somma per colonne</Label>}</>;
        }}
      </Scene>
      <Stats items={[[hex(sb).toUpperCase().replace(/../g, "$& ").trim(), same ? "checksum: uguale all'originale" : "checksum: è cambiato", same ? C.bad : C.ok], [`${hex(sha256(bytes(b))).slice(0, 8)}…`, fake ? `SHA-256: l'originale fa ${hex(sha256(bytes(a))).slice(0, 8)}…` : "SHA-256", C.ok]]} />
      <p className="now"><Inline text={id === "100.99" ? "La cambiale vera. Ogni carattere è un byte, e i byte si sommano **per colonne** di quattro." : id === "500.99" ? "Una cifra sola è cambiata, e la quarta colonna non torna più. Il checksum **se ne accorge**." : id === "900.19" ? "Trudy ha **scambiato** l'1 e il 9 della quarta colonna. La somma è la stessa, il debito è nove volte tanto." : "Scambiando le cifre anche nella prima colonna si arriva a **990,10**. È la risposta all'esercizio P11 del libro, che chiede un terzo messaggio con lo stesso checksum."} /></p>
    </>
  );
}

// ---- due file veri con lo stesso MD5 (Wang e altri, 2004) -------------------------------------------------------------------------
export const TWINS = ["d131dd02c5e6eec4693d9a0698aff95c2fcab58712467eab4004583eb8fb7f8955ad340609f4b30283e488832571415a085125e8f7cdc99fd91dbdf280373c5bd8823e3156348f5bae6dacd436c919c6dd53e2b487da03fd02396306d248cda0e99f33420f577ee8ce54b67080a80d1ec69821bcb6a8839396f9652b6ff72a70", "d131dd02c5e6eec4693d9a0698aff95c2fcab50712467eab4004583eb8fb7f8955ad340609f4b30283e4888325f1415a085125e8f7cdc99fd91dbd7280373c5bd8823e3156348f5bae6dacd436c919c6dd53e23487da03fd02396306d248cda0e99f33420f577ee8ce54b67080280d1ec69821bcb6a8839396f965ab6ff72a70"].map(unhex);
function Clash() {
  const [k, setK] = useState(0), b = TWINS[k];
  return (
    <>
      <Toggle label="Quale file guardi" value={k} options={[[0, "File A"], [1, "File B"]]} onChange={setK} />
      <Scene h={(w) => (w < 620 ? 398 : 220)} label="Due file di 128 byte che differiscono in sei byte">
        {(w) => { const cols = w < 620 ? 8 : 16, cw = Math.min(46, (w - 12) / cols), x0 = (w - cols * cw) / 2; return b.map((v, i) => { const d = TWINS[0][i] !== TWINS[1][i], x = x0 + (i % cols) * cw, y = 6 + Math.floor(i / cols) * (w < 620 ? 24 : 26); return <g key={i}>{d && <Glow x={x + cw / 2} y={y + 11} r={24} color={C.bad} />}<rect x={x + 1.5} y={y} width={cw - 3} height={21} rx={3} fill={d ? (k ? "#7f1d1d" : "#1e3a5f") : "#151c25"} stroke={d ? (k ? C.bad : C.client) : "#2b343f"} /><text x={x + cw / 2} y={y + 15.5} textAnchor="middle" fontSize={13} fontWeight={d ? 700 : 500} fill={d ? "#fff" : "#7d8590"} style={mono}>{hex([v])}</text></g>; }); }}
      </Scene>
      <Stats items={[[`${hex(md5(b)).slice(0, 8)}…`, "MD5: uguale per i due file", C.bad], [`${hex(sha256(b)).slice(0, 8)}…`, "SHA-256: cambia", C.ok]]} />
      <p className="now"><Inline text={`MD5 per intero, del file ${k ? "B" : "A"}: \`${hex(md5(b))}\`. Passa da uno all'altro: **non cambia una cifra**.`} /></p>
    </>
  );
}

// ---- impronta e segreto -----------------------------------------------------------------------------------------------------------------
const ORDER = "Paga 100 a Carlo", FAKE = "Paga 900 a Trudy", SECRET = "m4re-Blu";
export const tag = (m, s = "") => hex(sha256(bytes(m + s))).slice(0, 8);
// guard: niente, hash, mac. act: niente, testo, tutto
export function verify(guard, act) {
  const sent = { m: ORDER, h: guard === "mac" ? tag(ORDER, SECRET) : tag(ORDER) }, got = { m: act === "niente" ? ORDER : FAKE, h: act === "tutto" ? tag(FAKE) : sent.h }, mine = guard === "mac" ? tag(got.m, SECRET) : tag(got.m);
  return { sent, got, mine, ok: guard === "niente" || mine === got.h };
}
function Stamp() {
  const [guard, setGuard] = useState("hash"), [act, setAct] = useState("tutto"), v = verify(guard, act), s = useStepper(3, { ms: 1300 }), t = s.t, go = (fn) => (x) => { fn(x); s.restart(); }, cheated = act !== "niente", mac = guard === "mac", none = guard === "niente";
  return (
    <>
      <Toggle label="Che cosa manda Alice" value={guard} options={[["niente", "Solo il messaggio"], ["hash", "Messaggio e impronta", "H(m)"], ["mac", "Messaggio e MAC", "H(m + s)"]]} onChange={go(setGuard)} />
      <Toggle label="Che cosa fa Trudy" value={act} options={[["niente", "Niente"], ["testo", "Cambia il messaggio"], ["tutto", "Cambia il messaggio", "e rifà l'impronta"]]} onChange={go(setAct)} />
      <Scene h={(w) => (w < 620 ? 652 : 404)} label={v.ok ? "Bob accetta il messaggio" : "Bob scopre che il messaggio è stato cambiato"}>
        {(w) => {
          const p = w < 620, A = p ? [176, 190] : [w * 0.19, 214], B = p ? [176, 544] : [w * 0.78, 214], hm = p ? 70 : 78, wire = p ? [[318, 176], [318, 520]] : [[w * 0.3, 298], [w * 0.7, 298]], f = clamp(t - 1), q = along(wire, ease(f)), past = f > 0.5, now = past ? v.got : v.sent, pack = (x, y, d, W) => <g><Sheet x={x} y={y} w={W} h={none ? 38 : 58} lines={none ? [d.m] : [d.m, d.h]} tones={none ? {} : { 1: "#7c2d12" }} color={past && cheated ? C.bad : INK.alice} size={13} /></g>, my = p ? 336 : 306;
          return (
            <>
              {p ? <Cable points={[[318, 100], [318, 590]]} w={6} color="#8b98a8" /> : <Cable points={[[44, 246], [44, 298], [w - 44, 298], [w - 44, 246]]} w={6} color="#8b98a8" />}
              <Who id="alice" x={p ? 36 : 44} y={p ? 190 : 214} h={p ? 80 : 92} name="" /><Who id="bob" x={p ? 36 : w - 44} y={p ? 544 : 214} h={p ? 80 : 92} name="" />
              <Sheet x={p ? 176 : A[0]} y={p ? 40 : 46} w={172} h={56} head="Alice scrive" color={INK.alice} lines={[ORDER]} />
              {!none && <><path d={p ? `M${A[0]} 70v${A[1] - hm - 78}` : `M${A[0]} 76v${A[1] - hm - 84}`} stroke="#59636f" strokeWidth={2.4} strokeDasharray="4 5" /><HashMill x={A[0]} y={A[1]} h={hm} turn={clamp(t) * 8} ticket={v.sent.h} paper={clamp(t * 1.4)} />{mac && <KeyArt x={A[0] - (p ? 62 : 74)} y={A[1] - hm - 6} w={46} kind="sym" color={C.cache} seed={6} rot={20} />}</>}
              {t >= 1 && f < 1 && pack(clamp(q[0], 90, p ? w - 84 : w - 90), q[1], now, 160)}
              <Who id="trudy" x={p ? 60 : w * 0.42} y={p ? 362 : 396} h={p ? 70 : 72} name={p ? "" : undefined} />{!p && <Label x={w * 0.42 + 34} y={390} anchor="start" color={INK.trudy} bold>Trudy</Label>}{!p && <Tap x={w * 0.42} y={298} />}{p && <Tap x={318} y={336} />}
              {past && cheated && <Label x={p ? 92 : w * 0.42 + 34} y={p ? 334 : 362} anchor="start" color="#fca5a5">{act === "tutto" ? "messaggio e impronta rifatti" : "messaggio cambiato"}</Label>}
              {t >= 2 && <><Sheet x={p ? 176 : B[0]} y={p ? 412 : 46} w={172} h={none ? 56 : 74} head="Bob riceve" color={INK.bob} lines={none ? [v.got.m] : [v.got.m, v.got.h]} tones={none ? {} : { 1: "#7c2d12" }} />{!none && <><HashMill x={B[0] - (p ? 0 : 30)} y={B[1]} h={hm} turn={clamp(t - 2) * 8} ticket={v.mine} paper={clamp((t - 2) * 1.4)} />{mac && <KeyArt x={B[0] - (p ? 62 : 104)} y={B[1] - hm - 6} w={46} kind="sym" color={C.cache} seed={6} rot={20} />}</>}</>}
              {t >= 2.9 && (() => { const x = p ? 60 : w - 234, y = p ? 612 : 352; return <g><rect x={x - 28} y={y - 26} width={p ? 270 : 250} height={52} rx={8} fill="#0f151d" stroke={none ? "#59636f" : v.ok ? C.ok : C.bad} strokeWidth={2} />{none ? <text x={x - 8} y={y + 5} fontSize={14} fontWeight={600} fill="#c9d1d9">non ha niente da controllare</text> : <>{v.ok ? <Check x={x} y={y} r={9} /> : <Cross x={x} y={y} r={8} />}<text x={x + 22} y={y - 4} fontSize={13} fill="#c9d1d9" style={mono}>{v.mine}</text><text x={x + 22} y={y + 14} fontSize={13} fill="#c9d1d9" style={mono}>{v.got.h}</text><text x={x + 100} y={y + 5} fontSize={14} fontWeight={700} fill={v.ok ? "#86efac" : "#fca5a5"}>{v.ok ? "uguali: accetta" : "diversi: scarta"}</text></>}</g>; })()}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={act === "niente" ? "Nessuno ha toccato niente, e Bob accetta." : none ? "Bob riceve un ordine di pagamento a favore di Trudy, e **non ha modo di accorgersene**." : mac ? (act === "tutto" ? "Trudy può calcolare solo H(m), perché **il segreto non ce l'ha**. Il suo numero non è quello che Bob si aspetta." : "Il messaggio è cambiato, il MAC no. **I conti non tornano**.") : act === "tutto" ? "L'impronta è pubblica: la sa calcolare chiunque, **anche Trudy**. Bob controlla, trova tutto in ordine, e paga." : "Trudy ha cambiato solo il messaggio, e l'impronta la tradisce. Ma basta che rifaccia **anche quella**."} /></p>
    </>
  );
}

const P = "8.3 Integrità e firme", SHA = "https://csrc.nist.gov/News/2022/nist-transitioning-away-from-sha-1-for-all-apps";
export const scenes = { bugia: () => <><Defs8 /><Routers /></>, impronta: () => <><Defs8 /><Mill /></>, cambiale: () => <><Defs8 /><Iou /></>, collisione: () => <><Defs8 /><Clash /></>, mac: () => <><Defs8 /><Stamp /></> };
export const checks = [
  { name: "senza bugie: Torino, Milano, Verona, Venezia, costo 42", got: () => best("torino", "venezia"), want: { path: ["torino", "milano", "verona", "venezia"], cost: 42 } },
  { name: "con la bugia: passa da Firenze, costo 40", got: () => best("torino", "venezia", true), want: { path: ["torino", "genova", "firenze", "bologna", "venezia"], cost: 40 } },
  { name: "libro: figura 8.8, B2 C1 D2 AC due volte", got: () => [hex(sum4(iou("100.99"))), hex(sum4(iou("900.19")))], want: ["b2c1d2ac", "b2c1d2ac"] },
  { name: "990.10 ha lo stesso checksum, 500.99 no", got: () => [hex(sum4(iou("990.10"))), hex(sum4(iou("500.99"))) === "b2c1d2ac"], want: ["b2c1d2ac", false] },
  { name: "990,10 è il massimo che si può ottenere", got: () => { let top = 0; for (let i = 0; i < 100000; i++) { const x = `${String(i).padStart(5, "0").slice(0, 3)}.${String(i).padStart(5, "0").slice(3)}`; if (hex(sum4(iou(x))) === "b2c1d2ac") top = Math.max(top, +x); } return top; }, want: 990.1 },
  { name: "una lettera cambia circa metà dei 256 bit, in tutti e tre i testi", got: () => Object.values(TEXTS).every(([a, b]) => { const d = bitsOf(xor(print(a), print(b))).reduce((x, y) => x + y, 0); return d > 100 && d < 156; }), want: true },
  { name: "i due file hanno lo stesso MD5 e SHA-256 diversi", got: () => [hex(md5(TWINS[0])), hex(md5(TWINS[0])) === hex(md5(TWINS[1])), hex(sha256(TWINS[0])) === hex(sha256(TWINS[1])), TWINS[0].filter((x, i) => x !== TWINS[1][i]).length], want: ["79054025255fb1a26e4bc422aef54eb4", true, false, 6] },
  { name: "chi si accorge di che cosa", got: () => ["niente", "hash", "mac"].map((g) => ["niente", "testo", "tutto"].map((a) => verify(g, a).ok)), want: [[true, true, true], [true, false, true], [true, false, false]] },
];
export const lessons = [
  {
    id: "8.3", n: "8.3", part: P, title: "Non basta che sia segreto", subtitle: "L'integrità di un messaggio", pages: "15–16",
    open: `Finora Trudy voleva **leggere**. Adesso vuole **scrivere**: cambiare un messaggio, o mandarne uno a nome di un altro. È un problema diverso, e la cifratura da sola non lo risolve. Anzi, ci sono messaggi che non hanno niente di segreto, e che sarebbe un disastro ricevere falsi.`,
    blocks: [
      { type: "text", ref: "8.3", title: "Due domande per Bob", body: `Bob riceve un messaggio che sembra di Alice, cifrato o in chiaro non importa. Prima di fidarsi deve poter verificare due cose:

1. che venga **davvero da Alice**;
2. che nessuno l'abbia **toccato** lungo la strada.

Tutte e due insieme si chiamano **integrità del messaggio** (*message integrity*), o anche **autenticazione del messaggio** (*message authentication*). Quasi ogni protocollo sicuro deve occuparsene.` },
      { type: "text", title: "Un messaggio pubblico, e pericolosissimo", body: `Il libro fa un esempio preso dalla rete stessa. Con un protocollo come OSPF, che hai incontrato nel [capitolo 6](https://claude.ai/artifact/SDLwVF9zKdGKqNK5QJ9Jc1), ogni router manda a **tutti** gli altri l'elenco dei suoi vicini, con il costo per raggiungerli. Ognuno mette insieme gli elenchi, si disegna la mappa completa, e calcola le strade più corte.

In quei messaggi non c'è niente da nascondere. Ma se Trudy ne diffonde uno **falso**, tutti i router ridisegnano la mappa sbagliata, e il traffico va dove vuole lei.` },
      { type: "scene", id: "bugia", title: "Una riga falsa sposta il traffico", intro: "La figura si apre con la bugia che ha funzionato. Attiva il controllo.", caption: "I costi sono inventati, più o meno in proporzione alla distanza. Le strade le calcola la pagina, con lo stesso metodo dei router." },
      { type: "text", title: "Che cosa ci serve", body: `Il router che riceve un elenco deve poter dire: l'ha scritto proprio Genova, e così com'è. Nelle prossime tre pagine costruiamo lo strumento. Il primo pezzo è una funzione che riassume un messaggio in poche cifre.` },
      { type: "check", id: "c-integrita", q: "Un ordine di bonifico viaggia cifrato con CBC. Trudy non ha la chiave, e non può leggerlo. Può fare danni?", answer: 1, options: [
        ["No: senza chiave non può né leggere né scrivere", "Non può scrivere quello che vuole. Ma cambiare dei byte a caso, o cambiarne alcuni di preciso, sì."],
        ["Sì: può cambiare il testo cifrato, e Bob non se ne accorge", "Con CBC, girare un bit di un blocco cifrato gira **lo stesso bit** nel blocco dopo, una volta decifrato. Se Trudy sa dov'è l'importo, le basta. Nascondere e proteggere sono due lavori diversi."],
        ["Sì, ma solo se indovina la chiave", "Non le serve. Il testo cifrato passa dalle sue mani, e può consegnarne uno modificato."]] },
    ],
    recap: ["Integrità vuol dire due cose: il messaggio viene da chi dice, e nessuno l'ha toccato.", "Serve anche quando non c'è niente da nascondere, come per i messaggi fra router.", "Cifrare non basta: chi non può leggere può ancora modificare."],
    words: [["Integrità del messaggio", "La garanzia che il messaggio viene dal mittente dichiarato e non è stato modificato."], ["Autenticazione del messaggio", "Un altro nome della stessa cosa."]],
  },
  {
    id: "8.3.1", n: "8.3.1", part: P, title: "L'impronta di un messaggio", subtitle: "Le funzioni hash crittografiche", pages: "16–17",
    open: `Per riconoscere una persona non serve portarsi dietro la persona: basta l'impronta digitale. Con i messaggi si può fare lo stesso. Un numero corto, sempre della stessa lunghezza, che cambia del tutto se cambia una virgola. Hai già visto qualcosa del genere, il **checksum**. Qui scopriamo perché contro Trudy non va bene.`,
    blocks: [
      { type: "text", ref: "8.3.1", title: "Tutto dentro, poco fuori", body: `Una **funzione hash** prende un messaggio m di qualsiasi lunghezza e ne ricava una stringa di lunghezza **fissa**, \`H(m)\`. Il checksum di Internet, visto nel [capitolo 3](https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH), è già una funzione hash.

Una **funzione hash crittografica** (*cryptographic hash function*) ha una proprietà in più: dev'essere impossibile, nei fatti, trovare **due messaggi diversi con la stessa impronta**. Di coppie così ne esistono per forza, perché i messaggi sono infiniti e le impronte no. Ma nessuno deve riuscire a trovarne una.` },
      { type: "scene", id: "impronta", fig: "8.7", title: "La macina", intro: "Cambia la lunghezza del testo, poi una lettera sola.", caption: "È SHA-256 vero, calcolato nella pagina. In un terminale, `printf ciao | sha256sum` dà lo stesso risultato della prima scelta." },
      { type: "text", title: "Perché il checksum non basta", body: `Bob deve ad Alice 100,99 dollari, e le scrive una cambiale: \`IOU100.99BOB\` («I owe you», ti devo). La protegge con un checksum semplicissimo, simile a quello di Internet: i caratteri si prendono come byte, si mettono in righe da quattro, e si sommano le colonne.

Il checksum è nato per scoprire gli errori **a caso** di una linea disturbata. Trudy non sbaglia a caso.` },
      { type: "scene", id: "cambiale", fig: "8.8", title: "Due cambiali, lo stesso checksum", intro: "Prova i quattro casi, e guarda la riga sotto alle colonne.", caption: "Codici ASCII in esadecimale, come nella figura 8.8 del libro." },
      { type: "text", title: "Due funzioni famose", body: `Il libro ne presenta due.

• **MD5**, di Ron Rivest, dà un'impronta da **128 bit**. Allunga il messaggio fino a una misura comoda, aggiunge in fondo la sua lunghezza originale, prepara un accumulatore, e poi mastica il messaggio a blocchi, in quattro giri.
• **SHA-1**, dello stesso ceppo, dà **160 bit**. È stato lo standard del governo degli Stati Uniti. L'impronta più lunga lo rendeva più robusto.` },
      { type: "today", body: `Il libro dice che tutti e due «sono in uso oggi». Per la sicurezza **non vanno più usati**: per entrambi si sanno costruire due messaggi con la stessa impronta. Il NIST [ritira SHA-1](${SHA}) del tutto entro il 2030. Al loro posto si usa **SHA-256**, quello di questa pagina. Qui sotto c'è la prova, per MD5.` },
      { type: "scene", id: "collisione", title: "Due file diversi, lo stesso MD5", intro: "Passa da un file all'altro. Cambiano sei byte su 128, e l'impronta resta ferma.", caption: "I due file sono veri, e pubblici dal 2004: li trovò un gruppo guidato da Xiaoyun Wang. L'MD5 lo calcola la pagina." },
      { type: "check", id: "c-hash", q: "Scarichi un programma da un mirror, e accanto c'è scritto il suo SHA-256. Lo calcoli, e coincide. Che cosa hai verificato?", answer: 2, options: [
        ["Che il programma è sicuro", "L'impronta non sa niente di quello che c'è dentro. Dice solo che i byte sono quelli."],
        ["Che il file viene dall'autore", "Se il mirror è di Trudy, l'impronta scritta lì accanto l'ha calcolata lei, sul suo file."],
        ["Che il file è quello a cui si riferisce quell'impronta", "Se l'impronta l'hai presa da un posto fidato, è moltissimo. Se viene dallo stesso mirror, quasi niente. È il problema della prossima pagina."]] },
      { type: "work", body: "Nel browser, `integrity=\"sha384-…\"` su uno `<script>` di una CDN fa proprio questo: se il file cambia, non viene eseguito. Per le **password** invece un hash veloce è la scelta sbagliata: chi ruba il database ne prova miliardi al secondo. Lì servono funzioni lente apposta, come Argon2 o bcrypt." },
    ],
    recap: ["Una funzione hash riduce qualsiasi messaggio a un'impronta di lunghezza fissa.", "È crittografica se nessuno riesce a trovare due messaggi con la stessa impronta.", "Il checksum non lo è: basta scambiare due cifre. MD5 e SHA-1 non lo sono più. SHA-256 sì."],
    words: [["Funzione hash", "Trasforma un messaggio di qualsiasi lunghezza in una stringa di lunghezza fissa."], ["Funzione hash crittografica", "Una funzione hash per cui è impossibile, nei fatti, trovare due messaggi con la stessa impronta."], ["Collisione", "Due messaggi diversi con la stessa impronta."], ["MD5, SHA-1", "Due funzioni hash molto diffuse in passato, oggi rotte."], ["SHA-256", "La funzione hash più usata oggi: impronte da 256 bit."]],
  },
  {
    id: "8.3.2", n: "8.3.2", part: P, title: "Un'impronta con dentro un segreto", subtitle: "Il message authentication code", pages: "17–19",
    open: `Abbiamo un'impronta che nessuno sa falsificare, e un router che vorrebbe sapere se un elenco viene davvero da Genova. Verrebbe da dire: chi scrive calcola l'impronta e la attacca al messaggio, chi riceve la ricalcola e confronta. Sembra fatta. Prima di andare avanti trova tu l'errore: **chi altro sa calcolare un'impronta?**`,
    blocks: [
      { type: "text", ref: "8.3.2", title: "Il tentativo ingenuo, e quello giusto", body: `Alice manda \`(m, H(m))\`. Bob ricalcola \`H(m)\`, e se coincide si fida. Ma Trudy può scrivere un messaggio suo, calcolare **la sua** impronta, e mandare la coppia. Tutto torna, e il messaggio è falso.

Serve qualcosa che Alice e Bob sanno e Trudy no: un segreto condiviso **s**, che si chiama **chiave di autenticazione** (*authentication key*).

1. Alice mette s in coda al messaggio e calcola l'impronta di tutto: \`H(m + s)\`. È il **message authentication code**, o **MAC**.
2. Manda \`(m, H(m + s))\`. Il segreto non parte.
3. Bob, che conosce s, rifà lo stesso conto e confronta.

Attenzione al nome: non c'entra niente con il MAC del capitolo 6, l'indirizzo delle schede di rete. Le sigle sono uguali per caso.` },
      { type: "scene", id: "mac", fig: "8.9", title: "Paga 100 a Carlo", intro: "Si apre sul caso in cui Trudy la spunta. Prova a cambiare quello che manda Alice.", caption: "Impronte vere, tagliate alle prime 8 cifre. La chiave di bronzo è il segreto condiviso." },
      { type: "text", title: "Senza cifrare niente", body: `Una cosa bella del MAC è che **non richiede cifratura**. Per i messaggi dei router è perfetto: non importa che siano segreti, importa che siano veri. E un'impronta costa molto meno di una cifratura a chiave pubblica.

Lo standard più diffuso si chiama **HMAC**. Il libro lo descrive in una riga: fa passare i dati e la chiave dalla funzione hash **due volte**. Il motivo è che \`H(m + s)\`, fatto alla buona, con certe funzioni hash ha dei punti deboli, e il doppio passaggio li chiude.` },
      { type: "text", title: "E la chiave come arriva?", body: `Torna sempre la stessa domanda. In una rete di router, che possono usare tutti la stessa chiave, l'amministratore può andare di persona da ognuno. Se è pigro, dice il libro, e se ogni router ha una sua **chiave pubblica**, può cifrare la chiave di autenticazione con quella e mandarla in rete. È di nuovo la scatoletta delle [chiavi di sessione](#8.2.2c).` },
      { type: "work", body: "I **webhook** funzionano così. GitHub e Stripe ti mandano una richiesta con un HMAC-SHA-256 in un'intestazione, calcolato con un segreto che conoscete solo voi due. Tu lo ricalcoli sul corpo **grezzo**, prima di passarlo a `JSON.parse`, e confronti con `timingSafeEqual`, non con `===`. Se salti il controllo, chiunque conosca l'indirizzo può dirti che un pagamento è andato a buon fine." },
      { type: "check", id: "c-mac", q: "Un servizio emette token protetti da HMAC (i JWT con HS256), e dieci altri servizi li verificano con lo stesso segreto. Chi può creare un token falso?", answer: 2, options: [
        ["Nessuno: serve il segreto", "Vero, serve il segreto. Conta quante persone e quante macchine ce l'hanno."],
        ["Solo il servizio che li emette", "Per verificare un MAC bisogna rifare lo stesso conto, quindi serve lo stesso segreto."],
        ["Tutti e undici", "Con un MAC chi sa verificare sa anche creare. Se uno dei dieci viene bucato, l'attaccante si fabbrica i token che vuole. Serve qualcosa che separi le due cose: la firma."]] },
    ],
    recap: ["Un'impronta da sola non protegge: la sa calcolare anche Trudy.", "Il MAC è l'impronta del messaggio più un segreto condiviso, \`H(m + s)\`. Lo standard è HMAC.", "Non serve cifrare. Ma chi può verificare un MAC può anche fabbricarne uno."],
    words: [["Message authentication code (MAC)", "L'impronta di un messaggio unito a un segreto: H(m + s)."], ["Chiave di autenticazione", "Il segreto s condiviso da chi scrive e chi verifica."], ["HMAC", "Il modo standard di costruire un MAC con una funzione hash, passando i dati due volte."]],
  },
];
