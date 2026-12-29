// 8.3.3, i certificati, e l'idea della 8.4: di chi è una chiave, e se dall'altra parte c'è qualcuno adesso
import { useMemo, useState } from "react";
import { C, Hint, Inline, Slider, Stats, Story, Toggle, clamp, ease, lerp, num } from "base";
import { Cable, Glow, House, Label, Laptop, Letter, Scene, Shadow, along } from "kit";
import { aes, aesKey, bytes, hex, keyOf, modPow, rsaKeys, rsaOpen, sha256, unhex } from "./crypto.js";
import { RAW } from "./data.js";
import { Bubble, Check, CipherBox, Cross, Defs8, INK, KeyArt, Person, Pizza, Seal, Sheet, Shop, Tap, Who, mono } from "./draw.jsx";

const Lamp = ({ x, y, ok, r = 10 }) => (ok ? <Check x={x} y={y} r={r} /> : <Cross x={x} y={y} r={r - 1} />);

// ---- lo scherzo della pizza ------------------------------------------------------------------------------------------------
const KB = rsaKeys(47, 71, 17), KT = rsaKeys(53, 61, 17), ORDER = 1205;
const good = (sig, k) => modPow(sig % k.n, k.e, k.n) === ORDER;
export const prank = { sig: modPow(ORDER, KT.d, KT.n), withSent: () => good(prank.sig, KT), withCert: () => good(prank.sig, KB) };
const Scooter = ({ x, y, w = 74 }) => <g><Shadow x={x} y={y} w={w * 1.1} /><circle cx={x - w * 0.32} cy={y - w * 0.12} r={w * 0.12} fill="#11161d" stroke="#8b98a8" strokeWidth={2} /><circle cx={x + w * 0.34} cy={y - w * 0.12} r={w * 0.12} fill="#11161d" stroke="#8b98a8" strokeWidth={2} /><path d={`M${x - w * 0.42} ${y - w * 0.3}h${w * 0.34}q${w * 0.06} ${w * 0.16} ${w * 0.2} ${w * 0.14}h${w * 0.08}l${-w * 0.02} ${-w * 0.42}h${w * 0.09}l${w * 0.12} ${w * 0.5}h${-w * 0.16}q${-w * 0.08} ${-w * 0.06} ${-w * 0.16} 0h${-w * 0.24}q${-w * 0.14} ${-w * 0.12} ${-w * 0.25} 0z`} fill="#c8372d" stroke="#4a120e" strokeWidth={1} /><path d={`M${x + w * 0.2} ${y - w * 0.62}h${w * 0.16}`} stroke="#11161d" strokeWidth={3} strokeLinecap="round" /><Person x={x - w * 0.06} y={y - w * 0.16} h={w * 0.72} shirt="#f6f8fa" hair="#c8372d" armR={70} pants="#2b3440" /><rect x={x - w * 0.56} y={y - w * 0.58} width={w * 0.32} height={w * 0.26} rx={3} fill="#b3261e" stroke="#4a120e" /><Pizza x={x - w * 0.4} y={y - w * 0.45} r={w * 0.09} /></g>;
const JOKE = {
  no: [
    "Alice ha una pizzeria che accetta ordini via Internet. Per evitare scherzi vuole che siano **firmati**. In fondo alla strada abita Bob.",
    "Trudy scrive: «Una pizza con le acciughe, in fondo alla strada. **Bob**».",
    "Firma l'ordine con la **sua** chiave privata, e allega la **sua** chiave pubblica, con un biglietto: «questa è la chiave di Bob».",
    "Alice prende la chiave allegata e controlla la firma. **Torna tutto**: chi ha scritto l'ordine ha davvero la chiave privata che corrisponde.",
    "Il fattorino parte. La matematica non ha sbagliato niente: nessuno ha controllato **di chi fosse** quella chiave.",
    "Bob apre la porta. Le acciughe nemmeno gli piacciono.",
  ],
  si: [
    "Stessa pizzeria, regola nuova: insieme all'ordine ci vuole il **certificato** di chi scrive.",
    "Trudy scrive lo stesso ordine, a nome di **Bob**.",
    "Lo firma con la sua chiave privata, e allega il certificato di Bob. Lo può avere chiunque: è pubblico. Ma dentro c'è la chiave **di Bob**.",
    "Alice controlla la firma con la chiave del certificato, e **non torna**. A Trudy ne servirebbe uno con il nome di Bob e la chiave sua, firmato da un'autorità. Quello non lo sa fare.",
    "Il fattorino resta in pizzeria.",
    "Bob passa una serata tranquilla.",
  ],
};
function Prank() {
  const [cert, setCert] = useState("no"), yes = cert === "si", ok = yes ? prank.withCert() : prank.withSent();
  return (
    <>
      <Toggle label="Che cosa chiede Alice insieme all'ordine" value={cert} options={[["no", "La chiave pubblica"], ["si", "Un certificato"]]} onChange={setCert} />
      <Story key={cert} frames={JOKE[cert]} ms={1500}>
        {(t, i) => (
          <Scene h={(w) => (w < 620 ? 574 : 382)} label="Trudy ordina una pizza a nome di Bob">
            {(w) => {
              const p = w < 620, f = (k) => clamp(t - k), T = p ? [44, 124] : [48, 336], lap = p ? [128, 124] : [142, 336], shop = p ? [w / 2 + 6, 404] : [w * 0.5, 336], home = p ? [w - 70, 534] : [w - 98, 336], bob = p ? [w - 148, 534] : [w - 196, 336], desk = p ? [w / 2 - 16, 178] : [w * 0.5, 112], from = [lap[0], lap[1] - 60], go = ease(f(1)), pack = along([from, desk], go), ride = ease(f(3)), sx = p ? lerp(74, 190, ride) : lerp(w * 0.5 - 148, w - 262, ride), sy = p ? 534 : 336, shown = t >= 2;
              const parcel = (x, y) => <g><Sheet x={x - (p ? 0 : 74)} y={y} w={p ? 220 : 236} h={78} head="Ordine" color={INK.trudy} lines={["una con le acciughe", "in fondo alla via. Bob"]} />{t > 1.4 && <Seal x={x + (p ? 92 : 26)} y={y + 20} r={13} color={INK.trudy} letter="T" />}</g>;
              return (
                <>
                  <path d={p ? `M0 534H${w}` : `M0 336H${w}`} stroke="#2b343f" strokeWidth={3} />{p && <path d={`M0 124H${w * 0.56}M${w * 0.2} 404H${w}`} stroke="#2b343f" strokeWidth={3} />}
                  <Shop x={shop[0]} y={shop[1]} w={p ? 140 : 160} sign="Pizzeria Alice" goods="pizza" color="#b3261e" /><Who id="alice" x={shop[0] + (p ? 92 : 104)} y={shop[1]} h={p ? 66 : 82} name={p ? undefined : ""} />
                  <House x={home[0]} y={home[1]} w={p ? 100 : 130} />{t >= 4.6 && !yes && <><Who id="bob" x={bob[0]} y={bob[1]} h={p ? 62 : 78} name={p ? undefined : ""} armL={60} armR={60} /><Bubble x={bob[0]} y={bob[1] - (p ? 66 : 82)} lines="???" side={-1} /></>}{(t < 4.6 || yes) && t > 4.6 && <Who id="bob" x={bob[0]} y={bob[1]} h={p ? 62 : 78} name={p ? undefined : ""} />}
                  <Who id="trudy" x={T[0]} y={T[1]} h={p ? 78 : 88} name={p ? undefined : ""} /><Laptop x={lap[0]} y={lap[1]} w={p ? 88 : 106} color={C.bad}>{(a, b) => <><rect width={a} height={b} fill="#f6f8fa" />{t > 0.2 && [0, 1, 2].map((k) => <rect key={k} x={a * 0.12} y={b * (0.2 + k * 0.22)} width={a * [0.7, 0.55, 0.3][k] * clamp(f(0) * 3 - k)} height={3} fill="#1b2430" />)}</>}</Laptop>
                  {t > 1 && parcel(pack[0], pack[1])}
                  {shown && (yes ? <g><Sheet x={p ? desk[0] + 0 : desk[0] + 156} y={p ? 250 : desk[1]} w={p ? 220 : 170} h={p ? 52 : 78} kind="parch" head="Certificato" lines={p ? [] : ["nome: Bob"]} /><KeyArt x={p ? desk[0] + 34 : desk[0] + 126} y={p ? 252 : desk[1] + 26} w={52} kind="pub" color={INK.bob} seed={2} /><Seal x={p ? desk[0] + 88 : desk[0] + 220} y={p ? 254 : desk[1] + 18} r={13} color={INK.ca} letter="CA" /></g> : <g><Sheet x={p ? desk[0] : desk[0] + 150} y={p ? 250 : desk[1]} w={p ? 220 : 160} h={p ? 52 : 78} head={p ? "«chiave di Bob»" : "«chiave di Bob»"} color={INK.trudy} lines={[]} /><KeyArt x={p ? desk[0] + 66 : desk[0] + 150} y={p ? 254 : desk[1] + 14} w={p ? 50 : 64} kind="pub" color={INK.trudy} seed={7} /></g>)}
                  {t >= 2.7 && <g opacity={clamp((t - 2.7) * 4)}><rect x={p ? w - 60 : desk[0] - 14} y={p ? 154 : 26} width={p ? 48 : 214} height={p ? 48 : 34} rx={8} fill="#0f151d" stroke={ok ? C.ok : C.bad} strokeWidth={2} /><Lamp x={p ? w - 36 : desk[0] + 8} y={p ? 178 : 43} ok={ok} r={p ? 11 : 9} />{!p && <text x={desk[0] + 28} y={48} fontSize={14} fontWeight={700} fill={ok ? "#86efac" : "#fca5a5"}>{ok ? "la firma torna" : "la firma non torna"}</text>}</g>}
                  {!yes ? t >= 3 && t < 4.95 && <Scooter x={sx} y={sy} w={p ? 62 : 78} /> : t >= 3 && <Scooter x={p ? 74 : w * 0.5 - 148} y={sy} w={p ? 62 : 78} />}
                  {t >= 4.6 && !yes && <Pizza x={bob[0] - (p ? 26 : 34)} y={bob[1] - (p ? 30 : 38)} r={p ? 11 : 15} />}
                </>
              );
            }}
          </Scene>
        )}
      </Story>
    </>
  );
}

// ---- l'autorità che certifica --------------------------------------------------------------------------------------------------------
const OFFICE = {
  seria: [
    "Bob vuole che la sua chiave pubblica valga qualcosa anche per chi non lo conosce. Va da una **Certification Authority**.",
    "L'autorità **controlla chi è**. Come lo fa non è scritto da nessuna parte: bisogna fidarsi che lo faccia bene.",
    "Poi scrive un documento con due cose dentro, **un nome e una chiave**, e lo firma con la propria chiave privata.",
    "È il **certificato**. Chi conosce la chiave pubblica dell'autorità controlla la firma, e sa che quella chiave è di Bob.",
  ],
  notte: [
    "Questa autorità si chiama «Vola di Notte». Allo sportello c'è Trudy.",
    "«Buonasera, sono Bob.» «Piacere.» **Il controllo è finito qui.**",
    "L'autorità scrive il nome di Bob accanto alla chiave **di Trudy**, e firma.",
    "Il certificato è perfetto, la firma torna. Ed è **falso**. Vale quanto l'autorità che l'ha emesso.",
  ],
};
function Office() {
  const [who, setWho] = useState("seria"), night = who === "notte", me = night ? "trudy" : "bob";
  return (
    <>
      <Toggle label="A quale sportello" value={who} options={[["seria", "Un'autorità seria"], ["notte", "«Vola di Notte»"]]} onChange={setWho} />
      <Story key={who} frames={OFFICE[who]} ms={1400}>
        {(t) => (
          <Scene h={(w) => (w < 620 ? 470 : 316)} floor={undefined} label="Un'autorità lega un nome a una chiave pubblica, e firma">
            {(w) => {
              const p = w < 620, f = (k) => clamp(t - k), F = 268, cx = p ? w * 0.6 : w * 0.36, x0 = p ? 40 : 70, kx = lerp(x0 + 40, cx - (p ? 58 : 74), ease(f(0))), D = p ? [w / 2, 386] : [w * 0.76, 146];
              return (
                <>
                  <rect x={cx - (p ? 104 : 130)} y={24} width={p ? 208 : 260} height={F - 24} rx={4} fill={night ? "#141a24" : "#222c39"} stroke="#3a4552" /><rect x={cx - (p ? 104 : 130)} y={24} width={p ? 208 : 260} height={36} fill={night ? "#3b1d52" : "#8a6a1f"} /><text x={cx} y={47} textAnchor="middle" fontSize={15} fontWeight={700} fill="#fff">{night ? "Vola di Notte CA" : "Certification Authority"}</text>{night && <Glow x={cx} y={42} r={90} color={C.server} opacity={0.35} />}
                  {!night && <>{[0, 1, 2].map((k) => <rect key={k} x={cx + (p ? 56 : 52) + k * (p ? 14 : 16)} y={92} width={12} height={74} rx={1} fill={["#7c3b36", "#2f5f95", "#3f6b4a"][k]} stroke="#0b0f16" />)}<path d={`M${cx + (p ? 52 : 48)} 168h${p ? 48 : 60}`} stroke="#744a22" strokeWidth={5} /></>}
                  <Person x={cx + (p ? 18 : -8)} y={F - 22} h={p ? 104 : 118} shirt={night ? "#4b3a63" : "#2b3a4c"} hair={night ? "#1b1410" : "#9aa4b0"} skin="#e0ac86" armR={t > 1 && t < 3 ? 60 : 30} />
                  <rect x={cx - (p ? 104 : 130)} y={F - 68} width={p ? 208 : 260} height={68} fill="url(#t-wood)" stroke="#4a2f17" /><rect x={cx - (p ? 108 : 136)} y={F - 74} width={p ? 216 : 272} height={9} rx={2} fill="#c08a52" stroke="#4a2f17" />
                  <path d={`M0 ${F}H${p ? w : w * 0.55}`} stroke="#2b343f" strokeWidth={3} />
                  <Who id={me} x={x0} y={F} h={p ? 92 : 104} name="" armR={64} />
                  <KeyArt x={kx} y={t < 1 ? lerp(F - 70, F - 84, f(0)) : F - 84} w={p ? 44 : 54} kind="pub" color={INK[me]} seed={night ? 7 : 2} />
                  {t > 0.6 && <Bubble x={x0 + 8} y={F - (p ? 96 : 110)} lines={night ? "sono Bob" : ["sono Bob,", "ecco i documenti"]} side={1} gap={p ? 0 : 6} />}
                  {t >= 0.98 && t < 2 && <Lamp x={cx + (p ? 72 : 76)} y={F - (p ? 86 : 92)} ok={!night} r={p ? 10 : 11} />}{night && t >= 1 && t < 2 && <Label x={cx + (p ? 50 : 76)} y={F - (p ? 144 : 112)} color="#fca5a5">nessun controllo</Label>}
                  {t > 1 && <g opacity={clamp((t - 1) * 2)}><Sheet x={D[0]} y={D[1]} w={p ? 280 : 300} h={p ? 150 : 176} kind="parch" head="Certificato" lines={["", "nome:   Bob", "chiave:"]} /><KeyArt x={D[0] - (p ? 20 : 20)} y={D[1] + (p ? 12 : -4)} w={78} kind="pub" color={INK[me]} seed={night ? 7 : 2} />{t > 1.5 && <><path d={`M${D[0] - (p ? 128 : 138)} ${D[1] + (p ? 34 : 30)}h${p ? 256 : 276}`} stroke="#c9b98a" /><text x={D[0] - (p ? 128 : 138)} y={D[1] + (p ? 58 : 56)} fontSize={14} fontWeight={600} fill="#3a2f12">{night ? "firmato: Vola di Notte" : "firmato: l'autorità"}</text><Seal x={D[0] + (p ? 106 : 114)} y={D[1] + (p ? 44 : 40)} r={20 * clamp((t - 1.5) * 3)} color={night ? "#a78bfa" : INK.ca} letter="CA" ribbon /></>}</g>}
                  {t > 1 && t < 2 && <KeyArt x={cx + (p ? 52 : 70)} y={F - 100} w={54} kind="priv" color={night ? "#a78bfa" : INK.ca} seed={5} rot={-20} />}
                  {t >= 2.6 && !p && <Label x={D[0]} y={D[1] + 116} bold color={night ? "#fca5a5" : "#86efac"}>{night ? "la firma torna, il contenuto è falso" : "la firma torna: quella chiave è di Bob"}</Label>}
                </>
              );
            }}
          </Scene>
        )}
      </Story>
    </>
  );
}

// ---- un certificato vero, controllato come fa il browser ------------------------------------------------------------------------------
const SITE = "profumeria-alice.example", AT = { name: [150, 499], end: 124, key: 207 }, pub = (h) => keyOf(h), TODAY = ["15 nov 2026", "15 dic 2026", "15 gen 2027", "15 feb 2027", "15 mar 2027", "15 apr 2027", "15 mag 2027", "15 giu 2027", "15 lug 2027", "15 ago 2027"], DAY = (i) => Date.UTC(2026, 10 + i, 15);
const put = (b, at, x) => { const c = [...b]; x.forEach((v, i) => (c[at + i] = v)); return c; };
export function cert(kind) {
  const c = RAW.certs[kind === "ca" ? "finto" : "sito"]; let tbs = unhex(c.tbs);
  const f = { version: "3", serial: c.serial.replace(/^(.)(?=(..)*$)(?!$)/, (x) => (c.serial.length % 2 ? `0${x}` : x)), alg: "SHA-256 con RSA", issuer: kind === "ca" ? "Vola di Notte CA" : "Esempio TLS 2026", to: Date.UTC(2027, 5, 18, 23, 59, 59), from: Date.UTC(2026, 11, 1), subject: SITE, key: RAW.keys[kind === "ca" ? "trudy" : "sito"].n };
  if (kind === "nome") { AT.name.forEach((p) => (tbs = put(tbs, p, bytes("banca-di-bob-web.example")))); f.subject = "banca-di-bob-web.example"; }
  if (kind === "scadenza") { tbs = put(tbs, AT.end, bytes("37")); f.to = Date.UTC(2037, 5, 18, 23, 59, 59); }
  if (kind === "chiave") { tbs = put(tbs, AT.key, unhex(RAW.keys.trudy.n)); f.key = RAW.keys.trudy.n; }
  const open = rsaOpen(unhex(c.sig), pub(RAW.pub[kind === "ca" ? "finta" : "intermedio"]));
  return { ...f, sig: c.sig, ok: !!open && hex(open) === hex(sha256(tbs)), trusted: kind !== "ca", size: c.der };
}
const kept = {}, load = (k) => (kept[k] ||= cert(k));
export const judge = (c, site, day) => ({ sig: c.ok, name: c.subject === site, date: day >= c.from && day <= c.to, ca: c.trusted });
const when = (t) => new Date(t).toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
function X509() {
  const [kind, setKind] = useState("niente"), [site, setSite] = useState(SITE), [i, setI] = useState(1), c = load(kind), v = judge(c, site, DAY(i)), all = Object.values(v).every(Boolean);
  const rows = [["Versione", c.version], ["Numero di serie", c.serial.match(/..?/g).slice(0, 6).join(":") + "…"], ["Firma", c.alg], ["Emesso da", c.issuer, kind === "ca"], ["Validità", `${when(c.from)} – ${when(c.to)}`, kind === "scadenza"], ["Soggetto", c.subject, kind === "nome"], ["Chiave pubblica", `RSA 2048, ${c.key.slice(0, 8)}…`, kind === "chiave"]];
  const tests = [["sig", "La firma dell'autorità torna"], ["name", "Il nome è quello del sito aperto"], ["date", "Non è scaduto, e vale già"], ["ca", "L'autorità è fra quelle fidate"]];
  return (
    <>
      <Toggle label="Che cosa cambia Trudy nel certificato" value={kind} options={[["niente", "Niente"], ["nome", "Il nome"], ["chiave", "La chiave"], ["scadenza", "La scadenza"], ["ca", "Lo rifà da capo", "con un'altra autorità"]]} onChange={setKind} />
      <Toggle label="Il sito che hai aperto" value={site} options={[[SITE, SITE], ["banca-di-bob-web.example", "banca-di-bob-web.example"]]} onChange={setSite} />
      <Slider label="Oggi è il" value={i} show={TODAY[i]} min={0} max={TODAY.length - 1} onChange={setI} />
      <Scene h={(w) => (w < 620 ? 566 : 330)} label={all ? "Il browser accetta il certificato" : "Il browser rifiuta il certificato"}>
        {(w) => {
          const p = w < 620, cw = p ? w - 12 : w * 0.57, x = 6, y = 8, h = 300, rx = p ? 14 : w * 0.62, ry = p ? 338 : 78;
          return (
            <>
              <rect x={x + 3} y={y + 4} width={cw} height={h} rx={4} fill="#000" opacity={0.35} /><rect x={x} y={y} width={cw} height={h} rx={4} fill="url(#q-parch)" stroke="#8a7a4a" /><rect x={x + 6} y={y + 6} width={cw - 12} height={h - 12} rx={3} fill="none" stroke="#c9b98a" strokeWidth={1.4} /><rect x={x + 9} y={y + 9} width={cw - 18} height={h - 18} rx={2} fill="none" stroke="#c9b98a" strokeWidth={0.6} strokeDasharray="3 2" />
              <text x={x + 20} y={y + 32} fontSize={16} fontWeight={700} fill="#3a2f12">Certificato X.509</text>
              {rows.map(([k, val, bad], q) => <g key={k}>{bad && <rect x={x + 14} y={y + 42 + q * 31} width={cw - 28} height={29} rx={3} fill="#f3a6a6" />}<text x={x + 20} y={y + 61 + q * 31} fontSize={13} fill="#6b5a2a">{k}</text><text x={x + (p ? 122 : 146)} y={y + 61 + q * 31} fontSize={13} fontWeight={600} fill="#1b2430" style={mono}>{p && val.length > 24 ? `${val.slice(0, 23)}…` : val}</text></g>)}
              <text x={x + 20} y={y + 284} fontSize={13} fill="#6b5a2a">{`firma dell'autorità: ${c.sig.slice(0, 8)}…`}</text><Seal x={x + cw - 34} y={y + 262} r={18} color={kind === "ca" ? "#a78bfa" : INK.ca} letter="CA" broken={!c.ok} />
              <g><rect x={p ? 6 : rx - 6} y={p ? ry - 16 : 8} width={p ? w - 12 : w - rx} height={p ? 34 : 38} rx={8} fill="#1a222c" stroke="#3a4552" /><text x={rx + 10} y={p ? ry + 6 : 32} fontSize={13} fill="#c9d1d9" style={mono}>{p ? `https://${site}` : site}</text></g>
              {tests.map(([k, text], q) => { const Y = (p ? 384 : ry + 4) + q * 38; return <g key={k}><circle cx={rx + 8} cy={Y} r={14} fill="#0f151d" stroke={v[k] ? C.ok : C.bad} strokeWidth={2} /><Lamp x={rx + 8} y={Y} ok={v[k]} r={7} /><text x={rx + 32} y={Y + 5} fontSize={14} fill={v[k] ? "#c9d1d9" : "#fca5a5"} fontWeight={v[k] ? 400 : 700}>{text}</text></g>; })}
              <g><rect x={p ? 6 : rx - 6} y={p ? 524 : 250} width={p ? w - 12 : w - rx} height={38} rx={8} fill={all ? "#0f3d2a" : "#4a1518"} stroke={all ? C.ok : C.bad} /><text x={p ? w / 2 : rx - 6 + (w - rx) / 2} y={p ? 548 : 274} textAnchor="middle" fontSize={14} fontWeight={700} fill={all ? "#86efac" : "#fca5a5"}>{all ? "si va avanti" : "«La connessione non è privata»"}</text></g>
            </>
          );
        }}
      </Scene>
      <p className="now"><Inline text={all ? "Quattro controlli su quattro. Da qui il browser prende **la chiave pubblica**, ed è tutto quello che gli serviva." : kind === "ca" ? "La firma è valida, ma di un'autorità che il tuo computer **non ha mai sentito nominare**. Chiunque può fondarne una." : kind !== "niente" && !v.sig ? "Trudy ha cambiato una riga, e l'impronta non è più quella che l'autorità aveva firmato. Le basta **un byte** per rovinare tutto." : !v.date ? (DAY(i) < c.from ? "Il certificato è autentico, ma **non vale ancora**." : "Il certificato è autentico, ma **è scaduto**. È il guasto più comune, ed è quasi sempre un rinnovo dimenticato.") : "Il certificato è autentico, ma è **di un altro sito**."} /></p>
    </>
  );
}

// ---- la catena: radice, intermedio, sito ------------------------------------------------------------------------------------------------
export const link = (child, parent) => { const o = rsaOpen(unhex(RAW.certs[child].sig), pub(RAW.pub[parent])); return !!o && hex(o) === hex(sha256(unhex(RAW.certs[child].tbs))); };
function ChainOf() {
  const [full, setFull] = useState(true), cards = [["Esempio Radice R1", "è già nel tuo computer", "si firma da sola", true], ["Esempio TLS 2026", "lo manda il sito", "firmato dalla radice", full], [SITE, "lo manda il sito", "firmato dall'intermedio", true]];
  return (
    <>
      <Toggle label="Che cosa manda il server" value={full} options={[[true, "Il suo certificato e quello intermedio"], [false, "Solo il suo", "un errore comune"]]} onChange={setFull} />
      <Scene h={(w) => (w < 620 ? 400 : 214)} label={full ? "La catena arriva fino a una radice fidata" : "Manca un anello: la catena non si chiude"}>
        {(w) => {
          const p = w < 620, cw = p ? Math.min(290, w - 20) : Math.min(262, (w - 80) / 3), at = (i) => (p ? [w / 2, 54 + i * 134] : [cw / 2 + 6 + i * ((w - cw - 12) / 2), 104]);
          return (
            <>
              {[0, 1].map((i) => { const [a, b] = at(i), [c, d] = at(i + 1), ok = full; return <g key={i}><path d={p ? `M${a} ${b + 48}V${d - 50}` : `M${a + cw / 2 + 4} ${b}H${c - cw / 2 - 12}`} stroke={ok ? C.ok : "#59636f"} strokeWidth={3} strokeDasharray={ok ? undefined : "4 6"} /><path d={p ? `M${a} ${d - 44}l-6 -10h12z` : `M${c - cw / 2 - 5} ${b}l-10 -6v12z`} fill={ok ? C.ok : "#59636f"} /></g>; })}
              {cards.map(([name, from, by, here], i) => { const [x, y] = at(i); return here ? <g key={i}><Sheet x={x} y={y} w={cw} h={88} kind="parch" color={i ? "#8a7a4a" : INK.ca} lines={[name]} foot={<><text x={x - cw / 2 + 10} y={y + 10} fontSize={13} fill="#6b5a2a">{by}</text><text x={x - cw / 2 + 10} y={y + 30} fontSize={13} fill="#6b5a2a">{from}</text></>} /><Seal x={x + cw / 2 - 24} y={y + 24} r={15} color={INK.ca} letter={["R", "R", "I"][i]} /></g> : <g key={i}><rect x={x - cw / 2} y={y - 44} width={cw} height={88} rx={4} fill="none" stroke={C.bad} strokeDasharray="6 5" strokeWidth={2} /><Label x={x} y={y + 5} color="#fca5a5" bold>qui manca un anello</Label></g>; })}
            </>
          );
        }}
      </Scene>
      <p className="now"><Inline text={full ? "Ogni firma si controlla con la chiave scritta nel certificato precedente. L'ultima, quella della **radice**, non si controlla: è già nell'elenco del sistema operativo o del browser." : "Il browser non sa collegare il sito a una radice che conosce. A volte se la cava, scaricando da solo l'anello che manca, e tu non te ne accorgi. `curl`, Node e le app **si fermano**."} /></p>
    </>
  );
}

// ---- quante volte si rinnova --------------------------------------------------------------------------------------------------------------------
export const LIVES = [[398, "fino a marzo 2026"], [200, "da marzo 2026"], [100, "da marzo 2027"], [47, "da marzo 2029"]];
export const renewals = (days) => Math.ceil(365 / days);
const Renew = () => (
  <Scene h={(w) => (w < 620 ? 278 : 226)} label="La durata massima dei certificati web scende da 398 a 47 giorni">
    {(w) => LIVES.map(([d, from], i) => { const p = w < 620, y = p ? 30 + i * 64 : 26 + i * 50, x0 = p ? 6 : 210, L = w - x0 - 8, n = renewals(d), now = i === 1; return <g key={d}><Label x={6} y={p ? y - 8 : y + 14} anchor="start" bold={now} color={now ? "#fcd34d" : "#c9d1d9"}>{`${d} giorni, ${from}`}</Label>{Array.from({ length: n }, (_, k) => { const a = x0 + (k * d * L) / 365, b = Math.min(x0 + L, a + (d * L) / 365); return <g key={k}><rect x={a + 1} y={y} width={Math.max(2, b - a - 3)} height={24} rx={4} fill={now ? "#f5c451" : "#59697b"} />{k > 0 && <path d={`M${a} ${y - 4}v32`} stroke="#fff" strokeWidth={2} />}</g>; })}</g>; })}
  </Scene>
);

// ---- 8.4: il registratore di Trudy ------------------------------------------------------------------------------------------------------------------
const SHARED = aesKey(unhex("5b21c77e0fa3984d16be70f2c5d8913a")), seal = (s) => hex(aes(SHARED, [...bytes(s), ...Array(16 - bytes(s).length).fill(0)])).slice(0, 8);
export const PASS = seal("mela-verde"), R1 = "80417", R2 = "53926", KR1 = seal(R1), KR2 = seal(R2);
const Tape = ({ x, y, w = 92, turn = 0, rec, play }) => { const h = w * 0.62; return <g><Shadow x={x} y={y} w={w * 1.1} /><rect x={x - w / 2} y={y - h} width={w} height={h} rx={5} fill="url(#k-steel)" stroke="#0b0f16" />{[-0.22, 0.22].map((f) => <g key={f} transform={`rotate(${turn} ${x + w * f} ${y - h * 0.6})`}><circle cx={x + w * f} cy={y - h * 0.6} r={w * 0.17} fill="#5b3a1e" stroke="#0b0f16" /><circle cx={x + w * f} cy={y - h * 0.6} r={w * 0.07} fill="#c3cbd5" />{[0, 120, 240].map((g) => <path key={g} d={`M${x + w * f} ${y - h * 0.6}v${-w * 0.15}`} transform={`rotate(${g} ${x + w * f} ${y - h * 0.6})`} stroke="#c3cbd5" strokeWidth={2} />)}</g>)}<circle cx={x - w * 0.3} cy={y - h * 0.14} r={4} fill={rec ? C.bad : "#3a1518"} /><path d={`M${x + w * 0.26} ${y - h * 0.2}l7 4l-7 4z`} fill={play ? C.ok : "#1f3d2c"} /></g>; };
const REPLAY = {
  pass: [
    "Per entrare, Alice manda a Bob il suo nome e la password. **Cifrata**, con una chiave che conoscono solo loro due.",
    `Sul cavo passa «sono Alice, ${PASS}». Trudy non può aprirlo. Però lo **registra**.`,
    "Bob decifra, la password è giusta, e Alice entra.",
    "Il giorno dopo Trudy **preme play**. Manda gli stessi identici byte.",
    "Bob decifra, la password è giusta. **Trudy è entrata**, senza sapere né la password né la chiave.",
  ],
  nonce: [
    "Alice dice soltanto: «**sono Alice**».",
    `Bob inventa un numero mai usato prima, **${R1}**, e glielo manda in chiaro. È il **nonce**.`,
    `Alice lo cifra con la chiave che hanno in comune e lo rimanda: **${KR1}**. Bob lo apre, ritrova ${R1}, e sa due cose: è lei, ed è lì **adesso**.`,
    `Il giorno dopo Trudy dice «sono Alice». Bob inventa un **altro** numero: ${R2}.`,
    `Trudy ha registrato solo la risposta di ieri, ${KR1}. Quella giusta sarebbe ${KR2}. **Porta chiusa.**`,
  ],
};
function Playback() {
  const [how, setHow] = useState("pass"), n = how === "nonce";
  return (
    <>
      <Toggle label="Come dimostra chi è" value={how} options={[["pass", "Password cifrata"], ["nonce", "Con un nonce"]]} onChange={setHow} />
      <Story key={how} frames={REPLAY[how]} ms={1500}>
        {(t, i) => (
          <Scene h={(w) => (w < 620 ? 420 : 330)} label={n ? "Ogni volta un numero diverso: la registrazione non serve" : "La registrazione apre la porta"}>
            {(w) => {
              const p = w < 620, y = p ? 150 : 150, ax = p ? 40 : 90, bx = w - ax, day2 = t > 2, f = clamp(t - i + 1), mx = w / 2, line = [[ax + 34, y - 30], [bx - 34, y - 30]], T = p ? [mx - 58, 356] : [mx - 80, 300], K = p ? [mx + 40, 356] : [mx + 36, 300];
              // chi parla a ogni passo: [da, a, testo]
              const talk = n ? [null, ["b", "a", `R = ${R1}`], ["a", "b", KR1], ["b", "t", `R = ${R2}`], ["t", "b", KR1]] : [null, ["a", "b", `Alice, ${PASS}`], null, ["t", "b", `Alice, ${PASS}`], null], now = talk[i], P = { a: line[0], b: line[1], t: [mx, y - 30] }, q = now && along([P[now[0]], P[now[1]]], ease(f)), open = n ? t >= 1.95 && t < 2.5 : (t >= 1.9 && t < 2.5) || t >= 3.9, shut = n && t >= 3.9;
              return (
                <>
                  <Cable points={line} w={6} color="#8b98a8" /><Tap x={mx} y={y - 30} /><path d={`M${mx} ${y - 20}V${p ? 290 : 236}`} stroke={C.bad} strokeWidth={2} opacity={0.8} />
                  {!day2 && <Who id="alice" x={ax - (p ? 6 : 20)} y={y} h={p ? 82 : 100} name="" />}{day2 && <g opacity={0.25}><Who id="alice" x={ax - (p ? 6 : 20)} y={y} h={p ? 82 : 100} name="" /></g>}
                  <Who id="bob" x={bx + (p ? 6 : 20)} y={y} h={p ? 82 : 100} name="" />
                  <Label x={ax} y={20} bold color={day2 ? "#fcd34d" : "#8b949e"}>{day2 ? "il giorno dopo" : "lunedì"}</Label>
                  <Who id="trudy" x={T[0]} y={T[1]} h={p ? 80 : 88} name="" armR={day2 ? 70 : 30} /><Tape x={K[0]} y={K[1]} w={p ? 88 : 100} turn={(day2 ? 1 : -1) * t * 200} rec={t > 0 && t <= 2} play={day2} />
                  {t >= 0.9 && <Label x={K[0]} y={K[1] + 20} color="#fca5a5">{n ? (t >= 1.95 ? `sul nastro: ${KR1}` : "") : `sul nastro: ${PASS}`}</Label>}
                  {n && t <= 1 && <Bubble x={ax + 6} y={y - (p ? 78 : 96)} lines="sono Alice" side={1} gap={6} />}{n && i === 3 && <Bubble x={T[0]} y={T[1] - (p ? 82 : 92)} lines="sono Alice" side={-1} gap={2} />}
                  {q && f < 1 && <Letter x={q[0]} y={q[1]} w={28} color={now[0] === "t" ? C.bad : now[0] === "b" ? C.client : C.server} />}
                  {now && <Sheet x={mx} y={p ? 62 : 56} w={p ? 176 : 210} h={48} kind={now[2].startsWith("R") ? "plain" : "cipher"} head={{ a: "Alice → Bob", b: day2 ? "Bob → «Alice»" : "Bob → Alice", t: "Trudy → Bob" }[now[0]]} lines={[now[2]]} size={14} />}
                  {(open || shut) && <g><rect x={(p ? w - 104 : w - 158)} y={y + 28} width={p ? 98 : 150} height={34} rx={8} fill="#0f151d" stroke={shut || (!n && t >= 3.9) ? C.bad : C.ok} strokeWidth={2} /><text x={(p ? w - 55 : w - 83)} y={y + 50} textAnchor="middle" fontSize={14} fontWeight={700} fill={shut || (!n && t >= 3.9) ? "#fca5a5" : "#86efac"}>{shut ? "non entra" : !n && t >= 3.9 ? "entra Trudy" : "entra Alice"}</text></g>}
                </>
              );
            }}
          </Scene>
        )}
      </Story>
    </>
  );
}

const P = "8.3 Integrità e firme", P4 = "8.4 Autenticazione", CAB = "https://www.digicert.com/faq/tls-ssl-certificate-validity", LE = "https://letsencrypt.org/2025/12/02/from-90-to-45.html";
export const scenes = { pizza: () => <><Defs8 /><Prank /></>, autorita: () => <><Defs8 /><Office /></>, certificato: () => <><Defs8 /><X509 /></>, anelli: () => <><Defs8 /><ChainOf /></>, scadenze: () => <><Defs8 /><Renew /></>, registratore: () => <><Defs8 /><Playback /></> };
export const checks = [
  { name: "pizza: la firma di Trudy torna con la chiave allegata, non con quella del certificato di Bob", got: () => [prank.withSent(), prank.withCert()], want: [true, false] },
  { name: "certificato vero: tutti i controlli passano il 15 dicembre 2026", got: () => judge(cert("niente"), SITE, DAY(1)), want: { sig: true, name: true, date: true, ca: true } },
  { name: "toccando nome, chiave o scadenza la firma non torna", got: () => ["nome", "chiave", "scadenza"].map((k) => cert(k).ok), want: [false, false, false] },
  { name: "rifatto da un'altra autorità: la firma torna, ma non è fidata", got: () => { const v = judge(cert("ca"), SITE, DAY(1)); return [v.sig, v.ca]; }, want: [true, false] },
  { name: "prima di dicembre e dopo giugno non vale", got: () => TODAY.map((_, i) => judge(cert("niente"), SITE, DAY(i)).date), want: [false, true, true, true, true, true, true, true, false, false] },
  { name: "dura 200 giorni al massimo, come vuole la regola di oggi", got: () => { const c = cert("niente"); return Math.ceil((c.to - c.from) / 864e5); }, want: 200 },
  { name: "la catena: radice, intermedio, sito", got: () => [link("radice", "radice"), link("intermedio", "radice"), link("sito", "intermedio"), link("sito", "radice")], want: [true, true, true, false] },
  { name: "rinnovi all'anno: 1, 2, 4, 8", got: () => LIVES.map((x) => renewals(x[0])), want: [1, 2, 4, 8] },
  { name: "nonce diversi, risposte diverse", got: () => KR1 !== KR2, want: true },
];
export const lessons = [
  {
    id: "8.3.3b", n: "8.3.3", part: P, title: "Di chi è questa chiave?", subtitle: "Lo scherzo della pizza, e le Certification Authority", pages: "23–25",
    open: `La firma digitale ha un punto cieco, lo stesso di Diffie-Hellman e di tutta la crittografia a chiave pubblica. Dimostra che chi ha scritto possiede **una certa chiave privata**. Ma chi ti ha detto che la chiave pubblica che hai in mano è di Bob? Il libro lo racconta con uno scherzo vecchio come il telefono: ordinare una pizza a nome di un altro.`,
    blocks: [
      { type: "text", ref: "8.3.3+1", title: "Una firma perfetta, un ordine falso", body: `Alice consegna pizze, e prende ordini via Internet. Bob le manda un messaggio in chiaro con la pizza che vuole e il suo indirizzo, più una firma. Per controllarla Alice deve avere la chiave pubblica di Bob, e se la procura dove capita: da un server che le raccoglie, o dal messaggio stesso.` },
      { type: "scene", id: "pizza", fig: "8.13", title: "Una con le acciughe", intro: "Guarda che cosa controlla Alice, e che cosa no. Poi falle chiedere un certificato." },
      { type: "text", title: "Qualcuno che garantisca", body: `Perché la chiave pubblica serva a qualcosa bisogna sapere che è **davvero** della persona, del router o del sito con cui vuoi parlare. Legare una chiave a un'identità si chiama **certificazione della chiave pubblica** (*public key certification*), e la fa una **Certification Authority**, o **CA**. Ha due compiti.

1. **Verificare** che chi chiede sia chi dice di essere.
2. Emettere un **certificato**: un documento che contiene la chiave pubblica e i dati che identificano il proprietario, **firmato dalla CA**.` },
      { type: "scene", id: "autorita", fig: "8.14", title: "Allo sportello", intro: "Prova tutti e due gli sportelli." },
      { type: "text", title: "Ci si può fidare quanto ci si fida di lei", body: `Nessuna regola generale dice **come** la CA debba fare i controlli. Il libro inventa una «Fly-by-Night CA» che crede a chiunque: con i suoi certificati la matematica torna sempre, e non vale niente lo stesso. Un certificato non elimina la fiducia. La **sposta**: invece di doverti fidare di milioni di chiavi, ti fidi di qualche decina di autorità.

E la pizza? Bob manda il suo certificato insieme all'ordine. Alice controlla la firma della CA con la chiave pubblica della CA, che conosce già, e da lì tira fuori la chiave di Bob. Quella vera.` },
      { type: "check", id: "c-pizza", q: "Trudy intercetta il certificato di Bob, che viaggia in chiaro. Può usarlo per fingersi lui?", answer: 0, options: [
        ["No: le manca la chiave privata", "Il certificato è pubblico per natura. Dice «questa chiave è di Bob», e per usarla serve l'altra metà, che dal certificato non si ricava."],
        ["Sì: chi ha il certificato è Bob", "È come avere la fotocopia di una carta d'identità: dice di chi è, non che sei tu."],
        ["Sì, finché non scade", "La scadenza non c'entra. Senza la chiave privata non può firmare niente a nome di Bob, né oggi né mai."]] },
    ],
    recap: ["Una firma dimostra il possesso di una chiave privata, non l'identità di chi firma.", "Una Certification Authority verifica un'identità e la lega a una chiave pubblica, in un certificato firmato da lei.", "Un certificato vale quanto i controlli dell'autorità che l'ha emesso."],
    words: [["Certificazione della chiave pubblica", "Attestare che una certa chiave pubblica appartiene a una certa identità."], ["Certification Authority (CA)", "Chi verifica le identità ed emette i certificati."], ["Certificato", "Un documento con un nome e una chiave pubblica, firmato da una CA."]],
  },
  {
    id: "8.3.3c", n: "8.3.3", part: P, title: "Dentro un certificato", subtitle: "Sette campi, una catena, una scadenza", pages: "24–25",
    open: `Ogni volta che apri un sito in \`https\` il browser riceve un certificato, lo legge e lo giudica, in un millesimo di secondo. Quando qualcosa non va ti mostra una pagina rossa. Se lavori sul web quella pagina prima o poi compare **sul tuo sito**, e di solito di domenica. Vediamo che cosa guarda il browser, e che cosa può andare storto.`,
    blocks: [
      { type: "text", ref: "8.3.3+1", title: "Un formato solo per tutti", body: `Il formato si chiama **X.509**, ed è uno standard dell'ITU, l'agenzia dell'ONU per le telecomunicazioni. L'IETF l'ha adattato a Internet. Il libro elenca i campi principali.

| Campo | Che cosa dice |
| Versione | quale edizione di X.509 |
| Numero di serie | un codice unico, scelto dalla CA |
| Firma | con quale algoritmo ha firmato la CA |
| Emittente (*issuer*) | quale CA l'ha emesso |
| Validità | da quando a quando |
| Soggetto (*subject*) | di chi è la chiave |
| Chiave pubblica | la chiave, e con quale algoritmo va usata |` },
      { type: "scene", id: "certificato", fig: "T8.4", title: "Il browser fa il doganiere", intro: "Cambia una riga alla volta e guarda quale controllo salta. Prova anche a spostare la data.", caption: "È un certificato vero, generato per questa pagina: gli stessi byte che accetterebbe OpenSSL. La firma viene ricontrollata a ogni modifica." },
      { type: "text", title: "E la chiave della CA, chi la garantisce?", body: `Un'altra CA, più importante. E quella? Un'altra ancora. La catena si ferma a un certificato **radice** (*root*), che si firma da solo. Di quello ti fidi perché **era già nel computer**: sistemi operativi e browser arrivano con un elenco di radici, scelte da chi li produce.

Le radici tengono la chiave privata chiusa in cassaforte, e firmano solo pochi certificati **intermedi**. Il lavoro di tutti i giorni lo fanno quelli.` },
      { type: "scene", id: "anelli", title: "Tre anelli", intro: "Togli quello di mezzo.", caption: "Anche questi tre certificati sono veri, e la pagina ne verifica le firme." },
      { type: "today", body: `Dal 2020 è cambiato quasi tutto intorno ai certificati, non il formato.

• **Chi controlla.** Per i siti l'autorità verifica di solito una cosa sola: che tu comandi quel **dominio**. Lo fa un programma, in pochi secondi, e con Let's Encrypt è gratis. Il certificato quindi non dice che il sito sia onesto.
• **Quanto durano.** Da marzo 2026 un certificato web può durare al massimo [200 giorni](${CAB}). Saranno 100 da marzo 2027 e 47 da marzo 2029. Let's Encrypt, che oggi ne dà 90, [scenderà a 45](${LE}) entro il 2028.` },
      { type: "scene", id: "scadenze", title: "Un anno di rinnovi", caption: "Ogni blocco è un certificato, ogni riga bianca un rinnovo. In giallo la regola in vigore adesso." },
      { type: "work", body: "Rinnovare a mano ogni 47 giorni non è un piano. Lascia fare a un client **ACME**, come `certbot` o Caddy, o alla piattaforma: Vercel e Cloudflare lo fanno da soli. E metti un avviso sulla scadenza, perché l'automatismo prima o poi si rompe in silenzio. Per vedere che cosa manda davvero un server: `openssl s_client -connect host:443 -servername host -showcerts`." },
      { type: "check", id: "c-cert", q: "`paypa1-login.example` ha un certificato valido, firmato da una CA fidata. Che cosa ti garantisce?", answer: 2, options: [
        ["Che è il sito di PayPal", "Il nome somiglia, ma il browser confronta il certificato con l'indirizzo che hai aperto, non con quello che avevi in mente."],
        ["Che la CA ha controllato chi lo gestisce", "Ha controllato che chi lo chiedeva comandasse quel dominio. Trudy comanda benissimo il suo."],
        ["Che stai parlando in privato proprio con quel dominio", "È tutto qui. Se il dominio è di Trudy, stai parlando in privato con Trudy."]] },
    ],
    recap: ["Un certificato X.509 lega un soggetto a una chiave pubblica, per un certo periodo, con la firma di una CA.", "Il browser controlla quattro cose: firma, nome, date, e se la catena arriva a una radice che conosce.", "La durata massima scende: il rinnovo va automatizzato."],
    words: [["X.509", "Il formato standard dei certificati."], ["Emittente e soggetto", "Chi ha firmato il certificato, e di chi è la chiave."], ["Radice (root)", "Il certificato di una CA già presente nel sistema operativo o nel browser."], ["Certificato intermedio", "L'anello fra la radice e il sito. Deve mandarlo il server."], ["ACME", "Il protocollo con cui un programma ottiene e rinnova i certificati da solo."]],
  },
  {
    id: "8.4", n: "8.4", part: P4, title: "Sei proprio tu, adesso?", subtitle: "Solo un'idea della 8.4, quella che serve a TLS", pages: "25",
    open: `Questa sezione non l'avevi scelta. Nella 8.6 però compare di continuo un attrezzo che nasce qui, e senza saperlo metà di TLS sembra una stranezza. È un numero che si usa **una volta sola**. Risponde a una domanda che firme e MAC lasciano aperta: il messaggio è autentico, ma è **di oggi** o qualcuno lo sta ripetendo?`,
    blocks: [
      { type: "text", ref: "8.4", title: "Dal vivo", body: `L'**autenticazione** dell'altro capo della comunicazione (*end-point authentication*) è dimostrare la propria identità **attraverso la rete, in questo momento**: un utente al suo server di posta, un server a un browser. Di persona ci riconosciamo dal volto, al telefono dalla voce, alla frontiera dalla foto sul passaporto. Fra due programmi ci sono solo byte. E i byte si possono **copiare**.` },
      { type: "scene", id: "registratore", title: "Il registratore di Trudy", intro: "Prima con una password cifrata, poi con il rimedio.", caption: "Il primo caso è un attacco di replica (*playback attack*). Le risposte cifrate sono AES vero, tagliato alle prime 8 cifre." },
      { type: "text", title: "Un numero usa e getta", body: `Un **nonce** è un numero che un protocollo usa **una volta nella vita**. Chi vuole la prova lo inventa e lo manda, l'altro deve farci qualcosa che richieda il segreto. Una registrazione non serve più: ieri la domanda era un'altra.

L'idea l'hai già incontrata nel [capitolo 3](https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH). TCP sceglie un numero di sequenza iniziale nuovo a ogni connessione, e aspetta che l'altro lo confermi, proprio per non scambiare un vecchio SYN per uno di adesso.` },
      { type: "check", id: "c-nonce", q: "Per risparmiare, Bob usa come nonce il numero del giorno: 1, 2, 3… Che cosa rischia?", answer: 1, options: [
        ["Niente: ogni giorno è diverso", "Diverso sì, ma si può prevedere, e nello stesso giorno si ripete."],
        ["Trudy può ripetere una risposta nello stesso giorno, o farsela dare in anticipo", "Se sa che domani il numero sarà 24, oggi può fingersi Bob, chiedere ad Alice di cifrare 24, e tenersi la risposta."],
        ["Trudy può ricavare la chiave", "Un nonce prevedibile non rivela la chiave. Rende riutilizzabili le risposte, che è già abbastanza."]] },
      { type: "work", body: "Tu li usi già. Il codice a sei cifre dell'app di autenticazione è una risposta che vale trenta secondi. Le **passkey** funzionano proprio come la figura, con una firma al posto della chiave condivisa: il server manda un `challenge` casuale, il telefono lo firma. E lo `state` di OAuth è un nonce contro le risposte riciclate." },
    ],
    recap: ["Dimostrare chi sei adesso è diverso dal dimostrare chi ha scritto un messaggio.", "Un messaggio cifrato si può registrare e ripetere senza capirlo.", "Un nonce, usato una volta sola, rende inutile la registrazione."],
    words: [["Autenticazione (end-point authentication)", "Dimostrare la propria identità dall'altro capo della rete, dal vivo."], ["Attacco di replica (playback, replay)", "Registrare un messaggio valido e rimandarlo più tardi."], ["Nonce", "Un numero che un protocollo usa una volta sola."]],
  },
];
