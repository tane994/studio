// Le figure con cui si risponde: la fila seguita un passo alla volta, le pagine che si aprono
import { useEffect, useMemo, useState } from "react";
import { C, Slider, Toggle, clamp, ease, num, useStepper } from "base";
import { Cable, Glow, Label, Laptop, Phone, Scene, Spinner, along } from "kit";
import { Adapter, Catalog, Cross, Disk, Sheet, Signpost, Tag, lay, mono } from "objects";
import { Paper } from "kinds";
import { ASKH, ASKW, Cabin, Dictionary, HOLE, Leaf, Question } from "./draw.jsx";
import { BANK, INK } from "./data.js";
import { PAGES, pagesOf } from "./models.js";

// ---- mezzo secondo: dal tuo codice alle pagine, e ritorno --------------------------------------------------------------------------------
const READER = "3", LOANS = [["2026-02-10", "30"], ["2026-02-24", "21"], ["2026-03-12", "30"]], RESULT = { cols: [{ name: "start_date" }, { name: "days" }], pad: 5 };
// t va da 0 al passo dove la fila si ferma: fra k e k + 1 sta succedendo line[k]
export function HalfSecond({ line, t, stuck }) {
  const k = Math.min(Math.floor(t + 1e-6), line.length), did = new Set(line.slice(0, k)), now = t > k ? line[k] : null, raw = t - k, f = ease(raw), after = (a, b = 1) => clamp((raw - a) / (b - a));
  return (
    <Scene h={(w) => (w < 460 ? 500 * Math.min(1, w / 326) : w < 836 ? 472 : 384)} label={`Il tuo codice, il toolkit e il server. ${did.has("lista") ? "La lista è sullo schermo" : did.has("torna") ? "Le righe sono tornate nel tuo codice" : did.has("legge") ? "Il server ha letto tre righe" : did.has("manda") ? "La domanda è arrivata al server" : "La domanda non è ancora partita"}`}>
      {(room, _, tall) => {
        // z: sui telefoni più stretti la figura si rimpicciolisce tutta insieme, invece di accavallarsi
        const z = Math.min(1, room / 326), w = room / z, H = tall / z;
        // up: il tuo codice e il toolkit stanno sopra il server, invece che accanto. s: anche dentro il server c'è poco posto
        const up = w < 836, s = w < 460, L = up ? 4 : 374, R = w - (up ? 18 : 22), top = up ? 152 : 34, B = H - (up ? 10 : 40), G = up ? 112 : B;
        const lap = s ? [Math.max(66, w * 0.21), G] : up ? [w / 2 - 118, G] : [165, G], lw = up ? 124 : 148, ada = s ? [w * 0.7, 62] : up ? [w / 2 + 118, 62] : [294, B - 58], aw = up ? 96 : 88, pho = [46, G], wireY = up ? 62 : B - 58;
        const q = [L + 16, top + 42], book = [L + 16, q[1] + ASKH + (s ? 16 : 34)], tray = [R - 30, top + 15], hole = [q[0] + HOLE[0], q[1] + HOLE[1]], sx = s ? R - 64 : L + 222 + Math.max(90, (R - L - 332) / 2), sG = s ? book[1] + 104 : B - 9, sh = s ? 178 : 246, sw = s ? 90 : 156;
        const disk = s ? [L + 66, B - 16] : [R - 58, B - 17], dw = s ? 104 : 88, res = lay({ ...RESULT, rows: LOANS, x: 0, y: 0 }), rest = s ? [L + 212, B - 14 - res.h / 2] : [sx - 18, B - 14 - res.h / 2];
        const door = up ? [ada[0], top - 4] : [L - 2, wireY], a = [lap[0] + lw * 0.43, wireY], bIn = up ? [ada[0], ada[1] + 34] : [ada[0] + aw / 2 + 14, wireY], bOut = [ada[0] - aw / 2 - 14, wireY];
        const reading = now === "capisce" ? Math.floor(after(0.1, 0.95) * 3.2) : did.has("capisce") ? 3 : 0, arrived = did.has("manda") || (now === "manda" && raw > 0.93), seated = did.has("valore") || (now === "valore" && raw > 0.96), chosen = did.has("sceglie") || (now === "sceglie" && raw > 0.7), known = chosen || (now === "sceglie" && raw > 0.25);
        const rowsIn = did.has("legge") ? 3 : now === "legge" ? Math.floor(after(0.15, 0.9) * 3.3) : 0, listed = did.has("lista") ? 3 : now === "lista" ? Math.floor(after(0.05, 0.9) * 3.3) : 0, home = did.has("torna");
        const gap = [sx, sG - sh * (s ? 0.665 : 0.687)], wrong = { manda: ada, capisce: [q[0] + ASKW / 2, q[1] + ASKH / 2], valore: hole, sceglie: gap, legge: [disk[0] - dw * 0.1, disk[1] - dw * 0.35], torna: rest, lista: [lap[0], lap[1] - lw * 0.33], indice: gap }[stuck];
        const sheetAt = (x, y, n) => <Sheet at={lay({ ...RESULT, rows: LOANS.map((l, i) => (i < n ? l : ["", ""])), w: res.w, x: x - res.w / 2, y: y - res.h / 2 })} color={C.server} />;
        const go = after(0, 0.5), in2 = after(0.5, 1), text = now === "manda" ? (raw < 0.5 ? along([a, bOut], ease(go)) : along([bIn, door, [L + 10, q[1] + ASKH / 2], [q[0] + ASKW / 2, q[1] + ASKH / 2]], ease(in2))) : null, val = now === "manda" ? (raw < 0.5 ? along([a, bOut], ease(go)) : along([bIn, door, [L + 10, tray[1]], tray], ease(in2))) : now === "valore" ? along([tray, hole], f) : null;
        return (
          <g transform={z < 1 ? `scale(${z})` : undefined}>
            {!up && <><rect x={-10} y={B} width={w + 20} height={H - B + 10} fill="url(#k-floor)" /><path d={`M-10 ${B}H${w + 10}`} stroke="#ffffff1c" /></>}
            <Cable points={[[lap[0] + (up ? 0 : 40), wireY], [ada[0], wireY]]} w={5} color={C.client} lit={(now === "manda" && raw < 0.5) || (now === "torna" && raw > 0.55)} /><Cable points={up ? [ada, [ada[0], top + 4]] : [ada, [L + 6, wireY]]} w={5} color={C.server} lit={(now === "manda" && raw >= 0.5) || (now === "torna" && raw <= 0.55)} />
            {!up && <><Cable points={[[pho[0], wireY], [lap[0] - 40, wireY]]} w={3} dash color={C.client} lit />
              <Phone x={pho[0]} y={pho[1]} h={168}>{(pw, ph) => <g><rect width={pw} height={ph} rx={9} fill="#f4f6f8" /><rect width={pw} height={34} rx={9} fill="#2f6b52" /><rect y={16} width={pw} height={18} fill="#2f6b52" /><text x={pw / 2} y={28} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">Prestiti</text>{!listed && <Spinner x={pw / 2} y={ph * 0.6} r={11} t={t * 5} />}{LOANS.map(([d, n], i) => i < listed && <g key={i}><rect x={4} y={37 + i * 40} width={pw - 8} height={37} rx={4} fill="#fff" stroke="#d5dae0" /><text x={10} y={52 + i * 40} fontSize={13} fontWeight={600} fill="#1b2430">{`${+d.slice(8)} ${["feb", "mar"][+d.slice(5, 7) - 2]}`}</text><text x={10} y={69 + i * 40} fontSize={13} fill="#5b6776">{`${n} giorni`}</text></g>)}</g>}</Phone><Label x={pho[0]} y={B + 20}>l'app</Label></>}
            <Laptop x={lap[0]} y={lap[1]} w={lw} color={home ? C.ok : C.client}>{(sw2, sh2) => (
              up && listed ? <g><rect width={sw2} height={sh2} fill="#f4f6f8" /><rect width={sw2} height={11} fill="#2f6b52" />{LOANS.map((_, i) => i < listed && <g key={i}><rect x={6} y={17 + i * 13} width={sw2 * 0.5} height={6} rx={2} fill="#39434f" /><rect x={sw2 * 0.72} y={17 + i * 13} width={sw2 * 0.18} height={6} rx={2} fill="#8b98a8" /></g>)}</g>
                : <g>{[[0.08, 0.13, 0.16, "#c792ea"], [0.28, 0.13, 0.46, "#c9d1d9"], [0.14, 0.28, 0.7, "#7ee787"], [0.14, 0.43, 0.1, "#f0b76a"], [0.08, 0.58, 0.05, "#c9d1d9"], [0.08, 0.75, 0.13, "#c792ea"], [0.25, 0.75, 0.38, home ? "#7ee787" : "#c9d1d9"]].map(([x, y, l, c], j) => <rect key={j} x={sw2 * x} y={sh2 * y} width={sw2 * l} height={sh2 * 0.065} rx={1} fill={c} opacity={j > 4 && !home ? 0.35 : 1} />)}{home && <rect x={sw2 * 0.04} y={sh2 * 0.69} width={sw2 * 0.92} height={sh2 * 0.18} rx={2} fill="none" stroke={C.ok} strokeWidth={1.6} />}</g>)}</Laptop>
            <Adapter x={ada[0]} y={ada[1]} w={aw} h={up ? 68 : 76} left="TS" right="SQL" on={(now === "manda" && raw > 0.42 && raw < 0.6) || (now === "torna" && raw > 0.45 && raw < 0.65)} />
            <Label x={lap[0]} y={up ? G + 19 : B + 20}>il tuo codice</Label><Label x={ada[0]} y={up ? 17 : ada[1] - 50}>il toolkit</Label>
            <Cabin l={L} t={top} r={R} b={B} name="il server" on={arrived} />
            <rect x={tray[0] - 17} y={tray[1] - 11} width={34} height={22} rx={4} fill="#0c1118" stroke="#59636f" strokeDasharray={arrived && !seated ? undefined : "4 3"} /><text x={tray[0] - 25} y={tray[1] + 4.6} textAnchor="end" fontSize={13} fill="#c9d1d9">il valore, a parte</text>
            {arrived ? <Question x={q[0]} y={q[1]} read={reading} value={seated ? READER : undefined} /> : <rect x={q[0]} y={q[1]} width={ASKW} height={ASKH} rx={3} fill="none" stroke="#4b5665" strokeWidth={1.6} strokeDasharray="6 6" />}
            {now === "capisce" && <Glow x={book[0] + 103} y={book[1] + 52} r={120} color={C.ok} opacity={0.35} />}<Dictionary x={book[0]} y={book[1]} name="loan" rows={[["start_date", "date"], ["days", "integer"], ["reader_id", "integer"]]} lit={reading >= 3 ? 3 : reading === 2 ? 2 : reading} />{!s && <Label x={book[0] + 103} y={book[1] - 9} color="#9fb0c3">dizionario dei dati</Label>}
            <Signpost x={sx} y={sG} h={sh} w={sw} pick={chosen ? 1 : undefined} signs={[{ name: s ? "tutto" : "leggi tutto", cost: known ? "240 pagine" : "?" }, { name: s ? "indice" : "con l'indice", cost: known ? "5 pagine" : "?" }]} />
            <Disk x={disk[0]} y={disk[1]} w={dw} lit={now === "legge"} at={now === "legge" ? 0.15 + 0.7 * Math.abs(Math.sin(raw * 7)) : 0.4} color={C.cache} />
            {(rowsIn > 0 || now === "legge") && !home && now !== "torna" && sheetAt(rest[0], rest[1], rowsIn)}
            {text && raw <= 0.93 && <g transform={`translate(${text[0]} ${text[1] - (raw < 0.5 ? 9 : 9 * (1 - in2))})`}><Glow x={0} y={0} r={34} color={C.client} opacity={0.6} /><rect x={-22} y={-13} width={44} height={26} rx={2} fill="url(#o-paper)" stroke="#59636f" /><path d="M-16 -6h32M-16 0h20M-16 6h27" stroke="#7c7460" strokeWidth={2} strokeLinecap="round" /></g>}
            {val && <Tag x={val[0] + (now === "manda" && raw < 0.5 ? 0 : 0)} y={val[1] + (now === "manda" ? (raw < 0.5 ? 18 : 18 * (1 - in2)) : 0)} text={READER} color={C.cache} />}
            {arrived && !seated && now !== "valore" && !(now === "manda") && <Tag x={tray[0]} y={tray[1]} text={READER} color={C.cache} />}
            {now === "torna" && (raw < 0.55 ? (() => { const p = along([rest, door, bIn], ease(after(0, 0.55))); return sheetAt(p[0], p[1], 3); })() : (() => { const p = along([bOut, a], ease(after(0.55, 1))); return <g><Glow x={p[0]} y={p[1]} r={56} color={C.client} opacity={0.5} /><rect x={p[0] - 44} y={p[1] - 15} width={88} height={30} rx={7} fill="#10202f" stroke={C.client} strokeWidth={2} /><text x={p[0]} y={p[1] + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#cfe4ff" style={mono}>{"[{…}, …]"}</text></g>; })())}
            {wrong && <><Glow x={wrong[0]} y={wrong[1]} r={54} color={C.bad} opacity={0.9} /><circle cx={wrong[0]} cy={wrong[1]} r={s ? 15 : 18} fill="#2a0f12" stroke={C.bad} strokeWidth={2} /><Cross x={wrong[0]} y={wrong[1]} r={7} /></>}
          </g>
        );
      }}
    </Scene>
  );
}

// ---- la ricerca a mano, dal movimento al nome -------------------------------------------------------------------------------------------------
const FOUND = { movimento: ["transaction", 3, [1]], conto: ["account", 2, [1, 2]], cliente: ["customer", 1, [1, 2]], tipo: ["product", 0, [1]] }, HUE = { "transaction.1": INK.account, "account.1": "#c4b1fd", "account.2": INK.customer, "customer.1": "#6ee7b7", "customer.2": "#6ee7b7", "product.1": "#6ee7b7" };
export function ByHand({ line, t }) {
  const did = new Set(line.slice(0, Math.floor(t + 0.35)));
  return (
    <div className="tables">{Object.entries(BANK).map(([name, x]) => {
      const hit = Object.entries(FOUND).find(([id, [n]]) => n === name && did.has(id)), row = hit?.[1][1];
      return <Paper key={name} name={name} tone={INK[name]} cols={x.cols} rows={x.rows} marks={hit ? { on: new Set([row]), off: new Set(x.rows.map((_, i) => i).filter((i) => i !== row)), cells: new Map(hit[1][2].map((c) => [`${row}.${c}`, HUE[`${name}.${c}`]])) } : undefined} />;
    })}</div>
  );
}

// ---- le pagine che si aprono -----------------------------------------------------------------------------------------------------------------------
const SHARES = [0.1, 0.5, 1, 2, 3, 5, 10];
// Prima della previsione la tabella è chiusa. Dopo, l'indice manda alle pagine giuste, una alla volta, e si può cambiare quante sono e dove stanno
export function Register({ work, ran }) {
  const { each, of } = work, [way, setWay] = useState("sparsi"), [i, setI] = useState(2), n = Math.round((PAGES * each * SHARES[i]) / 100), map = useMemo(() => pagesOf(way, n, each), [way, n, each]), order = useMemo(() => [...map.keys()], [map]);
  const s = useStepper(order.length, { ms: Math.max(9, 3400 / order.length), from: "start" }), k = ran ? Math.round(s.t) : 0, open = useMemo(() => new Set(order.slice(0, k)), [order, k]), found = order.slice(0, k).reduce((a, p) => a + map.get(p).length, 0), change = (set) => (v) => { set(v); s.seek(1e9); };
  useEffect(() => { if (ran) { setWay("sparsi"); setI(2); s.restart(); } }, [ran]);
  return (
    <>
      <Scene h={(w) => (w < 700 ? 372 : 306)} label={ran ? `${k} pagine aperte su ${PAGES}, ${found} righe trovate` : `La tabella: ${PAGES} pagine, tutte chiuse. Accanto, l'indice`}>
        {(w, _, H) => {
          const small = w < 700, cols = small ? 20 : 30, x0 = small ? 5 : 170, y0 = small ? 104 : 34, px = (w - x0 - (small ? 3 : 8)) / cols, rows = PAGES / cols, py = (H - y0 - 8) / rows, lw = px - (small ? 3 : 4), lh = py - (small ? 4 : 5), G = small ? 84 : H - 26;
          return (
            <>
              {!small && <><rect x={-10} y={G} width={172} height={H - G + 10} fill="url(#k-floor)" /><path d={`M-10 ${G}H156`} stroke="#ffffff1c" /></>}
              <Catalog x={small ? 50 : 72} y={G} w={small ? 74 : 106} h={small ? 70 : 118} on={ran} /><Label x={small ? 106 : 74} y={small ? 40 : G - 140} anchor={small ? "start" : "middle"} bold color={ran ? "#6ee7b7" : "#c9d1d9"}>l'indice</Label>{small ? <Label x={106} y={60} anchor="start" color="#9fb0c3">{`dove stanno: ${of}`}</Label> : <Label x={74} y={G - 160} color="#9fb0c3">{of}</Label>}
              <Label x={x0} y={small ? 98 : 22} anchor="start">{`la tabella: ${PAGES} pagine, ${each} righe ciascuna`}</Label>
              {Array.from({ length: PAGES }, (_, p) => <Leaf key={p} x={x0 + (p % cols) * px} y={y0 + Math.floor(p / cols) * py} w={lw} h={lh} open={open.has(p)} just={s.playing && ran && order[k - 1] === p} marks={open.has(p) ? map.get(p).slice(0, 12).map((r) => (r / each).toFixed(2)).join(" ") : ""} />)}
            </>
          );
        }}
      </Scene>
      <ul className="stats"><li><b>{num(k)}</b><i style={{ background: C.cache }} />pagine aperte</li><li><b>{num(PAGES - k)}</b><i style={{ background: "#35414f" }} />{ran && !s.playing ? "pagine risparmiate" : "pagine ancora chiuse"}</li><li><b>{num(found)}</b><i style={{ background: "#dc2626" }} />{`righe trovate${ran ? `, su ${num(n)}` : ""}`}</li></ul>
      {ran && <div className="again3"><Toggle label="Dove stanno le righe cercate" value={way} onChange={change(setWay)} options={[["sparsi", "Sparse"], ["fila", "Una di fila all'altra"]]} /><Slider label="Quante, su cento" min={0} max={SHARES.length - 1} step={1} value={i} onChange={change(setI)} show={num(SHARES[i], SHARES[i] % 1 ? 1 : 0)} /></div>}
    </>
  );
}
