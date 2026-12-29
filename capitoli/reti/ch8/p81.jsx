// Apertura (ultima pagina della 8.1) e 8.2: chi ascolta, e le parole della crittografia
import { useState } from "react";
import { C, Hint, Inline, Stats, Stepper, Toggle, clamp, ease, lerp, useStepper } from "base";
import { Cable, Flow, Glow, Label, Laptop, Letter, Scene, along } from "kit";
import { MAPS } from "./maps.js";
import { aesKey, aes, unaes, asText, bytes, differ, hex, unhex } from "./crypto.js";
import { CipherBox, Cross, Defs8, INK, Land, Sheet, Tap, Who, onRoute, routePath, spot } from "./draw.jsx";

// ---- Trudy in mezzo -------------------------------------------------------------------------------------------
const SAID = ["Ci vediamo alle 8", "al solito posto.", "Alice"];
export const ACTS = {
  ascolta: { bob: SAID, trudy: SAID, told: "Il messaggio arriva identico, e Trudy ne ha una copia. Nessuno dei due può accorgersene." },
  modifica: { bob: ["Ci vediamo alle 10", "in stazione.", "Alice"], trudy: SAID, told: "Bob legge parole che Alice non ha mai scritto. Per la rete è un pacchetto come tutti gli altri." },
  inserisce: { bob: ["Non venire più.", "È finita.", "Alice"], trudy: null, told: "Alice non ha scritto niente. Bob riceve lo stesso una sua lettera." },
  cancella: { bob: null, trudy: SAID, told: "Alice crede di averlo avvisato. Bob crede che lei non gli abbia scritto. Hanno ragione tutti e due." },
};
const PLACES = {
  bar: { f: 0.05, at: "bolzano", told: "Con una Wi-Fi aperta i pacchetti passano per aria: li riceve chiunque sia nella stanza. Per cambiarli basta un punto d'accesso con lo stesso nome del bar." },
  centrale: { f: 0.42, at: "verona", told: "Chi gestisce un router del percorso, o ci è entrato di nascosto, vede passare tutto e può cambiarlo." },
  casa: { f: 0.94, at: "genova", told: "Un router di casa con ancora la password di fabbrica è un posto comodo da cui lavorare." },
};
function Line() {
  const [act, setAct] = useState("ascolta"), [place, setPlace] = useState("centrale"), s = useStepper(1, { ms: 2600 }), m = MAPS.nord, A = ACTS[act], P = PLACES[place];
  const from = act === "inserisce" ? P.f : 0, to = act === "cancella" ? P.f : 1, f = lerp(from, to, ease(s.t)), past = f >= P.f - 1e-6, done = s.t >= 1, start = (fn) => (v) => { fn(v); s.restart(); };
  return (
    <>
      <Toggle label="Che cosa fa Trudy" value={act} options={[["ascolta", "Ascolta"], ["modifica", "Modifica"], ["inserisce", "Inserisce"], ["cancella", "Cancella"]]} onChange={start(setAct)} />
      <Toggle label="Dove si è messa" value={place} options={[["bar", "Al bar", "la Wi-Fi di Alice"], ["centrale", "In una centrale", "un router del provider"], ["casa", "Da Bob", "il suo router di casa"]]} onChange={start(setPlace)} />
      <Scene h={(w) => (w < 620 ? w * 0.6 + 334 : 372)} label="Il messaggio di Alice attraversa mezza Italia. Trudy può stare in tre punti del percorso">
        {(w, _, H) => {
          const p = w < 620, mw = p ? w : Math.min(610, w * 0.68), g = { x: 0, y: p ? 0 : (H - mw * 0.542) / 2, w: mw }, at = (id) => spot(m, id, g), a = at("bolzano"), b = at("genova"), q = at(P.at), h = p ? 46 : 62, pos = onRoute(m, "chat", f, g), side = place === "centrale" ? 1 : place === "bar" ? 1 : 1;
          const tx = q[0] + (p ? 34 : 50) * side, ty = q[1] + (place === "bar" ? h * 0.6 : h * 0.5), cw = p ? w - 24 : w - mw - 26, cx = p ? w / 2 : mw + 12 + cw / 2, top = p ? w * 0.6 + 6 : 14, ch = p ? 98 : 104, gap = p ? 8 : 12;
          const card = (k, who, title, lines, color) => <g key={who}><Sheet x={cx} y={top + ch / 2 + k * (ch + gap)} w={cw} h={ch} head={title} color={color} lines={lines || []} />{!lines && <text x={cx - cw / 2 + 10} y={top + 46 + k * (ch + gap)} fontSize={14} fontStyle="italic" fill="#5b6776">niente</text>}</g>;
          return (
            <>
              <Land map={m} {...g} /><path d={routePath(m, "chat", g)} fill="none" stroke={C.client} strokeWidth={p ? 2 : 3} strokeOpacity={0.75} strokeLinejoin="round" />
              {["verona", "milano"].map((id) => { const [x, y] = at(id); return <g key={id}><circle cx={x} cy={y} r={p ? 4 : 6} fill="#0b0f16" stroke={C.client} strokeWidth={2} />{!p && <Label x={x - 10} y={y + (id === "verona" ? 22 : -12)} color="#8b949e">{id === "verona" ? "Verona" : "Milano"}</Label>}</g>; })}
              <Glow x={q[0]} y={q[1]} r={p ? 22 : 34} color={C.bad} /><circle cx={q[0]} cy={q[1]} r={p ? 6 : 9} fill="none" stroke={C.bad} strokeWidth={2.4} />
              <Who id="alice" x={a[0] - (p ? 20 : 26)} y={a[1] + h * 0.5} h={h} name={p ? undefined : ""} /><Who id="bob" x={b[0] - (p ? 20 : 26)} y={b[1] + h * 0.62} h={h} name={p ? undefined : ""} /><Who id="trudy" x={tx} y={ty} h={h} name={p ? undefined : ""} />
              {!(done && act === "cancella") && <Letter x={pos[0]} y={pos[1]} w={p ? 20 : 28} color={past && (act === "modifica" || act === "inserisce") ? C.bad : C.client} />}{done && act === "cancella" && <Cross x={q[0]} y={q[1]} r={p ? 7 : 10} />}
              {card(0, "a", "Alice ha scritto", act === "inserisce" ? null : SAID, INK.alice)}{card(1, "t", "Trudy ha in mano", past && s.t > 0 ? A.trudy : null, INK.trudy)}{card(2, "b", "Bob legge", done ? A.bob : null, INK.bob)}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now">{A.told}</p><Hint>{P.told}</Hint>
    </>
  );
}

// ---- la macchina, le chiavi ----------------------------------------------------------------------------------------
const KEYS = { a: unhex("7f3ac41e90d25b68ee07b1935c4da62f"), b: unhex("7e3ac41e90d25b68ee07b1935c4da62f"), c: unhex("19b0e47d2ac65f8133de70a94b1cf852") };
export const fill16 = (s) => { const b = bytes(s); return [...b, ...Array(16 - b.length).fill(32)]; };
export const lock = (msg, key) => aes(aesKey(KEYS[key]), fill16(msg)), unlock = (c, key) => unaes(aesKey(KEYS[key]), c);
const duo = (b) => [b.slice(0, 8), b.slice(8)].map((x) => x.map((v) => v.toString(16).padStart(2, "0")).join(" "));
const TONEK = { a: "#f59e0b", b: "#2dd4bf", c: "#f472b6" };
function Machine() {
  const [msg, setMsg] = useState("bob, i love you"), [ka, setKa] = useState("a"), [same, setSame] = useState(true), s = useStepper(4, { ms: 900 }), t = s.t, code = lock(msg, ka), kb = same ? ka : "c", plain = unlock(code, kb), good = same, go = (fn) => (v) => { fn(v); s.restart(); };
  return (
    <>
      <Toggle label="Il messaggio di Alice" value={msg} options={[["bob, i love you", "bob, i love you"], ["il PIN è 4821", "il PIN è 4821"], ["vieni alle otto", "vieni alle otto"]]} onChange={go(setMsg)} />
      <Toggle label="La chiave di Alice" value={ka} options={[["a", "7f3a c41e…"], ["b", "7e3a c41e…", "un solo bit diverso"]]} onChange={go(setKa)} />
      <Toggle label="La chiave di Bob" value={same} options={[[true, "La stessa"], [false, "Un'altra"]]} onChange={go(setSame)} />
      <Scene h={(w) => (w < 620 ? 652 : 350)} label="Il testo entra nella macchina con la chiave, esce cifrato, passa davanti a Trudy, e la macchina di Bob lo riporta com'era">
        {(w) => {
          const p = w < 620, bw = p ? 118 : Math.min(132, w * 0.15), A = p ? [206, 200] : [w * 0.215, 252], B = p ? [206, 560] : [w * 0.785, 252], sw = p ? 200 : Math.min(190, w * 0.24), sa = p ? [214, 38] : [w * 0.17, 52], sb = p ? [214, 610] : [w * 0.83, 52], mid = p ? [150, 266] : [w / 2, 128], tap = p ? [326, 356] : [w * 0.5, 231];
          const off = bw * 0.55, wire = p ? [[A[0] + off, A[1] - 20], [326, A[1] - 20], [326, B[1] - 20], [B[0] + off, B[1] - 20]] : [[A[0] + off, 231], [B[0] - off, 231]], f = clamp(t - 2), run = (k) => clamp(t - k), pos = along(wire, ease(f));
          return (
            <>
              <Cable points={wire} w={6} lit={t >= 2} color={t >= 2 ? "#8b98a8" : C.client} />
              <Who id="alice" x={p ? 36 : 44} y={p ? 200 : 252} h={p ? 78 : 92} name="" /><Who id="bob" x={p ? 36 : w - 44} y={p ? 560 : 252} h={p ? 78 : 92} name="" />
              <Sheet x={sa[0]} y={sa[1]} w={sw} h={56} head="testo in chiaro" color={INK.alice} lines={[msg]} size={p ? 14 : 14} />
              <path d={p ? `M${A[0] - 48} 72v52` : `M${A[0] - bw * 0.36} 84V${252 - bw * 0.6 - 4}`} stroke="#59636f" strokeWidth={2} strokeDasharray="3 4" /><path d={p ? `M${B[0] - 48} 568v10` : `M${B[0] + bw * 0.36} ${252 - bw * 0.6 - 4}V84`} stroke="#59636f" strokeWidth={2} strokeDasharray="3 4" />
              <CipherBox x={A[0]} y={A[1]} w={bw} label="AES" run={run(0)} keyKind="sym" keyColor={TONEK[ka]} keySeed={ka === "a" ? 3 : 4} /><CipherBox x={B[0]} y={B[1]} w={bw} label="AES" run={run(3)} keyKind="sym" keyColor={TONEK[kb]} keySeed={kb === "a" ? 3 : kb === "b" ? 4 : 9} />
              <Label x={A[0]} y={A[1] + 20} color="#8b949e">cifra</Label><Label x={B[0]} y={B[1] + (p ? 0 : 20)} color="#8b949e">{p ? "" : "decifra"}</Label>
              {t >= 1 && <Sheet x={mid[0]} y={mid[1]} w={p ? 232 : 236} h={72} kind="cipher" head="testo cifrato" lines={duo(code)} opacity={clamp(t - 1) || 0.02} size={p ? 14 : 14} />}
              {f > 0 && f < 1 && <Letter x={pos[0]} y={pos[1]} w={26} color="#8b98a8" />}
              <Tap x={tap[0]} y={tap[1]} /><path d={p ? `M${tap[0] - 14} ${tap[1]}H214V392` : `M${tap[0]} ${tap[1] + 9}V276`} fill="none" stroke={C.bad} strokeWidth={2} opacity={0.8} />
              <Who id="trudy" x={p ? 56 : w / 2 - 92} y={p ? 432 : 326} h={p ? 74 : 78} name="" /><Laptop x={p ? 166 : w / 2 + 6} y={p ? 432 : 330} w={p ? 106 : 104} color={C.bad}>{(a, b) => <><rect width={a} height={b} fill="#1a1012" />{t > 2.3 && [0, 1, 2].map((i) => <text key={i} x={a / 2} y={b / 2 - 11 + i * 15} textAnchor="middle" fontSize={13} fill="#fca5a5" fontFamily="monospace">{i < 2 ? hex(code).slice(8 * i, 8 * i + 8) : "? ? ?"}</text>)}</>}</Laptop>
              {t >= 3.6 && <><Sheet x={sb[0]} y={sb[1]} w={sw} h={56} head="Bob legge" color={good ? C.ok : C.bad} lines={[asText(plain).trimEnd().slice(0, 16)]} size={14} /></>}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={good ? `Le due chiavi sono uguali: Bob rivede il testo di partenza. Trudy ha copiato tutti e 16 i byte, e **non ne ricava niente**.` : `Stessa macchina, stesso testo cifrato, ma la chiave è un'altra. Bob ottiene 16 byte senza senso: **per lui è come per Trudy**.`} /></p>
      <Stats items={[[`${differ(lock(msg, "a"), lock(msg, "b"))} bit su 128`, "cambiano nel testo cifrato, se della chiave ne cambi uno solo", C.cache]]} />
    </>
  );
}

const P0 = "Per cominciare", P1 = "8.2 Principi di crittografia", HTTPS = "https://blog.google/security/https-by-defau/";
export const scenes = { linea: () => <><Defs8 /><Line /></>, macchina: () => <><Defs8 /><Machine /></> };
export const checks = [
  { name: "AES: Bob con la stessa chiave ritrova il testo", got: () => asText(unlock(lock("bob, i love you", "a"), "a")).trim(), want: "bob, i love you" },
  { name: "AES: con un'altra chiave non viene fuori il testo", got: () => asText(unlock(lock("bob, i love you", "a"), "c")).includes("love"), want: false },
  { name: "un bit della chiave ne cambia circa metà dei 128", got: () => ["bob, i love you", "vieni alle otto"].every((m) => { const d = differ(lock(m, "a"), lock(m, "b")); return d > 45 && d < 83; }), want: true },
  { name: "le quattro mosse: Bob legge il vero solo se Trudy si limita ad ascoltare", got: () => Object.entries(ACTS).filter(([, a]) => a.bob === SAID).map(([k]) => k), want: ["ascolta"] },
];
export const lessons = [
  {
    id: "inizio", n: "", part: P0, title: "Chi c'è in mezzo", subtitle: "Alice scrive, Bob legge, Trudy sta sul filo", pages: "1",
    open: `Nei capitoli precedenti si comportavano tutti bene. I router inoltravano, gli switch imparavano, e nessuno apriva le buste degli altri. Ma un messaggio che attraversa dieci router passa per dieci macchine di sconosciuti, e per leggerlo basta volerlo. Questo capitolo chiede **come si parla in modo sicuro su una rete che non lo è**. Alla fine saprai spiegare ogni pezzo di quella S in più che c'è in \`https\`.`,
    blocks: [
      { type: "text", ref: "8.1", title: "Tre personaggi che ritroverai ovunque", body: `**Alice** e **Bob** vogliono parlarsi. **Trudy** si mette in mezzo: il nome viene da *intruder*, intrusa. Chi si occupa di sicurezza li usa da decenni al posto di «A», «B» e «C».

Possono essere due innamorati. Quasi sempre però sono due programmi: il browser di Bob e il sito di un negozio, oppure Alice e la sua banca. O due pezzi della rete stessa, come due router che si scambiano le strade o un computer che chiede un nome al DNS. Se Trudy si infila lì, scrive il libro, può fare danni a tutta Internet.` },
      { type: "text", title: "Le quattro mosse di Trudy", body: `Chi sta su un punto del percorso può fare quattro cose. Può **intercettare** (*eavesdropping*), cioè ascoltare e registrare quello che passa. Può **modificare** un messaggio, **inserire** uno dei suoi, **cancellare** quelli degli altri.

Da queste quattro mosse nasce quasi tutto quello che leggi nelle notizie: password rubate, qualcuno che si spaccia per un altro, una sessione già aperta che cambia mano, un servizio sommerso di richieste finché non risponde più a nessuno.` },
      { type: "scene", id: "linea", fig: "8.1", title: "Da Bolzano a Genova, passando da Trudy", intro: "Scegli che cosa fa Trudy e dove si è messa, poi confronta i tre fogli.", caption: "La strada del messaggio è inventata. Le tre posizioni no: sono i posti in cui succede davvero." },
      { type: "text", title: "Che cosa vuol dire «sicuro»", body: `Detto così, «sicuro» è vago. Il libro lo divide in quattro proprietà, e ognuna risponde a una domanda diversa.

| Proprietà | La domanda | Dove |
| **Riservatezza** (*confidentiality*) | Lo capisce solo Bob? | 8.2 |
| **Integrità** (*message integrity*) | È arrivato com'è partito, ed è di Alice? | 8.3 |
| **Autenticazione** (*end-point authentication*) | Dall'altra parte c'è davvero lei, adesso? | 8.4 |
| **Sicurezza operativa** (*operational security*) | La rete dell'azienda regge chi bussa da fuori? | 8.9 |

Le prime tre si ottengono con la **crittografia**, che quindi serve a molto più che a nascondere. La quarta è un altro mestiere, quello dei firewall. L'hai lasciata fuori, e della 8.4 qui trovi solo l'idea che serve dopo.` },
      { type: "text", title: "Come procede il capitolo", body: `• **8.2** nascondere: dai cifrari di Giulio Cesare ad AES, poi la chiave pubblica;
• **8.3** accorgersi di ogni modifica, e sapere chi ha scritto: impronte, firme, certificati;
• **8.6** mettere insieme tutti i pezzi in TLS, il protocollo sotto a \`https\`.

Ogni pezzo nasce per rimediare a un difetto di quello prima. Se ti chiedi perché una cosa sia così complicata, di solito la risposta è nella pagina precedente.` },
      { type: "check", id: "c-linea", q: "Un sito pubblica solo gli orari dei treni, in `http` semplice. Non c'è niente di segreto. Che cosa rischia chi lo apre dalla Wi-Fi di un bar?", answer: 2, options: [
        ["Niente: sono informazioni pubbliche", "Vero per la riservatezza, che però è una proprietà su quattro."],
        ["Che qualcuno legga gli orari insieme a lui", "Può succedere, ma non fa danni. Il guaio è un altro, e non riguarda chi legge."],
        ["Di leggere una pagina diversa da quella spedita", "Manca l'integrità. Qualcuno può cambiare un orario, o aggiungere uno script che chiede una password. Per questo `https` serve anche ai siti senza segreti."]] },
      { type: "today", body: `Nel 2020 un sito in \`http\` si apriva senza storie. Google [ha annunciato](${HTTPS}) che da Chrome 154, atteso per ottobre 2026, il browser chiede il permesso prima di aprire un sito pubblico senza HTTPS.` },
    ],
    recap: ["Chi sta sul percorso può ascoltare, modificare, inserire e cancellare. La rete da sola non se ne accorge.", "Sicuro vuol dire quattro cose diverse: riservatezza, integrità, autenticazione, sicurezza operativa.", "Le prime tre si costruiscono con la crittografia."],
    words: [["Intercettare (eavesdropping)", "Ascoltare e registrare il traffico di altri, senza toccarlo."], ["Riservatezza", "Solo chi manda e chi riceve capisce il messaggio."], ["Integrità", "Il messaggio è arrivato com'è partito, e viene da chi dice."], ["Autenticazione", "La prova che dall'altra parte c'è davvero chi dice di essere."], ["Sicurezza operativa", "Proteggere la rete di un'organizzazione da chi attacca da fuori: firewall e simili."]],
  },
  {
    id: "8.2", n: "8.2", part: P1, title: "Una macchina che conoscono tutti, una chiave che non ha nessuno", subtitle: "Le parole che servono per il resto del capitolo", pages: "1–3",
    open: `Partiamo dalla riservatezza. Alice scrive a Bob, e solo Bob deve capire. L'idea ha almeno duemila anni: trasformare il testo in modo che chi lo intercetta veda scarabocchi, e chi lo riceve possa tornare indietro. Ma i metodi usati su Internet sono pubblici, con tanto di documentazione. Se li conosce anche Trudy, **perché lei non può tornare indietro?**`,
    blocks: [
      { type: "text", ref: "8.2", title: "Cinque parole", body: `Il messaggio come l'ha scritto Alice si chiama **testo in chiaro** (*plaintext*, o *cleartext*). Una macchina, l'**algoritmo di cifratura**, lo trasforma in **testo cifrato** (*ciphertext*), che per chiunque altro è rumore. Dall'altra parte l'**algoritmo di decifratura** rifà la strada al contrario.

Manca la quinta parola, ed è quella che conta.` },
      { type: "text", title: "Il segreto non è la macchina", body: `Sembra naturale tenere segreto il metodo. Nei sistemi moderni si fa l'opposto: l'algoritmo è pubblicato, è uno standard, e lo può studiare anche Trudy. Quello che lei non ha è la **chiave**, una sequenza di numeri o caratteri che entra nella macchina insieme al testo.

Con la stessa macchina e un'altra chiave esce un altro risultato. Il libro scrive \`K_A(m)\` per dire «il messaggio m, cifrato con la chiave di Alice». Bob lo rimette in chiaro con la sua: \`K_B(K_A(m)) = m\`.` },
      { type: "scene", id: "macchina", fig: "8.2", title: "Dal foglio di Alice al foglio di Bob", intro: "Guarda che cosa vede Trudy. Poi dai a Bob una chiave diversa.", caption: "I byte sono veri: è AES con una chiave da 128 bit, calcolato nella pagina. Lo conoscerai fra qualche lezione." },
      { type: "text", title: "Due famiglie di chiavi", body: `Le chiavi di Alice e di Bob possono stare in due rapporti, e da qui il capitolo si divide.

• **A chiave simmetrica** (*symmetric key systems*): sono **identiche**, e segrete. È il caso della figura, e delle prossime pagine.
• **A chiave pubblica** (*public key systems*): sono una coppia. Una la conosce il mondo intero, Trudy compresa. L'altra la conosce **uno solo** dei due. Sembra impossibile, e ci arriviamo con calma nella 8.2.2.` },
      { type: "check", id: "c-macchina", q: "Il codice con cui la tua app cifra i dati finisce per errore in un repository pubblico. Le chiavi no: stavano in un gestore di segreti. Che cosa devi fare?", answer: 1, options: [
        ["Cambiare algoritmo: ormai lo conoscono", "Se bastava leggere il codice per aprire i dati, non erano protetti neanche prima."],
        ["Per i dati cifrati, niente", "Un buon algoritmo resta sicuro anche se tutti lo conoscono: il segreto è la chiave. Rileggi il codice per altri motivi, magari."],
        ["Cifrare di nuovo tutto con chiavi nuove", "Servirebbe se fossero uscite le chiavi. Qui non sono uscite."]] },
      { type: "work", body: "Due conseguenze pratiche. Non inventare mai un tuo modo di cifrare: usa quello della piattaforma, `crypto.subtle` nel browser, `node:crypto` sul server. E tratta le chiavi per quello che sono, l'unica cosa segreta: fuori dal repository, in un gestore di segreti, e facili da cambiare." },
    ],
    recap: ["Testo in chiaro, algoritmo, chiave, testo cifrato: la macchina la conoscono tutti, la chiave no.", "Cambiare un solo bit della chiave stravolge il risultato.", "Chiave simmetrica: la stessa per tutti e due. Chiave pubblica: una coppia, una nota a tutti e una a uno solo."],
    words: [["Testo in chiaro (plaintext, cleartext)", "Il messaggio leggibile, prima della cifratura."], ["Testo cifrato (ciphertext)", "Il messaggio trasformato, illeggibile senza la chiave."], ["Algoritmo di cifratura", "Il metodo, pubblico, che trasforma l'uno nell'altro."], ["Chiave", "Il numero segreto che entra nell'algoritmo insieme al testo."], ["Chiave simmetrica", "Una chiave sola, uguale per chi cifra e chi decifra."]],
  },
];
