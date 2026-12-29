// Sezione 6.6.2, ultima parte: data center dentro i container, e copie in edifici vicini
import { memo, useMemo, useState } from "react";
import { C, Inline, Slider, Stats, Stepper, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { Cable, DataCenter, Label, MapView, Pin, Scene, distance } from "kit";
import { Check, Container, Defs3 } from "./draw.jsx";
import { MAPS } from "./maps.js";

// ---- un container che invecchia: nessuno ripara, si aspetta che renda troppo poco ---------------------------------
export const BOX = { racks: 30, cells: 10, each: 4, server: 0.06, rack: 0.02 };        // 1.200 server. Ogni anno se ne rompono 6 su 100, e 2 TOR su 100
// In che ordine si rompono n pezzi: un mescolamento sempre uguale. Il pezzo di rango q si rompe quando si è già rotta la frazione q di tutti
const shuffle = (n, seed) => { const a = Array.from({ length: n }, (_, i) => i); let x = seed; for (let i = n - 1; i > 0; i--) { x = (x * 1103515245 + 12345) % 2147483648; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const dies = (rate, rank, n) => -Math.log(1 - (rank + 0.5) / n) / rate;       // dopo quanti anni
const TORS = shuffle(BOX.racks, 11), UNITS = shuffle(BOX.racks * BOX.cells, 5);
const LIFE = TORS.map((q, r) => ({ tor: dies(BOX.rack, q, BOX.racks), cells: Array.from({ length: BOX.cells }, (_, c) => dies(BOX.server, UNITS[r * BOX.cells + c], BOX.racks * BOX.cells)) }));
export const alive = (age) => LIFE.reduce((a, r) => a + (r.tor > age ? r.cells.filter((x) => x > age).length : 0), 0) / (BOX.racks * BOX.cells);
export const lasts = (min) => { for (let a = 0; a < 40; a += 0.05) if (alive(a) < min / 100) return a; return 40; };

const the = (n) => ((n >= 80 && n < 90) || n === 8 || n === 11 ? "l'" : "il ") + num(n);                // il 75, l'80
const Lorry = memo(({ x, y, w }) => { const c = w * 0.13, l = x - w / 2 - c * 0.92; return <g><rect x={x - w / 2 - 6} y={y} width={w + 10} height={7} fill="#2b323c" stroke="#0a0d12" /><path d={`M${l} ${y + 8}v${-c * 0.5}l${c * 0.16} ${-c * 0.42}h${c * 0.62}v${c * 0.92}z`} fill="#e2574c" stroke="#5e1f1a" /><path d={`M${l + c * 0.05} ${y + 6 - c * 0.44}l${c * 0.13} ${-c * 0.36}h${c * 0.26}v${c * 0.36}z`} fill="#bfe1ff" stroke="#22303f" strokeWidth={0.8} />{[l + c * 0.3, x - w * 0.28, x - w * 0.2, x + w * 0.34, x + w * 0.42].map((a, i) => <g key={i}><circle cx={a} cy={y + 12} r={Math.max(6, c * 0.13)} fill="#0b0f16" stroke="#59636f" strokeWidth={1.6} /><circle cx={a} cy={y + 12} r={Math.max(2, c * 0.045)} fill="#8b98a8" /></g>)}</g>; });

function Boxed() {
  const [min, setMin] = useState(80), life = useMemo(() => lasts(min), [min]), s = useStepper(12, { ms: 900, from: 0 }), y = s.t, gen = Math.floor(y / life), age = y - gen * life, power = alive(age), swap = gen > 0 ? clamp(age / 0.55) : 1;
  const dark = LIFE.filter((r) => r.tor <= age).length, told = y === 0 ? "Appena arrivato: 1.200 server in 30 rack, tutti accesi. Da adesso **nessun tecnico** ci mette mano." : swap < 1 ? `Sotto ${the(min)} per cento non conviene più. Il container **torna indietro intero**, e al suo posto ne arriva uno nuovo.` : `Dopo ${num(age, 1)} ${num(age, 1) === "1,0" ? "anno" : "anni"} lavora ancora **${the(Math.round(power * 100))} per cento** dei server.${dark ? ` ${dark === 1 ? "Un rack intero è buio" : `${dark} rack interi sono bui`}: si è rotto lo switch in cima.` : " I guasti restano dove sono, e il lavoro si sposta sugli altri."}`;
  return (
    <>
      <Slider label="Soglia per cambiarlo" min={60} max={95} step={5} value={min} show={`${min}%`} onChange={(v) => { setMin(v); s.seek(0); }} />
      <Scene h={(w) => (w < 620 ? 372 : 366)} label={`Un container di server dopo ${num(age, 1)} anni: ne lavora ${the(Math.round(power * 100))} per cento`}>
        {(w, _, H) => {
          const p = w < 620, G = p ? 172 : 184, bw = p ? w - 44 : Math.min(700, w - 150), bh = p ? 118 : 142, home = w / 2 + (p ? 12 : 20), cx = p ? 48 : 52, cw = w - cx - 12, ct = G + 52, cb = H - 28, X = (a) => cx + (a / 12) * cw, Y = (f) => cb - ((f - 0.5) / 0.5) * (cb - ct);
          const inside = (at) => (l, t, a, b) => { const g = a / BOX.racks, ch = (b - 8) / BOX.cells; return LIFE.map((r, i) => { const off = r.tor <= at; return (
            <g key={i}><rect x={l + i * g + 0.8} y={t} width={g - 1.6} height={b} fill="#10161f" stroke="#2b3645" strokeWidth={0.6} /><rect x={l + i * g + 1.8} y={t + 1.5} width={g - 3.6} height={4} fill={off ? C.bad : C.client} />
              {r.cells.map((x, c) => <rect key={c} x={l + i * g + 1.8} y={t + 7 + c * ch} width={g - 3.6} height={ch - 1.6} fill={off ? "#1a1f27" : x <= at ? "#4b2229" : "#2f7d5d"} />)}
              {!off && r.cells.map((x, c) => x > at && <rect key={c} x={l + (i + 1) * g - 5} y={t + 8.5 + c * ch} width={2} height={2} fill="#a7f3d0" />)}</g>); }); };
          const pieces = [], step = 0.1; for (let k = 0; k <= gen; k++) { const from = k * life, to = Math.min(y, from + life), pts = []; for (let a = from; a < to; a += step) pts.push([a, alive(a - from)]); pts.push([to, alive(Math.max(0, to - from - 1e-6))]); pieces.push(pts); }
          return (
            <>
              <rect x={0} y={G + 15} width={w} height={20} fill="url(#t-road)" /><line x1={0} x2={w} y1={G + 15} y2={G + 15} stroke="#59636f" />
              {swap < 1 && (() => { const x = lerp(home, -bw, ease(swap)); return <g><Lorry x={x} y={G} w={bw} /><Container x={x} y={G} w={bw} h={bh}>{inside(life)}</Container></g>; })()}
              {(() => { const x = swap < 1 ? lerp(w + bw * 0.75, home, ease(swap)) : home; return <g>{swap < 1 ? <Lorry x={x} y={G} w={bw} /> : <>{[-0.42, 0.42].map((f) => <rect key={f} x={x + bw * f - 9} y={G} width={18} height={15} fill="#8b98a8" stroke="#2b323c" />)}</>}<Container x={x} y={G} w={bw} h={bh} color="#2b6a8f">{inside(swap < 1 ? 0 : age)}</Container></g>; })()}
              <path d={`M${cx} ${ct - 4}V${cb}H${w - 10}`} fill="none" stroke="#59636f" />{[0.5, 0.75, 1].map((f) => <Label key={f} x={cx - 7} y={Y(f) + 4} anchor="end" color="#8b949e">{num(f * 100)}%</Label>)}{[0, 3, 6, 9, 12].map((a) => <Label key={a} x={X(a)} y={cb + 18} anchor={a === 12 ? "end" : "middle"} color="#8b949e">{a === 12 ? "12 anni" : a}</Label>)}
              <path d={`M${cx} ${Y(min / 100)}H${w - 10}`} stroke={C.cache} strokeWidth={1.4} strokeDasharray="6 5" />
              {pieces.map((q, k) => <g key={k}><path d={"M" + q.map(([a, f]) => `${X(a).toFixed(1)} ${Y(f).toFixed(1)}`).join("L")} fill="none" stroke={C.ok} strokeWidth={2.4} />{k > 0 && <path d={`M${X(k * life)} ${Y(min / 100)}V${Y(1)}`} stroke="#e2574c" strokeWidth={2} strokeDasharray="3 3" />}</g>)}
              <circle cx={X(y)} cy={Y(swap < 1 ? 1 : power)} r={4.5} fill="#fff" stroke={C.ok} strokeWidth={2} />
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={told} /></p>
      <Stats items={[[`${num((swap < 1 ? 1 : power) * 1200)}`, "server al lavoro", C.ok], [`${num(life, 1)} anni`, "quanto dura un container", C.cache], [gen, gen === 1 ? "container cambiato" : "container cambiati", "#e2574c"]]} />
    </>
  );
}

// ---- dove metti la seconda copia -------------------------------------------------------------------------------------
const E = MAPS.europa, FIBER = 200;                                                // km al millisecondo, nella fibra
export const COPIES = {
  stanza: { name: "Stesso edificio", sub: "un altro rack", km: 0.05 },
  zona: { name: "Un'altra zona", sub: "un edificio a 60 km", km: 60 },
  zurigo: { name: "Zurigo", km: distance(E.lonlat.milano, E.lonlat.zurigo) },
  francoforte: { name: "Francoforte", km: distance(E.lonlat.milano, E.lonlat.francoforte) },
  dublino: { name: "Dublino", km: distance(E.lonlat.milano, E.lonlat.dublino) },
};
// raggio, in km, di quello che può andare storto
export const TROUBLE = { rack: { name: "un rack si spegne", km: 0.01 }, incendio: { name: "brucia l'edificio", km: 0.5 }, blackout: { name: "blackout in città", km: 25 }, alluvione: { name: "alluvione in Lombardia", km: 120 } };
export const sync = (km) => (2 * km) / FIBER;                                       // millisecondi: la scrittura va e la conferma torna
export const survives = (copy, trouble) => COPIES[copy].km > TROUBLE[trouble].km;

function Zones() {
  const [copy, setCopy] = useState("stanza"), [bad, setBad] = useState("incendio"), c = COPIES[copy], ms = sync(c.km), ok = survives(copy, bad), R = TROUBLE[bad].km, far = !["stanza", "zona"].includes(copy);
  const told = ok ? `Con un guasto così la copia di Milano è persa, ma **quella ${copy === "stanza" ? "nell'altro rack" : copy === "zona" ? "nell'altra zona" : `di ${c.name}`} resta in piedi**. Il servizio va avanti, e non manca neanche una scrittura.` : `Il guasto le prende **tutte e due**. ${copy === "stanza" ? "Stanno sotto lo stesso tetto." : "Sono troppo vicine."}`;
  return (
    <>
      <Toggle label="La seconda copia sta" value={copy} options={Object.entries(COPIES).map(([k, x]) => [k, x.name, x.sub || `${num(x.km)} km`])} onChange={setCopy} />
      <Toggle label="Che cosa va storto a Milano" value={bad} options={Object.entries(TROUBLE).map(([k, x]) => [k, x.name])} onChange={setBad} />
      <MapView map={E} areas={{ Italy: C.client }} zoom={{ x: 215, y: 120, w: 430, h: 400 }} label={`Una copia a Milano e una a ${num(c.km)} km`}>
        {(at, go, w, n) => {
          const m = at("milano"), px = (at([100, 0])[0] - at([0, 0])[0]) / 100, perKm = px / 3.62, to = copy === "stanza" ? m : copy === "zona" ? at("bergamo") : at(copy), z = n ? [w - 92, 92] : [w - 168, 168], r = n ? 78 : 138, lens = !far;
          // nella lente 100 km occupano quasi tutto il cerchio. Gli edifici, invece, non sono in scala
          const k = (r * 1.72) / 100, ground = z[1] + r * 0.24, bw = Math.max(72, r * 0.68), a = [z[0] - 30 * k, ground], b = [z[0] + 30 * k, ground], one = r * 1.34;
          return (
            <>
              <circle cx={m[0]} cy={m[1]} r={Math.max(4, R * perKm)} fill={C.bad} opacity={0.28} stroke={C.bad} strokeWidth={1.4} />
              {!lens && <Cable points={[m, to]} bend={0.12} w={4} color={ok ? C.ok : C.bad} />}
              {lens && <><path d={`M${m[0]} ${m[1] - 6}L${z[0] - r * 0.7} ${z[1] + r * 0.72}M${m[0] + 6} ${m[1]}L${z[0] + r * 0.72} ${z[1] + r * 0.7}`} stroke="#8b949e" strokeWidth={1.2} strokeDasharray="4 4" /><clipPath id="z-lens"><circle cx={z[0]} cy={z[1]} r={r} /></clipPath>
                <g clipPath="url(#z-lens)"><circle cx={z[0]} cy={z[1]} r={r} fill="#131b25" /><rect x={z[0] - r} y={a[1]} width={2 * r} height={r} fill="url(#k-floor)" />
                  {copy === "zona" ? <><Cable points={[a, [a[0], a[1] + 14], [b[0], b[1] + 14], b]} w={4} color={ok ? C.ok : C.bad} /><DataCenter x={a[0]} y={a[1]} w={bw} racks={2} color={C.client} /><DataCenter x={b[0]} y={b[1]} w={bw} racks={2} /></> : <DataCenter x={z[0]} y={ground + r * 0.12} w={one} racks={4} color={C.client} />}
                  {copy === "zona" ? <circle cx={a[0]} cy={a[1] - bw * 0.17} r={bad === "rack" ? bw * 0.13 : bad === "incendio" ? bw * 0.58 : R * k} fill={C.bad} opacity={0.3} stroke={C.bad} strokeWidth={1.6} /> : bad === "rack" ? <><circle cx={z[0] - one * 0.06} cy={ground - r * 0.06} r={r * 0.17} fill={C.bad} opacity={0.4} stroke={C.bad} strokeWidth={1.8} /><circle cx={z[0] + one * 0.42} cy={ground - r * 0.06} r={r * 0.17} fill="none" stroke={C.ok} strokeWidth={2.4} /></> : <circle cx={z[0]} cy={ground - r * 0.1} r={bad === "incendio" ? r * 0.84 : R * k * 2} fill={C.bad} opacity={0.3} stroke={C.bad} strokeWidth={1.6} />}
                </g><circle cx={z[0]} cy={z[1]} r={r} fill="none" stroke="#8b949e" strokeWidth={2} /></>}
              <Pin p={m} label="Milano" color={C.client} bold dx={n ? -8 : -10} anchor="end" dy={16} />
              {far && <><Pin p={to} label={c.name} color={ok ? C.ok : C.bad} bold dy={-8} />{ok ? <Check x={to[0] - 18} y={to[1] - 12} /> : null}</>}
              {!far && copy === "zona" && <Label x={z[0]} y={ground + (n ? 32 : 36)} color="#c9d1d9">60 km di fibra</Label>}
            </>
          );
        }}
      </MapView>
      <p className="now short"><Inline text={told} /></p>
      <Stats items={[[c.km < 1 ? "50 metri" : `${num(c.km)} km`, "fra le due copie"], [ms < 0.01 ? "meno di 1 µs" : `${num(ms, 1)} ms`, "in più per ogni scrittura", C.client], [ms < 0.01 ? "milioni" : num(1000 / ms), "modifiche al secondo alla stessa riga, al massimo"], [ok ? "sì" : "no", "la copia si salva", ok ? C.ok : C.bad]]} />
    </>
  );
}

export const scenes = { scatola: () => <><Defs3 /><Boxed /></>, zone: () => <><Defs3 /><Zones /></> };
export const checks = [
  { name: "container nuovo: tutto acceso", got: () => alive(0), want: 1 },
  { name: "una soglia più alta accorcia la vita del container", got: () => lasts(90) < lasts(80) && lasts(80) < lasts(60), want: true },
  { name: "dopo un anno ne lavora fra l'85 e il 97 per cento", got: () => alive(1) > 0.85 && alive(1) < 0.97, want: true },
  { name: "60 km: 0,6 ms per scrittura", got: () => sync(60), want: 0.6 },
  { name: "un'altra zona regge incendio e blackout, non un'alluvione su tutta la regione", got: () => ["incendio", "blackout", "alluvione"].map((x) => survives("zona", x)), want: [true, true, false] },
  { name: "Milano-Francoforte: circa 520 km", got: () => Math.round(COPIES.francoforte.km / 10) * 10, want: 520 },
];
export const style = "";
const P2 = "6.6.2 Tendenze", AZ = "https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/availability-zones.html", JUP = "https://research.google/pubs/jupiter-evolving-transforming-googles-datacenter-network-via-optical-circuit-switches-and-software-defined-networking/";
export const lessons = [
  {
    id: "6.6.2e", n: "6.6.2", part: P2, title: "Data center in scatola, e in più copie", subtitle: "Accettare che qualcosa sia sempre rotto", pages: "7–8",
    open: `Con centomila macchine c'è sempre qualcosa di rotto: un disco, un alimentatore, uno switch. Non è un'emergenza, è un giorno qualunque. L'ultima parte della 6.6 racconta due modi di prenderne atto. Uno è comprare i server **a container**, e non ripararli mai. L'altro è tenere due copie di tutto, in due edifici diversi, abbastanza vicini da poter restare **identiche**.`,
    blocks: [
      { type: "text", ref: "6.6.2+5", title: "Un data center che arriva su un camion", body: `Un **data center modulare** (*modular data center*, MDC) è un container da nave, lungo 12 metri, riempito in fabbrica: decine di rack stretti uno all'altro, fino a qualche migliaio di host. Si spedisce, si appoggia sul piazzale, si collega agli altri container e a Internet.

Una volta chiuso e installato è scomodo da riparare. Quindi non lo si ripara. È progettato per il **degrado graduale**: quando un server o uno switch si rompe, il resto va avanti, e il container nel suo insieme rende un po' meno. Quando sono rotti in troppi e si scende sotto una soglia, si porta via **tutto intero** e se ne mette uno nuovo.` },
      { type: "scene", id: "scatola", title: "Dodici anni, e nessun tecnico", intro: "Ogni quadratino vale quattro server. Avvia, poi prova con un'altra soglia.", caption: "I guasti sono un esempio nostro: in un anno si rompono 6 server su 100 e 2 switch di rack su 100." },
      { type: "text", title: "Dentro è facile, fuori no", body: `Con i container le reti da costruire diventano due.

• **Dentro il container** gli host sono al massimo qualche migliaio. Bastano switch Ethernet da un gigabit, comuni ed economici, per collegarli tutti con tutti alla massima velocità.
• **Fra i container** la **rete centrale** (*core*) deve unirne centinaia o migliaia, e lasciare che un host parli veloce con uno di un altro container. Se 2.000 host spediscono fuori 1 Gbps a testa, da **un solo** container escono 2.000 Gbps. Qui il problema resta aperto, scrive il libro.

Una proposta che cita è mista: switch elettrici per il traffico minuto, e **switch ottici** per i flussi enormi e stabili fra due container. Uno switch ottico non legge i pacchetti, devia direttamente la luce.` },
      { type: "text", title: "Tutto su misura", body: `Un'altra tendenza riguarda chi costruisce i pezzi. I grandi provider ormai si progettano, o si fanno adattare, **quasi tutto**: schede di rete, switch, router, TOR, software, e perfino i protocolli.` },
      { type: "text", title: "Una copia nel palazzo accanto", body: `L'ultima tendenza l'ha aperta Amazon: le **zone di disponibilità** (*availability zones*). L'idea è replicare il data center in edifici diversi ma **vicini**, a pochi chilometri. Se uno va a fuoco, l'altro continua.

Perché vicini? Perché le copie devono restare identiche. Quando salvi un ordine, la conferma arriva solo dopo che la modifica è scritta in **tutti e due** i posti. Ogni scrittura paga un viaggio di andata e ritorno, e il viaggio dipende dalla distanza.` },
      { type: "scene", id: "zone", title: "Dove metti la seconda copia?", intro: "La prima è a Milano. Scegli dove sta la seconda e che cosa va storto: il cerchio rosso è l'area colpita.", caption: "Tempi della luce nella fibra, in linea d'aria: i cavi veri fanno più strada. Edifici, distanza fra le zone e aree colpite sono esempi." },
      { type: "check", id: "c-zone", q: "Il database della cassa conferma una vendita solo quando è scritta in due posti. Vuoi reggere un incendio, e la stessa riga cambia centinaia di volte al secondo. Dove metti la seconda copia?", answer: 1, options: [
        ["In un altro rack dello stesso edificio: è la più veloce", "Vero, ma l'incendio si porta via tutte e due. Protegge da un server rotto, non da un edificio perso."],
        ["In un'altra zona, a qualche decina di chilometri", "Costa meno di un millisecondo a scrittura, e i due edifici non bruciano insieme."],
        ["A Dublino: più è lontana, più è sicura", "Regge anche a un'alluvione. Ma con 14 ms a scrittura la stessa riga può cambiare al massimo una settantina di volte al secondo."]] },
      { type: "today", body: `Il libro chiude dicendo che le novità non sono finite, e aveva ragione. Il container è invecchiato: Google l'aveva già lasciato, e nel 2016 [l'ha fatto anche Microsoft](https://datacenterknowledge.com/hyperscalers/microsoft-moves-away-from-data-center-containers). L'idea dello switch ottico invece è arrivata in produzione: sono gli specchi di [Google](${JUP}) di qualche pagina fa. E attento a una parola. Per il libro una zona è un gruppo di edifici vicini con le copie allineate **al suo interno**. Per [AWS](${AZ}) una zona è uno o più data center che si guastano **insieme**, e a copiarsi in tempo reale sono zone diverse della stessa regione, distanti fino a 100 km.` },
      { type: "work", body: "È la differenza fra *Multi-AZ* e *read replica* in un database gestito. **Multi-AZ** è la copia sincrona nella zona accanto: non perdi niente, e se la prima si ferma subentra la seconda. **La read replica** in un'altra regione è asincrona: serve per leggere da vicino e per i disastri grossi, ma può mancarle l'ultimo secondo di scritture. Altra cosa da sapere: il traffico fra zone si paga, [un centesimo di dollaro al GB in ogni direzione](https://aws.amazon.com/blogs/architecture/exploring-data-transfer-costs-for-aws-managed-databases)." },
    ],
    recap: ["Un data center modulare arriva in un container, non si ripara, e si cambia intero quando rende troppo poco.", "Collegare gli host dentro un container è facile, collegare i container fra loro è il problema difficile.", "Zone di disponibilità: edifici diversi, abbastanza vicini da scrivere ogni modifica in tutti e due i posti."],
    words: [["Data center modulare (MDC)", "Un container già pieno di server, costruito in fabbrica e sostituito tutto insieme."], ["Degrado graduale", "Progettare un sistema perché con qualche pezzo rotto renda meno, invece di fermarsi."], ["Rete centrale (core)", "Qui, la rete che collega i container fra loro."], ["Switch ottico", "Uno switch che devia la luce da una fibra all'altra, senza leggere i pacchetti."], ["Zona di disponibilità", "Per AWS, uno o più data center con corrente e rete proprie, vicini ma separati dalle altre zone."], ["Replica sincrona", "Una copia aggiornata prima di confermare la scrittura. Quella asincrona si aggiorna subito dopo."]],
  },
];
