// Cinque esercizi pronti della skill, con le loro figure: DHCP e NAT in fila, i prestiti, il blocco in codice, i tre clienti, la partita
import { useEffect, useState } from "react";
import { C, Inline, Stepper, Toggle, clamp, ease, useStepper } from "base";
import { Cable, Glow, HomeRouter, Label, Laptop, Letter, Rack, Scene, WebPage, along } from "kit";
import { Cross, mono } from "objects";
import { Paper, Verdict } from "kinds";

// ---- modelli ------------------------------------------------------------------------------------------------------------------
export const toInt = (s) => s.split(".").reduce((n, x) => n * 256 + +x, 0), toStr = (n) => [24, 16, 8, 0].map((k) => Math.floor(n / 2 ** k) % 256).join("."), size = (x) => 2 ** (32 - x);
export const read = (s) => { const m = /^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/.exec(s.trim()); return m && m[1].split(".").every((n) => +n < 256) && +m[2] <= 32 ? { from: toInt(m[1]), x: +m[2], to: toInt(m[1]) + size(+m[2]) - 1 } : null; };

// ---- i bit di un indirizzo e quelli del blocco, uno sotto l'altro ----------------------------------------------------------------
const Row = ({ y, w, n, x, other, label }) => { const p = (w - 12) / 32; return <g><Label x={6} y={y - 9} anchor="start">{label}</Label>{Array.from({ length: 32 }, (_, i) => { const bit = Math.floor(n / 2 ** (31 - i)) % 2, off = i < x && bit !== Math.floor(other / 2 ** (31 - i)) % 2; return <g key={i}><rect x={6 + i * p + Math.floor(i / 8) * 0} y={y} width={p - 2} height={26} rx={3} fill={i >= x ? "#161d27" : off ? "#7f1d1d" : "#1d4ed8"} stroke={i >= x ? "#2b3440" : "none"} />{p > 13 && <text x={6 + i * p + p / 2 - 1} y={y + 18} textAnchor="middle" fontSize={13} fill={i >= x ? "#7d8590" : "#fff"} style={{ fontFamily: '"JetBrains Mono",monospace' }}>{bit}</text>}</g>; })}</g>; };
function Bits({ call }) {
  const [ip, block] = [...call.matchAll(/"([^"]+)"/g)].map((m) => m[1]), b = read(block), a = toInt(ip);
  return <Scene h={136} label={`I bit di ${ip} e quelli del blocco ${block}`}>{(w) => <><Row y={30} w={w} n={a} x={b.x} other={b.from} label={ip} /><Row y={90} w={w} n={b.from} x={b.x} other={a} label={block} /></>}</Scene>;
}

// ---- dividere un blocco fra tre clienti ---------------------------------------------------------------------------------------------
const LAND = { from: toInt("200.23.16.0"), x: 20 }, NEED = [["Ospedale", 900, C.client], ["Scuola", 400, C.cache], ["Bar", 30, "#f472b6"]];
const smallest = (n) => { let x = 32; while (size(x) - 2 < n) x--; return x; };
export function judgeLots(v) {
  const say = [], got = NEED.map(([who], i) => ({ who, i, ...(read(v[i] || "") || {}), ok: !!read(v[i] || "") }));
  if (got.some((g) => !(v[g.i] || "").trim())) return { state: "empty", text: "Mancano dei blocchi: scrivine uno per ogni cliente." };
  for (const g of got) {
    const [who, need] = NEED[g.i];
    if (!g.ok) { say.push(`**${who}.** Un blocco si scrive a.b.c.d/x.`); continue; }
    if (g.from % size(g.x)) say.push(`**${who}.** Un /${g.x} contiene ${size(g.x)} indirizzi, e può cominciare solo a un multiplo di ${size(g.x)}. Quello che contiene ${toStr(g.from)} comincia da ${toStr(g.from - (g.from % size(g.x)))}.`);
    else if (g.from < LAND.from || g.to > LAND.from + size(LAND.x) - 1) say.push(`**${who}.** Il blocco esce da quello del provider: sono indirizzi di qualcun altro.`);
    else if (size(g.x) - 2 < need) say.push(`**${who}.** In un /${g.x} ci stanno ${size(g.x) - 2} macchine, e ne ha ${need}.`);
    else if (g.x < smallest(need)) say.push(`**${who}.** Ci sta, ma avanza più di metà: ne basta uno più piccolo.`);
  }
  if (!say.length) for (const a of got) for (const b of got) if (a.i < b.i && a.from <= b.to && b.from <= a.to) say.push(`**${a.who} e ${b.who}** hanno indirizzi in comune: due macchine con lo stesso indirizzo.`);
  return { state: say.length ? "wrong" : "right", text: say[0] || "I tre blocchi reggono, e nessuno si sovrappone.", more: say.slice(1) };
}
const Land = ({ v }) => (
  <Scene h={148} label="Il blocco del provider, con dentro quelli dei tre clienti">{(w) => {
    const L = 8, W = w - 16, total = size(LAND.x), X = (n) => L + ((n - LAND.from) / total) * W;
    return <>
      <rect x={L} y={34} width={W} height={66} rx={4} fill="#17231b" stroke="#3c5a45" />{Array.from({ length: 15 }, (_, i) => <line key={i} x1={L + ((i + 1) * W) / 16} x2={L + ((i + 1) * W) / 16} y1={34} y2={100} stroke="#3c5a45" strokeDasharray="3 4" />)}
      {NEED.map(([who, , color], i) => { const b = read(v[i] || ""); if (!b || b.to < LAND.from || b.from > LAND.from + total) return null; const a = Math.max(L, X(b.from)), z = Math.min(L + W, X(b.to + 1)); return <g key={who}><rect x={a} y={37 + i * 21} width={Math.max(3, z - a - 1)} height={19} rx={3} fill={color} />{z - a > 66 && <text x={(a + z) / 2} y={51 + i * 21} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0b0f16">{who}</text>}</g>; })}
      <Label x={L} y={22} anchor="start">200.23.16.0</Label><Label x={L + W} y={22} anchor="end">200.23.31.255</Label><Label x={w / 2} y={126}>ogni tratteggio sono 256 indirizzi</Label>
    </>;
  }}</Scene>
);
function Lots({ value, set, done }) {
  const [v, setV] = useState(null), go = () => { const x = judgeLots(value); setV(x); done(x); };
  return (
    <div className="work">
      <Land v={value} />
      <div className="lots">{NEED.map(([who, need, color], i) => <label key={who}><span><i style={{ background: color }} />{who}, {need} macchine</span><input type="text" className="lot" placeholder="a.b.c.d/x" value={value[i] || ""} onChange={(e) => { set({ ...value, [i]: e.target.value }); setV(null); }} spellCheck={false} autoCapitalize="off" autoComplete="off" /></label>)}</div>
      <div className="controls"><button className="btn primary" data-run onClick={go}>Controlla</button>{(v || Object.keys(value).length > 0) && <button className="btn" onClick={() => { setV(null); set(null); }}>Ricomincia da capo</button>}</div>
      <Verdict v={v}>{v?.more?.map((p, i) => <p key={i}><Inline text={p} /></p>)}</Verdict>
    </div>
  );
}

// ---- il primo secondo in rete: chi parla con chi, un passo alla volta ---------------------------------------------------------------
const ME = "192.168.4.23", SITE = "203.0.113.80", PORT = 5001;
// t va da 0 al passo dove la fila si ferma: fra k e k + 1 sta succedendo line[k]
function FirstSecond({ line, t, stuck }) {
  const k = Math.min(Math.floor(t + 1e-6), line.length), did = new Set(line.slice(0, k)), now = t > k ? line[k] : null, f = ease(t - k), half = (a) => clamp(a ? f * 2 - 1 : f * 2);
  return (
    <Scene h={(w) => (w < 620 ? 340 : 276)} label={`Il campeggio, il suo router e il sito. Il portatile ${did.has("presta") ? `ha l'indirizzo ${ME}` : "non ha ancora un indirizzo"}${did.has("riga") ? ", e nella tabella del NAT c'è una riga per lui" : ""}`}>
      {(w, _, H) => {
        const s = w < 620, G = H - (s ? 58 : 48), lx = s ? 58 : w * 0.13, dx = s ? w * 0.42 : w * 0.38, rx = s ? w * 0.7 : w * 0.64, sx = s ? w - 34 : w * 0.9, lap = [lx + (s ? 6 : 10), G - (s ? 34 : 56)], srv = [dx, G - (s ? 60 : 74)], rou = [rx, G - (s ? 20 : 26)], web = [sx, G - (s ? 60 : 74)], floor = G + (s ? 20 : 16);
        const wire = (a, b) => [[a[0], floor], [b[0], floor]], ride = (a, b, g) => along([a, [a[0], floor], [b[0], floor], b], g), mail = (p, c, key) => <Letter key={key} x={p[0]} y={p[1]} w={s ? 26 : 32} color={c} />, wrong = { presta: srv, nome: lap, parte: lap, riga: rou, torna: rou, annuncia: rou }[stuck];
        const tw = s ? 172 : 216, tx = Math.min(rx, w - tw / 2 - 8), row = did.has("riga") || (now === "riga" && f > 0.35);
        return (
          <>
            <rect x={-10} y={G} width={w + 20} height={H - G + 10} fill="url(#k-floor)" /><path d={`M-10 ${G}H${w + 10}`} stroke="#ffffff1c" />
            <rect x={-4} y={s ? 126 : 20} width={rx + (s ? 36 : 62)} height={G - (s ? 126 : 20)} rx={6} fill="#141b26" stroke="#2f3b4b" /><Label x={10} y={s ? 146 : 42} anchor="start" color="#9fb0c3">campeggio</Label>
            <Cable points={wire([lx], [rx])} w={s ? 4 : 5} lit={!!now} /><Cable points={wire([rx], [sx])} w={s ? 4 : 5} color={C.cache} lit={now === "riga" || now === "torna"} />{[lx, dx, rx, sx].map((x) => <path key={x} d={`M${x} ${G}V${floor}`} stroke="#39434f" strokeWidth={s ? 4 : 5} />)}
            <Laptop x={lx} y={G} w={s ? 84 : 118} color={did.has("presta") ? C.ok : C.bad}>{(a, b) => (did.has("torna") ? <WebPage w={a} h={b} /> : <rect width={a} height={b} fill="#10202f" />)}</Laptop>
            <Rack x={dx} y={G} h={s ? 74 : 112} color={C.ok} /><Rack x={sx} y={G} h={s ? 74 : 112} color={C.server} seed={5} /><HomeRouter x={rx} y={G} w={s ? 58 : 78} waves={!s} />
            <Label x={dx} y={G - (s ? 82 : 122)} color="#6ee7b7">{s ? "DHCP, DNS" : "server DHCP e DNS"}</Label><Label x={sx} y={G - (s ? 82 : 122)} color="#c4b1fd">{s ? "il sito" : "example.com"}</Label>
            <Label x={lx} y={floor + 20} bold mono={did.has("presta")} color={did.has("presta") ? "#6ee7b7" : "#fca5a5"}>{did.has("presta") ? ME : "senza indirizzo"}</Label>
            {did.has("nome") && <Label x={s ? 10 : lx} y={s ? 112 : G - 100} anchor={s ? "start" : "middle"} mono color="#cfe4ff">{`example.com = ${SITE}`}</Label>}
            <g><rect x={tx - tw / 2 + 3} y={s ? 16 : 34} width={tw} height={58} rx={4} fill="#000" opacity={0.45} /><rect x={tx - tw / 2} y={s ? 12 : 30} width={tw} height={58} rx={4} fill="url(#o-paper)" /><rect x={tx - tw / 2} y={s ? 12 : 30} width={tw} height={22} rx={4} fill={C.cache} /><text x={tx - tw / 2 + 10} y={s ? 28 : 46} fontSize={13} fontWeight={700} fill="#0b0f16">tabella del NAT</text>
              {(now === "torna" || (now === "riga" && row)) && <rect x={tx - tw / 2} y={s ? 34 : 52} width={tw} height={36} fill="#fde047" opacity={0.7} />}<text x={tx - tw / 2 + 10} y={s ? 57 : 76} fontSize={s ? 13 : 14} fontWeight={700} fill={row ? "#151b23" : "#6b6453"} style={row ? mono : undefined}>{row ? `${PORT} → ${ME}` : "ancora vuota"}</text></g>
            {now === "grida" && [srv, rou].map((to, i) => mail(ride(lap, to, f), C.client, i))}{now === "presta" && mail(ride(srv, lap, f), C.ok)}
            {now === "nome" && (f < 0.5 ? mail(ride(lap, srv, half(0)), C.client) : mail(ride(srv, lap, half(1)), C.ok))}{now === "parte" && mail(ride(lap, rou, f), C.client)}
            {now === "riga" && mail(f < 0.4 ? rou : ride(rou, web, (f - 0.4) / 0.6), f < 0.4 ? C.client : C.cache)}{now === "torna" && (f < 0.5 ? mail(ride(web, rou, half(0)), C.cache) : mail(ride(rou, lap, half(1)), C.client))}
            {wrong && <><Glow x={wrong[0]} y={wrong[1]} r={46} color={C.bad} opacity={0.9} /><circle cx={wrong[0]} cy={wrong[1]} r={17} fill="#2a0f12" stroke={C.bad} strokeWidth={2} /><Cross x={wrong[0]} y={wrong[1]} r={7} /></>}
          </>
        );
      }}
    </Scene>
  );
}

// ---- gli indirizzi in prestito, uno per gancio -----------------------------------------------------------------------------------------
// day: { open: minuti dalla mezzanotte, pool, every: un arrivo ogni tanti minuti, stay }. now: minuti dall'apertura. Nessuno resta tanto da rinnovare
export function lent({ pool, every, stay }, lease, now) {
  const hooks = Array.from({ length: pool }, () => null); let refused = 0, first = null;
  for (let at = 0; at <= now; at += every) { const h = hooks.findIndex((x) => x === null || x + lease <= at); if (h < 0) { refused++; first ??= at; } else hooks[h] = at; }
  const state = hooks.map((x) => (x === null || x + lease <= now ? "free" : x + stay > now ? "here" : "gone"));
  return { state, refused, first, busy: state.filter((x) => x !== "free").length, here: state.filter((x) => x === "here").length };
}
export const FAIR = { open: 540, pool: 60, every: 2, stay: 20, leases: [[240, "4 ore"], [60, "1 ora"]], last: 270 }, CLINIC = { open: 480, pool: 40, every: 1, stay: 5, leases: [[30, "30 minuti"], [60, "1 ora"]], last: 120 };
const oclock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
// Prima della prova il quadro è quello dell'apertura. Dopo, la giornata passa davanti, e si può rifare con l'altro prestito
function Hooks({ work, ran }) {
  const day = work.day, n = day.last / 5, s = useStepper(n, { ms: 110, from: "start" }), [lease, setLease] = useState(day.leases[0][0]), now = ran ? Math.round(s.t) * 5 : 0, x = ran ? lent(day, lease, now) : { state: Array(day.pool).fill("free"), refused: 0, busy: 0, here: 0 };
  useEffect(() => { if (ran) { setLease(day.leases[0][0]); s.restart(); } }, [ran]);
  return (
    <>
      <Scene h={(w) => (w < 620 ? (day.pool / 10) * 43 + 62 : (day.pool / (day.pool > 40 ? 15 : 10)) * 48 + 52)} label={`Ore ${oclock(day.open + now)}: ${x.busy} indirizzi occupati su ${day.pool}, ${x.here} da chi è ancora lì. ${x.refused} persone senza indirizzo`}>
        {(w, _, H) => {
          const narrow = w < 620, cols = narrow ? 10 : day.pool > 40 ? 15 : 10, ch = narrow ? 43 : 48, bx = 8, by = 40, bw = w - 16, bh = (day.pool / cols) * ch + 8, cw = (bw - 12) / cols;
          return (
            <>
              <Label x={bx + 2} y={26} anchor="start" size={17} bold color="#e6edf3">{oclock(day.open + now)}</Label>{x.refused > 0 && <Label x={w - 10} y={26} anchor="end" size={15} bold color="#fca5a5">{`${x.refused} rimasti senza`}</Label>}
              <rect x={bx + 3} y={by + 5} width={bw} height={bh} rx={6} fill="#000" opacity={0.4} /><rect x={bx} y={by} width={bw} height={bh} rx={6} fill="#4a2f17" stroke="#7a5230" strokeWidth={4} />
              {x.state.map((v, i) => { const cx = bx + 6 + ((i % cols) + 0.5) * cw, cy = by + 7 + Math.floor(i / cols) * ch, r = narrow ? 4.4 : 5.4, b = narrow ? 8.5 : 10.5; return (
                <g key={i}><rect x={cx - cw * 0.42} y={cy + 1} width={cw * 0.84} height={ch - 5} rx={4} fill={v === "gone" ? "#3a1616" : v === "here" ? "#12304f" : "#5b3819"} />
                  {v === "free" ? <g transform={`translate(${cx} ${cy + 6})`}><circle cy={7} r={r} fill="none" stroke="#facc15" strokeWidth={3} /><path d={`M0 ${7 + r}v${narrow ? 14 : 17}m0 -7h6m-6 5h5`} stroke="#facc15" strokeWidth={3} strokeLinecap="round" fill="none" /></g>
                    : <g transform={`translate(${cx} ${cy + (narrow ? 11 : 12)})`} fill={v === "here" ? "#e8b58f" : "none"} stroke={v === "gone" ? C.bad : "none"} strokeWidth={1.7} strokeDasharray="3 2.4"><circle r={r} /><path d={`M${-b} ${b * 2.1}q0 ${-b * 1.35} ${b} ${-b * 1.35}t${b} ${b * 1.35}z`} fill={v === "here" ? C.client : "none"} /></g>}
                </g>); })}
            </>
          );
        }}
      </Scene>
      <ul className="stats"><li><b>{x.here}</b><i style={{ background: C.client }} />ancora lì</li><li><b>{x.busy - x.here}</b><i style={{ background: C.bad }} />andati via, con l'indirizzo in prestito</li><li><b>{day.pool - x.busy}</b><i style={{ background: "#facc15" }} />liberi</li></ul>
      {ran && <><Stepper s={s} /><div style={{ marginTop: 14 }}><Toggle label="Il prestito dura" value={lease} onChange={(l) => { setLease(l); s.restart(); }} options={day.leases} /></div></>}
    </>
  );
}

export const ready = [
  {
    id: "primo-secondo", part: "Segui i passi", title: "Il primo secondo in campeggio", minutes: 8, trains: ["4.3.2e", "4.3.3"],
    fresh: "La teoria racconta DHCP e NAT in due lezioni separate. Qui lavorano insieme, nello stesso secondo, e nessuno dice che cosa viene prima.",
    open: `Arrivi al **Campeggio Riva**, sul lago. Monti la tenda, apri il portatile e scrivi \`example.com\`. La pagina arriva in meno di un secondo. In quel secondo il portatile è passato dal non avere nemmeno un indirizzo all'avere una risposta da un server lontano. Qui sotto i passi ci sono tutti, in disordine. **E ce n'è uno che non succede mai.**`,
    ask: `Metti in fila quello che succede. La fila viene poi seguita un passo alla volta, e si ferma dove manca qualcosa.`,
    work: {
      type: "order", view: FirstSecond,
      steps: [
        { id: "grida", text: "Il portatile chiede a tutta la subnet: «c'è un server DHCP?»" },
        { id: "presta", text: "Il server DHCP gli presta un indirizzo, e gli dice qual è il gateway e chi è il server DNS.", needs: { grida: "Nessuno ha chiesto niente. Il server non sa nemmeno che è arrivato un portatile nuovo." } },
        { id: "nome", text: "Il portatile chiede al server DNS l'indirizzo di `example.com`.", needs: { presta: "A chi lo chiede? Il portatile non sa ancora qual è il server DNS, e non ha un indirizzo a cui ricevere la risposta." } },
        { id: "parte", text: "Il portatile spedisce il primo datagramma per il sito, passando dal gateway.", needs: { presta: "Sulla busta va scritto anche chi spedisce, e il portatile non ha ancora un indirizzo. Non sa nemmeno da dove si esce.", nome: "Sulla busta va scritto l'indirizzo del sito. Il portatile conosce solo il nome." } },
        { id: "riga", text: "Il router scrive una riga nella tabella del NAT, e sulla busta mette il suo indirizzo al posto di quello del portatile.", needs: { parte: "Non è ancora passato niente da tradurre. Una riga nasce quando una connessione esce." } },
        { id: "torna", text: "Arriva la risposta del sito. Il router cerca la porta nella tabella, e la consegna al portatile.", needs: { riga: "Nella tabella non c'è nessuna riga con quella porta. Il router non sa a chi consegnare." } },
        { id: "annuncia", text: "Il router annuncia al resto di Internet l'indirizzo del portatile.", extra: "Questo non succede mai. L'indirizzo del portatile è privato: in milioni di altre reti qualcuno ha lo stesso, e fuori non vuol dire niente." },
      ],
    },
    path: [
      { from: "case", text: "Sulla busta vanno scritti due indirizzi, chi spedisce e chi riceve. Quando il portatile arriva in campeggio, quanti ne conosce?" },
      { from: "4.3.2e", quote: "cioè il primo router da cui si esce, e l'indirizzo del **server DNS** locale", text: "DHCP non consegna solo un indirizzo. Insieme arrivano il gateway, cioè l'uscita, e il server DNS." },
      { from: "4.3.3", quote: "Per ogni connessione che esce sceglie una porta", text: "Il router scrive una riga nella tabella quando una connessione **esce**, non prima." },
      { from: "so", text: "Di ogni passo chiediti di che cosa ha bisogno, e quale altro passo glielo dà. Quello che non ha bisogno di niente è il primo. Quello che nessuno può volere è l'intruso." },
    ],
    solution: {
      text: `Ogni passo consegna qualcosa al successivo. DHCP dà un indirizzo, e dice a chi chiedere i nomi. Il DNS dà l'indirizzo del sito. Il primo datagramma fa nascere la riga nella tabella, e la riga riporta indietro la risposta. Togline uno, e la fila si ferma lì.

È anche il modo di rispondere alla domanda da colloquio «che cosa succede quando scrivi un indirizzo nel browser». Non serve un elenco a memoria. Basta chiedersi, a ogni passo, che cosa manca ancora. E quando qualcosa si rompe davvero, la stessa domanda ti dice dove guardare: se i nomi non si risolvono ma gli indirizzi sì, il portatile è già arrivato al secondo passo.`,
    },
    traps: [
      { try: ["grida", "nome", "presta", "parte", "riga", "torna"], shown: "«Prima il nome del sito: è quello che ho scritto.»", say: "È la prima cosa che fai tu, non la prima che può fare il portatile. Il server DNS è una delle cose che arrivano con DHCP." },
      { try: ["grida", "presta", "nome", "riga", "parte", "torna"], shown: "«Il router prepara la tabella, poi lascia uscire.»", say: "Non la prepara: la scrive mentre passa il primo datagramma. Per questo da fuori non si entra, se da dentro nessuno ha cominciato." },
      { try: ["grida", "presta", "annuncia", "nome", "parte", "riga", "torna"], shown: "«Internet deve sapere dove sta il portatile.»", say: "Sa dove sta il router, e le basta. Dietro ci può essere chiunque." },
    ],
    twin: {
      open: "Stesso campeggio, qualche ora dopo. Il prestito dura due ore, e nessuno ha fatto niente di strano.",
      ask: "Metti in fila la vita di quell'indirizzo. Anche qui c'è un passo che non succede.",
      work: {
        type: "order",
        steps: [
          { id: "riceve", text: "Il portatile riceve l'indirizzo, per due ore." },
          { id: "rinnova", text: "Il portatile chiede di tenere l'indirizzo più a lungo.", needs: { riceve: "Non ha ancora un indirizzo da tenere." }, late: { via: "Il portatile se n'è andato: non può chiedere più niente." } },
          { id: "allunga", text: "Il server sposta la scadenza due ore più in là.", needs: { rinnova: "Nessuno gli ha chiesto di farlo." }, late: { scade: "È già scaduto: non c'è più niente da spostare." } },
          { id: "via", text: "Chi lo usava chiude il portatile ed esce.", needs: { riceve: "Il portatile non si è ancora collegato." } },
          { id: "scade", text: "Il prestito scade, e nessuno l'ha rinnovato.", needs: { via: "Finché il portatile è lì, il prestito lo rinnova." } },
          { id: "altri", text: "Lo stesso indirizzo va a un altro portatile.", needs: { scade: "Per il server è ancora in prestito, anche se chi lo usava non c'è più." } },
          { id: "saluta", text: "Uscendo, il portatile avvisa il server che l'indirizzo è di nuovo libero.", extra: "Chi chiude il portatile e se ne va non saluta nessuno. È per questo che i prestiti hanno una scadenza." },
        ],
      },
      solution: "Il server non sa se dall'altra parte c'è ancora qualcuno. Sa solo quando scade il prestito, e su quello si regola. È la stessa idea dei lock con scadenza che trovi nei sistemi distribuiti.",
    },
  },
  {
    id: "la-regata", part: "Prevedi", title: "Il Wi-Fi della regata", minutes: 10, trains: ["4.3.2e"],
    fresh: "Nella teoria il bar con 24 indirizzi si guarda. Qui bisogna dire prima quanti ne saranno occupati, e quando finiranno: e chi conta le persone presenti sbaglia.",
    open: `È il giorno della regata, e sulla spiaggia del Campeggio Riva c'è il Wi-Fi libero. Il server DHCP ha **60 indirizzi** da dare. Si apre alle 9, e da lì in poi arriva **un visitatore ogni due minuti**. Ognuno si collega, resta **20 minuti**, e se ne va senza salutare. Hai messo un prestito di **4 ore**, così nessuno perde l'indirizzo a metà visita.`,
    ask: `Prima di aprire, di' che cosa succederà. Poi premi «Vediamo», e la giornata ti passa davanti.`,
    work: {
      type: "forecast", view: Hooks, day: FAIR,
      asks: [
        { id: "dieci", q: "Alle 10, quanti indirizzi risultano occupati?", unit: "indirizzi", tol: 2, got: () => lent(FAIR, 240, 60).busy, say: "In un'ora è arrivata una trentina di persone, e nessun prestito è ancora scaduto. Che venti siano già uscite, il server non lo sa.", slips: [{ got: () => lent(FAIR, 240, 60).here, say: "Così conti chi è ancora lì. Gli altri sono usciti senza restituire niente, e per il server il loro indirizzo è ancora in prestito." }, { got: () => 60, say: "Alle 10 i visitatori arrivati sono una trentina: gli indirizzi non sono ancora finiti." }] },
        { id: "finiti", q: "Quando il primo visitatore resta senza indirizzo?", got: () => { const m = lent(FAIR, 240, 480).first; return m === null ? 2 : m < 180 ? 0 : 1; }, options: [["Verso le 11", "Un indirizzo ogni due minuti: dopo due ore i 60 sono finiti. E il primo prestito scade solo alle 13."], ["Verso le 13, quando scadono i primi prestiti", "Alle 13 se ne libera qualcuno. Ma a quell'ora sono finiti da un pezzo."], ["Mai: insieme non sono più di una decina", "Una decina di persone, è vero. Ma un indirizzo non lo occupa chi è presente, lo occupa chi ha ancora un prestito aperto."]] },
        { id: "corto", q: "Riprovi con un prestito di **un'ora**. A mezzogiorno, quanti indirizzi sono occupati?", unit: "indirizzi", tol: 2, got: () => lent(FAIR, 60, 180).busy, say: "Sono quelli presi nell'ultima ora, una trentina. Tutti gli altri sono già tornati liberi, e ne restano per chi arriva.", slips: [{ got: () => lent(FAIR, 60, 180).here, say: "Quelli sono i presenti. Chi è uscito mezz'ora fa ha ancora l'indirizzo in prestito." }, { got: () => 60, say: "Con un'ora di prestito non finiscono più: quelli presi prima delle 11 sono già tornati liberi." }] },
      ],
    },
    path: [
      { from: "4.3.2e", quote: "Allo scadere l'indirizzo torna libero, anche se il client è sparito senza salutare", text: "Un indirizzo torna libero quando **scade il prestito**, anche se chi l'aveva è sparito senza salutare." },
      { from: "case", text: "Quanti visitatori arrivano in un'ora? E in quell'ora, quanti prestiti da quattro ore scadono?" },
      { from: "so", text: "Quindi il numero da contare non sono le persone presenti. In ogni momento, quali indirizzi sono occupati? Quelli dati da meno tempo di…" },
      { from: "so", text: "Trenta all'ora, e un prestito che dura quattro ore: quanti ne servirebbero in tutto? E con un'ora?" },
    ],
    solution: {
      text: `Gli indirizzi occupati sono quelli dati durante l'ultimo prestito: **arrivi all'ora per ore di prestito**. Con 4 ore ne servirebbero 120, e ce ne sono 60. Con un'ora ne bastano 30. Quanto si fermano le persone non c'entra, finché si fermano meno del prestito.

È un conto che torna ovunque qualcosa si prende e si restituisce a tempo: le connessioni di un pool, i lock con scadenza, le sessioni aperte in memoria. Quando finiscono «senza motivo», di solito nessuno ha moltiplicato quei due numeri.`,
    },
    traps: [
      { try: { dieci: "10" }, shown: "«Alle 10 ce ne sono dieci, quindi dieci indirizzi.»", say: "Si conta chi c'è. Il server conta i prestiti aperti, e non sa chi è uscito." },
      { try: { finiti: 2 }, shown: "«Sessanta indirizzi per dieci persone: avanzano.»", say: "Avanzerebbero, se uscendo li restituissero." },
      { try: { corto: "60" }, shown: "«È mezzogiorno, saranno finiti anche stavolta.»", say: "Con un'ora di prestito quelli vecchi tornano liberi mentre arrivano i nuovi." },
    ],
    twin: {
      open: "Un ambulatorio, 40 indirizzi, apertura alle 8. Arriva **una persona al minuto**, resta **5 minuti**, e il prestito dura **30 minuti**.",
      ask: "Stesse domande, altri numeri. Prevedi, poi guarda.",
      work: {
        type: "forecast", view: Hooks, day: CLINIC,
        asks: [
          { id: "venti", q: "Alle 8:20, quanti indirizzi risultano occupati?", unit: "indirizzi", tol: 2, got: () => lent(CLINIC, 30, 20).busy, say: "Una ventina, tutti quelli dati finora. Il primo scade alle 8:30.", slips: [{ got: () => lent(CLINIC, 30, 20).here, say: "Cinque sono le persone. Gli indirizzi in prestito sono quelli di tutti gli arrivati." }] },
          { id: "mattina", q: "E durante la mattina, finiscono?", got: () => { const m = lent(CLINIC, 30, 240).first; return m === null ? 1 : 0; }, options: [["Sì, dopo quaranta minuti", "Finirebbero, se nel frattempo non ne tornasse nessuno. Dalle 8:30 in poi ne scade uno al minuto."], ["No: occupati ce ne sono sempre una trentina", "Uno al minuto per trenta minuti. Ne avanzano dieci."], ["No: insieme ci sono solo cinque persone", "Non finiscono, ma il motivo è un altro. Con lo stesso ragionamento, alla regata saresti rimasto senza."]] },
        ],
      },
      solution: "Trenta arrivi per ogni prestito: 40 indirizzi bastano. Prova adesso con un prestito di un'ora, nella figura: ne servirebbero 60.",
    },
  },
  {
    id: "stesso-blocco", part: "Risolvi", title: "Bloccato in ufficio", minutes: 10, trains: ["4.3.2b"],
    fresh: "La teoria chiede se un indirizzo sta in un blocco, a mano. Qui lo deve decidere il codice, e quello che c'è confronta i caratteri invece dei bit.",
    open: `Il sito del campeggio limita le richieste, ma quelle dell'ufficio prenotazioni devono passare sempre. L'ufficio ha il blocco **200.23.16.0/21**, e nel codice c'è una riga che lo riconosce. Un collega del secondo piano ha l'indirizzo 200.23.18.9, e viene bloccato lo stesso.`,
    ask: `Scrivi \`inBlock(ip, block)\`: vero quando l'indirizzo sta nel blocco, qualunque blocco sia. \`toInt\` c'è già: trasforma un indirizzo nel numero che rappresenta.`,
    work: {
      type: "code", name: "inBlock", rows: 9, view: Bits,
      start: `const toInt = (ip) => ip.split(".").reduce((n, x) => n * 256 + Number(x), 0);

function inBlock(ip, block) {
  const [start, bits] = block.split("/");
  return ip.startsWith("200.23.16.");
}`,
      want: `const toInt = (ip) => ip.split(".").reduce((n, x) => n * 256 + Number(x), 0);

function inBlock(ip, block) {
  const [start, bits] = block.split("/");
  const size = 2 ** (32 - bits);
  return Math.floor(toInt(ip) / size) === Math.floor(toInt(start) / size);
}`,
      calls: ['inBlock("200.23.16.4", "200.23.16.0/21")', 'inBlock("200.23.18.9", "200.23.16.0/21")', 'inBlock("200.23.24.1", "200.23.16.0/21")', 'inBlock("10.0.0.7", "10.0.0.0/24")'],
      others: ['inBlock("200.23.23.255", "200.23.16.0/21")', 'inBlock("200.23.15.255", "200.23.16.0/21")', 'inBlock("223.1.1.200", "223.1.1.128/25")', 'inBlock("223.1.1.100", "223.1.1.128/25")', 'inBlock("8.8.8.8", "0.0.0.0/0")'],
    },
    path: [
      { from: "4.3.2b", quote: "la x dice quanti bit, da sinistra, formano la prima parte", text: "In a.b.c.d/x contano i primi x **bit**. Un /21 finisce a metà del terzo numero, quindi confrontare il testo non basta." },
      { from: "4.3.2b", quote: "riceve un blocco di indirizzi tutti di fila", text: "Gli indirizzi di un blocco sono tutti di fila." },
      { from: "case", text: "`toInt` ti dà un numero solo per ogni indirizzo. Quanti ne contiene un /21? I bit liberi sono 32 − 21." },
      { from: "so", text: "Se i blocchi sono grandi uguali e tutti in fila, un indirizzo sta nel blocco numero tanto. Con quale operazione trovi quel numero?" },
    ],
    solution: { text: `Un /21 contiene 2¹¹ indirizzi, 2.048. Dividendo il numero dell'indirizzo per 2.048, e tenendo solo la parte intera, si ottiene il numero del blocco: due indirizzi stanno nello stesso quando quel numero è uguale. È un altro modo di dire «hanno gli stessi primi 21 bit», perché dividere per 2¹¹ butta via gli ultimi 11.` },
    traps: [
      { try: `function inBlock(ip, block) {\n  const [start] = block.split("/");\n  return ip.split(".").slice(0, 3).join(".") === start.split(".").slice(0, 3).join(".");\n}`, shown: `ip.split(".").slice(0, 3)`, say: "Tre numeri uguali vuol dire /24, sempre. Il blocco dell'azienda è un /21, otto volte più grande." },
      { try: `const toInt = (ip) => ip.split(".").reduce((n, x) => n * 256 + Number(x), 0);\nfunction inBlock(ip, block) {\n  const [start, bits] = block.split("/");\n  return toInt(ip) >> (32 - bits) === toInt(start) >> (32 - bits);\n}`, shown: `toInt(ip) >> (32 - bits)`, say: "Buttare via gli ultimi bit è l'idea giusta. Però in JavaScript spostare di 32 posti equivale a non spostare niente, e il blocco /0, cioè tutta Internet, si rompe." },
      { try: `const toInt = (ip) => ip.split(".").reduce((n, x) => n * 256 + Number(x), 0);\nfunction inBlock(ip, block) {\n  const [start, bits] = block.split("/");\n  return toInt(ip) >= toInt(start);\n}`, shown: `toInt(ip) >= toInt(start)`, say: "Il blocco ha un inizio e anche una fine." },
    ],
    twin: {
      open: "Vuoi collegare la rete dell'ufficio a quella dove girano i container. Prima bisogna sapere se i due blocchi hanno indirizzi in comune: due reti con gli stessi indirizzi non si possono collegare.",
      ask: "Scrivi `overlap(a, b)`: vero quando i due blocchi hanno almeno un indirizzo in comune.",
      work: { type: "code", name: "overlap", rows: 9, start: `const toInt = (ip) => ip.split(".").reduce((n, x) => n * 256 + Number(x), 0);\n\nfunction overlap(a, b) {\n  \n}`, want: `const toInt = (ip) => ip.split(".").reduce((n, x) => n * 256 + Number(x), 0);\n\nfunction overlap(a, b) {\n  const [startA, bitsA] = a.split("/"), [startB, bitsB] = b.split("/");\n  const size = 2 ** (32 - Math.min(bitsA, bitsB));\n  return Math.floor(toInt(startA) / size) === Math.floor(toInt(startB) / size);\n}`, calls: ['overlap("172.17.0.0/16", "172.17.4.0/24")', 'overlap("10.0.0.0/24", "10.0.1.0/24")', 'overlap("10.0.0.0/23", "10.0.1.0/24")'], others: ['overlap("10.0.1.0/24", "10.0.0.0/23")', 'overlap("0.0.0.0/0", "8.8.8.0/24")', 'overlap("192.168.0.0/16", "192.169.0.0/16")'] },
      solution: "Due blocchi o sono uno dentro l'altro, o non si toccano. Quindi basta guardarli con il prefisso più corto dei due.",
    },
  },
  {
    id: "tre-clienti", part: "Risolvi", title: "Tre clienti, un blocco", minutes: 10, trains: ["4.3.2d", "4.3.2b"],
    fresh: "Nella teoria il blocco si taglia in parti uguali. Qui i clienti hanno bisogno di spazi diversi, e i pezzi non possono cominciare dove capita.",
    open: `Lavori per un provider, che ha il blocco **200.23.16.0/20**. Arrivano tre clienti: un ospedale con 900 macchine, una scuola con 400, un bar con 30. Gli indirizzi sono pochi e costano, quindi ognuno riceve il blocco più piccolo che gli basta.`,
    ask: `Scegli un blocco per ogni cliente. Non devono sovrapporsi, e devono stare tutti dentro quello del provider.`,
    work: { type: "own", like: "design", component: Lots, judge: judgeLots, start: {}, want: { 0: "200.23.16.0/22", 1: "200.23.20.0/23", 2: "200.23.22.0/27" }, show: () => <Paper name="blocchi" cols={[{ name: "cliente" }, { name: "blocco" }, { name: "posti" }]} rows={[["Ospedale", "200.23.16.0/22", 1022], ["Scuola", "200.23.20.0/23", 510], ["Bar", "200.23.22.0/27", 30]]} /> },
    path: [
      { from: "4.3.2d", quote: "Allungando il prefisso", text: "Si taglia allungando il prefisso: ogni bit in più dimezza il pezzo." },
      { from: "4.3.2b", quote: "perché due dei 256 indirizzi sono riservati", text: "In ogni blocco due indirizzi sono riservati. Un /24 ne ha 256, e i posti sono 254." },
      { from: "case", text: "Parti dal più grande. 900 macchine più i due riservati: qual è la prima potenza di due che basta? E quanti bit liberi sono?" },
      { from: "so", text: "Un blocco comincia dove gli ultimi bit sono tutti zero. Quindi un pezzo da 1.024 può cominciare solo ogni 1.024 indirizzi: dopo l'ospedale, dove comincia la scuola?" },
    ],
    solution: { text: `L'ospedale ha bisogno di 902 indirizzi, e la prima potenza di due che basta è 1.024: dieci bit liberi, quindi un /22. La scuola sta in 512, un /23. Il bar in 32, un /27: 30 posti, giusti giusti.

Sistemarli dal più grande al più piccolo evita i buchi: ogni pezzo comincia dove finisce quello prima, e il punto è sempre un multiplo della sua grandezza.` },
    traps: [
      { try: { 0: "200.23.16.0/22", 1: "200.23.20.0/23", 2: "200.23.22.0/28" }, shown: "Bar: 200.23.22.0/28", say: "Un /28 ha 16 indirizzi. Per il bar non bastano." },
      { try: { 0: "200.23.18.0/22", 1: "200.23.16.0/23", 2: "200.23.24.0/27" }, shown: "Ospedale: 200.23.18.0/22", say: "Un /22 può cominciare a .16, .20, .24 o .28. A .18 gli ultimi dieci bit non sono tutti zero." },
      { try: { 0: "200.23.16.0/22", 1: "200.23.18.0/23", 2: "200.23.22.0/27" }, shown: "Scuola: 200.23.18.0/23", say: "Il /22 dell'ospedale arriva fino a 200.23.19.255: la scuola ci finisce dentro." },
    ],
  },
  {
    id: "partita-in-casa", part: "Difendi", title: "La partita in casa", minutes: 7, trains: ["4.3.3"],
    fresh: "La teoria segue una richiesta che esce di casa e torna. Qui il primo passo lo fa chi sta fuori, e nella tabella non c'è ancora niente.",
    open: `Un amico avvia un server di gioco sul portatile di casa, che ha l'indirizzo 192.168.1.20 e ascolta sulla porta 25565. Dal suo telefono, collegato allo stesso Wi-Fi, funziona. Manda l'indirizzo agli altri, ognuno a casa propria, e **nessuno riesce a entrare**. «Ma da me va», dice.`,
    ask: `Spiegagli perché, e che cosa deve fare.`,
    work: {
      type: "why",
      model: "192.168.1.20 è un indirizzo privato: vale dentro casa sua, e in quelle degli altri è un altro apparecchio, o nessuno. Loro devono chiamare l'indirizzo pubblico del router. Non basta ancora: il router smista guardando la tabella, e le righe nascono quando qualcuno chiama da dentro. Qui si comincia da fuori, quindi la riga va aggiunta a mano: porta 25565 del router verso 192.168.1.20, porta 25565.",
      points: [
        { say: "192.168.1.20 è un indirizzo privato, e fuori da casa sua non significa niente.", from: "4.3.3" },
        { say: "Gli altri devono usare l'indirizzo pubblico, quello del router.", from: "4.3.3" },
        { say: "Nella tabella del router una riga nasce quando si chiama da dentro: qui si comincia da fuori, e la riga non c'è.", from: "4.3.3" },
        { say: "Bisogna scriverla a mano: quella porta va a quel portatile.", from: "4.3.3" },
      ],
    },
    path: [
      { from: "4.3.3", quote: "fuori non significano niente", text: "Gli indirizzi che cominciano con 192.168 valgono solo dentro una casa. Fuori non significano niente." },
      { from: "4.3.3", quote: "Per ogni connessione che esce sceglie una porta", text: "Il router scrive una riga nella tabella per ogni connessione che **esce**." },
      { from: "case", text: "Qui chi comincia? Un amico, da fuori. Che cosa trova il router nella tabella quando arriva quel datagramma?" },
      { from: "so", text: "Manca una riga, e nessuno da dentro la farà nascere. Chi la deve scrivere, e che cosa deve dire?" },
    ],
  },
];
export const STYLE = `.wb .lots{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;margin-top:16px}.wb .lots label{display:grid;gap:6px;font-size:15px;color:var(--text)}.wb .lots i{display:inline-block;width:11px;height:11px;margin-right:8px;border-radius:3px}.wb .lot{height:44px;padding:0 12px;border:1px solid var(--line2);border-radius:8px;background:#0a0e14;color:var(--head);font:16px "JetBrains Mono",monospace}`;
