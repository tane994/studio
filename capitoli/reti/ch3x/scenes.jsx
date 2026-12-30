// La figura della prima pagina, e i conti citati nei testi
import { C } from "base";
import { Cable, Glow, Label, Rack, Scene } from "kit";
import { closes, done, firstAfter, flows, guess, leaves, run, timeout, total } from "./models.js";

function Rifugio() {
  return (
    <Scene h={(w) => (w < 620 ? 270 : 300)} label="Un rifugio di montagna con un'antenna, e il server in valle dall'altra parte">
      {(w, n, H) => {
        const G = H - 36, hx = n ? w * 0.27 : w * 0.24, hy = G - (n ? 120 : 138), vx = w * (n ? 0.84 : 0.82), k = n ? 0.8 : 1, W = 104 * k, h = 46 * k;
        return (
          <>
            <path d={`M${w * 0.36} ${G}L${w * 0.58} ${G - 172}L${w * 0.66} ${G - 128}L${w * 0.74} ${G - 158}L${w * 1.02} ${G}z`} fill="#1c2a3a" /><path d={`M${w * 0.58} ${G - 172}l${-w * 0.035} 28 12 -6 10 10 12 -12 ${w * 0.02} 6z`} fill="#dfe9f5" opacity={0.75} />
            <path d={`M-10 ${G}V${hy + 34}L${hx - W * 0.9} ${hy}H${hx + W * 0.8}L${w * (n ? 0.55 : 0.46)} ${hy + 62}L${w * 0.6} ${G}z`} fill="#26364a" /><path d={`M-10 ${hy + 34}L${hx - W * 0.9} ${hy}H${hx + W * 0.8}l14 9H-10z`} fill="#dfe9f5" opacity={0.85} />
            <rect x={-10} y={G} width={w + 20} height={46} fill="url(#k-floor)" />
            <Glow x={hx} y={hy - 20} r={70} color={C.cache} opacity={0.6} /><rect x={hx - W / 2} y={hy - h} width={W} height={h} fill="url(#o-woodSide)" stroke="#3b2410" /><path d={`M${hx - W / 2 - 10} ${hy - h + 2}L${hx} ${hy - h - 36 * k}L${hx + W / 2 + 10} ${hy - h + 2}z`} fill="#8f3b2f" stroke="#4a1d17" />
            {[-0.3, 0.3].map((f) => <rect key={f} x={hx + W * f - 9 * k} y={hy - h + 13 * k} width={18 * k} height={16 * k} fill="#fde68a" stroke="#3b2410" strokeWidth={2} />)}<rect x={hx - 9 * k} y={hy - 28 * k} width={18 * k} height={28 * k} fill="#4a2d14" />
            <path d={`M${hx + W * 0.66} ${hy}V${hy - 104 * k}`} stroke="#8b949e" strokeWidth={4} /><path d={`M${hx + W * 0.66 - 10} ${hy}L${hx + W * 0.66} ${hy - 50 * k}L${hx + W * 0.66 + 10} ${hy}`} stroke="#59636f" strokeWidth={2} fill="none" /><circle cx={hx + W * 0.66} cy={hy - 104 * k} r={4} fill={C.bad} />
            {[0, 1, 2].map((i) => <path key={i} d={`M${hx + W * 0.66 + 14 + i * 9} ${hy - 104 * k - 9 - i * 5}q${8 + i * 3} ${9 + i * 5} 0 ${18 + i * 10}`} stroke={C.client} strokeWidth={2.5} fill="none" />)}
            <path d={`M${hx + W * 0.66 + 46} ${hy - 98 * k}L${vx - 34} ${G - 118 * k}`} stroke={C.client} strokeWidth={2.5} strokeDasharray="2 9" strokeLinecap="round" />
            <path d={`M${vx - 30} ${G}V${G - 122 * k}`} stroke="#8b949e" strokeWidth={4} /><circle cx={vx - 30} cy={G - 122 * k} r={4} fill={C.bad} /><Cable points={[[vx - 30, G + 6], [vx + 12, G + 6]]} w={4} lit /><Rack x={vx + 14} y={G} h={n ? 92 : 112} color={C.server} />
            <Label x={hx} y={H - 12}>il rifugio</Label><Label x={vx} y={H - 12}>la valle</Label>
          </>
        );
      }}
    </Scene>
  );
}
export const SCENES = { rifugio: Rifugio };
const FIVE = { first: 4000, size: 800, n: 5, lost: 2 }, RADIO = { est: 120, sample: 200, dev: 25 }, LODGE = { est: 48, sample: 80, dev: 13 }, FOTO = { net: 800, read: 300, buf: 500, file: 3600 }, EIGHT = { n: 8, rtt: 40, open: 1 }, THREE = { files: 3, each: 4, tick: 10, lost: 3, back: 160 };
export const CHECKS = [
  { name: "cinque segmenti: due duplicati, niente ritrasmissione rapida", got: () => { const r = run(FIVE); return [r.before, r.dups, r.fast, r.after].join(); }, want: "5600,2,,8000" },
  { name: "sette segmenti: scatta al quinto", got: () => { const r = run({ first: 10000, size: 1200, n: 7, lost: 1 }); return [r.fast, r.after].join(); }, want: "4,18400" },
  { name: "il timeout e le partenze", got: () => [guess(RADIO), timeout(RADIO), ...leaves(230, 4)].join(), want: "130,230,0,230,690,1610" },
  { name: "il guasto di due secondi", got: () => [guess(LODGE), timeout(LODGE), firstAfter(104, 2000), ...leaves(104, 5)].join(), want: "52,104,3224,0,104,312,728,1560" },
  { name: "la foto", got: () => [closes(FOTO), done(FOTO), done({ ...FOTO, read: 600 }), closes({ ...FOTO, buf: 1000 })].join(), want: "1,12,6,2" },
  { name: "le chiamate", got: () => [total(EIGHT), total({ ...EIGHT, reuse: true }), total({ n: 4, rtt: 200, open: 2 }), total({ n: 4, rtt: 200, open: 2, reuse: true }), total({ n: 4, rtt: 200, open: 1, reuse: true })].join(), want: "640,360,2400,1200,1000" },
  { name: "le tre foto", got: () => [flows(THREE, false).ends, flows(THREE, true).ends].join("|"), want: "160,160,160|160,110,120" },
  { name: "la scheda: segmenti e header", got: () => [14600 / 1460, Math.ceil(14600 / 960), 10 * 40, 16 * 40, 7000 / 1400].join(), want: "10,16,400,640,5" },
];
