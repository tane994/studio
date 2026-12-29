// Capitolo 1, 1.4.3: i ritardi che nascono nei computer agli estremi
import { useState } from "react";
import { C, Hint, Slider, Stats, Stepper, Story, Trace, clamp, ease, lerp, num, useStepper } from "base";
import { Glow, HomeRouter, Label, Laptop, Phone, Photo, Scene, Shadow } from "kit";
import { Defs1, Mic, Pkt, TONE } from "./draw.jsx";
import { fill, rnd, time } from "./time.js";

// ---- il Wi-Fi: l'aria è una sola ------------------------------------------------------------------------------------------------------
const airTold = [
  "Il portatile ha un pacchetto pronto. Ma l'aria della stanza è **una sola**, e la usano tutti: la TV, il telefono, il router.",
  "In questo momento parla la TV. Se parlasse anche il portatile, i due segnali si mescolerebbero e andrebbero persi tutti e due. Quindi il portatile **aspetta**.",
  "La TV ha finito. Però aspettava anche il telefono. Per non partire insieme, ognuno conta una **piccola pausa a caso**. Quella del telefono è più corta.",
  "Parla il telefono. Il portatile lo sente, si ferma, e aspetta ancora.",
  "Di nuovo silenzio, l'ultimo pezzo di pausa, e tocca al portatile. Solo adesso il suo pacchetto lascia la stanza, e comincia il conto delle pagine prima.",
];
// Turni di parola sulla striscia del tempo, in una scala di comodo: chi, da, a
const TALK = [["tv", 0.4, 3], ["tel", 3.8, 5.6], ["io", 6.9, 8.6]], END = 9, CUTS = [0.8, 2.2, 3.75, 5.2, 8.4], WHO = { tv: [C.server, "la TV"], tel: [C.cache, "il telefono"], io: [C.client, "il portatile"] };
const Tv = ({ x, y, w }) => { const h = w * 0.57; return <g><Shadow x={x} y={y} w={w * 0.8} /><path d={`M${x - w * 0.18} ${y}L${x} ${y - 12}L${x + w * 0.18} ${y}`} stroke="#59636f" strokeWidth={3} fill="none" /><rect x={x - w / 2} y={y - 11 - h} width={w} height={h} rx={3} fill="#0b0e13" stroke="#6b7685" strokeWidth={1.4} /><Photo x={x - w / 2 + 3} y={y - 8 - h} w={w - 6} h={h - 6} seed={4} /></g>; };
const Waves = ({ x, y, r, color, side = 1 }) => [0.45, 0.72, 1].map((k, i) => <path key={k} d={`M${x} ${y - r * k}A${r * k} ${r * k} 0 0 ${side > 0 ? 1 : 0} ${x} ${y + r * k}`} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" opacity={1 - i * 0.26} />);
function Air() {
  return (
    <Story frames={airTold} ms={1700}>
      {(t, i) => (
        <Scene h={(w) => (w < 620 ? 322 : 330)} label="Una stanza con TV, telefono, portatile e router Wi-Fi: parla uno alla volta">
          {(w) => {
            const n = w < 620, now = i ? lerp(CUTS[i - 1], CUTS[i], clamp(t - i + 1)) : CUTS[0], who = TALK.find(([, a, b]) => now >= a && now <= b)?.[0], G = n ? 200 : 214, X = n ? { tv: 58, tel: 142, router: 214, io: 290 } : { tv: 130, tel: 330, router: 492, io: 716 }, l = n ? 8 : 24, r = w - (n ? 8 : 24), U = (v) => l + ((r - l) * v) / END, y = n ? 250 : 262, spot = { tv: [X.tv, G - (n ? 36 : 66)], tel: [X.tel, G - (n ? 36 : 44)], io: [X.io, G - (n ? 34 : 56)] }[who];
            const mine = i >= 4 && now >= 6.9 ? clamp((now - 6.9) / 1.4) : 0;
            return (
              <>
                <rect width={w} height={G} fill="#141b26" /><rect x={0} y={G} width={w} height={n ? 14 : 18} fill="#3a2c20" /><path d={`M0 ${G}H${w}`} stroke="#5b4636" strokeWidth={2} />{!n && <><rect x={396} y={24} width={92} height={70} fill="#0b1830" stroke="#4b5665" strokeWidth={4} /><path d="M442 24v70M396 59h92" stroke="#4b5665" strokeWidth={3} /></>}
                {spot && <Glow x={spot[0]} y={spot[1]} r={n ? 60 : 100} color={WHO[who][0]} opacity={0.5} />}
                <Tv x={X.tv} y={G} w={n ? 92 : 170} /><Phone x={X.tel} y={G} h={n ? 66 : 84}>{(a, b) => <Photo x={0} y={0} w={a} h={b} seed={2} />}</Phone><HomeRouter x={X.router} y={G} w={n ? 48 : 72} /><Laptop x={X.io} y={G} w={n ? 96 : 158}>{(a, b) => <><rect width={a} height={b} fill="#e9eef4" /><rect width={a} height={b * 0.14} fill="#1f2937" />{[0.3, 0.44, 0.58].map((f, k) => <rect key={f} x={a * 0.1} y={b * f} width={a * [0.7, 0.5, 0.62][k]} height={b * 0.05} fill="#9aa7b5" />)}</>}</Laptop>
                {spot && <Waves x={spot[0] + (who === "io" ? -(n ? 42 : 72) : n ? (who === "tv" ? 48 : 20) : who === "tv" ? 90 : 26)} y={spot[1]} r={n ? 26 : 40} color={WHO[who][0]} side={who === "io" ? -1 : 1} />}
                {mine > 0 && mine < 1 ? <Pkt x={lerp(X.io - (n ? 30 : 60), X.router, ease(mine))} y={lerp(G - (n ? 90 : 128), G - (n ? 52 : 74), ease(mine))} w={n ? 28 : 40} seed={1} flip={-1} /> : mine >= 1 ? <Pkt x={X.router} y={G - (n ? 56 : 82)} w={n ? 28 : 40} seed={1} flip={-1} /> : <Pkt x={X.io} y={G - (n ? 92 : 132)} w={n ? 28 : 40} seed={1} flip={-1} />}
                {mine === 0 && <Label x={X.io} y={G - (n ? 110 : 156)} bold color="#fcd34d">{n ? "aspetta" : "pronto, ma aspetta"}</Label>}
                <rect x={l} y={y} width={r - l} height={n ? 22 : 24} rx={3} fill="#1b222b" />
                <rect x={U(0.6)} y={y + (n ? 27 : 29)} width={Math.max(0, U(Math.min(now, 6.9)) - U(0.6))} height={6} rx={3} fill={TONE.queue} />
                {TALK.filter(([, a]) => now >= a).map(([id, a, b]) => <g key={id}><rect x={U(a)} y={y} width={U(Math.min(now, b)) - U(a)} height={n ? 22 : 24} fill={WHO[id][0]} />{now >= Math.min(b, a + 1.2) && <text x={(U(a) + U(b)) / 2} y={y + (n ? 15.5 : 16.5)} textAnchor="middle" fontSize={13} fontWeight={600} fill="#0b0f16">{n ? { tv: "TV", tel: "tel.", io: "tu" }[id] : WHO[id][1]}</text>}</g>)}
                <path d={`M${U(now)} ${y - 5}V${y + (n ? 38 : 40)}`} stroke="#fff" strokeWidth={2} /><Label x={U(0.6)} y={y + (n ? 52 : 56)} anchor="start" color="#fcd34d">{n ? "l'attesa del portatile" : "l'attesa del portatile, prima ancora di partire"}</Label>
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- la voce: riempire il pacchetto ------------------------------------------------------------------------------------------------------
export const HEAD = 40;                                                       // IP 20 + UDP 8 + RTP 12 byte
export const voice = (ms) => { const bytes = ms * 8; return { bytes, share: HEAD / (HEAD + bytes), kbps: ((bytes + HEAD) * 8) / ms, perSec: 1000 / ms }; };   // 64 kbps: 8 byte al millisecondo
const R = rnd(4), WAVE = Array.from({ length: 240 }, (_, i) => clamp(0.18 + 0.75 * Math.abs(Math.sin(i / 9) * Math.sin(i / 31 + 1)) * (0.55 + 0.45 * R()), 0.06, 1));
function Voice() {
  const [ms, setMs] = useState(20), s = useStepper(120, { ms: 60, from: 52 }), t = s.t, v = voice(ms), k = Math.floor(t / ms + 1e-6), f = t / ms - k;
  return (
    <>
      <Slider label="Voce in ogni pacchetto" min={5} max={60} step={5} value={ms} show={`${ms} ms, ${num(v.bytes)} byte`} onChange={(x) => { setMs(x); s.seek(52); }} />
      <Scene h={(w) => (w < 620 ? 300 : 192)} label={`Un microfono riempie pacchetti da ${ms} millisecondi di voce: ne sono partiti ${k}`}>
        {(w) => {
          const n = w < 620, y = n ? 74 : 92, x0 = n ? 62 : 104, x1 = n ? w - 14 : w * 0.46, step = n ? 4 : 4.6, bars = Math.floor((x1 - x0) / step), bx = n ? w / 2 - 20 : w * 0.46 + 116, by = n ? 196 : 92, bw = n ? 150 : 158, bh = n ? 66 : 74, head = bw * v.share, body = bw - head, gone = Array.from({ length: k }, (_, j) => j).slice(-6);
          return (
            <>
              <Mic x={n ? 30 : 52} y={n ? 128 : 158} h={n ? 88 : 112} on />
              {Array.from({ length: bars }, (_, i) => { const at = Math.floor(t * 2) - i, h = at < 0 ? 0 : WAVE[at % 240] * (n ? 46 : 62), x = x0 + i * step; return h ? <rect key={i} x={x} y={y - h / 2} width={step - 1.6} height={h} rx={1} fill={C.client} opacity={1 - (i / bars) * 0.35} /> : null; })}
              <path d={n ? `M${w - 40} ${y + 34}Q${w - 30} ${by - 60} ${bx + bw / 2 - 20} ${by - bh / 2 - 8}` : `M${x1 + 6} ${y}H${bx - bw / 2 - 10}`} stroke="#4b5665" strokeWidth={2} strokeDasharray="4 5" fill="none" />
              <rect x={bx - bw / 2} y={by - bh / 2} width={bw} height={bh} rx={5} fill="#0a0f16" stroke="#8b98a8" strokeWidth={1.6} />
              <rect x={bx + bw / 2 - head} y={by - bh / 2} width={head} height={bh} rx={4} fill={C.cache} />{Array.from({ length: Math.round(f * 26) }, (_, i) => { const h = WAVE[(k * 40 + i * 3) % 240] * (bh - 16); return <rect key={i} x={bx + bw / 2 - head - 4 - ((i + 1) * (body - 8)) / 26} y={by - h / 2} width={(body - 8) / 26 - 1.4} height={h} fill={C.client} />; })}
              <Label x={bx - bw / 2} y={by + bh / 2 + 20} anchor="start" color="#93c5fd">{`voce: ${num(Math.floor(f * v.bytes))} byte su ${num(v.bytes)}`}</Label><Label x={bx - bw / 2} y={by + bh / 2 + 39} anchor="start" color="#fcd34d">{`intestazione: ${HEAD} byte`}</Label>
              {gone.map((j) => { const since = t - (j + 1) * ms, x = bx + bw / 2 + 34 + since * (n ? 3.6 : 5.2); return x < w + 30 ? <Pkt key={j} x={x} y={by} w={Math.min(n ? 26 : 38, ms * (n ? 3.6 : 5.2) - 2)} color={C.cache} dim /> : null; })}
              <Label x={n ? 14 : bx + bw / 2 + 14} y={n ? 292 : by - 40} anchor="start" color="#c9d1d9">{k ? `partiti: ${k}` : "non è ancora partito niente"}</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <Stats items={[[`${ms} ms`, "ritardo di pacchettizzazione", TONE.queue], [`${num(t, 0)} ms`, "da quando parli"], [`${num(100 * v.share)}%`, "è intestazione", C.cache], [`${num(v.kbps, 0)} kbps`, "sulla rete, per 64 di voce"]]} />
      <Trace>{`${num(v.bytes)} byte x 8 / 64.000 bit/s = ${time(fill(v.bytes, 64e3))}`}</Trace>
      <Hint>{ms <= 10 ? "Parte subito, ma metà del traffico, o quasi, sono intestazioni." : ms >= 40 ? "Quasi niente sprecato. Però la prima sillaba è rimasta ferma a lungo, prima ancora di vedere la rete." : "Il valore che si usa di solito: si aspetta poco, e l'intestazione non pesa troppo."}</Hint>
    </>
  );
}

const wrap = (S) => () => <><Defs1 /><S /></>;
export const scenes = { aria: wrap(Air), voce: wrap(Voice) };
export const checks = [
  { name: "160 byte a 64 kbps: 20 ms", got: () => 1000 * fill(160, 64e3), want: 20, tol: 1e-9 },
  { name: "240 byte a 64 kbps: 30 ms", got: () => 1000 * fill(240, 64e3), want: 30, tol: 1e-9 },
  { name: "20 ms per pacchetto: 80 kbps sulla rete, un quinto è intestazione", got: () => [voice(20).kbps, voice(20).share], want: [80, 0.2] },
  { name: "5 ms: il doppio del traffico", got: () => [voice(5).kbps, voice(5).share], want: [128, 0.5] },
];

const P3 = "1.4.3 Da un capo all'altro", R3551 = "https://www.rfc-editor.org/rfc/rfc3551#section-4.2", KAFKA = "https://kafka.apache.org/40/configuration/producer-configs/";
export const lessons = [
  {
    id: "1.4.3c", n: "1.4.3", part: P3, title: "I ritardi che nascono ai bordi", subtitle: "Prima ancora di entrare nella rete", pages: "9",
    open: `Router, code, oceani. Ma un pacchetto può perdere tempo anche **prima di partire**, e nessun traceroute te lo farà vedere. Succede dentro il computer di chi spedisce, per due motivi molto diversi. Nel primo il pacchetto è pronto e non può ancora uscire. Nel secondo potrebbe uscire, ma non è ancora pieno.`,
    blocks: [
      { type: "text", ref: "1.4.3+2", title: "Aspettare il silenzio", body: `Certi collegamenti sono condivisi: il **Wi-Fi**, per esempio, o il cavo coassiale di chi ha Internet dalla TV via cavo. Lì non si può parlare quando si vuole, perché due segnali insieme si rovinano a vicenda. Allora chi ha un pacchetto pronto a volte **ritarda apposta** la partenza. Fa parte delle regole per dividersi il mezzo. Il libro le spiega nella prima metà del capitolo 6, che hai lasciato fuori. Qui basta vederle al lavoro.` },
      { type: "scene", id: "aria", title: "Una stanza, un'aria sola", intro: "Segui il pacchetto sopra il portatile, e la striscia del tempo in basso.", caption: "Le durate non sono in scala. Nella realtà questi turni durano da pochi microsecondi a qualche millisecondo." },
      { type: "text", title: "Aspettare di avere qualcosa da dire", body: `Il secondo caso è la **voce**. In una telefonata via Internet (VoIP) il computer trasforma la voce in numeri, ci riempie un pacchetto, e solo quando è pieno lo spedisce. Il tempo per riempirlo si chiama **ritardo di pacchettizzazione** (*media packetization delay*). Con la rete non c'entra: dipende da quanta voce hai deciso di mettere in ogni pacchetto. Se è lungo, durante la telefonata si sente.` },
      { type: "scene", id: "voce", title: "Riempire un pacchetto con la voce", intro: "Cambia quanta voce entra in un pacchetto. Guarda che cosa guadagni e che cosa perdi.", caption: "Voce a 64 kbps, come in una telefonata tradizionale. L'intestazione è di 40 byte: 20 di IP, 8 di UDP, 12 di RTP, il formato usato per la voce." },
      { type: "text", title: "Piccolo o grande", body: `Un pacchetto piccolo parte presto, ma si porta dietro un'intestazione grande quanto uno pieno. Un pacchetto grande spreca meno, e fa aspettare di più. Il valore che lo [standard](${R3551}) indica se nessuno ne sceglie un altro è una via di mezzo: **20 millisecondi**.` },
      { type: "check", id: "c-voce", q: "La voce è codificata a 64 kbps, e ogni pacchetto ne contiene 240 byte. Quanto aspetta la prima sillaba, prima che il suo pacchetto parta?", answer: 0, options: [
        ["30 ms", "240 byte sono 1.920 bit. A 64.000 bit al secondo ci vogliono 30 millisecondi."],
        ["3,75 ms", "Hai diviso byte per bit. 240 byte sono 1.920 bit, otto volte tanto."],
        ["Dipende dalla rete", "La rete non c'entra ancora: il pacchetto è sul tuo computer, e si sta riempiendo."]] },
      { type: "work", body: `Tutto quello che lavora **a lotti** fa la stessa scelta. Il client di Kafka aspetta un po' per riempire un gruppo di messaggi: è \`linger.ms\`. Il valore di fabbrica era 0, e dalla versione 4.0 [è 5](${KAFKA}), perché con gruppi più pieni la latenza di solito resta uguale, o scende. Se la coda dopo è lunga, aspettare un attimo all'inizio può far arrivare prima.` },
    ],
    recap: ["Su un mezzo condiviso si aspetta il proprio turno anche con il pacchetto pronto.", "Con la voce si aspetta che il pacchetto si riempia: è il ritardo di pacchettizzazione.", "Pacchetti piccoli: meno attesa, più intestazioni. Pacchetti grandi: il contrario."],
    words: [["Mezzo condiviso", "Un collegamento usato da più macchine, che devono parlare una alla volta."], ["Ritardo di pacchettizzazione", "Il tempo per riempire un pacchetto di voce prima di spedirlo."], ["VoIP", "Le telefonate fatte passare per Internet."]],
  },
];
