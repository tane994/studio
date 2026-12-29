// Altri oggetti del capitolo: il terminale e l'articolo degli anni Settanta, i volumi dello standard, la macchina delle query, le pagine su disco
import { memo } from "react";
import { C } from "base";
import { Glow, Led, Shadow } from "kit";
import { mono, pick } from "./draw.jsx";

const pts = (...p) => p.map((q) => q.join(",")).join(" ");

// Un terminale a fosfori verdi con la sua tastiera. (x, y) in basso al centro; children(l, t, w, h) scrive sullo schermo
export function Crt({ x, y, w = 330, h = 250, children }) {
  const l = x - w / 2, kh = h * 0.2, t = y - h, bh = h - kh - 6, sl = l + w * 0.07, st = t + bh * 0.09, sw = w * 0.86, sh = bh * 0.76;
  return (
    <g>
      <Shadow x={x} y={y} w={w * 1.15} />
      <polygon points={pts([l + w, t + 6], [l + w + 16, t - 2], [l + w + 16, t + bh - 14], [l + w, t + bh])} fill="url(#d-beigeSide)" /><path d={`M${l + 6} ${t}h${w - 12}l22 -8h${-w + 12}z`} fill="url(#d-beigeTop)" />
      <rect x={l} y={t} width={w} height={bh} rx={10} fill="url(#d-beige)" stroke="#5f5847" /><rect x={sl - 6} y={st - 6} width={sw + 12} height={sh + 12} rx={14} fill="#26251f" />
      <rect x={sl} y={st} width={sw} height={sh} rx={11} fill="url(#d-crt)" />{children?.(sl + 14, st + 12, sw - 28, sh - 24)}<rect x={sl} y={st} width={sw} height={sh} rx={11} fill="url(#d-scan)" /><path d={`M${sl + 12} ${st + 7}h${sw * 0.62}q-24 ${sh * 0.3} ${-sw * 0.62} ${sh * 0.36}z`} fill="#fff" opacity={0.05} />
      <rect x={l + w * 0.09} y={t + bh * 0.905} width={w * 0.2} height={5} rx={1} fill="#8d8671" /><Led x={l + w * 0.9} y={t + bh * 0.92} color={C.ok} r={2} />
      <polygon points={pts([l + 8, y - kh], [l + w - 8, y - kh], [l + w + 6, y - 6], [l - 6, y - 6])} fill="url(#d-beigeTop)" stroke="#5f5847" strokeWidth={0.7} /><rect x={l - 6} y={y - 7} width={w + 12} height={6} rx={2} fill="url(#d-beigeSide)" />
      {[0, 1, 2, 3].map((r) => { const f = r / 4, y0 = y - kh + 5 + r * ((kh - 14) / 4), kw = (w - 44 + 12 * f) / 15; return Array.from({ length: r === 3 ? 7 : 15 }, (_, k) => { const wide = r === 3 && k === 3, kx = l + 22 - 6 * f + (r === 3 ? (k < 3 ? k : k === 3 ? 3 : k + 8) : k) * kw; return <rect key={`${r}-${k}`} x={kx} y={y0} width={(wide ? 9 : 1) * kw - 2.4} height={(kh - 14) / 4 - 2} rx={1.4} fill={(k === 0 || k === 14) && r < 3 ? "#8f3b34" : "#39352b"} />; }); })}
    </g>
  );
}
// Una pagina di articolo stampata
export const Article = memo(function Article({ x, y, w, h, who, seed = 1 }) {
  return (
    <g>
      <rect x={x + 7} y={y + 9} width={w} height={h} fill="#000" opacity={0.45} /><rect x={x + 5} y={y + 5} width={w} height={h} fill="#cfc8b4" /><rect x={x} y={y} width={w} height={h} fill="url(#d-paper)" stroke="#a49c86" strokeWidth={0.7} />
      <text x={x + 18} y={y + 28} fontSize={14} fontWeight={700} fill="#1b2028">{who}</text><line x1={x + 18} x2={x + w - 18} y1={y + 37} y2={y + 37} stroke="#6b6453" />
      {[0, 1, 2].map((i) => <rect key={i} x={x + 18} y={y + h - 34 + i * 8} width={(w - 36) * (i === 2 ? 0.5 : 0.9 + 0.01 * pick(seed + i, 9))} height={2.4} fill="#8f8873" opacity={0.7} />)}
    </g>
  );
});
// Un volume in piedi sullo scaffale. (x, y) è l'angolo in basso a sinistra
export const Volume = memo(function Volume({ x, y, w = 48, h = 150, color, text, on, sub }) {
  const t = y - h - (on ? 14 : 0), b = t + h;
  return (
    <g>
      {on && <Glow x={x + w / 2} y={t + h / 2} r={h * 0.62} color="#fff" opacity={0.35} />}
      <rect x={x} y={t} width={w} height={h} rx={3} fill={color} stroke={on ? "#fff" : "#0b0f16"} strokeWidth={on ? 2 : 1} /><rect x={x} y={t} width={w} height={h} rx={3} fill="url(#d-spine)" opacity={0.75} /><rect x={x + 3} y={t + 2} width={3} height={h - 4} fill="#fff" opacity={0.28} />
      {[0.13, 0.17, 0.83, 0.87].map((f) => <rect key={f} x={x} y={t + h * f} width={w} height={1.8} fill="#e7c66a" />)}
      <text x={x + w / 2} y={t + h * 0.34} textAnchor="middle" fontSize={14} fontWeight={700} fill="#fff">{text}</text>{sub && <text x={x + w / 2} y={b - h * 0.3} textAnchor="middle" fontSize={13} fill="#fff">{sub}</text>}
    </g>
  );
});
export const Shelf = memo(function Shelf({ x, y, w }) { return <g><rect x={x + 4} y={y + 12} width={w - 8} height={10} fill="#000" opacity={0.4} /><rect x={x} y={y} width={w} height={14} rx={2} fill="url(#d-wood)" stroke="#4a2d14" /><rect x={x} y={y} width={w} height={3} fill="#e0b27c" opacity={0.7} /></g>; });
// La macchina delle query: da una parte entra una tabella, dall'altra ne esce una. down: in verticale
export function Mill({ x, y, w = 116, h = 92, lines, on, spin = 0, color = C.server, down }) {
  const l = x - w / 2, t = y - h / 2, g = 13;
  const gear = (cx, cy, r, a) => <g transform={`rotate(${a} ${cx} ${cy})`}>{Array.from({ length: 8 }, (_, i) => <rect key={i} x={cx - r * 0.2} y={cy - r * 1.24} width={r * 0.4} height={r * 0.5} fill="#aeb8c4" transform={`rotate(${i * 45} ${cx} ${cy})`} />)}<circle cx={cx} cy={cy} r={r} fill="url(#k-alu)" stroke="#59636f" /><circle cx={cx} cy={cy} r={r * 0.36} fill="#39434f" /></g>;
  return (
    <g>
      {gear(l + w * 0.3, t - 1, g, spin)}{gear(l + w * 0.3 + g * 2.1, t - 3, g * 0.82, -spin * 1.2 + 20)}
      {down ? <><rect x={x - 46} y={t - 7} width={92} height={9} rx={2} fill="#0b0f16" stroke="#7d8896" /><rect x={x - 46} y={t + h - 2} width={92} height={9} rx={2} fill="#0b0f16" stroke="#7d8896" /></> : <><rect x={l - 7} y={y - 28} width={10} height={56} rx={2} fill="#0b0f16" stroke="#7d8896" /><rect x={l + w - 3} y={y - 28} width={10} height={56} rx={2} fill="#0b0f16" stroke="#7d8896" /></>}
      {on && <Glow x={x} y={y} r={w * 0.85} color={color} opacity={0.5} />}<rect x={l} y={t} width={w} height={h} rx={6} fill="url(#k-steel)" stroke={on ? color : "#7d8896"} strokeWidth={on ? 2.4 : 1.2} /><rect x={l + 7} y={t + 9} width={w - 14} height={h - 18} rx={3} fill="#0d131a" stroke="#4b5665" />
      {lines.map((s, i) => <text key={i} x={x} y={y + 5 + (i - (lines.length - 1) / 2) * 18} textAnchor="middle" fontSize={13} fontWeight={i ? 400 : 700} fill={on ? "#e6edf3" : "#aeb8c4"} style={mono}>{s}</text>)}
      <Led x={l + w - 6} y={t + 5} color={on ? C.ok : C.idle} r={1.8} />
    </g>
  );
}
// Il muro delle pagine: ogni cassettino vale `each` pagine del disco. lit(i): letto. (x, y) in alto a sinistra
export function Wall({ x, y, cols, n, pitch = 10, lit, color = C.cache }) {
  const rows = Math.ceil(n / cols);
  return <g><rect x={x - 6 + 4} y={y - 6 + 6} width={cols * pitch + 11} height={rows * pitch + 11} rx={4} fill="#000" opacity={0.45} /><rect x={x - 6} y={y - 6} width={cols * pitch + 11} height={rows * pitch + 11} rx={4} fill="url(#k-steelTop)" stroke="#7d8896" /><rect x={x - 2} y={y - 2} width={cols * pitch + 3} height={rows * pitch + 3} fill="#0a0e14" />{Array.from({ length: n }, (_, i) => <rect key={i} x={x + (i % cols) * pitch} y={y + Math.floor(i / cols) * pitch} width={pitch - 1.5} height={pitch - 1.5} rx={1} fill={lit(i) ? color : "#39434f"} />)}</g>;
}
// L'indice: uno schedario di legno da biblioteca, con i cassettini in ordine
export const Catalog = memo(function Catalog({ x, y, w = 130, h = 120, on, missing, labels = ["1", "20.000", "40.000", "60.000", "80.000", "100.000"] }) {
  const l = x - w / 2, t = y - h, cols = 2, rows = labels.length / 2, dw = (w - 12) / cols, dh = (h - 24) / rows;
  if (missing) return <g><rect x={l} y={t} width={w} height={h} rx={5} fill="none" stroke="#4b5665" strokeWidth={2} strokeDasharray="7 7" /></g>;
  return (
    <g>
      <Shadow x={x} y={y} w={w * 1.2} />{on && <Glow x={x} y={y - h / 2} r={w * 0.85} color={C.ok} opacity={0.5} />}
      <polygon points={pts([l + w, t], [l + w + 12, t - 8], [l + w + 12, y - 20], [l + w, y - 12])} fill="url(#d-woodSide)" /><polygon points={pts([l, t], [l + 12, t - 8], [l + w + 12, t - 8], [l + w, t])} fill="url(#d-woodTop)" /><rect x={l} y={t} width={w} height={h - 12} fill="url(#d-wood)" stroke="#4a2d14" />{[l + 6, l + w - 14].map((q) => <rect key={q} x={q} y={y - 12} width={8} height={12} fill="#4a2d14" />)}
      {labels.map((s, i) => { const dx = l + 6 + (i % cols) * dw, dy = t + 6 + Math.floor(i / cols) * dh, hot = on && i === 0; return <g key={i}><rect x={dx + 2} y={dy + 2} width={dw - 4} height={dh - 4} rx={2} fill={hot ? "#d7a465" : "#8f5f30"} stroke={hot ? C.ok : "#4a2d14"} strokeWidth={hot ? 2 : 1} /><rect x={dx + 6} y={dy + 5} width={dw - 12} height={dh - 14 > 14 ? 14 : dh - 12} fill="#fbf8ee" /><circle cx={dx + dw / 2} cy={dy + dh - 6} r={2.6} fill="#e2b23f" stroke="#7a5514" strokeWidth={0.7} /></g>; })}
    </g>
  );
});
// Il cartello al bivio: due strade, ognuna con il suo costo. pick: quella scelta
export function Signpost({ x, y, h = 230, w = 210, signs, pick: chosen }) {
  const bh = h * 0.24;
  return (
    <g>
      <Shadow x={x} y={y} w={90} /><rect x={x - 5} y={y - h} width={10} height={h} rx={2} fill="url(#d-wood)" stroke="#4a2d14" /><path d={`M${x - 26} ${y}q26 -14 52 0z`} fill="#3c4a3b" />
      {signs.map((s, i) => { const ty = y - h + 10 + i * (bh + 14), a = x - w / 2 + 8 + i * 10, on = chosen === i, d = `M${a} ${ty}h${w - 18}l18 ${bh / 2}l-18 ${bh / 2}h${18 - w}z`, tx = a + w / 2 - 6, ink = s.none ? "#a39c86" : "#1b2028"; return <g key={i}>{on && <Glow x={x} y={ty + bh / 2} r={w * 0.6} color={C.ok} opacity={0.5} />}<path d={d} fill={on ? "url(#d-paper)" : s.none ? "#4b4636" : "#9a937f"} stroke={on ? C.ok : "#4b4636"} strokeWidth={on ? 3 : 1.4} strokeLinejoin="round" /><text x={tx} y={ty + bh / 2 - 3} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>{s.name}</text><text x={tx} y={ty + bh / 2 + 15} textAnchor="middle" fontSize={13} fill={ink}>{s.cost}</text></g>; })}
    </g>
  );
}
// L'adattatore: da una parte la spina del linguaggio, dall'altra la presa del database
export const Adapter = memo(function Adapter({ x, y, w = 130, h = 96, left, right, on, down }) {
  const l = x - w / 2, t = y - h / 2;
  return (
    <g>
      {on && <Glow x={x} y={y} r={w * 0.9} color={C.ok} opacity={0.5} />}
      {down ? <>{[-18, 18].map((d) => <rect key={d} x={x + d - 4} y={t - 14} width={8} height={18} rx={2} fill="url(#d-brass)" />)}{[-18, 18].map((d) => <rect key={d} x={x + d - 4} y={t + h - 4} width={8} height={18} rx={2} fill="url(#d-brass)" />)}</> : <>{[-18, 18].map((d) => <rect key={d} x={l - 14} y={y + d - 4} width={18} height={8} rx={2} fill="url(#d-brass)" />)}{[-18, 18].map((d) => <rect key={d} x={l + w - 4} y={y + d - 4} width={18} height={8} rx={2} fill="url(#d-brass)" />)}</>}
      <rect x={l + 3} y={t + 6} width={w} height={h} rx={14} fill="#000" opacity={0.45} /><rect x={l} y={t} width={w} height={h} rx={14} fill="#f4f1e8" stroke={on ? C.ok : "#8f8873"} strokeWidth={on ? 3 : 1.2} />
      {down ? <path d={`M${l} ${y}H${l + w}V${t + h - 14}a14 14 0 0 1 -14 14H${l + 14}a14 14 0 0 1 -14 -14z`} fill="#c9bcf5" /> : <path d={`M${x} ${t}H${l + w - 14}a14 14 0 0 1 14 14V${t + h - 14}a14 14 0 0 1 -14 14H${x}z`} fill="#c9bcf5" />}<rect x={l} y={t} width={w} height={h} rx={14} fill="none" stroke={on ? C.ok : "#8f8873"} strokeWidth={on ? 3 : 1.2} />
      {(down ? [[x, y - h * 0.18, left], [x, y + h * 0.32, right]] : [[x - w / 4, y + 5, left], [x + w / 4, y + 5, right]]).map(([a, b, s]) => <text key={s} x={a} y={b} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1b2028">{s}</text>)}
    </g>
  );
});
// Il setaccio e le forbici: `where` toglie righe, `select` taglia colonne. (x, y) è il centro
export const Sieve = memo(function Sieve({ x, y, r = 30 }) {
  return <g><ellipse cx={x + 3} cy={y + 9} rx={r} ry={r * 0.42} fill="#000" opacity={0.4} /><path d={`M${x - r} ${y - 4}a${r} ${r * 0.4} 0 0 0 ${2 * r} 0v10a${r} ${r * 0.4} 0 0 1 ${-2 * r} 0z`} fill="url(#d-wood)" stroke="#4a2d14" /><ellipse cx={x} cy={y - 4} rx={r} ry={r * 0.4} fill="#1b222b" stroke="#cf9a5f" strokeWidth={3} />{[-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72].map((f) => { const q = Math.sqrt(1 - f * f) * r * 0.36, z = Math.sqrt(1 - f * f) * r * 0.9; return <g key={f} stroke="#aeb8c4" strokeWidth={0.9} opacity={0.85}><path d={`M${x + f * r * 0.92} ${y - 4 - q}v${2 * q}`} /><path d={`M${x - z} ${y - 4 + f * r * 0.36}h${2 * z}`} /></g>; })}</g>;
});
export const Scissors = memo(function Scissors({ x, y, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-2 0L26 -13q4 -1 3 2L4 5z" fill="url(#k-alu)" stroke="#59636f" /><path d="M-2 0L26 13q4 1 3 -2L4 -5z" fill="#c9d3de" stroke="#59636f" /><g fill="none" stroke="#c2453a" strokeWidth={5}><ellipse cx={-15} cy={-11} rx={9} ry={7} transform="rotate(24 -15 -11)" /><ellipse cx={-15} cy={11} rx={9} ry={7} transform="rotate(-24 -15 11)" /></g><circle r={2.6} fill="#39434f" /></g>;
});
// Un contacolpi di metallo: quante righe ha toccato l'ultimo comando
export const Tally = memo(function Tally({ x, y, w = 120, value, color = C.ok }) {
  const h = w * 0.8, l = x - w / 2, t = y - h, digits = value === null ? ["–", "–", "–"] : String(value).padStart(3, "0").split(""), dw = w * 0.2;
  return (
    <g>
      <Shadow x={x} y={y} w={w * 1.15} /><rect x={x - 9} y={t - 12} width={18} height={16} rx={3} fill="url(#k-alu)" stroke="#59636f" /><rect x={l} y={t} width={w} height={h} rx={h * 0.32} fill="url(#k-alu)" stroke="#59636f" strokeWidth={1.4} /><circle cx={l + w + 5} cy={t + h * 0.5} r={7} fill="url(#k-alu)" stroke="#59636f" />
      <rect x={x - dw * 1.7} y={t + h * 0.24} width={dw * 3.4} height={h * 0.44} rx={4} fill="#0a0e14" stroke="#4b5665" />{digits.map((d, i) => <g key={i}><rect x={x - dw * 1.58 + i * dw * 1.07} y={t + h * 0.27} width={dw} height={h * 0.38} rx={2} fill="#f4f1e8" /><text x={x - dw * 1.08 + i * dw * 1.07} y={t + h * 0.27 + h * 0.28} textAnchor="middle" fontSize={h * 0.27} fontWeight={700} fill="#1b2028" style={mono}>{d}</text></g>)}
      <rect x={x - 12} y={t + h * 0.78} width={24} height={4} rx={2} fill={color} />
    </g>
  );
});
// Un server di database visto da davanti, con il nome e una spia: ok, no, quasi
export const Unit = memo(function Unit({ x, y, w = 130, h = 150, name, state }) {
  const l = x - w / 2, t = y - h, color = { ok: C.ok, no: C.bad, quasi: C.cache }[state], say = { ok: "la capisce", no: "errore", quasi: "quasi" }[state];
  return (
    <g>
      <Shadow x={x} y={y} w={w * 1.2} /><polygon points={pts([l + w, t], [l + w + 12, t - 7], [l + w + 12, y - 7], [l + w, y])} fill="url(#k-steelSide)" /><polygon points={pts([l, t], [l + 12, t - 7], [l + w + 12, t - 7], [l + w, t])} fill="url(#k-steelTop)" /><rect x={l} y={t} width={w} height={h} rx={2} fill="url(#k-steel)" stroke="#0b0f14" />
      <rect x={l + 7} y={t + 9} width={w - 14} height={26} rx={3} fill="#f4f1e8" /><text x={x} y={t + 27} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1b2028">{name}</text>
      <rect x={l + 7} y={t + 43} width={w - 14} height={34} rx={3} fill="#0a0e14" stroke={color} strokeWidth={1.6} /><Glow x={x} y={t + 60} r={w * 0.5} color={color} opacity={0.35} /><text x={x} y={t + 65} textAnchor="middle" fontSize={14} fontWeight={700} fill={color}>{say}</text>
      {[0, 1].map((i) => <g key={i}><rect x={l + 7} y={t + 86 + i * 22} width={w - 14} height={17} rx={2} fill="url(#k-unit)" stroke="#0b0f14" /><rect x={l + 13} y={t + 90 + i * 22} width={(w - 14) * 0.55} height={9} fill="url(#k-vent)" /><Led x={l + w - 16} y={t + 94.5 + i * 22} color={color} blink={i} /></g>)}
    </g>
  );
});
