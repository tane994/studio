// 8.2.1, seconda parte: i cifrari a blocchi. La tabella 8.1, la figura 8.5, DES e AES
import { useMemo, useState } from "react";
import { C, Inline, Slider, Stats, Stepper, Toggle, clamp, ease, lerp, num, useStepper } from "base";
import { DataCenter, Glow, Label, Rack, Scene, Shadow } from "kit";
import { SCRAMBLE, T81, TABLES8, b3, cut3, ecb3, factorial, flip, shuffled } from "./crypto.js";
import { Bits, Check, Cross, Defs8, Person, Sheet, mono } from "./draw.jsx";

// ---- la tabella 8.1 come un centralino di cavi ----------------------------------------------------------------------
const CORDS = ["#f87171", "#f59e0b", "#facc15", "#34d399", "#2dd4bf", "#58a6ff", "#a78bfa", "#f472b6"], MSG = "010110001111", BOARDS = { libro: T81, due: shuffled(8, 16), tre: shuffled(8, 42) };
const Jack = ({ x, y, on, color }) => <g>{on && <Glow x={x} y={y} r={20} color="#fff" opacity={0.7} />}<circle cx={x} cy={y} r={8} fill="url(#k-alu)" stroke="#0b0f16" /><circle cx={x} cy={y} r={4.6} fill={color} stroke="#0b0f16" strokeWidth={0.8} /></g>;
function Board() {
  const [key, setKey] = useState("libro"), s = useStepper(4, { ms: 1100 }), table = BOARDS[key], m = cut3(MSG), c = ecb3(m, table), n = Math.min(4, Math.floor(s.t + 1e-6)), end = s.t >= 4, i = end ? 3 : n, f = end ? 1 : ease(s.t - n), now = m[i];
  return (
    <>
      <Toggle label="Come sono collegati i cavi: è la chiave" value={key} options={[["libro", "La tabella 8.1"], ["due", "Un'altra"], ["tre", "Un'altra ancora"]]} onChange={(v) => { setKey(v); s.restart(); }} />
      <Scene h={(w) => (w < 620 ? 392 : 330)} label={`Ogni blocco di 3 bit entra in una presa a sinistra ed esce da una a destra. ${MSG} diventa ${c.map(b3).join("")}`}>
        {(w) => {
          const p = w < 620, xl = p ? 78 : w * 0.24, xr = w - xl, y0 = p ? 160 : 100, gap = 28, Y = (k) => y0 + k * gap, bs = p ? 18 : 22, curve = (a, b) => `M${xl + 8} ${Y(a)}C${lerp(xl, xr, 0.45)} ${Y(a) + 14} ${lerp(xl, xr, 0.55)} ${Y(b) + 14} ${xr - 8} ${Y(b)}`;
          const group = (x, y, list, color, seen) => list.map((v, k) => <g key={k} opacity={k < seen ? 1 : 0.14}><Bits x={x + (k - 1.5) * (bs + 3) * (p ? 3.35 : 3.45)} y={y} bits={b3(v)} s={bs} gap={2} color={color} hot={k === i && !end} /></g>);
          return (
            <>
              <Label x={p ? 6 : xl} y={18} anchor={p ? "start" : "middle"} color="#8b949e">in chiaro, a blocchi di 3 bit</Label><Label x={p ? 6 : xr} y={p ? 74 : 18} anchor={p ? "start" : "middle"} color="#8b949e">cifrato</Label>{group(p ? w / 2 : xl, p ? 38 : 40, m, C.client, 4)}{group(p ? w / 2 : xr, p ? 94 : 40, c, C.cache, end ? 4 : n + (f > 0.95 ? 1 : 0))}
              <rect x={xl - 66} y={y0 - 26} width={xr - xl + 132} height={gap * 7 + 52} rx={8} fill="#171d25" stroke="#3a4552" /><rect x={xl - 66} y={y0 - 26} width={xr - xl + 132} height={gap * 7 + 52} rx={8} fill="url(#k-shine)" />
              {table.map((out, a) => <path key={a} d={curve(a, out)} fill="none" stroke={CORDS[a]} strokeWidth={a === now ? 7 : 4.5} strokeLinecap="round" opacity={a === now ? 1 : 0.34} />)}
              <path d={curve(now, table[now])} fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" pathLength={1} strokeDasharray={`${f} 1`} />
              {table.map((out, a) => <g key={a}><Jack x={xl} y={Y(a)} color={CORDS[a]} on={a === now} /><Jack x={xr} y={Y(out)} color={CORDS[a]} on={a === now && f > 0.95} /><text x={xl - 16} y={Y(a) + 5} textAnchor="end" fontSize={15} fontWeight={700} fill={a === now ? "#fff" : "#8b98a8"} style={mono}>{b3(a)}</text><text x={xr + 16} y={Y(a) + 5} fontSize={15} fontWeight={700} fill={a === table[now] && f > 0.95 ? "#fcd34d" : "#8b98a8"} style={mono}>{b3(a)}</text></g>)}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={end ? `**${MSG}** diventa **${c.map(b3).join("")}**. Per tornare indietro Bob segue gli stessi cavi da destra a sinistra.` : `Blocco ${i + 1}: **${b3(now)}** esce come **${b3(table[now])}**.`} /></p>
    </>
  );
}

// ---- quanto spazio vuole la tabella ------------------------------------------------------------------------------------
export const KS = [3, 8, 16, 24, 32, 40, 48, 56, 64];
export const size = (k) => (2 ** k * k) / 8;                                            // byte: una riga per ogni blocco possibile
const UNITS = [[1e18, "EB"], [1e15, "PB"], [1e12, "TB"], [1e9, "GB"], [1e6, "MB"], [1e3, "KB"]];
export const weigh = (b) => { const u = UNITS.find(([x]) => b >= x); return u ? `${num(b / u[0], b / u[0] < 10 ? 1 : 0)} ${u[1]}` : `${num(b)} byte`; };
const WHERE = {
  3: ["un foglietto", "Otto righe. La impari a memoria."], 8: ["una pagina", "256 righe: un foglio scritto fitto."], 16: ["un libro", "65.536 righe. A cento per pagina, un volume di 655 pagine."], 24: ["una libreria", "Quasi 17 milioni di righe: 419 volumi da 400 pagine. In memoria però è poca cosa."],
  32: ["una chiavetta", "4,3 miliardi di righe. Sulla carta sarebbero più di centomila volumi."], 40: ["un disco intero", "Comincia a essere scomodo: ad Alice e a Bob serve un disco per ogni chiave."], 48: ["un armadio di dischi", "Un'ottantina di dischi da 20 TB."], 56: ["una sala macchine", "Venticinquemila dischi."],
  64: ["una città di armadi", "Sette milioni e quattrocentomila dischi da 20 TB. E Bob deve averne altrettanti, identici."],
};
const Book = ({ x, y, w = 30, h = 90, color }) => <g><rect x={x - w / 2} y={y - h} width={w} height={h} rx={2} fill={color} stroke="#0b0f16" strokeWidth={0.8} /><rect x={x - w / 2} y={y - h * 0.84} width={w} height={h * 0.05} fill="#f5c451" opacity={0.8} /><rect x={x - w / 2} y={y - h * 0.2} width={w} height={h * 0.03} fill="#f5c451" opacity={0.8} /></g>;
const SPINE = ["#7c3b36", "#2f5f95", "#3f6b4a", "#6d5a8c", "#8a6a2f", "#4b5665"];
function Place({ k, w, p }) {
  const x = w / 2, f = 214;
  if (k <= 8) return <Sheet x={x} y={118} w={k === 3 ? 150 : 170} h={k === 3 ? 176 : 196} kind={k === 3 ? "plain" : "plain"} size={k === 3 ? 14 : 13} head={k === 3 ? "tabella" : undefined} center={k === 3} lines={k === 3 ? T81.map((o, i) => `${b3(i)} → ${b3(o)}`) : []} foot={k === 8 && Array.from({ length: 128 }, (_, i) => <rect key={i} x={x - 72 + (i % 4) * 37} y={34 + Math.floor(i / 4) * 5.4} width={[26, 30, 24, 28][i % 4]} height={2} fill="#64748b" />)} />;
  if (k === 16) return <g><Shadow x={x} y={f} w={150} /><polygon points={`${x - 54},${f} ${x - 54},${f - 150} ${x + 40},${f - 150} ${x + 40},${f}`} fill="#2f5f95" stroke="#0b0f16" /><polygon points={`${x + 40},${f - 150} ${x + 74},${f - 138} ${x + 74},${f - 8} ${x + 40},${f}`} fill="#e8edf2" stroke="#0b0f16" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${x + 46 + i * 6} ${f - 147 + i * 2.1}V${f - 2 - i * 1.4}`} stroke="#aeb8c2" />)}<text x={x - 7} y={f - 92} textAnchor="middle" fontSize={15} fontWeight={700} fill="#f5c451">Tabella</text><text x={x - 7} y={f - 72} textAnchor="middle" fontSize={13} fill="#f5c451">k = 16</text></g>;
  if (k === 24) return <g>{[0, 1, 2].map((r) => <g key={r}><rect x={x - 140} y={f - 4 - r * 66} width={280} height={7} fill="url(#t-wood)" />{Array.from({ length: 15 }, (_, i) => <Book key={i} x={x - 126 + i * 18} y={f - 4 - r * 66} w={16} h={44 + ((i * 7 + r * 5) % 4) * 4} color={SPINE[(i * 5 + r) % 6]} />)}</g>)}<path d={`M${x - 143} ${f + 3}V${f - 198}H${x + 143}V${f + 3}`} fill="none" stroke="#744a22" strokeWidth={7} /></g>;
  if (k === 32) return <g><Shadow x={x} y={f - 40} w={150} /><rect x={x - 66} y={f - 92} width={96} height={42} rx={7} fill="url(#k-black)" stroke="#59636f" /><rect x={x + 30} y={f - 85} width={38} height={28} fill="url(#k-alu)" stroke="#2b323c" />{[0, 1].map((i) => <rect key={i} x={x + 42} y={f - 79 + i * 11} width={12} height={5} fill="#2b323c" />)}<circle cx={x - 48} cy={f - 71} r={5} fill="none" stroke="#8b98a8" strokeWidth={2} /><text x={x - 6} y={f - 66} textAnchor="middle" fontSize={14} fontWeight={700} fill="#c9d1d9">32 GB</text></g>;
  if (k === 40) return <g><Shadow x={x} y={f - 10} w={170} /><rect x={x - 70} y={f - 130} width={140} height={118} rx={6} fill="url(#k-steel)" stroke="#0b0f16" /><circle cx={x - 8} cy={f - 72} r={48} fill="url(#k-alu)" stroke="#59636f" /><circle cx={x - 8} cy={f - 72} r={13} fill="#59636f" stroke="#2b323c" /><path d={`M${x + 52} ${f - 26}L${x + 4} ${f - 82}`} stroke="#d9ab4c" strokeWidth={6} strokeLinecap="round" /><circle cx={x + 52} cy={f - 26} r={9} fill="#d9ab4c" stroke="#5e4212" /></g>;
  if (k === 48) return <Rack x={x} y={f} h={188} seed={4} />;
  if (k === 56) return <DataCenter x={x} y={f} w={Math.min(330, w - 30)} racks={8} />;
  const n = p ? 9 : 15, cols = p ? 3 : 5, dw = p ? 94 : 124;
  return <>{Array.from({ length: n }, (_, i) => <DataCenter key={i} x={w / 2 + ((i % cols) - (cols - 1) / 2) * (dw + (p ? 8 : 40)) + (Math.floor(i / cols) % 2 ? 1 : -1) * (p ? 7 : 14)} y={92 + Math.floor(i / cols) * 60} w={dw} racks={4} />)}</>;
}
function Table() {
  const [i, setI] = useState(0), k = KS[i];
  return (
    <>
      <Slider label="Bit per blocco (k)" value={i} show={k} min={0} max={KS.length - 1} onChange={setI} />
      <Scene h={236} floor={214} label={`Con blocchi da ${k} bit la tabella occupa ${weigh(size(k))}: ${WHERE[k][0]}`}>{(w) => <><Place k={k} w={w} p={w < 620} /></>}</Scene>
      <Stats items={[[k <= 24 ? num(2 ** k) : `2^${k}`, "righe della tabella"], [weigh(size(k)), "memoria per scriverla, e ogni chiave ha la sua", C.cache]]} />
      <p className="now"><Inline text={`**${WHERE[k][0][0].toUpperCase()}${WHERE[k][0].slice(1)}.** ${WHERE[k][1]}`} /></p>
    </>
  );
}

// ---- la figura 8.5: un giro, guardato bit per bit ---------------------------------------------------------------------------
const BASE = Array.from({ length: 64 }, (_, i) => ((i * 5 + 3) % 7 < 3 ? 1 : 0));
const tables = (b) => { const s = []; for (let i = 0; i < 8; i++) { const v = TABLES8[i][parseInt(b.slice(8 * i, 8 * i + 8).join(""), 2)]; for (let k = 7; k >= 0; k--) s.push((v >> k) & 1); } return s; };
const mix = (s) => SCRAMBLE.map((from) => s[from]), apart = (a, b) => a.map((x, i) => (x === b[i] ? 0 : 1));
export function avalanche(bit, n = 8) { let a = BASE, b = flip(BASE, bit); const out = [{ before: null, mid: null, after: apart(a, b) }]; for (let r = 0; r < n; r++) { const x = tables(a), y = tables(b), before = apart(a, b), mid = apart(x, y); a = mix(x); b = mix(y); out.push({ before, mid, after: apart(a, b) }); } return out; }
const total = (d) => d.reduce((x, y) => x + y, 0);
const Dots = ({ x, y, w, d, s }) => { const g = w / 64; return d.map((v, i) => <rect key={i} x={x + i * g + (g - s) / 2} y={y - s / 2} width={s} height={s} rx={s * 0.25} fill={v ? "#fcd34d" : "#2b3a4c"} />); };
const Grid = ({ x, y, s, d, on, label }) => <g>{on && <rect x={x - 5} y={y - 5} width={8 * s + 10} height={8 * s + 10} rx={5} fill="none" stroke="#fff" strokeWidth={2} />}<rect x={x - 2} y={y - 2} width={8 * s + 4} height={8 * s + 4} rx={3} fill="#0b1016" stroke="#3a4552" />{d ? d.map((v, i) => <rect key={i} x={x + (i % 8) * s + 0.6} y={y + Math.floor(i / 8) * s + 0.6} width={s - 1.2} height={s - 1.2} rx={1} fill={v ? "#fcd34d" : "#2b3a4c"} />) : null}<Label x={x + 4 * s} y={y + 8 * s + 18} color={on ? "#fff" : "#8b949e"}>{label}</Label></g>;
function Rounds() {
  const [bit, setBit] = useState(9), s = useStepper(6, { ms: 1300, from: 1 }), all = useMemo(() => avalanche(bit), [bit]), r = Math.ceil(s.t - 1e-6), f = r ? s.t - (r - 1) : 1, R = all[r], n = total(R.after);
  return (
    <>
      <Slider label="Quale dei 64 bit in ingresso cambi" value={bit} show={bit + 1} min={0} max={63} onChange={setBit} />
      <Scene h={(w) => (w < 620 ? 540 : 392)} label={`Dopo ${r} giri il bit cambiato in ingresso ne ha cambiati ${n} su 64 in uscita`}>
        {(w) => {
          const p = w < 620, W = w - (p ? 12 : 40), x = (w - W) / 2, g = W / 64, ds = Math.min(9, g - 1), y1 = 34, y2 = 98, y3 = 146, y4 = p ? 246 : 252, X = (i) => x + (i + 0.5) * g, B = R.before || R.after, M = r ? R.mid : null, bw = W / 8;
          const gs = p ? 8.4 : 9.4, cols = p ? 4 : 7, gw = (w - 12) / cols, gy = p ? 300 : 290;
          return (
            <>
              <Label x={x} y={16} anchor="start" color="#8b949e">{r ? `giro ${r}: entrano 64 bit, in giallo quelli cambiati` : "64 bit in ingresso: uno è cambiato"}</Label>
              <Dots x={x} y={y1} w={W} d={B} s={ds} />
              {B.map((v, i) => <path key={i} d={`M${X(i)} ${y1 + 7}L${x + (Math.floor(i / 8) + 0.5) * bw + ((i % 8) - 3.5) * (p ? 3 : 7)} ${y2 - 18}`} stroke={v && r ? "#fcd34d" : "#3a4552"} strokeWidth={v && r ? 2 : 0.8} opacity={v ? clamp(f * 4) || 0.2 : 1} />)}
              {Array.from({ length: 8 }, (_, k) => { const hot = r && B.slice(8 * k, 8 * k + 8).some(Boolean); return <g key={k}>{hot ? <Glow x={x + (k + 0.5) * bw} y={y2} r={p ? 28 : 46} color={C.cache} opacity={0.8} /> : null}<rect x={x + k * bw + (p ? 3 : 14)} y={y2 - 18} width={bw - (p ? 6 : 28)} height={36} rx={4} fill={hot ? "#6b4a14" : "url(#k-steel)"} stroke={hot ? "#fcd34d" : "#0b0f16"} />{!p && [0, 1, 2].map((q) => <path key={q} d={`M${x + k * bw + 20} ${y2 - 10 + q * 10}h${12}M${x + (k + 1) * bw - 32} ${y2 - 10 + q * 10}h${12}`} stroke="#8b98a8" strokeWidth={2} opacity={0.6} />)}<text x={x + (k + 0.5) * bw} y={y2 + 5} textAnchor="middle" fontSize={p ? 14 : 16} fontWeight={700} fill="#fff">T{k + 1}</text></g>; })}
              {M && <Dots x={x} y={y3} w={W} d={f > 0.35 ? M : M.map(() => 0)} s={ds} />}
              {!M && <Dots x={x} y={y3} w={W} d={B.map(() => 0)} s={ds} />}
              {Array.from({ length: 64 }, (_, i) => <path key={i} d={`M${X(SCRAMBLE[i])} ${y3 + 8}L${X(i)} ${y4 - 8}`} stroke={M && M[SCRAMBLE[i]] && f > 0.45 ? "#fcd34d" : "#33404f"} strokeWidth={M && M[SCRAMBLE[i]] && f > 0.45 ? 1.8 : 0.7} pathLength={1} strokeDasharray={M && M[SCRAMBLE[i]] && f < 1 ? `${clamp((f - 0.45) / 0.5)} 1` : undefined} />)}
              <rect x={w / 2 - (p ? 60 : 152)} y={(y3 + y4) / 2 - 12} width={p ? 120 : 304} height={24} rx={12} fill="#0b1016" opacity={0.92} stroke="#3a4552" /><Label x={w / 2} y={(y3 + y4) / 2 + 5} bold color="#c9d1d9">{p ? "rimescolatore" : "il rimescolatore: ogni filo va in un altro posto"}</Label>
              <Dots x={x} y={y4} w={W} d={r && f >= 0.98 ? R.after : R.after.map(() => 0)} s={ds} />
              {all.slice(0, 7).map((a, i) => <Grid key={i} x={6 + (i % cols) * gw + (gw - 8 * gs) / 2} y={gy + Math.floor(i / cols) * (8 * gs + 44)} s={gs} d={i <= r && (i < r || f >= 0.98 || !r) ? a.after : null} on={i === r} label={i ? `giro ${i}: ${i <= r ? total(a.after) : "?"}` : p ? "all'inizio: 1" : "all'inizio: 1"} />)}
            </>
          );
        }}
      </Scene>
      <Stepper s={s} />
      <p className="now"><Inline text={!r ? "Due messaggi identici, tranne **un bit**. Seguiamo la differenza dentro la macchina." : r === 1 ? `Un giro solo: il bit è entrato in una tabella, e da lì ne escono al massimo 8 diversi. Qui sono **${n}**. Gli altri 56 non se ne sono accorti.` : r === 2 ? `Il rimescolatore ha sparso la differenza, e adesso passa da **${[0, 1, 2, 3, 4, 5, 6, 7].filter((k) => R.before.slice(8 * k, 8 * k + 8).some(Boolean)).length} tabelle**. Bit cambiati: **${n}**.` : `Bit cambiati: **${n} su 64**, circa la metà. Più di così non si può: è come tirare una moneta per ogni bit.`} /></p>
    </>
  );
}

// ---- quanto dura la forza bruta ------------------------------------------------------------------------------------------------
const YEAR = 31557600;
export const crack = (n) => 2 ** (n - 56);                                               // secondi, con la macchina che trova una chiave DES in un secondo
export const span = (s) => {
  if (s < 1e-3) return `${num(s * 1e6, s * 1e6 < 10 ? 1 : 0)} milionesimi di secondo`; if (s < 1) return `${num(s * 1000)} millesimi di secondo`; if (s < 120) return s === 1 ? "1 secondo" : `${num(s)} secondi`; if (s < 7200) return `${num(s / 60)} minuti`; if (s < 172800) return `${num(s / 3600)} ore`; if (s < 2 * YEAR) return `${num(s / 86400)} giorni`;
  const y = s / YEAR; if (y < 1e6) return `${num(y)} anni`; if (y < 1e9) return `${num(y / 1e6)} milioni di anni`; if (y < 1e12) return `${num(y / 1e9)} miliardi di anni`; if (y < 1e15) return `${num(Math.floor(y / 1e12))} mila miliardi di anni`; return `10^${Math.floor(Math.log10(y))} anni`;
};
const MARKS = [[1, "un battito", "heart"], [86400, "un giorno", "sun"], [83 * YEAR, "una vita", "man"], [4500 * YEAR, "le piramidi", "pyramid"], [66e6 * YEAR, "i dinosauri", "dino"], [13.8e9 * YEAR, "l'universo", "galaxy"]];
const Icon = ({ id, x, y }) => ({
  heart: <path d={`M${x} ${y + 9}C${x - 20} ${y - 6} ${x - 7} ${y - 16} ${x} ${y - 5}C${x + 7} ${y - 16} ${x + 20} ${y - 6} ${x} ${y + 9}z`} fill="#f87171" stroke="#0b0f16" />, sun: <g><Glow x={x} y={y} r={26} color="#fff" opacity={0.5} /><circle cx={x} cy={y} r={9} fill="#ffd879" stroke="#a36a10" /></g>, man: <Person x={x} y={y + 16} h={36} />,
  pyramid: <g><polygon points={`${x - 20},${y + 11} ${x - 2},${y - 14} ${x + 6},${y + 11}`} fill="#e3b766" stroke="#7c5a22" /><polygon points={`${x - 2},${y - 14} ${x + 6},${y + 11} ${x + 20},${y + 11}`} fill="#a97c34" stroke="#7c5a22" /></g>,
  dino: <path d={`M${x - 22} ${y + 4}q8 2 13 -2q2 -9 12 -8q5 1 7 -4q0 -7 6 -7q7 0 8 4l-6 2q0 9 -5 13q-1 4 -4 5l1 7h-4l-2 -6h-6l-1 6h-4l0 -8q-9 1 -15 -2z`} fill="#6fbf73" stroke="#1f3d26" />,
  galaxy: <g transform={`rotate(-24 ${x} ${y})`}><Glow x={x} y={y} r={28} color={C.server} /><ellipse cx={x} cy={y} rx={20} ry={7} fill="none" stroke="#c4b5fd" strokeWidth={2.4} /><ellipse cx={x} cy={y} rx={12} ry={4} fill="none" stroke="#e9d5ff" strokeWidth={2} /><circle cx={x} cy={y} r={3.4} fill="#fff" /></g>,
})[id];
function Years() {
  const [n, setN] = useState(128), s = crack(n), L = (x) => Math.log10(x);
  return (
    <>
      <Slider label="Lunghezza della chiave, in bit" value={n} min={40} max={256} step={8} onChange={setN} />
      <Scene h={(w) => (w < 620 ? 500 : 232)} label={`Una chiave da ${n} bit resisterebbe ${span(s)}`}>
        {(w) => {
          const p = w < 620, a = -5, b = 26, len = p ? 454 : w - 60, P = (v) => ((clamp(v, a, b) - a) / (b - a)) * len, at = (v) => (p ? [92, 24 + P(v)] : [30 + P(v), 150]), [x0, y0] = at(a), [x1, y1] = at(b), [x, y] = at(L(s)), over = L(s) > b;
          return (
            <>
              <path d={`M${x0} ${y0}L${x1} ${y1}`} stroke="#33404f" strokeWidth={16} strokeLinecap="round" /><path d={`M${x0} ${y0}L${x} ${y}`} stroke={n < 80 ? C.bad : C.ok} strokeWidth={16} strokeLinecap="round" />
              {MARKS.map(([v, name, id], q) => { const [mx, my] = at(L(v)), up = q === 3 || q === 5; return <g key={id}><path d={p ? `M${mx + 8} ${my}h${up ? 128 : 22}` : `M${mx} ${my - 8}v${up ? -64 : -14}`} stroke="#8b98a8" strokeWidth={1.4} opacity={0.7} /><Icon id={id} x={p ? mx + (up ? 158 : 54) : mx} y={p ? my : my - (up ? 92 : 40)} />{p ? <Label x={mx + (up ? 184 : 82)} y={my + (up || q < 2 ? 5 : -14)} anchor="start" color="#c9d1d9">{name}</Label> : <Label x={mx - (up ? 0 : q > 1 ? 24 : 0)} y={up ? my - 114 : q > 1 ? my - 34 : my - 60} anchor={!up && q > 1 ? "end" : "middle"} color="#c9d1d9">{name}</Label>}</g>; })}
              <circle cx={x} cy={y} r={12} fill="#fff" stroke="#0b0f16" strokeWidth={2} />{over && <Label x={p ? x - 18 : x - 16} y={p ? y + 5 : y - 24} anchor="end" color="#86efac">{p ? "fuori scala" : "fuori scala →"}</Label>}
              {[[56, "DES"], [128, "AES"]].map(([q, t]) => { const [mx, my] = at(L(crack(q))); return L(crack(q)) < b && <g key={q}><path d={p ? `M${mx - 8} ${my}h-14` : `M${mx} ${my + 8}v16`} stroke="#fcd34d" strokeWidth={2} /><Label x={p ? mx - 26 : mx} y={p ? my + 5 : my + 42} anchor={p ? "end" : "middle"} color="#fcd34d" bold>{`${t} ${q}`}</Label></g>; })}
              {!p && <Label x={x0 - 8} y={222} anchor="start" color="#8b949e">scala logaritmica: a ogni passo il tempo si moltiplica</Label>}
            </>
          );
        }}
      </Scene>
      <Stats items={[[span(s), "per provare tutte le chiavi", n < 80 ? C.bad : C.ok], [`2^${n}`, "chiavi possibili"]]} />
      <p className="now"><Inline text={n === 56 ? "È **DES**: per ipotesi, un secondo." : n < 56 ? "Meno di DES: la macchina nemmeno se ne accorge." : n === 128 ? "È la stima del libro per **AES-128**: 149 mila miliardi di anni, diecimila volte l'età dell'universo." : n > 128 ? "Oltre i 128 bit la forza bruta smette di essere un problema. Chi vuole entrare cercherà un'altra strada." : "Ogni bit in più raddoppia il tempo. Otto bit in più lo moltiplicano per 256."} /></p>
    </>
  );
}

const P = "8.2.1 Chiave simmetrica", TDEA = "https://csrc.nist.gov/news/2023/nist-to-withdraw-sp-800-67-rev-2";
export const scenes = { tabella3: () => <><Defs8 /><Board /></>, grandezza: () => <><Defs8 /><Table /></>, giri: () => <><Defs8 /><Rounds /></>, anni: () => <><Defs8 /><Years /></> };
export const checks = [
  { name: "libro: 010110001111 diventa 101000111001", got: () => ecb3(cut3(MSG)).map(b3).join(""), want: "101000111001" },
  { name: "libro: 8! = 40.320", got: () => Number(factorial(8)), want: 40320 },
  { name: "le tre tabelle sono corrispondenze uno a uno", got: () => Object.values(BOARDS).map((t) => new Set(t).size), want: [8, 8, 8] },
  { name: "k = 64: 147,6 miliardi di GB, 7,4 milioni di dischi da 20 TB", got: () => [+(size(64) / 1e18).toFixed(1), Math.round(size(64) / 20e12 / 1e5) / 10], want: [147.6, 7.4] },
  { name: "k = 56: 25.000 dischi. k = 48: 84", got: () => [Math.round(size(56) / 20e12 / 1000) * 1000, Math.round(size(48) / 20e12)], want: [25000, 84] },
  { name: "libri: 655 pagine, 419 volumi, più di 100.000", got: () => [Math.floor(65536 / 100), Math.round(2 ** 24 / 40000), Math.round(2 ** 32 / 40000) > 100000], want: [655, 419, true] },
  { name: "libro: un giro solo tocca al massimo 8 bit su 64, qualunque bit cambi", got: () => Math.max(...Array.from({ length: 64 }, (_, i) => total(avalanche(i, 1)[1].after))) <= 8, want: true },
  { name: "dopo quattro giri cambia circa metà dei bit, qualunque bit cambi", got: () => Array.from({ length: 64 }, (_, i) => total(avalanche(i, 4)[4].after)).every((n) => n > 16 && n < 48), want: true },
  { name: "libro: 149 mila miliardi di anni per AES-128", got: () => Math.floor(crack(128) / YEAR / 1e12), want: 149 },
];
export const lessons = [
  {
    id: "8.2.1e", n: "8.2.1", part: P, title: "Cifrare a blocchi", subtitle: "Una tabella enorme, che nessuno può scrivere", pages: "5–6",
    open: `Saltiamo ai giorni nostri. Un computer non ha lettere ma **bit**, e non li cifra uno per uno: li prende a **blocchi**. Il principio è ancora quello del monoalfabetico, una tabella che scambia una cosa con un'altra. Solo che l'alfabeto non ha più 26 simboli. Può averne quanti ne vuoi, anche miliardi di miliardi, e allora contare le ripetizioni non serve più.`,
    blocks: [
      { type: "text", ref: "8.2.1+1", title: "Un blocco dentro, un blocco fuori", body: `Un **cifrario a blocchi** (*block cipher*) taglia il messaggio in pezzi di **k bit** e li cifra uno alla volta, ognuno per conto suo. È la tecnica che sta sotto a molti protocolli di Internet: TLS per il web, PGP per la posta, IPsec per le reti private.

Ogni blocco in ingresso ha il suo blocco in uscita, e due ingressi diversi non finiscono mai sulla stessa uscita. È una **corrispondenza uno a uno**, e serve perché Bob possa tornare indietro. Il libro comincia con blocchi piccolissimi, da 3 bit: gli ingressi possibili sono solo 8.` },
      { type: "scene", id: "tabella3", fig: "T8.1", title: "Otto prese, otto cavi", intro: "Segui i quattro blocchi del messaggio. Poi cambia i cavi.", caption: "Con la prima scelta i cavi sono collegati come nella tabella 8.1 del libro." },
      { type: "text", title: "Quante chiavi sono", body: `La chiave è **come sono collegati i cavi**. Con 8 prese si può fare in 8! = **40.320** modi. Sembrano tanti, ma un portatile li prova tutti in un istante: contro la forza bruta 3 bit sono troppo pochi.

Allora si allargano i blocchi, a 64 bit o più. Le tabelle possibili diventano (2⁶⁴)!, un numero che non ha senso nemmeno provare a scrivere. Per Trudy è finita. Il guaio è che è finita **anche per Alice e Bob**.` },
      { type: "scene", id: "grandezza", title: "Dove la metti, questa tabella?", intro: "Allarga i blocchi e guarda quanto spazio serve.", caption: "Una riga per ogni blocco possibile, k bit per riga. Dischi da 20 TB, libri da 400 pagine con cento righe l'una." },
      { type: "text", title: "Una buona idea impossibile", body: `Un cifrario a **tabella completa** (*full-table block cipher*) sarebbe robusto, ma nessuno lo può costruire. E ogni volta che Alice e Bob cambiano chiave dovrebbero rifare la tabella da capo. Serve qualcosa che **si comporti** come quella tabella, senza doverla scrivere.` },
      { type: "check", id: "c-tabella", q: "Un collega propone una tabella in cui sia 010 sia 111 diventano 101. Che cosa si rompe?", answer: 1, options: [
        ["Niente: due ingressi per la stessa uscita confondono Trudy", "Confondono anche Bob."],
        ["Bob non può più decifrare", "Davanti a 101 non sa quale dei due fosse. La corrispondenza uno a uno esiste per questo."],
        ["Alice non può più cifrare", "Cifrare funziona benissimo: ogni ingresso ha la sua uscita. È il ritorno che non funziona."]] },
    ],
    recap: ["Un cifrario a blocchi sostituisce k bit con altri k bit, secondo una corrispondenza uno a uno.", "Con k = 3 le chiavi sono 40.320: poche. Con k = 64 sono abbastanza, ma la tabella non ci sta da nessuna parte."],
    words: [["Cifrario a blocchi", "Cifra il messaggio a pezzi di k bit, ognuno per conto suo."], ["Corrispondenza uno a uno", "Ogni ingresso ha un'uscita sua, e nessuna uscita è condivisa. Così si può tornare indietro."], ["Tabella completa", "La tabella con una riga per ogni blocco possibile. Per 64 bit è irrealizzabile."]],
  },
  {
    id: "8.2.1f", n: "8.2.1", part: P, title: "Una macchina al posto della tabella", subtitle: "Tabelle piccole, un rimescolatore, e tanti giri", pages: "6–7",
    open: `Abbiamo un cifrario perfetto che non si può costruire. La via d'uscita è una di quelle idee che tornano in tutta l'informatica: invece di **memorizzare** le risposte, **calcolarle**. Serve una funzione che, vista da fuori, sembri una tabella riempita a caso. Il libro ne mostra una, semplificata. Quelle vere sono sue parenti strette.`,
    blocks: [
      { type: "text", ref: "8.2.1+1", title: "Tre pezzi", body: `1. I 64 bit si dividono in **otto gruppi da 8**. Ogni gruppo passa per una tabellina sua, da T1 a T8. Con 8 bit bastano 256 righe: quella sì che ci sta.
2. Le otto uscite si rimettono in fila, e un **rimescolatore** sposta ogni bit in un altro posto.
3. Il risultato torna all'inizio, e si ricomincia. Ogni passaggio è un **giro** (*round*), e se ne fanno diversi.

La chiave sono le otto tabelline. Il rimescolatore invece può conoscerlo chiunque.` },
      { type: "scene", id: "giri", fig: "8.5", title: "Dove va a finire un bit", intro: "Due messaggi diversi in un bit solo. Premi Rivedi, e guarda la differenza allargarsi a ogni giro.", caption: "La struttura è quella della figura 8.5. Le otto tabelle e il rimescolatore li abbiamo riempiti noi a caso, e la pagina calcola tutto davvero." },
      { type: "text", title: "Perché servono tanti giri", body: `Con un giro solo un bit in ingresso influenza **al massimo 8** dei 64 in uscita: quelli della sua tabellina. Trudy potrebbe studiare un gruppo alla volta, e sarebbero otto problemi piccoli invece di uno enorme.

Il rimescolatore manda quegli 8 bit in tabelle diverse, e al giro dopo ognuno ne disturba altri 8. In pochi giri **ogni bit in uscita dipende da tutti quelli in ingresso**. Cambia una virgola, e il blocco è irriconoscibile.` },
      { type: "check", id: "c-giri", q: "Se togliessi il rimescolatore e facessi mille giri, che cosa otterresti?", answer: 2, options: [
        ["Un cifrario più lento, ma altrettanto sicuro", "I giri da soli non mescolano niente. È il rimescolatore a portare un bit fuori dal suo gruppo."],
        ["Un cifrario ancora più sicuro: mille giri sono tanti", "Mille passaggi nella stessa tabellina equivalgono a un'altra tabellina. Un bit resta sempre nel suo gruppo di otto."],
        ["Otto cifrari separati da 8 bit", "Ogni gruppo passa sempre e solo dalla sua tabella. Con 256 valori possibili si torna a contare le ripetizioni."]] },
    ],
    recap: ["Al posto della tabella impossibile si usa una funzione che la imita: tabelline piccole, un rimescolatore, più giri.", "Con un giro un bit ne tocca al massimo 8. Dopo qualche giro li tocca tutti.", "La chiave decide che cosa c'è nelle tabelline. Il resto è pubblico."],
    words: [["Giro (round)", "Un passaggio completo nella macchina: tabelline, poi rimescolatore."], ["Rimescolatore (scrambler)", "Cambia di posto i bit del blocco, sempre nello stesso modo."]],
  },
  {
    id: "8.2.1g", n: "8.2.1", part: P, title: "DES, 3DES, AES", subtitle: "I nomi che trovi nelle configurazioni, e quanto durano", pages: "6–7",
    open: `La macchina della pagina scorsa era un esempio. Quelle vere hanno un nome, uno standard e una data di scadenza. Li hai già visti in qualche file di configurazione, magari dentro una stringa come \`TLS_AES_128_GCM_SHA256\`. Vediamo che cosa vogliono dire i numeri, e perché **128 bit bastano mentre 56 no**.`,
    blocks: [
      { type: "text", ref: "8.2.1+1", title: "Tre standard", body: `Tutti e tre funzionano come la macchina che hai visto: funzioni al posto di tabelle, a giri. Cambiano la larghezza del blocco e la lunghezza della chiave. La chiave è una fila di bit, e decide come sono fatte le tabelline e i rimescolamenti all'interno.

| | Blocco | Chiave |
| **DES** (*Data Encryption Standard*) | 64 bit | 56 bit |
| **3DES**: DES applicato tre volte | 64 bit | 112 o 168 bit |
| **AES** (*Advanced Encryption Standard*) | 128 bit | 128, 192 o 256 bit |

Con una chiave di n bit le chiavi possibili sono 2ⁿ. L'attacco a **forza bruta** (*brute-force attack*) le prova una per una, e ogni bit in più **raddoppia** il lavoro.` },
      { type: "scene", id: "anni", title: "Una macchina che rompe DES in un secondo", intro: "Allunga la chiave e guarda dove arriva la barra.", caption: "L'ipotesi è quella del NIST citata dal libro: una macchina capace di provare tutte le chiavi di DES in un secondo. Oggi una così veloce non esiste." },
      { type: "text", title: "Perché allungare conviene sempre", body: `Da 56 a 128 bit la chiave si allunga poco più del doppio. Il tempo per romperla passa da un secondo a 149 mila miliardi di anni. Per Alice e Bob il costo in più è minimo, per Trudy è **esponenziale**: è questa differenza che fa funzionare la crittografia.` },
      { type: "today", body: `DES e 3DES oggi sono storia. DES è caduto nel 1998, quando una macchina costruita apposta trovò una chiave in 56 ore. 3DES non è mai stato rotto così, ma ha blocchi piccoli ed è lento: il NIST [lo ha ritirato](${TDEA}), e dal 2024 non è più ammesso per cifrare. Resta **AES**, che i processori hanno in hardware. Sul server dove è nata questa pagina un solo core ne cifra 18 GB al secondo.` },
      { type: "work", body: "Nei nomi delle configurazioni ogni pezzo dice qualcosa. In `aes-256-gcm`: l'algoritmo è AES, la chiave ha 256 bit, e GCM è il modo di mettere in fila i blocchi, cioè l'argomento della prossima pagina. Se trovi `des`, `3des` o `rc4`, hai trovato una cosa da sistemare." },
      { type: "check", id: "c-aes", q: "Passi da AES-128 ad AES-256. Di quanto si allunga la forza bruta?", answer: 2, options: [
        ["Raddoppia: la chiave è lunga il doppio", "Raddoppiare il tempo costa **un** bit. Qui ne aggiungi 128."],
        ["Di 128 volte", "Le chiavi non si sommano: ogni bit in più moltiplica per due."],
        ["Di 2¹²⁸ volte", "Per ogni chiave di prima adesso ce ne sono 2¹²⁸. Era già impossibile, e diventa inutile parlarne."]] },
    ],
    recap: ["DES ha chiavi da 56 bit, AES da 128, 192 o 256. AES lavora su blocchi da 128 bit.", "Con n bit le chiavi sono 2ⁿ: ogni bit in più raddoppia il lavoro di chi le prova tutte.", "Oggi si usa AES. DES e 3DES sono da togliere dove li trovi."],
    words: [["DES", "Lo standard degli anni Settanta: blocchi da 64 bit, chiavi da 56. Oggi si rompe facilmente."], ["3DES", "DES applicato tre volte, per allungare la vita allo standard. Ritirato."], ["AES", "Lo standard attuale: blocchi da 128 bit, chiavi da 128, 192 o 256."]],
  },
];
