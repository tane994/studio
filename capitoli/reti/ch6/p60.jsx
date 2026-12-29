// Apertura: le quattro idee del livello di collegamento che le due sezioni danno per note (6.1 e 6.4 del libro)
import { useState } from "react";
import { C, Inline, Stepper, Story, Toggle, clamp, ease, lerp, useStepper } from "base";
import { Glow, Label, Laptop, Rack, Router, Scene, Shadow, WebPage, along } from "kit";
import { Check, Cross, Datagram, Defs3, Desk, Person, Printer, Screen, SwitchBox, Van, mono } from "./draw.jsx";
import { ALL, BOB, GW, WEB } from "./addr.js";

// ---- la busta resta, la trama cambia -------------------------------------------------------------------------
const MID = ["00:00:5E:00:53:0A", "00:00:5E:00:53:0B", "00:00:5E:00:53:0C", "00:00:5E:00:53:0D"];
export const HOPS = [                                                         // un tratto: da chi, a chi, su che cosa
  { from: BOB.mac, to: GW.mac, who: ["portatile di Bob", "router della scuola"], on: "cavo Ethernet", color: C.client },
  { from: MID[0], to: MID[1], who: ["router della scuola", "router del provider"], on: "fibra", color: C.cache },
  { from: MID[2], to: MID[3], who: ["router del provider", "server di Google"], on: "fibra", color: C.server },
];
const hopsTold = [
  "Bob ha una busta per il server di Google. Sopra c'è l'indirizzo della meta, 64.233.169.105, e per tutto il viaggio resterà quello.",
  "Primo tratto. La busta viene chiusa in una **trama** indirizzata al vicino: il router della scuola. Il MAC di Google il portatile non lo conosce, e non gli serve.",
  "Il router apre la trama e la butta. Legge l'IP, sceglie l'uscita e prepara **una trama nuova** per il suo vicino, il router del provider.",
  "Di nuovo: trama buttata, busta letta, trama nuova. Questa porta il MAC del server, perché da qui il server è il vicino.",
  "Il server apre l'ultima trama e trova la busta di Bob, con gli stessi indirizzi della partenza. Le trame sono state **tre**, una per tratto.",
];
function Hops() {
  return (
    <Story frames={hopsTold} ms={1500}>
      {(t, i) => (
        <Scene h={(w, n) => (n ? 392 : 372)} label={hopsTold[i].replace(/\*/g, "")}>
          {(w, n) => {
            const F = n ? 344 : 318, X = n ? [38, 134, 232, w - 28] : [92, w * 0.37, w * 0.64, w - 62], leg = i >= 1 && i <= 3 ? i - 1 : null, f = i ? ease(clamp(t - (i - 1))) : 0, hop = leg === null ? null : HOPS[leg], c = hop?.color || "#59636f";
            const cw = n ? w - 16 : 640, ch = n ? 206 : 172, cl = (w - cw) / 2, ct = 10, van = leg === null ? null : lerp(X[leg] + (n ? 20 : 34), X[leg + 1] - (n ? 20 : 34), f);
            const row = (k, mac, who, y) => <g key={k}><text x={cl + 14} y={y} fontSize={n ? 13 : 14} fill="#9aa5b3">{k}</text><text x={cl + (n ? 34 : 38)} y={y} fontSize={n ? 13 : 15} fontWeight={700} fill="#fff" style={mono}>{mac}</text><text x={cl + (n ? 34 : 38)} y={y + (n ? 17 : 19)} fontSize={13} fill="#c9d1d9">{who}</text></g>;
            return (
              <>
                <rect x={-10} y={F} width={w + 20} height={80} fill="#141a22" /><rect x={X[0]} y={F + 2} width={X[3] - X[0]} height={n ? 12 : 15} fill="url(#t-road)" /><line x1={X[0]} x2={X[3]} y1={F + (n ? 8 : 9.5)} y2={F + (n ? 8 : 9.5)} stroke="#c9d1d9" strokeWidth={1.4} strokeDasharray="9 9" opacity={0.6} />
                {HOPS.map((h, k) => <Label key={k} x={(X[k] + X[k + 1]) / 2} y={F + (n ? 32 : 36)} color={leg === k ? h.color : "#8b949e"}>{n ? h.on.replace("cavo Ethernet", "cavo") : h.on}</Label>)}
                {!n && <Person x={X[0] - 58} y={F} h={78} shirt={C.client} armR={64} />}<Desk x={X[0]} y={F - (n ? 18 : 26)} w={n ? 60 : 100} h={n ? 18 : 26} /><Laptop x={X[0]} y={F - (n ? 18 : 26)} w={n ? 52 : 80} color={C.client}>{(a, b) => <WebPage w={a} h={b} text={i > 3} images={i > 3 ? 5 : 0} />}</Laptop>
                {[1, 2].map((k) => <g key={k}>{leg === k && <Glow x={X[k]} y={F - 26} r={n ? 34 : 56} color={HOPS[k].color} opacity={0.6 * (1 - f)} />}<Router x={X[k]} y={F} h={n ? 46 : 68} seed={k} /></g>)}<Rack x={X[3]} y={F} h={n ? 74 : 118} />
                {van !== null && <Van x={van} y={F + (n ? 9 : 11)} w={n ? 40 : 62} color={c} />}
                {/* il carico, ingrandito */}
                {hop ? <g><rect x={cl} y={ct} width={cw} height={ch} rx={8} fill="#111a26" stroke={c} strokeWidth={2.4} /><rect x={cl} y={ct} width={cw} height={n ? 24 : 26} rx={8} fill={c} /><text x={cl + 14} y={ct + 18} fontSize={14} fontWeight={700} fill="#0b0f16">trama {leg + 1}</text>{row("a", hop.to, hop.who[1], ct + (n ? 44 : 58))}{row("da", hop.from, hop.who[0], ct + (n ? 80 : 112))}</g> : <Label x={w / 2} y={ct + 24} color="#8b949e">{i ? "la busta, com'è arrivata" : "la busta, com'è partita"}</Label>}
                <Datagram x={hop ? (n ? w / 2 : cl + cw - 148) : w / 2} y={hop ? (n ? ct + 158 : ct + 100) : ct + (n ? 96 : 92)} w={hop ? (n ? 176 : 260) : n ? 220 : 270} from={[`da ${BOB.ip}`]} to={[WEB, "#7c2d12"]} color={C.client} />
              </>
            );
          }}
        </Scene>
      )}
    </Story>
  );
}

// ---- lo switch che impara -----------------------------------------------------------------------------------------
const PORT = { bob: 1, ada: 2, stampa: 3, router: 4 };
const NAMES = { bob: ["Bob", "68:8A", "a Bob"], ada: ["Ada", "53:02", "ad Ada"], stampa: ["la stampante", "53:03", "alla stampante"], router: ["il router", "1F:1B", "al router"] };
// Una trama entra: si impara dal mittente, poi si guarda il destinatario
export function frame(table, { from, to }) {
  const next = { ...table, [from]: PORT[from] }, others = Object.values(PORT).filter((p) => p !== PORT[from]);
  return { table: next, learned: !(from in table), how: to === "all" ? "tutti" : to in next ? "una" : "ignoto", out: to === "all" || !(to in next) ? others : [next[to]] };
}
function Learn() {
  const [table, setTable] = useState({}), [msg, setMsg] = useState({ from: "bob", to: "router" }), s = useStepper(2, { ms: 1100, from: 0 }), t = s.t, r = frame(table, msg), { from, to } = msg, now = t >= 1 ? r.table : table;
  const send = (m) => { const next = { ...msg, ...m }; if (next.from === next.to) next.to = next.from === "router" ? "bob" : "router"; setTable(now); setMsg(next); s.restart(); };
  const who = NAMES[from][0], dest = to === "all" ? "a tutti" : NAMES[to][2], port = PORT[from], cap = (x) => x[0].toUpperCase() + x.slice(1);
  const told = t < 1 ? `${cap(who)} manda una trama ${dest}. Entra nello switch dalla porta ${port}.` : `${r.learned ? `Il mittente è ${NAMES[from][1]}: lo switch si segna che sta sulla **porta ${port}**.` : `${NAMES[from][1]} era già in tabella.`} ${{ tutti: "La trama è per tutti, quindi ne esce **una copia da ogni altra porta**.", ignoto: `Dove sta ${NAMES[to]?.[1]} non lo sa ancora, quindi manda **una copia a tutti gli altri**. La tiene solo il destinatario.`, una: `${NAMES[to]?.[1]} è in tabella: la trama esce **solo dalla porta ${PORT[to]}**.` }[r.how]}`;
  return (
    <>
      <Toggle label="Chi spedisce" value={from} onChange={(v) => send({ from: v })} options={Object.entries(NAMES).map(([k, [name]]) => [k, cap(name)])} />
      <Toggle label="A chi" value={to} onChange={(v) => send({ to: v })} options={[...Object.entries(NAMES).filter(([k]) => k !== from).map(([k, [name]]) => [k, cap(name)]), ["all", "A tutti", "FF:FF:FF:FF:FF:FF"]]} />
      <Scene h={(w, n) => (n ? 296 : 326)} label={told.replace(/\*/g, "")}>
        {(w, n) => {
          const ids = Object.keys(PORT), dx = (k) => w * [0.13, 0.38, 0.63, 0.87][k], top = n ? 108 : 128, sw = n ? Math.min(300, w - 30) : 430, sy = n ? 262 : 292, sh = n ? 40 : 52, px = (k) => w / 2 - sw * 0.38 + k * sw * 0.18, wire = (k) => [[dx(k), top + 2], [dx(k), top + (n ? 50 : 64)], [px(k), sy - sh - (n ? 34 : 40)], [px(k), sy - sh + 4]];
          const a = ids.indexOf(from), f1 = ease(clamp(t)), f2 = ease(clamp(t - 1)), box = (q, k, o = 1) => <g key={k} opacity={o}><Glow x={q[0]} y={q[1]} r={n ? 20 : 28} color={C.cache} opacity={0.6} /><rect x={q[0] - (n ? 13 : 18)} y={q[1] - (n ? 9 : 12)} width={n ? 26 : 36} height={n ? 18 : 24} rx={2} fill="url(#t-kraft)" stroke="#6f5330" /><path d={`M${q[0] - (n ? 13 : 18)} ${q[1]}h${n ? 26 : 36}`} stroke="#8d6a3b" /><rect x={q[0] - 5} y={q[1] - (n ? 9 : 12)} width={10} height={n ? 18 : 24} fill="#e7cf9f" opacity={0.7} /></g>;
          return (
            <>
              <line x1={0} x2={w} y1={top} y2={top} stroke="#2b3644" strokeWidth={3} /><rect x={w / 2 - sw / 2 - 14} y={sy} width={sw + 28} height={7} rx={2} fill="#3a4350" />
              {ids.map((id, k) => { const on = t < 1 ? id === from : id === from || r.out.includes(PORT[id]), d = wire(k); return <g key={id}><path d={`M${d.map((p) => p.join(" ")).join("L")}`} fill="none" stroke="#05080c" strokeWidth={8} strokeLinejoin="round" /><path d={`M${d.map((p) => p.join(" ")).join("L")}`} fill="none" stroke={on ? C.cache : "#46566b"} strokeWidth={4} strokeLinejoin="round" /></g>; })}
              <Laptop x={dx(0)} y={top} w={n ? 62 : 104} color={C.client}>{(p, q) => <rect width={p} height={q} fill="#10233b" />}</Laptop><Screen x={dx(1)} y={top} w={n ? 54 : 88} /><Printer x={dx(2)} y={top} w={n ? 48 : 70} /><Router x={dx(3)} y={top} h={n ? 50 : 76} />
              {ids.map((id, k) => <g key={id}><Label x={dx(k) + (n ? 8 : 12)} y={top + (n ? 18 : 22)} anchor="start" bold color="#e6edf3" mono>{NAMES[id][1]}</Label>{!n && <Label x={dx(k)} y={18} color="#8b949e">{cap(NAMES[id][0])}</Label>}</g>)}
              <SwitchBox x={w / 2} y={sy} w={sw} h={sh} cols={8} up={2} glow={t >= 0.9 && t < 1.4 ? C.cache : undefined} />
              {ids.map((id, k) => <g key={id}><rect x={px(k) - (n ? 11 : 13)} y={sy - sh + (n ? 5 : 7)} width={n ? 22 : 26} height={n ? 15 : 19} rx={2} fill={now[id] ? "#7a5410" : "#07090d"} stroke={now[id] ? C.cache : "#8b98a8"} strokeWidth={1.4} /><text x={px(k)} y={sy - sh + (n ? 17 : 21)} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">{k + 1}</text></g>)}
              {t < 1 && box(along(wire(a), f1), "in")}
              {t >= 1 && r.out.map((p) => { const k = p - 1, mine = to === "all" || ids[k] === to; return t < 2 ? box(along([...wire(k)].reverse(), f2), p) : mine ? <Check key={p} x={dx(k) + (n ? 26 : 50)} y={top - (n ? 58 : 84)} r={n ? 8 : 11} /> : <Cross key={p} x={dx(k) + (n ? 26 : 50)} y={top - (n ? 58 : 84)} r={n ? 6 : 8} color="#8b98a8" />; })}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
      <table className="tab6"><caption>La tabella dello switch</caption><thead><tr><th>indirizzo MAC</th><th>porta</th></tr></thead><tbody>{!Object.keys(now).length && <tr><td colSpan={2}>vuota: lo switch è appena stato acceso</td></tr>}{Object.entries(now).map(([id, p]) => <tr key={id} data-on={t >= 1 && t < 2.01 && id === from && r.learned ? "" : undefined}><td>…{NAMES[id][1]} <small>{NAMES[id][0]}</small></td><td>{p}</td></tr>)}</tbody></table>
      <div className="controls"><button className="btn" onClick={() => { setTable({}); s.seek(0); }}>Spegni e riaccendi lo switch</button></div>
    </>
  );
}

export const scenes = { tratte: () => <><Defs3 /><Hops /></>, switch: () => <><Defs3 /><Learn /></> };
export const checks = [
  { name: "tre tratti: ogni trama ha una coppia di MAC diversa", got: () => new Set(HOPS.map((h) => h.from + h.to)).size, want: 3 },
  { name: "tabella vuota: la trama per il router esce dalle altre tre porte", got: () => frame({}, { from: "bob", to: "router" }).out, want: [2, 3, 4] },
  { name: "la risposta del router esce solo dalla porta di Bob", got: () => frame(frame({}, { from: "bob", to: "router" }).table, { from: "router", to: "bob" }).out, want: [1] },
  { name: "il broadcast esce da tutte le altre porte anche con la tabella piena", got: () => frame({ bob: 1, ada: 2, stampa: 3, router: 4 }, { from: "ada", to: "all" }).out, want: [1, 3, 4] },
  { name: "libro: FF:FF:FF:FF:FF:FF sono 48 bit a 1", got: () => ALL.split(":").map((x) => parseInt(x, 16).toString(2)).join("").length, want: 48 },
];
export const style = `
.tut .now{min-height:78px;margin:14px 0 0;color:var(--text)}
.tut .tab6{width:100%;margin:14px 0 0;border-collapse:collapse;font-size:15px}.tut .tab6 caption{padding:0 0 6px;text-align:left;color:var(--dim)}.tut .tab6 th{padding:6px 12px;border:1px solid var(--line);background:#161d27;color:var(--dim);font-weight:500;text-align:left}.tut .tab6 td{padding:7px 12px;border:1px solid var(--line);font-family:"JetBrains Mono",monospace;color:var(--head)}.tut .tab6 td small{margin-left:6px;font:13px "IBM Plex Sans",sans-serif;color:var(--dim)}.tut .tab6 tr[data-on] td{background:#2a1f08;border-color:var(--amber);color:var(--amber)}.tut .tab6+.controls{margin-top:12px}
@media(max-width:560px){.tut .now{min-height:112px}.tut .tab6 td,.tut .tab6 th{padding:7px 9px}}
`;

const P0 = "Apertura";
export const lessons = [
  {
    id: "inizio", n: "", part: P0, title: "Prima di cominciare", subtitle: "L'ultimo livello: da un vicino al vicino dopo", pages: "1",
    open: `Nel [capitolo 4](https://claude.ai/artifact/8782f6rVu1igAeG1fqMwvH) un datagramma saltava da un router all'altro fino al server. Ma fra un router e il successivo che cosa c'è? Un cavo di rame, una fibra, uno switch in un armadio: pezzi di strada fatti ognuno a modo suo. Portare la busta **fino al prossimo vicino** è il mestiere dell'ultimo livello, quello di **collegamento**, e il capitolo 6 del libro parla di lui. Tu ne hai scelte due sezioni, le più vicine al tuo lavoro: com'è fatta la rete di un data center, e che cosa succede davvero quando apri una pagina.`,
    blocks: [
      { type: "text", ref: "start", title: "Come procede il capitolo", body: `• **6.6.1** la rete dentro un data center: armadi, switch, load balancer, e il punto in cui si intasa;
• **6.6.2** dove sta andando: costi, macchine virtuali che traslocano, tempi di microsecondi, zone di disponibilità;
• **6.7** una giornata nella vita di una richiesta web. Il libro riprende tutti i protocolli visti finora e li fa lavorare insieme, un passo alla volta, dal cavo alla pagina.

Le sezioni dalla 6.1 alla 6.5, che hai lasciato fuori, spiegano come funziona un singolo collegamento. Quattro loro idee però servono subito: la trama, l'indirizzo MAC, lo switch e ARP. Le trovi in questa pagina e nella prossima.` },
      { type: "text", title: "Il viaggiatore è uno, i mezzi sono tanti", body: `Il libro lo racconta con un viaggio da Princeton, in New Jersey, a Losanna. Una limousine porta il turista all'aeroporto, un aereo a Ginevra, un treno a Losanna. Tre mezzi, tre aziende che non si conoscono, e ognuna fa **un tratto solo**. A restare lo stesso è il viaggiatore.

Su Internet il viaggiatore è il datagramma. Il mezzo si chiama **trama** (*frame*). A ogni tratto la busta viene chiusa in una trama, e all'arrivo la trama si butta. Un tratto può essere Wi-Fi, il successivo rame, quello dopo fibra: per la busta non fa differenza.` },
      { type: "text", title: "Due indirizzi, per due lavori", body: `Anche sulla trama c'è un indirizzo, ma non è quello IP. È l'**indirizzo MAC**: 48 bit, scritti come sei coppie di cifre esadecimali, per esempio \`00:16:D3:23:68:8A\`. Ogni scheda di rete ha il suo, dato in fabbrica.

Perché due? Il paragone del libro in Italia funziona benissimo. L'IP è come l'**indirizzo di casa**: dice dove sei, e se traslochi cambia. Il MAC è come il **codice fiscale**: dice chi sei, e te lo porti dietro. Con il primo si attraversa il mondo. Con il secondo si trova la persona giusta, una volta arrivati nella stanza.

C'è poi un MAC speciale, \`FF:FF:FF:FF:FF:FF\`, che vuol dire **tutti quelli di questa rete**. Mandare qualcosa a tutti si chiama **broadcast**.` },
      { type: "scene", id: "tratte", title: "Stessa busta, un furgone per ogni tratto", intro: "Segui la richiesta di Bob, un tratto alla volta. Guarda che cosa cambia e che cosa no.", caption: "Bob e i suoi indirizzi vengono dalla figura 6.32, e li ritrovi nella 6.7. I MAC che contengono 53 sono riservati agli esempi." },
      { type: "check", id: "c-tratte", q: "Un datagramma attraversa dodici router, senza NAT in mezzo. Quante volte cambiano gli indirizzi IP sulla busta, e quante i MAC sulla trama?", answer: 0, options: [
        ["Gli IP mai, i MAC a ogni tratto", "L'IP di destinazione è la meta, il MAC è il prossimo vicino. Dodici router vogliono dire tredici tratti, e tredici trame."],
        ["Tutti e due a ogni router", "Se cambiasse l'IP di destinazione, il router dopo non saprebbe più qual è la meta. Gli IP li riscrive il NAT, che qui non c'è."],
        ["Nessuno dei due: sono decisi alla partenza", "Per scrivere il MAC finale il portatile dovrebbe conoscere la scheda di un server dall'altra parte del mondo. E il primo router scarterebbe la trama, perché non è indirizzata a lui."]] },
    ],
    recap: ["Il livello di collegamento porta un datagramma da un nodo al vicino, su un tratto solo.", "A ogni tratto la busta finisce in una trama nuova, che all'arrivo si butta.", "L'IP dice dov'è la meta. Il MAC dice chi è il prossimo vicino."],
    words: [["Livello di collegamento", "Il livello sotto IP: porta i datagrammi da un nodo a quello accanto."], ["Trama (frame)", "Il pacchetto del livello di collegamento: un datagramma con davanti i due MAC del tratto."], ["Indirizzo MAC", "I 48 bit che identificano una scheda di rete, ovunque si trovi."], ["Broadcast", "Una trama per tutte le macchine della rete, con destinazione FF:FF:FF:FF:FF:FF."]],
  },
  {
    id: "inizio-b", n: "", part: P0, title: "Switch, ARP e VLAN", subtitle: "Come ci si trova nella stessa rete", pages: "1",
    open: `In un ufficio, in una scuola o in un armadio pieno di server i computer non sono collegati a due a due. Sono tutti attaccati a una scatola con tante porte, lo **switch**. Nessuno l'ha configurata, eppure dopo un po' sa su quale porta sta ognuno. Come fa? E tu, che di una macchina conosci l'IP, da dove tiri fuori il suo MAC? Sono due meccanismi semplici, che lavorano ogni volta che ti colleghi a una rete.`,
    blocks: [
      { type: "text", ref: "start", title: "Lo switch impara guardando chi parla", body: `Uno **switch** riceve una trama da una porta e la rimanda fuori da quella giusta. Legge solo i MAC, gli IP non li guarda. Per i computer è trasparente: nessuno gli scrive, ci passano attraverso.

Per scegliere usa una tabella, «questo MAC, quella porta», che si riempie **da sola**. Dalla porta 1 arriva una trama con mittente 68:8A? Allora 68:8A sta sulla porta 1, e se lo segna. Se invece non sa ancora dove sia il destinatario, manda **una copia a tutti gli altri**: prima o poi quello risponderà, e finirà in tabella anche lui. Le righe che non servono da un po' si cancellano.` },
      { type: "scene", id: "switch", title: "Una tabella che si scrive da sola", intro: "Manda qualche trama. All'inizio la ricevono tutti, poi sempre meno.", caption: "Di ogni MAC si vedono solo le ultime quattro cifre." },
      { type: "text", title: "ARP: chi ha questo indirizzo?", body: `Manca un pezzo. Il portatile sa che il router è a 68.85.2.1, ma sulla trama deve scrivere un MAC. Lo chiede con **ARP** (*Address Resolution Protocol*, [RFC 826](https://www.rfc-editor.org/rfc/rfc826)).

Il libro lo paragona a qualcuno che grida in un open space: «chi sta alla scrivania 13? Mi dica il suo codice fiscale». Sentono tutti, risponde uno solo. La domanda parte infatti in **broadcast**. La risposta no, va dritta a chi ha chiesto. E il risultato resta per qualche minuto in una **tabella ARP**, così non si grida a ogni pacchetto.

Assomiglia al DNS, che traduce nomi in IP. Ma il DNS risponde per tutta Internet, ARP solo per la **propria subnet**. Se la meta è fuori, il MAC da cercare è quello del router.` },
      { type: "text", title: "Le VLAN, per gridare di meno", body: `Gridare va bene in una stanza, non in uno stadio. Più macchine ci sono nella stessa rete, più ognuna viene interrotta da domande che non la riguardano.

Il rimedio si chiama **VLAN** (*virtual LAN*). Si dice allo switch che le porte da 1 a 8 sono una rete e quelle da 9 a 16 un'altra. La scatola resta una, ma il broadcast di un gruppo non arriva più all'altro, e per passare da uno all'altro serve un router. Le ritrovi fra poco, nei [data center](#6.6.1c).` },
      { type: "work", body: "Nel terminale `arp -a` mostra la tabella ARP del tuo computer: quasi sempre c'è almeno il router. E quando due macchine della stessa rete hanno per errore lo stesso IP, ad ARP rispondono in due. Il sintomo è una connessione che va e viene senza una ragione." },
      { type: "check", id: "c-switch", q: "Lo switch è appena stato acceso. Bob scrive alla stampante e la stampante gli risponde. Chi riceve la risposta?", answer: 1, options: [
        ["Tutti: la tabella è ancora quasi vuota", "Quasi, ma la riga che serve c'è. Lo switch l'ha scritta un attimo prima, quando a parlare era Bob."],
        ["Solo Bob", "Quando Bob ha scritto, lo switch si è segnato la sua porta. La risposta esce solo da lì."],
        ["Nessuno: prima bisogna configurare lo switch", "Uno switch funziona appena lo attacchi. Impara dai mittenti, senza che nessuno gli dica niente."]] },
    ],
    recap: ["Lo switch legge i MAC e impara le porte da chi spedisce.", "Se non conosce il destinatario, manda una copia a tutti gli altri.", "ARP trova il MAC di chi ha un certo IP, ma solo nella stessa subnet.", "Una VLAN divide uno switch in più reti, e tiene il broadcast dentro ognuna."],
    words: [["Switch", "La scatola che collega le macchine di una rete e smista le trame leggendo i MAC."], ["Tabella dello switch", "L'elenco «questo MAC, quella porta», che lo switch scrive da solo."], ["ARP", "Il protocollo che trova il MAC di una macchina della stessa subnet, dato il suo IP."], ["Tabella ARP", "Le coppie IP e MAC che un computer ricorda per qualche minuto."], ["VLAN", "Una rete separata dalle altre dentro lo stesso switch."]],
  },
];
