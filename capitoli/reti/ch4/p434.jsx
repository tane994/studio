// Sezione 4.3.4: IPv6, il suo datagramma, la transizione
import { useState } from "react";
import { C, Hint, Inline, Slider, Stats, Stepper, Toggle, Trace, clamp, ease, lerp, num, useStepper } from "base";
import { Building, Cable, Glow, Label, Letter, MapView, Pin, Rack, Router, Scene, Shadow } from "kit";
import { SLASH8, freeAt } from "./blocks.js";
import { Bubble, Check, Cross, Datagram, Defs3, Header, Truck, Tunnel, headerStyle, mono } from "./draw.jsx";
import { MAPS } from "./maps.js";

const PINK = "#f472b6";
const RC = { A: C.ok, R: C.client, P: PINK, L: C.cache, F: C.server, G: "#94a3b8", S: "#2b3440" }, RN = { A: "ARIN", R: "RIPE NCC", P: "APNIC", L: "LACNIC", F: "AFRINIC", G: "aziende ed enti", S: "usi speciali" };

// ---- il magazzino degli indirizzi ---------------------------------------------------------------------------------
const Y0 = 1990, LAST5 = SLASH8.filter((b) => b.from === "2011-02").map((b) => b.n);
function Store() {
  const s = useStepper(21, { ms: 420, from: 3 }), y = Y0 + s.step, free = freeAt(y), given = SLASH8.filter((b) => +b.from.slice(0, 4) === y).length;
  const told = y < 1991 ? "Il magazzino è quasi pieno. In grigio scuro gli scaffali riservati a usi speciali." : y < 1993 ? "I blocchi si danno interi a chi li chiede, 16 milioni di indirizzi alla volta: università, militari, grandi aziende." : y < 1996 ? "Arriva CIDR, e molti blocchi passano ai registri: da qui in poi si dà a ognuno quello che gli serve." : y < 2004 ? "Con blocchi della misura giusta il consumo rallenta. Per anni ne basta una manciata." : y < 2010 ? "Banda larga e telefoni in tutto il mondo: il consumo riparte." : y === 2010 ? "In un anno solo ne escono diciannove." : "Febbraio 2011: restano cinque scatole, una per registro. Il magazzino centrale è **vuoto**.";
  return (
    <>
      <Scene h={(w, n) => (n ? 356 : 236)} label={`Fine ${y}: ${free} blocchi liberi su 256`}>
        {(w, n) => {
          const cols = n ? 16 : 32, X = n ? 36 : 40, g = (w - X - 6) / cols, rows = 256 / cols, h = n ? 21 : 27, top = 12;
          return (
            <>
              {Array.from({ length: rows }, (_, r) => <g key={r}><rect x={X - 4} y={top + (r + 1) * h - 3} width={w - X} height={3} fill="#5b6675" /><text x={X - 10} y={top + r * h + h / 2 + 4} textAnchor="end" fontSize={13} fill="#8b949e" style={mono}>{r * cols}</text></g>)}
              {SLASH8.map((b) => { const x = X + (b.n % cols) * g, yy = top + Math.floor(b.n / cols) * h + 3, bw = g - (n ? 2.4 : 4), bh = h - 6, out = +b.from.slice(0, 4) <= y, c = RC[b.who], hot = y === 2011 && LAST5.includes(b.n); return <g key={b.n}>{out ? <rect x={x} y={yy} width={bw} height={bh} rx={1.5} fill={c} opacity={b.who === "S" ? 1 : 0.62} stroke={hot ? "#fff" : "none"} strokeWidth={2} /> : <><rect x={x} y={yy} width={bw} height={bh} rx={1.5} fill="#b98a56" stroke="#7a5730" strokeWidth={0.7} /><rect x={x + bw * 0.38} y={yy} width={bw * 0.24} height={bh} fill="#dcb98a" /></>}</g>; })}
            </>
          );
        }}
      </Scene>
      <div className="legend" style={{ margin: "10px 0" }}><span style={{ "--c": "#b98a56" }}>ancora libero</span>{["A", "R", "P", "L", "F", "G"].map((k) => <span key={k} style={{ "--c": RC[k] }}>{RN[k]}</span>)}</div>
      <Stepper s={s} />
      <Stats items={[[String(y), "anno"], [num(free), "blocchi liberi su 256", "#b98a56"], [num(given), "assegnati quest'anno"]]} />
      <p className="now"><Inline text={told} /></p>
    </>
  );
}

// ---- un indirizzo ogni… ----------------------------------------------------------------------------------------------
export const EARTH = 5.1e14, PEOPLE = 8.3e9;                              // metri quadrati di superficie, abitanti
export const areaFor = (bits) => EARTH / 2 ** bits;
const SIZES = [
  [32, "diciassette campi da calcio", "100 m", "Per qualunque cosa sia collegata in quello spazio, un indirizzo solo."],
  [36, "campo da calcio", "50 m", "Quattro bit in più: gli indirizzi sono già sedici volte tanti."],
  [48, "letto", "1 m", "Dodici bit dopo. Ogni bit raddoppia."],
  [60, "francobollo", "1 cm", "Non siamo nemmeno a metà dei 128, e basterebbe già per chiunque."],
  [72, "granello di sabbia", "0,2 mm", "L'esempio del libro: ogni granello del pianeta può avere il suo."],
  [88, "batterio", "1 µm", "Mancano ancora quaranta bit."],
  [112, "atomo", "0,1 nm", "Sull'intera superficie della Terra, un indirizzo per ogni atomo."],
  [128, "sessantacinquemillesimo di atomo", "", "Ne servirebbero circa 65.000 per coprire un atomo solo. Qui si è fermato IPv6."],
];
const Pitch = ({ x, y, w }) => { const h = w * 0.65; return <g stroke="#dff5e4" strokeWidth={Math.max(0.7, w / 110)} fill="none"><rect x={x} y={y} width={w} height={h} fill="#2f6b3c" /><path d={`M${x + w / 2} ${y}v${h}`} /><circle cx={x + w / 2} cy={y + h / 2} r={w * 0.088} /><rect x={x} y={y + h * 0.2} width={w * 0.157} height={h * 0.6} /><rect x={x + w * 0.843} y={y + h * 0.2} width={w * 0.157} height={h * 0.6} /></g>; };
function HowMany() {
  const [k, setK] = useState(0), [bits, name, scale, text] = SIZES[k], total = 2 ** bits, each = total / PEOPLE, big = (v) => { if (v < 10) return num(v, 1); if (v < 1e6) return num(Math.round(v)); const e = Math.floor(Math.log10(v)); return `${num(v / 10 ** e, 1)} × 10${[...String(e)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("")}`; };
  return (
    <>
      <Slider label="Lunghezza dell'indirizzo" min={0} max={SIZES.length - 1} value={k} onChange={setK} show={`${bits} bit`} />
      <Scene h={(w, n) => 246} label={`Con ${bits} bit c'è un indirizzo ogni ${name}`}>
        {(w, n) => {
          const cx = w / 2, cy = 126, pin = (x, y) => <g><path d={`M${x} ${y}c-5 -11 -12 -15 -12 -24a12 12 0 0 1 24 0c0 9 -7 13 -12 24z`} fill={C.bad} stroke="#fff" strokeWidth={1.4} /><circle cx={x} cy={y - 24} r={4.4} fill="#fff" /></g>;
          const draw = {
            0: () => { const pw = n ? 50 : 96, cols = 6; return <>{Array.from({ length: 17 }, (_, i) => <Pitch key={i} x={cx - (cols * (pw + 6)) / 2 + (i % cols) * (pw + 6)} y={cy - (n ? 56 : 104) + Math.floor(i / cols) * (pw * 0.65 + 8)} w={pw} />)}{pin(cx, cy + 6)}</>; },
            1: () => <><Pitch x={cx - (n ? 130 : 160)} y={cy - (n ? 84 : 104)} w={n ? 260 : 320} />{pin(cx, cy + 4)}</>,
            2: () => <><rect x={cx - 110} y={cy - 70} width={220} height={140} rx={8} fill="#5a3a1e" stroke="#3a230f" strokeWidth={3} /><rect x={cx - 104} y={cy - 64} width={208} height={128} rx={8} fill="#eef2f7" /><rect x={cx - 98} y={cy - 54} width={44} height={50} rx={9} fill="#fff" stroke="#c3cbd5" /><rect x={cx - 98} y={cy + 4} width={44} height={50} rx={9} fill="#fff" stroke="#c3cbd5" /><path d={`M${cx - 40} ${cy - 64}h144v128h-144z`} fill="#3d6ea5" /><path d={`M${cx - 40} ${cy - 64}h22v128h-22z`} fill="#eef2f7" />{pin(cx + 40, cy + 14)}</>,
            3: () => <g transform={`rotate(-4 ${cx} ${cy})`}><rect x={cx - 74} y={cy - 88} width={148} height={176} fill="#f6f8fa" stroke="#0b0f16" strokeWidth={1} strokeDasharray="8 6" /><rect x={cx - 62} y={cy - 76} width={124} height={152} fill="#2f5f95" /><path d={`M${cx - 62} ${cy + 40}l36 -44 26 26 30 -52 32 46v60h-124z`} fill="#7fb0e0" /><circle cx={cx + 28} cy={cy - 46} r={13} fill="#fde68a" /><text x={cx - 50} y={cy + 66} fontSize={17} fontWeight={700} fill="#fff">1,30</text>{pin(cx, cy + 10)}</g>,
            4: () => <>{Array.from({ length: n ? 26 : 60 }, (_, i) => { const a = i * 2.4, r = 30 + Math.sqrt(i) * (n ? 26 : 34); return <ellipse key={i} cx={cx + Math.cos(a) * r * (n ? 1 : 1.5)} cy={cy + Math.sin(a) * r * 0.62} rx={17 + (i % 4) * 3} ry={14 + (i % 3) * 3} fill={["#d9b36c", "#c99a52", "#e6c88e", "#b98a4a"][i % 4]} stroke="#8a6a3a" strokeWidth={0.8} transform={`rotate(${i * 37} ${cx + Math.cos(a) * r * (n ? 1 : 1.5)} ${cy + Math.sin(a) * r * 0.62})`} />; })}<ellipse cx={cx} cy={cy} rx={38} ry={31} fill="#f0d9a8" stroke="#fff" strokeWidth={2.4} />{pin(cx, cy + 6)}</>,
            5: () => <g transform={`rotate(-14 ${cx} ${cy})`}>{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${cx - 88 + i * 12} ${cy + (i % 2 ? 44 : -44)}q${i % 2 ? 8 : -8} ${i % 2 ? 18 : -18} ${i % 2 ? -4 : 4} ${i % 2 ? 34 : -34}`} fill="none" stroke="#6ea882" strokeWidth={2} />)}<rect x={cx - 100} y={cy - 46} width={200} height={92} rx={46} fill="#3f7c5b" stroke="#9fd8b4" strokeWidth={3} /><path d={`M${cx - 50} ${cy + 6}q18 -30 36 0t36 0 36 -6`} fill="none" stroke="#dff7ea" strokeWidth={3} />{pin(cx, cy + 4)}</g>,
            6: () => <>{[0, 60, 120].map((a) => <ellipse key={a} cx={cx} cy={cy} rx={104} ry={36} fill="none" stroke="#5b7ba3" strokeWidth={1.6} transform={`rotate(${a} ${cx} ${cy})`} />)}{Array.from({ length: 11 }, (_, i) => <circle key={i} cx={cx + Math.cos(i * 2.4) * 6.4 * Math.sqrt(i)} cy={cy + Math.sin(i * 2.4) * 6.4 * Math.sqrt(i)} r={7.4} fill={i % 2 ? C.bad : C.client} stroke="#0b0f16" />)}{[[0, 104], [60, -104], [120, 104]].map(([a, r]) => <circle key={a} cx={cx + r * Math.cos((a * Math.PI) / 180)} cy={cy + r * Math.sin((a * Math.PI) / 180)} r={6} fill="#fde68a" />)}{pin(cx, cy - 26)}</>,
            7: () => <><circle cx={cx} cy={cy} r={104} fill="#13202f" stroke="#5b7ba3" strokeWidth={1.6} strokeDasharray="5 5" />{Array.from({ length: 900 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt(i / 900) * 100; return <rect key={i} x={cx + Math.cos(a) * r - 1} y={cy + Math.sin(a) * r - 1} width={2} height={2} fill={C.bad} />; })}<Label x={cx} y={cy + 118} color="#8b949e">dentro il bordo di un atomo</Label></>,
          };
          return <>{draw[k]()}{scale && <g><path d={`M12 226v8h${n ? 60 : 90}v-8`} stroke="#c9d1d9" strokeWidth={1.6} fill="none" /><text x={12 + (n ? 30 : 45)} y={222} textAnchor="middle" fontSize={13} fill="#c9d1d9">{scale}</text></g>}</>;
        }}
      </Scene>
      <p className="now"><Inline text={`Un indirizzo ogni **${name}**. ${text}`} /></p>
      <Stats items={[[big(total), "indirizzi in tutto"], [big(each), "per ogni abitante della Terra", C.bad]]} />
    </>
  );
}

// ---- figura 4.26: il datagramma IPv6 ---------------------------------------------------------------------------------------
const FLOW = 0x3a7c1, SRC6 = "2001:db8:1::a", DST6 = "2001:db8:2::f";
export function groups(a) { const [l, r = ""] = a.split("::"), L = l ? l.split(":") : [], R = r ? r.split(":") : [], mid = a.includes("::") ? Array(8 - L.length - R.length).fill("0") : []; return [...L, ...mid, ...R].map((g) => g.padStart(4, "0")); }
const wide6 = (a) => groups(a).flatMap((g) => [parseInt(g.slice(0, 2), 16), parseInt(g.slice(2), 16)]);
export const HEAD6 = [0x60, FLOW >> 16, (FLOW >> 8) & 255, FLOW & 255, 532 >> 8, 532 & 255, 6, 64, ...wide6(SRC6), ...wide6(DST6)];
const SPOT6 = { ver: [0, 1], cls: [0, 2], flow: [1, 4], len: [4, 6], next: [6, 7], hop: [7, 8], src: [8, 24], dst: [24, 40], data: [40, 99] };
function V6() {
  const [on, setOn] = useState("ver"), soft = "#8b98a8";
  const about = {
    ver: ["Versione", "4 bit. Vale **6**. Metterci un 4 non basterebbe a farne un datagramma IPv4: tutto il resto è disposto in un altro modo."],
    cls: ["Classe di traffico", "8 bit. È il vecchio tipo di servizio: dà la precedenza a certi datagrammi, per esempio la voce sulla posta."],
    flow: ["Etichetta di flusso", "20 bit. Un numero uguale per tutti i datagrammi dello stesso **flusso**, per esempio la stessa videochiamata. In IPv4 non c'era."],
    len: ["Lunghezza del payload", "16 bit. Conta solo quello che viene **dopo** l'header: 532 byte. L'header non serve contarlo, è sempre di 40."],
    next: ["Next header", "8 bit. Che cosa c'è subito dopo: **6** è TCP, 17 è UDP, gli stessi numeri del campo protocollo di IPv4."],
    hop: ["Hop limit", "8 bit. È il TTL con un nome onesto: ogni router toglie 1, e a zero butta il datagramma."],
    src: ["Indirizzo di origine", `128 bit, quattro righe intere. Per esteso: ${groups(SRC6).join(":")}.`],
    dst: ["Indirizzo di destinazione", `128 bit. Per esteso: ${groups(DST6).join(":")}.`],
    data: ["Dati", "Lo stesso segmento TCP della lezione 4.3.1: 532 byte. In tutto il datagramma ne occupa 572, venti in più che con IPv4."],
  };
  return (
    <>
      <Header label="Il datagramma IPv6" start="ver" onPick={setOn} about={about} fields={[
        { id: "ver", name: "Versione", short: "Ver", bits: 4, value: "6", color: C.client }, { id: "cls", name: "Classe di traffico", short: "Classe", bits: 8, value: "0", color: soft }, { id: "flow", name: "Etichetta di flusso", short: "Flusso", bits: 20, value: "0x3a7c1", color: PINK },
        { id: "len", name: "Lunghezza del payload", short: "Lunghezza", bits: 16, value: "532", color: C.client }, { id: "next", name: "Next header", short: "Next", bits: 8, value: "6", color: C.server }, { id: "hop", name: "Hop limit", short: "Hop", bits: 8, value: "64", color: C.cache },
        { id: "src", name: "Indirizzo di origine (128 bit)", short: "Origine (128 bit)", bits: 32, value: SRC6, color: C.ok, h: 116 }, { id: "dst", name: "Indirizzo di destinazione (128 bit)", short: "Destinazione (128 bit)", bits: 32, value: DST6, color: C.ok, h: 116 }, { id: "data", name: "Dati: lo stesso segmento TCP di prima", short: "Dati", bits: 32, value: "532 byte", h: 64, color: "#c9d1d9" }]} />
      <pre className="trace bytes" aria-label="I primi byte del datagramma in esadecimale">{[...HEAD6, 0xc8, 0x7c, 0x01, 0xbb].map((b, i) => <span key={i} data-on={i >= SPOT6[on][0] && i < SPOT6[on][1] ? "" : undefined}>{b.toString(16).padStart(2, "0")}</span>)}<span>…</span></pre>
    </>
  );
}

// ---- che fine hanno fatto i campi di IPv4 ------------------------------------------------------------------------------------
const STAY = C.ok, NAME = C.cache, GONE = C.bad;
function Fate() {
  const about = {
    ver: ["Versione: resta", "Stesso posto, stessi 4 bit. Ora vale 6."],
    ihl: ["Lunghezza dell'header: sparita", "L'header di IPv6 è **sempre** di 40 byte. Un router sa dove cominciano i dati senza contare niente."],
    tos: ["Tipo di servizio: cambia nome", "Diventa **classe di traffico**, con lo stesso compito."],
    len: ["Lunghezza totale: cambia nome", "Diventa **lunghezza del payload**, e conta solo quello che segue l'header."],
    id: ["Identificatore: sparito", "Serviva a rimettere insieme i frammenti. I router di IPv6 non frammentano."],
    flags: ["Flag: spariti", "Come l'identificatore. Se è il **mittente** a voler dividere un datagramma, aggiunge un piccolo header apposta."],
    off: ["Offset: sparito", "Vale lo stesso discorso: solo chi spedisce può dividere, e solo chi riceve ricompone."],
    ttl: ["TTL: cambia nome", "Diventa **hop limit**. Contava i router anche prima, adesso lo dice."],
    proto: ["Protocollo: cambia nome", "Diventa **next header**, con gli stessi numeri. Ma può indicare anche un header di opzioni."],
    sum: ["Checksum: sparito", "Lo fanno già il livello di trasporto e quello di collegamento. E senza checksum un router non deve ricalcolare niente a ogni tappa."],
    src: ["Indirizzo di origine: quattro volte più lungo", "Da 32 a 128 bit."],
    dst: ["Indirizzo di destinazione: quattro volte più lungo", "Da 32 a 128 bit."],
    opt: ["Opzioni: spostate", "Non fanno più parte dell'header. Se servono, stanno in un header a parte, indicato da **next header**. Così la busta è lunga uguale per tutti."],
  };
  const f = (id, name, short, bits, color, value) => ({ id, name, short, bits, color, value });
  return (
    <>
      <div className="legend"><span style={{ "--c": STAY }}>resta</span><span style={{ "--c": NAME }}>cambia nome</span><span style={{ "--c": GONE }}>sparisce dall'header</span></div>
      <Header label="I campi di IPv4 e che fine hanno fatto" start="sum" about={about} fields={[
        f("ver", "Versione", "Ver", 4, STAY), f("ihl", "Lun. header", "Lun", 4, GONE), f("tos", "Tipo di servizio", "TOS", 8, NAME, "classe di traffico"), f("len", "Lunghezza totale", "Lunghezza", 16, NAME, "lunghezza del payload"),
        f("id", "Identificatore", "Identif.", 16, GONE), f("flags", "Flag", "Flag", 4, GONE), f("off", "Offset del frammento", "Offset", 12, GONE),
        f("ttl", "TTL", "TTL", 8, NAME, "hop limit"), f("proto", "Protocollo", "Prot.", 8, NAME, "next header"), f("sum", "Checksum dell'header", "Checksum", 16, GONE),
        f("src", "Indirizzo di origine", "Origine", 32, STAY, "da 32 a 128 bit"), f("dst", "Indirizzo di destinazione", "Destinazione", 32, STAY, "da 32 a 128 bit"), f("opt", "Opzioni", "Opzioni", 32, GONE)]} />
    </>
  );
}

// ---- troppo grande per la galleria --------------------------------------------------------------------------------------------
export const MTU = 1280;
export const fragment = (total, mtu, head = 20) => { const out = []; for (let left = total - head; left > 0;) { const take = left + head <= mtu ? left : Math.floor((mtu - head) / 8) * 8; out.push(take + head); left -= take; } return out; };
export const resend = (total, mtu, head = 60) => { const out = []; for (let left = total - head; left > 0;) { const take = Math.min(left, mtu - head); out.push(take + head); left -= take; } return out; };
function TooBig() {
  const [v, setV] = useState(4), s = useStepper(4, { ms: 1300, from: 0 }), t = s.t, i = Math.floor(t + 1e-6), parts = v === 4 ? fragment(1500, MTU) : resend(1500, MTU), four = v === 4;
  const told = (four ? ["Parte un datagramma da 1.500 byte. Lungo la strada c'è un collegamento che ne porta al massimo 1.280.", `Non ci sta. Il router lo smonta in due datagrammi, da ${num(parts[0])} e ${num(parts[1])} byte, ognuno con la sua intestazione. È un lavoro lento, e intanto gli altri aspettano.`, "I due pezzi viaggiano ognuno per conto suo.", "Li rimette insieme l'host di destinazione, e nessun altro.", "Arrivato intero. Se per strada si fosse perso un pezzo, l'altro non sarebbe servito a niente."]
    : ["Parte lo stesso datagramma, sulla stessa strada.", "Non ci sta. Il router **lo butta**, e avvisa il mittente con un messaggio ICMP: «Packet Too Big, da qui passano 1.280 byte».", `Il mittente rispedisce i dati in due datagrammi più piccoli, da ${num(parts[0])} e ${num(parts[1])} byte. Da adesso lo sa, e non sbaglia più.`, "I due datagrammi passano dalla galleria.", "Arrivati, senza che nessun router abbia dovuto smontare niente."])[i];
  return (
    <>
      <Toggle label="Protocollo" value={v} onChange={(x) => { setV(x); s.restart(); }} options={[[4, "IPv4"], [6, "IPv6"]]} />
      <Scene h={(w, n) => (n ? 236 : 262)} label={told.replace(/\*/g, "")}>
        {(w, n) => {
          const F = n ? 190 : 210, k = n ? 0.5 : 1, X = n ? { a: 34, r: 134, t: w * 0.59, b: w - 26 } : { a: 70, r: 330, t: w * 0.59, b: w - 62 }, tall = (b) => (30 + (b / 1500) ** 2 * 62) * (n ? 0.62 : 1), len = (b) => (70 + (b / 1500) * 70) * k, stopAt = X.r - (n ? 48 : 92), home = X.a + (n ? 26 : 60), exit = X.b - (n ? 40 : 100);
          const T = (x, b, key, o = 1) => <g key={key} opacity={o}><Truck x={x} y={F} w={len(b)} tall={tall(b)} color={four ? C.client : C.ok} label={n && b < 400 ? undefined : num(b)} /></g>, pair = (x) => [T(x + (n ? 20 : 44), parts[0], "p0"), T(x - (n ? 34 : 66), parts[1], "p1")];
          const f = t - i, big = (x, o) => T(x, 1500, "big", o);
          const trucks = four ? (t <= 1 ? big(lerp(home, stopAt, ease(t))) : t < 2 ? <>{big(stopAt, 1 - f)}<g opacity={f}>{pair(X.r - (n ? 26 : 46))}</g></> : t < 3 ? pair(lerp(X.r - (n ? 26 : 46), exit, ease(t - 2))) : <><g opacity={1 - clamp(t - 3)}>{pair(exit)}</g>{big(exit, clamp(t - 3))}</>)
            : t <= 1 ? big(lerp(home, stopAt, ease(t))) : t < 2 ? big(stopAt, Math.max(0, 1 - 1.4 * f)) : t < 3 ? <>{t > 2.02 && pair(lerp(home, stopAt - (n ? 6 : 16), ease(t - 2)))}</> : pair(lerp(stopAt - (n ? 6 : 16), exit, ease(t - 3)));
          const through = four ? t >= 2 && t < 3.01 : t >= 3;
          return (
            <>
              <rect x={-10} y={F} width={w + 20} height={60} fill="#20262e" /><path d={`M-10 ${F + 22}H${w + 10}`} stroke="#8b949e" strokeWidth={2} strokeDasharray="22 16" opacity={0.5} />
              <Tunnel x={X.t} y={F} w={n ? 92 : 190} h={n ? 52 : 82} hill={n ? 104 : 150} back />
              <Building x={X.a - (n ? 8 : 16)} y={F} w={n ? 34 : 66} h={n ? 60 : 92} floors={4} cols={3} color={C.client} /><Label x={X.a - (n ? 6 : 14)} y={F + (n ? 40 : 46)}>mittente</Label><Rack x={X.b} y={F} h={n ? 60 : 98} /><Label x={X.b - (n ? 4 : 0)} y={F + (n ? 40 : 46)}>{n ? "arrivo" : "destinazione"}</Label>
              <Router x={X.r} y={F} h={n ? 44 : 70} /><Label x={X.r} y={F + (n ? 40 : 46)}>router</Label>
              {trucks}
              {!through && <Tunnel x={X.t} y={F} w={n ? 92 : 190} h={n ? 52 : 82} hill={n ? 104 : 150} />}{through && <Tunnel x={X.t} y={F} w={n ? 92 : 190} h={n ? 52 : 82} hill={n ? 104 : 150} />}
              <g><rect x={X.t - (n ? 32 : 46)} y={F - (n ? 82 : 122)} width={n ? 64 : 92} height={n ? 22 : 26} rx={4} fill="#facc15" stroke="#0b0f16" /><text x={X.t} y={F - (n ? 66 : 104)} textAnchor="middle" fontSize={n ? 13 : 14.5} fontWeight={700} fill="#0b0f16">max 1.280</text></g>
              {!four && i === 1 && f < 0.6 && <Cross x={stopAt} y={F - (n ? 30 : 48)} r={n ? 12 : 20} />}
              {!four && t > 1 && t < 2.02 && <Letter x={lerp(X.r, X.a + 10, ease(clamp(t - 1)))} y={F - (n ? 96 : 134)} w={n ? 24 : 34} color={C.cache} />}{!four && t >= 1.05 && t <= 2.3 && <Bubble x={n ? X.r : X.r} y={F - (n ? 104 : 142)} lines={n ? ["troppo grande", "max 1.280"] : ["Packet Too Big: max 1.280"]} side={-1} gap={n ? -40 : -60} size={n ? 13 : 14} color="#fde68a" />}
              {four && t >= 0.95 && t < 1.8 && <Bubble x={X.r} y={F - (n ? 86 : 78)} lines={n ? ["non ci sta"] : ["non ci sta: lo divido"]} side={1} gap={n ? -30 : -30} size={n ? 13 : 14} color="#dbeafe" />}
              {t >= 4 && <Check x={X.b} y={F - (n ? 74 : 116)} r={10} />}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
    </>
  );
}

// ---- figura 4.27: la busta nella busta ---------------------------------------------------------------------------------------------
export const NODES = ["A", "B", "C", "D", "E", "F"], IS6 = [1, 1, 0, 0, 1, 1];
export function onLink(i) {                                               // che cosa viaggia sul tratto i (0 = da A a B)
  const inner = { v: 6, da: "A", a: "F" };
  return IS6[i] && IS6[i + 1] ? inner : { v: 4, da: "B", a: "E", protocollo: 41, dati: inner };
}
const Wrap = ({ x, y, n, f = 1 }) => { const w = n ? 268 : 330, h = n ? 128 : 142, l = x - w / 2, t = y - h / 2; return <g opacity={f}><rect x={l + 3} y={t + 4} width={w} height={h} rx={4} fill="#000" opacity={0.4} /><rect x={l} y={t} width={w} height={h} rx={4} fill="#dbeafe" stroke="#1d4ed8" strokeWidth={1.4} /><rect x={l} y={t} width={w} height={6} fill={C.client} /><rect x={l + w - 36} y={t + 14} width={26} height={28} rx={1.5} fill={C.client} stroke="#fff" strokeWidth={1.6} strokeDasharray="2.4 1.6" /><text x={l + w - 23} y={t + 33} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0b0f16">v4</text>{[["da", "B"], ["per", "E"]].map(([a, b], i) => <text key={a} x={l + 12} y={t + 28 + i * 22} fontSize={15} fill="#1e293b">{a} <tspan fontWeight={700}>{b}</tspan></text>)}<text x={l + 12} y={t + 76} fontSize={13.5} fill="#1e293b">protocollo</text><text x={l + 12} y={t + 94} fontSize={16} fontWeight={700} fill="#b45309">41</text></g>; };
function TunnelView() {
  const [view, setView] = useState("real"), s = useStepper(5, { ms: 1300, from: 0 }), t = s.t, real = view === "real", at = Math.floor(t + 1e-6), seg = Math.min(4, at), link = onLink(t >= 0.9 && t < 1 ? 1 : seg), wrapped = link.v === 4 && t >= 0.9;
  const told = real ? ["A prepara un datagramma IPv6 per F. Fra loro però ci sono due router, C e D, che parlano solo IPv4.", "B è l'ultimo a capire IPv6. Prende il datagramma **intero** e lo mette nei dati di un datagramma IPv4, indirizzato a E.", "C vede un datagramma IPv4 da B per E, come ce ne sono tanti. Lo inoltra, senza sapere che cosa contiene.", "D fa lo stesso.", "E riceve una busta indirizzata a lui. Il numero di protocollo, **41**, dice che dentro c'è IPv6. La apre, e continua come se il datagramma gli fosse arrivato da un vicino.", "F riceve il datagramma di A, identico a com'era partito."][at]
    : ["Vista logica: per IPv6 la strada è A, B, E, F. Fra B ed E c'è un collegamento solo.", "B passa il datagramma a E.", "È dentro il tunnel. Che strada faccia lì dentro, a IPv6 non interessa.", "È ancora nel tunnel.", "E lo riceve da B, come da un vicino qualunque.", "F riceve il datagramma di A."][at];
  return (
    <>
      <Toggle label="Vista" value={view} onChange={setView} options={[["real", "Reale", "tutti i router"], ["logical", "Logica", "come la vede IPv6"]]} />
      <Scene h={(w, n) => (n ? 356 : 372)} label={told.replace(/\*/g, "")}>
        {(w, n) => {
          const X = (i) => (n ? 28 + (i * (w - 56)) / 5 : 54 + (i * (w - 108)) / 5), F = n ? 306 : 322, bx = X(1) + (n ? 18 : 34), ex = X(4) - (n ? 18 : 34), top = F - (n ? 104 : 124), f = t - Math.min(4, at), x = t >= 5 ? X(5) : lerp(X(seg), X(seg + 1), ease(f)), ew = n ? 150 : 176, py = n ? 84 : 92, inside = x > bx - 4 && x < ex + 4, px = clamp(x, n ? 142 : 172, w - (n ? 142 : 172)), hide = !real && inside;
          return (
            <>
              <rect x={-10} y={F} width={w + 20} height={70} fill="#1d232b" /><path d={`M-10 ${F}H${w + 10}`} stroke="#4b5665" strokeWidth={2} />
              <path d={`M${bx - (n ? 14 : 46)} ${F}Q${bx + (n ? 10 : 20)} ${top + 6} ${bx + (n ? 40 : 90)} ${top + 6}Q${(bx + ex) / 2} ${top - 22} ${ex - (n ? 40 : 90)} ${top + 6}Q${ex - (n ? 10 : 20)} ${top + 6} ${ex + (n ? 14 : 46)} ${F}z`} fill="#3a4733" stroke="#566b4a" strokeWidth={1.5} />{Array.from({ length: n ? 8 : 18 }, (_, i) => <path key={i} d={`M${lerp(bx + (n ? 26 : 60), ex - (n ? 26 : 60), i / (n ? 7 : 17))} ${top + 12 + ((i * 13) % 18)}l-5 11h10z`} fill="#55704a" />)}
              <rect x={bx} y={F - (n ? 58 : 76)} width={ex - bx} height={n ? 58 : 76} fill={real ? "#11161d" : "#2b3627"} stroke={real ? "#6b7685" : "#566b4a"} strokeWidth={2} />{[bx, ex].map((q) => <rect key={q} x={q - (n ? 4 : 7)} y={F - (n ? 64 : 84)} width={n ? 8 : 14} height={n ? 64 : 84} rx={2} fill="url(#k-plaster)" stroke="#59636f" />)}
              <Label x={(bx + ex) / 2} y={top + (n ? 34 : 36)} bold color="#dbe7cf">{real ? "tunnel: rete IPv4" : "tunnel"}</Label>
              <Cable points={[[X(0), F - 12], [X(5), F - 12]]} w={n ? 5 : 7} color={C.ok} lit={!real} />{real && <Cable points={[[X(1), F - 12], [X(4), F - 12]]} w={n ? 5 : 7} color={C.client} />}{real && [[0, 1], [4, 5]].map(([a, b]) => <Cable key={a} points={[[X(a), F - 12], [X(b), F - 12]]} w={n ? 5 : 7} color={C.ok} />)}
              {NODES.map((name, i) => (!real && !IS6[i] ? null : <g key={name}><Router x={X(i)} y={F} h={n ? 38 : 54} seed={i + 1} /><Label x={X(i)} y={F + 19} bold size={15}>{name}</Label><Label x={X(i)} y={F + 37} color={IS6[i] ? "#6ee7b7" : "#9cc9ff"}>{IS6[i] ? "IPv6" : "IPv4"}</Label></g>))}
              {!hide && <path d={`M${px} ${py + (real && wrapped ? (n ? 64 : 71) : (n ? 38 : 40))}L${x} ${F - (n ? 46 : 62)}`} stroke="#8b949e" strokeWidth={1.4} strokeDasharray="4 4" />}
              {!hide && <g><Glow x={x} y={F - 26} r={n ? 18 : 26} color={wrapped && real ? C.client : C.ok} /><Datagram x={x} y={F - (n ? 24 : 32)} w={n ? 26 : 36} color={wrapped && real ? C.client : C.ok} /></g>}
              {real && wrapped && <Wrap x={px} y={py} n={n} f={clamp((t - 0.9) * 10)} />}
              {!hide && <Datagram x={px + (real && wrapped ? (n ? 48 : 62) : 0)} y={py + (real && wrapped ? 18 : 0)} w={real && wrapped ? (n ? 150 : 176) : ew} v={6} color={C.ok} from={["da A"]} to={["per F"]} note="flusso X" />}
              {hide && <Label x={w / 2} y={py} color="#8b949e">è dentro il tunnel</Label>}{t >= 5 && <Check x={X(5) - (n ? 0 : 0)} y={F - (n ? 60 : 78)} r={9} />}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Trace>{(() => { const L = real ? link : { v: 6, da: "A", a: "F" }, line = `tratto ${real ? `${NODES[seg]}–${NODES[seg + 1]}` : ["A–B", "B–E", "B–E", "B–E", "E–F"][seg]}\n`; return L.v === 6 ? `${line}IPv6  da A  a F  flusso X\n      dati\n ` : `${line}IPv4  da B  a E  protocollo 41\n      IPv6  da A  a F  flusso X\n            dati`; })()}</Trace>
      <p className="now"><Inline text={told} /></p>
    </>
  );
}

// ---- a che punto siamo ---------------------------------------------------------------------------------------------------------------
const USE = [["France", "francia", "Francia", 73, "Gli operatori francesi l'hanno acceso quasi tutti sulla linea di casa. L'autorità delle comunicazioni pubblica ogni anno quanto ha fatto ciascuno."], ["India", "india", "India", 72, "È cresciuta sui telefoni, quando di indirizzi IPv4 da distribuire non ce n'erano quasi più."], ["Italy", "italia", "Italia", 17, "Molto sotto la media. Nel 2023 sulla linea fissa lo offriva solo una parte degli operatori, e mancava il più grande."], ["Spain", "spagna", "Spagna", 10, "Stesso continente della Francia, un settimo dell'uso."], ["Egypt", "egitto", "Egitto", 4, "Qui quasi tutto passa ancora per IPv4."]];
function Use() {
  const [k, setK] = useState(2), [, , name, share, text] = USE[k], tint = (v) => (v > 60 ? C.ok : v > 15 ? "#a3b84a" : v > 8 ? C.cache : C.bad);
  return (
    <>
      <MapView map={MAPS.paesi} areas={Object.fromEntries(USE.map(([id, , , v]) => [id, tint(v)]))} zoom={{ x: 40, y: 0, w: 760, h: 430 }} label={USE.map(([, , nm, v]) => `${nm} ${v}%`).join(", ")}>
        {(at, go, w, n) => USE.map(([id, place, nm, v], i) => <Pin key={id} p={at(place)} color={tint(v)} r={i === k ? 5 : 3.4} pulse={i === k} bold={i === k} label={`${nm} ${v}%`} anchor={["francia", "spagna"].includes(place) ? "end" : "start"} dx={["francia", "spagna"].includes(place) ? -9 : 9} />)}
      </MapView>
      <div className="bars" role="group" aria-label="Quota di utenti che raggiungono Google con IPv6">
        {USE.map(([id, , nm, v], i) => <button key={id} aria-pressed={i === k} onClick={() => setK(i)}><span>{nm}</span><i><b style={{ width: `${v}%`, background: tint(v) }} /></i><em>{v}%</em></button>)}
        <div><span>mondo</span><i><b style={{ width: "50%", background: "#8b98a8" }} /></i><em>50%</em></div><div><span>nel libro, 2020</span><i><b style={{ width: "25%", background: "#59636f" }} /></i><em>25%</em></div>
      </div>
      <p className="now"><Inline text={`**${name}, ${share}%.** ${text}`} /></p>
    </>
  );
}

export const scenes = { magazzino: Store, quanti: HowMany, datagramma6: V6, spariti: Fate, camion: () => <><Defs3 /><TooBig /></>, tunnel: () => <><Defs3 /><TunnelView /></>, adozione: Use };

export const checks = [
  { name: "a fine 2011 non ne resta nessuno", got: () => freeAt(2011), want: 0 },
  { name: "gli ultimi cinque, uno per registro", got: () => [LAST5.length, new Set(SLASH8.filter((b) => LAST5.includes(b.n)).map((b) => b.who)).size], want: [5, 5] },
  { name: "nel 2010 ne escono diciannove", got: () => freeAt(2009) - freeAt(2010), want: 19 },
  { name: "32 bit: circa 17 campi da calcio (105 × 68 m) per indirizzo", got: () => Math.round(areaFor(32) / 7140), want: 17 },
  { name: "60 bit: circa 4 cm², un francobollo", got: () => Math.round(areaFor(60) * 1e4), want: 4 },
  { name: "72 bit: un decimo di mm², un granello di sabbia", got: () => Math.round(areaFor(72) * 1e7) / 10, want: 0.1 },
  { name: "fra 112 e 128 bit c'è un fattore 65.536", got: () => areaFor(112) / areaFor(128), want: 65536 },
  { name: "header IPv6: 40 byte", got: () => HEAD6.length, want: 40 },
  { name: "indirizzo per esteso", got: () => groups("2001:db8:1::a").join(":"), want: "2001:0db8:0001:0000:0000:0000:0000:000a" },
  { name: "IPv4 smonta 1.500 byte in 1.276 e 244", got: () => fragment(1500, 1280), want: [1276, 244] },
  { name: "IPv6 rispedisce in 1.280 e 280", got: () => resend(1500, 1280), want: [1280, 280] },
  { name: "nel tunnel viaggia IPv4 da B a E, protocollo 41", got: () => [0, 1, 2, 3, 4].map((i) => { const l = onLink(i); return l.v + l.da + l.a + (l.protocollo || ""); }), want: ["6AF", "4BE41", "4BE41", "4BE41", "6AF"] },
];

export const style = `
.tut .legend{display:flex;flex-wrap:wrap;gap:6px 20px;margin-bottom:12px;font-size:15px;color:var(--text)}.tut .legend span:before{content:"";display:inline-block;width:12px;height:12px;margin-right:8px;border-radius:2px;background:var(--c);vertical-align:-1px}
.tut .bars{display:grid;gap:4px;margin-top:14px}.tut .bars>*{display:grid;grid-template-columns:130px minmax(0,1fr) 54px;gap:12px;align-items:center;min-height:40px;padding:4px 12px;border:1px solid transparent;border-radius:7px;background:none;color:var(--text);font:inherit;font-size:15px;text-align:left}.tut .bars button{cursor:pointer;border-color:var(--line);background:#0a0e14}.tut .bars button:hover{border-color:var(--line2)}.tut .bars button[aria-pressed=true]{border-color:var(--blue)}
.tut .bars i{height:14px;border-radius:3px;background:#1b222b;overflow:hidden}.tut .bars b{display:block;height:100%;border-radius:3px}.tut .bars em{font:600 15px "JetBrains Mono",monospace;text-align:right;color:var(--head)}.tut .bars div{color:var(--dim)}
@media(max-width:560px){.tut .bars>*{grid-template-columns:96px minmax(0,1fr) 46px;gap:8px;padding:4px 8px}}
`;

const P4 = "4.3.4 IPv6";
export const lessons = [
  {
    id: "4.3.4", n: "4.3.4", part: P4, title: "Perché serviva IPv6", subtitle: "Un magazzino di indirizzi che si svuota", pages: "18–19",
    open: `All'inizio degli anni Novanta Internet cresceva a un ritmo impressionante, e ogni rete nuova si prendeva i suoi indirizzi. Qualcuno si mise a fare i conti. Quattro miliardi, tolti quelli sprecati con le [classi](#4.3.2b), non sarebbero bastati. Non si sapeva **quando** sarebbero finiti. Si sapeva però che sostituire il protocollo su cui poggia tutto il resto avrebbe richiesto anni. Così l'IETF, il gruppo che scrive gli standard di Internet, cominciò subito a preparare il successore. Lo chiamò **IPv6**.`,
    blocks: [
      { type: "text", ref: "4.3.4", title: "Quando finiranno?", body: `Se ne discusse parecchio. I due responsabili del gruppo che doveva stimarlo arrivarono a due date lontane dieci anni: il **2008** e il **2018**.

La realtà si è messa in mezzo. Nel **febbraio 2011** IANA, l'ufficio che tiene il registro centrale, ha consegnato l'ultima riserva di indirizzi ai registri regionali. Da quel giorno ognuno di loro ha potuto distribuire solo le scorte che aveva. Finite quelle, non c'è più nessun magazzino a cui chiedere.` },
      { type: "scene", id: "magazzino", title: "Il magazzino centrale, dal 1990 al 2011", intro: "Ogni scatola è un blocco /8, cioè 16,7 milioni di indirizzi. Premi Avvia, oppure trascina il cursore.", caption: "I dati sono quelli del [registro IANA](https://www.iana.org/assignments/ipv4-address-space/ipv4-address-space.xhtml). La data è quella in cui il blocco è passato a chi lo gestisce oggi: alcuni dei più vecchi erano già in uso prima." },
      { type: "text", title: "Partire vent'anni prima", body: `Se le stime più lontane parlavano del 2018, perché muoversi nei primi anni Novanta? Perché un protocollo di rete sta dentro **ogni** router e **ogni** computer del mondo. Fra scriverlo, metterlo nei sistemi e farlo accendere a tutti passano decenni. Chi iniziò allora lo aveva capito, e aveva ragione: trent'anni dopo non abbiamo ancora finito.

Già che c'erano, i progettisti sistemarono anche altre cose che in IPv4 si erano rivelate scomode. Le vediamo nella [prossima lezione](#4.3.4b).

Una curiosità: che fine ha fatto **IPv5**? Il numero era destinato a un altro protocollo, ST-2, che poi fu abbandonato.` },
      { type: "today", body: "Anche le scorte regionali sono finite, quasi tutte. APNIC ha toccato il fondo nel 2011, RIPE NCC [nel 2012](https://labs.apnic.net/ipv4), LACNIC nel 2014, ARIN nel 2015. Ad AFRINIC resta ancora qualcosa." },
      { type: "work", body: "Un indirizzo che scarseggia ha un prezzo. Da febbraio 2024 AWS fa pagare ogni IPv4 pubblico [0,005 dollari l'ora](https://aws.amazon.com/blogs/aws/new-aws-public-ipv4-address-charge-public-ip-insights), circa 3,60 al mese, anche se è attaccato a una macchina accesa. Venti servizi con un IP a testa fanno più di 70 dollari al mese di soli numeri. Mettili dietro un solo load balancer, e la voce quasi sparisce." },
      { type: "check", id: "c-finiti", q: "Il magazzino centrale è vuoto dal 2011. Come mai Internet ha continuato a crescere?", answer: 1, options: [
        ["Perché dopo il 2011 tutti sono passati a IPv6", "Magari. Quindici anni dopo siamo circa a metà."],
        ["Perché con il NAT molti apparecchi si dividono un indirizzo solo", "Prima quelli di una casa, poi quelli di un intero quartiere, con il NAT del provider. In più gli indirizzi già assegnati si comprano e si vendono."],
        ["Perché ICANN ha aggiunto altri blocchi", "Non può: 32 bit danno 2³² combinazioni, e non una di più."]] },
    ],
    recap: ["IPv6 nasce nei primi anni Novanta, perché gli indirizzi a 32 bit non sarebbero bastati.", "L'ultima riserva centrale è stata assegnata nel febbraio 2011.", "Il NAT ha fatto guadagnare tempo, e ha tolto fretta."],
    words: [["IETF", "Il gruppo aperto che scrive gli standard di Internet, gli RFC."], ["IANA", "L'ufficio, oggi dentro ICANN, che tiene il registro centrale degli indirizzi."]],
  },
  {
    id: "4.3.4b", n: "4.3.4", part: P4, title: "La busta di IPv6", subtitle: "Più grande, e molto più semplice", pages: "19–21",
    open: `Se devi cambiare la busta a tutto il mondo, conviene farlo una volta sola e approfittarne. Chi ha progettato IPv6 non si è limitato ad allungare gli indirizzi. Ha guardato gli anni di esperienza con IPv4, si è chiesto che cosa **faceva perdere tempo ai router**, e l'ha tolto. Il risultato pesa il doppio, 40 byte invece di 20, ma ha nove caselle invece di quattordici. Vediamo che cosa c'è di nuovo, che cosa è rimasto, e che cosa è sparito.`,
    blocks: [
      { type: "text", ref: "4.3.4+1", title: "Indirizzi che non finiscono", body: `La novità più grande è la lunghezza: un indirizzo passa da 32 a **128 bit**. Non sono quattro volte tanti indirizzi. Ogni bit in più li **raddoppia**, e qui i raddoppi sono novantasei. Il libro dice che ogni granello di sabbia del pianeta può avere il suo. È vero, e ne avanzano.` },
      { type: "scene", id: "quanti", title: "Un indirizzo ogni…", intro: "Distribuisci gli indirizzi su tutta la superficie della Terra, mari compresi. Allunga l'indirizzo e guarda quanto spazio tocca a ognuno." },
      { type: "text", title: "Come si leggono", body: `Il libro rimanda all'[RFC 4291](https://www.rfc-editor.org/rfc/rfc4291), ma due righe bastano. Un indirizzo IPv6 è scritto in **otto gruppi** di quattro cifre esadecimali, separati da due punti. Gli zeri all'inizio di un gruppo si possono togliere, e una sola volta si può scrivere \`::\` al posto di una fila di gruppi a zero.

Quindi \`2001:db8:1::a\` sta per 2001:0db8:0001:0000:0000:0000:0000:000a. I prefissi funzionano come prima: \`2001:db8::/32\` è un blocco.` },
      { type: "text", title: "Anycast: uno qualsiasi del gruppo", body: `Con IPv4 un datagramma va a un host solo (*unicast*) o a tutti i membri di un gruppo (*multicast*). IPv6 aggiunge un terzo tipo, l'**indirizzo anycast**. Lo portano in molti, e il datagramma arriva a **uno qualsiasi** di loro, di solito il più vicino. L'esempio del libro è una GET che trova da sola il più vicino fra tanti siti identici.` },
      { type: "today", body: "In pratica l'anycast si fa anche con IPv4, annunciando lo stesso blocco da tanti posti. `1.1.1.1` di Cloudflare e `8.8.8.8` di Google funzionano così: da Bolzano e da Tokyo scrivi allo stesso indirizzo, e ti rispondono macchine diverse." },
      { type: "text", title: "Una busta sempre uguale", body: `La seconda novità è un header di **40 byte**, né uno di più né uno di meno. Un router sa in anticipo dove cominciano i dati e può lavorare più in fretta. Le opzioni esistono ancora, ma sono state messe da un'altra parte, come vedi fra poco.

La terza è l'etichetta di **flusso**. Un flusso è un insieme di datagrammi per cui chi spedisce chiede lo stesso trattamento: l'audio e il video di una chiamata, per esempio, oppure il traffico di chi paga per un servizio migliore. Una mail o un file di solito no. Che cosa sia esattamente un flusso, il libro lo ammette, i progettisti non l'hanno definito bene. Avevano però intuito che un giorno sarebbe servito distinguerli.` },
      { type: "scene", id: "datagramma6", fig: "4.26", title: "Il datagramma IPv6, casella per casella", intro: "È lo stesso contenuto della lezione 4.3.1, chiuso in una busta nuova. Tocca un campo.", caption: "Il prefisso 2001:db8::/32 è riservato agli esempi." },
      { type: "text", title: "Che cosa è rimasto", body: `**Versione**: vale 6. Non è un interruttore: scriverci 4 non trasforma la busta in una di IPv4. Se bastasse, la transizione sarebbe una passeggiata.

La **classe di traffico** è il vecchio tipo di servizio. La **lunghezza del payload** conta solo quello che viene dopo i 40 byte. **Next header** è il campo protocollo, con gli stessi numeri: 6 per TCP, 17 per UDP. **Hop limit** è il TTL: ogni router toglie 1, e a zero il datagramma si butta.` },
      { type: "text", title: "Che cosa non c'è più", body: `Mancano tre cose, e tutte e tre per la stessa ragione: **far correre i router**.

**La frammentazione.** Un router IPv6 non divide mai un datagramma. Può farlo solo chi spedisce, e può ricomporlo solo chi riceve.

**Il checksum dell'header.** Era un doppione: controllano già il trasporto sopra e il collegamento sotto. E siccome il TTL cambiava a ogni tappa, ogni router doveva ricalcolarlo.

**Le opzioni.** Non sono scomparse, si sono spostate. Il campo next header può indicare un header di opzioni, così come indica TCP o UDP. L'header principale resta di lunghezza fissa.` },
      { type: "scene", id: "spariti", title: "Che fine hanno fatto i campi di IPv4", intro: "Questa è la busta vecchia. Il colore di ogni casella dice che cosa le è successo; toccala per sapere perché." },
      { type: "text", title: "Troppo grande? Arrangiati", body: `Che cosa succede allora a un datagramma che non entra nel collegamento successivo? Con IPv4 il router lo faceva a pezzi. Con IPv6 **lo butta**, e manda al mittente un messaggio ICMP, *Packet Too Big*. Il mittente rispedisce i dati in datagrammi più piccoli. Il lavoro pesante si è spostato dai router, che servono tutti, ai due computer interessati.` },
      { type: "scene", id: "camion", title: "Una galleria troppo bassa", intro: "Fai lo stesso viaggio con i due protocolli.", caption: "I camion sono datagrammi, l'altezza è la loro lunghezza in byte. 1.280 byte è il minimo che ogni collegamento IPv6 deve saper portare." },
      { type: "today", body: "Dal 2017 la specifica è [RFC 8200](https://www.rfc-editor.org/rfc/rfc8200.html), che sostituisce il 2460 citato dal libro. I campi sono gli stessi." },
      { type: "work", body: "In un URL l'indirizzo IPv6 va fra parentesi quadre, altrimenti i due punti si confondono con la porta: `http://[::1]:3000`. `::1` è il `127.0.0.1` di IPv6, ed è anche la causa di un errore classico. Il server ascolta solo su `127.0.0.1`, il client cerca `localhost`, e il sistema traduce `localhost` in `::1`: ECONNREFUSED, con il server acceso. Le versioni di Node dalla 17 alla 19 si fermavano lì, dalla 20 in poi provano anche l'altro indirizzo." },
      { type: "check", id: "c-peso", q: "L'header di IPv6 è grande il doppio di quello di IPv4. Perché un router lo elabora più in fretta?", answer: 0, options: [
        ["Perché ha lunghezza fissa, niente checksum da rifare e niente frammenti da creare", "Leggere qualche byte in più costa poco. Costava fare conti diversi a ogni datagramma."],
        ["Perché gli indirizzi più lunghi si confrontano più in fretta", "Semmai il contrario: ci sono più bit da guardare. Il guadagno viene da tutto quello che è stato tolto."],
        ["Perché i router per IPv6 sono più nuovi", "Il guadagno sta nel formato, su qualunque macchina."]] },
    ],
    recap: ["128 bit: finiti i problemi di spazio.", "Header fisso di 40 byte, con meno campi.", "Spariti frammentazione nei router e checksum; le opzioni stanno in un header a parte.", "Se un datagramma è troppo grande il router lo butta e avvisa: Packet Too Big."],
    words: [["Indirizzo anycast", "Un indirizzo portato da più host: il datagramma arriva a uno solo, di solito il più vicino."], ["Flusso", "Un insieme di datagrammi che chiede lo stesso trattamento, per esempio una videochiamata."], ["Next header", "Il campo che dice che cosa segue l'header: TCP, UDP, oppure un header di opzioni."], ["Hop limit", "Il TTL di IPv6."], ["Packet Too Big", "Il messaggio ICMP con cui un router IPv6 dice quanto può essere grande un datagramma."]],
  },
  {
    id: "4.3.4c", n: "4.3.4", part: P4, title: "Da IPv4 a IPv6 senza spegnere niente", subtitle: "Tunnel, e una transizione che dura da decenni", pages: "22–24",
    open: `Il protocollo nuovo c'è, ed è migliore. Resta da sostituire quello vecchio **mentre tutti lo usano**. È un problema diverso da quelli visti finora: non riguarda i bit, riguarda miliardi di apparecchi con miliardi di proprietari. E c'è un'asimmetria che complica tutto. Un sistema nuovo può imparare tutte e due le lingue. Uno già installato, che conosce solo IPv4, davanti a un datagramma IPv6 **non sa che cosa farsene**.`,
    blocks: [
      { type: "text", ref: "4.3.4+2", title: "Un giorno uguale per tutti?", body: `L'idea più semplice è un **flag day**: si sceglie una data, si spegne tutto, si aggiorna, si riaccende. L'ultima grande sostituzione di questo tipo risale a più di quarant'anni fa, quando TCP prese il posto di un protocollo chiamato NCP. La rete era minuscola, e la mandavano avanti poche persone che si conoscevano. Eppure già allora si capì che cambiare tutto in un giorno non era possibile: l'[RFC 801](https://www.rfc-editor.org/rfc/rfc801) previde mesi di convivenza. Oggi, con miliardi di dispositivi, non ci pensa nessuno.` },
      { type: "text", title: "Il tunnel", body: `La soluzione che si è diffusa di più, dice il libro, è il **tunneling**. Metti che due router, B ed E, parlino IPv6, ma che fra loro ce ne siano altri che conoscono solo IPv4. Quel tratto è il **tunnel**.

B prende il datagramma IPv6 **intero** e lo mette fra i dati di un datagramma IPv4, indirizzato a E. I router in mezzo inoltrano una normalissima busta IPv4, senza sapere che cosa c'è dentro. Il router E la riceve, vede che il numero di protocollo è **41**, e capisce: qui dentro c'è un datagramma IPv6. Lo tira fuori e lo manda avanti.` },
      { type: "scene", id: "tunnel", fig: "4.27", title: "Una busta dentro l'altra", intro: "Accompagna il datagramma da A a F. Poi guarda lo stesso viaggio con gli occhi di IPv6." },
      { type: "check", id: "c-tunnel", q: "Nel tratto fra C e D, quale destinazione legge il router D sulla busta?", answer: 2, options: [
        ["F, la destinazione finale", "F è scritto sulla busta interna, quella IPv6. D non la apre, e non saprebbe leggerla."],
        ["D, perché è il prossimo router", "Sulla busta non c'è mai il prossimo router. Vale anche nel tunnel."],
        ["E, l'uscita del tunnel", "La busta IPv4 va da B a E. Per i router in mezzo il viaggio finisce lì."]] },
      { type: "work", body: "Mettere un pacchetto dentro un altro è un'idea che ritrovi dappertutto. Una **VPN** fa questo, e in più cifra il pacchetto interno. Lo fanno le reti *overlay* di Docker e Kubernetes, per far credere a container su macchine diverse di essere vicini. Lo fanno le reti cellulari, nel capitolo 7. Il prezzo è sempre lo stesso: qualche decina di byte in meno per i dati, e quindi datagrammi che a un certo punto non ci stanno più." },
      { type: "text", title: "A che punto siamo", body: `IPv6 è partito piano, poi ha preso velocità. Quando il libro è uscito, più di un terzo dei domini del governo degli Stati Uniti funzionava anche con IPv6, e circa il **25%** degli utenti raggiungeva Google così. La spinta più forte viene dai telefoni: hanno tutti bisogno di un indirizzo, e lo standard delle reti mobili (3GPP) ha scelto IPv6 per i contenuti multimediali.` },
      { type: "scene", id: "adozione", title: "Quanti arrivano a Google con IPv6", intro: "Scegli un Paese.", caption: "Quote misurate da Google a marzo 2026, raccolte da [Internet Society](https://pulse.internetsociety.org/blog/18-years-later-ipv6-reaches-majority). Sulla Francia: [Arcep](https://www.arcep.fr/fileadmin/reprise/observatoire/ipv6/Arcep_2026_Barometer_of_the_Transition_to_IPv6.pdf). Sull'Italia nel 2023: [Internet Society](https://pulse.internetsociety.org/en/news/ipv6-italy-grows-but-remains-the-tail-for-europe/)." },
      { type: "today", body: "Il 28 marzo 2026 IPv6 ha superato per la prima volta [la metà](https://pulse.internetsociety.org/blog/18-years-later-ipv6-reaches-majority) degli accessi a Google. E la strada non è stata quella del libro: i tunnel automatici, usati fino al 2010, sono praticamente spariti. Quasi tutti hanno acceso i due protocolli **insieme**, *dual stack*. Molte reti mobili ormai fanno il contrario di ieri: dentro usano [solo IPv6](https://www.ietf.org/archive/id/draft-ietf-v6ops-6mops-04.html), e traducono quando devono raggiungere un sito rimasto a IPv4." },
      { type: "text", title: "Le fondamenta e la vernice", body: `Dagli anni Novanta sono stati annunciati tanti protocolli nuovi per il livello di rete, ognuno come la prossima rivoluzione: il multicast, la prenotazione delle risorse, IPv6 stesso. Quasi nessuno si è diffuso davvero. Intanto, un piano più su, le applicazioni nuove si imponevano in pochi anni: il web, i messaggi, lo streaming, i giochi, i social.

Il libro lo spiega con una casa. Cambiare il livello di rete vuol dire **rifare le fondamenta**: o butti giù tutto, o fai uscire per un po' chi ci abita. Cambiare un'applicazione vuol dire **dare una mano di vernice**: è facile, e se il colore è bello i vicini ti copiano. La rete cambierà ancora, ma con tempi molto più lunghi.` },
      { type: "rule", body: "Sopra IP le applicazioni possono essere diverse, sotto IP i cavi anche. IP no: dev'essere lo stesso per tutti, e per questo è così difficile da cambiare." },
      { type: "work", body: "Per i tuoi servizi accendere IPv6 vuol dire quasi sempre aggiungere un record **AAAA** accanto al record A. Poi controlla due punti nel codice. Le colonne `varchar(15)` per gli indirizzi: un IPv6 può occupare 39 caratteri. E i limiti per IP: un utente IPv6 ha di solito un intero /64, cioè miliardi di miliardi di indirizzi, quindi il limite va messo sul /64 e non sull'indirizzo singolo." },
    ],
    recap: ["Un giorno unico per cambiare tutto non è mai stato possibile.", "Tunneling: il datagramma IPv6 viaggia intero dentro un datagramma IPv4, con numero di protocollo 41.", "Nel 2026 circa metà degli utenti di Google usa IPv6, con differenze enormi fra un Paese e l'altro.", "Cambiare la rete è rifare le fondamenta, cambiare l'applicazione è dare la vernice."],
    words: [["Flag day", "Il giorno in cui tutti dovrebbero cambiare sistema nello stesso momento."], ["Tunneling", "Trasportare un pacchetto dentro i dati di un altro, per attraversare una rete che non lo capisce."], ["Tunnel", "Il tratto di rete attraversato così."], ["Dual stack", "Usare IPv4 e IPv6 insieme sulla stessa macchina."], ["Record AAAA", "Il record DNS che associa un nome a un indirizzo IPv6."]],
  },
];
