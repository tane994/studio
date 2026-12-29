// Una porta di router vista di fianco: i pacchetti che arrivano, la memoria dove aspettano, il laser, la fibra.
// Tre lezioni la usano. Il tempo si conta in turni: un turno è L/R, il tempo di far uscire un pacchetto.
import { C, clamp, ease, lerp } from "base";
import { Label } from "kit";
import { Bin, Glass, Laser, Pkt, TONE } from "./draw.jsx";

export const TURN = 1.2;                                                     // ms: 1.500 byte su una porta da 10 Mbps
// list: i pacchetti di fifo(); lanes: su quante file arrivano; seats: i posti disegnati; places: quanti ce ne sono davvero
export function Port({ w, y, list, t, lanes = 3, seats, places = Infinity, bin, laneOf }) {
  const n = w < 620, cap = seats || (n ? 8 : 12), cw = Math.min(n ? 16 : 29, (w * (n ? 0.42 : 0.42)) / cap), mw = cap * cw + (n ? 8 : 14), mx = n ? w * 0.3 : w * 0.31, mr = mx + mw, mouth = mr + (n ? 48 : 84), v = n ? 15 : 34, pw = cw - (n ? 3 : 4), band = n ? 58 : 82, h = pw * 0.62 + (n ? 14 : 18);
  const lane = (k) => y + ((k + 0.5) / lanes - 0.5) * band, seat = (k) => [mr - (n ? 4 : 7) - (k + 0.5) * cw, y];
  const inside = list.filter((p) => !p.lost && p.at <= t + 1e-9 && p.start > t + 1e-9), over = Math.max(0, inside.length - cap), busy = list.some((p) => !p.lost && p.start <= t + 1e-9 && p.end > t + 1e-9);
  return (
    <g>
      <rect x={-4} y={y - band / 2 - 4} width={mx - 2} height={band + 8} rx={3} fill="#0d1a2a" stroke="#2f4a66" />{Array.from({ length: lanes }, (_, k) => <path key={k} d={`M0 ${lane(k)}H${mx - 8}`} stroke="#223a52" strokeWidth={2} />)}
      <rect x={mx} y={y - h / 2 - 5} width={mw} height={h + 16} rx={3} fill="url(#t-pcb)" stroke="#0a1f15" />{Array.from({ length: Math.floor((mw - 8) / 5) }, (_, i) => <rect key={i} x={mx + 4 + i * 5} y={y + h / 2 + 4} width={3} height={7} fill="url(#t-gold)" />)}
      {Array.from({ length: cap }, (_, k) => { const [a, b] = seat(k), off = k >= places; return <rect key={k} x={a - cw / 2 + 1} y={b - h / 2} width={cw - 2} height={h} rx={2} fill={off ? "#123c2b" : "#0a0f16"} stroke="#3f8a68" strokeWidth={0.8} opacity={off ? 0.4 : 1} />; })}
      <path d={`M${mr} ${y}H${mouth - (n ? 40 : 60)}`} stroke="#d9b64a" strokeWidth={2.4} /><Laser x={mouth} y={y} w={n ? 40 : 60} h={n ? 22 : 28} on={busy} />
      <Glass x0={mouth} x1={w + 6} y0={y} r={n ? 7 : 9} />
      {list.filter((p) => !p.lost && p.start <= t + 1e-9).map((p, i) => { const a = mouth + Math.max(0, t - p.end) * v, b = Math.min(w + 6, mouth + (t - p.start) * v); return b - a > 1 && a < w ? <path key={i} d={`M${a + 1.5} ${y}H${Math.max(a + 2, b - 1.5)}`} stroke={C.client} strokeWidth={n ? 5 : 7} /> : null; })}
      {bin && <Bin x={mx - (n ? 8 : 4)} y={bin} w={n ? 40 : 52} h={n ? 32 : 40} />}
      {list.map((p, i) => {
        const ly = lane(laneOf ? laneOf(i) : i % lanes);
        if (p.at > t + 1e-9) { const x = mx - 14 - (p.at - t) * v; return x > -pw ? <Pkt key={i} x={x} y={ly} w={pw} dim color={C.client} /> : null; }
        if (p.lost) { const f = (t - p.at) / 1.2; return f < 1 ? <Pkt key={i} x={lerp(mx - 14, mx - (n ? 8 : 4), f)} y={lerp(ly, bin - 26, f * f)} w={pw} dim color={C.bad} /> : null; }
        if (p.start > t + 1e-9) {
          const k = inside.indexOf(p); if (k >= cap) return null;
          const [a, b] = seat(k), f = ease(clamp((t - p.at) / 0.35));
          return <Pkt key={i} x={lerp(mx - 14, a, f)} y={lerp(ly, b, f)} w={pw} color={TONE.queue} dim />;
        }
        const f = clamp((t - p.start) / 0.3), from = p.wait > 1e-6 ? seat(0) : [mx - 14, ly];
        return f < 1 ? <Pkt key={i} x={lerp(from[0], mouth - (n ? 34 : 50), ease(f))} y={lerp(from[1], y, ease(f))} w={pw} color={C.client} dim opacity={1 - f * 0.6} /> : null;
      })}
      {over > 0 && <Label x={mx + mw / 2} y={y - h / 2 - 14} bold color="#fcd34d">{over === 1 ? "e un altro in fila" : `e altri ${over} in fila`}</Label>}
    </g>
  );
}

// La lunghezza della coda nel tempo, a gradini. marks: gli istanti in cui un pacchetto è stato buttato
export function Track({ w, y, h, list, t, span, top, places, label, unit = TURN }) {
  const n = w < 620, l = n ? 30 : 40, r = w - (n ? 6 : 14), X = (v) => l + (v / span) * (r - l), Y = (q) => y + h - (q / top) * h, ev = [];
  for (const p of list) if (!p.lost && p.wait > 1e-9) ev.push([p.at, 1], [p.start, -1]);
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let q = 0, d = `M${X(0)} ${Y(0)}`;
  for (const [at, s] of ev) { if (at > span) break; q += s; d += `H${X(at).toFixed(1)}V${Y(Math.min(q, top)).toFixed(1)}`; }
  d += `H${X(span)}`;
  const ticks = top <= 6 ? [0, Math.round(top / 2), top] : [0, Math.round(top / 2), top];
  return (
    <g>
      {ticks.map((v) => <g key={v}><line x1={l} x2={r} y1={Y(v)} y2={Y(v)} stroke="#ffffff12" /><text x={l - 6} y={Y(v) + 4.5} textAnchor="end" fontSize={13} fill="#8b949e">{v}</text></g>)}
      {places < Infinity && <line x1={l} x2={r} y1={Y(places)} y2={Y(places)} stroke={C.bad} strokeWidth={1.6} strokeDasharray="6 5" />}
      <path d={`${d}V${Y(0)}z`} fill={TONE.queue} opacity={0.22} /><path d={d} fill="none" stroke={TONE.queue} strokeWidth={2} />
      {list.filter((p) => p.lost && p.at <= span).map((p, i) => <path key={i} d={`M${X(p.at) - 4} ${Y(places) - 12}l8 8m0 -8l-8 8`} stroke={C.bad} strokeWidth={2.2} strokeLinecap="round" opacity={p.at <= t + 1e-9 ? 1 : 0.35} />)}
      <line x1={l} x2={r} y1={y + h} y2={y + h} stroke="#3a4350" /><path d={`M${X(Math.min(t, span))} ${y - 6}V${y + h}`} stroke="#fff" strokeWidth={2} />
      <text x={l} y={y - (places < Infinity ? 24 : 14)} fontSize={13} fill="#8b949e">{label}</text><text x={r} y={y + h + 18} textAnchor="end" fontSize={13} fill="#8b949e">{`${(span * unit).toLocaleString("it-IT", { maximumFractionDigits: 0 })} ms`}</text><text x={l} y={y + h + 18} fontSize={13} fill="#8b949e">0</text>
    </g>
  );
}
