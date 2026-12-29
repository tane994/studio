// Sezione 6.7.4, il finale: quanto dura ogni passo, e che cosa il libro ha lasciato fuori
import { useMemo, useState } from "react";
import { C, Inline, Slider, Stepper, Toggle, Trace, Track, clamp, ease, lerp, num, useStepper } from "base";
import { Glow, Label, Laptop, Rack, Router, Scene, Server, Spinner, WebPage } from "kit";
import { Clock, Defs3, Desk } from "./draw.jsx";
import { Parcel, TONE } from "./walk.jsx";

// ---- il conto di un clic: ogni passo che aspetta una risposta costa un viaggio di andata e ritorno ----------------------------
export const FIX = { arp: 1, dns: 12, server: 40 };                                  // millisecondi: esempi plausibili
export const KIND = {
  arp: { name: "ARP: il MAC del gateway", steps: "9–12", far: "router", tone: TONE.arp },
  dns: { name: "DNS: l'indirizzo", steps: "8, 13–17", far: "dns", tone: TONE.dns },
  tcp: { name: "TCP: l'handshake", steps: "18–21", far: "web", tone: TONE.tcp },
  tls: { name: "TLS: la cifratura", steps: "", far: "web", tone: C.server },
  quic: { name: "QUIC: handshake e cifratura", steps: "", far: "web", tone: C.server },
  http: { name: "HTTP: domanda e pagina", steps: "22–24", far: "web", tone: TONE.http },
};
export function load({ rtt, mode = "http", again = false }) {
  const rows = [], add = (id, ms) => { const from = rows.length ? rows[rows.length - 1].to : 0; rows.push({ id, from, to: from + ms }); };
  if (!again) { add("arp", FIX.arp); add("dns", FIX.dns); if (mode === "h3") add("quic", rtt); else { add("tcp", rtt); if (mode === "tls") add("tls", rtt); } }
  add("http", rtt + FIX.server);
  return rows;
}
export const total = (o) => { const r = load(o); return r[r.length - 1].to; };

function Watch() {
  const [mode, setMode] = useState("http"), [again, setAgain] = useState(false), [rtt, setRtt] = useState(30), rows = useMemo(() => load({ rtt, mode, again }), [rtt, mode, again]), end = rows[rows.length - 1].to, scale = total({ rtt, mode: "tls" }), s = useStepper(end, { ms: 5200 / scale }), t = s.t, now = rows.find((r) => t < r.to) || rows[rows.length - 1], k = KIND[now.id], done = t >= end - 1e-6;
  const sec = (ms) => (ms / 1000).toFixed(3), at = (id) => rows.find((r) => r.id === id)?.to || 0, tcp = mode === "h3" ? at("quic") : at("tcp"), reset = (f) => (v) => { f(v); s.seek(Infinity); };
  return (
    <>
      <Toggle label="Che cosa usa il sito" value={mode} options={[["http", "HTTP", "come nel libro"], ["tls", "HTTPS", "TLS 1.3 sopra TCP"], ["h3", "HTTP/3", "sopra QUIC"]]} onChange={reset(setMode)} />
      <Toggle label="Quando" value={again} options={[[false, "Prima visita"], [true, "Un minuto dopo", "la connessione è ancora aperta"]]} onChange={reset(setAgain)} />
      <Slider label="RTT fino al server" min={5} max={200} step={5} value={rtt} show={`${rtt} ms`} onChange={reset(setRtt)} />
      <Scene h={(w) => (w < 700 ? 176 : 178)} label={done ? `La pagina è arrivata dopo ${num(end)} ms` : `${k.name}, dopo ${num(t)} ms`}>
        {(w, _, H) => {
          const small = w < 700, F = H - 34, X = { me: small ? 38 : 74, router: small ? 112 : 218, dns: small ? 182 : 392, web: small ? w - 34 : w - 70 }, y = F - (small ? 78 : 92), g = clamp((t - now.from) / (now.to - now.from)), trip = now.id === "http" ? (() => { const half = rtt / 2, d = t - now.from; return d < half ? d / half : d < half + FIX.server ? 1 : 1 - (d - half - FIX.server) / half; })() : g < 0.5 ? g * 2 : 2 - g * 2, x = lerp(X.me, X[k.far], clamp(trip)), waits = now.id === "http" && trip >= 1 && !done;
          return (
            <>
              <rect x={0} y={F} width={w} height={H - F} fill="#141a22" /><line x1={0} x2={w} y1={F} y2={F} stroke="#59636f" /><path d={`M${X.me} ${y}H${X.web}`} stroke="#39434f" strokeWidth={3} /><path d={`M${X.me} ${y}H${X[k.far]}`} stroke={k.tone} strokeWidth={3} opacity={done ? 0 : 0.9} />
              {["me", "router", "dns", "web"].map((id) => <path key={id} d={`M${X[id]} ${y}V${F - (id === "dns" ? 24 : 44)}`} stroke="#39434f" strokeWidth={2} />)}
              <Desk x={X.me} y={F - 14} w={small ? 66 : 104} h={14} /><Laptop x={X.me} y={F - 14} w={small ? 60 : 88} color={C.client}>{(a, b) => (done ? <WebPage w={a} h={b} /> : <g><rect width={a} height={b} fill="#f6f8fa" /><rect width={a} height={b * 0.2} fill="#c3cbd5" /><Spinner x={a / 2} y={b * 0.6} r={Math.max(4, b * 0.16)} t={t / 6} /></g>)}</Laptop>
              <Router x={X.router} y={F} h={small ? 42 : 58} /><Server x={X.dns} y={F} w={small ? 48 : 90} h={small ? 20 : 26} color={C.ok} seed={3} />{waits && <Glow x={X.web} y={F - 40} r={56} color={k.tone} />}<Rack x={X.web} y={F} h={small ? 66 : 84} seed={5} />
              {!done && <Parcel x={x} y={y} s={small ? 26 : 34} color={k.tone} />}
              {[["me", "Bob"], ["router", small ? "router" : "router della scuola"], ["dns", small ? "DNS" : "server DNS"], ["web", small ? "Google" : "server di Google"]].map(([id, text]) => <Label key={id} x={X[id]} y={F + 21} color="#c9d1d9" anchor={id === "web" ? "end" : "middle"} {...(id === "web" ? { x: w - 8 } : {})}>{text}</Label>)}
              <Clock x={small ? w - 118 : w / 2 + 40} y={small ? 21 : 24} r={13} f={clamp(t / scale)} color={k.tone} /><Label x={small ? w - 98 : w / 2 + 62} y={small ? 27 : 30} anchor="start" size={17} bold color="#fff">{num(t)} ms</Label>
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <ul className="fall">{rows.map((r) => <li key={r.id} data-on={(!done && r.id === now.id) || undefined}><span>{KIND[r.id].name}{KIND[r.id].steps && <small> passi {KIND[r.id].steps}</small>}</span><Track parts={[[r.from / scale, clamp(t, r.from, r.to) / scale, KIND[r.id].tone, ""]]} /><b>{num(r.to - r.from)} ms</b></li>)}</ul>
      <p className="now short"><Inline text={again ? `La seconda volta il taccuino è già pieno: nome, MAC e connessione ci sono. Resta solo **domanda e risposta**, ${num(end)} ms.` : `La pagina arriva dopo **${num(end)} ms**. Il server ha lavorato per ${FIX.server}: il resto è attesa, quasi tutta di viaggi fino a Google.`} /></p>
      <Trace>{`$ curl ${mode === "h3" ? "--http3 " : ""}-w '…' http${mode === "http" ? "" : "s"}://www.google.com${again ? "\n# seconda richiesta, sulla stessa connessione" : ""}\n\ntime_namelookup      ${sec(at("dns"))}\ntime_connect         ${sec(tcp)}\ntime_appconnect      ${sec(mode === "tls" ? at("tls") : mode === "h3" ? at("quic") : 0)}\ntime_starttransfer   ${sec(end)}`}</Trace>
    </>
  );
}

export const scenes = { cronometro: () => <><Defs3 /><Watch /></> };
export const checks = [
  { name: "HTTP con 30 ms di RTT: 1 + 12 + 30 + 70 = 113 ms", got: () => total({ rtt: 30 }), want: 113 },
  { name: "HTTPS con TLS 1.3 costa un RTT in più", got: () => total({ rtt: 30, mode: "tls" }) - total({ rtt: 30 }), want: 30 },
  { name: "HTTP/3 lo recupera", got: () => total({ rtt: 30, mode: "h3" }), want: 113 },
  { name: "seconda visita: un RTT più il lavoro del server", got: () => total({ rtt: 30, again: true }), want: 70 },
  { name: "Tokyo, 150 ms, HTTPS: da vicino a lui 98 ms invece di 503, server al doppio della velocità 483", got: () => [total({ rtt: 150, mode: "tls" }), total({ rtt: 15, mode: "tls" }), total({ rtt: 150, mode: "tls" }) - FIX.server / 2], want: [503, 98, 483] },
];
export const style = `
.tut .series{padding-left:0;list-style:none}
.tut .fall{display:grid;gap:9px;margin:16px 0 0!important;padding:0!important;max-width:none!important;list-style:none}.tut .fall li{display:grid;grid-template-columns:262px 1fr 64px;gap:12px;align-items:center;margin:0;font-size:14.5px;line-height:1.35;color:var(--text)}.tut .fall small{font-size:13px;color:var(--dim)}.tut .fall b{color:var(--head);text-align:right;font-weight:600}.tut .fall .track i{padding:0}.tut .fall [data-on]{color:#fff}
@media(max-width:700px){.tut .fall li{grid-template-columns:1fr 64px;gap:2px 10px}.tut .fall .track{grid-column:1/-1;grid-row:2}}
`;
const P7 = "6.7 Una giornata sul Web", CH2 = "https://claude.ai/artifact/Q45pr5xF7bYTveo47J61YB", CH4 = "https://claude.ai/artifact/8782f6rVu1igAeG1fqMwvH";
export const lessons = [
  {
    id: "6.7.4b", n: "6.7.4", part: P7, title: "Quanto dura, e che cosa manca", subtitle: "Il conto di un clic, e i pezzi che il libro ha saltato", pages: "13",
    open: `Ventiquattro passi, e sullo schermo di Bob è passato un attimo. Il libro racconta **che cosa** succede e si ferma lì. A chi costruisce siti serve anche il resto: **quanto dura** ognuno di quei passi, e quali si possono evitare. Poi c'è un elenco onesto di quello che il racconto ha lasciato fuori.`,
    blocks: [
      { type: "text", ref: "6.7.4", title: "Il conto di un clic", body: `La regola è una sola: ogni volta che bisogna aspettare una risposta, si paga un viaggio di **andata e ritorno**, un RTT. Quello che cambia è fin dove si va. Con ARP si arriva al router, in un millisecondo o meno. Con il DNS al server del provider. Con TCP e HTTP fino a Google.

DHCP qui non lo contiamo: si fa una volta, quando ci si collega.` },
      { type: "scene", id: "cronometro", title: "Avanti e indietro", intro: "Avvia per vedere i viaggi. Poi allontana il server, passa a HTTPS, e torna sulla pagina un minuto dopo.", caption: "Il DNS costa 12 ms e il server ne impiega 40 a preparare la pagina: sono valori d'esempio. La pagina è un file solo, senza immagini." },
      { type: "check", id: "c-conto", q: "Un utente di Tokyo apre il tuo sito in HTTPS per la prima volta. Il server è in Virginia, l'RTT è di 150 ms, e tutto dura 503 ms. Che cosa lo aiuta di più?", answer: 0, options: [
        ["Rispondergli da un punto vicino a lui, a 15 ms", "I viaggi fino al server sono tre, e ognuno passa da 150 a 15 ms. Il totale scende a 98. È il mestiere di una CDN."],
        ["Rendere il server due volte più veloce", "Da 40 a 20 ms: si passa da 503 a 483. Il server è la fetta più piccola del conto."],
        ["Usare un DNS più veloce", "Il DNS vale 12 ms su 503. E dopo la prima volta la risposta è in cache."]] },
      { type: "text", title: "Che cosa ha saltato il libro", body: `Il racconto è già lungo, eppure il libro elenca da solo quello che ha lasciato fuori.

• Il **NAT**. Oggi una scuola avrebbe indirizzi privati, e il router riscriverebbe ogni busta in uscita. Lo hai visto nel [capitolo 4](${CH4}).
• Il **Wi-Fi**. Bob usa un cavo. Senza, prima ancora di DHCP dovrebbe agganciarsi alla rete senza fili.
• La **sicurezza**: i protocolli per farsi ammettere nella rete della scuola, e quelli per cifrare segmenti e datagrammi. È l'argomento del capitolo 8.
• La **gestione della rete**: gli strumenti con cui un amministratore tiene d'occhio router e switch.
• Le **cache Web** e la **gerarchia del DNS**, che hai incontrato nel [capitolo 2](${CH2}). Qui la risposta del DNS era già pronta: altrimenti ci sarebbero stati altri viaggi.` },
      { type: "text", title: "Come, e perché", body: `Il libro chiude con un'avvertenza. Questa è una vista da officina, fatta di dadi e bulloni: mostra **come** lavorano i protocolli, molto meno **perché** sono fatti così. Per il perché rimanda alla 4.5, che non hai scelto e che parla dei principi dell'architettura di Internet.

L'idea di fondo l'hai già vista all'opera. In mezzo c'è un protocollo solo che tutti capiscono, **IP**, ed è volutamente semplice: i router guardano un indirizzo e passano oltre. Tutto quello che è complicato, l'affidabilità, i nomi, le pagine, sta **ai bordi**, nei computer di chi parla. Per questo si è potuto inventare il Web senza chiedere il permesso ai router.` },
      { type: "today", body: `Il libro usa la porta 80, senza cifratura. Oggi la stessa pagina passa dalla 443, in **HTTPS**, e il conto cambia come hai visto nella figura. E chi resta indietro si nota sempre di più: Google [ha annunciato](https://blog.google/security/https-by-defau/) che dalla versione 154 Chrome chiederà il permesso prima di aprire un sito pubblico senza HTTPS.` },
      { type: "work", body: "In Chrome apri DevTools, scheda **Network**, clicca su una richiesta e poi su **Timing**: *DNS Lookup*, *Initial connection*, *SSL* e *Waiting for server response* sono i passi di questa pagina. E se a un colloquio ti fanno la famosa domanda, parti da quattro parole, **indirizzo, vicino, nome, connessione**. Poi scendi dove ti chiedono." },
    ],
    recap: ["Ogni attesa di una risposta costa un RTT: conta quanti viaggi fai, e fin dove.", "Alla seconda visita nome, MAC e connessione ci sono già, e resta un viaggio solo.", "La rete in mezzo è semplice, e l'intelligenza sta ai bordi."],
    words: [["RTT", "Il tempo di un viaggio di andata e ritorno fra due punti."], ["TLS 1.3", "La versione attuale del protocollo che cifra HTTPS. Aggiunge un RTT all'apertura della connessione."], ["CDN", "Una rete di copie sparse per il mondo, per rispondere da vicino."], ["Gestione della rete", "Gli strumenti per sorvegliare e configurare router e switch."]],
  },
];
